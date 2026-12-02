// =====================================================================
//  police.js — nivel de búsqueda (1-5 estrellas), patrullas que te
//  persiguen por la red de calles, agentes que bajan a disparar y
//  vuelven al coche si te alejas, furgones, controles con vallas y
//  pinchos (4★+) y helicóptero con foco y francotirador (5★)
// =====================================================================
const POL = { units: [], heli: null, blocks: [], spawnT: 0, blockT: 0, flash: 0, busted: 0 };
function crime(n, quiet) {
  if (G.cut || G.noCrime) return;
  if (quiet && G.wanted === 0) {
    // disparos: solo si hay testigos
    let wit = false; for (const p of PEDS) if (!p.dead && (p.role === 'cop' || p.role === 'civ') && Math.abs(p.x - player.x) < 45 && Math.abs(p.z - player.z) < 45) { wit = true; if (p.role === 'cop') { n = Math.max(n, 1); } break; }
    if (!wit) return;
  }
  const before = G.wanted;
  const top = player.stats && player.stats.robberies >= 5 ? 6 : 5;
  G.wl = Math.min(G.forceWanted ? G.forceWanted + .5 : top + .99, G.wl + n); G.wanted = Math.min(top, Math.floor(G.wl));
  if (G.wanted >= 6 && before < 6) { notify('🪖 <b>¡6 ESTRELLAS!</b> Has robado demasiado: el Ejército sale a por ti.', 7); UI.banner && UI.banner('EJÉRCITO', 'Tanques, blindados y helicópteros de ataque', '#c8b060', 4); } G.lastCrime = G.T; G.lastSeen = G.T;
  if (G.wanted > before) { AU.star(); POL.flash = 2; }
}
function setWanted(n) { G.wl = n + .5; G.wanted = n; G.lastSeen = G.T; G.lastCrime = G.T; if (n) POL.flash = 2; }
function clearWanted() { G.wl = 0; G.wanted = 0; for (const u of POL.units) if (u.v) u.st = 'return'; }
// ---------------------------------------------------------------------
function spawnPoliceUnit(van, behind) {
  const px = player.x, pz = player.z, near = [...edgesNear(px, pz, 3)];
  for (let tries = 0; tries < 14; tries++) {
    const e = RG.edges[pick(near)]; if (!e || e.type === 'ped') continue;
    const dir = e.ow ? 1 : ri(2) ? 1 : -1, s = rnd(2, Math.max(2.1, e.len - 2)), p = lanePt(e, dir, 0, s), d = hyp(p[0] - px, p[1] - pz);
    if (d < 140 || d > 330) continue;
    if (behind || G.chaseOnly) { const ref = player.veh || player, f = fw(ref.h); if ((p[0] - px) * f[0] + (p[1] - pz) * f[1] > -40 && tries < 12) continue; }
    if (VEHS.some(o => Math.abs(o.x - p[0]) < 10 && Math.abs(o.z - p[1]) < 10)) continue;
    const army = G.wanted >= 6, typ = army ? (Math.random() < .2 ? 'tank' : Math.random() < .5 ? 'apc' : 'jeep') : van ? 'policevan' : 'police';
    const v = spawnVehicle(typ, p[0], p[1], Math.atan2(p[2], p[3]), { eng: 1 }); if (army) { v.army = 1; if (typ === 'tank') { v.heavy = 1; v.armored = 1; } }
    v.siren = army ? 0 : 1; v.lights = 1; v.copUnit = { st: 'chase', crew: [], path: null, pathT: 0, stuck: 0, rev: 0, nIdx: 0 };
    const dr = spawnNPC(army ? soldierLook() : randomLook(ri(4) === 0 ? 1 : 0, 'cop'), v.x, v.z, v.h, 'cop'); seatNPC(dr, v); dr.unit = v;
    v.copUnit.crewN = army ? (typ === 'tank' ? 0 : 4) : van ? 4 : 2;
    POL.units.push(v); return v;
  }
}
function unitTarget(v, U) {
  const tg = player.veh || player, d = hyp(tg.x - v.x, tg.z - v.z);
  if (d < 70 && los(v.x, 1.2, v.z, tg.x, 1.2, tg.z)) { const lead = player.veh ? .6 : 0; return [tg.x + (tg.vx || 0) * lead, tg.z + (tg.vz || 0) * lead, d]; }
  U.pathT -= 1 / 60;
  if (!U.path || U.pathT <= 0) { U.pathT = 2.5; const a = nearestNode(v.x, v.z), b = nearestNode(tg.x, tg.z); U.path = findPath(a, b, 2500); U.nIdx = 0; }
  if (U.path && U.path.length) {
    while (U.nIdx < U.path.length - 1) { const n = RG.nodes[U.path[U.nIdx]]; if (hyp(n.x - v.x, n.z - v.z) < 14) U.nIdx++; else break; }
    const n = RG.nodes[U.path[U.nIdx]]; return [n.x, n.z, d];
  }
  return [tg.x, tg.z, d];
}
const PIN = { t: 0, s: 0, hb: 0 };
function updatePoliceCar(v, dt) {
  const U = v.copUnit; if (v.dead) return;
  const drv = v.npcDriver;
  if (U.st === 'chase' && (!drv || drv.dead)) { U.st = 'abandon'; }
  if (U.st === 'abandon') { carPhysics(v, dt, { t: 0, s: 0, hb: 1 }); integrateVehicle(v, dt); return; }
  if (!G.wanted && U.st === 'chase') U.st = 'leave';
  if (U.st === 'deployed') {
    v.siren = 1; carPhysics(v, dt, { t: 0, s: 0, hb: 1 }); integrateVehicle(v, dt);
    const alive = U.crew.filter(c => !c.dead);
    if (!alive.length && !U.waitCrew) { U.st = drv && !drv.dead ? 'chase' : 'abandon'; }
    if (U.crew.length && U.crew.every(c => c.dead || c.backIn)) { for (const c of U.crew) if (c.backIn) removeNPC(c); U.crew = []; U.st = G.wanted ? 'chase' : 'leave'; for (const dr2 of v.P.doors) dr2.open = 0; }
    return;
  }
  const [tx, tz, dpl] = unitTarget(v, U);
  const desired = Math.atan2(tx - v.x, tz - v.z), da = ad(v.h, desired), sp = v.spd || 0;
  PIN.s = cl(da * 2.2, -1, 1); PIN.t = Math.abs(da) > 1.4 && sp > 8 ? -.6 : 1; PIN.hb = Math.abs(da) > 1.2 && sp > 14 ? 1 : 0;
  // esquivar edificios
  const f = fw(v.h), probe = 6 + Math.abs(sp) * .5;
  if (bAt(v.x + f[0] * probe, v.z + f[1] * probe, 1, .5) >= 0) { const l = fw(v.h + .6), r = fw(v.h - .6); const bl = bAt(v.x + l[0] * probe, v.z + l[1] * probe, 1, .5) >= 0, br = bAt(v.x + r[0] * probe, v.z + r[1] * probe, 1, .5) >= 0; PIN.s = bl && !br ? -1 : br && !bl ? 1 : PIN.s; if (sp > 12) PIN.t = 0; }
  // atascado → marcha atrás
  if (Math.abs(sp) < 1.2 && PIN.t > 0) U.stuck += dt; else U.stuck = Math.max(0, U.stuck - dt);
  if (U.stuck > 1.6) { U.rev = 1.3; U.stuck = 0; }
  if (U.rev > 0) { U.rev -= dt; PIN.t = -1; PIN.s = -PIN.s; }
  if (U.st === 'leave') { PIN.t = .6; if (hyp(v.x - player.x, v.z - player.z) > 250) { removeVehicle(v); return; } }
  // desplegarse
  const onFoot = !player.veh;
  if (G.chaseOnly) { if (dpl < 16) PIN.t = Math.min(PIN.t, sp > 6 ? -.4 : 0); }
  else if (U.st === 'chase' && G.wanted && dpl < (onFoot ? 32 : 18) && (onFoot || hyp(player.veh.vx, player.veh.vz) < 3)) {
    PIN.t = -1; if (sp < 2) deployCrew(v);
  }
  if (U.st === 'chase' && dpl < 9 && onFoot) PIN.t = Math.min(PIN.t, sp > 1 ? -1 : 0);
  carPhysics(v, dt, PIN); integrateVehicle(v, dt);
}
function deployCrew(v) {
  const U = v.copUnit; U.st = 'deployed'; v.siren = 1;
  const f = fw(v.h), rx = -f[1], rz = f[0], n = U.crewN || 2;
  for (const dr of v.P.doors) dr.open = 1;
  setTimeout(() => { for (const dr of v.P.doors) dr.open = 0; }, 1200);
  for (let i = 0; i < n; i++) {
    let c;
    if (i === 0 && v.npcDriver && !v.npcDriver.dead) { c = v.npcDriver; unseatNPC(c, v); c.x = v.x + rx * 1.6 + f[0] * .3; c.z = v.z + rz * 1.6 + f[1] * .3; }
    else { const s = i % 2 ? -1 : 1; c = spawnNPC(v.army ? soldierLook() : randomLook(ri(4) === 0 ? 1 : 0, 'cop'), v.x + rx * 1.6 * s - f[0] * (i > 1 ? 1.4 : .2), v.z + rz * 1.6 * s - f[1] * (i > 1 ? 1.4 : .2), v.h, 'cop'); }
    c.unit = v; c.backIn = false; c.st = 'engage'; giveNPCWeapon(c, v.army ? pick(['g36', 'g36', 'lmg']) : G.wanted >= 4 && i > 1 ? 'smg' : G.wanted >= 3 && i === 1 ? 'shotgun' : 'pistol'); c.hostile = true;
    U.crew.push(c);
  }
}
// IA de combate a pie (policía y bandas)
function combatAI(n, dt, s) {
  const tg = player, d = hyp(tg.x - n.x, tg.z - n.z);
  n.cool -= dt;
  if (n.role === 'cop' && n.wid == null) giveNPCWeapon(n, 'pistol');
  const hostile = n.role === 'gang' ? n.hostile : (G.wanted > 0 || n.hostile);
  // volver al coche
  if (n.role === 'cop' && n.unit && !n.unit.dead && (!G.wanted || (d > 85 && n.unit.copUnit && n.unit.copUnit.st === 'deployed'))) {
    const v = n.unit, dv = hyp(v.x - n.x, v.z - n.z); turnTo(n, v.x, v.z, dt, 8);
    if (dv < 2.6) { n.backIn = true; n.H.root.visible = false; n.x = v.x; n.z = v.z; return 0; }
    moveFree(n, 5, dt, true); return 5;
  }
  if (!hostile || player.dead) {
    if (n.patrolStand) { s.talk = false; return 0; }
    if (n.role === 'cop' && !n.unit) { if (!n.path) { n.st = 'wander'; } n.t -= dt; if (Math.random() < dt * .2) n.h += rnd(-1, 1); moveFree(n, 1.2, dt); return 1.2; }
    return 0;
  }
  turnTo(n, tg.x, tg.z, dt, 9);
  const melee = !n.wcls || n.wcls === 3, range = melee ? 1.6 : n.wid === 'shotgun' ? 14 : 22;
  let sp = 0;
  const vis = d < 120 && (G.inside ? true : los(n.x, 1.5, n.z, tg.x, 1.5, tg.z));
  if (d > range || !vis) { sp = d > 30 ? 5.4 : 3.8; if (!moveFree(n, sp, dt, true)) sp = 0; }
  else if (!melee && d < 6) { sp = -1.6; const f = fw(n.h); const nx = n.x - f[0] * 1.6 * dt, nz = n.z - f[1] * 1.6 * dt; if (bAt(nx, nz, .3) < 0) { n.x = nx; n.z = nz; } sp = 1.6; }
  else if (!melee) { n.strafe = (n.strafe || (ri(2) ? 1 : -1)); if (Math.random() < dt * .4) n.strafe *= -1; const f = fw(n.h + PI / 2 * n.strafe); const nx = n.x + f[0] * 1.8 * dt, nz = n.z + f[1] * 1.8 * dt; if (bAt(nx, nz, .3) < 0) { n.x = nx; n.z = nz; sp = 1.8; } }
  s.aim = vis && d < range * 1.6; s.pitch = Math.atan2((tg.veh ? 1 : 1.2) - 1.35, d) * 1;
  if (melee) {
    if (d < 1.7 && n.cool <= 0) { n.cool = rnd(.7, 1.2); n.punchT = .32; n.punchSide = !n.punchSide; hurtPlayer(n.role === 'cop' ? 7 : 9, n); AU.punch(); }
    n.punchT = (n.punchT || 0) - dt; s.punch = Math.max(0, n.punchT); s.punchSide = n.punchSide;
    // detención (1-2 estrellas)
    if (n.role === 'cop' && G.wanted <= 2 && d < 1.8 && !player.veh && hyp(player.vx || 0, player.vz || 0) < 1.5) { POL.busted += dt; if (POL.busted > 1.4) bustedPlayer(); }
  } else if (s.aim && n.cool <= 0 && vis) {
    const w = WBYID[n.wid] || WBYID.pistol; n.cool = (w.auto ? .12 : w.rate * 2.2) + rnd(.25, .7) * (w.auto ? .3 : 1);
    if (w.auto) n.burst = (n.burst || 0) + 1; if (n.burst > 5) { n.burst = 0; n.cool = rnd(.8, 1.4); }
    const acc = cl(.6 - d / 90 - (hyp(player.vx || 0, player.vz || 0) > 4 ? .15 : 0) - (player.veh ? .1 : 0), .08, .55) * (n.role === 'gang' ? .8 : 1) * [.6, 1, 1.3][G.diff == null ? 1 : G.diff];
    const dx = tg.x - n.x, dz = tg.z - n.z, L = hyp(dx, dz) || 1, oy = 1.38 * n.H.hs;
    const miss = Math.random() > acc ? rnd(.06, .16) * (ri(2) ? 1 : -1) : 0;
    const dir = [dx / L + miss * dz / L, ((tg.veh ? tg.veh.y + .9 : tg.y + 1.2) - oy) / L, dz / L - miss * dx / L];
    n.H.b.hR.updateWorldMatrix(true, true);
    const mz = n.H.held ? n.H.held.localToWorld(_mz.copy(n.H.held.userData.muzzle)) : _mz.set(n.x, oy, n.z);
    fireBullets(n, w, mz.x, mz.y, mz.z, dir[0], dir[1], dir[2], w.spr * 1.5, mz.clone());
    n.fireT = .08;
  }
  n.fireT = Math.max(0, (n.fireT || 0) - dt); s.fire = n.fireT;
  return sp;
}
// ---------------------------------------------------------------------
//  helicóptero policial
// ---------------------------------------------------------------------
// disparo del helicóptero: bala de verdad (raycast) con error según distancia y
// velocidad del objetivo; si vas en coche, las balas dan al coche, no a ti
const _hs = new THREE.Vector3();
function heliShoot(v, tg, dp) {
  const army = v.type === 'armyheli'; v.cd = army ? rnd(.12, .2) : rnd(1.1, 1.8); v.burst = (v.burst || 0) + 1; if (army && v.burst % 12 === 0) v.cd = rnd(1.5, 2.5);
  const oy = v.y + GY(v.x, v.z) - .5, ty = (tg.y || 0) + (player.veh ? .8 : 1.1) + GY(tg.x, tg.z), sp = hyp(tg.vx || 0, tg.vz || 0);
  const err = .02 + dp * .00035 + sp * .004 + (G.T - G.lastSeen > 2 ? .05 : 0);
  let dx = tg.x - v.x, dy = ty - oy, dz = tg.z - v.z; const L = Math.hypot(dx, dy, dz); dx /= L; dy /= L; dz /= L;
  const w = army ? Object.assign({}, WBYID.lmg, { dmg: 22, rng: 260 }) : Object.assign({}, WBYID.sniper, { dmg: 45, rng: 260 });
  fireBullets({ x: v.x, z: v.z, isHeli: 1, veh: v }, w, v.x + dx * 4, oy + dy * 4, v.z + dz * 4, dx, dy, dz, err, _hs.set(v.x + dx * 3, oy + dy * 3, v.z + dz * 3));
  if (army && G.wanted >= 6 && Math.random() < .04 && player.veh) fireRocket({ x: v.x, z: v.z }, _hs.set(v.x, oy - 1, v.z), v.x, oy - 1, v.z, dx, dy, dz);
}
function updatePoliceHeli(v, dt) {
  if (v.dead) return;
  const tg = player.veh || player, ang = G.T * .25, R = 42;
  const tx = tg.x + Math.cos(ang) * R, tz = tg.z + Math.sin(ang) * R, ty = Math.max(48, bTop(tx, tz) + 30);
  const dx = tx - v.x, dz = tz - v.z, d = hyp(dx, dz), spd = Math.min(32, d * .6);
  v.vx += ((dx / (d || 1)) * spd - v.vx) * dt * .8; v.vz += ((dz / (d || 1)) * spd - v.vz) * dt * .8; v.vy = (ty - v.y) * .8;
  v.x += v.vx * dt; v.z += v.vz * dt; v.y += v.vy * dt;
  v.h += ad(v.h, Math.atan2(tg.x - v.x, tg.z - v.z)) * dt * 1.5;
  v.pitchA = cl(hyp(v.vx, v.vz) * .01, 0, .3); v.bank = 0; v.rot = 1; v.eng = true; v.siren = SKY.night > .3 ? 1 : 0;
  if (v.P.spot) { v.P.spot.target.position.set(0, 0, 0); v.P.spot.target.updateMatrixWorld(); v.P.spot.intensity = SKY.night > .3 ? 6 : 0; v.P.spot.target.parent && v.P.spot.target.parent.remove(v.P.spot.target); scene.add(v.P.spot.target); v.P.spot.target.position.set(tg.x, GY(tg.x, tg.z), tg.z); v.P.spot.target.updateMatrixWorld(); }
  v.cd = (v.cd || 0) - dt;
  const dp = hyp(tg.x - v.x, tg.z - v.z);
  if (dp < 130) G.lastSeen = G.T;
  if (v.cd <= 0 && dp < 120 && !G.inside) { heliShoot(v, tg, dp); }
}
// ---------------------------------------------------------------------
//  controles de carretera (vallas + pinchos)
// ---------------------------------------------------------------------
const SPIKE_MAT = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: .7, roughness: .4 });
function makeRoadblock() {
  const ref = player.veh || player, hv = player.veh ? player.veh.h : player.h, f = fw(hv);
  let ne = nearestEdge(ref.x, ref.z); if (!ne) return;
  let e = ne.e, dir = (e.ux * f[0] + e.uz * f[1]) >= 0 ? 1 : -1, node = RG.nodes[dir > 0 ? e.b : e.a], dist = dir > 0 ? e.len - ne.t : ne.t;
  for (let k = 0; k < 8 && dist < 170; k++) { const nx = pickNext(null, node, e, null); e = nx.e; dir = nx.dir; node = RG.nodes[dir > 0 ? e.b : e.a]; dist += e.len; }
  if (e.len < 30 || e.type === 'ring') return;
  if (POL.blocks.some(b => b.e === e)) return;
  const s = e.len * .5, A = RG.nodes[dir > 0 ? e.a : e.b], ux = e.ux * dir, uz = e.uz * dir, cx = A.x + ux * s, cz = A.z + uz * s;
  const B = { e, x: cx, z: cz, meshes: [], cops: [], cars: [], spikes: [] };
  const rot = Math.atan2(-uz, ux) + PI / 2;
  // vallas rojas y blancas
  const nb = Math.ceil(e.w / 2.2);
  for (let i = 0; i < nb; i++) {
    const o = (i - (nb - 1) / 2) * 2.2, x = cx - uz * o * 1, z = cz + ux * o * 1;
    if (Math.random() < .5 && i % 2) continue;
    const g = new THREE.Group(); g.position.set(x, hAt(x, z), z); g.rotation.y = Math.atan2(ux, uz) + PI / 2;
    const bar = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: canvasTex(64, 16, (gg) => { for (let k = 0; k < 8; k++) { gg.fillStyle = k % 2 ? '#d01818' : '#f4f4f4'; gg.fillRect(k * 8, 0, 8, 16); } }), roughness: .6 }));
    bar.position.y = .9; bar.scale.set(2, .3, .08); g.add(bar);
    for (const sx of [-.85, .85]) { const l = new THREE.Mesh(GEO.box, VM.dark); l.position.set(sx, .45, 0); l.scale.set(.06, .9, .4); g.add(l); }
    scene.add(g); B.meshes.push(g); B.cols = B.cols || []; B.cols.push(bAdd(x, z, 2, .3, Math.atan2(-uz, ux) + 0, 1.2));
  }
  // coches cruzados
  for (const sgn of [-1, 1]) { const o = sgn * e.w * .25, x = cx - uz * o - ux * 4, z = cz + ux * o - uz * 4; const v = spawnVehicle(ri(3) ? 'police' : 'policevan', x, z, Math.atan2(ux, uz) + PI / 2 * sgn + rnd(-.3, .3), { parked: 1 }); v.siren = 1; v.lights = 1; v.keep = 1; B.cars.push(v); }
  // agentes
  for (let i = 0; i < 3; i++) { const c = spawnNPC(randomLook(0, 'cop'), cx - ux * 7 + rnd(-3, 3), cz - uz * 7 + rnd(-3, 3), Math.atan2(-ux, -uz), 'cop'); giveNPCWeapon(c, i ? 'pistol' : 'shotgun'); c.st = 'engage'; c.keep = 1; B.cops.push(c); }
  // pinchos (hacia el jugador)
  const sx = cx - ux * 22, sz = cz - uz * 22;
  const sg = new THREE.Group(); sg.position.set(sx, .06 + hAt(sx, sz), sz); sg.rotation.y = Math.atan2(ux, uz);
  const base = new THREE.Mesh(GEO.box, SPIKE_MAT); base.scale.set(e.w - 1, .05, .35); sg.add(base);
  for (let k = 0; k < (e.w - 1) / .25; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.035, .12, 4), SPIKE_MAT); sp.position.set(-e.w / 2 + .5 + k * .25, .08, 0); sg.add(sp); }
  scene.add(sg); B.meshes.push(sg);
  B.spikes.push({ x: sx, z: sz, ux, uz, hw: (e.w - 1) / 2, hd: .6 });
  POL.blocks.push(B);
}
function removeRoadblock(B) {
  for (const m of B.meshes) scene.remove(m);
  if (B.cols) for (const id of B.cols) { BLD.h[id] = -10; } // desactivar colisión
  for (const v of B.cars) if (VEHS.includes(v)) removeVehicle(v);
  for (const c of B.cops) if (PEDS.includes(c) && !c.dead) removeNPC(c);
  POL.blocks.splice(POL.blocks.indexOf(B), 1);
}
function spikeCheck(v) {
  for (const B of POL.blocks) for (const s of B.spikes) {
    const dx = v.x - s.x, dz = v.z - s.z, a = dx * s.ux + dz * s.uz, b = dx * -s.uz + dz * s.ux;
    if (Math.abs(a) < s.hd + v.d.L / 2 && Math.abs(b) < s.hw && !v.flat && !v.bulletTires && v.d.cls !== 'heli' && v.d.cls !== 'plane') { v.flat = 1; if (v.driver === player) { notify('¡Has pisado los pinchos! Ruedas reventadas.'); AU.crash(15); } }
  }
}
// ---------------------------------------------------------------------
function updatePolice(dt) {
  POL.flash = Math.max(0, POL.flash - dt);
  POL.busted = Math.max(0, POL.busted - dt * .5);
  // unidades
  for (let i = POL.units.length - 1; i >= 0; i--) { const v = POL.units[i]; if (!VEHS.includes(v)) { POL.units.splice(i, 1); continue; } if (v.driver === player) { POL.units.splice(i, 1); v.copUnit = null; continue; } updatePoliceCar(v, dt); }
  if (POL.heli) { if (!VEHS.includes(POL.heli) || POL.heli.dead) POL.heli = null; else updatePoliceHeli(POL.heli, dt); }
  // ¿te ven?
  if (G.wanted > 0) {
    for (const n of PEDS) if (n.role === 'cop' && !n.dead && hyp(n.x - player.x, n.z - player.z) < 75 && (G.inside || los(n.x, 1.6, n.z, player.x, 1.6, player.z))) { G.lastSeen = G.T; break; }
    for (const v of POL.units) if (hyp(v.x - player.x, v.z - player.z) < 60 && los(v.x, 1.4, v.z, player.x, 1.4, player.z)) G.lastSeen = G.T;
    const hide = G.T - G.lastSeen;
    if (hide > 9 + G.wanted * 2.5 && !G.forceWanted) {
      G.wl -= dt * .3; const w = Math.max(0, Math.floor(G.wl));
      if (w < G.wanted) { G.wanted = w; if (!w) { notify('Has despistado a la policía.'); clearWanted(); } }
    }
    // generar patrullas
    POL.spawnT -= dt;
    const want = [0, 2, 3, 4, 6, 8][G.wanted], have = POL.units.filter(v => !v.dead && v.copUnit && v.copUnit.st !== 'leave').length;
    if (POL.spawnT <= 0 && have < want && !G.inside) { POL.spawnT = 2.5; spawnPoliceUnit(G.wanted >= 3 && Math.random() < .4); }
    if (G.wanted >= 6 && (!POL.heli || POL.heli.type !== 'armyheli') && !G.inside) { if (POL.heli && !POL.heli.dead) { POL.heli.keep = 0; POL.heli.policeAI = 0; } POL.heli = spawnVehicle('armyheli', player.x + 300, player.z - 220, 0, { eng: 1, y: 80 }); POL.heli.policeAI = 1; POL.heli.keep = 1; POL.heli.rot = 1; }
    if (G.wanted >= 5 && !POL.heli && !G.inside) { POL.heli = spawnVehicle('policeheli', player.x + 260, player.z + 200, 0, { eng: 1, y: 70 }); POL.heli.policeAI = 1; POL.heli.keep = 1; POL.heli.rot = 1; }
    if (G.wanted >= 4) { POL.blockT -= dt; if (POL.blockT <= 0 && player.veh && hyp(player.veh.vx, player.veh.vz) > 8) { POL.blockT = G.wanted >= 5 ? 16 : 24; makeRoadblock(); } }
  } else {
    if (POL.heli) { POL.heli.policeAI = 0; POL.heli.vy = 6; POL.heli.keep = 0; POL.heli.mission = null; if (hyp(POL.heli.x - player.x, POL.heli.z - player.z) > 200) { removeVehicle(POL.heli); } POL.heli = null; }
    for (const n of PEDS) if (n.role === 'cop' && n.hostile && !n.unit) n.hostile = false;
  }
  for (let i = POL.blocks.length - 1; i >= 0; i--) { const B = POL.blocks[i]; if (!G.wanted || hyp(B.x - player.x, B.z - player.z) > 550) removeRoadblock(B); }
  for (const v of VEHS) if (!v.d.air && hyp(v.vx, v.vz) > 2 && POL.blocks.length) spikeCheck(v);
  // sirena
  let sd = 1e9; for (const v of VEHS) if (v.siren && !v.dead) sd = Math.min(sd, hyp(v.x - cam.position.x, v.z - cam.position.z));
  AU.siren(cl(1 - sd / 220, 0, 1), G.wanted >= 3);
}

function soldierLook() { return Object.assign(randomLook(0, 'cop'), { top: 'jacket', topC: 0x4b5320, top2: 0x3b4426, legs: 'trousers', legC: 0x4b5320, shoe: 'boot', shoeC: 0x1a1a1a, hat: 'beanie', glasses: 0 }); }
