// Pal: un aro, un hueco y dos ojos. La forma es siempre la misma y cada tema solo cambia el material.
// Sin boca: habla con la postura. Al mirar se mueve el hueco entero, y el aro engorda por el otro lado.
{
const n1 = v => +v.toFixed(1), P = (c, d, x) => '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>', El = (c, x, y, rx, ry, z) => '<ellipse class="' + c + '" cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(rx) + '" ry="' + n1(ry) + '"' + (z || '') + '/>';
const NOM = { liquido: 'Cristal', armpal: 'Goma', onix: 'Piedra', orbita: 'Vinilo', neon: 'Esmalte', cristal: 'Porcelana', bunker: 'Píxel', clasico: 'Papel' };
const ARO = 'M78 14C109 13 134 31 134 63 134 97 110 116 79 116 47 116 24 96 24 64 24 33 48 15 78 14Z', HUE = 'M4-30C26-30 36-18 36 1 36 20 23 31 1 31-22 31-35 19-35-1-35-20-19-30 4-30Z';

// s: escala x, y y giro del cuerpo · g: hacia dónde mira · h: tamaño del hueco · o: ojo izquierdo y derecho [ancho, alto], con alto 0 cerrado
const POSE = {
  bien: { s: [1, 1, 0], g: [2, 0], h: [1, 1], o: [[16, 32], [16, 32]] }, feliz: { s: [.97, 1.06, -8], g: [2, -5], h: [1.05, 1.03], o: [[18, 29], [18, 29]] },
  triste: { s: [1.1, .88, 5], g: [-3, 9], h: [.96, .86], o: [[16, 20], [16, 20]] }, 'sueño': { s: [1.18, .72, 0], g: [2, 8], h: [1, .8], o: [[22, 0], [22, 0]] },
  susto: { s: [.89, 1.13, 0], g: [2, -2], h: [1.1, 1.1], o: [[18, 41], [18, 41]] }, serio: { s: [1.05, .95, 0], g: [1, 3], h: [1.02, .74], o: [[18, 18], [18, 18]] },
  calor: { s: [1.09, .9, 2], g: [0, 7], h: [1, .78], o: [[18, 16], [18, 16]] }, mareo: { s: [1.02, .98, 11], g: [-6, 3], h: [1, 1], o: [[17, 33], [16, 15]] },
  comer: { s: [1, 1.02, 0], g: [0, 0], h: [1.08, 1], o: [[17, 24], [17, 24]] }, 'guiño': { s: [1, 1, 4], g: [4, -1], h: [1, 1], o: [[17, 32], [19, 0]] }
};

// el ojo: negro, con un color que sube difuminado desde abajo y la luz ovalada arriba, dejando un filo negro por encima
const ojo = (x, o, id) => o[1] ? '<g transform="translate(' + x + ' 0)">' + El('oj', 0, 0, o[0] / 2, o[1] / 2, ' fill="url(#' + id + ')"') + El('w', 0, -o[1] * .2, o[0] * .25, o[1] * .175) + '</g>' : '<rect class="cj" x="' + (x - o[0] / 2) + '" y="-2" width="' + o[0] + '" height="5" rx="2.500"/>';
// el color va escrito en el degradado, y el nombre sale de él: dos Pales iguales comparten uno
const luz = (c, n) => ['oj' + n + c.replace(/[^a-z0-9]/gi, ''), i => '<defs><radialGradient id="' + i + '" cx=".5" cy="1.02" r=".62"><stop offset=".2" stop-color="' + c + '"/><stop offset=".52" stop-color="' + c + '" stop-opacity=".78"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>'];

// ---- materiales: d lo que va detrás, a el aro, h el hueco, luz el color de los ojos
const MAT = {
  liquido: { a: () => P('v1', ARO) + P('v0', ARO) + P('v2', 'M40 92Q58 112 84 111 112 108 124 82 116 98 88 101 58 103 40 92z') + P('v3', ARO) + P('v7', 'M37 48C42 34 53 26 66 23'), h: H => P('v8', HUE, H), luz: K => K.r },
  armpal: { a: () => P('r fb', ARO), h: H => P('b', HUE, H), luz: K => K.r },
  onix: { a: () => P('n', ARO) + P('lm', ARO) + P('lm fi', ARO, ' transform="translate(7.500 6.200) scale(.905)"'), h: H => P('m', HUE, H) + P('lf', HUE, H), luz: K => K.rw },
  orbita: { a: () => P('b', ARO), h: H => P('m', HUE, H), luz: K => K.rw },
  neon: { a: () => P('r', ARO) + P('sa', 'M27 74C34 98 54 110 80 109 108 108 128 92 131 68 134 96 110 116 79 116 50 116 30 100 27 74z') + P('lm', ARO), h: H => P('b', HUE, H) + P('lm', HUE, H), luz: (K, x) => x.auto ? '#4f8fc4' : K.r },
  cristal: { d: () => P('so', ARO, ' transform="translate(3 5)"'), a: () => P('b', ARO) + P('lu', 'M36 50C41 35 53 25 68 22'), h: H => P('s', HUE, H) + P('sa', 'M4-30C26-30 36-18 36 1 33-15 24-24 4-24-17-24-31-15-35-1-35-20-19-30 4-30Z', H), luz: K => K.r },
  clasico: { d: () => P('so', ARO, ' transform="translate(4 5)"'), a: () => P('b', ARO), h: H => P('r', HUE, H), luz: K => K.rw }
};
const cuerpo = p => ' transform="translate(79 116) rotate(' + p.s[2] + ') scale(' + p.s[0] + ' ' + p.s[1] + ') translate(-79 -116)"';
function dibuja(m, t, K, x, r) {
  const p = POSE[m] || POSE.bien, M = MAT[t], H = ' transform="scale(' + p.h[0] + ' ' + p.h[1] + ')"', L = M.luz(K, x), [id, def] = luz(L, 'a'), y = m === 'comer' ? -9 : -1;
  // la segunda capa de cada ojo es el negro: el degradado va encima
  const ojos = [[-14, p.o[0]], [14, p.o[1]]].map(q => (q[1][1] ? El('ne', q[0], 0, q[1][0] / 2, q[1][1] / 2) : '') + ojo(q[0], q[1], id)).join('');
  return def(id) + '<g' + cuerpo(p) + '>' + (M.d ? M.d() : '') + M.a() + '<g class="look"><g transform="translate(' + (79 + p.g[0]) + ' ' + (63 + p.g[1]) + ')"><g class="' + (m === 'comer' ? 'boca' : '') + '">' + M.h(H) + '</g><g class="ojs"><g transform="translate(' + n1(p.g[0] * .35) + ' ' + n1(y + p.g[1] * .3) + ')"><g class="eyes">' + ojos + '</g></g></g></g></g>' + r + '</g>';
}
// solo la línea: para la pantalla apagada, que no debe encender manchas, y para el Pal simple
function linea(m) {
  const p = POSE[m] || POSE.bien;
  return '<g' + cuerpo(p) + '>' + P('lm', ARO) + '<g class="look"><g transform="translate(' + (79 + p.g[0]) + ' ' + (63 + p.g[1]) + ')">' + P('lm', HUE, ' transform="scale(' + p.h[0] + ' ' + p.h[1] + ')"') + '<g class="ojs"><g class="eyes">' + [[-14, p.o[0]], [14, p.o[1]]].map(q => q[1][1] ? El('m', q[0], 0, q[1][0] * .42, q[1][1] * .42) : '<rect class="m" x="' + (q[0] - 8) + '" y="-2" width="16" height="4" rx="2"/>').join('') + '</g></g></g></g></g>';
}

// ---- píxel: el mismo Pal en una rejilla de 5
const px = (L, x, y, c) => { let d = ''; L.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === '#') { let k = i; while (f[k + 1] === '#') k++; d += 'M' + (x + i) * 5 + ' ' + (y + j) * 5 + 'h' + (k - i + 1) * 5 + 'v5H' + (x + i) * 5 + 'z'; i = k; } }); return P(c, d); };
const llena = (cx, cy, rx, ry) => { const L = []; for (let y = 0; y < 27; y++) { let f = ''; for (let x = 0; x < 32; x++) f += Math.pow(Math.abs((x + .5 - cx) / rx), 2.35) + Math.pow(Math.abs((y + .5 - cy) / ry), 2.35) <= 1 ? '#' : '.'; L.push(f); } return L; };
const cache = {};
function pixel(m) {
  if (cache[m]) return cache[m]; const p = POSE[m] || POSE.bien, ry = 10.2 * p.s[1], rx = 11 * p.s[0], cy = 23.2 - ry, hx = 16 + Math.round(p.g[0] / 5), hy = Math.round(cy - .4 + p.g[1] / 6), e = (o, x) => {
    if (!o[1]) return px(['####'], x - 1, hy, 'b'); const h = Math.max(2, Math.round(o[1] / 5)), y = hy - Math.ceil(h / 2), L = '###,'.repeat(h).slice(0, -1).split(','); if (h > 3) { L[0] = '.#.'; L[h - 1] = '.#.'; }
    return px(L, x, y, 'b'); }; // en píxeles, el ojo liso: el brillo no le queda
  return cache[m] = px(llena(16, cy, rx, ry), 0, 0, 'm') + px(llena(16, cy, rx - 1, ry - 1), 0, 0, 'r') + '<g class="look"><g class="' + (m === 'comer' ? 'mas' : '') + '">' + px(llena(hx, hy, 7 * p.h[0], Math.max(3.2, 6 * p.h[1])), 0, 0, 'm') + '</g><g class="ojs"><g class="eyes" style="transform-origin:80px ' + hy * 5 + 'px">' + e(p.o[0], hx - 4) + e(p.o[1], hx + 1) + '</g></g></g>';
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
{ const sp = (o, a, c) => '<stop offset="' + o + '" style="stop-color:' + (c || '#fff') + ';stop-opacity:' + a + '"/>', D = () => document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="pv0" cx=".5" cy=".46" r=".56">' + sp(.5, .08) + sp(.82, .26) + sp(1, .85) + '</radialGradient><linearGradient id="pv1" x1=".15" y1="0" x2=".85" y2="1">' + sp(0, .12, 'var(--ag)') + sp(.5, .3, 'var(--ag)') + sp(1, .72, 'var(--ag)') + '</linearGradient><linearGradient id="pv3" x1="0" y1="0" x2="1" y2="1">' + sp(0, 1) + sp(.45, .35) + sp(1, .95) + '</linearGradient></defs></svg>'); if (document.body) D(); else document.addEventListener('DOMContentLoaded', D); }
}
