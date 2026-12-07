// =====================================================================
//  tunnel.js — túneles viarios REALES (Calle 30 bajo Madrid Río, Pío XII,
//  Sor Ángela de la Cruz, O'Donnell, Plaza de España-Bailén, Atocha,
//  Plaza Mayor, Santa María de la Cabeza…). Datos: js/tunnels.js (OSM).
//  · Bocas con rampa en trinchera (el terreno se abre), pretiles y boca
//  · Interior con hastiales alicatados, bóveda, luminarias y marcas viales
//  · Se conducen: el coche baja de capa (no choca con lo de arriba), las
//    paredes lo contienen y en los nudos subterráneos pasa al ramal que toca
// =====================================================================
const TUN = { list: [], portals: [], ends: [], hole: new Set(), CEIL: 6.0, GATE: { tunGate: 1, virt: 1 } };
const tunSmooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
function tunDepth(T, s) {
  let k = 1;
  if (T.pa) k = Math.min(k, tunSmooth(s / T.rA));
  if (T.pb) k = Math.min(k, tunSmooth((T.L - s) / T.rB));
  return -T.D * k;
}
function tunPoint(T, s) {
  s = cl(s, 0, T.L); let i = 0; while (i < T.S.length - 2 && T.S[i + 1] < s) i++;
  const a = T.P[i], b = T.P[i + 1], L = T.S[i + 1] - T.S[i] || 1, t = (s - T.S[i]) / L;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / L, (b[1] - a[1]) / L];
}
// proyección sobre el eje: s, desvío lateral (+ derecha), dirección
function tunProj(T, x, z) {
  let best = null;
  for (let i = 0; i < T.P.length - 1; i++) {
    const a = T.P[i], b = T.P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1e-9;
    let t = ((x - a[0]) * dx + (z - a[1]) * dz) / L2; const tc = cl(t, 0, 1);
    const px = a[0] + dx * tc, pz = a[1] + dz * tc, d = hyp(x - px, z - pz);
    if (!best || d < best.d) { const L = Math.sqrt(L2), ux = dx / L, uz = dz / L; best = { d, s: T.S[i] + t * L, lat: (x - a[0]) * -uz + (z - a[1]) * ux, ux, uz, i }; }
  }
  return best;
}
function tunInit() {
  if (typeof TUNNELS === 'undefined') return;
  for (const [name, w, ow, f, pa, pb] of TUNNELS) {
    const P = []; for (let i = 0; i < f.length; i += 2) P.push([f[i], f[i + 1]]);
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = S[S.length - 1], lanes = Math.round((w - (w > 12 ? 1.6 : .8)) / 3.4) <= 2 ? 2 : 4, T = { name: name || 'Túnel', lanes, w: lanes * 3.6 + 3.2, ow, P, S, L, pa, pb, D: 8, id: TUN.list.length };
    T.rA = cl(L * (pa && pb ? .3 : .45), 35, 95); T.rB = T.rA;
    // tramo cubierto: donde el techo queda bajo tierra
    const cov = Math.min(.97, (TUN.CEIL + 1.1) / T.D);
    const inv = k => { let lo = 0, hi = 1; for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (tunSmooth(m) < k) lo = m; else hi = m; } return lo; };
    T.cA = T.pa ? inv(cov) * T.rA : 0; T.cB = T.pb ? T.L - inv(cov) * T.rB : T.L;
    if (T.cB - T.cA < 10) { T.cA = Math.min(T.cA, T.L / 2 - 5); T.cB = Math.max(T.cB, T.L / 2 + 5); }
    TUN.list.push(T);
    const a0 = tunPoint(T, 0), b0 = tunPoint(T, L);
    TUN.ends.push({ T, e: 0, x: a0[0], z: a0[1], ix: a0[2], iz: a0[3] }, { T, e: 1, x: b0[0], z: b0[1], ix: -b0[2], iz: -b0[3] });
    if (pa) TUN.portals.push({ T, e: 0, x: a0[0], z: a0[1] });
    if (pb) TUN.portals.push({ T, e: 1, x: b0[0], z: b0[1] });
  }
}
// zanjas de las rampas: fuera de la máscara (ni farolas, ni árboles, ni edificios) y agujero en el terreno
function tunReserve() {
  tunInit(); if (!TUN.list.length) return;
  for (const T of TUN.list) for (const [s0, s1] of [[T.pa ? -2 : 1, T.pa ? T.cA + 2 : 0], [T.pb ? T.cB - 2 : 1, T.pb ? T.L + 2 : 0]]) {
    if (s1 <= s0) continue;
    for (let s = s0; s <= s1; s += 2) {
      const [x, z, ux, uz] = tunPoint(T, s);
      for (let o = -(T.w / 2 + 3); o <= T.w / 2 + 3; o += 2) {
        const px = x - uz * o, pz = z + ux * o, k = mIdx(px, pz); if (k < 0) continue;
        const i = ((px - MAP.x0) / 4) | 0, j = ((pz - MAP.z0) / 4) | 0;
        TUN.hole.add(j * 100003 + i);
        if (MK[k] !== M_ROAD && MK[k] !== M_WATER) MK[k] = M_RES;
      }
    }
    // pretiles invisibles para que nadie se caiga a la zanja (los coches del túnel los ignoran)
    for (let s = Math.max(s0, 9); s < s1 - 1; s += 6) {
      const [x, z, ux, uz] = tunPoint(T, Math.min(s + 3, s1)), rot = Math.atan2(-uz, ux);
      bAdd(x, z, 6.4, T.w + .8, rot, 1.3, 0, TUN.GATE);
    }
  }
}
// textura de calzada del túnel según carriles
const _tunTex = {};
function tunRoadTex(lanes, ow) {
  const k = lanes + '_' + ow; if (_tunTex[k]) return _tunTex[k];
  const t = canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#3a3b3e'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2200; i++) { const v = 40 + Math.random() * 40; g.fillStyle = `rgba(${v},${v},${v + 3},.5)`; g.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5); }
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let l = 0; l < lanes; l++) { const c = (l + .5) / lanes * W; g.fillRect(c - W / lanes * .28, 0, W / lanes * .14, H); g.fillRect(c + W / lanes * .14, 0, W / lanes * .14, H); }
    g.fillStyle = '#e8e6dc'; g.fillRect(5, 0, 5, H); g.fillRect(W - 10, 0, 5, H);
    for (let l = 1; l < lanes; l++) { const x = l / lanes * W; if (!ow && l === lanes / 2) { g.fillRect(x - 5, 0, 3, H); g.fillRect(x + 2, 0, 3, H); } else g.fillRect(x - 2, 0, 4, H * .45); }
  }, null, true);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (_tunTex[k] = t);
}
function tunBuildMeshes() {
  if (!TUN.list.length) return;
  const tile = canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#d9dcd8'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(80,90,90,.35)'; g.lineWidth = 2; for (let x = 0; x <= W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H * .62); g.stroke(); } for (let y = 0; y <= H * .62; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#7d8079'; g.fillRect(0, H * .62, W, H * .38); g.fillStyle = '#e2b11a'; g.fillRect(0, H * .58, W, H * .04);
    for (let i = 0; i < 1400; i++) { const v = 105 + Math.random() * 40; g.fillStyle = `rgba(${v},${v},${v - 4},.25)`; g.fillRect(Math.random() * W, H * .62 + Math.random() * H * .38, 1.5, 1.5); }
    g.fillStyle = 'rgba(20,20,20,.25)'; g.fillRect(0, H * .55, W, H * .03);
  }, null, true);
  tile.wrapS = THREE.RepeatWrapping;
  const conc = canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#9a9890'; g.fillRect(0, 0, W, H); for (let i = 0; i < 1500; i++) { const v = 120 + Math.random() * 60; g.fillStyle = `rgba(${v},${v},${v - 6},.35)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); } g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, H - 6, W, 6); }, null, true);
  conc.wrapS = conc.wrapT = THREE.RepeatWrapping;
  const MW = new THREE.MeshStandardMaterial({ map: tile, roughness: .45, emissive: 0x6a6a64, emissiveMap: tile, emissiveIntensity: .55, envMapIntensity: .15, side: THREE.DoubleSide });
  const MC = new THREE.MeshStandardMaterial({ color: 0x6a6a68, roughness: .9, emissive: 0x2a2a28, envMapIntensity: .05, side: THREE.DoubleSide });
  const MP = new THREE.MeshStandardMaterial({ map: conc, roughness: .85, side: THREE.DoubleSide });
  const ML = new THREE.MeshBasicMaterial({ color: 0xfff4dc, toneMapped: false, side: THREE.DoubleSide });
  const MLs = new THREE.MeshBasicMaterial({ color: 0x3ad07a, toneMapped: false, side: THREE.DoubleSide });
  const byLanes = new Map();
  const mkB = () => ({ p: [], n: [], u: [] });
  const quad = (B, a, b, c, d, n, ua, ub, uc, ud) => { for (const [p, q] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) { B.p.push(p[0], p[1], p[2]); B.n.push(n[0], n[1], n[2]); B.u.push(q[0], q[1]); } };
  const W = mkB(), C = mkB(), PP = mkB(), LI = mkB(), SG = mkB(), FANS = [], VMS = [], EXITS = [];
  for (const T of TUN.list) {
    const lanes = T.lanes, key = lanes + '_' + T.ow;
    const R0 = byLanes.get(key) || byLanes.set(key, mkB()).get(key), R1 = byLanes.get(key + '_c') || byLanes.set(key + '_c', mkB()).get(key + '_c');
    const hw = T.w / 2, step = 4, n = Math.max(2, Math.ceil(T.L / step));
    const yAt = (x, z, s) => hAt(x, z) + tunDepth(T, s);
    const s0 = T.pa ? -6 : 0, s1 = T.pb ? T.L + 6 : T.L;
    const ss = [s0]; for (let k = 1; k < n; k++) ss.push(T.L * k / n); ss.push(s1);
    let prev = null;
    for (const s of ss) {
      const sc = cl(s, 0, T.L), [cx, cz] = tunPoint(T, sc); let [, , ux, uz] = tunPoint(T, sc);
      let x = cx, z = cz; if (s < 0) { x -= ux * -s; z -= uz * -s; } if (s > T.L) { x += ux * (s - T.L); z += uz * (s - T.L); }
      const rx = -uz, rz = ux, y = yAt(x, z, sc), cov = sc > T.cA + .01 && sc < T.cB - .01;
      const cur = { s, x, z, y, rx, rz, cov, g: hAt(x, z) };
      if (prev) {
        const a = prev, b = cur, L = hyp(b.x - a.x, b.z - a.z) || 1;
        const pL = (q, o, yy) => [q.x + q.rx * o, yy, q.z + q.rz * o];
        // calzada
        const R = a.cov && b.cov ? R1 : R0;
        quad(R, pL(a, -hw, a.y + .03), pL(a, hw, a.y + .03), pL(b, hw, b.y + .03), pL(b, -hw, b.y + .03), [0, 1, 0], [0, a.s / 9], [1, a.s / 9], [1, b.s / 9], [0, b.s / 9]);
        for (const sd of [-1, 1]) {
          // hastiales: en lo cubierto hasta el techo; en la rampa hasta el pretil
          const ta = a.cov || b.cov ? a.y + TUN.CEIL : a.g + .9, tb = a.cov || b.cov ? b.y + TUN.CEIL : b.g + .9;
          if (ta - a.y > .05 || tb - b.y > .05) {
            const nn = [-a.rx * sd, 0, -a.rz * sd], H = TUN.CEIL;
            quad(a.cov || b.cov ? W : PP, pL(a, hw * sd, a.y), pL(b, hw * sd, b.y), pL(b, hw * sd, tb), pL(a, hw * sd, ta), nn, [a.s / 8, 0], [b.s / 8, 0], [b.s / 8, (tb - b.y) / H], [a.s / 8, (ta - a.y) / H]);
            if (!(a.cov || b.cov)) { // pretil: cara superior y explanada de hormigón alrededor de la zanja
              quad(PP, pL(a, hw * sd, ta), pL(b, hw * sd, tb), pL(b, (hw + .45) * sd, tb), pL(a, (hw + .45) * sd, ta), [0, 1, 0], [0, 0], [1, 0], [1, .1], [0, .1]);
              quad(PP, pL(a, (hw + .45) * sd, ta), pL(b, (hw + .45) * sd, tb), pL(b, (hw + .45) * sd, b.g + .04), pL(a, (hw + .45) * sd, a.g + .04), nn.map(v => -v), [0, 0], [1, 0], [1, .1], [0, .1]);
              quad(PP, pL(a, (hw + .45) * sd, a.g + .05), pL(b, (hw + .45) * sd, b.g + .05), pL(b, (hw + 6.5) * sd, b.g + .05), pL(a, (hw + 6.5) * sd, a.g + .05), [0, 1, 0], [a.s / 6, 0], [b.s / 6, 0], [b.s / 6, 1], [a.s / 6, 1]);
            }
          }
        }
        if (a.cov && b.cov) {
          quad(C, pL(a, -hw, a.y + TUN.CEIL), pL(a, hw, a.y + TUN.CEIL), pL(b, hw, b.y + TUN.CEIL), pL(b, -hw, b.y + TUN.CEIL), [0, -1, 0], [0, 0], [1, 0], [1, 1], [0, 1]);
          // luminarias en línea corrida en lo alto de los dos hastiales (como en Calle 30)
          for (const sd of [-1, 1]) { const o = (hw - .07) * sd, y0a = a.y + TUN.CEIL - 1.15, y0b = b.y + TUN.CEIL - 1.15, t0 = .03, t1 = .97;
            const A = [a.x + (b.x - a.x) * t0, 0, a.z + (b.z - a.z) * t0], B = [a.x + (b.x - a.x) * t1, 0, a.z + (b.z - a.z) * t1], ya = y0a + (y0b - y0a) * t0, yb = y0a + (y0b - y0a) * t1;
            quad(LI, [A[0] + a.rx * o, ya, A[2] + a.rz * o], [B[0] + a.rx * o, yb, B[2] + a.rz * o], [B[0] + a.rx * o, yb + .3, B[2] + a.rz * o], [A[0] + a.rx * o, ya + .3, A[2] + a.rz * o], [-a.rx * sd, 0, -a.rz * sd], [0, 0], [1, 0], [1, 1], [0, 1]); }
          // equipamiento: ventiladores de chorro por parejas, paneles de mensaje variable y salidas de emergencia
          { const ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, my = (a.y + b.y) / 2;
            if (Math.floor(a.s / 130) !== Math.floor(b.s / 130) && a.s > T.cA + 30 && b.s < T.cB - 30) for (const o of [-hw * .32, hw * .32]) FANS.push([mx + a.rx * o, my + TUN.CEIL - .85, mz + a.rz * o, Math.atan2(ux, uz)]);
            if (Math.floor((a.s + 190) / 380) !== Math.floor((b.s + 190) / 380) && a.s > T.cA + 15 && b.s < T.cB - 15) VMS.push([mx, my + TUN.CEIL - 1.05, mz, Math.atan2(-ux, -uz), T.w * .62, T.id + Math.floor(a.s), T.ow]);
            if (Math.floor((a.s + 100) / 200) !== Math.floor((b.s + 100) / 200) && a.s > T.cA + 20 && b.s < T.cB - 20) { const sd = Math.floor(a.s / 200) % 2 ? 1 : -1, o = (hw - .03) * sd; EXITS.push([mx + a.rx * o, my, mz + a.rz * o, Math.atan2(-a.rx * sd, -a.rz * sd)]); }
          }
          if (Math.floor(a.s / 50) !== Math.floor(b.s / 50)) { const yy = a.y + 1, sd = 1, o = hw * sd - .03;
            quad(SG, pL(a, o, yy), pL(a, o, yy + .35), [a.x + a.rx * o + (b.x - a.x) / L * .7, yy + .35, a.z + a.rz * o + (b.z - a.z) / L * .7], [a.x + a.rx * o + (b.x - a.x) / L * .7, yy, a.z + a.rz * o + (b.z - a.z) / L * .7], [-a.rx, 0, -a.rz], [0, 0], [0, 1], [1, 1], [1, 0]); }
        }
        // boca: frente de hormigón entre el techo y la superficie
        if (a.cov !== b.cov) {
          const q = a.cov ? a : b, top = q.g + 1.1, bot = q.y + TUN.CEIL - .3;
          if (top > bot) { const nn = a.cov ? [(b.x - a.x) / L, 0, (b.z - a.z) / L] : [(a.x - b.x) / L, 0, (a.z - b.z) / L];
            quad(PP, pL(q, -hw - .45, bot), pL(q, hw + .45, bot), pL(q, hw + .45, top), pL(q, -hw - .45, top), nn, [0, 0], [3, 0], [3, 1], [0, 1]);
            // losa sobre la boca (tapa los restos del agujero del terreno)
            const o = a.cov ? -1 : 1, ux = (b.x - a.x) / L * o, uz = (b.z - a.z) / L * o, f = [q.x - ux * 7, 0, q.z - uz * 7];
            quad(PP, [q.x + q.rx * (-hw - 6.5), q.g + .06, q.z + q.rz * (-hw - 6.5)], [q.x + q.rx * (hw + 6.5), q.g + .06, q.z + q.rz * (hw + 6.5)], [f[0] + q.rx * (hw + 6.5), hAt(f[0], f[2]) + .06, f[2] + q.rz * (hw + 6.5)], [f[0] + q.rx * (-hw - 6.5), hAt(f[0], f[2]) + .06, f[2] + q.rz * (-hw - 6.5)], [0, 1, 0], [0, 0], [1, 0], [1, 1], [0, 1]);
            quad(PP, pL(q, -hw - .45, top), pL(q, hw + .45, top), [q.x + q.rx * (hw + .45) - ux * .6, top, q.z + q.rz * (hw + .45) - uz * .6], [q.x + q.rx * (-hw - .45) - ux * .6, top, q.z + q.rz * (-hw - .45) - uz * .6], [0, 1, 0], [0, 0], [1, 0], [1, .1], [0, .1]);
          }
        }
      }
      prev = cur;
    }
  }
  const mk = (B, m, shadow) => { if (!B.p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.computeBoundingSphere(); const ms = new THREE.Mesh(g, m); ms.receiveShadow = !m.userData.noRecv; ms.castShadow = !!shadow; ms.frustumCulled = true; scene.add(ms); return ms; };
  for (const [k, B] of byLanes) { const [l, ow] = k.split('_').map(Number); { const tx = tunRoadTex(l, ow), cov = k.endsWith('_c'), mt = new THREE.MeshStandardMaterial({ map: tx, roughness: cov ? .75 : .8, envMapIntensity: cov ? .04 : 1, emissive: cov ? 0xfff0dc : 0, emissiveMap: cov ? tx : null, emissiveIntensity: cov ? 2.6 : 0 }); mt.userData.noRecv = cov; mk(B, mt); } }
  MW.userData.noRecv = MC.userData.noRecv = true; // dentro no entran las sombras de lo que hay encima
  mk(W, MW, true); mk(C, MC, true); mk(PP, MP, true); mk(LI, ML); mk(SG, MLs);
  const o3 = new THREE.Object3D();
  const inst = (geo, mat, list, set) => { if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { set(q); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); }); im.computeBoundingSphere && im.computeBoundingSphere(); im.frustumCulled = false; scene.add(im); return im; };
  // ventiladores de chorro (carcasa, silenciadores y soporte)
  { const b = new GB(); b.add(new THREE.CylinderGeometry(.62, .62, 2.2, 16, 1, true), 0x9ea3a6, 0, 0, 0, PI / 2, 0, 0, 1, 1, 1, .45, .5);
    for (const zz of [-1.65, 1.65]) b.add(new THREE.CylinderGeometry(.56, .62, 1.1, 16, 1, true), 0x8a8f92, 0, 0, zz, PI / 2, 0, 0, 1, 1, 1, .4, .5);
    for (const zz of [-2.18, 2.18]) b.add(new THREE.CircleGeometry(.56, 16), 0x1a1b1d, 0, 0, zz, 0, zz > 0 ? 0 : PI, 0);
    b.add(new THREE.BoxGeometry(.12, .5, 1.6), 0x55585a, 0, .75, 0);
    const g = b.build ? b.build() : b.geo(); inst(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .6, side: THREE.DoubleSide }), FANS, q => { o3.position.set(q[0], q[1], q[2]); o3.rotation.set(0, q[3], 0); o3.scale.set(1, 1, 1); }); }
  // paneles de mensaje variable (LED ámbar)
  { const MSG = [['CALLE 30', 'TRÁFICO FLUIDO'], ['PRECAUCIÓN', 'MANTENGA DISTANCIA'], ['VELOCIDAD', 'MÁX. 70 km/h'], ['NO CAMBIE', 'DE CARRIL'], ['EN CASO DE AVERÍA', 'USE EL ARCÉN'], ['SINTONICE', 'RADIO 98.1 FM']];
    MSG.forEach((m, k) => { const list = VMS.filter(q => q[5] % MSG.length === k); if (!list.length) return;
      const tx = canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffb21e'; g.font = 'bold 44px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m[0], W / 2, 36); g.fillText(m[1], W / 2, 92);
        g.fillStyle = 'rgba(0,0,0,.55)'; for (let x = 0; x < W; x += 4) g.fillRect(x, 0, 1.5, H); for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5); }, null, true);
      const front = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), body = new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: .6, metalness: .4 });
      inst(new THREE.BoxGeometry(1, 1.25, .45), [body, body, body, body, front, front], list, q => { o3.position.set(q[0], q[1], q[2]); o3.rotation.set(0, q[3], 0); o3.scale.set(Math.min(q[4], 9), 1, 1); }); }); }
  // salidas de emergencia: puerta verde con cartel luminoso
  { const tx = canvasTex(256, 320, (g, W, H) => { g.fillStyle = '#d9dcd8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1f8a4c'; g.fillRect(28, 70, 200, 250); g.fillStyle = '#167040'; g.fillRect(44, 86, 168, 234);
      g.fillStyle = '#d8d8d0'; g.fillRect(180, 190, 22, 8); g.fillStyle = '#18a85a'; g.fillRect(8, 6, 240, 54); g.fillStyle = '#fff'; g.font = 'bold 21px sans-serif'; g.textAlign = 'center'; g.fillText('SALIDA DE', 150, 28); g.fillText('EMERGENCIA', 150, 52);
      g.beginPath(); g.arc(34, 18, 6, 0, TAU); g.fill(); g.fillRect(29, 25, 9, 16); g.fillRect(22, 40, 8, 14); g.fillRect(37, 40, 8, 14); g.fillStyle = '#ffffff'; g.fillRect(70, 250, 116, 26); g.fillStyle = '#167040'; g.font = 'bold 18px sans-serif'; g.fillText('SOS', 128, 270); }, null, true);
    inst(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .45, roughness: .5 }), EXITS, q => { o3.position.set(q[0], q[1] + 1.5, q[2]); o3.rotation.set(0, q[3], 0); o3.scale.set(1, 1, 1); }); }
  console.log('Túneles: ventiladores', FANS.length, 'paneles', VMS.length, 'salidas', EXITS.length);
  console.log('Túneles:', TUN.list.length, 'bocas', TUN.portals.length);
}
// agujero del terreno sobre las rampas (alpha de la textura de usos del suelo)
function tunPunchGround(img, W, H) {
  for (const k of TUN.hole) { const i = k % 100003, j = Math.round((k - i) / 100003); if (i >= 0 && j >= 0 && i < W && j < H) img.data[(j * W + i) * 4 + 3] = 0; }
}

