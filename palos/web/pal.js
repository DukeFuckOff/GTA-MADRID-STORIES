// Pal: una forma blandita y dos ojos, nada más. La forma es siempre la misma y cada tema solo cambia el material.
// Sin boca: habla con la postura y con la mirada.
{
const n1 = v => +v.toFixed(1), P = (c, d, x) => '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>', El = (c, x, y, rx, ry, z) => '<ellipse class="' + c + '" cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(rx) + '" ry="' + n1(ry) + '"' + (z || '') + '/>';
const NOM = { liquido: 'Leche', armpal: 'Fieltro', original: 'Goma', onix: 'Mármol', orbita: 'Vinilo', neon: 'Esmalte', cristal: 'Porcelana', bunker: 'Píxel', clasico: 'Plastilina', cosmos: 'Resina', abismo: 'Agua', alba: 'Luna', solar: 'Lava', aurora: 'Hielo', nubes: 'Algodón' };
const CUE = 'M85 17C118 17 133 36 133 67 133 97 113 116 80 116 46 116 26 97 26 65 26 35 50 17 85 17Z';

// s: escala x, y y giro del cuerpo · g: hacia dónde mira · o: ojo izquierdo y derecho [ancho, alto], con alto 0 cerrado
const POSE = {
  bien: { s: [1, 1, 0], g: [2, 0], o: [[16, 32], [16, 32]] }, feliz: { s: [.97, 1.06, -8], g: [2, -5], o: [[18, 29], [18, 29]] },
  triste: { s: [1.1, .88, 5], g: [-3, 9], o: [[16, 20], [16, 20]] }, 'sueño': { s: [1.18, .72, 0], g: [2, 8], o: [[22, 0], [22, 0]] },
  susto: { s: [.89, 1.13, 0], g: [2, -2], o: [[18, 41], [18, 41]] }, serio: { s: [1.05, .95, 0], g: [1, 3], o: [[18, 18], [18, 18]] },
  calor: { s: [1.09, .9, 2], g: [0, 7], o: [[18, 16], [18, 16]] }, mareo: { s: [1.02, .98, 11], g: [-6, 3], o: [[17, 33], [16, 15]] },
  comer: { s: [1, 1.02, 0], g: [0, 0], o: [[17, 24], [17, 24]] }, 'guiño': { s: [1, 1, 4], g: [4, -1], o: [[17, 32], [19, 0]] }
};

// el ojo: negro, con un color que sube difuminado desde abajo y la luz ovalada arriba, dejando un filo negro por encima
const ojo = (x, o, id) => o[1] ? '<g transform="translate(' + x + ' 0)">' + El('oj', 0, 0, o[0] / 2, o[1] / 2, ' fill="url(#' + id + ')"') + El('w', 0, -o[1] * .2, o[0] * .25, o[1] * .175) + '</g>' : '<rect class="cj" x="' + (x - o[0] / 2) + '" y="-3" width="' + o[0] + '" height="6" rx="2.500"/>';
// el color va escrito en el degradado, y el nombre sale de él: dos Pales iguales comparten uno
const luz = (c, n) => ['oj' + n + c.replace(/[^a-z0-9]/gi, ''), i => '<defs><radialGradient id="' + i + '" cx=".5" cy="1.02" r=".62"><stop offset=".2" stop-color="' + c + '"/><stop offset=".52" stop-color="' + c + '" stop-opacity=".78"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>'];

// ---- materiales: d lo que va detrás, a el cuerpo, luz el color de los ojos. Con un color elegido a mano, el cuerpo es de ese color
const de = x => x.auto ? 'bl' : 'r', luzde = (K, x) => x.auto ? K.r : K.rw, baja = P('bj', 'M28 78C33 98 53 109 81 108 110 107 129 92 132 74 131 99 112 116 80 116 49 116 30 100 28 78z');
// cuerpo con degradado propio: el nombre sale del color, así dos Pales iguales lo comparten
const baño = (t, K, L, d) => { const i = 'cu' + t + (K.r + K.rb).replace(/[^a-z0-9]/gi, ''); return '<defs><' + (d ? 'radial' : 'linear') + 'Gradient id="' + i + '" ' + (d || 'x1=".3" y1="0" x2=".62" y2="1"') + '>' + L.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] == null ? '' : ' stop-opacity="' + s[2] + '"') + '/>').join('') + '</' + (d ? 'radial' : 'linear') + 'Gradient></defs><path d="' + CUE + '" fill="url(#' + i + ')"/>'; };
const brillo = '<ellipse cx="55" cy="36" rx="13" ry="6.500" transform="rotate(-36 55 36)" fill="#fff" opacity=".8"/>', motas = (L, o) => L.map(m => '<circle cx="' + m[0] + '" cy="' + m[1] + '" r="' + m[2] + '" fill="#fff" opacity="' + (o || .9) + '"/>').join('');
const MAT = {
  cosmos: { a: (x, K) => (x.auto ? baño('c', K, [[0, '#fff'], [.4, K.s], [.74, K.r], [1, K.rb]]) : P('r', CUE)) + motas([[44, 92, 1.5], [58, 104, 1.1], [116, 88, 1.7], [103, 104, 1.2], [122, 64, 1], [36, 70, 1.1], [82, 108, 1.4], [92, 28, 1]]) + P('lm', CUE), luz: luzde },
  abismo: { a: (x, K) => baño('a', K, [[0, '#fff', .95], [.5, K.s, .9], [.86, K.r, .88], [1, '#fff', .95]], 'cx=".4" cy=".3" r=".76"') + '<circle cx="109" cy="96" r="5" fill="#fff" opacity=".35"/><circle cx="119" cy="84" r="2.800" fill="#fff" opacity=".45"/><circle cx="101" cy="105" r="2.200" fill="#fff" opacity=".45"/>' + brillo + '<path d="M108 108C120 100 127 88 128 74" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>', luz: luzde },
  alba: { a: (x, K) => (x.auto ? baño('l', K, [[0, '#fff'], [.5, '#eceff5'], [.8, '#aab4c8'], [1, K.rb]], 'cx=".38" cy=".28" r=".82"') : P('r', CUE)) + '<g fill="#5f6b85" opacity=".22"><circle cx="113" cy="92" r="7"/><circle cx="99" cy="106" r="3.500"/><circle cx="42" cy="88" r="5"/><circle cx="104" cy="32" r="4"/><circle cx="124" cy="70" r="2.600"/></g><path d="M34 88C44 108 60 115 80 115 112 115 131 97 132 70" fill="none" stroke="' + K.r + '" stroke-width="2.400" stroke-linecap="round"/>', luz: luzde },
  solar: { d: K => '<defs><radialGradient id="cuh"><stop offset=".55" stop-color="' + K.r + '" stop-opacity=".5"/><stop offset="1" stop-color="' + K.r + '" stop-opacity="0"/></radialGradient></defs><ellipse cx="80" cy="66" rx="74" ry="66" fill="url(#cuh)"/>', a: (x, K) => x.auto ? baño('s', K, [[0, '#fffbe2'], [.45, K.s], [.8, K.r], [1, K.rb]], 'cx=".4" cy=".3" r=".8"') + brillo : P('r', CUE) + brillo, luz: (K, x) => x.auto ? K.rb : K.rw },
  aurora: { a: (x, K) => baño('h', K, [[0, '#fff'], [.38, K.s], [.68, K.r], [1, '#8d6bea']]) + '<g fill="#fff"><path d="M26 65C26 35 50 17 85 17L52 58 30 88C27 81 26 73 26 65z" opacity=".34"/><path d="M133 67C133 97 113 116 80 116L104 82z" opacity=".16"/><path d="M85 17C118 17 133 36 133 67L104 82 98 44z" opacity=".12"/></g>' + P('v3', CUE), luz: luzde },
  nubes: { d: () => El('so', 80, 119, 38, 4), a: (x, K) => (x.auto ? baño('n', K, [[0, '#fff'], [.52, '#fff'], [.78, '#ffe9ec'], [1, K.s]]) : P('r', CUE)) + baja + brillo, luz: luzde },
  liquido: { a: x => (x.auto ? P('v8', CUE) : P('r va', CUE)) + P('v1', CUE) + P('v0', CUE) + P('v3', CUE) + P('v7', 'M38 50C43 36 54 28 68 25'), luz: K => K.r },
  armpal: { d: () => El('so', 80, 117, 40, 5), a: x => '<defs><radialGradient id="pvb" cx=".46" cy=".4" r=".64"><stop offset=".62" stop-color="#fff"/><stop offset=".84" stop-color="#e6f5fe"/><stop offset="1" stop-color="#a9dcf8"/></radialGradient></defs>' + P(de(x), CUE) + baja, luz: luzde },
  onix: { a: () => P('m', CUE) + baja + P('lu fi', 'M38 50C43 36 54 28 68 25'), luz: K => K.rw },
  orbita: { a: () => P('m', CUE), luz: K => K.rw },
  neon: { a: x => P(x.auto ? 'b' : 'r', CUE) + baja + P('lm', CUE), luz: (K, x) => x.auto ? '#c43d2c' : K.rw },
  cristal: { d: () => P('so', CUE, ' transform="translate(3 5)"'), a: x => P(de(x), CUE) + baja + P('lu', 'M38 50C43 36 54 28 68 25'), luz: luzde },
  clasico: { d: () => P('so', CUE, ' transform="translate(4 5)"'), a: () => P('r', CUE), luz: K => K.rw }
};
const cuerpo = p => ' transform="translate(79 116) rotate(' + p.s[2] + ') scale(' + p.s[0] + ' ' + p.s[1] + ') translate(-79 -116)"';
MAT.original = MAT.armpal; const G = 1.62, cada = (p, f) => [[-14, p.o[0]], [14, p.o[1]]].map(q => f(q[0] * G, [q[1][0] * G, q[1][1] * G])).join('');
const mira = (m, p, O) => '<g class="look"><g transform="translate(' + n1(81 + p.g[0] * 1.7) + ' ' + n1(66 + p.g[1] * 1.7 - (m === 'comer' ? 12 : 0)) + ')"><g class="ojs"><g class="eyes">' + O + '</g></g></g></g>';
function dibuja(m, t, K, x, r) {
  const p = POSE[m] || POSE.bien, M = MAT[t], [id, def] = luz(M.luz(K, x), 'a');
  return def(id) + '<g' + cuerpo(p) + '>' + (PalBase.cuerpo && t !== 'original' ? (t === 'solar' ? M.d(K) : '') + El('sue', 79, 118, 60, 8, ' fill="url(#sue)"') : M.d ? M.d(K) : '') + '<g class="' + (m === 'comer' ? 'boca' : '') + '">' + (PalBase.cuerpo && t !== 'original' ? PalBase.cuerpo(t, K, x.auto, M.a(x, K)) : M.a(x, K)) + '</g>' + mira(m, p, cada(p, (X, o) => (o[1] ? (t === 'original' ? '' : El('cuen', X + 1, 2, o[0] * .7, o[1] * .63, ' fill="url(#cuen)"')) + El('ne', X, 0, o[0] / 2, o[1] / 2) : '') + ojo(n1(X), o, id))) + r + '</g>';
}
// solo la línea: para la pantalla apagada, que no debe encender manchas, y para el Pal simple
function linea(m) {
  const p = POSE[m] || POSE.bien;
  return '<g' + cuerpo(p) + '>' + P('lm', CUE) + mira(m, p, cada(p, (X, o) => o[1] ? El('m', X, 0, o[0] * .46, o[1] * .46) : '<rect class="m" x="' + n1(X - 13) + '" y="-2.500" width="26" height="5" rx="2.500"/>')) + '</g>';
}

