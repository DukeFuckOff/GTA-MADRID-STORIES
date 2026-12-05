# Grand Theft Auto: Madrid Stories

Juego de mundo abierto en 3D hecho con **three.js**, ambientado en el **Madrid de 2026**.
Eres **Francisco González**, un chaval de familia humilde de Plaza de España que se mete en líos con mafias para ganar dinero.

## Cómo jugar

No hace falta compilar nada.

- **Opción A (recomendada):** sirve la carpeta con un servidor local y abre `http://localhost:8000`
  ```bash
  python3 -m http.server 8000
  ```
- **Opción B:** abre `index.html` directamente en Chrome o Edge.

Si el juego va lento, baja la **Calidad** o la **Distancia de dibujado** en *Ajustes*.

## Qué incluye

**Mapa:** Madrid centro y alrededores a **escala real y con relieve**: cotas reales interpoladas, de unos 590 m en el río Manzanares a unos 730 m en las Cuatro Torres. Hay cuestas reales como la de Segovia, Bailén o la Castellana, y los coches se inclinan en las pendientes. Las coordenadas son reales (lat/lon WGS84 pasadas a metros, con el origen en el Km 0 de la Puerta del Sol).
- Calles: Gran Vía, Alcalá, Castellana, Recoletos, Paseo del Prado, Princesa, Bailén, Serrano, Velázquez, Goya, Génova, Atocha, Toledo, Rondas, M-30…
- Glorietas: Cibeles, Neptuno, Puerta de Alcalá, Colón, Atocha, Plaza de Castilla, Quevedo, Cuatro Caminos…
- Barrios con sus calles reales de OpenStreetMap: Malasaña, Chueca, Lavapiés, Salamanca, Chamberí, Argüelles, Tetuán, Chamartín…
- Monumentos y edificios: Edificio España, Torre de Madrid, Palacio Real, Almudena, Templo de Debod, Puerta del Sol (Casa de Correos, Oso y el Madroño), Plaza Mayor, Teatro Real, Banco de España, Palacio de Cibeles, Museo del Prado, Estación de Atocha, Torres de Colón y su bandera, Nuevos Ministerios, Torre Picasso, Santiago Bernabéu, Puerta de Europa (KIO), las Cuatro Torres, Edificio Metrópolis, Arco de la Victoria, Faro de Moncloa, San Francisco el Grande, Mercado de San Miguel, Museo Reina Sofía, Las Ventas, el Retiro (estanque, Palacio de Cristal), Casa de Campo y el río Manzanares.
- El aeropuerto **Adolfo Suárez Madrid-Barajas** (T4, torre de control, pistas, hangares y helipuertos) está al final de la A-2. Está algo más cerca que en la realidad para que el viaje sea jugable. Es el único sitio donde hay helicópteros y aviones.

