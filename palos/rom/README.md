# PalOS ROM (capa del sistema)

No es un Android entero: es la capa que convierte una ROM libre (LineageOS) en PalOS. Se instala con TWRP justo después de la base. Los controladores (cámara, llamadas, WiFi) los pone la base, que tiene que ser **la de tu modelo exacto**.

Qué hace:
- PalOS pasa a ser app del sistema: no se puede desinstalar por error y se sigue actualizando con el APK normal.
- Sale como inicio desde el primer arranque (si los datos están limpios). El inicio de la base se queda de reserva.
- Arranque propio, tumbado como va el Armpal: la línea, el nombre y Pal.
- En LineageOS aguanta las actualizaciones (`addon.d`). En /e/OS no: hay que volver a poner el zip después de actualizar la base.

## Instalar
Los pasos y la base recomendada para el Galaxy J7 2017 (SM-J730F/DS) están en [J730F.md](J730F.md). Todavía no se ha puesto en ningún móvil.

`PalOS-quitar.zip` desde el recovery deja la base como estaba. El instalador se niega si el Android es el de Samsung, si es anterior a Android 5, si no cabe o si el zip ha llegado mal. No comprueba el modelo: de eso se encarga el zip de la base.

## Actualizar PalOS
Desde Ajustes, como siempre: Android 10 deja actualizar una app del sistema si la firma es la misma y la versión es mayor (`preparePackageLI` en `PackageManagerService`). La nueva va a `/data` y la de la ROM se queda debajo; al restablecer el móvil se vuelve a la de la ROM. La primera vez hay que permitir a PalOS instalar apps.

## Hacerlo
`./build.sh [PalOS.apk]` y luego `./prueba.sh`. El APK tiene que llevar la firma de siempre. La animación se dibuja en `arranque.js` con el Pal de `web/pal.js`.

`prueba.sh` usa sistemas de mentira con las shells de un recovery. Con `./prueba.sh system.img` lo prueba además sobre una copia de una ROM real. **Sin probar en un móvil de verdad.**
