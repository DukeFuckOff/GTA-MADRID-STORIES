// =====================================================================
//  extra.js — el resto de la vida en Madrid:
//  · Trabajos de emergencia: SAMUR (ambulancia), bombero y vigilante
//  · Apuestas en carreras ilegales
//  · Actividades: dardos y billar en los bares, cine de Callao, gimnasio,
//    comer y tomar café
//  · Modo realista: hambre y cansancio
//  · Horarios reales: tiendas que cierran, vermut, botellón en Debod,
//    tráfico en hora punta y calles vacías de madrugada
//  · Policía: disfrazarse, sobornos y cámaras de vigilancia
//  · Bandas rivales con territorio y guerras por los barrios
//  · Móvil: contactos y quedadas, Wallapop, selfies, repetición
//  · Voces sintetizadas para la gente y la policía
// =====================================================================
const XTRA = { secT: 0, bases: [], cams: [], turfNPC: [], botellon: null, vermut: null, lastLook: '', replay: null, rec: [], recT: 0 };
const HOSPITALS = [['Hospital La Paz', 40.4806, -3.6871], ['Hospital Gregorio Marañón', 40.4192, -3.6716], ['Hospital Clínico San Carlos', 40.4405, -3.7193], ['Hospital 12 de Octubre', 40.3753, -3.6983], ['Hospital de La Princesa', 40.4318, -3.6730], ['Fundación Jiménez Díaz', 40.4370, -3.7220]];
const EMERG = {
  samur: { ic: '🚑', n: 'SAMUR', ok: v => v && v.type === 'ambulance', need: 'una ambulancia SAMUR (hay una en la base junto al Gregorio Marañón)', col: 0xff4040 },
  fire: { ic: '🚒', n: 'Bombero', ok: v => v && v.type === 'firetruck', need: 'un camión de bomberos (hay uno en el parque de bomberos de Chamberí)', col: 0xff7a1a },
  vigil: { ic: '🚓', n: 'Vigilante', ok: v => v && !!v.police && v.d.cls === 'car', need: 'un coche de policía', col: 0x3d8bff },
};
const ACT_SPOTS = [
  { k: 'cine', n: 'Cine Callao', ic: '🎬', ll: [40.4201, -3.7063] },
  { k: 'cine', n: 'Cines Princesa', ic: '🎬', ll: [40.4253, -3.7136] },
  { k: 'gym', n: 'Gimnasio municipal', ic: '🏋️', ll: [40.4105, -3.6952] },
  { k: 'gym', n: 'Gimnasio Chamberí', ic: '🏋️', ll: [40.4345, -3.7035] },
];
const FILMS = ['Los Chulapos de Lavapiés', 'Atasco en la M-30', 'Ocho apellidos castizos', 'El último metro a Cuatro Caminos', 'Torrente Begins', 'Operación Gran Vía', 'La Casa del Papel: Retiro', 'Amor en la Castellana'];
// =====================================================================
//  TRABAJOS DE EMERGENCIA
// =====================================================================
const _startJob = startJob, _nextJob = nextJob, _jobsUpdate = jobsUpdate, _endJob = endJob;
startJob = function (kind) {
  const E = EMERG[kind]; if (!E) return _startJob(kind);
  if (LIFE.job) { notify('Ya estás trabajando. Cancela desde el móvil.'); return; } if (MISSION.active || RACE.on) { notify('Ahora no puedes.'); return; }
  if (!E.ok(player.veh)) { notify(E.ic + ' Necesitas ' + E.need + '.'); return; }
  LIFE.job = { kind, n: 0, earned: 0, st: 'go', m: null, lvl: 1 }; nextJob();
  notify(E.ic + ' Empiezas el turno de ' + E.n + '. Pon la sirena con N.'); if (player.veh) player.veh.siren = 1;
};
nextJob = function () {
  const J = LIFE.job; if (!J || !EMERG[J.kind]) return _nextJob();
  if (J.m) { scene.remove(J.m); J.m = null; }
  const ref = player.veh || player, far = (r0, r1) => { const a = rnd(0, TAU), r = rnd(r0, r1); return [ref.x + Math.cos(a) * r, ref.z + Math.sin(a) * r]; };
  if (J.kind === 'samur') {
    if (J.st === 'go') { const [x0, z0] = far(350, 900), [x, z] = walkPoint(x0, z0); J.tx = x; J.tz = z; J.pat = spawnNPC(randomLook(ri(2)), x, z, rnd(0, TAU), 'civ', { name: 'Herido' }); J.pat.st = 'cower'; J.pat.t = 1e9; J.pat.keep = 1; J.lim = hyp(x - ref.x, z - ref.z) / 9 + 45; J.t0 = G.T; J.label = 'Atiende al herido en ' + placeName(x, z); }
    else { let best = null, bd = 1e9; for (const [n, la, lo] of HOSPITALS) { const [x, z] = LL(la, lo), d = hyp(x - ref.x, z - ref.z); if (d < bd) { bd = d; best = { n, x, z }; } } const p = roadPoint(best.x, best.z); J.tx = p.x; J.tz = p.z; J.lim = bd / 10 + 50; J.t0 = G.T; J.label = 'Lleva al paciente al ' + best.n; }
  } else if (J.kind === 'fire') {
    const [x0, z0] = far(350, 900), p = roadPoint(x0, z0); J.tx = p.x; J.tz = p.z; J.prog = 0; J.need = 5 + J.lvl * 1.5; J.lim = hyp(p.x - ref.x, p.z - ref.z) / 8 + 60; J.t0 = G.T;
    J.car = spawnVehicle(pick(['sedan', 'compact', 'city', 'van']), p.x, p.z, rnd(0, TAU), { parked: 1 }); J.car.keep = 1; J.car.hp = J.car.maxHp * .4; vehDeform(J.car, J.car.x + 1, J.car.z + 1, 12);
    J.label = 'Apaga el incendio en ' + placeName(p.x, p.z); chirp('🔥 Arde un coche en ' + placeName(p.x, p.z) + '. ¡Que alguien llame a los bomberos!');
  } else {
    const [x0, z0] = far(250, 450), ne = nearestEdge(x0, z0, e => e.type !== 'ring');
    if (ne) { const e = ne.e, dir = e.ow ? 1 : (ri(2) ? 1 : -1), lane = ri(e.lanes); const v = spawnVehicle(pick(['sedan', 'sport', 'muscle', 'suv', 'hothatch']), ne.x, ne.z, Math.atan2(e.ux * dir, e.uz * dir), { eng: 1, ai: {} }); aiOnEdge(v, e, dir, lane, cl(ne.t, 3, e.len - 3)); v.spd = 8; v.keep = 1; v.ai.flee = 1e9; const dr = spawnNPC(randomLook(0, 'gang'), v.x, v.z, v.h, 'civ', { name: 'Sospechoso' }); dr.keep = 1; seatNPC(dr, v); J.tgt = v; J.dr = dr; J.tx = v.x; J.tz = v.z; }
    J.label = 'Detén al sospechoso (' + pick(['robo con violencia', 'atraco a una joyería', 'tráfico de drogas', 'conducción temeraria', 'fuga de la cárcel']) + ')';
  }
  J.m = jobMarker(J.tx, J.tz, EMERG[J.kind].col); UI.waypoint = { x: J.tx, z: J.tz }; UI.gpsT = 0; $('objective').innerHTML = EMERG[J.kind].ic + ' ' + J.label + (J.kind !== 'vigil' ? ` <small>(${Math.round(J.lim)} s)</small>` : '');
};
endJob = function (msg) {
  const J = LIFE.job; if (J) { if (J.pat && !J.pat.dead) { J.pat.keep = 0; } if (J.car) J.car.keep = 0; if (J.tgt) J.tgt.keep = 0; if (J.dr) J.dr.keep = 0; }
  return _endJob(msg);
};
function jobPay(base, msg) { const J = LIFE.job, pay = Math.round(base * (1 + (J.lvl - 1) * .25)); addMoney(pay); J.earned += pay; J.n++; AU.cash(); UI.toast(msg + ' +' + pay + ' €'); addExp(25); if (J.n % 3 === 0) { J.lvl++; UI.banner(EMERG[J.kind].n.toUpperCase() + ' · NIVEL ' + J.lvl, J.kind === 'samur' ? 'Salud máxima recuperada' : J.kind === 'fire' ? 'Eres inmune al fuego un rato' : 'Te ganas el respeto de la calle', '#ffd23a', 3); player.hp = 100; } }
jobsUpdate = function (dt) {
  const J = LIFE.job; if (!J || !EMERG[J.kind]) return _jobsUpdate(dt);
  const E = EMERG[J.kind], v = player.veh;
  if (!E.ok(v)) { J.out = (J.out || 0) + dt; if (J.out > 25) return endJob('Has dejado el vehículo.'); } else J.out = 0;
  const ref = v || player, slow = !v || hyp(v.vx, v.vz) < 3;
  const left = J.lim - (G.T - J.t0); if (J.kind !== 'vigil') { const el = $('objective'); if (el && (J._lt | 0) !== (left | 0)) { J._lt = left; el.innerHTML = E.ic + ' ' + J.label + ` <small>(${Math.max(0, left | 0)} s)</small>`; } }
  if (J.kind === 'samur') {
    const d = hyp(ref.x - J.tx, ref.z - J.tz);
    if (left < 0) { if (J.pat && !J.pat.dead) { J.pat.keep = 0; J.pat.st = 'idle'; } J.pat = null; J.st = 'go'; notify('💔 El paciente no ha sobrevivido. Más rápido la próxima vez.'); nextJob(); return; }
    if (J.st === 'go' && J.pat && J.pat.dead) { J.pat = null; nextJob(); return; }
    if (d < 10 && slow) { if (J.st === 'go') { if (J.pat) { say3D(J.pat, pick(['¡Ay, ay, mi pierna!', 'Gracias por venir…', 'Me ha atropellado un patinete…'])); removeNPC(J.pat); J.pat = null; } UI.toast('🚑 Paciente a bordo. ¡Al hospital!'); J.st = 'deliver'; nextJob(); }
      else { jobPay(140 + Math.max(0, left) * 3, '🚑 Paciente entregado.'); J.st = 'go'; nextJob(); } }
  } else if (J.kind === 'fire') {
    const C = J.car, d = hyp(ref.x - J.tx, ref.z - J.tz);
    if (C && !C.dead && Math.random() < dt * 25) { FX.fire(C.x + rnd(-1, 1), hAt(C.x, C.z) + 1.2, C.z + rnd(-1, 1), 1.6 * (1 - J.prog / J.need)); if (Math.random() < .4) FX.smoke(C.x, hAt(C.x, C.z) + 3, C.z, .12, 2); }
    if (left < 0 || !C || C.dead) { if (C && !C.dead) vehExplode && vehExplode(C); notify('💥 El fuego se ha descontrolado.'); if (C) C.keep = 0; J.car = null; nextJob(); return; }
    if (d < 24 && slow && v) { J.prog += dt; const f = fw(v.h); if (Math.random() < dt * 30) FX.smoke(lerp(v.x + f[0] * 3, C.x, Math.random()), hAt(C.x, C.z) + 2.5, lerp(v.z + f[1] * 3, C.z, Math.random()), .05, 1.2); const el = $('objective'); if (el) el.innerHTML = `🚒 Apagando… ${Math.round(J.prog / J.need * 100)}%`; AU.ctx && Math.random() < dt * 4 && AU.noise && AU.noise(.3, .05, 1800, 'bandpass');
      if (J.prog >= J.need) { C.keep = 0; C.hp = C.maxHp * .2; J.car = null; jobPay(160, '🚒 ¡Incendio apagado!'); nextJob(); } }
  } else {
    const T = J.tgt, D = J.dr;
    if (!D || D.dead || (T && T.dead)) { jobPay(260, '🚓 Sospechoso neutralizado.'); if (T) T.keep = 0; if (D) D.keep = 0; J.tgt = J.dr = null; nextJob(); return; }
    if (T && D.veh !== T) { D.hostile = true; D.role = 'gang'; giveNPCWeapon(D, 'pistol'); D.st = 'engage'; T.keep = 0; J.tgt = null; say3D(D, '¡No me vais a pillar vivo!'); }
    if (!J.tgt) { J.tx = D.x; J.tz = D.z; J.m.position.set(D.x, hAt(D.x, D.z) + 15, D.z); return; }
    J.tx = T.x; J.tz = T.z; J.m.position.set(T.x, hAt(T.x, T.z) + 15, T.z); if ((J.wT = (J.wT || 0) - dt) <= 0) { J.wT = 1; UI.waypoint = { x: T.x, z: T.z }; UI.gpsT = 0; }
    if (hyp(ref.x - T.x, ref.z - T.z) > 700) { notify('🚓 Se te ha escapado.'); T.keep = 0; J.dr.keep = 0; J.tgt = J.dr = null; nextJob(); }
  }
};
// en modo vigilante, lo que le hagas al sospechoso no es delito
const _crime = crime;
crime = function (n, quiet) { const J = LIFE.job; if (J && J.kind === 'vigil' && (J.tgt || J.dr) && hyp(player.x - J.tx, player.z - J.tz) < 80) return; return _crime(n, quiet); };
// bases con vehículos de emergencia aparcados
function basesInit() {
  XTRA.bases = [{ n: 'Base SAMUR', type: 'ambulance', ll: [40.4204, -3.6745], ic: '🚑' }, { n: 'Parque de Bomberos', type: 'firetruck', ll: [40.4352, -3.7002], ic: '🚒' }, { n: 'Comisaría', type: 'police', ll: [40.4146, -3.7073], ic: '🚓' }]
    .map(b => { const [x, z] = LL(...b.ll), p = roadPoint(x, z); return Object.assign(b, { x: p.x, z: p.z, h: p.h || 0, v: null }); });
}
function basesUpdate() { for (const B of XTRA.bases) { const d = hyp(player.x - B.x, player.z - B.z); if (d < 240 && (!B.v || B.v.dead || VEHS.indexOf(B.v) < 0 || hyp(B.v.x - B.x, B.v.z - B.z) > 60 && B.v !== player.veh && d > 120)) { if (B.v && B.v !== player.veh && VEHS.indexOf(B.v) >= 0 && !B.v.dead) continue; if (VEHS.some(o => hyp(o.x - B.x, o.z - B.z) < 5)) continue; B.v = spawnVehicle(B.type, B.x, B.z, B.h, { parked: 1 }); B.v.keep = 1; } } }
// =====================================================================
//  APUESTAS EN CARRERAS
// =====================================================================
const _endRace = endRace;
endRace = function (win, reason) { const bet = RACE.bet || 0; RACE.bet = 0; const on = RACE.on; _endRace(win, reason); if (on && bet) { if (win && !reason) { addMoney(bet * 2); notify('💰 Ganas la apuesta: +' + (bet * 2).toLocaleString('es-ES') + ' €'); } else notify('💸 Has perdido la apuesta de ' + bet.toLocaleString('es-ES') + ' €.'); } };
function betRace(k, bet) { if (player.cash < bet) { UI.toast('No tienes tanto efectivo'); return; } if (RACE.on || MISSION.active) { UI.toast('Ahora no puedes'); return; } addMoney(-bet); phoneToggle(false); startRace(k); if (RACE.on) { RACE.bet = bet; notify('🎲 Apuesta de ' + bet.toLocaleString('es-ES') + ' € contra ' + (RACE.dr ? RACE.dr.name : 'el rival') + '. Si ganas, cobras el doble.'); } else addMoney(bet); }
// =====================================================================
//  ACTIVIDADES Y MINIJUEGOS
// =====================================================================
function actSpots() { if (!XTRA.spots) XTRA.spots = ACT_SPOTS.map(s => { const [x, z] = LL(...s.ll), p = walkPoint(x, z); return Object.assign({}, s, { x: p[0], z: p[1] }); }); return XTRA.spots; }
function passTime(h) { G.hour = (G.hour + h) % 24; if (player.hunger != null) { player.hunger = Math.min(1, player.hunger + h * .06); player.fatigue = Math.min(1, player.fatigue + h * .04); } }
function eat(name, price, hp, hun, fat = 0) { if (player.cash < price) { UI.toast('No tienes dinero'); return; } addMoney(-price); player.hp = Math.min(100, player.hp + hp); if (player.hunger != null) { player.hunger = Math.max(0, player.hunger - hun); player.fatigue = Math.max(0, player.fatigue - fat); } AU.tone(500, .1, .05); UI.toast('😋 ' + name + (hp ? ' · +' + hp + ' salud' : '')); }
function barMenu() {
  const items = [['🥪 Bocata de calamares', 4.5, 35, .55], ['🍳 Huevos rotos', 9, 45, .7], ['🥘 Cocido madrileño', 14, 70, 1], ['🍺 Caña + tapa', 2.8, 8, .15], ['☕ Café con leche', 1.6, 0, 0, .35], ['🍸 Vermut', 3.5, 5, .05]];
  const p = UI.openPanel('barmenu', `<header><h3>🍺 La barra</h3><span>${player.cash.toLocaleString('es-ES')} €</span></header><div class="list">${items.map((it, i) => `<div class="row" data-i="${i}"><span class="nm">${it[0]}<small>${it[2] ? '+' + it[2] + ' salud' : 'quita el sueño'}</small></span><span class="pr">${it[1].toFixed(2)} €</span></div>`).join('')}<div class="row" data-g="darts"><span class="nm">🎯 Jugar a los dardos<small>3 rondas contra un parroquiano · apuesta 50 €</small></span></div><div class="row" data-g="pool"><span class="nm">🎱 Jugar al billar<small>Mete las 7 bolas en 14 tiros · apuesta 80 €</small></span></div></div>`);
  p.querySelectorAll('[data-i]').forEach(r => r.onclick = () => { const it = items[+r.dataset.i]; eat(it[0].slice(3), it[1], it[2], it[3], it[4] || 0); UI.close(); });
  p.querySelectorAll('[data-g]').forEach(r => r.onclick = () => { UI.close(); r.dataset.g === 'darts' ? dartsGame() : poolGame(); });
}
function miniOverlay(title, w, h) {
  let o = $('mini'); if (!o) { o = document.createElement('div'); o.id = 'mini'; o.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 18px Rajdhani,Arial;color:#fff;touch-action:none'; document.body.appendChild(o); }
  o.innerHTML = `<div style="font:400 34px var(--title,Impact);color:#ffd23a;margin-bottom:6px">${title}</div><canvas width="${w}" height="${h}" style="max-width:94vw;max-height:70vh;border-radius:10px;box-shadow:0 10px 40px #000;touch-action:none"></canvas><div id="miniTxt" style="margin-top:10px;min-height:26px;text-align:center"></div><button class="btn" id="miniX" style="margin-top:8px">Salir</button>`;
  o.style.display = 'flex'; UI.modal = 'mini'; if (document.exitPointerLock) document.exitPointerLock();
  const c = o.querySelector('canvas'), close = () => { o.style.display = 'none'; o.innerHTML = ''; if (UI.modal === 'mini') UI.modal = null; lockPointer(); };
  $('miniX').onclick = () => { o._stop && o._stop(); close(); };
  return { c, g: c.getContext('2d'), txt: t => $('miniTxt').innerHTML = t, close, o };
}
function dartsGame() {
  const bet = 50; if (player.cash < bet) { UI.toast('Necesitas 50 €'); return; } addMoney(-bet);
  const M = miniOverlay('🎯 DARDOS', 420, 420), { c, g } = M, R = 190, SEC = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  let round = 1, dart = 0, me = 0, cpu = 0, t = 0, run = true, marks = [];
  const steady = 1 - Math.min(.6, (player.skills ? player.skills.shoot : 0) / 160);
  const score = (x, y) => { const r = Math.hypot(x, y) / R; if (r < .04) return 50; if (r < .09) return 25; if (r > 1) return 0; let a = Math.atan2(x, -y) / TAU * 20 + .5; const s = SEC[((Math.floor(a) % 20) + 20) % 20]; if (r > .58 && r < .64) return s * 3; if (r > .94) return s * 2; return s; };
  const draw = () => { g.fillStyle = '#1a1410'; g.fillRect(0, 0, 420, 420); g.save(); g.translate(210, 210);
    for (let i = 0; i < 20; i++) { const a0 = (i - .5) / 20 * TAU - PI / 2, a1 = (i + .5) / 20 * TAU - PI / 2; for (const [r0, r1, c1, c2] of [[.64, .94, '#111', '#f1e6c8'], [.58, .64, '#c81e2e', '#1f8a3c'], [.09, .58, '#111', '#f1e6c8'], [.94, 1, '#c81e2e', '#1f8a3c']]) { g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.arc(0, 0, r1 * R, a0, a1); g.arc(0, 0, r0 * R, a1, a0, true); g.fill(); } g.fillStyle = '#fff'; g.font = '700 15px Arial'; g.textAlign = 'center'; g.fillText(SEC[i], Math.cos((a0 + a1) / 2) * R * 1.07, Math.sin((a0 + a1) / 2) * R * 1.07 + 5); }
    g.fillStyle = '#1f8a3c'; g.beginPath(); g.arc(0, 0, .09 * R, 0, TAU); g.fill(); g.fillStyle = '#c81e2e'; g.beginPath(); g.arc(0, 0, .04 * R, 0, TAU); g.fill();
    for (const [x, y] of marks) { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
    const ax = (Math.sin(t * 1.7) * 70 + Math.sin(t * 3.1) * 35) * steady, ay = (Math.cos(t * 1.3) * 60 + Math.sin(t * 2.3) * 30) * steady; M.aim = [ax, ay];
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(ax, ay, 10, 0, TAU); g.moveTo(ax - 16, ay); g.lineTo(ax + 16, ay); g.moveTo(ax, ay - 16); g.lineTo(ax, ay + 16); g.stroke(); g.restore(); };
  const info = () => M.txt(`Ronda ${round}/3 · Dardo ${dart + 1}/3 · Tú <b>${me}</b> — Rival <b>${cpu}</b><br><small>Toca o haz clic para lanzar (tu puntería mejora con la habilidad)</small>`);
  const loop = () => { if (!run) return; t += .016; draw(); requestAnimationFrame(loop); }; loop(); info();
  M.o._stop = () => { run = false; };
  c.onpointerdown = () => { if (!run || dart > 2) return; const [x, y] = M.aim, s = score(x, y); marks.push([x, y]); me += s; AU.tone(200 + s * 6, .08, .06, 'square'); dart++; info();
    if (dart > 2) { const rc = Math.round(rnd(25, 95)); cpu += rc; setTimeout(() => { marks = []; dart = 0; round++; if (round > 3) { run = false; const win = me > cpu; if (win) { addMoney(bet * 2); AU.cash(); } M.txt(`${win ? '🏆 ¡Ganas! +' + bet * 2 + ' €' : '😤 Pierdes los ' + bet + ' €'} · Tú ${me} — Rival ${cpu}`); passTime(.5); } else info(); }, 700); M.txt(`El rival hace ${rc}. Tú ${me} — Rival ${cpu}`); } };
}
function poolGame() {
  const bet = 80; if (player.cash < bet) { UI.toast('Necesitas 80 €'); return; } addMoney(-bet);
  const W = 600, H = 320, M = miniOverlay('🎱 BILLAR', W, H), { c, g } = M, r = 9, P = [[24, 24], [W / 2, 18], [W - 24, 24], [24, H - 24], [W / 2, H - 18], [W - 24, H - 24]];
  const balls = [{ x: 150, y: H / 2, vx: 0, vy: 0, c: '#fff', cue: 1 }]; const cols = ['#f2c200', '#1a4aa0', '#c81e2e', '#6a2a8a', '#ff7a1a', '#1f8a3c', '#111'];
  let k = 0; for (let row = 0; row < 4 && k < 7; row++) for (let i = 0; i <= row && k < 7; i++) balls.push({ x: 400 + row * r * 1.8, y: H / 2 + (i - row / 2) * r * 2.1, vx: 0, vy: 0, c: cols[k++] });
  let shots = 0, potted = 0, run = true, drag = null, moving = false;
  const info = () => M.txt(`Tiros ${shots}/14 · Metidas <b>${potted}/7</b><br><small>Arrastra desde la bola blanca hacia atrás para apuntar y dar fuerza</small>`); info();
  const rect = () => c.getBoundingClientRect(), pos = e => { const b = rect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  c.onpointerdown = e => { if (moving || !run) return; drag = pos(e); }; c.onpointermove = e => { if (drag) drag[2] = pos(e); };
  c.onpointerup = e => { if (!drag || !run) return; const q = pos(e), cue = balls[0], dx = cue.x - q[0], dy = cue.y - q[1], l = Math.hypot(dx, dy); drag = null; if (l < 5) return; const pw = Math.min(16, l / 9); cue.vx = dx / l * pw; cue.vy = dy / l * pw; shots++; AU.tone(180, .05, .08, 'triangle'); info(); };
  const step = () => { moving = false;
    for (const b of balls) { if (b.in) continue; b.x += b.vx; b.y += b.vy; b.vx *= .985; b.vy *= .985; if (Math.hypot(b.vx, b.vy) < .05) b.vx = b.vy = 0; else moving = true;
      if (b.x < 18 + r) { b.x = 18 + r; b.vx *= -.8; } if (b.x > W - 18 - r) { b.x = W - 18 - r; b.vx *= -.8; } if (b.y < 18 + r) { b.y = 18 + r; b.vy *= -.8; } if (b.y > H - 18 - r) { b.y = H - 18 - r; b.vy *= -.8; }
      for (const p of P) if (Math.hypot(b.x - p[0], b.y - p[1]) < 17) { if (b.cue) { b.x = 150; b.y = H / 2; b.vx = b.vy = 0; M.txt('¡Blanca dentro! Se recoloca.'); } else { b.in = 1; potted++; AU.tone(660, .1, .06); info(); } } }
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j]; if (a.in || b.in) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 2 * r && d > 0) { const nx = dx / d, ny = dy / d, p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; } const o = (2 * r - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; } } };
  const draw = () => { g.fillStyle = '#5a3418'; g.fillRect(0, 0, W, H); g.fillStyle = '#1f6a3a'; g.fillRect(14, 14, W - 28, H - 28); g.fillStyle = '#111'; for (const p of P) { g.beginPath(); g.arc(p[0], p[1], 14, 0, TAU); g.fill(); }
    for (const b of balls) if (!b.in) { g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(b.x - 3, b.y - 3, 3, 0, TAU); g.fill(); }
    if (drag && drag[2]) { const cue = balls[0], q = drag[2]; g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(cue.x, cue.y); g.lineTo(cue.x + (cue.x - q[0]) * 3, cue.y + (cue.y - q[1]) * 3); g.stroke(); g.setLineDash([]); g.strokeStyle = '#c8a060'; g.lineWidth = 5; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] - (cue.x - q[0]) * 2, q[1] - (cue.y - q[1]) * 2); g.stroke(); g.lineWidth = 1; } };
  const loop = () => { if (!run) return; for (let i = 0; i < 3; i++) step(); draw();
    if (!moving && (potted >= 7 || shots >= 14)) { run = false; const win = potted >= 7; if (win) { addMoney(bet * 2); AU.cash(); } M.txt(win ? `🏆 ¡Mesa limpia en ${shots} tiros! +${bet * 2} €` : `😤 Te has quedado en ${potted}/7. Pierdes ${bet} €`); passTime(.5); return; }
    requestAnimationFrame(loop); }; loop(); M.o._stop = () => { run = false; };
}
function cinema(s) { if (player.cash < 9.5) { UI.toast('La entrada cuesta 9,50 €'); return; } addMoney(-9.5); const f = pick(FILMS); UI.fade(.8, () => { passTime(2); if (player.fatigue != null) player.fatigue = Math.max(0, player.fatigue - .1); notify(`🎬 Has visto «${f}» en ${s.n}. ${pick(['Un 8/10.', 'Un peliculón.', 'Te has dormido a la mitad.', 'Las palomitas, carísimas.'])}`); chirp(`Acabo de ver «${f}» y ${pick(['me ha flipado 🍿', 'qué pedazo de final 😭', 'no la recomiendo 💔'])}`); }, .6); }
function gym(s) { const own = player.props && player.props.gimnasio, price = own ? 0 : 5; if (player.cash < price) { UI.toast('Cuesta 5 €'); return; } addMoney(-price); UI.fade(.8, () => { passTime(1); player.skills.stamina = Math.min(100, player.skills.stamina + 4); if (player.hunger != null) { player.hunger = Math.min(1, player.hunger + .12); player.fatigue = Math.min(1, player.fatigue + .15); } notify('🏋️ Una hora de gimnasio. Aguante +4 (' + Math.round(player.skills.stamina) + '/100)'); }, .6); }
// =====================================================================
//  INTERACCIONES NUEVAS (sobornos, actividades, bar, cafeterías…)
// =====================================================================
const _nearInteract = nearInteract;
nearInteract = function () {
  const r = _nearInteract(); if (r) return r; if (player.veh || player.dead) return null;
  const px = player.x, pz = player.z;
  if (G.inside && G.inside.kind === 'bar') return { label: 'Pedir en la barra / dardos / billar', fn: barMenu };
  if (!G.inside) {
    for (const s of actSpots()) if (hyp(s.x - px, s.z - pz) < 5) return s.k === 'cine' ? { label: `${s.ic} Ver una película en ${s.n} (9,50 €)`, fn: () => cinema(s) } : { label: `${s.ic} Entrenar en ${s.n} (${player.props && player.props.gimnasio ? 'gratis' : '5 €'})`, fn: () => gym(s) };
    if (G.wanted >= 1 && G.wanted <= 2) for (const n of PEDS) if (n.role === 'cop' && !n.dead && !n.seated && hyp(n.x - px, n.z - pz) < 3) { const price = 600 * G.wanted; return { label: `💶 Sobornar al agente (${price} €)`, fn: () => bribe(n, price) }; }
    for (const s of SHOPS) if ((s.type === 'bar') && hyp(s.x - px, s.z - pz) < 4) return { label: '☕ Tomar algo en la terraza', fn: barMenu };
  }
  return null;
};
function bribe(n, price) { if (player.cash < price) { UI.toast('No llevas tanto efectivo'); return; } addMoney(-price);
  if (Math.random() < .7 - G.wanted * .1) { say3D(n, pick(['Yo no he visto nada, ¿eh?', 'Lárgate antes de que me arrepienta.', 'Esto no ha pasado.'])); setWanted(0); notify('💶 Soborno aceptado. Sin estrellas.'); }
  else { say3D(n, '¡¿Me estás intentando sobornar?! ¡Quedas detenido!'); setWanted(Math.min(5, G.wanted + 1)); n.st = 'engage'; notify('🚨 El agente no se deja sobornar. +1★'); } }
