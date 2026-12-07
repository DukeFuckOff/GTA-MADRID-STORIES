// =====================================================================
//  fiestas.js — Fiestas de Madrid según la fecha real (o la que elijas en
//  Ajustes → Juego): Navidad (luces en Preciados, Gran Vía, Mayor… y el
//  árbol de Sol), Nochevieja (campanadas y fuegos artificiales en Sol),
//  San Isidro (verbena en la Pradera) y Orgullo (Chueca con banderas).
//  Además: zonas nuevas (Metropolitano, IFEMA, Vallecas, Ciudad
//  Universitaria, el Rastro los domingos), iconos nuevos en el mapa y el
//  arte de la pantalla de carga.
// =====================================================================
const FIESTA = { kind: null, built: {}, crowd: null, fw: null, bells: false };
function fiestaKind() {
  const c = CFG.fiesta | 0; if (c) return [null, 'navidad', 'nochevieja', 'sanisidro', 'orgullo', null][c];
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if ((m === 12 && day === 31) || (m === 1 && day === 1)) return 'nochevieja';
  if (m === 12 || (m === 1 && day <= 6)) return 'navidad';
  if (m === 5 && day >= 13 && day <= 17) return 'sanisidro';
  if ((m === 6 && day >= 28) || (m === 7 && day <= 7)) return 'orgullo';
  return null;
}
// guirnaldas entre las dos aceras de una calle (catenaria)
function garlands(edgeOk, every, perRow, h, makeCol, size = .09, geo = null) {
  const pts = [];
  for (const e of RG.edges) { if (e.dead || !edgeOk(e)) continue; const A = RG.nodes[e.a], B = RG.nodes[e.b], L = hyp(B.x - A.x, B.z - A.z); if (L < 15) continue; const ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, half = e.w / 2 + (e.sw || 3) * .8;
    for (let t = every / 2; t < L - 4; t += every) { const cx = A.x + ux * t, cz = A.z + uz * t, y0 = hAt(cx, cz) + h; for (let i = 0; i <= perRow; i++) { const k = i / perRow, s = (k - .5) * 2; pts.push([cx - uz * s * half, y0 - (1 - s * s) * 1.6, cz + ux * s * half, i, Math.atan2(ux, uz)]); } } }
  if (!pts.length) return null;
  const g = geo || new THREE.SphereGeometry(1, 6, 4), m = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.5, roughness: .4, side: geo ? THREE.DoubleSide : THREE.FrontSide });
  const im = new THREE.InstancedMesh(g, m, pts.length), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(size, size, size), col = new THREE.Color();
  pts.forEach((p, i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p[4]); M4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, sc); im.setMatrixAt(i, M4); im.setColorAt(i, col.setHex(makeCol(p[3], i))); });
  im.instanceColor.needsUpdate = true; im.userData.abs = 1; im.frustumCulled = false; scene.add(im);
  // cable del que cuelgan las luces (antes flotaban solas)
  const wv = []; for (let i = 1; i < pts.length; i++) if (pts[i][3] > 0) { const a = pts[i - 1], b = pts[i]; wv.push(a[0], a[1] + size * .9, a[2], b[0], b[1] + size * .9, b[2]); }
  if (wv.length) { const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wv, 3)); const w = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x1a1a1a })); w.frustumCulled = false; w.userData.abs = 1; im.add(w); w.matrixAutoUpdate = false; }
  return im;
}
function buildNavidad() {
  const names = /Preciados|Gran V[ií]a|Carmen|Mayor|Alcal[aá]|Arenal|Fuencarral|Serrano|Montera|Atocha|Princesa|Goya|Ortega y Gasset|Hortaleza|Sol/i, [sx, sz] = LL(40.4169, -3.7035);
  const lights = garlands(e => e.name && names.test(e.name) && hyp(RG.nodes[e.a].x - sx, RG.nodes[e.a].z - sz) < 3200, 18, 16, 8, (i, k) => (k % 7 === 0 ? 0xffd27a : i % 2 ? 0xfff2d0 : 0x9fd0ff), .055);
  // árbol de Navidad de la Puerta del Sol
  const [tx0, tz0] = LL(40.41662, -3.70345), tx = tx0, tz = tz0, ty = hAt(tx, tz), tree = new THREE.Group(); tree.position.set(tx, ty, tz); scene.add(tree); tree.userData.abs = 1;
  const green = new THREE.MeshStandardMaterial({ color: 0x2a6a3a, roughness: .85, emissive: 0x0e2a16, emissiveIntensity: 1 });
  [[0, 7, 8.5], [5.5, 6, 6.8], [10, 5, 5], [13.8, 4, 3.3]].forEach(([y, h, r]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 20), green); c.position.y = y + h / 2 + 1; c.castShadow = true; tree.add(c); });
  const trunk = new THREE.Mesh(GEO.cyl, stdMat(0x5a3a20, .9)); trunk.scale.set(.6, 1.2, .6); trunk.position.y = .6; tree.add(trunk);
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.16, 6, 4), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 }), 220), M4 = new THREE.Matrix4(), col = new THREE.Color();
  for (let i = 0; i < 220; i++) { const k = i / 220, y = 1.5 + k * 16.5, r = (1 - k) * 8 + .4, a = k * 30; M4.makeTranslation(Math.cos(a) * r, y, Math.sin(a) * r); bulbs.setMatrixAt(i, M4); bulbs.setColorAt(i, col.setHex([0xff3030, 0xffd23a, 0x40a0ff, 0xffffff][i % 4])); } tree.add(bulbs);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.1), new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffc020, emissiveIntensity: 3 })); star.position.y = 19.4; tree.add(star);
  bAdd(tx, tz, 12, 12, 0, 18);
  FIESTA.navMats = [lights && lights.material, bulbs.material, star.material].filter(Boolean); FIESTA.navObjs = [lights, tree].filter(Boolean);
}
function buildSanIsidro() {
  const [px, pz] = LL(40.4016, -3.7290), y = hAt(px, pz), g = new THREE.Group(); g.position.set(px, y, pz); scene.add(g); g.userData.abs = 1;
  const stripe = canvasTex(128, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#c81e2e'; c.fillRect(i * 16, 0, 16, h); } });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 26, s = new THREE.Group(); s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); s.rotation.y = -a + PI / 2; g.add(s);
    const b = new THREE.Mesh(GEO.boxB, stdMat(0x8a6240, .8)); b.scale.set(3.4, 1.1, 1.6); s.add(b); const aw = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: stripe, roughness: .8 })); aw.scale.set(3.8, .1, 2.2); aw.position.y = 2.6; aw.rotation.x = .25; s.add(aw);
    for (const sx of [-1.7, 1.7]) { const p = new THREE.Mesh(GEO.cylL, stdMat(0xdddddd, .5, .5)); p.scale.set(.05, 2.6, .05); p.position.set(sx, 1.3, -.7); s.add(p); } }
  const sg = signMesh({ t: 'FIESTAS DE SAN ISIDRO', bg: '#f6f0dc', fg: '#c81e2e', acc: '#1a4aa0' }, 14, 2.4); sg.position.set(0, 5.5, -30); g.add(sg);
  for (const sx of [-7, 7]) { const p = new THREE.Mesh(GEO.cylL, stdMat(0x5a3a20, .8)); p.scale.set(.12, 6, .12); p.position.set(sx, 3, -30); g.add(p); }
  const lights = garlands(e => hyp(RG.nodes[e.a].x - px, RG.nodes[e.a].z - pz) < 450, 20, 12, 6, (i, k) => [0xff3030, 0xffd23a, 0x40ff80, 0x40a0ff][i % 4]);
  FIESTA.siObjs = [g, lights].filter(Boolean); FIESTA.navMats = [lights && lights.material].filter(Boolean); FIESTA.siPt = [px, pz];
}
function buildOrgullo() {
  const [cx, cz] = LL(40.4229, -3.6974), RB = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787'];
  const flagT = canvasTex(192, 128, (g, w, h) => RB.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 6, w, h / 6 + 1); }));
  const fm = new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide, roughness: .8 }), objs = [];
  let n = 0; for (let id = 0; id < BLD.x.length && n < 70; id++) { const d = hyp(BLD.x[id] - cx, BLD.z[id] - cz); if (d > 320 || BLD.h[id] < 10 || Math.random() < .4) continue; const ne = nearestEdge(BLD.x[id], BLD.z[id]); if (!ne) continue;
    const dx = ne.x - BLD.x[id], dz = ne.z - BLD.z[id], dl = hyp(dx, dz) || 1, r = bRay(BLD.x[id] + dx / dl * 60, BLD.y0[id] + 8, BLD.z[id] + dz / dl * 60, -dx / dl, 0, -dz / dl, 70); if (r.id !== id) continue;
    const t = 60 - r.t, x = BLD.x[id] + dx / dl * (t + .6), z = BLD.z[id] + dz / dl * (t + .6), f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), fm); f.position.set(x, BLD.y0[id] + rnd(5, Math.min(BLD.h[id] - 2, 14)), z); f.rotation.y = Math.atan2(dx, dz); f.rotation.x = .25; f.userData.abs = 1; scene.add(f); objs.push(f); n++; }
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 0, -1.6, 0], 3)); tri.computeVertexNormals();
  const bunt = garlands(e => hyp(RG.nodes[e.a].x - cx, RG.nodes[e.a].z - cz) < 360, 9, 22, 6.5, (i) => parseInt(RB[i % 6].slice(1), 16), .22, tri);
  if (bunt) objs.push(bunt); FIESTA.orObjs = objs; FIESTA.orPt = [cx, cz];
}
function fiestaBuild(k) {
  if (!k || FIESTA.built[k]) return; FIESTA.built[k] = 1;
  try { if ((k === 'navidad' || k === 'nochevieja') && !FIESTA.navObjs) { FIESTA.built.navidad = FIESTA.built.nochevieja = 1; buildNavidad(); } if (k === 'sanisidro') buildSanIsidro(); if (k === 'orgullo') buildOrgullo(); } catch (e) { console.warn('fiesta', e); }
}
function fiestaVisible(k) { const nav = k === 'navidad' || k === 'nochevieja'; (FIESTA.navObjs || []).forEach(o => o.visible = nav); (FIESTA.siObjs || []).forEach(o => o.visible = k === 'sanisidro'); (FIESTA.orObjs || []).forEach(o => o.visible = k === 'orgullo'); }
function crowdAt(x, z, n, r, dance) { const ns = []; for (let i = 0; i < n; i++) { const [px, pz] = walkPoint(x + rnd(-r, r), z + rnd(-r, r)), m = spawnNPC(randomLook(ri(2)), px, pz, rnd(0, TAU), 'civ'); m.st = dance && Math.random() < .6 ? 'dance' : 'idle'; m.t = 1e9; m.stay = 1; m.keep = 1; m.act = pick(['talk', 'talk', 'phone', 'stand']); m.face = Math.atan2(x - px, z - pz); ns.push(m); } return ns; }
function crowdFree(ns) { for (const n of ns || []) { n.keep = 0; n.stay = 0; n.t = rnd(1, 6); if (n.st === 'dance') n.st = 'idle'; } }
// ---------------- fuegos artificiales ----------------
function fwInit() { const N = 3000, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.6, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); pts.frustumCulled = false; scene.add(pts); pts.userData.abs = 1;
  FIESTA.fw = { pts, N, p: [], t: 0, T: 0 }; }
