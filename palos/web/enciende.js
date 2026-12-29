// Encender el Armpal: pantalla negra y el logo, nada más. Mientras se ve, PalOS se prepara por detrás;
// se va en cuanto está todo listo, y si algo se atasca se entra igual a los 9 segundos.
PalBase.enciende = K => {
const { $, son, quieto, fin, listo } = K; let e = null, T = [], tic = 0;
const luego = (f, ms) => T.push(setTimeout(f, ms));
function acaba() {
  if (!e || e._f) return; e._f = 1; T.forEach(clearTimeout); T = []; clearInterval(tic); const x = e; x.classList.add('va');
  luego(fin, quieto() ? 0 : 260); luego(() => { if (x.parentNode) x.parentNode.removeChild(x); if (e === x) e = null; }, quieto() ? 40 : 520);
}
function corre() {
  if (!e || e._c) return; e._c = 1; e.classList.add('ve'); luego(son, 500); const t0 = Date.now();
  tic = setInterval(() => { const t = Date.now() - t0; let ya = false; if (t < 2200) return; try { ya = listo(); } catch (x) {} if (ya || t > 9000) acaba(); }, 80);
}
return () => {
  if (e) return; e = document.createElement('section'); e.id = 'enc'; e.className = 'fill'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'Armpal'); e.innerHTML = '<img src="logo.webp" alt="">'; $('os').appendChild(e); e.onclick = acaba;
  if (!document.hidden) return corre(); const v = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', v); corre(); }; document.addEventListener('visibilitychange', v); // detrás del bloqueo, espera a que lo quites
};
};
