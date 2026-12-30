# PalOS ROM (capa del sistema)

No es un Android entero: es la capa que convierte una ROM libre (LineageOS) en PalOS. Se instala con TWRP justo después de la base. Los controladores (cámara, llamadas, WiFi) los pone la base, que tiene que ser **la de tu modelo exacto**.

Qué hace:
- PalOS pasa a ser app del sistema: no se puede desinstalar por error y se sigue actualizando con el APK normal.
- Sale como inicio desde el primer arranque (si los datos están limpios). El inicio de la base se queda de reserva, y si eliges otro en Ajustes se respeta.
- Leer notificaciones viene dado la primera vez. Si lo quitas, no vuelve.
- Sin el cartel de «pantalla completa» de Android tapando a Pal al estrenar (solo se quita para PalOS).
- Encendido propio, tumbado como va el Armpal: el logo sobre negro, «powered by PalOS» y «secured by Brazal». Antes sale unos segundos la pantalla de Samsung: es del cargador de arranque y no se toca, porque ahí un fallo deja el móvil muerto.
- **Cambiar de OS**, una app oculta por si un día lo dejas (abajo).
- **Antivirus**: revisa apps, archivos y el propio sistema (abajo).
- En LineageOS aguanta las actualizaciones (`addon.d`). En /e/OS no: hay que volver a poner el zip después de actualizar la base.

## Instalar
Los pasos y la base recomendada para el Galaxy J7 2017 (SM-J730F/DS) están en [J730F.md](J730F.md). Todavía no se ha puesto en ningún móvil.

`PalOS-quitar.zip` desde el recovery deja la base como estaba. Si habías actualizado PalOS desde sus ajustes, esa versión se queda como app normal y se desinstala a mano. El instalador se niega si el Android es el de Samsung, si es anterior a Android 5, si no cabe o si el zip ha llegado mal. No comprueba el modelo: de eso se encarga el zip de la base.

## Actualizar PalOS
Desde Ajustes, como siempre: Android 10 deja actualizar una app del sistema si la firma es la misma y la versión es mayor (`preparePackageLI` en `PackageManagerService`). La nueva va a `/data` y la de la ROM se queda debajo; al restablecer el móvil se vuelve a la de la ROM. La primera vez hay que permitir a PalOS instalar apps.

## Cambiar de OS (el botón secreto)
No sale en la lista de apps. Se abre marcando **`*#*#276725#*#*`** en el Teléfono (276725 es ARMPAL en las teclas), sin darle a llamar. También se llega desde la calculadora de PalOS, con `×276725` y `cos`. Desde ahí:
- **Usar otro inicio** y **Borrar mis cosas** abren los ajustes de Android.
- **Poner otro sistema** reinicia en el recovery. Hay que mantenerlo pulsado, para que no salte solo.
- **Volver al Android de Samsung** sale solo en un Samsung. En el J7 2017 (lo reconoce por el cargador, `J730F…`) abre una pantalla con el nivel de firmware que necesita, lo que pasa con Knox, una lista de comprobación y los pasos para mandárselos al PC. Hasta que no está todo marcado y la batería al 50 %, no deja entrar en modo descarga.

La marca de Knox no se lee del móvil, porque con otra ROM puesta no es de fiar: en el emulador se puso a 1 y Android leía 0. Con otro sistema puesto, el fusible ya ha saltado.

La app no borra ni instala nada: te lleva al sitio donde se hace. Los pasos para volver a Samsung están en [J730F.md](J730F.md). El fuente está en `cambio/`.

## Antivirus
`guardia/` es la app «Antivirus» (`com.armpal.guardia`). Va como app del sistema y sale en la lista de apps. Brazal, dentro de PalOS, repasa ajustes; esta mira dentro.
- **Apps:** compara firma, nombre y contenido con la lista, y busca mezclas peligrosas (de fuera de una tienda y además con accesibilidad y SMS, nombre de app del sistema, sin icono…). Mira cada app nueva al instalarse. Las de la lista y las que se hacen pasar por el sistema **las para sola**: no se borra nada y se deshace con un toque.
- **Archivos:** apps disfrazadas de foto, `factura.pdf.apk`, nombres con letras al revés, macros, PDF que ejecutan cosas, y lo que haya dentro de los zip. EICAR incluido, para probarlo.
- **Micro, cámara y ubicación:** quién los ha usado y cuándo. Android 10 lo apunta pero no lo enseña.
- **El sistema:** apunta la huella de unas 1000 piezas de `/system` (apps, framework, ajustes, `hosts`) a los cinco minutos de poner la ROM; un centenar de programas internos no se los deja leer SELinux. Compara y avisa si algo cambia sin haber instalado nada. Al poner este zip se vuelve a apuntar (`etc/palos/puesta`).
- Repaso entero una vez al día, cargando.

