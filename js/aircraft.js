// =====================================================================
//  aircraft.js — modelos realistas de los helicópteros (civil, policía y
//  de ataque), el caza de combate y los blindados (carro y 8x8), más
//  las abolladuras para cualquier vehículo que no sea un turismo.
//  Sustituye a buildHeli / buildFighter / buildTank (se carga después
//  de vehicles.js, planes.js y military.js).
// =====================================================================
const ACM = { // materiales compartidos
  rotor: new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: .55, metalness: .3 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x8d9298, roughness: .38, metalness: .85 }),
  gun: new THREE.MeshStandardMaterial({ color: 0x2a2d2f, roughness: .45, metalness: .75 }),
  track: new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#1b1c1d'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = '#3a3b3c'; g.fillRect(4, y + 2, w - 8, 9); g.fillStyle = '#58595a'; g.fillRect(w / 2 - 6, y + 4, 12, 5); } }, [1, 8]), roughness: .9, metalness: .1 }),
  nozzle: new THREE.MeshStandardMaterial({ color: 0x4a4542, roughness: .35, metalness: .9 }),
  radome: new THREE.MeshStandardMaterial({ color: 0x5a6066, roughness: .5, metalness: .2 }),
  white: new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: .45, metalness: .1 }),
};
// camuflaje boscoso del Ejército de Tierra (manchas grandes, tonos claros para que se lea bien al sol)
const CAMO_TEX = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#6f705a'; g.fillRect(0, 0, w, h);
  for (const [c, n, s] of [['#55594a', 18, 90], ['#8c8468', 12, 70], ['#3c3e34', 14, 60]]) for (let i = 0; i < n; i++) { g.fillStyle = c; g.beginPath(); const x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 10; k++) g.lineTo(x + (Math.random() - .5) * s * 2, y + (Math.random() - .5) * s * 1.4); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 600; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }, [.35, .35]);
const camoMat = () => new THREE.MeshStandardMaterial({ map: CAMO_TEX, roughness: .78, metalness: .12 });
const lightMats = (navL = 0x20ff40, navR = 0xff2020) => ({
  head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 }),
  tail: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }),
  indL: new THREE.MeshStandardMaterial({ color: 0x0a4a0a, emissive: navL, emissiveIntensity: 1 }),
  indR: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: navR, emissiveIntensity: 1 }) });
const scaleProf = (prof, k) => prof.map(p => [p[0], p[1] * k, p[2], p[3]]);
// pala de rotor: estrecha, con torsión y punta en flecha (a lo largo de +x desde el buje)
function bladeGeo(len, chord, th = .05) {
  const g = new THREE.BoxGeometry(len, th, chord, 8, 1, 1).translate(len / 2, 0, 0), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), t = x / len; // torsión y punta
    const tw = -.12 * t, z = a.getZ(i), y = a.getY(i); a.setY(i, y + z * Math.sin(tw)); if (t > .94) a.setZ(i, z * (1 - (t - .94) * 6) - (t - .94) * chord * 2); }
  g.computeVertexNormals(); return g;
}
function rotorHead(par, n, R, chord, hubR, mat = ACM.rotor) {
  const rot = new THREE.Group(); par.add(rot);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(hubR, hubR * 1.15, .28, 12), ACM.metal); rot.add(hub);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(hubR * .9, 12, 8, 0, TAU, 0, PI / 2), ACM.metal); cap.position.y = .14; rot.add(cap);
  const bg = bladeGeo(R - hubR, chord);
  for (let k = 0; k < n; k++) { const a = k / n * TAU, arm = new THREE.Group(); arm.rotation.y = a; rot.add(arm);
    const grip = new THREE.Mesh(GEO.box, ACM.metal); grip.scale.set(.5, .12, .18); grip.position.x = hubR + .15; arm.add(grip);
    const b = new THREE.Mesh(bg, mat); b.position.x = hubR + .3; b.rotation.x = .06; b.castShadow = true; arm.add(b); }
  const blur = new THREE.Mesh(new THREE.RingGeometry(hubR + .3, R, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x151515, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); rot.add(blur);
  return { rot, blur };
}
// rueda con buje (para trenes de aterrizaje)
function acWheel(body, x, y, z, r, w) { const wm = new THREE.Mesh(GEO.cylX, VM.rubber); wm.scale.set(w, r * 2, r * 2); wm.position.set(x, y, z); body.add(wm); const hb = new THREE.Mesh(GEO.cylX, ACM.metal); hb.scale.set(w * 1.05, r * 1.1, r * 1.1); hb.position.set(x, y, z); body.add(hb); }