// ---- píxel: el mismo Pal en una rejilla de 5
const px = (L, x, y, c) => { let d = ''; L.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === '#') { let k = i; while (f[k + 1] === '#') k++; d += 'M' + (x + i) * 5 + ' ' + (y + j) * 5 + 'h' + (k - i + 1) * 5 + 'v5H' + (x + i) * 5 + 'z'; i = k; } }); return P(c, d); };
const llena = (cx, cy, rx, ry) => { const L = []; for (let y = 0; y < 27; y++) { let f = ''; for (let x = 0; x < 32; x++) f += Math.pow(Math.abs((x + .5 - cx) / rx), 2.35) + Math.pow(Math.abs((y + .5 - cy) / ry), 2.35) <= 1 ? '#' : '.'; L.push(f); } return L; };
const cache = {};
function pixel(m) {
  if (cache[m]) return cache[m]; const p = POSE[m] || POSE.bien, ry = 9.8 * p.s[1], rx = 10.8 * p.s[0], cy = 23.2 - ry, hx = 16 + Math.round(p.g[0] / 4), hy = Math.round(cy + p.g[1] / 5), e = (o, x) => {
    if (!o[1]) return px(['####'], x, hy, 'b'); const h = Math.max(3, Math.round(o[1] * 1.25 / 5)), y = hy - Math.ceil(h / 2), L = '###,'.repeat(h).slice(0, -1).split(','); if (h > 4) L[0] = L[h - 1] = '.#.'; return px(L, x, y, 'b'); }; // en píxeles, el ojo liso: el brillo no le queda
  return cache[m] = '<g class="' + (m === 'comer' ? 'mas' : '') + '">' + px(llena(16, cy, rx, ry), 0, 0, 'm') + '</g><g class="look"><g class="ojs"><g class="eyes" style="transform-origin:80px ' + hy * 5 + 'px">' + e(p.o[0], hx - 6) + e(p.o[1], hx + 3) + '</g></g></g>';
}

