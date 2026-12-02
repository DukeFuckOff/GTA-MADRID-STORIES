// =====================================================================
//  race.js — MODO CARRERAS: compite contra un piloto por calles reales
//  de Madrid. Puntos de control, cuenta atrás, rival con IA que sigue la
//  ruta por el grafo de calles (frena en curvas, con "rubber band"),
//  GPS al siguiente control, posición en tiempo real y premio.
// =====================================================================
const RACES = [
  { n: 'Gran Vía – Castellana', car: 'sport', prize: 1500, cp: [[40.4228, -3.7100], [40.4202, -3.7058], [40.4196, -3.6990], [40.4193, -3.6935], [40.4250, -3.6905], [40.4338, -3.6898], [40.4460, -3.6918], [40.4590, -3.6898], [40.4669, -3.6888]] },
  { n: 'Vuelta al Retiro', car: 'muscle', prize: 1200, cp: [[40.4200, -3.6887], [40.4214, -3.6830], [40.4217, -3.6777], [40.4150, -3.6779], [40.4085, -3.6782], [40.4087, -3.6928], [40.4152, -3.6941], [40.4193, -3.6931], [40.4200, -3.6887]] },
  { n: 'Rondas y Lavapiés', car: 'sport', prize: 1000, cp: [[40.4065, -3.7115], [40.4055, -3.7070], [40.4046, -3.7025], [40.4070, -3.6955], [40.4087, -3.6928], [40.4100, -3.6952], [40.4140, -3.7030], [40.4150, -3.7058], [40.4141, -3.7086], [40.4090, -3.7100], [40.4065, -3.7115]] },
  { n: 'Princesa – Moncloa – Bailén', car: 'luxury', prize: 1100, cp: [[40.4175, -3.7131], [40.4228, -3.7136], [40.4270, -3.7149], [40.4340, -3.7190], [40.4300, -3.7166], [40.4240, -3.7132], [40.4200, -3.7129], [40.4153, -3.7135]] },
];
const RACE = { on: false };
const RIVALS = ['Toni «el Rápido»', 'La Chata', 'Kiko Turbo', 'El Nano de Vallecas', 'Rocío Nitro'];
function raceSnap(la, lo) { const [x, z] = LL(la, lo), ne = nearestEdge(x, z, e => e.type !== 'ring'); return ne ? { x: ne.x, z: ne.z, node: ne.t < ne.e.len / 2 ? ne.e.a : ne.e.b } : { x, z, node: nearestNode(x, z) }; }
// ruta densa (cada ~3 m) uniendo los controles por el camino más corto
function raceRoute(cps) {
  const pts = [];
  for (let i = 0; i < cps.length - 1; i++) { const p = findPath(cps[i].node, cps[i + 1].node) || [cps[i].node, cps[i + 1].node];
    const seq = [[cps[i].x, cps[i].z], ...p.map(id => [RG.nodes[id].x, RG.nodes[id].z]), [cps[i + 1].x, cps[i + 1].z]];
    for (let k = 0; k < seq.length - 1; k++) { const [ax, az] = seq[k], [bx, bz] = seq[k + 1], L = hyp(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 3)); for (let j = 0; j < n; j++) pts.push([lerp(ax, bx, j / n), lerp(az, bz, j / n)]); } }
  const last = cps[cps.length - 1]; pts.push([last.x, last.z]);
  // suavizado y distancias acumuladas
  for (let it = 0; it < 3; it++) for (let i = 1; i < pts.length - 1; i++) { pts[i][0] = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4; pts[i][1] = (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4; }
  const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  // velocidad objetivo según la curvatura
  const V = pts.map((p, i) => { const a = pts[Math.max(0, i - 4)], b = pts[Math.min(pts.length - 1, i + 4)], h1 = Math.atan2(p[0] - a[0], p[1] - a[1]), h2 = Math.atan2(b[0] - p[0], b[1] - p[1]), c = Math.abs(ad(h1, h2)); return cl(46 - c * 70, 11, 46); });
  for (let i = V.length - 2; i >= 0; i--) V[i] = Math.min(V[i], V[i + 1] + 1.6); // frenar antes de las curvas
  return { pts, S, V, len: S[S.length - 1] };
}
function raceRouteAt(R, s) { let lo = 0, hi = R.S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.S[m] <= s) lo = m; else hi = m; } const t = (s - R.S[lo]) / ((R.S[hi] - R.S[lo]) || 1); return { x: lerp(R.pts[lo][0], R.pts[hi][0], t), z: lerp(R.pts[lo][1], R.pts[hi][1], t), i: lo, h: Math.atan2(R.pts[hi][0] - R.pts[lo][0], R.pts[hi][1] - R.pts[lo][1]) }; }
function raceProgress(R, x, z, hint) { let best = hint || 0, bd = 1e9; for (let i = Math.max(0, (hint || 0) - 30); i < Math.min(R.pts.length, (hint || 0) + 120); i++) { const d = hyp(R.pts[i][0] - x, R.pts[i][1] - z); if (d < bd) { bd = d; best = i; } } return best; }
function startRace(k) {
  if (RACE.on) return; if (MISSION.active) { notify('Termina antes la misión en curso.'); return; }
  if (G.mode === 'story' && !G.unlocked) { notify('Las carreras se desbloquean tras la misión 3.'); return; }
  const D = RACES[k], cps = D.cp.map(([la, lo]) => raceSnap(la, lo)), R = raceRoute(cps);
  if (G.wanted) setWanted(0);
  if (player.veh) exitVehicle(true);
  const s0 = raceRouteAt(R, 8), side = [Math.cos(s0.h) * 2.4, -Math.sin(s0.h) * 2.4];
  for (const v of VEHS.slice()) if (!v.keep && !v.story && hyp(v.x - s0.x, v.z - s0.z) < 60) removeVehicle(v);
  const mine = spawnVehicle(D.car, s0.x - side[0], s0.z - side[1], s0.h, { eng: 1, col: 0xd9232d }); mine.keep = 1;
  const riv = spawnVehicle(D.car, s0.x + side[0], s0.z + side[1], s0.h, { eng: 1, col: pick([0x111111, 0xf2f2f2, 0x2a6cb0, 0xf1c40f]) }); riv.keep = 1; riv.raceAI = 1;
  const dr = spawnNPC(randomLook(ri(2), 'gang'), riv.x, riv.z, riv.h, 'civ', { name: pick(RIVALS) }); seatNPC(dr, riv); dr.keep = 1;
  player.x = mine.x; player.z = mine.z; enterVehicleInstant(mine);
  const markers = cps.slice(1).map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 60, 28, 1, true), new THREE.MeshBasicMaterial({ color: i === cps.length - 2 ? 0xffffff : 0xffd23a, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(c.x, hAt(c.x, c.z) + 30, c.z); m.visible = i === 0; scene.add(m); return m; });
  Object.assign(RACE, { on: true, D, cps, R, mine, riv, dr, markers, cp: 1, t: -3.5, rs: 8, ri: 0, pi: 0, done: false, out: 0, last: 3 });
  UI.waypoint = { x: cps[1].x, z: cps[1].z }; UI.gpsT = 0;
  UI.banner && UI.banner(D.n.toUpperCase(), 'Carrera contra ' + dr.name);
  say3D(dr, pick(['¿Tú? ¿Contra mí? Vas a comer polvo, chaval.', 'Te espero en la meta... si llegas.', 'Esta calle es mía, que lo sepas.', 'Venga, que no tengo todo el día.']));
}
function enterVehicleInstant(v) { player.veh = v; v.driver = player; v.parked = false; v.eng = true; scene.remove(player.H.root); player.camMode = 3; player.yaw = player.h = v.h; }
function endRace(win, reason) {
  if (!RACE.on) return; RACE.on = false;
  for (const m of RACE.markers) scene.remove(m);
  UI.waypoint = null; $('objective').innerHTML = '';
  if (reason) notify(reason);
  else if (win) { addMoney(RACE.D.prize); addExp && addExp(150); AU.cash(); UI.banner && UI.banner('¡PRIMERO!', 'Ganas ' + RACE.D.prize.toLocaleString('es-ES') + ' €'); if (RACE.dr && !RACE.dr.dead) say3D(RACE.dr, pick(['Has tenido suerte, la próxima te reviento.', 'Vale, vale... eres bueno.', '¡Me has pillado el rebufo, tramposo!'])); }
  else { UI.banner && UI.banner('SEGUNDO', 'Te ha ganado ' + (RACE.dr ? RACE.dr.name : 'el rival')); if (RACE.dr && !RACE.dr.dead) say3D(RACE.dr, pick(['¡Ja! Vuelve cuando aprendas a conducir.', 'Demasiado lento para Madrid.', 'Ni con turbo me pillas.'])); }
  const riv = RACE.riv; if (riv && !riv.dead) { riv.raceAI = 0; riv.keep = 0; riv.ai = null; riv.parked = true; }
}
function raceUpdate(dt) {
  if (!RACE.on) return;
  const Rc = RACE, R = Rc.R, riv = Rc.riv;
  Rc.t += dt;
  // cuenta atrás: todos quietos
  if (Rc.t < 0) { const n = Math.ceil(-Rc.t); if (n !== Rc.last && n <= 3) { Rc.last = n; UI.toast(n + '…'); AU.tone(440, .2, .1, 'square'); }
    for (const v of [Rc.mine, riv]) { v.vx = v.vz = 0; v.spd = 0; } if (player.veh === Rc.mine) { Rc.mine.vx = Rc.mine.vz = 0; } return; }
  if (Rc.last !== 0) { Rc.last = 0; UI.toast('¡YA!'); AU.tone(880, .4, .12, 'square'); }
  // abortar
  if (player.dead) return endRace(false, 'Carrera cancelada.');
  if (player.veh !== Rc.mine) { Rc.out += dt; if (Rc.out > 10) return endRace(false, 'Has abandonado la carrera.'); } else Rc.out = 0;
  if (Rc.mine.dead) return endRace(false, 'Tu coche ha quedado destrozado. Carrera perdida.');
  // rival: avanza por la ruta con velocidad según curvas y distancia al jugador
  if (riv && !riv.dead && Rc.rs < R.len) {
    Rc.pi = raceProgress(R, Rc.mine.x, Rc.mine.z, Rc.pi);
    const gap = Rc.rs - R.S[Rc.pi], rb = cl(1 - gap / 260, .82, 1.12), k = raceRouteAt(R, Rc.rs), vt = R.V[k.i] * rb * (riv.hp < riv.maxHp * .3 ? .7 : 1);
    riv.spdR = lerp(riv.spdR || 0, vt, Math.min(1, dt * (vt > (riv.spdR || 0) ? .45 : 2)));
    Rc.rs += riv.spdR * dt; const p = raceRouteAt(R, Rc.rs), lat = Math.sin(Rc.t * .3) * 1.2;
    const nx = p.x + Math.cos(p.h) * lat, nz = p.z - Math.sin(p.h) * lat;
    riv.vx = (nx - riv.x) / Math.max(dt, 1e-3); riv.vz = (nz - riv.z) / Math.max(dt, 1e-3); riv.x = nx; riv.z = nz; riv.h += ad(riv.h, p.h) * Math.min(1, dt * 8); riv.spd = riv.spdR; riv.steer = cl(ad(riv.h, p.h) * 3, -.5, .5); riv.rpm = 1500 + riv.spdR * 120;
  }
  // controles del jugador
  const c = Rc.cps[Rc.cp], d = hyp(Rc.mine.x - c.x, Rc.mine.z - c.z);
  if (d < 14) { AU.tone(1200, .12, .08, 'sine'); Rc.markers[Rc.cp - 1].visible = false; Rc.cp++;
    if (Rc.cp >= Rc.cps.length) { return endRace(Rc.rs < R.len); }
    Rc.markers[Rc.cp - 1].visible = true; UI.waypoint = { x: Rc.cps[Rc.cp].x, z: Rc.cps[Rc.cp].z }; UI.gpsT = 0; }
  if (Rc.rs >= R.len && !Rc.rivDone) { Rc.rivDone = 1; notify('🏁 ' + (Rc.dr ? Rc.dr.name : 'El rival') + ' ha cruzado la meta.'); }
  // posición en pantalla
  const ahead = Rc.rs > R.S[Rc.pi] ? 2 : 1; $('objective').innerHTML = `🏁 <b>${Rc.D.n}</b> · Control ${Rc.cp}/${Rc.cps.length - 1} · Posición <b>${ahead}º</b>/2`;
}
function racesView() {
  const c = card(`<h2>CARRERAS</h2><p style="color:#bbb;font:600 15px Rajdhani">Compite contra un piloto por las calles de Madrid. Pasa por todos los controles amarillos antes que él.</p><div class="mlist">${RACES.map((r, i) => `<div class="mrow" data-r="${i}" style="cursor:pointer"><span class="mn">🏁</span><span class="mt">${r.n}<small>${r.cp.length - 1} controles · ${VDEF[r.car].n}</small></span><span class="md">${r.prize.toLocaleString('es-ES')} €</span></div>`).join('')}</div>`);
  c.querySelectorAll('[data-r]').forEach(r => r.onclick = () => { UI.pause(false); startRace(+r.dataset.r); });
}
// ---- teletransporte (sandbox): a la tienda/icono más cercano al clic o al punto exacto ----
function teleportTo(x, z) {
  let best = null, bd = 90; for (const s of SHOPS) { const d = hyp(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } }
  let tx = best ? best.x : x, tz = best ? best.z : z;
  for (let r = 0; r < 60; r += 2) { let ok = false; for (let a = 0; a < TAU; a += .5) { const px = tx + Math.cos(a) * r, pz = tz + Math.sin(a) * r, m = mGet(px, pz); if (bAt(px, pz, .6) < 0 && m !== M_WATER && m !== M_BLD) { tx = px; tz = pz; ok = true; break; } } if (ok) break; }
  UI.map(false); UI.fade(.3, () => { const v = player.veh; if (v) { v.x = tx; v.z = tz; v.vx = v.vz = 0; v.y = v.d.air ? Math.max(v.y, 0) : 0; } else { player.x = tx; player.z = tz; player.y = 0; player.vx = player.vz = 0; } UI.toast('📍 Teletransportado' + (best ? ': ' + best.name : '')); });
  G.state = 'play';
}