// =====================================================================
//  MODO REALISTA: hambre y cansancio
// =====================================================================
function realHud() {
  let el = $('realHud'); if (!el) { el = document.createElement('div'); el.id = 'realHud'; el.style.cssText = 'position:fixed;left:18px;bottom:calc(var(--mm,200px) + 70px);z-index:8;font:700 12px Rajdhani,Arial;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none;width:150px'; document.body.appendChild(el); }
  const on = CFG.real && G.state === 'play' && !$('hud').classList.contains('hidden'); el.style.display = on ? '' : 'none'; if (!on) return;
  const b = (ic, v, col) => `<div style="display:flex;align-items:center;gap:6px;margin:3px 0">${ic}<span style="flex:1;height:6px;border-radius:3px;background:rgba(0,0,0,.5)"><i style="display:block;height:100%;width:${Math.round(v * 100)}%;border-radius:3px;background:${col}"></i></span></div>`;
  el.innerHTML = b('🍔', 1 - player.hunger, player.hunger > .8 ? '#ff4040' : '#ffb21a') + b('😴', 1 - player.fatigue, player.fatigue > .85 ? '#ff4040' : '#7cc8ff');
}
function realUpdate(dt) {
  if (player.hunger == null) { player.hunger = .2; player.fatigue = .1; }
  if (!CFG.real || G.inside && G.inside.kind === 'house' && false) return;
  const gh = dt * 24 / (CFG.dayLen * 60); // horas de juego que pasan
  player.hunger = Math.min(1, player.hunger + gh / 9 * (keys.ShiftLeft ? 1.6 : 1)); player.fatigue = Math.min(1, player.fatigue + gh / 18 * (keys.ShiftLeft ? 1.5 : 1));
  if (player.hunger >= 1 && !player.dead && (XTRA.hT = (XTRA.hT || 0) - dt) <= 0) { XTRA.hT = 4; player.hp -= 2; if (player.hp <= 0) killPlayer(); else UI.toast('🍔 Te mueres de hambre. Come algo en un bar.'); }
  if (player.fatigue > .85) { player.stamina = Math.min(player.stamina, .35); if ((XTRA.fT = (XTRA.fT || 0) - dt) <= 0) { XTRA.fT = 30; notify('😴 Estás agotado. Duerme en tu casa o tómate un café.'); } }
}
const _sleepBed = sleepBed; sleepBed = function () { _sleepBed(); if (!G.wanted && player.fatigue != null) { player.fatigue = 0; player.hunger = Math.min(1, player.hunger + .3); } };
// =====================================================================
//  HORARIOS REALES
// =====================================================================
const SHOP_HOURS = { super: [9, 22], ropa: [10, 21.5], pelu: [10, 20.5], armeria: [10, 20], flor: [9, 20.5], regalos: [10, 21], bar: [7, 26], club: [23, 30] };
function shopOpen(type) { const H = SHOP_HOURS[type]; if (!H) return true; const h = G.hour; return h >= H[0] && h < H[1] || h + 24 >= H[0] && h + 24 < H[1]; }
const _enterInterior = enterInterior;
enterInterior = function (shop) { if (!shop.house && !shop.forceOpen && !MISSION.active && !shopOpen(shop.type) && !G.wanted) { const H = SHOP_HOURS[shop.type]; notify(`🔒 ${shop.name} está cerrado. Horario: ${String(H[0] % 24).padStart(2, '0')}:00 – ${String(Math.floor(H[1]) % 24).padStart(2, '0')}:${H[1] % 1 ? '30' : '00'}`); return; } return _enterInterior(shop); };
const _popTick = populationTick;
populationTick = function (dt) { const h = G.hour, rush = (h > 7.5 && h < 9.8) || (h > 17.8 && h < 20.5), night = h > 1.5 && h < 6.5, t = CFG.traffic, p = CFG.peds;
  CFG.traffic = t * (night ? .35 : rush ? 1.45 : 1); CFG.peds = p * (night ? .3 : (h > 12.5 && h < 15) || (h > 19 && h < 22.5) ? 1.25 : 1); try { _popTick(dt); } finally { CFG.traffic = t; CFG.peds = p; } };