const GESTO = { 'sueño': t => t === 'bunker' ? px(['####', '..#.', '.#..', '####'], 27, 2, 'm') : P('lz', 'M130 12h13l-13 14h13'), calor: t => t === 'bunker' ? px(['.#.', '###', '###'], 27, 3, 'm') : P('gota', 'M137 14c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15z') };
// m humor, t material, K colores de `skin`, x { off, ropa, auto, z: el casco va por delante de todo }
PalBase.muneco = (m, t, K, x) => {
  if (!NOM[t]) t = 'clasico'; const G = K.ring || [200, 80, 60], css = ['l', 'b', 's', 'r', 'rb', 'rw', 'e'].map(k => '--' + k + ':' + K[k]).join(';') + ';--m:hsl(' + G[0] + ',' + G[1] + '%,' + G[2] + '%)', r = x.ropa || '';
  return '<svg class="face pro e-' + t + (x.auto ? ' au' : '') + ' m-' + (m === 'sueño' ? 'zzz' : m === 'guiño' ? 'guino' : m) + (x.off ? ' fijo' : '') + '" viewBox="0 0 160 128" style="' + css + '" aria-hidden="true"><g class="flo"><g class="cue">' + (x.off ? linea(m) + r : t === 'bunker' ? pixel(m) + r : dibuja(m, t, K, x, r)) + '</g>' + (GESTO[m] ? GESTO[m](t) : '') + '</g></svg>';
};
PalBase.carita = (m, t) => '<svg class="face pro sim e-' + (NOM[t] ? t : 'clasico') + ' m-' + (m === 'sueño' ? 'zzz' : m) + '" viewBox="9 8 140 112" aria-hidden="true">' + linea(m) + '</svg>';
PalBase.PALES = NOM;
// degradados del Pal de cristal: van una sola vez por página
{ const sp = (o, a, c) => '<stop offset="' + o + '" style="stop-color:' + (c || '#fff') + ';stop-opacity:' + a + '"/>', D = () => document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="cuen"><stop offset=".66" stop-color="#02060a" stop-opacity=".5"/><stop offset="1" stop-color="#02060a" stop-opacity="0"/></radialGradient><radialGradient id="sue"><stop offset=".1" stop-color="#02060a" stop-opacity=".34"/><stop offset="1" stop-color="#02060a" stop-opacity="0"/></radialGradient><radialGradient id="pv0" cx=".5" cy=".46" r=".56">' + sp(.5, .08) + sp(.82, .26) + sp(1, .85) + '</radialGradient><linearGradient id="pv1" x1=".15" y1="0" x2=".85" y2="1">' + sp(0, .12, 'var(--ag)') + sp(.5, .3, 'var(--ag)') + sp(1, .72, 'var(--ag)') + '</linearGradient><linearGradient id="pv3" x1="0" y1="0" x2="1" y2="1">' + sp(0, 1) + sp(.45, .35) + sp(1, .95) + '</linearGradient></defs></svg>'); if (document.body) D(); else document.addEventListener('DOMContentLoaded', D); }
}
