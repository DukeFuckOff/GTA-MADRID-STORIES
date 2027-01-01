# PalOS 9

El sistema del **Armpal**, para el de pantalla normal y para el plegable. No tiene nada que ver con el juego, solo comparte repo.

- **La línea**: la barra de abajo es la correa y su borde negro, la línea. Enseña lo que está en marcha (temporizador, crono, avisos) y, si tiras de ella, sube el buscador: abre apps, calcula, convierte, apunta, pone temporizadores o busca en la web (`pide()` en `web/palos.js`). Todo se entiende en el propio móvil; el dictado lo pone Android.
- **Modo brazo**: levantas el antebrazo y la pantalla se enciende con lo justo (hora, música, crono, batería y cuántos avisos, nunca su texto); lo bajas y se queda en negro hasta que Android la apaga. Al andar o correr salen la hora enorme y cuatro botones: música, crono, linterna y Pal. Deslizar de lado cambia de canción. La detección está en `Brazo.java` (solo acelerómetro) y la pantalla en `brazo()` de `web/palos.js`. No quita el bloqueo. Va apagado de serie porque mantiene el sensor despierto y gasta más; se para con menos del 15 %.
- **Hablar con Pal**: mantén pulsado «Pídeme algo», el micro o a Pal en su charla, habla y suelta. Lo que está claro lo hace (temporizador, notas, cuentas, volumen, abrir algo); lo demás lo contesta. La voz es la del móvil (`Voz.java`) y el oído, su reconocimiento de voz (`Oido.java`), que según el móvil pasa por Google.
- **Cristal líquido**: el tema Líquido dobla lo que hay detrás de cada pieza con un mapa de desplazamiento a su medida (`web/vidrio.js`). Necesita un WebView moderno; en los viejos, o si el móvil va a tirones, queda cristal liso.
- **Un truco por tema**: Líquido dobla lo de detrás; Armpal es satén con la correa desenfocada; en Ónix una raya de luz cruza la piedra; Vector tiene un planeta al amanecer y mira al tocar; Esmalte refleja una ventana; Porcelana está en relieve y se hunde; Búnker brilla como un tubo; Clásico son cartulinas con sombra. Todo son degradados y transformaciones (`#lz` la luz, `#tq` la huella del dedo, `WALL` en `web/base.js`), y se apaga solo si el móvil no llega.
- **Movimiento**: cada app es su icono estirado, con muelles (`paso()` y `dibuja()` en `web/palos.js`). Se puede interrumpir, coger con el dedo desde la correa o abrir otra mientras la anterior vuelve. Si el móvil no llega a los fotogramas, quita solo el desenfoque y el giro.
- **Iconos**: 31 dibujos macizos propios en `web/iconos.js`, con tres tintas. Cada tema los imprime distinto (cristal, cromo, oro grabado, rayado, esmalte, tecla, píxel y color) y se pueden mezclar en Personalizar > Iconos.
- **Pal suelto**: tócalo y sale de su sitio, cae en la correa y salta. Se coge, se lanza y vuelve solo a los 15 segundos. Tiene armario y diez caras. Su bocadillo abre la charla.
- **Come avisos**: en el panel, Pal se traga las notificaciones. En Android las quita de verdad, menos las que el sistema no deja.
- **Modos**: Estudio (25 minutos sin que PalOS te avise), Gym (series y descansos) y Dormir. No cambian el «no molestar» de Android.
- **Cartel**: letras enormes giradas hacia quien tienes delante. En la línea, «enseña gracias».
- **Tápalo para dormirlo**: con la palma o la manga, usando el sensor de proximidad. Se activa en Ajustes.
- **Mantener pulsada una app** abre sus atajos; si arrastras, la mueves.
- **Dos a la vez**: las apps de PalOS se parten la pantalla; la línea entre ellas se arrastra.
- **Apaisado**: el Armpal va tumbado en el antebrazo. El inicio es una rejilla libre de 18 medias columnas por 4 filas (`plantilla()` en `web/base.js`) con reloj, widgets, Pal, hotbar, carpetas y apps. Mantén pulsado para mover, estirar o quitar.
- **Todo en horizontal**: una ventana propia pide giro y arrastra a las demás apps (`Edge.java`). Se apaga en Ajustes.
- **Temas**: Líquido (cristal, el que sale puesto), Armpal (blanco, celeste y líneas negras), Ónix (negro y champán), Vector (futurista, cinta de minutos), Esmalte (lacado con reflejo soleil), Porcelana (claro), Búnker (terminal retro) y Clásico. Los colores salen de uno solo (`web/base.js`) y el aspecto está en `web/temas.css` e `index.html` (`.lux`).
- **Mundos**: varias pantallas de inicio, cada una con su tema, color, fondo, reloj, distribución y favoritos. Se cambia desde el panel; deslizando pasas de página.
- **Pal**: cada tema lo fabrica con su material (`web/pal.js`): goma, cristal, piedra, vinilo, esmalte, porcelana, píxel o papel. Es una forma blandita con dos ojos y sin boca: se expresa con la postura (`POSE`) y la mirada. Reacciona a la batería, el calor, la red, los avisos y la hora.
- **Pal piensa**: charla con la IA que elija quien lleva el móvil, con su propia clave (`Ia.java`, cifrada en el móvil): Gemini, Groq, OpenRouter, Mistral, ChatGPT, Claude, DeepSeek u otra que hable el formato de OpenAI. Los modelos se piden a cada servicio, no hay nombres fijos. Lo que sabe del Armpal está en `web/sabe.js` y cada uno puede añadir apuntes. Las acciones que propone la IA son botones, nunca se hacen solas. Sin clave contesta solo lo del Armpal.
- **Brújula**: el buscador de Rumbo. Directorio propio, tu rastro (páginas y titulares que has visto, solo en el móvil), Wikipedia y el índice abierto de Mwmbl (`Busca.java`), todo ordenado por `web/brujula.js`. Sin anuncios. El índice es mucho más pequeño que el de Google, así que también se puede preguntar fuera.
- **Pantalla apagada**: hora y widgets sobre negro puro. En Android puede salir al pulsar el botón de apagar (Personalizar → Apagado); la segunda pulsación apaga de verdad. No sale en llamadas ni con menos del 15 %.
- **Panel lateral**: arrastra la pestaña del borde derecho hacia la izquierda.
- **Rumbo**: navegador propio con la barra abajo, bloqueo de anuncios básico y modo «Solo leer».
- **Nube**: carpeta `PalOS/` en cualquier WebDAV (Koofr, Nextcloud...). Los archivos solo se bajan al abrirlos y las descargas de Rumbo van directas allí.
- **Gesto de muñeca**: girar dos veces rápido abre la linterna, el panel o Rumbo.

