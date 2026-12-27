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
  clasico: (b, t, f, v, l) => { const n = Math.round(HZ / f), c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = ruido(); let k = 0; pon(b, t, 1.3 * l, () => { const y = c[k], j = (k + 1) % n; c[k] = (c[k] + c[j]) * .498; k = j; return y * v * .95; }); } // cuerda
};
// [cuándo, nota, volumen, duración]
const RIFF = [[0, 0, .8, 1], [.17, 7, .8, 1], [.34, 4, .75, 1], [.6, 12, .95, 1.6]], mas = (L, t, n, v) => L.map(x => [x[0] + t, x[1] + n, x[2] * (v || 1), x[3]]);
const PIEZA = {
  tono: [7.2, mas(RIFF, 0, 0).concat(mas(RIFF, 1.2, 5), mas(RIFF, 2.4, -3), [[3.6, 2, .8, 1], [3.77, 7, .8, 1], [3.94, 11, .8, 1], [4.2, 14, .95, 1.8]], [0, 1.2, 2.4, 3.6].map((t, i) => [t, [-12, -7, -15, -10][i], .5, 2]))],
  alarma: [4.8, mas(RIFF, 0, -5, .55).concat(mas(RIFF, 1.2, -5, .7), mas(RIFF, 2.4, 0, .85), mas(RIFF, 3.6, 0, 1))],
  aviso: [1.6, [[0, 7, .7, 1], [.13, 12, .85, 1.4]]],
  abre: [1.3, [[0, 0, .5, .7], [.08, 7, .5, .7], [.16, 12, .6, 1]]],
  cierra: [1, [[0, 7, .5, .6], [.09, 0, .5, .8]]],
  carga: [1.6, [[0, -5, .5, 1], [.12, 0, .55, 1], [.24, 7, .65, 1.5]]],
  hola: [3, mas(RIFF, 0, 0).concat([[.6, 0, .4, 2], [.6, 7, .4, 2]])],
  toque: [.25, [[0, 12, .28, .3]]], tecla: [.12, [[0, 5, .22, .14]]], borra: [.12, [[0, -4, .22, .14]]], foto: [.4, [[0, 19, .4, .2], [.09, 12, .4, .3]]]
};
const NS = { tono: 'Llamada', alarma: 'Alarma', aviso: 'Aviso', abre: 'Desbloquear', cierra: 'Bloquear', carga: 'Enchufar' };
const M = {}; // ya calculados
function hace(tema, k) {
  const id = tema + k; if (M[id]) return M[id]; const P = PIEZA[k], b = new Float32Array(Math.round(P[0] * HZ)), f = MAT[tema] || MAT.armpal; semilla = 7; P[1].forEach(n => f(b, n[0], nota(n[1]), n[2], n[3]));
  // un poco de sala, menos en lo corto y en la terminal
  if (P[0] > .5 && tema !== 'bunker') [[.071, .2], [.113, .15], [.167, .1]].forEach(e => { const d = Math.round(e[0] * HZ); for (let i = b.length - 1; i >= d; i--) b[i] += b[i - d] * e[1]; });
  let m = 0; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); const g = P[0] < .5 ? 1 : .86 / (m || 1), n = b.length, F = Math.min(n, 1500); for (let i = 0; i < n; i++) b[i] = Math.max(-1, Math.min(1, b[i] * g)) * Math.min(1, (n - i) / F);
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
PalBase.son = { toca, para, wav, hace, NS, HZ };
}
