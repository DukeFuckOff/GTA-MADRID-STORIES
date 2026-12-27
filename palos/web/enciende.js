// Encender el Armpal: un brazo, la correa se abrocha, el móvil encaja y su pantalla pasa a ser la tuya.
// La raya de carga es de verdad: cada paso espera a que esa pieza de PalOS esté lista. Siempre con los colores de la marca.
PalBase.enciende = K => {
const { $, son, quieto, fin, pasos } = K; let T = [], e = null, tic = 0;
const cara = m => PalBase.muneco(m, 'armpal', PalBase.skin('auto', { t: 'armpal', c: PalBase.TEMA.armpal.cols[Object.keys(PalBase.TEMA.armpal.cols)[0]] }), { auto: true }), luego = (f, ms) => T.push(setTimeout(f, ms));
const dice = t => { const p = e && e.querySelector('.edi'); if (!p || p.textContent === t) return; p.textContent = t; p.classList.remove('pasa'); p.offsetWidth; p.classList.add('pasa'); };
const pon = m => { const p = e && e.querySelector('.epa'); if (p) p.innerHTML = cara(m); };
function acaba() {
  if (!e || e._f) return; e._f = 1; T.forEach(clearTimeout); T = []; clearInterval(tic); e.classList.add('abre'); const x = e; luego(fin, quieto() ? 0 : 330); luego(() => { if (x.parentNode) x.parentNode.removeChild(x); if (e === x) e = null; }, quieto() ? 420 : 820);
}
// se enseña cada paso un momento aunque ya esté; si uno se atasca, a los 9 segundos se entra igual
function carga() {
  if (!e || e._f) return; const L = pasos(), r = e.querySelector('.era i'), t0 = Date.now(); let i = 0, u = 0; const pinta = () => { r.style.transform = 'scaleX(' + i / L.length + ')'; if (L[i]) dice(L[i][0]); }; pinta();
  tic = setInterval(() => {
    const t = Date.now(); let ya = false; if (i < L.length) { try { ya = !!L[i][1](); } catch (x) {} if (t - u < 420 || !ya && t - t0 < 9000) return; u = t; i++; pinta(); if (i === L.length) { pon('feliz'); dice('Listo'); luego(() => pon('guiño'), 420); luego(acaba, 900); clearInterval(tic); } }
  }, 60);
}
function corre() {
  if (!e || e._c) return; e._c = 1; const q = quieto(); e.classList.add(q ? 'fija' : 'va'); dice('No va en el bolsillo'); if (q) { luego(carga, 700); return; }
  luego(() => dice('Va en tu brazo'), 1150); luego(son, 1500); luego(() => pon('bien'), 2350); luego(carga, 2700);
}
return () => {
  if (e) return; e = document.createElement('section'); e.id = 'enc'; e.className = 'fill'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'El Armpal se enciende');
  // el brazo es el mismo dibujo que el de la bienvenida
  e.innerHTML = '<div class="ees"><svg class="ebr" viewBox="0 0 640 360" aria-hidden="true"><g transform="translate(0 16) scale(5.300)"><path d="M-90 8L0 13L76 19C81 11 95 7 106 11c9 3 12 10 11 20-1 11-9 16-20 16-9 0-16-2-21-6L0 47L-90 53z"/><path class="eli" d="M82 20c2-9 10-15 16-13 5 2 3 8-3 11-4 2-8 3-13 2zM114 22h-13M116 30h-14M112 38h-11"/></g></svg>' +
    '<div class="eco"><i></i></div><div class="emo"><div class="epn"><div class="epa">' + cara('sueño') + '</div><b>Armpal</b><div class="era"><i></i></div></div></div></div><p class="edi" aria-live="polite"></p>';
  $('os').appendChild(e); const o = $('os'), k = Math.min((o.offsetWidth || 640) / 640, (o.offsetHeight || 360) / 360); e.querySelector('.ees').style.setProperty('--k', k.toFixed(3)); e.style.setProperty('--zz', (Math.max((o.offsetWidth || 640) / 232, (o.offsetHeight || 360) / 128) * 1.08).toFixed(3)); e.onclick = acaba;
  if (!document.hidden) return corre(); const v = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', v); corre(); }; document.addEventListener('visibilitychange', v); // detrás del bloqueo, espera a que lo quites
};
};
