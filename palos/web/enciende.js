// Encender el Armpal: negro, se abren los ojos, se hace la luz y sale el logo. Abajo, Loxen, que es quien lo hace.
// La primera vez con una versión nueva ('v'), además PalOS y su número, que rueda desde el que había.
// Mientras, PalOS se prepara por detrás; se va cuando acaba y está todo listo, y si algo se atasca se entra a los 9 segundos.
PalBase.enciende = K => {
const { $, son, quieto, fin, listo } = K; let e = null, T = [], tic = 0, modo = '';
const luego = (f, ms) => T.push(setTimeout(f, ms));
const mide = () => { const o = $('os'); if (e) e.style.fontSize = Math.min(o.clientWidth / 64, o.clientHeight / 36) + 'px'; }; // 1em: 64 a lo ancho, 36 a lo alto
const antes = () => { try { return localStorage.palv || ''; } catch (x) { return ''; } };
const traza = (d, n, c) => '<path pathLength="100" style="animation-delay:' + n + 'ms"' + (c ? ' class="ce"' : '') + ' d="' + d + '"/>';
const loxen = n => '<svg class="lx" viewBox="0 0 130 24">' + traza('M3 3V20.7H15', n) + traza('M35 3A9 9 0 0 1 35 21A9 9 0 0 1 35 3', n + 90) + traza('M54 3L72 21', n + 180) + traza('M72 3L54 21', n + 330, 1) + traza('M100 3.3H87V20.7H100M87 12H98', n + 270) + traza('M113 21V4L127 20V3', n + 360) + '</svg>';
function rueda() { // cada cifra gira hasta la suya
  const v = K.VER, a = antes(), o = a !== v && a.replace(/\d/g, '0') === v.replace(/\d/g, '0') ? a : '' /* de 9.39 a 10.0 los puntos no caen igual: desde cero */; let n = 0;
  return v.split('').map((c, i) => {
    if (!/\d/.test(c)) return '<i>' + c + '</i>'; const d = o ? +o[i] : 0, L = []; let k = d; L.push(k); while (k !== +c && L.length < 11) { k = (k + 1) % 10; L.push(k); } if (L.length < 2) return '<i>' + c + '</i>';
    return '<i class="ru"><i>' + c + '</i><span style="transform:translateY(' + (quieto() ? -(L.length - 1) * 1.2 : 0) + 'em)" data-n="' + (L.length - 1) + '" data-d="' + 130 * n++ + '">' + L.map(x => '<i>' + x + '</i>').join('') + '</span></i>';
  }).join('');
}
function gira() { [].forEach.call(e.querySelectorAll('.ru span'), s => { s.style.transition = 'transform ' + (700 + s.dataset.n * 45) + 'ms cubic-bezier(.3,.05,.15,1) ' + s.dataset.d + 'ms'; s.style.transform = 'translateY(' + -s.dataset.n * 1.2 + 'em)'; }); }
function acaba() {
  if (!e || e._f) return; e._f = 1; T.forEach(clearTimeout); T = []; clearInterval(tic); window.removeEventListener('resize', mide); const x = e; x.classList.add('va');
  luego(fin, quieto() ? 0 : 260); luego(() => { if (x.parentNode) x.parentNode.removeChild(x); if (e === x) e = null; }, quieto() ? 40 : 520);
}
function corre() {
  if (!e || e._c) return; e._c = 1; mide(); const q = quieto(), v = modo === 'v'; e.classList.add(q ? 'fijo' : 've'); luego(son, q ? 200 : 700); if (v && !q) luego(gira, 3600);
  try { localStorage.palv = K.VER; } catch (x) {} const t0 = Date.now(), min = q ? 2200 : v ? 5600 : 3100;
  tic = setInterval(() => { const t = Date.now() - t0; let ya = false; if (t < min) return; try { ya = listo(); } catch (x) {} if (ya || t > 9000) acaba(); }, 80);
}
const f = m => {
  if (e) return; modo = m === 'v' ? 'v' : ''; e = document.createElement('section'); e.id = 'enc'; e.className = 'fill ' + (modo ? 'nv' : 'so'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'Armpal' + (modo ? ', PalOS ' + K.VER : '') + ', Loxen');
  e.innerHTML = '<div class="lo"><div class="wo"><span></span></div><div class="ic"><em></em><span></span><u></u><u></u></div></div>' + (modo ? '<div class="po"><span>' + 'PalOS'.split('').map((c, i) => '<i style="animation-delay:' + (3180 + i * 55) + 'ms">' + c + '</i>').join('') + '</span><span class="nu">' + rueda() + '</span></div>' : '') + loxen(modo ? 3900 : 1700);
  $('os').appendChild(e); mide(); window.addEventListener('resize', mide); e.onclick = acaba;
  if (!document.hidden) return corre(); const v = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', v); corre(); }; document.addEventListener('visibilitychange', v); // detrás del bloqueo, espera a que lo quites
};
f.nueva = () => { try { return localStorage.palv !== K.VER; } catch (x) { return false; } };
return f;
};
