#!/bin/bash
# Compila PalOSGuardia.apk, el antivirus de la ROM. Solo hace falta si la tocas: el APK hecho va en el repo.
# apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-8-jdk-headless
set -euo pipefail
cd "$(dirname "$0")"; RES=/usr/lib/android-sdk/platforms/android-23/android.jar; J=/usr/lib/jvm/java-8-openjdk-amd64/bin
rm -rf build; mkdir -p build/gen build/cls build/assets
pyftsubset ../../web/gabarito.woff2 --unicodes=U+0020-007E,U+00A0-00FF,U+2019,U+2026,U+2039,U+201C,U+201D --output-file=build/assets/g.ttf --layout-features='*'
cp assets/lista.txt build/assets/
aapt package -f -m -J build/gen -M AndroidManifest.xml -S res -A build/assets -I "$RES" -F build/u.apk
"$J/javac" -nowarn -encoding UTF-8 -source 7 -target 7 -bootclasspath "$RES" -d build/cls $(find src build/gen -name '*.java') 2>&1 | grep -v '^Note\|^warning\|^1 warning' || true
dalvik-exchange --dex --min-sdk-version=21 --output=build/classes.dex build/cls
(cd build && aapt add u.apk classes.dex >/dev/null); zipalign -f 4 build/u.apk build/a.apk
# La clave no se sube. Si se pierde no pasa nada: es app del sistema y se cambia con el zip de la ROM
KEY=${KEY:-cambio.keystore}; [ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass armpalcambio -keypass armpalcambio -alias c -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Armpal" 2>/dev/null
apksigner sign --ks "$KEY" --ks-pass pass:armpalcambio --v4-signing-enabled false --out PalOSGuardia.apk build/a.apk; apksigner verify PalOSGuardia.apk; ls -l PalOSGuardia.apk
