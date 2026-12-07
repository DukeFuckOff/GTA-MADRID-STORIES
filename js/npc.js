// =====================================================================
//  npc.js — peatones (aceras, pasos de cebra, huir, pelear, ragdoll),
//  tráfico (carriles por la derecha, giros con curvas, semáforos,
//  distancia de seguridad, ceda el paso), coches aparcados y objetos
// =====================================================================
const PEDS = [];
const _wg = [new THREE.Vector3(), new THREE.Vector3()];
function spawnNPC(look, x, z, h, role = 'civ', opt = {}) {
  const H = makeHuman(look);
  scene.add(H.root);
  const n = { H, x, y: 0, z, h, spd: 0, ph: rnd(0, 6), role, hp: role === 'cop' ? 120 : 100, dead: false, st: opt.st || 'idle', seated: false, veh: null, inside: opt.inside || null,
    t: rnd(2, 6), path: null, hitCD: 0, wcls: 0, wid: null, rag: null, deadT: 0, name: opt.name || null, story: opt.story || null, act: opt.act || pick(['stand', 'stand', 'talk', 'phone']), cool: rnd(.5, 1.5), hostile: false, vy: 0 };
  H.root.position.set(x, hAt(x, z), z); H.root.rotation.y = h;
  if (opt.weapon) giveNPCWeapon(n, opt.weapon);
  PEDS.push(n); return n;
}
function giveNPCWeapon(n, id) { n.wid = id; const w = WBYID[id]; n.wcls = !w || w.melee ? (id && id !== 'fists' ? 3 : 0) : w.cls; n.H.setWeapon(id); }
function removeNPC(n) { const i = PEDS.indexOf(n); if (i >= 0) PEDS.splice(i, 1); disposeHuman(n.H); if (n.blip) n.blip = null; }
function seatNPC(n, v) {
  n.seated = true; n.veh = v; v.npcDriver = n; v.driver = n;
  const P = v.P, par = P.body; par.add(n.H.root);
  const s = P.seat, hs = n.H.hs; n.H.root.position.set(s.x, s.y - .5 * hs + (v.d.cls !== 'car' ? .04 : 0), s.z); n.H.root.rotation.set(0, 0, 0);
  const mode = v.d.cls === 'car' ? 'seat' : v.d.cls === 'bike' ? 'bike' : v.d.cls === 'moto' ? 'moto' : 'seat';
  n.seatMode = mode;
  for (let k = 0; k < 4; k++) { const ok = wheelGripsW(v, _wg); animHuman(n.H, { mode, wheel: ok ? _wg : null, seatY: .5 }, .2); }
}
function unseatNPC(n, v) {
  if (!n.seated) return; n.seated = false; n.veh = null; if (v) { v.npcDriver = null; if (v.driver === n) v.driver = null; }
  const f = fw(v ? v.h : 0); n.x = (v ? v.x : n.x) + f[1] * 1.8; n.z = (v ? v.z : n.z) - f[0] * 1.8; n.h = v ? v.h : 0;
  scene.add(n.H.root); n.H.root.rotation.set(0, n.h, 0); n.st = 'idle'; n.t = .5;
}
function panicNPC(n, sx, sz) {
  if (n.dead || n.seated || n.role !== 'civ' || n.st === 'flee' || n.st === 'cower' || n.st === 'fight') return;
  const d = hyp(n.x - sx, n.z - sz);
  if (d < 14 && Math.random() < .3) { n.st = 'cower'; n.t = rnd(3, 6); }
  else { n.st = 'flee'; n.t = rnd(6, 11); n.fx = sx; n.fz = sz; }
  if (Math.random() < .25) say3D(n, pick(['¡Socorro!', '¡Que dispara!', '¡Corred!', '¡Ay, Dios mío!', '¡Llamad a la policía!']));
}
function hurtNPC(n, dmg, by, dx = 0, dz = 0, head = false, melee = false, expl = 0, fling = null) {
  if (n.dead) return;
  n.hp -= dmg; n.lastHit = by; n.flinch = .25;
  if (n.story && n.story.onHurt) n.story.onHurt(n, by);
  if (n.hp <= 0) { killNPC(n, by, fling || (expl ? { vx: dx * 9, vz: dz * 9, vy: 6 } : melee ? { vx: dx * 2, vz: dz * 2, vy: 1 } : null)); return; }
  if (fling) { n.rag = { vx: fling.vx, vy: fling.vy, vz: fling.vz, t: 1.4, sp: rnd(-6, 6) }; if (n.seated) unseatNPC(n, n.veh); }
  if (by === player) {
    if (n.role === 'civ') { if (melee && Math.random() < .3 && !player.wcls) { n.st = 'fight'; n.t = 12; } else panicNPC(n, player.x, player.z); crime(melee ? .25 : .5); }
    if (n.role === 'cop') { n.hostile = true; crime(1); }
    if (n.role === 'gang') { n.hostile = true; }
    if (n.role === 'clerk') { n.st = 'cower'; n.t = 20; crime(.5); }
  }
}
function killNPC(n, by, fling) {
  n.dead = true; n.hp = 0; n.deadT = 0; n.st = 'dead';
  if (n.seated) { const v = n.veh; unseatNPC(n, v); n.dead = true; }
  if (fling) n.rag = { vx: fling.vx, vy: fling.vy, vz: fling.vz, t: 2, sp: rnd(-6, 6) };
  n.fall = 0; n.fallDir = Math.random() < .5 ? -1 : 1;
  FX.pool(n.x, n.z);
  if (by === player) {
    player.stats.kills++;
    crime(n.role === 'cop' ? 1.5 : n.role === 'gang' ? .3 : 1);
    if (n.role === 'cop') spawnPickup(n.x + .5, n.z, 'ammo', 'pistol');
    else if (Math.random() < .55) spawnPickup(n.x + rnd(-.5, .5), n.z + rnd(-.5, .5), 'cash', 5 + ri(70));
  }
  if (n.story && n.story.onDeath) n.story.onDeath(n, by);
}
// ---------------------------------------------------------------------
//  camino por las aceras
// ---------------------------------------------------------------------
function sidewalkPos(e, side, t, off) { const A = RG.nodes[e.a], rx = -e.uz, rz = e.ux, o = e.w / 2 + off; return [A.x + e.ux * t + rx * side * o, A.z + e.uz * t + rz * side * o]; }
function pedStartOnEdge(n, e, side, t, dir) { n.path = { e, side, t, dir, off: e.sw * rnd(.3, .75) }; const p = sidewalkPos(e, side, t, n.path.off); n.x = p[0]; n.z = p[1]; n.st = 'walk'; }
function pedNextEdge(n) {
  const P = n.path, e = P.e, node = RG.nodes[P.dir > 0 ? e.b : e.a];
  const cands = node.e.filter(id => id !== e.id && RG.edges[id].sw > 0);
  if (!cands.length) { P.dir *= -1; return; }
  const ne = RG.edges[pick(cands)], dir = ne.a === node.id ? 1 : -1, t0 = dir > 0 ? Math.min(ne.len * .4, node.r + 1) : ne.len - Math.min(ne.len * .4, node.r + 1);
  // lado más cercano (a veces cruza la calle)
  const pA = sidewalkPos(ne, 1, t0, ne.sw * .5), pB = sidewalkPos(ne, -1, t0, ne.sw * .5);
  let side = hyp(pA[0] - n.x, pA[1] - n.z) < hyp(pB[0] - n.x, pB[1] - n.z) ? 1 : -1;
  if (Math.random() < .18) side = -side;
  const off = ne.sw * rnd(.3, .75), tp = sidewalkPos(ne, side, t0, off);
  n.path = { e: ne, side, t: t0, dir, off }; n.st = 'cross'; n.tx = tp[0]; n.tz = tp[1];
}
function moveFree(n, sp, dt, avoid = true) {
  const f = fw(n.h); let nx = n.x + f[0] * sp * dt, nz = n.z + f[1] * sp * dt;
  const y = n.y || 0;
  if (n.inside) { if (insideBlocked(n.inside, nx, nz, .3)) { n.h += 1.5; return false; } }
  else if (bAt(nx, nz, .3, y) >= 0 || roundHit(nx, nz, .3) || mGet(nx, nz) === M_WATER) { if (avoid) n.h += (Math.random() < .5 ? 1 : -1) * rnd(.6, 1.6); return false; }
  n.x = nx; n.z = nz; return true;
}
function insideBlocked(shop, x, z, r) { const I = INTERIORS[shopInterior(shop)]; if (!I) return false; if (Math.abs(x - I.ox) > I.W / 2 - r || Math.abs(z - I.oz) > I.D / 2 - r) return true; for (const b of I.boxes) if (b.y1 > .3 && Math.abs(x - b.x) < b.hw + r && Math.abs(z - b.z) < b.hd + r) return true; return false; }
function turnTo(n, tx, tz, dt, k = 8) { n.h += ad(n.h, Math.atan2(tx - n.x, tz - n.z)) * Math.min(1, dt * k); }
// ---------------------------------------------------------------------
//  actualización de peatones
// ---------------------------------------------------------------------
const _sp = { mode: 'loco' };
function updateNPC(n, dt) {
  n.hitCD -= dt; n.flinch = Math.max(0, (n.flinch || 0) - dt);
  const H = n.H, R = H.root;
  if (n.seated) return;
  const dpl = Math.abs(n.x - player.x) + Math.abs(n.z - player.z);
  // ragdoll simple (impactos, atropellos)
  if (n.rag) {
    const r = n.rag; r.t -= dt; r.vy -= 14 * dt; n.x += r.vx * dt; n.z += r.vz * dt; n.y = Math.max(0, (n.y || 0) + r.vy * dt);
    r.vx *= Math.exp(-dt * (n.y > 0 ? .5 : 4)); r.vz *= Math.exp(-dt * (n.y > 0 ? .5 : 4));
    if (bAt(n.x, n.z, .3, n.y) >= 0) { r.vx *= -.3; r.vz *= -.3; n.x += r.vx * dt * 2; n.z += r.vz * dt * 2; }
    R.rotation.x += r.sp * dt * (n.y > .1 ? 1 : .2); R.rotation.x = cl(R.rotation.x, -1.6, 1.6);
    R.position.set(n.x, n.y + (n.dead ? .12 : 0) + hAt(n.x, n.z), n.z);
    animHuman(H, { mode: 'dead' }, dt);
    if (r.t <= 0 && n.y <= 0) { n.rag = null; if (!n.dead) { R.rotation.x = 0; n.st = n.role === 'civ' ? 'flee' : n.st; n.t = 6; n.fx = player.x; n.fz = player.z; } }
    return;
  }
  if (n.dead) {
    n.deadT += dt; n.fall = Math.min(1, (n.fall || 0) + dt * 2.2);
    const e = n.fall * n.fall; R.rotation.x = lerp(R.rotation.x, -PI / 2 * n.fallDir, .25); R.position.set(n.x, .13 * e + hAt(n.x, n.z), n.z); R.rotation.y = n.h;
    if (n.deadT < 1.5) animHuman(H, { mode: 'dead' }, dt);
    if (n.deadT > 40 && dpl > 40) removeNPC(n);
    return;
  }
  let sp = 0; const s = _sp; s.mode = 'loco'; s.air = false; s.hands = false; s.talk = false; s.phone = false; s.carry = false; s.aim = false; s.wclass = n.wcls; s.punch = 0; s.swing = 0; s.fire = 0; s.pitch = 0; s.yawOff = 0; s.crouch = false; s.lookY = 0; s.reload = false; s.bags = false; s.dance = false;
  if (n.role === 'cop' || n.role === 'gang' || (n.hostile && n.wid)) sp = combatAI(n, dt, s);
  else switch (n.st) {
    case 'walk': {
      const P = n.path; if (!P) { n.st = 'idle'; break; }
      sp = n.walkSp || (n.walkSp = rnd(1.15, 1.6) * (1 - Math.max(0, ((n.H && n.H.look.age) || 0) - .55) * .9));
      P.t += P.dir * sp * dt;
      const p = sidewalkPos(P.e, P.side, P.t, P.off);
      n.h += ad(n.h, Math.atan2(p[0] - n.x, p[1] - n.z)) * Math.min(1, dt * 6);
      n.x = p[0]; n.z = p[1];
      const node = RG.nodes[P.dir > 0 ? P.e.b : P.e.a], tEnd = P.dir > 0 ? P.e.len - Math.min(P.e.len * .4, node.r + 1) : Math.min(P.e.len * .4, node.r + 1);
      if ((P.dir > 0 && P.t >= tEnd) || (P.dir < 0 && P.t <= tEnd)) pedNextEdge(n);
      if (bAt(n.x, n.z, .1) >= 0) { P.off = Math.max(.3, P.off - .3); }
      break; }
    case 'cross': {
      sp = n.walkSp || 1.4; turnTo(n, n.tx, n.tz, dt, 10);
      const d = hyp(n.tx - n.x, n.tz - n.z);
      if (d < .4) n.st = 'walk';
      else { const f = fw(Math.atan2(n.tx - n.x, n.tz - n.z)); n.x += f[0] * sp * dt; n.z += f[1] * sp * dt; }
      break; }
    case 'idle': {
      n.t -= dt; s.talk = n.act === 'talk'; s.phone = n.act === 'phone'; s.lookY = 0;
      if (n.face != null) n.h += ad(n.h, n.face) * Math.min(1, dt * 5);
      if (n.t <= 0 && !n.story && n.role === 'civ' && !n.stay) { const ne = nearestEdge(n.x, n.z, e => e.sw > 0); if (ne && ne.d < 40) pedStartOnEdge(n, ne.e, ((n.x - ne.x) * -ne.e.uz + (n.z - ne.z) * ne.e.ux) > 0 ? 1 : -1, ne.t, ri(2) ? 1 : -1); else { n.st = 'wander'; n.t = rnd(4, 10); } }
      break; }
    case 'wander': { n.t -= dt; sp = 1.3 * (1 - Math.max(0, ((n.H && n.H.look.age) || 0) - .55) * .9); if (Math.random() < dt * .3) n.h += rnd(-1, 1); moveFree(n, sp, dt); if (n.t <= 0) { n.st = 'idle'; n.t = rnd(2, 5); n.act = pick(['stand', 'phone', 'talk']); } break; }
    case 'flee': {
      n.t -= dt; sp = 5.6 * (1 - Math.max(0, ((n.H && n.H.look.age) || 0) - .5) * 1.1); n.h += ad(n.h, Math.atan2(n.x - n.fx, n.z - n.fz)) * Math.min(1, dt * 5); s.hands = n.t > 4 && Math.random() < .002 ? true : s.hands;
      moveFree(n, sp, dt); if (n.t <= 0) { n.st = 'wander'; n.t = rnd(5, 10); }
      break; }
    case 'cower': { n.t -= dt; s.mode = 'cower'; if (n.t <= 0) { n.st = n.role === 'clerk' ? 'idle' : 'flee'; n.t = 6; n.fx = player.x; n.fz = player.z; } break; }
    case 'handsup': { s.hands = true; n.t -= dt; turnTo(n, player.x, player.z, dt, 4); if (n.t <= 0) n.st = 'idle'; break; }
    case 'fight': {
      n.t -= dt; const d = hyp(player.x - n.x, player.z - n.z); turnTo(n, player.x, player.z, dt, 8);
      if (player.dead || player.veh || n.t <= 0 || d > 25) { n.st = 'wander'; n.t = 5; break; }
      if (d > 1.3) { sp = 4.5; moveFree(n, sp, dt, false); }
      n.punchT = (n.punchT || 0) - dt; n.cool -= dt;
      if (d < 1.6 && n.cool <= 0) { n.cool = rnd(.6, 1.1); n.punchT = .32; n.punchSide = !n.punchSide; setTimeout(() => { if (!n.dead && hyp(player.x - n.x, player.z - n.z) < 1.8) { hurtPlayer(6, n); AU.punch(); } }, 150); }
      s.punch = Math.max(0, n.punchT); s.punchSide = n.punchSide; s.aim = true;
      break; }
    case 'goto': { // usado por la historia
      const d = hyp(n.tx - n.x, n.tz - n.z); turnTo(n, n.tx, n.tz, dt, 7);
      sp = d > .5 ? (n.runTo ? 5 : 1.5) : 0; if (sp) moveFree(n, sp, dt, true); else { n.st = 'idle'; n.t = 1e9; if (n.onArrive) { const f = n.onArrive; n.onArrive = null; f(n); } }
      break; }
    case 'follow': { const tg = n.followT || player, d = hyp(tg.x - n.x, tg.z - n.z); turnTo(n, tg.x, tg.z, dt, 7); sp = d > 3 ? (d > 8 ? 4.5 : 1.6) : 0; if (sp) moveFree(n, sp, dt, true); break; }
    case 'clerk': { turnTo(n, player.x, player.z, dt, 3); s.hands = !!(G.inside && player.aiming && player.wcls && hyp(player.x - n.x, player.z - n.z) < 9); if (n.regRobbed) { s.mode = 'cower'; } break; }
    case 'sleep': s.mode = 'sleep'; break;
    case 'dance': s.dance = true; n.face != null && (n.h += ad(n.h, n.face) * Math.min(1, dt * 3)); break;
    case 'sit': s.mode = 'sit'; break;
  }
  // esquivar coches que vienen (se apartan)
  if (!n.story && n.role === 'civ' && n.st !== 'cower') for (const v of VEHS) { if (v === player.veh) continue; if (Math.abs(v.x - n.x) > 12 || Math.abs(v.z - n.z) > 12) continue; const vs = hyp(v.vx, v.vz); if (vs < 6) continue; const dx = n.x - v.x, dz = n.z - v.z, f = fw(v.h), fwd = dx * f[0] + dz * f[1], lat = dx * -f[1] + dz * f[0]; if (fwd > 0 && fwd < vs * 1.2 && Math.abs(lat) < 2) { n.x += -f[1] * Math.sign(lat || 1) * dt * 6; n.z += f[0] * Math.sign(lat || 1) * dt * 6; sp = Math.max(sp, 4); if (n.st === 'walk') n.st = 'wander'; } }
  // separación entre peatones y con el jugador
  if (dpl < 3 && !player.veh) { const dx = n.x - player.x, dz = n.z - player.z, d = hyp(dx, dz); if (d < .65 && d > .01) { n.x = player.x + dx / d * .65; n.z = player.z + dz / d * .65; } }
  n.spd = lerp(n.spd, sp, damp(8, dt)); n.ph += n.spd * dt * TAU / strideLen(n.spd);
  s.spd = n.spd; s.ph = n.ph;
  R.position.set(n.x, (n.y || 0) + hAt(n.x, n.z), n.z); R.rotation.y = n.h; R.rotation.x = 0;
  // LOD de animación
  if (dpl > 120) { n.lodT = (n.lodT || 0) + dt; if (n.lodT < .12) return; animHuman(H, s, n.lodT); n.lodT = 0; return; }
  animHuman(H, s, dt);
}
function say3D(n, txt) { if (hyp(n.x - player.x, n.z - player.z) < 30) bubble(n, txt); }