`web/` es la interfaz (en el navegador, demo con datos de ejemplo) y `android/` el launcher para Android 5 o más. Las webs de Rumbo van en WebViews sin acceso a `window.Pal`.

Sin probar en un móvil de verdad: sensores, voz, micrófono, cámara, alarmas, teclado, bloqueo, actualizador y lo que rinde el cristal.

## Instalar
1. Abre `PalOS-v8.apk` y acepta instalar apps desconocidas. Va encima de las anteriores sin perder nada. Desde la 9.0, las siguientes se instalan solas en Ajustes → PalOS.
2. Ajustes → Permisos: «Panel encima de otras apps» y «Leer notificaciones».
3. «Launcher por defecto» → PalOS.
4. Nube: pide una contraseña **de aplicación** a tu proveedor, no uses la principal.

5. Para que Pal piense: app Pal → ajustes → elegir IA y pegar su clave. Con Google es para uso propio: no deja repartir en Europa una app con el plan gratis.

Compilar: `android/build.sh`. Hace falta `palos.keystore` (no está en el repo) para poder actualizar encima.

Fuentes con licencia SIL OFL, detalle en `web/licencias.txt`.

## Se adapta al móvil (9.2)
`web/movil.js` es el único sitio donde se decide. `Bridge.movil()` cuenta qué piezas hay (sensores, cámara, linterna, SIM, memoria, versión) y no sale del móvil.
- **Lo que no puede, no sale**, y si hay otra manera se usa: sin flash, linterna de pantalla; sin sensor de proximidad, dos toques en el fondo; sin acelerómetro, el modo marcha se abre en Ajustes. Para una función nueva: su línea en `LISTA` y, si es una app, en `PIEZA`.
- **Efectos en tres niveles** (`nivel()` en `web/palos.js`): ligero, normal (sin lente) y a tope. En automático Pal mide medio segundo de fotogramas en la bienvenida; baja si luego va a tirones, si pasa de 43 °C o en ahorro, y a los tres días vuelve a probar uno más. Lo medido va con el modelo y no viaja en la copia de la nube.
- **Tamaño** (`talla()`): la interfaz está dibujada para unos 640 x 360 y en pantallas muy distintas se escala entera. `EZ` es la escala: quien use coordenadas de pantalla tiene que pasar por `loc()` o `caja()`.
- **Motor web viejo**: si no entiende el código, sale un aviso que lleva a actualizarlo (al final de `web/index.html`, escrito a la antigua).

En pantallas con agujero, Android deja una franja negra a ese lado: no se dibuja debajo.

## Modo TEST (9.2.2)
En la calculadora: `×5727` y `cos`. Está en `web/prueba.js` y no sale en Recientes ni en la lista de apps.
- **Solo**: 22 comprobaciones automáticas (`AUTO`). Una nueva es una línea que devuelve `bien`, `ojo` o `mal`.
- **A mano** (`MANO`): lo que hay que mirar o tocar, con su visto o su equis.
- **Simular** (`SIM`): datos de mentira un minuto; no se guardan.
- **Informe**: texto para copiar, sin avisos, contactos, notas ni apps. Los fallos de la interfaz se apuntan siempre, con lo que va entre comillas tachado. Nada sale del móvil ni entra en la copia de la nube.

`Prueba.java` da los sensores en directo y los datos técnicos; se apagan al salir.

## Cambiar de OS (9.16)
En la calculadora: `×276725` (ARMPAL en el teclado del móvil) y `cos`. Tampoco sale en Recientes ni en la lista de apps.
- Sin ROM: guardar la copia, volver al inicio de antes, desinstalar, quitar cuentas y dejarlo de fábrica. PalOS no borra nada: abre la pantalla de Android y ella pregunta.
- Con la ROM: sale además el botón que abre `com.armpal.cambio`, y solo si es una app del sistema. Es la misma que se abre marcando `*#*#276725#*#*`.

