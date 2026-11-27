// =====================================================================
//  story.js — MODO HISTORIA: Francisco González, un chaval de familia
//  humilde de Plaza de España, se mete en líos con mafias de Madrid.
//  Misiones, pasos, diálogos, cinemáticas, marcadores y GPS.
// =====================================================================
const MISSION = { active: null, step: -1, S: null, interacts: [], ents: [], vehs: [], marker: null, target: null, objective: '', t: 0, timeline: [] };
const STORY = { next: 1, done: [] };
const CHARS = {
  francisco: { n: 'Francisco', c: '#7fd3ff' },
  mama: { n: 'Mamá', c: '#ffb3d1', look: { sex: 1, skin: 0xe8b996, hairC: 0x8a8a8a, hair: 'bun', beard: 'none', top: 'coat', topC: 0x6a4a5a, top2: 0xdddddd, legs: 'skirt', legC: 0x2a2a3a, shoe: 'formal', shoeC: 0x3a2a1a, hat: null, glasses: 1, fat: 1.12, hs: .95 } },
  joaquin: { n: 'Joaquín el Vándalo', c: '#ff8a3d', look: { sex: 0, skin: 0xd9a27c, hairC: 0x16110e, hair: 'buzz', beard: 'goatee', top: 'hoodie', topC: 0x111111, top2: 0xd4161c, legs: 'tracksuit', legC: 0x1a1a1a, shoe: 'sneaker', shoeC: 0xf2f2f2, hat: 'cap', glasses: 0, fat: 1, hs: 1.02 } },
  jeff: { n: 'Jeff el Americano', c: '#ffd23a', look: { sex: 0, skin: 0xf3cfb3, hairC: 0xc9a25e, hair: 'side', beard: 'full', top: 'jacket', topC: 0x1b3a6a, top2: 0xf2f2f2, legs: 'jeans', legC: 0x283d63, shoe: 'boot', shoeC: 0x5a3a1c, hat: 'cap', glasses: 1, fat: 1.15, hs: 1.05 } },
  guillermo: { n: 'Guillermo Suárez', c: '#c0ff6a', look: { sex: 0, skin: 0xc68a64, hairC: 0x2b1b12, hair: 'bald', beard: 'full', top: 'jacket', topC: 0x2a1a12, top2: 0x5a5a5a, legs: 'jeans', legC: 0x1b2631, shoe: 'boot', shoeC: 0x111111, hat: null, glasses: 0, fat: 1.18, hs: 1.03 } },
  comprador: { n: 'Comprador anónimo', c: '#bbbbbb', look: { sex: 0, skin: 0xa86e4a, hairC: 0x111111, hair: 'short', beard: 'stubble', top: 'hoodie', topC: 0x4a4a4a, top2: 0x222222, legs: 'jeans', legC: 0x1f1f1f, shoe: 'sneaker', shoeC: 0x222222, hat: 'beanie', glasses: 1, fat: 1, hs: 1 } },
  paco: { n: 'Paco', c: '#6aff9a', look: { sex: 0, skin: 0xe8b996, hairC: 0x4a2f1c, hair: 'bald', beard: 'stache', top: 'polo', topC: 0x1d8a3c, top2: 0xf08a1c, legs: 'trousers', legC: 0x2a2a2a, shoe: 'formal', shoeC: 0x111111, hat: null, glasses: 0, fat: 1.2, hs: 1 } },
  ayu1: { n: 'Ayudante 1', c: '#ff6a6a', look: { sex: 0, skin: 0xd9a27c, hairC: 0x2b1b12, hair: 'short', beard: 'none', top: 'tee', topC: 0x922b21, top2: 0x111111, legs: 'jeans', legC: 0x2e4053, shoe: 'sneaker', shoeC: 0x222222, hat: 'beanie', glasses: 0, fat: .95, hs: .98 } },
  ayu2: { n: 'Ayudante 2', c: '#6ab0ff', look: { sex: 0, skin: 0x8a5636, hairC: 0x111111, hair: 'curly', beard: 'stubble', top: 'tank', topC: 0xf2f3f4, top2: 0x111111, legs: 'tracksuit', legC: 0x283d63, shoe: 'sneaker', shoeC: 0xf2f2f2, hat: null, glasses: 0, fat: 1.05, hs: 1.01 } },
  cuervo: { n: 'Cuervo', c: '#ff4040' },
};
// ---------------------------------------------------------------------
//  marcadores y utilidades
// ---------------------------------------------------------------------
const MK_MAT = new THREE.MeshBasicMaterial({ map: canvasTex(16, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,210,58,.85)'); gr.addColorStop(1, 'rgba(255,210,58,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, null, false), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
const markerMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.2, 32, 1, true).translate(0, 1.1, 0), MK_MAT); markerMesh.visible = false; scene.add(markerMesh);
const markerRing = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .8, depthWrite: false })); markerRing.visible = false; scene.add(markerRing);
const arrowMesh = new THREE.Mesh(new THREE.ConeGeometry(.35, .7, 4).rotateX(PI), new THREE.MeshBasicMaterial({ color: 0xffd23a, toneMapped: false })); arrowMesh.visible = false; scene.add(arrowMesh);
const giverMeshes = [];
function setMarker(x, z, r = 3, show = true) { MISSION.target = { x, z, r }; markerMesh.visible = markerRing.visible = show; markerMesh.position.set(x, .05, z); markerMesh.scale.set(r, 1, r); markerRing.position.set(x, .08, z); markerRing.scale.setScalar(r); arrowMesh.visible = false; }
function setArrow(ent) { MISSION.arrowEnt = ent; arrowMesh.visible = !!ent; markerMesh.visible = markerRing.visible = false; if (ent) MISSION.target = { x: ent.x, z: ent.z, r: 2, ent }; }
function clearMarker() { markerMesh.visible = markerRing.visible = arrowMesh.visible = false; MISSION.target = null; MISSION.arrowEnt = null; }
function storyNPC(key, x, z, h, opt = {}) { const C = CHARS[key], n = spawnNPC(C.look || randomLook(0, 'gang'), x, z, h, opt.role || 'story', { name: C.n, story: opt.story || {}, act: opt.act || 'stand', inside: opt.inside || null }); n.st = 'idle'; n.t = 1e9; n.keep = 1; n.charKey = key; n.face = h; MISSION.ents.push(n); return n; }
function storyVeh(type, x, z, h, opt = {}) { const v = spawnVehicle(type, x, z, h, Object.assign({ parked: 1 }, opt)); v.story = opt.story || {}; v.keep = 1; v.mission = 1; MISSION.vehs.push(v); return v; }
function objective(t) { MISSION.objective = t; UI.objective(t); }
// diálogos
const DLG = { q: [], cur: null, t: 0 };
function dialog(lines, done) { DLG.q.push(...lines.map(l => ({ who: l[0], txt: l[1], d: l[2] || Math.max(2.2, l[1].length * .065), ent: l[3] }))); if (done) DLG.q.push({ fn: done }); }
function updateDialog(dt) {
  if (!DLG.cur) { if (!DLG.q.length) return; DLG.cur = DLG.q.shift(); DLG.t = 0; if (DLG.cur.fn) { const f = DLG.cur.fn; DLG.cur = null; f(); return; } const C = CHARS[DLG.cur.who] || { n: DLG.cur.who, c: '#fff' }; UI.subtitle(C.n, DLG.cur.txt, C.c); if (DLG.cur.ent) DLG.cur.ent.act = 'talk'; }
  DLG.t += dt;
  if (DLG.t > DLG.cur.d || (DLG.skip && DLG.t > .4)) { DLG.skip = false; if (DLG.cur.ent) DLG.cur.ent.act = 'stand'; DLG.cur = null; UI.subtitle(null); }
}
addEventListener('keydown', e => { if ((e.code === 'Enter') && DLG.cur && G.state === 'play') DLG.skip = true; });
// ---------------------------------------------------------------------
//  cinemáticas
// ---------------------------------------------------------------------
function cutscene(shots, done) { G.cut = { shots, i: -1, t: 0, done }; UI.letterbox(true); nextShot(); }
function nextShot() { const C = G.cut; C.i++; C.t = 0; if (C.i >= C.shots.length) { endCutscene(); return; } const s = C.shots[C.i]; if (s.start) s.start(); }
function endCutscene() { const C = G.cut; G.cut = null; UI.letterbox(false); DLG.q.length = 0; DLG.cur = null; UI.subtitle(null); if (C && C.done) C.done(); }
function skipCutscene() { const C = G.cut; if (!C) return; for (let i = C.i; i < C.shots.length; i++) { const s = C.shots[i]; if (i > C.i && s.start) s.start(); if (s.end) s.end(); } C.i = C.shots.length; endCutscene(); }
function updateCutscene(dt) {
  const C = G.cut; if (!C) return; const s = C.shots[C.i]; if (!s) return; C.t += dt;
  const k = smooth(0, 1, C.t / s.dur);
  const f = typeof s.from === 'function' ? s.from() : s.from, t = s.to ? (typeof s.to === 'function' ? s.to() : s.to) : f;
  const la = typeof s.look === 'function' ? s.look() : s.look, lb = s.lookTo ? (typeof s.lookTo === 'function' ? s.lookTo() : s.lookTo) : la;
  cam.position.set(lerp(f[0], t[0], k), lerp(f[1], t[1], k), lerp(f[2], t[2], k)); cam.lookAt(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k));
  cam.fov = s.fov || 50; cam.updateProjectionMatrix();
  if (s.update) s.update(dt, C.t);
  if (C.t >= s.dur) { if (s.end) s.end(); nextShot(); }
}
// ---------------------------------------------------------------------
//  motor de misiones
// ---------------------------------------------------------------------
function missionDefs() { return MISSIONS; }
function startMission(id) {
  const M = MISSIONS.find(m => m.id === id); if (!M) return;
  cleanupMission(); MISSION.active = M; MISSION.step = -1; MISSION.t = 0; MISSION.data = {};
  UI.banner(M.title, 'Misión ' + id, '#ffd23a', 3.2); AU.mission();
  hideGivers();
  if (M.setup) M.setup(MISSION.data);
  nextStep();
}
function nextStep() {
  const M = MISSION.active; if (!M) return;
  if (MISSION.S && MISSION.S.end) MISSION.S.end(MISSION.data);
  MISSION.step++; MISSION.interacts = []; MISSION.onVeh = MISSION.onExitVeh = MISSION.onEnter = MISSION.onExit = MISSION.onSleep = null;
  if (MISSION.step >= M.steps.length) { completeMission(); return; }
  const S = MISSION.S = M.steps[MISSION.step]; MISSION.st = 0;
  clearMarker(); if (S.text) objective(S.text);
  if (S.begin) S.begin(MISSION.data);
}
function updateMission(dt) {
  updateDialog(dt);
  updateCutscene(dt);
  if (!MISSION.active) { updateGivers(dt); return; }
  MISSION.t += dt; MISSION.st += dt;
  const S = MISSION.S; if (!S) return;
  if (MISSION.arrowEnt) { const e = MISSION.arrowEnt; const y = e.veh ? e.veh.y + 3.2 : (e.y || 0) + (e.d ? e.d.H + 1 : 2.4); arrowMesh.position.set(e.x, y + Math.sin(G.T * 4) * .15, e.z); arrowMesh.rotation.y += dt * 2; MISSION.target.x = e.x; MISSION.target.z = e.z; arrowMesh.visible = !G.inside; }
  if (markerMesh.visible) { markerMesh.material.opacity = .7 + Math.sin(G.T * 3) * .2; }
  if (S.fail) { const r = S.fail(MISSION.data); if (r) { failMission(r); return; } }
  if (MISSION.active.fail) { const r = MISSION.active.fail(MISSION.data); if (r) { failMission(r); return; } }
  if (S.update && S.update(dt, MISSION.data)) nextStep();
}
function completeMission() {
  const M = MISSION.active, R = M.reward || {};
  MISSION.active = null; MISSION.S = null; clearMarker(); objective('');
  if (R.cash) addMoney(R.cash); if (R.exp) addExp(R.exp); if (R.weapon) giveWeapon(R.weapon[0], R.weapon[1]);
  STORY.done.push(M.id); STORY.next = M.next || M.id + 1;
  const txt = [R.cash ? R.cash + ' €' : '', R.exp ? R.exp + ' EXP' : '', R.label || ''].filter(Boolean).join('  ·  ');
  UI.banner('¡MISIÓN SUPERADA!', txt, '#ffd23a', 4.5); AU.mission();
  if (R.unlock) { G.unlocked = true; setTimeout(() => UI.banner('TODO EL MAPA Y TIENDAS DESBLOQUEADOS', 'Madrid es tuyo', '#6fd35f', 4), 4800); }
  if (M.after) M.after();
  setTimeout(() => cleanupMission(true), 1500);
  autoSave();
}
function failMission(reason) {
  if (!MISSION.active) return;
  const M = MISSION.active; MISSION.active = null; MISSION.S = null; clearMarker(); objective('');
  UI.banner('MISIÓN FALLIDA', reason || '', '#d4161c', 3.5); AU.fail();
  G.forceWanted = 0; G.noCrime = 0; player.carry = null; player.bags = false; removeCarry();
  setTimeout(() => cleanupMission(), 400);
}
function cleanupMission(keepVeh) {
  for (const n of MISSION.ents) if (PEDS.includes(n)) { if (n.seated && n.veh) { n.veh.npcDriver = null; n.veh.driver = null; } removeNPC(n); }
  MISSION.ents = [];
  for (const v of MISSION.vehs) { if (v === player.veh) { v.keep = 0; v.mission = null; v.story = null; continue; } if (keepVeh && v.keepAfter) { v.mission = null; v.story = null; continue; } if (VEHS.includes(v)) removeVehicle(v); }
  MISSION.vehs = []; MISSION.interacts = []; DLG.q.length = 0; DLG.cur = null; UI.subtitle(null);
}
// ---------------------------------------------------------------------
//  objetos de mano (paquete, caja, bolsas de dinero)
// ---------------------------------------------------------------------
function carryItem(kind) {
  removeCarry();
  const b = new GB();
  if (kind === 'package') b.add(GEO.box, 0x8a6a40, 0, 0, 0, 0, 0, 0, .3, .2, .22), b.add(GEO.box, 0xd8c8a0, 0, .101, 0, 0, 0, 0, .31, .005, .05);
  if (kind === 'box') { b.add(GEO.box, 0x4a5a3a, 0, 0, 0, 0, 0, 0, .7, .35, .35); b.add(GEO.box, 0x2a2a2a, 0, .18, 0, 0, 0, 0, .72, .03, .08); }
  if (kind === 'money') { b.add(GEO.sph, 0x3a3a3a, 0, 0, 0, 0, 0, 0, .22, .24, .18); b.add(GEO.box, 0xf2f2f2, 0, 0, .17, 0, 0, 0, .1, .1, .01); }
  const m = new THREE.Mesh(b.build(), VCMAT); m.castShadow = true;
  player.carry = { kind, mesh: m, box: true, heavy: kind === 'box', noVeh: false };
  player.H.b.chest.add(m); m.position.set(0, .05, .32);
  if (player.wid !== 'fists') { player.prevW = player.wid; selectWeapon('fists'); }
}
function removeCarry() { if (player.carry && player.carry.mesh && player.carry.mesh.parent) player.carry.mesh.parent.remove(player.carry.mesh); player.carry = null; if (player.prevW && player.owned[player.prevW]) { selectWeapon(player.prevW); player.prevW = null; } }
let BAGS = null;
function setBags(on) { if (BAGS) { BAGS.parent && BAGS.parent.remove(BAGS); BAGS = null; } player.bags = on; if (!on) return; const b = new GB(); for (const s of [-1, 1]) { b.add(GEO.sph, 0x2a2a2a, s * .12, -.05, -.22, 0, 0, 0, .16, .2, .13); b.add(GEO.box, 0xf2f2f2, s * .12, -.05, -.34, 0, 0, 0, .07, .07, .01); } BAGS = new THREE.Mesh(b.build(), VCMAT); player.H.b.chest.add(BAGS); BAGS.position.set(0, .15, 0); }
// ---------------------------------------------------------------------
//  pasos reutilizables
// ---------------------------------------------------------------------
const ST = {
  goto: (text, pos, r = 4, opt = {}) => ({ text, begin() { const p = pos(); setMarker(p[0], p[1], r); }, update() { const p = MISSION.target; if (!p) return false; const ref = player.veh || player; if (opt.foot && player.veh) return false; if (opt.veh && player.veh !== opt.veh()) return false; if (opt.inside === false && G.inside) return false; return !G.inside && hyp(ref.x - p.x, ref.z - p.z) < p.r; } }),
  enterVeh: (text, veh) => ({ text, begin() { setArrow(veh()); }, update() { return player.veh === veh() && !player.enter; }, fail() { const v = veh(); if (!v || v.dead) return 'El vehículo ha quedado destruido.'; } }),
  talk: (text, ent, lines, after) => ({ text, begin(D) { setArrow(ent()); MISSION.talked = false; }, update() { const n = ent(); if (!n) return false; if (!MISSION.talked) { if (!player.veh && hyp(player.x - n.x, player.z - n.z) < 3.2) { MISSION.talked = 1; clearMarker(); n.face = Math.atan2(player.x - n.x, player.z - n.z); player.h = Math.atan2(n.x - player.x, n.z - player.z); dialog(lines(n), () => { MISSION.talked = 2; if (after) after(n); }); } return false; } return MISSION.talked === 2; }, fail() { const n = ent(); if (!n || n.dead) return 'Has matado a un contacto.'; } }),
  wait: (t, fn) => ({ begin() { if (fn) fn(); }, update() { return MISSION.st > t; } }),
  call: (fn) => ({ begin(D) { fn(D); }, update() { return true; } }),
  dlg: (lines) => ({ begin() { dialog(lines, () => MISSION.dlgDone = 1); MISSION.dlgDone = 0; }, update() { return MISSION.dlgDone; } }),
};
const dead = n => !n || n.dead;
// ---------------------------------------------------------------------
//  MISIONES
// ---------------------------------------------------------------------
function H_(p) { return [p.x, p.z]; }
const MISSIONS = [
  { id: 1, title: 'EL PAQUETE DE JOAQUÍN', giver: () => PLACES.house,
    setup(D) {
      const H = PLACES.house, c = H.curb, ch = H.ch;
      // coche de Francisco aparcado en la puerta
      const ne = H.e; const f = [Math.sin(ch), Math.cos(ch)];
      D.car = storyVeh('compact', c[0] + f[0] * 6, c[1] + f[1] * 6, H.side > 0 ? ch : ch + PI, { col: 0x7b1a1a }); D.car.keepAfter = 1; D.car.playerCar = 1;
      D.joaquin = storyNPC('joaquin', PLACES.joaquin.x, PLACES.joaquin.z, 0, { act: 'phone' });
      const J = PLACES.jeff; D.jeff = storyNPC('jeff', J.x, J.z, J.h, { act: 'stand' });
      const fj = [PLACES.primark.p.fx, PLACES.primark.p.fz]; D.joaquin.face = Math.atan2(fj[0], fj[1]);
    },
    steps: [
      { text: '', begin(D) {
          if (!G.inside) enterInteriorNow({ type: 'house', name: 'Casa de Francisco', house: 1, x: PLACES.house.x, z: PLACES.house.z, p: PLACES.house.p });
          const I = INTERIORS.house; D.mama = storyNPC('mama', I.ox + 2, I.oz + 1, PI * .8, { inside: MISSION.houseShop, act: 'stand' }); D.mama.inside = G.inside ? G.inside.shop : null;
          dialog([['mama', 'Francisco, hijo, ¿ya te vas? No llegues tarde, que hay lentejas.', 3.5, D.mama], ['francisco', 'Tranquila, mamá. Tengo que hacer un recado para Joaquín.', 3.2], ['mama', 'Ese chico no me gusta nada… Ten cuidado ahí fuera.', 3, D.mama]], () => MISSION.dlgDone = 1); MISSION.dlgDone = 0;
        }, update() { return MISSION.dlgDone; } },
      { text: 'Sal de tu casa en Plaza de España.', begin() { const I = INTERIORS.house; setMarker(I.exit.x, I.exit.z, 1.2); }, update() { return !G.inside; } },
      ST.enterVeh('Dirígete a tu coche.', () => MISSION.data.car),
      ST.goto('Ve a recoger el paquete a Gran Vía, delante del Primark.', () => H_(PLACES.joaquin), 9),
      ST.talk('Habla con Joaquín el Vándalo.', () => MISSION.data.joaquin, n => [['joaquin', 'Bro, recoge este paquete, llévalo a donde te dije.', 3.2, n], ['francisco', '¿A la Castellana? ¿Con Jeff el Americano?', 2.6], ['joaquin', 'Eso. Y ni se te ocurra abrirlo, ¿eh? Venga, pírate.', 3, n]], () => { carryItem('package'); AU.cash(); }),
      ST.enterVeh('Vuelve a subir al coche.', () => MISSION.data.car),
      { text: 'Conduce hasta la Castellana, allí te espera Jeff el Americano.', begin() { setMarker(PLACES.jeff.x, PLACES.jeff.z, 10); if (MISSION.data.joaquin) { MISSION.data.joaquin.st = 'goto'; const p = PLACES.primark.p; MISSION.data.joaquin.tx = PLACES.joaquin.x + Math.cos(p.rot) * 40; MISSION.data.joaquin.tz = PLACES.joaquin.z - Math.sin(p.rot) * 40; } }, update() { const ref = player.veh || player; return hyp(ref.x - PLACES.jeff.x, ref.z - PLACES.jeff.z) < 12; } },
      ST.talk('Dale el paquete a Jeff el Americano.', () => MISSION.data.jeff, n => [['francisco', 'Esto es de parte de Joaquín.', 2.2], ['jeff', 'Muchas gracias muchacho, toma, un regalo de la casa.', 3.4, n], ['jeff', 'Si quieres más curro, ya sabes dónde encontrarme. Hasta luego.', 3, n]], () => { removeCarry(); }),
    ],
    fail(D) { if (dead(D.joaquin) && MISSION.step < 5) return 'Joaquín el Vándalo ha muerto.'; if (dead(D.jeff)) return 'Jeff el Americano ha muerto.'; if (D.car && D.car.dead && MISSION.step < 6) return 'Tu coche ha quedado destrozado.'; },
    reward: { cash: 500, exp: 100, weapon: ['pistol', 45], label: 'Pistola 9mm (regalo de Jeff)' }, next: 2 },
  { id: 2, title: 'MERCANCÍA CALIENTE', giver: () => PLACES.lavapies, giverKey: 'guillermo',
    setup(D) {
      const L = PLACES.lavapies; D.g = storyNPC('guillermo', L.x, L.z, L.h, { act: 'phone' });
      const A = PLACES.alley; D.buyer = storyNPC('comprador', A.x, A.z, A.h, { act: 'stand' });
      const c = L.curb; D.van = storyVeh('van', c[0] + Math.sin(L.ch) * 9, c[1] + Math.cos(L.ch) * 9, L.ch, { liv: 'reformas', col: 0xf2f2f2 });
    },
    steps: [
      ST.talk('Reúnete con Guillermo Suárez, el vendedor de armas.', () => MISSION.data.g, n => [['guillermo', 'Tú eres el chaval de Joaquín, ¿no? Escucha bien.', 3, n], ['guillermo', 'En esta caja van unas herramientas… delicadas. No son para ti, se entregan.', 3.6, n], ['guillermo', '¡Lleva esto, rápido! El comprador te espera en un callejón de Malasaña.', 3.6, n], ['guillermo', 'Llévate la furgoneta si quieres.', 2.2, n]], () => carryItem('box')),
      ST.goto('Lleva la caja a la zona del comprador, en un callejón de Malasaña.', () => PLACES.alley.mouth, 8),
      ST.talk('Entrégale la caja al comprador.', () => MISSION.data.buyer, n => [['comprador', '¿Lo traes? …Perfecto.', 2.2, n], ['comprador', 'Gracias, toma el dinero.', 2.4, n], ['comprador', 'Y tú no me has visto nunca.', 2.2, n]], () => { carryItem('money'); }),
      ST.goto('Coge el dinero y vuelve a reunirte con Guillermo Suárez.', () => H_(PLACES.lavapies), 6),
      ST.talk('Dale el dinero a Guillermo.', () => MISSION.data.g, n => [['francisco', 'Aquí tienes. Ni un euro menos.', 2.4], ['guillermo', 'Eso es, buen trabajo. Joaquín tenía razón contigo.', 3, n], ['guillermo', 'Paco anda buscando gente para algo más gordo. Pásate por la parte de atrás del Mercadona de Antón Martín.', 4.4, n]], () => removeCarry()),
    ],
    fail(D) { if (dead(D.g)) return 'Guillermo Suárez ha muerto.'; if (dead(D.buyer) && MISSION.step < 3) return 'Has matado al comprador.'; },
    reward: { cash: 600, exp: 150 }, next: 3 },
  { id: 3, title: 'EL GOLPE DEL MERCADONA', giver: () => ({ x: PLACES.mercaYard.back[0], z: PLACES.mercaYard.back[1] }), giverKey: 'paco',
    setup(D) {
      const Y = PLACES.mercaYard, f = Y.f, s = Y.sgn;
      D.paco = storyNPC('paco', Y.back[0], Y.back[1], Y.rot + (s > 0 ? PI : 0), { act: 'stand' });
      const g = f.w(6, s * 3); D.gp = g;
      D.joaq = storyNPC('joaquin', g[0], g[1], 0, { act: 'talk' }); D.a1 = storyNPC('ayu1', g[0] + 1.5, g[1] + 1, 0, { act: 'phone' }); D.a2 = storyNPC('ayu2', g[0] - 1, g[1] + 1.6, 0, { act: 'talk' });
      const tp = f.w(4, s * -4); D.truck = storyVeh('truck', tp[0], tp[1], Math.atan2(Math.cos(Y.rot), -Math.sin(Y.rot)), { story: { locked: 'Primero habla con Paco.' } });
    },
    steps: [
      ST.goto('Ve a la parte trasera del Mercadona.', () => [PLACES.mercaYard.back[0], PLACES.mercaYard.back[1]], 6, { foot: false }),
      ST.talk('Habla con Paco, en la trastienda.', () => MISSION.data.paco, n => [['paco', 'Vamos, principiante.', 2, n], ['paco', 'Sígueme, que te presento al resto.', 2.4, n]]),
      { text: 'Sigue a Paco y reúnete con el resto del grupo.', begin(D) { const n = D.paco; n.st = 'goto'; n.tx = D.gp[0] + .5; n.tz = D.gp[1] - 1.5; n.runTo = false; setArrow(n); }, update(dt, D) { if (hyp(player.x - D.paco.x, player.z - D.paco.z) > 25) { notify('¡No pierdas a Paco!'); } return D.paco.st === 'idle' && hyp(player.x - D.paco.x, player.z - D.paco.z) < 6; } },
      { text: '', begin(D) {
          const T = D.truck, Y = PLACES.mercaYard; G.noCrime = 1;
          const gx = D.gp[0], gz = D.gp[1];
          cutscene([
            { dur: 3.2, from: [gx + 8, 3, gz + 8], to: [gx + 5, 2.2, gz + 5], look: [gx, 1.5, gz], start() { dialog([['joaquin', '¡Hombre, Francisco! Ya pensaba que te rajabas.', 3, D.joaq]]); } },
            { dur: 3, from: () => [T.x + 9, 3.5, T.z + 6], to: () => [T.x + 6, 2.5, T.z + 9], look: () => [T.x, 2, T.z], start() { dialog([['paco', 'El camión va cargado hasta arriba. Sube al camión, conduces tú.', 3, D.paco]]); for (const n of [D.paco, D.joaq, D.a1, D.a2]) { n.st = 'goto'; n.tx = T.x + rnd(-1, 1); n.tz = T.z + rnd(-1, 1); n.runTo = true; } } },
            { dur: 2.6, from: () => [T.x - 4, 1.8, T.z + 10], to: () => [T.x - 6, 2.4, T.z + 6], look: () => [T.x, 1.8, T.z], start() { dialog([['ayu1', 'Venga, venga, que no tenemos toda la noche.', 2.4, D.a1]]); }, end() { for (const n of [D.paco, D.joaq, D.a1, D.a2]) n.H.root.visible = false; } },
          ], () => {
            for (const n of [D.paco, D.joaq, D.a1, D.a2]) { n.H.root.visible = false; n.hidden = true; n.x = T.x; n.z = T.z; }
            T.story = {}; T.parked = false; if (player.veh) exitVehicle(true);
            player.x = T.x + 2; player.z = T.z; player.enter = null; finishEnter(T); player.veh = T; T.driver = player; T.eng = true; G.noCrime = 0;
            MISSION.dlgDone = 1;
          });
          MISSION.dlgDone = 0;
        }, update() { return MISSION.dlgDone; } },
      { text: 'Esquiva a los policías y lleva el camión al final de la calle.', begin(D) {
          const Gp = PLACES.garage; setMarker(Gp.ent[0], Gp.ent[1], 8); D.t0 = MISSION.t; D.d0 = hyp(player.x - Gp.ent[0], player.z - Gp.ent[1]); D.cue = 0;
        }, update(dt, D) {
          const Gp = PLACES.garage, el = MISSION.t - D.t0, d = hyp(player.x - Gp.ent[0], player.z - Gp.ent[1]), prog = 1 - d / D.d0;
          if (D.cue === 0 && el > 3) { D.cue = 1; dialog([['ayu1', '¡VIENE LA PASMA!', 2]]); }
          if (D.cue === 1 && el > 5) { D.cue = 2; setWanted(3); G.forceWanted = 3; for (let i = 0; i < 3; i++) spawnPoliceUnit(i === 2); }
          if (D.cue === 2 && prog > .5) { D.cue = 3; dialog([['ayu2', '¡ACELERA, ACELERA!', 2.2]]); }
          if (D.cue === 3 && prog > .85) { D.cue = 4; dialog([['joaquin', 'Ya casi llegamos, sigue así.', 2.6]]); }
          if (D.cue >= 2 && G.wanted < 3) setWanted(3);
          return player.veh === D.truck && d < 9;
        }, fail(D) { if (D.truck.dead) return 'El camión ha quedado destruido.'; if (!player.veh && !player.enter && hyp(player.x - D.truck.x, player.z - D.truck.z) > 40) return 'Has abandonado el camión.'; if (!player.veh && !player.enter) { if (!D.warned) { D.warned = 1; notify('¡Vuelve al camión!'); } } else D.warned = 0; } },
      { text: 'Aparca el camión dentro del garaje.', begin() { const Gp = PLACES.garage; setMarker(Gp.inX, Gp.inZ, 4.5); }, update(dt, D) { const Gp = PLACES.garage; const v = player.veh; if (v === D.truck && hyp(v.x - Gp.inX, v.z - Gp.inZ) < 5 && Math.abs(v.spd) < 1) { G.forceWanted = 0; clearWanted(); for (const u of POL.units.slice()) { removeVehicle(u); } POL.units.length = 0; for (let i = PEDS.length - 1; i >= 0; i--) if (PEDS[i].role === 'cop' && !PEDS[i].seated) removeNPC(PEDS[i]); return true; } return false; }, fail(D) { if (D.truck.dead) return 'El camión ha quedado destruido.'; } },
      { text: '', begin(D) { UI.fade(1, () => { G.forceWanted = 0; }); dialog([['joaquin', '¡Toma ya! ¡Lo hemos conseguido, chaval!', 2.4], ['paco', 'No está mal para un principiante. Toma tu parte.', 3]], () => MISSION.dlgDone = 1); MISSION.dlgDone = 0; }, update() { return MISSION.dlgDone; } },
    ],
    fail(D) { if (dead(D.paco) || dead(D.joaq)) return 'Has matado a un miembro del grupo.'; },
    reward: { cash: 1000, exp: 500, unlock: 1, label: 'Todo Madrid desbloqueado' }, next: 4, after() { setTimeout(() => { if (STORY.next === 4 && !MISSION.active) startMission(4); }, 5200); } },
  { id: 4, title: 'NOCHE DE BOLSAS', giver: () => PLACES.garage, auto: 1,
    setup(D) {
      const Gp = PLACES.garage;
      if (player.veh) exitVehicle(true);
      G.hour = 23.6; player.x = Gp.ent[0]; player.z = Gp.ent[1]; player.y = 0; player.h = Gp.h + PI; player.yaw = player.h;
      setBags(true);
      const f = fw(Gp.h + PI / 2); D.bike = storyVeh('bike', Gp.ent[0] + f[0] * 3, Gp.ent[1] + f[1] * 3, Gp.h + PI / 2, { col: 0x1d8a3c }); D.bike.keepAfter = 1;
      D.joaq = storyNPC('joaquin', Gp.ent[0] - f[0] * 2, Gp.ent[1] - f[1] * 2, Gp.h + PI, { act: 'talk' });
    },
    steps: [
      ST.dlg([['joaquin', 'Llévate tu parte a casa. Y nada de llamar la atención, ¿eh?', 3.2], ['francisco', 'Tranquilo. Me voy en bici, nadie sospecha de un ciclista.', 3]]),
      ST.enterVeh('Coge la bicicleta.', () => MISSION.data.bike),
      ST.goto('Vuelve a tu casa en Plaza de España.', () => H_(PLACES.house), 4),
      { text: 'Entra a la casa.', begin() { setMarker(PLACES.house.x, PLACES.house.z, 1.5); MISSION.onEnter = () => { }; }, update() { return G.inside && G.inside.kind === 'house'; } },
      { text: 'Duerme.', begin() { const I = INTERIORS.house; setMarker(I.bed.x, I.bed.z, 1.4); MISSION.onSleep = () => { MISSION.slept = 1; setBags(false); }; MISSION.slept = 0; }, update() { return MISSION.slept; } },
    ],
    reward: { cash: 0, exp: 20, label: 'Un día más en Madrid' }, next: 5 },
  { id: 5, title: 'AJUSTE DE CUENTAS', giver: () => PLACES.jeff, giverKey: 'jeff',
    setup(D) { const J = PLACES.jeff; D.jeff = storyNPC('jeff', J.x, J.z, J.h); D.gang = []; },
    steps: [
      ST.talk('Habla con Jeff el Americano.', () => MISSION.data.jeff, n => [['jeff', 'Muchacho, unos tipos de la banda de los Cuervos me deben mucho dinero.', 3.4, n], ['jeff', 'Están en la plaza de Lavapiés. Hazles una visita… y que no vuelvan a molestar.', 3.8, n], ['jeff', 'Toma, para que vayas bien equipado.', 2.4, n]], () => { giveWeapon('pistol', 60); player.armor = 100; }),
      { text: 'Ve a la plaza de Lavapiés.', begin(D) { const L = PLACES.lavapies; setMarker(L.x, L.z, 18, false); MISSION.target.r = 30;
          for (let i = 0; i < 4; i++) { const n = spawnNPC(randomLook(0, 'gang'), L.x + rnd(-8, 8), L.z + rnd(-8, 8), rnd(0, TAU), 'gang', { name: 'Cuervo' }); n.keep = 1; n.hostile = false; n.st = 'idle'; n.t = 1e9; giveNPCWeapon(n, i < 2 ? 'pistol' : i === 2 ? 'smg' : 'bat'); n.hp = 110; n.act = pick(['talk', 'phone', 'stand']); MISSION.ents.push(n); D.gang.push(n); }
          setArrow(D.gang[0]); },
        update(dt, D) { const L = PLACES.lavapies; if (hyp(player.x - L.x, player.z - L.z) < 35) { for (const n of D.gang) n.hostile = true; dialog([['cuervo', '¡Eh! ¡Ese es el chaval de Jeff! ¡A por él!', 2.4]]); return true; } return false; } },
      { text: 'Elimina a los Cuervos (0/4).', begin() { }, update(dt, D) { const k = D.gang.filter(n => n.dead).length; objective('Elimina a los Cuervos (' + k + '/4).'); const alive = D.gang.find(n => !n.dead); if (alive) setArrow(alive); return k >= 4; } },
      ST.dlg([['francisco', 'Jeff, ya está. Los Cuervos no volverán a molestar.', 2.8], ['jeff', 'Sabía que no me fallarías. Te he dejado un regalito en la cuenta… y un AK.', 3.4]]),
    ],
    fail(D) { if (MISSION.step === 0 && dead(D.jeff)) return 'Jeff el Americano ha muerto.'; },
    reward: { cash: 1500, exp: 300, weapon: ['ak', 90], label: 'AK-47' }, next: 6 },
  { id: 6, title: 'VUELO A LA TORRE PICASSO', giver: () => PLACES.lavapies, giverKey: 'guillermo',
    setup(D) { const L = PLACES.lavapies; D.g = storyNPC('guillermo', L.x, L.z, L.h, { act: 'phone' }); const hp = PLACES.helipads[2]; D.heli = storyVeh('heli', hp[0], hp[1], 0, { col: 0x111111 }); D.heli.y = 0; D.heli.keepAfter = 1; },
    steps: [
      ST.talk('Habla con Guillermo Suárez.', () => MISSION.data.g, n => [['guillermo', 'Tengo un cliente muy especial que solo acepta entregas por aire.', 3.2, n], ['guillermo', 'Hay un helicóptero esperándote en el aeropuerto Adolfo Suárez Madrid-Barajas.', 3.6, n], ['guillermo', 'Aterriza en la azotea de la Torre Picasso, en AZCA. Allí te pagarán.', 3.4, n]], () => carryItem('package')),
      ST.goto('Ve al aeropuerto de Barajas (por la A-2).', () => [PLACES.helipads[2][0], PLACES.helipads[2][1]], 30),
      ST.enterVeh('Sube al helicóptero. (Espacio subir · Shift bajar · W/S avanzar · A/D girar)', () => MISSION.data.heli),
      { text: 'Aterriza en la azotea de la Torre Picasso.', begin() { const p = PLACES.picassoRoof; setMarker(p[0], p[1], 14); markerMesh.position.y = p[2]; markerRing.position.y = p[2] + .1; }, update(dt, D) { const p = PLACES.picassoRoof, v = player.veh; return v === D.heli && hyp(v.x - p[0], v.z - p[1]) < 22 && Math.abs(v.y - p[2]) < 1.5 && hyp(v.vx, v.vz) < 3; }, fail(D) { if (D.heli.dead) return 'El helicóptero ha quedado destruido.'; } },
      ST.dlg([['francisco', 'Entrega hecha. Madrid desde aquí arriba parece otra cosa…', 3.2]]),
      ST.call(() => removeCarry()),
    ],
    reward: { cash: 3000, exp: 600, label: 'Has completado la historia… por ahora' }, next: 99 },
];
// ---------------------------------------------------------------------
//  dadores de misión (marcadores en el mapa)
// ---------------------------------------------------------------------
const GIVER = { mesh: null, npc: null, id: 0 };
function hideGivers() { if (GIVER.npc && PEDS.includes(GIVER.npc)) removeNPC(GIVER.npc); GIVER.npc = null; GIVER.id = 0; if (GIVER.mesh) GIVER.mesh.visible = false; }
function currentGiver() { if (G.mode !== 'story' || MISSION.active) return null; const M = MISSIONS.find(m => m.id === STORY.next); return M || null; }
function updateGivers(dt) {
  const M = currentGiver();
  if (!GIVER.mesh) { GIVER.mesh = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.4, 32, 1, true).translate(0, 1.2, 0), MK_MAT.clone()); scene.add(GIVER.mesh); }
  if (!M) { GIVER.mesh.visible = false; return; }
  const p = M.giver(); if (!p) return;
  GIVER.mesh.visible = !G.inside; GIVER.mesh.position.set(p.x, .05, p.z); GIVER.mesh.material.opacity = .6 + Math.sin(G.T * 3) * .25;
  if (M.giverKey && GIVER.id !== M.id && hyp(p.x - player.x, p.z - player.z) < 150) { hideGivers(); GIVER.id = M.id; GIVER.npc = spawnNPC(CHARS[M.giverKey].look, p.x + (p.h != null ? Math.sin(p.h) * 1.5 : 1.5), p.z + (p.h != null ? Math.cos(p.h) * 1.5 : 0), p.h || 0, 'story', { name: CHARS[M.giverKey].n }); GIVER.npc.keep = 1; GIVER.npc.st = 'idle'; GIVER.npc.t = 1e9; GIVER.npc.act = 'phone'; GIVER.mesh.visible = true; }
  if (!G.inside && !player.dead && !player.veh && hyp(p.x - player.x, p.z - player.z) < 2.2) { if (G.wanted) { if (G.T - (GIVER.nt || 0) > 4) { GIVER.nt = G.T; notify('Pierde a la policía antes de empezar la misión.'); } return; } hideGivers(); startMission(M.id); }
}
function enterInteriorNow(shop) {
  const I = INTERIORS[shopInterior(shop)]; G.inside = { shop, I, kind: shopInterior(shop) }; MISSION.houseShop = shop; player.inside = shop; I.grp.visible = true; SKY.interior = true;
  player.x = I.spawn.x - 3; player.z = I.spawn.z - 4; player.y = 0; player.h = PI * .3; player.yaw = player.h;
  INT_LIGHTS.forEach((l, i) => { l.position.set(I.ox + (i ? I.W / 4 : -I.W / 4), I.H - .4, I.oz); l.intensity = 1.6; });
}
