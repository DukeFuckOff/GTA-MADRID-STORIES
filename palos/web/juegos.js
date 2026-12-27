// Un juego de iconos por tema. No comparten dibujo: cada uno se construye con su propia pieza.
//   onix: un hilo de oro, sin caja · orbita: módulos en una rejilla de 4x4 · armpal: tiras de correa en un botón redondo
//   liquido: una pieza de color y otra de vidrio encima · cristal: objetos de cerámica · neon: insignias · clasico: pegatinas
{
const P = (c, d, x) => '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>', C = (c, x, y, r) => '<circle class="' + c + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>', R = (c, x, y, w, h, r) => '<rect class="' + c + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"/>', G = (t, x) => '<g transform="' + t + '">' + x + '</g>', f1 = n => +n.toFixed(1), W = w => ' style="stroke-width:' + w + '"';
const rueda = (n, a, b, x, y) => { let d = ''; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); d += 'M' + f1(x + s * a) + ' ' + f1(y - c * a) + 'L' + f1(x + s * b) + ' ' + f1(y - c * b); } return d; }, O = (x, y, r) => 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0-' + 2 * r + ' 0z';
const num = (c, x, y, s) => '<text class="' + c + '" x="' + x + '" y="' + y + '" text-anchor="middle" style="font-size:' + s + 'px">#</text>';

// ---- hilo: trazo finísimo y, si acaso, un punto macizo
let iris = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + 1.25; iris += 'M' + f1(32 + Math.cos(a) * 25) + ' ' + f1(32 + Math.sin(a) * 25) + 'L' + f1(32 + Math.cos(b) * 11) + ' ' + f1(32 + Math.sin(b) * 11); }
const HILO = {
  phone: ['M20 8l8 14-7 6c3 7 8 12 15 15l6-7 14 8c0 8-5 12-11 11C24 52 11 39 9 19 8 13 12 8 20 8zM38 8a18 18 0 0 1 18 18M38 16a10 10 0 0 1 10 10', O(38, 26, 1.8)],
  msg: ['M32 9c15 0 25 8 25 20S47 49 32 49c-4 0-7-.5-10-1.500L10 55l3-12C9 39 7 34 7 29 7 17 17 9 32 9z', O(21, 29, 1.8) + O(32, 29, 1.8) + O(43, 29, 1.8)],
  cam: [O(32, 32, 26) + iris, O(32, 32, 2)],
  gal: ['M7 7h50v50H7zM13 13h38v38H13zM13 45l13-15 9 11 6-7 10 11', O(41, 23, 3)],
  mail: ['M5 13h54v38H5zM5 13l27 23 27-23M5 51l20-21M59 51L39 30', ''],
  cont: [O(32, 19, 12) + 'M7 57c0-14 10-21 25-21s25 7 25 21zM16 57c0-9 6-14 16-14s16 5 16 14', ''],
  maps: ['M32 60C19 43 13 34 13 24a19 19 0 0 1 38 0c0 10-6 19-19 36z' + O(32, 24, 11), O(32, 24, 2.4)],
  caln: ['M8 11h48v46H8zM8 21h48M20 6v10M44 6v10', '', num('ht', 32, 48, 23)],
  dia: ['M13 6h38M13 58h38M17 6c0 15 5 19 15 26C22 39 17 43 17 58M47 6c0 15-5 19-15 26 10 7 15 11 15 26M23 51c2-5 5-8 9-8s7 3 9 8', O(32, 37, 1.3) + O(32, 41, 1.3)],
  alarm: [O(32, 35, 21) + O(32, 35, 17) + 'M32 24v11l8 6M8 19c0-7 5-12 12-12M56 19c0-7-5-12-12-12M17 51l-5 7M47 51l5 7', O(32, 35, 1.8)],
  time: [O(32, 36, 23) + rueda(12, 18, 21, 32, 36) + 'M27 5h10M32 5v8M49 17l4-4M32 36l9-12', O(32, 36, 2.2)],
  calc: ['M12 5h40v54H12zM18 11h28v12H18z' + [31, 40, 49].map(y => [21, 32, 43].map(x => O(x, y, 3)).join('')).join(''), O(43, 49, 1.4)],
  note: ['M13 6h27l11 11v41H13zM40 6v11h11M21 28h22M21 37h22M21 46h12', ''],
  torch: ['M38 6l20 20-9 5L25 55a7 7 0 0 1-9 0l-7-7a7 7 0 0 1 0-9l24-24zM33 15l16 16M24 34l6 6', ''],
  web: [O(32, 32, 26) + rueda(4, 21, 26, 32, 32) + 'M47 17L37 37 17 47l10-20zM27 27l10 10', O(32, 32, 1.6)],
  cloud: ['M18 53a14 14 0 0 1-1-28 18 18 0 0 1 34-2 15.500 15.500 0 0 1-2 30zM32 46V31M25 38l7-7 7 7', ''],
  apps: [[13, 32, 51].map(y => [13, 32, 51].map(x => 'M' + x + ' ' + (y - 7) + 'l7 7-7 7-7-7z').join('')).join(''), 'M32 29l3 3-3 3-3-3z'],
  moon: ['M54 41A24 24 0 1 1 26 9a19 19 0 0 0 28 32zM49 41a19 19 0 0 1-27-25', 'M46 9l1.500 5 5 1.500-5 1.500-1.500 5-1.500-5-5-1.500 5-1.500z'],
  set: [O(32, 32, 9) + O(32, 32, 19) + rueda(24, 19, 26, 32, 32), O(32, 32, 2.4)],
  music: ['M25 46V13l28-7v33M25 21l28-7' + O(17.500, 47, 7.5) + O(45.500, 40, 7.5), ''],
  store: ['M11 21h42l4 37H7zM21 28V16a11 11 0 0 1 22 0v12', O(21, 30, 1.8) + O(43, 30, 1.8)],
  down: ['M32 5v37M18 29l14 14 14-14M7 43v15h50V43', ''],
  sys: ['M7 17h50v30H7zM13 23h38v18H13zM19 17V4h26v13M19 47v13h26V47', O(32, 9, 1.4) + O(32, 55, 1.4)],
  wifi: ['M4 25a40 40 0 0 1 56 0M12 34a28 28 0 0 1 40 0M20 43a16 16 0 0 1 24 0', O(32, 53, 2.8)],
  bt: ['M16 18l32 28-16 14V4l16 14-32 28', ''],
  panel: ['M5 11h54v42H5zM38 11v42M44 20h9M44 28h9M44 36h5', ''],
  edit: ['M56 6C34 8 19 21 16 44L8 58M16 44c19 0 33-10 40-38M16 44L41 21M24 30l1 9M33 21l2 8', ''],
  agua: ['M32 4c13 16 21 26 21 36a21 21 0 0 1-42 0C11 30 19 20 32 4zM19 41a13 13 0 0 0 13 13', ''],
  rec: ['M19 6h39v36H19zM13 12v36h39M7 18v36h39', ''],
  gym: ['M4 24v16M11 15v34M18 10v44M46 10v44M53 15v34M60 24v16M18 30h28M18 34h28', ''],
  cartel: ['M5 9h54v34H5zM30 43v16h4V43M14 21h36M20 31h24', ''],
  pal: [O(32, 30, 20) + 'M14 38C-3 51 13 56 35 46S68 21 50 24M27 38q5 4 10 0', O(26, 28, 2) + O(38, 28, 2)]
};

