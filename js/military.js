// =====================================================================
//  military.js — Base Aérea militar (junto a Barajas): pista, hangares
//  abovedados, torre, barracones, valla con garita y barrera, soldados.
//  Vehículos militares: carro de combate con torreta y cañón, VAMTAC,
//  camión militar, caza de combate con misiles y helicóptero artillado.
//  Entrar sin permiso → 4 estrellas ("zona militar restringida").
// =====================================================================
const MIL = { x0: 7000, x1: 8650, z0: -4560, z1: -3480, gate: [7060, -4020], olive: 0x4b5320, grey: 0x6b737a, inside: false };
AIRPORT.z1 = -3420; // el terreno se allana también bajo la base
Object.assign(VDEF, {
  tank: { n: 'Carro de combate', cls: 'car', L: 7.6, W: 3.6, H: 2.5, wb: 4.6, wr: .42, mass: 55000, pow: 7.5, vmax: 19, brk: 18, grip: 1.4, seat: [0, 1.75, -.6], prof: 'tank', hp: 6000, arm: 'cannon', heavyV: 1 },
  jeep: { n: 'VAMTAC militar', cls: 'car', L: 4.9, W: 2.2, H: 1.95, wb: 3.3, wr: .44, mass: 3500, pow: 14, vmax: 44, brk: 20, grip: 1.05, seat: [.45, .7, -.1], prof: 'suv', liv: 'army' },
  armytruck: { n: 'Camión militar', cls: 'car', L: 8.2, W: 2.5, H: 3.4, wb: 4.6, wr: .55, mass: 9000, pow: 6.5, vmax: 30, brk: 14, grip: .85, seat: [.55, 1.3, 2.75], prof: 'truck', liv: 'army' },
  apc: { n: 'Blindado 8x8 Dragón', cls: 'car', L: 8, W: 2.9, H: 2.9, wb: 5, wr: .58, mass: 26000, pow: 9, vmax: 28, brk: 18, grip: 1.1, seat: [0, 2.1, .4], prof: 'apc', hp: 3500, arm: 'gun' },
  cargoplane: { n: 'Avión de transporte militar', cls: 'plane', air: 1, L: 34, W: 40, H: 11, vtake: 52, vmax: 120, turn: .45, hp: 2500, seat: [-.5, 3.2, 13.5] },
  fighter: { n: 'Caza de combate', cls: 'plane', air: 1, L: 15.9, W: 11, H: 5.3, vtake: 72, vmax: 260, turn: 1.5, hp: 1600, seat: [0, 1.75, 4.6], arm: 'missile' },
  armyheli: { n: 'Helicóptero de ataque', cls: 'heli', air: 1, L: 14, W: 3, H: 3.6, hp: 1800, seat: [0, .8, 1.6], arm: 'gun' },
});
// ---------------------------------------------------------------------
//  modelos
// ---------------------------------------------------------------------
const MILMAT = {
  olive: new THREE.MeshStandardMaterial({ color: 0x4b5320, roughness: .78, metalness: .15 }),
  camo: new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#56603a'; g.fillRect(0, 0, w, h); for (const c of ['#3b4426', '#6e6a46', '#2a2e1e']) for (let i = 0; i < 14; i++) { g.fillStyle = c; g.beginPath(); const x = rnd(0, w), y = rnd(0, h); g.moveTo(x, y); for (let k = 0; k < 8; k++) g.lineTo(x + rnd(-40, 40), y + rnd(-30, 30)); g.fill(); } }, [1, 1]), roughness: .8, metalness: .1 }),
  grey: new THREE.MeshStandardMaterial({ color: 0x6b737a, roughness: .55, metalness: .35 }),
};
function buildTank(type, opt) {
  const d = VDEF[type], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const M = { paint: MILMAT.camo, olive: MILMAT.olive, dark: VM.dark, rubber: VM.rubber, glass: VM.glass, chrome: VM.chrome,
    head: new THREE.MeshStandardMaterial({ color: 0xdddddd, emissive: 0xfff6dc, emissiveIntensity: 0 }), tail: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff1a10, emissiveIntensity: .05 }),
    indL: new THREE.MeshStandardMaterial({ color: 0x8a4a00, emissive: 0xff9a00, emissiveIntensity: 0 }), indR: new THREE.MeshStandardMaterial({ color: 0x8a4a00, emissive: 0xff9a00, emissiveIntensity: 0 }) };
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] }, L = d.L, W = d.W, apc = d.prof === 'apc', yo = apc ? .55 : 0;
  // casco con frontal inclinado
  const hull = new THREE.Shape((apc ? [[-L / 2, .75], [L / 2 - .8, .75], [L / 2, 1.3], [L / 2 - .6, 2.2], [-L / 2 + .2, 2.25], [-L / 2, 1.9]] : [[-L / 2, .55], [L / 2 - .9, .55], [L / 2, 1.0], [L / 2 - .2, 1.55], [-L / 2 + .2, 1.6], [-L / 2, 1.3]]).map(p => new THREE.Vector2(p[0], p[1])));
  mb.k('paint').add(new THREE.ExtrudeGeometry(hull, { depth: W - 1.3, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }).translate(0, 0, -(W - 1.3) / 2).rotateY(-PI / 2), null, 0, 0, 0);
  if (apc) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = L / 2 - 1.3 - i * 1.65, wg = new THREE.Group(), spin = new THREE.Group(); wg.add(spin); wg.position.set(s * (W / 2 - .3), d.wr, z); g.add(wg);
      const w = new THREE.Mesh(hg('apcw', () => new THREE.CylinderGeometry(d.wr, d.wr, .5, 18).rotateZ(PI / 2)), VM.rubber); spin.add(w); const hb = new THREE.Mesh(hg('apch', () => new THREE.CylinderGeometry(.3, .3, .52, 10).rotateZ(PI / 2)), MILMAT.olive); spin.add(hb); P.wheels.push({ g: wg, spin, front: i < 2, s }); }
    mb.k('glass').add(GEO.box, null, 0, 1.95, L / 2 - .5, -.6, 0, 0, 1.6, .25, .05); }
  else mb.k('olive').add(GEO.box, null, 0, 1.6, 0, 0, 0, 0, W, .08, L - .6);                                       // guardabarros sobre cadenas
  if (!apc) for (const s of [-1, 1]) {
    mb.k('olive').add(GEO.box, null, s * (W / 2 - .05), 1.2, 0, 0, 0, 0, .08, .7, L - .8);                    // faldones laterales
    mb.k('dark').add(GEO.box, null, s * (W / 2 - .33), .45, 0, 0, 0, 0, .58, .9, L - .5);                   // cadena
    for (let i = 0; i < 7; i++) { const z = -L / 2 + .9 + i * (L - 1.8) / 6, wg = new THREE.Group(), spin = new THREE.Group(); wg.add(spin); wg.position.set(s * (W / 2 - .33), .42, z); g.add(wg);
      const w = new THREE.Mesh(hg('tankw', () => new THREE.CylinderGeometry(.38, .38, .6, 14).rotateZ(PI / 2)), VM.rubber); spin.add(w); const hb = new THREE.Mesh(hg('tankh', () => new THREE.CylinderGeometry(.18, .18, .62, 8).rotateZ(PI / 2)), MILMAT.olive); spin.add(hb);
      P.wheels.push({ g: wg, spin, front: false, s }); }
  }
  mb.k('dark').add(GEO.box, null, 0, 1.38, -L / 2 + .05, 0, 0, 0, W - 1.5, .4, .1);
  for (const s of [-1, 1]) { mb.k('head').add(GEO.box, null, s * 1.1, 1.45, L / 2 - .25, 0, 0, 0, .22, .14, .1); mb.k('tail').add(GEO.box, null, s * 1.2, 1.4, -L / 2 + .05, 0, 0, 0, .2, .1, .06); mb.k(s > 0 ? 'indL' : 'indR').add(GEO.box, null, s * 1.4, 1.45, L / 2 - .3, 0, 0, 0, .1, .1, .06); }
  mb.meshes(M, body, true);
  // torreta
  const tur = new THREE.Group(); tur.position.set(0, 1.62 + yo + (apc ? .1 : 0), apc ? .6 : -.4); if (apc) tur.scale.setScalar(.5); body.add(tur);
  const tb = new MB(), ts = new THREE.Shape([[-1.6, -1.5], [1.6, -1.5], [1.75, .9], [1.0, 2.0], [-1.0, 2.0], [-1.75, .9]].map(p => new THREE.Vector2(p[0], p[1])));
  tb.k('paint').add(new THREE.ExtrudeGeometry(ts, { depth: .85, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 1 }).rotateX(-PI / 2), null, 0, 0, 0);
  tb.k('olive').add(GEO.cyl, null, .7, 1.0, -.4, 0, 0, 0, .38, .18, .38); tb.k('dark').add(GEO.cyl, null, -.7, 1.0, -.2, 0, 0, 0, .32, .12, .32); tb.k('olive').add(GEO.box, null, 0, .55, -1.75, 0, 0, 0, 2.6, .6, .5);
  tb.k('dark').add(GEO.cylL, null, -.4, 1.4, -1.4, 0, 0, 0, .02, 1.2, .02);
  tb.meshes(M, tur, true);
  const gun = new THREE.Group(); gun.position.set(0, .45, 1.9); tur.add(gun);
  const gb = new MB(); gb.k('olive').add(GEO.cyl, null, 0, 0, 2.6, PI / 2, 0, 0, .1, 5.2, .1); gb.k('olive').add(GEO.cyl, null, 0, 0, 1.6, PI / 2, 0, 0, .17, .9, .17); gb.k('dark').add(GEO.cyl, null, 0, 0, 5.15, PI / 2, 0, 0, .13, .12, .13); gb.k('olive').add(GEO.box, null, 0, 0, .1, 0, 0, 0, .7, .55, .5); gb.meshes(M, gun, true);
  if (apc) gun.scale.set(.4, .4, .7);
  P.turret = tur; P.gun = gun; P.muzzle = new THREE.Vector3(0, 0, 5.3);
  P.seat = new THREE.Vector3(...d.seat); P.seatY = d.seat[1];
  return { g, P };
}
function buildFighter(type, opt) {
  const d = VDEF[type], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const M = { paint: MILMAT.grey, dark: VM.dark, glass: new THREE.MeshPhysicalMaterial({ color: 0x8a6a20, metalness: .9, roughness: .05, transparent: true, opacity: .6 }), rubber: VM.rubber, chrome: VM.chrome, white: VM.white,
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 }), tail: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }),
    indL: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff1010, emissiveIntensity: 1 }), indR: new THREE.MeshStandardMaterial({ color: 0x086a08, emissive: 0x10ff10, emissiveIntensity: 1 }), flame: new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0, blending: THREE.AdditiveBlending }) };
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] }, y = 1.75;
  mb.k('paint').add(lathe([[1e-4, -7.9], [.55, -7.6], [.75, -6], [.85, -2], [.8, 1.5], [.62, 3.8], [.42, 5.8], [.18, 7.4], [1e-4, 7.95]], 20), null, 0, y, 0, PI / 2, 0, 0, 1.15, 1, .95);
  mb.k('dark').add(GEO.cyl, null, 0, y, -7.85, PI / 2, 0, 0, .52, .25, .52);
  mb.k('glass').add(GEO.sph, null, 0, y + .55, 4.3, 0, 0, 0, .45, .42, 1.6);
  const wing = new THREE.Shape([new THREE.Vector2(0, 2.2), new THREE.Vector2(5.5, -4.6), new THREE.Vector2(5.5, -5.6), new THREE.Vector2(0, -6.4)]);
  for (const sx of [-1, 1]) { const wg = new THREE.ExtrudeGeometry(wing, { depth: .14, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 }).rotateX(PI / 2); if (sx < 0) wg.scale(-1, 1, 1); mb.k('paint').add(wg, null, 0, y - .25, 0); }
  const can = new THREE.Shape([new THREE.Vector2(0, .6), new THREE.Vector2(1.6, -.3), new THREE.Vector2(1.6, -.6), new THREE.Vector2(0, -.6)]);
  for (const sx of [-1, 1]) { const cg = new THREE.ExtrudeGeometry(can, { depth: .08, bevelEnabled: false }).rotateX(PI / 2); if (sx < 0) cg.scale(-1, 1, 1); mb.k('paint').add(cg, null, 0, y + .2, 4.8); }
  const fin = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-3.4, 0), new THREE.Vector2(-4.2, 3.2), new THREE.Vector2(-3.2, 3.2)]);
  mb.k('paint').add(new THREE.ExtrudeGeometry(fin, { depth: .12, bevelEnabled: false }).translate(0, 0, -.06).rotateY(-PI / 2), null, 0, y + .6, -3.8);
  for (const sx of [-1, 1]) { mb.k('dark').add(GEO.box, null, sx * .95, y - .35, 1.2, 0, 0, 0, .5, .6, 3); // tomas de aire
    for (const wx of [2.4, 4]) { mb.k('white').add(GEO.cyl, null, sx * wx, y - .55, -2.6, PI / 2, 0, 0, .1, 2.6, .1); mb.k('dark').add(GEO.cone, null, sx * wx, y - .55, -1.2, PI / 2, 0, 0, .1, .3, .1); } }
  for (const sx of [-1, 1]) mb.k(sx > 0 ? 'indL' : 'indR').add(GEO.sph, null, sx * 5.5, y - .25, -5.1, 0, 0, 0, .08, .08, .08);
  for (const [x, z] of [[-1.2, -1], [1.2, -1], [0, 5.2]]) { const w = new THREE.Mesh(GEO.cylX, VM.rubber); w.scale.set(.18, .32, .32); w.position.set(x, .32, z); body.add(w); mb.k('dark').add(GEO.box, null, x, .9, z, 0, 0, 0, .1, 1.2, .1); }
  mb.k('inter').add(GEO.box, null, 0, y + .1, 4.4, 0, 0, 0, .6, .3, .8);
  mb.meshes(Object.assign({ inter: VM.inter }, M), body, true);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(.45, 3, 12).rotateX(-PI / 2), M.flame); fl.position.set(0, y, -9.4); body.add(fl); P.flame = fl;
  P.seat = new THREE.Vector3(...d.seat); P.seatY = y;
  P.hardpoints = [new THREE.Vector3(-2.4, y - .7, -1), new THREE.Vector3(2.4, y - .7, -1), new THREE.Vector3(-4, y - .7, -1), new THREE.Vector3(4, y - .7, -1)];
  return { g, P };
}
const _buildCarMil = buildCar, _buildPlaneMil = buildPlane, _buildHeliMil = buildHeli;
buildCar = function (type, opt) { if (VDEF[type].prof === 'tank' || VDEF[type].prof === 'apc') return buildTank(type, opt); if (VDEF[type].liv === 'army') opt = Object.assign({}, opt, { col: MIL.olive }); return _buildCarMil(type, opt); };
buildPlane = function (type, opt) { if (type === 'fighter') return buildFighter(type, opt); const r = _buildPlaneMil(type, opt); if (type === 'cargoplane') { r.P.mats.paint.color.setHex(0x7a8288); r.P.mats.paint.clearcoat = 0; r.P.mats.paint.roughness = .6; r.P.mats.stripe.color.setHex(0x4b5320); } return r; };
buildHeli = function (type, opt) { const r = _buildHeliMil(type, opt); if (type === 'armyheli') { r.P.mats.paint.color.setHex(MIL.olive); r.P.mats.paint.clearcoat = 0; r.P.mats.paint.roughness = .75; r.P.mats.paint.metalness = .15;
  const s = new MB(); for (const sx of [-1, 1]) { s.k('dark').add(GEO.box, null, sx * .9, .9, .4, 0, 0, 0, 1.4, .08, .5); s.k('dark').add(GEO.cyl, null, sx * 1.5, .75, .5, PI / 2, 0, 0, .18, 1.6, .18); } s.k('dark').add(GEO.cyl, null, 0, .5, 3.4, PI / 2, 0, 0, .05, 1.2, .05); s.meshes({ dark: VM.dark }, r.P.body, true); } return r; };