// ---------------------------------------------------------------------
//  HELICÓPTEROS
// ---------------------------------------------------------------------
buildHeli = function (type, opt = {}) {
  const d = VDEF[type], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  return type === 'armyheli' ? buildAttackHeli(d, g, body, opt) : buildUtilHeli(d, g, body, opt, d.liv === 'police');
};
// ligero bimotor de cabina amplia y rotor de cola carenado (tipo Policía / Helimadrid)
function buildUtilHeli(d, g, body, opt, pol) {
  const col = pol ? 0x0d2f7a : (opt.col || pick([0xc0392b, 0x1b2a4a, 0xf2f2f2, 0x2a2a2a, 0xd9a400]));
  const paint = new THREE.MeshPhysicalMaterial({ color: col, metalness: .45, roughness: .28, clearcoat: 1, clearcoatRoughness: .12 });
  const stripe = new THREE.MeshStandardMaterial({ color: pol ? 0xf2f2f2 : col === 0xf2f2f2 ? 0x1b2a4a : 0xf2f2f2, roughness: .35, metalness: .2 });
  const M = Object.assign({ paint, stripe, dark: VM.dark, glass: VM.glass, chrome: VM.chrome, inter: VM.inter, rubber: VM.rubber, metal: ACM.metal, rev: VM.dark }, lightMats());
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] };
  // cabina: morro redondeado y bajo, techo alto, trasera que se estrecha hacia el botalón
  const cab = [[-2.0, .34, 1.72, 1.15], [-1.7, .62, 1.6, 1.18], [-1.1, .86, 1.47, 1.2], [-.2, .94, 1.42, 1.2], [.7, .93, 1.38, 1.18], [1.4, .86, 1.3, 1.13], [1.95, .7, 1.18, 1.06], [2.35, .48, 1.06, 1], [2.58, .22, .98, 1], [2.64, .01, .96, 1]];
  mb.k('paint').add(planeTube(cab, 28), null, 0, 0, 0, 0, 0, 0, 1.02, 1, 1);
  // librea: franja lateral
  mb.k('stripe').add(planeTube(scaleProf(cab.slice(1, 8), 1.006), 28, PI * .6, PI * .68), null, 0, 0, 0, 0, 0, 0, 1.02, 1, 1);
  mb.k('stripe').add(planeTube(scaleProf(cab.slice(1, 8), 1.006), 28, -PI * .68, -PI * .6), null, 0, 0, 0, 0, 0, 0, 1.02, 1, 1);
  // cristales: parabrisas envolvente, ventanas de burbuja inferiores y puertas acristaladas
  mb.k('glass').add(planeTube(scaleProf(cab.slice(5, 10), 1.008), 28, -PI * .5, PI * .5), null, 0, 0, 0, 0, 0, 0, 1.02, 1, 1);
  mb.k('glass').add(planeTube(scaleProf(cab.slice(6, 9), 1.01), 20, PI * .72, PI * 1.28), null, 0, 0, 0, 0, 0, 0, 1.02, 1, 1);
  for (const s of [1, -1]) mb.k('glass').add(planeTube(scaleProf(cab.slice(2, 6), 1.008), 10, s * PI * .3, s * PI * .52), null, 0, 0, 0, 0, 0, 0, 1.02, 1, 1);
  // marcos de las puertas
  for (const s of [-1, 1]) for (const z of [-1.15, .15, 1.35]) mb.k('dark').add(GEO.box, null, s * .94, 1.45, z, 0, 0, 0, .03, 1.0, .05);
  // carenado de motores y escapes
  mb.k('paint').add(planeTube([[-2.3, .05, 2.4, .7], [-1.9, .42, 2.45, .7], [-.6, .55, 2.5, .72], [.6, .52, 2.48, .7], [1.2, .3, 2.42, .7], [1.4, .02, 2.38, .7]], 16), null, 0, 0, 0);
  for (const s of [-1, 1]) { mb.k('dark').add(GEO.cyl, null, s * .38, 2.62, -2.05, PI / 2 + .3, 0, 0, .12, .35, .12); mb.k('dark').add(GEO.box, null, s * .5, 2.5, .1, 0, 0, 0, .05, .18, .7); }
  // botalón de cola con aleta, estabilizador con derivas y rotor carenado (fenestron)
  mb.k('paint').add(planeTube([[-6.4, .2, 1.95, 1.1], [-5.2, .22, 1.9, 1.1], [-3.4, .28, 1.8, 1.1], [-2.2, .42, 1.72, 1.1], [-1.7, .5, 1.68, 1.1]], 16), null, 0, 0, 0);
  const fen = new THREE.Mesh(new THREE.TorusGeometry(.48, .16, 10, 28).rotateY(PI / 2), paint); fen.position.set(0, 2.15, -6.75); fen.scale.set(1.6, 1, 1); body.add(fen);
  mb.k('paint').add(wingGeo(1.25, 1.2, .7, .9, .12).rotateZ(PI / 2), null, 0, 2.55, -6.25);
  mb.k('dark').add(GEO.cyl, null, 0, 2.15, -6.75, 0, 0, PI / 2, .34, .2, .34);
  const stab = wingGeo(1.15, .7, .5, .15, .1); for (const gg of [stab, mirrorX(stab)]) mb.k('paint').add(gg, null, 0, 1.92, -5.2);
  for (const s of [-1, 1]) mb.k('stripe').add(wingGeo(.5, .6, .45, .2, .1).rotateZ(PI / 2), null, s * 1.17, 1.72, -5.15);
  // patines: tubos con la punta doblada y travesaños curvados
  for (const s of [-1, 1]) {
    mb.k('metal').add(GEO.cylL, null, s * 1.02, .08, -.1, PI / 2, 0, 0, .055, 3.4, .055);
    mb.k('metal').add(GEO.cylL, null, s * 1.02, .2, 1.75, PI / 2 - .7, 0, 0, .055, .5, .055);
    for (const z of [-.9, .8]) { mb.k('metal').add(GEO.cylL, null, s * .9, .45, z, 0, 0, s * .45, .05, .8, .05); mb.k('metal').add(GEO.cylL, null, s * .5, .75, z, 0, 0, s * 1.2, .05, .6, .05); }
    mb.k('dark').add(GEO.box, null, s * .99, 1.22, -.5, 0, 0, 0, .04, .04, 1.4); // asidero / raíl de puerta
  }
  // luces de navegación, faro de aterrizaje y anticolisión
  mb.k('indL').add(GEO.sph, null, 1.18, 1.9, -5.2, 0, 0, 0, .06, .06, .08); mb.k('indR').add(GEO.sph, null, -1.18, 1.9, -5.2, 0, 0, 0, .06, .06, .08);
  mb.k('tail').add(GEO.sph, null, 0, 1.95, -7.3, 0, 0, 0, .06, .06, .06); mb.k('head').add(GEO.sph, null, 0, .4, 2.0, 0, 0, 0, .12, .06, .12);
  // interior: asientos, consola y tablero
  for (const s of [-1, 1]) for (const z of [1.1, -.2]) { mb.k('inter').add(GEO.box, null, s * .42, .62, z, 0, 0, 0, .5, .12, .5); mb.k('inter').add(GEO.box, null, s * .42, .95, z - .25, -.15, 0, 0, .5, .65, .1); }
  mb.k('dark').add(GEO.box, null, 0, 1.15, 1.75, -.5, 0, 0, 1.3, .35, .25);
  if (pol) { // foco buscador y cámara térmica bajo el morro, franja de cuadros
    mb.k('dark').add(GEO.sph, null, 0, .42, 1.75, 0, 0, 0, .24, .24, .24); mb.k('chrome').add(GEO.cyl, null, .55, .5, 1.6, PI / 2, 0, 0, .16, .35, .16);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .7), new THREE.MeshStandardMaterial({ map: liveryTex('police'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    for (const s of [-1, 1]) { const c = m.clone(); c.position.set(s * 1.0, 1.05, -.4); c.rotation.y = s * PI / 2; body.add(c); }
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .5), new THREE.MeshStandardMaterial({ map: textTex('POLICÍA', { col: '#ffffff', size: 70, w: 512, h: 128 }), transparent: true, polygonOffset: true, polygonOffsetFactor: -3 }));
    for (const s of [-1, 1]) { const c = pl.clone(); c.position.set(s * .37, 1.98, -4.0); c.rotation.y = s * PI / 2; body.add(c); }
  } else {
    const rg = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .4), new THREE.MeshStandardMaterial({ map: regTex('EC-' + String.fromCharCode(65 + ri(26), 65 + ri(26), 65 + ri(26)), '#222'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    for (const s of [-1, 1]) { const c = rg.clone(); c.position.set(s * .36, 1.95, -4.2); c.rotation.y = s * PI / 2; body.add(c); }
  }
  mb.meshes(M, body, true);
  { const bc = new THREE.Mesh(GEO.sph, PLANE_FX.beacon); bc.scale.set(.09, .06, .12); bc.position.set(0, 2.95, -1.8); body.add(bc); const bc2 = bc.clone(); bc2.position.set(0, .3, -1.2); body.add(bc2); }
  // mástil y rotor principal de 4 palas
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.11, .14, .55, 10), ACM.metal); mast.position.set(0, 2.95, 0); body.add(mast);
  const rh = new THREE.Group(); rh.position.set(0, 3.22, 0); body.add(rh); const R = rotorHead(rh, 4, 5.2, .32, .32);
  // rotor de cola dentro del carenado (gira en el eje x)
  const tr = new THREE.Group(); tr.position.set(0, 2.15, -6.75); body.add(tr);
  for (let k = 0; k < 8; k++) { const b = new THREE.Mesh(GEO.box, ACM.rotor); b.scale.set(.03, .4, .08); b.position.y = .2; const a = new THREE.Group(); a.rotation.x = k / 8 * TAU; a.add(b); tr.add(a); }
  P.rotor = R.rot; P.blur = R.blur; P.rotor2 = tr; P.seat = new THREE.Vector3(...d.seat); P.swGrips = null; P.dentGen = 1;
  if (pol) { P.spot = new THREE.SpotLight(0xe8f4ff, 0, 160, .28, .5, 1); P.spot.position.set(0, .3, 1.8); body.add(P.spot, P.spot.target); P.spot.target.position.set(0, -10, 8); }
  return { g, P };
}
// helicóptero de ataque (tipo Tigre del Ejército): cabina en tándem, alas cortas con armas, cañón en barbilla
function buildAttackHeli(d, g, body, opt) {
  const camo = camoMat();
  const M = Object.assign({ paint: camo, olive: MILMAT.olive, dark: VM.dark, glass: new THREE.MeshPhysicalMaterial({ color: 0x3a4a40, metalness: .2, roughness: .05, transparent: true, opacity: .55, clearcoat: 1 }), chrome: VM.chrome, inter: VM.inter, rubber: VM.rubber, metal: ACM.metal, gun: ACM.gun, white: ACM.white, rev: VM.dark }, lightMats());
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] };
  // fuselaje estrecho y alto, morro afilado con sensor
  const fus = [[-3.4, .25, 1.9, 1.3], [-2.6, .55, 1.75, 1.45], [-1.2, .72, 1.6, 1.55], [.4, .72, 1.5, 1.55], [1.8, .64, 1.38, 1.5], [2.9, .5, 1.25, 1.4], [3.7, .32, 1.12, 1.3], [4.15, .12, 1.05, 1.2], [4.25, .01, 1.03, 1]];
  mb.k('paint').add(planeTube(fus, 24), null, 0, 0, 0, 0, 0, 0, .82, 1, 1);
  // cabinas en tándem (artillero delante y bajo, piloto detrás y alto)
  mb.k('glass').add(GEO.sph, null, 0, 2.2, 2.55, -.08, 0, 0, .55, .55, 1.15);
  mb.k('glass').add(GEO.sph, null, 0, 2.55, 1.05, -.08, 0, 0, .55, .6, 1.1);
  mb.k('olive').add(GEO.box, null, 0, 2.6, 1.8, 0, 0, 0, .9, .1, .12); mb.k('olive').add(GEO.box, null, 0, 2.95, .4, 0, 0, 0, .9, .1, .12);
  // motores laterales con tomas y escapes
  for (const s of [-1, 1]) { mb.k('paint').add(planeTube([[-2.4, .05, 0, 1], [-2.0, .36, 0, 1], [-.2, .42, 0, 1], [.5, .34, 0, 1], [.7, .05, 0, 1]], 14), null, s * .62, 2.45, 0);
    mb.k('dark').add(GEO.cyl, null, s * .62, 2.45, .62, PI / 2, 0, 0, .26, .06, .26); mb.k('dark').add(GEO.cyl, null, s * .75, 2.55, -2.45, PI / 2, 0, s * .4, .2, .4, .2); }
  // alas cortas con lanzacohetes y misiles
  const sw = wingGeo(1.6, 1.1, .8, .2, .12, -.08, .5); for (const gg of [sw, mirrorX(sw)]) mb.k('paint').add(gg, null, 0, 1.55, .4);
  for (const s of [-1, 1]) {
    mb.k('olive').add(GEO.cyl, null, s * 1.35, 1.12, -.1, PI / 2, 0, 0, .3, 1.7, .3); mb.k('dark').add(GEO.cyl, null, s * 1.35, 1.12, .76, PI / 2, 0, 0, .27, .03, .27);
    for (const k of [0, 1]) { const x = s * (1.95 + k * .28); mb.k('white').add(GEO.cyl, null, x, 1.2, 0, PI / 2, 0, 0, .09, 1.6, .09); mb.k('dark').add(GEO.cone, null, x, 1.2, .9, PI / 2, 0, 0, .09, .25, .09); }
    mb.k('dark').add(GEO.box, null, s * 1.35, 1.42, -.1, 0, 0, 0, .1, .3, .6); mb.k('dark').add(GEO.box, null, s * 2.08, 1.42, -.1, 0, 0, 0, .1, .3, .6);
  }
  // botalón, deriva con rotor de cola a babor y estabilizador con derivas
  mb.k('paint').add(planeTube([[-7.3, .18, 2.1, 1.2], [-5.5, .24, 2.0, 1.25], [-3.6, .34, 1.95, 1.3], [-3.0, .5, 1.9, 1.3]], 14), null, 0, 0, 0, 0, 0, 0, .9, 1, 1);
  mb.k('paint').add(wingGeo(1.8, 1.4, .8, 1.0, .12).rotateZ(PI / 2), null, 0, 2.25, -6.3);
  const st = wingGeo(.9, .8, .6, .2, .1); for (const gg of [st, mirrorX(st)]) mb.k('paint').add(gg, null, 0, 2.05, -5.7);
  for (const s of [-1, 1]) mb.k('paint').add(wingGeo(.55, .7, .5, .3, .1).rotateZ(PI / 2), null, s * .95, 1.85, -5.75);
  // tren de ruedas fijo con patas articuladas
  for (const s of [-1, 1]) { acWheel(body, s * 1.05, .32, 1.2, .32, .2); mb.k('olive').add(GEO.box, null, s * .82, .75, 1.2, 0, 0, s * .6, .1, .9, .14); }
  acWheel(body, 0, .2, -6.8, .2, .12); mb.k('olive').add(GEO.box, null, 0, .9, -6.7, .2, 0, 0, .08, 1.3, .1);
  // sensor de mástil (bola sobre el rotor) y sensor de morro
  mb.k('dark').add(GEO.sph, null, 0, 1.25, 4.0, 0, 0, 0, .3, .3, .3);
  mb.k('indL').add(GEO.sph, null, 2.2, 1.55, .2, 0, 0, 0, .05, .05, .07); mb.k('indR').add(GEO.sph, null, -2.2, 1.55, .2, 0, 0, 0, .05, .05, .07);
  mb.k('tail').add(GEO.sph, null, 0, 2.1, -7.4, 0, 0, 0, .05, .05, .05);
  for (const z of [2.4, 1.0]) { mb.k('inter').add(GEO.box, null, 0, 1.55 + (z < 2 ? .35 : 0), z - .2, 0, 0, 0, .5, .12, .5); mb.k('inter').add(GEO.box, null, 0, 1.9 + (z < 2 ? .35 : 0), z - .45, -.15, 0, 0, .5, .65, .1); }
  mb.meshes(M, body, true);
  // cañón de 30 mm en torreta bajo la barbilla
  const gun = new THREE.Group(); gun.position.set(0, .85, 3.3); body.add(gun);
  { const gb = new MB(); gb.k('gun').add(GEO.sph, null, 0, 0, 0, 0, 0, 0, .28, .24, .28); gb.k('gun').add(GEO.cyl, null, 0, -.05, .9, PI / 2, 0, 0, .06, 1.5, .06); gb.k('gun').add(GEO.cyl, null, 0, -.05, .45, PI / 2, 0, 0, .11, .5, .11); gb.meshes(M, gun, true); }
  P.gun = gun; P.muzzle = new THREE.Vector3(0, -.05, 1.7);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, .7, 10), ACM.metal); mast.position.set(0, 3.1, .3); body.add(mast);
  const ms = new THREE.Mesh(GEO.sph, VM.dark); ms.scale.set(.32, .28, .32); ms.position.set(0, 3.95, .3); body.add(ms);
  const rh = new THREE.Group(); rh.position.set(0, 3.45, .3); body.add(rh); const R = rotorHead(rh, 4, 6.5, .45, .38);
  const tr = new THREE.Group(); tr.position.set(-.18, 2.85, -6.6); body.add(tr);
  for (let k = 0; k < 3; k++) { const a = new THREE.Group(); a.rotation.x = k / 3 * TAU; const b = new THREE.Mesh(GEO.box, ACM.rotor); b.scale.set(.03, 1.2, .16); b.position.y = .6; a.add(b); tr.add(a); }
  P.rotor = R.rot; P.blur = R.blur; P.rotor2 = tr; P.seat = new THREE.Vector3(...d.seat); P.swGrips = null; P.dentGen = 1;
  return { g, P };
}