// ---- módulos: a b c d cuartos de disco, e f g h triángulos, l m hojas, o disco, q cuadro con ojo. En mayúscula ($ el cuadro), la tinta del tema
const MOD = { '#': 'M0 0h16v16H0z', o: O(8, 8, 8), a: 'M0 16A16 16 0 0 1 16 0V16z', b: 'M0 0A16 16 0 0 1 16 16H0z', c: 'M0 0A16 16 0 0 0 16 16V0z', d: 'M16 0A16 16 0 0 1 0 16V0z', e: 'M0 0L16 16H0z', f: 'M16 0V16H0z', g: 'M0 0H16L0 16z', h: 'M0 0H16V16z', l: 'M16 0A16 16 0 0 0 0 16 16 16 0 0 0 16 0z', m: 'M0 0A16 16 0 0 1 16 16 16 16 0 0 1 0 0z', q: 'M0 0h16v16H0zM8 3.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 1 0 0-9z' };
const GEO = {
  phone: '##.B|#d..|#b##|c###', msg: 'a##b|#qq#|c##D|g...', cam: 'a##b|#AB#|#CD#|c##d', gal: '..O.|.fe.|f##e|####', mail: 'H$$G|eHGf|#ef#|####', cont: '.AB.|.CD.|a##b|####', maps: 'a##b|#AB#|hCDg|.hg.', caln: '$$$$|####|####|####', dia: 'h##g|.hg.|.FE.|F$$E', alarm: 'O..O|a$#b|#$$#|c##d',
  time: 'a#.B|###.|####|c##d', calc: '####|oooO|oooO|oooO', note: '##E.|####|####|####', torch: '$$$$|h##g|.$#.|.##.', web: 'a##b|#.L#|#l.#|c##d', cloud: '....|.AB.|a##b|c##d', apps: '##ab|##cd|feAB|##CD', moon: 'a#g.|#g.O|#e.f|c##d', set: '.##.|#AB#|#CD#|.##.', music: '.##b|.#.#|.#.#|O#O#', store: '.AB.|####|####|c##d',
  down: '.$$.|H$$G|.HG.|####', sys: '.$$.|####|####|.$$.', wifi: 'a##b|g..h|.AB.|.CD.', bt: '.#e.|h#G.|f#E.|.#g.', panel: '##.$|##.$|##.$|##.$', edit: '..FE|.f#G|f#g.|#g..', agua: '###b|####|##D#|c##d', rec: '.$$$|##.$|##.$|##..', gym: '#..#|#$$#|#$$#|#..#', cartel: '###e|###g|.$..|.$..', pal: 'a##b|#qq#|$$$$|c##d'
};
// todo el dibujo en un solo trazado por tinta: si no, se ven las juntas
const mueve = (d, X, Y) => d.replace(/([MLHVA])([^A-Za-z]*)/g, (_, c, a) => { const n = a.trim().split(/[ ,]+/).map(Number); if (c === 'H') n[0] += X; else if (c === 'V') n[0] += Y; else for (let i = 0, p = c === 'A' ? 7 : 2; i < n.length; i += p) { n[i + p - 2] += X; n[i + p - 1] += Y; } return c + n.join(' '); });
const geo = s => { const d = ['', '']; s.split('|').forEach((f, y) => f.split('').forEach((c, x) => { if (c !== '.') d[c === '$' || c !== c.toLowerCase() ? 1 : 0] += mueve(MOD[c === '$' ? '#' : c.toLowerCase()], x * 16, y * 16); })); return P('ma', d[0]) + P('mb', d[1]); };

