// Lo que comparten PalOS y su navegador: colores, fondos e iconos.
const PalBase = (() => {
  const P = {
    phone: '<path d="M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', msg: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
    cam: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', music: '<circle cx="7" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M10 18V6l10-2v12"/>',
    time: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 7h6M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/>',
    note: '<path d="M5 3h9l5 5v13H5zM9 12h6M9 16h4"/>', torch: '<path d="M7 3h10v4l-3 4v10h-4V11L7 7zM12 14v2"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
    apps: '<path d="M5 5h4v4H5zM15 5h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z"/>', set: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
    moon: '<path d="M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10z"/>', wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.500 13a10 10 0 0 1 13 0M9 16.500a5 5 0 0 1 6 0M12 20h.01"/>', bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>',
    vol: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9a5 5 0 0 1 0 6"/>', back: '<path d="M15 5l-7 7 7 7"/>', fwd: '<path d="M9 5l7 7-7 7"/>', cloud: '<path d="M7 19a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 17.500 19z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>', re: '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>',
    read: '<path d="M4 6h16M4 11h16M4 16h10"/>', pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', more: '<path d="M5 15l7-7 7 7"/>', home: '<path d="M4 11l8-7 8 7v9H4z"/>'
  };
  const ico = k => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[k] + '</svg>';
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const css = (h, s, l, o) => (o == null ? 'hsl(' : 'hsla(') + Math.round((h + 720) % 360) + ',' + Math.round(Math.max(0, Math.min(100, s))) + '%,' + Math.round(Math.max(2, Math.min(98, l)) * 10) / 10 + '%' + (o == null ? '' : ',' + o) + ')';
  const lum = (h, s, l) => { h = (h + 720) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(2, Math.min(98, l)) / 100; const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12, v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= .04 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(0) + .7152 * f(8) + .0722 * f(4); };
  const con = (a, b) => { a = lum(a[0], a[1], a[2]) + .05; b = lum(b[0], b[1], b[2]) + .05; return Math.max(a, b) / Math.min(a, b); };
  // mueve la claridad hasta llegar al contraste pedido
  const reach = (c, bg, min, d) => { c = c.slice(); while (con(c, bg) < min && c[2] > 2 && c[2] < 98) c[2] += d; return c; };

  // ---------------------------------------------------------------- temas
  // cada uno trae sus colores, fondos, reloj y forma de icono; el aspecto está en temas.css
  const TEMA = {
    onix: { n: 'Ónix', d: 'Esfera negra labrada', wall: 'guilloche', walls: ['guilloche', 'ginebra', 'liso'], clock: 'esfera', shape: 'redondo', cols: { Champán: [38, 34, 66], Acero: [210, 6, 74], 'Oro rosa': [16, 36, 68], Bronce: [27, 42, 52] } },
    orbita: { n: 'Vector', d: 'Futurista', wall: 'liso', walls: ['liso', 'cepillado', 'relieve'], clock: 'cinta', shape: 'suave', cols: { Señal: [14, 92, 58], Blanco: [0, 0, 92], Cobalto: [222, 85, 66], Lima: [74, 72, 58] } },
    neon: { n: 'Esmalte', d: 'Lacado con reflejo', wall: 'soleil', walls: ['soleil', 'ginebra', 'liso'], clock: 'baston', shape: 'redondo', cols: { 'Verde inglés': [156, 62, 16], Burdeos: [350, 62, 20], Cobalto: [222, 66, 24], Petróleo: [192, 62, 18], Tabaco: [24, 50, 20] } },
    cristal: { n: 'Porcelana', d: 'Claro y exacto', wall: 'liso', walls: ['liso', 'cepillado', 'soleil'], clock: 'bauhaus', shape: 'suave', cols: { Bermellón: [12, 84, 46], Tinta: [216, 52, 34], Pino: [158, 45, 28], Grafito: [210, 4, 25] } },
    bunker: { n: 'Búnker', d: 'Terminal retro', wall: 'liso', walls: ['liso', 'relieve', 'guilloche'], clock: 'terminal', shape: 'recto', cols: { Fósforo: [124, 48, 62], Ámbar: [36, 82, 58], Papel: [60, 10, 78] } },
    clasico: { n: 'Clásico', d: 'Colores planos', wall: 'olas', walls: ['olas', 'sierra', 'arcos', 'placas', 'lunares', 'liso'], clock: 'grande', shape: 'suave', cols: { 'Rojo Volcán': [8, 75, 40], 'Azul Oscuro': [223, 65, 25], 'Verde Menta': [154, 47, 77], 'Rosa Pastel': [344, 71, 84], Titanio: [40, 5, 50], Nebulosa: [268, 45, 34], Mar: [192, 80, 24], Limón: [54, 88, 62], Carbón: [20, 6, 11] } }
  };
  const COL = TEMA.clasico.cols, OLD = { volcan: 'Rojo Volcán', azul: 'Azul Oscuro', menta: 'Verde Menta', rosa: 'Rosa Pastel', titanio: 'Titanio', nebulosa: 'Nebulosa' };
  const tema = t => TEMA[t] ? t : 'clasico';

  function clasico(c) {
    const h = c[0], s = c[1], l = c[2], A = [h + 14, Math.min(s, 80), 96], B = [h, Math.min(s, 60), 8], dark = con(A, c) > con(B, c), ink = dark ? A : B;
    // acerca el tono al fondo hasta que la letra tenga contraste de sobra
    const fit = (hh, ss, x) => { while (Math.abs(x - l) > 1 && con(ink, [hh, ss, x]) < 4) x += x > l ? -1 : 1; return [hh, ss, x]; };
    return { bg: c, hi: fit(h + 1, s * .92, dark ? l + 11 : l + (98 - l) * .45), lo: fit(h - 2, Math.min(100, s * (dark ? 1.1 : 1)), dark ? l - Math.max(5, l * .28) : l - 14), ink, acc: dark ? [h + 16, Math.min(s * 1.2, 95), 84] : B, on: dark ? [h, Math.min(s, 80), 13] : [h, Math.min(s, 80), 95], ac2: ink };
  }
  // los colores del tema como [tono, saturación, claridad]
  function raw(c, t) {
    const h = c[0], s = c[1]; let p; t = tema(t);
    if (t === 'clasico') p = clasico(c);
    else if (t === 'orbita') p = { bg: [h, 4, 6], lo: [h, 4, 10], hi: [h, 4, 19], ink: [h, 5, 93], acc: [h, s, 62], ac2: [h, 3, 56], on: [h, 10, 6] };
    else if (t === 'onix') p = { bg: [h, 7, 5], lo: [h, 8, 9], hi: [h, 9, 18], ink: [h, 12, 88], acc: [h, Math.min(s, 45), 66], ac2: [h, 10, 50], on: [h, 14, 7] };
    else if (t === 'bunker') p = { bg: [h, s * .35, 4.5], lo: [h, s * .35, 8], hi: [h, s * .4, 16], ink: [h, s, 68], acc: [h, s, 68], ac2: [h, s * .7, 44], on: [h, s * .5, 5] };
    else if (t === 'neon') p = { bg: [h, s, 15], lo: [h, s, 11], hi: [h, s * .8, 23], ink: [h, 14, 94], acc: [h, 14, 86], ac2: [h, s * .35, 60], on: [h, s, 10] };
    else p = { bg: [210, 5, 89], lo: [210, 5, 84], hi: [210, 8, 96], ink: [210, 10, 11], acc: [h, s, 46], ac2: [210, 4, 42], on: [h, 20, 98] };
    if (t !== 'clasico') { p.ink = reach(p.ink, p.hi, 5, t === 'cristal' ? -1 : 1); p.acc = reach(p.acc, p.lo, 4.5, t === 'cristal' ? -1 : 1); }
    return p;
  }
  function pal(c, t) {
    const p = raw(c, t), o = {}; for (const k in p) o[k] = css(p[k][0], p[k][1], p[k][2]);
    const f = k => p[k], K = tema(t) === 'clasico', L = tema(t) === 'cristal';
    // hojas (panel, edición, avisos), botones llenos, iconos y tarjetas translúcidas
    o.sh = K ? o.ink : L ? o.hi : o.lo; o.si = K ? o.on : o.ink; o.fb = K ? o.bg : o.acc; o.fi = K ? o.ink : o.on; o.tile = K ? o.ink : o.lo; o.tico = K ? o.bg : o.acc;
    o.cd = K ? o.lo : L ? 'transparent' : css(f('lo')[0], f('lo')[1], f('lo')[2], .74);
    o.gl = css(f('acc')[0], f('acc')[1], f('acc')[2], .38); o.ed = css(f('ink')[0], f('ink')[1], f('ink')[2], L ? .2 : .2);
    return o;
  }
  const vars = (c, t) => { const p = pal(c, t); return Object.keys(p).map(k => '--' + k + ':' + p[k]).join(';'); };
  function paint(w) { const p = pal(w.c, w.t); for (const k in p) document.documentElement.style.setProperty('--' + k, p[k]); }

  // ---------------------------------------------------------------- colores de Pal
  const SKIN = { auto: 'A juego', hielo: 'Hielo', fuego: 'Fuego', oro: 'Oro', fosforo: 'Fósforo', chicle: 'Chicle', carbon: 'Carbón' };
  // lo que Pal tiene detrás: la foto si la hay, si no el fondo del tema
  const back = w => w.wall === 'foto' && w.ph ? w.ph : tema(w.t) === 'clasico' ? raw(w.c, w.t).lo : raw(w.c, w.t).bg;
  function skin(name, w, off) {
    if (!SKIN[name]) name = 'auto';
    const B = off ? [0, 0, 0] : back(w), t = tema(w.t), foto = w.wall === 'foto' && w.ph, dark = lum(B[0], B[1], B[2]) < .2, h = w.c[0], s = w.c[1];
    let r, body, line;
    if (name === 'fosforo' || name === 'auto' && t === 'bunker' && !foto) { const g = name === 'fosforo' ? [128, 90, 62] : raw(w.c, t).acc; const q = reach(g, dark ? B : [g[0], 60, 6], 4.5, 1), k = css(g[0], g[1] * .7, 6), z = css(q[0], q[1], q[2]); return { l: z, b: k, s: css(g[0], g[1] * .8, 15), r: css(g[0], g[1] * .8, 22), rb: k, rw: z, e: z, g: k, ring: dark ? q : [g[0], g[1] * .7, 6], back: B }; }
    if (name === 'hielo') r = [186, 92, 70]; else if (name === 'fuego') r = [18, 96, 60]; else if (name === 'oro') r = [43, 78, 58]; else if (name === 'chicle') r = [326, 92, 70]; else if (name === 'carbon') r = [220, 14, 62];
    else if (foto) r = [B[1] < 12 ? h : B[0] + 180, t === 'clasico' ? 88 : 48, 64]; // foto: el color opuesto al que más se repite
    else r = t === 'clasico' ? [s < 12 ? 186 : h + 180, 88, 68] : raw(w.c, t).acc.slice();
    r = reach(r, B, 3, dark ? 1 : -1);
    const tint = name === 'auto' && t !== 'clasico' ? [r[0], 10, 95] : name === 'carbon' ? [220, 12, 30] : name === 'oro' ? [r[0], 60, 93] : [r[0], 70, 97];
    const H = (r[0] + 720) % 360, q = H < 75 || H > 330 ? -1 : 1; // dorados y rojos se oscurecen hacia el marrón, no hacia el verde
    line = name === 'auto' && t !== 'clasico' ? [h, 12, 10] : name === 'carbon' ? [220, 20, 8] : [r[0] + (q < 0 ? -14 : 24), 72, q < 0 ? 15 : 19]; body = tint;
    // un borde claro cuando el contorno oscuro se perdería contra el fondo
    return { l: css(line[0], line[1], line[2]), b: css(body[0], body[1], body[2]), s: css(r[0] + q * 6, Math.min(r[1], 85), name === 'carbon' ? 18 : 80), r: css(r[0], r[1], r[2]), rb: css(r[0] + q * 12, r[1] * .9, r[2] * .66), rw: css(r[0], 90, 95), e: name === 'carbon' ? css(r[0], 30, 92) : css(line[0], line[1], line[2]), g: css(r[0], r[1], Math.max(r[2], 66)), ring: r, back: B };
  }

  // ---------------------------------------------------------------- fondos
  const f = (v, o) => ' style="fill:var(--' + v + ')' + (o ? ';opacity:' + o : '') + '"', st = (v, w, o) => ' style="fill:none;stroke:var(--' + v + ');stroke-width:' + (w || 1) + (o ? ';opacity:' + o : '') + '"';
  const seq = (n, g) => { let s = ''; for (let i = 0; i < n; i++) s += g(i); return s; }, rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const stop = (o, v, a) => '<stop offset="' + o + '" style="stop-color:var(--' + v + ');stop-opacity:' + (a == null ? 1 : a) + '"/>';
  const lin = (id, a, b, dir) => '<linearGradient id="' + id + '" ' + (dir || 'x1="0" y1="0" x2="0" y2="1"') + '>' + a + b + '</linearGradient>';
  const all = '<rect x="-20" y="-20" width="430" height="840"', u = (id, k) => ' fill="url(#' + id + k + ')"', us = (id, k, w, o) => ' fill="none" stroke="url(#' + id + k + ')" stroke-width="' + w + '"' + (o ? ' opacity="' + o + '"' : '');
  const WALL = {
    // cepillado en abanico: 300 cuñas; dos se llevan la luz y giran con el móvil (ver light())
    soleil: () => all + f('bg') + '/><g class="eje" transform="translate(195 268)">' + seq(300, k => { const a = k / 300 * Math.PI * 2, n = rnd(k), L = Math.pow(Math.abs(Math.cos(a - .9)), 6), o = L * (.3 + n * .12) + n * .02; return '<path transform="rotate(' + (k * 1.2) + ')" d="M0 0L-6.200-590H6.200z"' + f(L > .02 ? 'ac2' : 'hi', (L > .02 ? o : n * .16).toFixed(3)) + '/>'; }) + '</g>',
    // labrado a torno: elipses giradas sobre el centro de la esfera
    guilloche: () => all + f('bg') + '/><g class="eje" transform="translate(195 268)">' + seq(60, k => '<ellipse rx="430" ry="150" transform="rotate(' + k * 3 + ')"' + st('acc', .5, .21) + '/>') + '</g>',
    ginebra: i => '<defs>' + lin(i + 'g', stop(0, 'hi', .75), stop(.5, 'bg', 0) + stop(1, 'lo', .6), 'x1="0" y1="0" x2="1" y2="0"') + '</defs>' + all + f('bg') + '/><g transform="rotate(38 195 400)">' + seq(15, k => '<rect x="' + (-330 + k * 70) + '" y="-300" width="70" height="1400"' + u(i, 'g') + '/>') + '</g>',
    cepillado: () => all + f('bg') + '/>' + seq(260, k => '<path d="M-20 ' + (k * 3.1 + rnd(k) * 2).toFixed(1) + 'H410"' + st(k % 2 ? 'hi' : 'lo', (.4 + rnd(k + 5) * 1.2).toFixed(2), (.12 + rnd(k + 9) * .5).toFixed(2)) + '/>'),
    relieve: i => all + f('bg') + '/>' + [[110, 250, 13], [310, 590, 15]].map((c, q) => seq(c[2], k => { const z = .25 + k * .3; return '<path vector-effect="non-scaling-stroke" transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + z.toFixed(2) + ') rotate(' + k * 5 + ')" d="M-50-20C-40-66 22-60 46-32 74 0 40 50 0 48-44 48-62 24-50-20z"' + st('ac2', k % 4 ? .5 : 1, (.55 - k * .028).toFixed(2)) + '/>'; }) + '<path d="M' + (c[0] - 6) + ' ' + (c[1] + 5) + 'l6-11 6 11z"' + f('acc') + '/>').join(''),
    olas: () => '<circle cx="330" cy="350" r="300"' + f('hi') + '/><path d="M-20 560C90 440 190 640 410 470V820H-20Z"' + f('lo', .45) + '/><path d="M-20 690C120 590 230 740 410 630V820H-20Z"' + f('lo', .7) + '/>',
    sierra: () => '<circle cx="285" cy="250" r="72"' + f('acc') + '/><path d="M-10 470l90-130 60 70 95-150 175 230v330H-10z"' + f('hi') + '/><path d="M-10 610l120-140 80 90 70-70 140 150v170H-10z"' + f('lo', .6) + '/><path d="M-10 720l150-110 260 130v70H-10z"' + f('lo') + '/>',
    arcos: () => [330, 262, 194, 126, 58].map((r, i) => '<circle cx="0" cy="800" r="' + r * 1.7 + '"' + f(i % 2 ? 'bg' : i === 4 ? 'acc' : 'hi') + '/>').join(''),
    placas: () => '<path d="M250-20L410 90V480L120 260z"' + f('hi') + '/><path d="M-20 420L230 600 120 820H-20z"' + f('lo', .75) + '/><path d="M230 600L410 480V820H120z"' + f('lo', .4) + '/>',
    lunares: () => seq(7, y => seq(4, x => '<circle cx="' + (x * 112 + (y % 2) * 56 - 10) + '" cy="' + (y * 128 + 20) + '" r="' + (14 + ((x * 3 + y * 5) % 4) * 11) + '"' + f((x + y) % 3 ? 'hi' : 'lo', .8) + '/>')),
    liso: () => ''
  };
  const WN = { soleil: 'Soleil', guilloche: 'Guilloché', ginebra: 'Ginebra', cepillado: 'Cepillado', relieve: 'Relieve', olas: 'Olas', sierra: 'Sierra', arcos: 'Arcos', placas: 'Placas', lunares: 'Lunares', liso: 'Liso' };
  const nuevo = (t, wid, apps) => { const T = TEMA[t]; return { n: T.n, t, c: T.cols[Object.keys(T.cols)[0]].slice(), wall: T.wall, clock: T.clock, shape: T.shape, wid, apps }; };
  const W0 = () => [nuevo('onix', ['pal', 'note'], ['web', 'cloud', 'apps', 'set']), nuevo('orbita', ['pal', 'bat', 'note'], ['web', 'note', 'apps', 'set']), nuevo('neon', ['pal', 'bat', 'agua'], ['web', 'cloud', 'apps', 'set']), nuevo('cristal', ['pal', 'bat', 'cloud'], ['web', 'calc', 'apps', 'set']), nuevo('bunker', ['pal', 'sw', 'note'], ['web', 'torch', 'apps', 'set'])];
  // los tres mundos con los que venía la v2, por si nadie los ha tocado
  const V2 = '8,75,40,olas|192,80,24,sierra|268,45,18,arcos';
  function read() {
    let o = {}, t = null; try { t = localStorage.getItem('palos1'); } catch (e) {}
    if (!t && window.Pal) t = window.Pal.kept(); // copia de Android por si el almacén web se pierde
    try { o = JSON.parse(t || '{}') || {}; } catch (e) {}
    if (!o.worlds) { o.worlds = W0(); o.w = 0; if (OLD[o.c]) { const v = nuevo('clasico', ['pal', 'bat', 'note'], ['web', 'cloud', 'apps', 'set']); v.c = COL[OLD[o.c]].slice(); o.worlds.push(v); } } // quien venga de la v1 conserva su color
    else if (!o.v3) { // de la v2 a la 3: los mundos tuyos se quedan y se suman los temas nuevos
      if (o.worlds.map(w => w.c + ',' + w.wall).join('|') === V2) o.worlds = W0(); else { const n = o.worlds.length; o.worlds = o.worlds.concat(W0()).slice(0, 6); o.w = Math.min(n, 5); }
      o.pal = { m: 'pro', c: 'auto' };
    }
    // de la 3.0 a la 3.1: temas rehechos, con otros nombres, fondos y relojes
    const V3 = { orbita: 'Órbita', cristal: 'Cristal', neon: 'Neón' };
    if (!o.v31) { if (o.v3 && o.worlds.map(w => w.n + w.t).join() === 'Órbitaorbita,Ónixonix,Búnkerbunker,Cristalcristal,Neónneon') o.worlds = W0(); if (o.pal) o.pal.ropa = false; o.worlds.forEach(w => { const T = TEMA[w.t]; if (!T || w.t === 'clasico') return; if (w.n === V3[w.t]) w.n = T.n; w.c = T.cols[Object.keys(T.cols)[0]].slice(); w.clock = T.clock; if (w.wall !== 'foto') w.wall = T.wall; }); }
    o.v31 = 1; o.v3 = 1; o.worlds.forEach(w => { w.t = tema(w.t); });
    if (!o.worlds[o.w]) o.w = 0;
    return o;
  }
  return { ico, esc, TEMA, SKIN, WALL, WN, pal, raw, vars, paint, skin, con, read, tema };
})();