## Pal contesta y llama por el nombre (9.22)
- `web/gente.js`: «llama a mamá», «dile a Lucía que llego tarde», «whatsapp a Marcos…». Los contactos se piden al usarlo y no salen del móvil. **Nunca llama ni envía solo**: propone, tocas tú, y el mensaje se abre escrito para que lo mandes. Con el móvil bloqueado, nada.
- `sabida()` en `palos.js`: hora, día, batería, próxima alarma y qué hay hoy o mañana, al momento y sin clave ni internet.
- Pal habla en el idioma de su voz: `idioma.voz()`.

## Volver a Android en el móvil de pruebas (9.21)
Solo sale en un Galaxy J7 2017 (`Vuelta.prueba()`: modelo `SM-J730…` o aparato `j7y17…`), arriba en Ajustes o pidiendo «volver a android» o «knox».
- **Sin ROM**: PalOS se aparta (para `Edge`, así que ni panel, ni giro, ni reposo) y abre el inicio de Samsung. Si PalOS es el inicio fijo, antes se elige el otro en Android. Al abrir PalOS vuelve todo. Las alarmas siguen.
- **Con la ROM**: usa el inicio de reserva o abre «Cambiar de OS» para el modo descarga.
- **Knox** solo se lee (`ro.boot.warranty_bit`), y solo con el Android de Samsung: con otra ROM esa propiedad puede decir 0 aunque haya saltado, así que ahí se da por saltado. Si ha saltado no hay manera de devolverlo, y la pantalla lo dice.

## Copia en un archivo (9.21)
`web/archivo.js`. Mundos, notas, alarmas, ajustes y fotos de fondo en un `.json` que se guarda donde elijas; sin claves. Al traerla se pregunta y se puede deshacer. Un archivo ajeno puede venir trucado: `limpia()` quita lo que parezca código fuera de los textos, y vale también para la nube.

## Fondos y capturas (9.16)
Un fondo nuevo que sea claro o muy cargado va en `CLARAS` o `FUERTES` (`web/palos.js`): con un tema oscuro llevan un velo y los widgets se oscurecen, para que se lea.
Los fondos nuevos y los rehechos están en `web/escenas.js`; las capturas de cada tema para la página 3D y la web las hace `muestra/fotos.js`.

## Encendido, Brazal y avisos (9.3)
- **Encendido**: rehecho en la 9.5. Una vez por arranque (`Bridge.arranque`), siempre con los colores de la marca. Un toque lo salta. Se repite en Ajustes > PalOS.
- **Brazal** (`web/brazal.js`, `Brazal.java`): la seguridad. Seis piezas: cerradura, parches, cifrado, puertas, apps y llaves. Repasa ajustes y permisos; **no es un antivirus** y la interfaz lo dice. Java da los hechos y la nota de cada app (`nota()`); PalOS no cambia nada, solo lleva al ajuste de Android. De guardia mira cada app nueva mientras `Edge` está vivo. En Rumbo, `Brazal.raro()` huele la dirección antes de entrar. Las apps de las que te fías se guardan con su firma en `localStorage.palbrz`, fuera de la copia de la nube. No pide ningún permiso nuevo.
- **Avisos**: tocar uno en el panel saca abrir, quitar y contestar (`Notifs.cmd`). La respuesta la manda la app que avisó, con el mismo botón que ya trae el aviso; si no lo trae, no sale. Con el móvil bloqueado, nada. Lo que se come Pal se puede releer hasta cerrar PalOS (solo en memoria).
- **Volumen**: con PalOS delante, los botones sacan nuestra barra. En llamada, los de Android.
- **Bloqueo**: se dibuja con la pantalla apagada (`Aod.prepara`), y el reposo no enciende la pantalla hasta estar pintado (`Aod.lista`), para que no se cuele el de Android. La interfaz le dice a Android su color de fondo (`Bridge.fondo`) y así no hay fogonazo blanco. Falta verlo en el móvil. El PIN o el patrón los sigue pidiendo Android, en vertical si el móvil es así.

## Cielo y brillo (9.4)
- **Cielo** (`web/cielo.js`, `Cielo.java`): el tiempo. Escribes el sitio, no se pide la ubicación; al servicio le llega ese nombre al buscar y luego el punto redondeado a dos decimales. Hay widget, línea en la pantalla de reposo, «¿va a llover?» en la línea y Pal avisa si va a mojar. Lo último se guarda en `localStorage.palcie`, fuera de la copia de la nube: sin red sigue valiendo hasta que se acaban las horas. Se refresca cada 45 minutos con la pantalla encendida.
- Los datos son de [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, hay que citarlos). **El servicio gratis es solo para uso no comercial**: si el Armpal se vende, hay que pagar su plan o montar el servidor propio, que es de código abierto.
- **Brillo**: en el panel, debajo del volumen. El sol lo pone en automático si el móvil tiene sensor de luz. Pide «modificar ajustes del sistema» la primera vez.

## Arranca siempre (9.4.1)
PalOS es la pantalla de inicio: si no arranca, no hay móvil. Tres redes: `cura()` en `web/base.js` quita de los mundos lo que no se puede dibujar; `sana()` en `web/palos.js` devuelve al valor de serie cada dato que no sea de su clase (también en las copias de la nube); y si aun así peta, `index.html` prueba una vez con los ajustes de serie. Lo roto queda en `localStorage.palrota`. Un dato nuevo en `S` ya va protegido por el valor con el que nace.

