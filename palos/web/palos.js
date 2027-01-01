// PalOS v5. La misma interfaz corre en la web (demo) y dentro del launcher
// Android, que expone `window.Pal` con los datos y controles de verdad.
{
const N = window.Pal || null, PANEL = location.hash === '#panel', SOLO = /^#(aod|suena|cam)/.test(location.hash);
const $ = id => document.getElementById(id), q = s => document.querySelector(s);
const { ico, esc, TEMA, SKIN, WALL, WN } = PalBase;
const two = n => String(n).padStart(2, '0'), MV = PalBase.movil, mov = MV.lee(N); mov.lente = !!(PalBase.vidrio && PalBase.vidrio.puede);

// ------------------------------------------------------------ estado
const S = { casa: true, son: true, vs: 45, ka: 'A', bloq: true, aho: 'auto', letra: 0, contra: false, dal: false, alr: [], eve: [], lla: [], tin: true, ori: [], left: false, y: 22, aod: true, notes: [], sw: { run: 0, acc: 0 }, ton: { tono: '', aviso: '', alarma: '' }, tonM: false, tonK: '', cal: 'no', calf: 45, mun: ['Nueva York', 'Tokio'], agua: { d: '', n: 0 }, dia: { n: '', d: '' }, car: { c: 'tema' }, lap: [], pan: { vol: true, mundos: true, info: true, nots: true }, wrist: 'no', pal: { m: 'pro', c: 'auto', ropa: false }, brillo: true, modo: null, vib: true, palma: false, gym: { n: 0, r: 90 }, aodw: ['pal', 'bat', 'nots'], off: false, brazo: false, fino: 1, voz: 'hablo', dob: 'auto', rat: false, nom: false, giro: true, fx: 'auto', niv: null, rec: [], tmp: null, div: 50, w: 0, ui: { f: 'tarjetas', e: 'tema', d: 'comoda', v: 'normal', o: 'dcha', g: false, r: true }, isl: { b: 'home', m: 'voz', v: 0 }, worlds: [] };
let VIV = null; const INT = PalBase.interfaz({ N, S, esc: x => esc(x), ico: x => ico(x), face: (a, b, c) => face(a, b, c), save: q => save(q), toast: x => toast(x), lnk: (a, b, c, d) => lnk(a, b, c, d), row: (a, b, c, d) => row(a, b, c, d), st: () => st, acc: () => CASA.ajustes.acc(), efectos: () => S.fx === 'auto' ? 'Automático' : MV.NIVEL[S.fx], fondo: () => '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">' + (WALL[M().wall] || WALL[TEMA[M().t].wall])('u') + '</svg>', pinta: () => { aplica(); look(); build(); setX(0); draw('ui'); }, prueba: () => MIN.abre(null, null) });
let puesta = null; const M = () => puesta || S.worlds[S.w]; // `puesta`: el tema de paso del modo TEST, que nunca se guarda
const DEF = JSON.stringify(S), PLANO = ['rec', 'ori', 'aodw', 'mun'];
// cada dato tiene que ser de su clase; si no, vuelve al de serie. Vale también para las copias que se recuperan de la nube
function sana() {
  const D = JSON.parse(DEF), tipo = x => x === null ? 'nada' : Array.isArray(x) ? 'lista' : typeof x === 'object' ? 'caja' : 'dato';
  Object.keys(D).forEach(k => { const d = tipo(D[k]), v = tipo(S[k] === undefined ? null : S[k]);
    if (d === 'nada') { if (v === 'lista' || (k === 'modo' || k === 'tmp') && v === 'dato') S[k] = null; return; } if (d !== v) { S[k] = D[k]; return; }
    if (d === 'caja') Object.keys(D[k]).forEach(j => { if (S[k][j] == null || D[k][j] !== null && typeof S[k][j] !== typeof D[k][j]) S[k][j] = D[k][j]; }); else if (d === 'lista') S[k] = S[k].filter(x => k === 'lap' ? typeof x === 'number' && isFinite(x) : PLANO.includes(k) ? x && typeof x === 'string' : tipo(x) === 'caja'); });
  if (INT) INT.sana(); S.notes = S.notes.filter(n => typeof n.t === 'string'); if (VIV) VIV.sana(); S.eve = S.eve.filter(e => typeof e.t === 'string' && /^\d{4}-\d\d-\d\d$/.test(e.d)); S.eve.forEach(e => { if (e.h && !/^\d{1,2}:\d\d$/.test(e.h)) e.h = ''; }); S.alr = S.alr.filter(a => isFinite(a.h) && isFinite(a.m)); S.alr.forEach(a => { if (!Array.isArray(a.di)) a.di = []; });
  // un tamaño imposible en una pieza dejaba el inicio sin pintar
  const LIM = { x: [0, 17], y: [0, 11], w: [1, 18], h: [1, 12] }; S.worlds.forEach(m => [m.pg, [m.up]].forEach(P => Array.isArray(P) && P.forEach(L => Array.isArray(L) && L.forEach(i => { if (i && typeof i === 'object') for (const k in LIM) if (i[k] != null) i[k] = Math.max(LIM[k][0], Math.min(LIM[k][1], Math.round(+i[k]) || 0)); }))));
}
// la nota abierta se sigue por lo que es, no por su puesto: si entra otra arriba, no se escribe en la de al lado
function notaN(t) { S.notes.unshift({ t, f: Date.now() }); if (edit >= 0) edit++; }
function load() { const era = typeof S.notes === 'object' && S.notes[edit]; Object.assign(S, PalBase.read()); sana(); if (era) { const i = S.notes.findIndex(n => n.t === era.t && n.f === era.f); edit = i >= 0 ? i : S.notes.findIndex(n => n.t === era.t); } if (N && MV.poda(mov, S.worlds)) try { localStorage.setItem('palos1', JSON.stringify(S)); } catch (e) {} }
let syncT;
function save(quiet) { if (editing) HIS.anota(); try { localStorage.setItem('palos1', JSON.stringify(S)); } catch (e) { toast('No queda sitio para guardar'); } if (N) { N.keep(JSON.stringify(S)); N.edge(S.left, S.y); N.wrist(S.wrist); N.palma(S.palma); N.screenOff(S.off); N.turn(S.giro); N.brazo(S.brazo, S.fino); N.bloqueo(S.bloq); if (N.isla) N.isla(S.isl.b); if (N.energia) N.energia(S.apa === false ? 'no' : 'si'); if (N.botones) N.botones(S.ui.x !== false, S.ui.o === 'izda', !!S.ui.g); if (!quiet && !PANEL && cl.on) { clearTimeout(syncT); syncT = setTimeout(() => N.cloud('backup', backup()), 4000); } } }
const backup = () => JSON.stringify(Object.assign({}, S, { sw: { run: 0, acc: 0 }, tmp: null, lla: [], fx: 'auto', niv: null })); // lo medido es de este móvil, no viaja a otro
let demoN = [{ k: 'a', o: 1, r: 1, q: 1, a: 'Mensajes', t: 'Lucía', x: '¿Quedamos a las ocho?' }, { k: 'b', o: 1, q: 1, a: 'Calendario', t: 'Dentista', x: 'Mañana a las 10:30' }], demoE = [], demoC = null; let webBat = null, demoVol = 60, lamp = false;
if (!N && navigator.getBattery) navigator.getBattery().then(b => { webBat = b; viva.g = null; b.onlevelchange = b.onchargingchange = tick; tick(); }).catch(() => {});
let CIE = null, demoB = 70, demoA = false, BZ = null, vozOn = false, demoM = null; const DEMOM = ['Primera del disco', 'La que siempre pones', 'Otra más y paro'];
let PRU, VUE, ARC = null, MIN = null, APA = null; const status = () => PRU ? PRU.finge(real()) : real();
function real() {
  if (N) try { const o = JSON.parse(N.status()); if (lamp) o.torch = true; return o; } catch (e) {}
  return { demo: true, bat: webBat ? Math.round(webBat.level * 100) : 76, chg: demoC != null ? demoC : webBat ? webBat.charging : false, temp: 31, net: navigator.onLine ? 'WiFi' : 'Sin red', sig: 4, ram: '1,1 de 3 GB', disk: '18 de 32 GB', model: 'Armpal Base', vol: demoVol, bri: demoB, aut: demoA, luz: true, torch: lamp,
    mus: demoM && { t: DEMOM[demoM.i], a: 'Canción de ejemplo', p: demoM.p }, nots: demoN, notOk: true, overOk: true };
}
let st = status(), toastT;
// El Armpal va tumbado en el antebrazo: todo es apaisado. En la demo, si la ventana es vertical, se gira entero.
// En las pantallas que no se parecen a la del Armpal se escala entera (EZ), y así ninguna pieza tiene que saberlo.
let ROT = false, EZ = 1, OW = 640, OH = 360;
// El plegable: cerrado, PalOS ocupa la pantalla de fuera. Abierto, #os es la mitad de abajo (la que va fija al brazo y se toca)
// y las apps suben a la de arriba. Las dos comparten coordenadas: la de arriba está en las `y` negativas.
// Abierto del todo (UNA) las dos mitades son una sola pantalla, sin franja; doblado (SEP) van separadas, como un portátil. Lo dice la bisagra, o tú en Ajustes.
const PLEG = location.hash === '#plegable' || !!(N && !PANEL && !SOLO && N.bisagra && N.bisagra()), ARR = 360, TIRA = 19, ABJ = 354, AY = ARR + TIRA; let ABI = false, UNA = false, ANG = 180, gran = null;
const esUna = () => ABI && (S.dob === 'una' || S.dob !== 'dos' && ANG >= (UNA ? 155 : 165)), SEP = () => ABI && !UNA, grande = () => gran == null ? UNA : gran; // con un margen, para que no baile al moverlo
function fit() {
  const o = $('os'), iw = window.innerWidth, ih = window.innerHeight; if (PLEG) return pliega(o, iw, ih); ROT = !N && !PANEL && ih > iw; const s = o.style; EZ = !N && !ROT && window.matchMedia('(min-width: 760px) and (min-height: 480px)').matches || !iw ? 1 : MV.talla(Math.max(iw, ROT ? ih : 0), ROT ? iw : ih);
  if (ROT) { s.position = 'fixed'; s.left = s.top = 0; s.width = ih / EZ + 'px'; s.height = iw / EZ + 'px'; s.transformOrigin = '0 0'; s.transform = 'rotate(90deg) ' + (EZ === 1 ? '' : 'scale(' + EZ + ') ') + 'translateY(-100%)'; } else if (EZ !== 1) { s.position = 'fixed'; s.left = s.top = 0; s.width = iw / EZ + 'px'; s.height = ih / EZ + 'px'; s.transformOrigin = '0 0'; s.transform = 'scale(' + EZ + ')'; } else s.position = s.left = s.top = s.width = s.height = s.transform = '';
  document.documentElement.classList.toggle('rot', ROT); OW = o.offsetWidth || 640; OH = o.offsetHeight || 360; o.style.setProperty('--u', OH / 100 + 'px');
}
function pliega(o, w, h) {
  cajaOs = null;
  ABI = w / h < 1.7; EZ = h / (ABI ? AY + ABJ : 360); const s = o.style; s.position = 'fixed'; s.left = 0; s.top = ABI ? AY * EZ + 'px' : 0; s.width = w / EZ + 'px'; s.height = (ABI ? ABJ : 360) + 'px'; s.transformOrigin = '0 0'; s.transform = 'scale(' + EZ + ')';
  document.documentElement.classList.add('pleg'); UNA = esUna(); o.classList.toggle('abi', ABI); o.classList.toggle('una', UNA); o.classList.toggle('sep', SEP()); OW = o.offsetWidth || 856; OH = o.offsetHeight || 354; s.setProperty('--u', OH / 100 + 'px');
}
// coordenadas del dedo dentro de la pantalla, esté girada o no
// medir obliga a colocar toda la página: mientras el dedo se mueve se mide una vez y vale
let cajaOs = null; ['pointerdown', 'pointerup', 'pointercancel', 'resize'].forEach(x => addEventListener(x, () => { cajaOs = null; }, true));
function loc(e) { if (ROT) return { x: e.clientY / EZ, y: OH - e.clientX / EZ }; const r = e.type === 'pointermove' && cajaOs || (cajaOs = $('os').getBoundingClientRect()); return { x: (e.clientX - r.left) / EZ, y: (e.clientY - r.top) / EZ }; }
function fueraToast() { $('toast').style.opacity = 0; $('toast').classList.remove('con'); }
function toast(t, b, f) { // con `b`, un botón al lado que hace `f`
  const e = q('#toast span'), z = $('toast'); e.textContent = t; z.classList.toggle('con', !!b); if (b) { const x = document.createElement('button'); x.textContent = b; x.onclick = () => { fueraToast(); f(); }; e.appendChild(x); }
  z.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(fueraToast, b ? 5000 : 2200); }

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
    $('st').textContent = (cur || cmdOn || !$('navf').hidden ? h + ':' + m + ' · ' : st.net + ' · ') + st.bat + ' %'; if (!SOLO) viva();
    if (!SOLO) { if (ABI && !tick.c) { tick.c = 1; CASA.pide('cal', d.getFullYear() + '-' + (d.getMonth() + 1)); } fill(d, h, m, day); }
    if (!$('aod').hidden && !BZ) aod(d, h, m, day); if (BZ) pintaBrz(d, h, m, day);
  }
  if (!PANEL) { ahorra(); templa(); CASA.late(); }
  if (open || PANEL) paintPanel(bt);
}
// el labrado y el reflejo nacen en el centro del reloj
function eje() {
  const g = q('#wall .eje'); if (!g || ABI) return; const c = (M().pg[0] || []).find(i => i.k === 'clock') || { x: 0, y: 0, w: 7, h: 2 }, k = Math.max(OW / 640, OH / 360), x = PG.l + (c.x + c.w / 2) * (OW - PG.l - PG.r) / 18, y = PG.t + (c.y + c.h / 2) * (OH - PG.t - PG.b) / 4;
  const v = 'translate(' + ((x - (OW - 640 * k) / 2) / k).toFixed(1) + ' ' + ((y - (OH - 360 * k) / 2) / k).toFixed(1) + ')'; if (g._v !== v) { g._v = v; g.setAttribute('transform', v); $('wall').style.transformOrigin = x + 'px ' + y + 'px'; }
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
    box: '-102 -72 204 112',
    s: (d, P, h, m) => '<text x="-101" y="-16" class="disp" textLength="202" lengthAdjust="spacingAndGlyphs" style="fill:var(--ink);font:300 62px var(--font);font-stretch:125%">' + h + ':' + m + '</text>',
    m: (d, off) => { const c = d.getMinutes() + (off ? 0 : d.getSeconds() / 60), k = 6.5; let t = ''; for (let i = Math.ceil(c - 16); i <= c + 16; i++) { const x = ((i - c) * k).toFixed(2), M = (i + 60) % 60, b = M % 5 === 0; t += '<path d="M' + x + ' 10v' + (b ? 14 : 7) + '" style="stroke:var(--ink);stroke-width:' + (b ? .8 : .5) + ';opacity:' + (b ? 1 : .5) + '"/>' + (b ? '<text x="' + x + '" y="33" text-anchor="middle" style="fill:var(--ac2);font:400 7.500px var(--font)">' + two(M) + '</text>' : ''); } return t + '<path d="M0 3V24" style="stroke:var(--acc);stroke-width:1.800"/>'; } },
  terminal: { // Búnker: todo es texto
    html: (d, h, m) => { const n = Math.round(st.bat / 10); return '<div class="term"><b>' + h + ':' + m + '</b>' + [['fecha', d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })], ['carga', '[' + '##########'.slice(0, n) + '..........'.slice(n) + '] ' + st.bat], ['red', st.net], ['temp', st.temp + ' °C'], ['avisos', st.nots.length]].map(r => '<span><i>' + r[0] + '</i>' + esc(r[1]) + '</span>').join('') + '</div>'; } }
};
// monta la esfera en su sitio; solo se rehace la capa que cambia
function dial(el, k, d, off, h, m, W) {
  const D = DIAL[k], P = off ? S.aodw.includes('pal') : !todas().some(L => L.some(i => i.k === 'pal')), box = D.box || '-100 -100 200 200';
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
  cielo: { n: 'Cielo', d: 'Los grados y cómo está', h: () => { const r = CIE && CIE.reposo(); return r ? aw(r[1], r[0], '') : ''; } },
  note: { n: 'Última nota', d: 'La puede leer cualquiera que mire', h: () => aw('Nota', esc(S.notes.length ? S.notes[0].t.slice(0, 40) : 'Sin notas'), '', 1) },
  cal: { n: 'Calendario', d: 'El mes entero', h: () => '<span class="two">' + month() + '</span>' }
};
function aod(d, h, m, day) {
  const E = $('aod'), p = PalBase.raw(M().c, M().t), k = (PalBase.tema(M().t) === 'cristal' || PalBase.tema(M().t) === 'nubes') ? [p.acc[0], Math.max(p.acc[1], 30), 78] : PalBase.tema(M().t) === 'clasico' ? [p.acc[0], 45, 82] : p.acc, c = (l, s) => 'hsl(' + Math.round(k[0]) + ',' + Math.round(s) + '%,' + l + '%)';
  // sobre negro puro; en AMOLED solo se encienden estas líneas
  [['--aa', c(Math.max(64, Math.min(80, k[2])), k[1])], ['--ai', c(84, Math.min(k[1], 6))], ['--al', c(26, k[1] * .5)], ['--al2', c(42, k[1] * .4)]].forEach(v => E.style.setProperty(v[0], v[1]));
  const k2 = M().clock, z = new Date(d), B = E.firstChild; z.setSeconds(0);
  if (!B.firstChild) B.innerHTML = '<div class="hr"></div><div class="lado"><span class="dt"></span><div class="ws"></div></div>';
  if (DIAL[k2]) { B.children[0]._h = ''; dial(B.children[0], k2, z, 1, h, m); } else { B.firstChild._k = ''; put(B.children[0], '<div class="nm">' + (k2 === 'letras' ? words(d.getHours(), d.getMinutes()) : h + ':' + m) + '</div>' + (S.aodw.includes('pal') ? face('sueño', null, 'z', null, 1) : '')); }
  const Z = B.children[1].children; put(Z[0], k2 === 'terminal' ? '' : esc(day) + (S.tmp ? '<br>Quedan ' + fmt(tmMs() + 999) : '')); put(Z[1], S.aodw.filter(k => AODW[k] && AODW[k].h).map(k => AODW[k].h()).join(''));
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
  const ll = CIE && !st.nots.length && h > 6 && CIE.moja(); if (ll) return ['serio', ll];
  if (h >= 12 && CASA.uvas.hoy()) return ['feliz', 'Hoy hay uvas. Están en Tiempo'];
  if (h >= 23 || h < 7) return ['sueño', 'Es tarde, ¿no duermes?'];
  return ['bien', st.nots.length ? 'Te ha escrito ' + (st.nots[0].t || st.nots[0].a) : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'];
}
// su armario
const ROPA = {
  corona: '<path class="pa" d="M52 24L45-2 63 10 77-9 91 9 109-3 104 23Q78 13 52 24z"/>',
  antena: '<path class="pc" d="M64 18Q60 4 52-2"/><circle class="pa" cx="50" cy="-4" r="7"/>',
  cascos: '<path class="pc" style="stroke-width:11" d="M32 54A48 48 0 0 1 126 48"/><path class="pq" d="M32 54A48 48 0 0 1 126 48"/><rect class="pa" x="22" y="46" width="17" height="30" rx="8"/><rect class="pa" x="119" y="40" width="17" height="30" rx="8"/>',
  casco: '<path class="pa" d="M35 42Q43 10 80 10T125 40Q80 26 35 42z"/><circle class="pa" cx="80" cy="20" r="7" style="fill:var(--rw)"/>',
  gafas: '<rect class="pv" x="40" y="37" width="39" height="58" rx="18"/><rect class="pv" x="86" y="37" width="39" height="58" rx="18"/><path class="pc" style="stroke-width:4" d="M79 62q3.500-4 7 0"/>',
  cinta: '<path class="pa" d="M36 44Q40 30 47 24 80 12 114 26 121 33 124 43 80 25 36 44z"/><path class="pa" d="M121 33l17-9-3 13 9 9-19-2z"/>',
  gorro: '<path class="pa" d="M44 28Q58-10 98 0 130 6 140 34 118 18 113 30 78 14 44 28z"/><path class="pf2" d="M40 33Q78 10 117 33q3 6-3 7Q78 20 44 40q-7-2-4-7z"/><circle class="pf2" cx="141" cy="37" r="8"/>',
  burbuja: '<circle cx="80" cy="60" r="60" style="fill:rgba(255,255,255,.07);stroke:var(--m);stroke-width:3"/><path d="M36 38Q46 18 68 11" style="fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round"/>'
};
const DETEMA = { liquido: 'burbuja', onix: 'corona', orbita: 'antena', neon: 'cascos', bunker: 'casco', cristal: 'burbuja', armpal: 'cascos', original: 'cascos', cosmos: 'antena', abismo: 'burbuja', alba: 'burbuja', solar: 'gafas', aurora: 'gorro', nubes: 'cinta' }, DEMODO = { estudio: 'gafas', gym: 'cinta', dormir: 'gorro' };
const puesto = W => DEMODO[S.modo && S.modo.k] || S.pal.g || (S.pal.ropa === true ? DETEMA[PalBase.tema(W.t)] || '' : '');
// el muñeco se dibuja en pal.js; `S.pal.d` fija un material, si no va a juego con el tema
function face(m, kind, id, w, off) {
  w = w || M(); const t = PalBase.PALES[S.pal.d] ? S.pal.d : PalBase.tema(w.t); if ((kind || S.pal.m) !== 'pro') return PalBase.carita(m, t);
  const r = puesto(w); return PalBase.muneco(m, t, PalBase.skin(S.pal.c, w, off), { off, auto: S.pal.c === 'auto', ropa: r ? /casco$|gorro|cinta/.test(r) ? '<g transform="translate(0 -2)">' + ROPA[r] + '</g>' : r === 'antena' || r === 'corona' ? '<g transform="translate(2 4)">' + ROPA[r] + '</g>' : ROPA[r] : '', z: r === 'burbuja' });
}
// los ojos siguen al dedo: una vez por fotograma, y no mientras pasa la página
let miraA = null; document.addEventListener('pointermove', e => { if (miraA) { miraA = e; return; } miraA = e; requestAnimationFrame(() => { const x = miraA; miraA = null; mirada(x); }); });
function mirada(e) { const g = q('#palo .look') || q('#trk:not(.pasando) .look'); if (!g) return; const r = g.getBoundingClientRect(), a = e.clientX - r.left - r.width / 2, b = e.clientY - r.top - r.height / 2, x = ROT ? b : a, y = ROT ? -a : b, l = Math.max(60, Math.sqrt(x * x + y * y)); g.setAttribute('transform', 'translate(' + x / l * 9 + ',' + y / l * 7 + ')'); const o = g.querySelector('.ojs'); if (o) o.setAttribute('transform', 'translate(' + x / l * 3.5 + ',' + y / l * 3 + ')'); }
// ------------------------------------------------------------ widgets
function month() { const d = new Date(), y = d.getFullYear(), m = d.getMonth(), o = (new Date(y, m, 1).getDay() + 6) % 7, L = new Date(y, m + 1, 0).getDate(); let s = ''; for (let i = 0; i < 7; i++) s += '<b>' + 'LMXJVSD'[i] + '</b>'; for (let i = 0; i < o; i++) s += '<span></span>'; for (let i = 1; i <= L; i++) s += i === d.getDate() ? '<u>' + i + '</u>' : '<span>' + i + '</span>'; return '<span class="cal">' + s + '</span>'; }
function daysTo() { if (!S.dia.d) return null; const a = S.dia.d.split('-'), d = new Date(); return Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
const card = (a, b, c) => '<small>' + a + '</small><strong>' + b + '</strong>' + (c ? '<small class="ex">' + c + '</small>' : ''), today = () => new Date().toDateString();
const barra = k => '<span class="mt"><i style="width:' + Math.max(0, Math.min(100, k)) + '%"></i></span>', agua = () => S.agua.d === today() ? S.agua.n : 0;
// Cada widget se dibuja según el hueco que le des: w en medias columnas, h en filas. min = lo más estrecho que aguanta.
const WID = {
  nots: { n: 'Avisos', d: 'Quién te ha escrito', go: 'panel', min: 2, w: 6, z: 2, h: (w, h) => { const L = st.nots; if (h < 2 || w < 4) return card('Avisos', L.length, ''); const m = h > 2 ? 5 : 2; return '<small>' + (L.length ? L.length + (L.length === 1 ? ' aviso' : ' avisos') : 'Avisos') + '</small>' + (L.length ? L.slice(0, m).map(n => '<span class="li' + (w > 4 ? ' cc">' + PalBase.fichas.cara(n.t || n.a) + '<span>' : '">') + '<b>' + esc(n.t || n.a) + '</b>' + esc(n.x) + (w > 4 ? '</span>' : '') + '</span>').join('') : '<strong>Todo al día</strong>'); } },
  bat: { n: 'Batería', d: 'Estrecho se vuelve una barra vertical', go: 'panel', min: 1, w: 3, z: 1, h: (w, h) => w < 2 ? '<span class="col"><i style="height:' + st.bat + '%"></i></span><b class="pc">' + st.bat + '</b>' : card(st.chg ? 'Cargando' : 'Batería', st.bat + ' %', h > 1 ? st.temp + ' °C' : '') + '<span class="wfo"><i style="width:' + st.bat + '%"></i></span>' },
  note: { n: 'Notas', d: 'La última que escribiste', c: 'n', go: 'note', min: 2, w: 4, z: 2, h: (w, h) => { const n = S.notes.filter(x => x.p)[0] || S.notes[0]; return n && n.t.trim() ? (n.c ? '<span class="wfo pap" data-pc="' + n.c + '"></span>' : '') + '<span class="wno' + (h < 2 ? ' uno' : '') + '">' + VIV.trozo(n.t) + '</span>' : '<small>Nota</small><strong>' + (n ? 'Vacía' : 'Toca para apuntar algo') + '</strong>'; } },
  cal: { n: 'Calendario', d: 'El día, o el mes si lo haces grande', go: '', min: 2, w: 5, z: 2, h: (w, h) => { const d = new Date(); return h < 2 || w < 4 ? card(d.toLocaleDateString('es-ES', { weekday: w < 3 ? 'short' : 'long' }), d.getDate(), '') : month(); } },
  sw: { n: 'Cronómetro', d: 'En marcha desde el inicio', go: 'time', min: 2, w: 2, z: 1, h: (w, h) => card(w < 3 ? 'Crono' : 'Cronómetro', fmt(swMs()), h > 1 ? S.sw.run ? 'En marcha' : swMs() ? 'En pausa' : 'Toca para abrir' : '') },
  agua: { n: 'Agua', d: 'Un toque por vaso, 8 al día', go: 'agua', min: 1, w: 4, z: 2, h: (w, h) => { const n = agua(); if (w < 2) return '<span class="col"><i style="height:' + n * 12.5 + '%"></i></span><b class="pc">' + n + '</b>'; let v = ''; for (let i = 0; i < 8; i++) v += '<i' + (i < n ? ' class="on"' : '') + '></i>'; return card('Agua', n + ' de 8', '') + (h > 1 ? '<span class="vs">' + v + '</span>' : '') + (n ? '<span class="wfo ola"><svg viewBox="0 0 400 100" preserveAspectRatio="none" style="top:' + (92 - n * 11.5) + '%"><path d="M0 7Q25 0 50 7T100 7T150 7T200 7T250 7T300 7T350 7T400 7V100H0z"/></svg></span>' : ''); } },
  dia: { n: 'Cuenta atrás', d: 'Los días que faltan', go: 'dia', min: 2, w: 2, z: 1, h: (w, h) => { const n = daysTo(); if (n == null) return card('Faltan', w < 3 ? 'Fecha' : 'Pon fecha', ''); return card(esc(S.dia.n || 'Faltan'), n > 0 ? w < 3 ? n + ' d' : n + (n === 1 ? ' día' : ' días') : n ? 'Pasó' : 'Es hoy', ''); } },
  cloud: { n: 'Nube', d: 'Espacio que te queda', go: 'cloud', min: 2, w: 4, z: 1, h: (w, h) => cl.on ? card('Nube', cl.free != null ? size(cl.free) : cl.files.length, h > 1 ? cl.free != null ? 'libres' : 'archivos' : '') + (cl.free != null && w > 2 ? barra(cl.used / (cl.used + cl.free) * 100) : '') : card('Nube', w < 3 ? 'No' : 'Sin conectar', '') },
  cielo: { n: 'Cielo', d: 'El tiempo; grande enseña las próximas horas', go: 'cielo', min: 2, w: 6, z: 2, h: (w, h) => CIE ? CIE.widget(w, h) : '' },
  hoy: { n: 'Hoy', d: 'El día, en enorme', c: 'lim', go: 'caln', min: 2, w: 6, z: 3, h: (w, h, a, b) => { const d = new Date(), s = d.toLocaleDateString('es-ES', { weekday: w < 4 ? 'short' : 'long' }); if (h < 2) return card(s, d.getDate(), ''); const z = Math.min(b * .6, a * .72); return '<span class="hoy"><b style="font-size:' + z.toFixed(0) + 'px">' + d.getDate() + '</b><span>' + esc(s) + '</span>' + (h > 2 ? '<span>' + esc(d.toLocaleDateString('es-ES', { month: 'long' })) + '</span>' : '') + '</span>'; } },
  plan: { n: 'Lo que viene', d: 'Citas, tiempo, alarmas y música', c: 'lim', go: '', min: 5, w: 8, z: 3, h: (w, h) => { const L = st.mus ? [['music', st.mus.t, st.mus.a]] : []; ['caln', 'cielo', 'alarm', 'time', 'note'].forEach(k => { if (L.length < h) { const t = asoma(k); if (t) L.push([k, nom(k), t]); } }); return L.slice(0, h).map(x => '<span class="pln" data-go="' + x[0] + '"><i>' + glyph(x[0]) + '</i><span><b>' + esc(x[1]) + '</b><small>' + esc(x[2] || '') + '</small></span></span>').join(''); } },
  sys: { n: 'Sistema', d: 'Red, memoria y espacio', go: 'panel', min: 3, w: 6, z: 2, h: (w, h) => h < 2 ? card('Red', esc(st.net), '') : [['Red', sig()], ['Memoria', st.ram], ['Espacio', st.disk], ['Temperatura', st.temp + ' °C']].map(r => '<span class="li dos"><b>' + r[0] + '</b>' + esc(r[1]) + '</span>').join('') }
};
// ------------------------------------------------------------ rejilla del inicio
const PG = { t: 10, r: 28, b: 46, l: 12 }; // márgenes de la página; a la derecha va la pestaña
let page = 0, sel2 = null, foldP = new Map();
const pgs = () => M().pg, find = el => { const t = el && el.closest && el.closest('.t'); return t ? (lst(t.dataset.p) || [])[+t.dataset.i] || null : null; };
// la pantalla de arriba del plegable es otra página, guardada aparte en `up`: se edita igual y se le puede pasar cualquier cosa de abajo
const ups = () => M().up || (M().up = [{ k: 'w:hoy', x: 0, y: 0, w: 8, h: 4 }, { k: 'w:plan', x: 8, y: 0, w: 10, h: 4 }]), lst = p => p === 'up' ? ups() : pgs()[+p], todas = () => ABI ? pgs().concat([ups()]) : pgs();
const fichas = () => document.querySelectorAll('#home .pg .t'), celda = z => z === 'up' ? { w: (OW - PG.l - PG.r) / 18, h: (ARR - 20) / 4, t: 10 - AY } : { w: (OW - PG.l - PG.r) / 18, h: (OH - PG.t - PG.b) / 4, t: PG.t };
const minW = it => it.k === 'clock' ? 4 : it.k === 'hot' ? 3 : it.k.startsWith('w:') ? WID[it.k.slice(2)].min : 2;
const cap = it => it.k === 'hot' ? it.h > 1 ? Math.floor(it.w / 2) * it.h : Math.max(1, Math.floor(it.w / 1.6)) : it.h < 2 ? 4 : Math.max(1, Math.floor(it.w / 2)) * Math.max(1, it.h > 2 ? it.h - 1 : it.h);
function build() {
  if (PANEL || SOLO) return; const P = pgs(); page = Math.max(0, Math.min(page, P.length - 1)); if (S.left) { PG.l = 28; PG.r = 12; } else { PG.l = 12; PG.r = 28; }
  const pag = (L, p) => '<div class="pg" style="left:' + (p === 'up' ? 0 : p * 100) + '%"><div class="gr" style="left:' + PG.l + 'px;right:' + PG.r + 'px">' + L.map((it, i) => '<div class="t k-' + (it.k.startsWith('w:') ? 'w w-' + it.k.slice(2) : it.k.startsWith('a:') ? 'a' : it.k) + (it === sel2 ? ' sel' : '') + (it.w < 2 ? ' fino' : it.w < 3 ? ' mini' : it.w < 6 ? ' medio' : '') + (it.h < 2 ? ' bajo' : '') + '" data-p="' + p + '" data-i="' + i + '" style="left:' + it.x / .18 + '%;top:' + it.y * 25 + '%;width:' + it.w / .18 + '%;height:' + it.h * 25 + '%"><div class="c"></div></div>').join('') + '</div></div>'; $('trk').innerHTML = P.map(pag).join(''); $('alto').innerHTML = ABI ? pag(ups(), 'up') : '';
  slide(0); tick(); icoPaint(); cristal();
}
// mientras pasa la página, Pal se está quieto: así no se recoloca nada
function slide(dx, ms) { if (dx || ms) mide(); const T = $('trk'); if (dx || ms) { T.classList.add('pasando'); clearTimeout(slide.t); slide.t = setTimeout(() => T.classList.remove('pasando'), (ms || 0) + 160); } T.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(.22,1,.36,1)' : 'none'; T.style.transform = 'translateX(' + (-page * OW + dx) + 'px)'; put($('dots'), pgs().map((x, i) => '<button data-pg="' + i + '" aria-label="Página ' + (i + 1) + '"' + (i === page ? ' class="on"' : '') + '></button>').join('')); }
function toPage(n, ms) { page = Math.max(0, Math.min(pgs().length - 1, n)); slide(0, ms == null ? 380 : ms); }
function fill(d, h, m, day) {
  [].forEach.call(fichas(), el => {
    const it = find(el), c = el.firstChild; if (!it) return; const g = celda(el.dataset.p), w = it.w * g.w - 8, hh = it.h * g.h - 8; let H = '';
    if (it.k === 'clock') {
      const k = M().clock; if (DIAL[k]) { if (!c._k) c.innerHTML = '<div class="dl"></div>'; c._k = 1; const D = DIAL[k], r = k === 'cinta' ? 1.82 : 1, s = Math.min(w, hh * r); dial(c.firstChild, k, d, 0, h, m); if (!D.html) { const e = c.firstChild.firstChild.style; e.width = s + 'px'; e.height = s / r + 'px'; } return; }
      c._k = 0; const t = k === 'doble' ? h + '<br>' + m : k === 'letras' ? words(d.getHours(), d.getMinutes()).replace(/\n/g, '<br>') : h + ':' + m, z = k === 'letras' ? Math.min(w / 6.6, hh / 3.4) : k === 'doble' ? Math.min(w / 1.2, hh / 2.05) : Math.min(w / ({ bunker: 2.02, clasico: 2.32, orbita: 2.75 }[PalBase.tema(M().t)] || 2.42), hh * .82);
      H = '<b class="hh" style="font-size:' + z.toFixed(1) + 'px">' + t + '</b>' + (hh > z * (k === 'grande' ? 1 : 2) + 26 && k !== 'doble' ? '<span class="fe">' + esc(day) + '</span>' : '');
    } else if (it.k === 'pal') { const q2 = mood(), s = Math.min(w, hh); H = '<button data-go="pal" aria-label="Pal: ' + esc(q2[1]) + '"><span class="aro" style="width:' + s + 'px;height:' + s + 'px">' + face(q2[0], null, 'd') + '</span>' + (w > s * 1.9 ? '<span class="dice">' + esc(q2[1]) + '</span>' : '') + '</button>'; }
    else if (it.k === 'hot') H = '<div class="ho">' + rej(it.a.slice(0, cap(it)), it.h > 1 ? Math.floor(it.w / 2) : Math.max(1, Math.min(cap(it), it.a.length)), it.h) + '</div>';
    else if (it.k === 'dir') {
      const n = cap(it);
      if (it.h < 2) H = '<button data-dir="1" aria-label="' + esc(it.n || 'Carpeta') + '"><span class="mini4">' + it.a.slice(0, 4).map(k => '<i data-ic="' + esc(k) + '">' + glyph(k) + '</i>').join('') + '</span></button>';
      else { const pn = Math.max(1, Math.ceil(it.a.length / n)), f = Math.min(foldP.get(it) || 0, pn - 1); H = '<div class="fo">' + rej(it.a.slice(f * n, f * n + n), Math.max(1, Math.floor(it.w / 2)), Math.max(1, n / Math.max(1, Math.floor(it.w / 2)))) + '</div><button class="pu" data-fp="1" aria-label="Más apps de la carpeta">' + (pn > 1 ? Array(pn + 1).join('.').split('').map((x, i) => '<i' + (i === f ? ' class="on"' : '') + '></i>').join('') : '<span>' + esc(it.n || '') + '</span>') + '</button>'; }
    } else if (it.k.startsWith('w:')) { const W = WID[it.k.slice(2)]; H = '<button class="' + (W.c || '') + '" data-go="' + (W.go || '') + '"' + (it.w < 2 ? ' aria-label="' + W.n + '"' : '') + '>' + W.h(it.w, it.h, w, hh) + '</button>'; }
    else H = app(it.k.slice(2));
    if (c._h !== H) { const pasa = it.k === 'clock' && c._h && c._z === w + '.' + hh; c._z = w + '.' + hh; put(c, H); if (pasa) c.firstChild.classList.add('pasa'); el._ic = 1; icoPaint(el); }
  });
}
const rej = (L, c, r) => { let s = ''; for (let y = 0; y < r; y++) { s += '<div>'; for (let x = 0; x < c; x++) s += L[y * c + x] ? app(L[y * c + x]) : '<span class="ap"></span>'; s += '</div>'; } return s; };
// los iconos de las apps instaladas llegan de Android y se guardan
// apps instaladas: con el material del tema (tinte.js) o con su icono de siempre
const capasDe = p => N ? { i: appIcon(p), f: N.capa ? N.capa(p, 'f') : '', m: N.capa ? N.capa(p, 'm') : '' } : { i: appIcon(p) };
function icoApp(i, p) {
  const tin = S.tin && !S.ori.includes(p), v = p + '|' + (tin ? pack() + document.body.className.split(' ')[0] + M().c : ''); if (i._v === v && i.firstChild) return; i._v = v;
  const suyo = () => { const u = appIcon(p); const nm = String((i.parentNode && i.parentNode.dataset.pn) || (i.dataset.ic || '').split('|')[1] || '?').trim(); /* sin icono: su letra */ i.innerHTML = u ? '<img alt="" src="' + u + '">' : '<b class="vv-let" style="--fh:' + PalBase.fichas.tinta(nm) + '">' + esc(nm.charAt(0).toUpperCase()) + '</b>'; i.classList.add('im'); };
  if (!tin) return suyo(); PalBase.tinte(p, pack(), () => capasDe(p), h => { if (i._v !== v) return; if (!h) return suyo(); i.classList.remove('im'); i.innerHTML = h; });
}
function icoPaint(el) { [].forEach.call((el || $('home')).querySelectorAll('[data-ic^="p:"]'), i => icoApp(i, i.dataset.ic.slice(2).split('|')[0])); }
// ---- colocar cosas
const choca = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function hueco(L, it, cx, cy) { let best = null, bd = 1e9; for (let y = 0; y + it.h <= 4; y++) for (let x = 0; x + it.w <= 18; x++) { const t = { x, y, w: it.w, h: it.h }; if (L.some(o => o !== it && choca(o, t))) continue; const d = Math.abs(x - cx) / 2 + Math.abs(y - cy) + (it.w === 2 && x % 2 ? .3 : 0); if (d < bd) { bd = d; best = t; } } return best; }
// pone `it` en (x,y) de la página p; lo que estorbe se aparta al hueco más cercano. Si no cabe, no toca nada.
function place(p, it, x, y, w, h) {
  const L = lst(p), de = todas().find(l => l.includes(it)), was = [it.x, it.y, it.w, it.h]; w = w || it.w; h = h || it.h; x = Math.max(0, Math.min(18 - w, x)); y = Math.max(0, Math.min(4 - h, y));
  const box = { x, y, w, h }, hits = L.filter(o => o !== it && choca(o, box)), rest = L.filter(o => o !== it && !hits.includes(o)), moved = [], fake = [box];
  if (hits.length === 1 && de === L && hits[0].w === was[2] && hits[0].h === was[3] && w === was[2] && h === was[3] && !choca({ x: was[0], y: was[1], w, h }, box)) moved.push([hits[0], was[0], was[1]]);
  else for (const o of hits.sort((a, b) => b.w * b.h - a.w * a.h)) { const s = hueco(rest.concat(fake), o, o.x, o.y); if (!s) return false; fake.push(s); moved.push([o, s.x, s.y]); }
  moved.forEach(m => { m[0].x = m[1]; m[0].y = m[2]; }); it.x = x; it.y = y; it.w = w; it.h = h; if (de !== L) { if (de) de.splice(de.indexOf(it), 1); L.push(it); } return true;
}
function add(it) { // primer hueco desde la página actual; si no hay, página nueva
  const P = pgs(); for (let n = 0; n < P.length; n++) { const p = (page + n) % P.length, s = hueco(P[p], it, 0, 0); if (s) { it.x = s.x; it.y = s.y; P[p].push(it); sel2 = it; page = p; return true; } if (ABI && !n) { const u = hueco(ups(), it, 0, 0); if (u) { it.x = u.x; it.y = u.y; ups().push(it); sel2 = it; return true; } } }
  if (P.length >= 6) { toast('No cabe nada más'); return false; } it.x = it.y = 0; P.push([it]); sel2 = it; page = P.length - 1; return true;
}
function quitar(it) { todas().forEach(L => { const i = L.indexOf(it); if (i >= 0) L.splice(i, 1); }); if (sel2 === it) sel2 = null; }
function limpia() { const P = pgs(); for (let i = P.length - 1; i > 0; i--) if (!P[i].length) P.splice(i, 1); if (page >= P.length) page = P.length - 1; }
function paintPanel() {
  q('#bat i').style.width = st.bat + '%'; q('#bat b').textContent = st.bat + ' %'; q('#bat span').textContent = (st.chg ? 'Cargando' : st.bat <= 15 ? 'Toca cargar ya' : 'Batería') + ' · ' + st.temp + ' °C';
  put($('qk'), [['torch', 'Linterna', st.torch], ['wifi', 'WiFi', st.net === 'WiFi'], ['bt', 'Bluetooth', !!st.bt], ['moon', 'Reposo', false], ['cap', 'Captura', false]].filter(b => MV.hay(mov, b[0]) && (b[0] !== 'torch' || mov.flash || !PANEL)).map(b => '<button data-q="' + b[0] + '" aria-label="' + b[1] + '"' + (b[2] ? ' class="on"' : '') + '>' + ico(b[0]) + '</button>').join(''));
  put($('mod'), Object.keys(MODO).map(k => '<button data-modo="' + k + '" aria-pressed="' + !!(S.modo && S.modo.k === k) + '">' + ico(MODO[k][1]) + '<span>' + MODO[k][0] + '</span></button>').join(''));
  if (document.activeElement !== $('volr')) $('volr').value = st.vol; if (document.activeElement !== $('brir') && st.bri != null) $('brir').value = st.bri; $('bri').style.display = S.pan.vol && st.bri != null ? '' : 'none'; put($('bria'), ico('bri')); $('bria').className = st.aut ? 'on' : ''; $('bria').setAttribute('aria-pressed', !!st.aut); $('bria').disabled = !st.luz;
  $('vol').style.display = S.pan.vol ? '' : 'none'; ['volr', 'brir'].forEach(k => $(k).style.setProperty('--v', $(k).value / 100)); $('bat').classList.toggle('poca', st.bat <= 15 && !st.chg);
  put($('wsw'), S.pan.mundos ? S.worlds.map((w, i) => '<button data-mw="' + i + '" aria-pressed="' + (i === S.w) + '"><i style="background:' + PalBase.pal(w.c, w.t).acc + ';border-color:' + PalBase.pal(w.c, w.t).bg + '"></i>' + esc(w.n) + '</button>').join('') : '');
  put($('info'), S.pan.info ? [['Red', sig()], ['Memoria en uso', st.ram], ['Espacio usado', st.disk], ['Pulso', 'Sin sensor'], ['Modelo', st.model]].map(r => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') : '');
  if (!come && (document.activeElement || 0).id !== 'nre') put($('nots'), !S.pan.nots ? '' : '<h2>Notificaciones</h2>' + (!st.notOk ? '<p>PalOS necesita permiso para leerlas.</p><button class="big" data-q="notok">Dar permiso</button>' : (st.nots.length ? st.nots.map(tira).join('') : '<p>Todo al día.</p>') + (st.nots.length ? '<button class="zam" data-q="zam">' + face('bien', null, 'zm') + '<span>Que se los coma Pal</span></button>' : '') + (st.notOk && comidos().length ? '<button class="nli" data-q="comi">' + (verC ? 'Esconder' : 'Ver') + ' lo que se ha comido</button>' + (verC ? comidos().map(n => '<div class="nt co"><small>' + esc(n.a) + ' · ' + new Date(n.h).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + '</small><b>' + esc(n.t) + '</b>' + esc(n.x) + '</div>').join('') + '<p><small>Se olvida al cerrar PalOS.</small></p>' : '') : '') + (st.demo ? '<p><small>Demo: notificaciones, memoria y modelo son de ejemplo.</small></p>' : '')));
}
// piezas de cristal del tema Líquido (y de los iconos «Cristal», que se pueden poner en cualquiera)
function cristal() {
  if (PANEL || SOLO) return; const T = PalBase.tema(M().t) === 'liquido', I = pack() === 'liquido', no = nivel() < 2 || T && $('os').classList.contains('vuela');
  PalBase.vidrio(document.querySelectorAll('#home .pg .k-w .c > button, .k-dir .c, .ho, #viva button'), no || !T); PalBase.vidrio(document.querySelectorAll('.lm, #isla, #fold > div, #oye'), no || !T, 7); PalBase.vidrio(document.querySelectorAll('#home .pg .k-a .ap i:not(.im)'), no || !I || !!PalBase.MATERIA);
}
// con poca batería: negro, sin efectos y sin sensores
let aho = false, negro = false, calor = false, medido = 0;
// Nivel de efectos: 0 ligero (`lento`), 1 normal (desenfoque sin lente), 2 a tope. En automático manda lo medido en este móvil, y baja uno si se calienta.
const firma = (st.model || '') + ' ' + mov.sdk + ' ' + (/Chrom(?:e|ium)\/(\d+)/.exec(navigator.userAgent) || [])[1];
function base() { const t = MV.tope(mov), v = S.niv; if (!v || v.m !== firma) return t; return Math.min(t, v.n + (Date.now() - v.t > 2592e5 ? 1 : 0)); } // a los tres días se le da otra oportunidad
function nivel() { return aho ? 0 : S.fx !== 'auto' ? S.fx : Math.max(0, base() - (calor ? 1 : 0)); }
function aplica() { const n = nivel(); lento = n === 0; $('os').classList.toggle('lento', lento); $('os').classList.toggle('medio', n === 1); cristal(); }
function apunta(n) { S.niv = { m: firma, n, t: Date.now() }; save(true); aplica(); }
function afloja() { tardes = 0; if (S.fx === 'auto' && nivel() > 0) apunta(nivel() - 1); }
function templa() { const c = st.temp >= 43 || calor && st.temp > 39; if (c !== calor) { calor = c; aplica(); } }
// El examen: medio segundo moviendo cristal casi invisible por encima, y a contar fotogramas
function examina(fin) {
  if (quieto() || SOLO || PANEL) return fin && fin(nivel()); const e = document.createElement('div'); e.className = 'fill exa'; e.innerHTML = '<i></i><i></i><i></i>'; $('os').appendChild(e); let n = 0, a = 0, L = [];
  const f = t => { if (a) L.push(t - a); a = t; [].forEach.call(e.children, (c, i) => { c.style.transform = 'translate(' + (Math.sin(n / 6 + i) * 60).toFixed(1) + 'px,' + (i * 30 + n) + 'px)'; }); if (++n < 40) return requestAnimationFrame(f); $('os').removeChild(e); L = L.slice(6).sort((x, y) => x - y); medido = L[L.length * .7 | 0]; apunta(Math.min(MV.tope(mov), MV.segun(medido))); if (fin) fin(nivel()); }; requestAnimationFrame(f);
}
function ahorra() {
  const o = S.aho === 'si' || S.aho === 'auto' && st.bat > 0 && st.bat <= 20 && !st.chg, n = o && (S.aho === 'si' || st.bat <= 10); if (o === aho && n === negro) return; const antes = aho; aho = o; negro = n; /* al 20 % solo se van los efectos; el fondo negro, al 10 % o si se pide siempre */ aplica(); if (N && o !== antes) N.ahorro(o); look(); if (!PANEL && !SOLO && o && S.aho === 'auto') toast(n ? 'Fondo negro para llegar: queda un ' + st.bat + ' %' : 'Ahorro puesto: queda un ' + st.bat + ' %');
}
// los tonos que se confunden pasan a azul o a ámbar
const vale = c => { if (!S.dal || c[1] < 12) return c; const h = (c[0] + 360) % 360, a = h < 100 || h > 320; return [a ? 40 : 214, Math.max(c[1], 70), a ? Math.max(c[2], 34) : c[2]]; };
// fondos claros: con un tema oscuro llevan un velo del color del tema para que se lea la hora
const CLARAS = ['nubes', 'ocaso', 'burbujas', 'lava', 'seda', 'dunas', 'cumbres', 'arrecife'], FUERTES = ['saturno', 'lunas', 'eclipse', 'solar', 'marino', 'medusas', 'aurora', 'bokeh', 'espacio', 'galaxia', 'limbo'];
function look() {
  const m = M(), R = document.documentElement.style, cl = PalBase.tema(m.t) === 'cristal' || PalBase.tema(m.t) === 'liquido' || PalBase.fam(m.t) === 'armpal' || PalBase.tema(m.t) === 'nubes'; PalBase.paint(negro ? { t: 'orbita', c: vale(m.c) } : { t: m.t, c: vale(m.c) }); if (negro) { R.setProperty('--bg', '#000'); R.setProperty('--lo', '#0b0b0b'); R.setProperty('--sh', '#000'); R.setProperty('--stp', '#111'); }
  if (S.contra) { const I = PalBase.raw(m.c, m.t).ink[2] > 50 || negro ? '#fff' : '#000'; R.setProperty('--ink', I); R.setProperty('--ed', I); if (m.t !== 'clasico') { R.setProperty('--si', I); R.setProperty('--tl', I === '#fff' ? '#1c1c1c' : cl ? '#fff' : '#eee'); } } document.body.className = PalBase.clase(m.t) + ' ' + (PANEL ? 'panel ' : '') + (SOLO ? 'solo ' : '') + (m.t === 'clasico' ? '' : 'lux ') + (N ? '' : 'web ') + (S.left ? 'L ' : '') + m.shape + ' q-' + pack() + (S.nom ? ' nom' : '') + (editing ? ' ed' : '') + (negro ? ' aho' : '') + (S.contra ? ' contra' : '') + (S.dal ? ' dal' : '') + (S.letra ? ' l' + S.letra : '') + (mov.oido ? '' : ' nomic') + INT.clases(); { const T = INT.tonos(PalBase.raw(vale(m.c), m.t), PalBase.fam(m.t), negro); R.setProperty('--pa', T[0]); R.setProperty('--car', T[1]); const Z = VIV.luz(PalBase.raw(vale(m.c), m.t), PalBase.fam(m.t), negro || S.contra, !S.ui.r, lento, negro); for (const k in Z) R.setProperty('--' + k, Z[k]); }
  $('grip').style.top = S.y + '%'; $('os').classList.toggle('rest', !$('aod').hidden); if (PANEL) return;
  let ph = null; if (m.wall === 'foto') try { ph = localStorage.getItem('palfoto' + S.w); } catch (e) {}
  if (negro) ph = null; $('foto').hidden = !ph; if (ph && $('foto').src !== ph) $('foto').src = ph; { const os = !ph && PalBase.raw(m.c, m.t).ink[2] > 50, v = os && CLARAS.includes(m.wall), s = os && !v && FUERTES.includes(m.wall) && (['onix', 'neon', 'bunker'].includes(PalBase.tema(m.t)) || ['onix', 'cosmos'].includes(pack())); $('veil').hidden = !ph && !v && !s; $('veil').className = 'fill' + (v ? ' vclar' : s ? ' vfuer' : ''); document.body.classList.toggle('escen', os && (v || FUERTES.includes(m.wall))); } put($('wall'), ph ? '' : (WALL[m.wall] || WALL[TEMA[m.t].wall])('w')); $('wall').style.transform = m.wall === 'soleil' ? 'rotate(' + lx * 24 + 'deg)' : 'none'; $('lz').hidden = !!ph && m.t !== 'bunker';
  if (PalBase.vestido) PalBase.vestido(pack());
  eje(); cristal(); fondoVivo(m, ph);
  if (N && N.fondo && !SOLO) { const c = (getComputedStyle($('os')).backgroundColor.match(/\d+/g) || []).map(Number); if (c.length === 3) { const h = '#' + c.map(x => ('0' + x.toString(16)).slice(-2)).join(''); if (h !== look.h) N.fondo(look.h = h); } }
}
// el fondo vivo: solo se mueve con el inicio (o el bloqueo) a la vista; en ahorro, con el móvil caliente o en quieto, se para donde esté
const UNI = PalBase.universo({ sitio: () => CASA.bloqueado() && document.querySelector('#bloq .bfo') || $('sky'), puesto: x => $('os').classList.toggle('univ', x),
  toca: () => S.fv !== false && !aho && !calor && !quieto() && !document.hidden && !editing && $('aod').hidden && !document.body.classList.contains('panel') && (CASA.bloqueado() || $('view').hidden && $('navf').hidden && $('fold').hidden && $('brz').hidden) && !$('trk').classList.contains('pasando'), quieta: () => lento || Date.now() - UNI.dedo > 20000 });
PalBase.alMuro = () => { clearTimeout(PalBase.alMuro.t); PalBase.alMuro.t = setTimeout(look, 30); }; PalBase.uni = UNI; UNI.dedo = Date.now(); document.addEventListener('pointerdown', () => { UNI.dedo = Date.now(); }, true);
function fondoVivo(m, ph) {
  if (PANEL || SOLO) return; const w = WALL[m.wall] ? m.wall : TEMA[m.t].wall; if (ph || negro || S.fv === false || quieto()) return UNI.pon(null);
  UNI.pon(w, WALL[w]('w'), m.t + JSON.stringify(vale(m.c)) + !!S.contra, PalBase.raw(m.c, m.t).ink[2] <= 50, Math.abs(((vale(m.c)[0] - 212) % 360 + 540) % 360 - 180) < 20 ? 0 : .42);
}
const icoC = {}; const appIcon = p => icoC[p] || (icoC[p] = N ? N.icon(p) : (PalBase.FALSAS.filter(f => f[0] === p)[0] || [])[2] || '');
function world(i) { setTimeout(() => CASA.sonidos(), 600); S.w = (i + S.worlds.length) % S.worlds.length; page = 0; sel2 = null; save(); look(); if (PANEL) tick(); else { build(); llegan($('home'), 'vv-repar'); } }
// el reflejo del soleil gira con el dedo o al inclinar el móvil, como una esfera de verdad
let lx = 0, lp = 0;
function light(x) {
  if (!S.brillo || PANEL || SOLO || lento || Math.abs(x - lx) < .02) return; lx = x; if (!lp) lp = requestAnimationFrame(() => { lp = 0; const m = M(), t = PalBase.tema(m.t);
    if (t === 'liquido' || t === 'onix') { const v = (Math.round(lx * 4) * .55).toFixed(2) + 'px', P = $('trk').children[page]; if (P && P._bx !== v && !$('trk').classList.contains('pasando') && (P._bx = v)) [].forEach.call(P.querySelectorAll('.k-w .c > button, .ho, .k-dir .c'), e => e.style.setProperty('--bx', v)); }/* solo en los cristales que se ven: en #os recalculaba la página entera */
    if (m.wall === 'soleil') $('wall').style.transform = 'rotate(' + lx * 24 + 'deg)'; else if (m.wall !== 'foto') $('wall').style.transform = $('uni') && $('uni').style ? ($('uni').style.transform = 'scale(1.05) translateX(' + (lx * 1.6).toFixed(2) + '%)') : 'scale(1.05) translateX(' + (lx * 1.6).toFixed(2) + '%)';
    $('lz').style.transform = 'translateX(' + (lx * -16).toFixed(2) + '%)'; }); // la luz va al revés que el fondo: por eso parece que hay fondo
}
// tocar el fondo o una app deja huella, y en cada material es distinta
document.addEventListener('pointerdown', e => { if (PANEL || SOLO || lento || quieto() || editing || cur || !e.target.closest('#home')) return; const c = loc(e), q = $('tq'); q.style.left = c.x + 'px'; q.style.top = c.y - $('sky').offsetTop + 'px'; q.className = ''; q.offsetWidth; q.className = 'va'; }, true);
const lim = v => Math.max(-1, Math.min(1, v));
document.addEventListener('pointermove', e => { light(lim(loc(e).x / OW * 2 - 1)); });
if (!PANEL && !SOLO) window.addEventListener('deviceorientation', e => { if (e.gamma != null && $('aod').hidden) light(lim(e.beta / 30)); });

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
// si pasar de página va a tirones, el cristal deja de doblar y se queda liso
function mide() { if (nivel() < 1 || mide.on || PalBase.tema(M().t) !== 'liquido' && pack() !== 'liquido') return; mide.on = 1; let n = 0, a = 0; const f = t => { if (!a) a = t; if (++n < 22) return requestAnimationFrame(f); mide.on = 0; const m = (t - a) / 21; if (m > 27 && m < 200 && ++tardes > 1) afloja(); }; requestAnimationFrame(f); }
function setOpen(o) {
  clearTimeout(closeT); open = o;
  if (o) { tick(); $('scrim').hidden = false; $('ps').classList.add('cae'); clearTimeout(setOpen.c); setOpen.c = setTimeout(() => $('ps').classList.remove('cae'), 700); if (islaK) isla(); }
  setX(o ? W() : 0, 260); $('grip').style.visibility = o ? 'hidden' : ''; dim();
  if (!o) closeT = setTimeout(() => { $('scrim').hidden = true; if (PANEL && N) N.panelClosed(); }, 270);
}
function begin() { clearTimeout(closeT); st = status(); paintPanel(); }
// con ~45 px de arrastre basta; un gesto rápido también vale
const drop = (x, v) => setOpen(open ? x > W() * .7 && v > -.4 : x > 45 || v > .4);
function drag(el, from) {
  let id = null, x0, y0, t0, live, lx, lt, v;
  el.addEventListener('pointerdown', e => { if (id !== null || e.target.type === 'range') return; id = e.pointerId; x0 = lx = loc(e).x; y0 = loc(e).y; lt = e.timeStamp; v = 0; live = false; if (!from()) { el.setPointerCapture(id); } });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return; const c = loc(e), dir = S.left ? 1 : -1, dx = (c.x - x0) * dir;
    if (!live) { if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(c.y - y0)) return; live = true; el.setPointerCapture(id); begin(); }
    const dt = e.timeStamp - lt; if (dt > 0) { v = (c.x - lx) * dir / dt; lx = c.x; lt = e.timeStamp; } setX(from() + dx);
  });
  const end = e => { if (e.pointerId !== id) return; id = null; if (live) { drop(X, e.timeStamp - lt > 80 ? 0 : v); el._drag = Date.now(); } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
drag($('grip'), () => open ? W() : 0); drag($('panel'), () => open ? W() : 0); drag($('scrim'), () => open ? W() : 0);
$('grip').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') setOpen(true); };
$('scrim').onclick = () => { if (Date.now() - ($('scrim')._drag || 0) > 100 && open) setOpen(false); };
$('panel').onclick = e => {
  const mb = e.target.closest('[data-modo]'); if (mb) return ponModo(mb.dataset.modo); const wb = e.target.closest('[data-mw]'); if (wb) { world(+wb.dataset.mw); paintPanel(); if (editing) { tools(); paintEdit(); } return; }
  const b = e.target.closest('[data-q]'); if (!b || Date.now() - ($('panel')._drag || 0) < 100) return; const k = b.dataset.q; if (k === 'zam') return zampa(b); if (k === 'comi') { verC = !verC; return paintPanel(); } if (k[1] === ':') return aviso(k[0], k.slice(2), b);
  if (k === 'torch') torch(!st.torch);
  else if (k === 'cap') { setOpen(false); setTimeout(() => CASA.pide('captura'), 380); }
  else if (k === 'moon') { if (N && PANEL) { setOpen(false); N.rest(); } else { setOpen(false); rest(true); } }
  else if (N) { N.settings(k); setOpen(false); }
  else toast('En el Armpal abre los ajustes de ' + (k === 'wifi' ? 'WiFi' : 'Bluetooth'));
};
$('volr').oninput = e => { demoVol = +e.target.value; if (N) N.volume(demoVol); }; $('volr').onchange = e => e.target.blur();
$('vol').insertAdjacentHTML('afterbegin', ico('vol'));
// brillo: la primera vez Android pide permiso; se pide al soltar, no a media pasada
const brillo = (v, fin) => { if (N) { if (N.brillo && !N.brillo(v, fin) && fin) { toast('Deja a PalOS cambiar los ajustes y vuelve'); setOpen(false); } } else if (v < 0) demoA = !demoA; else { demoB = v; demoA = false; } };
$('brir').oninput = e => brillo(+e.target.value, false); $('brir').onchange = e => { brillo(+e.target.value, true); e.target.blur(); tick(); }; $('bria').onclick = e => { e.preventDefault(); vib(8); brillo(-1, true); tick(); paintPanel(); };
function torch(on) { if (N && mov.flash && !lamp) { if (!N.torch(on)) toast('La linterna está ocupada'); } else if (PANEL || SOLO) toast('Enciéndela desde el inicio'); else { lamp = on; $('lamp').hidden = !on; if (on) { setOpen(false); VIV.lampara(); } } tick(); }

// ------------------------------------------------------------ reposo
let idle = Date.now();
function dim() { if (N && !PANEL && !SOLO) N.dim(!$('aod').hidden && !open, S.aod || !!CASA && CASA.uvas.on()); }
function rest(on) { if (PANEL) return; if (!on && !$('aod').hidden && !N && S.bloq && rest.toque) CASA.bloquea(); if (on && $('aod').hidden) CASA.suena('cierra', .7); idle = Date.now(); const a = !$('aod').hidden; $('aod').hidden = !on; look(); dim(); tick(); if (a && !on) amanece(); }
$('aod').onclick = () => { if (SOLO) { if (N) { if (S.bloq) N.aBloqueo(); else N.aodClose(); } return; } rest.toque = 1; rest(false); rest.toque = 0; };
for (const t of ['pointerdown', 'keydown', 'pointermove']) document.addEventListener(t, () => idle = Date.now(), true);
setInterval(() => { if (S.aod && !aho && !PRU.ocupa() && !CASA.ocupa() && !PANEL && !SOLO && !open && !lamp && !editing && $('navf').hidden && (edit < 0 || ancha() && document.activeElement !== $('ta')) && $('aod').hidden && !BZ && !vozOn && !cmdOn && !menuL && $('cartel').hidden && cur !== 'gym' && Date.now() - idle > 30000 && !document.hidden) rest(true); }, 1000);

// ------------------------------------------------------------ apps
const APPS = { time: 'Tiempo', calc: 'Calculadora', note: 'Notas', torch: 'Linterna', web: 'Rumbo', cloud: 'Nube', apps: 'Apps', moon: 'Reposo', set: 'Ajustes', phone: 'Teléfono', msg: 'Mensajes', cam: 'Cámara', music: 'Música', dia: 'Cuenta atrás', gal: 'Galería', mail: 'Correo', cont: 'Contactos', maps: 'Mapas', caln: 'Calendario', alarm: 'Alarmas', store: 'Tienda', down: 'Descargas', sys: 'Móvil', wifi: 'WiFi', bt: 'Bluetooth', panel: 'Panel', edit: 'Personalizar', agua: 'Agua', gym: 'Series', cartel: 'Cartel', rec: 'Recientes', ia: 'Pal', arch: 'Archivos', copia: 'Copiado', brz: 'Brazal', cielo: 'Cielo', graba: 'Grabadora', enl: 'Enlace', tonos: 'Tonos y volumen', cap: 'Captura', elige: '¿Con cuál?', movil: 'Tu Armpal', idis: 'Idioma', test: 'Modo TEST', salir: 'Cambiar de OS', vuelta: 'Volver a Android', ui: 'Interfaz' };
const puede = k => MV.hay(mov, k), EXT = ['phone', 'msg', 'cam', 'music', 'gal', 'mail', 'cont', 'maps', 'caln', 'alarm', 'store', 'down', 'sys', 'wifi', 'bt'].filter(puede), MIAS = ['music', 'gal', 'caln', 'alarm', 'phone', 'cam'].filter(puede), propia = k => S.casa && MIAS.includes(k), OWN = ['web', 'ia', 'cloud', 'cielo', 'graba', 'enl', 'arch', 'copia', 'brz', 'cap', 'note', 'calc', 'time', 'torch', 'moon', 'gym', 'cartel', 'apps', 'set', 'dia', 'agua', 'panel', 'edit', 'rec'];
// claves de app: 'web' (de PalOS o del sistema), 'p:componente|Nombre' (instalada), 's:Nombre|https://...' (web)
const nom = k => /^[ps]:/.test(k) ? k.slice(2).split('|')[k[0] === 'p' ? 1 : 0] : APPS[k] || k, pack = () => M().pack || PalBase.tema(M().t), glyph = k => k[1] === ':' ? k[0] === 's' ? PalBase.letra(nom(k), pack()) : '' : k === 'ia' ? face('bien', 'pro', 'ic') : PalBase.icono(k, pack());
const app = k => '<button class="ap" data-go="' + esc(k) + '" aria-label="' + esc(nom(k)) + '"><i data-ic="' + esc(k) + '">' + glyph(k) + '</i><span>' + esc(nom(k)) + '</span></button>', btn = app;
$('nav').innerHTML = [['rec', 'Recientes', '<path d="M5 12h14"/>'], ['home', 'Inicio', '<circle cx="12" cy="12" r="7"/>'], ['back', 'Atrás', '<path d="M18 5L6 12l12 7"/>']].map(b => '<button data-nb="' + b[0] + '" aria-label="' + b[1] + '"><svg class="i" viewBox="0 0 24 24">' + b[2] + '</svg></button>').join('');
$('nav').onclick = e => { const b = e.target.closest('[data-nb]'); if (!b) return; const k = b.dataset.nb; vib(6); if (k === 'back') back(); else { cmd(false); const v = deAqui(); cierra($('navf')); if (k === 'rec') { if (cur === 'rec') deVuelta(); else { go('rec'); vengo = v; } } else { if (cur) home(); else toPage(0); tick(); } } };
$('dots').onclick = e => { const b = e.target.closest('[data-pg]'); if (b) toPage(+b.dataset.pg); };
let cur = null, cur2 = null, edit = -1;
const DOS = ['note', 'calc', 'time', 'cloud', 'dia', 'apps', 'set', 'ia', 'music', 'gal', 'arch', 'caln', 'alarm', 'phone', 'copia', 'brz', 'cielo', 'graba'].filter(puede); // las que caben a medias: las de PalOS
const pane = k => cur === k ? $('p0') : cur2 === k ? $('p1') : null;
// la línea también parte la pantalla
function reparte() { const o = $('view'), d = cur2 && !SEP(); o.classList.toggle('dosp', !!d); o.classList.toggle('dosv', !!cur2 && SEP()); $('p1').hidden = !cur2; $('raya').hidden = !d; $('p0').style.width = d ? S.div + '%' : ''; $('raya').style.left = S.div + '%'; alta(); }
// ---- las dos mitades del plegable
const MESA = ['calc', 'music', 'phone', 'caln', 'cam']; // arriba se mira y abajo se toca, dentro de la misma app
const dosM = el => grande() || el === $('view') && (!!cur2 || SEP() && MESA.includes(cur));
function alta() { // lo que ocupa cada una: una pantalla o las dos
  [$('view'), $('navf')].forEach(e => { e._al = ABI ? dosM(e) ? AY + ABJ - 46 : ARR : 0; e.style.height = ABI ? e._al + 'px' : ''; }); $('view').classList.toggle('anc', ancha()); $('view').classList.toggle('mesa', !cur2 && (SEP() ? MESA.includes(cur) : UNA && grande() && cur === 'calc')); botGran();
}
// a 180 grados, una app sola tiene sitio para enseñar la lista y lo abierto a la vez
const ancha = () => UNA && grande() && !cur2;
const RA = el => ({ x: 0, y: ABI ? -AY : 0, w: OW, h: ABI && el._al || OH - 46 }); // dónde descansa una app abierta
function botGran() { const nv = !$('navf').hidden, s = ABI && (nv || !$('view').hidden && cur && !cur2 && !(SEP() && MESA.includes(cur))), g = grande(); $('gra').hidden = !s; if (s) { put($('gra'), ico(g ? 'uno' : 'dosm')); $('gra').setAttribute('aria-label', g ? UNA ? 'Solo en la mitad de arriba' : 'Solo en la de arriba' : UNA ? 'Usar la pantalla entera' : 'Usar las dos pantallas'); } raton(s && SEP() && !g); }
$('gra').onclick = () => { gran = !grande(); alta(); renota(); };
function renota() { if (pane('set')) draw('set'); if (pane('dia')) draw('dia'); if (!pane('note')) return; if (!ancha() && edit >= 0 && document.activeElement !== $('ta')) endNote(); const a = document.activeElement === $('ta') && $('ta'), p = a && a.selectionStart; draw('note'); if (a && $('ta')) { $('ta').focus(); $('ta').setSelectionRange(p, p); } }
// la bisagra: al llegar a plano las dos mitades se juntan, y al doblarlo se separan. No se redibuja nada, así que lo que estés escribiendo sigue ahí
function dobla(a) { if (a != null) { if (!isFinite(a)) return; ANG = Math.max(0, Math.min(180, +a)); } const v = esUna(); if (v === UNA) return; F.slice().forEach(f => { baja(f); asienta(f); }); gran = null; fit(); reparte(); renota(); if (!document.hidden && (!$('hola') || $('hola').hidden)) CASA.suena(v ? 'despliega' : 'pliega', .7); vib(12); cierraMenu(); tick(); }
// doblado, la mitad de abajo puede ser el ratón de la app de arriba: arrastrar mueve la flecha, tocar pulsa, y el borde (o dos dedos) sube y baja
let RX = 420, RY = 180;
function raton(v) { if ($('rat').hidden && v) put($('rat'), ico('raton')); $('rat').hidden = !v; const on = v && S.rat; $('rat').setAttribute('aria-pressed', !!on); $('pad').hidden = $('fle').hidden = !on; if (on) flecha(0, 0); }
function flecha(x, y) { RX = Math.max(2, Math.min(OW - 6, RX + x)); RY = Math.max(2, Math.min(ARR - 6, RY + y)); $('fle').style.transform = 'translate(' + RX + 'px,' + (RY - AY) + 'px)'; }
// lo que hay debajo de la flecha, también dentro de Rumbo en la demo
function bajo() { const r = $('os').getBoundingClientRect(), x = r.left + RX * EZ, y = r.top + (RY - AY) * EZ, f = $('fle'); f.hidden = true; let e = document.elementFromPoint(x, y); f.hidden = false; if (e && e.tagName === 'IFRAME') try { const q = e.getBoundingClientRect(), i = e.contentDocument.elementFromPoint((x - q.left) * e.offsetWidth / q.width, (y - q.top) * e.offsetHeight / q.height); if (i) e = i; } catch (x) { } return e && !$('pad').contains(e) ? e : null; }
function rueda(dy) { let e = bajo(); while (e && e.nodeType === 1) { const w = e.ownerDocument.defaultView, o = w.getComputedStyle(e).overflowY; if (e.scrollHeight > e.clientHeight + 1 && (o === 'auto' || o === 'scroll' || e === e.ownerDocument.scrollingElement)) { e.scrollTop += dy; return; } e = e.parentElement; } }
function pulsa() { const e = bajo(); if (!e) return; const w = e.ownerDocument.defaultView, i = e.closest('input,textarea,select'); if (i) i.focus(); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, view: w })); vib(10); $('fle').classList.remove('toc'); $('fle').offsetWidth; $('fle').classList.add('toc'); }
$('rat').onclick = () => { S.rat = !S.rat; save(true); botGran(); };
{ const P = $('pad'), D = new Map(); let m = 0, t0 = 0, dos = false, borde = false;
  P.onpointerdown = e => { if (e.target.closest('button')) return; e.preventDefault(); try { P.setPointerCapture(e.pointerId); } catch (x) { } const l = loc(e); if (!D.size) { m = 0; t0 = Date.now(); dos = false; borde = l.x > OW - 74; } else dos = true; D.set(e.pointerId, l); };
  P.onpointermove = e => { const a = D.get(e.pointerId); if (!a) return; const l = loc(e), x = l.x - a.x, y = l.y - a.y; m += Math.abs(x) + Math.abs(y); D.set(e.pointerId, l); if (dos) rueda(-y); else if (borde) rueda(y * 1.6); else { const k = 1.1 + Math.min(1.5, Math.hypot(x, y) / 14); flecha(x * k, y * k); } };
  P.onpointerup = e => { if (!D.delete(e.pointerId)) return; if (!D.size && !dos && !borde && m < 8 && Date.now() - t0 < 400) pulsa(); }; P.onpointercancel = e => D.delete(e.pointerId);
  P.onwheel = e => { rueda(e.deltaY); e.preventDefault(); };
}
// la app de antes se queda en su sitio mientras la nueva sube desde su icono
function resto(el) { const g = el.cloneNode(true); g.removeAttribute('id'); g.className += ' fant'; g.setAttribute('aria-hidden', 'true'); if (el === $('navf')) g.innerHTML = ''; el.parentNode.insertBefore(g, el.nextSibling); /* detrás en el árbol: lleva los mismos id y manda el primero */ setTimeout(() => { if (g.parentNode) g.parentNode.removeChild(g); }, 650); }
// al abrirlo o cerrarlo, lo que estuvieras haciendo cambia de pantalla contigo
function cambia(era) {
  if (era === ABI) return; F.slice().forEach(f => { baja(f); asienta(f); }); gran = null; reparte(); lejos = !ABI && (cur && !$('view').hidden || !$('navf').hidden) ? 1 : 0; $('home').classList.toggle('lejos', !!lejos); fondo(); draw();
}
function juntas(a, b) { if (!a || !b) return; if (PANEL && N && N.va) return N.va('dos:' + a + ':' + b); if (edit >= 0) endNote(); [a, b].forEach(k => { if (k !== 'elige' && !pane(k)) CASA.entra(k); }); cur = a; cur2 = b; S.div = Math.max(35, Math.min(65, S.div)); abre(null); if (b !== 'elige') { S.rec = [a, b].concat(S.rec.filter(x => x !== a && x !== b)).slice(0, 12); save(true); } }
function suelta(n) { if (edit >= 0) endNote(); if (n) cur2 = null; else { cur = cur2; cur2 = null; } S.div = 50; reparte(); draw(); }
// ------------------------------------------------------------ movimiento
// La app es su icono, estirado. Cada ficha en vuelo es un rectángulo con muelles, así que se puede frenar, coger con el dedo
// o mandar a otro sitio a mitad de camino sin saltos. Solo se tocan transform, clip-path y opacity.
const quieto = () => S.ui.v === 'sin' || window.matchMedia('(prefers-reduced-motion: reduce)').matches, AL = el => RA(el).h;
function caja(el) {
  const r = el.getBoundingClientRect(), o = $('os').getBoundingClientRect(), b = ROT ? { x: r.top / EZ, y: OH - r.right / EZ, w: r.height / EZ, h: r.width / EZ } : { x: (r.left - o.left) / EZ, y: (r.top - o.top) / EZ, w: r.width / EZ, h: r.height / EZ };
  let x = b.x + b.w / 2, y = b.y + b.h / 2; if (lejos && $('home').contains(el)) { const k = 1 - .08 * lejos; x = OW / 2 + (x - OW / 2) / k; y = OH / 2 + (y - OH / 2) / k; } // descuenta lo que el inicio esté alejado
  const w = el.offsetWidth, h = el.offsetHeight; return { x: x - w / 2, y: y - h / 2, w, h, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 };
}
// de dónde sale lo que no tiene icono a la vista: de la correa
const correa = () => ({ x: OW / 2 - 60, y: OH - 40, w: 120, h: 59, r: 20 });
const icono = k => { const P = $('trk').children[page]; return P && k ? [].slice.call(P.querySelectorAll('[data-go]')).concat([].slice.call($('alto').querySelectorAll('[data-go]'))).filter(b => b.dataset.go === k).map(b => b.querySelector('i[data-ic]') || b)[0] || null : null; };
let F = [], lejos = 0, rafT = 0, antes = 0, lento = false, tardes = 0, cuadros = 0, suma = 0;
const enVuelo = el => F.find(f => f.el === el);
// copia del icono o del widget que tapa la app mientras aún es pequeña
function capa(f, src) {
  quitaCapa(f); if (!src) return; const w = src.offsetWidth, h = src.offsetHeight, cs = getComputedStyle(src), s = Math.max(w / OW, h / AL(f.el)), c = document.createElement('div'), t = src.closest('.t'), n = src.cloneNode(true), dentro = document.createElement('div'), fuera = document.createElement('div');
  n.style.visibility = ''; c.className = 'capa'; c.setAttribute('aria-hidden', 'true'); if (src.tagName === 'I') { dentro.className = 'ap'; n.style.cssText = 'width:' + w + 'px;height:' + h + 'px;box-shadow:none;border-radius:0;background:' + cs.backgroundColor; } else { fuera.className = t ? t.className : ''; dentro.className = src.parentNode.className; }
  const kk = src.querySelector('.k'), bg = kk ? getComputedStyle(kk).fill : src.querySelector('em.ic') ? getComputedStyle(src.querySelector('em.ic')).backgroundColor : cs.backgroundColor; c.style.background = /, 0\)$|transparent|none/.test(bg) ? 'var(--bg)' : 'linear-gradient(' + bg + ',' + bg + '),var(--bg)';
  [fuera, dentro].forEach(e => { e.style.cssText = 'position:static;margin:0;padding:0;min-width:0;min-height:0;width:' + w + 'px;height:' + h + 'px'; }); dentro.appendChild(n); fuera.appendChild(dentro);
  const m = document.createElement('div'); m.style.cssText = 'position:absolute;width:' + w + 'px;height:' + h + 'px;left:' + (OW - w) / 2 + 'px;top:' + (h / s - h) / 2 + 'px;transform:scale(' + 1 / s + ')'; m.appendChild(fuera); c.appendChild(m); f.el.appendChild(c); f.capa = c;
}
function quitaCapa(f) { if (f.capa) { f.el.removeChild(f.capa); f.capa = null; } }
function tapa(f, src) { if (f.src === src) return; if (f.src) f.src.style.visibility = ''; f.src = src; if (src) src.style.visibility = 'hidden'; }
const eje4 = ['x', 'y', 'w', 'h'];
// quita una ficha sin esperar a que aterrice
function baja(f) { if (f) { tapa(f, null); F = F.filter(x => x !== f); } }
function vuela(f) { if (!F.includes(f)) F.push(f); if (!rafT) { antes = 0; cuadros = suma = 0; rafT = requestAnimationFrame(paso); } }
function abre(src) {
  const v = $('view'); if (ABI && src && !v.hidden && !enVuelo(v)) resto(v); reparte(); draw(); $('p0').querySelector('.vb').scrollTop = 0; lanza(v, cur, src); tick();
}
function lanza(el, k, src) {
  let f = enVuelo(el); if (f && f.k !== k && !f.abre) { fantasma(f); f = null; delete el._k; el.style.opacity = ''; } // la anterior sigue volviendo a su sitio mientras esta sale
  if (!f && !el.hidden && el._k !== undefined && !src) { el._k = k; return; } // ya estaba abierta: solo cambia lo de dentro
  el._k = k; if (quieto()) { baja(f); el.hidden = false; asienta({ el, abre: true, k }); return; }
  if (!f) { const r = src ? caja(src) : correa(); f = { el, k, v: { x: 0, y: 0, w: 0, h: 0 }, x: r.x, y: r.y, w: r.w, h: r.h, r: r.r }; capa(f, src); }
  if (f.k !== k) { f.k = k; if (!src) { quitaCapa(f); tapa(f, null); } }
  if (src && $('home').contains(src)) tapa(f, src); f.casa = src ? caja(src) : f.casa || correa(); f.abre = true; f.dedo = false; el.hidden = false; $('home').classList.remove('lejos'); dibuja(f); vuela(f);
}
function cierra(el, vel) {
  el = el || $('view'); if (el.hidden) return; let f = enVuelo(el); if (quieto()) { baja(f); asienta({ el, abre: false }); return; }
  if (!f) { f = Object.assign({ el, k: el._k, v: { x: 0, y: 0, w: 0, h: 0 }, r: 0 }, RA(el)); }
  const src = icono(f.k); if (src) { f.casa = caja(src); if (!f.capa) capa(f, src); tapa(f, src); } else { f.casa = correa(); quitaCapa(f); tapa(f, null); }
  if (vel) { f.v.x += vel.x; f.v.y += vel.y; } f.abre = false; f.dedo = false; $('home').classList.remove('lejos'); vuela(f);
}
function fantasma(f) { const g = f.el.cloneNode(true), c = g.querySelector('.capa'); g.removeAttribute('id'); g.className += ' fant'; g.setAttribute('aria-hidden', 'true'); if (g.querySelector('iframe')) g.removeChild(g.querySelector('iframe')); f.el.parentNode.insertBefore(g, $('nb')); quitaCapa(f); f.capa = c; g._al = f.el._al; f.el = g; }
function asienta(f) {
  const s = f.el.style; s.transform = s.clipPath = s.webkitClipPath = s.opacity = ''; quitaCapa(f); tapa(f, null); if (f.abre) { if (ABI) return botGran(); $('home').classList.add('lejos'); $('velo').hidden = !F.length; } else { if (f.el.classList.contains('fant')) f.el.parentNode.removeChild(f.el); else { f.el.hidden = true; delete f.el._k; } if (!F.some(x => x !== f && x.abre) && $('view').hidden && $('navf').hidden) { $('home').classList.remove('lejos'); lejos = 0; fondo(); } botGran(); }
}
const abierto = f => Math.max(0, Math.min(1, (f.w - f.casa.w) / Math.max(1, OW - f.casa.w)));
function dibuja(f) {
  const B = RA(f.el), H = B.h, w = Math.max(8, f.w), h = Math.max(8, f.h), s = Math.max(w / OW, h / H), g = abierto(f), cx = (OW - w / s) / 2, r = (g < .3 ? f.casa.r + (30 - f.casa.r) * g / .3 : g > .9 ? 30 * (1 - g) * 10 : 30) / s, e = f.el.style;
  // se tuerce hacia donde va, según lo rápido que vaya
  const q2 = (v, m) => Math.max(-m, Math.min(m, v)), vx = f.v.x + f.v.w / 2, vy = f.v.y + f.v.h / 2, gi = lento || f.dedo && g > .97 ? '' : ' perspective(' + Math.round(900 / Math.max(.2, s)) + 'px) rotateX(' + q2(-vy * .011, 16).toFixed(2) + 'deg) rotateY(' + q2(vx * .009, 14).toFixed(2) + 'deg)';
  const ox = f.x + w / 2, oy = f.y - B.y + h / 2, px = OW / 2, py = h / s / 2; // gira sobre el centro de lo que se ve
  e.transform = 'translate(' + ox.toFixed(2) + 'px,' + oy.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')' + gi + ' translate(' + -px + 'px,' + (-py).toFixed(2) + 'px)';
  e.clipPath = e.webkitClipPath = 'inset(0px ' + cx.toFixed(2) + 'px ' + Math.max(0, H - h / s).toFixed(2) + 'px round ' + Math.max(0, r).toFixed(1) + 'px)';
  if (f.capa) f.capa.style.opacity = Math.max(0, Math.min(1, 1 - (g - .06) / .3)).toFixed(3); else e.opacity = f.casa.y > OH - 46 ? Math.min(1, g * 4).toFixed(3) : 1;
}
function fondo() { const e = $('home').style; $('velo').style.opacity = (lejos * .2).toFixed(3); $('velo').hidden = !lejos || $('home').classList.contains('lejos') && !F.length; if (!lejos) { e.transform = e.opacity = e.filter = ''; return; } e.transform = 'scale(' + (1 - .08 * lejos).toFixed(4) + ')'; if (PalBase.tema(M().t) === 'liquido') { $('velo').style.opacity = (lejos * .5).toFixed(3); return; } e.opacity = (1 - .7 * lejos).toFixed(3); const b = lento ? 0 : Math.round(lejos * 6) * 2; e.filter = b ? 'blur(' + b + 'px)' : ''; }
function paso(t) {
  rafT = 0; const real = antes ? t - antes : 16; antes = t; const dt = Math.min(.034, real / 1000) * INT.vel(); if (real < 200) { cuadros++; suma += real; } if (!lento && cuadros > 14 && suma / cuadros > 27) { cuadros = suma = 0; if (++tardes > 1) afloja(); } // si el móvil no llega, fuera desenfoque y giro
  const fin = []; F.forEach(f => {
    const A = RA(f.el), D = f.abre ? A : f.casa; let q2 = 0;
    if (!f.dedo) for (let n = 0, m = Math.max(1, Math.ceil(dt / .008)), d = dt / m; n < m; n++) eje4.forEach(k => { const tam = k === 'w' || k === 'h', K = f.abre ? tam ? 300 : 270 : tam ? 340 : 210, C = 2 * Math.sqrt(K) * (f.abre ? .86 : tam ? 1 : .74); f.v[k] += (-K * (f[k] - D[k]) - C * f.v[k]) * d; f[k] += f.v[k] * d; });
    eje4.forEach(k => { q2 = Math.max(q2, Math.abs(f[k] - D[k]), Math.abs(f.v[k]) / 14); }); dibuja(f); if (!f.dedo && q2 < .6) fin.push(f);
  });
  F = F.filter(f => !fin.includes(f)); lejos = F.reduce((m, f) => Math.max(m, abierto(f)), 0); if ($('home').classList.contains('lejos') || fin.some(f => f.abre)) lejos = 1; if (ABI) lejos = 0; fondo(); fin.forEach(asienta);
  if (F.length) rafT = requestAnimationFrame(paso); else antes = 0;
}
// tirar de la correa con una app abierta: la app se encoge y te sigue
const arriba = () => !$('navf').hidden ? $('navf') : cur && !$('view').hidden ? $('view') : null;
function coge(el) { let f = enVuelo(el); if (!f) { f = Object.assign({ el, k: el._k, v: { x: 0, y: 0, w: 0, h: 0 }, r: 0, casa: correa(), abre: true }, RA(el)); const src = icono(f.k); if (src) { f.casa = caja(src); capa(f, src); tapa(f, src); } } f.dedo = true; $('home').classList.remove('lejos'); return f; }
function sigue(f, dx, dy, v) { const k = Math.max(.34, 1 - Math.max(0, dy) / OH * .95), B = RA(f.el), H = B.h; f.w = OW * k; f.h = H * k; f.x = (OW - f.w) / 2 + dx * .8; f.y = B.y + (H - f.h) - Math.max(0, dy) * .32; f.v = { x: 0, y: 0, w: 0, h: 0 }; f.v.x = v * 0; vuela(f); }
// al volver de una app del móvil, su icono aterriza
let salio = null;
function aterriza() { const src = salio && icono(salio); salio = null; if (!src || quieto() || lento) return; const s = src.style; s.transition = 'none'; s.transform = 'scale(1.7)'; $('home').style.transform = 'scale(.94)'; src.offsetWidth; setTimeout(() => { s.transition = 'transform .5s cubic-bezier(.2,1.5,.4,1)'; s.transform = ''; $('home').style.transition = 'transform .45s cubic-bezier(.2,.9,.25,1)'; $('home').style.transform = ''; setTimeout(() => { s.transition = ''; $('home').style.transition = ''; }, 520); }, 30); }
function deDonde(k, src) { salio = k; if (src) { const r = caja(src); N.from(r.x * EZ, r.y * EZ, r.w * EZ, r.h * EZ); } }
function navega(u, src) { if (ABI) { gran = null; alta(); } $('navi').src = 'nav.html' + (u ? '#' + encodeURIComponent(u) : ''); lanza($('navf'), u ? 's' : 'web', src); tick(); }
let fueraK = '', deAj = '';
function go(k, src, enP1) {
  cmd(false);
  if (!k) return; if (PANEL && N && N.va && /^[a-z]+$/.test(k) && !(EXT.includes(k) && !propia(k)) && !['web', 'torch', 'panel', 'agua', 'pal'].includes(k)) return N.va(k); /* desde la isla, sobre otra app: PalOS se abre ahí */ deAj = ['ui', 'movil', 'idis', 'vuelta'].includes(k) && (cur === 'set' || cur === 'ui') ? cur : ''; if (APPS[k] && !['rec', 'panel', 'edit', 'moon', 'agua', 'apps', 'movil', 'idis', 'test', 'salir', 'vuelta', 'tonos', 'ui'].includes(k) || k[1] === ':') { S.rec = [k].concat(S.rec.filter(x => x !== k)).slice(0, 12); save(true); }
  if (k.slice(0, 2) === 'p:') { if (N) { deDonde(k, src); N.open(k.slice(2).split('|')[0]); } return; }
  if (k.slice(0, 2) === 's:') { const u = k.split('|')[1]; if (N) { deDonde(k, src); N.site(u); } else { navega(u, src); $('navf')._k = k; const f = enVuelo($('navf')); if (f) f.k = k; } return; }
  if (k === 'edit') { if (cur) home(); return editMode(true); }
  if (k === 'panel') return setOpen(true); if (k === 'moon') { if (cur) home(); return rest(true); } if (k === 'torch') return torch(!st.torch);
  if (k === 'pal') { const casa = src && src.closest('.k-pal'); if (casa) llegan(casa, 'vv-toca'); happy = Date.now() + 2500; poke++; tick(); if (B) vuelve(); else if (!sale(casa && $('home').contains(casa) ? casa : null)) toast(mood()[1]); setTimeout(tick, 2600); return; }
  if (k === 'agua') { S.agua = { d: today(), n: (S.agua.d === today() ? S.agua.n : 0) + 1 }; if (S.agua.n > 8) S.agua.n = 0; save(); return tick(); }
  if (k === 'tonos' && cur2) cur2 = null;
  if (k === 'cap') return CASA.pide('captura'); if (k === 'cam' && propia(k) && N) { deDonde(k, src); return N.camara('abre'); }
  if (k === 'web') { if (N) { deDonde(k, src); N.launch('web'); } else navega('', src); return; }
  if (!k) return;
  if (EXT.includes(k) && !propia(k) && !N) { fueraK = k; k = 'fuera'; }
  if (EXT.includes(k) && !propia(k)) { deDonde(k, src); if (k === 'wifi' || k === 'bt') N.settings(k); else if (k === 'sys') N.settings('all'); else if (!N.launch(k)) toast('No hay app de ' + APPS[k].toLowerCase()); return; }
  if (ABI) { if (cur === k && !cur2 && !$('view').hidden) return; if (!cur) gran = null; if (!$('navf').hidden) cierra($('navf')); }
  if (edit >= 0) endNote(); CASA.entra(k);
  if (cur && cur2 && DOS.includes(k)) { if (pane(k)) return; if (enP1) cur2 = k; else cur = k; reparte(); return draw(k); }
  if (cur !== k && !cur2) VIV.guarda(cur); const rec = cur === 'rec'; vengo = null; cur = k; cur2 = null; S.div = 50; if (rec && src && !quieto() && !enVuelo($('view'))) { const r = caja(src), f = { el: $('view'), k, v: { x: 0, y: 0, w: 0, h: 0 }, x: r.x, y: r.y, w: r.w, h: r.h, r: r.r, casa: r, abre: true }; capa(f, src); abre(null); $('view')._k = k; $('home').classList.remove('lejos'); dibuja(f); vuela(f); } else abre(src);
  if (k === 'fuera') { $('view')._k = fueraK; const f = enVuelo($('view')); if (f) f.k = fueraK; }
  llegan($('view'), 'vv-llega');
}
// lo de dentro llega por partes y se asienta; al cambiar de mundo, el inicio se reparte como cartas
function llegan(e, c) { if (lento || quieto() || negro || PANEL) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); clearTimeout(e._ll); e._ll = setTimeout(() => e.classList.remove(c), 1250); }
// Recientes recuerda desde dónde se abrió: Atrás te devuelve ahí
let vengo = null;
const deAqui = () => !$('navf').hidden && $('navf')._k && !(enVuelo($('navf')) && !enVuelo($('navf')).abre) ? { nav: $('navf')._k, k: $('navf')._k } : cur && cur !== 'rec' ? { a: cur, b: cur2, d: S.div, k: cur === 'fuera' ? fueraK : cur } : null;
function deVuelta() {
  const v = vengo; vengo = null; if (!v) return home();
  if (v.nav) { cur = cur2 = null; cierra(); lanza($('navf'), v.nav, null); return tick(); }
  cur = v.a; cur2 = v.b; S.div = v.d; abre(null);
}
function home() { VIV.guarda(cur2 ? '' : cur); PRU.fuera(); if (edit >= 0) endNote(); cur = cur2 = vengo = null; S.div = 50; cierra(); tick(); }
function back() { if (PRU.atras() || CASA.back()) return; if (BZ) dejaBrz(); else if (!$('cartel').hidden) $('cartel').hidden = true; else if (menuL) cierraMenu(); else if (open) setOpen(false); else if (islaK) isla(); else if (!$('fold').hidden) cierraDir(); else if (editing && !$('edit').hidden) sheet(null); else if (!$('aod').hidden) rest(false); else if (cmdOn) cmd(false); else if (edit >= 0 && !ancha()) { endNote(); draw('note'); } else if (cur2) suelta(1); else if (cur === 'rec') deVuelta(); else if (cur === 'tonos') { CASA.trastos.sale(); go('set'); } else if (deAj && ['ui', 'movil', 'idis', 'vuelta'].includes(cur)) { const a = deAj; go(a); deAj = a === 'ui' ? 'set' : ''; } else if (cur) home(); else if (editing) editMode(false); else if (!$('navf').hidden && !(enVuelo($('navf')) && !enVuelo($('navf')).abre)) { cierra($('navf')); tick(); } else toPage(0); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') back(); });
$('home').onclick = e => {
  if (Date.now() - swiped < 350 || editing) return; const T = s => e.target.closest(s); let b;
  if (T('[data-fp]')) { const it = find(e.target), n = Math.max(1, Math.ceil(it.a.length / cap(it))); if (n > 1) { foldP.set(it, ((foldP.get(it) || 0) + 1) % n); tick(); } else openDir(it, e.target); }
  else if (T('[data-dir]')) openDir(find(e.target), e.target); else if ((b = T('[data-go]'))) go(b.dataset.go, b.querySelector('i[data-ic]') || b);
};
function cierraDir() { const f = $('fold'); if (f.hidden || f._c) return; f._c = 1; $('home').classList.remove('men'); f.style.background = 'transparent'; mengua(f.firstChild, () => { f.hidden = true; f._c = 0; }); }
function openDir(it, de) { $('fold').innerHTML = '<div><h2>' + esc(it.n || 'Carpeta') + '</h2><div class="drawer">' + it.a.map(app).join('') + '</div></div>'; $('fold').hidden = false; $('home').classList.toggle('men', !lento && PalBase.tema(M().t) !== 'liquido'); $('fold')._c = 0; cristal(); $('fold').style.background = ''; icoPaint($('fold')); const t = de && de.closest('.t'); crece($('fold').firstChild, t && caja(t.querySelector('.mini4') || t.firstChild)); }
$('fold').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go, b.querySelector('i[data-ic]')); if (b) { $('fold').hidden = true; $('home').classList.remove('men'); } else if (e.target === $('fold')) cierraDir(); };
// ---- el dedo en el inicio: tocar, deslizar páginas, mantener para editar, arrastrar y estirar
let swiped = 0;
{ let D = null, hold, turn; const H = $('home'), stop = () => clearTimeout(hold), zona = () => ABI && D.y < -TIRA / 2 ? 'up' : page, cel = z => { const g = celda(z == null ? D.z : z); return [g.w, g.h, g.t]; };
  const pick = () => { // el elemento se despega y flota
    const el = D.el, c = cel(), g = $('drg'); D.mode = 'drag'; g.className = el.className + ' drg'; g.innerHTML = el.innerHTML; const it = D.it; g.style.width = it.w * c[0] + 'px'; g.style.height = it.h * c[1] + 'px'; D.ox = D.x0 - (PG.l + it.x * c[0]); D.oy = D.y0 - (c[2] + it.y * c[1]); g.hidden = false; el.classList.add('ido'); sel2 = it; tools(); move();
  };
  const move = () => {
    D.z = zona(); const c = cel(), g = $('drg'), it = D.it, x = D.x - D.ox, y = D.y - D.oy, s = $('som'); g.style.height = it.h * c[1] + 'px'; g.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(1.04)';
    D.nx = Math.max(0, Math.min(18 - it.w, Math.round((x - PG.l) / c[0]))); D.ny = Math.max(0, Math.min(4 - it.h, Math.round((y - c[2]) / c[1])));
    // encima del centro de otra app se hace carpeta; sobre carpeta o hotbar, se mete dentro
    D.into = null; if (it.k.startsWith('a:')) { const px = (D.x - PG.l) / c[0], py = (D.y - c[2]) / c[1], o = lst(D.z).find(o => o !== it && px > o.x && px < o.x + o.w && py > o.y && py < o.y + o.h); if (o && (o.k === 'dir' || o.k === 'hot' || o.k.startsWith('a:') && Math.abs(px - o.x - 1) < .45 && Math.abs(py - o.y - .5) < .24)) D.into = o; }
    const b = D.into || { x: D.nx, y: D.ny, w: it.w, h: it.h }; s.hidden = false; s.className = D.into ? 'en' : ''; s.style.left = PG.l + b.x * c[0] + 'px'; s.style.top = c[2] + b.y * c[1] + 'px'; s.style.width = b.w * c[0] + 'px'; s.style.height = b.h * c[1] + 'px';
    const side = D.z === 'up' ? 0 : D.x < 14 ? -1 : D.x > OW - 14 ? 1 : 0; if (side !== D.side) { clearTimeout(turn); D.side = side; if (side) turn = setTimeout(() => { if (!D) return; D.side = 0; if (side > 0 && page === pgs().length - 1 && pgs().length < 6 && pgs()[page].length > (D.it && pgs()[page].includes(D.it) ? 1 : 0)) { pgs().push([]); const e = document.createElement('div'); e.className = 'pg'; e.style.left = (pgs().length - 1) * 100 + '%'; $('trk').appendChild(e); } toPage(page + side); move(); }, 650); }
  };
  const coloca = () => { if (editing) return; sel2 = D.it; const i = D.el && [D.el.dataset.p, D.el.dataset.i]; editMode(true); if (i) D.el = $('home').querySelector('.pg .t[data-p="' + i[0] + '"][data-i="' + i[1] + '"]'); };
  const end = ok => { clearTimeout(turn); $('drg').hidden = $('som').hidden = true; const it = D.it;
    if (ok && D.into) { const o = D.into, k = it.k.slice(2); if (o.k.startsWith('a:')) { const a = [o.k.slice(2), k]; o.k = 'dir'; o.n = 'Carpeta'; o.a = a; } else if (!o.a.includes(k)) o.a.push(k); quitar(it); sel2 = o; }
    else if (ok && !place(D.z, it, D.nx, D.ny)) toast('Ahí no cabe');
    save(); build(); eje(); tools(); };
  H.addEventListener('pointerdown', e => {
    if (D) return; const c = loc(e), el = e.target.closest('.t'); D = { id: e.pointerId, x0: c.x, y0: c.y, x: c.x, y: c.y, t: e.timeStamp, el, it: el && find(el), mode: '' }; D.z = zona(); stop();
    if (editing && e.target.closest('.hs')) { D.mode = 'size'; D.w = D.it.w; D.h = D.it.h; H.setPointerCapture(e.pointerId); return; }
    if (editing && e.target.closest('.rm')) { D.mode = 'rm'; return; }
    hold = setTimeout(() => { if (!D || D.mode) return; swiped = Date.now() + 600; try { H.setPointerCapture(D.id); } catch (x) {} if (!editing && D.it && D.it.k.startsWith('a:')) { D.mode = 'menu'; menu(D.it, D.el); return; } vib(20); coloca(); if (D.it) pick(); else D.mode = 'x'; }, editing ? 180 : 480);
  });
  H.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) return; const c = loc(e), dx = c.x - D.x0, dy = c.y - D.y0; D.x = c.x; D.y = c.y;
    if (D.mode === 'menu') { if (Math.abs(dx) + Math.abs(dy) > 12) { cierraMenu(); coloca(); pick(); } return; }
    if (D.mode === 'rm' && D.it && Math.abs(dx) + Math.abs(dy) > 10) { H.setPointerCapture(D.id); return pick(); } // arrastrar desde la equis es mover, no quitar
    if (D.mode === 'drag') return move();
    if (D.mode === 'size') { const q2 = cel(), it = D.it, w = Math.max(minW(it), Math.min(18 - it.x, D.w + Math.round(dx / q2[0]))), h = Math.max(1, Math.min(4 - it.y, D.h + Math.round(dy / q2[1]))); D.nw = w; D.nh = h; D.el.style.width = w / .18 + '%'; D.el.style.height = h * 25 + '%'; return; }
    if (!D.mode && Math.abs(dx) + Math.abs(dy) > 10) { stop(); H.setPointerCapture(D.id); if (editing && D.it) pick(); else if (Math.abs(dx) > Math.abs(dy)) D.mode = D.it && D.it.k === 'dir' && D.it.h > 1 && D.it.a.length > cap(D.it) ? 'fold' : 'swipe'; else D.mode = 'x'; }
    if (D.mode === 'swipe') { if (D.off == null) { const m = /matrix\((?:[^,]+,){4} ?([-\d.]+)/.exec(getComputedStyle($('trk')).transform); D.off = m ? +m[1] + page * OW : 0; } const lim2 = page === 0 && dx > 0 || page === pgs().length - 1 && dx < 0; slide(D.off + (lim2 ? dx / 3 : dx)); }
  });
  const up = (e, ok) => {
    if (!D || e.pointerId !== D.id) return; stop(); const dx = D.x - D.x0, m = D.mode, v = dx / Math.max(1, e.timeStamp - D.t);
    if (m === 'drag') { swiped = Date.now(); end(ok); } else if (m === 'size') { swiped = Date.now(); if (ok && D.nw && !place(D.el.dataset.p, D.it, D.it.x, D.it.y, D.nw, D.nh)) toast('No hay sitio para hacerlo más grande'); save(); build(); eje(); tools(); if (tab === 'dir') paintEdit(); }
    else if (m === 'swipe') { swiped = Date.now(); toPage(page + (ok && (Math.abs(dx) > OW * .22 || Math.abs(v) > .45) ? dx < 0 ? 1 : -1 : 0)); }
    else if (m === 'fold') { swiped = Date.now(); const n = Math.ceil(D.it.a.length / cap(D.it)); foldP.set(D.it, Math.max(0, Math.min(n - 1, (foldP.get(D.it) || 0) + (dx < 0 ? 1 : -1)))); tick(); }
    else if (m === 'rm') { if (ok) { puf(caja(D.el)); quitar(D.it); save(); build(); tools(); quitado(); } } else if (m === 'x' || m === 'menu') swiped = Date.now();
    else if (editing && ok) { sel2 = D.it === sel2 ? null : D.it; build(); tools(); if (tab === 'dir' && !(sel2 && sel2.a)) sheet(null); else if (tab === 'dir') paintEdit(); }
    D = null; };
  H.addEventListener('pointerup', e => up(e, true)); H.addEventListener('pointercancel', e => up(e, false)); H.addEventListener('contextmenu', e => e.preventDefault());
}
// ------------------------------------------------------------ personalizar
let editing = false, tab = null, inst = null;
const TABS = { add: 'Añadir', tema: 'Tema', color: 'Color', wall: 'Fondo', clock: 'Reloj', apps: 'Iconos', pal: 'Pal', aod: 'Apagado', pan: 'Panel', mundo: 'Mundo' };
// deshacer: antes de cada cambio se guarda cómo estaba. Las fotos de fondo van aparte y solo cuando se tocan
const HIS = { L: [], R: [], ya: null, fo: null, g: null, ug: null,
  mira: () => JSON.stringify({ worlds: S.worlds, w: S.w, pal: S.pal, aodw: S.aodw, pan: S.pan, nom: !!S.nom, tin: !!S.tin, off: !!S.off }, (k, v) => { if (k !== 'pg') return v; const p = v.filter(x => x.length); return p.length ? p : [[]]; }),
  sinw: s => s && s.replace(/"w":\d+,"pal"/, '"pal"'),
  fotos: () => { const o = []; for (let i = 0; i < 7; i++) o.push(localStorage.getItem('palfoto' + i)); return o; },
  // los últimos pasos aguantan aunque se cierre PalOS. Los de fotos no: ocupan demasiado
  guarda() { clearTimeout(HIS.t); HIS.t = setTimeout(() => { const L = []; let z = HIS.ya.length; for (let i = HIS.L.length - 1; i >= 0; i--) { const x = HIS.L[i]; z += x.s.length; if (x.f || z > 150000) break; L.unshift({ s: x.s, p: x.p }); } try { localStorage.setItem('palhis', JSON.stringify({ ya: HIS.ya, L })); } catch (e) { localStorage.removeItem('palhis'); } }, 300); },
  abre() { if (HIS.ya == null) try { const o = JSON.parse(localStorage.getItem('palhis')); if (o) { HIS.ya = o.ya; HIS.L = o.L; } } catch (e) {} const n = HIS.mira(); if (HIS.sinw(n) !== HIS.sinw(HIS.ya)) { HIS.L = []; HIS.R = []; } HIS.ya = n; HIS.ug = null; },
  anota() { const n = HIS.mira(); if (n === HIS.ya && !HIS.fo) return; if (!(HIS.g && HIS.g === HIS.ug && HIS.L.length)) { HIS.L.push({ s: HIS.ya, p: page, f: HIS.fo }); if (HIS.L.length > 40) HIS.L.shift(); } HIS.R = []; HIS.ya = n; HIS.fo = null; HIS.ug = HIS.g; HIS.guarda(); },
  va(de, a) { const x = de.pop(); if (!x) return; $('toast').classList.contains('con') && fueraToast(); a.push({ s: HIS.ya, p: page, f: x.f && HIS.fotos() }); if (x.f) try { x.f.forEach((v, i) => localStorage.removeItem('palfoto' + i)); x.f.forEach((v, i) => { if (v) localStorage.setItem('palfoto' + i, v); }); } catch (e) {}
    Object.assign(S, JSON.parse(x.s)); HIS.ya = x.s; HIS.ug = null; HIS.guarda(); sel2 = null; page = Math.max(0, Math.min(x.p, pgs().length - 1)); if (tab === 'dir') { tab = null; $('edit').hidden = true; }
    save(); look(); build(); eje(); tools(); if (tab) { const y = $('ec').scrollTop; paintEdit(); $('ec').scrollTop = y; } } };
