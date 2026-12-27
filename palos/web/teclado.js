// El teclado del Armpal. Se escribe con un dedo de la otra mano, así que las letras van juntas en un bloque pegado a ese lado
// (menos paseo) y el hueco que sobra enseña lo copiado. Se puede escribir tocando o arrastrando el dedo de letra en letra.
// Sirve igual para la demo y para Android (teclado.html). No guarda nada de lo que escribes.
{
const esc = PalBase.esc, llana = s => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');
const FILAS = { abc: ['qwertyuiop', 'asdfghjklñ', '⇧zxcvbnm⌫'], num: ['1234567890', '@#€_&-+()/', '≡*"\':;!?⌫'], mas: ['~`|·¡¿«»…^', '$£¥%°={}[]', '≡\\<>©®™⌫'] }, PAD = ['123', '456', '789', ',0⌫'];
const LARGO = { a: 'áàäâãª', e: 'éèëê€', i: 'íìïî', o: 'óòöôõº', u: 'úüùû', n: 'ñ', c: 'ç', s: 'ß$', y: 'ý', '.': '…,:;', ',': ';:', '?': '¿', '!': '¡', '-': '–—_', '"': '«»“”', "'": '‘’', '€': '$£¥', '0': 'º°' };
'1234567890'.split('').forEach((n, i) => { const l = 'qwertyuiop'[i]; LARGO[l] = (LARGO[l] || '') + n; });
const EMO = [0x1f602, 0x1f62d, 0x1f979, 0x1f64f, 0x1f525, 0x1f494, 0x1f940, 0x1f91d, 0x2764, 0x1f60d, 0x1f970, 0x1f618, 0x1f60a, 0x1f609, 0x1f605, 0x1f923, 0x1f642, 0x1f643, 0x1f914, 0x1f928, 0x1f610, 0x1f644, 0x1f62c, 0x1f634, 0x1f631, 0x1f633, 0x1f621, 0x1f60e, 0x1f973, 0x1f62e, 0x1f44d, 0x1f44e, 0x1f44f, 0x1f64c, 0x1f4aa, 0x270c, 0x1f918, 0x1f44b, 0x1f440, 0x1f9e0, 0x1f389, 0x1f381, 0x1f37b, 0x2615, 0x1f355, 0x26bd, 0x1f3b5, 0x1f4f7, 0x1f697, 0x2708, 0x1f3e0, 0x2600, 0x1f319, 0x2b50, 0x1f4af, 0x2705, 0x274c, 0x26a0, 0x1f4a1, 0x1f499];

// ---------------------------------------------------------------- palabras
let W = null; // [palabra, sin tildes], agrupadas por su primera letra
function dic() { if (W) return W; W = {}; PalBase.PALABRAS.split(' ').forEach((w, i) => { const z = llana(w); (W[z[0]] = W[z[0]] || []).push([w, z, i]); }); return W; }
const XY = {}; FILAS.abc.forEach((f, y) => f.split('').forEach((c, x) => { XY[c] = [x + (y === 2 ? .5 : 0), y]; })); // en teclas
const lejos = (a, b) => { const p = XY[a], q = XY[b]; return p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 9; };
// una letra de diferencia, y si es otra tecla, que esté al lado
function casi(a, b) { const d = a.length - b.length; if (Math.abs(d) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; if (!d) return a.slice(i + 1) === b.slice(i + 1) && lejos(a[i], b[i]) < 1.5 || a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); return d > 0 ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1); }
function sugiere(w) {
  const z = llana(w), D = dic(), L = D[z[0]] || [], R = []; if (!z) return R;
  L.forEach(x => { if (x[1] === z) R.push([x[0], x[2] - 1e6]); else if (x[1].indexOf(z) === 0) R.push([x[0], x[2] + (x[1].length - z.length) * 40]); });
  if (R.length < 3 && z.length > 2) { const V = {}; [z[0], z[1]].concat(Object.keys(XY).filter(c => lejos(c, z[0]) < 1.5)).forEach(c => { V[c] = 1; }); Object.keys(V).forEach(c => (D[c] || []).forEach(x => { if (x[1] !== z && casi(z, x[1])) R.push([x[0], x[2] + 30000]); })); }
  const S = {}; return R.sort((a, b) => a[1] - b[1]).map(x => x[0]).filter(x => !S[x] && (S[x] = 1)).slice(0, 3);
}
// tilde olvidada: «tambien» solo puede ser «también». Si existe sin tilde (solo, este, te), no se toca
function tilde(w) { if (w.length < 3 || /[áéíóúü]/i.test(w)) return null; const z = llana(w), L = (dic()[z[0]] || []).filter(x => x[1] === z); return L.length === 1 && L[0][0] !== w.toLowerCase() ? L[0][0] : null; }
const NP = 24, reparte = P => { let T = 0; const d = [0]; for (let i = 1; i < P.length; i++) d.push(T += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const R = []; let j = 1; for (let k = 0; k < NP; k++) { const t = T * k / (NP - 1); while (j < P.length - 1 && d[j] < t) j++; const a = d[j - 1] || 0, b = d[j] || 0, u = b > a ? Math.max(0, Math.min(1, (t - a) / (b - a))) : 0, p = P[Math.max(0, j - 1)], q = P[Math.min(j, P.length - 1)]; R.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } R.T = T; return R; };
// lo que has dibujado contra lo que se dibujaría con cada palabra. `P` va en teclas
function desliza(P) {
  if (P.length < 2) return []; const A = reparte(P), i = P[0], f = P[P.length - 1], cerca = (p, r) => Object.keys(XY).filter(c => /[a-zñ]/.test(c) && Math.hypot(XY[c][0] - p[0], XY[c][1] - p[1]) < r), F = {}, D = dic(), R = []; cerca(f, 1.35).forEach(c => { F[c] = 1; });
  cerca(i, 1.2).forEach(c => (D[c] || []).forEach(x => { const z = x[1]; if (z.length < 2 || !F[z[z.length - 1]]) return; if (!x[3]) { const q = []; for (let k = 0; k < z.length; k++) if (XY[z[k]] && z[k] !== z[k - 1]) q.push(XY[z[k]]); x[3] = q.length > 1 ? reparte(q) : 0; } const B = x[3]; if (!B || Math.abs(B.T - A.T) > 1.6 + A.T * .4) return;
    let s = 0; for (let k = 0; k < NP; k++) { const e = Math.hypot(A[k][0] - B[k][0], A[k][1] - B[k][1]); s += e * (k && k < NP - 1 ? 1 : 2.5); if (s > NP * 1.4) return; } R.push([x[0], s / NP + Math.log(x[2] + 8) * .035 + Math.abs(B.T - A.T) * .03]); }));
  return R.sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]);
}
PalBase.teclas = { sugiere, tilde, desliza, XY };

