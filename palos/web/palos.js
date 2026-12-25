// PalOS v3. La misma interfaz corre en la web (demo) y dentro del launcher
// Android, que expone `window.Pal` con los datos y controles de verdad.
{
const N = window.Pal || null, PANEL = location.hash === '#panel', SOLO = location.hash === '#aod';
const $ = id => document.getElementById(id), q = s => document.querySelector(s);
const { ico, esc, TEMA, SKIN, WALL, WN } = PalBase;
const two = n => String(n).padStart(2, '0');

// ------------------------------------------------------------ estado
const S = { left: false, y: 34, aod: true, notes: [], sw: { run: 0, acc: 0 }, agua: { d: '', n: 0 }, dia: { n: '', d: '' }, pan: { vol: true, mundos: true, info: true, nots: true }, wrist: 'no', pal: { m: 'pro', c: 'auto', ropa: false }, brillo: true, aodw: ['pal', 'bat', 'nots'], off: false, w: 0, worlds: [] };
const M = () => S.worlds[S.w];
function load() { Object.assign(S, PalBase.read()); }
let syncT;
function save(quiet) { try { localStorage.setItem('palos1', JSON.stringify(S)); } catch (e) { toast('No queda sitio para guardar'); } if (N) { N.keep(JSON.stringify(S)); N.edge(S.left, S.y); N.wrist(S.wrist); N.screenOff(S.off); if (!quiet && !PANEL && cl.on) { clearTimeout(syncT); syncT = setTimeout(() => N.cloud('backup', backup()), 4000); } } }
const backup = () => JSON.stringify(Object.assign({}, S, { sw: { run: 0, acc: 0 } }));
let webBat = null, demoVol = 60, lamp = false;
if (!N && navigator.getBattery) navigator.getBattery().then(b => { webBat = b; b.onlevelchange = b.onchargingchange = tick; tick(); }).catch(() => {});
function status() {
  if (N) try { return JSON.parse(N.status()); } catch (e) {}
  return { demo: true, bat: webBat ? Math.round(webBat.level * 100) : 76, chg: webBat ? webBat.charging : false, temp: 31, net: navigator.onLine ? 'WiFi' : 'Sin red', sig: 4, ram: '1,1 de 3 GB', disk: '18 de 32 GB', model: 'Armpal Base', vol: demoVol, torch: lamp,
    nots: [{ a: 'Mensajes', t: 'Lucía', x: '¿Quedamos a las ocho?' }, { a: 'Calendario', t: 'Dentista', x: 'Mañana a las 10:30' }], notOk: true, overOk: true };
}
let st = status(), toastT;
function toast(t) { q('#toast span').textContent = t; $('toast').style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => $('toast').style.opacity = 0, 2200); }

