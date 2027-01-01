// El taller: tiñe los relieves de materia.js con los colores del tema. Cada pieza se tiñe una vez por color y se guarda en memoria.
// Un relieve va en grises; `tintas` dice qué color toca en cada claridad: [[0, '#021'], [.5, '#6cf'], [1, '#fff']].
{
const hechas = {}, esperan = {}, pinc = document.createElement('canvas').getContext('2d'); let num = 0; const ids = {};
const rgb = c => { pinc.fillStyle = '#888'; pinc.fillStyle = c; const h = pinc.fillStyle; return h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)) : (h.match(/[\d.]+/g) || [128, 128, 128]).slice(0, 3).map(Number); };
const mezcla = (a, b, t) => { const x = rgb(a), y = rgb(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',') + ')'; };
function tabla(T) { const t = new Uint8ClampedArray(768); let k = 0; T = T.map(x => [x[0], rgb(x[1])]); for (let i = 0; i < 256; i++) { const l = i / 255; while (k < T.length - 2 && l > T[k + 1][0]) k++; const a = T[k], b = T[k + 1], p = Math.max(0, Math.min(1, (l - a[0]) / (b[0] - a[0] || 1))); for (let c = 0; c < 3; c++) t[i * 3 + c] = a[1][c] + (b[1][c] - a[1][c]) * p; } return t; }
// da la dirección de la pieza teñida; si aún no está, da '' y avisa con `f` cuando lo esté
function tinte(de, tintas, f, jpg) {
  const k = de + JSON.stringify(tintas); if (hechas[k]) return hechas[k]; if (f) (esperan[k] = esperan[k] || []).push(f); if (esperan[k] && esperan[k].va) return ''; (esperan[k] = esperan[k] || []).va = 1;
  const [g, n] = de.split('.'), i = new Image(); i.onload = () => {
    let u = i.src; if (tintas) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = i.naturalWidth; c.height = i.naturalHeight; x.drawImage(i, 0, 0); const I = x.getImageData(0, 0, c.width, c.height), D = I.data, t = tabla(tintas); for (let p = 0; p < D.length; p += 4) if (D[p + 3]) { const v = (D[p] * 77 + D[p + 1] * 151 + D[p + 2] * 28 >> 8) * 3; D[p] = t[v]; D[p + 1] = t[v + 1]; D[p + 2] = t[v + 2]; } x.putImageData(I, 0, 0); /* sin toBlob: con el fondo en marcha, Chrome lo deja para luego y no llega */ u = jpg ? c.toDataURL('image/jpeg', .92) : c.toDataURL(); }
    fin(u); };
  const fin = u => { hechas[k] = u; const L = esperan[k]; delete esperan[k]; L.forEach(f => f(u)); };
  i.onerror = () => { esperan[k] = []; }; i.src = PalBase.MATERIA[g][n]; return '';
}

// ---- el cuerpo de Pal: [material, tintas(K, auto)]; sin tintas se queda con sus colores de verdad
const suyo = K => [[0, mezcla(K.rb, '#05070c', .78)], [.36, K.rb], [.72, K.r], [1, mezcla(K.r, '#ffffff', .86)]];
const CUERPO = {
  armpal: ['fieltro', (K, a) => a ? [[0, mezcla(K.rb, '#04121c', .7)], [.5, mezcla(K.r, '#ffffff', .18)], [.84, '#ffffff'], [1, '#ffffff']] : suyo(K)],
  liquido: ['vidrio', (K, a) => { const r = a ? getComputedStyle(document.documentElement).getPropertyValue('--ag').trim() || K.r : K.r, b = a ? mezcla(r, '#00304f', .5) : K.rb; return [[0, mezcla(b, '#04121c', .6)], [.34, b], [.6, r], [.93, '#ffffff'], [1, '#ffffff']]; }],
  onix: ['piedra', (K, a) => a ? null : suyo(K)], neon: ['esmalte', (K, a) => a ? null : suyo(K)], cristal: ['porcelana', (K, a) => a ? null : suyo(K)], alba: ['luna', (K, a) => a ? null : suyo(K)], solar: ['lava', (K, a) => a ? null : suyo(K)],
  orbita: ['vinilo', K => suyo(K)], clasico: ['plastilina', K => suyo(K)], abismo: ['agua', K => [[0, mezcla(K.rb, '#021013', .7)], [.38, K.rb], [.62, K.r], [.86, mezcla(K.r, '#ffffff', .6)], [1, '#ffffff']]],
  cosmos: ['resina', K => [[0, '#0c0418'], [.3, mezcla(K.rb, '#1a0640', .5)], [.58, K.r], [.84, K.s], [1, '#ffffff']]],
  aurora: ['hielo', K => [[0, mezcla(K.rb, '#03121a', .7)], [.36, K.rb], [.62, K.r], [.84, mezcla(K.r, '#ffffff', .72)], [1, '#ffffff']]],
  nubes: ['algodon', (K, a) => a ? [[0, K.rb], [.45, K.s], [.8, '#ffffff'], [1, '#ffffff']] : suyo(K)]
};
const pone = u => '<image width="160" height="128" href="' + u + '" xlink:href="' + u + '"/>';
// `viejo`: el dibujo plano, que se ve hasta que el de verdad está listo
PalBase.cuerpo = (t, K, auto, viejo) => {
  const C = CUERPO[t]; if (!C || !PalBase.MATERIA) return viejo; const T = C[1](K, auto), k = C[0] + JSON.stringify(T), id = ids[k] || (ids[k] = ++num);
  const u = tinte('cuerpo.' + C[0], T, u => [].forEach.call(document.querySelectorAll('[data-cu="' + id + '"]'), g => { g.innerHTML = pone(u); })); return '<g data-cu="' + id + '">' + (u ? pone(u) : viejo) + '</g>';
};