// ---------------------------------------------------------------- dibujo y dedo
// `o`: txt(s), borra(n), entra(), mueve(d), clips(), pega(i), son(k), vib(ms), lado(), cambia(), cierra(), loc(e)
PalBase.teclado = (el, o) => {
  const T = { antes: '', info: {} }; let pag = 'abc', may = 0, sug = [], ult = null, tilt = null, K = [];
  el.classList.add('kb'); el.innerHTML = '<div class="klado"></div><div class="kt"><div class="ks"></div><div class="kg"><svg class="kr" aria-hidden="true"><polyline/></svg></div></div>';
  const L = el.children[0], C = el.children[1], S = C.children[0], G = C.children[1], raya = G.firstChild.firstChild, ico = PalBase.ico;
  const KI = { '⌫': '<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>', '⇧': '<path d="M12 4l8 8h-4v7H8v-7H4z"/>', '↵': '<path d="M20 5v8H5M9 8.500L4.500 13 9 17.500"/>', baja: '<path d="M5 9l7 7 7-7"/>', lado: '<path d="M4 12h16M8 7l-5 5 5 5M16 7l5 5-5 5"/>', cara: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14.500q3.500 3 7 0M9 9.500v.5M15 9.500v.5"/>', pega: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6M9 15h4"/>' };
  const di = k => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + KI[k] + '</svg>', NOMK = { '⌫': 'Borrar', '⇧': 'Mayúsculas', '↵': 'Intro', ' ': 'Espacio', pag: 'Números y símbolos', emo: 'Emoticonos', '≡': 'Más símbolos' };
  const palabra = () => { const m = /[a-záéíóúüñ]+$/i.exec(T.antes); return m ? m[0] : ''; };
  const frase = () => !T.info.clave && !T.info.nomay && pag === 'abc' && /(^|[.!?…]\s+|\n)$/.test(T.antes);
  const M = c => may ? c.toUpperCase() : c;
  function pinta() {
    const pad = T.info.num, F = pad ? PAD : FILAS[pag === 'emo' ? 'abc' : pag], tk = (c, w, h) => '<b data-c="' + esc(c) + '" style="flex:' + w + '" class="' + (/^(⌫|⇧|pag|emo|≡|↵)$/.test(c) ? 'fn' : '') + (c === '⇧' && may ? ' on' + (may > 1 ? ' fijo' : '') : '') + '" role="button" aria-label="' + esc(NOMK[c] || c) + '">' + h + '</b>';
    
    [].slice.call(G.querySelectorAll('.kf, .ke')).forEach(x => G.removeChild(x));
    if (pag === 'emo') G.insertAdjacentHTML('beforeend', '<div class="ke">' + EMO.map(n => '<b data-c="' + String.fromCodePoint(n) + '" role="button">' + String.fromCodePoint(n) + (n < 0x3000 ? '\ufe0f' : '') + '</b>').join('') + '</div>');
    else G.insertAdjacentHTML('beforeend', F.map((f, y) => '<div class="kf">' + f.split('').map(c => tk(c, y === 2 && !pad && /[⌫⇧≡]/.test(c) ? 1.5 : 1, KI[c] ? di(c) : c === '≡' ? pag === 'num' ? '#+=' : '123' : esc(M(c)))).join('') + '</div>').join(''));
    if (!pad) G.insertAdjacentHTML('beforeend', '<div class="kf">' + tk('pag', 1.5, pag === 'abc' ? '123' : 'abc') + (T.info.clave ? '' : tk('emo', 1, di('cara'))) + tk(',', 1, ',') + tk(' ', 4, '<i></i>') + tk('.', 1, '.') + tk('↵', 1.5, T.info.ir ? ico('env') : di('↵')) + '</div>'); else G.lastChild.insertAdjacentHTML('beforeend', '');
    if (pad) { G.lastChild.insertAdjacentHTML('beforeend', tk('↵', 1, di('↵'))); }
    G.classList.toggle('pad', !!pad); K = [];
  }
  const mide = () => { if (K.length) return K; K = [].map.call(G.querySelectorAll('b[data-c]'), b => { let x = b.offsetLeft, y = b.offsetTop; return { b, c: b.dataset.c, x: x + b.offsetWidth / 2, y: y + b.offsetHeight / 2, w: b.offsetWidth, h: b.offsetHeight }; }); return K; };
  const origen = () => { let x = 0, y = 0, e = G; while (e && e !== el.offsetParent) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y }; };
  const en = (x, y) => { let m = null, d = 1e9; mide().forEach(k => { const a = Math.max(0, Math.abs(x - k.x) - k.w / 2), b = Math.max(0, Math.abs(y - k.y) - k.h / 2), e = a * a + b * b + ((x - k.x) * (x - k.x) + (y - k.y) * (y - k.y)) * .001; if (e < d) { d = e; m = k; } }); return m; };
  function lateral() {
    const c = T.info.clave ? [] : o.clips().slice(0, 3); L.innerHTML = '<div class="kc">' + (T.info.clave ? '<p>Contraseña: aquí no se sugiere ni se guarda nada.</p>' : c.length ? c.map(x => '<button data-pg="' + x.i + '">' + esc(x.t.slice(0, 60)) + '</button>').join('') : '<p>Lo que copies sale aquí.</p>') + '</div><div class="kn"><button data-op="lado" aria-label="Pasar el teclado al otro lado">' + di('lado') + '</button><button data-op="iz" aria-label="Cursor a la izquierda">' + ico('back') + '</button><button data-op="de" aria-label="Cursor a la derecha">' + ico('fwd') + '</button><button data-op="baja" aria-label="Esconder el teclado">' + di('baja') + '</button></div>';
  }
  function barra(L2) { sug = L2; S.innerHTML = sug.map((w, i) => '<button data-sg="' + i + '">' + esc(w) + '</button>').join('') || '<span></span>'; }
  const igual = (m, w) => m && m === m.toUpperCase() && m.length > 1 ? w.toUpperCase() : m && m[0] === m[0].toUpperCase() && m[0] !== m[0].toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w;
  function mira() { const w = T.info.clave || T.info.num ? '' : palabra(); barra(w ? sugiere(w).map(x => igual(w, x)) : []); const m = may; if (may < 2) may = frase() ? 1 : 0; if (m !== may) pinta(); }
  const mete = s => { o.txt(s); T.antes = (T.antes + s).slice(-80); }, quita = n => { o.borra(n); T.antes = T.antes.slice(0, Math.max(0, T.antes.length - n)); };
  function pulsa(c, sinTilde) {
    if (c === '⇧') { may = may ? may > 1 ? 0 : Date.now() - (pulsa.t || 0) < 350 ? 2 : 0 : 1; pulsa.t = Date.now(); return pinta(); } if (c === 'pag') { pag = pag === 'abc' ? 'num' : 'abc'; return pinta(); } if (c === '≡') { pag = pag === 'num' ? 'mas' : 'num'; return pinta(); } if (c === 'emo') { pag = 'emo'; return pinta(); }
    if (c === '⌫') { if (tilt && T.antes.slice(-tilt[1].length) === tilt[1]) { quita(tilt[1].length); mete(tilt[0]); tilt = null; return mira(); } tilt = null; const p = /[\ud800-\udbff][\udc00-\udfff]$/.test(T.antes) ? 2 : 1; quita(ult && T.antes.slice(-ult.length) === ult ? ult.length : p); ult = null; return mira(); }
    if (c === '↵') { ult = tilt = null; o.entra(); T.antes = ''; return mira(); }
    const w = T.info.clave ? '' : palabra(); tilt = null;
    if (/^[\s.,;:!?]$/.test(c) && w && !sinTilde && !ult) { const t = tilde(w); if (t) { const x = igual(w, t); quita(w.length); mete(x); tilt = [w + c, x + c]; } }
    if (c === ' ' && /\S $/.test(T.antes) && !/[.,;:!?] $/.test(T.antes) && !ult && !T.info.clave && Date.now() - (pulsa.e || 0) < 450) { quita(1); mete('. '); pulsa.e = 0; } else { if (ult && /^[.,;:!?)]$/.test(c) && / $/.test(T.antes)) { quita(1); mete(c + ' '); } else if (!(c === ' ' && ult && / $/.test(T.antes))) mete(M(c)); if (c === ' ') pulsa.e = Date.now(); }
    ult = null; if (may === 1) { may = 0; pinta(); } mira();
  }
  function elige(w, borra) { quita(borra); mete(w + ' '); ult = w + ' '; tilt = null; if (may === 1) { may = 0; pinta(); } mira(); }

  let D = null, rep = 0; const bur = document.createElement('div'); bur.className = 'kv'; bur.hidden = true; el.appendChild(bur);
  const globo = (k, L2, i) => { const g = origen(), e = { x: el.offsetLeft, y: el.offsetTop }; bur.innerHTML = L2.map((c, j) => '<span class="' + (j === i ? 'on' : '') + '">' + esc(M(c)) + '</span>').join(''); bur.hidden = false; const w = bur.offsetWidth; bur.style.left = Math.max(2, Math.min(el.offsetWidth - w - 2, g.x - e.x + k.x - (L2.length > 1 ? 22 : w / 2))) + 'px'; bur.style.top = g.y - e.y + k.y - k.h / 2 - 48 + 'px'; };
  const fin = () => { clearTimeout(rep); bur.hidden = true; if (D && D.k) D.k.b.classList.remove('ya'); };
  G.addEventListener('pointerdown', e => {
    if (e.cancelable) e.preventDefault(); if (pag === 'emo' && e.target.closest('.ke')) { D = { em: 1, y: o.loc(e).y, x: o.loc(e).x, s: G.querySelector('.ke').scrollTop, c: e.target.closest('b') && e.target.closest('b').dataset.c, id: e.pointerId }; G.setPointerCapture(e.pointerId); return; }
    if (D && D.k && !D.via) { const c = D.k.c; fin(); if (!D.hecho) pulsa(c); D = null; } // dos dedos deprisa: el primero ya cuenta
    const g = origen(), p = o.loc(e), x = p.x - g.x, y = p.y - g.y, k = en(x, y); if (!k) return; G.setPointerCapture(e.pointerId); D = { id: e.pointerId, k, x, y, P: [[x, y]], t: Date.now() }; k.b.classList.add('ya'); o.vib(6); o.son(k.c === '⌫' ? 'borra' : 'tecla'); clearTimeout(rep);
    if (!/^(⌫|⇧|pag|emo|≡|↵| )$/.test(k.c) && !T.info.clave) globo(k, [k.c]);
    if (k.c === '⌫') { D.hecho = 1; pulsa('⌫'); let n = 0; const r = () => { n++; if (n > 8) { const m = /\s*\S+\s*$/.exec(T.antes); if (m) quita(m[0].length); else quita(1); mira(); } else pulsa('⌫'); o.vib(4); rep = setTimeout(r, n > 8 ? 220 : 70); }; rep = setTimeout(r, 420); }
    else if (LARGO[k.c] && !T.info.num) rep = setTimeout(() => { D.op = LARGO[k.c].split(''); D.i = 0; D.x0 = D.x; globo(k, D.op, 0); o.vib(12); }, 330);
  });
  G.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) return; const g = origen(), p = o.loc(e); if (D.em) { const a = G.querySelector('.ke'); if (Math.abs(p.y - D.y) > 6) D.c = null; if (a && !D.c) a.scrollTop = D.s + D.y - p.y; return; } const x = p.x - g.x, y = p.y - g.y; D.x = x; D.y = y;
    if (D.op) { const i = Math.max(0, Math.min(D.op.length - 1, Math.round((x - D.x0) / 34))); if (i !== D.i) { D.i = i; globo(D.k, D.op, i); o.vib(4); } return; }
    if (D.k.c === ' ') { const n = Math.trunc((x - D.P[0][0]) / 13) - (D.n || 0); if (n) { D.n = (D.n || 0) + n; D.hecho = 1; o.mueve(n); T.antes = ''; ult = null; o.vib(3); } return; }
    if (D.hecho || pag !== 'abc' || T.info.clave || T.info.num || !/[a-zñ]/.test(D.k.c)) return;
    const u = D.P[D.P.length - 1]; if (Math.hypot(x - u[0], y - u[1]) < 5) return; D.P.push([x, y]); if (!D.via && Math.hypot(x - D.P[0][0], y - D.P[0][1]) > D.k.w * .8) { D.via = 1; clearTimeout(rep); bur.hidden = true; }
    if (D.via) { raya.setAttribute('points', D.P.slice(-60).map(q => q[0].toFixed(0) + ',' + q[1].toFixed(0)).join(' ')); }
  });
  const sube = e => {
    if (!D || e.pointerId !== D.id) return; const d = D; fin(); D = null; raya.setAttribute('points', ''); if (e.type === 'pointercancel') return; if (d.em) { if (d.c) { mete(d.c); o.son('tecla'); o.vib(6); } return; } if (d.hecho) { if (d.n) mira(); return; }
    if (d.op) { const c = M(d.op[d.i]); mete(c); ult = null; if (may === 1) { may = 0; pinta(); } return mira(); }
    if (d.via) { const q = mide().filter(k => k.c === 'q')[0], a = mide().filter(k => k.c === 'a')[0]; if (!q || !a) return; const R = desliza(d.P.map(p => [(p[0] - q.x) / (q.w + 4), (p[1] - q.y) / (a.y - q.y)])); if (!R.length) return; const m = may, w = x => m > 1 ? x.toUpperCase() : m ? x[0].toUpperCase() + x.slice(1) : x; if (/[^\s(¿¡«"'\/@#-]$/.test(T.antes)) mete(' '); elige(w(R[0]), 0); barra(R.slice(1, 4).map(w)); sug.via = 1; return; }
    pulsa(d.k.c);
  };
  G.addEventListener('pointerup', sube); G.addEventListener('pointercancel', sube);
  // el resto de botones no puede quitarle el foco al campo
  el.addEventListener('mousedown', e => e.preventDefault()); [S, L].forEach(x => x.addEventListener('pointerdown', e => e.preventDefault()));
  S.addEventListener('click', e => { const b = e.target.closest('[data-sg]'); if (!b) return; o.vib(6); o.son('tecla'); const w = sug[+b.dataset.sg]; elige(w, sug.via && ult ? ult.length : palabra().length); });
  L.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; o.vib(6); const D2 = b.dataset; if (D2.pg) { const t = o.pega(+D2.pg); if (t) { T.antes = (T.antes + t).slice(-80); mira(); } } else if (D2.op === 'lado') { o.cambia(); T.lado(); } else if (D2.op === 'baja') o.cierra(); else { o.mueve(D2.op === 'iz' ? -1 : 1); T.antes = ''; } });
  T.lado = () => { el.classList.toggle('izq', o.lado() === 'L'); K = []; };
  T.abre = (info, antes) => { T.info = info || {}; T.antes = antes || ''; pag = 'abc'; may = frase() ? 1 : 0; ult = tilt = null; T.lado(); pinta(); lateral(); barra([]); mira(); };
  T.pon = a => { if (a === T.antes || T.antes && a.slice(-T.antes.length) === T.antes) return; T.antes = a; ult = tilt = null; mira(); }; T.clips = lateral; T.pulsa = pulsa; T.mide = () => { K = []; };
  return T;
};
}
