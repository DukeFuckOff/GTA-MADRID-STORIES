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
    orbita: { n: 'Órbita', d: 'Futurista', wall: 'nebula', walls: ['nebula', 'orbitas', 'seda'], clock: 'orbital', shape: 'suave', cols: { Cian: [190, 95, 60], Violeta: [264, 95, 70], Plasma: [322, 90, 64], Ácido: [82, 85, 58], Solar: [32, 95, 60], Hielo: [210, 40, 75] } },
    onix: { n: 'Ónix', d: 'Lujo', wall: 'marmol', walls: ['marmol', 'abanico', 'seda'], clock: 'esfera', shape: 'redondo', cols: { Oro: [42, 62, 60], 'Oro rosa': [14, 52, 68], Platino: [210, 10, 74], Esmeralda: [156, 48, 50], Zafiro: [218, 62, 62], Rubí: [350, 62, 58] } },
    bunker: { n: 'Búnker', d: 'Terminal retro', wall: 'radar', walls: ['radar', 'relieve', 'liso'], clock: 'grande', shape: 'recto', cols: { Fósforo: [128, 90, 60], Ámbar: [38, 100, 56], Hielo: [186, 80, 64], Blanco: [90, 12, 78], Alarma: [8, 90, 62] } },
    cristal: { n: 'Cristal', d: 'Vidrio y luz', wall: 'aurora', walls: ['aurora', 'prisma', 'seda'], clock: 'grande', shape: 'suave', cols: { Cielo: [212, 80, 60], Lila: [262, 75, 66], Melocotón: [18, 88, 66], Jade: [164, 55, 48], Cerezo: [338, 78, 66], Perla: [220, 12, 62] } },
    neon: { n: 'Neón', d: 'Atardecer eléctrico', wall: 'horizonte', walls: ['horizonte', 'prisma', 'orbitas'], clock: 'grande', shape: 'suave', cols: { Miami: [284, 80, 50], Tokio: [250, 85, 55], Láser: [335, 85, 50], Laguna: [205, 85, 45], Selva: [160, 80, 40] } },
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
    else if (t === 'orbita') p = { bg: [h + 28, 55, 5], lo: [h + 24, 48, 10], hi: [h + 14, 50, 22], ink: [h, 45, 96], acc: [h, Math.max(s, 25), 68], ac2: [h + 72, Math.max(s * .9, 25), 72], on: [h + 20, 60, 6] };
    else if (t === 'onix') p = { bg: [h, 10, 4], lo: [h, 12, 8], hi: [h, 20, 18], ink: [h + 4, 38, 92], acc: [h, s, 68], ac2: [h - 12, s * .9, 48], on: [h, 30, 6] };
    else if (t === 'bunker') p = { bg: [h, s * .7, 3.5], lo: [h, s * .7, 7], hi: [h, s * .75, 15], ink: [h, s, 72], acc: [h, s, 72], ac2: [h, s * .8, 46], on: [h, s * .8, 4] };
    else if (t === 'neon') p = { bg: [h, 65, 9], lo: [h, 60, 13], hi: [h + 8, 62, 27], ink: [h + 40, 80, 96], acc: [h + 48, 100, 70], ac2: [h - 98, 95, 64], on: [h, 70, 8] };
    else p = { bg: [h, s * .75, 88], lo: [h, s * .6, 80], hi: [h, s, 96], ink: [h + 8, 45, 13], acc: [h, Math.max(s * .8, 12), 34], ac2: [h + 60, s, 62], on: [h, 70, 98] };
    if (t !== 'clasico') { p.ink = reach(p.ink, p.hi, 5, t === 'cristal' ? -1 : 1); p.acc = reach(p.acc, p.lo, 4.5, t === 'cristal' ? -1 : 1); }
    return p;
  }
  function pal(c, t) {
    const p = raw(c, t), o = {}; for (const k in p) o[k] = css(p[k][0], p[k][1], p[k][2]);
    const f = k => p[k], K = tema(t) === 'clasico', L = tema(t) === 'cristal';
    // hojas (panel, edición, avisos), botones llenos, iconos y tarjetas translúcidas
    o.sh = K ? o.ink : L ? o.hi : o.lo; o.si = K ? o.on : o.ink; o.fb = K ? o.bg : o.acc; o.fi = K ? o.ink : o.on; o.tile = K ? o.ink : o.lo; o.tico = K ? o.bg : o.acc;
    o.cd = K ? o.lo : L ? css(f('hi')[0], f('hi')[1], 99, .62) : css(f('lo')[0], f('lo')[1], f('lo')[2], .74);
    o.gl = css(f('acc')[0], f('acc')[1], f('acc')[2], .38); o.ed = L ? 'rgba(255,255,255,.85)' : css(f('acc')[0], f('acc')[1], f('acc')[2], .3);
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
    else if (foto) r = [B[1] < 12 ? h : B[0] + 180, 88, 64]; // foto: el color opuesto al que más se repite
    else r = t === 'clasico' ? [s < 12 ? 186 : h + 180, 88, 68] : t === 'neon' ? [h - 98, 95, 66] : t === 'cristal' ? [h + 180, 80, off ? 66 : 50] : [h, Math.max(s, 30), 66];
    r = reach(r, B, 3, dark ? 1 : -1);
    const tint = name === 'auto' && t === 'neon' ? [h + 48, 100, 90] : name === 'carbon' ? [220, 12, 30] : name === 'oro' || name === 'auto' && t === 'onix' ? [r[0], 60, 93] : [r[0], 70, 97];
    const H = (r[0] + 720) % 360, q = H < 75 || H > 330 ? -1 : 1; // dorados y rojos se oscurecen hacia el marrón, no hacia el verde
    line = name === 'carbon' ? [220, 20, 8] : [r[0] + (q < 0 ? -14 : 24), 72, q < 0 ? 15 : 19]; body = tint;
    // un borde claro cuando el contorno oscuro se perdería contra el fondo
    return { l: css(line[0], line[1], line[2]), b: css(body[0], body[1], body[2]), s: css(r[0] + q * 6, Math.min(r[1], 85), name === 'carbon' ? 18 : 80), r: css(r[0], r[1], r[2]), rb: css(r[0] + q * 12, r[1] * .9, r[2] * .66), rw: css(r[0], 90, 95), e: name === 'carbon' ? css(r[0], 30, 92) : css(line[0], line[1], line[2]), g: css(r[0], r[1], Math.max(r[2], 66)), ring: r, back: B };
  }

  // ---------------------------------------------------------------- fondos
  const f = (v, o) => ' style="fill:var(--' + v + ')' + (o ? ';opacity:' + o : '') + '"', st = (v, w, o) => ' style="fill:none;stroke:var(--' + v + ');stroke-width:' + (w || 1) + (o ? ';opacity:' + o : '') + '"';
  const seq = (n, g) => { let s = ''; for (let i = 0; i < n; i++) s += g(i); return s; }, rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const stop = (o, v, a) => '<stop offset="' + o + '" style="stop-color:var(--' + v + ');stop-opacity:' + (a == null ? 1 : a) + '"/>';
  const rad = (id, v, a, x, y) => '<radialGradient id="' + id + '"' + (x ? ' cx="' + x + '" cy="' + y + '"' : '') + '>' + stop(0, v, a) + stop(.45, v, a * .38) + stop(1, v, 0) + '</radialGradient>';
  const lin = (id, a, b, dir) => '<linearGradient id="' + id + '" ' + (dir || 'x1="0" y1="0" x2="0" y2="1"') + '>' + a + b + '</linearGradient>';
  const all = '<rect x="-20" y="-20" width="430" height="840"', u = (id, k) => ' fill="url(#' + id + k + ')"', us = (id, k, w, o) => ' fill="none" stroke="url(#' + id + k + ')" stroke-width="' + w + '"' + (o ? ' opacity="' + o + '"' : '');
  const stars = n => seq(n, i => '<circle cx="' + (rnd(i) * 390).toFixed(1) + '" cy="' + (rnd(i + 99) * 640).toFixed(1) + '" r="' + (.5 + rnd(i + 7) * rnd(i + 31) * 1.7).toFixed(2) + '"' + f(i % 6 ? 'ink' : 'acc', (.25 + rnd(i + 3) * .7).toFixed(2)) + '/>');
  // convierte una línea quebrada en una veta con ondas
  const vein = d => { const p = d.replace(/[ML]/g, ' ').replace(/(\d)-/g, '$1 -').trim().split(/\s+/).map(Number); let s = 'M' + p[0] + ' ' + p[1]; for (let i = 2; i < p.length - 2; i += 2) s += 'Q' + p[i] + ' ' + p[i + 1] + ' ' + (p[i] + p[i + 2]) / 2 + ' ' + (p[i + 1] + p[i + 3]) / 2; return s + 'L' + p[p.length - 2] + ' ' + p[p.length - 1]; };
  const WALL = {
    nebula: i => '<defs>' + rad(i + 'a', 'acc', .5) + rad(i + 'b', 'ac2', .42) + lin(i + 'c', stop(0, 'acc'), stop(.7, 'bg')) + lin(i + 'd', stop(0, 'acc', 0), stop(.5, 'ink') + stop(1, 'acc', 0), 'x1="0" y1="0" x2="1" y2="0"') + rad(i + 'e', 'hi', 1, '.32', '.2') + '</defs>' + all + f('bg') + '/><ellipse cx="60" cy="180" rx="290" ry="230"' + u(i, 'b') + '/><ellipse cx="350" cy="430" rx="300" ry="250"' + u(i, 'a') + '/>' + stars(90) +
      '<circle cx="250" cy="840" r="330"' + u(i, 'a') + '/><circle cx="250" cy="870" r="292"' + u(i, 'c') + '/><circle cx="250" cy="876" r="294"' + f('bg') + '/><circle cx="250" cy="876" r="294"' + u(i, 'e') + ' opacity=".55"/><path d="M-20 746Q200 480 430 652"' + us(i, 'd', 1.6) + '/>',
    orbitas: i => '<defs>' + rad(i + 'a', 'acc', .75) + rad(i + 'b', 'ac2', .3) + '</defs>' + all + f('bg') + '/><circle cx="300" cy="270" r="330"' + u(i, 'b') + '/>' + stars(40) + seq(8, k => '<ellipse cx="300" cy="270" rx="' + (52 + k * 44) + '" ry="' + (22 + k * 25) + '" transform="rotate(' + (-24 + k * 3) + ' 300 270)"' + st(k % 3 ? 'acc' : 'ac2', k % 3 ? .8 : 1.4, .75 - k * .06) + '/><circle cx="' + (300 + Math.cos(k * 2.1) * (52 + k * 44)).toFixed(1) + '" cy="' + (270 + Math.sin(k * 2.1) * (22 + k * 25)).toFixed(1) + '" r="' + (2.5 + k % 3 * 2) + '" transform="rotate(' + (-24 + k * 3) + ' 300 270)"' + f(k % 2 ? 'ink' : 'ac2') + '/>') + '<circle cx="300" cy="270" r="95"' + u(i, 'a') + '/><circle cx="300" cy="270" r="19"' + f('ink') + '/>',
    seda: i => '<defs>' + lin(i + 'a', stop(0, 'ac2', .15), stop(.5, 'acc') + stop(1, 'ac2', .1), 'x1="0" y1="0" x2="1" y2=".3"') + rad(i + 'b', 'acc', .35) + '</defs>' + all + f('bg') + '/><ellipse cx="230" cy="470" rx="330" ry="260"' + u(i, 'b') + '/>' + seq(44, k => { const a = k * 5.2, b = Math.sin(k * .09) * 120; return '<path d="M-30 ' + (300 + a * .9).toFixed(0) + 'C90 ' + (150 + a + b).toFixed(0) + ' 210 ' + (640 - a * .5 + b).toFixed(0) + ' 430 ' + (290 + a * 1.5).toFixed(0) + '"' + us(i, 'a', k % 9 ? .9 : 2, (.25 + .6 * Math.abs(Math.sin(k * .21))).toFixed(2)) + '/>'; }),
    marmol: i => '<defs>' + lin(i + 'a', stop(0, 'ac2'), stop(.35, 'acc') + stop(.5, 'ink') + stop(.65, 'acc') + stop(1, 'ac2'), 'x1="0" y1="0" x2="1" y2="1"') + rad(i + 'b', 'hi', .95) + '</defs>' + all + f('bg') + '/><ellipse cx="90" cy="230" rx="260" ry="180" transform="rotate(-35 90 230)"' + u(i, 'b') + '/><ellipse cx="330" cy="600" rx="280" ry="170" transform="rotate(-40 330 600)"' + u(i, 'b') + '/>' +
      [['M-10 690L48 640 74 646 128 566 170 556 206 500 262 482 288 440 350 416 400 336', 2.6, 1], ['M128 566L142 610 196 640 210 680 268 712 300 760 306 820', 1.6, .85], ['M262 482L300 510 322 550 372 564 400 610', 1.2, .7], ['M-10 300L40 268 66 214 122 176 140 118 206 70 222 -10', 1.5, .6], ['M66 214L30 170 24 120-10 92', .9, .5], ['M206 500L176 470 166 440 120 424', .9, .5], ['M-10 770L60 746 92 700 142 690 196 640', 1, .55], ['M350 416L352 330 376 250 362 150 400 90', .9, .5]].map(v => [vein(v[0]), v[1], v[2] * .8]).map(v => '<path stroke-linejoin="round" d="' + v[0] + '"' + us(i, 'a', v[1], v[2]) + '/><path d="' + v[0] + '" transform="translate(5 9)"' + st('hi', 5, .28) + '/>').join(''),
    abanico: i => '<defs>' + lin(i + 'a', stop(0, 'ac2'), stop(.5, 'acc') + stop(1, 'ac2'), 'x1="0" y1="0" x2="1" y2="0"') + lin(i + 'b', stop(0, 'bg'), stop(.42, 'bg', .82) + stop(1, 'bg', .1)) + '</defs>' + all + f('bg') + '/>' + seq(17, y => seq(6, x => { const X = x * 78 - (y % 2) * 39, Y = 60 + y * 48; return [39, 30, 21, 12].map((r, q) => '<circle cx="' + X + '" cy="' + Y + '" r="' + r + '" style="fill:var(--' + (q ? 'bg' : 'lo') + ')" stroke="url(#' + i + 'a)" stroke-width="' + (q ? .8 : 1.5) + '"/>').join(''); })) + all + u(i, 'b') + '/>',
    radar: i => '<defs>' + rad(i + 'a', 'acc', .3) + '</defs>' + all + f('bg') + '/>' + seq(14, k => '<path d="M' + k * 30 + ' -10V810M-10 ' + (k * 60 + 10) + 'H400M-10 ' + (k * 60 + 40) + 'H400"' + st('ac2', .6, .28) + '/>') + '<circle cx="195" cy="400" r="330"' + u(i, 'a') + '/>' + [50, 100, 150, 200].map(r => '<circle cx="195" cy="400" r="' + r + '"' + st('acc', r === 200 ? 2 : 1, .5) + '/>').join('') + '<path d="M195 400L195 200A200 200 0 0 1 352 276z"' + f('acc', .13) + '/><path d="M195 400L352 276"' + st('acc', 2, .8) + '/><path d="M195 180V620M-25 400H415"' + st('acc', 1, .4) + '/>' + seq(72, k => '<path d="M195 196v' + (k % 6 ? 6 : 13) + '" transform="rotate(' + k * 5 + ' 195 400)"' + st('acc', 1.2, .6) + '/>') + [[262, 318], [120, 470], [250, 500], [92, 352]].map(p => '<path d="M' + p[0] + ' ' + (p[1] - 6) + 'l6 6-6 6-6-6z"' + f('acc', .85) + '/>').join(''),
    relieve: i => all + f('bg') + '/>' + [[110, 250, 13], [310, 590, 15]].map((c, q) => seq(c[2], k => { const z = .25 + k * .3; return '<path vector-effect="non-scaling-stroke" transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + z.toFixed(2) + ') rotate(' + k * 5 + ')" d="M-50-20C-40-66 22-60 46-32 74 0 40 50 0 48-44 48-62 24-50-20z"' + st('acc', k % 4 ? .8 : 1.8, (.75 - k * .035).toFixed(2)) + '/>'; }) + '<path d="M' + (c[0] - 6) + ' ' + (c[1] + 5) + 'l6-11 6 11z"' + f('acc') + '/>').join(''),
    aurora: i => '<defs>' + rad(i + 'a', 'ac2', .75) + rad(i + 'b', 'hi', 1) + rad(i + 'c', 'acc', .55) + lin(i + 'd', stop(0, 'hi'), stop(1, 'lo')) + '</defs>' + all + u(i, 'd') + '/><ellipse cx="350" cy="130" rx="260" ry="230"' + u(i, 'a') + '/><ellipse cx="30" cy="420" rx="280" ry="230"' + u(i, 'c') + '/><ellipse cx="330" cy="640" rx="290" ry="240"' + u(i, 'a') + '/><ellipse cx="190" cy="350" rx="210" ry="120" transform="rotate(-28 190 350)"' + u(i, 'b') + '/><ellipse cx="90" cy="770" rx="240" ry="130"' + u(i, 'b') + '/>',
    prisma: i => '<defs>' + lin(i + 'a', stop(0, 'acc', .75), stop(1, 'ac2', .05), 'x1="0" y1="0" x2="1" y2="1"') + lin(i + 'b', stop(0, 'ac2', .7), stop(1, 'acc', 0), 'x1="1" y1="0" x2="0" y2="1"') + lin(i + 'c', stop(0, 'ink', .4), stop(1, 'ink', 0)) + rad(i + 'd', 'acc', .4) + '</defs>' + all + f('bg') + '/><circle cx="220" cy="360" r="330"' + u(i, 'd') + '/><path d="M210 90L370 420 120 520z"' + u(i, 'a') + '/><path d="M210 90L120 520-20 330z"' + u(i, 'b') + '/><path d="M370 420L120 520 260 760z"' + u(i, 'b') + '/><path d="M120 520L260 760-10 690z"' + u(i, 'a') + '/><path d="M210 90L370 420 400 120z"' + u(i, 'c') + '/><path d="M210 90L370 420 120 520zM210 90L-20 330 120 520 260 760 370 420M120 520L-10 690 260 760"' + st('ink', 1.2, .55) + '/>',
    horizonte: i => '<defs>' + lin(i + 'a', stop(0, 'bg'), stop(.62, 'hi') + stop(1, 'ac2')) + lin(i + 'b', stop(0, 'acc'), stop(1, 'ac2')) + rad(i + 'c', 'ac2', .7) + lin(i + 'd', stop(0, 'ac2'), stop(.25, 'acc', .7) + stop(1, 'acc', .25)) + '</defs><rect x="-20" y="-20" width="430" height="540"' + u(i, 'a') + '/>' + stars(46) + '<circle cx="195" cy="400" r="250"' + u(i, 'c') + '/><circle cx="195" cy="400" r="118"' + u(i, 'b') + '/>' + seq(6, k => '<rect x="60" y="' + (392 + k * 19) + '" width="270" height="' + (3 + k * 1.7) + '"' + f('hi') + '/>') + '<path d="M-20 520L30 452 66 480 112 430 160 500 195 512 240 496 286 440 326 486 372 446 410 490V524H-20z"' + f('bg') + '/><path d="M-20 520L30 452 66 480 112 430 160 500 195 512 240 496 286 440 326 486 372 446 410 490"' + st('acc', 1.4, .8) + '/><rect x="-20" y="516" width="430" height="310"' + f('bg') + '/>' + seq(21, k => '<path d="M' + (195 + (k - 10) * 13) + ' 517L' + (195 + (k - 10) * 92) + ' 820"' + us(i, 'd', 1.1) + '/>') + seq(11, k => { const y = (517 + Math.pow(k / 10, 2.1) * 300).toFixed(0); return '<path d="M-20 ' + y + 'H410"' + st(k ? 'acc' : 'ink', k ? 1 : 2, k ? .5 : .95) + '/>'; }),
    olas: () => '<circle cx="330" cy="350" r="300"' + f('hi') + '/><path d="M-20 560C90 440 190 640 410 470V820H-20Z"' + f('lo', .45) + '/><path d="M-20 690C120 590 230 740 410 630V820H-20Z"' + f('lo', .7) + '/>',
    sierra: () => '<circle cx="285" cy="250" r="72"' + f('acc') + '/><path d="M-10 470l90-130 60 70 95-150 175 230v330H-10z"' + f('hi') + '/><path d="M-10 610l120-140 80 90 70-70 140 150v170H-10z"' + f('lo', .6) + '/><path d="M-10 720l150-110 260 130v70H-10z"' + f('lo') + '/>',
    arcos: () => [330, 262, 194, 126, 58].map((r, i) => '<circle cx="0" cy="800" r="' + r * 1.7 + '"' + f(i % 2 ? 'bg' : i === 4 ? 'acc' : 'hi') + '/>').join(''),
    placas: () => '<path d="M250-20L410 90V480L120 260z"' + f('hi') + '/><path d="M-20 420L230 600 120 820H-20z"' + f('lo', .75) + '/><path d="M230 600L410 480V820H120z"' + f('lo', .4) + '/>',
    lunares: () => seq(7, y => seq(4, x => '<circle cx="' + (x * 112 + (y % 2) * 56 - 10) + '" cy="' + (y * 128 + 20) + '" r="' + (14 + ((x * 3 + y * 5) % 4) * 11) + '"' + f((x + y) % 3 ? 'hi' : 'lo', .8) + '/>')),
    liso: () => ''
  };
  const WN = { nebula: 'Nebulosa', orbitas: 'Órbitas', seda: 'Seda', marmol: 'Mármol', abanico: 'Art déco', radar: 'Radar', relieve: 'Relieve', aurora: 'Aurora', prisma: 'Prisma', horizonte: 'Horizonte', olas: 'Olas', sierra: 'Sierra', arcos: 'Arcos', placas: 'Placas', lunares: 'Lunares', liso: 'Liso' };
  const nuevo = (t, wid, apps) => { const T = TEMA[t]; return { n: T.n, t, c: T.cols[Object.keys(T.cols)[0]].slice(), wall: T.wall, clock: T.clock, shape: T.shape, wid, apps }; };
  const W0 = () => [nuevo('orbita', ['pal', 'bat', 'note'], ['web', 'cloud', 'apps', 'set']), nuevo('onix', ['pal', 'bat', 'note'], ['web', 'note', 'apps', 'set']), nuevo('bunker', ['pal', 'bat', 'sw'], ['web', 'torch', 'apps', 'set']), nuevo('cristal', ['pal', 'agua', 'note'], ['web', 'cloud', 'apps', 'set']), nuevo('neon', ['pal', 'sw', 'bat'], ['web', 'calc', 'apps', 'set'])];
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
    o.v3 = 1; o.worlds.forEach(w => { w.t = tema(w.t); });
    if (!o.worlds[o.w]) o.w = 0;
    return o;
  }
  return { ico, esc, TEMA, SKIN, WALL, WN, pal, raw, vars, paint, skin, con, read, tema };
})();