// ---- correa: s1 tira celeste, s2 la que pasa por debajo, s3 la línea negra, d punto
const T = (a, b, c, d) => (b ? P('s2', b) : '') + P('s1', a) + (c ? P('s3', c) : '') + (d ? P('sd', d) : '');
const TIRA = {
  phone: P('s1', 'M19 20Q20 44 44 45', W(9)) + P('s2', 'M14 19h15M45 35v15', W(10)), msg: T('M15 19h34v22H15z', 'M21 38v15', 'M26 30h12', ''), cam: T('M15 25h34v21H15z', 'M25 18h14', '', O(32, 35.500, 5)), gal: T('M14 46l12-17 10 14', 'M32 46l8-11 9 11', '', O(43, 21, 4.6)), mail: T('M14 21l18 16 18-16', 'M15 44V22h34v22z', '', ''), cont: T(O(32, 22, 7), 'M16 50a16 13 0 0 1 32 0', '', ''),
  maps: T(O(32, 26, 10.5), 'M23 34l9 16 9-16', '', O(32, 26, 3)), caln: T('M16 17h32', 'M18 17v30h28V17', '', '') + num('st', 32, 41, 17), dia: P('s1', 'M20 17h24L20 47h24z', W(7)) + P('s2', 'M13 15h38M13 49h38'), alarm: T(O(32, 36, 13), 'M14 24l9-9M50 24l-9-9', 'M32 29v8h6', ''), time: T(O(32, 36, 14), 'M32 11v10M25 12h14', 'M32 36l7-7', ''), calc: T('M14 24h18M23 15v18', 'M35 42h15', 'M37 24h11M15 43h13', ''),
  note: T('M19 14v36h26V25L34 14z', 'M27 38h10', '', ''), torch: G('rotate(38 32 32)', P('s1', 'M21 14h22v8l-5 8v24H26V30l-5-8z', W(7)) + P('s2', 'M17.500 13h29') + P('s3', 'M32 36v5')), web: T(O(32, 32, 17), 'M41 23L23 41', '', O(32, 32, 2.6)), cloud: T('M20 44h26a8 8 0 0 0 0-16 13 13 0 0 0-25-2 9 9 0 0 0-1 18z', 'M32 53V37', '', ''), apps: C('s1', 22, 22, 6) + C('s2', 42, 22, 6) + C('s2', 22, 42, 6) + C('s1', 42, 42, 6), moon: P('s1', 'M48 41A18 18 0 1 1 27 15a15 15 0 0 0 21 26z', W(7)) + C('sf', 45, 20, 5),
  set: T('M14 23h36', 'M14 41h36', '', '') + C('sw', 24, 23, 6) + C('sw', 41, 41, 6), music: T('M26 44V17h20v23', '', '', O(21.500, 45, 6.5) + O(41.500, 41, 6.5)), store: T('M15 26h34v22H15z', 'M24 26V15h16v11', '', ''), down: T('M32 12v27M19 29l13 13 13-13', 'M16 51h32', '', ''), sys: P('s2', 'M32 6v52', W(20)) + P('s1', 'M15 24h34v16H15z'), wifi: T('M13 28a27 27 0 0 1 38 0', 'M21 38a15.500 15.500 0 0 1 22 0', '', O(32, 48, 4)),
  bt: P('s1', 'M21 23l22 18-11 10V13l11 10-22 18', W(6)), panel: T('M43 14v36', 'M15 19h28v26H15z', '', ''), edit: T('M44 18L25 37', 'M24 38l-9 11', '', ''), agua: T('M32 13c9 11 14 17 14 24a14 14 0 0 1-28 0c0-7 5-13 14-24z', '', 'M32 44a7 7 0 0 1-7-7', ''), rec: T('M15 26h23v22H15z', 'M25 16h24v21', '', ''), gym: T('M20 18v28M44 18v28', 'M10 32h44', '', ''), cartel: T('M14 17h36v17H14z', 'M32 36v18', '', ''), pal: T(O(32, 29, 14), '', '', O(27, 28, 2.4) + O(37, 28, 2.4)) + P('s2', 'M12 41q20 9 41-14', W(6))
};