**Personajes 3D realistas (MakeHuman, CC0):** al arrancar, el juego descarga un cuerpo humano con 92 morphs (sexo, edad, peso, músculo, altura y rasgos de la cara), 6 peinados y 11 prendas: camiseta, camisa, sudadera, chaqueta, gabardina, vestido, vaqueros, pantalón corto, falda, zapatos y botas. Todo lo generó el proyecto [kblood/CharacterCreator](https://github.com/kblood/CharacterCreator) con MakeHuman, con licencia CC0. Hay 16 complexiones (8 de hombre y 8 de mujer), cada una con la cara distinta, y a eso se suman el tono de piel, el color de pelo y de ojos, y la ropa y su color. Así cada NPC es una persona distinta. Los morphs se hornean en la geometría para que corra ligero, el esqueleto se ajusta a cada complexión y la piel que queda tapada por la ropa se oculta. Toda la animación del juego (andar, correr, conducir, apuntar, pelear, morir…) se transfiere en tiempo real a su esqueleto. Sin conexión, el juego usa los personajes procedurales.

**Personajes:**
- Humanoides con esqueleto. Tienen cara (ojos, nariz, orejas, cejas, boca), pelo, barba y ropa por capas, y manos con dedos.
- Animación procedural: andar, correr, saltar, agacharse, apuntar con IK de dos huesos, puñetazos, cuerpo a cuerpo, conducir con las manos en el volante (IK), pedalear, huir, encogerse, manos arriba, ragdoll y muerte.

**Vehículos:**
- Compacto, berlina, taxi de Madrid, todoterreno, deportivo, coupé, furgoneta, camión de Mercadona, autobús EMT, scooter, moto deportiva, bicicleta, helicóptero, avioneta, jet privado y avión comercial.
- Todos los coches se pueden subir y bajar con animación de puerta.
- Funciones: motor, luces, intermitentes, luces de emergencia, ventanillas, claxon, sirena, marchas automáticas, derrape, freno de mano, daños, humo, fuego, explosión y pinchazos.

**Policía (1 a 5 estrellas):**
- Los agentes bajan del coche para disparar y vuelven a subirse para perseguirte si te alejas.
- A partir de 3 estrellas aparecen furgones.
- Con 4 estrellas cortan las calles con vallas y pinchos.
- Con 5 estrellas sale el helicóptero, con foco y francotirador.

**Tiendas:** Mercadona, Dia, Carrefour Express, armerías, gasolineras, ropa (Primark y Moda Castiza), peluquerías, bares, discotecas (pista de baile), casinos (ruleta y tragaperras), floristerías y tiendas de regalos.
- Por la calle hay bancos para sentarse (tecla E) y bolardos en los cruces.
- En la ropa y en las peluquerías puedes cambiar el aspecto de Francisco.
- Para **atracar** una tienda, dispara al mostrador o a la caja registradora.
- Los **cajeros** permiten sacar e ingresar dinero, y también se pueden reventar.

**Modo Historia:** 10 misiones con diálogos y cinemáticas, cada una con su nivel de dificultad (★ a ★★★). La partida tiene tres niveles de dificultad: Fácil, Normal y Difícil.
1. El paquete de Joaquín ★
2. Mercancía caliente ★
3. El golpe del Mercadona ★★: camión pesado y rápido con 5 turbos (Shift). Al completarla se desbloquean todo el mapa y las tiendas.
4. Noche de bolsas ★
5. Fuga de Carabanchel ★★: despiertas en una celda, robas cucharas, rompes los barrotes y cavas un túnel.
6. Ajuste de cuentas ★★
7. Vuelo a la Torre Picasso ★★★
8. Noche en el Club Neón ★★
9. El golpe al casino ★★★
10. Adiós, Madrid ★★★ (final en jet sobre las Cuatro Torres)

**Sandbox:** todo desbloqueado desde el principio, dinero, armas y un generador de vehículos.

**Menú:**
- Nueva partida (Historia o Sandbox) y Continuar.
- Cargar partida: 4 ranuras, cada una con exportar e importar a un archivo `.json`.
- Ajustes: gráficos, juego, controles y audio.
- Controles y Créditos.

**Tiempo atmosférico:** cambia solo cada pocos minutos. Puede estar despejado, nublado, con niebla, con lluvia o con tormenta. En las tormentas caen rayos con su trueno, que llega con retraso según la distancia, y pueden hacer daño. Con lluvia el asfalto se moja, refleja más y los coches agarran menos. En Sandbox puedes elegir el tiempo desde el generador de vehículos.

**Cielo realista:** dispersión atmosférica física (Rayleigh y Mie, como el cielo de three.js) y nubes volumétricas con trazado de rayos, iluminadas por el sol con sombra propia. De día son cúmulos blancos, al atardecer se tiñen de naranja y rosa, y con mal tiempo el cielo se cubre.

**Coches realistas:** la carrocería se genera por secciones transversales, con capó curvo, cabina más estrecha que la caja, extremos redondeados, pasos de rueda recortados, y lunas y pilares integrados. Los faros siguen la curva del frontal.

**Armas detalladas:** modelos nuevos con materiales PBR (pavonado, polímero, madera con veta, acero pulido, cristal de mira) y detalles como raíles, miras, cargadores curvos, guardamanos ventilados y bocachas.

**Árboles realistas:** tronco con ramas y copa hecha de tarjetas de hojas con textura recortada y translucidez (plátanos de sombra, pinos piñoneros y encinas), con sombras de las hojas. El césped de los parques también es nuevo.

**Naturaleza:** matas de césped que se mecen con el viento alrededor de la cámara, flores silvestres, caminos de albero y setos. El Retiro tiene sus paseos reales (Paseo de la Argentina con setos, Fernán Núñez, Paseo de Coches, anillo del Estanque), el Parterre y la Rosaleda. Madrid Río tiene paseos y carril bici a ambos lados del río, setos y puentes con pretiles de granito y farolas. En la otra orilla del río están Puerta del Ángel e Imperial. Los pinos piñoneros tienen ahora copa de sombrilla.

**Base Aérea Militar** (junto a Barajas, por el Acceso Base Aérea): pista, hangares, torre, barracones, valla, garita y soldados. Hay carros de combate (la torreta sigue a la cámara y el cañón dispara con clic), VAMTAC, camiones militares, cazas con misiles (clic) y helicópteros de ataque con ametralladora (clic). Si entras sin permiso, te ganas 4 estrellas al instante.

**Más coches:** utilitario, familiar, monovolumen, pick-up y berlina de lujo. También hay más tráfico y más peatones, sobre todo en avenidas y autovías.

**Modo carreras** (Pausa → CARRERAS): 4 carreras por calles reales (Gran Vía–Castellana, Vuelta al Retiro, Rondas y Lavapiés, Princesa–Moncloa–Bailén) contra un piloto con IA que frena en las curvas. Tienen controles, cuenta atrás, GPS, posición en directo y premio.

**Diálogos:** los peatones charlan entre ellos con bocadillos castizos, y puedes hablar con cualquiera con E. Responden según la situación: si vas armado, si es un policía o si es de noche.

**Tiendas:** estanterías llenas de producto, carteles de pasillo, cinta de caja y carritos en el súper. La armería tiene panel con armas expuestas, munición y diana. En la ropa hay maniquíes vestidos y mesas de ropa doblada. El bar tiene grifos de cerveza, vitrina de tapas, pizarra con el menú del día y la tele con el fútbol. En la calle hay bocas de Metro con el rombo y el nombre de 28 estaciones reales, marquesinas de la EMT y contenedores de reciclaje.

**Sandbox:** en el mapa (M), haz clic en un icono o en cualquier punto y te teletransportas.

**Transporte:**
- **Metro de Madrid:** entra en cualquier boca (rombo rojo, «M» en el mapa) con E, elige la estación y pagas 1,50 €. Apareces allí y el reloj avanza lo que dura el trayecto.
- **Autobuses EMT:** en una marquesina pulsa E y elige otra parada (B roja) en el mapa. Cuesta 1,50 €.
- **Taxi y Uber** (desde el móvil): eliges el destino en el mapa y el coche viene a buscarte. Te subes con F y te deja en la puerta. El taxi cobra 2,50 € + 1,25 €/km; el Uber llega antes y cobra 3 € + 1,60 €/km.

**El móvil** (tecla P, o ↑ a pie): hora, tiempo y previsión, misión actual, banco, mapa, taxi, Uber, Metro, carreras y ajustes.

**Rendimiento:** el cielo volumétrico se guarda en un cubemap que se refresca una cara por fotograma. La resolución interna es dinámica: baja si no se llega a ~50 fps y sube si sobra. Las personas lejanas tienen menos detalle de animación y no proyectan sombra, y los árboles usan menos geometría.

**Otros detalles:** los peatones sacan el paraguas cuando llueve. El logo usa letras clásicas (tipografía Ultra; Pricedown no se puede incrustar en un juego con su licencia gratuita), con «MADRID» en una placa del Metro y «STORIES» en una matrícula de coche. El menú se adapta a pantallas bajas.

**6 estrellas (Ejército):** solo si has atracado 5 sitios (cajas registradoras o cajeros). Al llegar a 6★ salen VAMTAC, blindados Dragón 8x8, carros de combate que disparan el cañón, soldados con G36 y ametralladora, y el helicóptero de ataque del Ejército.

**Disparos justos:** el helicóptero ya no tiene puntería perfecta. Dispara balas reales con un error que crece con la distancia y con tu velocidad. Si vas en coche, las balas dan al coche, no a ti.

**Armas nuevas:** hacha, pistola automática, escopeta automática AA-12, subfusil bullpup, fusil G36 del Ejército, lanzagranadas (las granadas explotan al impactar) y minigun.

**Vehículos nuevos:** descapotable, furgoneta pequeña, compacto deportivo, blindado 8x8 Dragón (con ametralladora en la torreta) y avión de transporte militar en la base.

**Animaciones:** el cuerpo se inclina en las curvas, las rodillas ceden al caer de un salto, la carrera va más inclinada hacia delante y la respiración se agita tras esprintar.

**Imagen nítida:** se renderiza a la resolución nativa (la resolución dinámica es opcional en Ajustes y no baja del 85 %), con antialiasing FXAA y enfoque suave en todas las calidades y MSAA en Alta y Ultra. El cielo se pinta en HD (cubemap de hasta 1024 px por cara). La luz ambiental es más realista, así que el asfalto a la sombra es gris y no azul.

**Gráficos:** postprocesado HDR con bloom, tonemapping ACES, gradación de color según la hora y el tiempo, viñeta y grano. Se puede desactivar en Ajustes. Los coches se deforman con un modelo de aplastamiento por zonas: el frontal se comprime y el capó se pliega, las puertas se hunden en los golpes laterales, los cristales se agrietan o estallan, los faros se rompen, la dirección se tuerce y saltan trozos de chapa. Solo se deforma la carrocería. Los personajes tienen la cara pintada a mano (ojos con iris y pestañas, cejas, labios, barba), proporciones humanas y una animación de paso realista que también mueve los brazos cuando llevan arma. El HUD es nuevo, con barras de vida y blindaje numeradas y con brújula, y las armas tienen iconos renderizados desde su modelo 3D.

**Armas nuevas:** machete, palanca, palo de golf, revólver .357, escopeta recortada, escopeta SPAS, MP5, ametralladora M249, Barrett .50, lanzacohetes RPG y cócteles molotov.

**Además:** ciclo de día y noche (cielo procedural con nubes, estrellas y luna, farolas y ventanas encendidas), semáforos, GPS en el minimapa, mapa grande con destino marcado, rueda de armas, mira de francotirador, nivel y experiencia, y sonido sintetizado.

**Radio:** cinco emisoras (Kultura FM, Rock Castizo, Flamenquito, Madrid Lo-Fi y Onda Tertulia) con música generada al vuelo y un locutor que habla entre canciones. Se enciende al subir a un coche; la tecla R cambia de emisora y tras la última se apaga.

**Taller de tuning y garajes:** en el taller mejoras motor, frenos, suspensión, blindaje, ruedas antipinchazos y pintura. Puedes guardar hasta 4 coches en tu garaje y sacarlos cuando quieras.

**Propiedades:** puedes comprar un quiosco, un bar, un taller, una discoteca, un ático y un gimnasio. Cada uno da dinero diario al banco y algunos tienen ventajas (el taller hace descuento del 50 % en tuning).

**Calles vivas:** eventos aleatorios como tirones de bolso, atracos, accidentes y manifestaciones en los que puedes intervenir.

**Trabajos:** de rider de reparto y de taxista, desde la app Trabajos del móvil.

**Habilidades:** conducción, puntería y resistencia que suben al practicar. Mejoran el agarre del coche, la precisión y el aguante al esprintar.

**Apps del móvil:** Bolsa (las acciones reaccionan a lo que haces en el juego), Chirp (la red social comenta tus fechorías), Abogado (te baja estrellas pagando) y modo foto con filtros.

**Madrid 2026:** pantallas LED con anuncios en Callao, terrazas de bar en las aceras, estaciones de BiciMAD, patinetes eléctricos aparcados y las obras de Madrid Nuevo Norte con grúas y estructuras de hormigón.

**Viaje en Metro:** al coger el Metro vas dentro del vagón: asientos azules, barras, pantallas LED con la próxima estación, plano de la línea con las paradas reales del trayecto, pasajeros sentados y de pie (algunos con el móvil), túnel con luces que pasan, traqueteo y frenazo, aviso de cierre de puertas y megafonía ("Próxima estación: …"). Sales del andén de origen y llegas al de destino con su nombre en los azulejos. Espacio salta el viaje.

**Trabajos de emergencia:** SAMUR con ambulancia (recoges heridos y los llevas al hospital más cercano antes de que se acabe el tiempo), bombero con camión (apagas coches en llamas parándote cerca) y vigilante con coche de policía (persigues y detienes a sospechosos). Suben de nivel y pagan más. Hay una ambulancia en la base SAMUR, un camión en el parque de bomberos y un coche patrulla en la comisaría. Se empiezan desde la app Trabajos.

**Carreras ilegales con apuestas:** desde la app Apuestas eliges carrera y cuánto te juegas (100, 500 o 2000 €). Si ganas, cobras el doble.

**Actividades:** en los bares puedes comer (bocata de calamares, huevos rotos, cocido…), tomar café o vermut, jugar a los dardos y al billar con apuesta. Hay cines (Callao y Princesa) que hacen pasar 2 horas y gimnasios que suben el aguante.

**Modo realista (opcional, en Ajustes):** hambre y cansancio con barras en el HUD. Si no comes, pierdes vida; si no duermes, te cansas antes. Se duerme en tu casa.

**Horarios reales:** las tiendas cierran de noche (cada una con su horario), las terrazas se llenan a la hora del vermut, hay botellón en el Templo de Debod de 22:00 a 04:00, más tráfico en hora punta y calles vacías de madrugada.

**Fiestas de Madrid** (según la fecha real o la que elijas en Ajustes): Navidad con luces en Preciados, Gran Vía, Mayor, Alcalá… y un árbol gigante en Sol; Nochevieja con campanadas, uvas y fuegos artificiales en Sol a las 00:00; San Isidro con verbena en la Pradera; y el Orgullo con banderas y guirnaldas en Chueca.

**Zonas nuevas:** Estadio Metropolitano, IFEMA, Estadio de Vallecas, Ciudad Universitaria y el Rastro los domingos de 9:00 a 15:00 en la Ribera de Curtidores.

**Policía:** si cambias de ropa o de peinado cuando no te ven, pierdes una estrella; puedes sobornar a un agente a pie con 1-2 estrellas (puede salir mal); y hay cámaras de vigilancia en Sol, Gran Vía, Callao, Plaza Mayor y Cibeles que suben una estrella si cometes un delito delante.

**Bandas rivales:** cuatro bandas inventadas controlan Vallecas, Tetuán, Embajadores y Usera. Si sacas un arma en su barrio, van a por ti. Desde la app Bandas declaras la guerra: aguanta 3 oleadas y el barrio es tuyo (+300 € al día).

**Más apps del móvil:** Contactos (llamar y quedar con Lucía, Toni el Mecánico, la Abuela Carmen y Manolo; con amistad alta dan ventajas), Wallapop (vende el coche en el que vas), Selfie y Repetición de los últimos 20 segundos con cámaras de cine (también con F8).

**Voces:** la gente y la policía hablan con voz sintetizada en castellano («¡Alto, policía!»). Se puede quitar en Ajustes.

**Pantalla de carga** con ilustraciones estilo póster: skyline de Madrid al atardecer, coches patrulla de noche, el protagonista y el Oso y el Madroño.

**Controles táctiles** (Ajustes → Controles: Automático, Sí o No, con tamaño y opacidad): joystick que aparece donde pones el dedo (a tope = correr), arrastrar en la derecha para mirar y botones que cambian a pie, en coche, en helicóptero y en avión. El HUD se compacta para dejarles sitio.

### Chromebook y tiendas nuevas
- **Modo Chromebook** (Ajustes → Gráficos, se activa solo si detecta ChromeOS). Resolución interna adaptable para ir a unos 40 fps, sombras de 1024, sin MSAA, bloom más ligero y nitidez extra, cielo y nubes más baratos, menos hierba y menos farolas con luz.
- **La gente no esquiva tu coche**: los peatones ya no se dan cuenta cuando intentas atropellarlos. Al tráfico de la IA sí lo siguen esquivando.
- **Unas 90 tiendas de decoración** en los bajos del centro, en las que no se puede entrar: panaderías, estancos, fruterías, ópticas, zapaterías, ferreterías, churrerías, joyerías, bazares, inmobiliarias…
- **Talleres mecánicos** en Usera, Tetuán, Chamberí, Vallecas, Carabanchel y Ventas, con portón y neumáticos. Acércate con tu coche para repararlo y tunearlo.
- **Tiendas con mostrador**:
  - Farmacias con cruz verde de neón: vendas, botiquín e isotónica.
  - Comida rápida: bocatas, kebab, pizza y burger.
  - Loterías: rasca y gana, y décimos de Navidad que entran en sorteo al día siguiente (El Gordo, pedrea o reintegro).
  - Concesionarios: compra coches nuevos y te los dejan en la puerta.
- **Guardado a prueba de bloqueos**: si el navegador bloquea el localStorage, la partida se guarda en IndexedDB. Si también está bloqueado, se guarda en la pestaña y se descarga una copia .json que puedes importar desde Cargar.
- **Logros**: 20 logros con aviso al desbloquearlos y una app 🏆 en el móvil. Se guardan en la partida.
- **Reacciones de la gente**: se asustan si llevas un arma a la vista y comentan tu ropa.

### Aviones nuevos, IA y cinemáticas
- **Aviones rehechos**:
  - Avioneta de ala alta con cabina acristalada, riostras, carenados y hélice de dos palas.
  - Jet privado con alas en flecha y winglets, motores traseros y cola en T.
  - Avión de línea con morro redondeado, cola levantada, alas en flecha con perfil, winglets, motores con góndola, ventanillas, puertas, librea y tren doble.
  - Avión de transporte militar de ala alta con 4 turbohélices.
- **IA del tráfico**:
  - Los coches cambian de carril con intermitente para adelantar a los lentos y luego vuelven a la derecha.
  - Se apartan y frenan cuando llevas la sirena detrás (patrulla, ambulancia o bomberos).
  - Pisan el acelerador si oyen disparos.
- **Conductores cabreados**: si le das un golpe a un coche, a veces el conductor se baja a por ti, a puñetazos o con un bate. Se calma si te alejas.
- **Curiosos y SAMUR**: cuando hay un herido en la calle, la gente se acerca a mirar, a grabar con el móvil y a llamar al 112. Al rato llega una ambulancia con dos sanitarios que atienden al herido y se van.
- **Cinemáticas nuevas** (se pueden quitar en Ajustes → Juego):
  - Presentación de cada barrio la primera vez que entras a pie.
  - Entrega del coche nuevo en el concesionario.
  - Vista de una propiedad recién comprada.
  - Premio gordo de la lotería.
  - Inicio de una guerra de bandas.
- **Tiendas nuevas**:
  - Quioscos: periódico con noticias sobre lo que haces, cupón de la ONCE y chuches.
  - Electrónica MegaTech: detector de policía, móvil nuevo y auriculares para oír la radio a pie (tecla O).
- Las tiendas que no encontraban hueco en la calle ahora prueban varios puntos cercanos.

### Megarrealismo
- **Fachadas de verdad**:
  - Revoco con manchas y variación de color, churretes de lluvia bajo las ventanas y suciedad a pie de calle.
  - Zócalo de granito en los portales, impostas entre plantas y cornisa con su sombra.
  - Ventanas con hueco (sombra del dintel), persianas enrollables a distintas alturas y cortinas.
  - Algunas ventanas con la luz azulada de la tele por la noche.
- **Persianas metálicas**: las tiendas las bajan al cerrar por la noche, con algún grafiti, y las suben por la mañana.
- **Fachadas con vida**: aires acondicionados, parabólicas, toldos de balcón de rayas y macetas.
- **Noche más real**: resplandor naranja de las farolas y la ciudad en vez de negro total.
- **Imagen más fotográfica**: menos sobreexposición de día y más contraste.
- **Gasolina**:
  - Los coches y las motos gastan, y cuando te quedas seco el coche se para.
  - Para repostar, párate junto a una gasolinera ⛽ y se llena el depósito a 1,62 €/L.
  - El nivel se ve debajo del velocímetro.
- **Radares de la DGT**: 26 radares con su señal de límite en avenidas, la M-30 y autovías. Si pasas rápido te hacen foto (con flash), te multan de 100 a 600 € y te quitan puntos del carnet; empiezas con 12.
- **Perros**: hay gente paseando perros con correa. Los perros mueven el rabo, ladran y su dueño te dice cosas.

### Controles de PC y mapa más fiel
- **Flechas = girar la cámara**, a pie y en el coche (para moverte, WASD). El móvil ya **no** se abre con ↑ (solo con **P**).
- **E** interactúa o, si no hay nada cerca, te sube al coche. **Intro** también sube/baja. **Q** arma anterior. **H** chuleta en pantalla.
- **Ajustes → Controles → Cambiar teclas** para reasignar cualquier tecla.
- Las isletas de las **glorietas** se pueden pisar con el coche (pegas el bote con el bordillo).
- Se acabó el solapamiento: las aceras, bordillos y líneas de una calle ya no se pintan encima de la calzada de otra.
- Unas 45 calles reales más: Argüelles completo (Martín de los Heros, Marqués de Urquijo, Gaztambide…), Almagro, Luchana, Orense, Capitán Haya, López de Hoyos, Paseo de la Habana, Pío XII, Ronda de Segovia, Acacias, Yeserías, A-6… y Santa Engracia corregida.

### El tacón (el clásico)
- De noche (21:00–6:00) hay chicas en Montera/Gran Vía, Desengaño, Casa de Campo, Capitán Haya, Castellana y Méndez Álvaro.
- Para el coche a su lado y **pita (H)**: se sube. Busca un sitio sin gente ni poli, para, y el coche se mueve (fuera de cámara).
- 15 € por segundo, +6 de vida hasta **125**. Si te arrancas, te persigue la poli o te quedas sin pasta, se baja.

### Mapa real de OpenStreetMap
- Las calles ya no están hechas a mano: son las **calles reales de Madrid sacadas de OpenStreetMap**. Son unas 8.400 vías, desde la M-30 hasta el último callejón de Lavapiés, con su nombre real, su ancho (según los carriles) y su **sentido único**.
- La Castellana tiene sus calzadas centrales y laterales, y Salamanca, Chamberí y Tetuán ya tienen su trazado de verdad, no una cuadrícula inventada.
- El **Manzanares** sigue su cauce real y las calles peatonales (Preciados, Arenal, Fuencarral…) salen de OSM.
- Ahora también hay semáforos en los cruces con calles de sentido único, y los de una misma intersección van sincronizados.
- Las glorietas con monumento (Cibeles, Neptuno, Colón…) se mantienen como antes.
- Para ver el mapa antiguo hecho a mano: abre el juego con `?osm=0` al final de la dirección.
- Para regenerar los datos: descarga las vías con Overpass (`way[highway](bbox);out tags geom;`) y ejecuta `python3 tools/osm2game.py trozo1.json trozo2.json … --river rio.json`. Para rehacer el HTML único: `python3 tools/build.py`.
- Datos © colaboradores de OpenStreetMap, licencia ODbL.

### Farolas, carteles y calles de verdad
- **Personajes 3D más fiables:** los modelos se descargan de 4 espejos distintos (si uno falla o va lento se pasa al siguiente) y, si llegan tarde, se cambian en caliente al jugador y a la gente de la calle. Ya no te quedas con los muñecos procedurales toda la partida.
- **Personajes más realistas:** piel con brillo aterciopelado que imita la luz que la atraviesa, ojos húmedos con reflejo, pelo con brillo y ropa con textura de tela (vaqueros, cuero en zapatos y botas).
- **Farolas como las de Madrid:**
  - Centro: la **fernandina** de hierro (pedestal, fuste estriado y farol de cristal con corona). En las avenidas del centro va la de **dos brazos**.
  - Barrios: farolas **LED** modernas, de luz blanca.
  - Autovías: báculos con **luz naranja de sodio**.
  - Hay farolas a los dos lados de la calle: enfrentadas en las avenidas y al tresbolillo en las calles.
- **Alumbrado nocturno:** cada farol tiene su halo y su charco de luz del color de su lámpara. Con niebla o lluvia el halo se nota más. También hay más luces reales cerca de la cámara según la calidad (de 1 a 8).
- **Rótulos de tienda** como cajas de luz de verdad: carcasa de aluminio, metacrilato iluminado y letras con relieve. Los de neón tienen tubo brillante y soportes al muro.
- **Placas de calle de azulejo** con el nombre real (de OpenStreetMap) en las esquinas del centro. Lejos del centro son las placas azules modernas.
- **Señales de tráfico:** dirección prohibida a la salida de cada calle de sentido único, ceda el paso donde una calle pequeña sale a una grande y pasos de peatones antes de los semáforos.
- **Mobiliario urbano:** papeleras verdes madrileñas, alcorques de fundición bajo los árboles de la acera, buzones amarillos de Correos y mupis con anuncios que se iluminan de noche.

### Logos nuevos, cielo de verdad y vida de calle castiza
- **Logos oficiales** nuevos en el menú, la pantalla de carga, los créditos y el icono de la pestaña (`js/logos.js`).
- **Nubes más realistas**: cúmulos de base plana agrupados en bancos con huecos de cielo azul, bordes «de coliflor», bordes plateados a contraluz, perspectiva aérea y una capa de cirros en vetas a 8 km. Atardeceres menos saturados y cielo de Madrid más azul.
- **Noche un poco mejor**: resplandor naranja de la ciudad en el horizonte y en la panza de las nubes, cielo nocturno azul marino en vez de negro, algo más de luz de luna.
- **Helicópteros, caza y blindados nuevos** (`js/aircraft.js`): helicóptero ligero bimotor con rotor de cola carenado (civil y de Policía con foco y cámara), helicóptero de ataque tipo Tigre (cabina en tándem, alas cortas con cohetes y misiles, cañón en barbilla), caza tipo Eurofighter (ala en delta, canards, toma ventral, dos toberas, escarapelas) y carro tipo Leopard 2E / 8x8 tipo Dragón con camuflaje boscoso.
- **Se abollan**: aviones, helicópteros y blindados se deforman donde reciben el golpe (choques, aterrizajes duros, de panza y explosiones).
- **Más gente** por la calle, **personas sin hogar** en las aceras con sus cartones, manta, carro del súper y cartel (pulsa **E** para darles 1 €) y **colonias de gatos callejeros** junto a parques y zonas verdes, con caseta, comedero y cartel municipal; los gatos huyen si corres, pasas en coche o hay tiros (`js/madrid.js`).

### Madrid de verdad: edificios reales y túneles (modo «Google Earth»)
- **Todos los edificios reales** de la ciudad (OpenStreetMap + Catastro, `js/osmbuildings.js`): huella exacta, altura por número de plantas, patios de manzana, medianeras (las paredes compartidas no se dibujan), cúpulas y tejados a cuatro aguas. Si OSM no indica la altura se estima según el tipo de edificio y la zona.
- Cada edificio tiene **colisión con su forma real**: se descompone en rectángulos, con hueco para los soportales y pasadizos.
- **Las calles miden lo que miden**: la calzada y la acera se estrechan hasta donde empiezan las fachadas reales, así ningún edificio corta la carretera.
- Los **monumentos hechos a mano** (Palacio Real, Edificio España / hotel RIU, Torre de Madrid, Cibeles, Metrópolis, Bernabéu, KIO, Cuatro Torres…) mantienen su modelo detallado, y el resto de la ciudad los rodea con su forma real.
- Las fachadas reales tienen bajos comerciales con persianas, toldos, aires acondicionados, balcones y miradores (en las que dan a la calle), y por la noche se iluminan ventanas al azar. Las azoteas son de teja, de grava o de tela asfáltica.
- **168 túneles reales que se conducen** (`js/tunnels.js`, `js/tunnel.js`): Calle 30 bajo Madrid Río, Pío XII, Sor Ángela de la Cruz, O'Donnell, Bailén–Plaza de España, Atocha, Plaza Mayor, Santa María de la Cabeza, Sinesio Delgado…
  - Las bocas tienen la rampa en trinchera (el suelo se abre), pretiles y frente de hormigón.
  - Por dentro: hastiales alicatados, bóveda, dos filas de luminarias, balizas de evacuación y marcas viales.
  - Al entrar se apaga el sol y manda la luz cálida del túnel.
  - En los nudos subterráneos de la M-30 pasas al ramal que toca según hacia dónde vayas.
  - Dentro no puedes bajarte del coche.
  - En el mapa, los túneles salen con línea discontinua.
- Para regenerar los datos: descarga por trozos `way["building"]` + `way["building:part"]` (y sus relaciones) con `out tags geom` y ejecuta `python3 tools/osmbuild.py carpeta js/osmbuildings.js`. Para los túneles: `python3 tools/osmtunnels.py carpeta_calles js/tunnels.js`. Datos © colaboradores de OpenStreetMap (ODbL).

## Controles

| A pie | |
|---|---|
| WASD | moverse |
| Shift | esprintar (más rápido que antes) |
| Alt | andar |
| Espacio | saltar |
| C | agacharse |
| Clic izquierdo | disparar / golpear |
| Clic derecho | apuntar |
| Rueda del ratón | zoom |
| R | recargar |
| 1-5, 8, 9 | armas |
| 0 | puños |
| Tab | rueda de armas |
| G | granada |
| E | interactuar |
| F | subir / bajar del vehículo |
| **6** | **primera persona** |
| **7** | **tercera persona** |

| Vehículo | |
|---|---|
| W / S | acelerar / frenar y marcha atrás |
| A / D | girar |
| Espacio | freno de mano |
| I | motor |
| L | luces |
| Z / C | intermitentes izquierdo / derecho |
| X | luces de emergencia |
| U | ventanillas |
| H | claxon |
| N | sirena |
| V | cambiar cámara |

| Helicóptero | |
|---|---|
| Espacio / Shift | subir / bajar |
| W / S | avanzar / retroceder |
| A / D | girar |
| Q / E | desplazamiento lateral |

| Avión | |
|---|---|
| W / S | más / menos gas (S en tierra: frenos) |
| Espacio / Shift | morro arriba / abajo |
| A / D | alabear (girar) |
| Q / E | timón |
| G | tren de aterrizaje |
| K | flaps |
| T | asistente de vuelo (se nivela solo) |
| F en vuelo (>35 m) | saltar; Espacio abre el paracaídas |

Los aviones tienen inercia, sustentación y pérdida. Si chocas con un edificio, tocas el suelo con un ala o aterrizas mal, te estrellas y los restos caen ardiendo. También hay colisiones en el aire. Si aterrizas sin tren, el avión se arrastra sobre la panza.

| General | |
|---|---|
| M | mapa / GPS |
| J | objetivo y estadísticas |
| Esc | pausa |
| Enter | pasar diálogo |

### Interiores en todos los edificios, parques reales y río entero
- **Se puede entrar en cualquier edificio**: ponte de cara a una fachada y pulsa E. El tipo de interior depende del edificio real:
  - viviendas: portal con buzones, escalera y ascensor; subes a un piso con salón, cocina, dormitorio, baño y tele.
  - también oficinas, iglesias, restaurantes, cafeterías, farmacias, bazares, hoteles, museos, palacios, teatros, naves, colegios, hospitales, bancos, aparcamientos y estaciones.
  - en total 18 tipos (`js/inside.js`).
- Cada interior tiene:
  - suelos de verdad: parqué, mármol, terrazo e hidráulico.
  - cuadros, plantas y lámparas que iluminan.
  - ventanas con vistas de día y de noche, y cartel de SALIDA.
  - gente dentro y dependiente con su menú.
- Las puertas se reparten una cada ~9 m de fachada. La dirección sale de la calle real («Portal · Calle de San Mateo, 45»).
- Los interiores de antes (bares, tiendas, garajes…) se han redecorado con rodapiés, molduras, extintor, aire acondicionado, cuadros y ventanas.
- Algunos monumentos tienen interior propio (Palacio Real, Prado, catedral…). Los estadios, en cambio, están cerrados.
- **Parques, bosques y agua reales** (`js/osmgreen.js`, generado con `tools/osmgreen.py`):
  - 747 zonas de OSM, con la silueta real de la Casa de Campo (1424 ha), el Retiro, el Oeste y los demás parques.
  - 6931 caminos de albero de verdad.
  - lagos y estanques reales.
- El **Manzanares completo** cruza el mapa de norte a sur, y las calles llegan a toda la zona con edificios.
- Para regenerar: `python3 tools/osmgreen.py js/osmgreen.js green.json [relaciones.json] --paths caminos*.json` (consultas Overpass de `leisure=park`, `landuse=forest|grass`, `natural=wood|water` y `highway=path|footway|track|cycleway` con `out tags geom`).

### Edificios nuevos desde cero, palomas y glow-up
- **Fachadas rehechas** (`js/facade.js`): fuera la textura de la versión 0.1; ahora todo es procedural.
  - Las ventanas tienen **hueco de verdad** (parallax): se ven las jambas, el alféizar y la sombra del dintel según desde dónde mires.
  - Detrás del cristal hay **habitaciones**: suelo, techo con lámpara, paredes de colores, muebles y cuadros. En las oficinas, mesas y fluorescentes.
  - De noche se encienden piso a piso, y en algunos hay una tele parpadeando.
  - El cristal refleja el cielo según el ángulo.
  - Persianas enrollables a distintas alturas, cortinas, visillos y contraventanas.
  - Planta baja: rejas, portales de madera con montante y escaparates con rótulo luminoso y cierre metálico por la noche.
  - Ladrillo visto, sillería de piedra, paneles de hormigón y revoco según el estilo de cada edificio.
- Las ventanas **encajan en cada pared** (ya no salen cortadas en las esquinas) y las plantas en la altura del edificio.
- Las azoteas llevan su pretil.
- **Relieve 3D de cerca**: se genera por celdas alrededor de la cámara.
  - Balcones con forja y macetas, alféizares, guardapolvos, impostas, cornisas y pilastras.
  - Miradores acristalados, galerías de corrala, terrazas y aires acondicionados.
  - Bajantes de zinc, chimeneas, antenas, casetones y maquinaria en las azoteas.
- **Palomas** (`js/pigeons.js`): bandadas en plazas, aceras y parques.
  - Andan picoteando y se arrullan.
  - Salen volando todas a la vez si corres, pasas con el coche o disparas, se posan en las cornisas y vuelven a bajar.
  - Alguna te deja un regalito.
- Aeropuerto: arreglado el parpadeo del suelo (z-fighting) entre la plataforma, las pistas y las rodaduras.

### Multijugador, modo cine, llamadas y GUI nueva
- **Multijugador online** (`js/mp.js`, app 🌐 Online del móvil):
  - Uno crea la sala y le sale un código de 5 letras; los demás se unen con ese código (hasta 12 jugadores).
  - Funciona entre navegadores con WebRTC (PeerJS), sin servidor propio.
  - Ves a los demás con su aspecto y su nombre encima, andando o en su coche, y oyes sus disparos.
  - Los tiros entre jugadores hacen daño, con doble daño en la cabeza.
  - Chat con la T, lista de jugadores y opción de marcar a un jugador en el GPS.
  - **Llamadas de voz reales con el micrófono** entre jugadores.
- **Modo cinematográfico** (`js/cine.js`, tecla **F4** o app 🎬 Cine):
  - Cámaras: dron libre, seguimiento, órbita, travelling y cámara al hombro.
  - Fotogramas clave (K) que se reproducen como una toma suave (Enter).
  - Graba vídeo .webm con el sonido del juego (R).
  - Cámara lenta ½× y ¼×, o congelar la imagen (1-4).
  - Zoom con la rueda, alabeo (Z/X), bandas de cine 2.39:1 (L), cuadrícula de tercios (G) y ocultar el panel (H).
- **App Teléfono** (`js/calls.js`):
  - Agenda, teclado (también con el teclado físico) y llamadas recientes.
  - Mientras hablas sigues jugando: la llamada sale en una tarjeta con tono español, cronómetro, subtítulos y voz. Eliges qué decir con 1-4 y cuelgas con N.
  - Números:
    - **112** (policía, SAMUR que te cura, bomberos que apagan el fuego; si es broma, te buscan).
    - **Telepizza** (te traen la pizza en moto).
    - **Radio Taxi**, **grúa del RACE** (te arreglan el coche), **mamá** (a veces te manda dinero) y Línea Madrid.
    - Tus contactos.
  - Llamadas entrantes (Y contesta, N cuelga): amigos, mamá, el comercial de la luz y algún número oculto.
- **GUI con glow-up**:
  - Paneles de cristal con desenfoque y brillos.
  - Barras de vida, armadura y aguante con resplandor.
  - Móvil nuevo, botones con animación y notificaciones que entran deslizando.

## Estructura

```
index.html        interfaz y carga de scripts
css/style.css     estilos del HUD y los menús
lib/three.min.js  three.js r149 (incluido para jugar sin conexión)
js/core.js        utilidades, renderer, ajustes, geometría combinada
js/audio.js       sonido sintetizado (motor, disparos, sirenas, música)
js/sky.js         cielo, sol, luna, ciclo de día y noche, mapa de entorno
js/post.js        postprocesado HDR (bloom, ACES, gradación de color)
js/weather.js     tiempo atmosférico, lluvia, niebla, tormentas y rayos
js/mapdata.js     datos reales de Madrid (calles, glorietas, parques, río, distritos)
js/street.js      placas de azulejo, señales de tráfico, papeleras, alcorques, buzones y mupis
js/osmdata.js     calles reales de OpenStreetMap ya pasadas a metros (generado con tools/osm2game.py)
js/osmbuildings.js edificios reales de OSM comprimidos (generado con tools/osmbuild.py)
js/osmbld.js      edificios reales: decodificación, calles a su anchura, colisiones y mallas
js/tunnels.js     túneles reales de OSM (generado con tools/osmtunnels.py)
js/tunnel.js      túneles conducibles: bocas, interior, luz y cámara
js/osmgreen.js    parques, bosques, agua y caminos reales de OSM (generado con tools/osmgreen.py)
js/facade.js      fachadas procedurales (huecos con parallax, habitaciones, persianas) y relieve 3D de cerca
js/pigeons.js     palomas: bandadas, picoteo, vuelo y posado en cornisas
js/calls.js       app Teléfono: llamadas, 112, Telepizza, taxi, grúa, entrantes
js/mp.js          multijugador online (PeerJS/WebRTC), chat y voz
js/cine.js        modo cinematográfico: cámaras, fotogramas clave, grabación
js/inside.js      interiores para todos los edificios: puertas, 18 tipos, ascensor, pisos y decoración
js/map.js         generación del mapa: grafo de calles, edificios, aceras, árboles, minimapa
js/world.js       monumentos, tiendas, cajeros, interiores, garaje y aeropuerto
js/humans.js      humanoides, ropa, animación procedural e IK
js/weapons.js     armas, balística, partículas y explosiones
js/vehicles.js    vehículos, física, aviones y helicópteros
js/npc.js         peatones, tráfico, aparcados y objetos recogibles
js/police.js      nivel de búsqueda e IA policial
js/player.js      jugador, cámaras, conducción e interacción
js/story.js       misiones, diálogos y cinemáticas
js/phone.js       móvil, transporte (Metro, bus, taxi, Uber) y apps
js/radio.js       emisoras de radio y locutor
js/life.js        tuning, garaje, propiedades, eventos, trabajos, habilidades, bolsa y modo foto
js/metro.js       viaje dentro del vagón del Metro (túnel, andenes, megafonía)
js/extra.js       trabajos de emergencia, apuestas, bares y minijuegos, modo realista, horarios, policía, bandas, apps, voces y repetición
js/fiestas.js     fiestas de Madrid, zonas nuevas, iconos del mapa y arte de carga
js/planes.js      modelos de avión (avioneta, jet, avión de línea, transporte)
js/ai.js          IA del tráfico, conductores cabreados, curiosos, SAMUR y cinemáticas
js/real.js        fachadas con vida, persianas, gasolina, radares DGT, perros
js/shops.js       tiendas de decoración, talleres, farmacias, lotería, concesionarios, logros
js/ssao.js        oclusión ambiental (sombras de contacto) en calidad Alta/Ultra
js/tacon.js       el tacón: chicas de noche, pitas, se suben, vida extra
js/controls.js    flechas = cámara, Intro/E para subir al coche, Q arma anterior, H chuleta, teclas configurables
js/touch.js       controles táctiles
js/save.js        guardado (4 ranuras, importar y exportar)
js/ui.js          HUD, minimapa, menús, tiendas y mapa
js/main.js        arranque y bucle principal
```

*Juego de fans sin ánimo de lucro. Todo parecido con personas reales es pura coincidencia.*