// ---------------------------------------------------------------------
//  CAZA (tipo Eurofighter del Ejército del Aire): ala en delta, canards,
//  toma ventral, dos motores y una sola deriva
// ---------------------------------------------------------------------
const ROUNDEL = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (const [r, c] of [[60, '#c60b1e'], [42, '#ffc400'], [22, '#c60b1e']]) { g.fillStyle = c; g.beginPath(); g.arc(64, 64, r, 0, TAU); g.fill(); } }, null, true);
buildFighter = function (type, opt = {}) {
  const d = VDEF[type], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paint = new THREE.MeshStandardMaterial({ color: 0x8a939b, roughness: .5, metalness: .4 });
  const M = Object.assign({ paint, dark: VM.dark, glass: new THREE.MeshPhysicalMaterial({ color: 0xa07a2a, metalness: .85, roughness: .04, transparent: true, opacity: .55, clearcoat: 1 }), rubber: VM.rubber, chrome: VM.chrome, white: ACM.white, metal: ACM.metal, nozzle: ACM.nozzle, radome: ACM.radome, inter: VM.inter,
    flame: new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }) }, lightMats(0x20ff40, 0xff1010));
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] }, y = 1.75;
  // fuselaje: radomo afilado, lomo de la cabina y cola ancha de dos motores
  const fus = [[-7.6, .62, 0, .72], [-6.8, .78, .02, .75], [-5, .86, .05, .8], [-2.5, .9, .08, .85], [0, .9, .1, .9], [2, .82, .12, .95], [3.6, .7, .1, 1.05], [4.8, .58, .05, 1.1], [5.8, .44, 0, 1.05], [6.8, .3, -.06, 1], [7.5, .16, -.08, 1], [7.9, .02, -.1, 1]];
  mb.k('paint').add(planeTube(fus.slice(0, 10), 26), null, 0, y, 0, 0, 0, 0, 1.25, 1, 1);
  mb.k('radome').add(planeTube(fus.slice(9), 26), null, 0, y, 0, 0, 0, 0, 1.25, 1, 1);
  // toma de aire ventral (la «sonrisa» del Eurofighter)
  mb.k('paint').add(GEO.box, null, 0, y - .8, .6, 0, 0, 0, 1.5, .7, 5.2); mb.k('dark').add(GEO.box, null, 0, y - .78, 3.22, -.2, 0, 0, 1.3, .5, .06);
  mb.k('paint').add(GEO.box, null, 0, y - .55, 3.0, .35, 0, 0, 1.4, .2, .7);
  // cabina de burbuja y lomo detrás
  mb.k('glass').add(GEO.sph, null, 0, y + .72, 4.0, 0, 0, 0, .5, .48, 1.45);
  mb.k('dark').add(GEO.box, null, 0, y + .76, 3.55, 0, 0, 0, .9, .06, .06);
  mb.k('paint').add(planeTube([[-3.6, .05, 0, 1], [-1.5, .4, 0, 1], [1.5, .48, 0, 1], [2.9, .3, 0, 1], [3.1, .05, 0, 1]], 14, -PI * .5, PI * .5), null, 0, y + .55, 0, 0, 0, 0, 1.1, 1, 1);
  mb.k('inter').add(GEO.box, null, 0, y + .35, 4.0, 0, 0, 0, .55, .35, .7);
  // ala en delta con algo de diedro negativo
  const wing = wingGeo(4.9, 7.4, 1.3, 6.1, .07, -.12, .8); for (const gg of [wing, mirrorX(wing)]) mb.k('paint').add(gg, null, 0, y - .25, 2.0);
  // canards junto a la cabina
  const can = wingGeo(1.55, 1.3, .55, .9, .06, .05, .6); for (const gg of [can, mirrorX(can)]) mb.k('paint').add(gg, null, 0, y + .15, 5.3);
  // deriva única con antena en la punta
  mb.k('paint').add(wingGeo(3.1, 3.9, 1.1, 3.0, .07).rotateZ(PI / 2), null, 0, y + .55, -3.2);
  mb.k('dark').add(GEO.box, null, 0, y + 3.7, -6.5, 0, 0, 0, .1, .2, .7);
  // dos toberas con pétalos
  for (const s of [-1, 1]) { mb.k('nozzle').add(lathe([[.5, 0], [.46, .6], [.4, .9]], 16).rotateX(-PI / 2), null, s * .5, y - .05, -7.55); mb.k('dark').add(GEO.cyl, null, s * .5, y - .05, -7.6, PI / 2, 0, 0, .36, .05, .36); }
  // misiles bajo el ala (blancos, con aletas) y depósito ventral
  for (const sx of [-1, 1]) for (const wx of [2.4, 4]) { mb.k('dark').add(GEO.box, null, sx * wx, y - .45, -1.2, 0, 0, 0, .08, .2, 1.6);
    mb.k('white').add(GEO.cyl, null, sx * wx, y - .7, -1.0, PI / 2, 0, 0, .1, 3, .1); mb.k('dark').add(GEO.cone, null, sx * wx, y - .7, .65, PI / 2, 0, 0, .1, .3, .1);
    for (const r of [0, PI / 2]) mb.k('white').add(GEO.box, null, sx * wx, y - .7, -2.3, 0, 0, r, .5, .02, .3); }
  mb.k('metal').add(lathe([[0, -2.2], [.35, -1.6], [.38, 1.2], [0, 2.2]], 14).rotateX(PI / 2), null, 0, y - 1.35, -.5);
  // tren de aterrizaje
  for (const [x, z, r] of [[-1.4, -1.4, .38], [1.4, -1.4, .38], [0, 4.6, .28]]) { acWheel(body, x, r, z, r, x ? .22 : .16); mb.k('metal').add(GEO.cylL, null, x, (y - .5 + r) / 2 + .1, z, 0, 0, x * .12, .07, y - .4 - r, .07); }
  for (const sx of [-1, 1]) mb.k(sx > 0 ? 'indL' : 'indR').add(GEO.sph, null, sx * 5.7, y - .3, -4.4, 0, 0, 0, .07, .07, .1);
  mb.k('tail').add(GEO.sph, null, 0, y + 3.65, -6.9, 0, 0, 0, .06, .06, .06);
  mb.meshes(M, body, true);
  // escarapelas y bandera en la deriva
  const rm = new THREE.MeshStandardMaterial({ map: ROUNDEL, transparent: true, polygonOffset: true, polygonOffsetFactor: -3 });
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2).rotateX(-PI / 2), rm); r.position.set(sx * 3.8, y - .2 + Math.abs(sx) * -.08, -2.6); body.add(r);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.9, .6), new THREE.MeshStandardMaterial({ map: canvasTex(64, 48, (q, w, h) => { q.fillStyle = '#c60b1e'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffc400'; q.fillRect(0, h / 4, w, h / 2); }), polygonOffset: true, polygonOffsetFactor: -3 })); f.position.set(sx * .06, y + 2.2, -5.0); f.rotation.y = sx * PI / 2; body.add(f); }
  // llama de los dos posquemadores
  const fg = new THREE.ConeGeometry(.36, 2.6, 12).rotateX(-PI / 2);
  for (const s of [-1, 1]) { const fl = new THREE.Mesh(fg, M.flame); fl.position.set(s * .5, y - .05, -9.0); body.add(fl); if (!P.flame) P.flame = fl; }
  P.seat = new THREE.Vector3(...d.seat); P.seatY = y; P.dentGen = 1;
  P.hardpoints = [new THREE.Vector3(-2.4, y - .7, -1), new THREE.Vector3(2.4, y - .7, -1), new THREE.Vector3(-4, y - .7, -1), new THREE.Vector3(4, y - .7, -1)];
  return { g, P };
};

// ---------------------------------------------------------------------
//  BLINDADOS: carro de combate (tipo Leopard 2E) y 8x8 (tipo Dragón)
// ---------------------------------------------------------------------
buildTank = function (type, opt = {}) {
  const d = VDEF[type], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const apc = d.prof === 'apc', L = d.L, W = d.W;
  const camo = camoMat();
  const M = { paint: camo, olive: MILMAT.olive, dark: VM.dark, rubber: VM.rubber, glass: VM.glass, chrome: VM.chrome, metal: ACM.metal, gun: ACM.gun, track: ACM.track,
    head: new THREE.MeshStandardMaterial({ color: 0xdddddd, emissive: 0xfff6dc, emissiveIntensity: 0 }), tail: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff1a10, emissiveIntensity: .05 }),
    indL: new THREE.MeshStandardMaterial({ color: 0x8a4a00, emissive: 0xff9a00, emissiveIntensity: 0 }), indR: new THREE.MeshStandardMaterial({ color: 0x8a4a00, emissive: 0xff9a00, emissiveIntensity: 0 }) };
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] };
  const ext = (pts, depth) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), { depth, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 }).translate(0, 0, -depth / 2).rotateY(-PI / 2);
  if (!apc) {
    // casco: glacis muy inclinado, laterales sobre las cadenas
    mb.k('paint').add(ext([[-L / 2, .5], [L / 2 - 1.4, .5], [L / 2, 1.05], [L / 2 - .1, 1.25], [L / 2 - 1.9, 1.62], [-L / 2 + .15, 1.62], [-L / 2, 1.3]], W - 1.4), null, 0, 0, 0);
    mb.k('paint').add(GEO.box, null, 0, 1.58, -.1, 0, 0, 0, W, .08, L - .5); // guardabarros
    for (const s of [-1, 1]) {
      // faldones laterales blindados en segmentos
      for (let i = 0; i < 6; i++) mb.k('paint').add(GEO.box, null, s * (W / 2 - .04), 1.18, L / 2 - .9 - i * (L - 1.6) / 6, 0, 0, 0, .1, .7, (L - 1.6) / 6 - .05);
      // cadena: tramo superior, inferior y curvas en rueda motriz / tensora
      const tx = s * (W / 2 - .38);
      mb.k('track').add(GEO.box, null, tx, .08, 0, 0, 0, 0, .62, .1, L - 1.3); mb.k('track').add(GEO.box, null, tx, .9, 0, 0, 0, 0, .62, .08, L - .8);
      mb.k('track').add(GEO.cylX, null, tx, .5, L / 2 - .5, 0, 0, 0, .62, .82, .82); mb.k('track').add(GEO.cylX, null, tx, .55, -L / 2 + .45, 0, 0, 0, .62, .78, .78);
      mb.k('metal').add(GEO.cylX, null, tx, .55, -L / 2 + .45, 0, 0, 0, .64, .55, .55); // rueda motriz
      for (let i = 0; i < 7; i++) { const z = -L / 2 + 1.25 + i * (L - 2.3) / 6, wg = new THREE.Group(), spin = new THREE.Group(); wg.add(spin); wg.position.set(tx, .42, z); g.add(wg);
        const w = new THREE.Mesh(hg('tk2w', () => new THREE.CylinderGeometry(.34, .34, .56, 16).rotateZ(PI / 2)), VM.rubber); spin.add(w);
        const hb = new THREE.Mesh(hg('tk2h', () => new THREE.CylinderGeometry(.22, .22, .6, 10).rotateZ(PI / 2)), MILMAT.olive); spin.add(hb); P.wheels.push({ g: wg, spin, front: false, s }); }
    }
    // trasera: rejillas del motor y bidones
    mb.k('dark').add(GEO.box, null, 0, 1.66, -L / 2 + .9, 0, 0, 0, W - 1.6, .04, 1.4); mb.k('dark').add(GEO.box, null, 0, 1.25, -L / 2 + .02, 0, 0, 0, W - 1.4, .5, .06);
    for (const s of [-1, 1]) { mb.k('head').add(GEO.box, null, s * 1.15, 1.45, L / 2 - .5, 0, 0, 0, .2, .12, .1); mb.k('tail').add(GEO.box, null, s * 1.2, 1.4, -L / 2 + .02, 0, 0, 0, .2, .1, .06); mb.k(s > 0 ? 'indL' : 'indR').add(GEO.box, null, s * 1.45, 1.45, L / 2 - .55, 0, 0, 0, .1, .1, .06); }
    mb.k('glass').add(GEO.box, null, 0, 1.64, L / 2 - 1.7, 0, 0, 0, .5, .08, .12); // periscopio del conductor
  } else {
    // 8x8: casco alto en V con frontal en cuña y ruedas grandes
    mb.k('paint').add(ext([[-L / 2, .85], [L / 2 - 1.2, .85], [L / 2, 1.45], [L / 2 - .35, 1.85], [L / 2 - 1.6, 2.25], [-L / 2 + .1, 2.3], [-L / 2, 2.0]], W - .5), null, 0, 0, 0);
    mb.k('paint').add(ext([[-L / 2 + .2, .55], [L / 2 - 1.4, .55], [L / 2 - 1.1, .85], [-L / 2 + .3, .85]], W - 1.2), null, 0, 0, 0);
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const z = L / 2 - 1.3 - i * 1.65, wg = new THREE.Group(), spin = new THREE.Group(); wg.add(spin); wg.position.set(s * (W / 2 - .32), d.wr, z); g.add(wg);
        const w = new THREE.Mesh(hg('apc2w', () => new THREE.CylinderGeometry(d.wr, d.wr, .52, 22).rotateZ(PI / 2)), VM.rubber); spin.add(w);
        const hb = new THREE.Mesh(hg('apc2h', () => new THREE.CylinderGeometry(.32, .32, .54, 10).rotateZ(PI / 2)), MILMAT.olive); spin.add(hb); P.wheels.push({ g: wg, spin, front: i < 2, s }); }
      mb.k('dark').add(GEO.box, null, s * (W / 2 - .02), 1.45, -L / 2 + 1.6, 0, 0, 0, .06, .9, .8); // puertas laterales
      mb.k('head').add(GEO.box, null, s * 1.0, 1.6, L / 2 - .05, 0, 0, 0, .22, .14, .1); mb.k('tail').add(GEO.box, null, s * 1.1, 1.7, -L / 2 + .01, 0, 0, 0, .2, .1, .06); mb.k(s > 0 ? 'indL' : 'indR').add(GEO.box, null, s * 1.3, 1.6, L / 2 - .1, 0, 0, 0, .1, .1, .06); }
    mb.k('glass').add(GEO.box, null, 0, 1.95, L / 2 - .5, -.6, 0, 0, 1.4, .22, .05);
    mb.k('dark').add(GEO.box, null, 0, 1.55, -L / 2 + .01, 0, 0, 0, 1.2, 1.1, .06); // rampa trasera
  }
  // cajas de herramientas, cables y antenas
  for (const s of [-1, 1]) { mb.k('olive').add(GEO.box, null, s * (W / 2 - .45), (apc ? 2.38 : 1.7), -L / 4, 0, 0, 0, .5, .16, 1.4); mb.k('dark').add(GEO.cylL, null, s * .9, apc ? 2.95 : 2.9, -L / 2 + .6, 0, 0, s * .1, .015, 2.2, .015); }
  mb.meshes(M, body, true);
  // torreta
  const tur = new THREE.Group(); tur.position.set(0, apc ? 2.3 : 1.62, apc ? .4 : -.3); body.add(tur);
  const tb = new MB();
  if (!apc) {
    // torreta en cuña (blindaje en flecha), cesta trasera, escotillas, periscopios y lanzafumígenos
    tb.k('paint').add(ext([[-1.9, 0], [1.15, 0], [2.35, .32], [2.15, .78], [-1.65, .86], [-1.95, .55]], 2.9), null, 0, 0, 0);
    tb.k('paint').add(ext([[1.1, .05], [2.4, .3], [2.2, .75], [1.1, .8]], 3.35).rotateY(0), null, 0, 0, 0, 0, 0, 0, 1, 1, 1);
    tb.k('olive').add(GEO.box, null, 0, .55, -2.15, 0, 0, 0, 2.7, .55, .5);
    tb.k('olive').add(GEO.cyl, null, .7, .95, -.5, 0, 0, 0, .38, .14, .38); tb.k('dark').add(GEO.cyl, null, -.65, .92, -.3, 0, 0, 0, .3, .1, .3);
    tb.k('olive').add(GEO.box, null, .65, 1.25, .2, 0, 0, 0, .55, .45, .5); tb.k('glass').add(GEO.box, null, .65, 1.28, .46, 0, 0, 0, .4, .22, .04); // periscopio del jefe
    tb.k('olive').add(GEO.box, null, -.75, .98, .9, 0, 0, 0, .45, .3, .6); tb.k('glass').add(GEO.box, null, -.75, 1.0, 1.21, 0, 0, 0, .35, .2, .03); // visor del tirador
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) tb.k('dark').add(GEO.cyl, null, s * (1.55 - k * .02), .72, -.9 + k * .2, .5, 0, s * .4, .07, .3, .07);
    tb.k('gun').add(GEO.cylL, null, -.9, 1.5, -1.6, 0, 0, 0, .015, 1.6, .015);
    tb.k('gun').add(GEO.box, null, .65, 1.15, -.25, 0, 0, 0, .1, .1, .7); // ametralladora del jefe
  } else {
    // estación de armas remota con cañón de 30 mm
    tb.k('paint').add(ext([[-.9, 0], [.9, 0], [1.2, .3], [1.0, .62], [-.9, .62]], 1.6), null, 0, 0, 0);
    tb.k('olive').add(GEO.box, null, -.45, .85, .1, 0, 0, 0, .35, .3, .45); tb.k('glass').add(GEO.box, null, -.45, .87, .34, 0, 0, 0, .28, .18, .03);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) tb.k('dark').add(GEO.cyl, null, s * .85, .45, .2 + k * .17, .5, 0, s * .4, .06, .25, .06);
  }
  tb.meshes(M, tur, true);
  const gun = new THREE.Group(); gun.position.set(0, apc ? .32 : .48, apc ? 1.1 : 2.2); tur.add(gun);
  const gb = new MB();
  if (!apc) {
    gb.k('olive').add(GEO.box, null, 0, 0, -.1, 0, 0, 0, .75, .55, .5); // mantelete
    gb.k('olive').add(GEO.cyl, null, 0, 0, 2.6, PI / 2, 0, 0, .13, 5.0, .13); // tubo con funda térmica
    gb.k('olive').add(GEO.cyl, null, 0, 0, 2.4, PI / 2, 0, 0, .2, .9, .2); // evacuador de humos
    for (const z of [1.2, 3.6]) gb.k('dark').add(GEO.cyl, null, 0, 0, z, PI / 2, 0, 0, .145, .05, .145);
    gb.k('gun').add(GEO.cyl, null, 0, 0, 5.15, PI / 2, 0, 0, .14, .12, .14); gb.k('dark').add(GEO.box, null, 0, .16, 5.05, 0, 0, 0, .06, .08, .12);
  } else { gb.k('gun').add(GEO.cyl, null, 0, 0, 1.2, PI / 2, 0, 0, .06, 2.2, .06); gb.k('gun').add(GEO.cyl, null, 0, 0, 2.3, PI / 2, 0, 0, .08, .25, .08); gb.k('olive').add(GEO.box, null, 0, 0, .05, 0, 0, 0, .45, .3, .4); }
  gb.meshes(M, gun, true);
  P.turret = tur; P.gun = gun; P.muzzle = apc ? new THREE.Vector3(0, 0, 2.45) : new THREE.Vector3(0, 0, 5.3);
  P.seat = new THREE.Vector3(...d.seat); P.seatY = d.seat[1]; P.dentGen = 1;
  return { g, P };
};

