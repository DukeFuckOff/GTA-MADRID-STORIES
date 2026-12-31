// Qué sabe hacer este móvil y qué se hace cuando no sabe. Es el único sitio donde se decide:
// el resto de PalOS pregunta aquí, así que una función nueva solo tiene que añadir su línea en LISTA.
{
const TODO = { sdk: 28, ver: '', ram: 4096, baja: false, nuc: 8, acc: true, prox: true, flash: true, vib: true, cam: true, tel: true, bt: true, oido: true, sims: 1, sis: false, wa: true, pais: 'es' };
// lo que falte en la respuesta se da por bueno: antes una función de más que quitar una que sí va
const lee = N => { const o = Object.assign({}, TODO, { demo: !N }); if (N && N.movil) try { Object.assign(o, JSON.parse(N.movil())); } catch (e) {} return o; };
// hasta dónde se le deja llegar sin haberlo medido: 0 ligero, 1 normal, 2 a tope
const tope = m => m.baja || m.ram < 1400 || m.nuc < 3 ? 0 : m.ram < 1900 || m.nuc < 4 ? 1 : 2;
const segun = ms => ms > 34 ? 0 : ms > 23 ? 1 : 2;
// apps que sin su pieza no pintan nada
const PIEZA = { cam: 'cam', phone: 'tel', msg: 'tel', bt: 'bt', enl: 'bt' }, hay = (m, k) => !PIEZA[k] || !!m[PIEZA[k]];
// quita del inicio lo que este móvil no puede abrir; dice si ha tocado algo
const poda = (m, W) => { let n = 0; const f = k => hay(m, k) || !++n; W.forEach(w => { const cr = L => L.filter(i => i.k.slice(0, 2) !== 'a:' || f(i.k.slice(2))); w.pg = w.pg.map(cr); if (w.up) w.up = cr(w.up); w.pg.concat(w.up ? [w.up] : []).forEach(L => L.forEach(i => { if (i.a) i.a = i.a.filter(f); })); }); return n > 0; };
// Tamaño de la interfaz: está dibujada para unos 640 x 360. En pantallas parecidas no se toca; en las demás se agranda o se encoge entera.
const talla = (w, h) => { const k = h < 350 || w < 620 ? Math.max(.6, Math.min(h / 360, w / 640)) : h > 430 ? Math.max(1, Math.min(Math.pow(h / 400, .75), w / 640)) : 1; return Math.abs(k - 1) < .04 ? 1 : +k.toFixed(3); };
// [qué, si puede, qué pasa entonces]
const LISTA = m => [
  ['Cristal que dobla lo de detrás', m.lente, 'Se ve igual, sin doblar el fondo'],
  ['Iconos por capas', m.sdk >= 26, 'Se separan a partir del dibujo entero'],
  ['Linterna', m.flash, 'La hace la pantalla en blanco'],
  ['Notar el brazo', m.acc, 'El modo marcha se abre a mano, en Ajustes'],
  ['Notar que lo tapas', m.prox, 'Se duerme con dos toques en el fondo'],
  ['Vibrar', m.vib, 'Solo suena'],
  ['Escuchar a Pal', m.oido, 'Le escribes'],
  ['Cámara', m.cam, 'No sale por ningún lado'],
  ['Llamadas', m.tel, 'Teléfono y Mensajes no salen'],
  ['Bluetooth', m.bt, 'Su botón no sale']
];
PalBase.movil = { lee, tope, segun, hay, poda, talla, LISTA, NIVEL: ['Ligero', 'Normal', 'A tope'] };
}