// ---- capas: x1 color, x2 vidrio, x3 marca oscura
const L3 = (d, w) => P('x3s', d, W(w || 4)), CAPA = {
  phone: C('x1', 43, 21, 16) + P('x2', 'M16 13c-3 2-9 7-8 13 3 16 14 28 30 31 6 1 11-5 13-8 1-2 1-4-1-5l-10-6c-2-1-4 0-5 1l-3 4c-6-3-11-8-13-14l4-3c1-1 2-3 1-5l-5-9c-1-1-2-1-3 1z'), msg: R('x1', 4, 7, 40, 32, 14) + R('x2', 17, 22, 43, 33, 14) + [29, 38.5, 48].map(x => C('x3', x, 38.5, 3)).join(''), cam: R('x1', 4, 14, 56, 40, 13) + C('x2', 32, 34, 17) + C('x3', 32, 34, 7), gal: C('x1', 42, 23, 17) + P('x2', 'M8 55c-4 0-5-3-3-6l15-25c3-4 7-4 10 0l9 13 4-5c3-3 6-3 9 1l9 16c2 3 0 6-3 6z'),
  mail: R('x1', 5, 10, 54, 34, 10) + P('x2', 'M5 25l22 14q5 3 10 0l22-14v21a10 10 0 0 1-10 10H15A10 10 0 0 1 5 46z'), cont: C('x1', 32, 20, 15) + P('x2', 'M6 56c0-17 11-24 26-24s26 7 26 24c0 2-1 3-3 3H9c-2 0-3-1-3-3z'), maps: '<ellipse class="x1" cx="32" cy="49" rx="22" ry="10"/>' + P('x2', 'M32 4c12 0 20 8 20 20 0 13-20 32-20 32S12 37 12 24C12 12 20 4 32 4z') + C('x3', 32, 24, 7.5), caln: R('x1', 7, 4, 50, 36, 12) + R('x2', 7, 18, 50, 41, 12) + num('xt', 32, 48, 26),
  dia: P('x1', 'M12 6h40c2 15-8 22-20 28C20 28 10 21 12 6z') + P('x2', 'M12 58h40c2-15-8-22-20-28-12 6-22 13-20 28z'), alarm: C('x1', 15, 17, 11) + C('x1', 49, 17, 11) + C('x2', 32, 36, 23) + L3('M32 25v12l8 5', 4.5), time: P('x1', 'M34 34V7a27 27 0 0 1 27 27z') + C('x2', 30, 36, 23) + L3('M30 36l9-10', 4.5), calc: R('x1', 5, 5, 26, 26, 9) + R('x1', 33, 33, 26, 26, 9) + R('x2', 33, 5, 26, 26, 9) + R('x2', 5, 33, 26, 26, 9) + P('x4s', 'M18 12v12M12 18h12M40 43h12M40 49h12', W(3.6)) + L3('M40 18h12M14 42l8 8M22 42l-8 8', 3.6),
  note: R('x1', 20, 4, 38, 44, 11) + R('x2', 7, 13, 40, 47, 11) + L3('M17 28h20M17 38h20M17 48h11'), torch: G('rotate(38 32 32)', R('x1', 23, 20, 18, 42, 9) + P('x2', 'M13 7c0-3 2-5 5-5h28c3 0 5 2 5 5 0 9-9 11-9 20 0 2-1 3-3 3H25c-2 0-3-1-3-3 0-9-9-11-9-20z')), web: C('x1', 32, 32, 26) + P('x2', 'M57 7L41 39c0 1-1 2-2 2L7 57l16-32c0-1 1-2 2-2z') + C('x3', 32, 32, 4), cloud: C('x1', 25, 24, 18) + P('x2', 'M18 58a14 14 0 0 1 0-28 17 17 0 0 1 32-2 15 15 0 0 1-1 30z'),
  apps: C('x1', 18, 18, 13.5) + C('x1', 46, 46, 13.5) + R('x2', 33, 5, 26, 26, 9) + R('x2', 5, 33, 26, 26, 9), moon: C('x1', 27, 35, 24) + C('x2', 42, 22, 18), set: R('x1', 4, 10, 56, 18, 9) + R('x1', 4, 36, 56, 18, 9) + C('x2', 45, 19, 13) + C('x2', 19, 45, 13), music: C('x1', 17, 47, 13) + C('x1', 45, 42, 13) + P('x2', 'M22 15c0-3 2-5 5-6l27-5c2 0 4 1 4 3v35H48V20l-16 3v24H22z'), store: P('x1s', 'M20 28V17a12 12 0 0 1 24 0v11', W(7)) + P('x2', 'M9 22h46c2 0 3 1 3 3l-4 26a9 9 0 0 1-9 8H19a9 9 0 0 1-9-8L6 25c0-2 1-3 3-3z') + L3('M23 35a9 9 0 0 0 18 0', 4.5),
  down: P('x1', 'M28 3h8c2 0 3 1 3 3v17h10c3 0 4 3 2 5L34 46c-1 1-3 1-4 0L13 28c-2-2-1-5 2-5h10V6c0-2 1-3 3-3z') + R('x2', 5, 36, 54, 23, 11), sys: R('x1', 18, 1, 28, 62, 10) + R('x2', 3, 15, 58, 34, 12), wifi: P('x1', 'M35 57L62 26c2-2 1-4-1-5a45 45 0 0 0-58 0c-2 1-3 3-1 5l27 31q3 3 6 0z') + P('x2', 'M34 57L48 41c1-2 1-3-1-5a26 26 0 0 0-30 0c-2 2-2 3-1 5l14 16q2 2 4 0z'), bt: C('x1', 32, 32, 27) + R('x2', 15, 6, 34, 52, 17) + L3('M23 24l18 15-9 8V17l9 8-18 15'), panel: R('x1', 4, 10, 50, 44, 12) + R('x2', 33, 5, 27, 54, 12) + L3('M42 20h9M42 30h9', 3.6),
  edit: R('x1', 4, 12, 48, 48, 14) + G('rotate(42 38 26)', P('x2', 'M30 0c0-3 2-5 5-5h8c3 0 5 2 5 5v40l-7 14c-1 2-3 2-4 0l-7-14z')), agua: C('x1', 44, 43, 17) + P('x2', 'M27 4c1-2 4-2 5 0 10 13 17 21 17 32a20 20 0 0 1-40 0c0-11 8-19 18-32z'), rec: R('x1', 20, 4, 40, 37, 11) + R('x2', 4, 19, 43, 41, 11), gym: R('x1', 3, 24, 58, 16, 8) + R('x2', 9, 8, 17, 48, 8) + R('x2', 38, 8, 17, 48, 8), cartel: R('x1', 25, 30, 14, 33, 7) + R('x2', 3, 6, 58, 40, 12) + L3('M15 20h34M22 32h20', 4.5), pal: C('x2', 32, 29, 21) + P('x1s', 'M12 37C-4 50 13 56 35 47S68 21 52 24', W(7)) + C('x3', 26, 27, 3) + C('x3', 38, 27, 3)
};

