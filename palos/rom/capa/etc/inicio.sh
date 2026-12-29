#!/system/bin/sh
# Desde Android 10 el inicio lo reparte el gestor de roles y, si hay varios, pregunta en vez de leer preferred-apps.
# Si nadie tiene ese papel, se lo da a PalOS. En cuanto eliges otro inicio en Ajustes, esto ya no toca nada.
R=android.app.role.HOME; n=0; bien=0; dado=
while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 3; done
# fuera el cartel de «pantalla completa» de Android, que tapaba a Pal al estrenar. Solo para PalOS, y si nadie ha puesto otra cosa
[ "$(settings get global policy_control)" = null ] && settings put global policy_control immersive.preconfirms=com.armpal.palos
# Android reparte los papeles varias veces al arrancar y puede vaciarlo: hasta que no aguanta puesto un rato, no se va
while [ $n -lt 60 ] && [ $bien -lt 6 ]; do
  D=$(dumpsys role 2>/dev/null)
  if [ -n "$(echo "$D" | sed -n "/name=$R\$/,/}/s/.*holders=//p")" ]; then
    bien=$((bien + 1))
    # si la pregunta ya había salido, se cierra y aparece PalOS
    [ -n "$dado" ] && dumpsys activity activities 2>/dev/null | grep mResumedActivity | grep -q ResolverActivity && input keyevent BACK
  else bien=0; echo "$D" | grep -q "name=$R\$" && cmd role add-role-holder $R com.armpal.palos >/dev/null 2>&1; dado=1; fi
  sleep 5; n=$((n + 1))
done
# leer notificaciones viene dado, pero solo la primera vez: si lo quitas en Ajustes, se queda quitado
if [ "$(settings get global palos_avisos)" != 1 ]; then cmd notification allow_listener com.armpal.palos/com.armpal.palos.Notifs && settings put global palos_avisos 1; fi