## Lo que trae cualquier móvil (9.5)
- **Encendido** (`web/enciende.js`): pantalla negra y el logo (`logo.webp`), sin frases ni barra de carga. Por detrás espera a que PalOS esté listo (`K.listo()`), con un tope de 9 segundos. Antes sale el arranque de Android, que solo se puede cambiar desde la ROM.
- **Tonos** (`TONO`, `AVISO` y `ALARMA` en `web/sonido.js`): 14 de llamada, 9 de aviso y 5 de alarma, además del de cada tema. Todos calculados, sin grabaciones de nadie. Se eligen en Ajustes > Tonos y volumen, y si los pones en Android se cambian allí solos.
- **Volumen de cada cosa y sonar, vibrar o silencio** (`Trastos.java`). La alarma nunca baja a cero. El silencio pide el permiso de «no molestar» la primera vez (`ACCESS_NOTIFICATION_POLICY`, nuevo).
- **Grabadora** (`Graba.java`): el micro solo se abre al tocar el botón rojo y mientras tanto hay un aviso fijo con «Parar». Guarda en la carpeta Grabaciones. Nada sale del móvil si no lo compartes.
- **Luz cálida**: un velo sobre la pantalla, siempre o de 22 a 7. Se quita solo cuando PalOS pide un permiso. En los permisos que abre otra app, Android puede no dejar tocar: hay que quitarla un momento.
- **Hora en el mundo** en Tiempo y **cuánto tarda en apagarse** la pantalla en Ajustes.
- El tema de serie es **Armpal**. La 8 dejaba puesto Líquido sin preguntar; a quien siga con él se le devuelve una vez (`v95`).

## El plegable (9.8)
El mismo PalOS, con otra forma. Se activa con `#plegable` y se fía de la forma de su ventana: alargada (1012 x 360) es la pantalla de fuera; casi cuadrada (856 x 733) son las dos de dentro. Cada mitad mide como la del no plegable, así que nada se rehace.
- **Arriba se mira, abajo se toca**: abierto, `#os` es la mitad de abajo (inicio, panel, buscador, teclado y personalizar) y las apps suben a la de arriba, que tiene las `y` negativas (`RA()` en `palos.js`, `pliega.css`). Entre las dos hay 19 px de bisagra donde nunca se pinta nada útil.
- **Apps en las dos** (`MESA`): Calculadora, Música, Teléfono, Calendario y Cámara se reparten. El resto se agranda con el botón de la barra. «Dos a la vez» pone una en cada pantalla, y el teclado se queda la de abajo entera.
- **La de arriba se edita como el inicio** (9.9): es otra página, guardada en `up` dentro de cada mundo (`ups()`, `lst()`, `todas()`). Mantén pulsado, arrastra, estira, quita o pasa cosas de una pantalla a otra. Nace con dos widgets nuevos, Hoy y Lo que viene, que también están en el PalOS normal.
- **Junta o separada** (9.10): `ANG` es el ángulo de la bisagra. Desde 165 grados `#os` lleva `una` (una sola pantalla, sin franja, apps enteras y dos apps lado a lado); por debajo de 155 lleva `sep` (portátil). `S.dob` en Ajustes, Pantalla plegable, lo fija en `una` o `dos`. Lo cambia `dobla()` sin redibujar, para no perder lo que se escribe.
- **Ratón** (`#pad`, `#fle`): separada, con una app arriba, la mitad de abajo mueve una flecha, pulsa y desplaza. Solo manda sobre PalOS, no sobre otras apps ni webs de Android.
- **En Android**: `Pal.bisagra()` es true si hay sensor de ángulo (tipo 36, Android 11), y entonces PalOS arranca como plegable sin `#plegable`. `Main` manda cada cambio con `PalUI.dobla()`. Sin probar en un plegable real.
- Al abrir o cerrar, lo que tengas delante cambia de pantalla contigo (`cambia()`).
- `plegable/` es la página para probarlo, con el móvil dibujado que se abre y se cierra. En local usa el enlace `plegable/palos` a `web/`; publicada, los archivos van en `palos/`. No hay plegable fabricado.

## Un juego de iconos por tema (8.3)
`web/juegos.js`. Cada tema construye los suyos con otra pieza: Armpal con línea gruesa de cantos redondos, Líquido con una pieza de color bajo otra de vidrio, Ónix con hilo de oro sin caja, Vector con módulos en una rejilla de 4x4, Esmalte con insignias de silueta distinta, Porcelana con objetos en relieve, Clásico con pegatinas y Búnker con píxeles (`iconos.js`). Esmalte y Clásico parten del mismo dibujo base. Se pueden mezclar en Personalizar > Iconos.

## Cualquier app, vestida como el tema (8.5)
`web/tinte.js`. No hay lista de apps: se coge el icono que trae cada una, se separa el dibujo del fondo (aunque sea un degradado), se reduce a dos tintas y se fabrica con el material del tema. En Android 8 o más se parte de la capa del dibujo que da el sistema (`Bridge.capa`); en Android 13, de la silueta si lo demás falla. Si el icono es una ilustración que no se puede separar, se queda entero en claros y oscuros. Todo en el móvil, sin red. Se apaga en Personalizar > Iconos y, app por app, manteniéndola pulsada.

