// =====================================================================
//  PERSONAS VIVAS: mirada (cabeza + ojos con sacádicos) y parpadeo
//  - la gente de la calle te mira cuando pasas cerca o le hablas
//  - el jugador gira la cabeza hacia donde mira la cámara o hacia quien tiene al lado
//  - los ojos se adelantan a la cabeza, tiemblan con micro-sacádicos y parpadean
// =====================================================================
const _lkA = new THREE.Vector3(), _lkB = new THREE.Vector3(), _lkD = new THREE.Vector3();
function lifeLook(H, s, dt) {
  const L = H.life || (H.life = { hy: 0, hp: 0, w: 0, ey: 0, ep: 0, t: rnd(0, 5), tgt: null, tt: 0 });
  H.lkY = L.hy; H.lkP = L.hp; H.lkW = L.w;
  if (!H.root.parent || typeof player === 'undefined' || !player.H) return;
  const mode = s.mode || 'loco', busy = s.aim || s.punch > 0 || s.swing > 0 || s.dance || s.phone || mode === 'dead' || mode === 'sleep' || mode === 'swim' || mode === 'cower' || mode === 'bike' || mode === 'moto';
  H.root.getWorldPosition(_lkA); const hh = 1.58 * (H.hs || 1); _lkA.y += hh;
  let want = false, yaw = 0, pit = 0;
  const pd = _lkB.set(player.x, 0, player.z).distanceTo(_lkD.set(_lkA.x, 0, _lkA.z));
  if (!busy && (H === player.H || pd < 14)) {
    // objetivo: refrescado cada poco (no cada fotograma)
    L.tt -= dt;
    if (L.tt <= 0) { L.tt = rnd(.3, .7); L.tgt = null;
      if (H === player.H) {
        let best = 4.5; for (const n of PEDS) { if (n.dead || !n.H || !n.H.root.parent || n.H === H) continue; const d = Math.hypot(n.x - player.x, n.z - player.z); if (d < best) { const a = Math.atan2(n.x - player.x, n.z - player.z) - H.root.rotation.y; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 1.6) { best = d; L.tgt = n.H; } } }
        L.cam = !L.tgt && !player.veh && !G.cut;
      } else if (pd < 7 && !player.dead) L.tgt = player.H;
      else if (pd < 14 && Math.random() < .02) L.tgt = player.H; // a veces echan un vistazo de lejos
    }
    if (L.tgt && L.tgt.root.parent) { L.tgt.root.getWorldPosition(_lkB); _lkB.y += 1.58 * (L.tgt.hs || 1); want = true; }
    else if (H === player.H && L.cam && typeof cam !== 'undefined') { cam.getWorldDirection(_lkD); _lkB.copy(_lkA).addScaledVector(_lkD, 10); want = true; }
    if (want) { _lkD.subVectors(_lkB, _lkA); const a = Math.atan2(_lkD.x, _lkD.z) - H.root.rotation.y; yaw = Math.atan2(Math.sin(a), Math.cos(a)); pit = Math.atan2(_lkD.y, Math.hypot(_lkD.x, _lkD.z));
      if (Math.abs(yaw) > 1.9) want = false; }
  }
  // la cabeza gira despacio y no del todo; los ojos completan el giro
  const hyT = want ? cl(yaw, -1.05, 1.05) * .8 : 0, hpT = want ? cl(pit, -.5, .5) * .6 : 0, k = damp(want ? 3.2 : 2, dt);
  L.hy += (hyT - L.hy) * k; L.hp += (hpT - L.hp) * k; L.w += ((want ? 1 : 0) - L.w) * damp(3, dt);
  L.ey = want ? cl(yaw - L.hy, -.55, .55) : 0; L.ep = want ? cl(pit - L.hp, -.4, .4) : 0;
  H.lkY = L.hy; H.lkP = L.hp; H.lkW = L.w;
}
function lifeFace(H, s, dt) {
  const F = H.face, L = H.life; if (!F || !L) return;
  const d = cam.position.distanceTo(H.root.getWorldPosition(_lkA));
  if (d > 30) { if (!L.off) { L.off = 1; for (const f of F) f.m.morphTargetInfluences.fill(0); } return; } L.off = 0;
  // parpadeo: ~cada 2-6 s, a veces doble; cerrado al dormir, entornado al morir
  L.bt = (L.bt ?? rnd(.5, 4)) - dt;
  if (L.bt <= 0) { L.bk = .17; L.bt = Math.random() < .18 ? .3 : rnd(2, 6); }
  let bl = 0; if (L.bk > 0) { L.bk -= dt; const u = 1 - L.bk / .17; bl = u < .35 ? u / .35 : Math.max(0, 1 - (u - .35) / .65); }
  const mode = s.mode; if (mode === 'sleep') bl = 1; else if (mode === 'dead') bl = .8; else if (s.cower) bl = Math.max(bl, .5);
  // micro-sacádicos: saltos rápidos de la mirada, pequeños
  L.sq = (L.sq ?? 1) - dt; if (L.sq <= 0) { L.sq = rnd(.35, 2.2); L.sx = rnd(-.09, .09); L.sy = rnd(-.06, .06); if (!L.w || L.w < .3) { L.sx *= 3; L.sy *= 2; } }
  const tx = cl(L.ey + (L.sx || 0), -.55, .55), ty = cl(L.ep + (L.sy || 0), -.4, .4), k = Math.min(1, dt * 25);
  L.gx = (L.gx || 0) + (tx - (L.gx || 0)) * k; L.gy = (L.gy || 0) + (ty - (L.gy || 0)) * k;
  bl = Math.min(1, bl + Math.max(0, -L.gy) * .45); // al mirar abajo bajan los párpados
  const lx = L.gx / .7, ly = L.gy / .5;
  for (const f of F) { const I = f.m.morphTargetInfluences, D = f.d;
    if (D.blink_left != null) I[D.blink_left] = bl; if (D.blink_right != null) I[D.blink_right] = bl;
    if (D.look_left != null) { I[D.look_left] = Math.max(0, lx * LIFE_EYE_SIGN); I[D.look_right] = Math.max(0, -lx * LIFE_EYE_SIGN); I[D.look_up] = Math.max(0, ly); I[D.look_down] = Math.max(0, -ly); } }
}
let LIFE_EYE_SIGN = 1;
