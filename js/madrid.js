// =====================================================================
//  madrid.js — vida de calle muy madrileña:
//   · más gente por la calle
//   · personas sin hogar en portales y aceras (cartones, manta, vaso
//     con monedas, carro del súper, cartel escrito a mano); se les puede
//     dar una moneda con E
//   · colonias de gatos callejeros junto a parques y zonas verdes, con su
//     comedero y su caseta (como las colonias felinas del Ayuntamiento)
// =====================================================================

// ---------------- más gente ----------------
{ const _pt = populationTick; let extraT = 0;
  // la población base se queda corta: un peatón extra cada poco mientras haya menos de ~100
  populationTick = function (dt) { _pt(dt); extraT -= dt; if (extraT > 0 || G.inside || G.cut || (player.veh && player.veh.d.air && player.veh.y > 30)) return; extraT = .35;
    let n = 0; for (const p of PEDS) if (p.role === 'civ' && !p.seated && !p.story) n++;
    const night = G.hour > 1.5 && G.hour < 6.5; if (n < Math.round(100 * CFG.peds * (night ? .35 : 1))) spawnPed(); }; }

// ---------------- personas sin hogar ----------------
const HOMELESS = [];
const HL_NAMES = ['Paco', 'Manolo', 'Andrés', 'Mari Luz', 'Toñi', 'Rafa', 'Ion', 'Mustafá', 'Ángel', 'Lucía', 'Fermín', 'Julián'];
const HL_LINES = ['¿Una ayudita, joven?', 'Lo que sea, que Dios se lo pague', 'Buenas tardes, caballero', '¿Me das algo para un bocadillo?', 'Hace un frío que pela…', 'Gracias de todas formas', 'Aquí, viendo pasar la vida', 'Ten cuidado con la mochila por aquí'];
const HL_THANKS = ['¡Gracias, majo! Que tengas buen día', '¡Dios te lo pague!', 'Eres un sol, de verdad', '¡Muchas gracias! Hoy ceno caliente', 'Gracias, hijo, gracias'];
const HL_SIGNS = ['TENGO HAMBRE\nGRACIAS', 'UNA AYUDA\nPOR FAVOR', 'SIN TRABAJO\nNI CASA', 'PARA COMER\nDIOS LE BENDIGA', 'CUALQUIER\nAYUDA SIRVE'];
const HLM = {
  card: new THREE.MeshStandardMaterial({ color: 0xa9845a, roughness: .95 }),
  blanket: [0x6a3a2a, 0x3a4a6a, 0x5a5a3a, 0x7a2a3a].map(c => new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#' + c.toString(16).padStart(6, '0'); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3; for (let i = 0; i < w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, [2, 2]), roughness: 1 })),
  crate: new THREE.MeshStandardMaterial({ color: 0x2a5a9a, roughness: .7 }),
  bag: [0x1a1a1a, 0xe8e8e8, 0x3a6a3a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .55 })),
  cup: new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: .6 }),
  coin: new THREE.MeshStandardMaterial({ color: 0xd4b040, roughness: .3, metalness: .9 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xb0b4b8, roughness: .35, metalness: .85 }),
};
const HL_SIGNTEX = HL_SIGNS.map(t => canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#b68e5e'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 40; i++) g.fillRect(rnd(0, w), rnd(0, h), rnd(10, 60), 2);
  g.fillStyle = '#1a1a1a'; g.font = '700 34px "Comic Sans MS", "Segoe Print", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; t.split('\n').forEach((l, i) => { g.save(); g.translate(w / 2, 52 + i * 52); g.rotate(rnd(-.05, .05)); g.fillText(l, 0, 0); g.restore(); }); }));
function homelessLook() {
  const sex = Math.random() < .2 ? 1 : 0, L = randomLook(sex);
  return Object.assign(L, { top: pick(['coat', 'jacket', 'hoodie', 'coat']), topC: pick([0x3a3328, 0x2a2e33, 0x4a3a2a, 0x3b4426, 0x55483a]), top2: pick([0x5a4a3a, 0x3a3a3a]), legs: pick(['trousers', 'jeans', 'tracksuit']), legC: pick([0x2a2a2a, 0x3a3a3a, 0x4a4030, 0x2e3a4a]),
    shoe: pick(['boot', 'sneaker']), shoeC: pick([0x2a2218, 0x3a3a3a]), hat: Math.random() < .6 ? 'beanie' : null, beard: sex ? 'none' : pick(['full', 'full', 'stubble']), hairC: pick([0x6a6a6a, 0x9a9a9a, 0x2a2018, 0x4a3a28]), glasses: 0, fat: rnd(.85, 1.02) });
}
// sitio: el lado de la fachada de una acera ancha, sin calzada cerca
function homelessSpot(px, pz) {
  for (let tries = 0; tries < 14; tries++) {
    const a = rnd(0, TAU), r = rnd(45, 120), x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r;
    const ne = nearestEdge(x, z, e => e.type === 'mn' || e.type === 'st' || e.type === 'av'); if (!ne || ne.e.sw < 3) continue;
    const e = ne.e, A = RG.nodes[e.a], t = cl((x - A.x) * e.ux + (z - A.z) * e.uz, 8, e.len - 8), side = Math.random() < .5 ? 1 : -1, rx = -e.uz * side, rz = e.ux * side, o = e.w / 2 + e.sw - .55;
    const sx = A.x + e.ux * t + rx * o, sz = A.z + e.uz * t + rz * o;
    if (!sideOk(sx, sz, .6) || HOMELESS.some(h => hyp(h.x - sx, h.z - sz) < 60) || hyp(sx - px, sz - pz) < 35) continue;
    return { x: sx, z: sz, h: Math.atan2(-rx, -rz), fx: -rx, fz: -rz }; // mira hacia la calle
  }
  return null;
}
function spawnHomeless(S) {
  const n = spawnNPC(homelessLook(), S.x, S.z, S.h, 'civ', { name: pick(HL_NAMES), st: 'sit', act: 'stand' });
  n.t = 1e9; n.homeless = 1; n.y = -.08;
  const g = new THREE.Group(), y0 = hAt(S.x, S.z); g.position.set(S.x, y0, S.z); g.rotation.y = S.h;
  const box = (mat, x, y, z, sx, sy, sz, ry = 0, rx = 0) => { const m = new THREE.Mesh(GEO.box, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, 0); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  box(HLM.card, 0, .012, -.1, 1.1, .02, 1.9, rnd(-.1, .1));                 // cartones en el suelo
  box(HLM.card, 0, .45, -.72, 1.0, .9, .03, 0, -.08);                        // cartón apoyado en la pared
  box(HLM.crate, 0, .2, -.2, .4, .4, .32);                                   // caja de fruta de asiento
  const bl = pick(HLM.blanket); box(bl, rnd(-.3, .3), .07, .45, .9, .12, .7, rnd(-.4, .4)); box(bl, .4, .12, -.45, .5, .22, .5, .3); // manta y saco
  for (let k = 0; k < 2 + ri(3); k++) { const b = new THREE.Mesh(GEO.sph, pick(HLM.bag)); b.scale.set(rnd(.16, .24), rnd(.18, .26), rnd(.14, .2)); b.position.set(rnd(.45, .7) * (k % 2 ? 1 : -1), .18, rnd(-.5, .1)); b.castShadow = true; g.add(b); }
  const cup = new THREE.Mesh(hg('hlcup', () => new THREE.CylinderGeometry(.05, .04, .11, 12, 1, true)), HLM.cup); cup.position.set(.15, .06, .62); g.add(cup);
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(hg('hlcoin', () => new THREE.CylinderGeometry(.012, .012, .003, 10)), HLM.coin); c.position.set(.15 + rnd(-.025, .025), .03 + k * .004, .62 + rnd(-.025, .025)); g.add(c); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(.5, .31), new THREE.MeshStandardMaterial({ map: pick(HL_SIGNTEX), roughness: .9 })); sg.position.set(-.25, .17, .66); sg.rotation.x = -1.1; g.add(sg);
  if (Math.random() < .4) { // carro del súper con sus cosas
    const cg = new THREE.Group(); cg.position.set(rnd(.9, 1.2) * (Math.random() < .5 ? 1 : -1), 0, -.25); cg.rotation.y = rnd(-.4, .4); g.add(cg);
    const c = (x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(GEO.box, HLM.steel); m.position.set(x, y, z); m.scale.set(sx, sy, sz); cg.add(m); };
    c(0, .5, 0, .55, .02, .85); c(-.27, .72, 0, .02, .45, .85); c(.27, .72, 0, .02, .45, .85); c(0, .72, .42, .55, .45, .02); c(0, .72, -.42, .55, .45, .02); c(0, 1.0, -.55, .55, .03, .03);
    for (const [x, z] of [[-.22, .35], [.22, .35], [-.22, -.35], [.22, -.35]]) { c(x, .27, z, .02, .45, .02); const w = new THREE.Mesh(GEO.cylX, VM.rubber); w.scale.set(.03, .1, .1); w.position.set(x, .05, z); cg.add(w); }
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(GEO.sph, pick(HLM.bag)); b.scale.set(.2, .18, .22); b.position.set(rnd(-.12, .12), .75 + k * .12, rnd(-.2, .2)); cg.add(b); }
  }
  scene.add(g);
  const H = { n, g, x: S.x, z: S.z, sayT: rnd(2, 6), given: 0 }; HOMELESS.push(H); return H;
}
function homelessUpdate(dt) {
  const px = player.x, pz = player.z;
  if (HOMELESS.length < 4 && Math.random() < dt * .4 && G.hour > 7 && G.hour < 23.5) { const S = homelessSpot(px, pz); if (S) spawnHomeless(S); }
  for (let i = HOMELESS.length - 1; i >= 0; i--) { const H = HOMELESS[i], n = H.n, d = hyp(H.x - px, H.z - pz);
    if (PEDS.indexOf(n) < 0 || d > 185) { if (PEDS.indexOf(n) >= 0) removeNPC(n); scene.remove(H.g); HOMELESS.splice(i, 1); continue; }
    if (n.dead || n.st === 'flee' || n.st === 'cower') continue;
    if (n.st !== 'sit') { n.st = 'sit'; n.t = 1e9; n.x = H.x; n.z = H.z; }
    // mira a quien pasa cerca y a veces pide
    if (d < 7 && !player.veh) { n.h += ad(n.h, Math.atan2(px - n.x, pz - n.z)) * Math.min(1, dt * 2); H.sayT -= dt; if (H.sayT <= 0) { H.sayT = rnd(9, 16); say3D(n, pick(HL_LINES)); } }
  }
}
function nearHomeless() { if (player.veh || G.inside || player.dead) return null; let best = null, bd = 2.3; for (const H of HOMELESS) { const d = hyp(H.x - player.x, H.z - player.z); if (d < bd && !H.n.dead && H.n.st === 'sit') { bd = d; best = H; } } return best; }
{ const _ni = nearInteract; nearInteract = function () { const H = nearHomeless(); if (H) return { label: `Dar 1 € a ${H.n.name}`, fn: () => giveHomeless(H) }; return _ni(); }; }
function giveHomeless(H) {
  if (player.cash < 1) { notify('No llevas suelto'); return; }
  player.cash -= 1; H.given++; say3D(H.n, pick(HL_THANKS)); AU.tone(1800, .05, .05, 'sine', 0, 0); AU.tone(2400, .06, .04, 'sine', .05, 0);
  const c = new THREE.Mesh(GEO.cylX, HLM.coin); c.scale.set(.003, .024, .024); c.position.set(.15 + rnd(-.03, .03), .04 + H.given * .004, .62 + rnd(-.03, .03)); H.g.add(c);
  if (H.given === 1 && typeof addExp === 'function') addExp(5);
}

