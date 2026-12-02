// =====================================================================
//  life.js — VIDA EN MADRID:
//  · Taller de tuneo (pintura, llantas, motor, turbo, suspensión, blindaje)
//  · Garaje en casa: guarda hasta 4 coches con sus mejoras (se guardan)
//  · Propiedades que se compran y dan dinero cada día de juego
//  · Eventos aleatorios en la calle (tirones, atracos, accidentes, manifas)
//  · Trabajos: rider de comida a domicilio y taxista
//  · Habilidades que suben con el uso (conducción, puntería, aguante, vuelo)
//  · Bolsa de Madrid, red social «Chirp», abogado y modo foto
// =====================================================================
const LIFE = { events: [], evT: 40, job: null, day: null, stocks: null, feed: [], photo: false };
function lifeInit() {
  player.skills = player.skills || { drive: 0, shoot: 0, stamina: 0, fly: 0 };
  player.garage = player.garage || []; player.props = player.props || {}; player.shares = player.shares || {};
  if (!LIFE.stocks) LIFE.stocks = [['TCM', 'Taxis Castizos', 18], ['MRC', 'Mercacentro', 42], ['BCZ', 'Banco Castizo', 31], ['EDF', 'Edificaciones Norte', 12], ['KFM', 'Kultura Media', 7], ['ARM', 'Armas Ibéricas', 55]].map(([s, n, p]) => ({ s, n, p, h: [p] }));
}
// ---------------------------------------------------------------------
//  TALLER DE TUNEO
// ---------------------------------------------------------------------
const TUNE_COLS = [0xd9232d, 0x111111, 0xf2f2f2, 0x1b4ea0, 0xf2c21a, 0x2f8a3a, 0x7a2a8a, 0xff7a1a, 0x8a8f96, 0x0e2a4a, 0x5a3a20, 0xf4a6c0];
function vehRepairFull(v) { v.hp = v.maxHp; v.flat = 0; v.fire = 0; v.headBroken = v.tailBroken = 0; v.pull = 0; v.dents = [];
  v.mesh.traverse(o => { if (o.isMesh && o.userData.orig) { o.geometry.attributes.position.array.set(o.userData.orig); o.geometry.attributes.position.needsUpdate = true; if (o.userData.origN && o.geometry.attributes.normal) { o.geometry.attributes.normal.array.set(o.userData.origN); o.geometry.attributes.normal.needsUpdate = true; } } if (o.isMesh && o.userData.cracked) { o.material = VM.glass; o.userData.cracked = 0; } if (o.isMesh && o.userData.gone) { o.visible = true; o.userData.gone = 0; } }); }