// las que venían en la plantilla y ya no están en este mundo, con el sitio que tenían
const faltan = () => { const cu = P => { const c = {}; P.forEach(L => L.forEach(i => (i.a || (i.k.slice(0, 2) === 'a:' ? [i.k.slice(2)] : [])).forEach(k => c[k] = (c[k] || 0) + 1))); return c; }, hay = cu(todas());
  return [[], lista().slice(0, 12)].map(m => { const P = PalBase.plantilla(m), c = cu(P), v = {}, R = []; P.forEach((L, n) => L.forEach(i => { const k = i.k.slice(2); if (i.k.slice(0, 2) !== 'a:' || k[1] !== ':' && !OWN.includes(k) && !EXT.includes(k)) return; v[k] = v[k] || 0; if (v[k] < c[k] - (hay[k] || 0)) { v[k]++; R.push({ k, n, x: i.x, y: i.y }); } })); return R; }).sort((a, b) => a.length - b.length)[0]; };
const vuelvePoner = f => { const it = { k: 'a:' + f.k, w: 2, h: 1 }, s = pgs()[f.n] && hueco(pgs()[f.n], it, f.x, f.y); if (!s) return add(it); it.x = s.x; it.y = s.y; pgs()[f.n].push(it); sel2 = it; page = f.n; return true; };
const deshaz = () => HIS.va(HIS.L, HIS.R), rehaz = () => HIS.va(HIS.R, HIS.L), quitado = () => toast('Quitado del inicio', 'Deshacer', deshaz);
function editMode(o) { if (o && !editing) HIS.abre(); vuelve(true); cierraMenu(); cmd(false); if (o) { if (cur) home(); cierra($('navf')); editing = true; } else { editing = false; sel2 = null; limpia(); save(); HIS.ya = HIS.mira(); HIS.guarda(); } tab = null; $('edit').hidden = true; look(); build(); tools(); }
// barra de edición (en el sitio de la de navegación) y tiradores de lo que esté elegido
function tools() {
  $('tb').hidden = !editing; $('nb').hidden = editing; if (!editing) return; const x = q('#tb > div') ? q('#tb > div').scrollLeft : 0;
  $('tb').innerHTML = '<button class="hz" data-hz="L" aria-label="Deshacer"' + (HIS.L.length ? '' : ' disabled') + '>' + ico('undo') + '</button>' + (HIS.R.length ? '<button class="hz" data-hz="R" aria-label="Rehacer">' + ico('redo') + '</button>' : '') + '<div role="tablist">' + (sel2 && sel2.a ? '<button data-tab="dir" aria-selected="' + (tab === 'dir') + '">Apps de dentro</button>' : '') + Object.keys(TABS).map(k => '<button role="tab" data-tab="' + k + '" aria-selected="' + (k === tab) + '">' + TABS[k] + '</button>').join('') + '</div><button class="ok" data-tab="ok">Listo</button>'; q('#tb > div').scrollLeft = x; { const T = q('#tb > div'), v = T.querySelector('[aria-selected=true]'); if (v) { const l = v.offsetLeft - T.offsetLeft; if (l < T.scrollLeft) T.scrollLeft = l - 8; else if (l + v.offsetWidth > T.scrollLeft + T.clientWidth) T.scrollLeft = l + v.offsetWidth - T.clientWidth + 8; } }
  [].forEach.call($('home').querySelectorAll('.pg .rm,.pg .hs'), b => b.parentNode.removeChild(b)); [].forEach.call(fichas(), t => { const it = find(t), s = it === sel2; t.classList.toggle('sel', s); if (s) t.insertAdjacentHTML('beforeend', '<button class="rm" aria-label="Quitar">' + ico('x') + '</button>' + (it.k.startsWith('a:') ? '' : '<span class="hs" role="button" aria-label="Cambiar tamaño"></span>')); });
}
const queda = () => { const e = $('ec'); $('edit').classList.toggle('mas', e.scrollHeight - e.clientHeight - e.scrollTop > 24); }; // sombra abajo: hay más
function sheet(k) { tab = k; $('edit').hidden = !k; if (k) { paintEdit(); $('ec').scrollTop = 0; } tools(); }
const lista = () => { if (!inst) { inst = []; if (N) try { inst = JSON.parse(N.apps()); } catch (e) {} else inst = PalBase.FALSAS.map(f => ({ p: f[0], n: f[1] })); } return inst.map(a => 'p:' + a.p + '|' + a.n); };
const opt = (k, v, t, on) => '<button data-' + k + '="' + esc(v) + '" aria-pressed="' + !!on + '">' + t + '</button>';
const tog = (k, v, t, d, on) => '<button class="row' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-' + k + '="' + esc(v) + '"><span>' + t + (d ? '<small>' + d + '</small>' : '') + '</span><i class="sw"></i></button>';
const slid = (i, t, max, g) => '<label>' + t + '<input type="range" id="c' + i + '" data-ch="' + i + '" min="0" max="' + max + '" value="' + M().c[i] + '" style="--g:' + g + '"></label>';
const NUEVOS = ['cosmos', 'abismo', 'alba', 'solar', 'aurora', 'nubes']; // salen los primeros al elegir tema
// cada reloj, en pequeño y a las 10:09
const relojito = k => { const d = new Date(2026, 0, 1, 10, 9, 36), D = DIAL[k]; if (D && !D.html) { const sv = x => '<svg viewBox="' + (D.box || '-100 -100 200 200') + '" aria-hidden="true">' + x + '</svg>'; return sv(D.s(d, 0, '10', '09') + D.m(d, 0)); } return k === 'terminal' ? '<tt>&gt; 10:09<br>[####..]</tt>' : k === 'doble' ? '<b class="d">10<br>09</b>' : k === 'letras' ? '<b class="l">diez y<br>nueve</b>' : '<b>10:09</b>'; };
// un widget tal cual quedaría en el inicio
const mues = k => { const W = WID[k], w = Math.min(6, Math.max(4, W.w)); return '<button class="vv-wg" data-ad="w:' + k + '"><span class="vv-wm" aria-hidden="true"><span class="k-w w-' + k + (w < 6 ? ' medio' : '') + '"><span class="c"><span class="bt ' + (W.c || '') + '">' + W.h(w, 2, 200, 130) + '</span></span></span></span><b>' + W.n + '</b><small>' + W.d + '</small></button>'; };
const E = {
  add: () => (F => F.length ? '<h2>Te faltan en el inicio</h2><p>Venían puestas y ya no están. Toca una para que vuelva a su sitio.</p><div class="drawer">' + F.map(f => app(f.k)).join('') + '</div>' + (F.length > 1 ? '<button class="big" data-falta="1">Ponerlas todas</button>' : '') + '<h2>Algo nuevo</h2>' : '')(faltan()) + '<p>Toca para ponerlo. Luego arrástralo donde quieras o estíralo por la esquina.</p><h2>Widgets</h2><div class="vv-wgs">' + Object.keys(WID).map(mues).join('') + '</div><h2>Piezas</h2>' + [['clock', 'Reloj', 'El de este mundo'], ['pal', 'Pal', 'Tu colega'], ['hot', 'Hotbar', 'Tus fijas, juntas'], ['dir', 'Carpeta', 'Pequeña se abre; grande enseña lo de dentro']].map(k => '<button class="row" data-ad="' + k[0] + '"><span>' + k[1] + '<small>' + k[2] + '</small></span>' + ico('add') + '</button>').join('') +
    '<h2>De PalOS</h2><div class="drawer">' + OWN.map(app).join('') + '</div><h2>Del móvil</h2><div class="drawer">' + EXT.concat(lista()).map(app).join('') + '</div>',
  dir: () => { const it = sel2; if (!it || !it.a) return ''; return (it.k === 'dir' ? '<label>Nombre<input type="text" id="dnm" maxlength="16" value="' + esc(it.n || '') + '"></label>' : '') + '<p>' + (it.k === 'hot' ? 'Con este tamaño se ven ' + cap(it) + '.' : 'Puedes meter hasta 24.') + '</p>' + it.a.concat(OWN.concat(EXT, lista()).filter(k => !it.a.includes(k))).map(k => tog('in', k, esc(nom(k)), '', it.a.includes(k))).join(''); },
  tema: () => { const K = Object.keys(TEMA), una = k => { const T = TEMA[k], c = M().t === k ? M().c : T.cols[Object.keys(T.cols)[0]]; return '<button class="th ' + PalBase.clase(k) + (k === 'clasico' ? '' : ' lux') + '" data-tema="' + k + '" aria-pressed="' + (M().t === k) + '" style="' + PalBase.vars(c, k) + '"><svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">' + WALL[T.wall]('t' + k) + '</svg><span class="mh"><b>10:09</b><i></i><i></i></span><span class="mr">' + ['phone', 'web', 'cam', 'note', 'music', 'maps'].map(a => '<i class="ti q-' + k + '">' + PalBase.icono(a, k) + '</i>').join('') + '</span><span class="tx">' + T.n + '<small>' + T.d + '</small></span></button>'; }, L = (n, F) => '<h2>' + n + '</h2><div class="cols dos">' + F.map(una).join('') + '</div>'; return L('Nuevos', K.filter(k => NUEVOS.includes(k))) + L('Los de siempre', K.filter(k => !NUEVOS.includes(k))); },
  color: () => { const c = M().c, L = TEMA[M().t].cols; return '<div class="cols">' + Object.keys(L).map(n => { const p = PalBase.pal(L[n], M().t), K = M().t === 'clasico' || M().t === 'neon'; return '<button data-col="' + n + '" aria-pressed="' + (String(L[n]) === String(c)) + '" style="background:' + (K ? p.bg : p.acc) + ';color:' + (K ? p.ink : p.on) + '">' + n + '</button>'; }).join('') + '</div><h2>O hazte el tuyo</h2>' + slid(0, 'Tono', 359, 'linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)') + slid(1, 'Intensidad', 100, 'linear-gradient(90deg,#888,hsl(' + c[0] + ',100%,45%))') + (M().t === 'clasico' ? slid(2, 'Claridad', 92, 'linear-gradient(90deg,#000,hsl(' + c[0] + ',' + c[1] + '%,50%),#fff)') : ''); },
  wall: () => { const T = TEMA[M().t].walls, L = T.concat(['foto'], Object.keys(WN).filter(k => !T.includes(k))); return '<div class="cols">' + L.map(k => '<button class="w" data-wall="' + k + '" aria-pressed="' + (M().wall === k) + '">' + (WALL[k] ? '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">' + WALL[k]('p' + k) + '</svg>' : '') + '<span>' + (WN[k] || 'Tu foto') + '</span></button>').join('') + '</div>'; },
  pal: () => '<div class="cols dos">' + [['simple', 'Simple'], ['pro', 'Avanzado']].map(k => '<button class="pk" data-pal="' + k[0] + '" aria-pressed="' + (S.pal.m === k[0]) + '">' + face('bien', k[0], 'e' + k[0]) + '<span>' + k[1] + '</span></button>').join('') + '</div>' +
    '<h2>Hecho de</h2><p>Cada tema lo fabrica a su manera. También puedes quedarte con uno.</p><div class="cols rop">' + [['', 'A juego']].concat(Object.keys(PalBase.PALES).map(k => [k, PalBase.PALES[k]])).map(k => { const d = S.pal.d; S.pal.d = k[0]; const f = face('bien', null, ''); S.pal.d = d; return '<button data-pald="' + k[0] + '" aria-pressed="' + ((d || '') === k[0]) + '">' + f + '<span>' + k[1] + '</span></button>'; }).join('') + '</div>' + (S.pal.m === 'pro' ? tog('ropa', 1, 'Disfraz según el tema', 'Corona, antena, casco, cascos o burbuja', S.pal.ropa === true) + '<h2>Su armario</h2><div class="cols rop">' + [['', 'Nada']].concat(Object.keys(ROPA).map(k => [k, k[0].toUpperCase() + k.slice(1)])).map(k => { const g = S.pal.g, o = S.modo; S.modo = null; S.pal.g = k[0]; const f = face('bien', 'pro', 'r' + k[0]); S.pal.g = g; S.modo = o; return '<button data-ropag="' + k[0] + '" aria-pressed="' + ((g || '') === k[0]) + '">' + f + '<span>' + k[1] + '</span></button>'; }).join('') + '</div>' + '<h2>Sus colores</h2><p>«A juego» busca el tono que más resalta sobre tu fondo, también si es una foto.</p><div class="cols">' + Object.keys(SKIN).map(k => { const c = PalBase.skin(k, M()); return '<button data-palc="' + k + '" aria-pressed="' + (S.pal.c === k) + '" style="background:linear-gradient(160deg,' + c.b + ' 48%,' + c.r + ' 50%);color:' + c.e + ';align-items:flex-start;padding:9px 11px">' + SKIN[k] + '</button>'; }).join('') + '</div>' : '') + (M().pg.some(L => L.some(i => i.k === 'pal')) ? '' : '<button class="big" data-ad="pal">Ponerlo en el inicio</button>'),
  apps: () => '<h2>Acabado</h2><div class="cols aca">' + [''].concat(Object.keys(PalBase.ACABADO)).map(k => { const x = k || PalBase.tema(M().t); return '<button data-pack="' + k + '" aria-pressed="' + ((M().pack || '') === k) + '"><span class="q-' + x + '">' + ['phone', 'web', 'gal'].map(a => '<i>' + PalBase.icono(a, x) + '</i>').join('') + '</span>' + (k ? PalBase.ACABADO[k] : 'El del tema') + '</button>'; }).join('') + '</div><h2>Forma</h2><div class="cols">' + [['suave', 'Suave'], ['redondo', 'Redonda'], ['hoja', 'Hoja'], ['recto', 'Recta']].map(s => opt('shape', s[0], s[1], M().shape === s[0])).join('') + '</div>' + tog('tin', 1, 'Vestir las demás apps', 'Rehace el icono de cualquier app con el material del tema. Mantén pulsada una para devolverle el suyo', S.tin) + tog('nom', 1, 'Nombres debajo', 'El icono se hace un poco más pequeño', S.nom),
  clock: () => '<div class="cols dos vv-rls">' + [['grande', 'Grande'], ['cinta', 'Cinta'], ['esfera', 'Índices'], ['baston', 'Bastones'], ['bauhaus', 'Números'], ['doble', 'Apilado'], ['letras', 'Con letras'], ['terminal', 'Terminal']].map(c => opt('clk', c[0], '<i class="vv-rl" aria-hidden="true">' + relojito(c[0]) + '</i><span>' + c[1] + '</span>', M().clock === c[0])).join('') + '</div><p>Las esferas redondas lucen más si estiras el reloj.</p>',
  aod: () => '<p>Lo que se ve con PalOS en reposo, sobre negro puro y con los colores del tema.</p><button class="big" data-ver="1">Verlo</button>' + tog('off', 1, 'También al apagar la pantalla', N ? (st.overOk ? 'En vez de quedarse negra. Gasta batería; se corta sola al 15 % o en el bolsillo' : 'Necesita el permiso «Panel encima de otras apps»') : 'Solo funciona en el móvil', S.off) + '<h2>Widgets</h2>' + Object.keys(AODW).map(k => tog('aw', k, AODW[k].n, AODW[k].d, S.aodw.includes(k))).join(''),
  pan: () => '<p>Qué sale en el panel lateral, en todos los mundos.</p>' + [['vol', 'Volumen'], ['mundos', 'Cambiar de mundo'], ['info', 'Datos del móvil'], ['nots', 'Notificaciones']].map(c => tog('pn', c[0], c[1], '', S.pan[c[0]])).join(''),
  mundo: () => '<label>Nombre de este mundo<input type="text" id="wn" maxlength="14" value="' + esc(M().n) + '"></label>' + (S.worlds.length < 6 ? '<button class="big" data-wm="add">Crear otro mundo como este</button>' : '') + (S.worlds.length > 1 ? '<button class="big" data-wm="del">Borrar este mundo</button>' : '') + '<button class="big" data-wm="tpl">Volver a la plantilla</button><button class="big" data-wm="set">Ajustes de PalOS</button>'
};
function paintEdit() { if (!tab || !editing) return; $('ec').innerHTML = E[tab](); icoPaint($('ec')); queda(); }
$('ec').addEventListener('scroll', queda, { passive: true });
$('tb').onclick = e => { const z = e.target.closest('[data-hz]'); if (z) return z.dataset.hz === 'L' ? deshaz() : rehaz(); const b = e.target.closest('[data-tab]'); if (!b) return; const k = b.dataset.tab; if (k === 'ok') return editMode(false); sheet(k === tab ? null : k); };
$('ec').oninput = e => { const t = e.target; HIS.g = t.id; if (t.dataset.ch) { M().c[+t.dataset.ch] = +t.value; PalBase.paint(M()); tick(); } else if (t.id === 'wn') M().n = t.value.trim() || 'Mundo'; else if (t.id === 'dnm' && sel2) { sel2.n = t.value.trim(); tick(); } save(); HIS.g = null; hz(); };
const hz = () => { const b = q('#tb [data-hz=L]'), r = q('#tb [data-hz=R]'); if (b) b.disabled = !HIS.L.length; if (r && !HIS.R.length) r.parentNode.removeChild(r); };
$('ec').onchange = e => { HIS.ug = null; if (e.target.dataset.ch) { icoPaint(); const y = $('ec').scrollTop; paintEdit(); $('ec').scrollTop = y; } };
$('ec').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset, m = M(), y = $('ec').scrollTop, flip = (L, k) => { const i = L.indexOf(k); if (i < 0) L.push(k); else L.splice(i, 1); };
  if (D.falta || D.go && b.closest('.drawer') === q('#ec > .drawer') && faltan().length) { const F = faltan().filter(f => D.falta || f.k === D.go); let n = 0; F.forEach(f => { if (vuelvePoner(f)) n++; }); if (n) { page = F[0].n; save(); build(); eje(); tools(); paintEdit(); $('ec').scrollTop = y; toast(n > 1 ? 'Ya están en su sitio' : nom(F[0].k) + ' ya está en su sitio'); } return; }
  if (D.ad || D.go) { const k = D.ad || 'a:' + D.go, W = WID[k.slice(2)], it = D.go ? { k, w: 2, h: 1 } : k.startsWith('w:') ? { k, w: W.w, h: W.z } : { clock: { k, w: 7, h: 2 }, pal: { k, w: 2, h: 1 }, hot: { k, w: 5, h: 1, a: ['phone', 'msg', 'cam'] }, dir: { k, n: 'Carpeta', w: 6, h: 3, a: ['cam', 'gal', 'music'] } }[k]; if (add(it)) { save(); build(); eje(); tools(); toast((D.go ? nom(D.go) : W && k[1] === ':' ? W.n : (b.querySelector('span').firstChild || b).textContent.trim()) + ': puesto en la página ' + (page + 1)); } return; }
  if (D.in) { if (!sel2 || !sel2.a) return; if (sel2.a.length >= 24 && !sel2.a.includes(D.in)) return toast('Caben 24'); flip(sel2.a, D.in); save(); tick(); tools(); paintEdit(); $('ec').scrollTop = y; return; }
  if (D.nom) S.nom = !S.nom; if (D.tin) S.tin = !S.tin;
  if (D.ver) { editMode(false); return rest(true); }
  if (D.tema) { const T = TEMA[D.tema]; if (m.t !== D.tema) { if (m.n === TEMA[m.t].n) m.n = T.n; m.t = D.tema; m.c = T.cols[Object.keys(T.cols)[0]].slice(); if (m.wall !== 'foto') m.wall = T.wall; m.clock = T.clock; m.shape = T.shape; save(); look(); build(); tools(); paintEdit(); $('ec').scrollTop = y; } return; }
  if (D.off) { S.off = !S.off; if (S.off && N && !st.overOk) N.settings('over'); } else if (D.aw) flip(S.aodw, D.aw); else if (D.ropag != null) S.pal.g = D.ropag; else if (D.pald != null) S.pal.d = D.pald; else if (D.ropa) S.pal.ropa = !S.pal.ropa;
  else if (D.col) m.c = TEMA[m.t].cols[D.col].slice(); else if (D.wall === 'foto') return $('pick').click(); else if (D.wall) m.wall = D.wall; else if (D.pal) S.pal.m = D.pal; else if (D.palc) S.pal.c = D.palc; else if (D.pack != null) m.pack = D.pack; else if (D.shape) m.shape = D.shape; else if (D.clk) m.clock = D.clk; else if (D.pn) S.pan[D.pn] = !S.pan[D.pn];
  else if (D.wm === 'add') { S.worlds.push(Object.assign(JSON.parse(JSON.stringify(m)), { n: 'Mundo ' + (S.worlds.length + 1), wall: m.wall === 'foto' ? TEMA[m.t].wall : m.wall })); S.w = S.worlds.length - 1; sel2 = null; }
  else if (D.wm === 'del') { if (!b._ok) { b._ok = 1; b.textContent = 'Toca otra vez para borrarlo'; return; } delWorld(); sel2 = null; }
  else if (D.wm === 'tpl') { if (!b._ok) { b._ok = 1; b.textContent = 'Se pierde este orden. Toca otra vez'; return; } m.pg = PalBase.plantilla(lista().slice(0, 12)); delete m.up; page = 0; sel2 = null; }
  else if (D.wm === 'set') { editMode(false); return go('set'); }
  save(); look(); build(); tools(); paintEdit(); $('ec').scrollTop = y;
};
function delWorld() { HIS.fo = HIS.fotos(); try { for (let i = S.w; i < S.worlds.length; i++) { const n = localStorage.getItem('palfoto' + (i + 1)); if (n) localStorage.setItem('palfoto' + i, n); else localStorage.removeItem('palfoto' + i); } } catch (e) {} S.worlds.splice(S.w, 1); S.w = Math.max(0, S.w - 1); }
// tono dominante de la foto: con él Pal elige sus colores
function avg(c) {
  const k = document.createElement('canvas'); k.width = k.height = 24; const x = k.getContext('2d'); x.drawImage(c, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4 * 255; r /= n; g /= n; b /= n; const a = Math.max(r, g, b), z = Math.min(r, g, b), l = (a + z) / 2, D = a - z; const h = !D ? 0 : a === r ? ((g - b) / D + 6) % 6 : a === g ? (b - r) / D + 2 : (r - g) / D + 4; return [Math.round(h * 60), D ? Math.round(D / (1 - Math.abs(2 * l - 1)) * 100) : 0, Math.round(l * 100)];
}
$('pick').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
  im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); try { if (editing) HIS.fo = HIS.fotos(); localStorage.setItem('palfoto' + S.w, c.toDataURL('image/jpeg', .72)); M().wall = 'foto'; M().ph = avg(c); save(); look(); if (editing) { tools(); paintEdit(); } } catch (x) { HIS.fo = null; toast('La foto no cabe'); } };
  im.onerror = () => toast('No puedo abrir esa foto'); im.src = u;
};
// ------------------------------------------------------------ nube (WebDAV por debajo)
const size = b => b >= 1073741824 ? (b / 1073741824).toFixed(1).replace('.', ',') + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
let cl = N ? { on: false, files: [] } : { on: true, demo: true, used: 2.4 * 1073741824, free: 7.6 * 1073741824, files: [{ n: 'Verano en Cádiz.mp4', s: 412e6 }, { n: 'Apuntes de mates.pdf', s: 3.1e6 }, { n: 'Boceto del Armpal.png', s: 1.8e6 }] };
let sel = -1, busy = '';
// una copia puede venir trucada: fuera de los textos que escribe la persona (que se pintan con esc) no hay motivo para llevar código
const LIBRE = ['t', 'n', 'mun']; function limpia(o, k) { if (typeof o === 'string') return !LIBRE.includes(k) && /[<>"'`]/.test(o) ? '' : o; if (Array.isArray(o)) return o.map(x => limpia(x, k)); if (o && typeof o === 'object') { const r = {}; Object.keys(o).forEach(j => { if (!/[<>"'`]/.test(j) && j !== '__proto__') r[j] = limpia(o[j], j); }); return r; } return o; }
function recupera(o) { o = limpia(o); delete S.v4; Object.assign(S, o); if (!(S.w < S.worlds.length)) S.w = 0; save(true); load(); look(); build(); CASA.alarmas(); CASA.sonidos(); tick(); }
function cloudIn(j) { // respuestas de Android
  if (j.state) cl = j.state; busy = j.busy || ''; if (j.msg) toast(j.msg);
  if (j.restore) try { const o = JSON.parse(j.restore); if (!Array.isArray(o.worlds) || !o.worlds.length) throw 0; recupera(o); toast('Copia recuperada'); } catch (e) { toast('Esa copia no vale'); }
  if (j.state || j.busy === undefined) sel = -1; if (pane('cloud') && !(document.activeElement && document.activeElement.className === 'in' && !j.state)) draw('cloud'); tick();
}
function endNote() { if (S.notes[edit] && !S.notes[edit].t.trim()) S.notes.splice(edit, 1); edit = -1; save(); if ($('ta')) $('ta').blur(); }
const row = (id, t, d, on) => '<button class="row' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-s="' + id + '"><span>' + t + '<small>' + d + '</small></span><i class="sw"></i></button>';
const lnk = (id, t, d, v) => '<button class="row" data-s="' + id + '"><span>' + t + '<small>' + d + '</small></span><em>' + v + '</em></button>';
// ---- hablar con Pal. La conversación vive solo mientras PalOS está abierto
let IA = {}, CH = [], iaOn = false, iaCfg = false, iaBusy = null, iaN = 0;
const burb = (m, i) => { const o = []; let t = esc(m.t).replace(/\[\[orden:\s*([^\]]{1,120})\]\]/gi, (_, x) => { o.push(x.trim()); return ''; }).trim().replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^[*-] /gm, '· ').replace(/\n+/g, '<br>'); return '<div class="bu ' + (m.r === 'yo' ? 'yo' : 'pa') + (m.mal ? ' mal' : '') + '">' + t + '</div>' + o.slice(0, 2).map(x => { const R = pide(desesc(x))[0]; return R && R[0] !== 'web' && R[0] !== 'ia' ? '<button class="ord" data-ord="' + x + '">' + esc(R[1]) + '</button>' : ''; }).join(''); };
const desesc = x => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function pintaCh() {
  { const m = CH[CH.length - 1]; if (MIN && MIN.on() && m && m.r === 'pal' && !iaBusy) MIN.llega({ t: PalBase.idioma.t(sinOrd(m.t)), mal: m.mal, corto: m.corto }, m.mal ? [] : ordenes(m.t)); }
  const L = q('.chl'); if (!L) return; const u = CH[CH.length - 1];
  { const c = L.closest('.chat'); if (c) c.classList.toggle('vv-nuevo', !CH.length); }
  L.innerHTML = CH.length ? CH.map(burb).join('') + (iaBusy ? '<div class="bu pa pen"><i></i><i></i><i></i></div>' : '') : '<p>Pregúntame lo que quieras' + (iaOn ? '' : ' del Armpal') + '.</p><div class="ej">' + (iaOn ? ['¿Qué es el Armpal?', 'Cuéntame algo raro', 'Avísame en 10 minutos', '¿Qué viene después?'] : ['¿Qué es el Armpal?', '¿En qué cambia de un móvil?', '¿Qué viene después?', '¿Qué sabe hacer PalOS?']).map(x => '<button data-pq="' + x + '">' + x + '</button>').join('') + '</div>' + (iaOn ? '' : '<button class="big" data-ia="cfg">Elegir su cerebro</button>');
  L.scrollTop = CH.length ? 1e6 : 0; /* una respuesta larga se lee desde el principio */ if (u && u.r === 'pal' && !iaBusy) { const y = [].filter.call(L.children, x => x.classList.contains('yo')).pop(); if (y && L.scrollTop > y.offsetTop - L.offsetTop) L.scrollTop = Math.max(0, y.offsetTop - (y.offsetParent === L ? 0 : L.offsetTop) - 4); } put(q('.chp'), face(iaBusy ? 'serio' : u && u.mal ? 'triste' : u ? 'feliz' : 'bien', 'pro', 'ch') + (iaBusy ? '<span>Pensando</span>' : ''));
}
const ordenes = t => { const o = []; String(t).replace(/\[\[orden:\s*([^\]]{1,120})\]\]/gi, (_, x) => { const R = pide(x.trim())[0]; if (R && R[3] && R[0] !== 'web' && R[0] !== 'ia') o.push([R[1], R[3]]); return ''; }); return o.slice(0, 2); };
const espera = (t, f) => { let y = false; const g = () => { if (!y) { y = true; f(); } }; if (mov.tel && PalBase.gente.orden(t)) { CASA.contactos(g); setTimeout(g, 1800); return true; } if (/\b(?:tengo|hay|hago|toca|agenda|mi) .*(?:hoy|manana|dia)\W*$/.test(llano(t)) && sabida(llano(t))) { setTimeout(g, 700); return true; } return false; };
// lo que PalOS ya sabe o sabe hacer lo contesta el móvil al momento, sin gastar preguntas ni mandar nada a ninguna IA. Las órdenes salen como botón
const sinOrd = t => String(t).replace(/\s*\[\[[^\]]*\]\]/g, '').trim();
function alMomento(t) {
  const en = PalBase.idioma.entra(t.replace(/[.!]+$/, '')).replace(/[\[\]]/g, ''), R = pide(en)[0]; if (!R) return ''; if (R[6]) return R[6].replace(/\[\[|\]\]/g, ''); if (R[0] === 'calc' || R[0] === 'size') return 'Son ' + R[1]; const b = '[[orden: ' + en + ']]'; if (en.length > 118) return '';
  if (R[0] === 'cielo') { const v = CIE && CIE.mira(); return (v ? 'En ' + v.n + ', ' + v.a[1] + '°. ' + CIE.frase(v) : 'Dime tu ciudad en Cielo y te lo cuento.') + b; }
  if (/^En (?:Ajustes|Interfaz|Personalizar)$/.test(R[2])) return 'Aquí lo cambias' + b;
  return R[3] && !/^(?:web|ia)$/.test(R[0]) && (R[0] === 'phone' || R[0] === 'msg' || R[0] === 'cartel' || clara(R, en) || /^Tema /.test(R[1])) ? 'Toca tú y lo hago' + b : '';
}
function preg(t, ya) {
  t = String(t).trim().slice(0, 1500); if (!t || iaBusy) return; if (!ya && espera(PalBase.idioma.entra(t), () => preg(t, 1))) return;
  const sab = alMomento(t); if (sab) { CH.push({ r: 'yo', t, loc: 1 }, { r: 'pal', t: sab, loc: 1 }); if (CH.length > 60) CH = CH.slice(-60); pintaCh(); return responde(PalBase.idioma.t(sinOrd(sab))); }
  CH.push({ r: 'yo', t }); const yo = PalBase.sabe.local(PalBase.idioma.duda(t));
  if (iaOn && N) { const id = 'p' + (++iaN), L = CH.filter(m => !m.mal && !m.loc).slice(-12); while (L.length && L[0].r !== 'yo') L.shift(); iaBusy = id; const d = new Date(); N.ia('ask', JSON.stringify({ id, sys: PalBase.sabe.sistema(S.sabe, d.getHours() + ':' + two(d.getMinutes())) + (PalBase.idioma.L !== 'es' ? '\n\nLa persona usa PalOS en ' + PalBase.idioma.nombre + ': contesta siempre en ese idioma, natural y cercano. Las [[orden: …]] siguen en español.' : ''), turns: L.map(m => ({ r: m.r, t: m.t })) })); setTimeout(() => { if (iaBusy === id) iaIn({ id, err: 'He tardado demasiado. Prueba otra vez' }); }, 90000); }
  else CH.push({ r: 'pal', corto: !yo, t: yo || (N ? 'Eso no me lo sé de memoria. Ponme una IA y puedo pensar de verdad, hay varias con plan gratis: está en los ajustes de arriba a la derecha.' : 'En la demo solo contesto lo del Armpal. En el móvil, con la IA que elijas, pienso de verdad.') });
  pintaCh(); if (!iaBusy) responde(PalBase.idioma.t(sinOrd(CH[CH.length - 1].t)));
}
function iaIn(j) {
  if (j.on != null) { const a = iaOn, q = IA.q, pq = iaPrueba; if (q && q !== j.q) CH.forEach(m => { m.loc = 1; }); /* la nueva no ve lo hablado con la anterior */ IA = { on: j.on, q: j.q, c: j.c, e: j.e, l: j.l, v: pq && !j.on || pq && j.q !== IA.v ? IA.v : j.on ? j.q : IA.v, ab: j.on && q === j.q && IA.ab, f: IA.f }; iaOn = j.on; if (j.msg) toast(j.msg); if (iaOn && pq && IA.v === j.q && /ya piensa/.test(j.msg || '')) iaCfg = false; iaPrueba = false; if (pane('ia') && (iaCfg || j.msg || a !== iaOn)) draw('ia'); return; }
  if (!iaBusy || j.id !== iaBusy) return; iaBusy = null; CH.push(j.err ? { r: 'pal', t: j.err, mal: 1 } : { r: 'pal', t: j.text }); if (CH.length > 60) CH = CH.slice(-60); vib(8); gem = !j.err; responde(j.err || j.text); gem = false; if (pane('ia') || MIN.on()) pintaCh(); else if (BZ) return; else if (!callado()) toast(j.err || 'Pal ya te ha contestado');
}
let iaPrueba = false;
const vacia = t => '<div class="vacio">' + face('sueño', 'pro', 'va') + '<p>' + t + '</p></div>';
const V = {
  ia: () => iaCfg ? PalBase.cerebro.vista({ N, esc, st: IA, v: IA.v || IA.q || 'google', ab: IA.ab, f: IA.f || '', prueba: iaPrueba }) +
    '<h2>Lo que sabe del Armpal</h2>' + PalBase.sabe.HECHOS.map(h => '<p><b>' + h[0] + '</b><br>' + h[1] + '</p>').join('') + '<h2>Cuéntale más</h2><p>Lo que pongas aquí lo da por cierto. Por ejemplo, ideas para la próxima versión.</p><textarea id="is" maxlength="3000" aria-label="Apuntes para Pal" placeholder="La versión plegable tendrá…">' + esc(S.sabe || '') + '</textarea>'
    : '<div class="chat"><div class="chp"></div><div class="chd"><div class="chl"></div><div class="chi"><input class="in" id="iq" maxlength="1500" autocomplete="off" aria-label="Escribe a Pal" placeholder="Escribe a Pal"><button data-ia="mic" aria-label="Dictar">' + ico('mic') + '</button><button class="env" data-ia="env" aria-label="Enviar">' + ico('env') + '</button></div></div></div>',
  fuera: () => '<div class="fuera"><span class="ap"><i>' + glyph(fueraK) + '</i></span><p>En el móvil, aquí se abre tu app de verdad.</p></div>',
  elige: () => '<div class="drawer own">' + DOS.filter(k => k !== cur).map(k => app(k).replace('data-go', 'data-par')).join('') + '</div>',
  apps: () => { let L = []; if (N) { try { L = JSON.parse(N.apps()); } catch (e) {} } else L = PalBase.FALSAS.map(f => ({ p: f[0], n: f[1] })); setTimeout(icons, 30);
    return (L.length > 40 ? tiraAz(L) : '') + '<h2>De PalOS</h2><div class="drawer own">' + OWN.filter(k => k !== 'apps').map(btn).join('') + '</div><h2>Del móvil</h2><div class="drawer own">' + EXT.map(btn).join('') + '</div>' + (N ? '' : '<p>Estas ocho son inventadas, para probar: PalOS no las conoce y las viste él solo.</p>') + (L.length ? '<h2 class="vv-inst">Instaladas <small>' + L.length + '</small></h2><div class="drawer" id="ins">' + L.map(a => '<button class="ap" data-p="' + esc(a.p) + '" data-pn="' + esc(a.n) + '"><i></i><span>' + esc(a.n) + '</span></button>').join('') + '</div>' : ''); },
  movil: () => {
    const n = nivel(), L = MV.LISTA(mov), si = L.filter(x => x[1]), no = L.filter(x => !x[1]), F = [['auto', 'Automático'], [0, 'Ligero'], [1, 'Normal'], [2, 'A tope']];
    const por = aho ? 'Ahora va ligero para que dure la batería' : S.fx !== 'auto' ? 'Lo has fijado tú' : calor ? 'Ha bajado un punto porque está caliente' : medido ? 'Con mucho cristal encima: ' + Math.round(1000 / medido) + ' imágenes por segundo. Sin él va más suelto' : S.niv && S.niv.m === firma ? 'Según lo que midió Pal' : 'Todavía sin medir';
    return '<div class="mvc">' + face(n === 2 ? 'feliz' : 'bien', null, 'mv') + '<div><strong>' + ['Primero, que vuele', 'Bonito y sin pasarse', 'Este puede con todo'][n] + '</strong><p>' + (N ? esc(st.model) + ', Android ' + esc(mov.ver) + ', ' + String((mov.ram / 1024).toFixed(1)).replace('.', ',') + ' GB y ' + mov.nuc + ' núcleos' + (mov.sims > 1 ? ', doble SIM' : '') : 'En la demo se ve como si tu móvil lo tuviera todo') + (mov.sis ? '. PalOS va dentro del sistema' : '') + '.</p></div></div>' +
      '<h2>Efectos</h2><div class="cols mvf">' + F.map(f => '<button data-fx="' + f[0] + '" aria-pressed="' + (S.fx === f[0]) + '">' + f[1] + '</button>').join('') + '</div><p>' + por + '.</p><button class="big alt" data-fx="mide">Que Pal lo mire otra vez</button>' +
      (no.length ? '<h2>Lo hace de otra manera</h2>' + no.map(x => '<div class="row"><span>' + x[0] + '<small>' + x[2] + '</small></span></div>').join('') : '') + '<h2>Puede</h2><p>' + si.map(x => x[0]).join(', ') + '.</p><p><small>PalOS se ajusta solo a esto. No sale del móvil.</small></p>';
  },
  idis: () => '<div class="cols mvf idi idt">' + PalBase.idioma.TODAS.map(x => '<button data-idi="' + x[0] + '" lang="' + (x[0] === 'zht' ? 'zh-Hant' : x[0]) + '" aria-pressed="' + (PalBase.idioma.L === x[0]) + '">' + x[1] + '</button>').join('') + '</div>',
  test: () => PRU.V(), vuelta: () => VUE.V(),
  // salir de PalOS. Aquí no se borra nada: cada fila lleva al sitio de Android donde se hace, y Android vuelve a preguntar
  salir: () => { const f = (id, t, d) => '<button class="row" data-s="os:' + id + '"><span>' + t + '<small>' + d + '</small></span></button>'; return '<p>Por si quieres cambiar de sistema o devolver el móvil. Aquí no se borra nada sin que Android te pregunte.</p>' +
    (mov.cambio ? '<button class="big" data-s="os:cambio">Cambiar el sistema entero</button><p><small>Abre la pantalla de la ROM para instalar otro Android. Reiniciar lo confirmas allí.</small></p>' : '') +
    '<h2>Solo quitar PalOS</h2>' + f('nube', '1. Guarda tus cosas', 'Mundos, notas y ajustes, a tu nube') + lnk('ar:guarda', 'O en un archivo', 'Para pasarlo al ordenador', 'Guardar') + f('home', '2. Vuelve al inicio de antes', 'Elige el de tu móvil. PalOS se queda, por si vuelves') + (mov.sis ? '' : f('quita', '3. Desinstala PalOS', 'Se van sus notas y ajustes. Tus fotos y archivos no')) +
    '<h2>Devolver o vender el móvil</h2>' + f('cuentas', '1. Quita tus cuentas', 'La de Google y la de la marca. Si no, quien lo tenga después no podrá usarlo') + f('fabrica', '2. Déjalo de fábrica', 'Borra el móvil entero. Copia antes tus fotos') + (mov.sis ? '<p><small>De fábrica se queda en PalOS. Para volver al Android de Samsung hace falta un ordenador.</small></p>' : ''); },
  ui: () => INT.V(),
  set: () => '<button class="ent" data-s="ui">' + face('guiño', null, 'en') + '<span>Interfaz<small>Temas, botones, animaciones y la isla de Pal</small></span>' + ico('fwd') + '</button>' + lnk('movil', 'Tu Armpal', 'Lo que puede hacer este móvil y cuántos efectos lleva', S.fx === 'auto' ? 'Automático' : MV.NIVEL[S.fx]) + VUE.ajustes() + '<h2>Idioma</h2><div class="cols mvf idi">' + [['', 'Automático'], ['es', 'Español'], ['en', 'English']].map(x => '<button data-idi="' + x[0] + '" aria-pressed="' + (PalBase.idioma.ley() === x[0]) + '">' + x[1] + '</button>').join('') + '</div>' + lnk('idis', 'Más idiomas', '', /^(es|en)$/.test(PalBase.idioma.L) ? PalBase.idioma.TODAS.length : PalBase.idioma.nombre) + CASA.ajustes.son() + CASA.ajustes.tecl() + CASA.ajustes.bloq() +
    (PLEG ? '<h2>Pantalla plegable</h2>' + lnk('dob', 'Las dos mitades', { una: 'Siempre juntas, aunque lo dobles un poco', dos: 'Siempre separadas: arriba se mira y abajo se toca' }[S.dob] || 'Se juntan al abrirlo del todo y se separan al doblarlo', { una: 'Una sola', dos: 'Separadas' }[S.dob] || 'Automático') : '') +
    (mov.acc ? '<h2>Gesto de muñeca</h2>' + lnk('wrist', 'Girar dos veces rápido', N ? 'Con el móvil en el brazo o en la mano' : 'Solo funciona en el móvil', { no: 'Nada', torch: 'Linterna', panel: 'Panel', web: 'Rumbo' }[S.wrist]) : '') +
    '<h2>Modo brazo</h2>' + (!mov.acc ? lnk('marcha', 'Modo marcha', 'Hora y botones enormes. Este móvil no nota el brazo, así que lo abres tú', 'Abrir') : row('brazo', 'Levanta el brazo y míralo', N ? st.overOk ? 'La pantalla se enciende sola con lo justo y, al andar, saca botones enormes. Gasta más batería' : 'Necesita el permiso «Panel encima de otras apps»' : 'Se enciende sola y, al andar, saca botones enormes. Solo en el móvil', S.brazo) + (S.brazo ? lnk('fino', 'Sensibilidad', 'Bájala si se enciende sola; súbela si no te hace caso', ['Poca', 'Normal', 'Mucha'][S.fino]) : '')) +
    '<h2>Voz de Pal</h2>' + lnk('voz', 'Contesta en voz alta', mov.oido ? 'Para hablarle, mantén pulsado «Pídeme algo» o a Pal en su charla' : 'Este móvil no sabe dictar, pero sí leer en alto', { hablo: 'Si le hablo', siempre: 'Siempre', no: 'Nunca' }[S.voz]) +
    '<h2>Pantalla</h2>' + row('giro', 'Todo en horizontal', N ? st.overOk ? 'Gira también las demás apps, para llevarlo en el brazo' : 'Necesita el permiso «Panel encima de otras apps»' : 'En el móvil gira también las demás apps', S.giro) + row('aod', 'Reposo siempre encendido', 'Hora y batería a los 30 segundos. Gasta más batería.', S.aod) + CASA.trastos.pantalla() + APA.ajustes() +
    '<h2>Tacto</h2>' + (mov.vib ? row('vib', 'Toques de vibración', 'Cortitos, para notarlo en el brazo', S.vib) : '') + row('palma', mov.prox ? 'Tápalo para dormirlo' : 'Dos toques para dormirlo', !mov.prox ? 'En el fondo del inicio, donde no haya nada' : N ? 'Con la palma o la manga. Usa el sensor de encima de la pantalla' : 'En el móvil usa el sensor de encima de la pantalla', S.palma) +
    CASA.ajustes.casa() + CASA.ajustes.bat() +
    (N ? '' : '<h2>Pruébalo en la demo</h2><div class="two"><button class="big" data-pr="mira">Levantar el brazo</button><button class="big" data-pr="marcha">Echar a andar</button><button class="big" data-pr="av">Llega un aviso</button><button class="big" data-pr="ch">Enchufarlo</button></div>') +
    (N ? '<h2>Permisos</h2>' + row('over', 'Panel encima de otras apps', 'La pestaña sale en todas partes', st.overOk) + row('notok', 'Leer notificaciones', 'Para enseñarlas en el panel', st.notOk) + lnk('home', 'Launcher por defecto', 'Usa PalOS como pantalla de inicio', 'Elegir') + lnk('all', 'Ajustes de Android', 'Todo lo demás', 'Abrir') : '') + ARC.V() + CASA.ajustes.ver() + (PLEG ? '' : '<p>Para el Armpal sin pantalla plegable.</p>')
};
const reinicia = () => setTimeout(() => { if (N || !PLEG) location.hash = 'ya'; if (!N) return location.reload(); if (N.recarga) N.recarga(); setTimeout(() => toast('Cierra PalOS y ábrelo para ver el idioma nuevo'), 2500); }, 350);
const IXI = { General: 'sys', Idioma: 'web', Sonidos: 'vol', Teclado: 'edit', Bloqueo: 'moon', Móvil: 'undo', Pantalla: 'bri', Botón: 'apag', Gesto: 're', Modo: 'gym', Voz: 'mic', Tacto: 'vibra', Apps: 'apps', Batería: 'bat', Permisos: 'ok', PalOS: 'star', Copia: 'arch', Pruébalo: 'play' };
// cada tanda de filas seguidas, en su tarjeta
function tarjetas(v) { let g = null; [].slice.call(v.children).forEach(e => { if (e.classList.contains('row')) { if (!g) { g = document.createElement('div'); g.className = 'tarj'; v.insertBefore(g, e); } g.appendChild(e); } else g = null; }); }
const AJU = ['set', 'ui', 'movil', 'idis', 'vuelta', 'salir', 'tonos', 'cloud'], conIx = () => ancha() || !cur2 && OW >= 600 && S.letra < 2;
// Ajustes en la pantalla entera: el índice a la izquierda y todo seguido a la derecha
function indice(v) {
  const c = document.createElement('div'), n = document.createElement('div'), w = document.createElement('div'); c.className = 'ixc'; n.className = 'ixl'; w.className = 'ixs'; c.dataset.sc = n.dataset.sc = 1; n.setAttribute('role', 'navigation'); n.setAttribute('aria-label', 'Apartados');
  const g = document.createElement('h2'); g.textContent = 'General'; c.appendChild(g); while (v.firstChild) c.appendChild(v.firstChild); w.appendChild(n); w.appendChild(c); v.appendChild(w);
  const H = [].slice.call(c.querySelectorAll('h2')), B = H.map(h => { const b = document.createElement('button'); b.textContent = h.textContent; b.onclick = e => { e.stopPropagation(); vib(8); c.scrollTop = h.offsetTop - 4; marca(H.indexOf(h)); }; { const d = document.createElement('span'); d.innerHTML = ico(IXI[h.textContent.split(' ')[0]] || 'set'); b.insertBefore(d.firstChild, b.firstChild); } n.appendChild(b); return b; });
  const marca = i => B.forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); if (j === i && (b.offsetTop < n.scrollTop || b.offsetTop + b.offsetHeight > n.scrollTop + n.clientHeight)) n.scrollTop = b.offsetTop - n.clientHeight / 2; }), mira = () => { let i = 0; H.forEach((h, j) => { if (h.offsetTop <= c.scrollTop + 60) i = j; }); if (c.scrollTop + c.clientHeight >= c.scrollHeight - 2) { const a = n.querySelector('[aria-current]'); if (a && B.indexOf(a) >= i) return; } marca(i); };
  c.onscroll = mira; marca(0);
}
function draw(k) {
  [[cur, 'p0'], [cur2, 'p1']].forEach(([a, id]) => {
    if (!a || k && a !== k) return; if (a === 'cloud' && N && !draw.c) { draw.c = 1; N.cloud('list', ''); } const P = $(id), v = P.querySelector('.vb');
    P.querySelector('h1').textContent = APPS[a === 'fuera' ? fueraK : a]; v.onscroll = null; const sc = [].map.call(v.className === 'vb v-' + a ? v.querySelectorAll('[data-sc]') : [], e => e.scrollTop); v.innerHTML = (VIV.V[a] || CASA.V[a] || V[a])(); v.className = 'vb v-' + a + (AJU.includes(a) ? ' aju' : ''); tarjetas(v); if (a === 'ui') tarjetas(v.querySelector('.uir')); if (a === 'set' && conIx()) { indice(v); v.classList.add('ix'); } P.querySelector('header').classList.remove('baja'); v.onscroll = () => P.querySelector('header').classList.toggle('baja', v.scrollTop > 6); [].forEach.call(v.querySelectorAll('[data-sc]'), (e, i) => { if (sc[i]) e.scrollTop = sc[i]; }); icoPaint(v); CASA.tras(a, v); VIV.tras(a, v); if (a === 'calc') calc(); if (a === 'ia') { if (N && !draw.ia) { draw.ia = 1; N.ia('state', ''); } pintaCh(); v.classList.toggle('cfg', iaCfg); }
    P.querySelector('.hb').innerHTML = cur2 ? '<button data-h="x" aria-label="Cerrar ' + esc(APPS[a]) + '">' + ico('x') + '</button>' : a === 'ia' ? '<button data-h="ia" aria-label="' + (iaCfg ? 'Volver a la conversación' : 'Ajustes de Pal') + '">' + ico(iaCfg ? 'x' : 'set') + '</button>' : DOS.includes(a) ? '<button data-h="dos">' + ico('dos') + '<span>Dos a la vez</span></button>' : a === 'rec' && S.rec.length ? '<button data-h="rec0"><span>Vaciar</span></button>' : '';
  });
}
let icoRun = 0;
/* con muchas, solo se pintan las que se ven y las de cerca, y primero las últimas que han asomado */
let icoOb = null; function icoVe(L, run) { let Q = [], va = false; const next = () => { if (run !== icoRun || !pane('apps')) { va = false; return; } const b = Q.shift(); if (!b) { va = false; return; } icoApp(b.firstChild, b.dataset.p); setTimeout(next, 0); }, ob = icoOb = new IntersectionObserver(E => { const n = E.filter(x => x.isIntersecting).map(x => { ob.unobserve(x.target); return x.target; }); Q = n.concat(Q); if (!va && Q.length) { va = true; next(); } }, { root: L[0].closest('.vb'), rootMargin: '160px 0px' }); L.forEach(b => ob.observe(b)); }
/* con muchas apps, las letras a un lado: se tocan o se recorren con el dedo */
const letraDe = n => { let c = String(n).trim().charAt(0).toUpperCase(); if (c !== 'Ñ' && c.normalize) c = c.normalize('NFD').charAt(0); return /[A-ZÑ]/.test(c) ? c : '#'; };
const tiraAz = L => { const v = {}, F = []; L.forEach(a => { const c = letraDe(a.n); if (!v[c]) { v[c] = 1; F.push(c); } }); return '<div class="vv-azc"><div class="vv-az" role="group" aria-label="Ir a una letra">' + F.map(c => '<button data-az="' + c + '">' + c + '</button>').join('') + '</div></div>'; };
function vaLetra(c, z) { const v = z.closest('.vb'), b = [].filter.call(v.querySelectorAll('#ins [data-pn]'), x => letraDe(x.dataset.pn) === c)[0]; if (!b) return; if (vaLetra.c !== c) vib(4); vaLetra.c = c; [].forEach.call(z.children, x => x.classList.toggle('on', x.dataset.az === c)); let y = 0, o = b; while (o && o !== v && v.contains(o)) { y += o.offsetTop; o = o.offsetParent; } if (o && o !== v) y -= v.offsetTop; v.scrollTop = y - 12; const f = v.querySelectorAll('.vv-ya'); [].forEach.call(f, x => x.classList.remove('vv-ya')); [].forEach.call(v.querySelectorAll('#ins [data-pn]'), x => { if (letraDe(x.dataset.pn) === c) x.classList.add('vv-ya'); }); }
{ let z = null; const en = e => { const L = z.children; let m = null, d = 1e9; for (let i = 0; i < L.length; i++) { const r = L[i].getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - e.clientY) + Math.abs(r.left + r.width / 2 - e.clientX); if (q < d) { d = q; m = L[i]; } } if (m && m.dataset.az !== vaLetra.c) vaLetra(m.dataset.az, z); };
  $('view').addEventListener('pointerdown', e => { const a = e.target.closest('.vv-az'); if (!a) return; z = a; vaLetra.c = ''; try { a.setPointerCapture(e.pointerId); } catch (x) {} en(e); }); $('view').addEventListener('pointermove', e => { if (z) en(e); }); ['pointerup', 'pointercancel'].forEach(t => $('view').addEventListener(t, () => { z = null; })); $('view').addEventListener('click', e => { const b = e.target.closest('[data-az]'); if (b && !e.detail) vaLetra(b.dataset.az, b.parentNode); }); }
