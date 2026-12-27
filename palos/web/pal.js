// Pal. No es un dibujo repintado: cada tema lo fabrica con su material y le cambia el cuerpo, la correa y la cara.
{
const n1 = v => +v.toFixed(1), P = (c, d, x) => '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>', El = (c, x, y, rx, ry, z) => '<ellipse class="' + c + '" cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + (ry == null ? rx : ry) + '"' + (z || '') + '/>', R = (c, x, y, w, h, r) => '<rect class="' + c + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '"/>';
const NOM = { liquido: 'Cristal', armpal: 'Tinta', onix: 'Piedra', orbita: 'Rayas', neon: 'Esmalte', cristal: 'Porcelana', bunker: 'Píxel', clasico: 'Papel' };

// ---- caras: s separación, w grosor, a(x, k) ojo abierto con apertura k, ar arco
const arco = (x, r, d) => 'M' + (x - r) + ' ' + (d > 0 ? 4 : -2) + 'q' + r + ' ' + (d > 0 ? -r * 1.6 : r * 1.3) + ' ' + 2 * r + ' 0';
const CARA = {
  liquido: { x: 80, y: 47, s: 14, r: 8, a: (x, k) => El('e', x, 0, 6.8, n1(10.5 * k)) + (k > .7 ? El('w', x + 2.2, n1(-4 * k), 2.3, 3.1) : ''), b: 'M-12 23Q0 34 12 23' },
  armpal: { x: 80, y: 45, s: 13, r: 8, a: (x, k) => { const h = 13.5 * k; return El('e', x, 0, 7.8, h) + (k > .7 ? El('b', x + 2.6, n1(-h * .45), 2.5, 3.6) : ''); }, b: 'M-15 24Q-3 37 14 23M11 20.500q3.500 1 4.500 5' },
  onix: { x: 80, y: 50, s: 17, r: 8, a: (x, k) => P('m', 'M' + (x - 10) + ' ' + n1(4 - 6 * k) + 'H' + (x + 10) + 'Q' + (x + 8) + ' ' + n1(4 + 9 * k) + ' ' + x + ' ' + n1(4 + 9 * k) + 'T' + (x - 10) + ' ' + n1(4 - 6 * k) + 'z') + El('l', x + 2, n1(4 + k), 3.4, n1(4.2 * k)) + P('lm', 'M' + (x - 12) + ' ' + n1(4 - 6 * k) + 'h24'), b: 'M-9 28Q3 33 13 24' },
  orbita: { x: 79, y: 50, s: 15, r: 7, a: (x, k) => { const h = Math.max(4, Math.round(19 * k)); return R('m', x - 5, n1(-h / 2), 10, h, 1.5); } },
  neon: { x: 79, y: 52, s: 13, r: 8, a: (x, k) => El('e', x, 0, 8, n1(9.5 * k)) + El('m', x, 0, 4.6, n1(6.2 * k)) + El('e', x, 0, 1.9, n1(5 * k)) + P('le', 'M' + (x - 9 * Math.sign(x) * -1) + ' ' + n1(-3 * k) + 'l' + 5 * Math.sign(x) + '-5'), b: 'M-7 23.500Q0 29 7 23.500' },
  cristal: { x: 74, y: 55, s: 14, r: 7, a: (x, k) => El('e', x, 0, 4.2, n1(5.4 * k)) + P('lm fi', 'M' + (x - 5) + ' ' + (x < 0 ? -12 : -14) + 'q5-4 10 0'), b: 'M-6 14q3 5 6 0 3 5 6 0' },
  clasico: { x: 82, y: 45, s: 15, r: 10, a: (x, k) => { const g = x < 0 ? 15.5 : 12.5, h = n1(g * Math.min(1.12, .35 + .65 * k)); return El('w', x, 0, g, h) + El('e', x + 3.5, 1.5, n1(g * .5), n1(Math.min(g * .52, h * .75))); }, b: '' }
};
const BOCA = { feliz: ['f', 'M-17 21Q0 26 17 21 15 41 0 41T-17 21z', 'M-9 37Q0 29 9 37 5 41 0 41T-9 37z'], triste: ['l', 'M-11 33Q0 22 11 33'], serio: ['l', 'M-10 28H9'], calor: ['f', 'M-13 22H13Q12 33 0 33T-13 22z', 'M-3 28h11v8a5.500 5.500 0 0 1-11 0z'], mareo: ['l', 'M-15 28q5-7 10 0t10 0 10 0'] };
// visor: la boca son cinco barras, como un medidor de sonido
const BAR = { bien: [3, 6, 8, 6, 3], feliz: [7, 11, 13, 11, 7], comer: [4, 12, 5, 12, 4], triste: [8, 5, 3, 5, 8], susto: [0, 9, 12, 9, 0], serio: [3, 3, 3, 3, 3], calor: [3, 7, 3, 7, 3], 'sueño': [0, 3, 3, 3, 0], mareo: [9, 3, 9, 3, 9] };
function cara(t, m) {
  const C = CARA[t], s = C.s, ab = (x, k) => C.a(x, k), ar = (x, d) => P('le', arco(x, C.r, d)), X = x => P('le', 'M' + (x - 7) + '-7l14 14m0-14l-14 14');
  const E = { feliz: ar(-s, 1) + ar(s, 1), comer: ar(-s, 1) + ar(s, 1), 'sueño': ar(-s, -1) + ar(s, -1), mareo: X(-s) + X(s), susto: ab(-s, 1.25) + ab(s, 1.25), serio: ab(-s, .5) + ab(s, .5), calor: ab(-s, .5) + ab(s, .5), triste: '<g transform="rotate(9 ' + -s + ' 0)">' + ab(-s, .75) + '</g><g transform="rotate(-9 ' + s + ' 0)">' + ab(s, .75) + '</g>', 'guiño': ab(-s, 1) + ar(s, 1) }[m] || ab(-s, 1) + ab(s, 1);
  let B;
  if (t === 'orbita') B = '<g class="' + (m === 'comer' ? 'boca' : '') + '">' + (BAR[m] || BAR.bien).map((h, i) => h ? R('m', -13 + i * 5.5, n1(21 - h / 2), 3.6, h, 1) : '').join('') + '</g>';
  else { const q = t === 'cristal' || t === 'neon' ? .72 : t === 'onix' ? .85 : 1, b = BOCA[m];
    B = b ? P(b[0] === 'f' ? 'e' : 'le', b[1]) + (b[2] ? P('le2', b[2]) : '') : m === 'comer' ? El('e boca', 0, 29, 10, 9) : m === 'susto' ? El('e', 0, 30, 6, 8) : m === 'sueño' ? El('e', 3, 27, 4.5, 3.5) : t === 'clasico' ? P('e', 'M-19 23Q0 30 21 20 19 42 3 42T-19 23z') + P('w', 'M-6 26.500Q0 27.500 6 26.300L5.500 33h-11z') : P('le', C.b);
    if (b || m === 'comer' || m === 'susto' || m === 'sueño') { const y = t === 'cristal' ? -3 : 7; B = q === 1 ? B : '<g transform="translate(0 ' + y + ') scale(' + q + ')">' + B + '</g>'; } }
  return '<g class="look"><g class="eyes">' + E + '</g></g><g class="bo">' + B + '</g>';
}

// ---- correa: de frente y por detrás, inclinada
const inc = (s, a) => '<g transform="translate(79 82) rotate(' + (a == null ? -15 : a) + ')"><g class="ani">' + s + '</g></g>';
const banda = (rx, ry, h) => 'M' + -rx + ' ' + -h / 2 + 'A' + rx + ' ' + ry + ' 0 0 0 ' + rx + ' ' + -h / 2 + 'V' + h / 2 + 'A' + rx + ' ' + ry + ' 0 0 1 ' + -rx + ' ' + h / 2 + 'z';
const atras = (rx, ry, h) => 'M' + -rx + ' ' + -h / 2 + 'A' + rx + ' ' + ry + ' 0 0 1 ' + rx + ' ' + -h / 2 + 'V' + h / 2 + 'A' + rx + ' ' + ry + ' 0 0 0 ' + -rx + ' ' + h / 2 + 'z';
const enBanda = (rx, ry, x) => ry * Math.sqrt(1 - x * x / rx / rx);

// ---- cuerpos
const CUERPO = {
  // el de siempre, pero de cristal: casi no hay cuerpo, solo el canto, la luz que se junta abajo y la correa teñida
  liquido: () => { const G = 'M79 13C111 13 130 35 130 64S109 114 79 114 29 94 29 64 47 13 79 13z'; return [inc(P('v5', atras(63, 15, 14))),
    El('v4', 57, 113, 10, 5.5) + El('v4', 102, 113, 10, 5.5) + P('v0', G) + P('v1', G) + El('v2', 86, 95, 36, 17) + El('v2', 55, 35, 21, 12, ' transform="rotate(-38 55 35)"') + P('v6', G) + P('v3', G),
    inc(P('v5', banda(63, 16, 17)) + P('v7', 'M-58 9Q-40 16-16 18') + '<g transform="translate(41 11) rotate(-14)">' + R('v8', -9, -10, 18, 20, 5) + '</g>')]; },
  // blanco, con la línea negra echada a pincel: gorda abajo a la derecha, casi nada arriba a la izquierda. La correa es la del Armpal, con agujeros y hebilla
  armpal: () => [inc(P('l', atras(63, 15, 15)) + P('rb', atras(60, 13, 10))),
    P('l', 'M57 104q-3 13-12 13-2-1 0-4 5-3 4-10zM99 105q1 12 11 13 4-1 0-5-4-2-3-9z') + P('l', 'M78 13C110 11 130 35 130 64 130 96 109 114 80 114 49 114 30 95 30 64 30 35 48 15 78 13z') + P('b', 'M77 16.500C105 15 123 37 123 63 123 91 104 106 78 106 51 106 33.500 90 33.500 63 33.500 37 50 18 77 16.500z') + P('s', 'M37 82C52 97 96 100 121 74 116 95 99 106 78 106 58 106 43 97 37 82z'),
    inc(P('l', banda(64, 17, 19)) + P('r', banda(60, 15, 12)) + [-44, -34, -24].map(x => El('l', x, n1(enBanda(60, 15, x)), 2.2, 2.8)).join('') + '<g transform="translate(41 11) rotate(-14)">' + R('l', -11, -12, 22, 24, 5) + R('b', -6.5, -7.5, 13, 15, 2) + R('l', -9, -2, 15, 4, 2) + '</g>')],
  // ónice tallado: facetas y filo de metal
  onix: () => { const Q = [[79, 13], [110, 23], [128, 49], [124, 80], [103, 106], [79, 113], [55, 106], [34, 80], [30, 49], [48, 23]], I = [[79, 29], [100, 35], [112, 53], [109, 74], [95, 91], [79, 96], [63, 91], [49, 74], [46, 53], [58, 35]], O = [.34, .2, .1, .05, .02, .04, .09, .16, .3, .42], pt = L => 'M' + L.map(p => p.join(' ')).join('L') + 'z';
    return [inc(P('lm fi', atras(70, 17, 0)) + P('lm fi', atras(63, 13, 0))), P('n', pt(Q)) + Q.map((p, i) => { const j = (i + 1) % 10; return P('m', pt([p, Q[j], I[j], I[i]]), ' style="opacity:' + O[i] + '"'); }).join('') + P('lm fi', pt(I)) + Q.map((p, i) => P('lm fi', 'M' + p.join(' ') + 'L' + I[i].join(' '))).join('') + P('lm', pt(Q)), inc(P('lm', 'M-70 0A70 17 0 0 0 70 0') + P('lm fi', 'M-63 0A63 13 0 0 0 63 0') + '<g transform="translate(-24 15.500)">' + P('m', 'M0-7L7 0 0 7-7 0z') + P('lf', 'M0-7V7M-7 0H7') + '</g>')]; },
  // bola de rayas: se hace gruesa hacia abajo, con visera negra y un satélite en la órbita
  orbita: () => { let r = ''; for (let i = 0, y = 17; y < 109; i++) { const h = 2.6 + i * .55, d = 63 - y - h / 2, w = Math.sqrt(Math.max(0, 47 * 47 - d * d)); if (w > 4) r += R('b', n1(79 - w), n1(y), n1(2 * w), n1(h), n1(h / 2)); y += h + 2.1; }
    return [inc(P('lm da', atras(72, 18, 0)), -22), r + P('n', 'M50 37Q79 30 108 37 119 40 118 58 117 77 105 80 79 85 53 80 41 77 40 58 39 40 50 37z') + P('lm fi', 'M47 52Q48 43 56 41.500'), inc(P('lm', 'M-72 0A72 18 0 0 0 72 0') + R('b', 34, 6, 17, 15, 3) + R('m', 38, 10, 9, 7, 1) + P('lb', 'M51 13h8M34 14h-8'), -22)]; },
  // esmalte alveolado: celdas de color separadas por hilo de metal, con la cara en una ventana, como una kokeshi
  neon: () => [inc(P('rb', atras(62, 15, 11)) + P('lm fi', atras(62, 15, 11))),
    El('n', 79, 63, 48, 50) + P('r', 'M34 46C40 24 58 13 79 13S118 24 124 46Q102 34 79 34T34 46z') + P('rb', 'M31 63q0-9 3-17Q56 34 79 34T124 46q3 8 3 17-24 9-48 9T31 63z') + P('s', 'M34 81q-3-9-3-18 24 9 48 9t48-9q0 9-3 18-22 12-45 12T34 81z') + P('lm fi', 'M34 46Q56 34 79 34T124 46M31 63M34 81Q56 93 79 93T124 81M79 13V34M60 17L64 36M98 17L94 36M45 28L52 39M113 28L106 39') + El('b', 79, 58, 33, 27) + El('lm fi', 79, 58, 33, 27) + P('m', 'M79 20c5 4 5 8 0 11-5-3-5-7 0-11z') + El('lm', 79, 63, 48, 50),
    inc(P('r', banda(62, 15, 13)) + [-50, -36, -20, -4, 12, 28, 43].map((x, i) => { const y = n1(enBanda(62, 15, x)); return i % 2 ? El('m', x + 7, n1(enBanda(62, 15, x + 7)), 3.4, 3.4) : ''; }).join('') + [-43, -29, -12, 5, 21, 36, 50].map(x => { const y = enBanda(62, 15, x); return P('lm fi', 'M' + x + ' ' + n1(y - 6.5) + 'v13'); }).join('') + P('lm fi', banda(62, 15, 13)))],
  // tacita con tapa: sin contorno, pintada a pincel
  cristal: () => ['', P('lb gr', 'M117 50q22-6 21 14t-25 20') + P('s', 'M80 8a7 7 0 1 1-13 0 7 7 0 0 1 13 0z') + P('b', 'M79 6.500a6 6 0 1 1-11 0 6 6 0 0 1 11 0z') + P('s', 'M28 36Q28 14 74 13T120 36l-1 20Q117 107 74 108T29 56z') + P('b', 'M28 36Q28 14 74 13T120 36Q118 46 116 56 112 98 70 100 32 98 29 56z') + P('lr', 'M29 37Q74 46 119 37') + P('lr fi', 'M29.500 41.500Q74 50 118.500 41.500') + P('w', 'M41 27Q50 19 62 18', ' style="fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round"') +
      '<g transform="translate(91 28)">' + [0, 72, 144, 216, 288].map(a => El('r', 0, -4.6, 2.8, 3.6, ' transform="rotate(' + a + ')"')).join('') + El('b', 0, 0, 1.8) + P('lr fi', 'M7 2q7 3 12 0M-7 3q-6 4-13 2') + '</g>' + El('r', 48, 69, 7, 4.5, ' style="opacity:.22"') + El('r', 101, 69, 7, 4.5, ' style="opacity:.22"'),
    El('s', 74, 109, 56, 9.5) + El('b', 74, 106.5, 56, 9) + P('lr', 'M22 108Q74 121 126 108') + El('s', 74, 104, 26, 3.4) + P('lr', 'M44 90q4 4 8 0t8 0 8 0 8 0 8 0 8 0 8 0')],
  // papel recortado: sin líneas, a colores
  clasico: () => [inc(P('rb', atras(64, 17, 13)), -13), P('l', 'M52 100h12v15q-9 4-17 0 0-5 5-6zM92 101h12v8q6 1 6 6-9 4-18 0z') + P('r', 'M84 12C117 10 134 38 127 69 121 98 104 111 76 110 46 109 27 91 30 62 32 35 52 14 84 12z') + P('rb', 'M31 74C52 99 104 100 128 63 124 95 105 111 76 110 51 109 35 96 31 74z') + P('r', 'M78 16q-3-12 7-17 1 5-1 8 6-5 12-2-2 8-10 12z'),
    inc([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i, k) => { const a = 66 * Math.sin(i * Math.PI / 12), b = 66 * Math.sin((i + 1) * Math.PI / 12), y = x => 18 * Math.sqrt(Math.max(0, 1 - x * x / 66 / 66)); return P(k % 2 ? 'b' : 'l', 'M' + n1(a) + ' ' + n1(y(a) - 9) + 'L' + n1(b) + ' ' + n1(y(b) - 9) + 'V' + n1(y(b) + 9) + 'L' + n1(a) + ' ' + n1(y(a) + 9) + 'z'); }).join(''), -13)]
};