// ---- objetos: una luz arriba a la izquierda. Do bulto, Ho hueco, Pl placa, Ra ranura; con 'c' delante llevan el color
const som = (x, y, r) => C('os', x + 1.5, y + 3, r), Do = (x, y, r, c) => som(x, y, r) + C(c ? 'oc' : 'ob', x, y, r), Ho = (x, y, r) => C('oh', x, y, r), Pl = (x, y, w, h, r, c) => R('os', x + 1.5, y + 3, w, h, r) + R(c ? 'oc' : 'ob', x, y, w, h, r), Ra = (x, y, w, h, r) => R('oh', x, y, w, h, r), Fo = (d, c) => P('os', d, ' transform="translate(1.500 3)"') + P(c ? 'oc' : 'ob', d), Li = (d, w, c) => P(c ? 'ocl' : 'ol', d, W(w || 3));
const rej = (X, Y, f) => Y.map((y, j) => X.map((x, i) => f(x, y, i, j)).join('')).join('');
const OBJ = {
  phone: rej([18, 27.3, 36.6, 46], [15, 23, 31], (x, y) => Ho(x, y, 2.6)) + Pl(13, 41, 38, 12, 6, 1), msg: Fo('M22 11h20a15 15 0 0 1 0 31H30L18 52V41a15 15 0 0 1 4-30z') + Ho(22, 26.5, 3) + Ho(32, 26.5, 3) + Do(42, 26.5, 3.4, 1), cam: Do(32, 33, 20) + Ho(32, 33, 14.5) + C('ok', 32, 33, 10) + C('ow', 28.5, 29.5, 2.6) + Do(51, 13, 3.6, 1), gal: Pl(9, 9, 46, 46, 8) + Ra(15, 15, 34, 34, 4) + P('ob', 'M15 45l10-13 8 9 6-6 10 11v0a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z') + Do(40, 25, 4.5, 1),
  mail: Pl(8, 15, 48, 35, 6) + Fo('M9 17c8 7 15 13 20 17q3 2 6 0c5-4 12-10 20-17-1-1-2-2-4-2H13c-2 0-3 1-4 2z') + Do(32, 34, 6, 1), cont: Fo('M12 53c0-13 8-18 20-18s20 5 20 18q0 2-2 2H14q-2 0-2-2z') + Do(32, 22, 11, 1), maps: '<ellipse class="oh" cx="32" cy="51" rx="13" ry="4.500"/>' + P('ok', 'M31 32h2l-1 19z') + Do(32, 22, 13, 1), caln: Pl(11, 10, 42, 21, 6) + Pl(11, 33, 42, 21, 6) + num('ot', 32, 44, 35) + P('ol', 'M11 32h42', W(1.4)), dia: Pl(14, 8, 36, 8, 4) + Pl(14, 47, 36, 8, 4) + Fo('M19 16h26c0 9-6 11-9 15.500 3 4.500 9 6.500 9 15.500H19c0-9 6-11 9-15.500C25 27 19 25 19 16z') + P('oc', 'M22 47c1-6 5-8 10-8s9 2 10 8z'),
  alarm: Do(32, 32, 23) + Ho(32, 32, 18) + Do(32, 32, 16) + Li('M32 32V21M32 32l7 5', 3) + Li('M32 32l-8 6', 1.8, 1) + Do(32, 32, 2.6, 1), time: Pl(28, 5, 8, 9, 3, 1) + Do(32, 35, 21) + Li(rueda(12, 14.500, 17.500, 32, 35), 1.8) + Li('M32 35l8-9', 2.6, 1) + Do(32, 35, 3), calc: rej([17, 32, 47], [17, 32, 47], (x, y, i, j) => Do(x, y, 5.8, i === 2 && j === 2)), note: Pl(14, 8, 36, 47, 6) + Ra(21, 17, 22, 3.4, 1.7) + Ra(21, 25, 22, 3.4, 1.7) + Ra(21, 33, 22, 3.4, 1.7) + Pl(21, 42, 12, 4, 2, 1), torch: Do(32, 32, 23) + Ho(32, 32, 18.5) + C('oy', 32, 32, 15) + C('ow', 27, 26, 4), web: Do(32, 32, 23) + Ho(32, 32, 18) + Fo('M45 19L36 36l-8-8z', 1) + P('ok', 'M19 45l17-9-8-8z') + Do(32, 32, 2.6),
  cloud: Fo('M20 48a11 11 0 0 1-1-22 14.500 14.500 0 0 1 27-2 12.300 12.300 0 0 1-1 24z') + Li('M32 42V31M27 35l5-5 5 5', 3, 1), apps: rej([17, 32, 47], [17, 32, 47], (x, y, i, j) => i === 1 && j === 1 ? Do(x, y, 5.4, 1) : Ho(x, y, 5.2)), moon: Ho(32, 32, 22) + Do(39, 27, 16.5) + Do(18, 47, 2.6, 1), set: Li(rueda(12, 22, 25, 32, 32), 2) + Do(32, 32, 18) + C('ob2', 32, 32, 13) + Li('M40 23l-5 6', 3.6, 1), music: Do(32, 32, 23) + Do(32, 32, 9, 1) + P('ol', 'M30 14v4M34 14v4M15 30l3 2-3 2zM49 30l-3 2 3 2z', W(1.8)), store: P('ol', 'M23 26v-6a9 9 0 0 1 18 0v6', W(3)) + Pl(12, 23, 40, 31, 7) + Ho(23, 30, 2.2) + Ho(41, 30, 2.2) + Li('M25 40a7 7 0 0 0 14 0', 3, 1),
  down: Ra(11, 41, 42, 12, 6) + Fo('M28 9h8v17h9L32 41 19 26h9z', 1), sys: Ra(21, 3, 22, 58, 5) + Pl(9, 17, 46, 30, 8) + R('ok', 14, 22, 36, 20, 4) + P('ow', 'M17 25h12l-9 14h-3z', ' opacity=".18"'), wifi: P('ohs', 'M12 28a29 29 0 0 1 40 0M20 38a17.500 17.500 0 0 1 24 0', W(6)) + Do(32, 49, 5, 1), bt: Pl(19, 7, 26, 49, 13) + Li('M25 23l14 13-7 7V19l7 7-14 13', 2.6, 1), panel: Pl(8, 12, 48, 40, 8) + Ra(13, 18, 20, 28, 4) + Pl(38, 16, 14, 32, 5, 1), edit: G('rotate(42 32 32)', Pl(26, 14, 12, 28, 0) + Pl(26, 5, 12, 10, 4, 1) + P('oy2', 'M26 42h12l-6 15z') + P('ok', 'M30 52h4l-2 5z')),
  agua: Ho(32, 33, 22) + Fo('M32 13c8 10 13 16 13 23a13 13 0 0 1-26 0c0-7 5-13 13-23z', 1) + P('ow', 'M25 36a7 7 0 0 0 5 7', ' style="fill:none;stroke:#fff;stroke-width:2.600;stroke-linecap:round;opacity:.8"'), rec: Pl(24, 9, 30, 26, 6) + Pl(17, 17, 30, 26, 6) + Pl(10, 25, 30, 27, 6) + Do(17, 32, 2.8, 1), gym: Pl(8, 28, 48, 8, 4) + Pl(14, 13, 10, 38, 5) + Pl(40, 13, 10, 38, 5, 1), cartel: Pl(28, 38, 8, 18, 3) + Pl(8, 11, 48, 30, 7) + Ra(16, 20, 32, 4, 2) + Pl(16, 29, 18, 4, 2, 1), pal: Do(32, 30, 19) + C('ok', 26, 28, 2.6) + C('ok', 38, 28, 2.6) + P('os', 'M11 42q22 10 44-15', ' style="fill:none;stroke:#3a2a20;stroke-width:7;stroke-linecap:round"') + Li('M10 40q22 10 44-15', 6, 1)
};

