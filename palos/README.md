# PalOS v2

El sistema del **Armpal** sin pantalla plegable. No tiene nada que ver con el juego, solo comparte repo.

- **Mundos**: varias pantallas de inicio, cada una con su color, fondo, reloj, widgets, iconos y favoritos. Se cambia deslizando.
- **Pal**: la carita del inicio, simple o avanzada (el planeta). Reacciona a la batería, el calor, la red, los avisos y la hora.
- **Panel lateral**: arrastra la pestaña del borde derecho hacia la izquierda.
- **Rumbo**: navegador propio con la barra abajo, bloqueo de anuncios básico y modo «Solo leer».
- **Nube**: carpeta `PalOS/` en cualquier WebDAV (Koofr, Nextcloud...). Los archivos solo se bajan al abrirlos y las descargas de Rumbo van directas allí.
- **Gesto de muñeca**: girar dos veces rápido abre la linterna, el panel o Rumbo.

`web/` es la interfaz (en el navegador, demo con datos de ejemplo) y `android/` el launcher para Android 5 o más. Las webs de Rumbo van en WebViews sin acceso a `window.Pal`.

## Instalar
1. Abre `PalOS-v2.1.apk` y acepta instalar apps desconocidas. Va encima de la v1 sin perder nada.
2. Ajustes → Permisos: «Panel encima de otras apps» y «Leer notificaciones».
3. «Launcher por defecto» → PalOS.
4. Nube: pide una contraseña **de aplicación** a tu proveedor, no uses la principal.

Compilar: `android/build.sh`. Hace falta `palos.keystore` (no está en el repo) para poder actualizar encima.
