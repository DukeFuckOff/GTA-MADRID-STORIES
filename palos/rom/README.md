# PalOS ROM (capa del sistema)

No es un Android entero: es la capa que convierte una ROM libre (LineageOS) en PalOS. Se instala con TWRP justo después de la base. Los controladores (cámara, llamadas, WiFi) los pone la base, que tiene que ser **la de tu modelo exacto**.

Qué hace:
- PalOS pasa a ser app del sistema: no se puede desinstalar por error y se sigue actualizando con el APK normal.
- Sale como inicio desde el primer arranque (si los datos están limpios). El inicio de la base se queda de reserva, y si eliges otro en Ajustes se respeta.
- Encendido propio, tumbado como va el Armpal: el logo sobre negro, «powered by PalOS» y «secured by Brazal». Antes sale unos segundos la pantalla de Samsung: es del cargador de arranque y no se toca, porque ahí un fallo deja el móvil muerto.
- **Cambiar de OS**, una app oculta por si un día lo dejas (abajo).
- En LineageOS aguanta las actualizaciones (`addon.d`). En /e/OS no: hay que volver a poner el zip después de actualizar la base.

## Instalar
Los pasos y la base recomendada para el Galaxy J7 2017 (SM-J730F/DS) están en [J730F.md](J730F.md). Todavía no se ha puesto en ningún móvil.

`PalOS-quitar.zip` desde el recovery deja la base como estaba. El instalador se niega si el Android es el de Samsung, si es anterior a Android 5, si no cabe o si el zip ha llegado mal. No comprueba el modelo: de eso se encarga el zip de la base.

## Actualizar PalOS
Desde Ajustes, como siempre: Android 10 deja actualizar una app del sistema si la firma es la misma y la versión es mayor (`preparePackageLI` en `PackageManagerService`). La nueva va a `/data` y la de la ROM se queda debajo; al restablecer el móvil se vuelve a la de la ROM. La primera vez hay que permitir a PalOS instalar apps.

## Cambiar de OS (el botón secreto)
No sale en la lista de apps. Se abre marcando **`*#*#276725#*#*`** en el Teléfono (276725 es ARMPAL en las teclas), sin darle a llamar. También se llega desde la calculadora de PalOS, con `×276725` y `cos`. Desde ahí:
- **Usar otro inicio** y **Borrar mis cosas** abren los ajustes de Android.
- **Poner otro sistema** reinicia en el recovery y **Volver al Android de Samsung**, en modo descarga. Hay que mantenerlos pulsados, para que no salten solos.

La app no borra ni instala nada: te lleva al sitio donde se hace. Los pasos para volver a Samsung están en [J730F.md](J730F.md). El fuente está en `cambio/`.

## Hacerlo
`./build.sh [PalOS.apk]` y luego `./prueba.sh`. El APK tiene que llevar la firma de siempre. El encendido se dibuja en `arranque.js` con `web/logo.webp`. El de antes, con Pal saltando, sale con `ARRANQUE=pal ./build.sh`.

`prueba.sh` usa sistemas de mentira con las shells de un recovery. Con `./prueba.sh system.img` lo prueba además sobre una copia de una ROM real. **Sin probar en un móvil de verdad.**

Probado además en un Android 11 completo, emulado, con los permisos en modo estricto: arranca, PalOS sale solo como inicio en el primer encendido, si eliges otro se respeta al reiniciar, se actualiza por encima (9.16 a 9.17), el encendido se reproduce, y `*#*#276725#*#*` abre «Cambiar de OS», cuyo botón pide de verdad el reinicio en recovery. Lo que solo se sabrá en el J7: Android 10 con sus controladores, el reinicio en modo descarga y la velocidad.