// ---------------------------------------------------------------------
//  TRÁFICO
// ---------------------------------------------------------------------
function laneOffset(e, lane) { return e.ow ? (lane - (e.lanes - 1) / 2) * 3.3 : (lane + .5) * 3.3; }
function trimA(e, dir) { const n = RG.nodes[dir > 0 ? e.a : e.b]; return n.e.length > 2 ? n.r + 1 : n.e.length === 2 ? Math.min(e.len * .3, 3) : 0; }
function trimB(e, dir) { const n = RG.nodes[dir > 0 ? e.b : e.a]; return n.e.length > 2 ? n.r + 1 : n.e.length === 2 ? Math.min(e.len * .3, 3) : 2; }
function lanePt(e, dir, lane, s) { // s: distancia desde el inicio en el sentido de la marcha
  const A = RG.nodes[dir > 0 ? e.a : e.b], ux = e.ux * dir, uz = e.uz * dir, rx = -uz, rz = ux, o = laneOffset(e, lane);
  return [A.x + ux * s + rx * o, A.z + uz * s + rz * o, ux, uz];
}
function aiOnEdge(v, e, dir, lane, s) { v.ai = Object.assign(v.ai || {}, { e, dir, lane: Math.min(lane, e.lanes - 1), s, mode: 'edge', curve: null, wait: 0, pers: v.ai && v.ai.pers || rnd(.85, 1.15) }); const p = lanePt(e, dir, v.ai.lane, s); v.x = p[0]; v.z = p[1]; v.h = Math.atan2(p[2], p[3]); }
function pickNext(v, node, fromE, route) {
  let c = node.e.filter(id => { if (id === fromE.id) return false; const e = RG.edges[id]; if (e.ow && e.a !== node.id) return false; if (e.type === 'mn' && fromE.type === 'hw') return false; return true; });
  if (!c.length) return { e: fromE, dir: fromE.a === node.id ? 1 : -1 };
  let id;
  if (route && route.length > 1) { const nxt = route[1]; id = c.find(i => { const e = RG.edges[i]; return (e.a === node.id ? e.b : e.a) === nxt; }); }
  if (id == null) {
    const inx = fromE.ux * (fromE.b === node.id ? 1 : -1), inz = fromE.uz * (fromE.b === node.id ? 1 : -1);
    const w = c.map(i => { const e = RG.edges[i], d = e.a === node.id ? 1 : -1, dot = e.ux * d * inx + e.uz * d * inz; return Math.max(.05, dot + 1.1) * (e.type === 'mn' && fromE.type !== 'mn' ? .4 : 1); });
    let r = Math.random() * w.reduce((a, b) => a + b, 0); id = c[0]; for (let i = 0; i < c.length; i++) { r -= w[i]; if (r <= 0) { id = c[i]; break; } }
  }
  const e = RG.edges[id]; return { e, dir: e.a === node.id ? 1 : -1 };
}
function bez(p0, p1, p2, p3, t) { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }
function makeCurve(v, nxt) {
  const a = v.ai, e = a.e, endS = e.len - trimB(e, a.dir), p0 = lanePt(e, a.dir, a.lane, endS);
  const lane = Math.min(a.lane, nxt.e.lanes - 1), s1 = trimA(nxt.e, nxt.dir), p3 = lanePt(nxt.e, nxt.dir, lane, s1);
  const D = hyp(p3[0] - p0[0], p3[1] - p0[1]), k = D * .45;
  const P0 = [p0[0], p0[1]], P1 = [p0[0] + p0[2] * k, p0[1] + p0[3] * k], P2 = [p3[0] - p3[2] * k, p3[1] - p3[3] * k], P3 = [p3[0], p3[1]];
  let L = 0, prev = P0; for (let i = 1; i <= 8; i++) { const q = bez(P0, P1, P2, P3, i / 8); L += hyp(q[0] - prev[0], q[1] - prev[1]); prev = q; }
  const ang = Math.abs(ad(Math.atan2(p0[2], p0[3]), Math.atan2(p3[2], p3[3])));
  return { P0, P1, P2, P3, L: Math.max(L, .5), s: 0, nxt, lane, s1, ang };
}
const VGRID = new Map();
function rebuildVGrid() { VGRID.clear(); for (const v of VEHS) { const k = Math.floor(v.x / 30) * 100003 + Math.floor(v.z / 30); let a = VGRID.get(k); if (!a) VGRID.set(k, a = []); a.push(v); } }
function aheadGap(v, f, range, latW) {
  let gap = 1e9; const ix = Math.floor(v.x / 30), iz = Math.floor(v.z / 30);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = VGRID.get((ix + a) * 100003 + iz + b); if (!L) continue;
    for (const o of L) { if (o === v || (o.d.air && o.y > 2)) continue; const dx = o.x - v.x, dz = o.z - v.z, fwd = dx * f[0] + dz * f[1]; if (fwd <= 0 || fwd > range) continue; const lat = dx * -f[1] + dz * f[0]; if (Math.abs(lat) < latW + o.d.W * .3) gap = Math.min(gap, fwd - (v.d.L + o.d.L) / 2); } }
  // peatones y jugador
  const chk = (x, z) => { const dx = x - v.x, dz = z - v.z, fwd = dx * f[0] + dz * f[1]; if (fwd <= 0 || fwd > range) return; const lat = dx * -f[1] + dz * f[0]; if (Math.abs(lat) < 1.5) gap = Math.min(gap, fwd - v.d.L / 2 - .8); };
  if (!player.veh && !G.inside) chk(player.x, player.z);
  for (const n of PEDS) if (!n.seated && !n.dead && Math.abs(n.x - v.x) < range && Math.abs(n.z - v.z) < range) chk(n.x, n.z);
  return gap;
}
function trafficAI(v, dt) {
  const a = v.ai; if (!a || !a.e) return;
  const e = a.e, d = v.d;
  if (a.flee) a.flee = Math.max(0, a.flee - dt);
  let vt = e.sp * a.pers * (a.flee ? 1.6 : 1) * (d.vmax < 30 ? .8 : 1);
  if (v.police && v.siren) vt *= 1.4;
  // fin de tramo: curva / semáforo
  const f = fw(v.h);
  if (a.mode === 'edge') {
    const endS = e.len - trimB(e, a.dir), rem = endS - a.s;
    const node = RG.nodes[a.dir > 0 ? e.b : e.a];
    if (!a.next) a.next = pickNext(v, node, e, a.route);
    if (rem < 25) {
      const ang = Math.abs(ad(Math.atan2(e.ux * a.dir, e.uz * a.dir), Math.atan2(a.next.e.ux * a.next.dir, a.next.e.uz * a.next.dir)));
      vt = Math.min(vt, 4 + 11 * (1 - ang / PI) + rem * .3);
      const tl = node.tl ? tlState(node, e.id) : 0;
      if (tl && !a.flee && !(v.police && v.siren) && !(tl === 1 && rem < 7)) vt = Math.min(vt, Math.max(0, (rem - 1.5) * .9));
      // ceda el paso en cruces sin semáforo
      if (!node.tl && node.e.length > 2 && rem < 8 && !a.flee) {
        let busy = false; for (const o of VEHS) if (o !== v && !o.parked && hyp(o.x - node.x, o.z - node.z) < node.r + 2 && hyp(o.vx, o.vz) > 1) { const dx = o.x - v.x, dz = o.z - v.z; if (dx * f[0] + dz * f[1] > 0) busy = true; }
        if (busy) { a.wait += dt; if (a.wait < 3) vt = Math.min(vt, Math.max(0, (rem - 2) * .8)); } else a.wait = 0;
      }
    }
  } else vt = Math.min(vt, 3.5 + 11 * (1 - a.curve.ang / PI));
  const gap = aheadGap(v, f, 32, 1.6);
  if (gap < 1e8) vt = Math.min(vt, Math.max(0, (gap - 2.2) * .85));
  if (gap < 3 && !player.veh && hyp(player.x - v.x, player.z - v.z) < 7) { v.honkT = (v.honkT || 0) + dt; if (v.honkT > 1.5 && Math.random() < dt) { AU.tone(400, .3, .05 * AU.att(v.x, v.z), 'square'); } }
  else if (gap < 4) { v.honkT = (v.honkT || 0) + dt; if (v.honkT > 4 && player.veh && hyp(player.veh.x - v.x, player.veh.z - v.z) < 10 && Math.random() < dt) AU.tone(380, .35, .06 * AU.att(v.x, v.z), 'square'); }
  else v.honkT = 0;
  const acc = vt > v.spd ? 3.2 : 9;
  const prevSpd = v.spd; v.spd += cl(vt - v.spd, -acc * dt, acc * dt); if (v.spd < 0) v.spd = 0;
  v.accel = (v.spd - prevSpd) / dt; v.brake = vt < v.spd - .5 || v.spd < .1 ? 1 : 0;
  // avanzar
  let ds = v.spd * dt, ph = v.h;
  if (a.mode === 'edge') {
    a.s += ds; const endS = e.len - trimB(e, a.dir);
    if (a.s >= endS) { a.curve = makeCurve(v, a.next); a.mode = 'turn'; a.curve.s = a.s - endS; v.ind = 0; }
    else { const p = lanePt(e, a.dir, a.lane, a.s); v.x = p[0]; v.z = p[1]; v.h += ad(v.h, Math.atan2(p[2], p[3])) * Math.min(1, dt * 8);
      if (a.next && endS - a.s < 30) { const cr = (e.ux * a.dir) * (a.next.e.uz * a.next.dir) - (e.uz * a.dir) * (a.next.e.ux * a.next.dir); v.ind = Math.abs(cr) > .5 ? (cr > 0 ? 2 : 1) : 0; } }
  }
  if (a.mode === 'turn') {
    const C = a.curve; C.s += a.mode === 'turn' && C.s ? ds : 0; if (!C.s) C.s = .001;
    const t = cl(C.s / C.L, 0, 1), p = bez(C.P0, C.P1, C.P2, C.P3, t), p2 = bez(C.P0, C.P1, C.P2, C.P3, Math.min(1, t + .05));
    v.x = p[0]; v.z = p[1]; if (hyp(p2[0] - p[0], p2[1] - p[1]) > .01) v.h = Math.atan2(p2[0] - p[0], p2[1] - p[1]);
    if (t >= 1) { const n = C.nxt; a.e = n.e; a.dir = n.dir; a.lane = C.lane; a.s = C.s1 + (C.s - C.L); a.mode = 'edge'; a.curve = null; a.next = null; if (a.route) { a.route.shift(); } }
  }
  v.w = ad(ph, v.h) / dt; v.steer = cl(v.w * d.wb / Math.max(1, v.spd), -.5, .5);
  const ff = fw(v.h); v.vx = ff[0] * v.spd; v.vz = ff[1] * v.spd;
  v.lights = SKY.night > .3 ? 1 : 0; v.slip = 0;
}
// volver al carril después de un golpe
function aiResnap(v) {
  const ne = nearestEdge(v.x, v.z, e => e.type !== 'ped'); if (!ne || ne.d > 8) { v.ai = null; v.parked = true; v.eng = false; return; }
  const e = ne.e, f = fw(v.h), dir = (f[0] * e.ux + f[1] * e.uz) >= 0 ? 1 : -1;
  if (e.ow && dir < 0) { v.ai = null; v.parked = true; return; }
  const s = dir > 0 ? ne.t : e.len - ne.t; aiOnEdge(v, e, dir, 0, cl(s, 0, e.len)); v.ai.next = null; v.ai.mode = 'edge';
}
// ---------------------------------------------------------------------
//  APARICIÓN / DESAPARICIÓN
// ---------------------------------------------------------------------
const TRAFFIC_TYPES = [['compact', 18], ['city', 14], ['sedan', 18], ['wagon', 7], ['mpv', 6], ['smallvan', 5], ['cabrio', 2], ['hothatch', 3], ['luxury', 4], ['pickup', 3], ['taxi', 12], ['suv', 10], ['sport', 5], ['muscle', 4], ['van', 8], ['scooter', 6], ['moto', 4], ['bike', 3], ['police', 3], ['bus', 2], ['truck', 2]];
const TT_SUM = TRAFFIC_TYPES.reduce((a, b) => a + b[1], 0);
function pickTrafficType(e) { let r = Math.random() * TT_SUM; for (const [t, w] of TRAFFIC_TYPES) { r -= w; if (r <= 0) { if ((t === 'bus' || t === 'truck') && e.type === 'mn') return 'sedan'; if (t === 'bike' && e.type === 'hw') return 'compact'; return t; } } return 'sedan'; }
function camDot(x, z) { const dx = x - cam.position.x, dz = z - cam.position.z, L = hyp(dx, dz) || 1; const cf = _iv[7]; cam.getWorldDirection(cf); return (dx * cf.x + dz * cf.z) / L; }
function spawnTrafficCar() {
  const px = player.x, pz = player.z, near = [...edgesNear(px, pz, 3)];
  for (const id of near.slice()) { const t = RG.edges[id].type; if (t === 'hw' || t === 'av') near.push(id, id); } // más tráfico en avenidas y autovías
  for (let tries = 0; tries < 12; tries++) {
    const e = RG.edges[pick(near)]; if (!e || e.type === 'ring' && Math.random() < .5) continue;
    const dir = e.ow ? 1 : (ri(2) ? 1 : -1), lane = ri(e.lanes), s = rnd(trimA(e, dir) + 2, Math.max(trimA(e, dir) + 2.1, e.len - trimB(e, dir) - 4));
    const p = lanePt(e, dir, lane, s), d = hyp(p[0] - px, p[1] - pz);
    if (d < 110 || d > 280) continue; if (d < 170 && camDot(p[0], p[1]) > .3) continue;
    if (VEHS.some(o => Math.abs(o.x - p[0]) < 12 && Math.abs(o.z - p[1]) < 12)) continue;
    if (G.mode === 'story' && !G.unlocked && !inCenter(p[0], p[1])) continue;
    const type = G.wanted ? pickTrafficType(e).replace('police', 'sedan') : pickTrafficType(e);
    const v = spawnVehicle(type, p[0], p[1], Math.atan2(p[2], p[3]), { eng: 1, ai: {} });
    aiOnEdge(v, e, dir, lane, s); v.spd = Math.min(e.sp * .7, 10); v.traffic = 1;
    const look = randomLook(ri(2), type.startsWith('police') ? 'cop' : 'civ'); const dr = spawnNPC(look, v.x, v.z, v.h, type.startsWith('police') ? 'cop' : 'civ'); seatNPC(dr, v);
    if (type === 'police') { v.patrol = 1; dr.patrol = 1; }
    return v;
  }
}
function spawnParked() {
  const px = player.x, pz = player.z, near = [...edgesNear(px, pz, 2)];
  for (let tries = 0; tries < 8; tries++) {
    const e = RG.edges[pick(near)]; if (!e || (e.type !== 'st' && e.type !== 'mn')) continue;
    const side = ri(2) ? 1 : -1, t = rnd(trimA(e, 1) + 4, Math.max(trimA(e, 1) + 4.1, e.len - trimB(e, 1) - 4)), A = RG.nodes[e.a], rx = -e.uz * side, rz = e.ux * side, o = e.w / 2 - 1.15;
    const x = A.x + e.ux * t + rx * o, z = A.z + e.uz * t + rz * o, d = hyp(x - px, z - pz);
    if (d < 45 || d > 170) continue; if (d < 90 && camDot(x, z) > .4) continue;
    if (VEHS.some(q => Math.abs(q.x - x) < 7 && Math.abs(q.z - z) < 7)) continue;
    if (G.mode === 'story' && !G.unlocked && !inCenter(x, z)) continue;
    const type = pick(['compact', 'compact', 'city', 'city', 'sedan', 'sedan', 'wagon', 'mpv', 'luxury', 'pickup', 'suv', 'van', 'sport', 'muscle', 'scooter', 'moto', 'taxi', 'taxi']);
    const h = Math.atan2(e.ux * side, e.uz * side);
    const v = spawnVehicle(type, x, z, h, { parked: 1 }); v.parkedSpawn = 1;
    return v;
  }
}
function spawnPed() {
  const px = player.x, pz = player.z, near = [...edgesNear(px, pz, 2)];
  for (let tries = 0; tries < 10; tries++) {
    const e = RG.edges[pick(near)]; if (!e || e.sw <= 0) continue;
    const side = ri(2) ? 1 : -1, t = rnd(0, e.len), off = e.sw * rnd(.3, .75), p = sidewalkPos(e, side, t, off), d = hyp(p[0] - px, p[1] - pz);
    if (d < 45 || d > 150) continue; if (d < 90 && camDot(p[0], p[1]) > .45) continue;
    if (bAt(p[0], p[1], .3) >= 0) continue;
    if (G.mode === 'story' && !G.unlocked && !inCenter(p[0], p[1])) continue;
    const n = spawnNPC(randomLook(), p[0], p[1], 0, 'civ');
    if (Math.random() < .15) { n.st = 'idle'; n.t = rnd(6, 20); n.x = p[0]; n.z = p[1]; n.h = rnd(0, TAU); }
    else pedStartOnEdge(n, e, side, t, ri(2) ? 1 : -1);
    return n;
  }
}
function inCenter(x, z) { const Z = CENTER_ZONE; return x > Z.x0 && x < Z.x1 && z > Z.z0 && z < Z.z1; }
let popT = 0;
function populationTick(dt) {
  popT -= dt; if (popT > 0) return; popT = .14; populationTick.k = (populationTick.k || 0) + 1;
  if (G.inside || G.cut) return;
  const px = player.x, pz = player.z;
  // limpiar lejanos
  for (let i = PEDS.length - 1; i >= 0; i--) { const n = PEDS[i]; if (n.story || n.seated || n.keep) continue; if (hyp(n.x - px, n.z - pz) > (n.role === 'cop' ? 260 : 190)) removeNPC(n); }
  for (let i = VEHS.length - 1; i >= 0; i--) { const v = VEHS[i]; if (v === player.veh || v.story || v.keep || v.mission || v.copUnit) continue; const lim = v.parkedSpawn ? 230 : v.traffic ? 330 : 9e9; if (hyp(v.x - px, v.z - pz) > lim) removeVehicle(v); }
  const air = player.veh && player.veh.d.air && player.veh.y > 30;
  let peds = 0, cars = 0, parked = 0;
  for (const n of PEDS) if (n.role === 'civ' && !n.seated && !n.story) peds++;
  for (const v of VEHS) { if (v.traffic && v.ai) cars++; if (v.parkedSpawn) parked++; }
  const PT = Math.round(72 * CFG.peds), CT = Math.round(50 * CFG.traffic), KT = 30;
  // una sola creación por tick para evitar tirones
  const ph = populationTick.k % 3;
  if (ph === 0 && !air && peds < PT) spawnPed();
  else if (ph === 1 && !air && parked < KT) spawnParked();
  else if (cars < CT) spawnTrafficCar();
  else if (!air && peds < PT) spawnPed();
}
function updateTraffic(dt) {
  rebuildVGrid();
  for (const v of VEHS) {
    if (v.dead || v.driver === player) continue;
    if (v.ai && !v.copUnit && !v.raceAI) {
      if (v.knock > 0) { v.knock -= dt; carPhysics(v, dt, { t: 0, s: 0, hb: 0 }); integrateVehicle(v, dt); if (v.knock <= 0) { if (v.npcDriver && !v.npcDriver.dead) aiResnap(v); else { v.ai = null; v.parked = true; } } continue; }
      if (!v.npcDriver || v.npcDriver.dead) { v.ai = null; v.parked = true; continue; }
      trafficAI(v, dt);
    }
  }
}
// ---------------------------------------------------------------------
//  OBJETOS RECOGIBLES
// ---------------------------------------------------------------------
const PICKUPS = [];
let PK_GEO = null;
function spawnPickup(x, z, kind, val, opt = {}) {
  if (!PK_GEO) {
    const c = new GB(); for (let i = 0; i < 4; i++) c.add(GEO.box, 0x3d8a3a, rnd(-.03, .03), .02 + i * .025, rnd(-.03, .03), 0, rnd(-.3, .3), 0, .28, .02, .14); c.add(GEO.box, 0xf2f2e8, 0, .07, 0, 0, 0, 0, .06, .1, .145);
    const a = new GB(); a.add(GEO.box, 0x6a5a2a, 0, .1, 0, 0, 0, 0, .3, .2, .2); a.add(GEO.box, 0xd8b040, 0, .21, 0, 0, 0, 0, .24, .02, .14);
    const h = new GB(); h.add(GEO.box, 0xf2f2f2, 0, .15, 0, 0, 0, 0, .3, .3, .12); h.add(GEO.box, 0xd4161c, 0, .15, .065, 0, 0, 0, .2, .06, .01); h.add(GEO.box, 0xd4161c, 0, .15, .065, 0, 0, 0, .06, .2, .01);
    const r = new GB(); r.add(GEO.box, 0x2a3a5a, 0, .2, 0, 0, 0, 0, .4, .45, .12);
    const b = new GB(); b.add(GEO.sph, 0x3a3a3a, 0, .25, 0, 0, 0, 0, .25, .28, .2); b.add(GEO.box, 0x222222, 0, .52, 0, 0, 0, 0, .1, .08, .05); b.add(GEO.box, 0xf2f2f2, 0, .26, .19, 0, 0, 0, .12, .12, .01);
    PK_GEO = { cash: c.build(), ammo: a.build(), health: h.build(), armor: r.build(), bag: b.build() };
  }
  const m = new THREE.Mesh(kind === 'weapon' ? weaponGeo(val) : PK_GEO[kind] || PK_GEO.cash, kind === 'weapon' ? VCMAT_M : VCMAT); const gy = G.inside ? 0 : hAt(x, z); m.position.set(x, .1 + gy, z); m.castShadow = true; scene.add(m);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: GLOWTEX, color: kind === 'cash' ? 0x40ff70 : kind === 'health' ? 0xff4040 : 0x60a0ff, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); g.position.set(x, .12 + gy, z); scene.add(g);
  const p = { x, z, gy, kind, val, m, g, t: opt.t || 120, inside: G.inside ? G.inside.shop : null, cb: opt.cb };
  PICKUPS.push(p); return p;
}
function updatePickups(dt) {
  for (let i = PICKUPS.length - 1; i >= 0; i--) {
    const p = PICKUPS[i]; p.t -= dt; p.m.rotation.y += dt * 2.5; p.m.position.y = .15 + p.gy + Math.sin(G.T * 3 + i) * .06;
    const here = (p.inside || null) === (G.inside ? G.inside.shop : null);
    if (here && !player.dead && !player.veh && hyp(p.x - player.x, p.z - player.z) < 1.4) { collectPickup(p); p.t = 0; }
    if (p.t <= 0) { scene.remove(p.m); scene.remove(p.g); PICKUPS.splice(i, 1); }
  }
}
function collectPickup(p) {
  if (p.kind === 'cash') { addMoney(p.val); AU.cash(); }
  else if (p.kind === 'ammo') { const w = WBYID[p.val] || WBYID.pistol; player.ammo[w.id] = (player.ammo[w.id] || 0) + w.mag; notify('+' + w.mag + ' balas (' + w.n + ')'); AU.reload(); }
  else if (p.kind === 'health') { player.hp = Math.min(100, player.hp + 40); AU.cash(); }
  else if (p.kind === 'armor') { player.armor = 100; AU.cash(); }
  else if (p.kind === 'weapon') { giveWeapon(p.val, WBYID[p.val].ammoN || 0); notify('Has cogido: ' + WBYID[p.val].n); }
  if (p.cb) p.cb(p);
}