// ---- píxel: todo cae en una rejilla de 5
const px = (L, x, y, c) => { let d = ''; L.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === '#') { let k = i; while (f[k + 1] === '#') k++; d += 'M' + (x + i) * 5 + ' ' + (y + j) * 5 + 'h' + (k - i + 1) * 5 + 'v5H' + (x + i) * 5 + 'z'; i = k; } }); return P(c, d); };
const PXO = { n: ['##', '##', '##', '##'], g: ['##', '##', '##', '##', '##'], s: ['##', '##'], f: ['.##.', '#..#'], z: ['#..#', '.##.'], x: ['#.#', '.#.', '#.#'] };
const PXB = { bien: ['#.......#', '.#######.'], feliz: ['#########', '#########', '.#######.'], comer: ['.###.', '#####', '.###.'], triste: ['.#####.', '#.....#'], susto: ['###', '###', '###'], serio: ['######'], calor: ['########', '....###.', '....###.'], 'sueño': ['###'], mareo: ['.##..##..', '#..##..##'] };
let bola = null;
function pixel(m) {
  if (!bola) { const A = { r: [], l: [], b: [], s: [], a: [], f: [] }; for (let y = 0; y < 26; y++) { const f = { r: '', l: '', b: '', s: '', a: '', f: '' }; for (let x = 0; x < 32; x++) { const D = (a, b) => (a - 15.5) * (a - 15.5) / 90 + (b - 12) * (b - 12) / 90, en = D(x, y) <= 1, bo = en && (D(x + 1, y) > 1 || D(x - 1, y) > 1 || D(x, y + 1) > 1 || D(x, y - 1) > 1), ry = y - 17 + (x - 15.5) * .2, e = (x - 15.5) * (x - 15.5) / 225 + ry * ry / 15, e2 = (x - 15.5) * (x - 15.5) / 172 + ry * ry / 5, an = e <= 1 && e2 > 1; f.l += bo ? '#' : '.'; f.b += en ? '#' : '.'; f.s += en && !bo && (y > 15 || x < 9) && (x + y) % 2 ? '#' : '.'; f.a += an && ry <= 0 ? '#' : '.'; f.f += an && ry > 0 ? '#' : '.'; } for (const k in f) A[k].push(f[k]); } bola = [px(A.a, 0, 0, 'm') , px(A.b, 0, 0, 'b') + px(A.s, 0, 0, 'rs') + px(A.l, 0, 0, 'e') + px(['###', '###', '.#.', '.#.'], 14, -1, 'e'), px(A.f, 0, 0, 'm')]; }
  const o = { feliz: 'ff', comer: 'ff', 'sueño': 'zz', mareo: 'xx', susto: 'gg', serio: 'ss', calor: 'ss', triste: 'ss', 'guiño': 'nf' }[m] || 'nn', e = (k, x) => px(PXO[k], x - Math.floor(PXO[k][0].length / 2), 'fzsx'.includes(k) ? 9 : 7, 'e'), b = PXB[m] || PXB.bien;
  return [bola[0], bola[1] + '<g class="look"><g class="eyes" style="transform-origin:80px 47px">' + e(o[0], 13) + e(o[1], 20) + '</g></g><g class="bo' + (m === 'comer' ? ' mas' : '') + '">' + px(b, 16 - Math.floor(b[0].length / 2), 13, 'e') + '</g>', bola[2]];
}

