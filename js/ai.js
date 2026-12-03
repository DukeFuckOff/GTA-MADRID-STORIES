// =====================================================================
//  ai.js — IA más viva:
//  · Tráfico: cambia de carril y adelanta a los lentos, se aparta y frena
//    cuando oye una sirena detrás, huye si oye disparos
//  · Conductores cabreados: si les das un golpe, algunos se bajan a por ti
//  · Peatones curiosos: se acercan a mirar (y grabar con el móvil) cuando
//    hay un herido o un accidente
//  · SAMUR: si hay heridos en la calle llega una ambulancia con sanitarios
// =====================================================================
const AIX = { amb: null, ambT: 0, bodies: [], rageT: 0 };
// ---------------- tráfico: carriles, adelantar, sirenas ----------------
function laneBlocked(v, lane, back, front) {
  const a = v.ai, e = a.e;
  for (const o of VEHS) { if (o === v || !o.ai || o.ai.e !== e || o.ai.dir !== a.dir || o.ai.mode !== 'edge') continue; if (Math.abs(o.ai.lane - lane) > .7) continue; const ds = o.ai.s - a.s; if (ds > -back && ds < front) return true; }
  if (player.veh && !player.veh.ai) { const p = lanePt(e, a.dir, lane, a.s), dx = player.veh.x - p[0], dz = player.veh.z - p[1]; if (hyp(dx, dz) < Math.max(back, front)) return true; }
  return false;
}
function sirenBehind(v) {
  const f = fw(v.h), chk = o => { if (!o || o === v || !o.siren) return false; const dx = o.x - v.x, dz = o.z - v.z, fwd = dx * f[0] + dz * f[1], lat = dx * -f[1] + dz * f[0]; return fwd < -3 && fwd > -45 && Math.abs(lat) < 6; };
  if (player.veh && chk(player.veh)) return true;
  for (const o of VEHS) if (o.siren && o !== v && chk(o)) return true; return false;
}
const _trafficAI = trafficAI;
trafficAI = function (v, dt) {
  const a = v.ai; if (!a || !a.e) return _trafficAI(v, dt);
  // carril objetivo y transición suave (lane fraccionario → laneOffset es lineal)
  if (a.laneT != null && a.mode === 'edge') { const st = dt * .9; a.lane += cl(a.laneT - a.lane, -st, st); if (Math.abs(a.lane - a.laneT) < .01) { a.lane = a.laneT; a.laneT = null; } }
  a.think = (a.think || 0) - dt;
  if (a.think <= 0 && a.mode === 'edge') { a.think = .6 + Math.random() * .5; const e = a.e, rem = e.len - trimB(e, a.dir) - a.s, lanes = e.ow ? e.lanes : e.lanes;
    a.yield = !v.siren && !v.police && sirenBehind(v);
    if (a.yield && lanes > 1 && a.laneT == null && Math.round(a.lane) !== lanes - 1 && !laneBlocked(v, lanes - 1, 8, 10)) a.laneT = lanes - 1;
    else if (!a.yield && lanes > 1 && a.laneT == null && rem > 35 && !v.d.cls.includes('bike')) {
      const gap = aheadGap(v, fw(v.h), 22, 1.4), want = e.sp * a.pers;
      if (gap < 14 && v.spd < want * .75) { const L0 = Math.round(a.lane), opts = [L0 - 1, L0 + 1].filter(l => l >= 0 && l < lanes); for (const l of opts.sort(() => Math.random() - .5)) if (!laneBlocked(v, l, 10, 16)) { a.laneT = l; v.ind = l > L0 ? 2 : 1; v.indT = 2.5; break; } }
      else if (Math.round(a.lane) < lanes - 1 && Math.random() < .15 && !laneBlocked(v, Math.round(a.lane) + 1, 10, 14)) a.laneT = Math.round(a.lane) + 1; // volver a la derecha
    } }
  _trafficAI(v, dt);
  if (a.mode === 'turn' && a.curve && a.curve.lane % 1) { a.curve.lane = Math.round(a.curve.lane); a.laneT = null; }
  if (a.mode === 'edge' && a.laneT == null && a.lane % 1) a.laneT = Math.round(a.lane);
  if (a.yield) { v.spd = Math.min(v.spd, Math.max(2, v.spd - dt * 6)); v.brake = 1; v.ind = 2; }
  if (v.indT) { v.indT -= dt; if (v.indT > 0 && a.laneT != null) v.ind = a.laneT > a.lane ? 2 : 1; else v.indT = 0; }
};
// disparos cerca: los conductores pisan el acelerador
const _panicAI = panicNPC;
panicNPC = function (n, sx, sz) { if (n.seated && n.veh && n.veh.ai && !n.veh.police && !n.story) { n.veh.ai.flee = Math.max(n.veh.ai.flee || 0, 6); return; } return _panicAI(n, sx, sz); };
// ---------------- conductores cabreados ----------------
const RAGE_LINES = ['¡Pero tú qué haces, animal!', '¡Que me has dado, chaval!', '¡Bájate del coche si tienes huevos!', '¡Te vas a enterar!', '¿Tú sabes lo que vale este coche?', '¡Me cago en tu…!'];
const _vehDamageAI = vehDamage;
vehDamage = function (v, dmg, by) {
  _vehDamageAI(v, dmg, by);
  if (by !== player || !player.veh || !v.npcDriver || v.police || v.raged || v.dead || MISSION.active || G.T - AIX.rageT < 20) return;
  const dr = v.npcDriver; if (dr.story || dr.role !== 'civ' || dmg < 6) return; v.raged = 1;
  if (Math.random() > .35) return; AIX.rageT = G.T;
  setTimeout(() => { if (dr.dead || !dr.seated || v.dead) return; v.spd = 0; if (v.ai) v.ai.flee = 0; unseatNPC(dr, v); v.ai = null; v.parked = true; dr.hostile = true; dr.rage = 1; giveNPCWeapon(dr, Math.random() < .4 ? 'bat' : 'fists'); say3D(dr, pick(RAGE_LINES)); xSay && xSay(pick(RAGE_LINES), 1.1, 1); }, 1200);
};
// ---------------- heridos: curiosos y ambulancia ----------------
const _killAI = killNPC;
killNPC = function (n, by, fling) { _killAI(n, by, fling); if (n.role === 'civ' && !n.story && !G.inside) AIX.bodies.push({ n, t: 0, x: n.x, z: n.z, crowd: 0 }); if (AIX.bodies.length > 8) AIX.bodies.shift(); };
function curiousUpdate(B) {
  if (B.crowd >= 4 || B.t < 3 || G.wanted >= 3) return;
  for (const n of PEDS) { if (B.crowd >= 4) break; if (n.dead || n.seated || n.role !== 'civ' || n.story || n.curious || n.st === 'flee' || n.hostile) continue; const d = hyp(n.x - B.x, n.z - B.z); if (d < 6 || d > 30) continue;
    const a = Math.random() * TAU, r = 2.6 + Math.random() * 1.4; n.curious = B; n.st = 'cross'; n.tx = B.x + Math.sin(a) * r; n.tz = B.z + Math.cos(a) * r; n.path = null; B.crowd++;
    setTimeout(() => { if (n.dead || n.st === 'flee') return; n.st = 'idle'; n.t = 14; n.act = Math.random() < .55 ? 'phone' : 'talk'; n.h = Math.atan2(B.x - n.x, B.z - n.z); if (Math.random() < .5) say3D(n, pick(['¡Llamad a una ambulancia!', 'Madre mía…', '¿Está bien? ¿Respira?', 'Lo estoy grabando todo.', 'Ya he llamado al 112.'])); }, 2600 + Math.random() * 1500); }
}
function ambSpawn(B) {
  const r = roadPoint(B.x, B.z); if (hyp(r.x - B.x, r.z - B.z) > 30) return false;
  const v = spawnVehicle('ambulance', r.x, r.z, r.h || 0, { eng: 1 }); v.keep = 1; v.siren = 1; v.parked = true; v.lights = 1;
  const crew = [0, 1].map(k => { const f = fw(v.h), n = spawnNPC(randomLook(k, 'civ'), v.x + f[1] * 2 * (k ? 1 : -1), v.z - f[0] * 2 * (k ? 1 : -1), v.h, 'civ', { name: 'Sanitario SAMUR' }); n.keep = 1; n.medic = 1; n.st = 'cross'; n.tx = B.x + (k ? .9 : -.9); n.tz = B.z + .6; n.walkSp = 2.2; n.path = null; return n; });
  AIX.amb = { v, crew, B, t: 0, st: 'go' }; AU.tone(960, .4, .04); notify('🚑 Ha llegado una ambulancia del SAMUR.', 3); return true;
}
function ambUpdate(dt) {
  const A = AIX.amb; if (!A) return; A.t += dt; const { v, crew, B } = A;
  const far = hyp(v.x - player.x, v.z - player.z) > 260, gone = v.dead || crew.some(n => n.dead);
  if (far || gone) { if (!v.dead && far) { for (const n of crew) if (!n.dead) removeNPC(n); removeVehicle(v); } else for (const n of crew) n.keep = 0; v.keep = 0; AIX.amb = null; return; }
  if (A.st === 'go' && A.t > 5) { for (const n of crew) { n.st = 'idle'; n.t = 99; n.act = 'stand'; n.crouch = 1; n.h = Math.atan2(B.x - n.x, B.z - n.z); } A.st = 'work'; A.t = 0; }
  else if (A.st === 'work' && A.t > 10) { if (B.n && !B.n.removed) { removeNPC(B.n); B.n.removed = 1; } for (const n of crew) { n.crouch = 0; n.st = 'cross'; n.tx = v.x; n.tz = v.z; } A.st = 'back'; A.t = 0; }
  else if (A.st === 'back' && A.t > 5) { for (const n of crew) if (!n.dead) removeNPC(n); v.parked = false; v.siren = 1; const dr = spawnNPC(randomLook(0, 'civ'), v.x, v.z, v.h, 'civ'); seatNPC(dr, v); aiResnap(v); if (v.ai) v.ai.flee = 12; v.keep = 0; AIX.amb = null; }
}
// ---------------- bucle ----------------
function aiUpdate(dt) {
  if (G.state !== 'play') return;
  for (let i = AIX.bodies.length - 1; i >= 0; i--) { const B = AIX.bodies[i]; B.t += dt; if (B.n.removed || B.t > 90 || PEDS.indexOf(B.n) < 0) { AIX.bodies.splice(i, 1); continue; } curiousUpdate(B);
    if (!AIX.amb && B.t > 18 && B.t < 60 && G.wanted < 3 && !MISSION.active && hyp(B.x - player.x, B.z - player.z) < 120 && !B.tried) { B.tried = 1; ambSpawn(B); } }
  ambUpdate(dt);
  // conductores cabreados que pierden de vista al jugador se calman
  for (const n of PEDS) if (n.rage && !n.dead && hyp(n.x - player.x, n.z - player.z) > 45) { n.rage = 0; n.hostile = false; n.st = 'idle'; giveNPCWeapon(n, null); }
  for (const n of PEDS) if (n.curious && (n.st === 'walk' || n.dead || n.st === 'flee')) n.curious = null;
}
// =====================================================================
//  CINEMÁTICAS NUEVAS
//  · Presentación de cada barrio la primera vez que entras a pie
//  · Entrega del coche nuevo del concesionario
//  · Primera vista de una propiedad recién comprada
//  · Premio gordo de la lotería
//  · Inicio de una guerra de bandas
// =====================================================================
const CINE = { props: -1, lastZone: '', zt: 0 };
function cineOK() { return !G.cut && !MISSION.active && !G.wanted && !player.veh && !G.inside && !player.dead && !UI.modal && G.state === 'play' && CFG.cine !== 0; }
function orbitShots(x, z, R, H, dur, look = 1.2, a0 = Math.random() * TAU) { const n = 3, out = []; for (let i = 0; i < n; i++) { const a = a0 + i * 1.6, b = a + .9, r1 = R * (1 - i * .12); out.push({ dur: dur / n, fov: 46 + i * 4, from: [x + Math.sin(a) * r1, H - i * .4, z + Math.cos(a) * r1], to: [x + Math.sin(b) * r1 * .92, H - i * .4 + .2, z + Math.cos(b) * r1 * .92], look: [x, look, z] }); } return out; }
function zoneCine(name) {
  player.cnt = player.cnt || {}; const k = 'z:' + name; if (player.cnt[k] || !name || /autov|ronda|m-30/i.test(name)) return; player.cnt[k] = 1; if (!cineOK() || G.playTime < 60) return;
  const x = player.x, z = player.z, a = player.h + PI, h = 70;
  UI.banner(name.toUpperCase(), 'Madrid', '#ffffff', 4);
  cutscene([{ dur: 4.2, fov: 52, from: [x + Math.sin(a) * 150, h, z + Math.cos(a) * 150], to: [x + Math.sin(a + .5) * 120, h * .7, z + Math.cos(a + .5) * 120], look: [x, 10, z], lookTo: [x, 4, z] }, { dur: 2, fov: 60, from: [x + Math.sin(player.h + PI) * 5, 2.2, z + Math.cos(player.h + PI) * 5], to: [x + Math.sin(player.h + PI) * 3.5, 1.9, z + Math.cos(player.h + PI) * 3.5], look: [x, 1.4, z] }]);
}
const _buyCarC = buyCar; buyCar = function (s, t) { _buyCarC(s, t); const v = player.lastVeh; if (!v || G.cut) return; setTimeout(() => { if (!v.dead && !G.cut) { UI.banner(v.d.n.toUpperCase(), 'Recién salido del concesionario', '#ffd23a', 4); cutscene(orbitShots(v.x, v.z, v.d.L * 1.3 + 2, 1.6, 6.5, .7)); } }, 300); };
const _checkDecC = checkDecimos; checkDecimos = function () { const b0 = player.bank; _checkDecC(); if (player.bank - b0 >= 100000 && !G.cut) setTimeout(() => cutscene(orbitShots(player.x, player.z, 3.2, 1.7, 6, 1.5)), 400); };
function propCine() { const n = Object.keys(player.props || {}).length; if (CINE.props < 0) { CINE.props = n; return; } if (n > CINE.props) { const id = Object.keys(player.props).find(k => !CINE.seen || !CINE.seen.includes(k)); const P = PROPS.find(p => player.props[p.id] && p.x != null && (!CINE.seen || !CINE.seen.includes(p.id))) || null; CINE.seen = Object.keys(player.props);
    if (P && !G.cut) { const x = P.x, z = P.z, a = Math.random() * TAU; cutscene([{ dur: 4, fov: 50, from: [x + Math.sin(a) * 40, 25, z + Math.cos(a) * 40], to: [x + Math.sin(a + .4) * 26, 10, z + Math.cos(a + .4) * 26], look: [x, 8, z], lookTo: [x, 5, z] }, { dur: 2.5, fov: 55, from: [x + Math.sin(a + .4) * 12, 2, z + Math.cos(a + .4) * 12], to: [x + Math.sin(a + .6) * 9, 1.8, z + Math.cos(a + .6) * 9], look: [x, 4, z] }]); } }
  CINE.props = n; }
if (typeof startWar === 'function') { const _sw = startWar; startWar = function () { const was = XTRA.war; _sw(); if (!was && XTRA.war && !G.cut) { const x = player.x, z = player.z, a = player.h; UI.banner('GUERRA DE BANDAS', 'Aguanta las oleadas', '#ff3a3a', 3.5); cutscene([{ dur: 2.6, fov: 40, from: [x + Math.sin(a) * 2.5, .6, z + Math.cos(a) * 2.5], to: [x + Math.sin(a) * 3.5, .9, z + Math.cos(a) * 3.5], look: [x, 1.7, z] }, { dur: 2.2, fov: 60, from: [x, 30, z - 20], to: [x, 22, z - 10], look: [x, 0, z] }]); } }; }
function cineUpdate(dt) {
  if (G.state !== 'play') return; propCine(); CINE.zt -= dt; if (CINE.zt > 0) return; CINE.zt = 1.5;
  const zn = UI.lastZone; if (zn && zn !== CINE.lastZone) { CINE.lastZone = zn; zoneCine(zn); }
}
const _aiUpd = aiUpdate; aiUpdate = function (dt) { _aiUpd(dt); cineUpdate(dt); };