## Un sistema entero (9.0)
- **Bienvenida**: tema, brazo, permisos y tres gestos. Se repite desde Ajustes.
- **Sonidos** (`web/sonido.js`): la misma melodía calculada con el material de cada tema, sin grabaciones. `Tonos.java` los guarda para la alarma y puede ponerlos como tonos del móvil.
- **Teclado** (`web/teclado.js`, `web/teclado.html`, `Tecla.java`): a todo el ancho o con las letras a un lado (`S.ka`: `A`, `R`, `L`), escritura sin levantar el dedo, tildes y lo copiado. Funciona en todas las apps. No tiene red, no aprende ni guarda lo que escribes, y en las contraseñas no hay sugerencias ni copias. El diccionario es `web/palabras.js` (licencia en `licencias.txt`).
- **Bloqueo**: es `Aod.java`, delante del bloqueo de Android. Enseña qué app avisa, nunca el texto. El PIN lo sigue pidiendo Android.
- **Apps de la casa** (`web/casa.js`, `Casa.java`, `Disco.java`, `Citas.java`, `Camara.java`): música, galería, archivos, calendario, alarmas, teléfono y cámara. La cámara hace fotos, no vídeo. El calendario del móvil solo se lee; las citas nuevas se quedan en PalOS. Se puede volver a las apps del móvil en Ajustes.
- **Copiado** (`Copias.java`): en memoria y una hora; solo lo fijado se guarda. No sube a la nube ni lo ve la IA. Desde Android 10 solo se puede leer con PalOS delante o con su teclado puesto.
- **Captura** (`Captura.java`): directa en PalOS; en otras apps Android pregunta cada vez. El editor pinta, tapa con un bloque macizo y recorta.
- **Ahorro y accesibilidad**: fondo negro y sin efectos al 20 %, letra más grande, más contraste y modo daltónico.
- **Actualizaciones** (`Nueva.java`): mira `version.json` una vez al día. Antes de instalar comprueba la suma, la firma y que sea más nueva; Android pide permiso siempre.

Para sacar versión: subir `versionCode` y `versionName` en el manifiesto y `VER` en `web/palos.js`, compilar, `python3 version.py "novedades"` y subir juntos el APK y `version.json`.

## Idiomas (9.7)

60: español e inglés enteros, y 58 más con lo que más se ve (175 frases por idioma). Lo que falte sale en inglés, o en español en catalán, gallego y euskera. Las frases están en `idiomas/`, en el orden de `00.txt`, y `python3 idiomas/hacer.py` las junta en `web/lenguas.js`. `web/idioma.js` elige (el puesto o el del móvil), traduce lo que se pinta y pone las fechas; a los que algunos navegadores no traen, con los nombres de `fechas.json`.

Árabe, hebreo, persa y urdu giran las apps de derecha a izquierda; inicio, línea y panel no, porque dependen del brazo. Las letras europeas de más van en los `*-ext.woff2`; vietnamita y azerí usan la letra del móvil. El micro escucha en el idioma puesto y la IA contesta en él. El teclado de PalOS sigue siendo solo latino.

La bienvenida empieza por el saludo en varios idiomas, elegir idioma y los ajustes básicos. En el móvil la página no puede recargarse sola: lo hace `Pal.recarga()`, y la bienvenida sigue donde estaba.

## Presentación en 3D (`muestra/`)
Página aparte con el modelo del plegable (Roblox Studio > `modelo.py` > `modelo.json`), que se abre por su bisagra, y PalOS funcionando dentro. `img/` son capturas reales de PalOS con la forma de cada pantalla. Para verla en local hace falta un enlace `muestra/palos` a `web/`; en la página publicada van los archivos de `web/` en `palos/`. Colores según su autor: piezas de los lados blancas, metal arriba y cuero sintético negro abajo; no cambian con el tema.
«Ver las piezas» separa el móvil en capas (`dentro()` en `escena.js`): placa con procesador, memoria y almacenamiento, cámara de vapor, dos ventiladores y cámaras en la tapa; dos baterías, altavoces, vibración y placa de carga en la base. El calor va en la tapa porque es la parte que no toca el brazo. Es una propuesta de diseño: no hay placa hecha ni medidas reales de componentes.
`escena.js` tiene los dos modelos (el original y la versión anuncio, hecha por código con sus medidas) y lo usan la página y el vídeo. `Armpal-anuncio.zip` es esa versión en OBJ para Roblox. `video/` hace el vídeo: `video.html` coloca cada fotograma con `cuadro(segundo)` y `musica.js` compone la banda con el sintetizador de PalOS. La voz es de una IA (Supertonic 3). `roblox/` saca el modelo actual en GLB con las piezas sueltas (`exp.js` y luego `glb.py`, con los servidores 8768 y 8769 puestos y una carpeta `sal/`) y trae el script que lo abre y lo cierra.

## Deshacer al personalizar (9.17)
`HIS` en `web/palos.js`: `save()` apunta cómo estaba todo antes de cada cambio mientras se edita (hasta 40 pasos; los últimos se guardan en `palhis`, que no va en la copia de la nube). `faltan()` saca lo que venía en la plantilla y ya no está. Lo que cambie el inicio desde fuera del editor tiene que llamar a `HIS.abre()` antes y `HIS.anota()` después. Las fotos de fondo se guardan solo cuando se cambian.

## Ahorro en dos pasos, avisos con cara (9.29)