const GESTO = {
  'sueño': t => t === 'bunker' ? px(['####', '..#.', '.#..', '####'], 26, 0, 'm') + px(['###', '.#.', '###'], 30, -5, 'm') : P('lz', 'M126 2h15l-15 16h15M146-10h9l-9 10h9'), calor: t => t === 'bunker' ? px(['.#.', '###', '###'], 27, 2, 'm') : P('gota', 'M131 6c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15z'),
  triste: t => t === 'bunker' ? px(['#', '#'], 11, 11, 'm lag') : P('gota lag', 'M48 60c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z'), feliz: t => t === 'bunker' ? '' : P('lz', 'M33 14L25 5M46 4L42-7M122 12l8-9'),
  mareo: t => t === 'bunker' ? px(['#.#', '...', '#.#'], 26, 0, 'm') : P('lz', 'M50 6q-4-5 1-8 7-3 10 4 1 9-9 9-12-2-10-13M113 2q-3-4 1-6 6-2 8 3 1 7-7 7-9-2-8-10')
};
// m humor, t material, K colores de `skin`, x { off, ropa, auto, z: el casco va por delante de todo }
PalBase.muneco = (m, t, K, x) => {
  if (!NOM[t]) t = 'clasico'; const G = K.ring || [200, 80, 60], css = ['l', 'b', 's', 'r', 'rb', 'rw', 'e'].map(k => '--' + k + ':' + K[k]).join(';') + ';--m:hsl(' + G[0] + ',' + G[1] + '%,' + G[2] + '%)', C = CARA[t], c = t === 'bunker' ? pixel(m) : CUERPO[t](), r = x.ropa || '';
  return '<svg class="face pro e-' + t + (x.auto ? ' au' : '') + ' m-' + (m === 'sueño' ? 'zzz' : m === 'guiño' ? 'guino' : m) + (x.off ? ' fijo' : '') + '" viewBox="0 0 160 128" style="' + css + '" aria-hidden="true"><g class="flo">' + c[0] + '<g class="cue">' + c[1] + (C ? '<g transform="translate(' + C.x + ' ' + C.y + ')">' + cara(t, m) + '</g>' : '') + (x.z ? '' : r) + '</g>' + c[2] + (x.z ? r : '') + (GESTO[m] ? GESTO[m](t) : '') + '</g></svg>';
};
// solo la cara, con la tinta del tema
PalBase.carita = (m, t) => '<svg class="face pro sim e-' + (NOM[t] ? t : 'clasico') + ' m-' + (m === 'sueño' ? 'zzz' : m) + '" viewBox="' + (t === 'bunker' ? '35 22 90 63' : '-45 -26 90 72') + '" aria-hidden="true">' + (t === 'bunker' ? pixel(m)[1].replace(/^.*?(<g class="look">)/, '$1') : cara(NOM[t] ? t : 'clasico', m)) + '</svg>';
PalBase.PALES = NOM;
// degradados del Pal de cristal: van una sola vez por página
{ const sp = (o, a, c) => '<stop offset="' + o + '" style="stop-color:' + (c || '#fff') + ';stop-opacity:' + a + '"/>', D = () => document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="pv0" cx=".5" cy=".44" r=".56">' + sp(0, .04) + sp(.62, .1) + sp(.88, .42) + sp(1, .8) + '</radialGradient><radialGradient id="pv1" cx=".42" cy=".3" r=".78">' + sp(.35, 0, 'var(--ag)') + sp(.75, .3, 'var(--ag)') + sp(1, .72, 'var(--ag)') + '</radialGradient><radialGradient id="pv2">' + sp(0, .95) + sp(.4, .5) + sp(1, 0) + '</radialGradient><linearGradient id="pv3" x1="0" y1="0" x2="1" y2="1">' + sp(0, 1) + sp(.45, .25) + sp(1, .95) + '</linearGradient></defs></svg>'); if (document.body) D(); else document.addEventListener('DOMContentLoaded', D); }
}
