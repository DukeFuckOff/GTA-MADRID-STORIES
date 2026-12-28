{
const $ = i => document.getElementById(i), T = THREE;
const h = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = $('esc'), lienzo = $('c');
const ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true });
ren.setClearColor(0x2a5d78); ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.outputEncoding = T.sRGBEncoding;
const mundo = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 5, 6000); cam.up.set(0, 0, 1);
mundo.add(new T.HemisphereLight(0xffffff, 0x5b7f92, .75));
const sol = new T.DirectionalLight(0xffffff, .65), luz2 = new T.DirectionalLight(0xbfe6ff, .3); mundo.add(sol, luz2);

let A = [], P = [], alto = [], sola = null, elegida = null, vista = null, listo = false;   // P: piezas; alto: caja de cada capa abierta del todo
const ve = CAPAS.map(() => true), fuera = new Set();                         // capas puestas y piezas quitadas a mano
const S = { sep: 1, abr: 180, giro: -.75, alt: .42, zoom: 1, dx: 0, dy: 0, c: new T.Vector3(0, 35, 0), d: 700 };
const M = { sep: 1, abr: 180, giro: -.75, alt: .42 };                        // a dónde va cada valor

const bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer;
function carga(d) {
  A = d.a;
  const G = d.s.map(s => {
    const q = new Uint16Array(bytes(s.p)), v = new Float32Array(q.length), g = new T.BufferGeometry();
    for (let i = 0; i < q.length; i++) v[i] = q[i] * s.e + s.o[i % 3];
    g.setAttribute('position', new T.BufferAttribute(v, 3));
    g.setIndex(new T.BufferAttribute(s.w === 2 ? new Uint16Array(bytes(s.i)) : new Uint32Array(bytes(s.i)), 1));
    g.computeVertexNormals(); g.computeBoundingBox(); return g;
  });
  P = d.b.map(b => {
    let k = CAPAS.findIndex(c => c.f.includes(b.f)); if (k < 0) k = 7;
    const m = new T.Mesh(G[b.s], new T.MeshStandardMaterial({ color: new T.Color(b.f === 'lamina_vidrio' ? '#24333d' : /^placa/.test(b.f) ? '#2f8fcb' : b.c || '#c9d3da').convertSRGBToLinear(), roughness: .55, metalness: .05, side: T.DoubleSide }));
    m.matrixAutoUpdate = false; mundo.add(m);
    const o = { ...b, k, d: d.s[b.s].d, malla: m, pose: b.m.map(x => { const t = { p: new T.Vector3(), q: new T.Quaternion(), e: new T.Vector3() }; new T.Matrix4().fromArray(x).decompose(t.p, t.q, t.e); return t; }) };
    m.userData = o; return o;
  });
  for (const o of P) for (let i = 1; i < o.pose.length; i++) if (o.pose[i].q.dot(o.pose[i - 1].q) < 0) { const q = o.pose[i].q; q.set(-q.x, -q.y, -q.z, -q.w); }
  // Cada capa va justo debajo de la anterior, con un hueco igual entre todas
  alto = CAPAS.map(() => ({ a: 1e9, b: -1e9, z: 0 }));
  coloca(180, 0);
  for (const o of P) { const b = new T.Box3().copy(o.malla.geometry.boundingBox).applyMatrix4(o.malla.matrix), c = alto[o.k]; c.a = Math.min(c.a, b.min.z); c.b = Math.max(c.b, b.max.z); }
  let z = 0; for (const c of alto) { if (c.b < c.a) continue; c.z = z - c.b; z = c.a + c.z - 22; }
  listo = true; $('carga').hidden = true; lista(); mide(); pinta();
}
const tp = new T.Vector3(), tq = new T.Quaternion(), te = new T.Vector3(1, 1, 1);
function coloca(abr, sep) {
  const u = abr / (A[1] - A[0]), i = Math.min(A.length - 2, Math.floor(u)), f = u - i;
  for (const o of P) {
    const a = o.pose[o.pose.length > 1 ? i : 0], b = o.pose[o.pose.length > 1 ? i + 1 : 0];
    tp.lerpVectors(a.p, b.p, f); T.Quaternion.slerp(a.q, b.q, tq, f); tp.z += alto[o.k].z * sep;
    o.malla.matrix.compose(tp, tq, te); o.malla.matrixWorldNeedsUpdate = true;
  }
}
const misma = (a, b) => a === b || (!!PIEZAS[a] && !!PIEZAS[b] && PIEZAS[a].t === PIEZAS[b].t);
const visible = o => sola ? misma(o.f, sola) : ve[o.k] && !fuera.has(o.f);
const caja = new T.Box3(), una = new T.Box3(), der = new T.Vector3(), arr = new T.Vector3(), fre = new T.Vector3(), v = new T.Vector3();
function encuadra(ya) {
  caja.makeEmpty(); for (const o of P) if (o.malla.visible) caja.union(una.copy(o.malla.geometry.boundingBox).applyMatrix4(o.malla.matrix));
  if (caja.isEmpty()) return;
  const c = caja.getCenter(new T.Vector3()), t = Math.tan(cam.fov * Math.PI / 360);
  fre.set(Math.cos(S.alt) * Math.sin(S.giro), -Math.cos(S.alt) * Math.cos(S.giro), Math.sin(S.alt)); der.set(Math.cos(S.giro), Math.sin(S.giro), 0); arr.crossVectors(fre, der);
  let d = 40; for (let i = 0; i < 8; i++) { v.set(i & 1 ? caja.max.x : caja.min.x, i & 2 ? caja.max.y : caja.min.y, i & 4 ? caja.max.z : caja.min.z).sub(c); d = Math.max(d, v.dot(fre) + Math.max(Math.abs(v.dot(arr)) / t * 1.28, Math.abs(v.dot(der)) / t / cam.aspect * 1.08)); }
  const k = ya || quieto ? 1 : .18; S.c.lerp(c, k); S.d += (d - S.d) * k; return Math.abs(d - S.d) > .3 || S.c.distanceTo(c) > .2;
}
let pend = 0; const pinta = () => { if (!pend) pend = requestAnimationFrame(cuadro); };
function cuadro() {
  pend = 0; if (!listo) return;
  let mas = false;
  for (const k in M) { const x = M[k] - S[k], lim = k === 'abr' ? .3 : .002; if (Math.abs(x) > lim && !quieto) { S[k] += x * .18; mas = true; } else S[k] = M[k]; }
  for (const o of P) {
    o.malla.visible = visible(o); const el = elegida ? misma(o.f, elegida) : vista === o.k, m = o.malla.material, tr = (!!elegida || vista !== null) && !el && !sola;
    m.emissive.setHex(el && elegida && !sola ? 0x0a6f9e : 0); if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; } m.opacity = tr ? .16 : 1;
  }
  coloca(S.abr, S.sep); if (encuadra(false)) mas = true;
  const d = S.d / S.zoom; cam.position.copy(S.c).addScaledVector(fre, d);
  cam.position.addScaledVector(der, -S.dx * d).addScaledVector(arr, -S.dy * d);
  cam.lookAt(v.copy(cam.position).sub(fre)); cam.updateMatrixWorld();
  sol.position.copy(fre).addScaledVector(arr, 1.2).addScaledVector(der, -.8); luz2.position.copy(fre).addScaledVector(der, 1.5);
  ren.render(mundo, cam); etiquetas(); if (mas) pinta();
}
// Nombre de cada capa junto a ella, solo cuando están separadas
const eti = CAPAS.map((c, k) => { const b = document.createElement('button'); b.textContent = c.n; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.onclick = () => capa(k); $('et').append(b); return b; });
function etiquetas() {
  const W = esc.clientWidth, H = esc.clientHeight; let ult = -1e9;
  const L = eti.map((b, k) => { const c = alto[k]; b.hidden = !(S.sep > .6 && ve[k] && !sola && !elegida && vista === null && W > 560 && H > 440 && P.some(o => o.k === k && o.malla.visible)); if (b.hidden) return null; v.set(0, 35, (c.a + c.b) / 2 + c.z * S.sep).project(cam); return { b, y: (1 - v.y) / 2 * H }; }).filter(Boolean).sort((a, b) => a.y - b.y);
  for (const l of L) { let y = Math.max(l.y - 14, ult + 31); ult = y; if (y < 42 || y > H - 96) { l.b.hidden = true; continue; } l.b.style.transform = `translate(${W - l.b.offsetWidth - 10}px, ${y}px)`; }
}
function mide() { const w = esc.clientWidth, a = esc.clientHeight; ren.setSize(w, a, false); cam.aspect = w / a; cam.updateProjectionMatrix(); if (listo) { encuadra(true); pinta(); } }
const ro = new ResizeObserver(mide); ro.observe(esc);