function icons() { const az = document.querySelector('.vv-az'); if (az) az.style.height = az.closest('.vb').clientHeight - 18 + 'px'; const L = [].slice.call(document.querySelectorAll('.drawer [data-p]')), run = ++icoRun; if (icoOb) { icoOb.disconnect(); icoOb = null; } if (L.length > 40 && window.IntersectionObserver) return icoVe(L, run); (function next() { const b = L.shift(); if (!b || run !== icoRun || !pane('apps')) return; icoApp(b.firstChild, b.dataset.p); setTimeout(next, 0); })(); }
$('view').oninput = e => { if (e.target.id === 'ta') { if (S.notes[edit]) { S.notes[edit].t = e.target.value; S.notes[edit].f = Date.now(); save(); VIV.papel(edit); } } else if (e.target.id === 'if') { IA.f = e.target.value; draw('ia'); const i = $('if'); i.focus(); i.setSelectionRange(IA.f.length, IA.f.length); } else if (e.target.id === 'is') { S.sabe = e.target.value; save(); } };
$('view').addEventListener('keydown', e => { if (e.target.id === 'iq' && e.key === 'Enter') { e.preventDefault(); const t = e.target.value; if (!iaBusy) { e.target.value = ''; preg(t); } } else if (e.target.id === 'ik' && e.key === 'Enter') iaDo('key'); });
function iaDo(a) {
  if (a === 'env') { const t = $('iq').value; if (!iaBusy) { $('iq').value = ''; preg(t); } } else if (a === 'mic') escucha('dicho'); else if (a === 'cfg') { iaCfg = true; draw('ia'); }
  else if (a === 'studio') { const u = PalBase.cerebro.de(IA.v || IA.q)[4]; if (N) N.site(u); else toast('En tu móvil se abre en Rumbo'); } else if (a === 'off') N.ia('off', '');
  else if (a.slice(0, 3) === 've:') { IA.v = a.slice(3); IA.ab = 0; IA.f = ''; draw('ia'); const e = $('ceb'); if (e && e.scrollIntoView) e.scrollIntoView(quieto() ? true : { behavior: 'smooth', block: 'start' }); }
  else if (a === 'usa') N.ia('usa', IA.v); else if (a === 'mods') { IA.ab = !IA.ab; IA.f = ''; draw('ia'); if (IA.ab && N && !(IA.l || []).length) N.ia('lista', ''); }
  else if (a.slice(0, 4) === 'mod:') { IA.ab = 0; N.ia('mod', a.slice(4)); }
  else if (a === 'key') { const q = IA.v || IA.q || 'google', k = $('ik').value.trim(), u = $('iu') ? $('iu').value.trim() : ''; if (!N) return toast('Esto solo va en el móvil. Aquí no pongas tu clave'); if (q === 'otra' && !u) return toast('Falta la dirección'); if (!k && q !== 'otra') return toast('Falta la clave'); $('ik').value = ''; $('ik').blur(); IA.v = q; iaPrueba = true; draw('ia'); N.ia('key', JSON.stringify({ q, k, u })); }
}
$('view').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset, s = D.s, der = !!b.closest('#p1'), yo = der ? cur2 : cur; if (!yo) return; /* se está cerrando: ya no hay app detrás del dedo */ if (D.z != null) return D.z.slice(0, 3) === 'vi:' ? VIV.click(D.z.slice(3), b) : CASA.click(D.z, b); if (D.pt) return PRU.click(D.pt, b);
  if (D.h === 'dos') return juntas(cur, 'elige'); if (D.h === 'x') return suelta(der); if (D.h === 'ia') { iaCfg = !iaCfg; return draw('ia'); } if (D.ia) return iaDo(D.ia); if (D.pq) return preg(D.pq); if (D.ord) { const R = pide(D.ord)[0]; if (R && R[3]) R[3](); return; } if (D.h === 'rec0') { S.rec = []; vengo = null; save(true); return draw(); }
  if (D.par) return juntas(cur, D.par); if (D.rx) { S.rec = S.rec.filter(x => x !== D.rx); if (vengo && vengo.k === D.rx) vengo = null; save(true); return draw('rec'); } if (D.tm) { ponT(D.tm * 60000); return draw('time'); } if (s === 'tm0') { quitaT(); return draw('time'); }
  if (D.go) return go(D.go, cur === 'rec' ? b : null, der); if (D.k) return calc(D.k); if (D.p) return go('p:' + D.p + '|' + D.pn);
  if (D.gr) { S.gym.r = +D.gr; save(true); return draw('gym'); } if (D.car) return ensena(D.car); if (s === 'mens') { document.activeElement.blur(); return ensena($('ctx').value); }
  if (s === 'mser') { S.gym.n++; vib(30); ponT(S.gym.r * 1000); return draw('gym'); } if (s === 'mmenos') { S.gym.n = Math.max(0, S.gym.n - 1); save(true); return draw('gym'); } if (s === 'mcero') { S.gym.n = 0; quitaT(); return draw('gym'); }
  if (D.idi != null) { const l = PalBase.idioma, v = l.L; l.pon(D.idi); save(true); draw(yo); if (l.toca() === v) return; toast('Cambiando el idioma…'); return reinicia(); } // en el móvil la página no puede recargarse sola: lo hace Android
  if (s && s.slice(0, 3) === 'os:') { const o = s.slice(3); if (o === 'nube') return go('cloud', null, der); return N && N.settings ? N.settings(o) : toast('Esto solo va en el móvil'); }
  if (s && s.slice(0, 3) === 'ar:') return ARC.click(s.slice(3)); if (s && s.slice(0, 3) === 'vu:') return VUE.click(s.slice(3)); if (s === 'movil' || s === 'idis' || s === 'vuelta' || s === 'salir' || s === 'ui') return go(s, null, der); if (s && s.slice(0, 3) === 'ui:') return INT.click(s.slice(3)); if (s === 'marcha') { home(); return brazo('marcha'); } if (D.fx === 'mide') { b.textContent = 'Mirando…'; return setTimeout(() => examina(() => { if (pane('movil')) draw('movil'); }), 60); } if (D.fx) { S.fx = D.fx === 'auto' ? 'auto' : +D.fx; save(true); aplica(); return draw('movil'); }
  if (D.pr === 'mira' || D.pr === 'marcha') { home(); return brazo(D.pr); }
  if (D.pr === 'av') { demoN = [{ k: 'k' + Date.now(), o: 1, r: 1, q: 1, a: 'Mensajes', t: 'Lucía', x: ['Ya estoy abajo', '¿Bajas?', 'Trae pan'][demoN.length % 3] }].concat(demoN).slice(0, 6); return tick(); } if (D.pr === 'ch') { demoC = false; tick(); demoC = true; tick(); setTimeout(() => { demoC = null; tick(); }, 9000); return; }
  if (D.f) { sel = sel === +D.f ? -1 : +D.f; return draw('cloud'); } if (s && s[0] === 'c' && s !== 'calc') return cloudDo(s, b); if (s === 'pers') return editMode(true);
  if (D.n) { const x = S.notes[+D.n]; if (edit >= 0) endNote(); edit = S.notes.indexOf(x); }
  else if (s === 'swgo') { if (S.sw.run) S.sw = { run: 0, acc: swMs() }; else S.sw.run = Date.now(); setTimeout(late, 40); } else if (s === 'sw0') { S.sw = { run: 0, acc: 0 }; S.lap = []; }
  else if (s === 'nnew') { if (edit >= 0) endNote(); S.notes.unshift({ t: '' }); edit = 0; } else if (s === 'nok') endNote(); else if (s === 'ndel') { const x = S.notes[edit], i = edit; S.notes.splice(i, 1); edit = -1; if (x && x.t.trim()) toast('Nota borrada', 'Deshacer', () => { if (edit >= 0) endNote(); S.notes.splice(Math.min(i, S.notes.length), 0, x); save(); if (pane('note')) draw('note'); }); }
  else if (s === 'side') S.left = !S.left; else if (s === 'dob') { S.dob = { auto: 'una', una: 'dos', dos: 'auto' }[S.dob] || 'auto'; setTimeout(dobla, 0); } else if (s === 'y') S.y = S.y < 15 ? 22 : S.y < 40 ? 48 : 6; else if (s === 'rec0') S.rec = []; else if (s === 'giro') S.giro = !S.giro; else if (s === 'brillo') S.brillo = !S.brillo; else if (s === 'fv') { S.fv = S.fv === false; look(); } else if (s === 'vib') { S.vib = !S.vib; vib(20); } else if (s === 'palma') S.palma = !S.palma; else if (s === 'apa') S.apa = S.apa === false; else if (s === 'apaver') return APA.abre(); else if (s === 'brazo') S.brazo = !S.brazo; else if (s === 'fino') S.fino = (S.fino + 1) % 3; else if (s === 'voz') S.voz = { hablo: 'siempre', siempre: 'no', no: 'hablo' }[S.voz] || 'hablo'; else if (s === 'aod') S.aod = !S.aod; else if (s === 'wrist') { const L = ['no', 'torch', 'panel', 'web']; S.wrist = L[(L.indexOf(S.wrist) + 1) % 4]; }
  else if (s === 'dok') { S.dia = { n: $('dn').value.trim(), d: $('dd').value }; save(); toast('Guardado'); }
  else if (s) return N.settings(s);
  save(); look(); build(); setX(0); dim(); draw(yo); if (s === 'nnew') $('ta').focus();
};
function cloudDo(s, b) {
  const f = cl.files[sel];
  if (s === 'cdel' && !b._ok) { b._ok = 1; b.textContent = 'Toca otra vez'; return; }
  if (!N) { if (s === 'cdel') { cl.files.splice(sel, 1); sel = -1; draw('cloud'); } else toast('Esto solo va en el móvil, con tu nube'); return; }
  if (s === 'cin') { const u = $('cu').value.trim(), n = $('cn').value.trim(), p = $('cp').value; if (!/^https:\/\//.test(u)) return toast('La dirección tiene que empezar por https://'); if (!n || !p) return toast('Falta el usuario o la contraseña'); document.activeElement.blur(); N.cloud('login', JSON.stringify([u, n, p])); }
  else if (s === 'cup') N.pick(false); else if (s === 'cmv') N.pick(true); else if (s === 'cop') N.cloud('open', f.n); else if (s === 'cdel') N.cloud('delete', f.n); else if (s === 'cmi') N.cloud('mine', ''); else if (s === 'cre') N.cloud('restore', ''); else if (s === 'cout') N.cloud('logout', '');
}
// calculadora: números y operadores en una lista, × ÷ antes que + −
let T = ['0'], done = false, huella = '';
const gr = Math.PI / 180, cero = x => Math.abs(x) < 1e-12 ? 0 : x, FUN = { 'sin': x => cero(Math.sin(x * gr)), 'cos': x => cero(Math.cos(x * gr)), 'tan': x => cero(Math.cos(x * gr)) ? cero(Math.tan(x * gr)) : NaN, '√': x => Math.sqrt(x) }; // en grados
const num = s => parseFloat(s.replace(',', '.')), show = n => isFinite(n) ? String(+n.toPrecision(11)).replace('.', ',') : 'Error';
function solve(t) { const a = t.map((x, i) => i % 2 ? x : num(x)); for (let i = 1; i < a.length;) if (a[i] === '×' || a[i] === '÷') a.splice(i - 1, 3, a[i] === '×' ? a[i - 1] * a[i + 1] : a[i - 1] / a[i + 1]); else i += 2; let r = a[0]; for (let i = 1; i < a.length; i += 2) r = a[i] === '+' ? r + a[i + 1] : r - a[i + 1]; return r; }
function calc(k) {
  let l = T.length - 1, op = l % 2 === 1, ex = '', fijo = false;
  huella = (huella + (k || '')).slice(-10); if (huella === '×276725cos') { huella = ''; T = ['0']; done = false; vib(60); return go('salir'); } // ARMPAL en las teclas: cambiar de OS
  if (huella.slice(-8) === '×5727cos') { huella = ''; T = ['0']; done = false; vib(60); CASA.suena('hola'); return go('test'); } // la puerta del modo TEST
  if (T[0] === 'Error' || k === 'C') { T = ['0']; l = 0; op = false; }
  if (k && /[0-9]/.test(k)) { if (done) T[l] = k; else if (op) T.push(k); else if (T[l].length < 12) T[l] = T[l] === '0' ? k : T[l] === '-0' ? '-' + k : T[l] + k; }
  else if (k === ',') { if (done) T[l] = '0,'; else if (op) T.push('0,'); else if (!T[l].includes(',')) T[l] += ','; }
  else if (k && '÷×−+'.includes(k)) { if (op) T[l] = k; else T.push(k); }
  else if (k === '±') { if (!op) T[l] = T[l][0] === '-' ? T[l].slice(1) : '-' + T[l]; }
  else if (k === '%') { if (!op) T[l] = show(num(T[l]) / 100); }
  else if (k === '⌫') { if (op) T.pop(); else { T[l] = T[l].slice(0, -1); if (!T[l] || T[l] === '-') { if (l) T.pop(); else T[l] = '0'; } } }
  else if (k === 'π') { if (op) T.push(show(Math.PI)); else T[l] = show(Math.PI); fijo = true; }
  else if (FUN[k]) { if (!op) { ex = T.slice(0, l).join(' ') + (l ? ' ' : '') + k + ' ' + T[l] + (k === '√' ? '' : '°') + ' ='; T[l] = show(FUN[k](num(T[l]))); VIV.cuenta(ex, T[l]); if (T[l] === 'Error') T = ['Error']; fijo = true; } }
  else if (k === '=') { if (op) T.pop(); ex = T.join(' ') + ' ='; T = [show(solve(T))]; VIV.cuenta(ex, T[0]); }
  done = k === '=' || fijo; q('#cd > small').textContent = ex || (T.length > 1 ? T.join(' ') : ''); const n = T.length % 2 ? T[T.length - 1] : T[T.length - 2]; q('#cd > b').textContent = n; q('#cd > b').style.fontSize = n.length > 9 ? '38px' : '';
}

// ------------------------------------------------------------ la línea
// La barra de abajo es la correa y su borde, la línea. Cuenta lo que está pasando y, si tiras de ella, sube y hace lo que le pidas.
const tmMs = () => S.tmp ? Math.max(0, S.tmp.end - Date.now()) : 0;
// lo que se ve de una app sin abrirla
const asoma = k => (propia(k) || k === 'arch' || k === 'copia' || k === 'brz' || k === 'cielo') && CASA.asoma(k) || (k === 'note' ? S.notes.length ? S.notes[0].t.trim().split('\n')[0].slice(0, 60) : 'Sin notas' : k === 'calc' ? T.join(' ') : k === 'time' ? S.tmp ? 'Quedan ' + fmt(tmMs() + 999) : swMs() ? fmt(swMs()) : 'Parado' : k === 'cloud' ? cl.free != null ? size(cl.free) + ' libres' : 'Tus archivos' : k === 'web' ? 'Tu navegador' : k === 'ia' ? 'Habla con Pal' : k[1] === ':' && k[0] === 's' ? 'Web' : EXT.includes(k) || k[0] === 'p' && k[1] === ':' ? 'Del móvil' : 'De PalOS');
function ponT(ms) { S.tmp = { end: Date.now() + ms, dur: ms }; save(true); if (N) N.timer(ms); tick(); setTimeout(late, 40); }
function quitaT() { S.tmp = null; save(true); if (N) N.timer(0); tick(); }
let visto = null, avisoT = 0;
function viva() {
  if (S.tmp && !tmMs()) { S.tmp = null; save(true); happy = Date.now() + 4000; avisoT = Date.now() + 6000; visto = ['time', pane('gym') ? '¡A por otra!' : '¡Tiempo!']; if (S.modo && S.modo.k === 'estudio') { S.modo = null; save(true); } if (!N) CASA.suena('alarma'); luz(); vib(60); draw(pane('gym') ? 'gym' : 'time'); } // en el móvil la alarma la da Android
  const n = st.nots[0], c = n ? n.a + n.t + n.x : ''; if (viva.c != null && c && c !== viva.c && !viva.v[c] && !callado()) { luz(); CASA.suena('aviso'); vib(15); visto = ['msg', (n.t || n.a) + ': ' + n.x]; avisoT = Date.now() + 5000; } viva.c = c; viva.v = {}; st.nots.forEach(x => viva.v[x.a + x.t + x.x] = 1); if (viva.g === false && st.chg) carga(); viva.g = st.chg; islaT(); if (B) cara();
  const L = []; if (Date.now() < avisoT && visto) L.push(visto.concat(1)); if (S.tmp) L.push(['time', fmt(tmMs() + 999)]); if (S.sw.run) L.push(['time', fmt(swMs())]); if (st.torch) L.push(['torch', 'Encendida']); if (st.chg && !L.length && st.bat < 100) L.push(['bat', 'Cargando']);
  const gr = CASA.trastos.grabando(); if (gr) L.unshift(['graba', fmt(gr.ms)]);
  const an = [].map.call($('viva').children, b => [b.dataset.l, b.offsetWidth]), H = $('viva')._h;
  put($('viva'), '<button class="lupa" data-l="cmd" aria-label="Pídeme algo">' + ico('lupa') + (L.length ? '' : '<span>Pídeme algo</span>') + '</button>' + L.slice(0, L[0] && L[0][2] ? 1 : 2).map(x => '<button class="pild' + (x[2] ? ' ya' : '') + '" data-l="' + x[0] + '">' + ico(x[0]) + '<span>' + esc(x[1]) + '</span></button>').join(''));
  if (H && H !== $('viva')._h && !quieto()) [].forEach.call($('viva').children, b => { const a = an.filter(x => x[0] === b.dataset.l)[0], w = b.offsetWidth; if (a && Math.abs(a[1] - w) > 8) { b.style.width = a[1] + 'px'; b.offsetWidth; b.style.transition = 'width .42s cubic-bezier(.3,1.35,.45,1)'; b.style.width = w + 'px'; setTimeout(() => { b.style.transition = b.style.width = ''; }, 440); } }); // la píldora se estira, no salta
  $('hilo').style.width = S.tmp ? (100 - tmMs() / S.tmp.dur * 100).toFixed(1) + '%' : st.chg && st.bat < 100 ? st.bat + '%' : 0;
}
let cmdOn = false, tiraT = 0, res = [];
const altoL = () => OH - 46;
function setC(k, ms) { const c = $('cmd').style; if (k > 0) $('cmd').hidden = false; c.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(.2,.9,.25,1)' : 'none'; c.transform = 'translateY(' + (1 - k) * 100 + '%)'; }
let cmdT;
function cmd(o, t) {
  if (o && islaK) isla();
  if (!o && !cmdOn && $('cmd').hidden) return; clearTimeout(cmdT); const antes = cmdOn; cmdOn = o; $('os').classList.toggle('pide', o); $('cmd').hidden = false; $('cmd').offsetWidth;
  if (o) { if (!antes || t != null) $('cq').value = t || ''; busca(); if (t != null || window.matchMedia('(hover: hover) and (pointer: fine)').matches) $('cq').focus(); } else { $('cq').blur(); cmdT = setTimeout(() => $('cmd').hidden = true, 300); }
  setC(o ? 1 : 0, 280); tick();
}
// cuentas con paréntesis, sin ejecutar nada
function cuenta(s) {
  s = s.replace(/\s+/g, '').replace(/[x×]/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.'); if (!/^[\d.+\-*\/()%^]+$/.test(s) || !/\d/.test(s)) return null; let i = 0;
  const at = () => { let v; if (s[i] === '-') { i++; return -pot(); } if (s[i] === '(') { i++; v = sum(); if (s[i] !== ')') throw 0; i++; } else { const m = /^\d*\.?\d+|^\d+\.?/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; v = +m[0]; } while (s[i] === '%' && !/[\d(]/.test(s[i + 1] || '')) { i++; v /= 100; } return v; };
  const pot = () => { const v = at(); return s[i] === '^' ? (i++, Math.pow(v, pot())) : v; }, pro = () => { let v = pot(); while (s[i] === '*' || s[i] === '/') v = s[i++] === '*' ? v * pot() : v / pot(); return v; }, sum = () => { let v = pro(); while (s[i] === '+' || s[i] === '-') { const g = s[i++] === '+' ? 1 : -1, k = i, w = pro(); v += g * w * (/^[\d.]+%$/.test(s.slice(k, i)) ? v : 1); } return v; }; // 200+10% son 220, como en cualquier calculadora
  try { const v = sum(); return i === s.length && isFinite(v) ? v : null; } catch (e) { return null; }
}
const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const MED = { km: ['l', 1000], m: ['l', 1], metro: ['l', 1], cm: ['l', .01], mm: ['l', .001], milla: ['l', 1609.344], pie: ['l', .3048], pulgada: ['l', .0254], kg: ['p', 1], kilo: ['p', 1], g: ['p', .001], gramo: ['p', .001], libra: ['p', .45359237], onza: ['p', .028349523], l: ['v', 1], litro: ['v', 1], ml: ['v', .001], c: ['t'], grado: ['t'], f: ['t'], fahrenheit: ['t'], celsius: ['t'] };
const uni = s => MED[s] ? s : MED[s.replace(/s$/, '')] ? s.replace(/s$/, '') : null;
const ALIAS = { time: 'crono cronometro temporizador reloj hora en el mundo', web: 'navegador internet buscador brujula', ia: 'pal ia asistente gemini chat preguntar', gal: 'fotos imagenes', cam: 'camara', cloud: 'nube', arch: 'ficheros carpetas descargas documentos almacenamiento espacio storage', copia: 'portapapeles copiar pegar', brz: 'seguridad antivirus virus proteger permisos espia hackear', cap: 'pantallazo captura de pantalla screenshot', cielo: 'tiempo clima meteorologia temperatura lluvia paraguas', enl: 'controlar movil ver pantalla mirroring raton teclado bluetooth ordenador pc conectar escribir portatil tele', graba: 'grabadora voz nota audio microfono grabar', alarm: 'despertador', set: 'configuracion', caln: 'agenda', phone: 'llamar', msg: 'sms', store: 'play', apps: 'aplicaciones', moon: 'dormir apagar', music: 'canciones' };
function buscaApp(t) { const z = llano(t); if (!z) return []; return DOS.concat(OWN, EXT, lista(), S.rec.filter(k => k.slice(0, 2) === 's:')).filter((k, i, a) => a.indexOf(k) === i && k !== 'rec').map(k => { const n = llano(nom(k)) + (ALIAS[k] ? ' ' + ALIAS[k] : ''), i = n.indexOf(z); return [k, llano(nom(k)) === z ? 0 : i === 0 ? 1 : i > 0 && n[i - 1] === ' ' ? 2 : i > 0 && z.length > 2 ? 3 : 9]; }).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1]).map(x => x[0]); }
function web(t) { if (N) N.busca(t); else navega('q=' + t); }
const entero = n => String(+n.toPrecision(10)).replace('.', ','), dur = ms => { const s = Math.round(ms / 1000), h = s / 3600 | 0, m = (s / 60 | 0) % 60; return [h ? h + ' h' : '', m ? m + ' min' : '', s % 60 ? s % 60 + ' s' : ''].filter(Boolean).join(' '); };
// entiende la frase y devuelve lo que puede hacer, lo más probable primero: [icono, título, detalle, acción]
// lo que Pal contesta al momento, sin internet ni clave: [icono, título, detalle, acción, grande, app, lo que dice]
function sabida(z) {
  z = z.replace(/[¿?!¡.]/g, '').replace(/^(?:oye |pal |dime )+/, '').trim(); const h = new Date(), H = d => d.getHours() + ':' + two(d.getMinutes()); let m;
  if (/^(?:que |la )?horas?(?: es| son| tienes)?(?: ya| ahora)?$/.test(z)) return ['time', H(h), 'Ahora mismo', null, 1, 0, (h.getHours() % 12 === 1 ? 'Es la ' : 'Son las ') + H(h)];
  if (/^(?:a )?(?:en )?que (?:dia|fecha)(?: es| estamos)?(?: hoy)?$|^(?:la )?fecha(?: de hoy)?$/.test(z)) { const f = h.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); return ['caln', f, 'Hoy', () => go('caln'), 1, 0, 'Hoy es ' + f]; }
  if (/^(?:(?:cuanta|que|cuanto|como va|como esta|nivel de|queda) )?(?:la |de )?bateria(?: (?:me |te |le )?(?:queda|tengo|tienes|hay))?$/.test(z)) return ['bat', st.bat + ' %', st.chg ? 'Cargando' : 'Batería', null, 1, 0, 'Queda un ' + st.bat + ' %' + (st.chg ? ', cargando' : '')];
  if (/^(?:(?:cuando|a que hora) (?:suena|es|tengo) (?:la |el )?(?:proxima )?(?:alarma|despertador)|(?:la )?proxima alarma|(?:cuanto )?(?:falta|queda) para (?:la |que suene la )?alarma)$/.test(z)) { const a = CASA.avisoSig(), t = a && H(new Date(a)); return ['alarm', a ? t : 'Ninguna alarma puesta', a ? 'En ' + CASA.falta(a) : 'Dime «alarma a las 7:30»', () => go('alarm'), 1, 0, a ? 'A las ' + t + ', en ' + CASA.falta(a) : 'Ninguna alarma puesta']; }
  if ((m = /^(?:(?:dime )?(?:que|la) )?hora(?: es| tienen| son| hay)?(?: ahora)? en (.+)$/.exec(z)) && (m = CASA.trastos.enSitio(m[1]))) return ['time', m[1], m[0] + ' · ' + m[2], () => go('time'), 1, 0, 'En ' + m[0] + ' son las ' + m[1]];
  if (/^(?:(?:tira|lanza|echa)(?: una moneda)?(?: a)? )?cara o cruz$|^(?:tira|lanza) una moneda$/.test(z)) { const c = azar(z, 2) ? 'Cara' : 'Cruz'; return ['star', c, 'Cara o cruz', null, 1, 0, c]; }
  if (/^(?:(?:tira|lanza|echa) )?(?:un |el )?dado$/.test(z)) { const c = azar(z, 6) + 1; return ['star', String(c), 'Un dado de seis', null, 1, 0, 'Ha salido un ' + c]; }
  if ((m = /^(?:que (?:tengo|hay|hago|toca) (?:para )?|mi |agenda (?:de |para )?)(hoy|manana|dia)$/.exec(z)) && !CASA.bloqueado()) { const M = m[1] === 'manana', d = new Date(h.getFullYear(), h.getMonth(), h.getDate() + (M ? 1 : 0)), L = CASA.agendaDe(d, () => { if (cmdOn) busca(); }), c = M ? 'Mañana' : 'Hoy', x = L.slice(0, 4).map(e => (e.h ? e.h + ' ' : '') + e.t); return ['caln', x.length ? x[0] : 'Nada apuntado', x.length > 1 ? x.slice(1).join(' · ') : c, () => go('caln'), 1, 0, x.length ? c + ': ' + x.join('; ') : c + ', nada apuntado']; }
  return null;
}
// el mismo resultado mientras no se cambie lo escrito: si no, saldría otro al repintar
const azar = (z, n) => { if (azar.z !== z || Date.now() - azar.t > 4000) { azar.v = Math.random(); azar.z = z; } azar.t = Date.now(); return Math.floor(azar.v * n); };
// abre un ajuste y lo señala un momento para que no haya que buscarlo
function vaAj(v, q) {
  if (v === 'edit') { go('edit'); return void setTimeout(() => { if (editing) sheet(q); }, 60); }
  go(v); if (!q) return; let n = 0; const mira = () => { const P = pane(v), e = P && P.querySelector(q); if (!e) { if (n++ < 12) setTimeout(mira, 80); return; } const f = e.closest('.row') || e.closest('.cols') || e; let c = f.parentNode; while (c && c.nodeType === 1 && !(c.scrollHeight > c.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(c).overflowY))) c = c.parentNode; if (c && c.nodeType === 1) { let y = 0, x = f; while (x && x !== c && c.contains(x)) { y += x.offsetTop; x = x.offsetParent; } if (x !== c) y -= c.offsetTop; c.scrollTop = y - c.clientHeight / 3; } /* con offsetTop: mientras se abre, la app va escalada */ f.classList.add('vv-aqui'); setTimeout(() => f.classList.remove('vv-aqui'), 2400); };
  setTimeout(mira, 120);
}
const ENT = PalBase.entiende, subeB = () => [Math.max(0, Math.min(100, st.vol || 0)), st.bri == null ? 50 : st.bri];
function pide(t) {
  t = ENT.corta(t); const R = [], z = llano(t); let m; if (!z) return R; const sab = sabida(z); if (sab) R.push(sab);
  const zc = ENT.calculo(z.replace(/[?!]+$/, ''));
  if (zc && (m = cuenta(zc)) != null) { const v = m; R.push(['calc', entero(v), PalBase.idioma.crudo(t.trim()) + ' =', () => { T = [show(v)]; done = true; go('calc'); }, 1]); }
  if ((m = /^(?:cuantos? \w+ son )?(-?[\d.,]+) ?(?:º|°)? ?([a-z]+) (?:en|a) (?:º|°)?([a-z]+)$/.exec(z))) { const a = uni(m[2]), b = uni(m[3]), v = +m[1].replace(',', '.'); if (a && b && MED[a][0] === MED[b][0] && isFinite(v)) { const f = a[0] === 'f', g = b[0] === 'f', r = MED[a][0] === 't' ? f === g ? v : f ? (v - 32) * 5 / 9 : v * 9 / 5 + 32 : v * MED[a][1] / MED[b][1]; R.push(['size', entero(+r.toPrecision(6)) + ' ' + m[3], t.trim(), null, 1]); } }
  if ((m = /^(?:pon(?:me)? )?(?:un )?(?:temporizador|avisame|alarma)?(?: ?(?:de|en))? ?(?:(\d+) ?(?:h|horas?))? ?(?:y )?(?:(\d+) ?(?:m|min|minutos?))? ?(?:y )?(?:(\d+) ?(?:s|seg|segundos?))?$/.exec(z)) && (m[1] || m[2] || m[3])) { const ms = ((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 1000; if (ms > 0 && ms <= 864e5) R.push(['time', 'Avisarme en ' + dur(ms), 'La línea lleva la cuenta', () => ponT(ms)]); }
  if ((m = /^(?:apunta|anota|nota|recuerda)(?:me)?:? (?:que )?(.+)$/i.exec(t.trim()))) { const x = m[1]; R.push(['note', 'Apuntar «' + x + '»', 'En tus notas', () => { notaN(x); save(); toast('Apuntado'); tick(); if (pane('note')) draw('note'); }]); }
  if ((m = /^(?:llama(?:r)?(?: al?)? )?(\+?[\d ]{9,16})$/.exec(z)) && m[1].replace(/\D/g, '').length >= 9) { const d = m[1].replace(/[^\d+]/g, ''); R.push(['phone', 'Marcar ' + m[1].trim(), 'Abre el teléfono con el número puesto', () => N ? N.dial(d) : toast('En tu móvil se abre el teléfono')]); }
  if (mov.tel && PalBase.gente.orden(t)) { // llamar o escribir a alguien por su nombre
    const C = CASA.contactos(() => { if (cmdOn) busca(); }, 1), g = C && PalBase.gente.entiende(t, C.l); if (C && C.perm === false) R.push(['phone', 'Llamar o escribir por el nombre', 'Primero deja que PalOS vea tus contactos', () => go('phone')]);
    if (g) g.c.forEach(c => { const d = c.t.replace(/[^\d+]/g, ''), W = mov.wa && PalBase.gente.fuera(c.t, mov.pais), manda = (a, n) => () => { if (!N) return toast('En tu móvil se abre el mensaje, listo para enviar'); if (!N.mensaje(a, n, g.x)) toast('No hay app de mensajes'); };
      if (g.q === 'llama') return R.push(['phone', 'Llamar a ' + c.n, c.t, () => CASA.llama(c.t)]); const s = ['msg', 'Mensaje a ' + c.n, g.x || c.t, manda('sms', d)], w = W && ['msg', 'WhatsApp a ' + c.n, g.x || c.t, manda('wa', W)]; if (w && g.wa) R.push(w); R.push(s); if (w && !g.wa) R.push(w); }); }
  if ((m = /^(?:ensena|cartel|muestra):? (.+)$/.exec(z))) { const x = t.trim().replace(/^\S+ /, ''); R.push(['cartel', 'Enseñar «' + x + '»', 'En grande, girado hacia quien tienes delante', () => ensena(x)]); }
  if ((m = /^(?:modo |ponte en modo )(\w+)$/.exec(z))) { const k = Object.keys(MODO).find(k => k === m[1] || llano(MODO[k][0]) === m[1]); if (k) R.push([MODO[k][1], (S.modo && S.modo.k === k ? 'Quitar modo ' : 'Modo ') + MODO[k][0].toLowerCase(), { estudio: '25 minutos sin avisos', gym: 'Series y descansos', dormir: 'A oscuras y sin avisos' }[k], () => ponModo(k)]); else if (m[1] === 'normal' && S.modo) R.push(['set', 'Modo normal', '', () => ponModo(S.modo.k)]); }
  if ((m = ENT.alarma(z.replace(/[?!.]+$/, '')))) { const x = { id: Date.now() % 1e9, h: m.h, m: m.m, di: m.di, n: '', on: true }; R.unshift(['alarm', 'Alarma a las ' + x.h + ':' + two(x.m), x.di.length ? CASA.cuando(x) : 'Suena en ' + CASA.falta(CASA.proxima(x)), () => { S.alr.push(x); S.alr.sort((p, q) => p.h * 60 + p.m - q.h * 60 - q.m); save(); CASA.alarmas(); toast('Suena en ' + CASA.falta(CASA.proxima(x))); if (pane('alarm')) draw('alarm'); }]); }
  if (S.tmp && /^(?:para|quita|cancela|borra)(?: el| la)? (?:temporizador|cuenta atras|aviso)$/.test(z)) R.unshift(['time', 'Quitar el temporizador', fmt(tmMs() + 999), () => { quitaT(); toast('Temporizador quitado'); }]);
  const zn = ENT.cifras(z);
  if ((m = /^(?:pon |sube |baja )?(?:el )?brillo (?:al? )?(\d{1,3})(?: ?%| por ciento)?$/.exec(zn)) || (m = /^(sube|baja)(?:me)?(?: un poco| mas)?(?: el)? brillo(?: un poco| mas)?$/.exec(z))) { const v = Math.max(5, Math.min(100, isNaN(+m[1]) ? subeB()[1] + (m[1] === 'sube' ? 20 : -20) : +m[1])); R.push(['bri', 'Brillo al ' + v + ' %', '', () => brillo(v, true)]); }
  if ((m = /^(enciende|encender|pon|apaga|apagar|quita)(?:me)?(?: la)? linterna$/.exec(z))) { const on = /^(?:en|pon)/.test(m[1]); R.unshift(['torch', on ? 'Encender la linterna' : 'Apagar la linterna', on === !!st.torch ? on ? 'Ya está encendida' : 'Ya está apagada' : '', () => { if (on !== !!st.torch) torch(on); }]); }
  if (/^(?:apaga|apagar|reinicia|reiniciar)(?:me)?(?: (?:el |mi )?(?:movil|telefono|armpal|palos))?$/.test(z)) R.unshift(['apag', 'Apagar o reiniciar', 'Abre el menú de apagar', () => APA.abre()]);
  if ((m = /^(?:pon |sube |baja )?(?:el )?volumen (?:al? )?(\d{1,3})(?: ?%| por ciento)?$/.exec(zn)) || (m = /^(sube|baja|quita)(?:me)?(?: un poco| mas)?(?: el)? (?:volumen|sonido)(?: un poco| mas)?$/.exec(z))) { const v = m[1] === 'quita' ? 0 : isNaN(+m[1]) ? Math.max(0, Math.min(100, subeB()[0] + (m[1] === 'sube' ? 15 : -15))) : Math.min(100, +m[1]); R.push(['vol', 'Volumen al ' + v + ' %', '', () => { demoVol = v; if (N) N.volume(v); toast('Volumen al ' + v + ' %'); }]); }
  if ((m = /^(?:abre |pon )?(?:el |la |las |los )?(.+?) (?:y|con|\+|al lado de) (?:el |la |las |los )?(.+?)(?: juntas| a la vez)?$/.exec(z))) { const a = buscaApp(m[1]).find(k => DOS.includes(k)), b = buscaApp(m[2]).find(k => DOS.includes(k) && k !== a); if (a && b) R.push(['dos', nom(a) + ' y ' + nom(b), 'Las dos a la vez', () => juntas(a, b)]); }
  const tt = z.replace(/^(?:(?:pon(?:me)?|cambia(?:me)?(?: a| al)?|quiero|usa)(?: el)? )?tema (?:de |del )?/, ''), th = Object.keys(TEMA).find(k => llano(TEMA[k].n) === tt || tt !== z && llano(TEMA[k].n).indexOf(tt) === 0); if (th) R.push(['edit', 'Tema ' + TEMA[th].n, TEMA[th].d, () => { const w = M(), X = TEMA[th]; w.t = th; w.c = X.cols[Object.keys(X.cols)[0]].slice(); if (w.wall !== 'foto') w.wall = X.wall; w.clock = X.clock; save(); look(); build(); if (cur) draw(); }]);
  buscaApp(z.replace(/^(?:abre(?:me)?|abrir|enciende|apaga|quita|ve a|ir a|pon|entra en) (?:el |la |las |los )?/, '')).slice(0, 5).filter(k => k !== 'torch' || !R.some(r => r[0] === 'torch')).forEach(k => R.push([k, nom(k), k === 'torch' ? st.torch ? 'Apagarla' : 'Encenderla' : 'Abrir', () => go(k), 0, k]));
  if (/\buvas\b|^nochevieja$|^campanadas$|\bgrapes\b/.test(z)) R.unshift(['time', 'Las uvas', 'Las doce campanadas, con Pal', () => CASA.uvas.abre(false)]);
  if (/^(?:que |el )?(?:tiempo|clima)(?: hace| va a hacer)?(?: hoy| manana)?$|\b(?:va a llover|llueve|llovera|paraguas)\b|^(?:que |cuantos )?(?:temperatura|grados)(?: hace| hay)?$/.test(z.replace(/[¿?]/g, '').trim())) { const v = CIE && CIE.mira(); R.unshift(['cielo', v ? v.a[1] + '° en ' + v.n : 'El tiempo que hace', v ? CIE.frase(v) : 'Elige tu ciudad en Cielo', () => go('cielo'), 0, 'cielo']); }
  if (/^(?:la )?(?:interfaz|ui|aspecto|apariencia|animaciones|isla(?: de pal)?)$/.test(z)) R.unshift(['edit', 'Interfaz', 'Temas, botones, animaciones y la isla de Pal', () => go('ui')]);
  if (/^(?:volver?|vuelve|pasar?|cambiar?|ir)(?:me)? (?:a |al )?(?:android|samsung)(?: de samsung)?$|\bknox\b/.test(z) && VUE.test()) R.unshift(['set', 'Volver a Android', 'El Android de Samsung y cómo está Knox', () => go('vuelta')]);
  if (/^(?:los )?(?:tonos?|tono de llamada|volumen|sonidos?|vibrar|silencio)$/.test(z)) R.unshift(['vol', 'Tonos y volumen', 'Llamada, avisos y alarma', () => go('tonos')]);
  if (/^(?:el )?brillo(?: de la pantalla)?$|^brightness$/.test(z)) R.unshift(['bri', 'Brillo', 'En el panel', () => setOpen(true)]);
  ENT.ajustes([z, llano(PalBase.idioma.crudo(t))]).forEach(a => { if (a[2] === 'set' && a[3] === '[data-s=dob]' && !PLEG) return; if (R.some(r => r[1] === a[0] && r[0] !== 'web')) return; const ed = a[2] === 'edit'; R.push([ed ? 'edit' : 'set', a[0], ed ? 'En Personalizar' : a[2] === 'ui' ? 'En Interfaz' : 'En Ajustes', () => vaAj(a[2], a[3]), 0, ed ? 'edit' : 'set']); });
  if (z.length > 2) S.notes.forEach((n, i) => { if (R.length < 9 && llano(n.t).includes(z)) R.push(['note', n.t.slice(0, 60), 'Está en tus notas', () => { go('note'); edit = i; draw('note'); }]); });
  const P = ['ia', 'Preguntar a Pal', iaOn ? 'Contesta con ' + PalBase.cerebro.nombre(IA.q) : 'Del Armpal sabe bastante', () => { go('ia'); preg(t.trim()); }, 0, 'ia'], W = ['web', 'Buscar «' + t.trim() + '»', 'Con Brújula, el buscador de Rumbo', () => web(PalBase.idioma.crudo(t.trim()))];
  if (/[?¿]|^(?:que|quien|como|cuando|donde|cual|cuanto|cuanta|por que|explica|dime|oye|pal|escribe|traduce|dame|cuentame)\b|armpal/.test(z)) R.push(P, W); else R.push(W, P); return R;
}
function busca() {
  const t = $('cq').value; res = pide(PalBase.idioma.entra(t)); $('cx').hidden = !t;
  $('cr').innerHTML = t.trim() ? res.map((r, i) => '<button data-r="' + i + '" class="' + (r[4] ? 'gran' : '') + '"><span class="ap"><i' + (r[5] ? ' data-ic="' + esc(r[5]) + '"' : '') + '>' + (r[5] ? glyph(r[5]) : PalBase.DIB[r[0]] ? PalBase.icono(r[0], pack()) : ico(r[0])) + '</i></span><span><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></span></button>').join('')
    : '<div class="ej">' + ['5 min', '12 × 8,50', 'llama a mamá', '¿qué tengo hoy?', 'notas y calculadora', 'apunta comprar pan', 'modo estudio', 'enseña gracias', 'cambiar el fondo', 'alarma a las 7:30', 'cara o cruz'].map(x => '<button data-e="' + x + '">' + x + '</button>').join('') + '</div>' + '<div class="ult">' + S.rec.concat(['web', 'note', 'calc', 'time', 'cloud', 'apps', 'set']).filter((k, i, a) => a.indexOf(k) === i).slice(0, 7).map(app).join('') + '</div>';
  icoPaint($('cr')); $('cr').scrollTop = 0;
}
function haz(r) { if (!r) return; if (!r[3]) return; cmd(false); r[3](); }
$('cq').oninput = busca; $('cq').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') haz(res[0]); else if (e.key === 'Escape') cmd(false); };
$('cx').innerHTML = ico('x'); $('mic').innerHTML = ico('mic'); $('cx').onclick = () => { $('cq').value = ''; busca(); };
$('mic').onclick = () => escucha('oido');
$('cr').onclick = e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset; if (D.r) haz(res[+D.r]); else if (D.e) { $('cq').value = b.textContent; busca(); if (!res[0] || res[0][0] === 'web' || res[0][0] === 'ia') { $('cq').value = D.e; busca(); } } else if (D.go) go(D.go); };
$('viva').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; const k = b.dataset.l; if (k === 'cmd') cmd(!cmdOn); else if (k === 'torch') torch(false); else isla(k, b); };
// tirar de la línea: sube con el dedo
{ let D = null; const ini = (e, el) => { const c = loc(e); D = { el, id: e.pointerId, y: c.y, x: c.x, t: e.timeStamp, on: false, k: cmdOn ? 1 : 0, ly: c.y, v: 0 }; };
  const mv = e => { if (!D || e.pointerId !== D.id) return; const c = loc(e), dy = D.y - c.y; if (!D.on) { if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(c.x - D.x) || (dy > 0) === cmdOn) return; D.on = true; D.el.setPointerCapture(D.id); const a = !cmdOn && arriba(); if (a) { if (document.activeElement) document.activeElement.blur(); D.f = quieto() ? { el: a } : coge(a); } else if (!cmdOn) { clearTimeout(cmdT); $('cq').value = ''; busca(); } } const dt = e.timeStamp - D.t; if (dt > 0) { D.v = (D.ly - c.y) / dt; D.vx = (c.x - (D.lx == null ? c.x : D.lx)) / dt; D.lx = c.x; D.ly = c.y; D.t = e.timeStamp; } if (D.f) { if (D.f.v) sigue(D.f, c.x - D.x, dy, D.v); return; } setC(Math.max(0, Math.min(1, D.k + dy / altoL())), 0); };
  const up = e => { if (!D || e.pointerId !== D.id) return; if (D.on) { tiraT = Date.now(); const dy = D.y - loc(e).y; if (D.f) { const f = D.f; if (e.type !== 'pointercancel' && D.v > -.3 && (dy > 60 || D.v > .35)) { const vel = { x: (D.vx || 0) * 900, y: -D.v * 700 }; if (f.el === $('view')) { if (edit >= 0) endNote(); cur = cur2 = null; S.div = 50; } cierra(f.el, vel); tick(); } else if (f.v) { f.dedo = false; f.abre = true; vuela(f); } D = null; return; } const o = D.v > .35 ? true : D.v < -.35 ? false : cmdOn ? dy > -60 : dy > 60; if (o) cmd(true); else { cmdOn = true; cmd(false); } } D = null; };
  [$('nb'), $('ct')].forEach(el => { el.addEventListener('pointerdown', e => { if (e.target.id !== 'cq') ini(e, el); }); el.addEventListener('click', e => { if (Date.now() - tiraT < 250) { e.stopPropagation(); e.preventDefault(); } }, true); });
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
}
// la raya entre dos apps se arrastra; si la llevas al borde, esa app se cierra
{ let id = null; const R = $('raya'); R.addEventListener('pointerdown', e => { id = e.pointerId; R.setPointerCapture(id); }); R.addEventListener('pointermove', e => { if (e.pointerId !== id) return; S.div = Math.max(8, Math.min(92, loc(e).x / OW * 100)); $('p0').style.width = R.style.left = S.div + '%'; });
  const f = e => { if (e.pointerId !== id) return; id = null; if (S.div < 22) suelta(false); else if (S.div > 78) suelta(true); else { S.div = Math.max(35, Math.min(65, Math.abs(S.div - 50) < 5 ? 50 : S.div)); reparte(); } }; R.addEventListener('pointerup', f); R.addEventListener('pointercancel', f); R.ondblclick = () => { const a = cur; cur = cur2; cur2 = a; draw(); }; }