function fwBurst(x, y, z) { const F = FIESTA.fw, c = new THREE.Color().setHSL(Math.random(), 1, .6), n = 160; for (let i = 0; i < n; i++) { const u = rnd(-1, 1), a = rnd(0, TAU), s = Math.sqrt(1 - u * u), sp = rnd(14, 22); F.p.push({ x, y, z, vx: s * Math.cos(a) * sp, vy: u * sp, vz: s * Math.sin(a) * sp, l: rnd(1.6, 2.6), c }); } while (F.p.length > F.N) F.p.shift(); AU.noise && AU.noise(.6, .25, 300, 'lowpass', 1, rnd(.3, .9)); }
function fwUpdate(dt) { const F = FIESTA.fw; if (!F) return; F.T -= dt; if (F.T > 0 && (F.t -= dt) <= 0) { F.t = rnd(.25, .8); const [sx, sz] = LL(40.4169, -3.7035); fwBurst(sx + rnd(-60, 60), hAt(sx, sz) + rnd(70, 130), sz + rnd(-60, 60)); }
  const P = F.pts.geometry.attributes.position.array, C = F.pts.geometry.attributes.color.array; let k = 0;
  for (let i = F.p.length - 1; i >= 0; i--) { const p = F.p[i]; p.l -= dt; if (p.l <= 0) { F.p.splice(i, 1); continue; } p.vy -= 9 * dt; p.vx *= .985; p.vy *= .985; p.vz *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
  for (const p of F.p) { P[k * 3] = p.x; P[k * 3 + 1] = p.y; P[k * 3 + 2] = p.z; const a = Math.min(1, p.l) * 2.5; C[k * 3] = p.c.r * a; C[k * 3 + 1] = p.c.g * a; C[k * 3 + 2] = p.c.b * a; k++; }
  F.pts.geometry.setDrawRange(0, k); F.pts.geometry.attributes.position.needsUpdate = true; F.pts.geometry.attributes.color.needsUpdate = true; }
function campanadas() { if (FIESTA.bells) return; FIESTA.bells = true; const y = new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0); notify('🔔 ¡Los cuartos! Prepara las uvas…', 5);
  for (let i = 0; i < 4; i++) setTimeout(() => { AU.tone(660, .25, .08, 'sine'); AU.tone(880, .25, .05, 'sine', .3); }, i * 900);
  for (let i = 0; i < 12; i++) setTimeout(() => { AU.tone(196, 1.6, .14, 'sine'); AU.tone(392, 1.2, .06, 'triangle'); AU.tone(588, .8, .03, 'sine'); UI.toast('🍇 ' + (i + 1)); }, 4500 + i * 2600);
  setTimeout(() => { UI.banner('¡FELIZ ' + y + '!', 'Feliz año nuevo desde la Puerta del Sol', '#ffd23a', 5); if (!FIESTA.fw) fwInit(); FIESTA.fw.T = 45; for (const n of FIESTA.crowd || []) n.st = 'dance'; chirp('¡FELIZ ' + y + ', MADRID! 🍇🎆🥂', '@PuertaDelSol'); addExp(100); }, 4500 + 12 * 2600 + 600); }