function vehApplyUp(v) {
  const u = v.up || (v.up = {}); const d = v.d;
  if (u.col != null && v.P.mats.paint) v.P.mats.paint.color.setHex(u.col);
  if (u.rim != null) for (const w of v.P.wheels) w.spin.traverse(o => { if (o.isMesh && o.material === VM.rim) { o.material = stdMat(u.rim, .3, .9); } });
  if (u.eng && !v.d0) { v.d0 = d; v.d = Object.assign({}, d, { pow: d.pow * (1 + u.eng * .18), vmax: d.vmax * (1 + u.eng * .1) }); }
  if (u.turbo) v.boosts = Math.max(v.boosts || 0, 3);
  if (u.susp && v.P.body) { v.P.body.position.y = -.06; for (const w of v.P.wheels) w.g.position.y = d.wr - .02; }
  if (u.armor) { v.armored = 1; if (!v.armorHp) { v.armorHp = 1; v.maxHp *= 1.8; v.hp = v.maxHp; } }
  if (u.tires) v.bulletTires = 1;
}
function tuneMenu(v) {
  if (!v || v.d.cls === 'heli' || v.d.cls === 'plane') { notify('Trae un coche o una moto al taller.'); return; }
  const u = v.up || (v.up = {}), disc = player.props && player.props.taller ? .5 : 1;
  const items = [['🔧', 'Reparación completa', 'Chapa, motor, cristales y faros', 300, () => { vehRepairFull(v); if (G.wanted && G.wanted < 3) clearWanted(); }],
    ['⚙️', 'Motor nivel ' + Math.min(3, (u.eng || 0) + 1), 'Más potencia y velocidad punta', 2500 * ((u.eng || 0) + 1), (u.eng || 0) >= 3 ? null : () => { u.eng = (u.eng || 0) + 1; if (v.d0) v.d = v.d0, v.d0 = null; }],
    ['🔥', 'Turbo · nitro', '3 acelerones con Shift (se recargan aquí)', 1800, () => { u.turbo = 1; v.boosts = 3; }],
    ['⬇️', 'Suspensión deportiva', 'Más baja y con más agarre', 600, u.susp ? null : () => { u.susp = 1; }],
    ['🛡️', 'Blindaje', 'Resiste mucho más (+80 % de vida)', 5000, u.armor ? null : () => { u.armor = 1; }],
    ['🛞', 'Neumáticos antipinchazos', 'Los pinchos y disparos no los revientan', 800, u.tires ? null : () => { u.tires = 1; }],
    ...TUNE_COLS.map(c => ['🎨', 'Pintura <span style="display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:middle;background:#' + c.toString(16).padStart(6, '0') + '"></span>', 'Pintura metalizada', 200, () => { u.col = c; }]),
    ...[0xc8ccd0, 0x111111, 0xd8a93e, 0xd9232d].map(c => ['🔘', 'Llantas <span style="display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:middle;background:#' + c.toString(16).padStart(6, '0') + '"></span>', 'Color de llantas', 150, () => { u.rim = c; }])];
  const p = UI.openPanel('tune', `<header><h3>🔧 TALLER</h3><span>${player.cash.toLocaleString('es-ES')} €</span></header><div class="list">${items.map((it, i) => `<div class="row ${it[4] ? '' : 'dis'}" data-i="${i}"><span class="ic">${it[0]}</span><span class="nm">${it[1]}<small>${it[2]}</small></span><span class="pr">${it[4] ? Math.round(it[3] * disc).toLocaleString('es-ES') + ' €' : '✔'}</span></div>`).join('')}</div><footer><span>${v.d.n}${disc < 1 ? ' · −50 % (el taller es tuyo)' : ''}</span><span>Esc cerrar</span></footer>`);
  p.querySelectorAll('[data-i]').forEach(r => r.onclick = () => { const it = items[+r.dataset.i]; if (!it[4]) return; const cost = Math.round(it[3] * disc); if (player.cash < cost) { UI.toast('No tienes suficiente dinero'); return; } addMoney(-cost); it[4](); vehApplyUp(v); AU.cash(); UI.toast('✔ ' + it[1].replace(/<[^>]+>/g, '').trim()); tuneMenu(v); });
}
// ---------------------------------------------------------------------
//  GARAJE (en casa)
// ---------------------------------------------------------------------
function garagePoint() { const H = PLACES.house; if (!H || !H.curb) return null; const f = [Math.sin(H.ch), Math.cos(H.ch)]; return { x: H.curb[0] - f[0] * 8, z: H.curb[1] - f[1] * 8, h: H.side > 0 ? H.ch : H.ch + PI }; }
function garageMenu() {
  const g = garagePoint(); if (!g) return; const v = player.lastVeh && !player.lastVeh.dead && hyp(player.lastVeh.x - g.x, player.lastVeh.z - g.z) < 14 ? player.lastVeh : null;
  const rows = player.garage.map((c, i) => `<div class="row" data-o="${i}"><span class="ic">🚗</span><span class="nm">${VDEF[c.type] ? VDEF[c.type].n : c.type}<small>${c.up && Object.keys(c.up).length ? 'Tuneado' : 'De serie'}</small></span><span class="pr">Sacar</span></div>`).join('');
  const p = UI.openPanel('garage', `<header><h3>🅿️ GARAJE</h3><span>${player.garage.length}/4</span></header><div class="list">${v && !v.police && !v.d.air ? `<div class="row" data-s="1"><span class="ic">💾</span><span class="nm">Guardar ${v.d.n}<small>Se queda aquí aunque cierres el juego</small></span><span class="pr">${player.garage.length >= 4 ? 'Lleno' : 'Guardar'}</span></div>` : '<div class="row dis"><span class="ic">ℹ️</span><span class="nm">Aparca un coche cerca para guardarlo</span></div>'}${rows}</div><footer><span>Esc cerrar</span></footer>`);
  p.querySelectorAll('[data-s]').forEach(r => r.onclick = () => { if (player.garage.length >= 4) return; player.garage.push({ type: v.type, col: v.P.mats.paint ? v.P.mats.paint.color.getHex() : null, up: Object.assign({}, v.up || {}) }); removeVehicle(v); UI.close(); G.state = 'play'; notify('🅿️ Coche guardado en el garaje.'); });
  p.querySelectorAll('[data-o]').forEach(r => r.onclick = () => { const c = player.garage.splice(+r.dataset.o, 1)[0]; const nv = spawnVehicle(c.type, g.x, g.z, g.h, { parked: 1, col: c.col }); nv.keep = 1; nv.up = c.up || {}; vehApplyUp(nv); player.lastVeh = nv; UI.close(); G.state = 'play'; notify('🚗 Tu ' + nv.d.n + ' te espera en la puerta.'); });
}
// ---------------------------------------------------------------------
//  PROPIEDADES
// ---------------------------------------------------------------------
const PROPS = [
  { id: 'quiosco', n: 'Quiosco de prensa en Sol', ll: [40.4171, -3.7041], price: 9000, inc: 180, ic: '📰' },
  { id: 'bar', n: 'Bar «El Castizo» (La Latina)', ll: [40.4116, -3.7086], price: 48000, inc: 950, ic: '🍺' },
  { id: 'taller', n: 'Taller mecánico (Lavapiés)', ll: [40.4080, -3.7000], price: 32000, inc: 600, ic: '🔧', perk: 'Tuneo a mitad de precio' },
  { id: 'disco', n: 'Discoteca en Chueca', ll: [40.4226, -3.6978], price: 95000, inc: 1900, ic: '🪩' },
  { id: 'atico', n: 'Ático en Chamberí', ll: [40.4330, -3.7020], price: 140000, inc: 0, ic: '🏙️', perk: 'Piso franco: duermes y guardas partida' },
  { id: 'gimnasio', n: 'Gimnasio en Salamanca', ll: [40.4262, -3.6790], price: 60000, inc: 1100, ic: '🏋️', perk: 'Entrenar: +aguante' },
];
function propsBuild() { const gp = garagePoint(); if (gp) DOORS.push({ kind: 'garage', x: gp.x, z: gp.z, r: 5 }); for (const P of PROPS) { const [x, z] = LL(...P.ll), [wx, wz] = walkPoint(x, z); P.x = wx; P.z = wz; DOORS.push({ kind: 'prop', prop: P, x: wx, z: wz, r: 2.6 }); } }
function propMenu(P) {
  const own = !!player.props[P.id];
  const p = UI.openPanel('prop', `<header><h3>${P.ic} ${P.n}</h3><span>${own ? 'TUYO' : P.price.toLocaleString('es-ES') + ' €'}</span></header><div class="list">
    <div class="row dis"><span class="ic">💶</span><span class="nm">Ingresos: ${P.inc ? P.inc.toLocaleString('es-ES') + ' € al día' : 'no genera dinero'}<small>${P.perk || 'Se ingresa en el banco cada día de juego'}</small></span></div>
    ${own ? (P.id === 'atico' ? '<div class="row" data-a="sleep"><span class="ic">🛏️</span><span class="nm">Dormir y guardar partida</span></div>' : '') + (P.id === 'gimnasio' ? '<div class="row" data-a="gym"><span class="ic">🏋️</span><span class="nm">Entrenar (1 hora, +aguante)</span><span class="pr">20 €</span></div>' : '') : `<div class="row" data-a="buy"><span class="ic">✍️</span><span class="nm">Comprar (en efectivo o desde el banco)</span><span class="pr">${P.price.toLocaleString('es-ES')} €</span></div>`}
  </div><footer><span>Esc cerrar</span></footer>`);
  p.querySelectorAll('[data-a]').forEach(r => r.onclick = () => { const a = r.dataset.a;
    if (a === 'buy') { const total = player.cash + player.bank; if (total < P.price) { UI.toast('No te llega el dinero'); return; } const fromCash = Math.min(player.cash, P.price); addMoney(-fromCash); player.bank -= P.price - fromCash; player.props[P.id] = 1; AU.cash(); UI.close(); G.state = 'play'; UI.banner && UI.banner('PROPIEDAD COMPRADA', P.n); chirp('@Francisco_G ha comprado ' + P.n + '. Ojo, que el chaval va en serio 👀'); }
    if (a === 'sleep') { UI.close(); G.hour = 8; player.hp = 100; saveSlot(G.slot || 1); notify('🛏️ Has dormido. Partida guardada.'); }
    if (a === 'gym') { if (player.cash < 20) return; addMoney(-20); UI.close(); G.state = 'play'; UI.fade(.4, () => { G.hour = (G.hour + 1) % 24; player.skills.stamina = Math.min(100, player.skills.stamina + 6); UI.toast('🏋️ Aguante +6 (' + Math.round(player.skills.stamina) + '/100)'); }); } });
}
function propsDaily() {
  const day = Math.floor(G.playTime / (CFG.dayLen * 60)); if (LIFE.day == null) { LIFE.day = day; return; } if (day === LIFE.day) return; LIFE.day = day;
  let tot = 0; for (const P of PROPS) if (player.props[P.id]) tot += P.inc; if (tot) { player.bank += tot; notify('💼 Tus negocios han generado <b>' + tot.toLocaleString('es-ES') + ' €</b> (ingresados en el banco).'); AU.cash(); }
}
// ---------------------------------------------------------------------
//  EVENTOS ALEATORIOS EN LA CALLE
// ---------------------------------------------------------------------
function streetEvent() {
  if (G.inside || MISSION.active || G.wanted || RACE.on || LIFE.job) return;
  const ref = player.veh || player; if (player.veh && hyp(player.veh.vx, player.veh.vz) > 12) return;
  const sp = (r0, r1) => { for (let k = 0; k < 20; k++) { const a = rnd(0, TAU), r = rnd(r0, r1), x = ref.x + Math.cos(a) * r, z = ref.z + Math.sin(a) * r; if (mGet(x, z) === M_WALK && bAt(x, z, .6) < 0) return [x, z]; } return null; };
  const kind = pick(['tiron', 'tiron', 'atraco', 'accidente', 'manifa']);
  if (kind === 'tiron') { const p = sp(18, 35); if (!p) return; const vic = spawnNPC(randomLook(1), p[0], p[1], 0, 'civ'), th = spawnNPC(randomLook(0, 'gang'), p[0] + 1.5, p[1], 0, 'civ', { name: 'Carterista' });
    th.hp = 40; th.keep = 1; th.thief = 1; panicNPC(th, player.x, player.z); say3D(vic, pick(['¡Al ladrón! ¡Mi bolso!', '¡Socorro, que me roban!', '¡Que alguien pare a ese tío!'])); vic.st = 'idle'; vic.t = 8;
    LIFE.events.push({ kind, th, vic, t: 60 }); notify('🎲 ¡Un carterista le ha robado el bolso a una señora! Atrápalo.'); }
  if (kind === 'atraco') { const a = ATMS.find(a => !a.broken && hyp(a.x - ref.x, a.z - ref.z) < 160 && hyp(a.x - ref.x, a.z - ref.z) > 25); if (!a) return; const r = spawnNPC(randomLook(0, 'gang'), a.x + 1, a.z + 1, 0, 'gang', { name: 'Atracador' }); giveNPCWeapon(r, 'pistol'); r.keep = 1; r.hostile = true; r.st = 'engage'; r.hp = 70;
    for (const n of PEDS) if (n.role === 'civ' && hyp(n.x - a.x, n.z - a.z) < 30) panicNPC(n, a.x, a.z); LIFE.events.push({ kind, th: r, t: 90 }); notify('🎲 Están atracando un cajero cerca. Puedes intervenir.'); }
  if (kind === 'accidente') { const ne = nearestEdge(ref.x + rnd(-80, 80), ref.z + rnd(-80, 80), e => e.type !== 'hw' && e.type !== 'ring'); if (!ne || hyp(ne.x - ref.x, ne.z - ref.z) < 30) return; const h = Math.atan2(ne.e.ux, ne.e.uz);
    const a = spawnVehicle(pick(['sedan', 'compact', 'city', 'taxi']), ne.x, ne.z, h + .4, { parked: 1 }), b = spawnVehicle(pick(['suv', 'van', 'wagon']), ne.x + Math.sin(h) * 4.6, ne.z + Math.cos(h) * 4.6, h + PI - .3, { parked: 1 });
    for (const v of [a, b]) { v.hazard = 1; v.hp = v.maxHp * .25; v.keep = 1; v.evT = 120; } vehDeform(a, (a.x + b.x) / 2, (a.z + b.z) / 2, 22); vehDeform(b, (a.x + b.x) / 2, (a.z + b.z) / 2, 22);
    const d1 = spawnNPC(randomLook(0), a.x + 2.5, a.z, 0, 'civ'), d2 = spawnNPC(randomLook(1), b.x + 2.5, b.z, 0, 'civ'); for (const n of [d1, d2]) { n.st = 'idle'; n.t = 40; n.act = 'talk'; }
    setTimeout(() => say3D(d1, '¡Pero tú dónde miras, hombre!'), 1500); setTimeout(() => say3D(d2, '¡Te has saltado el semáforo, listo!'), 4200); setTimeout(() => say3D(d1, 'Ya, ya... llama al seguro.'), 7000);
    LIFE.events.push({ kind, cars: [a, b], t: 120 }); chirp('Accidente en ' + placeName(ne.x, ne.z) + '. Mucho cuidado, que hay retenciones 🚗💥🚗'); }
  if (kind === 'manifa') { const [sx, sz] = LL(40.4169, -3.7035); if (hyp(sx - ref.x, sz - ref.z) > 400) return streetEvent(); const ns = [];
    const lemas = ['¡VIVIENDA DIGNA!', '¡SANIDAD PÚBLICA!', '¡MENOS COCHES, MÁS BICIS!', '¡ALQUILERES JUSTOS!', '¡SALVEMOS LOS ÁRBOLES!'];
    for (let i = 0; i < 16; i++) { const n = spawnNPC(randomLook(ri(2)), sx + rnd(-14, 14), sz + rnd(-10, 10), rnd(0, TAU), 'civ'); n.st = 'idle'; n.t = 90; n.keep = 1; n.act = 'talk'; ns.push(n);
      if (i % 3 === 0) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .6), new THREE.MeshStandardMaterial({ map: textTex(pick(lemas), { bg: '#f4f0e0', col: '#c81e2e', size: 34, w: 384, h: 192 }), side: THREE.DoubleSide })); s.position.set(0, 2.3, .2); n.H.root.add(s); } }
    LIFE.events.push({ kind, ns, t: 90, chant: 0 }); notify('🎲 Hay una manifestación en la Puerta del Sol.'); }
}
function eventsUpdate(dt) {
  LIFE.evT -= dt; if (LIFE.evT <= 0) { LIFE.evT = rnd(70, 140); try { streetEvent(); } catch (e) { console.warn(e); } }
  for (let i = LIFE.events.length - 1; i >= 0; i--) { const E = LIFE.events[i]; E.t -= dt;
    if ((E.kind === 'tiron' || E.kind === 'atraco') && E.th.dead && !E.done) { E.done = 1; spawnPickup(E.th.x, E.th.z, 'cash', E.kind === 'tiron' ? 220 + ri(200) : 400 + ri(400)); if (E.vic && !E.vic.dead) say3D(E.vic, '¡Gracias, chaval! ¡Eres un héroe!'); addExp(60); notify('🎲 ¡Bien hecho! Recoge el dinero.'); if (E.kind === 'atraco') { /* ayudar no da estrellas */ G.wl = Math.max(0, G.wl - 1); G.wanted = Math.floor(G.wl); } chirp('Un chaval ha parado un ' + (E.kind === 'tiron' ? 'tirón' : 'atraco') + ' en ' + zoneName(player.x, player.z) + '. ¡Así sí! 👏'); }
    if (E.kind === 'manifa' && (E.chant -= dt) <= 0) { E.chant = 3; const n = pick(E.ns); if (n && !n.dead) say3D(n, pick(['¡Que sí, que no, que...!', '¡Madrid no se vende!', '¡Esta es nuestra ciudad!', '¡Ni un paso atrás!'])); }
    if (E.t <= 0) { if (E.th) E.th.keep = 0; if (E.ns) for (const n of E.ns) n.keep = 0; if (E.cars) for (const v of E.cars) v.keep = 0; LIFE.events.splice(i, 1); } }
}
// ---------------------------------------------------------------------
//  TRABAJOS: rider y taxista
// ---------------------------------------------------------------------
function jobMarker(x, z, col) { const m = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 30, 24, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, hAt(x, z) + 15, z); scene.add(m); return m; }
function startJob(kind) {
  if (LIFE.job) { notify('Ya estás trabajando. Cancela desde el móvil.'); return; } if (MISSION.active || RACE.on) { notify('Ahora no puedes.'); return; }
  LIFE.job = { kind, n: 0, earned: 0, st: 'go', m: null }; nextJob(); notify(kind === 'rider' ? '🛵 Empiezas a repartir para «Comida Ya». Mejor en moto o bici.' : '🚕 Empiezas de taxista. Necesitas ir en un taxi.');
}
function nextJob() {
  const J = LIFE.job; if (J.m) scene.remove(J.m);
  const ref = player.veh || player;
  if (J.kind === 'rider') { if (J.st === 'go') { const s = SHOPS.filter(s => (s.type === 'bar' || s.type === 'super') && hyp(s.x - ref.x, s.z - ref.z) < 900).sort(() => Math.random() - .5)[0] || SHOPS[0]; J.tx = s.x; J.tz = s.z; J.label = 'Recoge el pedido en ' + s.name; }
    else { const a = rnd(0, TAU), r = rnd(400, 1100), [x, z] = walkPoint(ref.x + Math.cos(a) * r, ref.z + Math.sin(a) * r); J.tx = x; J.tz = z; J.lim = r / 8 + 35; J.t0 = G.T; J.label = 'Entrega el pedido en ' + placeName(x, z); } }
  else { if (J.st === 'go') { const ne = roadPoint(ref.x + rnd(-250, 250), ref.z + rnd(-250, 250)); J.tx = ne.x; J.tz = ne.z; J.pax = spawnNPC(randomLook(ri(2)), ne.x + 2, ne.z, 0, 'civ', { name: 'Cliente' }); J.pax.st = 'idle'; J.pax.t = 1e9; J.pax.keep = 1; J.label = 'Recoge al cliente en ' + placeName(ne.x, ne.z); }
    else { const a = rnd(0, TAU), r = rnd(600, 2000), T = roadPoint(ref.x + Math.cos(a) * r, ref.z + Math.sin(a) * r); J.tx = T.x; J.tz = T.z; J.d0 = hyp(T.x - ref.x, T.z - ref.z); J.t0 = G.T; J.label = 'Lleva al cliente a ' + placeName(T.x, T.z); } }
  J.m = jobMarker(J.tx, J.tz, J.kind === 'rider' ? 0x2ad16a : 0xf2c21a); UI.waypoint = { x: J.tx, z: J.tz }; UI.gpsT = 0; $('objective').innerHTML = (J.kind === 'rider' ? '🛵 ' : '🚕 ') + J.label;
}
function endJob(msg) { const J = LIFE.job; if (!J) return; if (J.m) scene.remove(J.m); if (J.pax && !J.pax.dead) J.pax.keep = 0; LIFE.job = null; UI.waypoint = null; $('objective').innerHTML = ''; notify((msg || 'Turno terminado.') + ' Has ganado ' + J.earned.toFixed(2) + ' € en ' + J.n + ' servicios.'); }
function jobsUpdate(dt) {
  const J = LIFE.job; if (!J) return; const ref = player.veh || player, d = hyp(ref.x - J.tx, ref.z - J.tz);
  if (J.kind === 'taxi' && (!player.veh || player.veh.type !== 'taxi')) { J.out = (J.out || 0) + dt; if (J.out > 20) return endJob('Has dejado el taxi.'); } else J.out = 0;
  if (J.kind === 'rider' && J.st === 'deliver' && G.T - J.t0 > J.lim) { J.st = 'go'; notify('⏰ El pedido ha llegado frío. Cliente enfadado, sin pago.'); nextJob(); return; }
  if (d < (J.kind === 'taxi' ? 9 : 4) && (!player.veh || hyp(player.veh.vx, player.veh.vz) < 3)) {
    if (J.st === 'go') { J.st = J.kind === 'rider' ? 'deliver' : 'ride'; if (J.pax) { say3D(J.pax, pick(['¡Buenas! ¿Me lleva?', 'Hola, vamos con prisa.', 'Uf, menos mal, llevaba un rato esperando.'])); removeNPC(J.pax); J.pax = null; } else UI.toast('🥡 Pedido recogido'); nextJob(); }
    else { const pay = J.kind === 'rider' ? 6 + (J.lim - (G.T - J.t0)) * .12 + rnd(0, 4) : 3 + J.d0 / 1000 * 2.2 + Math.max(0, (J.d0 / 9 - (G.T - J.t0))) * .05; const tip = Math.random() < .4 ? rnd(1, 5) : 0;
      addMoney(pay + tip); J.earned += pay + tip; J.n++; AU.cash(); UI.toast((J.kind === 'rider' ? '🛵 Entregado: ' : '🚕 Carrera: ') + (pay + tip).toFixed(2) + ' €' + (tip ? ' (propina ' + tip.toFixed(2) + ' €)' : '')); player.skills.drive = Math.min(100, player.skills.drive + .5); J.st = 'go'; nextJob(); } }
}
// ---------------------------------------------------------------------
//  HABILIDADES
// ---------------------------------------------------------------------
function skillsUpdate(dt) {
  const S = player.skills; if (!S) return; const v = player.veh;
  if (v && !v.d.air && Math.abs(v.spd || 0) > 12) S.drive = Math.min(100, S.drive + dt * .02);
  if (v && v.d.air && v.y > 20) S.fly = Math.min(100, S.fly + dt * .03);
  if (!v && hyp(player.vx, player.vz) > 7) S.stamina = Math.min(100, S.stamina + dt * .02);
}
// ---------------------------------------------------------------------
//  BOLSA, RED SOCIAL, ABOGADO
// ---------------------------------------------------------------------
function stocksUpdate(dt) { LIFE.stT = (LIFE.stT || 0) - dt; if (LIFE.stT > 0) return; LIFE.stT = 20; for (const s of LIFE.stocks) { s.p = Math.max(1, s.p * (1 + rnd(-.035, .038) + (s.shock || 0))); s.shock = (s.shock || 0) * .5; s.h.push(s.p); if (s.h.length > 30) s.h.shift(); } }
function stockShock(sym, k) { const s = LIFE.stocks && LIFE.stocks.find(s => s.s === sym); if (s) s.shock = (s.shock || 0) + k; }
function chirp(txt, who) { LIFE.feed.unshift({ who: who || pick(['@madrileña_93', '@chulapo_real', '@PacoDeVallekas', '@LaChata_MAD', '@noticias_mad', '@taxista_cabreado', '@guiri_in_madrid']), txt, t: G.hour }); if (LIFE.feed.length > 25) LIFE.feed.pop(); }
function socialAuto() { LIFE.soT = (LIFE.soT || 0) - 1; if (LIFE.soT > 0) return; LIFE.soT = 25;
  const L = ['Otra mañana más sin aparcamiento en Malasaña 🙃', 'Los bocatas de calamares de la Plaza Mayor son de otro planeta', 'Atasco en la M30, como cada día de mi vida', 'Hoy en el Retiro había más perros que personas 🐶', 'El Metro de Sol a reventar, como siempre', '¿Soy el único que ha visto un tanque por la A-2?', 'La Gran Vía de noche no tiene rival ✨'];
  if (G.wanted >= 3) L.push('¡Persecución policial en ' + zoneName(player.x, player.z) + '! Helicóptero y todo 🚁🚓'); if (G.wanted >= 6) L.push('EL EJÉRCITO EN MADRID. QUÉ ESTÁ PASANDO 😱'); if (RACE.on) L.push('Unos locos echando una carrera por ' + placeName(player.x, player.z) + ' 🏎️');
  chirp(pick(L)); }