// Dedos y ratón
const dedos = new Map(); let movido = 0, pin = null;
lienzo.addEventListener('pointerdown', e => { lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) movido = 0; else movido = 99; pin = null; });
lienzo.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId); if (!a) return; const x = e.clientX - a[0], y = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); movido += Math.abs(x) + Math.abs(y);
  if (dedos.size === 1 && !e.shiftKey) { if (movido > 6) { M.giro = S.giro -= x * .008; M.alt = S.alt = Math.max(-1.5, Math.min(1.5, S.alt + y * .008)); } }
  else { const D = [...dedos.values()], H = lienzo.clientHeight, t = 2 * Math.tan(cam.fov * Math.PI / 360) / H / dedos.size; S.dx += x * t; S.dy -= y * t; if (D.length > 1) { const l = Math.hypot(D[0][0] - D[1][0], D[0][1] - D[1][1]); if (pin) zoom(l / pin); pin = l; } }
  pinta();
});
const zoom = f => { S.zoom = Math.max(.5, Math.min(12, S.zoom * f)); pinta(); };
const ray = new T.Raycaster(), pt = new T.Vector2();
lienzo.addEventListener('pointerup', e => {
  const era = dedos.size; dedos.delete(e.pointerId); pin = null; if (era > 1 || movido > 6 || !listo) return;
  const r = lienzo.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam);
  const V = P.filter(o => o.malla.visible).map(o => o.malla), t = [...(vista === null || elegida ? [] : ray.intersectObjects(V.filter(m => m.userData.k === vista))), ...ray.intersectObjects(V)]; if (t[0]) pieza(t[0].object.userData.f); else if (elegida || vista !== null) capas();
});
lienzo.addEventListener('pointercancel', e => { dedos.delete(e.pointerId); pin = null; });
lienzo.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015)); }, { passive: false });
lienzo.addEventListener('keydown', e => { const g = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (g) { M.giro += g[0]; M.alt = Math.max(-1.5, Math.min(1.5, M.alt + g[1])); } else if (e.key === '+') zoom(1.2); else if (e.key === '-') zoom(1 / 1.2); else return; e.preventDefault(); pinta(); });

