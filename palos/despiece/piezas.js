// Capas de arriba (pantalla) abajo (brazo). Cada pieza va por el nombre de su archivo en el modelo.
const CAPAS = [
  { n: 'Pantalla plegable', f: ['pantalla_media', 'pantalla_media_t', 'pantalla_ala', 'pantalla_tira'] },
  { n: 'Marcos y chapas', f: ['marco_negro', 'chapa_base', 'lamina_aislante', 'chapa_termica'] },
  { n: 'Cerebro y ventiladores', f: ['almohadilla', 'modulo', 'ventilador', 'vibrador'] },
  { n: 'Placa principal y cámaras', f: ['placa', 'camara', 'antena_5g'] },
  { n: 'Baterías y protección', f: ['bateria', 'barrera', 'travesano', 'placa_union'] },
  { n: 'Conectores, botones y altavoces', f: ['placa_carga', 'usb_c', 'usb_a', 'lector_sim', 'altavoz', 'boton', 'antena_wifi'] },
  { n: 'Bisagra y cables', f: ['bisagra', 'bisagra_hoja', 'pinon', 'cable_punta', 'cable_punta_t', 'cable_tramo', 'cable_lazo', 'cable_lazo_t', 'cable_base', 'forro_lomo', 'escuadra', 'tornillo_hoja', 'tornillo_av', 'lomo'] },
  { n: 'Carcasa', f: ['carcasa_base', 'marco_tapa', 'inserto_m25', 'tornillo_m16'] },
  { n: 'Pantalla de fuera', f: ['pantalla_fuera', 'lamina_vidrio', 'vidrio_fuera', 'aro_camara'] },
  { n: 'Brazalete y correas', f: ['brazalete', 'almohadillado', 'correa', 'tornillo_m25'] }
];

