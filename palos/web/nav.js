// Rumbo: la barra y la portada del navegador. Las webs van en otra WebView,
// sin acceso a nada de PalOS; aquí solo llegan título, dirección y progreso.
{
const N = window.Nav || null, $ = id => document.getElementById(id), { ico, esc } = PalBase;
let world, F = {}, full = true;
let s = { tabs: [], cur: -1, prog: 100, blocked: 0, back: false, fwd: false, pc: false };
const DEF = [['Wikipedia', 'https://es.wikipedia.org'], ['YouTube', 'https://m.youtube.com'], ['El tiempo', 'https://www.aemet.es'], ['Noticias', 'https://www.rtve.es/noticias']];
// rosa de los vientos grabada, para todos los temas menos el clásico
function rosa() { let t = ''; for (let i = 0; i < 72; i++) t += '<path d="M0-96V-' + (i % 18 ? i % 6 ? 91 : 87 : 82) + '" transform="rotate(' + i * 5 + ')" style="stroke:var(--ink);stroke-width:' + (i % 18 ? .6 : 1.6) + ';opacity:' + (i % 6 ? .6 : 1) + '"/>'; return '<svg id="rosa" viewBox="-100 -100 200 200" aria-hidden="true">' + t + '<g transform="rotate(38)"><path d="M0-72L6 0H-6z" style="fill:var(--acc)"/><path d="M0 72L6 0H-6z" style="fill:none;stroke:var(--ink);stroke-width:.8"/></g><circle r="2.500" style="fill:var(--bg)"/></svg>'; }
function theme() { setTimeout(() => document.body.className = 't-' + world.t + (world.t === 'clasico' ? '' : ' lux') + (full ? '' : ' bar'), 0); const S = PalBase.read(); world = S.worlds[S.w]; PalBase.paint(world); try { F = JSON.parse(localStorage.getItem('palnav') || '{}'); } catch (e) {} }
// cada mundo guarda sus propios favoritos
const favs = () => F[world.n] || DEF, setFavs = L => { F[world.n] = L; try { localStorage.setItem('palnav', JSON.stringify(F)); } catch (e) {} };
const host = u => String(u).replace(/^https?:\/\/(www\.|m\.)?/, '').split('/')[0], T = () => s.tabs[s.cur];
function expand(o) { full = o; document.body.className = 't-' + world.t + (world.t === 'clasico' ? '' : ' lux') + (o ? '' : ' bar'); if (N) N.expand(o); if (!o) $('q').blur(); draw(); }
function draw() {
  const t = T(), isF = t && favs().some(f => f[1] === t.u);
  $('bk').innerHTML = ico(full && !t ? 'home' : 'back'); $('bk').setAttribute('aria-label', full && !t ? 'Salir al inicio' : 'Atrás'); $('ad').firstChild.textContent = t ? (full ? 'Volver a ' : '') + host(t.u) : 'Rumbo';
  $('st').innerHTML = ico('star'); $('st').style.fill = ''; $('st').firstChild.style.fill = isF ? 'currentColor' : 'none'; $('st').disabled = !t; $('cnt').firstChild.textContent = s.tabs.length;
  $('pr').style.width = s.prog < 100 && t ? s.prog + '%' : 0; if (!full) return;
  const A = [['fwd', 'Adelante', s.fwd], ['re', 'Recargar', !!t], ['read', 'Solo leer', !!t], ['pc', 'Versión PC', true, s.pc], ['bin', 'Borrar rastro', true], ['home', 'Salir', true]];
  $('mid').innerHTML = (s.tabs.length ? '' : (world.t === 'clasico' ? '<svg id="rosa" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" style="fill:var(--hi)"/><circle cx="100" cy="100" r="74" style="fill:var(--lo)"/><path d="M100 14v14M100 172v14M14 100h14M172 100h14" style="stroke:var(--ink);stroke-width:5;stroke-linecap:round"/><g transform="rotate(38 100 100)"><path d="M100 34l20 66H80z" style="fill:var(--ink)"/><path d="M100 166l20-66H80z" style="fill:var(--bg)"/></g><circle cx="100" cy="100" r="8" style="fill:var(--lo)"/></svg>' : rosa()) + '<h1>Rumbo</h1><p>¿A dónde vamos?</p>') +
    '<h2>Favoritos de ' + esc(world.n) + '</h2><div id="fav">' + favs().map((f, i) => '<button data-f="' + i + '"><i>' + esc(f[0][0] || '?').toUpperCase() + '</i><span>' + esc(f[0]) + '</span></button>').join('') + '</div>' +
    (s.tabs.length ? '<h2>Pestañas</h2>' + s.tabs.map((x, i) => '<div class="tab' + (i === s.cur ? ' on' : '') + '"><button class="g" data-t="' + i + '"><b>' + esc(x.t || host(x.u)) + '</b><small>' + esc(host(x.u)) + '</small></button><button class="c" data-c="' + i + '" aria-label="Cerrar pestaña">' + ico('x') + '</button></div>').join('') : '') +
    '<div id="act">' + A.map(a => '<button data-a="' + a[0] + '"' + (a[2] ? '' : ' disabled style="opacity:.4"') + (a[3] ? ' class="on"' : '') + '>' + ico(a[0]) + a[1] + '</button>').join('') + '</div>' + (s.blocked ? '<p>' + s.blocked + ' rastreadores y anuncios parados en esta sesión.</p>' : '') + (N ? '' : '<p><small>Demo: aquí no se pueden abrir webs, en el móvil sí.</small></p>');
}
function toUrl(q) { q = q.trim(); if (/^https?:\/\//i.test(q)) return q; if (!/\s/.test(q) && /^[^\s/?#]+\.[a-z\u00e0-\u00ff]{2,}(:\d+)?([/?#].*)?$/i.test(q)) return 'https://' + q; return 'https://duckduckgo.com/?q=' + encodeURIComponent(q); }
function go(u) { $('q').value = ''; if (N) { N.go(u); expand(false); } else { s.tabs.push({ t: host(u), u }); s.cur = s.tabs.length - 1; draw(); } }
$('f').onsubmit = e => { e.preventDefault(); if ($('q').value.trim()) go(toUrl($('q').value)); };
function quit() { if (N) N.quit(); else parent.postMessage('cerrar', '*'); }
$('mid').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.f) { const f = favs()[+D.f]; go(f[1]); } else if (D.t) { s.cur = +D.t; if (N) { N.sel(s.cur); expand(false); } else draw(); }
  else if (D.c) { if (N) N.close(+D.c); else { s.tabs.splice(+D.c, 1); s.cur = Math.min(s.cur, s.tabs.length - 1); draw(); } }
  else if (D.a === 'home') quit(); else if (D.a === 'pc') { s.pc = !s.pc; if (N) N.desktop(s.pc); draw(); } else if (D.a === 'bin') { if (N) N.wipe(); s.tabs = []; s.cur = -1; draw(); } else if (N) { N.act(D.a); expand(false); }
};
$('bk').onclick = () => { if (full && !T()) quit(); else if (full) { if (N) expand(false); } else if (s.back) N.act('back'); else expand(true); };
$('ad').onclick = () => { if (full) { if (T() && N) expand(false); else $('q').focus(); } else { expand(true); $('q').value = T().u; $('q').focus(); $('q').select(); } };
$('cnt').onclick = () => { if (full && T() && N) expand(false); else expand(true); };
$('st').onclick = () => { const t = T(), L = favs().slice(), i = L.findIndex(f => f[1] === t.u); if (i >= 0) L.splice(i, 1); else L.push([(t.t || host(t.u)).slice(0, 24), t.u]); setFavs(L); draw(); };
window.NavUI = { state: o => { const was = s.tabs.length; s = o; if (was && !s.tabs.length && !full) expand(true); else draw(); }, back: () => $('bk').click(), theme: () => { theme(); draw(); }, expand, toUrl };
theme(); draw(); if (N) N.ready(); else if (/^#https/.test(location.hash)) go(decodeURIComponent(location.hash.slice(1)));
}