// ---- insignias: cada app tiene su silueta
const FOR = (() => { const pol = (n, r, g) => { let d = ''; for (let i = 0; i < n; i++) { const a = (i / n * 360 + g) * Math.PI / 180; d += (i ? 'L' : 'M') + f1(32 + Math.sin(a) * r) + ' ' + f1(32 - Math.cos(a) * r); } return d + 'z'; }, flor = (n, r, q) => { let d = ''; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, x = f1(32 + Math.sin(a) * r), y = f1(32 - Math.cos(a) * r); d += i ? 'A' + q + ' ' + q + ' 0 0 1 ' + x + ' ' + y : 'M' + x + ' ' + y; } return d + 'z'; };
  return [[flor(8, 25, 10.5), .5], ['M32 3c8 5 16 6 25 5 2 26-5 43-25 53C12 51 5 34 7 8c9 1 17 0 25-5z', .52], [pol(6, 30.5, 0), .5], [pol(8, 30.5, 22.5), .55], ['M32 2L62 32 32 62 2 32z', .42], ['M6 60V31a26 26 0 0 1 52 0v29z', .52], [O(32, 32, 29.5), .55], [flor(20, 28.5, 5), .54], ['M5 5h54v36L32 61 5 41z', .52]]; })();
const LACA = [['#8a2138', '#5d1224'], ['#20539f', '#12336a'], ['#17463a', '#0a2a22'], ['#c07a30', '#8d5216'], ['#5a2a63', '#371540'], ['#127078', '#094449']];
const orden = Object.keys(HILO), insignia = (i, x, e) => { const F = FOR[i % 9], Lc = LACA[(i * 5 + (i / 6 | 0)) % 6], s = e || F[1]; return P('nz', F[0], ' transform="translate(0 3)"') + P('n0', F[0]) + G('translate(32 32) scale(.9) translate(-32 -32)', P('n1', F[0], ' style="fill:' + Lc[0] + '"') + P('n2', rueda(20, 9, 23, 32, 32), ' style="stroke:' + Lc[1] + '"') + P('n3', F[0])) + '<g class="n4" style="--ic:' + Lc[1] + '" transform="translate(32 ' + (i % 9 === 1 || i % 9 === 8 ? 30 : i % 9 === 5 ? 34 : 32) + ') scale(' + s * 1.1 + ') translate(-32 -32)">' + x + '<g class="n6" clip-path="url(#jc)">' + x + '</g></g>'; };

