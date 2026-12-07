// =====================================================================
//  main.js — arranque, carga, menú con ciudad viva de fondo,
//  inicio de partida (historia / sandbox / cargar) y bucle principal
// =====================================================================
let lastT = 0, booted = false, menuCamT = 0, fleetDone = false, errShown = false;
async function boot() {
  const tip = $('ldTip'); let ti = 0; tip.textContent = TIPS[0]; const tipInt = setInterval(() => { ti = (ti + 1) % TIPS.length; tip.textContent = TIPS[ti]; }, 3500);
  const prog = (p, t) => { $('ldBar').firstChild.style.width = Math.round(p * 100) + '%'; $('ldTxt').textContent = t; };
  try {
    const skinP = loadSkins().catch(() => false);
    await generateMap(prog);
    prog(.94, 'Preparando interiores, tiendas y personajes…'); await new Promise(r => setTimeout(r, 0));
    prog(.96, 'Cargando personajes 3D…'); await Promise.race([skinP, new Promise(r => setTimeout(r, 45000))]);
    // si los personajes 3D llegan tarde, se ponen igualmente al jugador y a la gente que ya está en la calle
    if (!SKIN.ok) skinP.then(ok => { if (ok) skinsArrived(); });
    buildInteriors(); initInteriorLights(); initLampLights(); FX.init(); weatherInit(); natureInit(); propsBuild();
    applyQuality();
    initPlayer(DEFAULT_LOOK);
    const P = PLACES.house || { x: -700, z: -650 };
    player.x = P.x; player.z = P.z; player.H.root.visible = false;
    G.hour = 19.4; skyUpdate(0); updateEnv(true);
    spawnAirportFleet();
    prog(1, '¡Listo!');
  } catch (e) { console.error(e); $('ldTxt').textContent = 'Error al generar el mapa: ' + e.message; clearInterval(tipInt); return; }
  clearInterval(tipInt);
  setTimeout(() => { $('loading').style.opacity = 0; $('loading').style.transition = 'opacity .8s'; setTimeout(() => $('loading').classList.add('hidden'), 800); }, 200);
  booted = true; G.state = 'menu';
  const bootSlot = store.get('ms_boot', 0); store.del('ms_boot');
  if (bootSlot && readSlot(bootSlot)) { startGame(readSlot(bootSlot), bootSlot); }
  else showMenu(false);
  requestAnimationFrame(loop);
}
function spawnAirportFleet() {
  if (fleetDone) return; fleetDone = true;
  const keep = v => { v.keep = 1; return v; };
  keep(spawnVehicle('cessna', 7290, -5160, PI, { parked: 1 })); keep(spawnVehicle('cessna', 7330, -5160, PI, { parked: 1, col: 0x0b4ea2 }));
  keep(spawnVehicle('jet', 7380, -5200, PI, { parked: 1, col: 0x111111 }));
  for (let k = 0; k < 3; k++) keep(spawnVehicle('airliner', AIRPORT.term.x + 115, AIRPORT.term.z0 + 160 + k * 260, -PI / 2, { parked: 1, col: [0xc8102e, 0x0b4ea2, 0xf2a900][k] }));
  for (const [x, z] of PLACES.helipads.slice(0, 2)) keep(spawnVehicle('heli', x, z, PI, { parked: 1 }));
  keep(spawnVehicle('sport', 6900, -5000, PI, { parked: 1, col: 0xf2a900 }));
  spawnMilitaryFleet();
}
function spawnSandboxGarage() {
  const H = PLACES.house; if (!H) return; const f = [Math.sin(H.ch), Math.cos(H.ch)], c = H.curb;
  const list = [['sport', 0xd9232d], ['muscle', 0x111111], ['moto', 0xf1c40f], ['bike', 0x2a6cb0], ['suv', 0xf2f2f2], ['scooter', 0x27ae60]];
  list.forEach(([t, col], i) => { const v = spawnVehicle(t, c[0] + f[0] * (10 + i * 6.5), c[1] + f[1] * (10 + i * 6.5), H.side > 0 ? H.ch : H.ch + PI, { parked: 1, col }); v.keep = 1; });
}
function startGame(data, slot, mode) {
  AU.init(); AU.music(false);
  $('menu').classList.add('hidden'); UI.modal = null; G.slot = slot || 1; store.set('ms_last', G.slot);
  // limpiar población del menú
  for (let i = PEDS.length - 1; i >= 0; i--) if (!PEDS[i].seated) removeNPC(PEDS[i]);
  for (let i = VEHS.length - 1; i >= 0; i--) if (!VEHS[i].keep) removeVehicle(VEHS[i]);
  STORY.done = []; STORY.next = 1; setWeather("clear", true); player.skills = null; player.garage = []; player.props = {}; player.pisos = {}; player.rel = { people: {}, partner: null }; player.shares = {}; player.friends = {}; player.turf = {}; player.ach = {}; player.cnt = {}; player.decimos = []; player.radar = 0; player.puntos = 12; player.sinCarnet = 0; player.phoneSkin = 0; player.buds = 0; player.hunger = .2; player.fatigue = .1; if (LIFE.job) endJob(); lifeInit();
  if (data && data.p) { if (data.p.skills) player.skills = Object.assign(player.skills, data.p.skills); player.garage = (data.p.garage || []).slice(); player.props = Object.assign({}, data.p.props || {}); player.pisos = data.p.pisos ? JSON.parse(JSON.stringify(data.p.pisos)) : {}; player.rel = data.p.rel ? JSON.parse(JSON.stringify(data.p.rel)) : { people: {}, partner: null }; player.shares = Object.assign({}, data.p.shares || {}); player.friends = Object.assign({}, data.p.friends || {}); player.turf = Object.assign({}, data.p.turf || {}); player.ach = Object.assign({}, data.p.ach || {}); player.cnt = Object.assign({}, data.p.cnt || {}); player.decimos = (data.p.decimos || []).slice(); player.radar = data.p.radar || 0; player.puntos = data.p.puntos == null ? 12 : data.p.puntos; player.sinCarnet = player.puntos <= 0 ? 1 : 0; player.phoneSkin = data.p.phoneSkin || 0; player.buds = data.p.buds || 0; setTimeout(() => typeof phoneSkin === 'function' && phoneSkin(), 0); if (data.p.hunger != null) { player.hunger = data.p.hunger; player.fatigue = data.p.fatigue; } }
  Object.assign(player, { hp: 100, armor: 0, cash: 0, bank: 0, exp: 0, level: 1, owned: { fists: 1 }, ammo: {}, mag: {}, wid: 'fists', wcls: 0, dead: false, veh: null, enter: null, carry: null, bags: false, stats: { kills: 0, robberies: 0, driven: 0 }, pitch: -.1, camMode: 3, zoom: 1 });
  let look = DEFAULT_LOOK;
  if (data) {
    G.mode = data.mode; G.diff = data.diff == null ? 1 : data.diff; G.unlocked = data.mode === 'sandbox' || !!data.unlocked; G.hour = data.hour || 10; G.playTime = data.playTime || 0; setWeather(data.wx || 'clear', true);
    STORY.next = data.story.next; STORY.done = data.story.done.slice();
    if (!data.v || data.v < 3) { const m = { 5: 6, 6: 7, 99: 8 }; STORY.next = m[STORY.next] || STORY.next; STORY.done = STORY.done.map(i => i >= 5 ? i + 1 : i); }
    const p = data.p; Object.assign(player, { x: p.x, z: p.z, h: p.h || 0, cash: p.cash | 0, bank: p.bank | 0, exp: p.exp | 0, level: p.level || 1, hp: p.hp || 100, armor: p.armor || 0, owned: Object.assign({ fists: 1 }, p.owned), ammo: Object.assign({}, p.ammo), mag: Object.assign({}, p.mag), stats: Object.assign({ kills: 0, robberies: 0, driven: 0 }, p.stats) });
    look = Object.assign({}, DEFAULT_LOOK, p.look);
    initPlayer(look); selectWeapon(p.owned && p.owned[p.wid] ? p.wid : 'fists');
    if (bAt(player.x, player.z, .3) >= 0 && PLACES.house) { player.x = PLACES.house.x; player.z = PLACES.house.z; }
    if (G.mode === 'sandbox') spawnSandboxGarage();
  } else {
    G.mode = mode || 'story'; G.unlocked = G.mode === 'sandbox'; G.playTime = 0;
    initPlayer(look);
    const H = PLACES.house;
    if (G.mode === 'sandbox') {
      G.hour = 11; player.cash = 10000; player.bank = 5000;
      const [px, pz] = LL(40.4233, -3.7119); player.x = px; player.z = pz + 14; player.h = 0;
      for (const [id, a] of [['pistol', 90], ['bat', 0], ['shotgun', 32], ['smg', 128], ['m4', 120], ['grenade', 5], ['revolver', 36], ['mp5', 120], ['spas', 40], ['rpg', 6], ['molotov', 5], ['machete', 0]]) giveWeapon(id, a);
      selectWeapon('pistol'); spawnSandboxGarage();
    } else {
      G.hour = 9.4; player.cash = 120; player.x = H.x; player.z = H.z;
    }
  }
  player.yaw = player.h; player.H.root.visible = true; player.y = 0; player.vx = player.vz = 0;
  clearWanted(); G.forceWanted = 0;
  $('hud').classList.remove('hidden');
  G.state = 'play'; lockPointer(); UI.weapon();
  chunkT = 0; skyUpdate(0); updateEnv(true);
  if (G.mode === 'story' && !data) startMission(1);
  else { UI.banner(G.mode === 'story' ? 'MADRID STORIES' : 'SANDBOX', G.mode === 'story' ? (currentGiver() ? 'Siguiente misión: ' + currentGiver().title : 'Juego libre') : 'Madrid entero es tuyo', '#ffd23a', 3.5); }
  notify('Pulsa <b>Esc</b> para pausar · <b>M</b> mapa · <b>6</b>/<b>7</b> cámara 1ª/3ª persona');
}
// ---------------------------------------------------------------------
//  bucle
// ---------------------------------------------------------------------
function menuCamera(dt) {
  menuCamT += dt * .03;
  const pts = [LL(40.4233, -3.7119), LL(40.4202, -3.7050), LL(40.4190, -3.6960), LL(40.4193, -3.6931), LL(40.4169, -3.7035)];
  const i = Math.floor(menuCamT) % pts.length, j = (i + 1) % pts.length, f = smooth(0, 1, menuCamT % 1);
  const x = lerp(pts[i][0], pts[j][0], f), z = lerp(pts[i][1], pts[j][1], f);
  player.x = x; player.z = z;
  const a = menuCamT * 1.3;
  const hg0 = hAt(x, z); cam.position.set(x + Math.cos(a) * 110, 70 + hg0 + Math.sin(menuCamT * 2) * 15, z + Math.sin(a) * 110); cam.lookAt(x, 12 + hg0, z); cam.fov = 55; cam.updateProjectionMatrix();
}
function simulateWorld(dt, playing) {
  if (playing) updatePlayer(dt);
  updateTraffic(dt);
  updatePolice(dt);
  updateVehicles(dt);
  vehicleContacts(dt);
  for (let i = PEDS.length - 1; i >= 0; i--) { const n = PEDS[i]; if (!n) continue; if (n.inside && (!G.inside || n.inside !== G.inside.shop)) continue; if (!n.inside && G.inside && !n.story) continue; updateNPC(n, dt); }
  updateProjectiles(dt); updatePickups(dt);
  populationTick(dt);
  for (const a of ATMS) if (a.broken && G.T > a.resetT) { a.broken = 0; a.hp = 80; a.ms.scr.material.emissive.setHex(0x2a7aff); }
}
function update(dt) {
  G.T += dt;
  if (G.state === 'menu') { G.hour = (G.hour + dt * 24 / (6 * 60)) % 24; if (G.hour < 18.5 || G.hour > 21.5) G.hour = 18.5; simulateWorld(dt, false); menuCamera(dt); }
  else if (G.state === 'play') {
    G.playTime += dt; G.hour = (G.hour + dt * 24 / (CFG.dayLen * 60)) % 24;
    simulateWorld(dt, true);
    updateMission(dt);
    updateCamera(dt); updateViewModel(dt);
    if (G.forceWanted && G.wanted < G.forceWanted) setWanted(G.forceWanted);
  }
  weatherUpdate(dt); grassUpdate(dt); if (G.state === 'play') { militaryUpdate(dt); raceUpdate(dt); dialogUpdate(dt); rideUpdate(dt); lifeUpdate(dt); radioUpdate(dt); extraUpdate(dt); fiestaUpdate(dt); shopsUpdate(dt); aiUpdate(dt); realUpdate(dt); taconUpdate(dt); controlsUpdate(); } skyUpdate(dt); updateEnv(false); updateLampLights(dt); updateTrafficLights(dt); updateChunks(dt); updateWorldFX(dt);
  FX.update(dt);
  AU.ambient(SKY.day, !!G.inside, player.veh ? Math.abs(player.veh.spd || 0) : 0);
  if (G.state === 'play' || G.state === 'pause') UI.update(dt);
}
function loop(t) {
  const dt = Math.min(.05, (t - lastT) / 1000 || .016); lastT = t;
  try { if (G.state !== 'pause') update(dt); else { UI.update(0); } }
  catch (e) { console.error(e); if (!errShown) { errShown = true; notify('⚠ Error: ' + e.message, 8); } }
  POST.render(dt);
  requestAnimationFrame(loop);
}
// audio en el primer gesto
addEventListener('pointerdown', () => { AU.init(); if (G.state === 'menu') AU.music(true); }, { once: false });
// reanudar ratón
CANVAS.addEventListener('click', () => { if (G.state === 'play' && !UI.modal) lockPointer(); });
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== CANVAS && G.state === 'play' && !UI.modal && !G.cut && booted) { /* el usuario pulsó Esc del navegador */ UI.pause(true); } });
boot();