// e: 'v' se vende suelta, 'm' se fabrica a medida, 'n' estándar de ferretería.
const BIS = { t: 'Bisagra original del Z Fold6', e: 'v', r: 'Samsung SM-F9560, conjunto de bisagra', q: 'Une las dos mitades sin que se vea y mantiene la tapa quieta.', p: '26,75 $', d: 'eBay, unas 10 disponibles', u: 'https://www.ebay.com/itm/236324624374', o: 'Samsung no publica sus medidas: la forma del modelo es aproximada. Hay que medir la real.' };
const PLE = { t: 'Pantalla plegable de 7,6 pulgadas', e: 'v', r: 'Samsung GH82-35042D (la del Z Fold6)', q: 'Es una sola pantalla que se dobla por el centro. 2160 × 1856.', p: '658 €', d: 'Parts4GSM, sin stock cuando lo miré', u: 'https://www.parts4gsm.com/en/samsung-galaxy-z-fold6-f956b-display-black-gh82-35.html', o: 'Samsung no publica cómo se conecta. No la compres hasta que Quectel confirme que su módulo puede moverla.' };
const CAB = { t: 'Cables del pliegue', e: 'v', r: 'Samsung GH96-17090A (el del Z Fold6)', q: 'Pasan por dentro del lomo. Este lleva las señales; la corriente de la batería va en otro a medida, por un canal aparte.', p: '8,49 $', d: 'MobileSentrix', u: 'https://www.mobilesentrix.com/hinge-flex-cable-for-samsung-z-fold-6-f956', o: 'Se dobla muy cerrado. El fabricante tiene que confirmar que aguanta la corriente y miles de pliegues; si no, no se ponen las baterías.' };
const PIEZAS = {
  cable_punta: CAB, cable_punta_t: CAB, cable_tramo: CAB, cable_lazo: CAB, cable_lazo_t: CAB,
  cable_base: { t: 'Cable de la batería en la base', e: 'm', q: 'Une la placa de carga con la de los fusibles.', o: 'Está por diseñar.' },
  placa_union: { t: 'Placa de fusibles', e: 'm', q: 'Un fusible de 2 A por batería, antes de que el cable cruce el pliegue.', o: 'Está por diseñar. Fusible candidato: Littelfuse 0466002.NR, por confirmar.' },
  barrera: { t: 'Barrera de mica', e: 'n', q: 'Lámina entre cada batería y el brazo, pensada para frenar el fuego.', d: 'Se compra en lámina y se recorta' },
  travesano: { t: 'Travesaño de apoyo', e: 'm', q: 'Sostiene la chapa para que al apretar la pantalla no se aplasten las baterías.' },
  lamina_aislante: { t: 'Lámina aislante', e: 'n', q: 'Separa la chapa de metal de las baterías.', d: 'Poliimida en lámina, se recorta' },
  forro_lomo: { t: 'Forro del lomo', e: 'n', q: 'Evita que los cables rocen con el metal.', d: 'Poliimida en lámina, se recorta' },
  escuadra: { t: 'Escuadra de la bisagra', e: 'm', q: 'Refuerzo de acero de 1 mm donde se atornilla la bisagra.' },
  tornillo_hoja: { t: 'Tornillo M1,6 × 2', e: 'n', q: 'Sujeta la bisagra a su escuadra.', d: 'Medida estándar, DIN 7985' },
  tornillo_av: { t: 'Tornillo M1,6 × 4 avellanado', e: 'n', q: 'Sujeta las escuadras a la carcasa.', d: 'Medida estándar, ISO 7046' },
  lamina_vidrio: { t: 'Lámina antiastillas', e: 'n', q: 'Sujeta los trozos si se rompe el cristal.', d: 'Se compra en lámina y se recorta' },
  pantalla_media: PLE, pantalla_media_t: PLE, pantalla_ala: PLE, pantalla_tira: PLE,
  bisagra: BIS, bisagra_hoja: BIS, pinon: BIS,
  modulo: { t: 'El cerebro', e: 'v', r: 'Quectel SG560D-EM', q: 'Lleva dentro el procesador Qualcomm QCM6490, 5G, WiFi 6E, Bluetooth, GPS y Android.', p: '499 $', d: '4G LTE Mall, sin decir para qué versión', u: 'https://www.4gltemall.com/quectel-sg560d.html', o: 'Empieza por su placa de pruebas, unos 320 € en Soyter.' },
  ventilador: { t: 'Ventilador', e: 'v', r: 'Delta KDB0305HA3-00', q: 'Mueve el aire por las aletas para enfriar el cerebro. 5 V.', p: '£12,72', d: 'DigiKey Reino Unido, 2.790 en stock. En otros países salía a 0', u: 'https://www.digikey.co.uk/en/products/detail/delta-electronics/KDB0305HA3-00/7403226' },
  bateria: { t: 'Batería', e: 'v', r: 'BAK LP-503562-IS-3', q: 'LiPo de 3,7 V y 1100 mAh con circuito de protección. Van dos: 2200 mAh en total.', p: '£18,77', d: 'Farnell, 2.149 en stock', u: 'https://uk.farnell.com/bak-technology/lp-503562-is-3/battery-li-po-1-1ah-3-7v/dp/2077886', o: 'No las conectes hasta que alguien de electrónica revise el circuito.' },
  usb_c: { t: 'USB-C', e: 'v', r: 'GCT USB4105-GF-A', q: 'Para cargar y pasar datos.', p: '0,78 $', d: 'DigiKey y Mouser, cientos de miles en stock', u: 'https://gct.co/connector/usb4105' },
  usb_a: { t: 'USB normal de ordenador', e: 'v', r: 'Molex 48258-0002', q: 'USB-A 2.0 para pendrives, ratones o teclados.', p: '£0,88', d: 'Farnell, 474 en stock', u: 'https://uk.farnell.com/molex/48258-0002/usb-connector-usb-2-0-type-a-rcpt/dp/3500673', o: 'Medida estimada: falta confirmarla en su plano.' },
  lector_sim: { t: 'Lector de nano-SIM', e: 'v', r: 'GCT SIM8066-6-1-14-01-A', q: 'De empujar y soltar.', p: '1,73 $', d: 'DigiKey, miles en stock', u: 'https://www.digikey.sg/en/products/detail/gct/SIM8066-6-1-14-01-A/14305253' },
  camara: { t: 'Cámara de 13 MP', e: 'v', r: 'Hampo HAMPO-D3MA-IMX258 (sensor Sony IMX258)', q: 'Con enfoque automático. Hay tres detrás y una delante.', p: '22-29 $', d: 'Directa del fabricante, 7 días' },
  altavoz: { t: 'Altavoz', e: 'v', r: 'Same Sky CMS-151125-078SP-67', q: '8 ohmios, 1 W, resistente al agua (IP67).', p: '1,74 $', d: 'Master Electronics' },
  vibrador: { t: 'Motor de vibración', e: 'v', r: 'Vybronics VG0832012', q: 'El toque que notas al pulsar.', p: '3,14 $', d: 'DigiKey', u: 'https://www.digikey.es/en/products/detail/vybronics-inc/VG0832012/7364317' },
  pantalla_fuera: { t: 'Pantalla de fuera de 5 pulgadas', e: 'v', r: 'AUO H497TLB01.4', q: 'AMOLED táctil de 720 × 1280 para verlo cerrado.', p: '30-52 $', d: 'Alibaba, desde 1 unidad. Stock sin confirmar', u: 'https://www.alibaba.com/product-detail/H497TLB01-4-Original-AUO-5-Inch_60713818295.html' },
  placa: { t: 'Placa principal', e: 'm', q: 'Une el cerebro, las cámaras y las pantallas. Los chips pequeños no están dibujados.', o: 'Está por diseñar. La hace alguien de electrónica y la fabrica un taller de circuitos.' },
  placa_carga: { t: 'Placa de carga', e: 'm', q: 'Carga las baterías y lleva los USB, la SIM y los botones.', o: 'Está por diseñar, con sensor de temperatura, fusibles y límite de corriente.' },
  antena_5g: { t: 'Antena 5G', e: 'm', q: 'Lámina flexible pegada a la carcasa.', o: 'Se elige con un laboratorio de radio.' },
  antena_wifi: { t: 'Antena de WiFi y GPS', e: 'm', q: 'Lámina flexible pegada a la base.', o: 'Se elige con un laboratorio de radio.' },
  almohadilla: { t: 'Almohadilla térmica', e: 'n', q: 'Pasa el calor del cerebro a la chapa.', d: 'Se compra en lámina y se recorta' },
  chapa_termica: { t: 'Chapa del calor', e: 'm', q: 'Aluminio que reparte el calor y lo lleva a los ventiladores.' },
  chapa_base: { t: 'Chapa de la base', e: 'm', q: 'Sujeta la pantalla por debajo.' },
  marco_negro: { t: 'Marco negro', e: 'm', q: 'Tapa el borde de la pantalla.' },
  lomo: { t: 'Lomo del pliegue', e: 'm', q: 'Tapa la bisagra por fuera. Aluminio azul claro.' },
  carcasa_base: { t: 'Carcasa de la base', e: 'm', q: 'La mitad que se queda fija al brazo. Plástico PEI mecanizado, elegido porque frena la llama.' },
  marco_tapa: { t: 'Carcasa de la tapa', e: 'm', q: 'La mitad que se levanta. Plástico PEI mecanizado, elegido porque frena la llama.' },
  vidrio_fuera: { t: 'Cristal de fuera', e: 'm', q: 'Vidrio con templado químico de 0,55 mm.' },
  aro_camara: { t: 'Aro de cámara', e: 'm', q: 'Protege cada lente. Aluminio.' },
  boton: { t: 'Botón', e: 'm', q: 'Encendido y volumen.' },
  brazalete: { t: 'Brazalete', e: 'm', q: 'La curva que se apoya en el antebrazo.', o: 'Hecho para un brazo de unos 85 mm de ancho. Falta la medida del tuyo.' },
  almohadillado: { t: 'Acolchado', e: 'n', q: 'Espuma EVA de 2 mm apta para la piel.', d: 'Se compra en lámina y se recorta' },
  correa: { t: 'Correa de 38 mm', e: 'n', q: 'Cinta de gancho y bucle, tipo velcro.', d: 'Se vende por metros' },
  tornillo_m16: { t: 'Tornillo M1,6 × 2,5', e: 'n', q: 'Sujeta la placa principal.', d: 'Medida estándar, ISO 7045' },
  tornillo_m25: { t: 'Tornillo M2,5 × 5', e: 'n', q: 'Sujeta el brazalete.', d: 'Medida estándar, ISO 7380-1' },
  inserto_m25: { t: 'Inserto roscado M2,5', e: 'n', q: 'Rosca de latón metida en el plástico.', d: 'Medida estándar' }
};