// ---------------- gatos callejeros ----------------
const CATS = [], COLONIES = [];
const CAT_COATS = [[0xd2873a, 0xf0c080], [0x1a1a1a, 0x1a1a1a], [0x8a8a8a, 0xd0d0d0], [0xe8e2d8, 0xe8e2d8], [0x6a5040, 0xa08870], [0x2a2a2a, 0xeeeeee], [0xc87830, 0x1a1a1a]];
const CAT_GEO = { body: new THREE.SphereGeometry(1, 12, 9), leg: new THREE.CylinderGeometry(1, .8, 1, 6).translate(0, -.5, 0), ear: new THREE.ConeGeometry(1, 1, 4), tail: new THREE.CylinderGeometry(.6, 1, 1, 6).translate(0, .5, 0) };
const CAT_EYE = new THREE.MeshStandardMaterial({ color: 0x9ac040, emissive: 0x6a9a20, emissiveIntensity: .4, roughness: .2 });
function makeCat() {
  const [c1, c2] = pick(CAT_COATS), m = new THREE.MeshStandardMaterial({ color: c1, roughness: .85 }), m2 = new THREE.MeshStandardMaterial({ color: c2, roughness: .85 });
  if (c1 !== c2 && Math.random() < .6) m.map = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 0; y < h; y += 9) g.fillRect(0, y, w, 4); }); // atigrado
  const sz = rnd(.85, 1.1), g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.scale.setScalar(sz);
  const body = new THREE.Mesh(CAT_GEO.body, m); body.scale.set(.085, .09, .2); body.position.y = .2; b.add(body);
  const belly = new THREE.Mesh(CAT_GEO.body, m2); belly.scale.set(.07, .06, .16); belly.position.set(0, .16, .01); b.add(belly);
  const head = new THREE.Group(); head.position.set(0, .3, .2); b.add(head);
  const hd = new THREE.Mesh(CAT_GEO.body, m); hd.scale.set(.075, .065, .07); head.add(hd);
  const mz = new THREE.Mesh(CAT_GEO.body, m2); mz.scale.set(.04, .03, .035); mz.position.set(0, -.02, .05); head.add(mz);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(CAT_GEO.ear, m); e.scale.set(.03, .06, .02); e.position.set(s * .045, .06, -.005); e.rotation.z = -s * .25; head.add(e);
    const ey = new THREE.Mesh(CAT_GEO.body, CAT_EYE); ey.scale.set(.012, .012, .008); ey.position.set(s * .028, .012, .062); head.add(ey); }
  const legs = []; for (const [x, z] of [[-.045, .13], [.045, .13], [-.045, -.13], [.045, -.13]]) { const L = new THREE.Group(); L.position.set(x, .17, z); const l = new THREE.Mesh(CAT_GEO.leg, z > 0 ? m2 : m); l.scale.set(.018, .17, .018); L.add(l); b.add(L); legs.push(L); }
  const tail = new THREE.Group(); tail.position.set(0, .23, -.18); b.add(tail); const t1 = new THREE.Mesh(CAT_GEO.tail, m); t1.scale.set(.014, .2, .014); tail.add(t1);
  const tip = new THREE.Group(); tip.position.y = .2; tail.add(tip); const t2 = new THREE.Mesh(CAT_GEO.tail, m); t2.scale.set(.012, .14, .012); tip.add(t2);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, b, body, head, legs, tail, tip, sz, ph: rnd(0, 6), x: 0, z: 0, h: rnd(0, TAU), st: 'idle', t: rnd(1, 5), tx: 0, tz: 0, meowT: rnd(4, 15) };
}
// colonia: borde de un parque o zona verde junto a una acera
function colonySpot(px, pz) {
  for (let tries = 0; tries < 25; tries++) {
    const a = rnd(0, TAU), r = rnd(40, 130), x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r;
    if (mGet(x, z) !== M_PARK) continue;
    let nearWalk = false; for (let k = 0; k < 8 && !nearWalk; k++) { const b = k * PI / 4; for (const rr of [4, 8, 12]) if (mGet(x + Math.cos(b) * rr, z + Math.sin(b) * rr) === M_WALK) { nearWalk = true; break; } }
    if (!nearWalk || COLONIES.some(c => hyp(c.x - x, c.z - z) < 70) || hyp(x - px, z - pz) < 30) continue;
    return { x, z };
  }
  return null;
}
const COLM = { box: new THREE.MeshStandardMaterial({ color: 0x5a6a3a, roughness: .8 }), roof: new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: .7 }), bowl: new THREE.MeshStandardMaterial({ color: 0xd04040, roughness: .5 }), bowl2: new THREE.MeshStandardMaterial({ color: 0x3a70c0, roughness: .5 }), food: new THREE.MeshStandardMaterial({ color: 0x6a4020, roughness: 1 }), water: new THREE.MeshStandardMaterial({ color: 0x5a8aa8, roughness: .05, metalness: .3 }) };
const COL_SIGN = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e4f9a'; g.fillRect(0, 0, w, 30); g.fillStyle = '#fff'; g.font = '700 20px Arial'; g.textAlign = 'center'; g.fillText('COLONIA FELINA', w / 2, 22); g.fillStyle = '#222'; g.font = '600 15px Arial'; g.fillText('Gestionada por voluntarios', w / 2, 58); g.fillText('No molestar a los gatos', w / 2, 80); g.fillText('Ayuntamiento de Madrid', w / 2, 106); });
function spawnColony(S) {
  const g = new THREE.Group(), y0 = hAt(S.x, S.z); g.position.set(S.x, y0, S.z); g.rotation.y = rnd(0, TAU);
  const add = (geo, mat, x, y, z, sx, sy, sz, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // caseta de madera, cuencos de pienso y agua, cartel municipal
  add(GEO.box, COLM.box, 0, .3, 0, .9, .6, .7); add(GEO.box, COLM.roof, 0, .65, 0, 1.0, .06, .8, 0); const door = add(GEO.cyl, VM.dark, 0, .25, .351, .16, .02, .16); door.rotation.x = PI / 2;
  add(GEO.cyl, COLM.bowl, .8, .03, .5, .1, .06, .1); add(GEO.cyl, COLM.food, .8, .06, .5, .085, .01, .085);
  add(GEO.cyl, COLM.bowl2, 1.05, .03, .35, .1, .06, .1); add(GEO.cyl, COLM.water, 1.05, .058, .35, .085, .005, .085);
  const sg = add(GEO.plane, new THREE.MeshStandardMaterial({ map: COL_SIGN, side: THREE.DoubleSide }), -.8, .85, 0, .5, .25, 1, .4); const post = add(GEO.cylL, VM.dark, -.8, .45, -.02, .02, .9, .02);
  scene.add(g);
  const C = { x: S.x, z: S.z, g, cats: [] };
  const n = 3 + ri(5);
  for (let k = 0; k < n; k++) { const c = makeCat(); c.col = C; c.x = S.x + rnd(-3, 3); c.z = S.z + rnd(-3, 3); scene.add(c.g); CATS.push(c); C.cats.push(c); }
  COLONIES.push(C);
}
function catsUpdate(dt) {
  const px = player.veh ? player.veh.x : player.x, pz = player.veh ? player.veh.z : player.z;
  if (COLONIES.length < 3 && Math.random() < dt * .3) { const S = colonySpot(px, pz); if (S) spawnColony(S); }
  for (let i = COLONIES.length - 1; i >= 0; i--) { const C = COLONIES[i]; if (hyp(C.x - px, C.z - pz) > 200) { scene.remove(C.g); for (const c of C.cats) { scene.remove(c.g); const j = CATS.indexOf(c); if (j >= 0) CATS.splice(j, 1); } COLONIES.splice(i, 1); } }
  const run = !player.veh && hyp(player.vx || 0, player.vz || 0) > 3.5, loud = (G.T - (G.lastShot || -99)) < 3;
  for (const c of CATS) {
    const dpx = c.x - px, dpz = c.z - pz, dp = hyp(dpx, dpz);
    if (dp > 90) { c.g.visible = false; continue; } c.g.visible = true;
    let sp = 0; c.t -= dt;
    // susto: alguien corre cerca, un coche o un tiro → salen corriendo hacia la caseta y los arbustos
    if ((dp < (player.veh ? 9 : run ? 5 : 1.6) || loud && dp < 40) && c.st !== 'flee') { c.st = 'flee'; c.t = rnd(2.5, 4); const a = Math.atan2(dpx, dpz) + rnd(-.6, .6); c.tx = c.x + Math.sin(a) * 9; c.tz = c.z + Math.cos(a) * 9; }
    if (c.st === 'flee') { sp = 5.5; if (c.t <= 0) { c.st = 'idle'; c.t = rnd(3, 8); } }
    else if (c.st === 'walk') { sp = .55; if (c.t <= 0 || hyp(c.tx - c.x, c.tz - c.z) < .3) { c.st = pick(['idle', 'idle', 'sit', 'groom', 'lie']); c.t = rnd(4, 14); } }
    else if (c.t <= 0) { // pasea dentro de la colonia (y vuelve si se alejó)
      c.st = 'walk'; c.t = rnd(4, 9); const a = rnd(0, TAU), r = rnd(.5, 4); c.tx = c.col.x + Math.sin(a) * r; c.tz = c.col.z + Math.cos(a) * r; }
    if (sp) { const dx = c.tx - c.x, dz = c.tz - c.z, d = hyp(dx, dz); if (d > .05) { c.h += ad(c.h, Math.atan2(dx, dz)) * Math.min(1, dt * (sp > 2 ? 10 : 4)); const f = fw(c.h), nx = c.x + f[0] * sp * dt, nz = c.z + f[1] * sp * dt; const v = mGet(nx, nz); if (v !== M_ROAD && v !== M_BLD && v !== M_WATER) { c.x = nx; c.z = nz; } else c.t = 0; } }
    // animación: patas, cola, cabeza y posturas
    c.ph += sp * dt * 14; const sw = Math.min(1, sp) * .7; c.legs.forEach((L, k) => L.rotation.x = Math.sin(c.ph + (k === 0 || k === 3 ? 0 : PI)) * sw);
    const sit = c.st === 'sit' || c.st === 'groom', lie = c.st === 'lie';
    c.b.rotation.x = lerp(c.b.rotation.x, sit ? -.55 : 0, Math.min(1, dt * 5)); c.b.position.y = lerp(c.b.position.y, sit ? -.04 : lie ? -.13 : 0, Math.min(1, dt * 5));
    c.legs[2].rotation.x = c.legs[3].rotation.x = sit ? 1.1 : lie ? 1.4 : c.legs[2].rotation.x; if (lie) c.legs[0].rotation.x = c.legs[1].rotation.x = -1.3;
    c.tail.rotation.x = sp > 2 ? -1.2 : sit || lie ? 1.3 : -.4 + Math.sin(G.T * 1.3 + c.ph) * .15; c.tip.rotation.x = sp > 2 ? .2 : .5 + Math.sin(G.T * 2 + c.ph) * .3;
    c.head.rotation.x = c.st === 'groom' ? .6 + Math.sin(G.T * 6) * .15 : 0; c.head.rotation.y = c.st === 'idle' || sit ? Math.sin(G.T * .5 + c.ph) * .5 : 0;
    const y = hAt(c.x, c.z); c.g.position.set(c.x, y, c.z); c.g.rotation.y = c.h;
    // maullidos
    c.meowT -= dt; if (c.meowT <= 0) { c.meowT = rnd(10, 30); if (dp < 18) { const a = AU.att ? AU.att(c.x, c.z) : .5, f = rnd(650, 900) / c.sz; AU.tone(f, .35, .05 * a, 'triangle', 0, .72); AU.tone(f * 1.25, .2, .03 * a, 'sine', .05, .8); } }
  }
}
// los tiros asustan a los gatos
{ const _fb = fireBullets; fireBullets = function (...a) { G.lastShot = G.T; return _fb(...a); }; }
{ const _ru = realUpdate; realUpdate = function (dt) { _ru(dt); if (G.state === 'play' && !G.inside) { homelessUpdate(dt); catsUpdate(dt); } }; }