// con teclado, escribe y ya: como en un portátil
document.addEventListener('keydown', e => { const a = document.activeElement; if (PANEL || SOLO || cur || cmdOn || editing || open || !$('aod').hidden || !$('navf').hidden || e.ctrlKey || e.metaKey || e.altKey || a && /INPUT|TEXTAREA/.test(a.tagName) || e.key.length !== 1 || e.key === ' ') return; e.preventDefault(); cmd(true, e.key); });

// ------------------------------------------------------------ vida: avisos, carga, menús y toques
function vib(ms) { if (!S.vib) return; if (N) N.vib(ms); else if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
const callado = () => S.modo && S.modo.k !== 'gym';
// una luz que recorre el borde: en el brazo se ve de reojo
function luz() {
  if (quieto() || SOLO) return; const W2 = OW - 4, H2 = OH - 4, r = (c, w, o) => '<rect x="2" y="2" width="' + W2 + '" height="' + H2 + '" rx="' + (N ? 4 : 30) + '" pathLength="100" style="stroke:var(--' + c + ');stroke-width:' + w + ';opacity:' + o + '"/>';
  $('luz').innerHTML = '<svg width="' + OW + '" height="' + OH + '">' + r('acc', 14, .35) + r('acc', 5, 1) + '</svg>'; $('luz').hidden = false; clearTimeout(luz.t); luz.t = setTimeout(() => { $('luz').hidden = true; $('luz').innerHTML = ''; }, 2700);
}
// al enchufarlo, la energía sube desde la correa hasta donde está la batería
function carga() {
  if (!SOLO && !PANEL) CASA.suena('carga');   if (quieto() || SOLO || PANEL) return; const c = $('carga'); c.innerHTML = '<i></i><div><span>' + face('comer', null, 'cg') + '</span><b>' + st.bat + ' %</b></div>'; c.hidden = false; c.firstChild.style.transform = 'translateY(100%)'; c.offsetWidth; c.className = 'fill va'; c.firstChild.style.transform = 'translateY(' + (100 - Math.max(6, st.bat)) + '%)'; vib(25);
  clearTimeout(carga.t); carga.t = setTimeout(() => { c.className = 'fill'; c.firstChild.style.transform = 'translateY(100%)'; carga.t = setTimeout(() => { c.hidden = true; c.innerHTML = ''; }, 420); }, 1900);
}
// los iconos llegan a su sitio desde el centro hacia fuera
function entra() {
  if (quieto() || PANEL || SOLO) return; const P = $('trk').children[page]; if (!P) return; [].forEach.call(P.querySelectorAll('.t'), t => { const it = find(t); if (it) t.style.setProperty('--d', Math.round(Math.hypot((it.x + it.w / 2 - 9) / 2, it.y + it.h / 2 - 2) * 42) + 'ms'); });
  $('trk').classList.remove('entra'); $('trk').offsetWidth; $('trk').classList.add('entra'); clearTimeout(entra.t); entra.t = setTimeout(() => $('trk').classList.remove('entra'), 950);
}
function amanece() { if (quieto() || PANEL || SOLO) return; const n = $('noche'); n.hidden = false; n.style.transition = 'none'; n.style.opacity = 1; n.offsetWidth; n.style.transition = 'opacity .4s ease-out'; n.style.opacity = 0; clearTimeout(amanece.t); amanece.t = setTimeout(() => n.hidden = true, 420); entra(); }
// lo que quitas se deshace en trocitos
function puf(r) {
  if (quieto() || !r) return; const g = document.createElement('div'); g.className = 'puf'; let h = ''; for (let i = 0; i < 14; i++) h += '<i style="left:' + (r.x + r.w * Math.random()).toFixed(0) + 'px;top:' + (r.y + r.h * Math.random()).toFixed(0) + 'px;background:var(--' + (i % 3 ? 'acc' : 'ink') + ')"></i>'; g.innerHTML = h; $('os').appendChild(g); g.offsetWidth;
  [].forEach.call(g.children, i => { const a = Math.random() * TAU, d = 40 + Math.random() * 60; i.style.transform = 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d - 20).toFixed(0) + 'px) scale(0)'; }); setTimeout(() => $('os').removeChild(g), 620); vib(12);
}
// crece desde un rectángulo con un pelín de rebote; vale para carpetas, menús y la píldora
function crece(el, r) { if (quieto() || !r) return; const w = el.offsetWidth, h = el.offsetHeight, c = { x: el.offsetLeft, y: el.offsetTop }; el.style.transformOrigin = '0 0'; el.style.transition = 'none'; el.style.opacity = .3; el.style.transform = 'translate(' + (r.x - c.x) + 'px,' + (r.y - c.y) + 'px) scale(' + r.w / w + ',' + r.h / h + ')'; el._r = r; el.offsetWidth; el.style.transition = 'transform .38s cubic-bezier(.25,1.28,.4,1), opacity .14s'; el.style.opacity = 1; el.style.transform = 'none'; }
function mengua(el, ya) { const r = el._r; if (quieto() || !r) return ya(); const c = { x: el.offsetLeft, y: el.offsetTop }; el.style.transition = 'transform .22s cubic-bezier(.4,0,.6,1), opacity .2s .04s'; el.style.opacity = 0; el.style.transform = 'translate(' + (r.x - c.x) + 'px,' + (r.y - c.y) + 'px) scale(' + r.w / el.offsetWidth + ',' + r.h / el.offsetHeight + ')'; setTimeout(ya, 230); }
// la píldora de la línea se abre en tarjeta sin salir de donde estás
let islaK = '';
function isla(k, src) {
  if (k === 'graba') return go('graba');
  const I = $('isla'); if (!k || islaK === k) { if (!islaK) return; islaK = ''; return mengua(I, () => { if (!islaK) I.hidden = true; }); }
  const n = st.nots[0], bt2 = (i, t) => '<button data-i="' + i + '">' + t + '</button>';
  const H = k === 'time' ? S.tmp ? '<small>' + (S.modo && S.modo.k === 'estudio' ? 'Estudiando' : 'Temporizador') + '</small><b id="it"></b><div>' + bt2('mas', '+1 min') + bt2('quita', 'Quitar') + bt2('time', 'Abrir') + '</div>' : '<small>Cronómetro</small><b id="it"></b><div>' + bt2('para', 'Pausar') + bt2('time', 'Abrir') + '</div>'
    : k === 'msg' && n ? '<small>' + esc(n.a) + '</small><strong>' + esc(n.t) + '</strong><p>' + esc(n.x) + '</p><div>' + bt2('avisos', 'Ver todos') + bt2('x', 'Vale') + '</div>' : k === 'bat' ? '<small>Cargando · ' + st.temp + ' °C</small><b>' + st.bat + ' %</b><span class="mt"><i style="width:' + st.bat + '%"></i></span>' : ''; if (!H) return;
  islaK = k; I.innerHTML = H; I.hidden = false; islaT(); I.style.transform = 'none'; crece(I, src && caja(src)); vib(8);
}
function islaT() { if ($('it')) $('it').textContent = fmt(S.tmp ? tmMs() + 999 : swMs()); if (islaK === 'time' && !S.tmp && !S.sw.run) isla(); }
$('isla').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const k = b.dataset.i; if (k === 'mas') { const d = S.tmp ? S.tmp.dur : 0; ponT(tmMs() + 60000); S.tmp.dur = Math.max(d, tmMs()); islaT(); return; } isla(); if (k === 'quita') quitaT(); else if (k === 'para') { S.sw = { run: 0, acc: swMs() }; save(true); tick(); } else if (k === 'time') go('time'); else if (k === 'avisos') setOpen(true); };
document.addEventListener('pointerdown', e => { if (islaK && !e.target.closest('#isla,#viva')) isla(); }, true);
// mantener pulsada una app: atajos sin abrirla
const ATAJO = {
  alarm: [['Alarma nueva', () => { go('alarm'); CASA.click('anew'); }]], music: [['Todo mezclado', () => { go('music'); setTimeout(() => CASA.click('mall'), 400); }]], cap: [['Hacer captura', () => CASA.pide('captura')]],
  ia: [['Conversación nueva', () => { CH = []; go('ia'); }], ['Ajustes de Pal', () => { iaCfg = true; go('ia'); }]],  note: [['Nueva nota', () => { if (edit >= 0) endNote(); S.notes.unshift({ t: '' }); go('note'); edit = 0; draw('note'); $('ta').focus(); }]], time: [[1, 0], [5, 0], [10, 0]].map(x => ['Avisar en ' + x[0] + ' min', () => ponT(x[0] * 60000)]), web: [['Buscar en la web', () => cmd(true)]], cartel: [['Enseñar «Un momento»', () => ensena('Un momento')], ['Enseñar «Gracias»', () => ensena('Gracias')]], gym: [['Empezar modo gym', () => ponModo('gym')]], set: [['Personalizar', () => editMode(true)]]
};
let menuL = null;
const MI = (t, k) => t === 'Quitar del inicio' ? 'bin' : t === 'Mover' ? 'mover' : t === 'Abrir con otra al lado' ? 'dosm' : t === 'Nueva nota' || t === 'Alarma nueva' || t === 'Conversación nueva' ? 'plus' : /^Avisar/.test(t) ? 'time' : /icono|tema$/.test(t) ? 'edit' : ico(k).includes('undefined') ? 'fwd' : k;
function menu(it, tile) {
  const k = it.k.slice(2), i0 = tile.querySelector('.ap i') || tile, r = caja(i0), L = (ATAJO[k] || []).slice(); if (DOS.includes(k)) L.push(['Abrir con otra al lado', () => juntas(k, 'elige')]); if (!L.length) L.push(['Abrir', () => go(k, i0)]); if (k[1] === ':' && k[0] === 'p' && S.tin) { const p = k.slice(2).split('|')[0], o = S.ori.includes(p); L.push([o ? 'Vestirla como el tema' : 'Dejarle su icono', () => { S.ori = o ? S.ori.filter(x => x !== p) : S.ori.concat(p); save(); icoPaint(); }]); }
  L.push(['Mover', () => { sel2 = it; editMode(true); }], ['Quitar del inicio', () => { HIS.abre(); puf(r); quitar(it); HIS.anota(); save(); build(); quitado(); }]); menuL = L;
  const M2 = $('menu'); M2.innerHTML = '<div class="lift ap"></div><div class="lm" role="menu">' + L.map((x, i) => '<button role="menuitem" data-m="' + i + '"' + (i === L.length - 1 ? ' class="fin"' : '') + '>' + ico(MI(x[0], k)) + '<span>' + esc(x[0]) + '</span></button>').join('') + '</div>'; M2.hidden = false; $('home').classList.toggle('men', !lento && PalBase.tema(M().t) !== 'liquido'); cristal();
  const f = M2.firstChild, l = f.nextSibling, c = i0.cloneNode(true); f.appendChild(c); f.style.left = r.x + 'px'; f.style.top = r.y + 'px'; f.style.width = r.w + 'px'; f.style.height = r.h + 'px';
  const lh = l.offsetHeight, lw = l.offsetWidth, x = r.x + r.w + 14 + lw < OW - 8 ? r.x + r.w + 14 : r.x - lw - 14; l.style.left = x + 'px'; l.style.top = Math.max(8, Math.min(OH - 46 - lh - 8, r.y + r.h / 2 - lh / 2)) + 'px'; crece(l, { x: r.x + r.w / 2 - 20, y: r.y + r.h / 2 - 20, w: 40, h: 40 }); vib(20);
}
function cierraMenu() { if (!menuL) return; menuL = null; $('home').classList.remove('men'); $('menu').hidden = true; }
$('menu').onclick = e => { if (Date.now() - swiped < 250) return; const b = e.target.closest('[data-m]'), f = b && menuL && menuL[+b.dataset.m][1]; cierraMenu(); if (f) f(); };
// ---- modos: Pal se cambia de ropa y PalOS se comporta distinto
const MODO = { estudio: ['Estudio', 'time'], gym: ['Gym', 'gym'], dormir: ['Dormir', 'moon'] };
function ponModo(k) {
  const a = S.modo && S.modo.k; k = k === a ? null : k; if (a === 'estudio' && S.tmp) quitaT(); S.modo = k ? { k, t: Date.now() } : null; save(true); vib(18); st = status(); if (PANEL) paintPanel(); else tick();
  if (k === 'estudio') { ponT(25 * 60000); toast('25 minutos sin avisos. Tú puedes'); } else if (k === 'gym') { if (!PANEL) { if (open) setOpen(false); go('gym'); } else toast('Abre Series para empezar'); } else if (k === 'dormir') { if (PANEL && N) { setOpen(false); N.rest(); } else { if (open) setOpen(false); if (cur) home(); rest(true); } } else toast('Modo normal');
}
// ---- cartel: letras enormes giradas hacia quien tienes delante
function ensena(t) { t = String(t).trim(); if (!t) return; if (PANEL && N && N.va) return N.va('car:' + t); const c = $('cartel'), s = c.firstChild; s.textContent = t; c.dataset.ct = S.car.c; c.hidden = false; let z = 190; do { s.style.fontSize = z + 'px'; z -= 6; } while (z > 26 && (s.scrollWidth > OW - 36 || s.offsetHeight > OH - 24)); if (!quieto()) { c.style.animation = 'none'; c.offsetWidth; c.style.animation = ''; } }
$('cartel').onclick = () => { $('cartel').hidden = true; idle = Date.now(); };
// ---- un aviso suelto: tocarlo saca sus botones. Contestar lo hace la app que lo mandó
let nab = null, verC = false; const RAP = ['Vale', 'Ahora no puedo', 'Voy para allá'];
const comidos = () => { if (!N) return demoE; if (!N.comidos) return []; try { return JSON.parse(N.comidos()) || []; } catch (e) { return []; } }, traga = L => { demoE = L.map(n => Object.assign({ h: Date.now() }, n)).concat(demoE).slice(0, 20); };
const tira = n => { const k = n.k && (!N || N.aviso) ? esc(n.k) : '', q = (o, t, c) => '<button class="pil' + (c || '') + '" data-q="' + o + ':' + k + '">' + t + '</button>'; return '<div class="nt' + (k ? ' pu" role="button" tabindex="0" aria-expanded="' + (nab === n.k) + '" data-q="v:' + k : '') + '"><div class="ntc">' + PalBase.fichas.cara(n.t || n.a) + '<div class="ntx"><small>' + esc(n.a) + '</small><b>' + esc(n.t) + '</b><span class="ntt">' + esc(n.x) + '</span></div></div>' + (k && nab === n.k ? '<div class="nac">' + (n.r ? RAP.map((t, i) => q(i, t)).join('') + '<input class="in" id="nre" maxlength="1000" autocomplete="off" data-kb="1" aria-label="Contestar a ' + esc(n.t || n.a) + '" placeholder="Contestar…">' + q('e', 'Enviar', ' g') : '') + (n.o ? q('o', 'Abrir') : '') + (n.q ? q('q', 'Quitar') : '') + '</div>' : '') + '</div>'; };
function aviso(o, k, b) {
  const n = st.nots.filter(x => x.k === k)[0], suelta = () => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }; if (!n) return tick();
  if (o === 'v') { if (document.activeElement && document.activeElement.id === 'nre') return; nab = nab === k ? null : k; return paintPanel(); }
  if (o === 'o') { if (N) { if (!N.aviso('abre', k, '')) return toast('Ese aviso no se puede abrir'); } else { demoN = demoN.filter(x => x.k !== k); toast('En el Armpal abre ' + n.a); } nab = null; tick(); return setOpen(false); }
  if (o === 'q') { nab = null; if (N) N.aviso('quita', k, ''); else { traga([n]); demoN = demoN.filter(x => x.k !== k); } tick(); if (N) setTimeout(tick, 300); return; }
  const i = $('nre'), t = o === 'e' ? i ? i.value.trim() : '' : RAP[+o]; if (!t) return i && i.focus(); suelta(); if (N && !N.aviso('responde', k, t)) return toast('No he podido contestar. Ábrelo y hazlo desde la app'); if (!N) demoN = demoN.filter(x => x.k !== k); nab = null; vib(14); CASA.suena('toque'); toast('Enviado: ' + t); tick(); if (N) setTimeout(tick, 400);
}
$('nots').addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'nre') { e.preventDefault(); aviso('e', nab); } else if (e.target.dataset.q && e.target.tagName !== 'BUTTON') e.target.click(); });
// ---- la barra de volumen
let volT = 0; function vol(p) { let e = $('volb'); demoVol = p; if (!e) { e = document.createElement('div'); e.id = 'volb'; e.className = 'fue'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = ico('vol') + '<div><i></i></div><b></b>'; $('os').appendChild(e); e.offsetWidth; } e.lastChild.textContent = p; e.querySelector('i').style.transform = 'scaleX(' + p / 100 + ')'; e.classList.remove('fue'); clearTimeout(volT); volT = setTimeout(() => e.classList.add('fue'), 1500); idle = Date.now(); }
// ---- Pal se come los avisos
let come = false;
function zampa(b) {
  if (come) return; const L = [].slice.call($('nots').querySelectorAll('.nt')); if (!L.length) return; come = true; const o = b.getBoundingClientRect(); b.innerHTML = face('comer', null, 'zz') + '<span>Ñam, ñam</span>';
  if (!quieto()) L.forEach((n, i) => { const r = n.getBoundingClientRect(), dx = ROT ? o.top + 26 - r.top - r.height / 2 : o.left + 30 - r.left - r.width / 2, dy = ROT ? -(o.left + o.width / 2 - r.left - r.width / 2) : o.top + o.height / 2 - r.top - r.height / 2; n.style.transition = 'transform .42s cubic-bezier(.5,-.3,.7,.6) ' + i * 110 + 'ms, opacity .12s ' + (i * 110 + 330) + 'ms'; n.style.transform = 'translate(' + dx / EZ + 'px,' + dy / EZ + 'px) scale(.05) rotate(' + (i % 2 ? 25 : -25) + 'deg)'; n.style.opacity = 0; setTimeout(() => vib(8), i * 110 + 380); });
  setTimeout(() => { if (N) N.clearNots(); else { traga(demoN); demoN = []; } come = false; happy = Date.now() + 2500; tick(); if (N) setTimeout(tick, 300); }, quieto() ? 0 : 520 + L.length * 110);
}