// Lista de capas, piezas de una capa y ficha de una pieza
const info = f => { const o = P.find(p => p.f === f); return PIEZAS[f] || { t: o.t, e: 'm', q: o.x }; };
const cuantas = f => P.filter(p => p.f === f).length, EST = { v: 'Se vende suelta', m: 'Se fabrica a medida', n: 'Material estándar' };
function lista() {
  if (vista !== null) return capa(vista);
  $('cap').innerHTML = CAPAS.map((c, k) => `<div class="f${ve[k] ? '' : ' no'}"><button class="n" data-c="${k}">${h(c.n)}</button><button class="o" data-o="${k}" aria-pressed="${ve[k]}" aria-label="${ve[k] ? 'Quitar' : 'Poner'} ${h(c.n)}">${ve[k] ? 'Quitar' : 'Poner'}</button></div>`).join('') + '<p class="nota">Toca una capa o una pieza para ver qué es. Modelo a escala del diseño: todavía no hay nada fabricado. Precios vistos en buscadores en diciembre de 2026.</p>';
  $('quita').disabled = !ve.some(Boolean); $('pon').disabled = ve.every(Boolean) && !fuera.size;
}
function muestra(ficha) { $('cap').hidden = ficha; $('fic').hidden = !ficha; (ficha ? $('fic') : $('cap')).scrollTop = 0; pinta(); }
function capas() { vista = null; sola = elegida = null; S.dx = S.dy = 0; lista(); muestra(false); }
function capa(k) {
  vista = k; sola = elegida = null; const vis = new Set();
  const F = CAPAS[k].f.filter(f => P.some(p => p.f === f)).filter(f => { const t = info(f).t; return vis.has(t) ? false : vis.add(t); });
  $('fic').innerHTML = `<div class="b"><button data-v="capas">Todas las capas</button><button data-o="${k}">${ve[k] ? 'Quitar capa' : 'Poner capa'}</button></div><h2>${h(CAPAS[k].n)}</h2>` + F.map(f => `<div class="f${fuera.has(f) ? ' no' : ''}"><button class="n" data-p="${f}">${h(info(f).t)}<small>${EST[info(f).e]}</small></button></div>`).join('');
  muestra(true);
}
function pieza(f) {
  const i = info(f), o = P.find(p => p.f === f), n = cuantas(f), D = [...o.d].sort((a, b) => b - a).map(x => x.toFixed(1).replace('.', ',')).join(' × ');
  elegida = f; if (sola) sola = f;
  const fila = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : '', una = i.t.startsWith('Pantalla plegable') || i.t.startsWith('Bisagra') || i.t.startsWith('Cables');
  $('fic').innerHTML = `<div class="b"><button data-v="capas">Todas las capas</button></div><h2>${h(i.t)}</h2>${i.r ? `<p class="r">${h(i.r)}</p>` : ''}<p>${h(i.q)}</p><dl>${fila('Estado', EST[i.e])}${fila('Precio visto', i.p && h(i.p))}${fila('Dónde', i.d && h(i.d))}${una ? '' : fila('Lleva', n) + fila('Mide', D + ' mm')}</dl>${i.o ? `<p class="av">${h(i.o)}</p>` : ''}${i.u ? `<a href="${h(i.u)}" target="_blank" rel="noopener">Ver dónde se vende</a>` : ''}<div class="b"><button class="p" data-s="${f}">${sola ? 'Ver con las demás' : 'Ver sola'}</button><button data-q="${f}">${fuera.has(f) ? 'Ponerla' : 'Quitarla'}</button></div>`;
  muestra(true);
}
const alterna = k => { ve[k] = !ve[k]; if (ve[k]) for (const f of CAPAS[k].f) fuera.delete(f); };
$('pan').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !listo) return; const d = b.dataset;
  if (d.v) capas(); else if (d.o) { alterna(+d.o); lista(); pinta(); if (vista === null) $('cap').querySelector(`[data-o="${d.o}"]`).focus(); }
  else if (d.c) capa(+d.c); else if (d.p) { const k = CAPAS.findIndex(c => c.f.includes(d.p)); ve[k] = true; fuera.delete(d.p); pieza(d.p); }
  else if (d.s) { sola = sola ? null : d.s; S.zoom = 1; S.dx = S.dy = 0; pieza(d.s); }
  else if (d.q) { const mismas = P.filter(p => info(p.f).t === info(d.q).t).map(p => p.f), habia = fuera.has(d.q); mismas.forEach(f => habia ? fuera.delete(f) : fuera.add(f)); capas(); }
});
$('quita').onclick = () => { vista = null; sola = elegida = null; const k = S.alt >= 0 ? ve.indexOf(true) : ve.lastIndexOf(true); if (k >= 0) ve[k] = false; capas(); };
$('pon').onclick = () => { const abajo = S.alt < 0; let k = -1; ve.forEach((x, i) => { if (!x && (abajo ? k < 0 : true)) k = i; }); if (k >= 0) ve[k] = true; if (ve.every(Boolean)) fuera.clear(); capas(); };
$('sep').oninput = e => { M.sep = e.target.value / 100; if (M.sep) { M.abr = 180; $('abr').value = 180; } pinta(); };   // separado, siempre abierto
$('abr').oninput = e => { M.abr = +e.target.value; if (M.abr < 180) { M.sep = 0; $('sep').value = 0; } pinta(); };
$('vuelta').onclick = () => { M.alt = M.alt >= 0 ? -.6 : .42; pinta(); };
$('centra').onclick = () => { S.zoom = 1; S.dx = S.dy = 0; M.giro = -.75; M.alt = .42; pinta(); };
fetch('modelo.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(carga).catch(() => { $('carga').textContent = 'No se ha podido cargar el modelo. Recarga la página.'; });
}
