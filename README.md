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
- Glorietas: Cibeles, Neptuno, Puerta de Alcalá, Colón, Atocha, Plaza de Castilla…
- Barrios con su red de calles: Malasaña, Chueca, Lavapiés, Salamanca, Chamberí, Argüelles, Tetuán, Chamartín…
- Monumentos y edificios: Edificio España, Torre de Madrid, Palacio Real, Almudena, Templo de Debod, Puerta del Sol (Casa de Correos, Oso y el Madroño), Plaza Mayor, Teatro Real, Banco de España, Palacio de Cibeles, Museo del Prado, Estación de Atocha, Torres de Colón y su bandera, Nuevos Ministerios, Torre Picasso, Santiago Bernabéu, Puerta de Europa (KIO), las Cuatro Torres, Las Ventas, el Retiro (estanque, Palacio de Cristal), Casa de Campo y el río Manzanares.
- El aeropuerto **Adolfo Suárez Madrid-Barajas** (T4, torre de control, pistas, hangares y helipuertos) está al final de la A-2. Está algo más cerca que en la realidad para que el viaje sea jugable. Es el único sitio donde hay helicópteros y aviones.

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

**Además:** ciclo de día y noche (cielo procedural con nubes, estrellas y luna, farolas y ventanas encendidas), semáforos, GPS en el minimapa, mapa grande con destino marcado, rueda de armas, mira de francotirador, nivel y experiencia, y sonido sintetizado.

## Controles

| A pie | |
|---|---|
| WASD | moverse |
| Shift | correr |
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

| Avión (modo fácil, se nivela solo) | |
|---|---|
| W / S | más / menos gas |
| Espacio | morro arriba |
| Shift | morro abajo |
| A / D | girar |

| General | |
|---|---|
| M | mapa / GPS |
| J | objetivo y estadísticas |
| Esc | pausa |
| Enter | pasar diálogo |

## Estructura

```
index.html        interfaz y carga de scripts
css/style.css     estilos del HUD y los menús
lib/three.min.js  three.js r149 (incluido para jugar sin conexión)
js/core.js        utilidades, renderer, ajustes, geometría combinada
js/audio.js       sonido sintetizado (motor, disparos, sirenas, música)
js/sky.js         cielo, sol, luna, ciclo de día y noche, mapa de entorno
js/mapdata.js     datos reales de Madrid (calles, glorietas, parques, río, distritos)
js/map.js         generación del mapa: grafo de calles, edificios, aceras, árboles, minimapa
js/world.js       monumentos, tiendas, cajeros, interiores, garaje y aeropuerto
js/humans.js      humanoides, ropa, animación procedural e IK
js/weapons.js     armas, balística, partículas y explosiones
js/vehicles.js    vehículos, física, aviones y helicópteros
js/npc.js         peatones, tráfico, aparcados y objetos recogibles
js/police.js      nivel de búsqueda e IA policial
js/player.js      jugador, cámaras, conducción e interacción
js/story.js       misiones, diálogos y cinemáticas
js/save.js        guardado (4 ranuras, importar y exportar)
js/ui.js          HUD, minimapa, menús, tiendas y mapa
js/main.js        arranque y bucle principal
```

*Juego de fans sin ánimo de lucro. Todo parecido con personas reales es pura coincidencia.*