// ---------------- bucle ----------------
function fiestaUpdate(dt) {
  bigMapHook(); fwUpdate(dt); RASTRO.update && rastroUpdate();
  if ((FIESTA.chkT = (FIESTA.chkT || 0) - dt) > 0) { if (FIESTA.navMats) { const on = cl((SKY.night - .25) / .3, 0, 1); for (const m of FIESTA.navMats) { m.emissiveIntensity = on * 3.1; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(.35 + .65 * on); } } return; } FIESTA.chkT = 1;
  const k = fiestaKind(); if (k !== FIESTA.kind) { FIESTA.kind = k; fiestaBuild(k); fiestaVisible(k); if (k) notify({ navidad: '🎄 Madrid está de Navidad: luces en Preciados, Gran Vía y el árbol de Sol.', nochevieja: '🍇 Es Nochevieja: a las 00:00 hay campanadas en la Puerta del Sol.', sanisidro: '💃 Son las fiestas de San Isidro: verbena en la Pradera.', orgullo: '🏳️‍🌈 Es el Orgullo: Chueca está de fiesta.' }[k], 6); }
  const h = G.hour, [sx, sz] = LL(40.4169, -3.7035), dSol = hyp(player.x - sx, player.z - sz);
  let want = null;
  if (k === 'nochevieja' && dSol < 380 && (h > 23 || h < 1.2)) want = ['sol', sx, sz, 34, 26, false];
  if (k === 'sanisidro' && FIESTA.siPt && hyp(player.x - FIESTA.siPt[0], player.z - FIESTA.siPt[1]) < 300 && h > 11) want = ['si', FIESTA.siPt[0], FIESTA.siPt[1], 22, 20, true];
  if (k === 'orgullo' && FIESTA.orPt && hyp(player.x - FIESTA.orPt[0], player.z - FIESTA.orPt[1]) < 300 && (h > 17 || h < 4)) want = ['or', FIESTA.orPt[0], FIESTA.orPt[1], 26, 18, true];
  if (want && FIESTA.crowdK !== want[0]) { crowdFree(FIESTA.crowd); FIESTA.crowd = crowdAt(want[1], want[2], want[3], want[4], want[5]); FIESTA.crowdK = want[0]; }
  if (!want && FIESTA.crowd) { crowdFree(FIESTA.crowd); FIESTA.crowd = null; FIESTA.crowdK = null; }
  if (k === 'nochevieja' && want && h >= 23.97 || k === 'nochevieja' && want && h < .05) campanadas(); if (h > 2 && h < 22) FIESTA.bells = false;
  // música de verbena/fiesta cerca
  if (want && want[0] !== 'sol' && AU.ctx && Math.random() < .5) { const n = [262, 294, 330, 349, 392, 440][ri(6)]; AU.tone(n, .25, .03, want[0] === 'si' ? 'square' : 'sawtooth'); AU.tone(n / 2, .2, .03, 'triangle', .25); }
}
// =====================================================================
//  EL RASTRO (domingos de 9:00 a 15:00 en la Ribera de Curtidores)
// =====================================================================
const RASTRO = { built: false, update: true, on: false };
function rastroUpdate() {
  if (Date.now() < (RASTRO.t || 0)) return; RASTRO.t = Date.now() + 1200;
  const day = Math.floor((G.playTime || 0) / (CFG.dayLen * 60) + (G.hour < 8 ? 0 : 0)), sunday = day % 7 === 6, h = G.hour, open = sunday && h >= 9 && h < 15;
  const [ax, az] = LL(40.4093, -3.7076), [bx, bz] = LL(40.4058, -3.7068), near = hyp(player.x - ax, player.z - az) < 350;
  if (open && near && !RASTRO.built) { RASTRO.built = true; const g = new THREE.Group(); scene.add(g); g.userData.abs = 1; RASTRO.g = g; const L = hyp(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    const cols = ['#c81e2e', '#1a4aa0', '#2f8a3a', '#f2c200', '#7a2a8a'], stuff = [0x8a6240, 0x3a3a3a, 0xc8c0b0, 0x2a5a8a, 0xa04030];
    for (let t = 6; t < L - 4; t += 7) for (const s of [-1, 1]) { const x = ax + ux * t - uz * s * 7.5, z = az + uz * t + ux * s * 7.5, y = hAt(x, z), st = new THREE.Group(); st.position.set(x, y, z); st.rotation.y = Math.atan2(ux, uz); g.add(st);
      const tab = new THREE.Mesh(GEO.boxB, stdMat(0x7a5a3a, .8)); tab.scale.set(2.2, .8, 1); st.add(tab); const c = cols[ri(5)], aw = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: canvasTex(64, 32, (q, w, hh) => { for (let i = 0; i < 4; i++) { q.fillStyle = i % 2 ? '#f4f0e6' : c; q.fillRect(i * 16, 0, 16, hh); } }), roughness: .8 })); aw.scale.set(2.6, .06, 1.8); aw.position.y = 2.3; st.add(aw);
      for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(GEO.box, stdMat(stuff[ri(5)], .7)); o.scale.set(rnd(.15, .4), rnd(.1, .35), rnd(.15, .3)); o.position.set(rnd(-.9, .9), .85 + o.scale.y / 2, rnd(-.3, .3)); st.add(o); } }
    RASTRO.crowd = crowdAt((ax + bx) / 2, (az + bz) / 2, 22, 40, false); notify('🧺 Es domingo: hay Rastro en la Ribera de Curtidores.'); }
  if (RASTRO.built && (!open || !near)) { scene.remove(RASTRO.g); RASTRO.built = false; crowdFree(RASTRO.crowd); RASTRO.crowd = null; }
}
// =====================================================================
//  ZONAS NUEVAS: Metropolitano, IFEMA, Vallecas, Ciudad Universitaria
// =====================================================================
Object.assign(LANDMARKS, { metropolitano: [40.4362, -3.6010, 250, 210, 0], ifema: [40.4637, -3.6163, 330, 210, 0], vallecas: [40.3919, -3.6589, 130, 96, 0], ciudadU: [40.4472, -3.7272, 240, 190, 0] });
ZONES.push(['Estadio Metropolitano', 40.4362, -3.6010, 260], ['IFEMA', 40.4637, -3.6163, 300], ['Estadio de Vallecas', 40.3919, -3.6589, 140], ['Ciudad Universitaria', 40.4472, -3.7272, 420], ['El Rastro', 40.4078, -3.7072, 140], ['Pradera de San Isidro', 40.4016, -3.7290, 220]);
const _buildLandmarks = buildLandmarks;
buildLandmarks = function () { _buildLandmarks(); try { buildNewZones(); } catch (e) { console.warn('zonas', e); } };
function buildNewZones() {
  const L = lmMats(), NMB = new MB();
  { const f = LF('metropolitano'), [x, z] = f.w(0, 0), y = f.base;
    const skin = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#d9dde2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8102e'; g.fillRect(0, h - 26, w, 10); for (let i = 0; i < 32; i++) { g.fillStyle = 'rgba(40,50,60,.35)'; g.fillRect(i * 16 + 2, 12, 10, h - 46); } }, [5, 1]);
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.06, 1, 64, 1, true), new THREE.MeshStandardMaterial({ map: skin, roughness: .4, metalness: .5, side: THREE.DoubleSide })); shell.scale.set(122, 46, 102); shell.position.set(x, y + 23, z); shell.castShadow = true; scene.add(shell);
    const roof = new THREE.Mesh(new THREE.RingGeometry(.58, 1.08, 64, 1), new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: .3, transparent: true, opacity: .92, side: THREE.DoubleSide })); roof.rotation.x = -PI / 2; roof.scale.set(122, 102, 1); roof.position.set(x, y + 50, z); scene.add(roof);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, m = new THREE.Mesh(GEO.box, L.white); m.position.set(x + Math.cos(a) * 128, y + 25, z + Math.sin(a) * 108); m.scale.set(1.4, 50, 1.4); m.rotation.z = .12 * Math.cos(a); scene.add(m); }
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.94, .56, 1, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: .8, side: THREE.DoubleSide })); st.scale.set(114, 40, 94); st.position.set(x, y + 22, z); scene.add(st);
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(105, 68).rotateX(-PI / 2), L.pitch); pitch.rotation.y = PI / 2; pitch.position.set(x, y + 3, z); scene.add(pitch);
    const sg = signMesh({ t: 'ESTADIO METROPOLITANO', bg: '#1b2a4a', fg: '#fff', acc: '#c8102e' }, 34, 4); sg.position.set(x, y + 40, z + 104); scene.add(sg);
    bAdd(x, z, 244, 204, 0, 50); }
  { const f = LF('ifema');
    for (let i = 0; i < 6; i++) { const lx = -130 + i * 52, lz = i % 2 ? 40 : -40; fb(NMB, 'white', f, lx, 8, lz, 44, 16, 90); fb(NMB, 'glass', f, lx, 16.6, lz, 44, 1.2, 90); fcol(f, lx, lz, 44, 90, 17); }
    fb(NMB, 'steel', f, 0, 14, 0, 300, 1, 10); for (let i = -6; i <= 6; i++) fb(NMB, 'steel', f, i * 24, 7, 0, .8, 14, .8, GEO.cyl);
    const [x, z] = f.w(0, 108), sg = signMesh({ t: 'IFEMA MADRID', bg: '#ffffff', fg: '#e4002b', acc: '#1b2a4a' }, 26, 4); sg.position.set(x, f.base + 12, z); sg.rotation.y = f.rot; scene.add(sg); }
  { const f = LF('vallecas'), [x, z] = f.w(0, 0), y = f.base;
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(68, 100).rotateX(-PI / 2), L.pitch); pitch.position.set(x, y + .3, z); scene.add(pitch);
    for (const [lx, lz, w, d, h] of [[0, -56, 76, 12, 14], [-42, 0, 12, 108, 18], [42, 0, 12, 108, 18]]) { fb(NMB, 'concrete', f, lx, h / 2, lz, w, h, d); fcol(f, lx, lz, w, d, h); }
    const wall = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: textTex('ESTADIO DE VALLECAS', { bg: '#f4f4f2', col: '#c8102e', size: 60, w: 1024, h: 128, draw: (g, w, h) => { g.fillStyle = '#c8102e'; g.save(); g.translate(w * .08, 0); g.rotate(-.5); g.fillRect(-20, 0, 26, h * 3); g.restore(); } }) })); wall.scale.set(76, 6, 1); const [wx, wz] = f.w(0, 56); wall.position.set(wx, y + 3, wz); wall.rotation.y = f.rot; scene.add(wall); fcol(f, 0, 56, 76, 1, 6); }
  { const f = LF('ciudadU');
    const fac = [[-80, -60, 70, 22, 5], [10, -70, 60, 20, 4], [80, -30, 22, 70, 5], [-70, 40, 22, 60, 4], [0, 50, 80, 22, 6], [70, 60, 50, 20, 4]];
    for (const [lx, lz, w, d, fl] of fac) fbld(f, lx, lz, w, d, fl, { style: 2, col: 0xb06a48, fh: 3.8 });
    const [x, z] = f.w(0, -10), sg = signMesh({ t: 'UNIVERSIDAD COMPLUTENSE', bg: '#f4efe4', fg: '#7a1f1f', acc: '#c9a227' }, 18, 2.4); sg.position.set(x, f.base + 3, z); scene.add(sg);
    for (let i = 0; i < 40; i++) { const [tx, tz] = f.w(rnd(-110, 110), rnd(-90, 90)); WORLD.trees.push({ x: tx, z: tz, s: rnd(.7, 1.1), k: 1 }); } }
  NMB.meshes(L, scene, true);
}
// =====================================================================
//  ICONOS NUEVOS EN EL MAPA
// =====================================================================
function bigMapHook() { if (bigMap.__x) return; bigMap.__x = 1; const _bmDraw = bigMap.draw;
bigMap.draw = function () {
  _bmDraw.call(this);
  try { const c = this.c, g = c.getContext('2d'), d = devicePixelRatio, ic = (x, z, t, col, r = 10) => { const [sx, sy] = this.w2s(x, z); g.fillStyle = col; g.beginPath(); g.arc(sx, sy, r * d, 0, TAU); g.fill(); g.font = `${r * 1.25 * d}px sans-serif`; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, sx, sy + d); };
    if (typeof TURFS !== 'undefined') for (const T of TURFS) { if (T.x == null) continue; const [sx, sy] = this.w2s(T.x, T.z); g.strokeStyle = player.turf && player.turf[T.id] ? '#6fd35f' : T.col; g.fillStyle = (player.turf && player.turf[T.id] ? '#6fd35f' : T.col) + '22'; g.lineWidth = 2 * d; g.beginPath(); g.arc(sx, sy, T.r / this.s * d, 0, TAU); g.fill(); g.stroke(); }
    for (const [n, la, lo] of HOSPITALS) { const [x, z] = LL(la, lo); ic(x, z, '✚', '#ff5050', 8); }
    if (typeof XTRA !== 'undefined') { for (const B of XTRA.bases) ic(B.x, B.z, B.ic, '#fff', 10); for (const s of actSpots()) ic(s.x, s.z, s.ic, '#ffd23a', 9); if (this.s < 1.2) for (const C of XTRA.cams) ic(C.x, C.z, '📹', '#ddd', 6); if (XTRA.meet) ic(XTRA.meet.x, XTRA.meet.z, '❤', '#ff6ad5', 11); }
  } catch (e) { }
}; }
// =====================================================================
//  ARTE DE LA PANTALLA DE CARGA (ilustración estilo póster, por código)
// =====================================================================
function loadingArt() {
  const host = document.getElementById('loading'); if (!host || host.querySelector('canvas.ldArt')) return;
  const c = document.createElement('canvas'); c.className = 'ldArt'; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;opacity:.9'; host.insertBefore(c, host.firstChild);
  for (const ch of host.children) if (ch !== c) { ch.style.position = ch.style.position || 'relative'; ch.style.zIndex = 1; }
  const draw = () => {
    const W = c.width = innerWidth, H = c.height = innerHeight, g = c.getContext('2d'); g.fillStyle = '#050608'; g.fillRect(0, 0, W, H);
    const panels = [[0, 0, .42, .62, -.02, 'sunset'], [.4, 0, .6, .5, .015, 'night'], [.4, .48, .36, .52, -.01, 'hero'], [.74, .46, .26, .54, .02, 'metro']];
    const sky = { sunset: ['#ff7a3a', '#ff3d6a', '#3a1a5a'], night: ['#0a0a2a', '#2a1a5a', '#6a2a7a'], hero: ['#ffd23a', '#ff8a1a', '#c8102e'], metro: ['#1c3f94', '#3a6ad0', '#9fd0ff'] };
    for (const [px, py, pw, ph, rot, kind] of panels) {
      const x = px * W, y = py * H, w = pw * W, h = ph * H; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.beginPath(); g.rect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12); g.clip();
      const gr = g.createLinearGradient(0, -h / 2, 0, h / 2), S = sky[kind]; gr.addColorStop(0, S[2]); gr.addColorStop(.55, S[1]); gr.addColorStop(1, S[0]); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h);
      // trama de puntos tipo cómic
      g.fillStyle = 'rgba(0,0,0,.12)'; for (let yy = -h / 2; yy < h / 2; yy += 9) for (let xx = -w / 2 + (yy / 9 % 2) * 4.5; xx < w / 2; xx += 9) { g.beginPath(); g.arc(xx, yy, 1.6 + (yy + h / 2) / h * 1.6, 0, TAU); g.fill(); }
      g.fillStyle = '#0a0a10';
      if (kind === 'sunset' || kind === 'night') {
        if (kind === 'sunset') { g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(w * .15, h * .05, Math.min(w, h) * .16, 0, TAU); g.fill(); } else { g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(-w * .3, -h * .25, Math.min(w, h) * .08, 0, TAU); g.fill(); }
        g.fillStyle = '#0a0a10'; const base = h / 2, sc = h / 420;
        const sky1 = [[-.5, 60], [-.46, 90], [-.42, 140], [-.38, 120], [-.33, 200], [-.30, 210], [-.27, 150], [-.2, 110], [-.12, 175], [-.06, 160], [.02, 95], [.1, 240], [.14, 250], [.2, 230], [.26, 120], [.32, 260], [.36, 255], [.42, 140], [.5, 100]];
        g.beginPath(); g.moveTo(-w / 2, base); for (const [k, hh] of sky1) { g.lineTo(k * w, base - hh * sc); g.lineTo(k * w + w * .035, base - hh * sc); } g.lineTo(w / 2, base); g.fill();
        // cúpula del Metrópolis con su estatua
        const mx = -w * .06, my = base - 160 * sc; g.beginPath(); g.arc(mx + w * .018, my, 22 * sc, PI, 0); g.fill(); g.fillRect(mx + w * .018 - 2 * sc, my - 40 * sc, 4 * sc, 18 * sc); g.beginPath(); g.moveTo(mx + w * .018 - 14 * sc, my - 38 * sc); g.lineTo(mx + w * .018, my - 30 * sc); g.lineTo(mx + w * .018 + 14 * sc, my - 38 * sc); g.fill();
        // torres KIO inclinadas
        for (const [kx, s] of [[.38, -1], [.46, 1]]) { g.beginPath(); g.moveTo(kx * w - 14 * sc, base); g.lineTo(kx * w + 14 * sc, base); g.lineTo(kx * w + 14 * sc + s * 40 * sc, base - 230 * sc); g.lineTo(kx * w - 14 * sc + s * 40 * sc, base - 230 * sc); g.fill(); }
        if (kind === 'night') { for (let i = 0; i < 2; i++) { const cx = -w * .1 + i * w * .3, cy = base - 14 * sc; g.fillStyle = '#0a0a10'; g.beginPath(); g.moveTo(cx - 60 * sc, cy + 10 * sc); g.lineTo(cx - 52 * sc, cy - 10 * sc); g.lineTo(cx - 20 * sc, cy - 26 * sc); g.lineTo(cx + 25 * sc, cy - 26 * sc); g.lineTo(cx + 55 * sc, cy - 8 * sc); g.lineTo(cx + 60 * sc, cy + 10 * sc); g.fill(); for (const [lx, col] of [[-6, '#3d8bff'], [6, '#ff3040']]) { const rg = g.createRadialGradient(cx + lx * sc, cy - 30 * sc, 0, cx + lx * sc, cy - 30 * sc, 60 * sc); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(cx - 70 * sc, cy - 90 * sc, 140 * sc, 120 * sc); } } }
      } else if (kind === 'hero') {
        const s = h / 300, cx = 0, by = h / 2; g.fillStyle = '#0a0a10';
        g.beginPath(); g.ellipse(cx, by - 220 * s, 22 * s, 27 * s, 0, 0, TAU); g.fill(); // cabeza
        g.beginPath(); g.moveTo(cx - 52 * s, by); g.lineTo(cx - 60 * s, by - 150 * s); g.quadraticCurveTo(cx - 50 * s, by - 190 * s, cx - 15 * s, by - 195 * s); g.lineTo(cx + 15 * s, by - 195 * s); g.quadraticCurveTo(cx + 55 * s, by - 190 * s, cx + 62 * s, by - 150 * s); g.lineTo(cx + 52 * s, by); g.fill(); // chaqueta
        g.beginPath(); g.moveTo(cx + 55 * s, by - 170 * s); g.lineTo(cx + 120 * s, by - 205 * s); g.lineTo(cx + 128 * s, by - 192 * s); g.lineTo(cx + 66 * s, by - 140 * s); g.fill(); // brazo
        g.fillRect(cx + 118 * s, by - 222 * s, 46 * s, 12 * s); g.fillRect(cx + 120 * s, by - 214 * s, 11 * s, 22 * s); // pistola
        g.fillStyle = '#ffd23a'; g.globalAlpha = .9; g.beginPath(); g.moveTo(cx + 170 * s, by - 216 * s); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.lineTo(cx + 170 * s + Math.cos(a) * (i % 2 ? 8 : 20) * s, by - 216 * s + Math.sin(a) * (i % 2 ? 8 : 20) * s); } g.fill(); g.globalAlpha = 1;
        g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(cx - 18 * s, by - 228 * s, 36 * s, 7 * s); // gafas de sol
      } else {
        const s = Math.min(w, h) / 300; g.save(); g.translate(0, -h * .12); g.rotate(PI / 4); g.fillStyle = '#e1251b'; g.fillRect(-70 * s, -70 * s, 140 * s, 140 * s); g.restore(); g.fillStyle = '#1c3f94'; g.fillRect(-w / 2, -h * .12 - 22 * s, w, 44 * s); g.fillStyle = '#fff'; g.font = `900 ${34 * s}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('METRO', 0, -h * .12);
        // oso y madroño
        g.fillStyle = '#0a0a10'; const by = h / 2 - 10 * s; g.beginPath(); g.ellipse(-10 * s, by - 40 * s, 42 * s, 30 * s, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(-48 * s, by - 62 * s, 16 * s, 0, TAU); g.fill(); g.fillRect(-40 * s, by - 50 * s, 10 * s, 50 * s); g.fillRect(14 * s, by - 30 * s, 12 * s, 30 * s); g.fillRect(40 * s, by - 150 * s, 8 * s, 150 * s); g.beginPath(); g.arc(44 * s, by - 160 * s, 34 * s, 0, TAU); g.fill(); g.fillStyle = '#e1251b'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(44 * s + rnd(-24, 24) * s, by - 160 * s + rnd(-24, 24) * s, 3.5 * s, 0, TAU); g.fill(); }
      }
      g.restore(); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.strokeStyle = '#000'; g.lineWidth = 10; g.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12); g.restore();
    }
    const vg = g.createLinearGradient(0, H * .45, 0, H); vg.addColorStop(0, 'rgba(5,6,8,0)'); vg.addColorStop(1, 'rgba(5,6,8,.92)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  };
  draw(); addEventListener('resize', () => { if (host.style.display !== 'none') draw(); });
}
try { loadingArt(); } catch (e) { }
