// =====================================================================
//  boats.js — barcas de remo del Estanque Grande del Retiro
//  · Embarcadero con barcas amarradas: E para alquilar una (6 €) y remar
//  · W/S remar adelante/atrás, A/D girar, E o F para bajar en la orilla
//    (si estás lejos de la orilla te tiras al agua y sales nadando)
//  · Otras barcas con gente remando tranquilamente por el estanque
//  · Los remos entran y salen del agua con su chapoteo y la barca cabecea
// =====================================================================
const BOAT = { ok: false, pond: null, list: [], npc: [], cx: 0, cz: 0, price: 6, geo: null, mats: null, near: false };

function boatPondInit() {
  if (BOAT.ok || !WORLD.waterPolys) return;
  BOAT.ok = true;
  const [lx, lz] = LL(40.4180, -3.6835);
  let best = null, bd = 1e9;
  for (const w of WORLD.waterPolys) {
    let cx = 0, cz = 0; for (const p of w.P) { cx += p[0]; cz += p[1]; } cx /= w.P.length; cz /= w.P.length;
    const d = hyp(cx - lx, cz - lz) - (/Estanque Grande/i.test(w.n) ? 400 : 0);
    if (d < bd) { bd = d; best = { w, cx, cz }; }
  }
  if (!best || bd > 500) return;
  BOAT.pond = best.w; BOAT.cx = best.cx; BOAT.cz = best.cz;
  // embarcadero: el tramo recto de orilla más al norte (el real está en la orilla norte)
  const P = best.w.P; let dock = null, dd = 1e9;
  for (let i = 0; i < P.length; i++) {
    const A = P[i], B = P[(i + 1) % P.length], L = hyp(B[0] - A[0], B[1] - A[1]); if (L < 26) continue;
    const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, sc = mz + Math.abs(mx - best.cx) * .35;
    if (sc < dd) { let tx = (B[0] - A[0]) / L, tz = (B[1] - A[1]) / L, nx = -tz, nz = tx; if (nx * (best.cx - mx) + nz * (best.cz - mz) < 0) { nx = -nx; nz = -nz; } dd = sc; dock = { x: mx, z: mz, tx, tz, nx, nz, L }; }
  }
  if (!dock) return;
  BOAT.dock = dock;
  boatBuildGeo();
  // muelle de madera a ras del agua a lo largo de la orilla, y barcas amarradas con la proa hacia el estanque
  const { tx, tz, nx, nz } = dock, hd = Math.atan2(nx, nz), DL = Math.min(dock.L - 4, 24);
  const wood = stdMat(0x7a5a3a, .9, 0), post = stdMat(0x5a4028, .9, 0);
  const dk = new THREE.Mesh(new THREE.BoxGeometry(DL, .2, 2.4), wood); const px = dock.x + nx * 1.1, pz = dock.z + nz * 1.1, y = hAt(px, pz) + .3;
  dk.position.set(px, y, pz); dk.rotation.y = Math.atan2(tx, tz) - PI / 2; dk.receiveShadow = true; dk.castShadow = true; scene.add(dk);
  for (let o = -DL / 2 + .3; o <= DL / 2; o += 2) for (const s of [-.1, 2.2]) { const p = new THREE.Mesh(GEO.cyl, post); p.scale.set(.1, 1.3, .1); p.position.set(dock.x + tx * o + nx * s, y - .35, dock.z + tz * o + nz * s); scene.add(p); }
  for (let k = 0; k < 9; k++) { const o = (k - 4) * 2.3, x = dock.x + tx * o + nx * 5, z = dock.z + tz * o + nz * 5; const b = boatMake(x, z, hd + rnd(-.06, .06), k); b.moored = 1; b.home = { x, z, h: b.h }; BOAT.list.push(b); }
  // barcas con gente remando
  for (let i = 0; i < 5; i++) { const p = boatRandPt(); if (!p) continue; const b = boatMake(p[0], p[1], rnd(0, TAU), 10 + i); b.npcB = 1; b.tx = p[0]; b.tz = p[1]; BOAT.list.push(b); BOAT.npc.push(b); }
  console.log('Barcas del Retiro:', BOAT.list.length);
}