function lawyer() { if (!G.wanted) { notify('⚖️ «No tienes problemas con la ley, chaval.»'); return; } if (G.wanted >= 5) { notify('⚖️ «Con 5 estrellas no te salva ni el Supremo.»'); return; } const cost = 1500 * G.wanted; if (player.cash + player.bank < cost) { notify('⚖️ Necesitas ' + cost + ' €.'); return; } const c = Math.min(player.cash, cost); addMoney(-c); player.bank -= cost - c; G.wl = Math.max(0, G.wl - 1.2); G.wanted = Math.floor(G.wl); if (!G.wanted) clearWanted(); notify('⚖️ Tu abogado «arregla» unos papeles: −1 estrella (' + cost + ' €).'); }
// ---------------------------------------------------------------------
//  MODO FOTO
// ---------------------------------------------------------------------
const PHOTO_F = [['Normal', 1, [1, 1, 1]], ['Blanco y negro', 0, [1, 1, 1]], ['Cálido', 1.2, [1.12, 1, .85]], ['Frío', .9, [.88, .98, 1.15]], ['Vintage', .6, [1.1, 1, .8]]];
function photoMode(on) { LIFE.photo = on; LIFE.pf = 0; $('hud').classList.toggle('hidden', on); if (on) { phoneToggle(false); UI.toast('📷 Modo foto: Q/E filtro · rueda zoom · Esc salir'); } }
addEventListener('keydown', e => { if (!LIFE.photo) return; if (e.code === 'Escape') { photoMode(false); e.stopImmediatePropagation(); } if (e.code === 'KeyQ' || e.code === 'KeyE') { LIFE.pf = (LIFE.pf + (e.code === 'KeyE' ? 1 : -1) + PHOTO_F.length) % PHOTO_F.length; UI.toast('📷 ' + PHOTO_F[LIFE.pf][0]); } }, true);
// ---------------------------------------------------------------------
//  bucle
// ---------------------------------------------------------------------
function lifeUpdate(dt) {
  if (!player.skills) lifeInit();
  propsDaily(); eventsUpdate(dt); screensUpdate(dt); jobsUpdate(dt); skillsUpdate(dt); stocksUpdate(dt);
  LIFE.secT = (LIFE.secT || 0) - dt; if (LIFE.secT <= 0) { LIFE.secT = 1; socialAuto(); }
  if (LIFE.photo && POST.U) { const f = PHOTO_F[LIFE.pf]; POST.U.sat.value = f[1]; POST.U.tint.value.set(...f[2]); }
}