// ------------------------------------------------------------ Pal suelto
// Sale de su aro, cae en la línea y se queda por ahí. Se puede coger y lanzar.
let B = null, rafP = 0; const PW = 104, PH = 84;
const aroPal = () => { const P = $('trk').children[page]; return P && P.querySelector('.k-pal .aro'); };
function cara() { if (!B) return; const now = Date.now(), m = B.dedo ? 'susto' : now < B.mareo ? 'mareo' : now < B.guino ? 'guiño' : mood()[0]; put($('palo').querySelector('.cu'), face(m, null, 'su')); }
function habla(t, ms) { if (!B) return; const b = $('palo').querySelector('.boc'); b.innerHTML = esc(t) + '<u>Hablar</u>'; b.hidden = false; const w = b.offsetWidth, x = Math.max(8 - B.x, Math.min(OW - 8 - w - B.x, PW / 2 - w / 2)); b.style.left = x + 'px'; b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; clearTimeout(habla.t); habla.t = setTimeout(() => { b.hidden = true; }, ms || 3200); }
function sale(src) {
  if (quieto() || PANEL || SOLO) return false; const a = src && src.querySelector('.aro'); if (!a || editing || cur) return false; const r = caja(a);
  B = { x: r.x + r.w / 2 - PW / 2, y: r.y + r.h / 2 - PH / 2, vx: r.x > OW / 2 ? -190 : 190, vy: -330, sq: 0, vs: 0, k: r.w * .8 / PW, t: Date.now(), sig: Date.now() + 2600, mareo: 0, guino: 0 };
  $('palo').innerHTML = '<div class="cu"></div><span class="boc" hidden></span>'; $('palo').hidden = false; $('os').classList.add('suelto'); cara(); pintaPal(); habla(mood()[1]); vib(10); if (!rafP) { B.a = 0; rafP = requestAnimationFrame(vive); } return true;
}
function vuelve(ya) { if (!B) return; const a = aroPal(); if (ya || !a || cur || editing) { B = null; $('palo').hidden = true; $('os').classList.remove('suelto'); return; } $('palo').querySelector('.boc').hidden = true; B.casa = caja(a); }
function pintaPal() { const b = B, bo = $('palo').lastChild, ab = b.y < 46 ? '-36px' : ''; if (bo._ab !== ab) bo.style.bottom = bo._ab = ab; $('palo').style.transform = 'translate(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px)'; $('palo').firstChild.style.transform = 'rotate(' + Math.max(-28, Math.min(28, b.vx * .035)).toFixed(1) + 'deg) scale(' + (b.k * (1 + b.sq)).toFixed(3) + ',' + (b.k * (1 - b.sq)).toFixed(3) + ')'; }
function vive(t) {
  rafP = 0; const b = B; if (!b) return; if (cur || editing || cmdOn || !$('aod').hidden || !$('navf').hidden) return vuelve(true); const dt = b.a ? Math.min(.033, (t - b.a) / 1000) : .016; b.a = t; const now = Date.now(), suelo = OH - 46 - PH + 6;
  if (b.casa) { const cx = b.casa.x + b.casa.w / 2 - PW / 2, cy = b.casa.y + b.casa.h / 2 - PH / 2, kf = b.casa.w * .8 / PW; b.vx += ((cx - b.x) * 130 - b.vx * 17) * dt; b.vy += ((cy - b.y) * 130 - b.vy * 17) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.k += (kf - b.k) * Math.min(1, dt * 9); if (Math.abs(cx - b.x) + Math.abs(cy - b.y) < 3 && Math.abs(b.vx) + Math.abs(b.vy) < 40) return vuelve(true); }
  else if (!b.dedo) {
    b.k += (1 - b.k) * Math.min(1, dt * 7); b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y > suelo) { b.y = suelo; if (b.vy > 110) { b.vs += Math.min(6, b.vy / 130); if (b.vy > 420) vib(6); b.vy *= -.5; b.vx *= .8; } else { b.vy = 0; b.vx *= Math.pow(.02, dt); } } if (b.y < -10) { b.y = -10; b.vy = Math.abs(b.vy) * .5; }
    if (b.x < -8) { b.x = -8; b.vx = Math.abs(b.vx) * .7; b.vs -= 2; } if (b.x > OW - PW + 8) { b.x = OW - PW + 8; b.vx = -Math.abs(b.vx) * .7; b.vs -= 2; }
    if (now > b.sig && !b.vy) { b.sig = now + 2000 + Math.random() * 2600; if (Math.random() < .3) { b.guino = now + 900; cara(); setTimeout(cara, 950); } else { b.vx = (b.x > OW - 200 ? -1 : b.x < 100 ? 1 : Math.random() < .5 ? -1 : 1) * (90 + Math.random() * 130); b.vy = -260 - Math.random() * 230; b.vs -= 2.5; } }
    if (now - b.t > 15000 && !b.vy) vuelve();
  }
  if (!B) return; b.vs += (-b.sq * 320 - b.vs * 14) * dt; b.sq = Math.max(-.3, Math.min(.34, b.sq + b.vs * dt)); pintaPal(); rafP = requestAnimationFrame(vive);
}
{ const P = $('palo'); let id = null, L = [], mov;
  P.addEventListener('pointerdown', e => { if (!B || id !== null) return; if (e.target.closest('.boc')) return; e.stopPropagation(); id = e.pointerId; P.setPointerCapture(id); const c = loc(e); B.casa = null; B.dedo = { x: c.x - B.x, y: c.y - B.y }; B.t = Date.now(); L = [[c.x, c.y, e.timeStamp]]; mov = 0; });
  P.addEventListener('pointermove', e => { if (!B || e.pointerId !== id) return; const c = loc(e), l = L[L.length - 1]; mov += Math.abs(c.x - l[0]) + Math.abs(c.y - l[1]); L.push([c.x, c.y, e.timeStamp]); if (L.length > 5) L.shift(); if (mov > 8) { if (!B.miedo) { B.miedo = true; P.querySelector('.boc').hidden = true; cara(); } const dx = c.x - B.dedo.x - B.x; B.x += dx; B.y = c.y - B.dedo.y; B.vx = dx * 22; B.k = 1; } });
  P.addEventListener('click', e => { if (e.target.closest('.boc')) { vuelve(true); go('ia'); } });
  const f = e => { if (e.pointerId !== id) return; id = null; if (!B) return; const c = loc(e), a = L[0], dt = Math.max(16, e.timeStamp - a[2]) / 1000; B.dedo = null; B.miedo = false; B.t = Date.now(); B.sig = Date.now() + 2500;
    if (mov < 9) { happy = Date.now() + 2200; poke++; B.vy = -520; B.vs -= 4; habla(mood()[1]); vib(10); setTimeout(cara, 2300); } else { B.vx = Math.max(-1500, Math.min(1500, (c.x - a[0]) / dt)); B.vy = Math.max(-1400, Math.min(1400, (c.y - a[1]) / dt)); if (Math.hypot(B.vx, B.vy) > 950) { B.mareo = Date.now() + 3200; habla('Uooooh'); setTimeout(cara, 3300); } } cara(); };
  P.addEventListener('pointerup', f); P.addEventListener('pointercancel', f); }