function crowdUpdate() {
  const h = G.hour;
  // botellón en el Templo de Debod (22:00–04:00)
  const [dx, dz] = LL(40.4235, -3.7183), nearD = hyp(player.x - dx, player.z - dz) < 260, botH = h >= 22 || h < 4;
  if (nearD && botH && !XTRA.botellon && !G.wanted) { const ns = []; for (let gI = 0; gI < 4; gI++) { const cx = dx + rnd(-30, 30), cz = dz + rnd(-25, 25); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + rnd(-.3, .3), n = spawnNPC(randomLook(ri(2)), cx + Math.cos(a) * 1.1, cz + Math.sin(a) * 1.1, 0, 'civ'); n.st = Math.random() < .3 ? 'dance' : 'idle'; n.t = 1e9; n.stay = 1; n.keep = 1; n.act = pick(['talk', 'talk', 'phone']); n.face = Math.atan2(cx - n.x, cz - n.z); ns.push(n); } } XTRA.botellon = ns; notify('🍻 Hay botellón en el Templo de Debod.'); }
  if (XTRA.botellon && (!nearD || !botH)) { for (const n of XTRA.botellon) n.keep = 0, n.stay = 0, n.t = rnd(1, 5); XTRA.botellon = null; }
  // vermut: gente en las terrazas (12:30–15:30 y 20:00–23:00)
  const verm = (h > 12.5 && h < 15.5) || (h > 20 && h < 23);
  if (verm && !XTRA.vermut && !G.inside) { const bars = SHOPS.filter(s => s.type === 'bar' && hyp(s.x - player.x, s.z - player.z) < 140 && hyp(s.x - player.x, s.z - player.z) > 25).slice(0, 2), ns = [];
    for (const s of bars) { const ne = nearestEdge(s.x, s.z); if (!ne) continue; const tx = ne.x - s.x, tz = ne.z - s.z, tl = hyp(tx, tz) || 1; for (let i = 0; i < 5; i++) { const x = s.x + tx / tl * rnd(2.5, 4.5) + rnd(-3, 3), z = s.z + tz / tl * rnd(2.5, 4.5) + rnd(-3, 3); const n = spawnNPC(randomLook(ri(2)), x, z, rnd(0, TAU), 'civ'); n.st = 'idle'; n.t = 1e9; n.stay = 1; n.keep = 1; n.act = pick(['talk', 'talk', 'stand', 'phone']); ns.push(n); } }
    if (ns.length) XTRA.vermut = { ns, x: player.x, z: player.z }; }
  if (XTRA.vermut && (!verm || hyp(player.x - XTRA.vermut.x, player.z - XTRA.vermut.z) > 300)) { for (const n of XTRA.vermut.ns) n.keep = 0, n.stay = 0, n.t = rnd(1, 4); XTRA.vermut = null; }
}
// =====================================================================
//  POLICÍA: cámaras de vigilancia y disfraces
// =====================================================================
function camsBuild() {
  const pts = [[40.4169, -3.7037], [40.4171, -3.7028], [40.4202, -3.7058], [40.4198, -3.7015], [40.4155, -3.7074], [40.4193, -3.6935], [40.4232, -3.7111], [40.4168, -3.6995]];
  const pole = stdMat(0x2a2c30, .5, .6), body = stdMat(0xe8e8e4, .4, .3), lens = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff2020, emissiveIntensity: 1 });
  for (const [la, lo] of pts) { const [x0, z0] = LL(la, lo), [x, z] = walkPoint(x0, z0), y = hAt(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rnd(0, TAU);
    const p = new THREE.Mesh(GEO.cylL, pole); p.scale.set(.07, 5.5, .07); p.position.y = 2.75; g.add(p); const a = new THREE.Mesh(GEO.box, pole); a.scale.set(.06, .06, .8); a.position.set(0, 5.4, .4); g.add(a);
    const b = new THREE.Mesh(GEO.box, body); b.scale.set(.22, .2, .42); b.position.set(0, 5.25, .8); b.rotation.x = .35; g.add(b); const l = new THREE.Mesh(GEO.sphL, lens); l.scale.setScalar(.035); l.position.set(0, 5.18, 1.02); g.add(l);
    scene.add(g); g.userData.abs = 1; XTRA.cams.push({ x, z, g }); }
}
const _crime2 = crime;
crime = function (n, quiet) { const before = G.wanted; const r = _crime2(n, quiet); if (!quiet && G.wanted >= before && G.T > (XTRA.camT || 0)) { for (const C of XTRA.cams) if (hyp(C.x - player.x, C.z - player.z) < 45) { XTRA.camT = G.T + 25; setWanted(Math.min(G.wanted + 1, player.stats.robberies >= 5 ? 6 : 5)); notify('📹 Una cámara de vigilancia te ha grabado. +1★'); break; } } return r; };
function disguiseCheck() { const k = JSON.stringify(player.look || {}); if (!XTRA.lastLook) { XTRA.lastLook = k; return; } if (k !== XTRA.lastLook && !UI.modal) { XTRA.lastLook = k; if (G.wanted > 0 && G.wanted <= 3 && G.T - (G.lastSeen || 0) > 2.5) { setWanted(G.wanted - 1); notify('🕶️ Con el cambio de look no te reconocen: -1★'); } } }
// =====================================================================
//  BANDAS RIVALES Y TERRITORIOS
// =====================================================================
const TURFS = [
  { id: 'vk', b: 'Vallecas', n: 'Los Cuervos de Vallekas', ll: [40.3925, -3.6610], r: 420, col: '#8a2be2', look: 'gang' },
  { id: 'tt', b: 'Tetuán', n: 'La Familia de Tetuán', ll: [40.4600, -3.6985], r: 380, col: '#e3b74a', look: 'gang' },
  { id: 'em', b: 'Embajadores', n: 'Los del Rastro', ll: [40.4068, -3.7060], r: 280, col: '#2ad16a', look: 'gang' },
  { id: 'us', b: 'Usera', n: 'Los Pijos de Usera', ll: [40.3890, -3.7070], r: 360, col: '#ff5a8a', look: 'gang' },
];
function turfInit() { player.turf = player.turf || {}; for (const T of TURFS) { const [x, z] = LL(...T.ll); T.x = x; T.z = z; } }
function turfAt(x, z) { return TURFS.find(T => hyp(T.x - x, T.z - z) < T.r); }
function turfUpdate() {
  const T = turfAt(player.x, player.z), W = XTRA.war;
  if (T !== XTRA.inTurf) { XTRA.inTurf = T; if (T) notify(player.turf[T.id] ? `🟢 Territorio tuyo (antes de ${T.n})` : `⚠️ Territorio de <b style="color:${T.col}">${T.n}</b>. Si sacas un arma, irán a por ti.`); }
  // pandilleros merodeando
  XTRA.turfNPC = XTRA.turfNPC.filter(n => !n.dead && PEDS.includes(n));
  if (T && !player.turf[T.id] && !W && XTRA.turfNPC.length < 4 && !G.inside) { const [x, z] = walkPoint(player.x + rnd(-60, 60), player.z + rnd(-60, 60)); if (hyp(x - player.x, z - player.z) > 25) { const n = spawnNPC(randomLook(0, 'gang'), x, z, rnd(0, TAU), 'civ', { name: T.n.split(' ').slice(-1)[0] }); n.st = 'idle'; n.t = 1e9; n.stay = 1; n.act = pick(['talk', 'stand', 'phone']); n.turf = T.id; giveNPCWeapon(n, pick(['pistol', 'bat', 'knife', 'pistol'])); XTRA.turfNPC.push(n); } }
  for (const n of XTRA.turfNPC) { const d = hyp(n.x - player.x, n.z - player.z); if (d > 200) { n.keep = 0; n.stay = 0; continue; } if (!n.hostile && d < 18 && (player.aiming || player.firing) && player.wid !== 'fists') { n.hostile = true; n.role = 'gang'; n.st = 'engage'; say3D(n, pick(['¡Eh! ¿Qué haces en nuestro barrio?', '¡A por él!', 'Te has equivocado de calle, colega.'])); } }
  // guerra
  if (W) { W.t -= 1; W.ns = W.ns.filter(n => !n.dead); const T2 = W.T;
    if (!W.ns.length) { W.wave++; if (W.wave > 3) { player.turf[T2.id] = 1; XTRA.war = null; UI.banner('¡TERRITORIO CONQUISTADO!', T2.n + ' ya no manda aquí · +300 €/día', '#6fd35f', 4); addExp(300); chirp('Tiroteo en ' + zoneName(T2.x, T2.z) + '. Dicen que la banda de siempre ya no controla el barrio 😳'); return; } notify(`⚔️ Oleada ${W.wave}/3`); warWave(W); }
    if (hyp(player.x - T2.x, player.z - T2.z) > T2.r + 150 || player.dead) { notify('🏳️ Te has retirado de la guerra.'); for (const n of W.ns) n.keep = 0; XTRA.war = null; } }
}
function warWave(W) { const T = W.T; for (let i = 0; i < 3 + W.wave * 2; i++) { const a = rnd(0, TAU), [x, z] = walkPoint(player.x + Math.cos(a) * rnd(30, 55), player.z + Math.sin(a) * rnd(30, 55)); const n = spawnNPC(randomLook(0, 'gang'), x, z, 0, 'gang', { name: T.n.split(' ').slice(-1)[0] }); n.keep = 1; n.hp = 60 + W.wave * 15; giveNPCWeapon(n, W.wave > 2 ? pick(['ak', 'mp5', 'smg', 'shotgun']) : pick(['pistol', 'smg', 'bat'])); W.ns.push(n); } }
function startWar() { const T = turfAt(player.x, player.z); if (!T) { UI.toast('Tienes que estar en un territorio de banda'); return; } if (player.turf[T.id]) { UI.toast('Este barrio ya es tuyo'); return; } if (XTRA.war) return; if (MISSION.active) { UI.toast('Ahora no'); return; } phoneToggle(false); XTRA.war = { T, wave: 1, ns: [], t: 0 }; UI.banner('GUERRA DE BANDAS', 'Aguanta 3 oleadas de ' + T.n, '#e3233a', 3.5); warWave(XTRA.war); }
// =====================================================================
//  MÓVIL: contactos, Wallapop, selfie, repetición, territorios, apuestas
// =====================================================================
const CONTACTS = [
  { id: 'lucia', n: 'Lucía', ic: '👩🏻', d: 'Tu amiga de Malasaña', perk: 'Con 50 de amistad, el abogado te cobra la mitad', lines: ['¿Qué pasa, loco? ¿Unas cañas o qué?', 'Llevas días sin dar señales, ¿sigues vivo?', 'Esta noche hay concierto en la Riviera, ¿te vienes?'] },
  { id: 'toni', n: 'Toni el Mecánico', ic: '🧔🏻', d: 'Taller en Usera', perk: 'Con 50 de amistad, te trae un coche tuneado gratis', lines: ['Si me traes algo bonito, te lo dejo niquelado.', 'Tengo un pepino en el taller que te va a gustar.', 'Oye, que me debes una birra.'] },
  { id: 'carmen', n: 'Abuela Carmen', ic: '👵🏻', d: 'Tu abuela, en Lavapiés', perk: 'Siempre te cura y te llena la tripa con croquetas', lines: ['¡Hijo mío! ¿Estás comiendo bien?', 'He hecho croquetas, ven a por un táper.', 'No te metas en líos, que te conozco.'] },
  { id: 'manolo', n: 'Manolo (Bar Manolo)', ic: '👨🏻‍🍳', d: 'El dueño del bar', perk: 'Con 50 de amistad, comes gratis en cualquier bar', lines: ['Tengo los callos recién hechos, chaval.', '¿Te vienes a ver el derbi al bar?', 'Aquí siempre tienes una caña.'] },
];
function contactCall(C) { player.friends = player.friends || {}; const f = player.friends[C.id] || 0; AU.tone(440, .3, .04); notify(`📞 ${C.ic} <b>${C.n}</b>: «${pick(C.lines)}»`, 6); xSay(pick(C.lines), C.id === 'carmen' ? .7 : C.id === 'lucia' ? 1.3 : .9);
  if (C.id === 'toni' && f >= 50) { const p = roadPoint(player.x + rnd(-20, 20), player.z + rnd(-20, 20)), v = spawnVehicle(pick(['sport', 'muscle', 'hothatch']), p.x, p.z, p.h || 0, { parked: 1 }); v.up = { eng: 3, turbo: 1, susp: 1, tires: 1 }; typeof vehApplyUp === 'function' && vehApplyUp(v); notify('🔧 Toni: «Te he dejado un coche tuneado aquí al lado.»'); } }
