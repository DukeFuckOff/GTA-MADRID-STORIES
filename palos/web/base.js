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
  const COL = { 'Rojo Volcán': [8, 75, 40], 'Azul Oscuro': [223, 65, 25], 'Verde Menta': [154, 47, 77], 'Rosa Pastel': [344, 71, 84], 'Titanio': [40, 5, 50], 'Nebulosa': [268, 45, 34], 'Mar': [192, 80, 24], 'Limón': [54, 88, 62], 'Carbón': [20, 6, 11] };
  const OLD = { volcan: 'Rojo Volcán', azul: 'Azul Oscuro', menta: 'Verde Menta', rosa: 'Rosa Pastel', titanio: 'Titanio', nebulosa: 'Nebulosa' };
  const css = (h, s, l) => 'hsl(' + (h + 360) % 360 + ',' + s + '%,' + Math.max(2, Math.min(98, l)) + '%)';
  const lum = (h, s, l) => { s /= 100; l /= 100; const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12, v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= .04 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(0) + .7152 * f(8) + .0722 * f(4); };
  // de un solo color sale todo el tema, y la letra siempre se lee
  function pal(c) {
    const h = c[0], s = c[1], l = c[2], S = Math.min(s, 80), at = x => Math.max(2, Math.min(98, x)), L = (a, b, d) => lum((a + 360) % 360, b, at(d)) + .05;
    const A = [h + 14, S, 96], B = [h, Math.min(s, 60), 8], G = L(h, s, l), dark = L(A[0], A[1], A[2]) / G > G / L(B[0], B[1], B[2]), ink = dark ? A : B, K = L(ink[0], ink[1], ink[2]);
    // acerca el tono al fondo hasta que la letra tenga contraste de sobra
    const fit = (hh, ss, from) => { let x = at(from); while (Math.abs(x - l) > 1 && Math.max(K, L(hh, ss, x)) / Math.min(K, L(hh, ss, x)) < 4) x += x > l ? -1 : 1; return css(hh, ss, x); };
    const hi = fit(h + 1, s * .92, dark ? l + 11 : l + (98 - l) * .45), lo = fit(h - 2, Math.min(100, s * (dark ? 1.1 : 1)), dark ? l - Math.max(5, l * .28) : l - 14), i = css(ink[0], ink[1], ink[2]);
    return dark ? { bg: css(h, s, l), hi, lo, ink: i, acc: css(h + 16, Math.min(s * 1.2, 95), 84), on: css(h, S, 13) } : { bg: css(h, s, l), hi, lo, ink: i, acc: i, on: css(h, S, 95) };
  }
  function paint(c) { const p = pal(c); for (const k in p) document.documentElement.style.setProperty('--' + k, p[k]); }
  const f = (v, o) => ' style="fill:var(--' + v + ')' + (o ? ';opacity:' + o : '') + '"';
  const WALL = {
    olas: '<circle cx="330" cy="350" r="300"' + f('hi') + '/><path d="M-20 560C90 440 190 640 410 470V820H-20Z"' + f('lo', .45) + '/><path d="M-20 690C120 590 230 740 410 630V820H-20Z"' + f('lo', .7) + '/>',
    sierra: '<circle cx="285" cy="250" r="72"' + f('acc') + '/><path d="M-10 470l90-130 60 70 95-150 175 230v330H-10z"' + f('hi') + '/><path d="M-10 610l120-140 80 90 70-70 140 150v170H-10z"' + f('lo', .6) + '/><path d="M-10 720l150-110 260 130v70H-10z"' + f('lo') + '/>',
    arcos: [330, 262, 194, 126, 58].map((r, i) => '<circle cx="0" cy="800" r="' + r * 1.7 + '"' + f(i % 2 ? 'bg' : i === 4 ? 'acc' : 'hi') + '/>').join(''),
    placas: '<path d="M250-20L410 90V480L120 260z"' + f('hi') + '/><path d="M-20 420L230 600 120 820H-20z"' + f('lo', .75) + '/><path d="M230 600L410 480V820H120z"' + f('lo', .4) + '/>',
    lunares: [0, 1, 2, 3, 4, 5, 6].map(y => [0, 1, 2, 3].map(x => '<circle cx="' + (x * 112 + (y % 2) * 56 - 10) + '" cy="' + (y * 128 + 20) + '" r="' + (14 + ((x * 3 + y * 5) % 4) * 11) + '"' + f((x + y) % 3 ? 'hi' : 'lo', .8) + '/>').join('')).join(''),
    liso: ''
  };
  const WN = { olas: 'Olas', sierra: 'Sierra', arcos: 'Arcos', placas: 'Placas', lunares: 'Lunares', liso: 'Liso', foto: 'Tu foto' };
  const W0 = () => [
    { n: 'Día', c: [8, 75, 40], wall: 'olas', clock: 'grande', shape: 'suave', wid: ['pal', 'bat', 'note'], apps: ['web', 'cloud', 'apps', 'set'] },
    { n: 'Calle', c: [192, 80, 24], wall: 'sierra', clock: 'doble', shape: 'redondo', wid: ['sw', 'agua'], apps: ['web', 'torch', 'apps', 'set'] },
    { n: 'Noche', c: [268, 45, 18], wall: 'arcos', clock: 'letras', shape: 'suave', wid: ['pal'], apps: ['moon', 'note', 'apps', 'set'] }];
  function read() {
    let o = {}, t = null; try { t = localStorage.getItem('palos1'); } catch (e) {}
    if (!t && window.Pal) t = window.Pal.kept(); // copia de Android por si el almacén web se pierde
    try { o = JSON.parse(t || '{}') || {}; } catch (e) {}
    if (!o.worlds) { o.worlds = W0(); o.w = 0; if (OLD[o.c]) o.worlds[0].c = COL[OLD[o.c]].slice(); } // quien venga de la v1 conserva su color
    if (!o.worlds[o.w]) o.w = 0;
    return o;
  }
  return { ico, esc, COL, WALL, WN, pal, paint, read, W0 };
})();
