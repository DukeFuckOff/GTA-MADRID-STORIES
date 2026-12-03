// =====================================================================
//  nature.js — vegetación cercana: matas de césped instanciadas que se
//  mecen con el viento alrededor de la cámara (parques, Madrid Río,
//  Retiro), flores silvestres, setos y parterres de flores
// =====================================================================
const NAT = { grass: null, flowers: null, lx: 1e9, lz: 1e9, R: 42, cell: 1.05 };
function bladeTex(flowers) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); const R = mulberry(flowers ? 91 : 57);
  for (let i = 0; i < (flowers ? 26 : 70); i++) {
    const x = 6 + R() * 116, h = 50 + R() * 76, lean = (R() - .5) * 26, w = 2 + R() * 2.4;
    const gr = g.createLinearGradient(0, 128, 0, 128 - h); gr.addColorStop(0, '#2c4418'); gr.addColorStop(.5, ['#4e7a2a', '#5a8630', '#6a8f34', '#7c9a3e'][(R() * 4) | 0]); gr.addColorStop(1, ['#8db050', '#a2b860', '#7fa448'][(R() * 3) | 0]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, 128); g.quadraticCurveTo(x + lean * .3, 128 - h * .6, x + lean, 128 - h); g.quadraticCurveTo(x + lean * .3 + w * .4, 128 - h * .6, x + w, 128); g.fill();
    if (flowers && R() < .8) { const fx = x + lean, fy = 128 - h, col = ['#f4f0e8', '#f2d23a', '#e8508a', '#a070e0', '#f08a30'][(R() * 5) | 0]; g.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.beginPath(); g.arc(fx + Math.cos(a) * 3, fy + Math.sin(a) * 3, 2.6, 0, TAU); g.fill(); } g.fillStyle = '#e8b020'; g.beginPath(); g.arc(fx, fy, 1.8, 0, TAU); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
function tuftGeo(w, h) {
  const pos = [], uv = [], nor = [], col = [];
  for (let k = 0; k < 3; k++) { const a = k / 3 * PI, cx = Math.cos(a) * w / 2, cz = Math.sin(a) * w / 2;
    const Q = [[-cx, 0, -cz, 0, 0], [cx, 0, cz, 1, 0], [cx, h, cz, 1, 1], [-cx, h, -cz, 0, 1]];
    for (const i of [0, 1, 2, 0, 2, 3]) { const q = Q[i]; pos.push(q[0], q[1], q[2]); uv.push(q[3], q[4]); nor.push(0, 1, 0); const s = .4 + .38 * q[4]; col.push(s, s * .97, s * .9); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
function windMat(tex) {
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .5, side: THREE.DoubleSide, vertexColors: true, roughness: .9, envMapIntensity: .5 });
  m.onBeforeCompile = s => { s.uniforms.uT = SKYU.time; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;\n#else\nfloat ph=0.;\n#endif\nfloat wk=uv.y*uv.y;transformed.x+=sin(uT*1.9+ph)*.09*wk+sin(uT*4.3+ph*2.)*.02*wk;transformed.z+=cos(uT*1.5+ph)*.06*wk;'); };
  return m;
}
function natureInit() {
  const N = 9000;
  NAT.grass = new THREE.InstancedMesh(tuftGeo(.75, .5), windMat(bladeTex(false)), N); NAT.grass.count = 0;
  NAT.flowers = new THREE.InstancedMesh(tuftGeo(.6, .42), windMat(bladeTex(true)), 1500); NAT.flowers.count = 0;
  for (const m of [NAT.grass, NAT.flowers]) { m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; scene.add(m); }
}
const _no = new THREE.Object3D();
function grassUpdate(dt, force) {
  if (!NAT.grass) return;
  const vis = !G.inside && CFG.quality >= 1; NAT.grass.visible = NAT.flowers.visible = vis; if (!vis) return;
  const cx = cam.position.x, cz = cam.position.z;
  if (!force && hyp(cx - NAT.lx, cz - NAT.lz) < 7) return;
  NAT.lx = cx; NAT.lz = cz;
  const R = CFG.quality >= 2 ? NAT.R : NAT.R * (CFG.cb ? .5 : .7), C = NAT.cell, i0 = Math.floor((cx - R) / C), i1 = Math.floor((cx + R) / C), j0 = Math.floor((cz - R) / C), j1 = Math.floor((cz + R) / C);
  let n = 0, f = 0; const NG = NAT.grass.instanceMatrix.count, NF = NAT.flowers.instanceMatrix.count;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const h = hash2(i, j); if (h < .25) continue;
    const x = (i + hash2(i * 3 + 1, j)) * C, z = (j + hash2(i, j * 5 + 2)) * C, d = hyp(x - cx, z - cz); if (d > R) continue;
    if (d > R * .6 && h < .55) continue; // menos densidad a lo lejos
    if (mGet(x, z) !== M_PARK) continue;
    const s = .7 + hash2(i + 7, j - 3) * .7;
    _no.position.set(x, hAt(x, z) - .02, z); _no.rotation.set(0, h * TAU, 0); _no.scale.set(s, s * (.8 + h * .5), s); _no.updateMatrix();
    if (h > .965 && f < NF) NAT.flowers.setMatrixAt(f++, _no.matrix); else if (n < NG) NAT.grass.setMatrixAt(n++, _no.matrix);
  }
  NAT.grass.count = n; NAT.flowers.count = f; NAT.grass.instanceMatrix.needsUpdate = true; NAT.flowers.instanceMatrix.needsUpdate = true;
}
// ---- setos y parterres (se colocan en la generación del mapa) ----
const HEDGETEX = () => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#2c4a1e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#3a5e26', '#4a7030', '#2a4418', '#5a7e36', '#22381a'][ri(5)]; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(1.5, 4), rnd(1, 2.5), rnd(0, PI), 0, TAU); g.fill(); } }, [1, 1]);
const BEDTEX = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3a2a1c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd(0, w), y = rnd(0, h); g.fillStyle = ['#3e6a28', '#4a7a30'][ri(2)]; g.beginPath(); g.arc(x, y, rnd(2, 5), 0, TAU); g.fill(); } const pal = [['#d8263a', '#f04a5a'], ['#f2d23a', '#f8e870'], ['#e060a8', '#f498c8'], ['#f4f0ea', '#ffffff'], ['#8a50d0', '#b080f0']][ri(5)]; for (let i = 0; i < 1400; i++) { g.fillStyle = pal[ri(2)]; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(1.5, 3.2), 0, TAU); g.fill(); } }, [1, 1]);
function buildHedges() {
  if (!WORLD.hedges || !WORLD.hedges.length) return;
  WORLD.hedges = WORLD.hedges.filter(h => { const c = Math.cos(h.rot), s = Math.sin(h.rot); for (const k of [-.5, 0, .5]) if (mGet(h.x + c * h.len * k, h.z - s * h.len * k) === M_ROAD) return false; return true; });
  const hm = new THREE.MeshStandardMaterial({ map: HEDGETEX(), roughness: .95 }), geo = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  instChunks(WORLD.hedges, geo, hm, (o, t) => { o.position.set(t.x, hAt(t.x, t.z) - .05, t.z); o.rotation.set(0, t.rot, 0); o.scale.set(t.len, t.h || 1.1, t.w || .9); });
  if (WORLD.beds && WORLD.beds.length) { const bm = [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ map: BEDTEX(), roughness: .95 })), bg = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
    for (let k = 0; k < 4; k++) instChunks(WORLD.beds.filter((b, i) => i % 4 === k), bg, bm[k], (o, t) => { o.position.set(t.x, hAt(t.x, t.z) - .1, t.z); o.rotation.set(0, t.rot, 0); o.scale.set(t.w, .35, t.d); }); }
}
