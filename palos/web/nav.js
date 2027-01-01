// Rumbo: la barra y la portada del navegador. Las webs van en otra WebView,
// sin acceso a nada de PalOS; aquí solo llegan título, dirección y progreso.
{
const N = window.Nav || null, $ = id => document.getElementById(id), { ico, esc } = PalBase;
const Q = PalBase.brujula;
let world, F = {}, full = true, bus = null, iaOn = null, iaDe = 'Google';
let s = { tabs: [], cur: -1, prog: 100, blocked: 0, back: false, fwd: false, pc: false };
const DEF = [['Wikipedia', 'https://es.wikipedia.org'], ['YouTube', 'https://m.youtube.com'], ['El tiempo', 'https://www.aemet.es'], ['Noticias', 'https://www.rtve.es/noticias']];
// rosa de los vientos grabada, para todos los temas menos el clásico
function rosa() { let t = ''; for (let i = 0; i < 72; i++) t += '<path d="M0-96V-' + (i % 18 ? i % 6 ? 91 : 87 : 82) + '" transform="rotate(' + i * 5 + ')" style="stroke:var(--ink);stroke-width:' + (i % 18 ? .6 : 1.6) + ';opacity:' + (i % 6 ? .6 : 1) + '"/>'; return '<svg id="rosa" viewBox="-100 -100 200 200" aria-hidden="true">' + t + '<g transform="rotate(38)"><path d="M0-72L6 0H-6z" style="fill:var(--acc)"/><path d="M0 72L6 0H-6z" style="fill:none;stroke:var(--ink);stroke-width:.8"/></g><circle r="2.500" style="fill:var(--bg)"/></svg>'; }
function theme() { setTimeout(() => document.body.className = PalBase.clase(world.t) + (world.t === 'clasico' ? '' : ' lux') + (full ? '' : ' bar') + (bus ? ' res' : ''), 0); const S = PalBase.read(); world = S.worlds[S.w]; PalBase.paint(world); { const P = PalBase.raw(world.c, world.t), t = PalBase.tema(world.t), R = document.documentElement.style, U = S.ui || {}, Z = PalBase.luz(P, t, !!S.contra, U.r === false, false), X = PalBase.tonos(P, t, false); for (const k in Z) R.setProperty('--' + k, Z[k]); R.setProperty('--pa', X[0]); R.setProperty('--car', X[1]); } try { F = JSON.parse(localStorage.getItem('palnav') || '{}'); } catch (e) {} }
// cada mundo guarda sus propios favoritos
const favs = () => F[world.n] || DEF, setFavs = L => { F[world.n] = L; try { localStorage.setItem('palnav', JSON.stringify(F)); } catch (e) {} };
const host = u => String(u).replace(/^https?:\/\/(www\.|m\.)?/, '').split('/')[0], T = () => s.tabs[s.cur];
function expand(o) { full = o; document.body.className = PalBase.clase(world.t) + (world.t === 'clasico' ? '' : ' lux') + (o ? '' : ' bar'); if (N) N.expand(o); if (!o) $('q').blur(); draw(); }
function draw() {
  const t = T(), isF = t && favs().some(f => f[1] === t.u);
  $('bk').innerHTML = ico(full && !t && !bus ? 'home' : 'back'); $('bk').setAttribute('aria-label', full && !t && !bus ? 'Salir al inicio' : 'Atrás'); $('ad').firstChild.textContent = t ? (full ? 'Volver a ' : '') + host(t.u) : 'Rumbo';
  $('st').innerHTML = ico('star'); $('st').style.fill = ''; $('st').firstChild.style.fill = isF ? 'currentColor' : 'none'; $('st').disabled = !t; $('cnt').firstChild.textContent = s.tabs.length;
  $('pr').style.width = s.prog < 100 && t ? s.prog + '%' : 0; if (!full) return;
  document.body.classList.toggle('res', !!bus); if (bus) return pinta();
  const A = (t ? [['fwd', 'Adelante', s.fwd], ['re', 'Recargar', true], ['read', 'Solo leer', true]] : []).concat([['pc', 'Versión PC', true, s.pc], ['memo', 'Memoria', true, s.memo !== false], ['bin', 'Borrar rastro', true], ['home', 'Salir', true]]);
  $('mid').innerHTML = (s.tabs.length ? '' : (world.t === 'clasico' ? '<svg id="rosa" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" style="fill:var(--hi)"/><circle cx="100" cy="100" r="74" style="fill:var(--lo)"/><path d="M100 14v14M100 172v14M14 100h14M172 100h14" style="stroke:var(--ink);stroke-width:5;stroke-linecap:round"/><g transform="rotate(38 100 100)"><path d="M100 34l20 66H80z" style="fill:var(--ink)"/><path d="M100 166l20-66H80z" style="fill:var(--bg)"/></g><circle cx="100" cy="100" r="8" style="fill:var(--lo)"/></svg>' : rosa()) + '<h1>Rumbo</h1><p>¿A dónde vamos?</p>') +
    (s.tabs.length ? '<h2>Pestañas <small>' + s.tabs.length + '</small></h2><div id="tabs">' + s.tabs.map((x, i) => { const h = host(x.u), n = x.t || h, on = i === s.cur; return '<div class="tab' + (on ? ' on' : '') + '" style="--fh:' + PalBase.fichas.tinta(h) + '"><button class="g" data-t="' + i + '"' + (on ? ' aria-current="true"' : '') + '><i>' + esc(h[0] || '?').toUpperCase() + '</i><span><b>' + esc(n) + '</b><small>' + esc(n === h ? String(x.u).replace(/^https?:\/\/[^/]*\/?/, '') || 'Portada' : h) + '</small></span></button><button class="c" data-c="' + i + '" aria-label="Cerrar pestaña">' + ico('x') + '</button></div>'; }).join('') + '</div>' : '') +
    '<h2>Favoritos de ' + esc(world.n) + '</h2><div id="fav">' + favs().map((f, i) => '<button data-f="' + i + '"><i style="--fh:' + PalBase.fichas.tinta(f[0]) + '">' + esc(f[0][0] || '?').toUpperCase() + '</i><span>' + esc(f[0]) + '</span></button>').join('') + '</div>' +
    '<div id="act"' + (t ? '' : ' class="po"') + '>' + A.map(a => '<button data-a="' + a[0] + '"' + (a[2] ? '' : ' disabled style="opacity:.4"') + (a[3] ? ' class="on"' : '') + '>' + ico(a[0]) + a[1] + '</button>').join('') + '</div>' + (s.blocked ? '<p>' + s.blocked + ' rastreadores y anuncios parados en esta sesión.</p>' : '') + (N ? '' : '<p><small>Demo: aquí no se pueden abrir webs, en el móvil sí.</small></p>');
}
function toUrl(q) { q = q.trim(); if (/^https?:\/\//i.test(q)) return q; if (!/\s/.test(q) && /^[^\s/?#]+\.[a-z\u00e0-\u00ff]{2,}(:\d+)?([/?#].*)?$/i.test(q)) return 'https://' + q; return null; }
const ve = t => { t = t.trim(); if (!t) return; const u = toUrl(t); if (u) { bus = null; go(u); } else busca(t); };
function go(u) { $('q').value = ''; if (N) { N.go(u); expand(false); } else { s.tabs.push({ t: host(u), u }); s.cur = s.tabs.length - 1; draw(); } }
$('f').onsubmit = e => { e.preventDefault(); $('q').blur(); ve($('q').value); };
// ---- Brújula: cada fuente contesta cuando puede y la lista se va ordenando
function busca(q) {
  q = String(q).trim().slice(0, 200); if (!q) return; const fav = [].concat(favs()).map(f => ({ t: f[0], u: f[1] })); bus = { q, src: { dir: Q.directorio(q), fav }, esp: N ? ['rastro', 'wiki', 'abierto'] : [], mal: {}, pal: null, n: (busca.n = (busca.n || 0) + 1) };
  if (N) { if (iaOn == null) N.ia('state', ''); N.busca(q); } if (!full) expand(true); else draw(); $('q').value = q; $('mid').scrollTop = 0;
}
function hallado(o) { if (!bus || o.q !== bus.q) return; bus.esp = bus.esp.filter(f => f !== o.src); if (o.err) bus.mal[o.src] = o.err; else bus.src[o.src] = o.r; if (full) { const y = $('mid').scrollTop; draw(); $('mid').scrollTop = y; } }
const cita = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^[*-] /gm, '· ').replace(/\n+/g, '<br>').replace(/\[(\d)\]/g, (m, n) => bus.pal.L[n - 1] ? '<button class="ci" data-u="' + esc(bus.pal.L[n - 1].u) + '" aria-label="Fuente ' + n + '">' + n + '</button>' : '');
function pinta() {
  // cuando Pal ya ha leído la lista no se mueve: si no, los números de sus citas mentirían
  const L = bus.L = bus.pal ? bus.pal.L : Q.ordena(bus.q, bus.src), P = bus.pal, mal = Object.keys(bus.mal), F = Q.FTE;
  const pal = '<div id="pal">' + PalBase.muneco(P && P.id ? 'serio' : P && P.text ? 'feliz' : 'bien', PalBase.tema(world.t), PalBase.skin('auto', world), { auto: true }) + (P ? P.id ? '<p>Leyendo lo de arriba…</p>' : '<p>' + (P.text ? cita(P.text) : esc(P.err)) + '</p>' : !L.length ? '<p>' + (bus.esp.length ? 'Estoy mirando en varios sitios.' : 'Prueba con otras palabras.') + '</p>' : !N ? '<p>En el móvil, con la IA que elijas, te lo resumo yo.</p>' : iaOn ? '<button class="go" data-a="resume">Resúmemelo</button><small>Le mando a ' + esc(iaDe) + ' la búsqueda y los primeros resultados.</small>' : '<p>Ponme una IA en mi app y te lo resumo.</p>') + '</div>';
  $('mid').innerHTML = '<div id="res"><div id="li"><h1>Brújula</h1>' + (L.length ? '' : '<p>' + (bus.esp.length ? 'Buscando…' : 'No encuentro nada de «' + esc(bus.q) + '».') + '</p>' + (bus.esp.length ? '<div class="esq" aria-hidden="true"><i></i><i></i><i></i></div>' : '')) +
    L.map(r => '<button class="re" data-u="' + esc(r.u) + '"><i style="--fh:' + PalBase.fichas.tinta(Q.host(r.u)) + '">' + esc(Q.host(r.u)[0] || '?').toUpperCase() + '</i><small>' + esc(Q.host(r.u)) + ' <em>' + r.f.map(f => F[f]).join(' y ') + '</em></small><b>' + esc(r.t) + '</b>' + (r.d ? '<span>' + esc(r.d) + '</span>' : '') + '</button>').join('') +
    (bus.esp.length && L.length ? '<p>Falta por contestar: ' + bus.esp.map(f => F[f]).join(' y ') + '.</p>' : '') + (mal.length ? '<p>No contesta: ' + mal.map(f => F[f]).join(' y ') + '.</p>' : '') + (N ? '' : '<p><small>Demo: aquí solo mira el directorio propio. En el móvil suma la Wikipedia, un índice abierto y lo que hayas visitado.</small></p>') +
    '</div><div id="la">' + pal + '<h2>Buscar dentro de</h2><div class="ch">' + Q.DENTRO.map((d, i) => '<button data-d="' + i + '">' + d[0] + '</button>').join('') + '</div><h2>¿No está? Pregunta fuera</h2><div class="ch">' + Q.FUERA.map((d, i) => '<button data-o="' + i + '">' + d[0] + '</button>').join('') + '</div></div></div>';
}
function resume() { const L = bus.L.slice(0, 7), id = 'b' + bus.n; bus.pal = { id, L: bus.L }; N.ia('ask', JSON.stringify({ id, sys: 'Eres Pal, el asistente del buscador Brújula. Hablas claro y breve, y no te inventas nada.', turns: [{ r: 'yo', t: Q.encargo(bus.q, L) }] })); draw(); }
function ia(o) { if (o.on != null) { iaOn = o.on; iaDe = o.n || iaDe; } else if (bus && bus.pal && o.id === bus.pal.id) bus.pal = { L: bus.pal.L, text: o.text, err: o.err }; if (bus && full) draw(); }
function quit() { if (N) N.quit(); else parent.postMessage('cerrar', '*'); }
$('mid').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.u) go(D.u); else if (D.d) go(Q.DENTRO[+D.d][1] + encodeURIComponent(bus.q)); else if (D.o) go(Q.FUERA[+D.o][1] + encodeURIComponent(bus.q)); else if (D.a === 'resume') resume(); else if (D.a === 'memo') { s.memo = s.memo === false; if (N) N.memo(s.memo); draw(); }
  else if (D.f) { const f = favs()[+D.f]; go(f[1]); } else if (D.t) { s.cur = +D.t; if (N) { N.sel(s.cur); expand(false); } else draw(); }
  else if (D.c) { if (N) N.close(+D.c); else { s.tabs.splice(+D.c, 1); s.cur = Math.min(s.cur, s.tabs.length - 1); draw(); } }
  else if (D.a === 'home') quit(); else if (D.a === 'pc') { s.pc = !s.pc; if (N) N.desktop(s.pc); draw(); } else if (D.a === 'bin') { if (N) N.wipe(); s.tabs = []; s.cur = -1; bus = null; draw(); } else if (N) { N.act(D.a); expand(false); }
};
$('bk').onclick = () => { if (full && bus) { bus = null; $('q').value = ''; draw(); } else if (full && !T()) quit(); else if (full) { if (N) expand(false); } else if (s.back) N.act('back'); else expand(true); };
$('ad').onclick = () => { if (full) { if (T() && N) expand(false); else $('q').focus(); } else { bus = null; expand(true); $('q').value = T().u; $('q').focus(); $('q').select(); } };
$('cnt').onclick = () => { if (full && T() && N) expand(false); else expand(true); };
$('st').onclick = () => { const t = T(), L = favs().slice(), i = L.findIndex(f => f[1] === t.u); if (i >= 0) L.splice(i, 1); else L.push([(t.t || host(t.u)).slice(0, 24), t.u]); setFavs(L); draw(); };
window.NavUI = { state: o => { const was = s.tabs.length; s = o; if (was && !s.tabs.length && !full) expand(true); else draw(); }, back: () => $('bk').click(), theme: () => { theme(); draw(); }, expand, toUrl, busca, hallado, ia };
theme(); draw(); if (N) N.ready(); else if (/^#q(=|%3D)/.test(location.hash)) busca(decodeURIComponent(location.hash.slice(1)).slice(2)); else if (/^#https/.test(location.hash)) go(decodeURIComponent(location.hash.slice(1)));
}