// agua navegable: celda de agua del estanque y no pegada a la orilla
function boatWater(x, z) { return mGet(x, z) === M_WATER && (!BOAT.pond || pip(x, z, BOAT.pond.P)); }
function boatFree(x, z, r) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; if (!boatWater(x + Math.sin(a) * r, z + Math.cos(a) * r)) return false; } return boatWater(x, z); }
function boatRandPt() { for (let t = 0; t < 60; t++) { const x = BOAT.cx + rnd(-150, 150), z = BOAT.cz + rnd(-150, 150); if (boatFree(x, z, 7)) return [x, z]; } return null; }

function boatBuildGeo() {
  // casco: contorno con proa en punta, pared hueca + fondo
  const L = 3.7, W = 1.36, out = [], inn = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, z = -L / 2 + t * L;
    const w = W / 2 * (t < .75 ? Math.pow(Math.sin(Math.min(1, (t + .12) / .5) * PI / 2), .55) : Math.cos((t - .75) / .25 * PI / 2) * .97 + .03) * (t < .04 ? .86 : 1);
    out.push([w, z]); inn.push([Math.max(.02, w - .07), z - (t > .9 ? .06 : t < .05 ? -.06 : 0)]);
  }
  const ring = a => { const r = a.map(p => new THREE.Vector2(p[0], -p[1])); for (let i = a.length - 1; i >= 0; i--) r.push(new THREE.Vector2(-a[i][0], -a[i][1])); return r; };
  const sh = new THREE.Shape(ring(out)); sh.holes.push(new THREE.Path(ring(inn)));
  const wall = new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: false, curveSegments: 4 }).rotateX(-PI / 2);
  const floor = new THREE.ShapeGeometry(new THREE.Shape(ring(inn))).rotateX(-PI / 2).translate(0, .1, 0);
  const keel = new THREE.ShapeGeometry(new THREE.Shape(ring(out))).rotateX(PI / 2);
  BOAT.geo = { wall, floor, keel };
  BOAT.geo.mask = new THREE.ShapeGeometry(new THREE.Shape(ring(inn))).rotateX(-PI / 2).translate(0, .37, 0);
  const g = BOAT.geo;
  g.stripe = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(ring(out.map(p => [p[0] + .01, p[1] * 1.003]))); s.holes.push(new THREE.Path(ring(out.map(p => [p[0] - .02, p[1] * .995])))); return s; })(), { depth: .09, bevelEnabled: false, curveSegments: 4 }).rotateX(-PI / 2).translate(0, .38, 0);
  g.seat = new THREE.BoxGeometry(1.15, .05, .3); g.shaft = new THREE.CylinderGeometry(.022, .026, 2.5, 6).rotateZ(PI / 2).translate(.7, 0, 0);
  g.blade = new THREE.BoxGeometry(.55, .015, .15).translate(1.72, 0, 0); g.lock = new THREE.CylinderGeometry(.02, .02, .12, 5);
  BOAT.mats = {
    hull: [0x2f6fae, 0x2a5f99, 0x3576b8, 0x24548a].map(c => stdMat(c, .55, .05)), white: stdMat(0xf2f0ea, .5, 0), wood: stdMat(0x9a7046, .8, 0),
    inner: stdMat(0xd9d4c8, .7, 0), oar: stdMat(0xb88a52, .65, 0), metal: stdMat(0x777777, .4, .7)
  };
}

function boatMake(x, z, h, i) {
  const G0 = new THREE.Group(), M = BOAT.mats, g = BOAT.geo;
  const hull = new THREE.Group(); G0.add(hull);
  const add = (geo, m, px, py, pz, par = hull) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  add(g.wall, M.hull[i % 4], 0, -.12, 0); add(g.floor, M.inner, 0, -.12, 0); add(g.keel, M.hull[i % 4], 0, -.12, 0); add(g.stripe, M.white, 0, -.12, 0);
  add(g.seat, M.wood, 0, .24, -.25); add(g.seat, M.wood, 0, .24, 1.0).scale.x = .7; add(g.seat, M.wood, 0, .24, -1.25).scale.x = .8;
  const oars = [];
  for (const s of [1, -1]) {
    add(g.lock, M.metal, s * .62, .42, .2);
    const piv = new THREE.Group(); piv.position.set(s * .62, .44, .2); piv.rotation.order = 'YXZ'; hull.add(piv);
    const arm = new THREE.Group(); arm.scale.x = s; piv.add(arm);
    add(g.shaft, M.oar, 0, 0, 0, arm); add(g.blade, M.oar, 0, 0, 0, arm);
    oars.push({ s, piv });
  }
  // número pintado en la proa (como las de verdad)
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const c2 = cv.getContext('2d'); c2.fillStyle = '#fff'; c2.font = 'bold 26px Arial'; c2.textAlign = 'center'; c2.fillText(String(17 + i * 3), 32, 26);
  const tex = new THREE.CanvasTexture(cv); const nm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.36, .18), nm); p.position.set(s * .5, .22, 1.25); p.rotation.y = s * (PI / 2 - .35); hull.add(p); }
  // tapa invisible a la altura de la borda: escribe profundidad para que el agua no se pinte dentro del casco
  hull.traverse(o => { o.renderOrder = -2; });
  const mk = new THREE.Mesh(g.mask, BOAT.maskMat || (BOAT.maskMat = new THREE.MeshBasicMaterial({ colorWrite: false }))); mk.position.y = -.12; mk.renderOrder = -1; hull.add(mk);
  G0.position.set(x, hAt(x, z) + .1, z); G0.rotation.y = h; scene.add(G0);
  return { G: G0, hull, oars, x, z, h, spd: 0, rot: 0, ph: rnd(0, TAU), row: 0, bob: rnd(0, TAU), grips: [new THREE.Vector3(), new THREE.Vector3()] };
}

