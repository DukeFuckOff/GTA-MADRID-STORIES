{
const $ = i => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
// id, nombre, material de Pal, fondo, acento
const TEMA = [['armpal', 'Armpal', 'Goma', '#ffffff', '#62c9f6'], ['liquido', 'Líquido', 'Cristal', '#dff2fd', '#0b6ba3'], ['onix', 'Ónix', 'Piedra', '#12100e', '#c6b08a'], ['orbita', 'Vector', 'Vinilo', '#101010', '#fa7043'], ['neon', 'Esmalte', 'Esmalte', '#103d2a', '#d9e4de'], ['cristal', 'Porcelana', 'Porcelana', '#e4e5e7', '#b02d10'], ['bunker', 'Búnker', 'Píxel', '#0a0f0b', '#88d68b'], ['clasico', 'Clásico', 'Papel', '#b22c18', '#fbd0b4']];
const ESCENA = [['Inicio', 'inicio', 'apps'], ['Escribir', 'nota', 'teclado'], ['Dos apps', 'musica', 'pal']];
const APPS = [['brz', 'Brazal', 'La seguridad. Repasa cerradura, parches, permisos y apps raras, y avisa de enlaces trampa.'], ['web', 'Rumbo', 'El navegador propio, con su buscador, Brújula.'], ['graba', 'Grabadora', 'Un botón, tu voz y ya. Se queda en tu móvil.'], ['tonos', 'Tonos', 'Veintiocho sonidos propios, hechos con el material de cada tema.'], ['time', 'Tiempo', 'Temporizador, cronómetro y la hora en otras ciudades.']];
$('es').innerHTML = ESCENA.map((e, i) => `<button data-e="${i}" aria-pressed="${!i}">${e[0]}</button>`).join('');
$('te').innerHTML = TEMA.map((t, i) => `<button data-t="${i}" aria-pressed="${!i}"><i style="background:${t[4]};border-color:${t[3]}"></i>${t[1]}</button>`).join('');
$('pl').innerHTML = TEMA.map(t => `<figure><img src="img/m_${t[0]}.webp" alt="" width="600" height="520" loading="lazy"><b>${t[2]}</b><span>${t[1]}</span></figure>`).join('');
$('car').innerHTML = APPS.map(a => `<figure><img src="img/g_${a[0]}.webp" alt="${a[1]} en PalOS" width="1280" height="720" loading="lazy"><b>${a[1]}</b><p>${a[2]}</p></figure>`).join('');
const pasa = n => $('car').scrollBy({ left: n * ($('car').firstChild.offsetWidth + 20), behavior: quieto ? 'auto' : 'smooth' });
$('an').onclick = () => pasa(-1); $('si').onclick = () => pasa(1); $('car').onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); pasa(e.key === 'ArrowLeft' ? -1 : 1); } };
const marca = (cont, b) => [...cont.children].forEach(x => x.setAttribute('aria-pressed', x === b));

// ---- PalOS dentro de la página: se dibuja a su tamaño y se encoge entero
let fr = null;
const encaja = () => { if (!fr) return; const w = $('pan').clientWidth, h = $('pan').clientHeight, k = document.body.classList.contains('todo') ? w > h ? Math.max(1, Math.min(w / 640, h / 360)) : 1 : w / 640; fr.style.width = w / k + 'px'; fr.style.height = h / k + 'px'; fr.style.transform = `scale(${k})`; };
$('on').onclick = () => { fr = document.createElement('iframe'); fr.src = 'palos/index.html'; fr.title = 'PalOS'; $('pan').replaceChildren(fr); $('gr').hidden = false; encaja(); fr.focus(); };
const todo = v => { document.body.classList.toggle('todo', v); $('ce').hidden = !v; encaja(); (v ? $('ce') : $('gr')).focus(); };
$('gr').onclick = () => todo(true); $('ce').onclick = () => todo(false); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ce').hidden) todo(false); }); const rp = new ResizeObserver(encaja); rp.observe($('pan'));