const NOM = { liquido: 'Vidrio', armpal: 'Correa', onix: 'Hilo de oro', orbita: 'Módulos', neon: 'Insignias', cristal: 'Objetos', bunker: 'Píxel', clasico: 'Pegatinas' }, DIB = PalBase.DIB, viejo = PalBase.icono, vieja = PalBase.letra, hoy = x => x.replace(/#<\/text>/g, new Date().getDate() + '</text>');
Object.assign(PalBase.ACABADO, NOM);
const abre = (p, k, st) => '<svg class="ic j-' + p + ' i-' + k + '" viewBox="' + (p === 'onix' || p === 'orbita' || p === 'clasico' ? '-4 -4 72 72' : p === 'liquido' ? '-13 -13 90 90' : p === 'cristal' ? '-3 -3 70 70' : p === 'neon' ? '-1 -1 66 68' : '0 0 64 64') + '" aria-hidden="true"' + (st ? ' style="' + st + '"' : '') + '>';
const pega = (x, c, c2) => '<g class="pg0" transform="translate(1.500 3.500)">' + x + '</g><g class="pg1">' + x + '</g><g class="pg2" style="--ia:' + c + ';--ib:' + c2 + '">' + x + '</g>';
const oscuro = h => '#' + [1, 3, 5].map(i => ('0' + Math.round(parseInt(h.substr(i, 2), 16) * .58).toString(16)).slice(-2)).join('');
const JUEGO = {
  onix: k => HILO[k] && P('hl', HILO[k][0]) + (HILO[k][1] ? P('hs', HILO[k][1]) : '') + (HILO[k][2] || ''),
  orbita: k => k === 'moon' ? P('ma', 'M32 0A32 32 0 1 0 64 32 32 32 0 0 1 32 0z') + C('mb', 53, 11, 10) : GEO[k] && geo(GEO[k]) + (k === 'caln' ? num('mt', 32, 55, 34) : ''),
  armpal: k => TIRA[k], liquido: k => CAPA[k], cristal: k => OBJ[k],
  neon: k => DIB[k] && insignia(orden.indexOf(k), DIB[k][2]),
  clasico: k => DIB[k] && pega(DIB[k][2], DIB[k][1], oscuro(DIB[k][1]))
};
PalBase.icono = (k, p) => { const x = JUEGO[p] && JUEGO[p](k); return x ? hoy(abre(p, k) + x + '</svg>') : viejo(k, p); };
// las webs llevan su inicial, hecha de lo mismo
const tx = (c, l, y, s, x) => '<text class="' + c + '" x="32" y="' + y + '" text-anchor="middle" style="font-size:' + s + 'px"' + (x || '') + '>' + l + '</text>';
PalBase.letra = (n, p) => {
  if (!JUEGO[p]) return vieja(n, p); const l = PalBase.esc((n[0] || '?').toUpperCase()), t = n.charCodeAt(0);
  return abre(p, 'web2') + ({ onix: () => P('hl', O(32, 32, 27) + O(32, 32, 23.5)) + tx('ht', l, 43, 31), orbita: () => P('mb', 'M0 0h16v16H0z') + tx('ma mg', l, 62, 66), armpal: () => tx('st', l, 47, 42) + P('s1', 'M17 54h30', W(5)), liquido: () => C('x1', 22, 22, 17) + R('x2', 7, 9, 52, 50, 15) + tx('xt', l, 47, 36), cristal: () => Do(32, 32, 23) + tx('ot', l, 44, 33), neon: () => insignia(t, tx('n5', l, 53, 60), .5), clasico: () => pega(tx('a pt', l, 56, 66), ['#d8522f', '#2b7de9', '#23966f', '#7a55d1'][t % 4], '#fff') })[p]() + '</svg>';
};
// degradados compartidos, una vez por página
const g = (id, r, s) => (r ? '<radialGradient id="' + id + '" ' + r + '>' : '<linearGradient id="' + id + '" x1="0" y1="0" x2=".7" y2="1">') + s.map(x => '<stop offset="' + x[0] + '" style="stop-color:' + x[1] + (x[2] != null ? ';stop-opacity:' + x[2] : '') + '"/>').join('') + (r ? '</radialGradient>' : '</linearGradient>');
const cinta = (id, a, b) => '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="12" y1="10" x2="50" y2="54"><stop offset="0" style="stop-color:' + a + '"/><stop offset=".6" style="stop-color:' + b + '"/></linearGradient>';
const pon = () => document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + g('jx1', '', [[0, 'var(--ag)'], [1, 'var(--acc)']]) + g('jx2', '', [[0, '#fff', .9], [.5, '#a9dffb', .55], [1, '#6cc4f0', .6]]) + g('job', 'cx=".34" cy=".26" r=".9"', [[0, '#fff'], [.55, '#f1f0ee'], [1, '#c9c8c6']]) + g('jo2', '', [[0, '#cfcecc'], [1, '#fff']]) + g('joh', '', [[0, '#aeadab'], [.5, '#d3d2d0'], [1, '#f6f5f4']]) + g('jok', 'cx=".38" cy=".3" r=".8"', [[0, '#5b6167'], [.5, '#23272b'], [1, '#0c0e10']]) + g('joy', 'cx=".4" cy=".35" r=".75"', [[0, '#fffbe6'], [.5, '#ffe08a'], [1, '#e9a92f']]) + g('jow', 'cx=".34" cy=".26" r=".95"', [[0, '#fff', .55], [.35, '#fff', .08], [1, '#000', .3]]) + g('jn', '', [[0, '#fbeec4'], [.45, '#d8a94e'], [.6, '#a87527'], [1, '#f0d28a']]) + g('jh', '', [[0, '#f3e6c8'], [.5, '#c9a86a'], [1, '#e9d5a6']]) + cinta('js1', 'var(--ag)', 'var(--acc)') + cinta('js2', 'var(--acc)', 'var(--i1)') + '<clipPath id="jc"><path d="M32-9h50v90H32z"/></clipPath>' + '</defs></svg>');
if (document.body) pon(); else document.addEventListener('DOMContentLoaded', pon);
}