// ------------------------------------------------------------ modo brazo
// BZ: 'mira' (has levantado el brazo: lo justo) o 'marcha' (vas andando: hora enorme y cuatro botones). No enseña textos de avisos.
let bzNo = false;
function brazo(k) {
  if (PANEL) return;
  if (SOLO) { CASA.sueltaB(); $('aod').hidden = false; }
  if (k === 'baja' || k === 'negra') { BZ = null; $('brz').hidden = true; $('aod').classList.toggle('negra', k === 'negra'); if (SOLO) tick(); return; }
  if (k === 'para') { bzNo = false; if (BZ !== 'marcha') return; if (SOLO) { BZ = 'mira'; tick(); } else dejaBrz(1); return; }
  if (!SOLO) { if (k === 'mira' && N) { if (!$('aod').hidden) rest(false); return; } if (N && (mov.acc && (!S.brazo || bzNo) || cur || editing || cmdOn || open || !$('navf').hidden)) return; if (!$('aod').hidden) rest(false); }
  if (SOLO) { load(); look(); $('aod').classList.remove('negra'); }
  BZ = k; $('brz').hidden = false; $('brz').classList.remove('sale'); idle = Date.now(); tick();
}
function dejaBrz(solo) { const b = $('brz'); if (!BZ) return; if (!solo) bzNo = true; BZ = null; if (SOLO) { if (N) N.aodClose(); return; } b.classList.add('sale'); setTimeout(() => { if (!BZ) b.hidden = true; }, 240); idle = Date.now(); tick(); }
function pintaBrz(d, h, m, day) {
  const E = $('brz'), mu = st.mus, an = BZ === 'marcha', L = []; if (E._b !== BZ) { E._b = BZ; E.className = 'fill ' + BZ; E.firstChild.innerHTML = '<div class="bzh"><b class="hh"></b><div class="bzl"></div></div>' + (an ? '<div class="bzb">' + ['mus', 'sw', 'torch', 'pal'].map(k => '<button data-bz="' + k + '"><i></i><span></span></button>').join('') + '</div>' : '<div class="bzi"></div>'); }
  const B = E.firstChild.children; put(B[0].firstChild, h + ':' + m); const nn = st.nots.map(n => n.a).filter((x, i, l) => l.indexOf(x) === i), av = st.nots.length ? st.nots.length + (st.nots.length === 1 ? ' aviso' : ' avisos') : '';
  if (an) {
    put(B[0].children[1], '<span>' + st.bat + ' %' + (av ? ' · ' + av : '') + '</span>' + (S.tmp ? '<span>Quedan ' + fmt(tmMs() + 999) + '</span>' : '') + (mu ? '<span class="can">' + esc(mu.t) + '</span>' : ''));
    const V = { mus: [ico(mu && mu.p ? 'pau' : 'play'), mu ? mu.p ? 'Desliza: otra' : 'Seguir' : 'Música', mu && mu.p], sw: [ico('time'), swMs() ? fmt(swMs()) : 'Crono', S.sw.run], torch: [ico('torch'), st.torch ? 'Encendida' : 'Linterna', st.torch], pal: [face(vozOn ? 'feliz' : 'bien', null, 'bz'), vozOn ? 'Te escucho' : 'Pal', vozOn] };
    [].forEach.call(B[1].children, b => { const v = V[b.dataset.bz]; put(b.children[0], v[0]); put(b.children[1], esc(v[1])); b.classList.toggle('on', !!v[2]); });
  } else {
    put(B[0].children[1], '<span>' + esc(day) + '</span>'); L.push(['bat', st.bat + ' %', st.chg ? 'Cargando' : 'Batería']); if (S.tmp) L.unshift(['time', fmt(tmMs() + 999), 'Temporizador']); if (S.sw.run) L.unshift(['time', fmt(swMs()), 'Cronómetro']); if (mu) L.unshift([mu.p ? 'pau' : 'music', mu.t, mu.a || 'Música', 'mus']);
    L.push(['msg', av || 'Todo al día', nn.slice(0, 3).join(', ')]); put(B[1], L.slice(0, 4).map(x => '<' + (x[3] ? 'button data-bz="mus"' : 'div') + ' class="bzr">' + ico(x[0]) + '<span><b>' + esc(x[1]) + '</b>' + esc(x[2]) + '</span></' + (x[3] ? 'button' : 'div') + '>').join(''));
  }
}
function mando(q) { vib(25); if (N) N.mando(q); else { if (!demoM) demoM = { i: 0, p: true }; else if (q === 'play') demoM.p = !demoM.p; else { demoM.i = (demoM.i + (q === 'sig' ? 1 : 2)) % 3; demoM.p = true; } } tick(); setTimeout(tick, 500); }
{ const E = $('brz'); let D = null, tarde = 0, hecho = 0;
  E.addEventListener('pointerdown', e => { const c = loc(e), b = e.target.closest('[data-bz="sw"]'); D = { x: c.x, y: c.y }; clearTimeout(tarde); if (b) tarde = setTimeout(() => { S.sw = { run: 0, acc: 0 }; hecho = Date.now(); vib(50); save(true); tick(); }, 700); });
  E.addEventListener('pointermove', e => { if (!D) return; const c = loc(e); if (Math.abs(c.x - D.x) + Math.abs(c.y - D.y) > 12) clearTimeout(tarde); });
  const f = e => { clearTimeout(tarde); if (!D) return; const c = loc(e), dx = c.x - D.x, dy = Math.abs(c.y - D.y); D = null; if (Math.abs(dx) > 55 && Math.abs(dx) > dy && !vozOn) { hecho = Date.now(); mando(dx < 0 ? 'sig' : 'ant'); } }; E.addEventListener('pointerup', f); E.addEventListener('pointercancel', f);
  // un manotazo vale: cualquier barrido de lado, empiece donde empiece, cambia de canción
  E.addEventListener('click', e => { if (Date.now() - hecho < 350) return; const b = e.target.closest('[data-bz]'), k = b && b.dataset.bz; if (!k) return dejaBrz(); vib(25);
    if (k === 'mus') mando('play'); else if (k === 'sw') { S.sw = S.sw.run ? { run: 0, acc: swMs() } : { run: Date.now(), acc: S.sw.acc }; save(true); tick(); } else if (k === 'torch') { if (N && mov.flash) N.torch(!st.torch); else if (N) torch(!lamp); else lamp = !lamp; tick(); } else if (SOLO) N.pal(); else escucha('dicho'); }); }

