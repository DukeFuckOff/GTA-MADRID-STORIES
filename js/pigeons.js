// =====================================================================
//  pigeons.js — palomas de Madrid
//  · Bandadas en plazas, aceras y parques alrededor del jugador
//  · Andan a saltitos picoteando el suelo y cabeceando, se arrullan
//  · Si pasas corriendo, con el coche o pegas un tiro salen volando todas a
//    la vez (aleteo y sonido), se posan en la cornisa de un edificio cercano
//    y al rato bajan planeando a otra parte de la plaza
//  · De vez en cuando alguna te deja un regalito
//  Todas en 3 InstancedMesh (cuerpo y dos alas) → muy baratas
// =====================================================================
const PIG = { flocks: [], birds: [], max: 110, im: null, wl: null, wr: null, t: 0, poopT: 0 };
function pigInit() {
  if (PIG.im) return;
  const b = new GB();
  b.add(new THREE.SphereGeometry(1, 10, 8), 0x8d9096, 0, .16, 0, 0, 0, 0, .09, .085, .15);        // cuerpo
  b.add(new THREE.SphereGeometry(1, 8, 6), 0x5d6168, 0, .2, .1, 0, 0, 0, .055, .06, .06);          // cuello
  b.add(new THREE.SphereGeometry(1, 8, 6), 0x3f6a5a, 0, .215, .115, 0, 0, 0, .05, .035, .045);     // tornasol verde
  b.add(new THREE.SphereGeometry(1, 8, 6), 0x55595f, 0, .26, .15, 0, 0, 0, .042, .04, .045);       // cabeza
  b.add(new THREE.ConeGeometry(.012, .04, 5).rotateX(PI / 2), 0x2a2a2a, 0, .255, .2, 0, 0, 0, 1, 1, 1); // pico
  b.add(new THREE.SphereGeometry(1, 5, 4), 0xc04010, 0, .27, .175, 0, 0, 0, .009, .009, .006);     // ojo
  b.add(new THREE.BoxGeometry(.11, .015, .12), 0x45484d, 0, .15, -.17, -.15, 0, 0, 1, 1, 1);        // cola
  b.add(new THREE.BoxGeometry(.11, .02, .03), 0x30333a, 0, .17, -.08, 0, 0, 0, 1.6, 1, 1);           // franja del ala
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(.006, .006, .08, 4), 0xc85a50, s * .03, .04, .01, 0, 0, 0, 1, 1, 1); // patas
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 });
  PIG.im = new THREE.InstancedMesh(b.build(), mat, PIG.max);
  const wg = new THREE.BoxGeometry(.26, .012, .13).translate(.13, 0, -.02);
  const wc = wg.attributes.position, cols = new Float32Array(wc.count * 3);
  for (let i = 0; i < wc.count; i++) { const tip = wc.getX(i) > .2; cols[i * 3] = cols[i * 3 + 1] = tip ? .22 : .5; cols[i * 3 + 2] = tip ? .25 : .54; }
  wg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide });
  PIG.wl = new THREE.InstancedMesh(wg, wm, PIG.max); PIG.wr = new THREE.InstancedMesh(wg, wm, PIG.max);
  for (const m of [PIG.im, PIG.wl, PIG.wr]) { m.count = 0; m.frustumCulled = false; m.castShadow = true; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PIG.max * 3).fill(1), 3); scene.add(m); }
}
const PIG_OK = v => v === M_PLAZA || v === M_WALK || v === M_PARK || v === M_PATH;
function pigSpot(px, pz, rMin, rMax) {
  for (let t = 0; t < 30; t++) {
    const a = rnd(0, TAU), r = rnd(rMin, rMax), x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r, v = mGet(x, z);
    if (!PIG_OK(v)) continue;
    if (v !== M_PLAZA && Math.random() < .5) continue; // les gustan más las plazas
    if (bAt(x, z, .3, 1) >= 0) continue;
    return [x, z];
  }
  return null;
}
// cornisa o azotea de un edificio cercano
function pigRoost(x, z) {
  for (let t = 0; t < 14; t++) {
    const a = rnd(0, TAU), r = rnd(12, 45), qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r, id = bAt(qx, qz, 0, 1);
    if (id >= 0) { const top = BLD.y0[id] + BLD.h[id]; if (top - hAt(qx, qz) < 70) return [qx, top + .05, qz]; }
  }
  return null;
}
const PIG_TINT = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [.75, .75, .78], [1.25, 1.22, 1.2], [1.1, .85, .7], [.55, .55, .58], [1.5, 1.5, 1.5]];
function pigSpawnFlock(x, z) {
  const n = 5 + ri(10), F = { x, z, birds: [] };
  for (let k = 0; k < n && PIG.birds.length < PIG.max; k++) {
    const p = { F, x: x + rnd(-3, 3), z: z + rnd(-3, 3), y: 0, h: rnd(0, TAU), st: 'g', t: rnd(.5, 3), tx: 0, ty: 0, tz: 0, vx: 0, vy: 0, vz: 0, ph: rnd(0, 6), flap: 0, peck: 0, sz: rnd(.9, 1.1), tint: pick(PIG_TINT), hop: 0, air: 0 };
    p.y = hAt(p.x, p.z); F.birds.push(p); PIG.birds.push(p);
  }
  PIG.flocks.push(F);
}
function pigScare(F, ox, oz) {
  if (F.flying > 0) return;
  const roost = pigRoost(F.x, F.z), land = pigSpot(F.x, F.z, 25, 60);
  F.flying = 1;
  for (const p of F.birds) {
    if (p.st === 'f') continue;
    const a = Math.atan2(p.x - ox, p.z - oz) + rnd(-.9, .9);
    p.st = 'f'; p.vx = Math.sin(a) * rnd(3, 5); p.vz = Math.cos(a) * rnd(3, 5); p.vy = rnd(3.5, 5.5); p.air = 0;
    if (roost && Math.random() < .7) { p.tx = roost[0] + rnd(-4, 4); p.ty = roost[1]; p.tz = roost[2] + rnd(-4, 4); p.roost = 1; }
    else if (land) { p.tx = land[0] + rnd(-3, 3); p.tz = land[1] + rnd(-3, 3); p.ty = hAt(p.tx, p.tz); p.roost = 0; }
    else { p.tx = p.x + p.vx * 8; p.tz = p.z + p.vz * 8; p.ty = hAt(p.tx, p.tz); p.roost = 0; }
  }
  if (land) { F.x = land[0]; F.z = land[1]; }
  const dp = hyp(F.x - player.x, F.z - player.z), at = AU.att ? AU.att(F.x, F.z) : Math.max(0, 1 - dp / 60);
  for (let k = 0; k < 7; k++) AU.tone(rnd(90, 160), .05, .05 * at, 'triangle', k * .045 + rnd(0, .02), .6);
}
function pigUpdate(dt) {
  if (G.state !== 'play' || G.inside) { if (PIG.im) PIG.im.count = PIG.wl.count = PIG.wr.count = 0; return; }
  pigInit();
  const px = player.veh ? player.veh.x : player.x, pz = player.veh ? player.veh.z : player.z;
  // aparecer / desaparecer bandadas
  PIG.t -= dt;
  if (PIG.t <= 0) { PIG.t = .8;
    if (PIG.flocks.length < 7 && PIG.birds.length < PIG.max - 14) { const s = pigSpot(px, pz, 25, 110); if (s && !PIG.flocks.some(F => hyp(F.x - s[0], F.z - s[1]) < 25)) pigSpawnFlock(s[0], s[1]); }
    for (let i = PIG.flocks.length - 1; i >= 0; i--) { const F = PIG.flocks[i]; if (hyp(F.x - px, F.z - pz) > 170) { PIG.birds = PIG.birds.filter(p => p.F !== F); PIG.flocks.splice(i, 1); } }
  }
  const run = !player.veh && hyp(player.vx || 0, player.vz || 0) > 3.5, loud = (G.T - (G.lastShot || -99)) < .5, vs = player.veh ? hyp(player.veh.vx || 0, player.veh.vz || 0) : 0;
  for (const F of PIG.flocks) {
    const d = hyp(F.x - px, F.z - pz);
    if (F.flying > 0) F.flying = PIG.birds.some(p => p.F === F && p.st === 'f') ? 1 : 0;
    if (!F.flying && (d < (player.veh ? (vs > 2 ? 14 : 4) : run ? 7 : 2.2) || (loud && d < 60))) pigScare(F, px, pz);
    // cada mucho, los de la azotea bajan solos
    if (!F.flying && Math.random() < dt * .02 && F.birds.some(p => p.st === 'r')) { const s = pigSpot(F.x, F.z, 5, 25); if (s) { F.x = s[0]; F.z = s[1]; for (const p of F.birds) if (p.st === 'r') { p.st = 'f'; p.vx = 0; p.vz = 0; p.vy = 1; p.roost = 0; p.tx = s[0] + rnd(-3, 3); p.tz = s[1] + rnd(-3, 3); p.ty = hAt(p.tx, p.tz); } } }
  }
  const M = new THREE.Matrix4(), W = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  let n = 0;
  for (const p of PIG.birds) {
    p.ph += dt;
    if (p.st === 'g') { // en el suelo: pasos, picotazos y cabeceo
      p.t -= dt;
      if (p.t <= 0) { const r = Math.random(); if (r < .45) { p.mv = rnd(.8, 2.5); p.h += rnd(-1.5, 1.5); } else p.mv = 0; p.peck = r > .45 && r < .8 ? rnd(.6, 2) : 0; p.t = rnd(.8, 3); }
      if (p.mv > 0) { p.mv -= dt; const f = fw(p.h), sp = .55, nx = p.x + f[0] * sp * dt, nz = p.z + f[1] * sp * dt;
        // no se alejan mucho de la bandada
        if (hyp(nx - p.F.x, nz - p.F.z) > 5) p.h = Math.atan2(p.F.x - p.x, p.F.z - p.z);
        if (PIG_OK(mGet(nx, nz)) && bAt(nx, nz, .1, .5) < 0) { p.x = nx; p.z = nz; } else p.h += 2; }
      p.peck = Math.max(0, p.peck - dt);
      p.y = hAt(p.x, p.z);
      // arrullo
      if (Math.random() < dt * .015) { const dd = hyp(p.x - player.x, p.z - player.z); if (dd < 15) { const a = .045 * (1 - dd / 15); AU.tone(rnd(330, 380), .22, a, 'sine', 0, .82); AU.tone(rnd(300, 340), .32, a * .8, 'sine', .2, .9); } }
    } else if (p.st === 'r') { p.peck = 0; if (Math.random() < dt * .3) p.h += rnd(-1, 1); }
    else { // volando: sube, va al destino y aterriza frenando
      p.air += dt;
      const dx = p.tx - p.x, dz = p.tz - p.z, dh = hyp(dx, dz), want = p.ty + Math.min(18, dh * .45) + (p.air < 1 ? 4 : 0);
      const sp = Math.min(9, 1.5 + dh * .9), ax = dh > .1 ? dx / dh * sp - p.vx : -p.vx, az = dh > .1 ? dz / dh * sp - p.vz : -p.vz;
      p.vx += ax * Math.min(1, dt * 1.6); p.vz += az * Math.min(1, dt * 1.6); p.vy += ((dh < 4 ? (p.ty - p.y) * 2 : (want - p.y)) * 1.2 - p.vy) * Math.min(1, dt * 2.2);
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (hyp(p.vx, p.vz) > .4) p.h = Math.atan2(p.vx, p.vz);
      if (dh < .6 && Math.abs(p.y - p.ty) < .5 && p.air > .8) { p.y = p.ty; p.vx = p.vz = p.vy = 0; p.st = p.roost ? 'r' : 'g'; p.t = rnd(1, 3); }
      if (p.air > 25) { p.x = p.tx; p.z = p.tz; p.y = p.ty; p.st = p.roost ? 'r' : 'g'; }
      // regalito
      if (!player.veh && p.y - hAt(player.x, player.z) > 3 && hyp(p.x - player.x, p.z - player.z) < 1.2 && G.T - PIG.poopT > 60 && Math.random() < dt * .8) { PIG.poopT = G.T; notify('🐦 Te ha cagado una paloma encima. Dicen que da suerte 🍀'); }
    }
    if (hyp(p.x - px, p.z - pz) > 140) continue;
    const fly = p.st === 'f', flap = fly ? Math.sin(p.ph * (p.vy > .5 || p.air < 1 ? 26 : 14)) * (hyp(p.vx, p.vz) > 6 && p.vy < 0 ? .25 : 1) : 0;
    const bob = p.st === 'g' && p.mv > 0 ? Math.abs(Math.sin(p.ph * 9)) * .015 : 0, pk = p.peck > 0 ? Math.max(0, Math.sin(p.ph * 7)) * .55 : 0;
    E.set(fly ? -Math.max(-.5, Math.min(.5, p.vy * .08)) : pk, p.h, 0, 'YXZ'); Q.setFromEuler(E); V.set(p.x, p.y + bob, p.z); S.setScalar(p.sz);
    M.compose(V, Q, S); PIG.im.setMatrixAt(n, M); PIG.im.instanceColor.setXYZ(n, ...p.tint);
    for (const [im, s] of [[PIG.wl, -1], [PIG.wr, 1]]) {
      const ang = fly ? flap * 1.1 + .1 : -1.35; // plegadas en el suelo
      W.makeRotationZ(s * ang); const T = new THREE.Matrix4().makeTranslation(s * .06, .19, -.02); const Sx = new THREE.Matrix4().makeScale(s, 1, fly ? 1 : .9);
      const R = M.clone().multiply(T).multiply(W).multiply(Sx); if (!fly) R.multiply(new THREE.Matrix4().makeRotationY(s * .35 * 0));
      im.setMatrixAt(n, R); im.instanceColor.setXYZ(n, ...p.tint);
    }
    n++;
  }
  for (const m of [PIG.im, PIG.wl, PIG.wr]) { m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
}
{ const _ru = realUpdate; realUpdate = function (dt) { _ru(dt); try { pigUpdate(dt); } catch (e) { if (!PIG.err) { PIG.err = 1; console.warn('palomas', e); } } }; }
