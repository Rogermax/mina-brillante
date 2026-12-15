#!/bin/bash
# Genera MinaBrillante.apk (marco que carga https://rogermax.github.io/mina-brillante/). Uso: bash build_apk.sh <versionCode> <versionName>
set -e
D=$(cd "$(dirname "$0")" && pwd); M=$D/..; B=/tmp/apkbuild; VC=${1:-1}; VN=${2:-1.0}
AJ=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf $B; mkdir -p $B/assets $B/obj $B/gen
# Desde 2.6 el juego se carga de la web (ver web/build_web.py); la APK solo lleva la migración y la pantalla sin conexión
cp $D/assets/*.html $B/assets/
sed "s/VCODE/$VC/; s/VNAME/$VN/" $D/AndroidManifest.xml > $B/AndroidManifest.xml
mkdir -p $B/gen/com/minabrillante/app
REPO=""; TOKEN=""; [ -f $D/feedback.properties ] && . $D/feedback.properties
printf 'package com.minabrillante.app;\nclass Config{static final String REPO="%s";static final String TOKEN="%s";}\n' "$REPO" "$TOKEN" > $B/gen/com/minabrillante/app/Config.java
aapt package -f -m -J $B/gen -M $B/AndroidManifest.xml -S $D/res -I $AJ
javac -source 8 -target 8 -bootclasspath $AJ -classpath $AJ -d $B/obj $B/gen/com/minabrillante/app/R.java $B/gen/com/minabrillante/app/Config.java $D/src/com/minabrillante/app/*.java 2>&1 | grep -v "warning\|^Picked up\|^Note" || true
dalvik-exchange --dex --output=$B/classes.dex $B/obj
aapt package -f -M $B/AndroidManifest.xml -S $D/res -A $B/assets -I $AJ -F $B/u.apk
(cd $B && aapt add u.apk classes.dex >/dev/null)
zipalign -f 4 $B/u.apk $B/a.apk
[ -f $D/mina.keystore ] || { echo "Falta android/mina.keystore (no está en el repo; pídesela a Roger). Sin ella la APK no se instala encima de la actual." >&2; exit 1; }
apksigner sign --ks $D/mina.keystore --ks-pass pass:minabrillante --ks-key-alias mina --out $M/MinaBrillante.apk $B/a.apk
apksigner verify $M/MinaBrillante.apk && ls -la $M/MinaBrillante.apk
