// Cristal líquido. Cada pieza lleva una lente a su medida: el borde dobla lo que hay detrás, como el canto de un vaso.
// Solo Chromium sabe doblar el fondo; en lo demás (y en móviles lentos) queda el cristal liso de index.html.
{
const puede = /Chrom(e|ium)\//.test(navigator.userAgent) && window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'blur(1px)'), hechas = {}; let caja = null, n = 0;
// mapa de la lente: rojo es cuánto se mueve en horizontal, verde en vertical; gris no mueve nada
function mapa(w, h, r, b) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), D = x.createImageData(w, h), d = D.data;
  for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
    const px = k + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r), ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.sqrt(ox * ox + oy * oy);
    const den = r - l - Math.min(Math.max(qx, qy), 0); let nx = 0, ny = 0; if (l > 0) { nx = ox / l; ny = oy / l; } else if (qx > qy) nx = 1; else ny = 1;
    const t = Math.max(0, Math.min(1, 1 - den / b)), m = t * t * t * .92 + t * .08; d[i] = 128 - 127 * m * nx * Math.sign(px); d[i + 1] = 128 - 127 * m * ny * Math.sign(py); d[i + 2] = 128; d[i + 3] = 255;
  }
  x.putImageData(D, 0, 0); return c.toDataURL();
}
function lente(w, h, r, z) {
  r = Math.min(r, w / 2, h / 2); const k = [w, h, r, z].join('_'); if (hechas[k]) return hechas[k]; const id = 'lt' + (++n), b = Math.max(7, Math.min(20, Math.min(w, h) * .3)), F = Math.round(b * 2.6);
  if (!caja) { caja = document.createElement('div'); caja.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; caja.setAttribute('aria-hidden', 'true'); document.body.appendChild(caja); }
  if (n > 60) { caja.innerHTML = ''; for (const q in hechas) delete hechas[q]; }
  caja.insertAdjacentHTML('beforeend', '<svg width="0" height="0"><filter id="' + id + '" x="0" y="0" width="' + w + '" height="' + h + '" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="' + mapa(w, h, r, b) + '" x="0" y="0" width="' + w + '" height="' + h + '" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="' + z + '" result="f"/><feDisplacementMap in="f" in2="m" scale="' + F + '" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
  return hechas[k] = 'url(#' + id + ')';
}
PalBase.vidrio = (els, apaga, z) => { if (!puede) return; [].forEach.call(els, e => { if (apaga) { if (e._lt) { e.style.backdropFilter = ''; e._lt = 0; } return; } const w = e.offsetWidth, h = e.offsetHeight; if (!w || !h || w > 700 || h > 700) return; const f = lente(w, h, parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, z || .7) + ' saturate(1.25)'; if (e._lt !== f) e.style.backdropFilter = e._lt = f; }); };
PalBase.vidrio.puede = puede;
}
