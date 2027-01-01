// Lo que comparten PalOS y su navegador: colores, fondos e iconos.
const PalBase = (() => {
  const P = {
    gal: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 5"/><circle cx="15.500" cy="9" r="1.300"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/>',
    cont: '<circle cx="12" cy="8.500" r="3.700"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>',
    maps: '<path d="M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11z"/><circle cx="12" cy="10" r="2.200"/>',
    caln: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    alarm: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4.500l3 1.500M4 6l3-2.500M20 6l-3-2.500"/>',
    store: '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
    apag: '<path d="M12 4v8M7.600 6.700a7 7 0 1 0 8.800 0"/>',
    down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>',
    sys: '<rect x="6" y="3" width="12" height="18" rx="2.500"/><path d="M10.500 18h3"/>',
    panel: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M15 5v14"/>',
    edit: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
    agua: '<path d="M12 3.500c3.500 4.500 5.500 7.300 5.500 10.300a5.500 5.500 0 0 1-11 0c0-3 2-5.800 5.500-10.300z"/>',
    rec: '<rect x="4" y="8" width="12" height="12" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v10"/>',
    add: '<path d="M12 5v14M5 12h14"/>',
    size: '<path d="M20 12v8h-8M20 20l-7-7"/>',
    phone: '<path d="M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', msg: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
    cam: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', music: '<circle cx="7" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M10 18V6l10-2v12"/>',
    time: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 7h6M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/>',
    note: '<path d="M5 3h9l5 5v13H5zM9 12h6M9 16h4"/>', torch: '<path d="M7 3h10v4l-3 4v10h-4V11L7 7zM12 14v2"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
    apps: '<path d="M5 5h4v4H5zM15 5h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z"/>', set: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
    moon: '<path d="M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10z"/>', wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.500 13a10 10 0 0 1 13 0M9 16.500a5 5 0 0 1 6 0M12 20h.01"/>', bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>',
    vol: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9a5 5 0 0 1 0 6"/>', back: '<path d="M15 5l-7 7 7 7"/>', undo: '<path d="M8 4L3.500 8.500 8 13M4 8.500h10.500a5.500 5.500 0 0 1 0 11H9"/>', redo: '<path d="M16 4l4.500 4.500L16 13M20 8.500H9.500a5.500 5.500 0 0 0 0 11H15"/>', fwd: '<path d="M9 5l7 7-7 7"/>', cloud: '<path d="M7 19a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 17.500 19z"/>',
    gym: '<path d="M4 9v6M7 6.500v11M17 6.500v11M20 9v6M7 12h10"/>', cartel: '<rect x="3" y="5" width="18" height="12" rx="2.500"/><path d="M8 20h8M7.500 11h9"/>',
    ant: '<path d="M18 5v14L8 12zM6 5v14"/>', sig: '<path d="M6 5v14l10-7zM18 5v14"/>', play: '<path d="M7 4.500v15L19.500 12z"/>', pau: '<path d="M8 5v14M16 5v14"/>', memo: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4M12 8v4.500l3 2"/>', env: '<path d="M4 12h15M13 6l6 6-6 6"/>', lupa: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', bat: '<path d="M13 3L6 13h5l-1 8 8-11h-5z"/>', dos: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/>', raton: '<path d="M12 3a6 6 0 0 1 6 6v6a6 6 0 0 1-12 0V9a6 6 0 0 1 6-6zM12 7v4"/>', dosm: '<path d="M5 10V4h14v6M5 14v6h14v-6M3 12h18"/>', uno: '<path d="M5 10V4h14v6zM3 14h18"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', mover: '<path d="M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/>', lista: '<path d="M11 6h9M11 12h9M11 18h9"/><path d="M3.5 6L5 7.5 7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/>', star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>', re: '<path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"/>',
    read: '<path d="M4 6h16M4 11h16M4 16h10"/>', pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', more: '<path d="M5 15l7-7 7 7"/>', home: '<path d="M4 11l8-7 8 7v9H4z"/>',
    arch: '<path d="M3 7a2 2 0 0 1 2-2h4.500l2 2.500H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 11h18"/>', vibra: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.500 9v6M19.500 9v6M1.500 10.500v3M22.500 10.500v3"/>', graba: '<path d="M4 9.500v5M8 6.500v11M12 3.500v17M16 7.500v9M20 10v4"/>', cielo: '<path d="M10 20a4.200 4.200 0 0 1-.4-8.400 5.600 5.600 0 0 1 10.700-.8A4.700 4.700 0 0 1 20 20zM7 12.500a4.500 4.500 0 1 1 6.200-5M9 1.500V3M3.500 4l1 1M1.500 9H3"/>', bri: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.500 1.500M16.900 16.900l1.500 1.500M18.400 5.600l-1.500 1.500M7.100 16.900l-1.500 1.500"/>', brz: '<path d="M4.500 5.500Q9 5 12 2.500 15 5 19.500 5.500L17.500 17.500Q16 20 12 22 8 20 6.500 17.500zM5.700 10l6.300 3 6.300-3M6.800 14.500l5.200 2.500 5.200-2.500"/>', copia: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6M9 15h4"/>', cap: '<path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="2.500"/>',
    enl: '<path d="M10.500 7H8a5 5 0 0 0 0 10h2.500M13.500 7H16a5 5 0 0 1 0 10h-2.500M8.500 12h7"/>', lect: '<rect x="2.500" y="4" width="19" height="13" rx="2"/><path d="M6 11h3l1.500-3.500 3 6L15 11h3M8.500 20.500h7"/>', movil: '<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M10.500 18.500h3"/>', tec: '<rect x="2.500" y="5.500" width="19" height="13" rx="2.500"/><path d="M6.500 9.500v.1M10.200 9.500v.1M13.800 9.500v.1M17.500 9.500v.1M8.500 14.500h7"/>',
    comp: '<circle cx="6" cy="12" r="2.500"/><circle cx="17.500" cy="5.500" r="2.500"/><circle cx="17.500" cy="18.500" r="2.500"/><path d="M8.200 10.800l7.100-4.100M8.200 13.200l7.100 4.100"/>', tapa: '<rect x="4" y="8" width="16" height="8" rx="1.500" style="fill:currentColor"/>', corta: '<path d="M7 2v15h15M2 7h15v15"/>', ok: '<path d="M4 12.500l5.500 5.500L20 6.500"/>', rayo: '<path d="M13 3L6 13h5l-1 8 8-11h-5z"/>', rayo0: '<path d="M13 3L6 13h5l-1 8 8-11h-5zM3 3l18 18"/>'
  };
  const ico = k => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[k] + '</svg>';
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const css = (h, s, l, o) => (o == null ? 'hsl(' : 'hsla(') + Math.round((h + 720) % 360) + ',' + Math.round(Math.max(0, Math.min(100, s))) + '%,' + Math.round(Math.max(2, Math.min(100, l)) * 10) / 10 + '%' + (o == null ? '' : ',' + o) + ')';
  const lum = (h, s, l) => { h = (h + 720) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(2, Math.min(98, l)) / 100; const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12, v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= .04 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(0) + .7152 * f(8) + .0722 * f(4); };
  const con = (a, b) => { a = lum(a[0], a[1], a[2]) + .05; b = lum(b[0], b[1], b[2]) + .05; return Math.max(a, b) / Math.min(a, b); };
  // mueve la claridad hasta llegar al contraste pedido
  const reach = (c, bg, min, d) => { c = c.slice(); while (con(c, bg) < min && c[2] > 2 && c[2] < 98) c[2] += d; return c; };

  // ---------------------------------------------------------------- temas
  // cada uno trae sus colores, fondos, reloj y forma de icono; el aspecto está en temas.css
  const TEMA = {
    armpal: { n: 'Armpal', d: 'Fieltro y correa cosida', wall: 'pliegues', walls: ['pliegues', 'bruma', 'correa', 'anillo', 'liso', 'olas'], clock: 'grande', shape: 'suave', cols: { Celeste: [198, 90, 68], Menta: [164, 62, 62], Lila: [258, 80, 78], Chicle: [338, 88, 78] } },
    original: { n: 'Original', d: 'Blanco y celeste', wall: 'bruma', walls: ['bruma', 'correa', 'anillo', 'liso', 'olas'], clock: 'grande', shape: 'suave', cols: { Celeste: [198, 90, 68], Menta: [164, 62, 62], Lila: [258, 80, 78], Chicle: [338, 88, 78] } },
    liquido: { n: 'Líquido', d: 'Leche y tinta sobre cristal', wall: 'marea', walls: ['marea', 'cauce', 'burbujas', 'anillo', 'olas'], clock: 'grande', shape: 'suave', cols: { Agua: [198, 90, 66], Menta: [166, 62, 58], Coral: [12, 88, 70], Limón: [48, 92, 60] } },
    onix: { n: 'Ónix', d: 'Negro y champán', wall: 'brasa', walls: ['brasa', 'cepillado', 'ginebra', 'guilloche', 'liso'], clock: 'grande', shape: 'suave', cols: { Champán: [38, 34, 66], Acero: [210, 6, 74], 'Oro rosa': [16, 36, 68], Bronce: [27, 42, 52] } },
    orbita: { n: 'Vector', d: 'Futurista', wall: 'horizonte', walls: ['horizonte', 'liso', 'cepillado', 'relieve'], clock: 'cinta', shape: 'suave', cols: { Señal: [14, 92, 58], Blanco: [0, 0, 92], Cobalto: [222, 85, 66], Lima: [74, 72, 58] } },
    neon: { n: 'Esmalte', d: 'Lacado con reflejo', wall: 'soleil', walls: ['soleil', 'ginebra', 'liso'], clock: 'grande', shape: 'suave', cols: { 'Verde inglés': [156, 62, 16], Burdeos: [350, 62, 20], Cobalto: [222, 66, 24], Petróleo: [192, 62, 18], Tabaco: [24, 50, 20] } },
    cristal: { n: 'Porcelana', d: 'Claro y exacto', wall: 'nata', walls: ['nata', 'liso', 'cepillado', 'soleil'], clock: 'grande', shape: 'suave', cols: { Bermellón: [12, 84, 46], Tinta: [216, 52, 34], Pino: [158, 45, 28], Grafito: [210, 4, 25] } },
    bunker: { n: 'Búnker', d: 'Terminal retro', wall: 'tubo', walls: ['tubo', 'liso', 'relieve', 'guilloche'], clock: 'grande', shape: 'recto', cols: { Fósforo: [124, 48, 62], Ámbar: [36, 82, 58], Papel: [60, 10, 78] } },
    clasico: { n: 'Clásico', d: 'Colores planos', wall: 'capas', walls: ['capas', 'olas', 'sierra', 'arcos', 'placas', 'lunares', 'liso'], clock: 'grande', shape: 'suave', cols: { 'Rojo Volcán': [8, 75, 40], 'Azul Oscuro': [223, 65, 25], 'Verde Menta': [154, 47, 77], 'Rosa Pastel': [344, 71, 84], Titanio: [40, 5, 50], Nebulosa: [268, 45, 34], Mar: [192, 80, 24], Limón: [54, 88, 62], Carbón: [20, 6, 11] } },
    // los que tienen paisaje: sus fondos están en escenas.js
    cosmos: { n: 'Cosmos', d: 'Luz de estrella', wall: 'espacio', walls: ['espacio', 'galaxia', 'eclipse', 'perseidas', 'saturno'], clock: 'grande', shape: 'suave', cols: { Violeta: [268, 84, 66], Magenta: [318, 82, 64], Índigo: [232, 84, 68], Carmesí: [348, 82, 62] } },
    abismo: { n: 'Abisal', d: 'Bajo el agua', wall: 'marino', walls: ['marino', 'medusas', 'arrecife', 'burbujas', 'olas'], clock: 'grande', shape: 'redondo', cols: { Turquesa: [186, 86, 52], Laguna: [166, 74, 50], 'Mar abierto': [208, 88, 58], Alga: [142, 58, 50] } },
    alba: { n: 'Alba', d: 'Amanece en órbita', wall: 'limbo', walls: ['limbo', 'lunas', 'saturno', 'horizonte', 'eclipse'], clock: 'grande', shape: 'redondo', cols: { Tierra: [212, 92, 62], Marte: [16, 88, 60], Neptuno: [236, 84, 68], Esmeralda: [158, 70, 52] } },
    solar: { n: 'Sistema solar', d: 'Ocho planetas y tú', wall: 'solar', walls: ['solar', 'saturno', 'lunas', 'galaxia', 'limbo'], clock: 'grande', shape: 'redondo', cols: { Sol: [38, 96, 60], Naranja: [22, 94, 60], Limón: [54, 92, 60], Coral: [352, 86, 68] } },
    aurora: { n: 'Aurora', d: 'Luces del norte', wall: 'aurora', walls: ['aurora', 'cumbres', 'perseidas', 'bokeh', 'seda'], clock: 'grande', shape: 'suave', cols: { Verde: [150, 78, 56], Hielo: [186, 82, 62], Violeta: [276, 74, 68], Rosa: [326, 80, 66] } },
    nubes: { n: 'Nubes', d: 'Por encima de todo', wall: 'nubes', walls: ['nubes', 'ocaso', 'dunas', 'cumbres', 'seda'], clock: 'grande', shape: 'suave', cols: { Cielo: [210, 88, 60], Amanecer: [14, 88, 66], Lavanda: [262, 74, 70], Menta: [164, 58, 52] } }
  };
  const COL = TEMA.clasico.cols, OLD = { volcan: 'Rojo Volcán', azul: 'Azul Oscuro', menta: 'Verde Menta', rosa: 'Rosa Pastel', titanio: 'Titanio', nebulosa: 'Nebulosa' };
  const tema = t => TEMA[t] ? t : 'clasico';
  // Original es Armpal sin la piel de fieltro: mismos colores y mismas reglas, y piel.css no lo toca
  const fam = t => (t = tema(t)) === 'original' ? 'armpal' : t, clase = t => (t = tema(t)) === 'original' ? 't-original t-armpal' : 't-' + t;

  const claro = t => tema(t) === 'cristal' || tema(t) === 'liquido' || tema(t) === 'nubes';
  function clasico(c) {
    const h = c[0], s = c[1], l = c[2], A = [h + 14, Math.min(s, 80), 96], B = [h, Math.min(s, 60), 8], dark = con(A, c) > con(B, c), ink = dark ? A : B;
    // acerca el tono al fondo hasta que la letra tenga contraste de sobra
    const fit = (hh, ss, x) => { while (Math.abs(x - l) > 1 && con(ink, [hh, ss, x]) < 4) x += x > l ? -1 : 1; return [hh, ss, x]; };
    return { bg: c, hi: fit(h + 1, s * .92, dark ? l + 11 : l + (98 - l) * .45), lo: fit(h - 2, Math.min(100, s * (dark ? 1.1 : 1)), dark ? l - Math.max(5, l * .28) : l - 14), ink, acc: dark ? [h + 16, Math.min(s * 1.2, 95), 84] : B, on: dark ? [h, Math.min(s, 80), 13] : [h, Math.min(s, 80), 95], ac2: ink };
  }
  // los colores del tema como [tono, saturación, claridad]
  function raw(c, t) {
    const h = c[0], s = c[1]; let p; t = fam(t);
    if (t === 'clasico') p = clasico(c);
    else if (t === 'armpal') return { bg: [h, 0, 100], lo: [h, s * .75, 95], hi: [h, s * .8, 91], ink: [h, 25, 7], acc: c.slice(0, 2).concat(Math.max(60, Math.min(80, c[2]))), ac2: [h, 14, 38], on: [h, 25, 7] }; // blanco, su color y negro para las líneas
    else if (t === 'orbita') p = { bg: [h, 4, 6], lo: [h, 4, 10], hi: [h, 4, 19], ink: [h, 5, 93], acc: [h, s, 62], ac2: [h, 3, 56], on: [h, 10, 6] };
    else if (t === 'onix') p = { bg: [h, 7, 5], lo: [h, 8, 9], hi: [h, 9, 18], ink: [h, 12, 88], acc: [h, Math.min(s, 45), 66], ac2: [h, 10, 50], on: [h, 14, 7] };
    else if (t === 'bunker') p = { bg: [h, s * .35, 4.5], lo: [h, s * .35, 8], hi: [h, s * .4, 16], ink: [h, s, 68], acc: [h, s, 68], ac2: [h, s * .7, 44], on: [h, s * .5, 5] };
    else if (t === 'neon') p = { bg: [h, s, 15], lo: [h, s, 11], hi: [h, s * .8, 23], ink: [h, 14, 94], acc: [h, 14, 86], ac2: [h, s * .35, 60], on: [h, s, 10] };
    else if (t === 'liquido') p = { bg: [h, s * .6, 91], lo: [h, s * .65, 86], hi: [h, s * .75, 96], ink: [h, 45, 9], acc: [h + 4, s, 42], ac2: [h, 30, 34], on: [h, 40, 98] };
    else if (t === 'cosmos') p = { bg: [h, s * .55, 7], lo: [h, s * .55, 11], hi: [h + 8, s * .55, 21], ink: [h, 30, 95], acc: [h + 6, s, 77], ac2: [h, s * .3, 66], on: [h, 60, 9] };
    else if (t === 'abismo') p = { bg: [h + 12, s * .85, 10], lo: [h + 14, s * .85, 8], hi: [h + 6, s * .75, 20], ink: [h - 8, 45, 95], acc: [h - 10, s * .88, 68], ac2: [h, s * .36, 66], on: [h + 10, 80, 8] };
    else if (t === 'alba') p = { bg: [h + 8, s * .5, 6], lo: [h + 8, s * .5, 9], hi: [h + 4, s * .45, 19], ink: [h, 24, 95], acc: [h, s, 72], ac2: [h, s * .22, 65], on: [h, 60, 8] };
    else if (t === 'solar') p = { bg: [234, 42, 8], lo: [234, 40, 12], hi: [232, 34, 22], ink: [44, 45, 95], acc: [h, s, 64], ac2: [232, 20, 68], on: [h, 70, 9] };
    else if (t === 'aurora') p = { bg: [h + 52, 48, 8], lo: [h + 52, 46, 11], hi: [h + 46, 40, 20], ink: [h, 30, 95], acc: [h, s * .9, 69], ac2: [h + 30, 22, 66], on: [h + 20, 60, 8] };
    else if (t === 'nubes') p = { bg: [h, s * .75, 94], lo: [h, s * .7, 89], hi: [h, s * .8, 98], ink: [h + 6, 45, 14], acc: [h + 2, s, 46], ac2: [h, 24, 36], on: [h, 40, 99] };
    else p = { bg: [210, 5, 89], lo: [210, 5, 84], hi: [210, 8, 96], ink: [210, 10, 11], acc: [h, s, 46], ac2: [210, 4, 42], on: [h, 20, 98] };
    if (t !== 'clasico') { p.ink = reach(p.ink, p.hi, 5, claro(t) ? -1 : 1); p.acc = reach(p.acc, p.lo, 4.5, claro(t) ? -1 : 1); }
    return p;
  }
  function pal(c, t) {
    const p = raw(c, t), o = {}; for (const k in p) o[k] = css(p[k][0], p[k][1], p[k][2]);
    const f = k => p[k], K = tema(t) === 'clasico', L = claro(t);
    // hojas (panel, edición, avisos), botones llenos, iconos y tarjetas translúcidas
    o.sh = K ? o.ink : L ? o.hi : o.lo; o.si = K ? o.on : o.ink; o.fb = K ? o.bg : o.acc; o.fi = K ? o.ink : o.on; o.tile = K ? o.ink : o.lo; o.tico = K ? o.bg : o.acc;
    o.cd = K ? o.lo : L ? 'transparent' : css(f('lo')[0], f('lo')[1], f('lo')[2], .74);
    o.gl = css(f('acc')[0], f('acc')[1], f('acc')[2], .38); o.ed = css(f('ink')[0], f('ink')[1], f('ink')[2], L ? .2 : .2);
    o.tl = K ? o.lo : css(f('ink')[0], f('ink')[1], f('ink')[2], L ? .07 : .075); o.t2 = K ? css(f('ink')[0], f('ink')[1], f('ink')[2], .14) : css(f('ink')[0], f('ink')[1], f('ink')[2], L ? .1 : .11);
    // iconos (azul hondo del cromo, metal) y grupos: translúcidos y algo más oscuros que lo de detrás
    const Hu = f('acc')[0], Sa = f('acc')[1], g = fam(t); o.i1 = css(Hu + 8, Math.max(Sa * .9, g === 'armpal' ? 74 : 0), 40); o.o1 = css(Hu, Math.min(Sa, 60) + 6, 84); o.o2 = css(Hu, Math.min(Sa, 52), 66); o.o3 = css(Hu - 4, Math.min(Sa, 48), 44);
    o.grp = g === 'armpal' ? css(Hu + 6, 80, 28, .2) : g === 'liquido' ? 'rgba(255,255,255,.2)' : g === 'nubes' ? css(Hu, 60, 40, .14) : g === 'cristal' ? 'rgba(20,28,36,.15)' : g === 'neon' || g === 'clasico' ? 'rgba(0,0,0,.26)' : css(p.ink[0], p.ink[1], 80, .13);
    o.ag = css(c[0], c[1], c[2]); if (g === 'liquido') { o.tl = 'rgba(255,255,255,.26)'; o.t2 = 'rgba(255,255,255,.5)'; o.sh = css(c[0], c[1] * .6, 95, .72); }
    if (fam(t) === 'armpal') { const h = c[0], s = c[1]; o.sh = o.bg; o.tl = css(h, s * .85, 87); o.t2 = css(h, s * .9, 78); o.tico = o.ink; o.stp = css(h, s * .9, 80); o.som = css(h, s * .7, 40, .16); }
    // luz para las escenas: z0 lo más hondo … z5 el brillo; y1, y2 los vecinos, y3 el contraluz; zs la sombra y ze las estrellas. Con letra oscura, la escena es de día
    { const noche = p.ink[2] > 50, h = g === 'solar' ? 234 : c[0], s = g === 'solar' ? 62 : c[1] < 12 ? c[1] : Math.max(46, c[1]), H = (h + 720) % 360, cal = H < 70 || H > 330 ? 44 : H < 172 ? 352 : 28, Z = noche ? { z0: [h + 10, s * .7, 5], z1: [h + 8, s * .8, 12], z2: [h + 3, s * .85, 26], z3: [h - 3, s * .95, 48], z4: [h - 9, s, 73], z5: [h - 12, s * .8, 93], y1: [h + 52, s * .8, 46], y2: [h - 48, s * .8, 46], y3: g === 'solar' ? [c[0], c[1], 62] : [cal, Math.min(94, s + 6), 64], zs: [h + 12, s * .6, 2.5], ze: [h, 40, 97] } : { z0: [h, s * .75, 80], z1: [h, s * .75, 88], z2: [h, s * .8, 83], z3: [h, s * .85, 74], z4: [h - 6, s * .7, 94], z5: [h, 40, 99.5], y1: [h + 42, s * .7, 83], y2: [h - 42, s * .7, 85], y3: [cal, s * .85, 84], zs: [h + 6, s * .5, 48], ze: [h, 30, 100] }; for (const k in Z) o[k] = css(Z[k][0], Z[k][1], Z[k][2]); }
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
    const B = off ? [0, 0, 0] : back(w), t = fam(w.t), foto = w.wall === 'foto' && w.ph, dark = lum(B[0], B[1], B[2]) < .2, h = w.c[0], s = w.c[1];
    let r, body, line;
    if (name === 'fosforo' || name === 'auto' && t === 'bunker' && !foto) { const g = name === 'fosforo' ? [128, 90, 62] : raw(w.c, t).acc; const q = reach(g, dark ? B : [g[0], 60, 6], 4.5, 1), k = css(g[0], g[1] * .7, 6), z = css(q[0], q[1], q[2]); return { l: z, b: k, s: css(g[0], g[1] * .8, 15), r: css(g[0], g[1] * .8, 22), rb: k, rw: z, e: z, g: k, ring: dark ? q : [g[0], g[1] * .7, 6], back: B }; }
    if (name === 'hielo') r = [186, 92, 70]; else if (name === 'fuego') r = [18, 96, 60]; else if (name === 'oro') r = [43, 78, 58]; else if (name === 'chicle') r = [326, 92, 70]; else if (name === 'carbon') r = [220, 14, 62];
    else if (foto) r = [B[1] < 12 ? h : B[0] + 180, t === 'clasico' ? 88 : 48, 64]; // foto: el color opuesto al que más se repite
    else r = t === 'clasico' ? [s < 12 ? 186 : h + 180, 88, 68] : raw(w.c, t).acc.slice();
    const negro = t === 'armpal' && !off; if (!negro) r = reach(r, B, 3, dark ? 1 : -1); // en Armpal el contorno negro ya lo separa del fondo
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
  const all = '<rect x="-60" y="-60" width="760" height="480"', u = (id, k) => ' fill="url(#' + id + k + ')"', us = (id, k, w, o) => ' fill="none" stroke="url(#' + id + k + ')" stroke-width="' + w + '"' + (o ? ' opacity="' + o + '"' : '');
  const bl = (i, s) => '<defs><filter id="' + i + 'd" filterUnits="userSpaceOnUse" x="-160" y="-160" width="960" height="680"><feGaussianBlur stdDeviation="' + s + '"/></filter></defs>', bg = (i, x) => '<g filter="url(#' + i + 'd)">' + x + '</g>';
  const WALL = {
    // los del vídeo de los comentarios: con las tintas del tema, para que se lea lo de encima
    lava: i => bl(i, 7) + all + f('bg') + '/>' + bg(i, seq(7, k => '<path d="M-160 ' + (20 + k * 56) + seq(5, j => 'q100 ' + ((j + k) % 2 ? -1 : 1) * (46 + rnd(k * 7 + j) * 60).toFixed(0) + ' 200 0') + '" class="' + (k % 2 ? 'sv' : '') + '"' + st(k % 2 ? 'ag' : 'hi', 10 + k % 3 * 12) + '/>')),
    flores: () => all + f('bg') + '/>' + seq(5, y => seq(8, x => '<g transform="translate(' + (x * 96 + y % 2 * 48 - 16) + ' ' + (y * 88 + 6) + ')">' + seq(6, k => '<circle cx="' + (17 * Math.cos(k * 1.0472)).toFixed(1) + '" cy="' + (17 * Math.sin(k * 1.0472)).toFixed(1) + '" r="11.500" class="' + ((x + y) % 3 ? '' : 'sv') + '"' + f((x + y) % 3 ? 'hi' : 'ag') + '/>') + '<circle r="8" class="sv"' + f((x + y) % 3 ? 'ag' : 'bg') + '/></g>')),
    espacio: i => bl(i, 40) + all + f('bg') + '/>' + bg(i, '<ellipse cx="150" cy="110" rx="190" ry="90" transform="rotate(-24 150 110)" class="sv"' + f('ag') + '/><ellipse cx="520" cy="300" rx="180" ry="80" transform="rotate(-24 520 300)"' + f('hi') + '/>') + seq(130, k => '<circle cx="' + (rnd(k) * 640).toFixed(0) + '" cy="' + (rnd(k + 400) * 360).toFixed(0) + '" r="' + (.5 + Math.pow(rnd(k + 900), 5) * 2.6).toFixed(1) + '"' + f('acc', (.35 + rnd(k + 60) * .6).toFixed(2)) + '/>'),
    fresa: () => all + f('hi') + '/>' + seq(7, y => seq(12, x => '<ellipse cx="' + (x * 60 + y % 2 * 30) + '" cy="' + (y * 56 + 14) + '" rx="5" ry="9.500" transform="rotate(' + (12 - rnd(x * 9 + y) * 24).toFixed(0) + ' ' + (x * 60 + y % 2 * 30) + ' ' + (y * 56 + 14) + ')" class="sv"' + f('ag') + '/>')),
    // Armpal: la correa celeste cruzando el blanco, desenfocada
    bruma: i => bl(i, 32) + all + f('bg') + '/>' + bg(i, '<path d="M-160 420C120 300 260 330 420 190S640 20 820-20"' + st('ag', 150) + '/><path d="M-160 540C160 430 330 440 520 300S700 170 820 150"' + st('hi', 90) + '/>'),
    // Armpal: la correa cosida sobre la tela · Líquido: leche derramada. En relieve, ver taller.js
    pliegues: i => all + f('bg') + '/>' + (PalBase.muro ? PalBase.muro('pliegues', i) : ''),
    marea: i => all + f('bg') + '/>' + (PalBase.muro ? PalBase.muro('marea', i) : ''),
    // Ónix: metal al rojo muy lejos, en la oscuridad
    brasa: i => bl(i, 26) + all + f('bg') + '/>' + bg(i, '<path d="M250-160L760 420"' + st('ac2', 74) + ' opacity=".5"/><path d="M330-160L820 350"' + st('acc', 16) + ' opacity=".75"/><circle cx="40" cy="400" r="130"' + f('hi') + '/>'),
    // Vector: amanece detrás de un planeta
    horizonte: i => bl(i, 20) + all + f('bg') + '/>' + bg(i, '<ellipse cx="450" cy="640" rx="700" ry="446"' + f('acc', .85) + '/>') + '<ellipse cx="450" cy="655" rx="716" ry="446"' + f('bg') + '/><ellipse cx="450" cy="655" rx="716" ry="446"' + st('acc', 1.1) + ' opacity=".9"/>',
    // Porcelana: barniz blanco con el color asomando por debajo
    nata: i => bl(i, 44) + all + f('bg') + '/>' + bg(i, '<circle cx="80" cy="40" r="170"' + f('hi') + '/><circle cx="600" cy="330" r="150"' + f('acc', .5) + '/><circle cx="430" cy="400" r="120"' + f('hi') + '/><circle cx="610" cy="-20" r="110"' + f('hi') + '/>'),
    // Búnker: el resplandor de un tubo de rayos
    tubo: i => bl(i, 50) + all + f('bg') + '/>' + bg(i, '<ellipse cx="320" cy="180" rx="250" ry="105"' + f('ac2', .42) + '/>'),
    // Clásico: cartulinas unas encima de otras, cada una con su sombra
    capas: i => bl(i, 11) + all + f('bg') + '/><circle cx="545" cy="80" r="150"' + f('hi') + '/>' + [['M-20 205C130 120 260 300 420 210S600 90 680 130V400H-20z', 'hi', 1], ['M-20 270C120 200 260 350 430 270S600 190 680 220V400H-20z', 'lo', .55], ['M-20 330C160 260 300 390 460 325S620 270 680 290V400H-20z', 'lo', 1]].map(c => bg(i, '<path transform="translate(0-7)" d="' + c[0] + '" style="fill:#000" opacity=".34"/>') + '<path d="' + c[0] + '"' + f('bg') + '/><path d="' + c[0] + '"' + f(c[1], c[2]) + '/>').join(''),
    // el cauce: la corriente desenfocada, solo manchas de color que se funden
    cauce: i => { const c = (y, k) => 'M-160 ' + (y + 90) + 'C90 ' + (y + 150 * k) + ' 200 ' + (y + 190 * k) + ' 350 ' + (y + 40) + 'S560 ' + (y - 110) + ' 820 ' + (y - 60) + 'V560H-160z'; return '<defs><filter id="' + i + 'd" filterUnits="userSpaceOnUse" x="-160" y="-160" width="960" height="680"><feGaussianBlur stdDeviation="30"/></filter></defs>' + all + f('hi') + '/><g filter="url(#' + i + 'd)"><path d="' + c(190, 1) + '"' + f('ag') + '/><path d="' + c(262, .8) + '"' + f('hi') + '/><path d="' + c(318, .6) + '"' + f('ag') + '/><circle cx="566" cy="70" r="92"' + f('ag') + '/></g>'; },
    burbujas: () => all + f('bg') + '/>' + [[90, 60, 120], [330, 250, 170], [560, 40, 110], [600, 330, 90], [120, 340, 70], [420, 60, 46]].map((c, i) => '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"' + f(i % 2 ? 'ag' : 'hi') + '/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] * .62 + '"' + f(i % 2 ? 'hi' : 'ag', .8) + '/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] * .3 + '"' + st('ink', 2) + '/>').join(''),
    // el anillo de Pal, enorme, cruzando la pantalla: banda clara y una sola línea negra
    anillo: () => all + f('bg') + '/><g transform="rotate(-19 470 210)"><path fill-rule="evenodd" d="M-60 210a530 150 0 1 0 1060 0a530 150 0 1 0-1060 0zM40 200a430 104 0 1 0 860 0a430 104 0 1 0-860 0z"' + f('lo') + '/><ellipse cx="470" cy="210" rx="530" ry="150"' + st('ink', 1.2) + '/></g>',
    // el brazo: media pantalla de color, apagado
    correa: () => all + f('bg') + '/><path d="M-60 164H700V480H-60z"' + f('lo') + '/>',
    // cepillado en abanico: 300 cuñas; dos se llevan la luz y giran con el móvil (ver light())
    soleil: () => all + f('bg') + '/><g class="eje" transform="translate(165 100)">' + seq(300, k => { const a = k / 300 * Math.PI * 2, n = rnd(k), L = Math.pow(Math.abs(Math.cos(a - .9)), 6), o = L * (.3 + n * .12) + n * .02; return '<path transform="rotate(' + (k * 1.2) + ')" d="M0 0L-6.800-640H6.800z"' + f(L > .02 ? 'ac2' : 'hi', (L > .02 ? o : n * .16).toFixed(3)) + '/>'; }) + '</g>',
    // labrado a torno: elipses giradas sobre el centro de la esfera
    guilloche: () => all + f('bg') + '/><g class="eje" transform="translate(165 100)">' + seq(60, k => '<ellipse rx="620" ry="128" transform="rotate(' + k * 3 + ')"' + st('acc', .5, .21) + '/>') + '</g>',
    ginebra: i => '<defs>' + lin(i + 'g', stop(0, 'hi', .75), stop(.5, 'bg', 0) + stop(1, 'lo', .6), 'x1="0" y1="0" x2="1" y2="0"') + '</defs>' + all + f('bg') + '/><g transform="rotate(38 320 180)">' + seq(14, k => '<rect x="' + (-150 + k * 70) + '" y="-300" width="70" height="1000"' + u(i, 'g') + '/>') + '</g>',
    cepillado: () => all + f('bg') + '/>' + seq(125, k => '<path d="M-20 ' + (k * 3 + rnd(k) * 2).toFixed(1) + 'H660"' + st(k % 2 ? 'hi' : 'lo', (.4 + rnd(k + 5) * 1.2).toFixed(2), (.05 + rnd(k + 9) * .22).toFixed(2)) + '/>'),
    relieve: i => all + f('bg') + '/>' + [[520, 210, 13], [90, 330, 9]].map((c, q) => seq(c[2], k => { const z = .25 + k * .3; return '<path vector-effect="non-scaling-stroke" transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + z.toFixed(2) + ') rotate(' + k * 5 + ')" d="M-50-20C-40-66 22-60 46-32 74 0 40 50 0 48-44 48-62 24-50-20z"' + st('ac2', k % 4 ? .5 : 1, (.55 - k * .028).toFixed(2)) + '/>'; }) + '<path d="M' + (c[0] - 6) + ' ' + (c[1] + 5) + 'l6-11 6 11z"' + f('acc') + '/>').join(''),
    olas: () => '<circle cx="560" cy="150" r="230"' + f('hi') + '/><path d="M-20 250C140 170 300 330 660 190V380H-20Z"' + f('lo', .45) + '/><path d="M-20 320C180 250 360 370 660 270V380H-20Z"' + f('lo', .7) + '/>',
    sierra: () => '<circle cx="500" cy="110" r="52"' + f('acc') + '/><path d="M-10 260l130-110 90 60 140-130 300 200v110H-10z"' + f('hi') + '/><path d="M-10 320l180-110 120 70 110-60 250 110v60H-10z"' + f('lo', .6) + '/><path d="M-10 350l230-70 430 80v20H-10z"' + f('lo') + '/>',
    arcos: () => [330, 262, 194, 126, 58].map((r, i) => '<circle cx="640" cy="360" r="' + r * 1.4 + '"' + f(i % 2 ? 'bg' : i === 4 ? 'acc' : 'hi') + '/>').join(''),
    placas: () => '<path d="M380-20H660V220L250 130z"' + f('hi') + '/><path d="M-20 170L390 280 300 380H-20z"' + f('lo', .75) + '/><path d="M390 280L660 220V380H300z"' + f('lo', .4) + '/>',
    lunares: () => seq(4, y => seq(6, x => '<circle cx="' + (x * 122 + (y % 2) * 61 - 10) + '" cy="' + (y * 112 + 20) + '" r="' + (12 + ((x * 3 + y * 5) % 4) * 10) + '"' + f((x + y) % 3 ? 'hi' : 'lo', .8) + '/>')),
    liso: () => ''
  };
  const WN = { pliegues: 'Correa cosida', marea: 'Leche', bruma: 'Bruma', brasa: 'Brasa', horizonte: 'Horizonte', nata: 'Nata', tubo: 'Tubo', capas: 'Capas', cauce: 'Cauce', burbujas: 'Burbujas', anillo: 'Anillo', correa: 'Correa', soleil: 'Soleil', guilloche: 'Guilloché', ginebra: 'Ginebra', cepillado: 'Cepillado', relieve: 'Relieve', olas: 'Olas', sierra: 'Sierra', arcos: 'Arcos', placas: 'Placas', lunares: 'Lunares', liso: 'Liso', lava: 'Lava', flores: 'El de la abuela', espacio: 'Nebulosa', fresa: 'Fresa' };
  // La plantilla del Armpal: 18 medias columnas por 4 filas. k dice qué es: clock, pal, hot, dir, w:widget o a:app
  function plantilla(mias) {
    const fila = (L, x, y) => L.map((k, i) => ({ k: 'a:' + k, x: x + i * 2, y, w: 2, h: 1 })), m = (mias || []).slice(0, 12);
    const dos = m.concat(['wifi', 'bt', 'panel', 'edit', 'rec', 'agua', 'dia', 's:YouTube|https://m.youtube.com', 's:Wikipedia|https://es.wikipedia.org', 's:El tiempo|https://www.aemet.es', 's:Noticias|https://www.rtve.es/noticias', 'moon']).slice(0, 12);
    return [
      [{ k: 'clock', x: 0, y: 0, w: 7, h: 2 }, { k: 'w:nots', x: 7, y: 0, w: 6, h: 2 }, { k: 'w:bat', x: 13, y: 0, w: 3, h: 1 }, { k: 'pal', x: 16, y: 0, w: 2, h: 1 }, { k: 'hot', x: 13, y: 1, w: 5, h: 1, a: ['phone', 'msg', 'cam'] }]
        .concat(fila(['web', 'cloud', 'note', 'calc', 'time', 'torch', 'music', 'apps', 'set'], 0, 2), fila(['gal', 'mail', 'cont', 'maps', 'caln', 'alarm', 'store', 'down', 'sys'], 0, 3)),
      fila(['phone', 'web', 'apps'], 0, 0).concat([{ k: 'dir', n: 'Carpeta', x: 0, y: 1, w: 6, h: 3, a: ['cam', 'gal', 'music', 'msg', 'mail', 'cont', 'maps', 'caln', 'alarm', 'store', 'down'] }, { k: 'w:bat', x: 6, y: 0, w: 1, h: 2 }, { k: 'w:cal', x: 7, y: 0, w: 5, h: 2 }, { k: 'w:agua', x: 12, y: 0, w: 4, h: 2 }, { k: 'w:sw', x: 16, y: 0, w: 2, h: 1 }, { k: 'w:dia', x: 16, y: 1, w: 2, h: 1 }],
        fila(dos.slice(0, 6), 6, 2), fila(dos.slice(6), 6, 3))
    ];
  }
  const nuevo = t => { const T = TEMA[t]; return { n: T.n, t, c: T.cols[Object.keys(T.cols)[0]].slice(), wall: T.wall, clock: T.clock, shape: T.shape, pg: plantilla() }; };
  const W0 = () => ['armpal', 'orbita', 'neon', 'cristal', 'bunker'].map(nuevo);
  // los tres mundos con los que venía la v2, por si nadie los ha tocado
  const V2 = '8,75,40,olas|192,80,24,sierra|268,45,18,arcos';
  // PalOS es la pantalla de inicio: con lo guardado a medias tiene que arrancar igual. Lo que no se entiende se aparta en `palrota`
  function read() {
    let t = null; try { t = localStorage.getItem('palos1'); } catch (e) {}
    const K = () => { try { return window.Pal && window.Pal.kept() || ''; } catch (e) { return ''; } }; // copia de Android por si el almacén web se pierde
    if (!t) t = K(); else try { const x = JSON.parse(t); if (!x || typeof x !== 'object' || Array.isArray(x)) throw 0; } catch (e) { aparta(t); t = K(); }
    try { return pon(t); } catch (e) { aparta(t); return pon('{}'); }
  }
  const aparta = t => { try { localStorage.setItem('palrota', t); } catch (e) {} };
  // quita de los mundos lo que no se puede dibujar
  function cura(o) {
    if (!o.worlds) return; const n = x => typeof x === 'number' && isFinite(x), obj = x => x && typeof x === 'object' && !Array.isArray(x);
    let L = (Array.isArray(o.worlds) ? o.worlds : []).filter(obj); if (!L.length) { delete o.worlds; return; }
    if (o.v31) L.forEach(w => { const T = TEMA[tema(w.t)] || TEMA.armpal; if (!TEMA[tema(w.t)]) w.t = 'armpal'; if (!Array.isArray(w.c) || w.c.length < 3 || !w.c.every(n)) w.c = T.cols[Object.keys(T.cols)[0]].slice(); if (typeof w.n !== 'string') w.n = T.n; });
    L.forEach(w => { if (w.pg == null) return; const pasa = P => P.filter(i => obj(i) && typeof i.k === 'string' && n(i.x) && n(i.y) && n(i.w) && n(i.h)).map(i => { if (i.a || i.k === 'hot' || i.k === 'dir') i.a = (Array.isArray(i.a) ? i.a : []).filter(k => k && typeof k === 'string'); return i; }); w.pg = (Array.isArray(w.pg) ? w.pg : []).filter(Array.isArray).map(pasa); if (Array.isArray(w.up)) w.up = pasa(w.up); else delete w.up; });
    o.worlds = L;
  }
  function pon(t) {
    let o = {}; try { o = JSON.parse(t || '{}') || {}; } catch (e) {} if (typeof o !== 'object' || Array.isArray(o)) o = {}; cura(o);
    if (!o.worlds) { o.worlds = W0(); o.w = 0; if (OLD[o.c]) { const v = nuevo('clasico'); v.c = COL[OLD[o.c]].slice(); o.worlds.push(v); } } // quien venga de la v1 conserva su color
    else if (!o.v3) { // de la v2 a la 3: los mundos tuyos se quedan y se suman los temas nuevos
      if (o.worlds.map(w => w.c + ',' + w.wall).join('|') === V2) o.worlds = W0(); else { const n = o.worlds.length; o.worlds = o.worlds.concat(W0()).slice(0, 6); o.w = Math.min(n, 5); }
      o.pal = { m: 'pro', c: 'auto' };
    }
    // de la 3.0 a la 3.1: temas rehechos, con otros nombres, fondos y relojes
    const V3 = { orbita: 'Órbita', cristal: 'Cristal', neon: 'Neón' };
    if (!o.v31) { if (o.v3 && o.worlds.map(w => w.n + w.t).join() === 'Órbitaorbita,Ónixonix,Búnkerbunker,Cristalcristal,Neónneon') o.worlds = W0(); if (o.pal) o.pal.ropa = false; o.worlds.forEach(w => { const T = TEMA[w.t]; if (!T || w.t === 'clasico') return; if (w.n === V3[w.t]) w.n = T.n; w.c = T.cols[Object.keys(T.cols)[0]].slice(); w.clock = T.clock; if (w.wall !== 'foto') w.wall = T.wall; }); }
    o.v31 = 1; o.v3 = 1; o.worlds.forEach(w => { w.t = tema(w.t); });
    // de la 3.1 a la 4: el inicio pasa a ser una rejilla apaisada; las apps que tuvieras fijadas van a la página 2
    o.worlds.forEach(w => { if (Array.isArray(w.pg) && w.pg.length) return; w.pg = plantilla((w.apps || []).filter(k => k.slice(0, 2) === 'p:')); if (w.t !== 'clasico') { w.clock = TEMA[w.t].clock; w.shape = 'suave'; } if (w.clock === 'nada') w.clock = 'grande'; delete w.wid; delete w.apps; });
    // 4.1: Armpal es el de serie. El Ónix que venía puesto pasa a ser Armpal sin perder cómo lo tuvieras colocado
    if (!o.v41 && !o.worlds.some(w => w.t === 'armpal')) {
      const i = o.worlds.findIndex(w => w.t === 'onix' && w.n === 'Ónix' && w.wall !== 'foto' && w.c.join() === TEMA.onix.cols['Champán'].join()), T = nuevo('armpal');
      if (i >= 0) { Object.assign(o.worlds[i], { n: T.n, t: T.t, c: T.c, wall: T.wall }); o.w = i; } else if (o.worlds.length < 6) { o.worlds.push(T); o.w = o.worlds.length - 1; }
    }
    o.v41 = 1;
    // 8: el mundo de cristal líquido se añade al final (las fotos van por número de mundo)
    if (!o.v8) { if (!o.worlds.some(w => w.t === 'liquido')) o.worlds.push(nuevo('liquido')); o.v8 = 1; }
    // 9.5: el de serie es Armpal. La 8 dejaba puesto Líquido sin preguntar: a quien siga con él se le devuelve, una sola vez
    if (!o.v95) { const i = o.worlds.findIndex(w => w.t === 'armpal'), a = o.worlds[o.w]; if (i >= 0 && a && a.t === 'liquido') o.w = i; o.v95 = 1; }
    // 8.2: cada tema estrena fondo; solo cambia quien llevaba el que venía puesto
    if (!o.v82) { const A = { armpal: 'correa', onix: 'cepillado', orbita: 'liso', cristal: 'liso', bunker: 'liso', clasico: 'olas' }; o.worlds.forEach(w => { if (A[w.t] && w.wall === A[w.t]) w.wall = TEMA[w.t].wall; }); o.v82 = 1; }
    // 10: Armpal y Líquido estrenan fondo en relieve; solo cambia quien llevaba el que venía puesto
    if (!o.v10) { const A = { armpal: 'bruma', liquido: 'cauce' }; o.worlds.forEach(w => { if (A[w.t] && w.wall === A[w.t]) w.wall = TEMA[w.t].wall; }); o.v10 = 1; }
    if (!o.worlds[o.w]) o.w = 0;
    return o;
  }
  return { ico, esc, TEMA, SKIN, WALL, WN, pal, raw, vars, paint, skin, con, read, tema, fam, clase, plantilla };
})();
