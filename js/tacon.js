// =====================================================================
//  tacon.js — "el tacón", el clásico de toda la vida de los GTA
//  De noche (21:00–6:00) hay chicas haciendo la calle en zonas conocidas
//  de Madrid. Para el coche a su lado y pita (H): se sube. Busca un sitio
//  tranquilo, para, y el coche se mueve… Te cuesta pasta y te sube la vida
//  por encima de 100. Todo fuera de cámara.
// =====================================================================
const TACON_SPOTS = [
  ['Calle de la Montera · Gran Vía', 40.4196, -3.7016],
  ['Calle de Desengaño', 40.4206, -3.7040],
  ['Casa de Campo', 40.4210, -3.7262],
  ['Calle del Capitán Haya', 40.4600, -3.6915],
  ['Paseo de la Castellana (noche)', 40.4560, -3.6900],
  ['Polígono de Méndez Álvaro', 40.3990, -3.6810],
];
const TAC = { spots: [], ride: null, cd: 0 };
function taconNight() { return G.hour >= 21 || G.hour < 6; }
function taconLook() {
  const o = randomLook(1);
  Object.assign(o, { top: pick(['tank', 'tank', 'jacket']), topC: pick([0xd81b60, 0xe53935, 0x111111, 0x8e24aa, 0xf5f5f5, 0xffc107]), legs: pick(['skirt', 'skirt', 'leggings']), legC: pick([0x111111, 0x1a1a1a, 0xc2185b, 0x5d4037]), shoe: 'boot', shoeC: pick([0x111111, 0xb71c1c, 0xf5f5f5]), hat: null, hair: pick(['long', 'long', 'curly', 'pony']), glasses: 0, fat: rnd(.92, 1.02) });
  return o;
}
function taconBuild() {
  TAC.spots = TACON_SPOTS.map(([n, la, lo]) => { const [x, z] = LL(la, lo), ne = nearestEdge(x, z, e => e.sw > 0 && e.type !== 'hw' && e.type !== 'ring'); if (!ne) return null;
    const nx = -ne.e.uz, nz = ne.e.ux, s = ((x - ne.x) * nx + (z - ne.z) * nz) >= 0 ? 1 : -1, off = ne.e.w / 2 + 1.2;
    return { n, x: ne.x + nx * off * s, z: ne.z + nz * off * s, ux: ne.e.ux, uz: ne.e.uz, h: Math.atan2(-nx * s, -nz * s), list: [] }; }).filter(Boolean);
}
const TACON_LINES = ['¿Qué pasa, guapo?', '¿Vienes o qué?', '¿Buscas compañía?', 'Hola, cariño', 'Ey, ven aquí, guapo'];
function taconPeds() {
  const night = taconNight();
  for (const s of TAC.spots) {
    s.list = s.list.filter(n => PEDS.includes(n) && !n.dead && !n.taconGone);
    const d = hyp(s.x - player.x, s.z - player.z);
    if (night && d < 230 && d > 60 && s.list.length < 3 && !G.inside) {
      for (let i = s.list.length; i < 3; i++) { const t = (i - 1) * 7 + rnd(-1.5, 1.5), x = s.x + s.ux * t, z = s.z + s.uz * t;
        const n = spawnNPC(taconLook(), x, z, s.h + rnd(-.5, .5), 'civ'); n.st = 'idle'; n.t = 1e9; n.stay = 1; n.keep = 1; n.act = pick(['stand', 'stand', 'phone']); n.tacon = s; s.list.push(n); }
    }
    if ((!night && d > 80) || d > 320) { for (const n of s.list) if (n !== (TAC.ride && TAC.ride.n)) { n.keep = 0; n.stay = 0; n.taconGone = 1; removeNPC(n); } s.list = s.list.filter(n => TAC.ride && n === TAC.ride.n); }
  }
}
function taconNearest(v) { let best = null, bd = 7; for (const s of TAC.spots) for (const n of s.list) { if (n.dead || n.st === 'flee' || n.st === 'cower') continue; const d = hyp(n.x - v.x, n.z - v.z); if (d < bd) { bd = d; best = n; } } return best; }
function taconPickUp(v, n) {
  if (G.wanted) { say3D(n, pick(['¡Con la poli detrás ni de coña!', 'Vete, que vas caliente', '¡Lárgate!'])); TAC.cd = G.T + 4; return; }
  if (player.cash < 20) { say3D(n, '¿Sin un duro? Anda, tira'); TAC.cd = G.T + 4; return; }
  say3D(n, pick(['Venga, vamos', 'Vale, cariño, ¿a dónde?', 'Sube, guapo… bueno, subo yo']));
  scene.remove(n.H.root); n.hidden = 1; n.keep = 1; n.stay = 1; n.x = v.x; n.z = v.z;
  TAC.ride = { n, v, st: 'drive', t: 0, paid: 0 };
  notify('Se ha subido. <b>Busca un sitio tranquilo</b> (sin gente ni policía cerca) y para el coche.', 6);
}
function taconDrop(msg) {
  const R = TAC.ride; if (!R) return; TAC.ride = null; const n = R.n, v = R.v;
  if (v.P && v.P.body) v.P.body.rotation.z = 0;
  if (PEDS.includes(n) && !n.dead) { const f = fw(v.h); n.x = v.x + f[1] * 2; n.z = v.z - f[0] * 2; n.h = v.h; n.H.root.position.set(n.x, hAt(n.x, n.z), n.z); scene.add(n.H.root); n.hidden = 0; n.stay = 0; n.keep = 0; n.taconGone = 1; n.st = 'idle'; n.t = 1; if (msg) say3D(n, msg); }
  TAC.cd = G.T + 6;
}
function taconQuiet(v) {
  for (const n of PEDS) if (n !== TAC.ride.n && !n.dead && !n.seated && hyp(n.x - v.x, n.z - v.z) < (n.role === 'cop' ? 45 : 22)) return false;
  return true;
}
function taconUpdate(dt) {
  if (G.state !== 'play') return;
  if (!TAC.spots.length && typeof RG !== 'undefined' && RG.edges && RG.edges.length) taconBuild();
  TAC.pT = (TAC.pT || 0) - dt; if (TAC.pT <= 0) { TAC.pT = 1; taconPeds(); }
  const v = player.veh, R = TAC.ride;
  if (R) {
    if (!v || v !== R.v || v.dead || player.dead || R.n.dead) { taconDrop(player.dead ? null : 'Paso, me piro'); return; }
    if (G.wanted) { taconDrop('¡Para, para, que me bajo! ¡La poli!'); return; }
    const spd = Math.abs(v.spd || hyp(v.vx, v.vz));
    if (R.st === 'drive') { R.t += dt;
      if (spd < .4 && R.t > 2 && taconQuiet(v)) { R.st = 'busy'; R.t = 0; R.tick = 0; notify('El coche empieza a moverse… 👀', 3); }
      else if (spd < .4 && R.t > 2 && !R.hintT) { R.hintT = 1; notify('Aquí hay mucha gente. Busca un sitio más apartado.', 4); }
      if (spd > 1) R.hintT = 0;
      if (R.t > 150) taconDrop('Mira, me bajo, que no tengo toda la noche'); }
    else if (R.st === 'busy') {
      if (spd > 1.5) { taconDrop('¡Eh! ¿A dónde vas? Bájame aquí'); return; }
      R.t += dt; R.tick += dt;
      if (v.P && v.P.body) { v.P.body.rotation.z = Math.sin(R.t * 9) * .035; v.P.body.position.y += Math.abs(Math.sin(R.t * 9)) * .03; }
      if (R.tick >= 1) { R.tick -= 1;
        if (player.cash < 15) { taconDrop('¿Ya no te queda pasta? Pues hasta aquí'); return; }
        addMoney(-15); R.paid += 15; player.hp = Math.min(125, player.hp + 6);
        if (player.hp >= 125) { taconDrop(pick(['Bueno, guapo, ha sido un placer', 'Hasta otra, cariño', 'Ya sabes dónde estoy'])); notify(`Vida al máximo (125). Te ha costado <b>${R.paid} €</b>.`, 5); if (typeof bump === 'function') try { bump('tacon'); } catch (e) {} } }
    }
    return;
  }
  // recoger: parado al lado de una chica y pitando
  if (v && v.d.cls === 'car' && v.driver === player && G.T > TAC.cd && taconNight()) {
    const n = taconNearest(v), spd = Math.abs(v.spd || hyp(v.vx, v.vz));
    if (n && spd < 2) {
      if (!TAC.hint || G.T - TAC.hint > 20) { TAC.hint = G.T; say3D(n, pick(TACON_LINES)); notify('Pita (<b>H</b>) para que se suba.', 4); }
      if (keys.KeyH) taconPickUp(v, n);
    }
  }
}