function contactMeet(C) { if (XTRA.meet) { UI.toast('Ya has quedado con alguien'); return; } const bars = SHOPS.filter(s => s.type === 'bar').sort((a, b) => hyp(a.x - player.x, a.z - player.z) - hyp(b.x - player.x, b.z - player.z)); const s = C.id === 'carmen' ? (PLACES.house ? { x: PLACES.house.x, z: PLACES.house.z, name: 'casa de la abuela' } : bars[0]) : bars[Math.min(bars.length - 1, 1 + ri(3))];
  XTRA.meet = { C, x: s.x, z: s.z, m: jobMarker(s.x, s.z, 0xff6ad5), t: 600 }; UI.waypoint = { x: s.x, z: s.z }; UI.gpsT = 0; phoneToggle(false); notify(`📅 Has quedado con ${C.n} en ${s.name || placeName(s.x, s.z)}. Tienes 10 minutos.`); }
function meetUpdate(dt) { const M = XTRA.meet; if (!M) return; M.t -= dt; if (M.t <= 0) { scene.remove(M.m); XTRA.meet = null; UI.waypoint = null; notify(`😒 ${M.C.n}: «Me has dejado plantado/a…» (-10 amistad)`); player.friends[M.C.id] = Math.max(0, (player.friends[M.C.id] || 0) - 10); return; }
  if (hyp(player.x - M.x, player.z - M.z) < 7 && !player.veh) { scene.remove(M.m); XTRA.meet = null; UI.waypoint = null; const C = M.C; UI.fade(.8, () => { passTime(1.5); player.friends = player.friends || {}; player.friends[C.id] = Math.min(100, (player.friends[C.id] || 0) + 15); const f = player.friends[C.id];
    if (C.id === 'carmen') { player.hp = 100; if (player.hunger != null) player.hunger = 0; } else if (player.hunger != null) player.hunger = Math.max(0, player.hunger - .4);
    notify(`${C.ic} Has pasado un buen rato con ${C.n}. Amistad ${f}/100.${f >= 50 ? '<br><small>' + C.perk + '</small>' : ''}`, 6); }, .5); } }