// ------------------------------------------------------------ pintar
const sig = () => st.net + (st.sig != null && st.net !== 'Sin red' ? ' · ' + ['muy floja', 'floja', 'normal', 'buena', 'a tope'][Math.max(0, Math.min(4, st.sig))] : '');
const swMs = () => S.sw.acc + (S.sw.run ? Date.now() - S.sw.run : 0);
const fmt = ms => { const s = ms / 1000 | 0; return (s >= 3600 ? (s / 3600 | 0) + ':' + two((s / 60 | 0) % 60) : two(s / 60 | 0)) + ':' + two(s % 60); };
function put(el, h) { if (el._h !== h) { el._h = h; el.innerHTML = h; } }
function tick() {
  st = status(); const d = new Date(), h = two(d.getHours()), m = two(d.getMinutes());
  const day = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }), bt = st.bat + ' %' + (st.chg ? ', cargando' : '');
  $('ph').children[0].textContent = h + ':' + m; $('ph').children[1].textContent = d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
  if (!PANEL) {
    $('st').textContent = st.net + ' · ' + st.bat + ' %'; const k = M().clock, ck = $('clock');
    const dib = DIAL[k]; ck.className = dib ? 'dib ' + k : k; ck.children[0].hidden = k === 'nada';
    if (dib) dial(ck.children[2], k, d, 0, h, m); else { ck.children[2]._k = ck.children[2].innerHTML = ''; ck.children[0].textContent = k === 'doble' ? h + '\n' + m : k === 'letras' ? words(d.getHours(), d.getMinutes()) : h + ':' + m; }
    put(ck.children[1], '<em>' + h + ':' + m + '</em>' + esc(day));
    put($('wid'), M().wid.map((id, i) => { const w = WID[id]; return w ? '<button class="' + (w.two ? 'two ' : '') + (w.c || '') + (id === 'pal' && dib ? ' lin' : '') + '" data-w="' + id + '" data-go="' + (w.go || '') + '">' + (id === 'pal' && dib ? '<span>' + esc(mood()[1]) + '</span>' : w.h()) + (editing ? '<span class="mv" data-rm="' + i + '" role="button" aria-label="Quitar">' + ico('x') + '</span>' + (i ? '<span class="mv" data-up="' + i + '" role="button" aria-label="Subir">' + ico('more') + '</span>' : '') : '') + '</button>' : ''; }).join(''));
    if (!$('aod').hidden) aod(d, h, m, day);
  }
  if (!PANEL) eje();
  if (open || PANEL) paintPanel(bt);
}
// el labrado y el reflejo nacen justo donde giran las agujas
function eje() {
  const g = q('#wall .eje'), e = q('#dial .esf'); if (!g) return; const o = $('sky').getBoundingClientRect(), r = e && e.offsetWidth ? e.getBoundingClientRect() : { top: o.top + o.height * .1, height: o.height * .44 }, k = Math.max(o.width / 390, o.height / 800), y = r.top + r.height / 2 - o.top, v = Math.round((y - (o.height - 800 * k) / 2) / k * 10) / 10;
  if (g._y !== v && o.height) { g._y = v; g.setAttribute('transform', 'translate(195 ' + v + ')'); $('wall').style.transformOrigin = '50% ' + y + 'px'; }
}
// ------------------------------------------------------------ relojes dibujados
const pt = (r, a) => (Math.sin(a) * r).toFixed(2) + ' ' + (-Math.cos(a) * r).toFixed(2), TAU = Math.PI * 2, arc = (r, k) => '<circle r="' + r + '" pathLength="100" stroke-dasharray="' + Math.max(.01, Math.min(100, k * 100)).toFixed(1) + ' 200" transform="rotate(-90)"';
const cs = (v, w, o) => ' style="fill:none;stroke:var(--' + v + ');stroke-width:' + w + ';stroke-linecap:round' + (o ? ';opacity:' + o : '') + '"', cf = v => ' style="fill:var(--' + v + ')"';
const line = (a, r0, r1, w, v, o) => '<path d="M0-' + r0 + 'V-' + r1 + '" transform="rotate(' + a + ')" style="stroke:var(--' + (v || 'ink') + ');stroke-width:' + w + (o ? ';opacity:' + o : '') + '"/>';
const ticks = (n, skip, g) => { let s = ''; for (let i = 0; i < n; i++) if (i % skip) s += g(i * 360 / n); return s; };
const txt = (x, y, t, s, v, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" style="fill:var(--' + (v || 'ink') + ');font:' + (w || 400) + ' ' + s + 'px var(--disp)">' + t + '</text>';
const fecha = (d, x, y) => '<rect x="' + (x - 9) + '" y="' + (y - 7) + '" width="18" height="14" rx="1" style="fill:var(--lo);stroke:var(--ac2);stroke-width:.4"/>' + txt(x, y + 3.6, d.getDate(), 10);
// ventana de las 6: donde un reloj caro lleva la luna, aquí va Pal
const luna = '<circle cy="47" r="25" style="fill:var(--lo);stroke:var(--ac2);stroke-width:.5"/>';
const hands = (d, off, hr, mn, sec) => { const s = d.getSeconds() * 6, m = d.getMinutes() * 6 + s / 60, h = d.getHours() % 12 * 30 + m / 12, H = hr(h) + mn(m); return (off ? '' : '<g transform="translate(1.200 2.200)" style="opacity:.3;--ink:#000;--acc:#000;--on:#000;--ac2:#000">' + H + '</g>') + H + (off ? '' : sec(s)); };
const rot = (a, i) => '<g transform="rotate(' + a.toFixed(1) + ')">' + i + '</g>';
const horas = (skip, g) => { let s = ''; for (let i = 0; i < 12; i++) if (skip.indexOf(i) < 0) s += g(i); return s; };
// Cada esfera: s() lo que no se mueve, m() lo que sí. Se pintan aparte para no rehacer la esfera cada segundo.
const DIAL = {
  esfera: { // Ónix: índices aplicados, reserva de marcha a las 9 (la batería), fecha a las 3
    s: (d, P) => { let r = ''; for (let i = 0; i <= 10; i++) r += '<path d="M0-15V-' + (i % 5 ? 16.5 : 18) + '" transform="translate(-47 0) rotate(' + (-120 + i * 24) + ')" style="stroke:var(--ac2);stroke-width:.6"/>'; const n = -120 + st.bat * 2.4;
      return ticks(240, 4, a => line(a, 96, 97.5, .3, 'ac2', .7)) + ticks(60, 5, a => line(a, 94.5, 97.5, .5, 'ink', .75)) + horas([0, 3, 9].concat(P ? [6] : []), i => rot(i * 30, '<path d="M-1.700-92h3.400v20h-3.400z"' + cf('acc') + '/><path d="M0-92h1.700v20H0z" style="fill:#000;opacity:.28"/>')) + '<path d="M-4.700-92h3.400v20h-3.400zM1.300-92h3.400v20H1.300z"' + cf('acc') + '/><path d="M-3-92h1.700v20H-3zM3-92h1.700v20H3z" style="fill:#000;opacity:.28"/>' +
        '<path d="M-92 0h12" style="stroke:var(--acc);stroke-width:3.400"/>' + txt(0, -44, 'PalOS', 9.5, 'ink', 500) + r + '<g transform="translate(-47 0) rotate(' + n + ')"><path d="M-.9 3L0-14 .9 3z"' + cf('acc') + '/></g>' + txt(-47, 14, st.bat, 7.5, 'ink') + fecha(d, 78, 0) + (P ? luna : ''); },
    m: (d, off) => hands(d, off, a => rot(a, '<path d="M0 9L-4.200 0 0-52z"' + cf('acc') + '/><path d="M0 9L4.200 0 0-52z"' + cf('ink') + '/>'), a => rot(a, '<path d="M0 10L-3.200 0 0-86z"' + cf('acc') + '/><path d="M0 10L3.200 0 0-86z"' + cf('ink') + '/>'), a => rot(a, '<path d="M0 22V-92" style="stroke:var(--acc);stroke-width:.7"/>')) + '<circle r="3"' + cf('acc') + '/><circle r="1"' + cf('on') + '/>' },
  baston: { // Esmalte: casi nada, para que mande el reflejo
    s: (d, P) => horas(P ? [0, 6] : [0], i => line(i * 30, 95, i % 3 ? 82 : 76, .9)) + '<path d="M-1.500-95V-76M1.500-95V-76" style="stroke:var(--ink);stroke-width:.9"/>' + txt(0, -46, 'PalOS', 9, 'ink', 400) + (P ? luna : ''),
    m: (d, off) => hands(d, off, a => rot(a, '<path d="M-1 0C-1-8-3.800-22 0-54 3.800-22 1-8 1 0z"' + cf('ink') + '/>'), a => rot(a, '<path d="M-1 0C-1-12-3.200-40 0-88 3.200-40 1-12 1 0z"' + cf('ink') + '/>'), a => rot(a, '<path d="M0 18V-90" style="stroke:var(--ink);stroke-width:.45"/>')) + '<circle r="2.600"' + cf('ink') + '/>' },
  bauhaus: { // Porcelana: números, agujas negras y un solo color en el segundero
    s: (d, P) => ticks(60, 5, a => line(a, 93, 97, .5)) + horas([], i => line(i * 30, 89, 97, 1.3)) + horas(P ? [3, 6] : [3], i => { const a = i * Math.PI / 6; return txt((Math.sin(a) * 76).toFixed(1), (-Math.cos(a) * 76 + 5.2).toFixed(1), i || 12, 15, 'ink', 400); }) + txt(0, -38, 'PalOS', 8, 'ink', 500) + txt(74, 4.6, d.getDate(), 13, 'acc', 600) + (P ? luna : ''),
    m: (d, off) => hands(d, off, a => rot(a, '<path d="M0 12V-48" style="stroke:var(--ink);stroke-width:4.600"/>'), a => rot(a, '<path d="M0 12V-84" style="stroke:var(--ink);stroke-width:2.800"/>'), a => rot(a, '<path d="M0 24V-88" style="stroke:var(--acc);stroke-width:1"/><circle r="4"' + cf('acc') + '/>')) },
  cinta: { // Vector: los minutos pasan por delante de una marca fija
    box: '-100 -78 200 156',
    s: (d, P, h, m) => '<text x="-101" y="-16" class="disp" textLength="202" lengthAdjust="spacingAndGlyphs" style="fill:var(--ink);font:300 62px var(--font);font-stretch:125%">' + h + ':' + m + '</text>',
    m: (d, off) => { const c = d.getMinutes() + (off ? 0 : d.getSeconds() / 60), k = 6.5; let t = ''; for (let i = Math.ceil(c - 16); i <= c + 16; i++) { const x = ((i - c) * k).toFixed(2), M = (i + 60) % 60, b = M % 5 === 0; t += '<path d="M' + x + ' 10v' + (b ? 14 : 7) + '" style="stroke:var(--ink);stroke-width:' + (b ? .8 : .5) + ';opacity:' + (b ? 1 : .5) + '"/>' + (b ? '<text x="' + x + '" y="33" text-anchor="middle" style="fill:var(--ac2);font:400 7.500px var(--font)">' + two(M) + '</text>' : ''); } return t + '<path d="M0 3V24" style="stroke:var(--acc);stroke-width:1.800"/>'; } },
  terminal: { // Búnker: todo es texto
    html: (d, h, m) => { const n = Math.round(st.bat / 10); return '<div class="term"><b>' + h + ':' + m + '</b>' + [['fecha', d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })], ['carga', '[' + '##########'.slice(0, n) + '..........'.slice(n) + '] ' + st.bat], ['red', st.net], ['temp', st.temp + ' °C'], ['avisos', st.nots.length]].map(r => '<span><i>' + r[0] + '</i>' + esc(r[1]) + '</span>').join('') + '</div>'; } }
};
// monta la esfera en su sitio; solo se rehace la capa que cambia
function dial(el, k, d, off, h, m, W) {
  const D = DIAL[k], P = off ? S.aodw.includes('pal') : (W || M()).wid.includes('pal'), box = D.box || '-100 -100 200 200';
  if (el._k !== k + !!off) { el._k = k + !!off; el.innerHTML = '<div class="esf ' + k + '"><div></div><div class="lu"></div><div></div></div>'; }
  const L = el.firstChild.children, sv = x => '<svg viewBox="' + box + '" aria-hidden="true">' + x + '</svg>';
  if (D.html) put(L[0], D.html(d, h, m)); else { put(L[0], sv(D.s(d, P, h, m))); put(L[2], sv(D.m(d, off))); }
  put(L[1], P ? '<span data-go="' + (off ? '' : 'pal') + '">' + face(off ? 'sueño' : mood()[0], null, off ? 'z' : 'd', W, off) + '</span>' : '');
}
// ------------------------------------------------------------ pantalla apagada
const aw = (a, b, g, two) => '<span class="' + (two ? 'two' : '') + '">' + (g || '') + '<span><b>' + b + '</b>' + a + '</span></span>';
const AODW = {
  pal: { n: 'Pal dormido', d: 'En su ventana de la esfera' },
  bat: { n: 'Batería', d: 'Lo que queda', h: () => aw(st.chg ? 'Cargando' : 'Batería', st.bat + ' %', '') },
  nots: { n: 'Avisos', d: 'Cuántos y de qué app, nunca el texto', h: () => aw(st.nots.length ? esc(st.nots.map(n => n.a).filter((x, i, l) => l.indexOf(x) === i).slice(0, 2).join(', ')) : 'Todo al día', st.nots.length + (st.nots.length === 1 ? ' aviso' : ' avisos'), '') },
  sw: { n: 'Cronómetro', d: 'Sigue contando a la vista', h: () => aw('Cronómetro', fmt(swMs()).replace(/:\d\d$/, S.sw.run ? ' min' : '$&'), '') },
  agua: { n: 'Agua', d: 'Los vasos de hoy', h: () => { const n = S.agua.d === today() ? S.agua.n : 0; return aw('Agua', n + ' de 8', ''); } },
  dia: { n: 'Cuenta atrás', d: 'Los días que faltan', h: () => { const n = daysTo(); return aw(esc(S.dia.n || 'Cuenta atrás'), n == null ? 'Sin fecha' : n > 0 ? n + (n === 1 ? ' día' : ' días') : n ? 'Ya pasó' : 'Es hoy', ''); } },
  note: { n: 'Última nota', d: 'La puede leer cualquiera que mire', h: () => aw('Nota', esc(S.notes.length ? S.notes[0].t.slice(0, 40) : 'Sin notas'), '', 1) },
  cal: { n: 'Calendario', d: 'El mes entero', h: () => '<span class="two">' + month() + '</span>' }
};
function aod(d, h, m, day) {
  const E = $('aod'), p = PalBase.raw(M().c, M().t), k = PalBase.tema(M().t) === 'cristal' ? [p.acc[0], Math.max(p.acc[1], 30), 78] : PalBase.tema(M().t) === 'clasico' ? [p.acc[0], 45, 82] : p.acc, c = (l, s) => 'hsl(' + Math.round(k[0]) + ',' + Math.round(s) + '%,' + l + '%)';
  // sobre negro puro; en AMOLED solo se encienden estas líneas
  [['--aa', c(Math.max(64, Math.min(80, k[2])), k[1])], ['--ai', c(84, Math.min(k[1], 6))], ['--al', c(26, k[1] * .5)], ['--al2', c(42, k[1] * .4)]].forEach(v => E.style.setProperty(v[0], v[1]));
  const k2 = M().clock, z = new Date(d), B = E.firstChild; z.setSeconds(0);
  if (!B.firstChild) B.innerHTML = '<div class="hr"></div><span class="dt"></span><div class="ws"></div>';
  if (DIAL[k2]) dial(B.children[0], k2, z, 1, h, m); else { B.children[0]._k = ''; const t = '<div class="nm">' + h + '\n' + m + '</div>'; if (B.children[0].innerHTML !== t) B.children[0].innerHTML = t; }
  put(B.children[1], k2 === 'terminal' ? '' : esc(day)); put(B.children[2], S.aodw.filter(k => AODW[k] && AODW[k].h).map(k => AODW[k].h()).join(''));
  E.firstChild.style.transform = 'translate(' + (d.getMinutes() % 5 * 4 - 8) + 'px,' + d.getMinutes() % 7 * 6 + 'px)'; // que no se queme la pantalla
}
// la hora, dicha como la dirías tú
function words(h, m) {
  const H = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'], X = { 5: 'cinco', 10: 'diez', 15: 'cuarto', 20: 'veinte', 25: 'veinticinco', 30: 'media' };
  let r = Math.round(m / 5) * 5; if (r > 30) h++; if (r === 60) r = 0; const n = H[h % 12];
  return (n === 'una' ? 'Es la una' : 'Son las ' + n) + (r === 0 ? (Math.abs(m - (m > 30 ? 60 : 0)) ? ' más o menos' : ' en punto') : r <= 30 ? ' y ' + X[r] : ' menos ' + X[60 - r]);
}
// ------------------------------------------------------------ Pal, la carita
let happy = 0, poke = 0;
function mood() {
  const h = new Date().getHours();
  if (Date.now() < happy) return ['feliz', ['¡Jajaja, para!', 'Hola, colega', 'Otra vez, otra vez', 'Aquí me tienes'][poke % 4]];
  if (st.chg && st.bat >= 100) return ['feliz', 'Estoy lleno, desenchufa'];
  if (st.chg) return ['comer', 'Ñam, electricidad'];
  if (st.temp >= 41) return ['calor', 'Qué calor, dame un respiro'];
  if (st.bat <= 15) return ['triste', 'Tengo hambre, ponme a cargar'];
  if (st.net === 'Sin red') return ['serio', 'No hay red por aquí'];
  if (st.nots.length > 4) return ['susto', 'Tienes ' + st.nots.length + ' avisos sin ver'];
  if (h >= 23 || h < 7) return ['sueño', 'Es tarde, ¿no duermes?'];
  return ['bien', st.nots.length ? 'Te ha escrito ' + (st.nots[0].t || st.nots[0].a) : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'];
}
// Avanzado: el planeta. Anillo por detrás, cuerpo, cara y medio anillo por delante.
function planet(m, id, W, off) {
  W = W || M(); const K = PalBase.skin(S.pal.c, W, off), T = PalBase.tema(W.t), ropa = S.pal.ropa === true; id = 'pb' + (id || '');
  const css = ['l', 'b', 's', 'r', 'rb', 'rw', 'e', 'g'].map(k => '--' + k + ':' + K[k]).join(';');
  // cada tema lo viste a su manera
  const R = !ropa ? '' : { onix: '<path class="pa" d="M52 27L46 4 62 14 73-3 85 13 101 2 97 26Q74 17 52 27z" transform="rotate(-5 77 20)"/>', orbita: '<path class="pc" style="stroke-width:4" d="M66 23L58 6"/><circle class="pa" cx="57" cy="4" r="6"/>', neon: '<path class="pc" d="M36 56A42 42 0 0 1 117 50"/><path class="pq" d="M36 56A42 42 0 0 1 117 50"/><rect class="pa" x="26" y="50" width="15" height="26" rx="7"/><rect class="pa" x="113" y="44" width="15" height="26" rx="7"/>', bunker: '<path class="pa" d="M39 44Q46 18 77 18T115 44Q77 32 39 44z"/><circle class="pa" cx="77" cy="27" r="7" style="fill:var(--rw)"/>', cristal: '<circle cx="77" cy="62" r="56" style="fill:rgba(255,255,255,.2);stroke:#fff;stroke-width:2.500"/><path d="M36 42Q46 22 68 15" style="fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round"/>' }[T] || '';
  const n = m === 'calor' || m === 'serio' ? 4 : m === 'susto' ? 11 : 9.5, w = m === 'susto' ? 6.5 : 5;
  const eye = x => '<ellipse class="pe" cx="' + x + '" cy="0" rx="' + w + '" ry="' + n + '"/>' + (n > 5 ? '<ellipse class="pg" cx="' + (x + 1.4) + '" cy="-4" rx="1.700" ry="2.600"/>' : '');
  const eyes = m === 'feliz' || m === 'comer' ? '<path class="pl" d="M-18 3q6-11 12 0M8 3q6-11 12 0"/>' : m === 'sueño' ? '<path class="pl" d="M-18 0q6 6 12 0M8 0q6 6 12 0"/>' : '<g class="look"><g class="eyes">' + eye(-11) + eye(13) + '</g></g>';
  const mouth = { feliz: '<path class="pm" d="M-11 14h25a12.500 12.500 0 0 1-25 0z"/>', comer: '<ellipse class="pm" cx="1" cy="19" rx="6.500" ry="6"/>', triste: '<path class="pl" d="M-9 23q10-10 20 0"/>', susto: '<circle class="pm" cx="1" cy="20" r="4.500"/>', serio: '<path class="pl" d="M-7 18h16"/>', calor: '<path class="pl" d="M-9 18q5-6 10 0t10 0"/>', 'sueño': '<path class="pl" d="M-3 17h8"/>', bien: '<path class="pl" d="M-14 13q15 15 30 0"/>' }[m];
  const star = T !== 'clasico' ? '' : m === 'sueño' ? '<path class="pz" d="M126 10h13l-13 15h13M144 1h8l-8 9h8"/>' : '<path class="ps" d="M136 6q2 13 15 15-13 2-15 15-2-13-15-15 13-2 15-15z"/>';
  return '<svg class="face pro ' + 'm-' + (m === 'sueño' ? 'zzz' : m) + '" viewBox="0 0 160 ' + (T === 'clasico' ? '124' : '128') + '" style="' + css + '" aria-hidden="true"><defs><radialGradient id="' + id + '" cx=".36" cy=".28" r=".85"><stop offset="0" style="stop-color:var(--b)"/><stop offset=".55" style="stop-color:var(--b)"/><stop offset="1" style="stop-color:' + (m === 'calor' ? '#ff9d86' : T === 'clasico' ? 'var(--s)' : 'var(--b)') + '"/></radialGradient></defs>' + star + '<g class="flo"><path class="pr" fill-rule="evenodd" transform="translate(77 77) rotate(-19)" d="M-73 0a73 20 0 1 0 146 0a73 20 0 1 0-146 0zM-58-1a58 11 0 1 0 116 0a58 11 0 1 0-116 0z"/>' +
    '<circle class="pb" cx="77" cy="64" r="42" fill="url(#' + id + ')"/><path class="pd" d="M39.500 49A40.500 40.500 0 0 0 98 98.700A47 47 0 0 1 39.500 49z"/><path class="ph" d="M47 45Q53 34 64 30"/>' + (T !== 'cristal' ? R : '') + '<g transform="translate(76 51) rotate(6) scale(.94)">' + eyes + mouth + '</g>' +
    '<g transform="translate(77 77) rotate(-19)"><path class="pf" d="M-73 0A73 20 0 0 0 73 0L58-1A58 11 0 0 1-58-1z"/><path class="po" d="M-73 0A73 20 0 0 0 73 0M-58-1A58 11 0 0 0 58-1"/><path class="pw" d="M-66 4Q-54 14-30 15.500M46 11q12-3 18-8"/></g>' + (T === 'cristal' ? R : '') + '</g></svg>';
}
function face(m, kind, id, w, off) {
  if ((kind || S.pal.m) === 'pro') return planet(m, id, w, off);
  const arc = '<path class="m" d="M28 38q10-16 20 0M72 38q10-16 20 0"/>', shut = '<path class="m" d="M28 36q10 8 20 0M72 36q10 8 20 0"/>', r = m === 'susto' ? 13 : 10;
  const eyes = m === 'feliz' || m === 'comer' ? arc : m === 'sueño' ? shut : '<g class="look"><g class="eyes"><ellipse class="e" cx="38" cy="34" rx="' + r + '" ry="' + (m === 'calor' || m === 'serio' ? 5 : r + 4) + '"/><ellipse class="e" cx="82" cy="34" rx="' + r + '" ry="' + (m === 'calor' || m === 'serio' ? 5 : r + 4) + '"/></g></g>';
  const mouth = { feliz: '<path class="e" d="M44 56h32a16 16 0 0 1-32 0z"/>', comer: '<ellipse class="e" cx="60" cy="62" rx="9" ry="8"/>', triste: '<path class="m" d="M48 68q12-12 24 0"/>', susto: '<circle class="e" cx="60" cy="66" r="7"/>', serio: '<path class="m" d="M50 64h20"/>', calor: '<path class="m" d="M46 62q7-8 14 0t14 0"/>', 'sueño': '<path class="m" d="M54 62h12"/>', bien: '<path class="m" d="M46 60q14 13 28 0"/>' }[m];
  return '<svg class="face" viewBox="0 0 120 84" aria-hidden="true">' + eyes + mouth + '</svg>';
}
document.addEventListener('pointermove', e => { const g = q('#wid .look'); if (!g) return; const r = g.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, l = Math.max(60, Math.sqrt(x * x + y * y)); g.setAttribute('transform', 'translate(' + x / l * 9 + ',' + y / l * 7 + ')'); });
// ------------------------------------------------------------ widgets
function month() { const d = new Date(), y = d.getFullYear(), m = d.getMonth(), o = (new Date(y, m, 1).getDay() + 6) % 7, L = new Date(y, m + 1, 0).getDate(); let s = ''; for (let i = 0; i < 7; i++) s += '<b>' + 'LMXJVSD'[i] + '</b>'; for (let i = 0; i < o; i++) s += '<span></span>'; for (let i = 1; i <= L; i++) s += i === d.getDate() ? '<u>' + i + '</u>' : '<span>' + i + '</span>'; return '<span class="cal">' + s + '</span>'; }
function daysTo() { if (!S.dia.d) return null; const a = S.dia.d.split('-'), d = new Date(); return Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
const card = (a, b, c) => '<small>' + a + '</small><strong>' + b + '</strong><small>' + c + '</small>', today = () => new Date().toDateString();
const WID = {
  pal: { n: 'Pal', d: 'Tu colega. Tócale la cara', two: 1, c: 'pal', go: 'pal', h: () => { const m = mood(); return face(m[0]) + '<span><strong>' + esc(m[1]) + '</strong></span>'; } },
  bat: { n: 'Batería', d: 'Carga y temperatura', go: 'panel', h: () => card('Batería', st.bat + ' %', st.chg ? 'Cargando' : st.temp + ' °C') },
  note: { n: 'Notas', d: 'La última que escribiste', c: 'n', go: 'note', h: () => '<small>Notas</small><strong>' + esc(S.notes.length ? S.notes[0].t.slice(0, 90) || 'Nota vacía' : 'Toca para apuntar algo') + '</strong>' },
  sw: { n: 'Cronómetro', d: 'En marcha desde el inicio', go: 'time', h: () => card('Cronómetro', fmt(swMs()), S.sw.run ? 'En marcha' : swMs() ? 'En pausa' : 'Toca para abrir') },
  cal: { n: 'Calendario', d: 'El mes entero', two: 1, h: () => '<small>' + new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }) + '</small>' + month() },
  cloud: { n: 'Nube', d: 'Espacio que te queda', go: 'cloud', h: () => cl.on ? card('Nube', cl.free != null ? size(cl.free) : cl.files.length + (cl.files.length === 1 ? ' archivo' : ' archivos'), cl.free != null ? 'libres' : 'guardados') : card('Nube', 'Sin conectar', 'Toca para ponerla') },
  agua: { n: 'Agua', d: 'Un toque por vaso, 8 al día', go: 'agua', h: () => { const n = S.agua.d === today() ? S.agua.n : 0; return card('Agua', n + ' de 8', n >= 8 ? 'Hecho por hoy' : 'Toca al beber') + '<span class="mt"><i style="width:' + Math.min(100, n * 12.5) + '%"></i></span>'; } },
  dia: { n: 'Cuenta atrás', d: 'Los días que faltan', go: 'dia', h: () => { const n = daysTo(); if (n == null) return card('Cuenta atrás', 'Pon fecha', 'Toca para elegir'); return card(esc(S.dia.n || 'Cuenta atrás'), n > 0 ? n + (n === 1 ? ' día' : ' días') : n ? 'Ya pasó' : 'Es hoy', n > 0 ? 'para que llegue' : ''); } }
};
function paintPanel() {
  q('#bat i').style.width = st.bat + '%'; q('#bat b').textContent = st.bat + ' %'; q('#bat span').textContent = (st.chg ? 'Cargando' : st.bat <= 15 ? 'Toca cargar ya' : 'Batería') + ' · ' + st.temp + ' °C';
  put($('qk'), [['torch', 'Linterna', st.torch], ['wifi', 'WiFi', st.net === 'WiFi'], ['bt', 'Bluetooth', !!st.bt], ['moon', 'Reposo', false]].map(b => '<button data-q="' + b[0] + '" aria-label="' + b[1] + '"' + (b[2] ? ' class="on"' : '') + '>' + ico(b[0]) + '</button>').join(''));
  if (document.activeElement !== $('volr')) $('volr').value = st.vol;
  $('vol').style.display = S.pan.vol ? '' : 'none';
  put($('wsw'), S.pan.mundos ? S.worlds.map((w, i) => '<button data-mw="' + i + '" aria-pressed="' + (i === S.w) + '">' + esc(w.n) + '</button>').join('') : '');
  put($('info'), S.pan.info ? [['Red', sig()], ['Memoria en uso', st.ram], ['Espacio usado', st.disk], ['Pulso', 'Sin sensor'], ['Modelo', st.model]].map(r => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') : '');
  put($('nots'), !S.pan.nots ? '' : '<h2>Notificaciones</h2>' + (!st.notOk ? '<p>PalOS necesita permiso para leerlas.</p><button class="big" data-q="notok">Dar permiso</button>' : (st.nots.length ? st.nots.map(n => '<div class="nt"><small>' + esc(n.a) + '</small><b>' + esc(n.t) + '</b>' + esc(n.x) + '</div>').join('') : '<p>Todo al día.</p>') + (st.demo ? '<p><small>Demo: notificaciones, memoria y modelo son de ejemplo.</small></p>' : '')));
}
function look() {
  const m = M(); PalBase.paint(m); document.body.className = 't-' + PalBase.tema(m.t) + ' ' + (PANEL ? 'panel ' : '') + (SOLO ? 'solo ' : '') + (m.t === 'clasico' ? '' : 'lux ') + (N ? '' : 'web ') + (S.left ? 'L ' : '') + m.shape + (editing ? ' ed' + (tab === 'apps' ? ' ea' : '') : '');
  $('grip').style.top = S.y + '%'; $('os').classList.toggle('rest', !$('aod').hidden); if (PANEL) return;
  let ph = null; if (m.wall === 'foto') try { ph = localStorage.getItem('palfoto' + S.w); } catch (e) {}
  $('foto').hidden = !ph; if (ph && $('foto').src !== ph) $('foto').src = ph; $('veil').hidden = !ph; put($('wall'), ph ? '' : (WALL[m.wall] || WALL[TEMA[m.t].wall])('w')); $('wall').style.transform = m.wall === 'soleil' ? 'rotate(' + lx * 24 + 'deg)' : 'none';
  $('dots').innerHTML = S.worlds.map((w, i) => i === S.w ? '<b>' + esc(w.n) + '</b>' : '<i></i>').join('');
  put($('grid'), m.apps.map(btn).join('')); $('home').querySelectorAll('[data-pk]').forEach(b => { const u = appIcon(b.dataset.pk); if (u && !b.firstChild.firstChild) { const im = new Image(); im.alt = ''; im.src = u; b.firstChild.style.background = 'none'; b.firstChild.appendChild(im); } });
}
const icoC = {}; const appIcon = p => icoC[p] || (icoC[p] = N ? N.icon(p) : '');
function world(i, dir) {
  S.w = (i + S.worlds.length) % S.worlds.length; save(); const H = $('home');
  if (dir && !PANEL) { H.style.transition = 'none'; H.style.opacity = 0; H.style.transform = 'translateX(' + dir * 60 + 'px)'; H.offsetWidth; H.style.transition = ''; H.style.opacity = ''; H.style.transform = ''; }
  look(); tick();
}
// el reflejo del soleil gira con el dedo o al inclinar el móvil, como una esfera de verdad
let lx = 0, lp = 0;
function light(x) { if (!S.brillo || PANEL || SOLO || M().wall !== 'soleil' || Math.abs(x - lx) < .02) return; lx = x; if (!lp) lp = requestAnimationFrame(() => { lp = 0; $('wall').style.transform = 'rotate(' + lx * 24 + 'deg)'; }); }
const lim = v => Math.max(-1, Math.min(1, v));
document.addEventListener('pointermove', e => { const r = $('os').getBoundingClientRect(); light(lim((e.clientX - r.left) / r.width * 2 - 1), lim((e.clientY - r.top) / r.height * 2 - .6)); });
if (!PANEL && !SOLO) window.addEventListener('deviceorientation', e => { if (e.gamma != null && $('aod').hidden) light(lim(e.gamma / 30), lim((e.beta - 45) / 35)); });

// ------------------------------------------------------------ panel lateral
let open = false, X = 0;
const W = () => $('panel').offsetWidth;
function setX(x, ms) {
  X = Math.max(0, Math.min(W(), x)); const k = X / W(), p = $('panel');
  p.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(.2,.8,.2,1)' : 'none'; $('scrim').style.transition = ms ? 'opacity ' + ms + 'ms' : 'none';
  if (k > 0) $('scrim').hidden = false;
  p.style.transform = 'translateX(' + (S.left ? -1 : 1) * (1 - k) * 105 + '%)'; $('scrim').style.opacity = k * .55;
}
let closeT;
function setOpen(o) {
  clearTimeout(closeT); open = o;
  if (o) { tick(); $('scrim').hidden = false; }
  setX(o ? W() : 0, 260); $('grip').style.visibility = o ? 'hidden' : ''; dim();
  if (!o) closeT = setTimeout(() => { $('scrim').hidden = true; if (PANEL && N) N.panelClosed(); }, 270);
}
function begin() { clearTimeout(closeT); st = status(); paintPanel(); }
// con ~45 px de arrastre basta; un gesto rápido también vale
const drop = (x, v) => setOpen(open ? x > W() * .7 && v > -.4 : x > 45 || v > .4);
function drag(el, from) {
  let id = null, x0, y0, t0, live, lx, lt, v;
  el.addEventListener('pointerdown', e => { if (id !== null || e.target.type === 'range') return; id = e.pointerId; x0 = lx = e.clientX; y0 = e.clientY; lt = e.timeStamp; v = 0; live = false; if (!from()) { el.setPointerCapture(id); } });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return; const dir = S.left ? 1 : -1, dx = (e.clientX - x0) * dir;
    if (!live) { if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - y0)) return; live = true; el.setPointerCapture(id); begin(); }
    const dt = e.timeStamp - lt; if (dt > 0) { v = (e.clientX - lx) * dir / dt; lx = e.clientX; lt = e.timeStamp; } setX(from() + dx);
  });
  const end = e => { if (e.pointerId !== id) return; id = null; if (live) { drop(X, e.timeStamp - lt > 80 ? 0 : v); el._drag = Date.now(); } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
drag($('grip'), () => open ? W() : 0); drag($('panel'), () => open ? W() : 0); drag($('scrim'), () => open ? W() : 0);
$('grip').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') setOpen(true); };
$('scrim').onclick = () => { if (Date.now() - ($('scrim')._drag || 0) > 100 && open) setOpen(false); };
$('panel').onclick = e => {
  const wb = e.target.closest('[data-mw]'); if (wb) { world(+wb.dataset.mw); paintPanel(); if (editing) paintEdit(); return; }
  const b = e.target.closest('[data-q]'); if (!b || Date.now() - ($('panel')._drag || 0) < 100) return; const k = b.dataset.q;
  if (k === 'torch') torch(!st.torch);
  else if (k === 'moon') { if (N && PANEL) { setOpen(false); N.rest(); } else { setOpen(false); rest(true); } }
  else if (N) { N.settings(k); setOpen(false); }
  else toast('En el Armpal abre los ajustes de ' + (k === 'wifi' ? 'WiFi' : 'Bluetooth'));
};
$('volr').oninput = e => { demoVol = +e.target.value; if (N) N.volume(demoVol); }; $('volr').onchange = e => e.target.blur();
$('vol').insertAdjacentHTML('afterbegin', ico('vol'));
function torch(on) { if (N) { if (!N.torch(on)) toast('Este móvil no deja usar la linterna'); } else { lamp = on; $('lamp').hidden = !on; if (on) setOpen(false); } tick(); }
$('lamp').onclick = () => torch(false);

// ------------------------------------------------------------ reposo
let idle = Date.now();
function dim() { if (N && !PANEL && !SOLO) N.dim(!$('aod').hidden && !open, S.aod); }
function rest(on) { if (PANEL) return; idle = Date.now(); $('aod').hidden = !on; look(); dim(); tick(); }
$('aod').onclick = () => { if (SOLO) { if (N) N.aodClose(); return; } rest(false); };
for (const t of ['pointerdown', 'keydown', 'pointermove']) document.addEventListener(t, () => idle = Date.now(), true);
setInterval(() => { if (S.aod && !PANEL && !SOLO && !open && !lamp && !editing && $('navf').hidden && edit < 0 && $('aod').hidden && Date.now() - idle > 30000 && !document.hidden) rest(true); }, 1000);

// ------------------------------------------------------------ apps
const APPS = { time: 'Crono', calc: 'Calculadora', note: 'Notas', torch: 'Linterna', web: 'Rumbo', cloud: 'Nube', apps: 'Apps', moon: 'Reposo', set: 'Ajustes', phone: 'Teléfono', msg: 'Mensajes', cam: 'Cámara', music: 'Música', dia: 'Cuenta atrás' };
const EXT = ['phone', 'msg', 'cam', 'music'], btn = k => k.startsWith('p:') ? '<button class="ap" data-pk="' + esc(k.slice(2).split('|')[0]) + '"><i></i><span>' + esc(k.split('|')[1]) + '</span></button>' : '<button class="ap" data-go="' + k + '" aria-label="' + APPS[k] + '"><i>' + ico(k) + '</i><span>' + APPS[k] + '</span></button>';
$('dock').innerHTML = ['phone', 'msg', 'cam', 'music'].map(k => btn(k).replace(/<span>.*<\/span>/, '')).join('');
$('back').innerHTML = ico('back');
let cur = null, edit = -1;
function go(k) {
  if (k === 'panel') return setOpen(true); if (k === 'moon') { if (cur) home(); return rest(true); } if (k === 'torch') return torch(!st.torch);
  if (k === 'pal') { happy = Date.now() + 2500; poke++; tick(); setTimeout(tick, 2600); return; }
  if (k === 'agua') { S.agua = { d: today(), n: (S.agua.d === today() ? S.agua.n : 0) + 1 }; if (S.agua.n > 8) S.agua.n = 0; save(); return tick(); }
  if (k === 'web') { if (N) N.launch('web'); else { $('navf').src = 'nav.html'; $('navf').hidden = false; } return; }
  if (!k) return;
  if (EXT.includes(k)) { if (!N) toast(APPS[k] + ': en tu móvil abre la app de verdad'); else if (!N.launch(k)) toast('No hay app de ' + APPS[k].toLowerCase()); return; }
  cur = k; edit = -1; $('view').hidden = false; $('home').hidden = true; draw(); $('vb').scrollTop = 0;
}
function home() { if (edit >= 0) endNote(); cur = null; $('view').hidden = true; $('home').hidden = false; tick(); }
function back() { if (open) setOpen(false); else if (!$('aod').hidden) rest(false); else if (edit >= 0) { endNote(); draw(); } else if (cur) home(); else if (editing) editMode(false); else if (!$('navf').hidden) $('navf').hidden = true; }
$('back').onclick = back;
document.addEventListener('keydown', e => { if (e.key === 'Escape') back(); });
$('home').onclick = e => {
  if (Date.now() - swiped < 350) return; const T = s => e.target.closest(s); let b;
  if (editing) { if ((b = T('[data-rm]'))) M().wid.splice(+b.dataset.rm, 1); else if ((b = T('[data-up]'))) { const i = +b.dataset.up, L = M().wid; L.splice(i - 1, 0, L.splice(i, 1)[0]); } else return; save(); tick(); return paintEdit(); }
  if ((b = T('[data-go]'))) go(b.dataset.go); else if ((b = T('[data-pk]'))) N ? N.open(b.dataset.pk) : 0;
};
// deslizar cambia de mundo; dejar el dedo quieto abre Personalizar
let swiped = 0;
{ let id = null, x0, y0, hold;
  const H = $('home'), stop = () => clearTimeout(hold);
  H.addEventListener('pointerdown', e => { if (id !== null && e.isPrimary === false) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; stop(); if (!editing) hold = setTimeout(() => { id = null; swiped = Date.now() + 400; editMode(true); }, 550); });
  H.addEventListener('pointermove', e => { if (e.pointerId === id && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) stop(); });
  H.addEventListener('pointerup', e => { stop(); if (e.pointerId !== id) return; id = null; const dx = e.clientX - x0; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.clientY - y0) * 1.5) { swiped = Date.now(); world(S.w + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); if (editing) paintEdit(); } });
  H.addEventListener('pointercancel', () => { stop(); id = null; }); H.addEventListener('contextmenu', e => e.preventDefault());
}
// ------------------------------------------------------------ personalizar
let editing = false, tab = 'tema', inst = null;
const TABS = { tema: 'Tema', color: 'Color', wall: 'Fondo', pal: 'Pal', wid: 'Widgets', apps: 'Iconos', clock: 'Reloj', aod: 'Apagado', pan: 'Panel', mundo: 'Mundo' };
function editMode(o) { if (o) { if (cur) home(); editing = true; $('edit').hidden = false; paintEdit(); } else { editing = false; $('edit').hidden = true; } look(); tick(); }
const opt = (k, v, t, on) => '<button data-' + k + '="' + esc(v) + '" aria-pressed="' + !!on + '">' + t + '</button>';
const tog = (k, v, t, d, on) => '<button class="row' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-' + k + '="' + esc(v) + '"><span>' + t + (d ? '<small>' + d + '</small>' : '') + '</span><i class="sw"></i></button>';
const slid = (i, t, max, g) => '<label>' + t + '<input type="range" id="c' + i + '" data-ch="' + i + '" min="0" max="' + max + '" value="' + M().c[i] + '" style="--g:' + g + '"></label>';
const E = {
  tema: () => '<div class="cols dos">' + Object.keys(TEMA).map(k => { const T = TEMA[k], c = M().t === k ? M().c : T.cols[Object.keys(T.cols)[0]], w = { t: k, c, wall: T.wall, wid: [] }, D = DIAL[T.clock], d = new Date(2026, 0, 25, 10, 9, 36); return '<button class="th t-' + k + (k === 'clasico' ? '' : ' lux') + '" data-tema="' + k + '" aria-pressed="' + (M().t === k) + '" style="' + PalBase.vars(c, k) + '"><svg viewBox="' + (k === 'clasico' ? '0 100 390 536' : '8 89 374 490') + '" preserveAspectRatio="xMidYMin slice">' + WALL[T.wall]('t' + k) + '</svg>' + (D && D.s ? '<svg class="md" viewBox="' + (D.box || '-100 -100 200 200') + '">' + D.s(d, false, '10', '09') + D.m(d) + '</svg>' : '<span class="md n">10:09</span>') + '<span class="tx">' + T.n + '<small>' + T.d + '</small></span></button>'; }).join('') + '</div>',
  color: () => { const c = M().c, L = TEMA[M().t].cols; return '<div class="cols">' + Object.keys(L).map(n => { const p = PalBase.pal(L[n], M().t), K = M().t === 'clasico' || M().t === 'neon'; return '<button data-col="' + n + '" aria-pressed="' + (String(L[n]) === String(c)) + '" style="background:' + (K ? p.bg : p.acc) + ';color:' + (K ? p.ink : p.on) + '">' + n + '</button>'; }).join('') + '</div><h2>O hazte el tuyo</h2>' + slid(0, 'Tono', 359, 'linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)') + slid(1, 'Intensidad', 100, 'linear-gradient(90deg,#888,hsl(' + c[0] + ',100%,45%))') + (M().t === 'clasico' ? slid(2, 'Claridad', 92, 'linear-gradient(90deg,#000,hsl(' + c[0] + ',' + c[1] + '%,50%),#fff)') : ''); },
  wall: () => { const T = TEMA[M().t].walls, L = T.concat(['foto'], Object.keys(WN).filter(k => !T.includes(k))); return '<div class="cols">' + L.map(k => '<button class="w" data-wall="' + k + '" aria-pressed="' + (M().wall === k) + '">' + (WALL[k] ? '<svg viewBox="0 0 390 800" preserveAspectRatio="xMidYMid slice">' + WALL[k]('p' + k) + '</svg>' : '') + '<span>' + (WN[k] || 'Tu foto') + '</span></button>').join('') + '</div>'; },
  pal: () => '<div class="cols dos">' + [['simple', 'Simple'], ['pro', 'Avanzado']].map(k => '<button class="pk" data-pal="' + k[0] + '" aria-pressed="' + (S.pal.m === k[0]) + '">' + face('bien', k[0], 'e' + k[0]) + '<span>' + k[1] + '</span></button>').join('') + '</div>' +
    (S.pal.m === 'pro' ? tog('ropa', 1, 'Disfraz según el tema', 'Corona, antena, casco, cascos o burbuja', S.pal.ropa === true) + '<h2>Sus colores</h2><p>«A juego» busca el tono que más resalta sobre tu fondo, también si es una foto.</p><div class="cols">' + Object.keys(SKIN).map(k => { const c = PalBase.skin(k, M()); return '<button data-palc="' + k + '" aria-pressed="' + (S.pal.c === k) + '" style="background:linear-gradient(160deg,' + c.b + ' 48%,' + c.r + ' 50%);color:' + c.e + ';align-items:flex-start;padding:9px 11px">' + SKIN[k] + '</button>'; }).join('') + '</div>' : '') + (M().wid.includes('pal') ? '' : '<button class="big" data-wd="pal">Ponerlo en este mundo</button>'),
  wid: () => Object.keys(WID).map(k => tog('wd', k, WID[k].n, WID[k].d, M().wid.includes(k))).join(''),
  apps: () => { if (!inst) { inst = []; if (N) try { inst = JSON.parse(N.apps()); } catch (e) {} } const L = M().apps; return '<h2>Forma</h2><div class="cols">' + [['suave', 'Suave'], ['redondo', 'Redonda'], ['hoja', 'Hoja']].map(s => opt('shape', s[0], s[1], M().shape === s[0])).join('') + '</div><h2>Qué sale en el inicio (' + L.length + ' de 8)</h2>' + ['web', 'cloud', 'note', 'calc', 'time', 'torch', 'moon', 'apps', 'set'].map(k => tog('ap', k, APPS[k], '', L.includes(k))).join('') + inst.map(a => { const k = 'p:' + a.p + '|' + a.n; return tog('ap', k, esc(a.n), '', L.includes(k)); }).join(''); },
  clock: () => '<div class="cols">' + [['esfera', 'Índices'], ['baston', 'Bastones'], ['bauhaus', 'Números'], ['cinta', 'Cinta'], ['terminal', 'Terminal'], ['grande', 'Grande'], ['doble', 'Apilado'], ['letras', 'Con letras'], ['nada', 'Solo fecha']].map(c => opt('clk', c[0], c[1], M().clock === c[0])).join('') + '</div>',
  aod: () => '<p>Lo que se ve con PalOS en reposo, sobre negro puro y con los colores del tema.</p><button class="big" data-ver="1">Verlo</button>' + tog('off', 1, 'También al apagar la pantalla', N ? (st.overOk ? 'En vez de quedarse negra. Gasta batería; se corta sola al 15 % o en el bolsillo' : 'Necesita el permiso «Panel encima de otras apps»') : 'Solo funciona en el móvil', S.off) + '<h2>Widgets</h2>' + Object.keys(AODW).map(k => tog('aw', k, AODW[k].n, AODW[k].d, S.aodw.includes(k))).join(''),
  pan: () => '<p>Qué sale en el panel lateral, en todos los mundos.</p>' + [['vol', 'Volumen'], ['mundos', 'Cambiar de mundo'], ['info', 'Datos del móvil'], ['nots', 'Notificaciones']].map(c => tog('pn', c[0], c[1], '', S.pan[c[0]])).join(''),
  mundo: () => '<label>Nombre de este mundo<input type="text" id="wn" maxlength="14" value="' + esc(M().n) + '"></label>' + (S.worlds.length < 6 ? '<button class="big" data-wm="add">Crear otro mundo como este</button>' : '') + (S.worlds.length > 1 ? '<button class="big" data-wm="del">Borrar este mundo</button>' : '') + '<button class="big" data-wm="set">Ajustes de PalOS</button>'
};
function paintEdit() { $('et').innerHTML = Object.keys(TABS).map(k => '<button role="tab" data-tab="' + k + '" aria-selected="' + (k === tab) + '">' + TABS[k] + '</button>').join('') + '<button data-tab="ok">Listo</button>'; $('ec').innerHTML = E[tab](); }
$('et').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tab === 'ok') return editMode(false); const x = $('et').scrollLeft; tab = b.dataset.tab; paintEdit(); $('et').scrollLeft = x; $('ec').scrollTop = 0; look(); };
$('ec').oninput = e => { const t = e.target; if (t.dataset.ch) { M().c[+t.dataset.ch] = +t.value; PalBase.paint(M()); tick(); } else if (t.id === 'wn') { M().n = t.value.trim() || 'Mundo'; look(); } save(); };
$('ec').onchange = e => { if (e.target.dataset.ch) { const y = $('ec').scrollTop; paintEdit(); $('ec').scrollTop = y; } };
$('ec').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset, m = M(), y = $('ec').scrollTop, flip = (L, k) => { const i = L.indexOf(k); if (i < 0) L.push(k); else L.splice(i, 1); };
  if (D.ver) { editMode(false); return rest(true); }
  if (D.tema) { const T = TEMA[D.tema]; if (m.t !== D.tema) { if (m.n === TEMA[m.t].n) m.n = T.n; m.t = D.tema; m.c = T.cols[Object.keys(T.cols)[0]].slice(); if (m.wall !== 'foto') m.wall = T.wall; m.clock = T.clock; m.shape = T.shape; save(); look(); tick(); paintEdit(); $('ec').scrollTop = y; } return; }
  if (D.off) { S.off = !S.off; if (S.off && N && !st.overOk) N.settings('over'); } else if (D.aw) flip(S.aodw, D.aw); else if (D.ropa) S.pal.ropa = !S.pal.ropa;
  else if (D.col) m.c = TEMA[m.t].cols[D.col].slice(); else if (D.wall === 'foto') return $('pick').click(); else if (D.wall) m.wall = D.wall; else if (D.wd) flip(m.wid, D.wd); else if (D.pal) S.pal.m = D.pal; else if (D.palc) S.pal.c = D.palc; else if (D.shape) m.shape = D.shape; else if (D.clk) m.clock = D.clk; else if (D.pn) S.pan[D.pn] = !S.pan[D.pn];
  else if (D.ap) { if (m.apps.length >= 8 && !m.apps.includes(D.ap)) return toast('Caben 8. Quita uno antes'); flip(m.apps, D.ap); }
  else if (D.wm === 'add') { S.worlds.push(Object.assign(JSON.parse(JSON.stringify(m)), { n: 'Mundo ' + (S.worlds.length + 1), wall: m.wall === 'foto' ? 'olas' : m.wall })); S.w = S.worlds.length - 1; }
  else if (D.wm === 'del') { if (!b._ok) { b._ok = 1; b.textContent = 'Toca otra vez para borrarlo'; return; } delWorld(); }
  else if (D.wm === 'set') { editMode(false); return go('set'); }
  save(); look(); tick(); paintEdit(); $('ec').scrollTop = y;
};
function delWorld() { try { for (let i = S.w; i < S.worlds.length; i++) { const n = localStorage.getItem('palfoto' + (i + 1)); if (n) localStorage.setItem('palfoto' + i, n); else localStorage.removeItem('palfoto' + i); } } catch (e) {} S.worlds.splice(S.w, 1); S.w = Math.max(0, S.w - 1); }
// tono dominante de la foto: con él Pal elige sus colores
function avg(c) {
  const k = document.createElement('canvas'); k.width = k.height = 24; const x = k.getContext('2d'); x.drawImage(c, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4 * 255; r /= n; g /= n; b /= n; const a = Math.max(r, g, b), z = Math.min(r, g, b), l = (a + z) / 2, D = a - z; const h = !D ? 0 : a === r ? ((g - b) / D + 6) % 6 : a === g ? (b - r) / D + 2 : (r - g) / D + 4; return [Math.round(h * 60), D ? Math.round(D / (1 - Math.abs(2 * l - 1)) * 100) : 0, Math.round(l * 100)];
}
$('pick').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
  im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); try { localStorage.setItem('palfoto' + S.w, c.toDataURL('image/jpeg', .72)); M().wall = 'foto'; M().ph = avg(c); save(); look(); if (editing) paintEdit(); } catch (x) { toast('La foto no cabe'); } };
  im.onerror = () => toast('No puedo abrir esa foto'); im.src = u;
};
// ------------------------------------------------------------ nube (WebDAV por debajo)
const size = b => b >= 1073741824 ? (b / 1073741824).toFixed(1).replace('.', ',') + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
let cl = N ? { on: false, files: [] } : { on: true, demo: true, used: 2.4 * 1073741824, free: 7.6 * 1073741824, files: [{ n: 'Verano en Cádiz.mp4', s: 412e6 }, { n: 'Apuntes de mates.pdf', s: 3.1e6 }, { n: 'Boceto del Armpal.png', s: 1.8e6 }] };
let sel = -1, busy = '';
function cloudIn(j) { // respuestas de Android
  if (j.state) cl = j.state; busy = j.busy || ''; if (j.msg) toast(j.msg);
  if (j.restore) try { const o = JSON.parse(j.restore); if (!Array.isArray(o.worlds) || !o.worlds.length) throw 0; Object.assign(S, o); save(true); load(); look(); toast('Copia recuperada'); } catch (e) { toast('Esa copia no vale'); }
  if (j.state || j.busy === undefined) sel = -1; if (cur === 'cloud' && !(document.activeElement && document.activeElement.className === 'in' && !j.state)) draw(); tick();
}
function endNote() { if (S.notes[edit] && !S.notes[edit].t.trim()) S.notes.splice(edit, 1); edit = -1; save(); }
const row = (id, t, d, on) => '<button class="row' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-s="' + id + '"><span>' + t + '<small>' + d + '</small></span><i class="sw"></i></button>';
const lnk = (id, t, d, v) => '<button class="row" data-s="' + id + '"><span>' + t + '<small>' + d + '</small></span><em>' + v + '</em></button>';
const V = {
  time: () => '<div id="sw">' + fmt(swMs()) + '</div><button class="big" data-s="swgo">' + (S.sw.run ? 'Pausar' : swMs() ? 'Seguir' : 'Empezar') + '</button>' + (swMs() ? '<button class="big alt" data-s="sw0">Poner a cero</button>' : ''),
  note: () => edit >= 0 ? '<textarea id="ta" aria-label="Nota" placeholder="Escribe aquí">' + esc(S.notes[edit].t) + '</textarea><button class="big" data-s="nok">Listo</button><button class="big alt" data-s="ndel">Borrar nota</button>'
    : '<button class="big" data-s="nnew">Nueva nota</button>' + S.notes.map((n, i) => '<button class="row" data-n="' + i + '"><span>' + esc(n.t.slice(0, 90)) + '</span></button>').join(''),
  dia: () => '<input class="in" id="dn" maxlength="24" aria-label="Qué esperas" placeholder="Qué esperas" value="' + esc(S.dia.n) + '"><input class="in" id="dd" type="date" aria-label="Fecha" value="' + esc(S.dia.d) + '"><button class="big" data-s="dok">Guardar</button>',
  calc: () => '<div id="calc"><div id="cd"><small></small><b></b></div><div id="ck">' + ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', ',', '='].map(k => '<button data-k="' + k + '"' + (k === '=' ? ' class="e"' : '÷×−+'.includes(k) ? ' class="o"' : '') + '>' + k + '</button>').join('') + '</div></div>',
  cloud: () => {
    const B = busy ? '<p><strong>' + esc(busy) + '</strong></p>' : '';
    if (!cl.on) return '<p>Tus archivos viven en tu nube y aquí solo se bajan cuando los abres. Vale cualquiera con WebDAV, como Koofr o Nextcloud.</p><input class="in" id="cu" type="url" aria-label="Dirección WebDAV" value="https://app.koofr.net/dav/Koofr"><input class="in" id="cn" type="email" autocomplete="off" aria-label="Usuario" placeholder="Usuario o correo"><input class="in" id="cp" type="password" autocomplete="off" aria-label="Contraseña de aplicación" placeholder="Contraseña de aplicación"><button class="big" data-s="cin">Conectar</button>' + B;
    return (cl.free != null ? '<h2>' + size(cl.free) + ' libres</h2><span class="mt" style="margin:0 0 14px"><i style="width:' + Math.max(1, cl.used / (cl.used + cl.free) * 100) + '%"></i></span>' : '') + B +
      '<div class="two"><button class="big" data-s="cup">Subir</button><button class="big" data-s="cmv">Subir y liberar</button></div><p><small>«Subir y liberar» borra el archivo del móvil cuando ya está comprobado en la nube.</small></p>' +
      cl.files.map((f, i) => '<button class="row" data-f="' + i + '"><span>' + esc(f.n) + '</span><em>' + size(f.s) + '</em></button>' + (sel === i ? '<div class="two"><button class="big" data-s="cop">Abrir</button><button class="big alt" data-s="cdel">Borrar</button></div>' : '')).join('') + (cl.files.length ? '' : '<p>Todavía no has subido nada.</p>') +
      '<h2>Tu PalOS</h2>' + (cl.hold ? '<p><strong>En esta nube ya hay una copia de otro PalOS. Hasta que elijas no se toca.</strong></p><button class="big alt" data-s="cmi">Quedarme con lo de este móvil</button>' : '') + '<p>Mundos, notas y ajustes se copian solos a tu nube. Las fotos de fondo no.</p><button class="big alt" data-s="cre">Recuperar la copia</button>' + (N ? '<button class="big alt" data-s="cout">Desconectar</button>' : '<p><small>Demo: archivos de ejemplo. En el móvil conectas tu propia nube.</small></p>');
  },
  apps: () => { let L = []; if (N) { try { L = JSON.parse(N.apps()); } catch (e) {} setTimeout(icons, 30); }
    return '<h2>De PalOS</h2><div class="drawer own">' + ['web', 'cloud', 'note', 'calc', 'time', 'torch', 'moon', 'set'].map(btn).join('') + '</div><h2>Del móvil</h2>' + (N ? '<div class="drawer">' + L.map(a => '<button class="ap" data-p="' + esc(a.p) + '"><i></i><span>' + esc(a.n) + '</span></button>').join('') + '</div>' : '<p>En el móvil aquí salen todas las apps que tengas instaladas.</p>'); },
  set: () => '<button class="big" data-s="pers">Personalizar</button>' +
    '<h2>Panel lateral</h2>' + lnk('side', 'Lado de la pestaña', 'A la izquierda si eres zurdo', S.left ? 'Izquierda' : 'Derecha') + lnk('y', 'Altura de la pestaña', 'Toca para cambiarla', S.y < 20 ? 'Arriba' : S.y < 45 ? 'Centro' : 'Abajo') +
    '<h2>Gesto de muñeca</h2>' + lnk('wrist', 'Girar dos veces rápido', N ? 'Con el móvil en el brazo o en la mano' : 'Solo funciona en el móvil', { no: 'Nada', torch: 'Linterna', panel: 'Panel', web: 'Rumbo' }[S.wrist]) +
    '<h2>Pantalla</h2>' + row('brillo', 'Reflejo en movimiento', 'El soleil gira al inclinar el móvil. Quítalo si va lento', S.brillo) + row('aod', 'Reposo siempre encendido', 'Hora y batería a los 30 segundos. Gasta más batería.', S.aod) +
    (N ? '<h2>Permisos</h2>' + row('over', 'Panel encima de otras apps', 'La pestaña sale en todas partes', st.overOk) + row('notok', 'Leer notificaciones', 'Para enseñarlas en el panel', st.notOk) + lnk('home', 'Launcher por defecto', 'Usa PalOS como pantalla de inicio', 'Elegir') + lnk('all', 'Ajustes de Android', 'Todo lo demás', 'Abrir') : '') + '<h2>PalOS 3.1</h2><p>Para el Armpal sin pantalla plegable.</p>'
};
function draw() { if (!cur) return; if (cur === 'cloud' && N && !draw.c) { draw.c = 1; N.cloud('list', ''); } q('#view h1').textContent = APPS[cur]; $('vb').innerHTML = V[cur](); if (cur === 'calc') calc(); }
let icoRun = 0;
function icons() { const L = [].slice.call(document.querySelectorAll('.drawer [data-p]')), run = ++icoRun; (function next() { const b = L.shift(); if (!b || run !== icoRun || cur !== 'apps') return; const u = N.icon(b.dataset.p); if (u) { const im = new Image(); im.alt = ''; im.src = u; b.firstChild.appendChild(im); } setTimeout(next, 0); })(); }
$('vb').oninput = e => { if (e.target.id === 'ta') { S.notes[edit].t = e.target.value; save(); } };
$('vb').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset, s = D.s;
  if (D.go) return go(D.go); if (D.k) return calc(D.k); if (D.p) return N.open(D.p);
  if (D.f) { sel = sel === +D.f ? -1 : +D.f; return draw(); } if (s && s[0] === 'c' && s !== 'calc') return cloudDo(s, b); if (s === 'pers') return editMode(true);
  if (D.n) edit = +D.n;
  else if (s === 'swgo') { if (S.sw.run) S.sw = { run: 0, acc: swMs() }; else S.sw.run = Date.now(); } else if (s === 'sw0') S.sw = { run: 0, acc: 0 };
  else if (s === 'nnew') { S.notes.unshift({ t: '' }); edit = 0; } else if (s === 'nok') endNote(); else if (s === 'ndel') { S.notes.splice(edit, 1); edit = -1; }
  else if (s === 'side') S.left = !S.left; else if (s === 'y') S.y = S.y < 20 ? 34 : S.y < 45 ? 58 : 10; else if (s === 'brillo') S.brillo = !S.brillo; else if (s === 'aod') S.aod = !S.aod; else if (s === 'wrist') { const L = ['no', 'torch', 'panel', 'web']; S.wrist = L[(L.indexOf(S.wrist) + 1) % 4]; }
  else if (s === 'dok') { S.dia = { n: $('dn').value.trim(), d: $('dd').value }; save(); return home(); }
  else if (s) return N.settings(s);
  save(); look(); setX(0); dim(); draw(); if (s === 'nnew') $('ta').focus();
};
function cloudDo(s, b) {
  const f = cl.files[sel];
  if (s === 'cdel' && !b._ok) { b._ok = 1; b.textContent = 'Toca otra vez'; return; }
  if (!N) { if (s === 'cdel') { cl.files.splice(sel, 1); sel = -1; draw(); } else toast('Esto solo va en el móvil, con tu nube'); return; }
  if (s === 'cin') { const u = $('cu').value.trim(), n = $('cn').value.trim(), p = $('cp').value; if (!/^https:\/\//.test(u)) return toast('La dirección tiene que empezar por https://'); if (!n || !p) return toast('Falta el usuario o la contraseña'); document.activeElement.blur(); N.cloud('login', JSON.stringify([u, n, p])); }
  else if (s === 'cup') N.pick(false); else if (s === 'cmv') N.pick(true); else if (s === 'cop') N.cloud('open', f.n); else if (s === 'cdel') N.cloud('delete', f.n); else if (s === 'cmi') N.cloud('mine', ''); else if (s === 'cre') N.cloud('restore', ''); else if (s === 'cout') N.cloud('logout', '');
}
// calculadora: números y operadores en una lista, × ÷ antes que + −
let T = ['0'], done = false;
const num = s => parseFloat(s.replace(',', '.')), show = n => isFinite(n) ? String(+n.toPrecision(11)).replace('.', ',') : 'Error';
function solve(t) { const a = t.map((x, i) => i % 2 ? x : num(x)); for (let i = 1; i < a.length;) if (a[i] === '×' || a[i] === '÷') a.splice(i - 1, 3, a[i] === '×' ? a[i - 1] * a[i + 1] : a[i - 1] / a[i + 1]); else i += 2; let r = a[0]; for (let i = 1; i < a.length; i += 2) r = a[i] === '+' ? r + a[i + 1] : r - a[i + 1]; return r; }
function calc(k) {
  let l = T.length - 1, op = l % 2 === 1, ex = '';
  if (T[0] === 'Error' || k === 'C') { T = ['0']; l = 0; op = false; }
  if (k && /[0-9]/.test(k)) { if (done) T = [k]; else if (op) T.push(k); else if (T[l].length < 12) T[l] = T[l] === '0' ? k : T[l] === '-0' ? '-' + k : T[l] + k; }
  else if (k === ',') { if (done) T = ['0,']; else if (op) T.push('0,'); else if (!T[l].includes(',')) T[l] += ','; }
  else if (k && '÷×−+'.includes(k)) { if (op) T[l] = k; else T.push(k); }
  else if (k === '±') { if (!op) T[l] = T[l][0] === '-' ? T[l].slice(1) : '-' + T[l]; }
  else if (k === '%') { if (!op) T[l] = show(num(T[l]) / 100); }
  else if (k === '⌫') { if (op) T.pop(); else { T[l] = T[l].slice(0, -1); if (!T[l] || T[l] === '-') { if (l) T.pop(); else T[l] = '0'; } } }
  else if (k === '=') { if (op) T.pop(); ex = T.join(' ') + ' ='; T = [show(solve(T))]; }
  done = k === '='; q('#cd small').textContent = ex || (T.length > 1 ? T.join(' ') : ''); const n = T.length % 2 ? T[T.length - 1] : T[T.length - 2]; q('#cd b').textContent = n; q('#cd b').style.fontSize = n.length > 9 ? '38px' : '';
}

// ------------------------------------------------------------ lo que llama Android
window.addEventListener('message', e => { if (e.source === $('navf').contentWindow && e.data === 'cerrar') $('navf').hidden = true; });
window.PalUI = { back, cloud: cloudIn, open: () => { rest(false); setOpen(true); }, home: () => { if (editing) editMode(false); if (open) setOpen(false); rest(false); home(); }, rest: () => { if (open) setOpen(false); rest(true); }, start: () => { load(); look(); tick(); begin(); }, drag: x => setX(x), drop, resume: () => { load(); inst = null; idle = Date.now(); look(); dim(); tick(); if (cur === 'set') draw(); }, close: () => setOpen(false) };
load(); if (SOLO) $('aod').hidden = false; look(); tick(); setX(0); dim(); if (N && !SOLO) { N.edge(S.left, S.y); if (!PANEL) { N.wrist(S.wrist); N.screenOff(S.off); if (!SOLO) N.cloud('state', ''); } }
setInterval(() => { if (document.hidden) return; if (!PANEL || open) tick(); }, 1000);
setInterval(() => { if (cur === 'time' && $('sw')) $('sw').textContent = fmt(swMs()); }, 200);
window.addEventListener('resize', () => setX(open ? W() : 0));
}