// ---- los iconos: una lámina por juego, que cada icono enseña por su ventana
const JUEGO = { armpal: 'tela', liquido: 'leche' }, NUM = {}; if (PalBase.MATERIA && PalBase.MATERIA.claves) PalBase.MATERIA.claves.forEach((k, i) => { NUM[k] = i; });
const escala = (i1, a) => [[0, mezcla(i1, '#020a10', .8)], [.3, i1], [.6, a], [.97, '#ffffff'], [1, '#ffffff']], /* en Líquido el acento es oscuro para leerse sobre blanco: el agua coge el claro */ deTema = n => { const c = getComputedStyle(document.documentElement), v = n => c.getPropertyValue('--' + n).trim() || '#62c9f6'; return escala(v('i1'), v(/leche|marea/.test(n) ? 'ag' : 'acc')); };
function viste(p) { const n = JUEGO[p], T = deTema(n), k = JSON.stringify(T); if (viste[n] === k) return; viste[n] = k; const f = u => { if (viste[n] !== k) return; let e = document.getElementById('ta-' + n); if (!e) { e = document.createElement('style'); e.id = 'ta-' + n; document.head.appendChild(e); } (viste.ya = viste.ya || {})[p] = 1; e.textContent = '.a3-' + n + ',.t-' + p + ':not(.t-original) .vv-cr{background-image:url(' + u + ')!important}.a3-' + n + '>s{display:none}.a3-' + n + '>u{visibility:visible!important}'; }, u = tinte('icono.' + n, T, f); if (u) f(u); }
/* al cambiar de color o de juego */ PalBase.vestido = p => { Object.keys(JUEGO).forEach(q => { if (q === p || viste[JUEGO[q]] || document.body.classList.contains('t-' + q) && !document.body.classList.contains('t-original')) viste(q); }); };
const ventana = k => { const i = NUM[k]; return 'background-position:' + (i % 8 / 7 * 100).toFixed(3) + '% ' + ((i / 8 | 0) / 4 * 100) + '%'; };
if (PalBase.MATERIA && PalBase.MATERIA.claves) {
  const ico = PalBase.icono, let_ = PalBase.letra;
  PalBase.icono = (k, p) => { if (!JUEGO[p] || NUM[k] == null) return ico(k, p); viste(p); return '<var class="ic a3 a3-' + JUEGO[p] + ' i-' + k + '" style="' + ventana(k) + '">' + (viste.ya && viste.ya[p] ? k === 'caln' ? '<u>' + new Date().getDate() + '</u>' : '' : /* mientras se tiñe, el dibujo plano */ '<s>' + ico(k, p) + '</s>' + (k === 'caln' ? '<u>' + new Date().getDate() + '</u>' : '')) + '</var>'; };
  PalBase.letra = (n, p) => { if (!JUEGO[p]) return let_(n, p); viste(p); return '<var class="ic a3 a3-' + JUEGO[p] + ' web3" style="' + ventana('_') + '"><u>' + PalBase.esc((n[0] || '?').toUpperCase()) + '</u></var>'; };
  PalBase.base3 = p => JUEGO[p] ? '<var class="ic a3 a3-' + JUEGO[p] + '" style="' + ventana('_') + '"></var>' : '';
}

// ---- los fondos: el del inicio se entera por alMuro; en las muestras se cambia en su sitio
PalBase.muro = (n, id) => {
  if (!PalBase.MATERIA || !PalBase.MATERIA.muro) return ''; const w = id === 'w'; let T = deTema(n); if (/^[ht]/.test(id)) { const s = PalBase.vars(PalBase.TEMA[id.slice(1)] ? Object.keys(PalBase.TEMA[id.slice(1)].cols).map(k => PalBase.TEMA[id.slice(1)].cols[k])[0] : [198, 90, 68], id.slice(1)), v = k => (s.match(new RegExp('--' + k + ': ?([^;]+)')) || [0, '#62c9f6'])[1]; T = escala(v('i1'), v(n === 'marea' ? 'ag' : 'acc')); }
  const g = u => { const i = '<image x="-1" y="-1" width="642" height="362" preserveAspectRatio="xMidYMid slice" href="' + u + '" xlink:href="' + u + '"/>'; return w ? '<g class="mv" data-m="marea ' + (n === 'pliegues' ? 'tela' : 'agua') + '">' + i + '</g>' : i; }, k = n + id + JSON.stringify(T), q = ids[k] || (ids[k] = ++num);
  const u = tinte('muro.' + n, T, u => { if (w) { if (PalBase.alMuro) PalBase.alMuro(); } else [].forEach.call(document.querySelectorAll('[data-mu="' + q + '"]'), e => { e.innerHTML = g(u); }); }, 1); return w ? u && g(u) : '<g data-mu="' + q + '">' + (u ? g(u) : '') + '</g>';
};
}
