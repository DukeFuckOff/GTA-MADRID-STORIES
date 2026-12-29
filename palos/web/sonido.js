// Los sonidos de PalOS. La misma melodía de cuatro notas, hecha con el material de cada tema.
// Todo se calcula aquí, no hay grabaciones: sirve para sonar en pantalla y para dárselo a Android como WAV.
{
const HZ = 22050, TAU = Math.PI * 2, nota = n => 523.25 * Math.pow(2, n / 12); // 0 = do5
let semilla = 7; const ruido = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 1073741824 - 1; };
// suma un sonido de `d` segundos en `t`
const pon = (b, t, d, f) => { const a = Math.round(t * HZ), n = Math.min(b.length - a, Math.round(d * HZ)); for (let i = 0; i < n; i++) b[a + i] += f(i / HZ) * Math.min(1, i / 60) * Math.min(1, (n - i) / 200); };
const parciales = (L, cae) => (b, t, f, v, l) => { const L2 = L.filter(p => f * p[0] < HZ * .45); pon(b, t, Math.min(2.4, cae * 5 * l), s => { let y = 0; for (let i = 0; i < L2.length; i++) y += L2[i][1] * Math.sin(TAU * f * L2[i][0] * s) * Math.exp(-s * L2[i][2] / (cae * l)); return y * v; }); };
// cada material: (memoria, cuándo, tono, volumen, lo que dura)
const MAT = {
  armpal: parciales([[1, .8, 1], [2, .16, 1.8], [4, .2, 5]], .3), // madera blanda
  liquido: (b, t, f, v, l) => { pon(b, t, .22, s => v * .85 * Math.sin(TAU * f * .62 * (s + 3.2 * s * s)) * Math.exp(-s * 16)); parciales([[1, .42, 1], [2.76, .16, 2]], .34)(b, t + .035, f, v, l); }, // gota y vaso
  onix: parciales([[.5, .5, .7], [1, .5, 1], [1.19, .2, 1.3], [2, .22, 1.7], [2.74, .16, 2.4], [5.4, .07, 5]], .52), // campana honda
  orbita: (b, t, f, v, l) => pon(b, t, .75 * l, s => v * .62 * Math.sin(TAU * f * s + 2.6 * Math.exp(-s * 9) * Math.sin(TAU * f * 2 * s) + .3 * Math.sin(TAU * 5 * s)) * Math.exp(-s * 4.6 / l)), // sintetizador
  neon: parciales([[1, .6, 1], [3, .26, 2], [6.2, .13, 4.5]], .4), // caja de música
  cristal: parciales([[1, .5, 1.4], [2.32, .36, 2.2], [4.25, .24, 3.6], [6.6, .1, 6]], .17), // porcelana
  bunker: (b, t, f, v, l) => pon(b, t, .17 * l, s => v * .3 * (Math.sin(TAU * f * s) > 0 ? 1 : -1)), // pitido
  clasico: (b, t, f, v, l) => { const n = Math.round(HZ / f), c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = ruido(); let k = 0; pon(b, t, 1.3 * l, () => { const y = c[k], j = (k + 1) % n; c[k] = (c[k] + c[j]) * .498; k = j; return y * v * .95; }); }, // cuerda
  cosmos: parciales([[1, .42, .8], [1.006, .3, .8], [2.01, .2, 1.1], [3.02, .12, 1.5], [6.05, .05, 2.6]], .52), // polvo de estrellas
  abismo: (b, t, f, v, l) => { pon(b, t, .8 * l, s => v * .66 * Math.sin(TAU * f * .5 * (s + .0016 * Math.sin(TAU * 6 * s))) * Math.exp(-s * 6 / l)); pon(b, t + .02, .12, s => v * .4 * Math.sin(TAU * f * (.8 * s + 4 * s * s)) * Math.exp(-s * 26)); }, // hondo, con una burbuja que sube
  alba: (b, t, f, v, l) => pon(b, t, 1.3 * l, s => v * .5 * (Math.sin(TAU * f * s) + .4 * Math.sin(TAU * f * 1.5 * s) + .3 * Math.sin(TAU * f * .5 * s)) * (1 - Math.exp(-s * 34)) * Math.exp(-s * 3.4 / l)), // amanece: entra despacio
  solar: parciales([[1, .72, 1], [2, .1, 2], [5.42, .15, 7]], .3), // kalimba
  aurora: parciales([[1, .4, 1], [2, .24, 1.1], [3.01, .18, 1.3], [4.23, .12, 1.9]], .6), // copas de cristal
  nubes: (b, t, f, v, l) => { let y = 0; pon(b, t, .8 * l, s => { y += (ruido() - y) * .3; return v * (.6 * Math.sin(TAU * f * s) + .1 * Math.sin(TAU * f * 2 * s) + y * .07) * (1 - Math.exp(-s * 46)) * Math.exp(-s * 4.4 / l); }); }, // flauta
  // estos no son de ningún tema: los usan los tonos
  timbre: (b, t, f, v, l) => pon(b, t, .9 * l, s => v * .3 * (Math.sin(TAU * f * s) + .7 * Math.sin(TAU * f * 2.41 * s) + .45 * Math.sin(TAU * f * 3.9 * s)) * (.35 + .65 * Math.abs(Math.sin(TAU * 11 * s)))), // campanilla de teléfono fijo
  bip: (b, t, f, v, l) => pon(b, t, .1 * l, s => v * .55 * Math.sin(TAU * f * s)),
  voz: (b, t, f, v, l) => pon(b, t, .2 * l, s => { const g = f * .5 * (1 + .35 * Math.sin(Math.min(1, s / (.2 * l)) * Math.PI)), p = TAU * g * s; return v * .4 * (Math.sin(p) + .5 * Math.sin(2 * p) + .32 * Math.sin(3 * p)); }), // Pal
  palma: (b, t, f, v) => { let y = 0; pon(b, t, .09, s => { const n = ruido(); y += (n - y) * .55; return (n - y) * v * 1.1 * (Math.exp(-s * 70) + .5 * Math.exp(-Math.abs(s - .012) * 220)); }); },
  bombo: (b, t, f, v) => pon(b, t, .26, s => v * .95 * Math.sin(TAU * (84 * s + 4 * (1 - Math.exp(-s * 26)))) * Math.exp(-s * 12))
};
// [cuándo, nota, volumen, duración]
const RIFF = [[0, 0, .8, 1], [.17, 7, .8, 1], [.34, 4, .75, 1], [.6, 12, .95, 1.6]], mas = (L, t, n, v) => L.map(x => [x[0] + t, x[1] + n, x[2] * (v || 1), x[3]]);
const PIEZA = {
  tono: [7.2, mas(RIFF, 0, 0).concat(mas(RIFF, 1.2, 5), mas(RIFF, 2.4, -3), [[3.6, 2, .8, 1], [3.77, 7, .8, 1], [3.94, 11, .8, 1], [4.2, 14, .95, 1.8]], [0, 1.2, 2.4, 3.6].map((t, i) => [t, [-12, -7, -15, -10][i], .5, 2]))],
  alarma: [4.8, mas(RIFF, 0, -5, .55).concat(mas(RIFF, 1.2, -5, .7), mas(RIFF, 2.4, 0, .85), mas(RIFF, 3.6, 0, 1))],
  aviso: [1.6, [[0, 7, .7, 1], [.13, 12, .85, 1.4]]],
  abre: [1.3, [[0, 0, .5, .7], [.08, 7, .5, .7], [.16, 12, .6, 1]]],
  cierra: [1, [[0, 7, .5, .6], [.09, 0, .5, .8]]],
  campana: [2.8, [[0, -12, .95, 2.2, 'onix'], [.01, -5, .35, 2, 'onix']]], cuarto: [1.8, [[0, 0, .6, 1.2, 'onix'], [.42, -5, .7, 1.4, 'onix']]],
  despliega: [.9, [[0, 0, .4, .5], [.05, 12, .5, .9]]], pliega: [.7, [[0, 7, .4, .4], [.05, -5, .5, .6]]],
  carga: [1.6, [[0, -5, .5, 1], [.12, 0, .55, 1], [.24, 7, .65, 1.5]]],
  hola: [3, mas(RIFF, 0, 0).concat([[.6, 0, .4, 2], [.6, 7, .4, 2]])],
  toque: [.25, [[0, 12, .28, .3]]], tecla: [.12, [[0, 5, .22, .14]]], borra: [.12, [[0, -4, .22, .14]]], foto: [.4, [[0, 19, .4, .2], [.09, 12, .4, .3]]]
};
// Los demás tonos. Partitura: una ficha por paso; `.` es silencio, `0+4+7` un acorde. 0 es do5
const lee = (s, paso, v, mat, l, de) => { const L = []; s.trim().split(/\s+/).forEach((x, i) => { if (x !== '.' && x !== '|') x.split('+').forEach(n => L.push([(de || 0) + i * paso, +n, v, l || 1, mat])); }); return L; };
const une = function () { return [].concat.apply([], arguments); }, rep = (L, n, cada) => une.apply(0, Array.apply(null, Array(n)).map((_, i) => L.map(x => [x[0] + i * cada].concat(x.slice(1)))));
// id: [nombre, cómo es, segundos, notas, material si es fijo]
const TONO = {
  marea: ['Marea', 'Tranquilo, sube y baja', 8, une(lee('0 4 7 11 12 11 7 4 | -3 0 4 7 9 7 4 0 | 5 9 12 16 17 16 12 9 | -5 -1 2 7 11 7 2 -1'.replace(/\| /g, ''), .25, .6, 0, 1.6), lee('-12 . . . . . . . -15 . . . . . . . -7 . . . . . . . -17 . . . . . . .', .25, .55, 0, 2.4)), 'neon'],
  correa: ['Correa', 'Madera con ritmo', 7.2, une(rep(lee('0 . 7 0 . 7 3 5', .15, .75), 6, 1.2), lee('. . . . . . . . 12 . 10 . 7 . . . . . . . . . . . 15 . 14 . 10 . 12 .', .15, .6), rep(lee('-12 . . -12 . . -5 .', .15, .6), 6, 1.2)), 'armpal'],
  terraza: ['Terraza', 'Guitarra de verano', 8, une(lee('-8+-5+0+4 . . -8+-5+0+4 . -8+-5+0+4 . . -7+-3+0+5 . . -7+-3+0+5 . -7+-3+0+5 . . -5+-1+2+7 . . -5+-1+2+7 . -5+-1+2+7 . . -8+-5+0+4 . . . 7 9 12 .', .25, .34), lee('. . 12 . . . 11 . . . 9 . . . 7 . . . 11 . . . 14 . . . 12', .25, .5)), 'clasico'],
  palmas: ['Palmas', 'Compás de fiesta, doce tiempos', 7.2, une(rep(une(lee('. . 0 . . 0 . 0 . 0 . 0', .2, .95, 'palma'), lee('0 . . 0 . . 0 . . . . .', .2, .5, 'bombo')), 3, 2.4), lee('0+4 . . 1+5 . . 0+4 . -2+3 . 1 0 0+4 . . 1+5 . . 3+7 . 5 3 1 0 5+8 . . 3+7 . . 1+5 . 5 3 1 0', .2, .5)), 'clasico'],
  noche: ['Medianoche', 'Campanas hondas', 8, lee('-12+0 . . 3 . . 7 . -14+-2 . . 2 . . 5 . -16+-4 . . 0 . . 8 . -17+-5 . . 7 . 5 . 2', .25, .62, 0, 1.6), 'onix'],
  autopista: ['Autopista', 'Sintetizador de los ochenta', 7.7, une(rep(une(lee('0 . 0 .', .24, .8, 'bombo'), lee('. . 0 .', .24, .35, 'palma')), 8, .96), lee('-24 -12 -24 -12 -24 -12 -24 -12 -28 -16 -28 -16 -28 -16 -28 -16 -21 -9 -21 -9 -21 -9 -21 -9 -26 -14 -26 -14 -26 -14 -26 -14', .24, .5, 'orbita', .5), lee('0 . 3 . 7 . . 5 . 3 . 0 -4 . . . 3 . 7 . 10 . . 8 . 7 . 5 2 . . .', .24, .7, 'orbita')), 'orbita'],
  arcade: ['Arcade', 'Consola antigua', 6.4, rep(une(lee('0 7 12 7 0 7 12 7 -4 3 8 3 -4 3 8 3 -2 5 10 5 -2 5 10 5 0 7 12 16 19 . 24 .', .1, .8), lee('-24 . . . -24 . . . -28 . . . -28 . . . -26 . . . -26 . . . -24 . . . -24 . . .', .1, .6)), 2, 3.2), 'bunker'],
  taza: ['Taza', 'Porcelana y cucharilla', 6.4, rep(lee('12 . 16 12 . 19 . 16 14 . 17 14 . 21 . 19', .2, .65), 2, 3.2), 'cristal'],
  gotas: ['Gotas', 'Agua que cae sin prisa', 7.2, lee('12 . . 7 . 16 . . . 14 . 9 . . 19 . . . 12 . 4 . . 16 . 7 . . 12 . . 0 . 7 12 .', .2, .8), 'liquido'],
  verbena: ['Verbena', 'Un vals de feria', 7.2, une(lee('7 . 12 . 11 9 7 . 4 . . . 5 . 9 . 7 5 4 . 0 . . . 7 . 12 . 11 9 7 . 16 . 14 12', .2, .75), rep(lee('-12 . -5+0 . -5+0 .', .2, .42), 6, 1.2)), 'neon'],
  fijo: ['Teléfono fijo', 'El de casa de tu abuela', 6, une(lee('4+7', 1, .8, 0, 1.9), lee('4+7', 1, .8, 0, 1.9, 3)), 'timbre'],
  digital: ['Digital', 'Dos pitidos y pausa', 6, rep(lee('19 23 19 23 19 23 19 23 19 23 . . . . . . . . . .', .1, .8), 3, 2), 'bip'],
  pal: ['Pal', 'Te llama él', 6.4, rep(une(lee('0 . 4 . 7 7 . 12 . . . .', .16, .8), lee('9 . 7 . 4 . . .', .16, .8, 0, 1.3, 1.92)), 2, 3.2), 'voz'],
  latido: ['Latido', 'Grave y discreto', 6, une(rep(lee('0 . 0 . . . . .', .15, 1, 'bombo'), 5, 1.2), lee('. . . . . . . . -12 . . . . . . . -9 . . . . . . . -5 . . . . . . . -12+0', .15, .4)), 'onix']
};
const AVISO = {
  gota: ['Gota', '', .9, [[0, 12, .9, 1]], 'liquido'], toctoc: ['Toc toc', '', .8, [[0, -12, .9, .8], [.16, -12, .9, .8]], 'armpal'], campanita: ['Campanita', '', 1.8, [[0, 19, .7, 1], [.1, 24, .7, 1.4]], 'neon'], moneda: ['Moneda', '', .7, [[0, 11, .8, .6], [.09, 16, .8, 2.4]], 'bunker'],
  cucharilla: ['Cucharilla', '', .9, [[0, 16, .8, 1], [.11, 16, .5, 1]], 'cristal'], cuerda: ['Cuerda', '', 1.6, [[0, 0, .6, 1], [.05, 4, .6, 1], [.1, 7, .6, 1], [.15, 12, .7, 1]], 'clasico'], eh: ['¡Eh!', 'Lo dice Pal', .7, [[0, 4, .9, 1], [.2, 9, .9, 1.3]], 'voz'], doble: ['Doble pitido', '', .5, [[0, 19, .8, .9], [.14, 19, .8, .9]], 'bip'], honda: ['Honda', '', 2, [[0, -5, .9, 1.4]], 'onix']
};
const ALARMA = {
  amanecer: ['Amanecer', 'Empieza flojito', 8, lee('0 . 4 . 7 . 11 . 12 . 7 . 4 . 7 . 5 . 9 . 12 . 16 . 17 . 16 . 12 . 9 .', .25, 1, 0, 1.8).map(n => [n[0], n[1], .15 + n[0] * .1, n[3], n[4]]), 'neon'],
  despertador: ['Despertador', 'El pipipipí de siempre', 4, rep(lee('23 . 23 . 23 . 23 . . . . . . . . .', .0625, .9, 0, .55), 4, 1), 'bip'], campanas: ['Campanas', 'De plaza de pueblo', 6.4, une(lee('12 7 4 0 . . 12 7 4 0 . . 7 7 12 .', .4, .8, 0, 1.2)), 'onix'], cuartel: ['Consola', 'Imposible seguir durmiendo', 4.8, rep(lee('0 12 0 12 3 15 3 15 5 17 5 17 7 19 7 19', .075, .85), 4, 1.2), 'bunker'], tambor: ['Palmas', 'Arriba, que es tarde', 4.8, rep(une(lee('0 . . 0 . . 0 .', .15, .9, 'bombo'), lee('. . 0 . . 0 . 0', .15, 1, 'palma'), lee('0 . 4 . 7 . 4 .', .15, .5, 'clasico')), 4, 1.2), 'clasico']
};
const CAJON = { tono: TONO, aviso: AVISO, alarma: ALARMA }, DE = ['tono', 'aviso', 'alarma'];
DE.forEach(d => Object.keys(CAJON[d]).forEach(k => { const x = CAJON[d][k]; PIEZA[d + '.' + k] = [x[2], x[3], x[4]]; }));
const elegido = (S, k) => { const e = S.ton && S.ton[k]; return e && CAJON[k] && CAJON[k][e] ? k + '.' + e : k; }; // lo que no exista, el de la casa
const NS = { tono: 'Llamada', alarma: 'Alarma', aviso: 'Aviso', abre: 'Desbloquear', cierra: 'Bloquear', carga: 'Enchufar' };
const M = {}; // ya calculados
function hace(tema, k) {
  if (PIEZA[k][2]) tema = PIEZA[k][2]; const id = tema + k; if (M[id]) return M[id]; const P = PIEZA[k], b = new Float32Array(Math.round(P[0] * HZ)), f = MAT[tema] || MAT.armpal; semilla = 7; P[1].forEach(n => { if (n[0] < P[0]) (MAT[n[4]] || f)(b, n[0], nota(n[1]), n[2], n[3]); });
  // un poco de sala, menos en lo corto y en la terminal
  if (P[0] > .5 && tema !== 'bunker' && tema !== 'bip') [[.071, .2], [.113, .15], [.167, .1]].forEach(e => { const d = Math.round(e[0] * HZ); for (let i = b.length - 1; i >= d; i--) b[i] += b[i - d] * e[1]; });
  let m = 0; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); const g = P[0] < .5 ? 1 : .86 / (m || 1), n = b.length, F = Math.min(n, 1500); for (let i = 0; i < n; i++) b[i] = Math.max(-1, Math.min(1, b[i] * g)) * Math.min(1, (n - i) / F);
  // que todos los tonos suenen igual de fuerte; los picos se redondean en vez de cortarse
  if (k.indexOf('.') > 0) { let e = 0; for (let i = 0; i < n; i++) e += b[i] * b[i]; const q = Math.max(.5, Math.min(2.4, .2 / (Math.sqrt(e / n) || 1))); for (let i = 0; i < n; i++) { const y = b[i] * q; b[i] = Math.abs(y) < .7 ? y : Math.sign(y) * (.7 + .28 * Math.tanh((Math.abs(y) - .7) / .28)); } }
  return M[id] = b;
}
function wav(tema, k) {
  const b = hace(tema, k), n = b.length, o = new Uint8Array(44 + n * 2), d = new DataView(o.buffer), t = (p, s) => { for (let i = 0; i < s.length; i++) o[p + i] = s.charCodeAt(i); };
  t(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, HZ, true); d.setUint32(28, HZ * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); t(36, 'data'); d.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) d.setInt16(44 + i * 2, b[i] * 32767, true);
  let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode.apply(null, o.subarray(i, i + 8192)); return btoa(s);
}
let A = null, ya = null; const B = {};
function toca(tema, k, v, otra) {
  try { A = A || new (window.AudioContext || window.webkitAudioContext)(); if (A.state === 'suspended') A.resume(); const id = tema + k; if (!B[id]) { const b = hace(tema, k); B[id] = A.createBuffer(1, b.length, HZ); B[id].getChannelData(0).set(b); }
    const s = A.createBufferSource(), g = A.createGain(); s.buffer = B[id]; g.gain.value = v == null ? .5 : v; s.connect(g); g.connect(A.destination); if (otra) { para(); ya = s; s.loop = otra === 'bucle'; } s.start(); return PIEZA[k][0] * 1000; } catch (e) { return 0; }
}
function para() { if (ya) try { ya.stop(); } catch (e) {} ya = null; }
PalBase.son = { CAJON, elegido, toca, para, wav, hace, NS, HZ };
}
