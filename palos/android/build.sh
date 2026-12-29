#!/bin/bash
# Compila PalOS.apk sin Android Studio. En Ubuntu:
#   apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-8-jdk-headless
# Uso: ./build.sh /ruta/android.jar   (API 28 o más; vale android-all-9 de Robolectric, en Maven Central)
set -euo pipefail
cd "$(dirname "$0")"
API=${1:?falta la ruta a android.jar (API 28+)}
RES=${RES:-/usr/lib/android-sdk/platforms/android-23/android.jar}
JAVAC=${JAVAC:-/usr/lib/jvm/java-8-openjdk-amd64/bin/javac}
rm -rf build && mkdir -p build/gen build/cls build/assets
cp ../web/*.html ../web/*.js ../web/*.css ../web/*.txt ../web/*.woff2 ../web/*.webp build/assets/
aapt package -f -m -J build/gen -M AndroidManifest.xml -S res -A build/assets -I "$RES" -F build/u.apk
"$JAVAC" -nowarn -encoding UTF-8 -source 7 -target 7 -bootclasspath "$API:${JAVAC%/bin/javac}/jre/lib/rt.jar:${JAVAC%/bin/javac}/jre/lib/jce.jar" -d build/cls $(find src build/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=21 --output=build/classes.dex build/cls
(cd build && aapt add u.apk classes.dex >/dev/null)
zipalign -f 4 build/u.apk build/a.apk
# La clave no se sube al repo: guárdala, sin ella no se puede actualizar encima.
KEY=${KEY:-palos.keystore}
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass palosdev -keypass palosdev -alias palos -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=PalOS"
apksigner sign --ks "$KEY" --ks-pass pass:palosdev --v4-signing-enabled false --out ../PalOS-v8.apk build/a.apk
apksigner verify --verbose --min-sdk-version 21 ../PalOS-v8.apk | head -4