const _lawyer = lawyer; lawyer = function () { if (player.friends && player.friends.lucia >= 50 && G.wanted && G.wanted < 5) { const c = 750 * G.wanted; if (player.cash < c) { notify('⚖️ «Ni con descuento te llega, chaval.»'); return; } addMoney(-c); setWanted(G.wanted - 1); notify('⚖️ Gracias a Lucía te hace precio de amigo. -1★'); return; } return _lawyer(); };
const _eat = eat; eat = function (n, price, ...a) { return _eat(n, player.friends && player.friends.manolo >= 50 ? 0 : price, ...a); };
function carValue(v) { const d = v.d, base = (d.pow * 900 + d.vmax * 120 + d.mass * .8) * (d.liv === 'police' ? 1.6 : 1) * (v.type === 'tank' || v.type === 'apc' ? 8 : 1); return Math.round(base * .35 * (.25 + .75 * Math.max(0, v.hp) / v.maxHp) / 10) * 10; }
function wallaCar() { const v = player.veh || (player.lastVeh && hyp(player.lastVeh.x - player.x, player.lastVeh.z - player.z) < 40 ? player.lastVeh : null); return v && !v.dead && v.d.cls !== 'plane' ? v : null; }
function wallaSell() { const v = wallaCar(); if (!v) return; if (G.T < (XTRA.wallaT || 0)) { UI.toast('Espera, que el comprador anterior aún no ha pagado'); return; } const price = carValue(v); XTRA.wallaT = G.T + 60;
  if (player.veh === v) exitVehicle(true); setTimeout(() => { removeVehicle(v); if (player.lastVeh === v) player.lastVeh = null; }, 200); addMoney(price); AU.cash();
  notify(`🛍️ Vendido en Wallapop por ${price.toLocaleString('es-ES')} €. «${pick(['¿Último precio?', 'Lo recojo hoy mismo.', 'Pago en mano, sin preguntas.', '¿Tiene la ITV pasada?'])}»`); if (v.police || v.d.liv === 'army') { setWanted(Math.min(5, G.wanted + 2)); notify('🚨 Vender un vehículo oficial llama la atención. +2★'); } chirp(`Se vende ${v.d.n.toLowerCase()} ${pick(['casi nuevo', 'con algún golpecito', 'de procedencia dudosa'])}. Interesados por privado 😏`, '@wallapop_madrid'); phoneRender(); }