En automático, al 20 % `aho` quita efectos, reposo y modo brazo, pero el fondo y el tema siguen; al 10 % entra `negro` (fondo negro, clase `aho`). «Siempre» es negro desde el principio. Los avisos del panel llevan cara y como mucho tres líneas (doce si se abren). Las pantallas vacías y de permiso usan `nadie()` y `permiso()`.

## Teclado con volumen y parejas (9.28)

Las teclas llevan luz y sombra y se hunden al pulsar. `juntas(a, b)` pide los datos de las dos apps (`CASA.entra`), si no la que se abría desde una pareja guardada se quedaba en «Un momento…», y `llega('dos:…')` solo acepta apps que caben a medias (`DOS`).

## Widgets, editor y bienvenida (9.26)

Los widgets llevan fondo propio en `.wfo` (batería que llena la tarjeta, agua con olas, nota con su color) y Avisos enseña caras. En Personalizar, `mues()` dibuja cada widget como quedaría y `relojito()` cada reloj a las 10:09. La bienvenida enseña los tres gestos en un móvil pequeño animado (`.hmv`), al lado de la mano que toque.

## Pantallas con volumen (9.25)

`web/vivo.js` y `web/vivo.css`. `PalBase.luz()` saca de los colores de cada tema las luces y sombras (`--g1 --g2` resplandor de la hoja, `--rf --sb` botón lleno, `--sc` tarjeta, `--st` tecla, `--hu` hueco) y `look()` las pone en `:root`: Búnker lleva trazo, Clásico papel recortado, y con más contraste, ahorro o Relieve en «Plano» no hay nada. Las usan las apps, el panel, el buscador, la alarma y Rumbo.

`PalBase.vivo` dibuja Tiempo (aro que se gira, vueltas), Calculadora (cinta, en `palcin`, solo en el móvil), Notas (colores, listas que se tachan, dejar arriba, deshacer el borrado), Cuenta atrás, Series, Cartel, Nube, Recientes (miniaturas, solo en memoria) y la linterna de pantalla. `PalBase.fichas` son los cuadritos de color de archivos, contactos, canciones y copiados. Pulsaciones: `data-z="vi:…"`.

## Interfaz y la mini isla (9.24)
`web/interfaz.js` es el apartado Interfaz (`S.ui`): listas, esquinas, separación, animaciones, botones de abajo, panel lateral y accesibilidad. `web/ui.css` pone las filas en tarjetas (`tarjetas()` en `palos.js`) y los controles nuevos.
`web/isleta.js` es la isla de Pal (`S.isl`): sale al mantener el botón elegido. Dentro de PalOS la pinta la página; encima de otras apps, la ventana del panel (`Edge.isla()`), con la pestaña, con el asistente de Android (`Asiste.java`) o con las teclas de volumen (`Teclas.java`, accesibilidad opcional que solo mira esas teclas y no puede leer la pantalla). No sale con el móvil bloqueado ni en llamada. Llamar y escribir a alguien siempre piden un toque. Lo que la isla manda a PalOS va por `Main.orden`, nunca en un Intent.

## Enlace: el Armpal como teclado y mando (9.35 y 9.36)
La app **Enlace** conecta el Armpal por Bluetooth a un ordenador, una tele o una tablet. Al conectar pregunta el modo: **Teclado**, **Lector** o **Seguir normal**. Si el ordenador o la tele se conecta con PalOS en el inicio, la pregunta sale sola (se puede quitar). Para añadir otro modo: una línea en `FUN` de `web/enlace.js` y su pantalla.

**Lector** no instala nada en el otro. Pulsa Bloq Mayús y mira si le devuelve la luz: si contesta, su sistema está vivo aunque la pantalla no. También manda órdenes a ciegas (reiniciar la imagen, Narrador, apagar…), pensadas para Windows. No puede leer temperaturas ni errores: para eso haría falta un programa en el ordenador. Hacer de altavoz tampoco: Android no deja a una app recibir sonido por Bluetooth.

- `android/.../Enlace.java` usa `BluetoothHidDevice` (Android 9 o más). Hay marcas que lo quitan: si no contesta en 8 segundos se dice «Este móvil no puede».
- Se mandan teclas, no letras, así que hay que saber el idioma del teclado del otro (español o inglés de EE. UU.); se cambia en la misma pantalla. Los acentos en español van como en uno de verdad: tecla del acento y luego la letra.
- **Control** (9.36): panel táctil que mueve el cursor del otro (un dedo mueve, toque pulsa, mantener agarra, dos dedos bajan) y botones de atrás, inicio, recientes, avisos, volumen y pantalla en móviles, u otros en ordenadores. Atrás, inicio y recientes son los de Android. En un iPhone hay que encender AssistiveTouch para ver el cursor. La imagen del otro no se ve aquí: el Bluetooth de teclado no la lleva.
- Solo manda con PalOS delante, sin bloquear y con la app abierta. Al salir se corta. No se guarda nada de lo escrito y nadie más (ni Pal) puede escribir por ahí.

## Encendido con firma (10.0, código 66)

- `enciende.js`: se abren los ojos en negro, se hace la luz, sale el logo de Armpal y abajo se traza **Loxen**, la empresa. Al abrir una versión nueva por primera vez (`palv` en localStorage), además PalOS y su número, que rueda desde el que había. Un toque lo salta. Sin movimiento sale todo quieto. Se puede ver en Ajustes > PalOS > Ver el encendido.