**La base va firmada con las claves públicas de Android** (test-keys): cualquiera puede firmar una app que el sistema tome por suya. En el emulador, una app firmada así entra como `uid 1000`, que es el propio sistema. El antivirus la para al instalarse, pero lo que lo arregla de raíz es firmar la base (abajo).

**La lista** (`guardia/assets/lista.txt`) la hace `guardia/lista.py` con [stalkerware-indicators](https://github.com/AssoEchap/stalkerware-indicators) de Echap (CC-BY 4.0) y [malware-ioc](https://github.com/eset/malware-ioc) de ESET (BSD). Es muy buena con apps espía y corta con virus corrientes: ahí tiran las mezclas. La app baja la de Echap solo si se pulsa «Actualizar la lista».

Un virus nuevo puede pasar, y la app lo dice. `guardia/prueba/prueba.sh` prueba el motor en el ordenador; `guardia/build.sh` compila.

## Firmar la base con claves propias (opcional)
`firma/` coge el zip de la /e/OS del J7, cambia las claves públicas por unas tuyas y deja otro zip que se instala igual. No toca nada más: ni programas, ni permisos, ni etiquetas de SELinux.
```
firma/firma.py claves CLAVES
sudo firma/base.py CLAVES e.zip e-firmada.zip
sudo firma/prueba.sh e-firmada.zip
```
- **Antes de estrenar el móvil.** Pasar de la base normal a esta, o al revés, obliga a borrar los datos.
- **Guarda `CLAVES` fuera del repo y en dos sitios.** Sin ellas no se puede actualizar la base sin borrar el móvil, y quien las tenga puede firmar apps que manden en él.
- Para pasarle las claves a alguien sin que las vea nadie más: esa persona abre `firma/llavero.html`, apunta su código secreto y da el otro. `firma/entrega.py` las cierra en una página que solo se abre con el secreto.
- Después va el zip de PalOS, como siempre. Las apps de serie que la tienda de /e/ quisiera actualizar se quedan como están: su firma ya no coincide.
- **Probado:** el instalador original del J7 la escribe entera en discos de mentira. La misma herramienta aplicada a la base del emulador arranca, da los mismos permisos a cada app y rechaza la app disfrazada. **Sin probar:** arrancar en un J7.

## La copia de seguridad
`PalOS-copia.zip` se instala desde el recovery **antes** de cambiar nada. Guarda en la microSD la EFS (los IMEI), el módem, el arranque y la tabla de particiones, y comprueba cada fichero. Del móvil solo lee. Lleva datos privados: no la compartas.

## Hacerlo
`./build.sh [PalOS.apk]` y luego `./prueba.sh`. El APK tiene que llevar la firma de siempre. El encendido se dibuja en `arranque.js` con `web/logo.webp`. El de antes, con Pal saltando, sale con `ARRANQUE=pal ./build.sh`.

`prueba.sh` usa sistemas de mentira con las shells de un recovery. Con `./prueba.sh system.img` lo prueba además sobre una copia de una ROM real. **Sin probar en un móvil de verdad.**

Probado además en un Android 11 completo, emulado, con los permisos en modo estricto: arranca, PalOS sale solo como inicio en el primer encendido, si eliges otro se respeta al reiniciar, se actualiza por encima (9.16 a 9.17), el encendido se reproduce, y `*#*#276725#*#*` abre «Cambiar de OS», cuyo botón pide de verdad el reinicio en recovery. Lo que solo se sabrá en el J7: Android 10 con sus controladores, el reinicio en modo descarga y la velocidad.
