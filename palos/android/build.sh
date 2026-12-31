#!/bin/bash
# Compila PalOS.apk sin Android Studio. En Ubuntu:
#   apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-8-jdk-headless
# Uso: ./build.sh /ruta/android.jar   (API 28 o más; vale android-all-9 de Robolectric, en Maven Central)
set -euo pipefail
cd "$(dirname "$0")"
API=${1:?falta la ruta a android.jar (API 28+)}
RES=${RES:-/usr/lib/android-sdk/platforms/android-23/android.jar}
JAVAC=${JAVAC:-/usr/lib/jvm/java-8-openjdk-amd64/bin/javac}
# Android 9 no trae TLS 1.3, y sin él no hay depuración inalámbrica: Conscrypt (Google, Apache 2.0), de Maven Central y con su huella comprobada
CON=${CON:-libs/conscrypt-android-2.5.2.aar}
[ -f "$CON" ] || { mkdir -p "$(dirname "$CON")"; curl -fsS -o "$CON" https://repo1.maven.org/maven2/org/conscrypt/conscrypt-android/2.5.2/conscrypt-android-2.5.2.aar; }
echo "42d18979caf53f5ef68548c76d4c98b41adb910a32ad9448133f9c5b20bd65a3  $CON" | sha256sum -c --quiet
rm -rf build && mkdir -p build/gen build/cls build/assets
cp ../web/*.html ../web/*.js ../web/*.css ../web/*.txt ../web/*.woff2 ../web/*.webp build/assets/
aapt package -f -m -J build/gen -M AndroidManifest.xml -S res -A build/assets -I "$RES" -F build/u.apk
# solo los procesadores que llevan los móviles
unzip -qo "$CON" classes.jar 'jni/arm*' -d build/con && mkdir -p build/lib && mv build/con/jni/* build/lib/
"$JAVAC" -nowarn -cp build/con/classes.jar -encoding UTF-8 -source 7 -target 7 -bootclasspath "$API:${JAVAC%/bin/javac}/jre/lib/rt.jar:${JAVAC%/bin/javac}/jre/lib/jce.jar" -d build/cls $(find src build/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=21 --output=build/classes.dex build/cls build/con/classes.jar
(cd build && aapt add u.apk classes.dex >/dev/null && zip -q0X u.apk $(find lib -name '*.so'))
zipalign -f -p 4 build/u.apk build/a.apk
! unzip -v build/a.apk | grep '\.so$' | grep -v Stored || { echo 'las .so tienen que ir sin comprimir'; exit 1; }
# La clave no se sube al repo: guárdala, sin ella no se puede actualizar encima.
KEY=${KEY:-palos.keystore}
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass palosdev -keypass palosdev -alias palos -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=PalOS"
apksigner sign --ks "$KEY" --ks-pass pass:palosdev --v4-signing-enabled false --out ../PalOS-v8.apk build/a.apk
apksigner verify --verbose --min-sdk-version 21 ../PalOS-v8.apk | head -4