function selfie(on) { XTRA.selfie = on; if (on) { photoMode(true); UI.toast('🤳 Selfie: Q/E filtro · Esc salir'); } }
const _photoMode = photoMode; photoMode = function (on) { if (!on) XTRA.selfie = false; return _photoMode(on); };
// apps nuevas: se añaden al móvil
PHONE_EXTRA.push(['contactos', '👥', 'Contactos'], ['wallapop', '🛍️', 'Wallapop'], ['selfie', '🤳', 'Selfie'], ['replay', '🎬', 'Repetición'], ['bandas', '⚔️', 'Bandas'], ['apuestas', '🎲', 'Apuestas']);
PHONE_VIEWS.contactos = () => { player.friends = player.friends || {}; return `<h3>👥 Contactos</h3>${CONTACTS.map((C, i) => { const f = player.friends[C.id] || 0; return `<p>${C.ic} <b>${C.n}</b><br><small class="ph-dim">${C.d} · amistad ${f}/100</small><br><button class="btn" data-c="${i}" style="width:48%">📞 Llamar</button> <button class="btn pri" data-q="${i}" style="width:48%">📅 Quedar</button></p>`; }).join('')}`; };
PHONE_VIEWS.wallapop = () => { const v = wallaCar(); return `<h3>🛍️ Wallapop</h3>${v ? `<p class="ph-big">${v.d.n}</p><p>Estado: ${Math.round(Math.max(0, v.hp) / v.maxHp * 100)}%</p><p>Te ofrecen: <b>${carValue(v).toLocaleString('es-ES')} €</b></p><button class="btn pri" data-x="wsell">Vender</button>` : '<p>Súbete a un coche (o déjalo cerca) para venderlo.</p>'}<p class="ph-dim">Los compradores no hacen preguntas… casi nunca.</p>`; };
PHONE_VIEWS.bandas = () => `<h3>⚔️ Territorios</h3>${TURFS.map(T => `<p><b style="color:${T.col}">●</b> ${T.b}<br>${player.turf[T.id] ? '<span style="color:#6fd35f">TUYO · +300 €/día</span>' : 'Controlado por <b>' + T.n + '</b>'}</p>`).join('')}<button class="btn dng" data-x="war">Declarar la guerra aquí</button><p class="ph-dim">Ve al barrio de una banda y declara la guerra: 3 oleadas.</p>`;
PHONE_VIEWS.apuestas = () => `<h3>🎲 Carreras ilegales</h3><p class="ph-dim">Apuesta y, si ganas, cobras el doble (además del premio).</p>${RACES.map((R, i) => `<p><b>${R.n}</b><br>${[100, 500, 2000].map(b => `<button class="btn" data-bet="${i}:${b}" style="width:31%">${b} €</button>`).join(' ')}</p>`).join('')}`;
PHONE_ACTIONS.push(el => {
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => contactCall(CONTACTS[+b.dataset.c]));
  el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => contactMeet(CONTACTS[+b.dataset.q]));
  el.querySelectorAll('[data-bet]').forEach(b => b.onclick = () => { const [i, m] = b.dataset.bet.split(':').map(Number); betRace(i, m); });
  el.querySelectorAll('[data-x]').forEach(b => { const x = b.dataset.x; if (x === 'wsell') b.onclick = wallaSell; if (x === 'war') b.onclick = startWar; if (EMERG[x]) b.onclick = () => { phoneToggle(false); startJob(x); }; });
});
PHONE_OPEN.selfie = () => selfie(true); PHONE_OPEN.replay = () => { phoneToggle(false); replayStart(); };
// =====================================================================
//  VOCES (síntesis de voz del navegador)
// =====================================================================
function xSay(txt, pitch = 1, rate = 1.05) { try { if (!CFG.voices || !('speechSynthesis' in window) || CFG.vol <= 0 || speechSynthesis.speaking || METRO_RIDE.on) return; const u = new SpeechSynthesisUtterance(txt.replace(/[¡!¿?«»]/g, m => m === '¡' || m === '¿' ? '' : m)); u.lang = 'es-ES'; if (typeof RADIO !== 'undefined' && RADIO.voice) u.voice = RADIO.voice; u.pitch = pitch; u.rate = rate; u.volume = Math.min(1, CFG.vol); speechSynthesis.speak(u); } catch (e) { } }
const _say3D = say3D;
say3D = function (n, txt) { _say3D(n, txt); if (!n || hyp(n.x - player.x, n.z - player.z) > 22 || G.T < (XTRA.voiceT || 0)) return; XTRA.voiceT = G.T + 2.5; const fem = n.look && n.look.sex === 1; xSay(txt, fem ? 1.35 : .8 + Math.random() * .2, 1.05 + Math.random() * .15); };
function copShouts() { if (!G.wanted || G.T < (XTRA.shoutT || 0)) return; const c = PEDS.find(n => n.role === 'cop' && !n.dead && hyp(n.x - player.x, n.z - player.z) < 25); if (!c) return; XTRA.shoutT = G.T + rnd(5, 9); say3D(c, pick(G.wanted >= 4 ? ['¡Fuego a discreción!', '¡Que no escape!', '¡Necesitamos refuerzos!'] : ['¡Alto, policía!', '¡Al suelo!', '¡Manos arriba!', '¡Tire el arma!', '¡Detente!'])); }
const _panic = panicNPC; panicNPC = function (n, sx, sz) { _panic(n, sx, sz); if (Math.random() < .08) say3D(n, pick(['¡Aaah!', '¡Socorro!', '¡Corred!', '¡Que alguien llame a la policía!', '¡Madre mía!'])); };
// =====================================================================
//  REPETICIÓN de los últimos 20 segundos
// =====================================================================
function replayRecord(dt) { XTRA.recT -= dt; if (XTRA.recT > 0 || XTRA.replay) return; XTRA.recT = .05;
  const pv = player.veh, snap = { t: G.T, p: [player.x, player.y + (pv ? 0 : hAt(player.x, player.z)), player.z, player.h], st: player.H.st ? { mode: player.H.st.mode, spd: player.H.st.spd, ph: player.H.st.ph, air: player.H.st.air, crouch: player.H.st.crouch } : null, veh: pv, vs: [] };
  for (const v of VEHS) { if (!v.mesh || hyp(v.x - player.x, v.z - player.z) > 120) continue; snap.vs.push([v, v.mesh.position.clone(), v.mesh.quaternion.clone()]); if (snap.vs.length > 14) break; }
  XTRA.rec.push(snap); while (XTRA.rec.length && G.T - XTRA.rec[0].t > 20) XTRA.rec.shift(); }