// ---- el modelo
async function monta() {
  const T = THREE, cv = $('c3'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }), E = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 60);
  R.outputEncoding = T.sRGBEncoding; R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const col = h => new T.Color(h).convertSRGBToLinear(), mat = (h, r, m) => new T.MeshStandardMaterial({ color: col(h), roughness: r, metalness: m || 0, side: T.DoubleSide });
  { // un estudio: caja clara con dos paneles de luz
    const s = new T.Scene(), caja = (c, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c, c, c), side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); };
    caja(.4, 0, 0, 0, 20, 20, 20); caja(2.1, -3, 9, 2, 8, .1, 8); caja(1.15, -9, 3, -4, .1, 7, 5); caja(.18, 0, -9.5, 0, 19, .1, 19);
    const g = new T.PMREMGenerator(R); E.environment = g.fromScene(s, .03).texture; g.dispose();
  }
  const sol = new T.DirectionalLight(0xffffff, .42); sol.position.set(-3, 6, 3); E.add(sol);
  const M = { cuerpo: mat('#fbfdff', .32), negro: mat('#0a1118', .16), lente: mat('#0a1118', .08, .4), correa: mat('#ffffff', .6), cinta: mat('#1f9fdb', .55), cierre: mat('#0d1b26', .4), brazo: null };
  const DE = { Union3: 'cuerpo', Union3T: 'cuerpo', Part5: 'negro', Part8: 'negro', Part9: 'negro', Union1: 'correa', Union2: 'correa', Part1: 'cierre', Part4: 'cierre' };
  const J = await (await fetch('modelo.json')).json();
  const mundo = new T.Group(), movil = new T.Group(), tapa = new T.Group(), abajo = new T.Group(); E.add(mundo); mundo.add(movil); movil.position.set(.36, .28, 0); movil.add(tapa, abajo); abajo.position.set(.125, -.3, 0);
  for (const k in J) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(J[k].p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(J[k].n, 3));
    const m = new T.Mesh(g, M[DE[k] || 'cinta']); m.userData.toca = 1; if (k === 'Union2' || k === 'Part4') { g.translate(-.125, .3, 0); abajo.add(m); } else (J[k].tapa ? tapa : movil).add(m);
  }
  const eje = new T.Mesh(new T.CylinderGeometry(.034, .034, 1.56, 24), M.cuerpo); eje.rotation.x = Math.PI / 2; eje.position.set(.006, -.042, 0); movil.add(eje);
  // pantallas: ancho, alto, centro, hacia arriba, hacia fuera. A lo ancho siempre van por z
  const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), neg = v => v.clone().negate();
  const pantalla = (pa, w, h, c, up, no) => {
    const r = .03, a = w / 2, b = h / 2, s = new T.Shape(); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new T.ShapeGeometry(s, 8), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x0a1118 })); m.applyMatrix4(new T.Matrix4().makeBasis(Z, up, no).setPosition(c[0], c[1], c[2])); m.userData.toca = 1; pa.add(m); return m;
  };
  const P = { ab: pantalla(movil, 1.505, .624, [-.3635, .0035, -.006], X, Y), ar: pantalla(tapa, 1.505, .632, [.2985, .0115, -.0055], X, Y), fu: pantalla(tapa, 1.49, .53, [.306, -.0675, .0035], neg(X), neg(Y)) };
  // cristal de las cámaras: el modelo trae el hueco, no la lente
  [[.629, .3795, .046, -1], [.629, .5295, .046, -1], [.629, .6795, .046, -1], [.657, .154, .011, 1]].forEach(l => { const m = new T.Mesh(new T.CircleGeometry(l[2], 40), M.lente); m.rotation.x = l[3] * -Math.PI / 2; m.position.set(l[0], l[3] < 0 ? -.0912 : .0198, l[1]); tapa.add(m); });
  // el brazo se desvanece por los dos lados: aquí importa lo que lleva puesto
  const br = (() => { const g = new T.CylinderGeometry(1, 1, 4.6, 72, 40, true); g.rotateX(Math.PI / 2); const p = g.attributes.position, al = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = 1 - .13 * (z + 2.3) / 4.6 * (1 + .25 * z); p.setXYZ(i, p.getX(i) * .425 * k, p.getY(i) * .228 * k, z); const f = Math.max(0, Math.min(1, (2.0 - Math.abs(z)) / 1.0)); al.set([1, 1, 1, f * f * (3 - 2 * f)], i * 4); } g.setAttribute('color', new T.BufferAttribute(al, 4)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: col('#a9dcf7'), roughness: .75, vertexColors: true, transparent: true, side: T.FrontSide })); m.position.set(-.357, -.362, 0); movil.add(m); return m; })();
  { // sombra en el suelo
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(8,60,95,.42)'); g.addColorStop(.5, 'rgba(8,60,95,.16)'); g.addColorStop(1, 'rgba(8,60,95,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const m = new T.Mesh(new T.PlaneGeometry(1.9, 2.7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -.56; mundo.add(m);
  }
  // ---- estado y animación
  const V = { ab: quieto ? 140 : 0, abD: 140, yaw: quieto ? -.42 : -.95, yawD: -.42, pit: .42, pitD: .42, co: 0, coD: 0, ve: 1 }; let te = 0, es = 0, sucio = true, piezas = false, dado = false;
  const TX = {}, tex = n => TX[n] || (TX[n] = new Promise((ok, no) => new T.TextureLoader().load('img/' + n + '.webp', t => { t.encoding = T.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); ok(t); }, undefined, no)));
  let vez = 0; const viste = async () => { const n = ++vez, t = TEMA[te][0], L = await Promise.all([ESCENA[es][1], ESCENA[es][2], 'fuera'].map(k => tex(t + '_' + k))); if (n !== vez) return; [P.ar, P.ab, P.fu].forEach((m, i) => { m.material.map = L[i]; m.material.color.set(0xffffff); m.material.needsUpdate = true; }); M.cinta.color.copy(col(te ? TEMA[te][4] : '#1f9fdb')); sucio = true; };
  const PZ = [['Cámara frontal', tapa, [.657, .02, .154], [0, 1, 0], [-.3, -1]], ['Tres cámaras', tapa, [.655, -.09, .56], [0, -1, 0], [.6, -1]], ['Pantalla de fuera', tapa, [.3, -.068, -.35], [0, -1, 0], [-.6, -1]], ['Bisagra', movil, [.01, -.03, -.79], [0, 0, -1], [-1, -.25]], ['Botones', movil, [-.168, -.034, .8], [0, 0, 1], [1, .1]], ['Correa', abajo, [-.5, -.33, .5], [-.5, -1, 0], [.5, 1]], ['Cierre', movil, [-.86, -.3, -.056], [-1, 0, 0], [-.4, 1]]];
  $('pz').innerHTML = '<svg>' + PZ.map(() => '<line/>').join('') + '</svg>' + PZ.map(p => '<i></i><span>' + p[0] + '</span>').join(''); const li = $('pz').querySelectorAll('line'), pu = $('pz').querySelectorAll('i'), et = $('pz').querySelectorAll('span');
  let W = 1, H = 1, ancho = 1; const v3 = new T.Vector3(), n3 = new T.Vector3(), o3 = new T.Vector3();
  const etiquetas = () => { $('pz').style.display = piezas ? '' : 'none'; if (!piezas) return; const q = []; PZ.forEach((p, i) => {
    v3.set(...p[2]); p[1].localToWorld(v3); n3.set(...p[3]).transformDirection(p[1].matrixWorld); o3.copy(cam.position).sub(v3).normalize(); const ve = n3.dot(o3) > .12; [li[i], pu[i], et[i]].forEach(e => { e.style.display = ve ? '' : 'none'; }); if (!ve) return;
    v3.project(cam); const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * H, w = et[i].offsetWidth, d = Math.min(74, ancho * .12), l = Math.hypot(p[4][0], p[4][1]); let ex = Math.max(8, Math.min(ancho - w - 8, x + p[4][0] / l * d - w / 2)), ey = Math.max(8, Math.min(H - 40, y + p[4][1] / l * d - 15));
    for (let k = 0; k < 6; k++) { const c = q.find(b => ex < b[0] + b[2] + 6 && ex + w + 6 > b[0] && Math.abs(ey - b[1]) < 36); if (!c) break; ey = c[1] + (ey >= c[1] ? 37 : -37); } q.push([ex, ey, w]);
    et[i].style.transform = `translate(${ex}px,${ey}px)`; pu[i].style.transform = `translate(${x}px,${y}px)`; li[i].setAttribute('x1', x); li[i].setAttribute('y1', y); li[i].setAttribute('x2', ex + w / 2); li[i].setAttribute('y2', ey + 15); }); };
  const mide = () => { W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; R.setSize(W, H, false); ancho = innerWidth > 860 ? W * .64 : W; cam.aspect = W / H; cam.setViewOffset(W, H, (W - ancho) / 2, 0, W, H); sucio = true; }; const rt = new ResizeObserver(mide); rt.observe(cv); mide();
  let antes = 0; const suave = (a, b, k) => Math.abs(b - a) < .0008 ? b : a + (b - a) * k;
  function pinta(t) {
    requestAnimationFrame(pinta); const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; const k = quieto ? 1 : 1 - Math.exp(-dt * 5.5), g = quieto || dado ? 1 : 1 - Math.exp(-dt * 6);
    for (const [a, q] of [['ab', k], ['co', k], ['yaw', g], ['pit', g]]) if (V[a] !== V[a + 'D']) { V[a] = suave(V[a], V[a + 'D'], q); sucio = true; }
    if (!sucio || !V.ve) return; sucio = false; const c = 1 - V.ab / 140;
    tapa.rotation.z = (180 - V.ab) * Math.PI / 180; tapa.position.y = .012 * c; abajo.rotation.z = V.co * .62; mundo.position.set(.06 * V.ab / 140 - .02, -.13 * V.ab / 140 + .1, 0);
    const u = V.ab > 75 ? 1 : 0; if (P.fu.userData.u !== u) { P.fu.userData.u = u; const a = P.fu.geometry.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, 1 - a.getX(i), 1 - a.getY(i)); a.needsUpdate = true; }
    const r = ancho / H, d = r < 1.15 ? 4.5 * 1.15 / r : 4.5, cp = Math.cos(V.pit); cam.position.set(-d * cp * Math.cos(V.yaw), d * Math.sin(V.pit), d * cp * Math.sin(V.yaw)); cam.lookAt(0, 0, 0); R.render(E, cam); etiquetas();
  }
  const io = new IntersectionObserver(e => { V.ve = e[0].isIntersecting; sucio = true; }); io.observe(cv);
  // ---- mandos
  const abre = g => { V.abD = g; $('ab').value = g; $('abo').textContent = g + '°'; }, conm = () => abre(V.abD > 20 ? 0 : 140);
  $('ab').oninput = e => { abre(+e.target.value); V.ab = V.abD; sucio = true; };
  const ray = new T.Raycaster(); let p0 = null; const dedos = new Map(); cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); dado = true; p0 = { x: e.clientX, y: e.clientY, a: V.yawD, b: V.pitD, m: 0 }; };
  cv.onpointermove = e => { if (!p0) return; const x = e.clientX - p0.x, y = e.clientY - p0.y; p0.m = Math.max(p0.m, Math.hypot(x, y)); if (p0.m < 5) return; V.yawD = p0.a - x * .008; V.pitD = Math.max(-.55, Math.min(1.45, p0.b + y * .006)); fuera(); };
  cv.onpointerup = e => { const c = p0; p0 = null; dado = false; if (!c || c.m >= 5) return; const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2), cam); if (ray.intersectObject(movil, true).some(h => h.object.userData.toca)) conm(); }; cv.onpointercancel = () => { p0 = null; dado = false; };
  cv.onkeydown = e => { const k = { ArrowLeft: [.2, 0], ArrowRight: [-.2, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (k) { V.yawD += k[0]; V.pitD = Math.max(-.55, Math.min(1.45, V.pitD + k[1])); } else if (e.key === 'Enter' || e.key === ' ') conm(); else return; e.preventDefault(); fuera(); };
  const fuera = () => $('bfu').setAttribute('aria-pressed', Math.cos(V.yawD) < 0);
  $('es').onclick = e => { const b = e.target.closest('button'); if (!b) return; es = +b.dataset.e; marca($('es'), b); if (V.abD < 60) abre(140); viste(); }; $('te').onclick = e => { const b = e.target.closest('button'); if (!b) return; te = +b.dataset.t; marca($('te'), b); viste(); };
  const alt = (b, f) => { b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); f(v); sucio = true; }; };
  alt($('bbr'), v => { br.visible = v; }); alt($('bco'), v => { V.coD = +v; }); alt($('bpz'), v => { piezas = v; }); alt($('bfu'), v => { V.yawD = v ? Math.PI + .42 : -.42; V.pitD = v ? .3 : .42; });
  await viste(); $('carga').hidden = true; requestAnimationFrame(pinta);
}
const falla = e => { console.error(e); $('carga').hidden = false; $('carga').textContent = 'Este navegador no puede enseñar el modelo en 3D.'; };
try { monta().catch(falla); } catch (e) { falla(e); }
}