// ---------------------------------------------------------------------
//  ABOLLADURAS para aviones, helicópteros y blindados: el impacto hunde la
//  chapa alrededor del punto de golpe (cualquier forma, no solo «cajas»)
// ---------------------------------------------------------------------
const _dgI = new THREE.Matrix4(), _dgM = new THREE.Matrix4(), _dgP = new THREE.Vector3(), _dgL = new THREE.Vector3(), _dgD = new THREE.Vector3(), _dgC = new THREE.Vector3(), _dgN3 = new THREE.Matrix3(), _dgA = new THREE.Vector3(), _dgB = new THREE.Vector3(), _dgE = new THREE.Vector3();
function vehDeformGen(v, wx, wz, str, wy) {
  if (!v || !v.P || !v.P.body || str < 2.5) return;
  const d = v.d, body = v.P.body;
  const armor = d.prof === 'tank' ? .3 : d.prof === 'apc' ? .45 : 1;
  const dD = cl((str - 2.5) * .03, 0, .6) * armor; if (dD < .01) return;
  v.mesh.updateMatrixWorld(true);
  _dgI.copy(body.matrixWorld).invert();
  const gy = GY(v.x, v.z);
  _dgL.set(wx, wy != null ? wy : v.y + gy + Math.min(d.H * .5, 2), wz).applyMatrix4(_dgI);
  // dirección hacia dentro: desde el punto de impacto hacia el eje del vehículo
  _dgC.set(0, cl(_dgL.y, .6, d.H * .6), cl(_dgL.z, -d.L / 2, d.L / 2)); _dgD.copy(_dgC).sub(_dgL); if (_dgD.lengthSq() < 1e-4) _dgD.set(0, -1, 0); _dgD.normalize();
  v.dents = v.dents || [];
  let D = v.dents.find(q => q.gen && Math.hypot(q.x - _dgL.x, q.y - _dgL.y, q.z - _dgL.z) < 1.2);
  if (D) D.D = Math.min(.8, D.D + dD * .7);
  else { D = { gen: 1, x: _dgL.x, y: _dgL.y, z: _dgL.z, dx: _dgD.x, dy: _dgD.y, dz: _dgD.z, D: dD }; v.dents.push(D); if (v.dents.length > 10) v.dents.shift(); }
  D.R = .9 + D.D * 2.2;
  const skip = new Set([VM.rubber, VM.rim, ACM.rotor, PLANE_FX.beacon, PLANE_FX.strobe, PLANE_FX.fan]);
  body.traverse(o => {
    if (!o.isMesh || skip.has(o.material) || o.material.blending === THREE.AdditiveBlending || o === v.P.blur) return;
    if (v.P.wheels.some(w => w.g && (w.g === o || w.g.getObjectById(o.id)))) return;
    if (v.P.rotor && (o.parent === v.P.rotor || v.P.rotor.getObjectById(o.id))) return;
    const g0 = o.geometry; if (!g0.attributes.position) return;
    if (!o.userData.ownGeo) { const ng = g0.index ? g0.toNonIndexed() : g0.clone(); if (!ng.attributes.normal) ng.computeVertexNormals(); o.geometry = ng; o.userData.ownGeo = 1; o.userData.orig = Float32Array.from(ng.attributes.position.array); o.userData.origN = Float32Array.from(ng.attributes.normal.array); }
    const g = o.geometry, Pa = g.attributes.position, a = Pa.array, O = o.userData.orig, ON = o.userData.origN, n = Pa.count;
    _dgM.copy(_dgI).multiply(o.matrixWorld); const inv = _dgM.clone().invert(); _dgN3.setFromMatrix4(inv);
    let any = false; const moved = new Uint8Array(n / 3 | 0);
    for (let i = 0; i < n; i++) { const q = i * 3; _dgP.set(O[q], O[q + 1], O[q + 2]).applyMatrix4(_dgM);
      let dx = 0, dy = 0, dz = 0;
      for (const E of v.dents) { if (!E.gen) continue;
        const rx = _dgP.x - E.x, ry = _dgP.y - E.y, rz = _dgP.z - E.z, r = Math.hypot(rx, ry, rz); if (r > E.R) continue;
        const f = Math.pow(1 - r / E.R, 2) * (1 + .15 * Math.sin(rx * 11 + rz * 7 + ry * 5)); // hundimiento con arrugas
        dx += E.dx * E.D * f; dy += E.dy * E.D * f; dz += E.dz * E.D * f; }
      if (dx || dy || dz) { _dgE.set(dx, dy, dz).applyMatrix3(_dgN3); a[q] = O[q] + _dgE.x; a[q + 1] = O[q + 1] + _dgE.y; a[q + 2] = O[q + 2] + _dgE.z; if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > .004) { moved[i / 3 | 0] = 1; any = true; } }
      else { a[q] = O[q]; a[q + 1] = O[q + 1]; a[q + 2] = O[q + 2]; } }
    if (!any) return;
    // normales planas donde la chapa se ha doblado (se ve el golpe con la luz)
    const N = g.attributes.normal, na = N.array; na.set(ON);
    for (let t = 0; t < moved.length; t++) { if (!moved[t]) continue; const k = t * 9;
      _dgA.set(a[k], a[k + 1], a[k + 2]); _dgB.set(a[k + 3] - a[k], a[k + 4] - a[k + 1], a[k + 5] - a[k + 2]); _dgE.set(a[k + 6] - a[k], a[k + 7] - a[k + 1], a[k + 8] - a[k + 2]); _dgB.cross(_dgE); if (_dgB.lengthSq() < 1e-12) continue; _dgB.normalize();
      for (let j = 0; j < 3; j++) { const m = k + j * 3; if (ON[m] * _dgB.x + ON[m + 1] * _dgB.y + ON[m + 2] * _dgB.z < 0) _dgB.negate(); na[m] = lerp(ON[m], _dgB.x, .7); na[m + 1] = lerp(ON[m + 1], _dgB.y, .7); na[m + 2] = lerp(ON[m + 2], _dgB.z, .7); } }
    N.needsUpdate = true; Pa.needsUpdate = true; g.computeBoundingSphere();
    if (o.material === VM.glass && D.D > .15 && !o.userData.cracked) { o.material = VM.glassCracked; o.userData.cracked = 1; AU.glass(); }
  });
  // chispas y trozos de pintura
  const pw = _dgP.set(D.x, D.y, D.z).applyMatrix4(body.matrixWorld), pc = v.P.mats.paint && v.P.mats.paint.color;
  for (let i = 0; i < Math.min(16, 4 + dD * 30); i++) PFX.emit(pw.x, pw.y, pw.z, rnd(-3, 3), rnd(1, 4), rnd(-3, 3), rnd(.8, 1.6), .07, .06, pc ? pc.r : .5, pc ? pc.g : .5, pc ? pc.b : .5, 1, 9.8, .3);
}
// todo lo que no es un turismo usa las abolladuras genéricas
{ const _vd = vehDeform; vehDeform = function (v, wx, wz, str, wy) { if (v && v.P && (v.P.dentGen || v.d.cls === 'plane' || v.d.cls === 'heli')) return vehDeformGen(v, wx, wz, str, wy); return _vd(v, wx, wz, str, wy); }; }