function boatAnimOars(b, dt, rowing, dir) {
  if (rowing) b.ph += dt * 3.4 * (dir < 0 ? -1 : 1);
  b.row = lerp(b.row, rowing ? 1 : 0, Math.min(1, dt * 3));
  const sweep = -Math.cos(b.ph) * .55 * b.row, inW = Math.sin(b.ph) * (dir < 0 ? -1 : 1);
  const tilt = b.row > .1 ? (inW > 0 ? .2 : .04) : .12;
  for (const o of b.oars) { o.piv.rotation.y = lerp(o.piv.rotation.y, b.row < .1 ? o.s * (b.moored ? 1.45 : .9) : o.s * sweep, Math.min(1, dt * 8)); o.piv.rotation.z = lerp(o.piv.rotation.z, -o.s * tilt, Math.min(1, dt * 8)); }
  // chapoteo al meter la pala
  if (rowing && b.prevIn !== undefined && b.prevIn <= 0 && inW > 0 && hyp(b.x - player.x, b.z - player.z) < 60) {
    for (const o of b.oars) { o.piv.updateWorldMatrix(true, false); const p = _bv.set(1.75 * o.s, 0, 0); o.piv.children[0].localToWorld(p); if (typeof PFX !== 'undefined') for (let k = 0; k < 5; k++) PFX.emit(p.x, b.G.position.y + .02, p.z, rnd(-.6, .6), rnd(.6, 1.6), rnd(-.6, .6), rnd(.4, .7), .08, .22, .82, .9, .95, .55, 9, 1.5); }
    if (b === player.boat && typeof AU !== 'undefined' && AU.noise) AU.noise(.25, .05, 900, 'lowpass', .7);
  }
  b.prevIn = inW;
}
const _bv = new THREE.Vector3();

function boatMove(b, dt, thrust, turn) {
  b.spd += thrust * dt; b.spd *= Math.exp(-dt * (Math.abs(thrust) > 0 ? .6 : .55));
  b.rot += (turn * (.5 + Math.min(1, Math.abs(b.spd) * .5)) - b.rot) * Math.min(1, dt * 2.5);
  b.h += b.rot * dt;
  const nx = b.x + Math.sin(b.h) * b.spd * dt, nz = b.z + Math.cos(b.h) * b.spd * dt;
  const fx = nx + Math.sin(b.h) * 1.9 * Math.sign(b.spd || 1), fz = nz + Math.cos(b.h) * 1.9 * Math.sign(b.spd || 1);
  if (boatWater(fx, fz) && boatWater(nx + Math.cos(b.h) * .7, nz - Math.sin(b.h) * .7) && boatWater(nx - Math.cos(b.h) * .7, nz + Math.sin(b.h) * .7)) { b.x = nx; b.z = nz; }
  else { if (Math.abs(b.spd) > 1.2 && b === player.boat && typeof AU !== 'undefined' && AU.noise) AU.noise(.18, .12, 300, 'lowpass', 1); b.spd *= -.25; }
  // choques entre barcas
  for (const o of BOAT.list) { if (o === b || !o.G.visible) continue; const dx = b.x - o.x, dz = b.z - o.z, d = hyp(dx, dz); const rr = o.moored || b.moored ? 1.4 : 2.1; if (d < rr && d > .01) { const k = (rr - d) * .5; b.x += dx / d * k; b.z += dz / d * k; if (!o.moored) { o.x -= dx / d * k * .5; o.z -= dz / d * k * .5; } b.spd *= .9; } }
}

