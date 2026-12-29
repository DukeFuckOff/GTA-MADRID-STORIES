// Cielo, el tiempo que hace. Tú escribes el sitio: no se pide la ubicación. Al servicio solo le llega un punto redondeado.
// Lo último que se supo se guarda en el móvil (localStorage `palcie`) y no viaja en la copia de la nube.
PalBase.cielo = K => {
const { N, st, esc, two, ico, toast, pane, draw, vib, face, tick, SOLO, PANEL } = K;
let bruto = null, D = null, L = null, busca = false, espera = false, prueba = 0, fallo = '';
const CLASE = c => c === 0 ? 'sol' : c <= 2 ? 'claros' : c === 3 ? 'nubes' : c <= 48 ? 'niebla' : c <= 57 ? 'llovizna' : c <= 67 || c >= 80 && c <= 82 ? 'lluvia' : c <= 77 || c === 85 || c === 86 ? 'nieve' : 'tormenta';
const DICE = { sol: 'Despejado', claros: 'Nubes y claros', nubes: 'Nublado', niebla: 'Niebla', llovizna: 'Llovizna', lluvia: 'Lluvia', nieve: 'Nieve', tormenta: 'Tormenta' };
const num = x => typeof x === 'number' && isFinite(x), DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
// un dibujo por estado, con las tintas del tema
const NUBE = 'M19 52a11.500 11.500 0 0 1-1-23 15 15 0 0 1 28.500-2A12.700 12.700 0 0 1 45 52z', gota = (x, y) => 'M' + x + ' ' + y + 'l-3 8';
const astro = (n, x, y, r) => n ? '<path class="ca" d="M' + (x + r * .95) + ' ' + (y + r * .35) + 'A' + r + ' ' + r + ' 0 1 1 ' + (x - r * .3) + ' ' + (y - r * .95) + 'a' + r * .8 + ' ' + r * .8 + ' 0 0 0 ' + r * 1.25 + ' ' + r * 1.3 + 'z"/>' : '<circle class="ca" cx="' + x + '" cy="' + y + '" r="' + r * .72 + '"/><path class="cr" d="' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return 'M' + (x + c * r).toFixed(1) + ' ' + (y + s * r).toFixed(1) + 'L' + (x + c * r * 1.24).toFixed(1) + ' ' + (y + s * r * 1.24).toFixed(1); }).join('') + '"/>';
function dibujo(c, noche) {
  const k = CLASE(c), sube = k === 'nubes' ? '' : ' transform="translate(0 -9)"', nu = '<path class="cn" d="' + NUBE + '"' + sube + '/>';
  return '<svg class="cie" viewBox="0 0 64 64" role="img" aria-label="' + DICE[k] + '">' + (k === 'sol' ? astro(noche, 32, 32, noche ? 21 : 21) : k === 'claros' ? astro(noche, 43, 20, 14) + '<path class="cn" d="' + NUBE + '" transform="translate(-3 2)"/>' : k === 'niebla' ? '<path class="cg" d="M12 22h34M20 32h34M10 42h36M22 52h26"/>' : nu + (k === 'nubes' ? '' : k === 'nieve' ? '<path class="cp" d="M20 50v.1M32 50v.1M44 50v.1M26 59v.1M38 59v.1"/>' : k === 'tormenta' ? '<path class="ca" d="M35 38L23 53h8l-3 10 13-16h-8l4-9z"/>' : '<path class="cg" d="' + (k === 'llovizna' ? gota(26, 49) + gota(40, 49) : gota(21, 49) + gota(33, 49) + gota(45, 49)) + '"/>')) + '</svg>';
}
// ---- lo guardado. La pantalla de reposo es otra ventana y lee lo mismo
function lee() { let t = null; try { t = localStorage.getItem('palcie'); } catch (e) {} if (t === bruto) return D; bruto = t; try { D = JSON.parse(t); if (!D || !num(D.la) || !num(D.lo)) D = null; } catch (e) { D = null; } return D; }
function guarda(o) { D = o; try { bruto = o ? JSON.stringify(o) : null; if (o) localStorage.setItem('palcie', bruto); else localStorage.removeItem('palcie'); } catch (e) {} }
// de la respuesta se coge solo lo que se entiende; lo demás se tira
function limpia(j) {
  const H = j.hourly, A = j.daily, h = [], d = [], T = /^\d{4}-\d\d-\d\d/; if (!H || !A || !Array.isArray(H.time) || !Array.isArray(A.time)) return null;
  H.time.forEach((t, i) => { if (T.test(t) && num(H.temperature_2m[i]) && num(H.weather_code[i])) h.push([String(t).slice(0, 13), Math.round(H.temperature_2m[i]), num((H.precipitation_probability || [])[i]) ? H.precipitation_probability[i] : null, H.weather_code[i], (H.is_day || [])[i] === 0 ? 1 : 0, num((H.wind_speed_10m || [])[i]) ? Math.round(H.wind_speed_10m[i]) : null, num((H.apparent_temperature || [])[i]) ? Math.round(H.apparent_temperature[i]) : null]); });
  A.time.forEach((t, i) => { if (T.test(t) && num(A.temperature_2m_max[i]) && num(A.temperature_2m_min[i]) && num(A.weather_code[i])) d.push([String(t).slice(0, 10), A.weather_code[i], Math.round(A.temperature_2m_max[i]), Math.round(A.temperature_2m_min[i]), num((A.precipitation_probability_max || [])[i]) ? A.precipitation_probability_max[i] : null, String((A.sunrise || [])[i] || '').slice(11, 16), String((A.sunset || [])[i] || '').slice(11, 16)]); });
  return h.length && d.length ? { off: num(j.utc_offset_seconds) ? j.utc_offset_seconds : 0, h, d } : null;
}
// la hora de allí, que puede no ser la de aquí
const alli = o => new Date(Date.now() + o.off * 1000).toISOString();
function mira() { // lo que hay desde ahora: aunque los datos tengan horas, la hora que toca es la buena
  const o = lee(); if (!o || !o.h) return null; const k = alli(o).slice(0, 13), i = o.h.findIndex(x => x[0] === k); if (i < 0) return null; const d = o.d.findIndex(x => x[0] === k.slice(0, 10));
  return { n: o.n, a: o.h[i], h: o.h.slice(i, i + 24), d: d < 0 ? [] : o.d.slice(d), ej: o.ej, vieja: Date.now() - o.t };
}
const moja = c => /lluvia|llovizna|tormenta|nieve/.test(CLASE(c)), hora = x => +x[0].slice(11, 13), aLas = h => h === 1 ? 'a la 1' : 'a las ' + h;
// lo más útil, en una frase
function frase(v) {
  v = v || mira(); if (!v) return ''; const a = v.a, H = v.h.slice(1, 13);
  if (moja(a[3])) { const s = H.filter(x => !moja(x[3]) && (x[2] == null || x[2] < 40))[0], n = CLASE(a[3]) === 'nieve' ? 'nieve' : 'lluvia'; return s ? 'Hay ' + n + ' hasta eso de las ' + hora(s) : 'Hay ' + n + ' para rato'; }
  const l = H.filter(x => x[2] != null ? x[2] >= 50 : moja(x[3]))[0]; if (l) return 'Coge paraguas: ' + aLas(hora(l)) + ' puede llover';
  if (a[1] >= 34) return 'Calorazo. Bebe agua'; if (a[1] <= 4) return 'Hace un frío serio, abrígate';
  if (v.d.length > 1) { const x = v.d[1][2] - v.d[0][2]; if (x <= -5) return 'Mañana refresca: ' + -x + ' grados menos'; if (x >= 5) return 'Mañana hace más calor: ' + x + ' grados más'; }
  return 'Hoy no hace falta paraguas';
}
// ---- pedir
function ejemplo(o) { // en la demo no sale nada a internet
  const h = [], d = [], b = Date.now(), iso = i => new Date(b + i * 36e5).toISOString().slice(0, 13); for (let i = 0; i < 168; i++) { const t = iso(i), H = +t.slice(11), ll = i > 4 && i < 9; h.push([t, Math.round(14 + 6 * Math.sin((H - 9) / 24 * Math.PI * 2)), ll ? 70 : 10, ll ? 61 : H % 5 ? 1 : 0, H < 8 || H > 20 ? 1 : 0, 12, 13]); }
  for (let i = 0; i < 7; i++) d.push([iso(i * 24).slice(0, 10), [2, 61, 3, 0, 1, 95, 0][i], 20 - i % 3, 9 - i % 4, [70, 60, 20, 0, 5, 80, 0][i], '08:12', '18:04']); return { n: o.n, la: o.la, lo: o.lo, t: b, off: 0, ej: 1, h, d };
}
function pide(ya) { const o = lee(); if (!o || espera && Date.now() - prueba < 30000 || !ya && Date.now() - prueba < 6e5) return; prueba = Date.now(); espera = true; fallo = ''; if (N) { if (N.cielo) N.cielo('dame', o.la + ',' + o.lo); } else setTimeout(() => { espera = false; if (lee() !== o) return; guarda(ejemplo(o)); pinta(); }, 500); }
const pinta = () => { if (pane('cielo') && !busca) draw('cielo'); tick(); };
function llega(j) {
  if (j.op === 'busca') { L = j.err ? [] : (j.r && j.r.results || []).filter(x => x && num(x.latitude) && num(x.longitude) && x.name).slice(0, 6).map(x => ({ n: String(x.name).slice(0, 60), d: [x.admin1, x.country].filter(Boolean).join(', ').slice(0, 80), la: x.latitude, lo: x.longitude })); fallo = j.err || ''; lista(); return; }
  const o = lee(); espera = false; if (!o || j.a !== o.la + ',' + o.lo) return; // ya has cambiado de sitio
  if (j.err) { fallo = j.err; return pinta(); } let r = null; try { r = limpia(j.r); } catch (e) {} if (!r) { fallo = 'no se entiende'; return pinta(); }
  guarda({ n: o.n, la: o.la, lo: o.lo, t: Date.now(), off: r.off, h: r.h, d: r.d }); pinta();
}
const MUESTRA = [['Madrid', 'Comunidad de Madrid, España', 40.42, -3.7], ['Barcelona', 'Cataluña, España', 41.39, 2.16], ['Sevilla', 'Andalucía, España', 37.39, -5.99], ['Valencia', 'Comunidad Valenciana, España', 39.47, -.38]];
function lista() {
  const e = document.getElementById('cil'); if (!e) return;
  e.innerHTML = L == null ? '' : L.length ? L.map((x, i) => '<button class="row" data-z="ci:pon-' + i + '"><span><b>' + esc(x.n) + '</b><small>' + esc(x.d) + '</small></span></button>').join('') : '<p>' + (fallo ? fallo === 'sin red' ? 'No hay red.' : 'El servicio no contesta. Prueba en un rato.' : 'No encuentro ese sitio.') + '</p>';
}
function mirar() { const e = document.getElementById('ciq'), q = e ? e.value.trim() : ''; if (q.length < 2) { if (e) e.focus(); return; } e.blur(); if (N) { if (N.cielo) { L = null; document.getElementById('cil').innerHTML = '<p>Buscando…</p>'; N.cielo('busca', q.slice(0, 60)); } } else { L = MUESTRA.filter(x => x[0].toLowerCase().indexOf(q.toLowerCase()) === 0); if (!L.length) L = MUESTRA; L = L.map(x => ({ n: x[0], d: x[1], la: x[2], lo: x[3] })); fallo = ''; lista(); } }
document.addEventListener('keydown', e => { if (e.target.id === 'ciq' && e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); mirar(); } }, true);
// ---- la app
const FIRMA = () => '<p class="cif">Datos de <button data-z="ci:web">Open-Meteo.com</button> (CC BY 4.0). Solo se le manda el punto del mapa, redondeado.</p>';
// la curva de las próximas 24 horas
function curva(H) {
  const w = 58, T = H.map(x => x[1]), a = Math.min.apply(0, T), b = Math.max.apply(0, T), y = t => 30 - (b > a ? (t - a) / (b - a) : .5) * 22, P = H.map((x, i) => [i * w + w / 2, y(x[1])]);
  let d = 'M' + P[0][0] + ' ' + P[0][1]; for (let i = 1; i < P.length; i++) { const m = (P[i - 1][0] + P[i][0]) / 2; d += 'C' + m + ' ' + P[i - 1][1].toFixed(1) + ' ' + m + ' ' + P[i][1].toFixed(1) + ' ' + P[i][0] + ' ' + P[i][1].toFixed(1); }
  return '<div class="cih" tabindex="0" role="group" aria-label="Las próximas 24 horas"><div style="width:' + H.length * w + 'px"><svg width="' + H.length * w + '" height="38" aria-hidden="true"><path class="cg" d="' + d + '"/><circle class="ca" cx="' + P[0][0] + '" cy="' + P[0][1].toFixed(1) + '" r="5"/></svg><div class="cic">' + H.map((x, i) => '<span><em>' + (i ? hora(x) + ' h' : 'Ahora') + '</em>' + dibujo(x[3], x[4]) + '<b>' + x[1] + '°</b><small>' + (x[2] >= 20 ? x[2] + ' %' : '') + '</small></span>').join('') + '</div></div></div>';
}
// el paisaje de cuando aún no hay sitio, con las tintas del tema
const paisaje = () => '<svg viewBox="0 0 600 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="cpa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:.06"/></linearGradient><radialGradient id="cpb"><stop offset=".3" style="stop-color:#ffd76a"/><stop offset=".36" style="stop-color:#ffd76a;stop-opacity:.4"/><stop offset="1" style="stop-color:#ffd76a;stop-opacity:0"/></radialGradient></defs><path fill="url(#cpa)" d="M0 0h600v170H0z"/><circle cx="470" cy="52" r="70" fill="url(#cpb)"/><g class="cpn"><path d="M60 62a16 16 0 0 1 4-31 24 24 0 0 1 45-5 18 18 0 0 1 9 36z"/><path d="M330 46a11 11 0 0 1 2-22 17 17 0 0 1 32-3 13 13 0 0 1 6 25z"/></g><path style="fill:var(--acc);opacity:.4" d="M0 128q90-50 190-14t200-18 210 10v64H0z"/><path style="fill:var(--acc);opacity:.75" d="M0 150q120-36 260-8t340-20v48H0z"/></svg>';
function V() {
  const o = lee(), v = busca ? null : mira();
  if (busca || !o) return '<p>' + (o ? 'Escribe otro sitio.' : 'Escribe tu ciudad o tu pueblo. No hace falta dar la ubicación.') + '</p><div class="cib"><input id="ciq" class="in" type="text" maxlength="60" autocomplete="off" enterkeyhint="search" aria-label="Ciudad o pueblo" placeholder="Madrid, Vallecas, Getafe…"><button class="pil g" data-z="ci:busca">Buscar</button></div><div id="cil"></div>' + (o ? '<button class="pil" data-z="ci:deja">Seguir con ' + esc(o.n) + '</button>' : '<div class="ej cie-c">' + ['Madrid', 'Barcelona', 'Sevilla', 'Valencia', 'Bilbao', 'Málaga'].map(c => '<button data-z="ci:ir-' + c + '">' + c + '</button>').join('') + '</div><div class="vv-cl">' + paisaje() + face('bien', 'pro', 'cv') + '</div>') + FIRMA();
  if (!v) return '<div class="cit"><div><h2>' + esc(o.n) + '</h2><p>' + (espera ? 'Mirando el cielo…' : fallo === 'sin red' ? 'No hay red y lo que tenía ya es viejo.' : fallo ? 'El servicio no contesta. Prueba en un rato.' : 'Todavía no sé nada.') + '</p></div></div><button class="pil g" data-z="ci:ya">Volver a mirar</button><button class="pil" data-z="ci:otro">Otro sitio</button>' + FIRMA();
  const a = v.a, h = Math.floor(v.vieja / 36e5), mn = Math.min.apply(0, v.d.map(x => x[3])), mx = Math.max.apply(0, v.d.map(x => x[2])), z = Math.max(1, mx - mn);
  return '<div class="ciA"><div class="ci1"><div class="cit">' + dibujo(a[3], a[4]) + '<div><b class="cig">' + a[1] + '°</b></div><div class="cid"><strong>' + esc(v.n) + '</strong><span>' + DICE[CLASE(a[3])] + (a[6] != null && Math.abs(a[6] - a[1]) > 1 ? ', parecen ' + a[6] + '°' : '') + (a[5] != null ? '. Viento a ' + a[5] + ' km/h' : '') + '</span></div><button class="pil" data-z="ci:otro">Cambiar</button></div>' +
    '<div class="cip">' + face(moja(a[3]) ? 'serio' : a[1] >= 34 ? 'calor' : 'bien', null, 'ci') + '<p>' + esc(frase(v)) + (v.ej ? '. <small>Es un ejemplo</small>' : h >= 2 ? '. <small>Lo miré hace ' + h + ' horas</small>' : '') + '</p></div>' + curva(v.h) + '</div><div class="ci2">' +
    '<h2>Los próximos días</h2>' + v.d.map((x, i) => { const p = x[0].split('-'); return '<div class="cix"><b>' + (i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : DIA[new Date(+p[0], p[1] - 1, +p[2]).getDay()]) + '</b>' + dibujo(x[1], 0) + '<small>' + (x[4] >= 20 ? x[4] + ' %' : '') + '</small><span>' + x[3] + '°</span><i><u style="left:' + (x[3] - mn) / z * 100 + '%;right:' + (mx - x[2]) / z * 100 + '%"></u></i><span>' + x[2] + '°</span></div>'; }).join('') +
    (v.d.length && v.d[0][5] ? '<p>El sol sale a las ' + esc(v.d[0][5]) + ' y se pone a las ' + esc(v.d[0][6]) + '.</p>' : '') + FIRMA() + '</div></div>';
}
function click(x) {
  const i = x.indexOf('-'), k = i < 0 ? x : x.slice(0, i), n = +x.slice(i + 1); vib(8);
  if (k === 'busca') return mirar(); if (k === 'ir') { const e = document.getElementById('ciq'); if (e) { e.value = x.slice(3); mirar(); } return; } if (k === 'ya') { pide(true); return draw('cielo'); } if (k === 'deja') { busca = false; return draw('cielo'); } if (k === 'web') return K.web('https://open-meteo.com/');
  if (k === 'otro') { busca = true; L = null; draw('cielo'); const e = document.getElementById('ciq'); if (e) e.focus(); return; }
  if (k === 'pon' && L && L[n]) { const s = L[n]; busca = false; L = null; espera = false; guarda({ n: s.n, la: Math.round(s.la * 100) / 100, lo: Math.round(s.lo * 100) / 100 }); pide(true); draw('cielo'); tick(); }
}
// se refresca solo cada tres cuartos de hora, y nunca con la pantalla apagada
const cada = () => { const o = lee(); if (o && !SOLO && !PANEL && !document.hidden && st().net !== 'Sin red' && (!o.t || Date.now() - o.t > 27e5)) pide(); };
setInterval(cada, 60000); setTimeout(cada, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(cada, 1500); });
return { V, click, llega, dibujo, frase, mira, limpia, abre: () => { busca = false; L = null; const o = lee(); if (o && (!o.t || Date.now() - o.t > 9e5)) pide(true); },
  moja: () => { const v = mira(); return v && !v.ej && v.h.slice(0, 4).some(x => moja(x[3]) || x[2] >= 60) ? frase(v) : ''; },
  asoma: () => { const v = mira(); return v ? v.a[1] + '°, ' + DICE[CLASE(v.a[3])].toLowerCase() : 'El tiempo que hace'; },
  reposo: () => { const v = mira(); return v ? [v.a[1] + '°', DICE[CLASE(v.a[3])]] : null; },
  widget: (w, h) => { const v = mira(), o = lee(); if (!v) return (w > 3 && h > 1 ? '<span class="wci">' + dibujo(1, 0) + '</span>' : '') + '<small>Cielo</small><strong>' + (o ? '--°' : w < 3 ? 'Sitio' : 'Elige sitio') + '</strong>'; const a = v.a; if (w < 3 && h < 2) return '<small>Cielo</small><strong>' + a[1] + '°</strong>'; if (w < 4 && h > 1) return dibujo(a[3], a[4]) + '<strong>' + a[1] + '°</strong><small class="ex">' + DICE[CLASE(a[3])] + '</small>'; const c = '<span class="ciw">' + dibujo(a[3], a[4]) + '<strong>' + a[1] + '°</strong></span>'; if (h < 2) return (w > 3 ? '<small>' + esc(v.n) + '</small>' : '') + c; return '<small>' + esc(v.n) + '</small>' + c + (w > 4 ? '<span class="cih2">' + [3, 6, 9, 12].slice(0, w > 5 ? 4 : 3).map(i => v.h[i]).filter(Boolean).map(x => '<span>' + dibujo(x[3], x[4]) + '<b>' + x[1] + '°</b><small>' + hora(x) + ' h</small></span>').join('') + '</span>' : '<small class="ex">' + DICE[CLASE(a[3])] + '</small>'); }
};
};