// ---------------- conducción ----------------
function tunEnter(v) {
  if (v.d.air || v.tun) return;
  // basta con estar dentro de la zanja de una rampa (da igual el ángulo, la velocidad o si vas marcha atrás):
  // antes había que entrar casi recto y rápido o te comías el pretil invisible
  for (const p of TUN.portals) {
    if (Math.abs(p.x - v.x) > 110 || Math.abs(p.z - v.z) > 110) continue;
    const T = p.T, pr = tunProj(T, v.x, v.z);
    const inS = p.e === 0 ? pr.s > -1.5 && pr.s < T.cA + 1 : pr.s > T.cB - 1 && pr.s < T.L + 1.5;
    if (inS && Math.abs(pr.lat) < T.w / 2 + .3) { v.tun = { T, s: pr.s, dy: 0, gr: 0 }; if (v === player.veh) UI.toast('🚇 ' + T.name); return; }
  }
}
function tunStep(v, dt) {
  if (!v.tun) { if (v.driver === player || v === player.veh) tunEnter(v); return; }
  let t = v.tun, T = t.T, pr = tunProj(T, v.x, v.z);
  // fin del ramal
  for (let guard = 0; guard < 3 && (pr.s < -.3 || pr.s > T.L + .3); guard++) {
    const e = pr.s < 0 ? 0 : 1;
    if ((e === 0 && T.pa) || (e === 1 && T.pb)) { v.tun = null; return; }   // sale por la boca
    const end = TUN.ends.find(q => q.T === T && q.e === e), sp = hyp(v.vx, v.vz) || 1;
    let best = null, bd = -2;
    for (const q of TUN.ends) { if (q.T === T || Math.abs(q.x - end.x) > 9 || Math.abs(q.z - end.z) > 9 || hyp(q.x - end.x, q.z - end.z) > 9) continue;
      const d = (v.vx * q.ix + v.vz * q.iz) / sp; if (d > bd) { bd = d; best = q; } }
    if (!best) { // fondo de saco: tope
      const [x, z, ux, uz] = tunPoint(T, e ? T.L : 0), o = e ? -1 : 1; v.x = x + ux * o * .3 - uz * pr.lat; v.z = z + uz * o * .3 + ux * pr.lat;
      const vn = v.vx * ux + v.vz * uz; v.vx -= ux * vn * 1.4; v.vz -= uz * vn * 1.4; if (Math.abs(vn) > 6) vehDamage(v, Math.abs(vn) * 5);
      pr = tunProj(T, v.x, v.z); break; }
    t.T = T = best.T; pr = tunProj(T, v.x, v.z);
    if (v === player.veh && T.name && T.name !== t.nm) { t.nm = T.name; UI.toast('🚇 ' + T.name); }
  }
  t.s = cl(pr.s, 0, T.L);
  // hastiales
  const r = (v.d.W || 1.8) / 2, lim = T.w / 2 - r - .05;
  if (Math.abs(pr.lat) > lim) {
    const sg = Math.sign(pr.lat), nx = -pr.uz * sg, nz = pr.ux * sg, ex = Math.abs(pr.lat) - lim;
    v.x -= nx * ex; v.z -= nz * ex;
    const vn = v.vx * nx + v.vz * nz; if (vn > 0) { v.vx -= nx * vn * 1.3; v.vz -= nz * vn * 1.3; v.vx *= .97; v.vz *= .97;
      if (vn > 2.5) { if (vn > 6) vehDamage(v, vn * 3); if (typeof vehDeform === 'function' && vn > 5) vehDeform(v, v.x + nx * r, v.z + nz * r, vn * .6); FX.sparks(v.x + nx * r, GY(v.x, v.z) + t.dy + .4, v.z + nz * r, -nx, .5, -nz, 6); if (v === player.veh) AU.punch && AU.punch(); } }
  }
  t.dy = tunDepth(T, t.s);
  const f = fw(v.h), al = f[0] * pr.ux + f[1] * pr.uz;
  t.gr = (tunDepth(T, t.s + 1) - tunDepth(T, t.s - 1)) / 2 * al;
}
const _ivT = integrateVehicle;
integrateVehicle = function (v, dt) { _ivT(v, dt); if (TUN.list.length && !v.d.air) tunStep(v, dt); };
// cámara dentro del túnel: no atraviesa hastiales ni bóveda
function tunCamDist(v, ct, bx, by, bz, dist) {
  const T = v.tun.T;
  for (let t = .3; t < dist; t += .25) {
    const x = ct.x + bx * t, z = ct.z + bz * t, y = ct.y + by * t, pr = tunProj(T, x, z), s = cl(pr.s, 0, T.L);
    const fl = hAt(x, z) + tunDepth(T, s), cov = s > T.cA && s < T.cB;
    if (Math.abs(pr.lat) > T.w / 2 - .35 && (cov || y < hAt(x, z))) return Math.max(.4, t - .3);
    if (y < fl + .3 || (cov && y > fl + TUN.CEIL - .3)) return Math.max(.4, t - .3);
  }
  return dist;
}
// no se puede uno bajar dentro del túnel (si es forzoso, sale por la boca más cercana)
const _exitT = exitVehicle;
exitVehicle = function (force) {
  const v = player.veh;
  if (v && v.tun && !force) { notify('🚇 No puedes bajarte dentro del túnel. Sal por una boca.'); return; }
  _exitT(force);
  if (v && v.tun && !player.veh) {
    let best = null, bd = 1e9; for (const p of TUN.portals) { const d = hyp(p.x - player.x, p.z - player.z); if (d < bd) { bd = d; best = p; } }
    if (best) { const [x, z, ux, uz] = tunPoint(best.T, best.e ? best.T.L : 0), o = best.e ? 1 : -1; player.x = x + ux * o * 8 - uz * (best.T.w / 2 + 3); player.z = z + uz * o * 8 + ux * (best.T.w / 2 + 3); player.y = 0; }
  }
};
// luz del túnel: al entrar en lo cubierto se apaga el sol y manda la iluminación cálida de las luminarias
TUN.k = 0;
const _skyT = skyUpdate;
skyUpdate = function (dt) {
  _skyT(dt);
  const v = player.veh, T = v && v.tun && v.tun.T, s = T ? v.tun.s : 0;
  const tgt = T ? cl(Math.min(s - T.cA, T.cB - s) / 25 + .3, 0, 1) : 0;
  TUN.k += (tgt - TUN.k) * Math.min(1, (dt || .016) * 3);
  if (TUN.k > .01) {
    const k = TUN.k;
    sun.intensity *= 1 - k;
    hemi.intensity = lerp(hemi.intensity, .95, k);
    hemi.color.lerp(_tunWarm, k); hemi.groundColor.lerp(_tunWarmG, k);
    scene.fog.density *= 1 - k * .7;
  }
};
const _tunWarm = new THREE.Color(1, .9, .74), _tunWarmG = new THREE.Color(.55, .5, .42);