function replayStart() {
  if (XTRA.rec.length < 20 || G.cut || XTRA.replay) { UI.toast('No hay nada que repetir todavía'); return; }
  const frames = XTRA.rec.slice(); XTRA.replay = { f: frames, i: 0, t: 0, cam: 0, camT: 0, last: frames[frames.length - 1], prevState: G.state, now: VEHS.filter(v => v.mesh).map(v => [v, v.mesh.position.clone(), v.mesh.quaternion.clone()]), pr: [player.H.root.position.clone(), player.H.root.rotation.y] };
  G.state = 'replay'; UI.modal = 'replay'; UI.letterbox(true); $('hud').classList.add('hidden'); if (document.exitPointerLock) document.exitPointerLock();
  let o = $('replayTag'); if (!o) { o = document.createElement('div'); o.id = 'replayTag'; o.style.cssText = 'position:fixed;top:12%;left:4%;z-index:45;font:700 22px Rajdhani,Arial;color:#fff;text-shadow:0 2px 6px #000;cursor:pointer'; o.onclick = replayStop; document.body.appendChild(o); }
  o.innerHTML = '<span style="color:#e3233a">●</span> REPETICIÓN <small style="opacity:.7">· Esc o toca para salir</small>'; o.style.display = '';
}
function replayStop() { const R = XTRA.replay; if (!R) return; XTRA.replay = null; for (const [v, p, q] of R.now) if (v.mesh) { v.mesh.position.copy(p); v.mesh.quaternion.copy(q); } player.H.root.position.copy(R.pr[0]); player.H.root.rotation.y = R.pr[1]; G.state = 'play'; if (UI.modal === 'replay') UI.modal = null; UI.letterbox(false); $('hud').classList.remove('hidden'); const o = $('replayTag'); if (o) o.style.display = 'none'; lockPointer(); }
function replayTick(dt) {
  const R = XTRA.replay; if (!R) return; R.t += dt; const t0 = R.f[0].t + R.t; while (R.i < R.f.length - 2 && R.f[R.i + 1].t < t0) R.i++;
  const A = R.f[R.i], B = R.f[Math.min(R.i + 1, R.f.length - 1)], k = cl((t0 - A.t) / Math.max(.001, B.t - A.t), 0, 1);
  for (const [v, p, q] of A.vs) { if (!v.mesh) continue; const nb = B.vs.find(e => e[0] === v); v.mesh.position.copy(p); v.mesh.quaternion.copy(q); if (nb) { v.mesh.position.lerp(nb[1], k); v.mesh.quaternion.slerp(nb[2], k); } }
  const px = lerp(A.p[0], B.p[0], k), py = lerp(A.p[1], B.p[1], k), pz = lerp(A.p[2], B.p[2], k);
  if (!A.veh && player.H.root.parent === scene) { player.H.root.position.set(px, py, pz); player.H.root.rotation.y = A.p[3] + ad(A.p[3], B.p[3]) * k; if (A.st) animHuman(player.H, A.st, dt); }
  let tx = px, ty = py + 1.2, tz = pz; if (A.veh && A.veh.mesh) { tx = A.veh.mesh.position.x; ty = A.veh.mesh.position.y + 1; tz = A.veh.mesh.position.z; }
  R.camT -= dt; if (R.camT <= 0) { R.camT = rnd(3, 5); R.cam = (R.cam + 1 + ri(2)) % 4; R.fix = [tx + rnd(-14, 14), ty + rnd(1, 6), tz + rnd(-14, 14)]; R.ang = rnd(0, TAU); }
  if (R.cam === 0) { R.ang += dt * .35; cam.position.set(tx + Math.sin(R.ang) * 9, ty + 3, tz + Math.cos(R.ang) * 9); cam.fov = 55; }
  else if (R.cam === 1) { cam.position.set(R.fix[0], R.fix[1], R.fix[2]); cam.fov = 40; }
  else if (R.cam === 2) { const h = A.veh ? A.veh.h : A.p[3]; cam.position.set(tx - Math.sin(h) * 7, ty + 2, tz - Math.cos(h) * 7); cam.fov = 65; }
  else { cam.position.set(tx + Math.sin(R.ang) * 3.5, ty - .6, tz + Math.cos(R.ang) * 3.5); cam.fov = 75; }
  cam.lookAt(tx, ty, tz); cam.updateProjectionMatrix();
  if (R.t > R.f[R.f.length - 1].t - R.f[0].t) replayStop();
}
addEventListener('keydown', e => { if (XTRA.replay && (e.code === 'Escape' || e.code === 'Space')) { replayStop(); e.stopImmediatePropagation(); } if (e.code === 'F8' && G.state === 'play' && !UI.modal) replayStart(); }, true);
// main.js se carga después, así que el envoltorio de update() se instala en el primer fotograma
function extraHookUpdate() { if (update.__x) return; const _update = update; update = function (dt) { if (G.state === 'replay') { replayTick(dt); weatherUpdate(dt); skyUpdate(dt); updateEnv(false); FX.update(dt); return; } return _update(dt); }; update.__x = 1; }
// =====================================================================
//  bucle
// =====================================================================
function extraInit() { player.friends = player.friends || {}; turfInit(); if (!XTRA.bases.length) basesInit(); if (!XTRA.cams.length) camsBuild(); }
function extraUpdate(dt) {
  extraHookUpdate(); if (G.state !== 'play') return; if (!TURFS[0].x) extraInit();
  realUpdate(dt); meetUpdate(dt); replayRecord(dt); realHud();
  if (XTRA.selfie && LIFE.photo) { const h = player.h, H = player.H.root.position; cam.position.set(H.x + Math.sin(h) * 1.1 + Math.cos(h) * .25, H.y + 1.75, H.z + Math.cos(h) * 1.1 - Math.sin(h) * .25); cam.lookAt(H.x, H.y + 1.55, H.z); }
  XTRA.secT -= dt; if (XTRA.secT > 0) return; XTRA.secT = 1;
  try { basesUpdate(); crowdUpdate(); turfUpdate(); disguiseCheck(); copShouts(); } catch (e) { console.warn(e); }
  // ingresos diarios de territorios
  const day = Math.floor(G.playTime / (CFG.dayLen * 60)); if (XTRA.day == null) XTRA.day = day; if (day > XTRA.day) { XTRA.day = day; const n = Object.keys(player.turf || {}).length; if (n) { player.bank += 300 * n; notify(`⚔️ Tus territorios te dejan ${300 * n} € en el banco.`); } }
}
