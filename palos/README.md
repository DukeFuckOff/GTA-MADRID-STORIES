# PalOS v1

El sistema del **Armpal** sin pantalla plegable. No tiene nada que ver con el juego, solo comparte repo.

La mini pantalla always-on del Armpal con flip pasa a ser aquí un **panel lateral**: arrastra la pestaña del borde derecho hacia la izquierda (con unos 45 px basta).

- `web/`: la interfaz. En el navegador es una demo: memoria, modelo y notificaciones son de ejemplo.
- `android/`: el launcher (Android 5 o más). Mete `web/` en una WebView y le pasa los datos reales por `window.Pal`. `Edge.java` pinta la pestaña y el panel encima de cualquier app.
- `PalOS-v1.apk`: ya compilado.

## Instalar
1. Abre el APK en el móvil y acepta instalar apps desconocidas.
2. Abre PalOS → Ajustes → Permisos y activa «Panel encima de otras apps» y «Leer notificaciones».
3. «Launcher por defecto» → PalOS. Para volver atrás, elige otro en el mismo sitio.

La linterna necesita Android 6 o más. Compilar: ver `android/build.sh`.
