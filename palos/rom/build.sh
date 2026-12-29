#!/bin/bash
# Hace los tres zips del recovery: la copia de seguridad, el que pone PalOS como parte del sistema y el que lo quita.
# Uso: ./build.sh [PalOS.apk]     Necesita: aapt, apksigner, zip, node con playwright
set -euo pipefail
cd "$(dirname "$0")"
APK=$(realpath "${1:-../PalOS-v8.apk}")
FIRMA=dfed629861a333a566b57c6e2480275b7c227a94c02fad7d8e9c6a5d199bf636
apksigner verify --print-certs "$APK" 2>/dev/null | grep -q "$FIRMA" || { echo "Ese APK no lleva la firma de PalOS: luego no se podría actualizar encima"; exit 1; }
VER=$(aapt dump badging "$APK" | sed -n "s/^package:.*versionName='\([^']*\)'.*/\1/p")
# En Android 9+, un permiso de sistema sin declarar en una app privilegiada deja el móvil en bucle de arranque.
# Si PalOS pide uno nuevo hay que mirar que no sea de los «privileged» antes de añadirlo aquí.
# Estos están mirados uno a uno en el framework-res de Android 9, 10, 11 y 12 (android-all de Robolectric, en Maven Central): ninguno lo es.
VALE=' SYSTEM_ALERT_WINDOW FOREGROUND_SERVICE ACCESS_NETWORK_STATE ACCESS_WIFI_STATE BLUETOOTH INTERNET VIBRATE WAKE_LOCK RECORD_AUDIO
 READ_EXTERNAL_STORAGE WRITE_EXTERNAL_STORAGE READ_CONTACTS CALL_PHONE READ_CALENDAR CAMERA RECEIVE_BOOT_COMPLETED WRITE_SETTINGS
 REQUEST_INSTALL_PACKAGES REQUEST_DELETE_PACKAGES ACCESS_NOTIFICATION_POLICY USE_FULL_SCREEN_INTENT '
VALE=${VALE//$'\n'/ }
for p in $(aapt dump badging "$APK" | sed -n "s/^uses-permission: name='\([^']*\)'.*/\1/p"); do
  [[ $VALE == *" ${p#android.permission.} "* ]] || { echo "Permiso sin revisar: $p"; exit 1; }
done
# los permisos de sistema que piden nuestras apps y los que se les declaran tienen que ser los mismos
NORMALES='RECEIVE_BOOT_COMPLETED|READ_EXTERNAL_STORAGE|WRITE_EXTERNAL_STORAGE|INTERNET'
for a in cambio/PalOSCambio guardia/PalOSGuardia; do
  p=$(aapt dump badging $a.apk | sed -n "s/^package: name='\([^']*\)'.*/\1/p")
  diff <(aapt dump badging $a.apk | sed -n "s/^uses-permission: name='\([^']*\)'.*/\1/p" | grep -vE "\.($NORMALES)\$" | sort) <(sed -n "/package=\"$p\"/,/<\/privapp/s/.*<permission name=\"\([^\"]*\)\".*/\1/p" capa/etc/privapp-permissions-palos.xml | sort) || { echo "$a pide permisos que no están declarados: bucle de arranque"; exit 1; }
done
rm -rf build; mkdir -p build
node arranque${ARRANQUE:+-$ARRANQUE}.js build
haz() { # carpeta nombre
  (cd "$1" && find . -type f ! -path './META-INF/*' ! -name sumas | sort | xargs sha256sum >sumas && zip -qrX "$2" .); }
cp -r capa build/pon; cp "$APK" build/pon/PalOS.apk; cp cambio/PalOSCambio.apk guardia/PalOSGuardia.apk build/pon/; cp build/arranque-*.zip build/pon/; echo "$VER" >build/pon/version
mkdir -p build/quita; cp -r capa/META-INF build/quita/; echo "$VER" >build/quita/version; echo si >build/quita/quitar
cp -r copia build/copia
chmod 755 build/*/META-INF/com/google/android/update-binary
rm -f PalOS-ROM-*.zip PalOS-quitar.zip PalOS-copia.zip
haz build/pon "$PWD/PalOS-ROM-$VER.zip"; haz build/quita "$PWD/PalOS-quitar.zip"; haz build/copia "$PWD/PalOS-copia.zip"
ls -l PalOS-*.zip