## Hecho a mano, pieza a pieza (10.0)

- **Pal** ya no es un dibujo plano: es fieltro en Armpal, leche derramada en Líquido, mármol, vinilo, esmalte, porcelana, plastilina, resina, agua, luna, lava, hielo o algodón. Búnker sigue en píxeles. Son relieves calculados con luz (`cuerpos.js`) y `taller.js` les pone el color del tema o el que elijas. Mientras uno se tiñe se ve el dibujo de siempre, y en la pantalla apagada sigue siendo solo la línea.
- **Armpal** es tela: iconos de fieltro cosido, tarjetas con pespunte y una correa de fondo que respira. **Líquido** es leche y tinta sobre cristal, con el fondo ondulándose. Los iconos van en `materia.js`; `tinte.js` borda o vierte igual las apps que PalOS no conoce.
- **Texturas** (`t-*.webp`, `piel.css`): tela, grano, papel, metal cepillado y cuero según el tema. Se quitan con contraste alto, ahorro y efectos al mínimo.
- **Movimiento**: las pantallas llegan por partes, el inicio se reparte al cambiar de mundo y Pal se aplasta y rebota al tocarlo. Con las animaciones quitadas no hay nada de esto.
- Quien llevaba el fondo de serie en Armpal o Líquido estrena el nuevo una sola vez (`v10`); los demás fondos no se tocan.

## Fondo vivo (9.39)

Los fondos de espacio, mar y cielo se mueven (`web/universo.js`, WebGL). `escenas.js` sigue siendo el dibujo: lo que se mueve va dentro de `mv('tipo datos', …)`, y `universo.js` convierte lo demás en láminas fijas y pinta cada `tipo` con su propio movimiento.

- **Desde la órbita** (tema Alba): la Tierra gira con el mapa de la NASA; de noche se ven las ciudades y el alba se queda en el borde.
- **Sistema solar**: un año de la Tierra dura 90 s y los demás planetas guardan la proporción real; Venus y Urano giran al revés. La luz de cada uno viene del Sol.
- **Anillos** y **Otro mundo**: sombras entre planeta, anillos y lunas. **Galaxia**: las estrellas cruzan los brazos. **Eclipse**: corona y anillo de diamante. **Perseidas**: todas salen del mismo punto.
- También Nebulosa, Aurora, Bajo el agua, Medusas, Arrecife, Mar de nubes, Niebla y Ocaso.

Solo corre con el inicio o el bloqueo a la vista. Se para con una app abierta, en reposo, en ahorro, con el móvil caliente o sin animaciones; baja a 12 fotogramas si nadie toca, y si el móvil no llega baja el detalle y al final se queda quieto. Sin WebGL sale el dibujo de siempre. Se quita en Ajustes > Interfaz > Fondo vivo. Las texturas van en `globos.js` (ver `licencias.txt`).

## Control por cable y ordenadores (9.38)
Control pregunta primero qué quieres manejar y lleva de la mano, un paso por pantalla. Los fallos salen en grande, con qué hacer y una línea técnica debajo para poder ayudarte.

- **Móvil por cable** (`Cable.java`): el Armpal hace de USB OTG y habla con la depuración USB del otro. No hay código: el otro pregunta y su dueño toca Permitir. Se detecta solo con Control abierto. Hace falta un adaptador OTG en el Armpal; con un cable directo de micro-USB a USB-C manda siempre el otro, y PalOS lo avisa. La firma del reto está comprobada con la del `adb` oficial.
- **Ordenador** (`Vnc.java`): cliente de VNC propio (RFB 3.3 a 3.8, sin clave o con contraseña VNC; Raw, CopyRect y ZRLE). Probado contra TigerVNC y x11vnc. Solo direcciones de la red de casa, porque VNC no cifra. La contraseña se guarda sellada con Android Keystore y nunca vuelve a la página. Lo que se copia en el ordenador no se lee.
- **Lo demás** (tele, tablet, iPhone): por Bluetooth, como ratón y teclado, sin imagen.

## Control: ver y tocar otro móvil (9.37)
En **Enlace**, Control enseña la pantalla de otro Android dentro del Armpal y la toca, por WiFi. Usa la **depuración inalámbrica** de Android 11 o más: en el otro móvil se enciende en Opciones de desarrollador y se empareja una vez con el código de seis cifras. No se instala nada allí.

- `Adb.java`: el protocolo. Emparejar es SPAKE2 sobre Ed25519 más AES-GCM dentro de TLS 1.3; conectar es TLS 1.3 con la llave de este Armpal. Probado contra el `adb` oficial haciendo de móvil.
- `Pantalla.java`: busca el otro en la WiFi (mDNS), pide la imagen a `screenrecord` en H.264, la pinta con `MediaCodec` en una `TextureView` encima de la página y manda los toques con `input motionevent`. Si no hay vídeo, tira de `screencap`.
- `web/enlace.js` solo deja el hueco (`rect`) y recoge los dedos. Si algo tapa el hueco, la imagen se quita.
- Android 9 no trae TLS 1.3, así que va dentro **Conscrypt** (Google, licencia Apache 2.0). `build.sh` lo baja de Maven Central y comprueba su huella. Las `.so` van sin comprimir y alineadas (`extractNativeLibs="false"`), que también sirve para meter PalOS en la ROM.
- Seguridad: solo direcciones de la red de casa; las órdenes están contadas (tocar, unas pocas teclas y texto entre comillas); la llave va sellada con Android Keystore y no sale del móvil; se corta al salir, al bloquear o al apagar la pantalla; no se guarda ninguna imagen; Pal no puede usarlo.
- Límites: hay pantallas que Android deja en negro (bancos, a veces el PIN); por WiFi no van tildes ni ñ, por Bluetooth sí; normalmente hay que volver a encender la depuración al reiniciar el otro.

