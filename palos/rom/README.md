# PalOS ROM (capa del sistema)

No es un Android entero: es la capa que convierte una ROM libre (LineageOS) en PalOS. Se instala con TWRP justo después de la base. Los controladores (cámara, llamadas, WiFi) los pone la base, que tiene que ser **la de tu modelo exacto**.

Qué hace:
- PalOS pasa a ser app del sistema: no se puede desinstalar por error y se sigue actualizando con el APK normal.
- Sale como inicio desde el primer arranque (si los datos están limpios). El inicio de la base se queda de reserva.
- Arranque propio, tumbado como va el Armpal: la línea, el nombre y Pal.
- En bases con `addon.d` (LineageOS) aguanta las actualizaciones.

## Instalar
Borra todo el móvil. Antes: copia de tus cosas, quitar la cuenta de Google y batería por encima del 50 %. En un Samsung, desbloquear y poner TWRP salta Knox para siempre y anula la garantía.

1. TWRP para tu modelo. Haz desde ahí una copia de seguridad y guárdala fuera del móvil; la de **EFS** es la que salva el IMEI.
2. Limpiar > Deslizar para restablecer. Limpiar > Avanzado > System y Cache.
3. Instalar la ROM base y, sin reiniciar, `PalOS-ROM-*.zip`.
4. Reiniciar. El primer arranque tarda unos minutos.
5. En PalOS: Ajustes > Permisos > «Leer notificaciones». Android no deja darlo desde aquí.

Si algo va mal, `PalOS-quitar.zip` desde TWRP deja la base como estaba.

El instalador se niega si el Android es el de Samsung, si es anterior a Android 5, si no cabe o si el zip ha llegado mal. No comprueba el modelo: de eso se encarga el zip de la base.

## Hacerlo
`./build.sh [PalOS.apk]` y luego `./prueba.sh`. El APK tiene que llevar la firma de siempre. La animación se dibuja en `arranque.js` con el Pal de `web/pal.js`.

`prueba.sh` usa sistemas de mentira con las shells de un recovery. **Sin probar en un móvil de verdad.**
