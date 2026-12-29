#!/system/bin/sh
# Desde Android 10 el inicio lo reparte el gestor de roles y, si hay varios, pregunta en vez de leer preferred-apps.
# Si nadie tiene ese papel, se lo da a PalOS. En cuanto eliges otro inicio en Ajustes, esto ya no toca nada.
R=android.app.role.HOME; n=0
while [ $n -lt 150 ]; do # unos cinco minutos: el primer arranque es lento
  D=$(dumpsys role 2>/dev/null)
  if echo "$D" | grep -q "name=$R\$"; then
    [ -n "$(echo "$D" | sed -n "/name=$R\$/,/}/s/.*holders=//p")" ] && exit 0
    cmd role add-role-holder $R com.armpal.palos >/dev/null 2>&1
  fi
  sleep 2; n=$((n + 1))
done