## Botón de encendido (9.34)

- Al mantener el botón de encendido sale el menú de PalOS: actualizar, reiniciar y apagar. `Energia.java` se entera cuando Android saca el suyo (aviso `globalactions`), lo cierra y pone este. Hasta Android 11; bloqueado o en una llamada se queda el de Android.
- Apagar de verdad solo lo puede hacer el sistema. PalOS no pide `REBOOT`: en la ROM, un permiso «privileged» sin declarar es un bucle de arranque. Si `com.armpal.cambio` es app del sistema y atiende `com.armpal.cambio.ENERGIA` (extra `op`: `apaga` o `reinicia`), lo hace ella tras un segundo toque. Si no, se abre el menú de Android para el último toque.

## Escribir encima del teclado (9.33)

- Lo que escribes va pegado encima del teclado: buscador, charla con Pal, isla, notas y cualquier campo de Ajustes. En el móvil, `Tapa.java` mide cuánto tapa el teclado (a pantalla completa Android 9 no encoge la ventana) y se lo dice a la página con `PalUI.teclado(0 a 1)`; la página solo mueve lo que hace falta y no cambia de tamaño.
- Los números tienen su fila encima de las letras, siempre a la vista. `!#1` pasa a los símbolos.

## Pal con la IA que quieras (9.32)

`web/cerebro.js` cuenta cada IA (qué cuesta, dónde se saca la clave, qué hace con lo que mandas) y `Ia.java` habla con ellas: tres formatos, el de Gemini, el de Anthropic y el de OpenAI, que usan todas las demás. Cada una tiene su clave cifrada, que solo se manda a su servicio y sin seguir redirecciones. Se puede tener varias puestas y cambiar con un toque. En automático coge el modelo principal y, si está ocupado o ya no existe, el siguiente; en OpenRouter solo usa los gratis. Si eliges un modelo a mano no se cambia por otro. Al cambiar de IA, la nueva no recibe lo hablado con la anterior. «Otra» pide una dirección https. Probado contra un servidor de mentira con las respuestas de cada formato, no con claves reales.

## Teclado a todo el ancho y mejor lazo (9.31)

Primera prueba real en el brazo, en un J7: las letras a un lado cansaban. Ahora el teclado ocupa todo el ancho y el botón de las flechas lo junta a un lado. `desliza()` casa cada letra con el punto del trazo que mejor le va (`encaja`), con la posición real de las teclas (`coloca`). En la prueba simulada acierta a la primera un 91 % con dedo normal (antes 84) y un 65 % con dedo torpe (antes 36). Las tres primeras veces se enseña solo (`palkv`).

## Los botones en las demás apps (9.31)

`Botones.java` pone Recientes, Inicio y Atrás encima de las apps que no son de PalOS (`Edge` decide cuándo). Salen tres segundos y se encogen en una raya abajo; al tocarla vuelven. El primer toque solo los saca. No salen en reposo, con el móvil bloqueado, con el panel abierto ni sobre Rumbo, la cámara y las demás pantallas propias. Necesitan el permiso de «Panel encima de otras apps». Atrás lo hace Android con `performGlobalAction` desde `Teclas.java`, que hay que activar en accesibilidad: sigue sin pedir ni poder leer la pantalla. Se quitan en Ajustes, Interfaz (`S.ui.x`).

## Pídeme algo entiende cómo se habla, y Rumbo y Apps más finos (9.30)

`web/entiende.js` pasa lo dicho a la forma corta que ya sabía hacer `pide()`: números con letra, «las nueve menos cuarto de la noche», días de una alarma, cuentas («la mitad de 9», «raíz de 81»), y quita «oye Pal» y «por favor». Solo cambia texto dentro del móvil. «Enciende la linterna» ya no la apaga si estaba encendida.
Los iconos teñidos se guardan en el móvil (`despensa` en `tinte.js`, IndexedDB `palico`, dos semanas): tras reiniciar no se vuelven a calcular. En Apps solo se pinta lo que se ve (`icoVe`).
En el chat, `alMomento()` contesta lo que PalOS ya sabe (cuentas, horas, agenda, órdenes) sin llamar a la IA. Esos mensajes llevan `loc` y no se incluyen en lo que se manda después: así la agenda no sale del móvil.
«Pídeme algo» también encuentra ajustes: el índice `AJ` de `entiende.js` tiene cada uno con sus palabras (español e inglés) y el selector de su fila; `vaAj()` abre la pantalla, baja hasta él y lo señala. Si se añade un ajuste, se añade ahí.
También en la 9.30: el campanero de las uvas con noche de ciudad; grabadora, Rumbo, cámara, reposo, foto y editor a pantalla completa con el plegable en una pieza; «Deshacer» al quitar citas y alarmas; la nota abierta se sigue por lo que es y no por su puesto (`notaN()` y `load()`), así que una nota que entra arriba ya no se mezcla con ella.