function boatPose(b, dt) {
  b.bob += dt;
  const y = hAt(b.x, b.z) + .1 + Math.sin(b.bob * 1.3) * .025;
  b.G.position.set(b.x, y, b.z); b.G.rotation.y = b.h;
  b.hull.rotation.x = Math.sin(b.bob * 1.1) * .012 - b.spd * .006; b.hull.rotation.z = Math.sin(b.bob * .9 + 1) * .015 + b.rot * .04;
}

function boatGrips(b) {
  for (let k = 0; k < 2; k++) { const o = b.oars[k]; o.piv.updateWorldMatrix(true, false); b.grips[k === 0 ? 0 : 1].set(-.42 * o.s, .02, 0); o.piv.children[0].localToWorld(b.grips[k === 0 ? 0 : 1]); }
  return b.grips;
}

function boatSeatHuman(H, b, dt, rowing) {
  H.root.position.set(0, 0, 0);
  b.hull.updateWorldMatrix(true, false);
  const p = _bv.set(0, -.05, -.25); b.hull.localToWorld(p);
  H.root.position.copy(p); H.root.rotation.set(0, b.h, 0);
  animHuman(H, { mode: 'seat', wheel: boatGrips(b), seatY: .34, spd: 0, ph: 0 }, dt);
}

// ---------------- jugador ----------------
function boatNearest(px, pz, r) { let best = null, bd = r; for (const b of BOAT.list) { if (b.npcB) continue; const d = hyp(b.x - px, b.z - pz); if (d < bd) { bd = d; best = b; } } return best; }
function boatBoard(b) {
  if (player.veh || player.boat) return;
  if (b.moored && !b.paid && !boatOpen()) { notify('🔒 El embarcadero está cerrado. Abre de 10:00 a 20:30.'); return; }
  if (b.moored && !b.paid) { if (player.cash < BOAT.price) { notify('Alquilar una barca cuesta ' + BOAT.price + ' €. No te llega.'); return; } addMoney(-BOAT.price); notify('🚣 Barca alquilada (' + BOAT.price + ' €). <b>W/S</b> remar · <b>A/D</b> girar · <b>E</b> bajar en la orilla'); }
  b.paid = 1; b.moored = 0; player.boat = b; player.H.root.traverse(o => { o.renderOrder = -2; }); player.sitB = null; player.crouch = false; player.vx = player.vz = player.vy = 0;
  if (typeof AU !== 'undefined' && AU.noise) AU.noise(.3, .08, 500, 'lowpass', .8);
}
function boatLeave() {
  const b = player.boat; if (!b) return;
  // buscar orilla cerca
  let land = null, ld = 1e9;
  for (let r = 1.5; r <= 7 && !land; r += .75) for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r, m = mGet(x, z); if (m !== M_WATER && m !== M_BLD && bAt(x, z, .35, 1) < 0 && r < ld) { ld = r; land = [x, z]; } }
  player.boat = null; b.spd = 0; b.rot = 0; player.H.root.traverse(o => { o.renderOrder = 0; });
  if (land) { player.x = land[0]; player.z = land[1]; player.y = 0; notify('Has bajado de la barca.'); }
  else { player.x = b.x + Math.cos(b.h) * 1.4; player.z = b.z - Math.sin(b.h) * 1.4; player.y = -1.32; if (typeof swimSplash === 'function') swimSplash(player.x, player.z, 2); notify('💦 ¡Al agua! Nada hasta la orilla.'); }
  player.H.root.rotation.set(0, player.h, 0);
}
function boatPlayer(dt) {
  const b = player.boat;
  if (player.dead) { boatLeave(); return false; }
  const up = keys.KeyW ? 1 : 0, dn = keys.KeyS ? 1 : 0, ix = (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0);
  const rowing = !!(up || dn || ix), dir = dn && !up ? -1 : 1;
  const pull = Math.max(0, Math.sin(b.ph) * dir);
  boatMove(b, dt, (up - dn) * (1.1 + pull * 1.6) * (keys.ShiftLeft ? 1.35 : 1), ix * .75);
  boatAnimOars(b, dt, rowing, dir);
  boatPose(b, dt);
  player.x = b.x; player.z = b.z; player.y = .05; player.h = b.h; player.vx = player.vz = player.vy = 0;
  if (rowing && keys.ShiftLeft) player.stamina = Math.max(0, player.stamina - dt * .06); else player.stamina = Math.min(1, player.stamina + dt * .04);
  if (G.T - (player.lastMouse || 0) > 1.5) player.yaw += ad(player.yaw, b.h) * Math.min(1, dt * 1.5);
  boatSeatHuman(player.H, b, dt, rowing);
  return true;
}

