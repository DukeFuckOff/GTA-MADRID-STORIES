// PalOS v1. La misma interfaz corre en la web (demo) y dentro del launcher
// Android, que expone `window.Pal` con los datos y controles de verdad.
{
const N = window.Pal || null, PANEL = location.hash === '#panel';
const $ = id => document.getElementById(id), q = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const two = n => String(n).padStart(2, '0');
const P = {
  phone: '<path d="M6 3h3l2 5-2.5 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', msg: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  cam: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', music: '<circle cx="7" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M10 18V6l10-2v12"/>',
  time: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 7h6M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/>',
  note: '<path d="M5 3h9l5 5v13H5zM9 12h6M9 16h4"/>', torch: '<path d="M7 3h10v4l-3 4v10h-4V11L7 7zM12 14v2"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  apps: '<path d="M5 5h4v4H5zM15 5h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z"/>', set: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
  moon: '<path d="M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10z"/>', wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.500 13a10 10 0 0 1 13 0M9 16.500a5 5 0 0 1 6 0M12 20h.01"/>', bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>',
  vol: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9a5 5 0 0 1 0 6"/>', back: '<path d="M15 5l-7 7 7 7"/>'
};
const ico = k => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[k] + '</svg>';

// ------------------------------------------------------------ estado
const S = { c: 'volcan', left: false, y: 34, aod: true, notes: [], sw: { run: 0, acc: 0 }, seen: false };
function load() { try { Object.assign(S, JSON.parse(localStorage.getItem('palos1') || '{}')); } catch (e) {} }
function save() { try { localStorage.setItem('palos1', JSON.stringify(S)); } catch (e) {} if (N) N.edge(S.left, S.y); }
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
    $('st').textContent = st.net + ' · ' + st.bat + ' %'; $('clock').children[0].textContent = h + ':' + m; $('clock').children[1].textContent = day;
    put($('wid'), '<button data-go="panel"><small>Batería</small><strong>' + st.bat + ' %</strong><small>' + (st.chg ? 'Cargando' : st.temp + ' °C') + '</small></button>' +
      (swMs() ? '<button data-go="time"><small>Cronómetro</small><strong>' + fmt(swMs()) + '</strong><small>' + (S.sw.run ? 'En marcha' : 'En pausa') + '</small></button>' : '<button class="n" data-go="note"><small>Notas</small><strong>' + esc(S.notes.length ? S.notes[0].t || 'Nota vacía' : 'Toca para apuntar algo') + '</strong></button>'));
    q('#aod b').textContent = h + '\n' + m; q('#aod span').innerHTML = esc(day) + '<br>Batería ' + esc(bt) + '<br>' + esc(st.net) + (st.nots.length ? '<br>' + st.nots.length + (st.nots.length === 1 ? ' notificación' : ' notificaciones') : '');
    q('#aod div').style.transform = 'translate(' + d.getMinutes() % 5 * 6 + 'px,' + d.getMinutes() % 7 * 12 + 'px)'; // que no se queme la pantalla
  }
  if (open || PANEL) paintPanel(bt);
}
function paintPanel() {
  q('#bat i').style.width = st.bat + '%'; q('#bat b').textContent = st.bat + ' %'; q('#bat span').textContent = (st.chg ? 'Cargando' : st.bat <= 15 ? 'Toca cargar ya' : 'Batería') + ' · ' + st.temp + ' °C';
  put($('qk'), [['torch', 'Linterna', st.torch], ['wifi', 'WiFi', st.net === 'WiFi'], ['bt', 'Bluetooth', !!st.bt], ['moon', 'Reposo', false]].map(b => '<button data-q="' + b[0] + '" aria-label="' + b[1] + '"' + (b[2] ? ' class="on"' : '') + '>' + ico(b[0]) + '</button>').join(''));
  if (document.activeElement !== $('volr')) $('volr').value = st.vol;
  put($('info'), [['Red', sig()], ['Memoria en uso', st.ram], ['Espacio usado', st.disk], ['Pulso', 'Sin sensor'], ['Modelo', st.model]].map(r => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join(''));
  put($('nots'), !st.notOk ? '<p>PalOS necesita permiso para leerlas.</p><button class="big" data-q="notok">Dar permiso</button>' : (st.nots.length ? st.nots.map(n => '<div class="nt"><small>' + esc(n.a) + '</small><b>' + esc(n.t) + '</b>' + esc(n.x) + '</div>').join('') : '<p>Todo al día.</p>') + (st.demo ? '<p><small>Demo: notificaciones, memoria y modelo son de ejemplo.</small></p>' : ''));
}
function look() {
  document.documentElement.dataset.c = S.c; document.body.className = (PANEL ? 'panel ' : '') + (N ? '' : 'web ') + (S.left ? 'L' : '');
  $('grip').style.top = S.y + '%'; $('tip').style.top = 'calc(' + S.y + '% + 106px)'; $('tip').hidden = S.seen || PANEL;
  $('os').classList.toggle('rest', !$('aod').hidden);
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
  if (o) { tick(); $('scrim').hidden = false; if (!S.seen) { S.seen = true; save(); look(); } }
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
setInterval(() => { if (S.aod && !PANEL && !open && !lamp && $('aod').hidden && Date.now() - idle > 30000 && !document.hidden) rest(true); }, 1000);

// ------------------------------------------------------------ apps
const APPS = { time: 'Crono', calc: 'Calculadora', note: 'Notas', torch: 'Linterna', web: 'Navegador', apps: 'Apps', moon: 'Reposo', set: 'Ajustes', phone: 'Teléfono', msg: 'Mensajes', cam: 'Cámara', music: 'Música' };
const EXT = ['web', 'phone', 'msg', 'cam', 'music'], btn = k => '<button class="ap" data-go="' + k + '" aria-label="' + APPS[k] + '"><i>' + ico(k) + '</i><span>' + APPS[k] + '</span></button>';
$('grid').innerHTML = ['time', 'calc', 'note', 'torch', 'web', 'apps', 'moon', 'set'].map(btn).join('');
$('dock').innerHTML = ['phone', 'msg', 'cam', 'music'].map(k => btn(k).replace(/<span>.*<\/span>/, '')).join('');
$('back').innerHTML = ico('back');
let cur = null, edit = -1;
function go(k) {
  if (k === 'panel') return setOpen(true); if (k === 'moon') return rest(true); if (k === 'torch') return torch(!st.torch);
  if (EXT.includes(k)) { if (!N) toast(APPS[k] + ': en tu móvil abre la app de verdad'); else if (!N.launch(k)) toast('No hay app de ' + APPS[k].toLowerCase()); return; }
  cur = k; edit = -1; $('view').hidden = false; $('home').hidden = true; draw(); $('vb').scrollTop = 0;
}
function home() { if (edit >= 0) endNote(); cur = null; $('view').hidden = true; $('home').hidden = false; tick(); }
function back() { if (open) setOpen(false); else if (!$('aod').hidden) rest(false); else if (edit >= 0) { endNote(); draw(); } else if (cur) home(); }
$('back').onclick = back;
document.addEventListener('keydown', e => { if (e.key === 'Escape') back(); });
$('home').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };
function endNote() { if (S.notes[edit] && !S.notes[edit].t.trim()) S.notes.splice(edit, 1); edit = -1; save(); }
const row = (id, t, d, on) => '<button class="row' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-s="' + id + '"><span>' + t + '<small>' + d + '</small></span><i class="sw"></i></button>';
const lnk = (id, t, d, v) => '<button class="row" data-s="' + id + '"><span>' + t + '<small>' + d + '</small></span><em>' + v + '</em></button>';
const V = {
  time: () => '<div id="sw">' + fmt(swMs()) + '</div><button class="big" data-s="swgo">' + (S.sw.run ? 'Pausar' : swMs() ? 'Seguir' : 'Empezar') + '</button>' + (swMs() ? '<button class="big alt" data-s="sw0">Poner a cero</button>' : ''),
  note: () => edit >= 0 ? '<textarea id="ta" aria-label="Nota" placeholder="Escribe aquí">' + esc(S.notes[edit].t) + '</textarea><button class="big" data-s="nok">Listo</button><button class="big alt" data-s="ndel">Borrar nota</button>'
    : '<button class="big" data-s="nnew">Nueva nota</button>' + S.notes.map((n, i) => '<button class="row" data-n="' + i + '"><span>' + esc(n.t.slice(0, 90)) + '</span></button>').join(''),
  calc: () => '<div id="calc"><div id="cd"><small></small><b></b></div><div id="ck">' + ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', ',', '='].map(k => '<button data-k="' + k + '"' + (k === '=' ? ' class="e"' : '÷×−+'.includes(k) ? ' class="o"' : '') + '>' + k + '</button>').join('') + '</div></div>',
  apps: () => { if (!N) return '<p>En el Armpal aquí salen todas las apps que tengas instaladas en el móvil.</p>'; let L = []; try { L = JSON.parse(N.apps()); } catch (e) {} setTimeout(icons, 30); return '<div class="drawer">' + L.map(a => '<button class="ap" data-p="' + esc(a.p) + '"><i></i><span>' + esc(a.n) + '</span></button>').join('') + '</div>'; },
  set: () => '<h2>Color</h2><div class="cols">' + [['volcan', 'Rojo Volcán'], ['azul', 'Azul Oscuro'], ['menta', 'Verde Menta'], ['rosa', 'Rosa Pastel'], ['titanio', 'Titanio'], ['nebulosa', 'Morado Nebulosa']].map(c => '<button data-c="' + c[0] + '" aria-pressed="' + (S.c === c[0]) + '">' + c[1] + '</button>').join('') + '</div>' +
    '<h2>Panel lateral</h2>' + lnk('side', 'Lado de la pestaña', 'A la izquierda si eres zurdo', S.left ? 'Izquierda' : 'Derecha') + lnk('y', 'Altura de la pestaña', 'Toca para cambiarla', S.y < 20 ? 'Arriba' : S.y < 45 ? 'Centro' : 'Abajo') +
    '<h2>Pantalla</h2>' + row('aod', 'Reposo siempre encendido', 'Hora y batería a los 30 segundos. Gasta más batería.', S.aod) +
    (N ? '<h2>Permisos</h2>' + row('over', 'Panel encima de otras apps', 'La pestaña sale en todas partes', st.overOk) + row('notok', 'Leer notificaciones', 'Para enseñarlas en el panel', st.notOk) + lnk('home', 'Launcher por defecto', 'Usa PalOS como pantalla de inicio', 'Elegir') + lnk('all', 'Ajustes de Android', 'Todo lo demás', 'Abrir') : '') + '<h2>PalOS 1.0</h2><p>Para el Armpal sin pantalla plegable.</p>'
};
function draw() { if (!cur) return; q('#view h1').textContent = APPS[cur]; $('vb').innerHTML = V[cur](); if (cur === 'calc') calc(); }
let icoRun = 0;
function icons() { const L = [].slice.call(document.querySelectorAll('.drawer [data-p]')), run = ++icoRun; (function next() { const b = L.shift(); if (!b || run !== icoRun || cur !== 'apps') return; const u = N.icon(b.dataset.p); if (u) { const im = new Image(); im.alt = ''; im.src = u; b.firstChild.appendChild(im); } setTimeout(next, 0); })(); }
$('vb').oninput = e => { if (e.target.id === 'ta') { S.notes[edit].t = e.target.value; save(); } };
$('vb').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset, s = D.s;
  if (D.k) return calc(D.k); if (D.p) return N.open(D.p);
  if (D.c) S.c = D.c; else if (D.n) edit = +D.n;
  else if (s === 'swgo') { if (S.sw.run) S.sw = { run: 0, acc: swMs() }; else S.sw.run = Date.now(); } else if (s === 'sw0') S.sw = { run: 0, acc: 0 };
  else if (s === 'nnew') { S.notes.unshift({ t: '' }); edit = 0; } else if (s === 'nok') endNote(); else if (s === 'ndel') { S.notes.splice(edit, 1); edit = -1; }
  else if (s === 'side') S.left = !S.left; else if (s === 'y') S.y = S.y < 20 ? 34 : S.y < 45 ? 58 : 10; else if (s === 'aod') S.aod = !S.aod;
  else if (s) return N.settings(s);
  save(); look(); setX(0); dim(); draw(); if (s === 'nnew') $('ta').focus();
};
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
window.PalUI = { back, home: () => { if (open) setOpen(false); rest(false); home(); }, rest: () => { if (open) setOpen(false); rest(true); }, start: () => { load(); look(); tick(); begin(); }, drag: x => setX(x), drop, resume: () => { load(); idle = Date.now(); look(); dim(); tick(); if (cur === 'set') draw(); }, close: () => setOpen(false) };
load(); look(); tick(); setX(0); dim(); if (N) N.edge(S.left, S.y);
setInterval(() => { if (document.hidden) return; if (!PANEL || open) tick(); }, 1000);
setInterval(() => { if (cur === 'time' && $('sw')) $('sw').textContent = fmt(swMs()); }, 200);
window.addEventListener('resize', () => setX(open ? W() : 0));
}
