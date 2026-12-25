// PalOS v2. La misma interfaz corre en la web (demo) y dentro del launcher
// Android, que expone `window.Pal` con los datos y controles de verdad.
{
const N = window.Pal || null, PANEL = location.hash === '#panel';
const $ = id => document.getElementById(id), q = s => document.querySelector(s);
const { ico, esc, COL, WALL, WN } = PalBase;
const two = n => String(n).padStart(2, '0');

// ------------------------------------------------------------ estado
const S = { left: false, y: 34, aod: true, notes: [], sw: { run: 0, acc: 0 }, agua: { d: '', n: 0 }, dia: { n: '', d: '' }, pan: { vol: true, mundos: true, info: true, nots: true }, wrist: 'no', pal: { m: 'pro', c: 'hielo' }, w: 0, worlds: [] };
const M = () => S.worlds[S.w];
function load() { Object.assign(S, PalBase.read()); }
let syncT;
function save(quiet) { try { localStorage.setItem('palos1', JSON.stringify(S)); } catch (e) { toast('No queda sitio para guardar'); } if (N) { N.keep(JSON.stringify(S)); N.edge(S.left, S.y); N.wrist(S.wrist); if (!quiet && !PANEL && cl.on) { clearTimeout(syncT); syncT = setTimeout(() => N.cloud('backup', backup()), 4000); } } }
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
    ck.className = k; ck.children[0].textContent = k === 'doble' ? h + '\n' + m : k === 'letras' ? words(d.getHours(), d.getMinutes()) : h + ':' + m; ck.children[0].hidden = k === 'nada'; ck.children[1].textContent = day;
    put($('wid'), M().wid.map((id, i) => { const w = WID[id]; return w ? '<button class="' + (w.two ? 'two ' : '') + (w.c || '') + '" data-w="' + id + '" data-go="' + (w.go || '') + '">' + w.h() + (editing ? '<span class="mv" data-rm="' + i + '" role="button" aria-label="Quitar">' + ico('x') + '</span>' + (i ? '<span class="mv" data-up="' + i + '" role="button" aria-label="Subir">' + ico('more') + '</span>' : '') : '') + '</button>' : ''; }).join(''));
    if (!$('aod').hidden) { put(q('#aod em'), face('sueño')); q('#aod b').textContent = h + '\n' + m; q('#aod span').innerHTML = esc(day) + '<br>Batería ' + esc(bt) + '<br>' + esc(st.net) + (st.nots.length ? '<br>' + st.nots.length + (st.nots.length === 1 ? ' notificación' : ' notificaciones') : '');
      q('#aod div').style.transform = 'translate(' + d.getMinutes() % 5 * 6 + 'px,' + d.getMinutes() % 7 * 9 + 'px)'; } // que no se queme la pantalla
  }
  if (open || PANEL) paintPanel(bt);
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
function planet(m) {
  const n = m === 'calor' || m === 'serio' ? 4 : m === 'susto' ? 11 : 9.5, w = m === 'susto' ? 6.5 : 5;
  const eye = x => '<ellipse class="pe" cx="' + x + '" cy="0" rx="' + w + '" ry="' + n + '"/>' + (n > 5 ? '<ellipse class="pg" cx="' + (x + 1.4) + '" cy="-4" rx="1.700" ry="2.600"/>' : '');
  const eyes = m === 'feliz' || m === 'comer' ? '<path class="pl" d="M-18 3q6-11 12 0M8 3q6-11 12 0"/>' : m === 'sueño' ? '<path class="pl" d="M-18 0q6 6 12 0M8 0q6 6 12 0"/>' : '<g class="look"><g class="eyes">' + eye(-11) + eye(13) + '</g></g>';
  const mouth = { feliz: '<path class="pm" d="M-11 14h25a12.500 12.500 0 0 1-25 0z"/>', comer: '<ellipse class="pm" cx="1" cy="19" rx="6.500" ry="6"/>', triste: '<path class="pl" d="M-9 23q10-10 20 0"/>', susto: '<circle class="pm" cx="1" cy="20" r="4.500"/>', serio: '<path class="pl" d="M-7 18h16"/>', calor: '<path class="pl" d="M-9 18q5-6 10 0t10 0"/>', 'sueño': '<path class="pl" d="M-3 17h8"/>', bien: '<path class="pl" d="M-14 13q15 15 30 0"/>' }[m];
  const star = m === 'sueño' ? '<path class="pz" d="M126 10h13l-13 15h13M144 1h8l-8 9h8"/>' : '<path class="ps" d="M136 6q2 13 15 15-13 2-15 15-2-13-15-15 13-2 15-15z"/>';
  return '<svg class="face pro ' + (S.pal.c === 'mundo' ? 'mun ' : '') + 'm-' + (m === 'sueño' ? 'zzz' : m) + '" viewBox="0 0 160 124" aria-hidden="true">' + star + '<g class="flo"><path class="pr" fill-rule="evenodd" transform="translate(77 77) rotate(-19)" d="M-73 0a73 20 0 1 0 146 0a73 20 0 1 0-146 0zM-58-1a58 11 0 1 0 116 0a58 11 0 1 0-116 0z"/>' +
    '<circle class="pb" cx="77" cy="64" r="42"/><path class="pd" d="M39.500 49A40.500 40.500 0 0 0 98 98.700A47 47 0 0 1 39.500 49z"/><path class="ph" d="M62 30.500a37 37 0 0 1 26-2"/><g transform="translate(76 51) rotate(6) scale(.94)">' + eyes + mouth + '</g>' +
    '<g transform="translate(77 77) rotate(-19)"><path class="pf" d="M-73 0A73 20 0 0 0 73 0L58-1A58 11 0 0 1-58-1z"/><path class="po" d="M-73 0A73 20 0 0 0 73 0M-58-1A58 11 0 0 0 58-1"/><path class="pw" d="M-66 4Q-54 14-30 15.500M46 11q12-3 18-8"/></g></g></svg>';
}
function face(m, kind) {
  if ((kind || S.pal.m) === 'pro') return planet(m);
  const arc = '<path class="m" d="M28 38q10-16 20 0M72 38q10-16 20 0"/>', shut = '<path class="m" d="M28 36q10 8 20 0M72 36q10 8 20 0"/>', r = m === 'susto' ? 13 : 10;
  const eyes = m === 'feliz' || m === 'comer' ? arc : m === 'sueño' ? shut : '<g class="look"><g class="eyes"><ellipse class="e" cx="38" cy="34" rx="' + r + '" ry="' + (m === 'calor' || m === 'serio' ? 5 : r + 4) + '"/><ellipse class="e" cx="82" cy="34" rx="' + r + '" ry="' + (m === 'calor' || m === 'serio' ? 5 : r + 4) + '"/></g></g>';
  const mouth = { feliz: '<path class="e" d="M44 56h32a16 16 0 0 1-32 0z"/>', comer: '<ellipse class="e" cx="60" cy="62" rx="9" ry="8"/>', triste: '<path class="m" d="M48 68q12-12 24 0"/>', susto: '<circle class="e" cx="60" cy="66" r="7"/>', serio: '<path class="m" d="M50 64h20"/>', calor: '<path class="m" d="M46 62q7-8 14 0t14 0"/>', 'sueño': '<path class="m" d="M54 62h12"/>', bien: '<path class="m" d="M46 60q14 13 28 0"/>' }[m];
  return '<svg class="face" viewBox="0 0 120 84" aria-hidden="true">' + eyes + mouth + '</svg>';
}
document.addEventListener('pointermove', e => { const g = q('#wid .look'); if (!g) return; const r = g.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, l = Math.max(60, Math.sqrt(x * x + y * y)); g.setAttribute('transform', 'translate(' + x / l * 9 + ',' + y / l * 7 + ')'); });
// ------------------------------------------------------------ widgets
const card = (a, b, c) => '<small>' + a + '</small><strong>' + b + '</strong><small>' + c + '</small>', today = () => new Date().toDateString();
const WID = {
  pal: { n: 'Pal', d: 'Tu colega. Tócale la cara', two: 1, c: 'pal', go: 'pal', h: () => { const m = mood(); return face(m[0]) + '<span><strong>' + esc(m[1]) + '</strong></span>'; } },
  bat: { n: 'Batería', d: 'Carga y temperatura', go: 'panel', h: () => card('Batería', st.bat + ' %', st.chg ? 'Cargando' : st.temp + ' °C') },
  note: { n: 'Notas', d: 'La última que escribiste', c: 'n', go: 'note', h: () => '<small>Notas</small><strong>' + esc(S.notes.length ? S.notes[0].t.slice(0, 90) || 'Nota vacía' : 'Toca para apuntar algo') + '</strong>' },
  sw: { n: 'Cronómetro', d: 'En marcha desde el inicio', go: 'time', h: () => card('Cronómetro', fmt(swMs()), S.sw.run ? 'En marcha' : swMs() ? 'En pausa' : 'Toca para abrir') },
  cal: { n: 'Calendario', d: 'El mes entero', two: 1, h: () => { const d = new Date(), y = d.getFullYear(), m = d.getMonth(), o = (new Date(y, m, 1).getDay() + 6) % 7, L = new Date(y, m + 1, 0).getDate(); let s = ''; for (let i = 0; i < 7; i++) s += '<b>' + 'LMXJVSD'[i] + '</b>'; for (let i = 0; i < o; i++) s += '<span></span>'; for (let i = 1; i <= L; i++) s += i === d.getDate() ? '<u>' + i + '</u>' : '<span>' + i + '</span>'; return '<small>' + d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }) + '</small><span class="cal">' + s + '</span>'; } },
  cloud: { n: 'Nube', d: 'Espacio que te queda', go: 'cloud', h: () => cl.on ? card('Nube', cl.free != null ? size(cl.free) : cl.files.length + (cl.files.length === 1 ? ' archivo' : ' archivos'), cl.free != null ? 'libres' : 'guardados') : card('Nube', 'Sin conectar', 'Toca para ponerla') },
  agua: { n: 'Agua', d: 'Un toque por vaso, 8 al día', go: 'agua', h: () => { const n = S.agua.d === today() ? S.agua.n : 0; return card('Agua', n + ' de 8', n >= 8 ? 'Hecho por hoy' : 'Toca al beber') + '<span class="mt"><i style="width:' + Math.min(100, n * 12.5) + '%"></i></span>'; } },
  dia: { n: 'Cuenta atrás', d: 'Los días que faltan', go: 'dia', h: () => { if (!S.dia.d) return card('Cuenta atrás', 'Pon fecha', 'Toca para elegir'); const a = S.dia.d.split('-'), n = Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 864e5); return card(esc(S.dia.n || 'Cuenta atrás'), n > 0 ? n + (n === 1 ? ' día' : ' días') : n ? 'Ya pasó' : 'Es hoy', n > 0 ? 'para que llegue' : ''); } }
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
  const m = M(); PalBase.paint(m.c); document.body.className = (PANEL ? 'panel ' : '') + (N ? '' : 'web ') + (S.left ? 'L ' : '') + m.shape + (editing ? ' ed' + (tab === 'apps' ? ' ea' : '') : '');
  $('grip').style.top = S.y + '%'; $('os').classList.toggle('rest', !$('aod').hidden); if (PANEL) return;
  let ph = null; if (m.wall === 'foto') try { ph = localStorage.getItem('palfoto' + S.w); } catch (e) {}
  $('foto').hidden = !ph; if (ph && $('foto').src !== ph) $('foto').src = ph; put($('wall'), WALL[m.wall] || (ph ? '' : WALL.olas));
  $('dots').innerHTML = S.worlds.map((w, i) => i === S.w ? '<b>' + esc(w.n) + '</b>' : '<i></i>').join('');
  put($('grid'), m.apps.map(btn).join('')); $('home').querySelectorAll('[data-pk]').forEach(b => { const u = appIcon(b.dataset.pk); if (u && !b.firstChild.firstChild) { const im = new Image(); im.alt = ''; im.src = u; b.firstChild.style.background = 'none'; b.firstChild.appendChild(im); } });
}
const icoC = {}; const appIcon = p => icoC[p] || (icoC[p] = N ? N.icon(p) : '');
function world(i, dir) {
  S.w = (i + S.worlds.length) % S.worlds.length; save(); const H = $('home');
  if (dir && !PANEL) { H.style.transition = 'none'; H.style.opacity = 0; H.style.transform = 'translateX(' + dir * 60 + 'px)'; H.offsetWidth; H.style.transition = ''; H.style.opacity = ''; H.style.transform = ''; }
  look(); tick();
}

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
function dim() { if (N && !PANEL) N.dim(!$('aod').hidden && !open, S.aod); }
function rest(on) { if (PANEL) return; idle = Date.now(); $('aod').hidden = !on; look(); dim(); tick(); }
$('aod').onclick = () => rest(false);
for (const t of ['pointerdown', 'keydown', 'pointermove']) document.addEventListener(t, () => idle = Date.now(), true);
setInterval(() => { if (S.aod && !PANEL && !open && !lamp && !editing && $('navf').hidden && edit < 0 && $('aod').hidden && Date.now() - idle > 30000 && !document.hidden) rest(true); }, 1000);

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
let editing = false, tab = 'color', inst = null;
const TABS = { color: 'Color', wall: 'Fondo', pal: 'Pal', wid: 'Widgets', apps: 'Iconos', clock: 'Reloj', pan: 'Panel', mundo: 'Mundo' };
function editMode(o) { if (o) { if (cur) home(); editing = true; $('edit').hidden = false; paintEdit(); } else { editing = false; $('edit').hidden = true; } look(); tick(); }
const opt = (k, v, t, on) => '<button data-' + k + '="' + esc(v) + '" aria-pressed="' + !!on + '">' + t + '</button>';
const tog = (k, v, t, d, on) => '<button class="row' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-' + k + '="' + esc(v) + '"><span>' + t + (d ? '<small>' + d + '</small>' : '') + '</span><i class="sw"></i></button>';
const slid = (i, t, max, g) => '<label>' + t + '<input type="range" id="c' + i + '" data-ch="' + i + '" min="0" max="' + max + '" value="' + M().c[i] + '" style="--g:' + g + '"></label>';
const E = {
  color: () => { const c = M().c; return '<div class="cols">' + Object.keys(COL).map(n => { const p = PalBase.pal(COL[n]); return '<button data-col="' + n + '" aria-pressed="' + (String(COL[n]) === String(c)) + '" style="background:' + p.bg + ';color:' + p.ink + '">' + n + '</button>'; }).join('') + '</div><h2>O hazte el tuyo</h2>' + slid(0, 'Tono', 359, 'linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)') + slid(1, 'Intensidad', 100, 'linear-gradient(90deg,#888,hsl(' + c[0] + ',100%,45%))') + slid(2, 'Claridad', 92, 'linear-gradient(90deg,#000,hsl(' + c[0] + ',' + c[1] + '%,50%),#fff)'); },
  wall: () => '<div class="cols">' + Object.keys(WN).map(k => '<button class="w" data-wall="' + k + '" aria-pressed="' + (M().wall === k) + '">' + (WALL[k] ? '<svg viewBox="0 0 390 800" preserveAspectRatio="xMidYMid slice">' + WALL[k] + '</svg>' : '') + '<span>' + WN[k] + '</span></button>').join('') + '</div>',
  pal: () => '<div class="cols dos">' + [['simple', 'Simple'], ['pro', 'Avanzado']].map(k => '<button class="pk" data-pal="' + k[0] + '" aria-pressed="' + (S.pal.m === k[0]) + '">' + face('bien', k[0]) + '<span>' + k[1] + '</span></button>').join('') + '</div>' +
    (S.pal.m === 'pro' ? '<h2>Sus colores</h2><div class="cols dos">' + opt('palc', 'hielo', 'Hielo', S.pal.c === 'hielo') + opt('palc', 'mundo', 'Los del mundo', S.pal.c === 'mundo') + '</div>' : '') + (M().wid.includes('pal') ? '' : '<button class="big" data-wd="pal">Ponerlo en este mundo</button>'),
  wid: () => Object.keys(WID).map(k => tog('wd', k, WID[k].n, WID[k].d, M().wid.includes(k))).join(''),
  apps: () => { if (!inst) { inst = []; if (N) try { inst = JSON.parse(N.apps()); } catch (e) {} } const L = M().apps; return '<h2>Forma</h2><div class="cols">' + [['suave', 'Suave'], ['redondo', 'Redonda'], ['hoja', 'Hoja']].map(s => opt('shape', s[0], s[1], M().shape === s[0])).join('') + '</div><h2>Qué sale en el inicio (' + L.length + ' de 8)</h2>' + ['web', 'cloud', 'note', 'calc', 'time', 'torch', 'moon', 'apps', 'set'].map(k => tog('ap', k, APPS[k], '', L.includes(k))).join('') + inst.map(a => { const k = 'p:' + a.p + '|' + a.n; return tog('ap', k, esc(a.n), '', L.includes(k)); }).join(''); },
  clock: () => '<div class="cols">' + [['grande', 'Grande'], ['doble', 'Apilado'], ['letras', 'Con letras'], ['nada', 'Solo fecha']].map(c => opt('clk', c[0], c[1], M().clock === c[0])).join('') + '</div>',
  pan: () => '<p>Qué sale en el panel lateral, en todos los mundos.</p>' + [['vol', 'Volumen'], ['mundos', 'Cambiar de mundo'], ['info', 'Datos del móvil'], ['nots', 'Notificaciones']].map(c => tog('pn', c[0], c[1], '', S.pan[c[0]])).join(''),
  mundo: () => '<label>Nombre de este mundo<input type="text" id="wn" maxlength="14" value="' + esc(M().n) + '"></label>' + (S.worlds.length < 6 ? '<button class="big" data-wm="add">Crear otro mundo como este</button>' : '') + (S.worlds.length > 1 ? '<button class="big" data-wm="del">Borrar este mundo</button>' : '') + '<button class="big" data-wm="set">Ajustes de PalOS</button>'
};
function paintEdit() { $('et').innerHTML = Object.keys(TABS).map(k => '<button role="tab" data-tab="' + k + '" aria-selected="' + (k === tab) + '">' + TABS[k] + '</button>').join('') + '<button data-tab="ok">Listo</button>'; $('ec').innerHTML = E[tab](); }
$('et').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tab === 'ok') return editMode(false); const x = $('et').scrollLeft; tab = b.dataset.tab; paintEdit(); $('et').scrollLeft = x; $('ec').scrollTop = 0; look(); };
$('ec').oninput = e => { const t = e.target; if (t.dataset.ch) { M().c[+t.dataset.ch] = +t.value; PalBase.paint(M().c); } else if (t.id === 'wn') { M().n = t.value.trim() || 'Mundo'; look(); } save(); };
$('ec').onchange = e => { if (e.target.dataset.ch) { const y = $('ec').scrollTop; paintEdit(); $('ec').scrollTop = y; } };
$('ec').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset, m = M(), y = $('ec').scrollTop, flip = (L, k) => { const i = L.indexOf(k); if (i < 0) L.push(k); else L.splice(i, 1); };
  if (D.col) m.c = COL[D.col].slice(); else if (D.wall === 'foto') return $('pick').click(); else if (D.wall) m.wall = D.wall; else if (D.wd) flip(m.wid, D.wd); else if (D.pal) S.pal.m = D.pal; else if (D.palc) S.pal.c = D.palc; else if (D.shape) m.shape = D.shape; else if (D.clk) m.clock = D.clk; else if (D.pn) S.pan[D.pn] = !S.pan[D.pn];
  else if (D.ap) { if (m.apps.length >= 8 && !m.apps.includes(D.ap)) return toast('Caben 8. Quita uno antes'); flip(m.apps, D.ap); }
  else if (D.wm === 'add') { S.worlds.push(Object.assign(JSON.parse(JSON.stringify(m)), { n: 'Mundo ' + (S.worlds.length + 1), wall: m.wall === 'foto' ? 'olas' : m.wall })); S.w = S.worlds.length - 1; }
  else if (D.wm === 'del') { if (!b._ok) { b._ok = 1; b.textContent = 'Toca otra vez para borrarlo'; return; } delWorld(); }
  else if (D.wm === 'set') { editMode(false); return go('set'); }
  save(); look(); tick(); paintEdit(); $('ec').scrollTop = y;
};
function delWorld() { try { for (let i = S.w; i < S.worlds.length; i++) { const n = localStorage.getItem('palfoto' + (i + 1)); if (n) localStorage.setItem('palfoto' + i, n); else localStorage.removeItem('palfoto' + i); } } catch (e) {} S.worlds.splice(S.w, 1); S.w = Math.max(0, S.w - 1); }
$('pick').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
  im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); try { localStorage.setItem('palfoto' + S.w, c.toDataURL('image/jpeg', .72)); M().wall = 'foto'; save(); look(); if (editing) paintEdit(); } catch (x) { toast('La foto no cabe'); } };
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
    '<h2>Pantalla</h2>' + row('aod', 'Reposo siempre encendido', 'Hora y batería a los 30 segundos. Gasta más batería.', S.aod) +
    (N ? '<h2>Permisos</h2>' + row('over', 'Panel encima de otras apps', 'La pestaña sale en todas partes', st.overOk) + row('notok', 'Leer notificaciones', 'Para enseñarlas en el panel', st.notOk) + lnk('home', 'Launcher por defecto', 'Usa PalOS como pantalla de inicio', 'Elegir') + lnk('all', 'Ajustes de Android', 'Todo lo demás', 'Abrir') : '') + '<h2>PalOS 2.1</h2><p>Para el Armpal sin pantalla plegable.</p>'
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
  else if (s === 'side') S.left = !S.left; else if (s === 'y') S.y = S.y < 20 ? 34 : S.y < 45 ? 58 : 10; else if (s === 'aod') S.aod = !S.aod; else if (s === 'wrist') { const L = ['no', 'torch', 'panel', 'web']; S.wrist = L[(L.indexOf(S.wrist) + 1) % 4]; }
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
load(); look(); tick(); setX(0); dim(); if (N) { N.edge(S.left, S.y); if (!PANEL) { N.wrist(S.wrist); N.cloud('state', ''); } }
setInterval(() => { if (document.hidden) return; if (!PANEL || open) tick(); }, 1000);
setInterval(() => { if (cur === 'time' && $('sw')) $('sw').textContent = fmt(swMs()); }, 200);
window.addEventListener('resize', () => setX(open ? W() : 0));
}
