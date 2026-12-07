// =====================================================================
//  player.js — Francisco González: movimiento, cámara 1ª (tecla 6) y
//  3ª persona (tecla 7), apuntar, zoom, disparar, golpear, recargar,
//  saltar, correr, agacharse, entrar/salir de vehículos con animación,
//  conducir, volar, interactuar, morir, ser detenido
// =====================================================================
const DEFAULT_LOOK = { sex: 0, skin: 0xd9a27c, hairC: 0x1f140d, hair: 'short', beard: 'stubble', top: 'hoodie', topC: 0x2c3e50, top2: 0xc0392b, legs: 'jeans', legC: 0x283d63, shoe: 'sneaker', shoeC: 0xf2f2f2, hat: null, glasses: 0, fat: 1, hs: 1, eye: 0x3a2414 };
const player = {
  x: 0, y: 0, z: 0, h: 0, vx: 0, vz: 0, vy: 0, hp: 100, armor: 0, cash: 0, bank: 0, exp: 0, level: 1, H: null, veh: null, dead: false, deadT: 0,
  wid: 'fists', wcls: 0, owned: { fists: 1 }, ammo: {}, mag: {}, aiming: false, firing: false, cd: 0, reloadT: 0, punchT: 0, punchSide: false, swingT: 0, hitDone: false,
  yaw: 0, pitch: 0, camMode: 3, zoom: 1, stamina: 1, stats: { kills: 0, robberies: 0, driven: 0 }, look: null, carry: null, bags: false, hitCD: 0, crouch: false,
  enter: null, inside: null, fireT: 0, recoil: 0, aimZoom: 1, lastMouse: -9, fall: 0, rag: null, mouseX: 0, mouseY: 0, sprintLock: 0
};
function initPlayer(look) {
  if (player.H) disposeHuman(player.H);
  player.look = Object.assign({}, look || DEFAULT_LOOK);
  player.H = makeHuman(player.look, { noWatch: true }); scene.add(player.H.root);
  player.H.setWeapon(player.wid === 'fists' ? null : player.wid);
  buildViewModel();
}
function rebuildPlayerLook() { const v = player.veh; const par = player.H.root.parent, pos = player.H.root.position.clone(), rot = player.H.root.rotation.clone(); disposeHuman(player.H); player.H = makeHuman(player.look, { noWatch: true }); (par || scene).add(player.H.root); player.H.root.position.copy(pos); player.H.root.rotation.copy(rot); const w = player.wid; player.H.wid = null; player.H.setWeapon(w === 'fists' ? null : w); buildViewModel(); }
// ---------------------------------------------------------------------
//  dinero, experiencia, armas
// ---------------------------------------------------------------------
function addMoney(n) { player.cash = Math.max(0, Math.round(player.cash + n)); UI.money(n); }
function addExp(n) { player.exp += n; const lv = 1 + Math.floor(Math.sqrt(player.exp / 120)); if (lv > player.level) { player.level = lv; UI.banner('NIVEL ' + lv, 'Has subido de nivel', '#ffd23a'); AU.mission(); } UI.exp(n); }
function giveWeapon(id, ammo = 0) {
  const w = WBYID[id]; if (!w) return;
  const had = player.owned[id]; player.owned[id] = 1;
  if (w.mag) { player.ammo[id] = (player.ammo[id] || 0) + ammo; if (!had) { const t = Math.min(w.mag, player.ammo[id]); player.mag[id] = t; player.ammo[id] -= t; } }
  if (!had && !player.veh) selectWeapon(id);
}
function selectWeapon(id) {
  if (!player.owned[id]) return; const w = WBYID[id];
  player.wid = id; player.wcls = w.melee ? (id === 'fists' ? 0 : 3) : w.thr ? 4 : w.cls; player.reloadT = 0;
  if (!player.veh) player.H.setWeapon(id === 'fists' ? null : id);
  setVMWeapon(id); UI.weapon();
}
function cycleSlot(slot) {
  const list = WEAPONS.filter(w => w.slot === slot && player.owned[w.id]); if (!list.length) return;
  const cur = list.findIndex(w => w.id === player.wid); selectWeapon(list[(cur + 1) % list.length].id); AU.click();
}
function startReload() { const w = WBYID[player.wid]; if (!w.mag || w.thr || player.reloadT > 0) return; if ((player.mag[w.id] || 0) >= w.mag || !(player.ammo[w.id] > 0)) return; player.reloadT = w.rl; AU.reload(); }
// ---------------------------------------------------------------------
//  modelo de primera persona (brazos + arma)
// ---------------------------------------------------------------------
const VMG = new THREE.Group(); cam.add(VMG); VMG.visible = false;
let VM_W = null, VM_ARMS = null;
function buildViewModel() {
  while (VMG.children.length) VMG.remove(VMG.children[0]);
  const L = player.look, sk = L.skin, sl = ['tee', 'polo', 'tank'].includes(L.top) ? sk : L.topC;
  const arm = (s) => { const g = new THREE.Group(); const b = new GB(); b.add(hg('fa', () => limbGeo(.04, .031, .25, .006)), sk); if (sl !== sk) b.add(hg('fas', () => limbGeo(.049, .04, .23, .002)), sl, 0, .005, 0); b.add(GEO.sph, sk, 0, -.29, 0, 0, 0, 0, .025, .05, .042); b.add(GEO.box, sk, 0, -.33, .02, .5, 0, 0, .06, .05, .07);
    const m = new THREE.Mesh(b.build(), HMAT); g.add(m); g.position.set(s * .17, -.25, -.28); g.rotation.set(-1.25, 0, s * .2); VMG.add(g); return g; };
  VM_ARMS = { L: arm(1), R: arm(-1) };
  setVMWeapon(player.wid);
}
function setVMWeapon(id) {
  if (VM_W) { VM_W.parent && VM_W.parent.remove(VM_W); VM_W = null; }
  if (id && id !== 'fists') { VM_W = weaponMesh(id); if (VM_W) { VM_W.castShadow = false; VMG.add(VM_W); } }
}
function updateViewModel(dt) {
  const fp = player.camMode === 1 && !player.veh && !player.dead && !G.cut;
  VMG.visible = fp; if (!fp || !VM_ARMS) return;
  const w = WBYID[player.wid], sp = hyp(player.vx, player.vz), t = G.T;
  const bob = CFG.bob ? Math.sin(player.H.t * 0 + player.vmPh) : 0; player.vmPh = (player.vmPh || 0) + sp * dt * 2.2;
  const by = Math.abs(Math.sin(player.vmPh)) * .012 * Math.min(1, sp / 4) * CFG.bob, bx = Math.cos(player.vmPh) * .01 * Math.min(1, sp / 4) * CFG.bob;
  const aim = player.aiming, rec = player.recoil, A = VM_ARMS;
  VMG.position.set(bx + (player.swayX || 0), -by + (player.swayY || 0), 0);
  if (player.wcls === 0 || player.wcls === 3 || player.wcls === 4) {
    // puños / cuerpo a cuerpo
    const p = player.punchT > 0 ? Math.sin((1 - player.punchT / .32) * PI) : 0, sw = player.swingT > 0 ? 1 - player.swingT / .5 : 0;
    A.L.position.set(.16, -.2 + (player.wcls ? -.1 : 0), -.32 - (player.punchSide ? p * .28 : 0)); A.L.rotation.set(-1.35, 0, .3);
    A.R.position.set(-.16, -.2, -.32 - (!player.punchSide ? p * .28 : 0)); A.R.rotation.set(-1.35 + (sw ? Math.sin(sw * PI) * .9 : 0), sw ? -Math.sin(sw * PI) * .8 : 0, -.3);
    if (player.wcls) A.L.visible = false; else A.L.visible = true;
    if (VM_W) { VM_W.position.set(-.16, -.24, -.55 + (sw ? -Math.sin(sw * PI) * .2 : 0)); VM_W.rotation.set(-.6 + (sw ? Math.sin(sw * PI) * 1.6 : 0), sw ? -Math.sin(sw * PI) * .9 : 0, 0); }
    return;
  }
  A.L.visible = true;
  const two = w.cls === 2, rl = player.reloadT > 0 ? Math.sin(cl(1 - player.reloadT / w.rl, 0, 1) * PI) : 0;
  const gx = aim ? 0 : .16, gy = aim ? (w.scope ? -.125 : two ? -.115 : -.1) : -.19, gz = (aim ? (two ? -.36 : -.42) : -.5) + rec * .07;
  if (VM_W) { VM_W.position.set(gx, gy - rl * .12, gz); VM_W.rotation.set(rec * .12 - rl * .7, PI, rl * .4); VM_W.scale.setScalar(1); }
  A.R.position.set(gx, gy - .07 - rl * .12, gz + .12); A.R.rotation.set(-1.5 + rec * .1, 0, -.1);
  if (two) { A.L.position.set(gx - .02, gy - .06 - rl * .2, gz - .3 + rl * .1); A.L.rotation.set(-1.4, 0, .55); }
  else { A.L.position.set(gx - .03, gy - .09 - rl * .15, gz + .08); A.L.rotation.set(-1.45, 0, .55); }
}
// ---------------------------------------------------------------------
//  entrada (ratón y teclado)
// ---------------------------------------------------------------------
const CANVAS = ren.domElement;
let mouseDown = { 0: false, 2: false };
function lockPointer() { if (document.pointerLockElement !== CANVAS && CANVAS.requestPointerLock) { try { const r = CANVAS.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (e) { } } }
addEventListener('mousemove', e => {
  if (G.state !== 'play' || document.pointerLockElement !== CANVAS) return;
  const s = .0022 * CFG.sens / (player.aiming ? (WBYID[player.wid].scope ? 5 * player.aimZoom : 1.6) : 1);
  player.yaw -= e.movementX * s; player.pitch = cl(player.pitch - e.movementY * s * (CFG.invY ? -1 : 1), -1.35, 1.3);
  player.lastMouse = G.T; player.swayX = cl((player.swayX || 0) - e.movementX * .00005, -.03, .03); player.swayY = cl((player.swayY || 0) + e.movementY * .00005, -.03, .03);
});
CANVAS.addEventListener('mousedown', e => { if (G.state !== 'play') return; AU.init(); lockPointer(); mouseDown[e.button] = true; if (e.button === 0) player.firing = true; if (e.button === 2) player.aimHeld = true; });
addEventListener('mouseup', e => { mouseDown[e.button] = false; if (e.button === 0) player.firing = false; if (e.button === 2) player.aimHeld = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => {
  if (G.state !== 'play') return;
  if (player.aiming && WBYID[player.wid].scope) player.aimZoom = cl(player.aimZoom * (e.deltaY < 0 ? 1.25 : .8), 1, 5);
  else player.zoom = cl(player.zoom * (e.deltaY < 0 ? .88 : 1.13), .45, 2.6);
}, { passive: true });
addEventListener('keydown', e => {
  if (UI.capture(e)) return;
  if (G.state !== 'play') return;
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  keys[e.code] = true; if (e.repeat) return;
  onKey(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Tab') UI.wheel(false); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; player.firing = false; player.aimHeld = false; });
function onKey(c) {
  if (G.cut) { if (c === 'Space' || c === 'Enter' || c === 'Escape') skipCutscene(); return; }
  if (c === 'Escape') { UI.pause(true); return; }
  if (c === 'KeyM') { UI.map(true); return; }
  if (c === 'Digit6') { player.camMode = 1; notify('Cámara: primera persona'); return; }
  if (c === 'Digit7') { player.camMode = 3; notify('Cámara: tercera persona'); return; }
  if (c === 'KeyJ') { UI.toggleLog(); return; }
  if (player.dead || player.enter) return;
  if (c === 'Tab' && !player.veh) { UI.wheel(true); return; }
  if (c === 'KeyF') { if (player.veh) exitVehicle(); else tryEnterVehicle(); return; }
  if (c === 'KeyE' && !player.veh) { interact(); return; }
  const v = player.veh;
  if (!v) {
    const slots = { Digit1: 1, Digit2: 2, Digit3: 3, Digit4: 4, Digit5: 5, Digit8: 8, Digit9: 9 };
    if (slots[c]) { if (player.carry) { notify('Tienes las manos ocupadas.'); return; } cycleSlot(slots[c]); }
    if (c === 'Digit0') { selectWeapon('fists'); }
    if (c === 'KeyR') startReload();
    if (c === 'Space' && player.chuteReady && !player.chute && player.y > groundAt(player.x, player.z, player.y) + 4) { openChute(); return; }
    if (c === 'Space') { const g = groundAt(player.x, player.z, player.y); if (player.y <= g + .05 && !player.crouch) { player.vy = 4.8; } }
    if (c === 'KeyC' || c === 'ControlLeft') player.crouch = !player.crouch;
    if (c === 'KeyG' && player.owned.grenade && player.ammo.grenade > 0 && player.swingT <= 0) quickGrenade();
  } else {
    if (c === 'KeyI') { v.eng = !v.eng; notify(v.eng ? 'Motor encendido' : 'Motor apagado'); if (v.eng) AU.tone(90, .4, .1, 'sawtooth', 0, 3); }
    if (c === 'KeyL') { v.lights = v.lights ? 0 : 1; AU.click(); }
    if (c === 'KeyZ') { v.ind = v.ind === 1 ? 0 : 1; v.hazard = 0; AU.click(); }
    if (c === 'KeyC') { v.ind = v.ind === 2 ? 0 : 2; v.hazard = 0; AU.click(); }
    if (c === 'KeyX') { v.hazard = v.hazard ? 0 : 1; v.ind = 0; AU.click(); }
    if (c === 'KeyU') { v.winT = v.winT ? 0 : 1; AU.click(); }
    if (c === 'KeyN' && (v.police || v.d.lbar)) { v.siren = v.siren ? 0 : 1; }
    if (c === 'KeyV') { player.camMode = player.camMode === 1 ? 3 : 1; }
    if (v.d.cls === 'plane') {
      if (c === 'KeyG') { v.ldg = v.ldg ? 0 : 1; notify(v.ldg ? 'Tren de aterrizaje: FUERA' : 'Tren de aterrizaje: DENTRO'); AU.tone(220, .6, .05, 'sawtooth', 0, 1.5); }
      if (c === 'KeyK') { v.flaps = v.flaps ? 0 : 1; notify(v.flaps ? 'Flaps extendidos (despegue y aterrizaje)' : 'Flaps recogidos'); AU.click(); }
      if (c === 'KeyT') { v.assist = v.assist ? 0 : 1; notify(v.assist ? 'Asistente de vuelo: ACTIVADO' : 'Asistente de vuelo: DESACTIVADO (control total)'); AU.click(); }
    }
  }
}
// ---------------------------------------------------------------------
//  interactuar
// ---------------------------------------------------------------------
function nearInteract() {
  const px = player.x, pz = player.z;
  if (!G.inside && !player.veh && !player.sitB) { const b = nearBench(px, pz, 1.4); if (b) return { label: 'Sentarse en el banco', fn: () => { player.sitB = b; } }; }
  if (MISSION.interacts) for (const it of MISSION.interacts) { if (it.inside !== undefined && it.inside !== (G.inside ? G.inside.kind : null)) continue; if (hyp(it.x - px, it.z - pz) < (it.r || 2.2)) return it; }
  if (G.inside) {
    const I = G.inside.I;
    if (hyp(I.exit.x - px, I.exit.z - pz) < 1.8) return { label: 'Salir', fn: exitInterior };
    if (I.bed && hyp(I.bed.x - px, I.bed.z - pz) < 2.2) return { label: 'Dormir', fn: sleepBed };
    if (I.mirror && hyp(I.mirror.x - px, I.mirror.z - pz) < 2) return { label: G.inside.shop.type === 'pelu' ? 'Sentarse (cambiar peinado)' : 'Probarse ropa', fn: () => UI.style(G.inside.shop.type) };
    const mp = I.menuPt || I.counter;
    if (mp && G.inside.shop && G.inside.shop.type !== 'house' && hyp(mp.x - px, (mp.z + (I.menuPt ? 0 : 1)) - pz) < 2.4) return { label: G.inside.shop.regBroken ? 'La caja está vacía' : 'Comprar', fn: () => UI.shop(G.inside.shop) };
    return null;
  }
  let best = null, bd = 2.4;
  for (const d of DOORS) { const r = d.r || 2.2; const dd = hyp(d.x - px, d.z - pz); if (dd < r && dd < bd + (d.r ? 6 : 0)) { if (d.kind === 'repair' && !(player.lastVeh && hyp(player.lastVeh.x - px, player.lastVeh.z - pz) < 12)) continue; bd = dd; best = d; } }
  if (!best) return null;
  if (best.kind === 'shop') return { label: best.label, fn: () => enterInterior(best.shop) };
  if (best.kind === 'house') return { label: 'Entrar en casa', fn: () => enterInterior({ type: 'house', name: 'Casa de Francisco', house: 1, x: best.x, z: best.z, p: PLACES.house.p }) };
  if (best.kind === 'metro') return { label: '🚇 Entrar en el Metro (' + best.st + ')', fn: () => transitMenu('metro', best) };
  if (best.kind === 'bus') return { label: '🚌 Coger el autobús (' + best.stop.n + ')', fn: () => transitMenu('bus', best) };
  if (best.kind === 'atm') return { label: best.atm.broken ? 'Cajero roto' : 'Usar cajero', fn: () => { if (!best.atm.broken) UI.atm(best.atm); } };
  if (best.kind === 'repair') return { label: '🔧 Taller: reparar y tunear', fn: () => tuneMenu(player.lastVeh) };
  if (best.kind === 'prop') return { label: best.prop.ic + ' ' + best.prop.n + (player.props && player.props[best.prop.id] ? ' (tuya)' : ' · En venta'), fn: () => propMenu(best.prop) };
  if (best.kind === 'garage') return { label: '🅿️ Garaje', fn: garageMenu };
  if (false) return { label: '', fn: () => { const v = player.lastVeh; if (player.cash < 300) { notify('No tienes suficiente dinero.'); return; } addMoney(-300); v.hp = v.maxHp; v.flat = 0; v.fire = 0; notify('Vehículo reparado como nuevo.'); AU.cash(); if (G.wanted && G.wanted < 3) clearWanted(); } };
  return null;
}
function interact() { const it = nearInteract(); if (it && it.fn) it.fn(); }
function shopInterior(shop) { return shop.type === 'house' ? 'house' : shop.type; }
function enterInterior(shop) {
  if (G.mode === 'story' && !G.unlocked && !shop.house && !shop.forceOpen) { notify('Cerrado. Completa la misión 3 para desbloquear las tiendas.'); return; }
  const I = INTERIORS[shopInterior(shop)]; if (!I) return;
  if (G.wanted >= 2 && !shop.house) { notify('¡No con la policía detrás!'); return; }
  UI.fade(.35, () => {
    G.inside = { shop, I, kind: shopInterior(shop) }; player.inside = shop; I.grp.visible = true; SKY.interior = true;
    player.outPos = { x: player.x, z: player.z, h: player.h };
    player.x = I.spawn.x; player.z = I.spawn.z; player.y = 0; player.h = I.spawn.h; player.yaw = player.h; player.vx = player.vz = 0;
    INT_LIGHTS.forEach((l, i) => { l.position.set(I.ox + (i ? I.W / 4 : -I.W / 4), I.H - .4, I.oz); l.intensity = 1.05; });
    // dependiente
    const K = shopInterior(shop);
    if (K === 'club') { INT_LIGHTS.forEach(l => l.intensity = .35); for (let i = 0; i < 8; i++) { const d = spawnNPC(randomLook(), I.ox + rnd(-4, 4), I.oz + 1 + rnd(-2.5, 2.5), rnd(0, TAU), 'civ', { inside: shop }); d.st = 'dance'; d.keep = 1; d.H.t = rnd(0, 10); } }
    if (K === 'casino') for (let i = 0; i < 6; i++) { const d = spawnNPC(randomLook(ri(2)), I.ox + pick([-5, 3, -5, 3]) + rnd(-1.5, 1.5), I.oz + pick([2.4, 7.4, -.4, 4.6]), 0, 'civ', { inside: shop }); d.st = 'idle'; d.t = 1e9; d.stay = 1; d.act = pick(['talk', 'stand', 'phone']); d.keep = 1; }
    if (I.clerk && !shop.house) { const c = spawnNPC(randomLook(ri(2), 'clerk'), I.clerk.x, I.clerk.z, 0, 'clerk', { inside: shop }); c.st = 'clerk'; c.keep = 1; c.regRobbed = shop.regBroken; G.inside.clerk = c; }
    if (I.regMesh) { I.regMesh.rotation.set(shop.regBroken ? .5 : 0, 0, shop.regBroken ? .3 : 0); I.regMesh.material.color.setHex(shop.regBroken ? 0x1a1a1a : 0x3a3a3a); }
    UI.zone(shop.name);
    if (MISSION.onEnter) MISSION.onEnter(shop);
  });
}
function exitInterior() {
  const S = G.inside; if (!S) return;
  UI.fade(.35, () => {
    S.I.grp.visible = false; SKY.interior = false; INT_LIGHTS.forEach(l => l.intensity = 0);
    for (let i = PEDS.length - 1; i >= 0; i--) if (PEDS[i].inside === S.shop) removeNPC(PEDS[i]);
    G.inside = null; player.inside = null;
    const p = S.shop.p, f = p ? [p.fx, p.fz] : [0, 1];
    const ox = S.shop.x + (p ? -p.fx * -.6 : 0), oz = S.shop.z + (p ? -p.fz * -.6 : 0);
    player.x = ox; player.z = oz; player.h = Math.atan2(-f[0] * -1, -f[1] * -1); player.yaw = player.h; player.y = 0;
    chunkT = 0;
    if (MISSION.onExit) MISSION.onExit(S.shop);
  });
}
function robRegister(shop, dmg) {
  if (!shop || shop.regBroken || shop.house) return;
  shop.regHp = (shop.regHp || 40) - dmg;
  if (shop.regHp > 0) return;
  shop.regBroken = true; shop.robbedT = G.T;
  const I = G.inside.I, r = I.register;
  I.regMesh.rotation.set(.5, 0, .3); I.regMesh.material.color.setHex(0x1a1a1a); AU.glass();
  const big = shop.type === 'casino', n = big ? 10 : 3 + ri(4); for (let i = 0; i < n; i++) spawnPickup(r.x + rnd(-1.2, 1.2), r.z + 1 + rnd(0, 1.4), 'cash', big ? 200 + ri(400) : 40 + ri(120));
  if (G.inside.clerk) { G.inside.clerk.regRobbed = true; G.inside.clerk.st = 'cower'; G.inside.clerk.t = 1e9; }
  notify('¡Has reventado la caja! Coge el dinero y huye.'); player.stats.robberies++;
  crime(2.2); addExp(25);
  setTimeout(() => { shop.regBroken = false; shop.regHp = 40; }, 300000);
}
function sleepBed() {
  if (G.wanted) { notify('No puedes dormir con la policía buscándote.'); return; }
  UI.fade(1.2, () => { G.hour = (G.hour < 7 ? 8 : G.hour >= 20 ? 8 : G.hour + 8) % 24; player.hp = 100; notify('Has dormido. Salud recuperada.'); if (MISSION.onSleep) MISSION.onSleep(); else autoSave(); }, 1.5);
}
// ---------------------------------------------------------------------
//  vehículos: subir / bajar
// ---------------------------------------------------------------------
function nearVehicle() {
  let best = null, bd = 1e9;
  for (const v of VEHS) { if (v.dead || v.driver === player) continue; const r = v.d.air ? Math.max(3, v.d.L * .35) : v.d.L * .5 + 1.4; const d = hyp(v.x - player.x, v.z - player.z); if (d < r && d < bd && Math.abs(v.y - player.y) < 3) { bd = d; best = v; } }
  return best;
}
function tryEnterVehicle() {
  const v = nearVehicle(); if (!v) return;
  if (v.story && v.story.locked) { notify(v.story.locked); return; }
  if (v.copUnit && v.copUnit.st === 'deployed') { /* robar patrulla */ }
  if (player.carry && player.carry.noVeh) { notify('No puedes conducir con eso.'); return; }
  player.H.setWeapon(null); player.aiming = false;
  const f = fw(v.h), rx = f[1], rz = -f[0]; // lado izquierdo (conductor en España)
  const doorL = v.d.cls === 'car' ? [v.x + rx * (v.d.W / 2 + .7) + f[0] * (v.P.cabFront - .7 || 0), v.z + rz * (v.d.W / 2 + .7) + f[1] * (v.P.cabFront - .7 || 0)] : v.d.cls === 'plane' ? [v.x + rx * 2, v.z + rz * 2] : [v.x + rx * .8, v.z + rz * .8];
  // ¿hay conductor? → sacarlo
  if (v.npcDriver && !v.npcDriver.dead) {
    const n = v.npcDriver; unseatNPC(n, v); n.x = doorL[0] + rx * .6; n.z = doorL[1] + rz * .6;
    if (n.role === 'cop') { n.hostile = true; crime(1); } else { if (Math.random() < .25 && !player.wcls) { n.st = 'fight'; n.t = 10; } else { n.st = 'flee'; n.t = 8; n.fx = player.x; n.fz = player.z; } crime(.6); say3D(n, pick(['¡Eh, mi coche!', '¡Ladrón!', '¡Socorro, me roban el coche!'])); }
    n.rag = { vx: rx * 3, vz: rz * 3, vy: 1, t: .6, sp: 1 };
  }
  if (v.ai) { v.ai = null; v.traffic = 0; }
  if (v.copUnit) { const i = POL.units.indexOf(v); if (i >= 0) POL.units.splice(i, 1); v.copUnit = null; crime(1); }
  v.parked = false; v.parkedSpawn = 0;
  player.enter = { v, t: 0, from: [player.x, player.z], door: doorL, dur: v.d.cls === 'car' ? 1.1 : .6 };
}
function finishEnter(v) {
  player.veh = v; v.driver = player; player.lastVeh = v; v.story && v.story.onEnter && v.story.onEnter(v);
  const P = v.P, hs = player.H.hs; P.body.add(player.H.root);
  player.H.root.position.set(P.seat.x, P.seat.y - .5 * hs + (v.d.cls !== 'car' && v.d.cls !== 'heli' && v.d.cls !== 'plane' ? .04 : 0), P.seat.z); player.H.root.rotation.set(0, 0, 0);
  if (!v.eng && v.d.cls !== 'bike') { v.eng = true; AU.tone(90, .4, .1, 'sawtooth', 0, 3); }
  if (SKY.night > .4) v.lights = 1;
  UI.vehicleName(v);
  if (MISSION.onVeh) MISSION.onVeh(v);
}
function exitVehicle(force) {
  const v = player.veh; if (!v) return;
  if (!force && v.d.air && v.y > 2.5) {
    if (v.y < 35) { notify('Demasiado bajo para saltar en paracaídas. Aterriza primero.'); return; }
    force = true; player.chuteReady = 1; notify('🪂 ¡Has saltado! Pulsa ESPACIO para abrir el paracaídas.', 5);
  }
  const sp = hyp(v.vx, v.vz);
  const f = fw(v.h), rx = f[1], rz = -f[0];
  let ox = v.x + rx * (v.d.W / 2 + .8), oz = v.z + rz * (v.d.W / 2 + .8);
  if (v.d.air) { ox = v.x + rx * (v.d.cls === 'plane' ? 3 : 2.4); oz = v.z + rz * (v.d.cls === 'plane' ? 3 : 2.4); }
  if (bAt(ox, oz, .3) >= 0) { ox = v.x - rx * (v.d.W / 2 + .8); oz = v.z - rz * (v.d.W / 2 + .8); }
  scene.add(player.H.root); v.driver = null; player.veh = null;
  player.x = ox; player.z = oz; player.y = v.d.air ? Math.max(0, v.y) : 0; player.h = v.h; player.yaw = v.h; player.vx = player.vz = 0;
  player.H.root.rotation.set(0, player.h, 0);
  if (v.P.doors[0] && !force) { v.P.doors[0].open = 1; setTimeout(() => { if (v.P.doors[0]) v.P.doors[0].open = 0; }, 700); AU.door(); }
  if (sp > 9 && !v.d.air) { hurtPlayer(sp * .9, null, false, { vx: v.vx * .7 + rx * 3, vz: v.vz * .7 + rz * 3, vy: 3 }); }
  v.brake = 0; if (v.d.cls === 'car' || v.d.cls === 'moto') v.parked = sp < 2;
  selectWeapon(player.wid);
  UI.vehicleName(null);
  if (MISSION.onExitVeh) MISSION.onExitVeh(v);
}
function updateEnter(dt) {
  const E = player.enter, v = E.v; E.t += dt; const P = v.P;
  const dr = P.doors[0];
  if (E.t < .4) { const k = E.t / .4; player.x = lerp(E.from[0], E.door[0], k); player.z = lerp(E.from[1], E.door[1], k); player.h += ad(player.h, k > .6 ? v.h : Math.atan2(E.door[0] - E.from[0], E.door[1] - E.from[1])) * Math.min(1, dt * 10); animHuman(player.H, { mode: 'loco', spd: 2, ph: (player.ph = (player.ph || 0) + dt * 6) }, dt); if (dr) dr.open = 1; }
  else if (E.t < E.dur) { if (!E.inSeat) { E.inSeat = 1; AU.door(); finishEnter(v); player.veh = null; v.driver = player; player.entering = 1; } }
  else { if (dr) dr.open = 0; player.veh = v; player.entering = 0; player.enter = null; if (dr) AU.door(); }
  if (!E.inSeat) { player.H.root.position.set(player.x, hAt(player.x, player.z), player.z); player.H.root.rotation.y = player.h; }
  if (E.inSeat) { const ok = wheelGripsW(v, _wg); animHuman(player.H, { mode: v.d.cls === 'car' || v.d.air ? 'seat' : v.d.cls === 'bike' ? 'bike' : 'moto', wheel: ok ? _wg : null, ph: 0 }, dt); }
}
// ---------------------------------------------------------------------
//  daños, muerte, detención
// ---------------------------------------------------------------------
function hurtPlayer(dmg, by, expl, fling) {
  dmg *= [.55, 1, 1.45][G.diff == null ? 1 : G.diff];
  if (player.dead || G.cut || G.god) return;
  if (player.armor > 0 && !expl) { const a = Math.min(player.armor, dmg * .7); player.armor -= a; dmg -= a; }
  player.hp -= dmg; UI.hurt(); FX.shake = Math.max(FX.shake, Math.min(.5, dmg / 40));
  if (fling && !player.veh) { player.rag = { vx: fling.vx, vy: fling.vy, vz: fling.vz, t: 1.2 }; }
  if (player.hp <= 0) killPlayer();
}
function killPlayer() {
  if (player.dead) return; player.dead = true; player.deadT = 0; player.hp = 0;
  if (player.veh) exitVehicle(true);
  player.H.setWeapon(null); AU.wasted(); UI.banner('HAS MUERTO', '', '#d4161c', 4);
  if (MISSION.active) failMission('Has muerto.');
}
function bustedPlayer() {
  if (player.dead) return; player.dead = true; player.deadT = 0; player.busted = 1; POL.busted = 0;
  if (player.veh) exitVehicle(true);
  player.H.setWeapon(null); AU.fail(); UI.banner('DETENIDO', 'Multa: 300 €', '#3d7bff', 4);
  if (MISSION.active) failMission('Te han detenido.');
}
function respawnPlayer() {
  const busted = player.busted; player.busted = 0; player.dead = false; player.hp = 100; player.armor = 0; player.rag = null;
  const lost = busted ? Math.min(player.cash, 300) : Math.floor(player.cash * .1); player.cash -= lost;
  if (busted) { for (const k in player.ammo) player.ammo[k] = Math.floor(player.ammo[k] / 2); }
  clearWanted(); for (let i = PEDS.length - 1; i >= 0; i--) if (PEDS[i].role === 'cop' && !PEDS[i].seated) removeNPC(PEDS[i]);
  for (const v of POL.units.slice()) removeVehicle(v); POL.units.length = 0;
  let P = busted ? PLACES.comisaria : null;
  if (!P) { const a = PLACES.hospital, b = PLACES.hospital2; P = (!b || (a && hyp(a.x - player.x, a.z - player.z) < hyp(b.x - player.x, b.z - player.z))) ? a : b; }
  if (G.mode === 'story' && !G.unlocked) P = PLACES.comisaria || PLACES.house;
  if (G.inside) { G.inside.I.grp.visible = false; SKY.interior = false; G.inside = null; INT_LIGHTS.forEach(l => l.intensity = 0); }
  player.x = P.x; player.z = P.z; player.h = P.h || 0; player.yaw = player.h; player.y = 0; player.vx = player.vz = 0;
  player.H.root.rotation.set(0, player.h, 0);
  selectWeapon(player.owned[player.wid] ? player.wid : 'fists');
  notify(busted ? 'Comisaría de Leganitos. Has pagado ' + lost + ' € de multa.' : 'Hospital. La factura: ' + lost + ' €.');
  G.hour = (G.hour + 3) % 24;
}
// ---------------------------------------------------------------------
//  suelo y colisiones a pie
// ---------------------------------------------------------------------
const SWIM_Y = -1.32;
function groundAt(x, z, y) {
  if (G.inside) return 0;
  const t = bTop(x, z); if (t > 0 && y >= t - .4) return t;
  // vehículos (subirse al techo)
  const ih = islandH(x, z); if (ih) return ih;
  const m = mGet(x, z);
  if (m === M_WATER) return SWIM_Y; // nadando: hundido hasta los hombros
  return m === M_WALK ? .14 : 0;
}
function resolvePlayer(nx, nz) {
  const r = .32;
  if (G.inside) {
    const I = G.inside.I;
    nx = cl(nx, I.ox - I.W / 2 + r, I.ox + I.W / 2 - r); nz = cl(nz, I.oz - I.D / 2 + r, I.oz + I.D / 2 - r);
    for (const b of I.boxes) { if (b.y1 < .35 || b.y0 > 1.6) continue; const dx = nx - b.x, dz = nz - b.z, px = b.hw + r - Math.abs(dx), pz = b.hd + r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) nx += Math.sign(dx) * px; else nz += Math.sign(dz) * pz; } }
    return [nx, nz];
  }
  for (let k = 0; k < 2; k++) {
    const id = bAt(nx, nz, r, player.y + .2); if (id >= 0) { const N = bPush(id, nx, nz, r); if (N) { nx += N.x * N.pen; nz += N.z * N.pen; } }
  }
  const ro = roundHit(nx, nz, r); if (ro) { const dx = nx - ro.x, dz = nz - ro.z, d = hyp(dx, dz) || 1; nx = ro.x + dx / d * (ro.r + r); nz = ro.z + dz / d * (ro.r + r); }
  for (const v of VEHS) {
    if (v.dead && false) continue; if (Math.abs(v.x - nx) > v.d.L || Math.abs(v.z - nz) > v.d.L) continue; if (player.y > v.y + (v.d.H || 1.5) - .2) continue;
    if (v.d.cls === 'plane' || v.d.cls === 'heli') { const rr = v.d.cls === 'heli' ? 1.4 : v.d.L * .12; const dx = nx - v.x, dz = nz - v.z, d = hyp(dx, dz); if (d < rr + r) { nx = v.x + dx / d * (rr + r); nz = v.z + dz / d * (rr + r); } continue; }
    const f = fw(v.h), dx = nx - v.x, dz = nz - v.z, lf = dx * f[0] + dz * f[1], ll = dx * -f[1] + dz * f[0], hl = v.d.L / 2 + r, hw = v.d.W / 2 + r;
    if (Math.abs(lf) < hl && Math.abs(ll) < hw) { const pf = hl - Math.abs(lf), pl = hw - Math.abs(ll); if (pf < pl) { const s = Math.sign(lf); nx += f[0] * s * pf; nz += f[1] * s * pf; } else { const s = Math.sign(ll); nx += -f[1] * s * pl; nz += f[0] * s * pl; } }
  }
  if (G.mode === 'story' && !G.unlocked) { const Z = CENTER_ZONE; if (nx < Z.x0 || nx > Z.x1 || nz < Z.z0 || nz > Z.z1) { nx = cl(nx, Z.x0, Z.x1); nz = cl(nz, Z.z0, Z.z1); lockedMsg(); } }
  return [nx, nz];
}
let lockedT = 0; function lockedMsg() { if (G.T - lockedT > 4) { lockedT = G.T; notify('Zona bloqueada: completa la misión 3 para desbloquear todo el mapa.'); } }
// ---------------------------------------------------------------------
//  actualización
// ---------------------------------------------------------------------
const _cd = new THREE.Vector3(), _co = new THREE.Vector3(), _pp = new THREE.Vector3();
const PS = { mode: 'loco' };
function updatePlayer(dt) {
  player.hitCD -= dt; player.cd -= dt; player.recoil *= Math.exp(-dt * 14); player.swayX = (player.swayX || 0) * Math.exp(-dt * 6); player.swayY = (player.swayY || 0) * Math.exp(-dt * 6);
  if (keys.ArrowLeft) player.yaw += 2 * dt; if (keys.ArrowRight) player.yaw -= 2 * dt;
  if (keys.ArrowUp) player.pitch = cl(player.pitch + dt, -1.3, 1.3); if (keys.ArrowDown) player.pitch = cl(player.pitch - dt, -1.3, 1.3);
  if (keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown) player.lastMouse = G.T; // con las flechas la cámara del coche no se recoloca sola
  const H = player.H, R = H.root;
  if (player.dead) {
    player.deadT += dt;
    if (player.rag) { const r = player.rag; r.vy -= 14 * dt; player.x += r.vx * dt; player.z += r.vz * dt; player.y = Math.max(0, player.y + r.vy * dt); r.vx *= Math.exp(-dt * 2); r.vz *= Math.exp(-dt * 2); }
    R.position.set(player.x, Math.min(.13, player.deadT * .2) + (player.rag ? player.y : 0) + hAt(player.x, player.z), player.z); R.rotation.x = lerp(R.rotation.x, player.busted ? 0 : -PI / 2, .1); R.rotation.y = player.h;
    animHuman(H, { mode: player.busted ? 'loco' : 'dead', hands: player.busted, spd: 0 }, dt);
    if (player.deadT > 4.2) { UI.fade(.6, () => { R.rotation.x = 0; respawnPlayer(); }); player.deadT = -99; }
    return;
  }
  if (player.enter) { updateEnter(dt); return; }
  if (G.cut && !player.veh) { player.vx = player.vz = 0; R.position.set(player.x, player.y + hAt(player.x, player.z), player.z); R.rotation.y = player.h; animHuman(H, { mode: 'loco', spd: 0, ph: 0 }, dt); return; }
  if (player.sitB) {
    const b = player.sitB; if (keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD || keys.Space || player.firing) { player.sitB = null; player.x = b.x + Math.sin(b.rot) * .8; player.z = b.z + Math.cos(b.rot) * .8; }
    else { player.x = b.x + Math.sin(b.rot) * .12; player.z = b.z + Math.cos(b.rot) * .12; player.h = b.rot; player.y = 0; player.vx = player.vz = 0; R.position.set(player.x, hAt(player.x, player.z) + .12, player.z); R.rotation.y = b.rot; animHuman(H, { mode: 'sit', spd: 0 }, dt); if (!player.sitHeal || G.T > player.sitHeal) { player.sitHeal = G.T + 1; player.stamina = Math.min(1, player.stamina + .1); } return; }
  }
  const v = player.veh;
  if (G.cut && v) { for (const k in keys) keys[k] = false; }
  if (v) { driveVehicle(v, dt); return; }
  // ----- a pie -----
  const w = WBYID[player.wid];
  player.aiming = !!(player.aimHeld && !player.carry) || (player.camMode === 1 && player.firing && player.wcls && player.wcls < 3);
  const fp = player.camMode === 1;
  let ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), iz = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  if (UI.blocking()) ix = iz = 0;
  // ----- nadar (río, estanques y lagos) -----
  const swim = !G.inside && !player.chute && mGet(player.x, player.z) === M_WATER && player.y < .5;
  if (swim !== !!player.swim) { player.swim = swim; if (swim) { swimSplash(player.x, player.z, 1); if (player.crouch) player.crouch = false; } else swimSplash(player.x, player.z, .4); }
  if (swim) { player.aiming = false; player.firing = false; player.crouch = false; player.carry = null; }
  const sprint = keys.ShiftLeft && !player.aiming && !player.crouch && player.stamina > .05 && iz >= 0 && (ix || iz);
  const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw), mx = sy * iz - cy * ix, mz = cy * iz + sy * ix, ml = hyp(mx, mz);
  let tsp = ml ? (sprint ? 8.8 : player.crouch ? 1.6 : player.aiming ? 2.4 : (keys.AltLeft ? 1.7 : 4.9)) : 0;
  if (player.carry && player.carry.heavy) tsp = Math.min(tsp, 3);
  if (swim && ml) tsp = sprint ? 3.1 : 1.8; // a braza / a crol
  if (swim && ml && G.T - (player.swimFx || 0) > .45) { player.swimFx = G.T; swimSplash(player.x + Math.sin(player.h) * .6, player.z + Math.cos(player.h) * .6, sprint ? .5 : .25); }
  if (player.chute && ml) tsp = 7;
  player.stamina = cl(player.stamina + (sprint ? -dt * (swim ? .11 : .05) * (1 - (player.skills ? player.skills.stamina : 0) * .006) : dt * (swim ? .05 : .16)), 0, 1);
  const air = player.y > groundAt(player.x, player.z, player.y) + .08;
  const acc = player.chute ? 1.5 : swim ? 2.2 : air ? 2 : sprint ? 9 : 13;
  player.vx += ((ml ? mx / ml * tsp : 0) - player.vx) * Math.min(1, dt * acc); player.vz += ((ml ? mz / ml * tsp : 0) - player.vz) * Math.min(1, dt * acc);
  if (player.rag) { const r = player.rag; r.t -= dt; player.vx = r.vx; player.vz = r.vz; if (r.t <= 0) player.rag = null; r.vx *= Math.exp(-dt * 3); r.vz *= Math.exp(-dt * 3); }
  let [nx, nz] = resolvePlayer(player.x + player.vx * dt, player.z + player.vz * dt);
  player.x = nx; player.z = nz;
  if (player.rag && player.rag.vy) { player.vy = player.rag.vy; player.rag.vy = 0; }
  const g = groundAt(player.x, player.z, player.y); player.vy -= 14 * dt;
  if (player.chute) { player.vy = Math.max(player.vy, -4.3); const cm = player.chuteMesh; if (cm) { cm.rotation.z = -player.vx * .03; cm.rotation.x = player.vz * .0; } }
  player.y += player.vy * dt;
  if (player.y <= g && (player.chute || player.chuteReady)) { closeChute(); }
  if (player.y <= g && player.vy < -4) player.landT = cl(-player.vy / 14, .15, .5);
  if (player.y <= g) { if (player.vy < -11 && !swim) hurtPlayer((-player.vy - 11) * 9); else if (swim && player.vy < -6) swimSplash(player.x, player.z, 2); player.y = g; player.vy = 0; }
  // orientación
  const spd = hyp(player.vx, player.vz); let th = player.h;
  const combat = player.aiming || fp || (player.firing && player.wcls > 0) || G.T - (player.shotT || -9) < .8 || player.punchT > 0 || player.swingT > 0;
  if (combat) th = player.yaw; else if (spd > .3) th = Math.atan2(player.vx, player.vz);
  player.h += ad(player.h, th) * Math.min(1, dt * (player.aiming ? 20 : 11));
  // armas
  if (player.reloadT > 0) { player.reloadT -= dt; if (player.reloadT <= 0) { const t = Math.min(w.mag - (player.mag[w.id] || 0), player.ammo[w.id] || 0); player.mag[w.id] = (player.mag[w.id] || 0) + t; player.ammo[w.id] -= t; } }
  if (player.punchT > 0) { player.punchT -= dt; if (!player.hitDone && player.punchT < .17) { player.hitDone = true; meleeAttack(player, w); } }
  if (player.swingT > 0) { player.swingT -= dt; if (!player.hitDone && player.swingT < .3) { player.hitDone = true; if (w.thr) doThrow(); else meleeAttack(player, w); } }
  if (player.firing && !UI.blocking() && !player.carry) playerFire(w);
  player.fireT = Math.max(0, player.fireT - dt);
  // animación
  player.ph = (player.ph || 0) + spd * dt * TAU / cl(.9 + spd * .36, 1.4, 4.2); // zancada realista según velocidad
  if (spd > .5 && !air && !swim && Math.floor(player.ph / PI) !== player.lastStep) { player.lastStep = Math.floor(player.ph / PI); AU.step(spd > 4); }
  R.position.set(player.x, player.y + hAt(player.x, player.z), player.z); R.rotation.y = player.h; R.rotation.x = 0;
  const S = PS; S.mode = 'loco'; S.spd = spd; S.ph = player.ph; S.air = air; S.wclass = player.wcls; S.aim = player.aiming || (player.firing && player.wcls > 0 && player.wcls < 3) || G.T - (player.shotT || -9) < .5;
  S.pitch = player.pitch; S.yawOff = ad(player.h, player.yaw); S.punch = player.punchT; S.punchSide = player.punchSide; S.swing = player.swingT; S.fire = player.fireT;
  if (player.danceT > 0) { player.danceT -= dt; if (spd > .5) player.danceT = 0; } S.dance = player.danceT > 0 && spd < .5;
  S.phone = typeof PHONE !== 'undefined' && PHONE.open;
  { const tr = ad(player.prevH == null ? player.h : player.prevH, player.h) / Math.max(dt, 1e-3); player.prevH = player.h; player.turnR = lerp(player.turnR || 0, tr, Math.min(1, dt * 6)); S.turn = player.turnR; }
  player.landT = Math.max(0, (player.landT || 0) - dt); S.land = player.landT; S.tired = 1 - player.stamina;
  S.reload = player.reloadT > 0; S.crouch = player.crouch; S.carry = !!(player.carry && player.carry.box); S.bags = player.bags; S.hands = false; S.talk = false; S.phone = false; S.lookY = 0;
  if (player.wcls === 0 && player.aimHeld) S.aim = true;
  if (swim) { S.mode = 'swim'; S.air = false; S.aim = false; S.land = 0; S.run = sprint; }
  animHuman(H, S, dt);
  if (player.carry && player.carry.mesh) { H.b.chest.updateWorldMatrix(true, false); }
}
function playerFire(w) {
  if (player.cd > 0) return;
  if (w.melee) {
    if (player.wid === 'fists') { if (player.punchT <= 0) { player.punchT = .32; player.punchSide = !player.punchSide; player.hitDone = false; player.cd = w.rate; AU.swing(); } }
    else if (player.swingT <= 0) { player.swingT = .5; player.hitDone = false; player.cd = w.rate; AU.swing(); }
    if (!w.auto) player.firing = player.firing && mouseDown[0];
    return;
  }
  if (w.thr) { if (player.swingT <= 0 && player.ammo[w.id] > 0) { player.swingT = .6; player.hitDone = false; player.cd = 1; } return; }
  if (player.reloadT > 0) return;
  if ((player.mag[w.id] || 0) <= 0) { if ((player.ammo[w.id] || 0) > 0) startReload(); else { AU.empty(); player.cd = .4; notify('Sin munición'); } return; }
  player.mag[w.id]--; player.cd = w.rate; player.shotT = G.T; player.fireT = .08; player.recoil = 1;
  if (!w.auto) player.firing = false;
  // rayo desde la cámara (mira)
  cam.getWorldDirection(_cd); cam.getWorldPosition(_co);
  const t0 = player.camMode === 1 || G.inside ? .3 : Math.max(.3, _pp.set(player.x - _co.x, player.y + 1.4 + hAt(player.x, player.z) - _co.y, player.z - _co.z).dot(_cd) + .4);
  const spr = w.spr * (1 - Math.min(.4, (player.skills ? player.skills.shoot : 0) * .004)) * (player.aiming ? 1 : 2.2) * (hyp(player.vx, player.vz) > 2 ? 1.6 : 1) * (player.crouch ? .7 : 1);
  let mz;
  if (player.camMode === 1 && VM_W) { VM_W.updateWorldMatrix(true, false); mz = VM_W.localToWorld(_mz.copy(VM_W.userData.muzzle)); }
  else if (player.H.held) { player.H.held.updateWorldMatrix(true, false); mz = player.H.held.localToWorld(_mz.copy(player.H.held.userData.muzzle)); }
  else mz = _mz.set(player.x, player.y + 1.4 + hAt(player.x, player.z), player.z);
  fireBullets(player, w, _co.x + _cd.x * t0, _co.y + _cd.y * t0, _co.z + _cd.z * t0, _cd.x, _cd.y, _cd.z, spr, mz.clone());
  player.pitch += w.dmg * .0009 + (w.cls === 2 ? .006 : .003); player.yaw += rnd(-.003, .003) * (w.auto ? 2 : 1);
  if (player.mag[w.id] <= 0 && player.ammo[w.id] > 0) setTimeout(startReload, 250);
}
// paracaídas (saltar de un avión o helicóptero en vuelo)
function openChute() {
  player.chute = 1; player.vy = Math.max(player.vy, -9); AU.noise(.6, .3, 600, 'lowpass', 1);
  if (!player.chuteMesh) { const g = new THREE.Group(), cm = new THREE.MeshStandardMaterial({ color: 0xe3233a, roughness: .8, side: THREE.DoubleSide }), cm2 = new THREE.MeshStandardMaterial({ color: 0xffd23a, roughness: .8, side: THREE.DoubleSide });
    for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(4, 4, 6, i * TAU / 8, TAU / 8, 0, PI * .32), i % 2 ? cm : cm2); s.scale.y = .55; g.add(s); }
    const lm = new THREE.LineBasicMaterial({ color: 0x222222 }), pts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; pts.push(new THREE.Vector3(0, -4.6, 0), new THREE.Vector3(Math.cos(a) * 3.3, -.5, Math.sin(a) * 3.3)); }
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lm)); g.position.y = 6.4; player.chuteMesh = g; }
  player.H.root.add(player.chuteMesh); player.chuteMesh.visible = true;
}
function closeChute() { player.chute = 0; player.chuteReady = 0; if (player.chuteMesh) player.H.root.remove(player.chuteMesh); }
function doThrow() {
  const id = WBYID[player.wid] && WBYID[player.wid].thr ? player.wid : 'grenade';
  if (!(player.ammo[id] > 0)) return; player.ammo[id]--;
  cam.getWorldDirection(_cd); const h = player.H.b.hR.getWorldPosition(_pp);
  throwGrenade(player, h.x, h.y + .2, h.z, _cd.x, Math.max(.15, _cd.y + .25), _cd.z, 15, id === 'molotov');
}
function quickGrenade() { const prev = player.wid; selectWeapon('grenade'); player.swingT = .6; player.hitDone = false; setTimeout(() => { if (player.owned[prev]) selectWeapon(prev); }, 700); }
// ---------------------------------------------------------------------
//  conducción y vuelo
// ---------------------------------------------------------------------
const DIN = { t: 0, s: 0, hb: 0, up: 0, dn: 0, strafe: 0 };
function driveVehicle(v, dt) {
  const block = UI.blocking();
  DIN.t = block ? 0 : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0); DIN.s = block ? 0 : (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0); DIN.hb = !block && keys.Space ? 1 : 0;
  DIN.up = !block && keys.Space ? 1 : 0; DIN.dn = !block && (keys.ShiftLeft || keys.ControlLeft) ? 1 : 0; DIN.strafe = (keys.KeyE ? -1 : 0) + (keys.KeyQ ? 1 : 0); DIN.yaw = block ? 0 : (keys.KeyQ ? 1 : 0) - (keys.KeyE ? 1 : 0);
  const bk = !!(keys.ShiftLeft || keys.KeyB); if (bk && !player.boostKey && v.d.cls === 'car' && v.boosts > 0 && !(v.boostT > 0)) { v.boosts--; v.boostT = 3; AU.noise(1.2, .5, 900, 'bandpass', 1); AU.tone(180, 1, .15, 'sawtooth', 0, 2.5); FX.shake = .4; notify('🔥 ¡TURBO! Te quedan ' + v.boosts + '.'); } player.boostKey = bk;
  const d = v.d;
  if (d.cls === 'heli') heliPhysics(v, dt, DIN);
  else if (d.cls === 'plane') planePhysics(v, dt, DIN);
  else { carPhysics(v, dt, DIN); integrateVehicle(v, dt); }
  player.x = v.x; player.z = v.z; player.y = v.y;
  player.stats.driven += Math.abs(v.spd || 0) * dt;
  // claxon
  if (AU.ctx) { const hn = keys.KeyH && !d.air && !block; AU.horn.gain.setTargetAtTime(hn ? .07 : 0, AU.ctx.currentTime, .02); if (hn) for (const n of PEDS) if (!n.dead && n.role === 'civ' && hyp(n.x - v.x, n.z - v.z) < 12 && n.st === 'walk' && Math.random() < .02) say3D(n, pick(['¡Que ya voy!', '¡Tranquilo, hombre!', '¿Qué pitas?'])); }
  AU.engine(d.cls === 'car' ? (v.type === 'truck' || v.type === 'bus' ? 'truck' : 'car') : d.cls, v.rpm, Math.max(0, DIN.t), v.eng && v.hp > 0);
  if (AU.ctx) AU.skid.gain.setTargetAtTime(d.cls === 'car' && v.slip > 5 && v.onGround ? cl((v.slip - 5) / 10, 0, .12) : 0, AU.ctx.currentTime, .05);
  // pose al volante (IK de manos)
  const ok = wheelGripsW(v, _wg);
  animHuman(player.H, { mode: d.cls === 'car' || d.air ? 'seat' : d.cls === 'bike' ? 'bike' : 'moto', wheel: ok ? _wg : null, ph: v.P.crank ? v.P.crank.rotation.x : 0, seatY: .5 }, dt);
}
// ---------------------------------------------------------------------
//  cámara
// ---------------------------------------------------------------------
const _ct = new THREE.Vector3(), _cp = new THREE.Vector3(), _hw = new THREE.Vector3();
let camFov = 70;
function updateCamera(dt) {
  if (G.cut) return;
  const v = player.veh, fp = player.camMode === 1;
  { const hv = !(fp && !player.dead); if (player.H.headMesh) player.H.headMesh.visible = hv; if (player.H.faceMesh) player.H.faceMesh.visible = hv; if (player.H.skinHead) for (const o of player.H.skinHead) o.visible = hv && o.userData.hv !== false; }
  let fov = CFG.fov;
  if (v && G.T - player.lastMouse > 1.5 && !fp) { const tgt = v.d.cls === 'plane' ? v.h : (Math.abs(v.spd || 0) > 1 || v.d.air ? v.h + ((v.spd || 0) < -1 ? PI : 0) : player.yaw); player.yaw += ad(player.yaw, tgt) * Math.min(1, dt * 2.5); player.pitch += (-.12 - player.pitch) * Math.min(1, dt * 1.2); }
  if (fp && !player.dead) {
    player.H.b.head.updateWorldMatrix(true, false); player.H.b.head.getWorldPosition(_hw);
    const co = Math.cos(player.pitch), si = Math.sin(player.pitch);
    let yaw = player.yaw;
    if (v) { yaw = v.h + cl(ad(v.h, player.yaw), -1.9, 1.9); player.yaw = yaw; }
    const ex = _hw.x + Math.sin(yaw) * .1, ey = _hw.y + .12, ez = _hw.z + Math.cos(yaw) * .1;
    cam.position.set(ex, ey, ez); cam.lookAt(ex + Math.sin(yaw) * co, ey + si, ez + Math.cos(yaw) * co);
    if (v && (v.d.air)) { cam.rotateZ(v.d.cls === 'plane' ? -v.bank : -v.bank); }
    if (player.aiming && !v) { const w = WBYID[player.wid]; fov /= w.scope ? 5.5 * player.aimZoom : w.cls === 2 ? 1.5 : 1.25; }
    if (!v) fov /= Math.min(1.6, 1 / Math.min(1, player.zoom));
  } else {
    const aim = player.aiming && !v, w = WBYID[player.wid];
    let dist, height, side = 0;
    if (v) { dist = { car: 6.2, moto: 4.2, bike: 3.6, heli: 13, plane: 0 }[v.d.cls]; if (v.d.cls === 'car') dist = Math.max(5.8, v.d.L * 1.25); if (v.d.cls === 'plane') dist = v.d.L * 1.25 + 4; height = v.d.cls === 'car' ? Math.max(1.6, v.d.H * .9) : v.d.cls === 'plane' ? v.d.H * .8 + 1 : v.d.cls === 'heli' ? 3 : 1.6; }
    else { dist = aim ? 2.1 : 3.5; height = (player.crouch ? 1.05 : 1.55) + (aim ? .12 : 0); side = aim ? .72 : .25; }
    dist *= player.zoom;
    const px = v ? v.x : player.x, pz = v ? v.z : player.z, py = (v ? v.y : player.y) + height + hAt(px, pz) + (v && v.tun ? v.tun.dy : 0);
    const co = Math.cos(player.pitch), si = Math.sin(player.pitch), fx = Math.sin(player.yaw) * co, fz = Math.cos(player.yaw) * co, rx = -Math.cos(player.yaw), rz = Math.sin(player.yaw);
    _ct.set(px + rx * side, py, pz + rz * side);
    // colisión de cámara
    let dd = dist;
    const bx = -fx, by = -si, bz = -fz;
    if (G.inside) { const I = G.inside.I; for (let t = .3; t < dist; t += .2) { const x = _ct.x + bx * t, z = _ct.z + bz * t, y = _ct.y + by * t; if (Math.abs(x - I.ox) > I.W / 2 - .2 || Math.abs(z - I.oz) > I.D / 2 - .2 || y > I.H - .15 || y < .2 || (I.walls && I.walls.some(b => Math.abs(x - b.x) < b.hw && Math.abs(z - b.z) < b.hd))) { dd = t - .15; break; } } }
    else if (v && v.tun) dd = tunCamDist(v, _ct, bx, by, bz, dist);
    else { const r = bRay(_ct.x, _ct.y, _ct.z, bx, by, bz, dist + .3); if (r.t < dd + .3) dd = Math.max(.4, r.t - .3); }
    { const cx = _ct.x + bx * dd, cz = _ct.z + bz * dd; cam.position.set(cx, v && v.tun ? _ct.y + by * dd : Math.max(_ct.y + by * dd, hAt(cx, cz) + .3), cz); }
    cam.lookAt(_ct.x + fx * 10, _ct.y + si * 10 - (v ? .3 : 0), _ct.z + fz * 10);
    if (aim) fov /= w.scope ? 5.5 * player.aimZoom : 1.3;
    if (v) fov += cl(Math.abs(v.spd || 0) * .2, 0, 16);
    else { const ps = hyp(player.vx, player.vz); if (ps > 5.5) fov += (ps - 5.5) * 1.6; }
  }
  // sacudida
  const sh = FX.shake * .12 + (v ? Math.min(.02, Math.abs(v.spd || 0) * .0004) : 0);
  if (sh > .001) { cam.position.x += rnd(-sh, sh); cam.position.y += rnd(-sh, sh); }
  camFov += (fov - camFov) * Math.min(1, dt * 10);
  cam.fov = camFov; cam.updateProjectionMatrix();
}

// salpicadura y chapoteo al nadar
function swimSplash(x, z, k) {
  const y = GY(x, z) + .1;
  for (let i = 0; i < 6 + k * 10; i++) PFX.emit(x + rnd(-.4, .4), y, z + rnd(-.4, .4), rnd(-1.4, 1.4) * k, rnd(1.2, 3.2) * Math.min(1.4, .6 + k * .5), rnd(-1.4, 1.4) * k, rnd(.12, .3), .1, .08, .82, .9, .96, .75, 9.8, .6);
  if (AU.ctx) AU.noise(.25 + k * .15, Math.min(.5, .08 + k * .12), 900 + Math.random() * 500, 'bandpass', 1.2);
}
