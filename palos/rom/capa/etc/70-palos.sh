#!/sbin/sh
# Guarda y repone PalOS cuando LineageOS se actualiza.
. /tmp/backuptool.functions
lista() { cat <<F
priv-app/PalOS/PalOS.apk
etc/preferred-apps/palos.xml
etc/palos/version
etc/palos/inicio.sh
etc/init/palos.rc
etc/permissions/privapp-permissions-palos.xml
priv-app/PalOSCambio/PalOSCambio.apk
priv-app/PalOSGuardia/PalOSGuardia.apk
etc/sysconfig/palos.xml
media/bootanimation.zip
product/media/bootanimation.zip
F
}
case "$1" in
  backup) lista | while read f; do [ -f "$S/$f" ] && backup_file "$S/$f"; done ;;
  restore)
    for d in media product/media; do # la animación nueva de la ROM pasa a ser la original
      [ -f "$S/$d/bootanimation.zip" ] && cp -f "$S/$d/bootanimation.zip" "$S/$d/bootanimation.palos-orig"
    done
    lista | while read f; do [ -f "$C/$S/$f" ] && restore_file "$S/$f"; done ;;
  post-restore)
    grep -q '^ro.palos.version=' "$S/build.prop" || printf '# PalOS>\nro.palos.version=%s\n# <PalOS\n' "$(cat "$S/etc/palos/version")" >>"$S/build.prop" ;;
esac