// ------------------------------------------------------------ hablarle y que conteste
let vozA = 'dicho', vozPide = false, vozD = 0;
function oreja(t) { if (vozA === 'mini' && MIN.on()) { vozOn = t != null; if (vozOn) MIN.oye(t); return; } const o = $('oye'); if (t == null) { vozOn = false; o.hidden = true; $('os').classList.remove('oyendo'); if (BZ) tick(); return; } vozOn = true; o.hidden = false; $('os').classList.add('oyendo'); put(o.firstChild, face('feliz', null, 'oy')); o.lastChild.textContent = t || 'Te escucho'; }
function escucha(a) {
  vozA = a; calla(); if (vozOn) { if (N) N.oye(false); return; }
  if (!N) { oreja('Te escucho (demo)'); const x = ['¿Qué es el Armpal?', 'Avísame en 5 minutos', '¿Qué viene después?'][vozD++ % 3]; clearTimeout(escucha.t); escucha.t = setTimeout(() => { oreja(x); setTimeout(() => { if (vozOn) oido2(x); }, 700); }, 900); return; }
  if (N.oido) N.oido(PalBase.idioma.tag); const r = N.oye(true); if (r === 1) { oreja(''); vib(20); } else if (r < 0 && !N.voice()) toast('Este móvil no tiene dictado');
}
function oido2(t) { oreja(); t = t.trim(); if (vozA === 'mini') return MIN.dicho(t); if (!t) return toast('No te he pillado'); if (vozA === 'prueba') return PRU.oido(t); if (vozA === 'oido') return PalUI.oido(t); dicho(t); }
// qué contestar cuando la orden se entiende del todo; null si no
function clara(R, z) {
  const l = llano(z); let f = null;
  if (R && R[3] && !R[5]) f = /^Avisarme en /.test(R[1]) ? 'Vale, te aviso en ' + R[1].slice(12) : R[0] === 'note' && /^Apuntar/.test(R[1]) ? 'Apuntado' : R[0] === 'calc' ? 'Son ' + R[1] : R[0] === 'vol' || R[0] === 'bri' || R[0] === 'torch' || /^Quitar el temp/.test(R[1]) || R[0] === 'alarm' || R[0] === 'dos' || /^(M|Quitar m)odo/.test(R[1]) ? 'Hecho' : null; else if (R && R[0] === 'size') f = 'Son ' + R[1]; else if (R && R[5] && R[5] !== 'ia' && (/^(abre|abrir|enciende|apaga|pon) /.test(l) || llano(R[1]) === l)) f = 'Hecho';
  return f;
}
// lo que se dice de viva voz se hace si está claro y no molesta a nadie; llamar, enseñar o buscar siguen pidiendo un toque
function dicho(t) {
  const en = PalBase.idioma.entra(t); if (mov.tel && PalBase.gente.orden(en) && !dicho.ya) { let hecho = false; const f = () => { if (hecho) return; hecho = true; const C = CASA.contactos(), g = C && PalBase.gente.entiende(en, C.l); if (!g) { dicho.ya = true; try { dicho(t); } finally { dicho.ya = false; } return; } if (BZ) dejaBrz(); cmd(true, t); vozPide = true; responde(g.q === 'llama' ? 'Toca y llamo a ' + g.c[0].n : 'Toca y se lo escribes a ' + g.c[0].n); }; setTimeout(f, 1800); CASA.contactos(f); return; }
  const z = PalBase.idioma.entra(t.replace(/[.!]+$/, '')); if (/\b(?:tengo|hay|hago|toca|agenda|mi) .*(?:hoy|manana|dia)\W*$/.test(llano(z)) && sabida(llano(z)) && !dicho.cal) { dicho.cal = 1; setTimeout(() => { dicho(t); dicho.cal = 0; }, 700); return; } // el calendario del móvil tarda un momento en llegar
  const R = pide(z)[0]; let f; if (R && R[6]) { vozPide = true; if (!BZ) toast(R[6]); return responde(R[6]); }
  if ((f = clara(R, z))) { if (R[0] !== 'calc' && R[3]) R[3](); vozPide = true; toast(f === 'Hecho' ? R[1] : f); responde(f); return; }
  vozPide = true; if (!BZ && !pane('ia')) go('ia'); iaCfg = false; preg(t, 1);
}
function responde(t) { const v = vozPide; vozPide = false; if (S.voz === 'no' || S.voz !== 'siempre' && !v) { if (BZ) toast(t); return; } di(t); if (BZ) toast(t.slice(0, 120)); }
let gem = false; function di(t) { // la IA contesta en el idioma puesto; lo que Pal ya trae escrito, en español o en inglés
  const deG = gem, V0 = gem ? PalBase.idioma.tag : PalBase.idioma.casa; gem = false;
  t = String(t).replace(/\[\[[^\]]*\]\]/g, '').replace(/https?:\S+/g, '').replace(/[*_#`]/g, '').replace(/[\ud800-\udfff\u2600-\u27bf\ufe0f]/g, '').replace(/\s+/g, ' ').trim(); if (!t) return; if (!deG) t = (PalBase.idioma.voz || String)(t); $('os').classList.add('dice2');
  if (N) return N.di(t, V0); const F = () => $('os').classList.remove('dice2'), s = window.speechSynthesis; if (!s) return F(); try { const u = new SpeechSynthesisUtterance(t), V = s.getVoices().filter(v => v.lang.replace('_', '-').toLowerCase().indexOf(V0.toLowerCase()) === 0)[0]; u.lang = V0; if (V) u.voice = V; u.pitch = 1.18; u.onend = u.onerror = F; s.cancel(); s.speak(u); setTimeout(F, 1500 + t.length * 90); } catch (e) { F(); }
}
function calla() { if (!$('os').classList.contains('dice2')) return; $('os').classList.remove('dice2'); if (N) N.calla(); else if (window.speechSynthesis) speechSynthesis.cancel(); }
{ let T2 = 0, X = 0, Y = 0, man = false, fin = 0; const D = document; // mantener pulsado
  D.addEventListener('pointerdown', e => { if (!e.target.closest('#mini')) calla(); clearTimeout(T2); if (SOLO || PANEL || editing || MIN.on()) return; if (S.isl.b === 'lupa' && e.target.closest('[data-l="cmd"]')) return; const b = e.target.closest('#mic, [data-ia="mic"], [data-l="cmd"], [data-bz="pal"], .chp'); if (!b) return; X = e.clientX; Y = e.clientY; T2 = setTimeout(() => { if (vozOn) return; man = true; escucha(b.id === 'mic' ? 'oido' : 'dicho'); }, 320); }, true);
  D.addEventListener('pointermove', e => { if (man) return e.stopPropagation(); if (Math.abs(e.clientX - X) + Math.abs(e.clientY - Y) > 10) clearTimeout(T2); }, true);
  const f = () => { clearTimeout(T2); if (!man) return; man = false; fin = Date.now(); if (N && vozOn) N.oye(false); }; D.addEventListener('pointerup', f, true); D.addEventListener('pointercancel', f, true);
  D.addEventListener('click', e => { if (Date.now() - fin < 350) { e.stopPropagation(); e.preventDefault(); } }, true); }
$('oye').onclick = () => { if (N) N.oye(false); oreja(); };

// ------------------------------------------------------------ lo que llama Android
window.addEventListener('message', e => { if (e.source === $('navi').contentWindow && e.data === 'cerrar') cierra($('navf')); });
window.PalUI = { vol, teclado: t => tecTapa(+t || 0), deVuelta: c => VUE.vuelve(c), archivo: (op, t) => ARC.llega(op, t), dobla: a => dobla(+a), casa: (op, d) => op === 'sens' ? PRU.llega(d) : CASA.llega(op, d), nueva: d => CASA.llega('nueva', d), enlaza: n => CASA.enlace.llega(n), bloqueo: () => { $('aod').hidden = true; load(); look(); tick(); CASA.bloquea(); }, despierta: t => CASA.despierta(t), foto: () => CASA.click('c:foto'), abre: k => { rest(false); go(k); }, back: () => APA.on() ? APA.cierra() : MIN.on() ? MIN.cierra() : back(), brazo, brazoPal: () => { rest(false); go('ia'); setTimeout(() => escucha('dicho'), 350); }, oyendo: t => oreja(t), dicho: t => oido2(String(t)), sordo: t => { oreja(); if (vozA === 'mini' && MIN.on()) return MIN.sordo(PalBase.idioma.t(t)); toast(t); }, oyeN: n => MIN.fuerza(+n), mini: (x, y, m) => { if (PANEL) { load(); st = status(); } else if (!$('aod').hidden) return; look(); MIN.abre(x == null ? null : x / EZ, y == null ? null : y / EZ, m); }, miniX: () => { MIN.cierra(); APA.cierra(1); }, apaga: () => { if (PANEL) { load(); st = status(); look(); } MIN.cierra(1); APA.abre(); }, llega, micro: ok => ok && MIN.on() ? MIN.habla() : toast(ok ? 'Listo. Mantén pulsado y háblale' : 'Sin micrófono no te puedo oír'), finDi: mal => { $('os').classList.remove('dice2'); if (mal) toast(mal); }, oido: t => { if (cur === 'ia' && !iaCfg) preg(String(t)); else cmd(true, String(t)); }, ia: iaIn, pide: () => { rest(false); cmd(true); }, cloud: cloudIn, open: () => { rest(false); setOpen(true); }, palma: () => { if (S.palma && $('aod').hidden && !editing) rest(true); }, home: () => { MIN.cierra(1); APA.cierra(1); cierraMenu(); isla(); CASA.aCasa(); $('cartel').hidden = true; $('fold').hidden = true; $('home').classList.remove('men'); cmd(false); cierra($('navf')); if (editing) editMode(false); if (open) setOpen(false); rest(false); home(); }, rest: () => { if (open) setOpen(false); rest(true); }, start: () => { load(); look(); tick(); begin(); }, drag: x => setX(x / EZ), drop: (d, v) => drop(d / EZ, v / EZ), resume: () => { load(); inst = null; idle = Date.now(); fit(); look(); dim(); if (!editing) build(); if (pane('set')) draw('set'); aterriza(); CASA.sonidos(); if (N) CASA.pide('copia'); CASA.brazal.vuelve(); ['gal', 'arch'].forEach(k => { if (pane(k)) CASA.entra(k); }); CASA.llega('perm', {}); }, close: () => APA.on() ? APA.cierra() : MIN.on() ? MIN.cierra() : setOpen(false) };
// al enfocar un campo el navegador intenta desplazar la pantalla: aquí no se mueve
$('os').addEventListener('scroll', () => { $('os').scrollLeft = $('os').scrollTop = 0; });
const cop = u => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width || 1280, im.height || 720)), c = document.createElement('canvas'); c.width = (im.width || 1280) * k; c.height = (im.height || 720) * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); try { localStorage.setItem('palfoto' + S.w, c.toDataURL('image/jpeg', .72)); M().wall = 'foto'; M().ph = avg(c); save(); look(); } catch (x) { toast('La foto no cabe'); } }; im.src = u; };
let KB = null; const VER = '10.0';
// el campo donde escribes queda pegado encima del teclado. `t`: lo que tapa el teclado, de 0 a 1 (Tapa.java)
const alCampo = () => { const i = document.activeElement; if (!i || !/^(INPUT|TEXTAREA)$/.test(i.tagName)) return; $('os').classList.toggle('kb1', $('p1').contains(i)); $('os').classList.toggle('kbs', i.id === 'ta' || i.id === 'iq'); if (i.id !== 'cq' && i.id !== 'mq' && i.scrollIntoView) i.scrollIntoView({ block: 'nearest' }); $('os').scrollTop = $('os').scrollLeft = 0; };
const tecTapa = t => { const o = $('os'), h = Math.round(t * window.innerHeight / EZ); if (h) o.style.setProperty('--kb', h + 'px'); o.classList.toggle('conkb', h > 0); if (h) setTimeout(alCampo, 40); };
if (N) document.addEventListener('focusin', () => { if ($('os').classList.contains('conkb')) setTimeout(alCampo, 40); });
const CASA = PalBase.casa({ VER, N, S, $, ico, esc, two, fmt, size, toast, save, draw, pane, go, vib, row, lnk, face, loc, M, quieto, tick, look: () => look(), build, home, entra, torch, mando, ahorra, SOLO, PANEL, fondo: cop, st: () => st, cur: () => cur, rot: () => ROT, EZ: () => EZ, mov, examina, nivel, enciende: m => ENC(m), reinicia, web: u => { if (N) N.site(u); else toast('En el móvil se abre en Rumbo'); }, OW: () => OW, OH: () => OH, kb: () => KB });
VIV = PalBase.vivo({ N, S, $, esc, ico, two, fmt, size, save, toast, vib, face, draw, pane, loc, glyph, nom, asoma, torch, build, ponT, tmMs, swMs, daysTo, z: CASA.z, marco: CASA.marco, uvas: () => CASA.uvas.carta(), mundo: () => CASA.trastos.mundo(), edita: i => i == null ? edit : (edit = i), ancha, nube: () => cl, ocupada: () => busy, elegido: () => sel, lento: () => lento, OW: () => OW, OH: () => OH, tr: t => PalBase.idioma.t(t),
  escena: () => '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (WALL[M().wall] || WALL[TEMA[M().t].wall])('vd') + '</svg>', numero: s => { let l = T.length - 1; if (T[0] === 'Error') T = ['0']; if (l % 2) T.push(s); else T[l] = s; calc(); done = true; } });
VIV.sana();
const ENC = PalBase.enciende({ VER, N, $, quieto, son: () => { if (N || navigator.userActivation && navigator.userActivation.hasBeenActive) setTimeout(() => CASA.suena('hola'), 500); }, listo: () => (!document.fonts || document.fonts.status === 'loaded') && !!document.querySelector('#trk .pg .t') && (!N || lista().length > 0) && CASA.afinado() && Array.isArray(st.nots), fin: () => { idle = Date.now(); if (!cur && !$('hola')) entra(); } });
CIE = CASA.cielo;
ARC = PalBase.archivo({ VER, N, S, esc, toast, lnk, backup, cuantos: (n, q) => n + ' ' + q + (n === 1 ? '' : 's'), pinta: ve => { if (ve && !pane('set')) go('set'); if (pane('set')) draw('set'); if (ve) setTimeout(() => { const b = document.querySelector('[data-s="ar:si"]'); if (b) b.scrollIntoView({ block: 'center' }); }, 450); },
  mete: recupera });
VUE = PalBase.vuelta({ N, S, esc, face, toast, save, notaN, lnk, mov, st: () => st });
PRU = PalBase.prueba({ VER, N, S, $, esc, ico, toast, vib, loc, M, tick, draw, pane, go, home, entra, torch, nivel, mov, luz, carga, rest, brazo, face, ensena, escucha, di, ponT, cmd, real, vol, enciende: ENC, brazal: () => CASA.brazal, cielo: () => CASA.cielo, panel: () => setOpen(true), panel: setOpen, casa: () => CASA, st: () => st, OW: () => OW, OH: () => OH, EZ: () => EZ,
  apps: () => OWN.concat(EXT), ponte: t => { const w = S.worlds[S.w]; puesta = t ? Object.assign({}, w, { t, c: Object.keys(TEMA[t].cols).map(k => TEMA[t].cols[k])[0].slice(), wall: TEMA[t].wall, pack: null }) : null; look(); build(); tick(); },
  vistas: () => { const f = []; let n = 0; [CASA.V, V].forEach(L => Object.keys(L).forEach(k => { if (k === 'test' || k === 'fuera') return; try { const h = L[k](); if (typeof h !== 'string' || /NaN|undefined|\[object/.test(h)) f.push(k); else n++; } catch (e) { f.push(k); } })); return { n, f }; },
  cuentas: () => [[['12', '×', '3', '+', '4'], '40'], [['10', '÷', '4'], '2,5'], [['0,1', '+', '0,2'], '0,3'], [['7', '−', '9'], '-2']].filter(x => show(solve(x[0])) !== x[1]).map(x => x[0].join(' ')).concat(show(FUN.cos(60)) === '0,5' && show(FUN.sin(180)) === '0' && show(FUN.tan(90)) === 'Error' && show(FUN['√'](81)) === '9' ? [] : ['las funciones']) });
// ---- el teclado, dentro de la demo. En el móvil lo pone Android en todas las apps (teclado.html)
if (!N && !PANEL && !SOLO) {
  const e = document.createElement('div'); e.id = 'kb'; e.hidden = true; $('os').insertBefore(e, $('toast')); let c = null, dedo = false;
  const pon = (i, a, b) => { const v = i.value; i.value = v.slice(0, a) + b + v.slice(i.selectionEnd); try { i.setSelectionRange(a + b.length, a + b.length); } catch (x) {} i.dispatchEvent(new Event('input', { bubbles: true })); };
  KB = PalBase.teclado(e, { txt: s => c && pon(c, c.selectionStart, s), borra: n => { if (!c) return; const a = c.selectionStart; if (a !== c.selectionEnd) return pon(c, a, ''); const v = c.value, k = Math.max(0, a - n); c.value = v.slice(0, k) + v.slice(a); c.setSelectionRange(k, k); c.dispatchEvent(new Event('input', { bubbles: true })); }, entra: () => { if (!c) return; if (c.tagName === 'TEXTAREA') return pon(c, c.selectionStart, '\n'); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); }, mueve: d => { if (c) { const p = Math.max(0, Math.min(c.value.length, c.selectionStart + d)); c.setSelectionRange(p, p); } },
    clips: CASA.clips, pega: i => { const x = CASA.clips().filter(y => y.i === i)[0]; if (x && c) pon(c, c.selectionStart, x.t); return x && x.t; }, son: k => CASA.suena(k, .8), vib, lado: () => S.ka, cambia: () => { S.ka = { A: 'R', R: 'L', L: 'A' }[S.ka] || 'A'; save(true); }, cierra: () => c && c.blur(), loc });
  document.addEventListener('pointerdown', x => { dedo = x.pointerType === 'touch' || !!x.target.closest('[data-kb]'); }, true);
  document.addEventListener('focusin', x => { const i = x.target; if (!/^(INPUT|TEXTAREA)$/.test(i.tagName) || /range|file|date/.test(i.type)) return; if (!dedo) { if (!e.hidden) { c = i; } else return; } c = i; if (/url|email/.test(i.type)) i.type = 'text'; i.setAttribute('inputmode', 'none'); CASA.pide('copia'); e.hidden = false; $('os').style.setProperty('--kb', e.offsetHeight + 'px'); $('os').classList.add('conkb'); KB.abre({ clave: i.type === 'password', nomay: i.type !== 'textarea' && i.id !== 'ta', ir: i.tagName !== 'TEXTAREA' }, i.value.slice(0, i.selectionStart)); alCampo(); setTimeout(alCampo, 40); });
  document.addEventListener('focusout', () => { c = null; setTimeout(() => { if (c || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName) && dedo && !e.hidden && document.activeElement.type !== 'range') return; e.hidden = true; $('os').classList.remove('conkb'); }, 60); });
}
// la isla: lo que necesita de aquí. Lo que ya sabe hacer «Pídeme algo» lo hace igual
MIN = PalBase.isleta({ N, S, $, esc, ico, face, vib, quieto, save, loc, PANEL, OW: () => OW, OH: () => OH, pide, clara, no: () => SOLO || editing || !!BZ || !$('aod').hidden || CASA.ocupa() || PRU.ocupa(), son: k => CASA.suena(k, .6), web: t => web(t),
  suger: () => ['¿Qué tengo hoy?', 'Avísame en 5 minutos'], calla: () => { calla(); if (vozOn && vozA === 'mini') { vozOn = false; if (N) N.oye(false); clearTimeout(escucha.t); } }, para: () => { vozOn = false; if (N) N.oye(false); clearTimeout(escucha.t); },
  escucha: () => { calla(); if (vozOn) { if (N) N.oye(false); clearTimeout(escucha.t); vozOn = false; } vozA = 'mini'; if (!N) { setTimeout(() => { if (MIN.on()) escucha('mini'); }, 60); let n = 0; const f = () => { if (!MIN.on() || n++ > 14) return; MIN.fuerza(Math.random()); setTimeout(f, 110); }; f(); return 1; } if (!mov.oido) return -1; if (N.oido) N.oido(PalBase.idioma.tag); const r = N.oye(true); vozOn = r === 1; return r; },
  dice: (t, v) => { vozPide = v; responde(t); }, preg: (t, v) => { vozPide = v; iaCfg = false; if (pane('ia')) { const n = CH.length; preg(t, 1); if (!iaBusy && n === CH.length) MIN.cierra(); } else preg(t, 1); }, ultima: () => { for (let i = CH.length - 1; i >= 0; i--) if (CH[i].r === 'yo') return CH[i].t; return ''; },
  charla: () => { if (PANEL && N && N.va) return N.va('ch:' + JSON.stringify(CH.slice(-12))); go('ia'); }, fuera: k => { if (N && N.va) N.va(k); },
  // contactos y calendario tardan un momento la primera vez: true si hay que esperar
  espera });
APA = PalBase.apagar({ N, S, $, esc, ico, face, vib, quieto, PANEL, row, lnk, mov, son: k => CASA.suena(k, .6), home: () => PalUI.home(), enciende: () => ENC(), nueva: () => { if (PANEL && N) N.va('nueva'); else buscaNueva(); },
  hora: () => two(new Date().getHours()) + ':' + two(new Date().getMinutes()), bat: () => st && st.bat >= 0 ? 'Batería al ' + st.bat + ' %' : '' });
const buscaNueva = () => { rest(false); go('set'); setTimeout(() => { const b = document.querySelector('[data-z="s:nueva"]'); if (b) { b.scrollIntoView({ block: 'center' }); if (N) CASA.click('s:nueva', b); } else toast('En el móvil busca la versión nueva'); }, 480); };
// lo que pide la isla desde encima de otra app, ya con PalOS delante
function llega(k) { if (k === 'nueva') return buscaNueva(); rest(false); let m; if (k === 'micro') { if (N) N.oye(true); } else if ((m = /^dos:(\w+):(\w+)$/.exec(k))) { if (DOS.includes(m[1]) && DOS.includes(m[2])) juntas(m[1], m[2]); } else if (k.slice(0, 4) === 'car:') ensena(k.slice(4)); else if (k.slice(0, 3) === 'ch:') { try { CH = JSON.parse(k.slice(3)).filter(x => x && typeof x.t === 'string').map(x => ({ r: x.r === 'yo' ? 'yo' : 'pal', t: x.t })); } catch (e) {} go('ia'); } else go(k); }
load(); fit(); aplica();
// sin sensor de proximidad, dormirlo es tocar dos veces el fondo
if (N && !mov.prox && !PANEL && !SOLO) { let t = 0; $('home').addEventListener('click', e => { if (!S.palma || editing || cur || e.target.closest('.t')) { t = 0; return; } const n = Date.now(); if (n - t < 380) { t = 0; rest(true); } else t = n; }); }
if (N && !S.fill && !SOLO && !PANEL) { S.fill = 1; const L = lista().filter(k => k.indexOf('com.armpal.') < 0); S.worlds.forEach(w => { let n = 0; (w.pg[1] || []).forEach(i => { if (i.x > 5 && i.y > 1 && i.k.startsWith('a:') && i.k.slice(0, 4) !== 'a:p:' && L[n]) i.k = 'a:' + L[n++]; }); }); save(true); } // primera vez: la página 2 se llena con tus apps
if (SOLO && location.hash.indexOf('#aod') === 0) { $('aod').hidden = false; $('aod').classList.toggle('negra', location.hash === '#aod-negra'); } look(); build(); tick(); setX(0); dim(); if (!SOLO) llegan($('home'), 'vv-repar'); if (N && !SOLO) { N.edge(S.left, S.y); if (!PANEL) { N.wrist(S.wrist); N.palma(S.palma); N.screenOff(S.off); N.turn(S.giro); N.brazo(S.brazo, S.fino); if (N.botones) N.botones(S.ui.x !== false, S.ui.o === 'izda', !!S.ui.g); if (!SOLO) N.cloud('state', ''); } }
setInterval(() => { if (document.hidden) return; if (!PANEL || open) tick(); }, 1000);
// el cronómetro solo late mientras se está viendo y corre: suelto despertaba al móvil cinco veces por segundo todo el día
let lat = 0; const dig = (e, s) => { if (e && e._d !== s) { e._d = s; e.textContent = s; } }, late = () => { const s = $('sw'), m = $('tm'), v = !document.hidden && (s || m) && (s || m).getClientRects().length; if (v) { dig(s, fmt(swMs())); if (S.tmp) dig(m, fmt(tmMs() + 999)); VIV.late(); } const c = v && (S.sw.run || S.tmp); if (c && !lat) lat = setInterval(late, 200); else if (!c && lat) { clearInterval(lat); lat = 0; } };
setInterval(late, 1000);
if (location.hash === '#suena') CASA.despierta(N ? N.que() : ''); else if (location.hash === '#cam') CASA.sobre();
try { if (sessionStorage.getItem('palsos')) { sessionStorage.removeItem('palsos'); toast('Algo estaba roto: he vuelto a los ajustes de serie'); } } catch (e) {}
entra(); if (!PANEL && !SOLO) { const ya = location.hash === '#ya', nv = !ya && !PLEG && ENC.nueva(), enc = N ? N.arranque && N.arranque() === true || nv : !ya; setTimeout(() => CASA.sonidos(), enc ? 2700 : 0); CASA.trastos.templa(); if (!N) setInterval(CASA.trastos.templa, 60000); if (N) { CASA.alarmas(); CASA.pide('copia'); } let paso = 0; try { paso = +localStorage.palpaso || 0; delete localStorage.palpaso; } catch (e) {} if (paso) CASA.hola(paso); else if (!S.hola && location.hash !== '#ya' && (N || !PLEG)) CASA.hola(); if (enc) ENC(nv ? 'v' : ''); }
$('os').classList.remove('nace');
if (SOLO && N && N.listo) N.listo();
// el marco de la demo del plegable: apagar y encender la pantalla, y volver a arrancar
if (PLEG) window.addEventListener('message', e => { if (e.source !== window.parent) return; if (e.data === 'palos:reposo') rest($('aod').hidden); else if (/^palos:dobla:\d{1,3}$/.test(e.data)) dobla(+e.data.slice(12)); else if (e.data === 'palos:arranca') { rest(false); home(); ENC(); } else if (/^palos:abre:[a-z]+$/.test(e.data)) { const k = e.data.slice(11); rest(false); setOpen(false); if (k === 'dos') juntas('note', 'calc'); else if (k === 'inicio') { cierra($('navf')); home(); } else if (k === 'cam' || DOS.includes(k)) { if (cur2) home(); go(k); } } });
window.addEventListener('resize', () => { const era = ABI; fit(); if (PLEG) cambia(era); vuelve(true); cierraMenu(); setX(open ? W() : 0); look(); if (!$('drg').hidden) return; build(); tools(); });
}
window.PalVivo = 1; // ha arrancado entero; si no, index.html hace de red