// ---------------- NPC ----------------
function boatOpen() { const h = G.hour == null ? 12 : G.hour; return h >= 10 && h < 20.5; }
function boatNPC(dt) {
  const open = boatOpen(), near = BOAT.dock && hyp(player.x - BOAT.cx, player.z - BOAT.cz) < 520 && open;
  for (const b of BOAT.npc) b.G.visible = open;
  for (const b of BOAT.npc) {
    if (near && !b.H) { try { b.H = makeHuman(randomLook(ri(2))); scene.add(b.H.root); b.H.root.traverse(m => { m.renderOrder = -2; if (m.isMesh) m.castShadow = true; }); } catch (e) { b.H = null; } if (ri(3) === 0) b.H2 = 1; }
    if (!near && b.H) { scene.remove(b.H.root); if (typeof disposeHuman === 'function') disposeHuman(b.H); b.H = null; }
    if (!near) continue;
    b.wait = (b.wait || 0) - dt;
    const dx = b.tx - b.x, dz = b.tz - b.z, d = hyp(dx, dz);
    let rowing = false, thrust = 0, turn = 0;
    if (b.wait > 0) { }
    else if (d < 6 || b.stuck > 4) { const p = boatRandPt(); if (p) { b.tx = p[0]; b.tz = p[1]; } b.stuck = 0; if (ri(2)) b.wait = rnd(4, 14); }
    else { const e = ad(b.h, Math.atan2(dx, dz)); turn = cl(e * 1.5, -1, 1) * .6; thrust = Math.abs(e) < 1 ? .9 + Math.max(0, Math.sin(b.ph)) * .9 : 0; rowing = true; }
    const ox = b.x, oz = b.z;
    boatMove(b, dt, thrust, turn);
    if (rowing && hyp(b.x - ox, b.z - oz) < dt * .1) b.stuck = (b.stuck || 0) + dt;
    boatAnimOars(b, dt, rowing, 1); boatPose(b, dt);
    if (b.H) boatSeatHuman(b.H, b, dt, rowing);
  }
  // las amarradas solo cabecean
  for (const b of BOAT.list) if (b.moored) { b.x += (b.home.x - b.x) * Math.min(1, dt); b.z += (b.home.z - b.z) * Math.min(1, dt); boatAnimOars(b, dt, false, 1); boatPose(b, dt); }
  // las alquiladas que se quedan solas, a la deriva
  for (const b of BOAT.list) if (!b.moored && !b.npcB && b !== player.boat) { boatMove(b, dt, 0, 0); boatAnimOars(b, dt, false, 1); boatPose(b, dt); }
}

// ---------------- enganches ----------------
{
  const _up = updatePlayer;
  updatePlayer = function (dt) {
    if (!BOAT.ok && WORLD.waterPolys) boatPondInit();
    if (BOAT.dock) { const d = hyp(player.x - BOAT.cx, player.z - BOAT.cz); if (d < 700 || player.boat) boatNPC(dt); }
    if (player.boat && !G.cut && !player.veh) { if (boatPlayer(dt)) return; }
    return _up(dt);
  };
  const _ni = nearInteract;
  nearInteract = function () {
    if (player.boat) return { label: '🚣 Bajar de la barca', fn: boatLeave };
    if (BOAT.dock && !G.inside && !player.veh && !player.sitB) { const b = boatNearest(player.x, player.z, 6.5); if (b) return { label: b.moored && !b.paid ? '🚣 Alquilar barca (' + BOAT.price + ' €)' : '🚣 Subir a la barca', fn: () => boatBoard(b) }; }
    return _ni();
  };
  const _ok = onKey;
  onKey = function (c) {
    if (player.boat && !G.cut) {
      if (c === 'KeyF' || c === 'KeyE') { boatLeave(); return; }
      if (c === 'Space' || c === 'Tab' || c === 'KeyR' || c === 'KeyG' || c === 'KeyC' || c === 'ControlLeft' || /^Digit[0-59]$/.test(c)) return;
    }
    return _ok(c);
  };
}
