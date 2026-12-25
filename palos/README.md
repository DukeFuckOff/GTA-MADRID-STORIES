# PalOS v3

El sistema del **Armpal** sin pantalla plegable. No tiene nada que ver con el juego, solo comparte repo.

- **Temas**: Ónix (esfera labrada), Vector (futurista, cinta de minutos), Esmalte (lacado con reflejo soleil), Porcelana (claro), Búnker (terminal retro) y Clásico. La esfera es la pantalla y Pal ocupa la ventana de la fase lunar. Los colores salen de uno solo (`web/base.js`) y el aspecto está en `web/temas.css` e `index.html` (`.lux`).
- **Mundos**: varias pantallas de inicio, cada una con su tema, color, fondo, reloj, widgets, iconos y favoritos. Se cambia deslizando.
- **Pal**: la carita del inicio, simple o avanzada (el planeta). Reacciona a la batería, el calor, la red, los avisos y la hora, y elige el color que más resalta sobre el fondo.
- **Pantalla apagada**: hora y widgets sobre negro puro. En Android puede salir al pulsar el botón de apagar (Personalizar → Apagado); la segunda pulsación apaga de verdad. No sale en llamadas ni con menos del 15 %.
- **Panel lateral**: arrastra la pestaña del borde derecho hacia la izquierda.
- **Rumbo**: navegador propio con la barra abajo, bloqueo de anuncios básico y modo «Solo leer».
- **Nube**: carpeta `PalOS/` en cualquier WebDAV (Koofr, Nextcloud...). Los archivos solo se bajan al abrirlos y las descargas de Rumbo van directas allí.
- **Gesto de muñeca**: girar dos veces rápido abre la linterna, el panel o Rumbo.

`web/` es la interfaz (en el navegador, demo con datos de ejemplo) y `android/` el launcher para Android 5 o más. Las webs de Rumbo van en WebViews sin acceso a `window.Pal`.

## Instalar
1. Abre `PalOS-v3.1.apk` y acepta instalar apps desconocidas. Va encima de las anteriores sin perder nada.
2. Ajustes → Permisos: «Panel encima de otras apps» y «Leer notificaciones».
3. «Launcher por defecto» → PalOS.
4. Nube: pide una contraseña **de aplicación** a tu proveedor, no uses la principal.

Compilar: `android/build.sh`. Hace falta `palos.keystore` (no está en el repo) para poder actualizar encima.

Fuentes con licencia SIL OFL, detalle en `web/licencias.txt`.