// ---------------------------------------------------------------------
//  la base (se llama desde buildLandmarks → comparte materiales LMB)
// ---------------------------------------------------------------------
function buildMilitaryBase() {
  const L = lmMats(), B = MIL, F = (x, z, r = 0) => FR(x, z, r, hAt(x, z));
  // plataforma y pista militar
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(B.x1 - B.x0 - 40, B.z1 - B.z0 - 40).rotateX(-PI / 2), stdMat(0x5a5c56, .92)); ap.position.set((B.x0 + B.x1) / 2, .045, (B.z0 + B.z1) / 2); ap.receiveShadow = true; scene.add(ap);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(1400, 45).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#2b2d30'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e8e8'; for (let x = 0; x < w; x += 64) g.fillRect(x, 30, 34, 4); g.fillRect(0, 2, w, 2); g.fillRect(0, 60, w, 2); }, [6, 1]), roughness: .9 })); rw.position.set(7900, .06, -3640); rw.receiveShadow = true; scene.add(rw);
  // valla perimetral con postes y garita
  const per = [[B.x0, B.z0], [B.x1, B.z0], [B.x1, B.z1], [B.x0, B.z1], [B.x0, B.z0]];
  const fenceM = new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#9aa0a4'; g.lineWidth = 2; for (let i = -64; i < 128; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } }, [1, 1], true), transparent: true, alphaTest: .3, side: THREE.DoubleSide, metalness: .6, roughness: .4 });
  for (let i = 0; i < 4; i++) { const [ax, az] = per[i], [bx, bz] = per[i + 1], len = hyp(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, rot = Math.atan2(-uz, ux);
    for (let t = 0; t < len; t += 60) { const sl = Math.min(60, len - t), mx = ax + ux * (t + sl / 2), mz = az + uz * (t + sl / 2);
      if (i === 3 && Math.abs(mz - B.gate[1]) < 40) continue; // hueco de la entrada
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sl, 3), fenceM.clone()); m.material.map = fenceM.map.clone(); m.material.map.needsUpdate = true; m.material.map.repeat.set(sl / 3, 1); m.position.set(mx, hAt(mx, mz) + 1.5, mz); m.rotation.y = rot; scene.add(m); m.userData.abs = 1; bAdd(mx, mz, sl, .3, rot, 3);
      for (let k = 0; k <= sl; k += 4) { const x = ax + ux * (t + k), z = az + uz * (t + k); fb(LMB, 'steel', F(x, z), 0, 1.65, 0, .08, 3.3, .08); }
      fb(LMB, 'steel', F(mx, mz, rot), 0, 3.35, 0, sl, .05, .05); } }
  { const f = F(B.gate[0] + 14, B.gate[1] - 16); fbld(f, 0, 0, 5, 4, 1, { style: 0, col: 0xd8cfb8, fh: 3, roof: 1 }); fb(LMB, 'white', F(B.gate[0], B.gate[1] + 6), 0, 1.1, 0, .2, .2, 14); fb(LMB, 'red', F(B.gate[0], B.gate[1] - 1), 0, 1.1, 0, .22, .22, 1.6);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.6), new THREE.MeshStandardMaterial({ map: textTex('ZONA MILITAR · PROHIBIDO EL PASO', { bg: '#c8202a', col: '#fff', size: 30, w: 512, h: 96 }) })); sg.position.set(B.gate[0] - 3, hAt(B.gate[0], B.gate[1]) + 2.6, B.gate[1] - 22); sg.rotation.y = -PI / 2; scene.add(sg); sg.userData.abs = 1; }
  // hangares abovedados
  for (let k = 0; k < 4; k++) { const x = 7250 + k * 95, z = -4380, f = F(x, z);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 60, 24, 1, true, -PI / 2, PI).rotateX(-PI / 2), MILMAT.camo); roof.material.side = THREE.DoubleSide; roof.position.set(x, hAt(x, z), z); roof.castShadow = roof.receiveShadow = true; scene.add(roof); roof.userData.abs = 1;
    fb(LMB, 'concrete', f, 0, 11, -30, 44, 22, 1); for (const s of [-1, 1]) { bAdd(...f.w(s * 22, 0), 1.5, 60, 0, 18); } bAdd(...f.w(0, -30), 44, 1, 0, 22); }
  // torre de control, barracones, depósitos y mástil con bandera
  { const f = F(7700, -4470); fbld(f, 0, 0, 10, 10, 4, { style: 3, col: 0xb8b2a4, fh: 3.4, roof: 0 }); fb(LMB, 'glass', f, 0, 15.5, 0, 12, 3.4, 12); fb(LMB, 'dark', f, 0, 17.6, 0, 13, .5, 13); }
  for (let k = 0; k < 4; k++) fbld(F(7880 + k * 70, -4470), 0, 0, 50, 16, 2, { style: 0, col: 0xcfc4a8, fh: 3.2, roof: 1 });
  for (let k = 0; k < 3; k++) { const f = F(8450 + k * 40, -4440); fb(LMB, 'white', f, 0, 4, 0, 14, 8, 14, GEO.cyl); bAdd(...f.w(0, 0), 14, 14, 0, 8); }
  { const [fx, fz] = [7120, -4120]; fb(LMB, 'steel', F(fx, fz), 0, 7, 0, .15, 14, .15, GEO.cylL); WFX.flagMil = [fx, fz]; }
  // barreras de hormigón y sacos terreros junto a la entrada
  for (let k = 0; k < 8; k++) { const f = F(B.gate[0] + 25, B.gate[1] - 30 + k * 8); fb(LMB, 'concrete', f, 0, .55, 0, 1, 1.1, 3); bAdd(...f.w(0, 0), 1, 3, 0, 1.1); }
  for (let k = 0; k < 6; k++) { const f = F(B.gate[0] + 30 + k * 1.3, B.gate[1] + 20); fb(LMB, 'sand', f, 0, .3, 0, 1.2, .6, 2); }
  // helipuertos
  for (const [hx, hz] of [[8350, -4100], [8450, -4100]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(12, 32).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: textTex('H', { bg: '#3a3e36', col: '#f2f2f2', size: 110, w: 256, h: 256 }), roughness: .9 })); m.position.set(hx, hAt(hx, hz) + .08, hz); scene.add(m); m.userData.abs = 1; }
}
// ---------------------------------------------------------------------
//  flota y guardia
// ---------------------------------------------------------------------
function spawnMilitaryFleet() {
  const keep = v => { v.keep = 1; return v; };
  for (let k = 0; k < 3; k++) { const t = keep(spawnVehicle('tank', 7300 + k * 14, -4240, PI, { parked: 1 })); t.heavy = 1; t.armored = 1; }
  for (let k = 0; k < 3; k++) keep(spawnVehicle('jeep', 7400 + k * 7, -4160, PI / 2, { parked: 1 }));
  for (let k = 0; k < 2; k++) keep(spawnVehicle('apc', 7560 + k * 12, -4240, PI, { parked: 1 }));
  keep(spawnVehicle('cargoplane', 8250, -3830, PI / 2, { parked: 1 }));
  for (let k = 0; k < 2; k++) keep(spawnVehicle('armytruck', 7460 + k * 10, -4240, PI, { parked: 1 }));
  for (let k = 0; k < 3; k++) keep(spawnVehicle('fighter', 7650 + k * 40, -3760, PI / 2, { parked: 1 }));
  keep(spawnVehicle('armyheli', 8350, -4100, PI, { parked: 1 })); keep(spawnVehicle('armyheli', 8450, -4100, PI, { parked: 1 }));
}
function spawnSoldiers() {
  if (MIL.soldiers && MIL.soldiers.some(n => !n.dead)) return; MIL.soldiers = [];
  const spots = [[MIL.gate[0] + 6, MIL.gate[1] - 6], [MIL.gate[0] + 6, MIL.gate[1] + 6], [7300, -4200], [7700, -4420], [7980, -4420]];
  for (const [x, z] of spots) { const L = Object.assign(randomLook(0, 'cop'), { top: 'jacket', topC: 0x4b5320, top2: 0x3b4426, legs: 'trousers', legC: 0x4b5320, shoe: 'boot', shoeC: 0x1a1a1a, hat: 'beanie', glasses: 0 });
    const n = spawnNPC(L, x, z, -PI / 2, 'cop', { name: 'Soldado' }); giveNPCWeapon(n, 'm4'); n.keep = 1; n.st = 'idle'; n.t = 1e9; n.soldier = 1; MIL.soldiers.push(n); }
}
// ---------------------------------------------------------------------
//  armas de vehículos y entrada no autorizada
// ---------------------------------------------------------------------
const _mq = new THREE.Vector3(), _md = new THREE.Vector3(), _mo = new THREE.Vector3();
function militaryUpdate(dt) {
  const px = player.veh ? player.veh.x : player.x, pz = player.veh ? player.veh.z : player.z;
  const inB = !G.inside && px > MIL.x0 && px < MIL.x1 && pz > MIL.z0 && pz < MIL.z1 && (!player.veh || !player.veh.d.air || player.veh.y < 80);
  if (hyp(px - MIL.gate[0], pz - MIL.gate[1]) < 500 && G.state === 'play') spawnSoldiers();
  if (inB && !MIL.inside && G.state === 'play' && !player.dead) { MIL.inside = true; if (G.wanted < 4) { setWanted(4); notify('⚠ <b>ZONA MILITAR RESTRINGIDA</b> · ¡Los soldados abren fuego!', 6); } for (const n of MIL.soldiers || []) if (!n.dead) { n.hostile = true; n.st = 'engage'; } }
  if (!inB) MIL.inside = false;
  // torreta del carro siguiendo la cámara
  for (const v of VEHS) if (v.P.turret && !v.dead) { const tgt = v.driver === player ? ad(v.h, player.yaw) : 0; v.P.turret.rotation.y += ad(v.P.turret.rotation.y, tgt) * Math.min(1, dt * 1.6); if (v.driver === player) v.P.gun.rotation.x = cl(-player.pitch, -.15, .35); }
  for (const v of VEHS) if (v.P.flame) v.P.flame.material.opacity = v.driver ? cl(v.th || 0, 0, 1) * .8 : 0;
  // carros del Ejército (6★) disparan su cañón
  for (const t of VEHS) if (t.army && t.P.gun && !t.dead && t.copUnit) { t.armCd = (t.armCd || rnd(2, 4)) - dt; const tg = player.veh || player, d = hyp(tg.x - t.x, tg.z - t.z);
    t.P.turret.rotation.y += ad(t.P.turret.rotation.y, ad(t.h, Math.atan2(tg.x - t.x, tg.z - t.z))) * Math.min(1, dt * 1.2);
    if (t.armCd <= 0 && d < 160 && los(t.x, 2.5, t.z, tg.x, 1.2, tg.z)) { t.armCd = t.d.arm === 'cannon' ? rnd(4, 6) : .12; t.P.gun.updateWorldMatrix(true, false); const mz = t.P.gun.localToWorld(_mq.copy(t.P.muzzle)).clone(), ty = GY(tg.x, tg.z) + 1, e = d * .012;
      let dx = tg.x + rnd(-e, e) * 6 - mz.x, dy = ty - mz.y, dz = tg.z + rnd(-e, e) * 6 - mz.z; const L2 = Math.hypot(dx, dy, dz); dx /= L2; dy /= L2; dz /= L2;
      if (t.d.arm === 'cannon') { fireRocket(t, mz, mz.x, mz.y, mz.z, dx, dy, dz); AU.boom(t.x, t.z); } else fireBullets({ x: t.x, z: t.z, veh: t }, Object.assign({}, WBYID.lmg, { dmg: 18 }), mz.x, mz.y, mz.z, dx, dy, dz, .03 + e * .01, mz); } }
  // disparo desde el vehículo
  const v = player.veh; if (!v || !v.d.arm || !player.firing || UI.blocking()) return;
  v.armCd = (v.armCd || 0) - dt; if (v.armCd > 0) return;
  cam.getWorldDirection(_md); cam.getWorldPosition(_mo);
  if (v.d.arm === 'cannon') { v.armCd = 2.2; v.P.gun.updateWorldMatrix(true, false); const mz = v.P.gun.localToWorld(_mq.copy(v.P.muzzle)); fireRocket(player, mz.clone(), _mo.x, _mo.y, _mo.z, _md.x, _md.y, _md.z); AU.boom(); FX.shake = Math.max(FX.shake, .6); for (let i = 0; i < 20; i++) PFX.emit(mz.x, mz.y, mz.z, rnd(-3, 3), rnd(0, 3), rnd(-3, 3), rnd(1, 2), .6, 3, .7, .68, .62, .55, -.2, 1.2); }
  else if (v.d.arm === 'missile') { v.armCd = .7; v.hp_i = ((v.hp_i || 0) + 1) % v.P.hardpoints.length; v.mesh.updateWorldMatrix(true, true); const hp = v.P.body.localToWorld(_mq.copy(v.P.hardpoints[v.hp_i])), f = fw(v.h), cp = Math.cos(v.pitchA || 0);
    fireRocket(player, hp.clone(), hp.x + f[0] * 12, hp.y + Math.sin(v.pitchA || 0) * 12, hp.z + f[1] * 12, f[0] * cp, Math.sin(v.pitchA || 0), f[1] * cp); }
  else if (v.d.arm === 'gun') { v.armCd = .08; const w = WBYID.lmg; v.mesh.updateWorldMatrix(true, true); const mz = v.P.gun ? v.P.gun.localToWorld(_mq.copy(v.P.muzzle)) : v.P.body.localToWorld(_mq.set(0, .5, 4)); fireBullets(player, Object.assign({}, w, { dmg: 45, rng: 400 }), _mo.x + _md.x * 8, _mo.y + _md.y * 8, _mo.z + _md.z * 8, _md.x, _md.y, _md.z, .012, mz.clone()); }
}
