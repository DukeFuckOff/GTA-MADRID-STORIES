// =====================================================================
//  vehicles.js — vehículos: modelos (carrocería extruida con caída de
//  techo, pasos de rueda, puertas animadas, ventanillas, faros,
//  intermitentes, luces de freno/marcha atrás, matrículas españolas),
//  física (tracción, frenos, derrape, freno de mano, marchas, daños),
//  motos, bicis, helicópteros y aviones
// =====================================================================
const VDEF = {
  compact: { n: 'Compacto', cls: 'car', L: 4.2, W: 1.78, H: 1.45, wb: 2.6, wr: .31, mass: 1150, pow: 10, vmax: 50, brk: 22, grip: 1, seat: [.36, .46, -.15], prof: 'hatch' },
  wagon: { n: 'Familiar', cls: 'car', L: 4.8, W: 1.84, H: 1.5, wb: 2.85, wr: .33, mass: 1550, pow: 12, vmax: 56, brk: 24, grip: 1, seat: [.38, .46, -.3], prof: 'wagon' },
  mpv: { n: 'Monovolumen', cls: 'car', L: 4.7, W: 1.9, H: 1.75, wb: 2.9, wr: .34, mass: 1750, pow: 11, vmax: 50, brk: 22, grip: .95, seat: [.4, .6, .2], prof: 'mpv' },
  pickup: { n: 'Pick-up', cls: 'car', L: 5.3, W: 1.95, H: 1.85, wb: 3.2, wr: .39, mass: 2100, pow: 14, vmax: 52, brk: 22, grip: .95, seat: [.42, .66, .15], prof: 'pickup' },
  luxury: { n: 'Berlina de lujo', cls: 'car', L: 5.1, W: 1.92, H: 1.48, wb: 3.1, wr: .35, mass: 1900, pow: 18, vmax: 70, brk: 28, grip: 1.1, seat: [.4, .46, -.35], prof: 'luxury' },
  city: { n: 'Utilitario', cls: 'car', L: 3.65, W: 1.66, H: 1.5, wb: 2.4, wr: .29, mass: 950, pow: 8.5, vmax: 44, brk: 20, grip: .95, seat: [.34, .46, -.1], prof: 'city' },
  cabrio: { n: 'Descapotable', cls: 'car', L: 4.5, W: 1.85, H: 1.15, wb: 2.6, wr: .33, mass: 1400, pow: 17, vmax: 70, brk: 26, grip: 1.1, seat: [.38, .38, -.4], prof: 'cabrio' },
  smallvan: { n: 'Furgoneta pequeña', cls: 'car', L: 4.4, W: 1.85, H: 1.85, wb: 2.75, wr: .32, mass: 1500, pow: 9, vmax: 44, brk: 20, grip: .92, seat: [.38, .62, .25], prof: 'mpv' },
  hothatch: { n: 'Compacto deportivo', cls: 'car', L: 4.3, W: 1.8, H: 1.42, wb: 2.63, wr: .33, mass: 1300, pow: 19, vmax: 72, brk: 28, grip: 1.15, seat: [.36, .44, -.15], prof: 'hatch' },
  sedan: { n: 'Berlina', cls: 'car', L: 4.75, W: 1.84, H: 1.45, wb: 2.85, wr: .33, mass: 1450, pow: 12, vmax: 58, brk: 24, grip: 1, seat: [.38, .46, -.3], prof: 'sedan' },
  taxi: { n: 'Taxi', cls: 'car', L: 4.75, W: 1.84, H: 1.45, wb: 2.85, wr: .33, mass: 1450, pow: 12, vmax: 56, brk: 24, grip: 1, seat: [.38, .46, -.3], prof: 'sedan', liv: 'taxi' },
  suv: { n: 'Todoterreno', cls: 'car', L: 4.65, W: 1.92, H: 1.75, wb: 2.8, wr: .37, mass: 1900, pow: 13, vmax: 54, brk: 22, grip: .95, seat: [.4, .62, -.2], prof: 'suv' },
  sport: { n: 'Deportivo', cls: 'car', L: 4.5, W: 1.98, H: 1.18, wb: 2.65, wr: .34, mass: 1350, pow: 24, vmax: 88, brk: 30, grip: 1.25, seat: [.42, .32, -.45], prof: 'sport' },
  muscle: { n: 'Coupé', cls: 'car', L: 4.8, W: 1.95, H: 1.3, wb: 2.8, wr: .35, mass: 1650, pow: 19, vmax: 76, brk: 24, grip: 1.05, seat: [.42, .38, -.45], prof: 'coupe' },
  ambulance: { n: 'Ambulancia SAMUR', cls: 'car', L: 5.6, W: 2.05, H: 2.55, wb: 3.6, wr: .36, mass: 3000, pow: 10.5, vmax: 50, brk: 20, grip: .95, seat: [.45, .72, 1.35], prof: 'van', liv: 'samur', lbar: 1 },
  firetruck: { n: 'Camión de bomberos', cls: 'car', L: 8.6, W: 2.5, H: 3.3, wb: 4.6, wr: .5, mass: 9000, pow: 7.5, vmax: 36, brk: 16, grip: .85, seat: [.55, 1.25, 2.9], prof: 'truck', liv: 'bomberos', lbar: 1 },
  van: { n: 'Furgoneta', cls: 'car', L: 5.3, W: 2.0, H: 2.35, wb: 3.4, wr: .36, mass: 2400, pow: 8, vmax: 42, brk: 18, grip: .9, seat: [.45, .72, 1.25], prof: 'van' },
  police: { n: 'Policía Nacional', cls: 'car', L: 4.75, W: 1.84, H: 1.45, wb: 2.85, wr: .33, mass: 1500, pow: 16, vmax: 66, brk: 26, grip: 1.1, seat: [.38, .46, -.3], prof: 'sedan', liv: 'police', police: 1 },
  policevan: { n: 'Furgón policial', cls: 'car', L: 5.3, W: 2.0, H: 2.35, wb: 3.4, wr: .36, mass: 2600, pow: 10, vmax: 48, brk: 20, grip: .95, seat: [.45, .72, 1.25], prof: 'van', liv: 'police', police: 1 },
  truck: { n: 'Camión', cls: 'car', L: 8.2, W: 2.45, H: 3.5, wb: 4.6, wr: .5, mass: 7500, pow: 6.5, vmax: 32, brk: 14, grip: .8, seat: [.55, 1.25, 2.75], prof: 'truck', liv: 'mercadona' },
  bus: { n: 'Autobús EMT', cls: 'car', L: 12, W: 2.55, H: 3.1, wb: 6, wr: .5, mass: 11000, pow: 5, vmax: 24, brk: 12, grip: .8, seat: [.7, 1.05, 5.1], prof: 'bus', liv: 'emt' },
  scooter: { n: 'Scooter', cls: 'moto', L: 1.85, W: .7, H: 1.2, wb: 1.3, wr: .27, mass: 130, pow: 9, vmax: 28, brk: 12, grip: 1, seat: [0, .66, -.25] },
  moto: { n: 'Moto deportiva', cls: 'moto', L: 2.1, W: .75, H: 1.15, wb: 1.42, wr: .33, mass: 200, pow: 22, vmax: 74, brk: 20, grip: 1.15, seat: [0, .78, -.3] },
  bike: { n: 'Bicicleta', cls: 'bike', L: 1.75, W: .6, H: 1.1, wb: 1.08, wr: .34, mass: 14, pow: 3.2, vmax: 11, brk: 7, grip: 1, seat: [0, .88, -.3] },
  heli: { n: 'Helicóptero', cls: 'heli', air: 1, L: 11, W: 3, H: 3.2, hp: 600, seat: [.45, .55, 1.1] },
  policeheli: { n: 'Helicóptero policial', cls: 'heli', air: 1, L: 11, W: 3, H: 3.2, hp: 900, seat: [.45, .55, 1.1], liv: 'police', police: 1 },
  cessna: { n: 'Avioneta', cls: 'plane', air: 1, L: 8.3, W: 11, H: 2.7, vtake: 30, vmax: 70, turn: .9, hp: 500, seat: [-.3, .9, .6] },
  jet: { n: 'Jet privado', cls: 'plane', air: 1, L: 16, W: 14, H: 4.2, vtake: 55, vmax: 150, turn: .7, hp: 800, seat: [-.4, 1.4, 5.2] },
  airliner: { n: 'Avión comercial', cls: 'plane', air: 1, L: 38, W: 35, H: 11, vtake: 68, vmax: 130, turn: .4, hp: 2000, seat: [-.5, 3.5, 15.5] },
};
const CAR_COLS = [0xb0b4b8, 0x111111, 0xf2f2f2, 0x7b1a1a, 0x1b3a6a, 0x6a6e72, 0x2f4f3a, 0xc0392b, 0x2a2a2e, 0xd4c9a8, 0x3c5a8a, 0x8a8f94, 0xe8e8e4, 0x4a1e3a];
const VEHS = [];
// caché de geometrías por modelo (crear coches es caro)
const NOOP_GB = { add() { return this; }, addM() { return this; }, empty: true }, NOOP_MB = { noop: true, k() { return NOOP_GB; } }, VGEO = {};
function mbFinish(key, mb, M, parent) {
  let geos = VGEO[key];
  if (!geos) { geos = {}; for (const k in mb.K) if (!mb.K[k].empty) geos[k] = mb.K[k].build(); VGEO[key] = geos; }
  const out = {}; for (const k in geos) { const m = new THREE.Mesh(geos[k], M[k]); m.castShadow = true; m.receiveShadow = true; parent.add(m); out[k] = m; } return out;
}
const PLATES = [];
// ---------------------------------------------------------------------
//  materiales compartidos
// ---------------------------------------------------------------------
const VM = {
  glass: new THREE.MeshStandardMaterial({ color: 0x1a2430, roughness: .04, metalness: .9, transparent: true, opacity: .55 }),
  glassCracked: new THREE.MeshStandardMaterial({ color: 0x9aa6b0, roughness: .5, metalness: .3, transparent: true, opacity: .8, map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#56616c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(235,245,255,.9)'; for (let c = 0; c < 3; c++) { const cx = rnd(40, 216), cy = rnd(40, 216); for (let i = 0; i < 14; i++) { let x = cx, y = cy, a = rnd(0, TAU); g.lineWidth = rnd(.6, 1.6); g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 8; s++) { a += rnd(-.4, .4); x += Math.cos(a) * rnd(8, 22); y += Math.sin(a) * rnd(8, 22); g.lineTo(x, y); } g.stroke(); } for (let r = 10; r < 60; r += rnd(10, 18)) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.lineWidth = .5; g.stroke(); } } }, [2, 2]) }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xdadde2, roughness: .12, metalness: 1 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: .9 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: .6, metalness: .2 }),
  inter: new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: .9 }),
  rim: new THREE.MeshStandardMaterial({ color: 0xb7bcc2, roughness: .25, metalness: .9 }),
  well: new THREE.MeshBasicMaterial({ color: 0x050505 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf0f0ee, roughness: .5 }),
};
function plateTex() {
  const n = String(1000 + ri(9000)), L = 'BCDFGHJKLMNPRSTVWXYZ', t = n + ' ' + L[ri(20)] + L[ri(20)] + L[ri(20)];
  return canvasTex(256, 56, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#103aa0'; g.fillRect(0, 0, 30, h); g.fillStyle = '#ffd400'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillRect(15 + Math.cos(a) * 9 - 1, 19 + Math.sin(a) * 9 - 1, 2, 2); } g.fillStyle = '#fff'; g.font = 'bold 16px Arial'; g.textAlign = 'center'; g.fillText('E', 15, 50); g.fillStyle = '#111'; g.font = 'bold 40px Arial'; g.fillText(t, 143, 43); g.strokeStyle = '#111'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2); });
}
const LIVERY = {};
function liveryTex(kind) {
  if (LIVERY[kind]) return LIVERY[kind];
  let t;
  if (kind === 'army') { t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#4b5320'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < w; x += 22) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 6, h / 2, x, h); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '900 22px Arial'; g.fillText('ET', 20, 110); }); return LIVERY[kind] = t; }
  if (kind === 'samur') t = canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f2f2f0' : '#ff7a00'; g.fillRect(x, 70, 32, 26); g.fillStyle = (x / 32) % 2 ? '#1a4aa0' : '#f2f2f0'; g.fillRect(x, 96, 32, 26); } g.fillStyle = '#1a4aa0'; g.font = '900 46px Arial'; g.textAlign = 'center'; g.fillText('SAMUR · PC', w / 2, 52); });
  if (kind === 'bomberos') t = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#c8141a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f2f0'; g.fillRect(0, h * .62, w, 18); g.fillStyle = '#f2c200'; g.fillRect(0, h * .62 + 18, w, 10); g.fillStyle = '#fff'; g.font = '900 52px Arial'; g.textAlign = 'center'; g.fillText('BOMBEROS', w / 2, 90); g.font = '700 26px Arial'; g.fillText('AYUNTAMIENTO DE MADRID', w / 2, 132); g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 20; x < w; x += 70) g.fillRect(x, h * .7 + 20, 50, 40); });
  if (kind === 'police') t = canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#123a9a'; g.fillRect(0, 50, w, 40); g.fillStyle = '#ffffff'; for (let x = 0; x < w; x += 32) g.fillRect(x, 60, 16, 20); g.fillStyle = '#123a9a'; g.font = '900 44px Arial'; g.textAlign = 'center'; g.fillText('POLICÍA', w / 2, 40); });
  if (kind === 'taxi') t = canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#c8102e'; g.beginPath(); g.moveTo(40, h); g.lineTo(110, h); g.lineTo(220, 0); g.lineTo(150, 0); g.closePath(); g.fill(); g.fillStyle = '#c8102e'; g.font = 'bold 18px Arial'; g.fillText('MADRID', 20, 30); });
  if (kind === 'mercadona') t = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d8a3c'; g.fillRect(0, h - 40, w, 40); g.fillStyle = '#f08a1c'; g.fillRect(0, h - 52, w, 12); g.fillStyle = '#1d8a3c'; g.font = '900 120px Arial'; g.textAlign = 'center'; g.fillText('MERCADONA', w / 2, 140); g.fillStyle = '#f08a1c'; g.beginPath(); g.arc(80, 90, 40, 0, TAU); g.fill(); g.fillStyle = '#1d8a3c'; g.beginPath(); g.arc(80, 90, 22, 0, TAU); g.fill(); });
  if (kind === 'emt') t = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#0b4ea2'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f2f2'; g.fillRect(0, 150, w, 30); g.fillStyle = '#ffffff'; g.font = '900 80px Arial'; g.fillText('EMT', 60, 240); g.fillStyle = '#ffd400'; g.fillRect(0, 140, w, 8); });
  if (kind === 'reformas') t = canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1b3a6a'; g.font = '900 46px Arial'; g.textAlign = 'center'; g.fillText('REFORMAS PACO', w / 2, 60); g.font = 'bold 26px Arial'; g.fillText('Tel. 91 555 12 34', w / 2, 100); });
  LIVERY[kind] = t; return t;
}
// ---------------------------------------------------------------------
//  modelo de coche
// ---------------------------------------------------------------------
const PROF = {
  hatch: (L, H) => ({ body: [[-L / 2, .3], [L / 2, .3], [L / 2, .55], [L / 2 - .07, .68], [L / 2 - .7, .79], [.62, .86], [-L / 2 + .12, .9], [-L / 2, .82]], cab: [[.62, .85], [-.08, 1.38], [-L / 2 + .45, 1.4], [-L / 2 + .12, .9]] }),
  sedan: (L, H) => ({ body: [[-L / 2, .3], [L / 2, .3], [L / 2, .55], [L / 2 - .07, .68], [L / 2 - .75, .79], [.72, .85], [-1.5, .87], [-L / 2 + .1, .84], [-L / 2, .66]], cab: [[.72, .84], [.02, 1.38], [-.95, 1.4], [-1.55, .87]] }),
  coupe: (L, H) => ({ body: [[-L / 2, .3], [L / 2, .3], [L / 2, .52], [L / 2 - .06, .64], [L / 2 - .9, .77], [.55, .83], [-1.55, .86], [-L / 2 + .08, .84], [-L / 2, .64]], cab: [[.55, .82], [-.2, 1.27], [-.85, 1.28], [-1.75, .86]] }),
  suv: (L, H) => ({ body: [[-L / 2, .42], [L / 2, .42], [L / 2, .76], [L / 2 - .1, .94], [L / 2 - .75, 1.04], [.82, 1.08], [-L / 2 + .06, 1.12], [-L / 2, 1.0]], cab: [[.82, 1.07], [.18, 1.7], [-L / 2 + .28, 1.72], [-L / 2 + .06, 1.12]] }),
  sport: (L, H) => ({ body: [[-L / 2, .25], [L / 2, .25], [L / 2, .44], [L / 2 - .12, .55], [L / 2 - 1.1, .67], [.38, .74], [-1.4, .83], [-L / 2 + .06, .82], [-L / 2, .6]], cab: [[.38, .73], [-.35, 1.15], [-.95, 1.16], [-1.65, .83]] }),
};
// ---------------------------------------------------------------------
//  CARROCERÍA REALISTA: superficie suave generada por secciones transversales
//  (silueta lateral, línea de cintura, techo más estrecho, extremos redondeados,
//  pasos de rueda recortados, lunas y pilares integrados)
// ---------------------------------------------------------------------
const SHELL = {
  hatch: L => ({ sil: [[L / 2, .5], [L / 2 - .04, .66], [L / 2 - .25, .76], [.7, .86], [-.05, 1.36], [-1.3, 1.39], [-L / 2 + .1, 1.04], [-L / 2, .64]], cowl: .7, rf: -.05, rr: -1.3, tr: -L / 2 + .1, bot: .3 }),
  sedan: L => ({ sil: [[L / 2, .5], [L / 2 - .04, .66], [L / 2 - .28, .77], [.8, .87], [.05, 1.37], [-.85, 1.41], [-1.55, .98], [-L / 2 + .25, .94], [-L / 2 + .03, .82], [-L / 2, .6]], cowl: .8, rf: .05, rr: -.85, tr: -1.55, bot: .3 }),
  coupe: L => ({ sil: [[L / 2, .48], [L / 2 - .04, .62], [L / 2 - .3, .74], [.5, .83], [-.3, 1.27], [-.9, 1.29], [-1.85, .9], [-L / 2 + .2, .88], [-L / 2, .62]], cowl: .5, rf: -.3, rr: -.9, tr: -1.85, bot: .3 }),
  suv: L => ({ sil: [[L / 2, .62], [L / 2 - .05, .9], [L / 2 - .3, 1.01], [.85, 1.09], [.2, 1.7], [-L / 2 + .35, 1.73], [-L / 2 + .08, 1.15], [-L / 2, .8]], cowl: .85, rf: .2, rr: -L / 2 + .35, tr: -L / 2 + .08, bot: .42 }),
  wagon: L => ({ sil: [[L / 2, .5], [L / 2 - .04, .66], [L / 2 - .28, .77], [.85, .87], [.1, 1.37], [-1.75, 1.39], [-L / 2 + .08, 1.12], [-L / 2, .64]], cowl: .85, rf: .1, rr: -1.75, tr: -L / 2 + .08, bot: .3 }),
  mpv: L => ({ sil: [[L / 2, .58], [L / 2 - .05, .78], [L / 2 - .3, .9], [1.15, .98], [.2, 1.68], [-L / 2 + .3, 1.72], [-L / 2 + .06, 1.2], [-L / 2, .72]], cowl: 1.15, rf: .2, rr: -L / 2 + .3, tr: -L / 2 + .06, bot: .34 }),
  pickup: L => ({ sil: [[L / 2, .66], [L / 2 - .05, .95], [L / 2 - .4, 1.06], [1.05, 1.12], [.45, 1.82], [-.6, 1.84], [-.85, 1.12], [-L / 2, 1.1]], cowl: 1.05, rf: .45, rr: -.6, tr: -.85, bot: .45 }),
  luxury: L => ({ sil: [[L / 2, .52], [L / 2 - .05, .7], [L / 2 - .35, .8], [.95, .9], [.1, 1.42], [-1.05, 1.45], [-1.75, 1.0], [-L / 2 + .25, .96], [-L / 2 + .03, .84], [-L / 2, .62]], cowl: .95, rf: .1, rr: -1.05, tr: -1.75, bot: .3 }),
  city: L => ({ sil: [[L / 2, .5], [L / 2 - .04, .64], [L / 2 - .2, .74], [.55, .84], [-.15, 1.42], [-1.05, 1.44], [-L / 2 + .06, 1.06], [-L / 2, .64]], cowl: .55, rf: -.15, rr: -1.05, tr: -L / 2 + .06, bot: .3 }),
  cabrio: L => ({ sil: [[L / 2, .48], [L / 2 - .04, .62], [L / 2 - .3, .74], [.5, .83], [-.12, 1.13], [-.3, .89], [-1.85, .9], [-L / 2 + .2, .88], [-L / 2, .62]], cowl: .5, rf: -.12, rr: -.3, tr: -1.85, bot: .28 }),
  sport: L => ({ sil: [[L / 2, .4], [L / 2 - .05, .54], [L / 2 - .4, .66], [.35, .75], [-.4, 1.15], [-.95, 1.17], [-1.7, .85], [-L / 2 + .15, .83], [-L / 2, .58]], cowl: .35, rf: -.4, rr: -.95, tr: -1.7, bot: .25 }),
};
function carShell(d, mb) {
  const L = d.L, W = d.W, S = SHELL[d.prof](L), hw0 = W / 2, edge = L / 2, r0 = Math.min(.55, L * .12);
  // silueta superior (interpolación suave)
  const sil = z => { const P = S.sil; if (z >= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (z <= a[0] && z >= b[0]) { const t = (a[0] - z) / (a[0] - b[0] || 1), u = t * t * (3 - 2 * t); return lerp(a[1], b[1], (t + u) / 2); } } return P[P.length - 1][1]; };
  const yCowl = sil(S.cowl), yTr = sil(S.tr), belt = z => z <= S.cowl && z >= S.tr ? lerp(yTr, yCowl, (z - S.tr) / (S.cowl - S.tr)) + .01 : 9;
  const hwz = z => { const e = Math.abs(z); let h = hw0; if (e > edge - r0) { const f = (e - (edge - r0)) / r0; h *= Math.sqrt(Math.max(.05, 1 - f * f * .6)); } return h; };
  const NS = 46, ST = [];
  for (let i = 0; i < NS; i++) { const t = i / (NS - 1), tt = .5 - .5 * Math.cos(PI * t), z = edge - L * (tt * .85 + t * .15); ST.push(z); }
  const HALF = 14, ring = [], pos = [], gh = [];
  for (const z of ST) {
    const yt = sil(z), yb = Math.min(yt - .04, belt(z)), hw = hwz(z), g = yt - yb, cab = g > .12, ybot = S.bot + (Math.abs(z) > edge - .3 ? .06 : 0);
    const hwTop = hw * (.96 - .17 * smooth(.04, .3, g)), yb2 = yb + (cab ? .02 : 0);
    const H = [[hw * .93, ybot], [hw * .99, ybot + .08], [hw, lerp(ybot, yb, .4)], [hw * 1.005, lerp(ybot, yb, .75)], [hw * .99, yb - .035], [hw * .955, yb]];
    for (let k = 0; k < 8; k++) { const a = k / 7 * PI / 2; H.push([hwTop * Math.pow(Math.cos(a), .5), yb2 + (yt - yb2) * Math.pow(Math.sin(a), .5)]); }
    const R = H.concat(H.slice(0, HALF - 1).reverse().map(([x, y]) => [-x, y]));
    for (const [x, y] of R) pos.push(x, y, z);
    gh.push({ z, cab, yt, yb });
  }
  const RN = HALF * 2 - 1, idx = { paint: [], glass: [], dark: [] };
  const wz = [d.wb / 2, -d.wb / 2], wr = d.wr + .09;
  const kOf = j => j < HALF ? j : RN - 1 - j; // índice en la media sección (0..13)
  const bz = (S.cowl + S.rr) / 2 - .05;
  for (let i = 0; i < NS - 1; i++) {
    const z = (ST[i] + ST[i + 1]) / 2, A = gh[i], B = gh[i + 1], cab = A.cab && B.cab;
    const wind = z < S.cowl && z > S.rf, back = z < S.rr && z > S.tr;
    for (let j = 0; j < RN - 1; j++) {
      const a = i * RN + j, b = a + 1, c = a + RN, e = c + 1, k = Math.min(kOf(j), kOf(j + 1)), K = Math.max(kOf(j), kOf(j + 1));
      // recorte del paso de rueda
      if (K <= 4) { const yc = (pos[a * 3 + 1] + pos[e * 3 + 1]) / 2; if (wz.some(w => (z - w) ** 2 + (yc - d.wr) ** 2 < wr * wr)) continue; }
      let m = 'paint';
      if (cab && k >= 6) {
        const kk = k - 6; // 0..7 dentro del habitáculo
        if (kk === 0) m = 'dark';
        else if (kk <= 2) m = Math.abs(z - bz) < .06 ? 'dark' : 'glass';
        else if (kk === 3) m = wind || back ? 'paint' : 'paint';
        else m = wind || back ? 'glass' : 'paint';
      }
      idx[m].push(a, c, b, b, c, e);
    }
  }
  // tapas delantera y trasera
  for (const [i, flip] of [[0, 0], [NS - 1, 1]]) { const base = pos.length / 3; let cy = 0; for (let j = 0; j < RN; j++) cy += pos[(i * RN + j) * 3 + 1]; pos.push(0, cy / RN, ST[i]); for (let j = 0; j < RN - 1; j++) { const a = i * RN + j; flip ? idx.paint.push(base, a, a + 1) : idx.paint.push(base, a + 1, a); } }
  const P = new THREE.Float32BufferAttribute(pos, 3);
  for (const m in idx) { if (!idx[m].length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', P); g.setIndex(idx[m]); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); mb.k(m).add(g, null, 0, 0, 0); }
  // pasos de rueda (forro interior)
  for (const w of wz) for (const s of [-1, 1]) mb.k('well').add(new THREE.CylinderGeometry(wr, wr, .34, 16, 1, true, 0, PI).rotateZ(PI / 2).rotateX(PI / 2 * 0), null, s * (hwz(w) - .17), d.wr, w, -PI / 2, 0, 0);
  // bajos
  mb.k('dark').add(GEO.box, null, 0, S.bot + .04, 0, 0, 0, 0, W - .16, .08, L - .5);
  const frontY = sil(edge - .12) - .08, rearY = sil(-edge + .12) - .1;
  const zFront = x => { const f = Math.sqrt(Math.max(0, (1 - (x / hw0) ** 2) / .6)); return Math.min(edge, edge - r0 + f * r0); };
  return { cabFront: S.cowl, beltY: yCowl, frontY, rearY, roofY: sil((S.rf + S.rr) / 2), zFront, hwz, sil, S };
}
function extrudeProfile(pts, W, mat, mb, key, taper = .06, plan = .12, H = 1.5) {
  if (mb.noop) return;
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const bev = .07, g = new THREE.ExtrudeGeometry(s, { depth: W - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(W - bev * 2) / 2); g.rotateY(-PI / 2);
  const P = g.attributes.position; let zmax = 0; for (let i = 0; i < P.count; i++) zmax = Math.max(zmax, Math.abs(P.getZ(i)));
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i), yn = cl((y - .3) / (H - .3), 0, 1); const f = 1 - taper * smooth(.35, 1, yn) - plan * Math.pow(Math.abs(z) / zmax, 6); P.setX(i, P.getX(i) * f); }
  g.computeVertexNormals();
  mb.k(key).add(g, null, 0, 0, 0);
}
function buildCar(type, opt) {
  const d = VDEF[type], L = d.L, W = d.W, g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paintC = opt.col != null ? opt.col : d.liv === 'police' || d.liv === 'taxi' || d.liv === 'mercadona' || d.liv === 'samur' ? 0xf4f4f2 : d.liv === 'bomberos' ? 0xc8141a : d.liv === 'emt' ? 0x0b4ea2 : pick(CAR_COLS);
  const paint = new THREE.MeshPhysicalMaterial({ color: paintC, metalness: .6, roughness: .28, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.3 });
  const M = { paint, glass: VM.glass, chrome: VM.chrome, rubber: VM.rubber, dark: VM.dark, inter: VM.inter, rim: VM.rim, well: VM.well, white: VM.white,
    head: new THREE.MeshStandardMaterial({ color: 0xe8eef2, emissive: 0xfff6dc, emissiveIntensity: 0, roughness: .1, metalness: .3 }),
    tail: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff1a10, emissiveIntensity: .05, roughness: .2 }),
    rev: new THREE.MeshStandardMaterial({ color: 0xdddddd, emissive: 0xffffff, emissiveIntensity: 0, roughness: .2 }),
    indL: new THREE.MeshStandardMaterial({ color: 0x8a4a00, emissive: 0xff9a00, emissiveIntensity: 0, roughness: .2 }),
    indR: new THREE.MeshStandardMaterial({ color: 0x8a4a00, emissive: 0xff9a00, emissiveIntensity: 0, roughness: .2 }) };
  const gkey = 'car|' + type + '|' + (opt.liv || ''), mb = VGEO[gkey] ? NOOP_MB : new MB(), P = { wheels: [], mats: M, body, doors: [] }, H = d.H;
  const hx = W / 2;
  let beltY = .86, cabFront = .7, frontY = .6, rearY = .72, roofY = 1.4;
  if (d.prof === 'van' || d.prof === 'truck' || d.prof === 'bus') {
    const lowTop = d.prof === 'van' ? 1.25 : d.prof === 'truck' ? 1.3 : .95;
    if (d.prof === 'van') {
      extrudeProfile([[-L / 2, .38], [L / 2, .38], [L / 2, .8], [L / 2 - .12, 1.05], [L / 2 - .7, 1.2], [L / 2 - 1.0, 1.25], [-L / 2, 1.25]], W, M.paint, mb, 'paint', .02, .05, H);
      extrudeProfile([[L / 2 - 1.02, 1.22], [L / 2 - 1.55, 2.28], [-L / 2, 2.3], [-L / 2, 1.22]], W - .02, M.paint, mb, 'paint', .04, .02, H);
      mb.k('glass').add(GEO.box, null, 0, 1.75, L / 2 - 1.28, -.48, 0, 0, W - .25, .02, 1.1);
      for (const s of [-1, 1]) mb.k('glass').add(GEO.box, null, s * (hx + .005), 1.62, L / 2 - 1.75, 0, 0, 0, .02, .55, .8);
      cabFront = L / 2 - 1.1; beltY = 1.25; frontY = .85; rearY = 1.1; roofY = 2.3;
      if (d.liv === 'police') for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .85), new THREE.MeshStandardMaterial({ map: liveryTex('police'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(s * (hx + .02), 1.35, -.6); m.rotation.y = s * PI / 2; body.add(m); }
      else if (opt.liv === 'reformas') for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .7), new THREE.MeshStandardMaterial({ map: liveryTex('reformas'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(s * (hx + .02), 1.7, -.8); m.rotation.y = s * PI / 2; body.add(m); }
    } else if (d.prof === 'truck') {
      extrudeProfile([[1.9, .55], [L / 2, .55], [L / 2, 1.2], [L / 2 - .08, 2.7], [L / 2 - .4, 3.0], [1.9, 3.0]], W, M.paint, mb, 'paint', .03, .02, 3);
      mb.k('glass').add(GEO.box, null, 0, 2.3, L / 2 - .02, -.08, 0, 0, W - .3, .9, .04);
      for (const s of [-1, 1]) mb.k('glass').add(GEO.box, null, s * (hx + .005), 2.25, L / 2 - .9, 0, 0, 0, .02, .8, 1);
      mb.k('dark').add(GEO.box, null, 0, .75, 0, 0, 0, 0, W - .4, .4, L - .5);
      const cargo = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: liveryTex(d.liv === 'army' ? 'army' : d.liv === 'bomberos' ? 'bomberos' : d.liv === 'mercadona' && opt.liv !== 'plain' ? 'mercadona' : 'reformas'), roughness: .6 })); cargo.position.set(0, 2.15, -1.05); cargo.scale.set(W + .05, 2.9, 5.8); cargo.castShadow = true; body.add(cargo);
      cabFront = L / 2 - .5; beltY = 1.9; frontY = .95; rearY = 1.0; roofY = 3.6;
    } else {
      const bt = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: liveryTex('emt'), roughness: .5, metalness: .2 })); bt.position.set(0, 1.85, 0); bt.scale.set(W, 2.5, L); bt.castShadow = true; body.add(bt);
      for (const s of [-1, 1]) mb.k('glass').add(GEO.box, null, s * (hx + .01), 2.05, -.3, 0, 0, 0, .02, 1.1, L - 2);
      mb.k('glass').add(GEO.box, null, 0, 2, L / 2 + .01, 0, 0, 0, W - .2, 1.6, .02);
      mb.k('white').add(GEO.box, null, 0, 3.15, 0, 0, 0, 0, W - .1, .12, L - .4);
      cabFront = L / 2 - .3; beltY = 1.2; frontY = .75; rearY = 1.0; roofY = 3.1;
    }
  } else {
    const SH = carShell(d, mb); P.shell = SH;
    if (d.prof === 'pickup') { const zb = (-L / 2 - .85) / 2, lb = L / 2 - .85 - .2; mb.k('dark').add(GEO.box, null, 0, 1.11, zb, 0, 0, 0, W - .3, .02, lb); for (const s of [-1, 1]) mb.k('paint').add(GEO.box, null, s * (W / 2 - .1), 1.17, zb, 0, 0, 0, .08, .12, lb); }
    cabFront = SH.cabFront; beltY = SH.beltY; frontY = SH.frontY; rearY = SH.rearY; roofY = SH.roofY;
    mb.k('dark').add(GEO.box, null, 0, frontY - .1, SH.zFront(.3) - .02, 0, 0, 0, W * .42, .14, .05); // parrilla
    mb.k('dark').add(GEO.box, null, 0, SH.S.bot + .12, SH.zFront(.5) - .02, 0, 0, 0, W * .7, .1, .06); // toma inferior
    if (d.liv === 'police' || d.liv === 'samur') { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .85), new THREE.MeshStandardMaterial({ map: liveryTex(d.liv), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(s * (hx + .03), d.liv === 'samur' ? 1.0 : .62, -.15); m.rotation.y = s * PI / 2; body.add(m); } }
    if (d.liv === 'taxi') { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), new THREE.MeshStandardMaterial({ map: liveryTex('taxi'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(s * (hx + .03), .62, cabFront - .5); m.rotation.y = s * PI / 2; m.scale.x = s; body.add(m); }
      const sg = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: textTex('TAXI', { bg: '#ffffff', col: '#111', size: 90, w: 256, h: 96 }), roughness: .4 })); sg.position.set(0, roofY + .12, -.3); sg.scale.set(.6, .18, .22); body.add(sg);
      M.taxiL = new THREE.MeshStandardMaterial({ color: 0x0a4a0a, emissive: 0x20ff40, emissiveIntensity: 1 }); const tl = new THREE.Mesh(GEO.box, M.taxiL); tl.position.set(.25, roofY + .24, -.3); tl.scale.set(.1, .06, .1); body.add(tl); }
  }
  if (false) {
    const pr = PROF[d.prof](L, H);
    extrudeProfile(pr.body, W, M.paint, mb, 'paint', .07, .12, H);
    extrudeProfile(pr.cab, W - .18, M.glass, mb, 'glass', .2, .05, H);
    // techo pintado sobre el habitáculo
    const cb = pr.cab, roofPts = [[cb[1][0] - .08, cb[1][1] - .03], [cb[2][0] + .05, cb[2][1] - .03], [cb[2][0] + .03, cb[2][1] + .02], [cb[1][0] - .1, cb[1][1] + .02]];
    extrudeProfile(roofPts, W - .5, M.paint, mb, 'paint', .0, .02, H);
    // pilares B y C
    for (const s of [-1, 1]) { const bz = (cb[0][0] + cb[3][0]) / 2 - .1; mb.k('dark').add(GEO.box, null, s * (W / 2 - .17), (cb[0][1] + cb[1][1]) / 2, bz, 0, 0, s * -.12, .05, (cb[1][1] - cb[0][1]) * .95, .1); }
    cabFront = cb[0][0]; beltY = cb[0][1]; frontY = pr.body[2][1] + .05; rearY = pr.body[pr.body.length - 1][1] + .02; roofY = cb[1][1];
    // matrícula, parrilla, faldones
    mb.k('dark').add(GEO.box, null, 0, frontY - .12, L / 2 + .005, 0, 0, 0, W * .45, .16, .04);
    mb.k('dark').add(GEO.box, null, 0, .34, 0, 0, 0, 0, W - .1, .08, L - .4);
    if (d.liv === 'police') { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .85), new THREE.MeshStandardMaterial({ map: liveryTex('police'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(s * (hx + .015), .6, -.15); m.rotation.y = s * PI / 2; body.add(m); } }
    if (d.liv === 'taxi') { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), new THREE.MeshStandardMaterial({ map: liveryTex('taxi'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(s * (hx + .015), .6, cabFront - .5); m.rotation.y = s * PI / 2; m.scale.x = s; body.add(m); }
      const sg = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: textTex('TAXI', { bg: '#ffffff', col: '#111', size: 90, w: 256, h: 96 }), roughness: .4 })); sg.position.set(0, roofY + .12, -.3); sg.scale.set(.6, .18, .22); body.add(sg);
      M.taxiL = new THREE.MeshStandardMaterial({ color: 0x0a4a0a, emissive: 0x20ff40, emissiveIntensity: 1 }); const tl = new THREE.Mesh(GEO.box, M.taxiL); tl.position.set(.25, roofY + .24, -.3); tl.scale.set(.1, .06, .1); body.add(tl); }
  }
  // pasos de rueda + ruedas
  const wz = [d.wb / 2, -d.wb / 2]; if (d.prof === 'truck') wz[1] = -d.wb / 2 - .2;
  for (const z of wz) for (const s of [-1, 1]) {
    if (d.prof !== 'bus' && d.prof !== 'truck' && !P.shell) mb.k('well').add(new THREE.CircleGeometry(d.wr + .07, 18), null, s * (hx + .004), d.wr, z, 0, s * PI / 2, 0);
    if (P.shell) mb.k('dark').add(new THREE.TorusGeometry(d.wr + .09, .022, 6, 18, PI), null, s * (P.shell.hwz(z) - .015), d.wr, z, 0, s * PI / 2, 0);
    else mb.k('dark').add(new THREE.TorusGeometry(d.wr + .07, .035, 6, 16, PI), null, s * (hx - .02), d.wr, z, 0, s * PI / 2, 0);
    const wg = new THREE.Group(), spin = new THREE.Group(); wg.add(spin); wg.position.set(s * (hx - .11), d.wr, z); body.parent ? 0 : 0; g.add(wg);
    const tire = new THREE.Mesh(hg('tire' + d.wr, () => new THREE.CylinderGeometry(d.wr, d.wr, .23, 22).rotateZ(PI / 2)), M.rubber); tire.castShadow = true; spin.add(tire);
    const rim = new THREE.Mesh(hg('rim' + d.wr, () => new THREE.CylinderGeometry(d.wr * .64, d.wr * .64, .245, 16).rotateZ(PI / 2)), M.rim); spin.add(rim);
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(GEO.box, M.rim); sp.position.x = s * .125; sp.rotation.x = k / 5 * TAU; sp.scale.set(.02, d.wr * 1.1, .05); spin.add(sp); }
    const hub = new THREE.Mesh(GEO.cylX, M.chrome); hub.scale.set(.03, .07, .07); hub.position.x = s * .13; spin.add(hub);
    P.wheels.push({ g: wg, spin, front: z > 0, s });
  }
  // luces
  const fz = L / 2 + .01, rz = -L / 2 - .01;
  for (const s of [-1, 1]) {
    if (P.shell) { // faros siguiendo la curva del frontal
      const zf = x => P.shell.zFront(x);
      mb.k('head').add(GEO.box, null, s * (hx - .42), frontY + .02, zf(hx - .3) - .06, 0, s * -.3, 0, .34, .1, .1);
      mb.k('dark').add(GEO.box, null, s * (hx - .42), frontY + .02, zf(hx - .3) - .08, 0, s * -.3, 0, .36, .12, .1);
      mb.k(s > 0 ? 'indL' : 'indR').add(GEO.box, null, s * (hx - .2), frontY - .07, zf(hx - .2) - .09, 0, s * -.4, 0, .1, .04, .08);
      mb.k('tail').add(GEO.box, null, s * (hx - .36), rearY, -zf(hx - .26) + .06, 0, s * .3, 0, .38, .11, .1);
      mb.k(s > 0 ? 'indL' : 'indR').add(GEO.box, null, s * (hx - .2), rearY - .08, -zf(hx - .2) + .09, 0, s * .4, 0, .1, .04, .08);
      mb.k('rev').add(GEO.box, null, s * (hx - .58), rearY - .1, -zf(hx - .58) + .06, 0, 0, 0, .12, .05, .08);
    } else {
    mb.k('head').add(GEO.box, null, s * (hx - .32), frontY, fz - .02, 0, 0, 0, .44, .14, .06);
    mb.k(s > 0 ? 'indL' : 'indR').add(GEO.box, null, s * (hx - .08), frontY - .02, fz - .05, 0, 0, 0, .12, .09, .06);
    mb.k('tail').add(GEO.box, null, s * (hx - .3), rearY, rz + .02, 0, 0, 0, .42, .14, .06);
    mb.k(s > 0 ? 'indL' : 'indR').add(GEO.box, null, s * (hx - .08), rearY, rz + .03, 0, 0, 0, .1, .12, .05);
    mb.k('rev').add(GEO.box, null, s * (hx - .55), rearY - .12, rz + .02, 0, 0, 0, .12, .06, .05); }
    // retrovisores
    if (d.prof !== 'bus') { mb.k('paint').add(GEO.box, null, s * (hx + .1), beltY + .1, cabFront - .15, 0, 0, 0, .14, .12, .2); mb.k('glass').add(GEO.box, null, s * (hx + .1), beltY + .1, cabFront - .26, 0, 0, 0, .12, .1, .01); }
    // tiradores
    if (!P.shell) mb.k('chrome').add(GEO.box, null, s * (hx + .01), beltY - .08, cabFront - .9, 0, 0, 0, .02, .03, .16);
    else for (const hz of [cabFront - .85, cabFront - 1.85]) if (hz > -L / 2 + .9) mb.k('chrome').add(GEO.box, null, s * (P.shell.hwz(hz) + .004), beltY - .1, hz, 0, 0, 0, .02, .025, .14);
  }
  // matrículas
  const pt = PLATES.length < 14 ? (PLATES[PLATES.length] = plateTex()) : pick(PLATES), pm = new THREE.MeshStandardMaterial({ map: pt, roughness: .4 });
  for (const [z, ry] of [[P.shell ? P.shell.zFront(0) + .012 : fz + .015, 0], [P.shell ? -P.shell.zFront(0) - .012 : rz - .015, PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.52, .115), pm); m.position.set(0, (z > 0 ? frontY - .22 : rearY - .2), z); m.rotation.y = ry; body.add(m); }
  // interior: asientos, salpicadero, volante
  const sx = d.seat[0], sy = d.seat[1], sz = d.seat[2];
  if (d.prof !== 'bus') {
    for (const s of [-1, 1]) { mb.k('inter').add(GEO.box, null, s * sx, sy - .02, sz, 0, 0, 0, .5, .14, .5); mb.k('inter').add(GEO.box, null, s * sx, sy + .3, sz - .25, -.18, 0, 0, .5, .62, .12); mb.k('inter').add(GEO.box, null, s * sx, sy + .68, sz - .3, 0, 0, 0, .26, .16, .1); }
    if (d.prof !== 'truck' && d.prof !== 'van' && d.prof !== 'sport') mb.k('inter').add(GEO.box, null, 0, sy + .25, sz - 1, -.1, 0, 0, W - .4, .55, .5);
    mb.k('inter').add(GEO.box, null, 0, beltY - .02, cabFront - .2, 0, 0, 0, W - .3, .2, .5);
  }
  const sw = new THREE.Group(); sw.position.set(sx, sy + .45, sz + .52); sw.rotation.x = -.42; body.add(sw);
  const swr = new THREE.Mesh(hg('swr', () => new THREE.TorusGeometry(.18, .022, 8, 20)), VM.dark); sw.add(swr);
  const swc = new THREE.Mesh(GEO.box, VM.dark); swc.scale.set(.32, .04, .02); sw.add(swc);
  P.sw = sw; P.swGrips = [new THREE.Vector3(.17, .04, -.01), new THREE.Vector3(-.17, .04, -.01)];
  P.seat = new THREE.Vector3(sx, sy, sz);
  // puertas (delanteras)
  if (d.prof !== 'bus' && d.prof !== 'truck') {
    const dl = d.prof === 'van' ? 1.05 : 1.08, dz0 = cabFront - .04;
    for (const s of [-1, 1]) {
      const pv = new THREE.Group(); pv.position.set(s * (hx + .012), 0, dz0); body.add(pv);
      const panel = new THREE.Mesh(GEO.box, M.paint); panel.position.set(0, (d.wr + .1 + beltY) / 2, -dl / 2); panel.scale.set(.035, beltY - d.wr - .1, dl); panel.castShadow = true; pv.add(panel);
      const seam = new THREE.Mesh(GEO.box, VM.dark); seam.position.set(s * .02, (d.wr + .1 + beltY) / 2, -dl - .005); seam.scale.set(.01, beltY - d.wr - .1, .012); pv.add(seam);
      const hd = new THREE.Mesh(GEO.box, VM.chrome); hd.position.set(s * .025, beltY - .1, -dl + .2); hd.scale.set(.02, .03, .14); pv.add(hd);
      const win = new THREE.Mesh(GEO.box, VM.glass); const wh = Math.min(.48, roofY - beltY - .08); win.position.set(-s * .03, beltY + wh / 2, -dl / 2 + .05); win.scale.set(.02, wh, dl - .2); pv.add(win);
      if (P.shell) { panel.visible = seam.visible = hd.visible = win.visible = false; P.doorParts = P.doorParts || []; P.doorParts.push([panel, seam, hd]); }
      P.doors.push({ pv, win, s, wy: beltY + wh / 2, wh, open: 0 });
    }
  }
  // policía, SAMUR y bomberos: puente de luces azules
  if (d.liv === 'police' || d.lbar) {
    M.barB = new THREE.MeshStandardMaterial({ color: 0x0a1a60, emissive: 0x1a4aff, emissiveIntensity: 0, roughness: .2, transparent: true, opacity: .9 });
    M.barB2 = new THREE.MeshStandardMaterial({ color: 0x0a1a60, emissive: 0x1a4aff, emissiveIntensity: 0, roughness: .2, transparent: true, opacity: .9 });
    const by = roofY + .06, bz = d.prof === 'van' ? L / 2 - 1.3 : -.35;
    const base = new THREE.Mesh(GEO.box, VM.dark); base.position.set(0, by, bz); base.scale.set(1.2, .06, .25); body.add(base);
    const l1 = new THREE.Mesh(GEO.box, M.barB); l1.position.set(.32, by + .07, bz); l1.scale.set(.5, .1, .22); body.add(l1);
    const l2 = new THREE.Mesh(GEO.box, M.barB2); l2.position.set(-.32, by + .07, bz); l2.scale.set(.5, .1, .22); body.add(l2);
    mb.k('white').add(GEO.box, null, 0, frontY + .08, L / 2 - .4, 0, 0, 0, W - .6, .02, .5);
  }
  const ms = mbFinish(gkey, mb, M, body);
  // haz de faros en el suelo (noche)
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: GLOWTEX, color: 0xfff0d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.position.set(0, .12, L / 2 + 6); beam.scale.set(6, 1, 13); g.add(beam); P.beam = beam;
  P.headPos = [new THREE.Vector3(.6, frontY, L / 2), new THREE.Vector3(-.6, frontY, L / 2)];
  P.cabFront = cabFront; P.beltY = beltY; P.roofY = roofY;
  return { g, P };
}
// ---------------------------------------------------------------------
//  moto / scooter / bici
// ---------------------------------------------------------------------
function buildMoto(type, opt) {
  const d = VDEF[type], g = new THREE.Group(), lean = new THREE.Group(); g.add(lean);
  const col = opt.col != null ? opt.col : pick([0xc0392b, 0x111111, 0x1b3a6a, 0xf2f2f2, 0xf1c40f, 0x27ae60]);
  const paint = new THREE.MeshPhysicalMaterial({ color: col, metalness: .5, roughness: .3, clearcoat: 1 });
  const M = { paint, dark: VM.dark, chrome: VM.chrome, rubber: VM.rubber, inter: VM.inter, rim: VM.rim,
    head: new THREE.MeshStandardMaterial({ color: 0xe8eef2, emissive: 0xfff6dc, emissiveIntensity: 0 }), tail: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff1a10, emissiveIntensity: .05 }),
    indL: new THREE.MeshStandardMaterial({ color: 0x8a4a00, emissive: 0xff9a00, emissiveIntensity: 0 }), indR: new THREE.MeshStandardMaterial({ color: 0x8a4a00, emissive: 0xff9a00, emissiveIntensity: 0 }), rev: VM.dark };
  const gkey = 'moto|' + type, mb = VGEO[gkey] ? NOOP_MB : new MB(), P = { wheels: [], mats: M, body: lean, lean, doors: [] }, wr = d.wr, wb = d.wb;
  const wheel = (z, par, front) => { const wg = new THREE.Group(), spin = new THREE.Group(); wg.add(spin); wg.position.set(0, front ? 0 : wr, z); par.add(wg);
    const t = new THREE.Mesh(hg('mt' + wr, () => new THREE.TorusGeometry(wr - .05, .06, 10, 24).rotateY(PI / 2)), M.rubber); t.castShadow = true; spin.add(t);
    const r = new THREE.Mesh(hg('mr' + wr, () => new THREE.CylinderGeometry(wr - .09, wr - .09, .05, 18).rotateZ(PI / 2)), M.rim); spin.add(r);
    if (type === 'bike') { r.visible = false; for (let k = 0; k < 8; k++) { const sp = new THREE.Mesh(GEO.box, VM.chrome); sp.rotation.x = k / 8 * PI; sp.scale.set(.006, (wr - .06) * 2, .006); spin.add(sp); } t.scale.set(1, 1, 1); }
    P.wheels.push({ g: wg, spin, front }); };
  wheel(-wb / 2, lean, false);
  const fork = new THREE.Group(); fork.position.set(0, wr + (type === 'bike' ? .5 : .45), wb / 2 - .15); fork.rotation.x = -.35; lean.add(fork);
  const fw2 = new THREE.Group(); fw2.position.set(0, -(type === 'bike' ? .5 : .45) / Math.cos(.35) * 1.02, .15); fork.add(fw2); fw2.rotation.x = .35; wheel(0, fw2, true);
  P.fork = fork;
  if (type === 'bike') {
    const fr = new THREE.MeshStandardMaterial({ color: col, metalness: .6, roughness: .3 }); M.frame = fr;
    const rod = (a, b, r = .018, m = 'frame') => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dv = B.clone().sub(A), l = dv.length(); const ge = new THREE.CylinderGeometry(r, r, l, 6); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.normalize()); const mm = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1)); mb.k(m).addM(ge, null, mm); };
    const bb = [0, .32, -.05], st = [0, .88, -.28], ht = [0, .9, wb / 2 - .2], rw = [0, wr, -wb / 2];
    rod(bb, st); rod(bb, ht); rod(st, ht); rod(bb, rw); rod(st, rw);
    mb.k('dark').add(GEO.box, null, 0, .92, -.3, 0, 0, 0, .12, .05, .26);
    const fb2 = new THREE.MeshStandardMaterial({ color: 0x222222 }); const hb = new THREE.Mesh(GEO.box, fb2); hb.position.set(0, .55, 0); hb.scale.set(.58, .025, .025); fork.add(hb);
    const fs = new THREE.Mesh(GEO.box, fr); fs.position.set(0, .1, .02); fs.scale.set(.03, .9, .03); fork.add(fs);
    const cr = new THREE.Group(); cr.position.set(0, .32, -.05); lean.add(cr); for (const s of [1, -1]) { const a = new THREE.Mesh(GEO.box, VM.dark); a.position.set(s * .1, -.08 * s, 0); a.scale.set(.02, .17, .02); cr.add(a); const pd = new THREE.Mesh(GEO.box, VM.dark); pd.position.set(s * .14, -.17 * s, 0); pd.scale.set(.09, .02, .06); cr.add(pd); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.09, .01, 4, 16).rotateY(PI / 2), VM.chrome); cr.add(ring); P.crank = cr;
    P.grips = [new THREE.Vector3(.27, .55, 0), new THREE.Vector3(-.27, .55, 0)];
  } else {
    if (type === 'moto') {
      mb.k('paint').add(GEO.sph, null, 0, .9, .2, 0, 0, 0, .2, .14, .32); mb.k('paint').add(GEO.box, null, 0, .78, .55, -.6, 0, 0, .42, .45, .25);
      mb.k('dark').add(GEO.box, null, 0, .55, 0, 0, 0, 0, .3, .32, .5); mb.k('dark').add(GEO.box, null, 0, .86, -.35, .12, 0, 0, .26, .08, .5); mb.k('paint').add(GEO.box, null, 0, .9, -.68, .25, 0, 0, .22, .12, .4);
      mb.k('chrome').add(GEO.cylL, null, .15, .45, -.55, PI / 2 - .3, 0, 0, .05, .6, .05);
      mb.k('glass' in M ? 'paint' : 'dark').add(GEO.box, null, 0, 1.05, .55, -.9, 0, 0, .3, .02, .25);
    } else {
      mb.k('paint').add(GEO.box, null, 0, .45, -.25, 0, 0, 0, .38, .35, .9); mb.k('paint').add(GEO.box, null, 0, .62, .5, -.25, 0, 0, .38, .75, .12);
      mb.k('dark').add(GEO.box, null, 0, .67, -.3, 0, 0, 0, .3, .09, .55); mb.k('dark').add(GEO.box, null, 0, .32, .2, 0, 0, 0, .32, .06, .5);
    }
    const hb = new THREE.Mesh(GEO.box, VM.dark); hb.position.set(0, .48, -.05); hb.scale.set(.66, .03, .03); fork.add(hb);
    for (const s of [-1, 1]) { const fs = new THREE.Mesh(GEO.box, VM.chrome); fs.position.set(s * .08, 0, .05); fs.scale.set(.035, .95, .035); fork.add(fs); }
    const hl = new THREE.Mesh(GEO.box, M.head); hl.position.set(0, .3, .12); hl.scale.set(.16, .12, .08); fork.add(hl);
    mb.k('tail').add(GEO.box, null, 0, .82, -d.L / 2 + .05, 0, 0, 0, .14, .06, .04);
    for (const s of [-1, 1]) mb.k(s > 0 ? 'indL' : 'indR').add(GEO.box, null, s * .16, .8, -d.L / 2 + .1, 0, 0, 0, .05, .05, .05);
    P.grips = [new THREE.Vector3(.31, .48, -.05), new THREE.Vector3(-.31, .48, -.05)];
  }
  mbFinish(gkey, mb, M, lean);
  P.seat = new THREE.Vector3(...d.seat);
  return { g, P };
}
// ---------------------------------------------------------------------
//  helicóptero / avión
// ---------------------------------------------------------------------
function buildHeli(type, opt) {
  const d = VDEF[type], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const pol = d.liv === 'police';
  const paint = new THREE.MeshPhysicalMaterial({ color: pol ? 0x123a9a : (opt.col || pick([0xc0392b, 0x1b2a4a, 0xf2f2f2, 0x2a2a2a])), metalness: .5, roughness: .3, clearcoat: 1 });
  const M = { paint, dark: VM.dark, glass: VM.glass, white: VM.white, chrome: VM.chrome, inter: VM.inter, rubber: VM.rubber,
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 }), tail: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff1a10, emissiveIntensity: 1 }), indL: new THREE.MeshStandardMaterial({ color: 0x0a4a0a, emissive: 0x20ff40, emissiveIntensity: 1 }), indR: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff2020, emissiveIntensity: 1 }), rev: VM.dark };
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] };
  mb.k('paint').add(lathe([[1e-4, -2.3], [.6, -2.1], [1.05, -1.2], [1.2, 0], [1.15, 1], [.9, 1.8], [.45, 2.3], [1e-4, 2.45]], 18), null, 0, 1.45, .2, PI / 2, 0, 0, 1, 1, .95);
  mb.k('glass').add(new THREE.SphereGeometry(1, 18, 12, 0, TAU, 0, PI / 2), null, 0, 1.55, 1.55, -PI / 2.3, 0, 0, .95, 1.1, .9);
  mb.k('paint').add(new THREE.CylinderGeometry(.32, .14, 5.2, 10), null, 0, 1.7, -4.2, PI / 2 - .04, 0, 0);
  mb.k('paint').add(GEO.box, null, 0, 2.4, -6.6, -.3, 0, 0, .1, 1.5, .9); mb.k('paint').add(GEO.box, null, 0, 1.75, -6.2, 0, 0, 0, 1.6, .06, .5);
  mb.k('dark').add(GEO.box, null, 0, 2.62, 0, 0, 0, 0, .8, .35, 1.6); mb.k('dark').add(GEO.cyl, null, 0, 2.9, 0, 0, 0, 0, .15, .4, .15);
  for (const s of [-1, 1]) { mb.k('dark').add(GEO.cylL, null, s * 1.05, .1, .1, PI / 2, 0, 0, .06, 3.6, .06); for (const z of [-.7, .9]) mb.k('dark').add(GEO.box, null, s * .9, .45, z, 0, 0, s * .4, .06, .8, .06); }
  if (pol) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3, .8), new THREE.MeshStandardMaterial({ map: liveryTex('police'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); for (const s of [-1, 1]) { const c = m.clone(); c.position.set(s * 1.2, 1.3, -.5); c.rotation.y = s * PI / 2; body.add(c); } }
  for (const s of [-1, 1]) mb.k(s > 0 ? 'indL' : 'indR').add(GEO.sph, null, s * 1.1, 1.4, .5, 0, 0, 0, .08, .08, .08);
  mb.k('tail').add(GEO.sph, null, 0, 3.2, -6.8, 0, 0, 0, .07, .07, .07);
  for (const s of [-1, 1]) { mb.k('inter').add(GEO.box, null, s * .45, .5, 1.0, 0, 0, 0, .5, .12, .5); mb.k('inter').add(GEO.box, null, s * .45, .85, .72, -.2, 0, 0, .5, .7, .1); }
  mb.meshes(M, body, true);
  const rot = new THREE.Group(); rot.position.set(0, 3.1, 0); body.add(rot);
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(GEO.box, VM.dark); b.rotation.y = k * PI / 2; b.position.set(Math.sin(k * PI / 2) * 2.8, 0, Math.cos(k * PI / 2) * 2.8); b.scale.set(.32, .04, 5.6); b.castShadow = true; rot.add(b); }
  const blur = new THREE.Mesh(new THREE.CircleGeometry(5.6, 32).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); rot.add(blur); P.blur = blur;
  const tr = new THREE.Group(); tr.position.set(.12, 2.4, -6.7); body.add(tr); for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(GEO.box, VM.dark); b.rotation.x = k * PI / 2; b.scale.set(.03, 1.3, .12); tr.add(b); }
  P.rotor = rot; P.rotor2 = tr; P.seat = new THREE.Vector3(...d.seat);
  P.swGrips = null;
  if (pol) { P.spot = new THREE.SpotLight(0xe8f4ff, 0, 160, .28, .5, 1); P.spot.position.set(0, .3, 1.8); body.add(P.spot, P.spot.target); }
  return { g, P };
}
function buildPlane(type, opt) {
  const d = VDEF[type], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const s = type === 'airliner' ? 4.4 : type === 'cargoplane' ? 3.4 : type === 'jet' ? 1.9 : 1;
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f2, metalness: .45, roughness: .3, clearcoat: 1 });
  const stripe = new THREE.MeshStandardMaterial({ color: opt.col || pick([0xc8102e, 0x0b4ea2, 0xf2a900, 0x1d8a3c]), roughness: .4 });
  const M = { paint, stripe, glass: VM.glass, dark: VM.dark, rubber: VM.rubber, chrome: VM.chrome, inter: VM.inter,
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 }), tail: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }), indL: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff2020, emissiveIntensity: 1 }), indR: new THREE.MeshStandardMaterial({ color: 0x0a4a0a, emissive: 0x20ff40, emissiveIntensity: 1 }), rev: VM.dark };
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] }, L = d.L;
  if (type === 'cessna') {
    mb.k('paint').add(lathe([[1e-4, -4.1], [.25, -3.8], [.45, -2], [.62, 0], [.65, 1.4], [.58, 2.6], [.4, 3.6], [1e-4, 3.9]], 16), null, 0, 1.35, 0, PI / 2, 0, 0, 1, 1, 1.05);
    mb.k('glass').add(GEO.box, null, 0, 1.85, 1.1, -.35, 0, 0, 1.05, .5, 1.1);
    mb.k('paint').add(GEO.box, null, 0, 2.1, .9, 0, 0, 0, 11, .14, 1.55); mb.k('stripe').add(GEO.box, null, 0, 2.18, .9, 0, 0, 0, 11.02, .02, .3);
    for (const sx of [-1, 1]) mb.k('dark').add(GEO.cylL, null, sx * 1.6, 1.55, .9, 0, 0, sx * -1.1, .03, 1.9, .03);
    mb.k('paint').add(GEO.box, null, 0, 1.5, -3.7, 0, 0, 0, 3.6, .08, .8); mb.k('stripe').add(GEO.box, null, 0, 2.3, -3.8, -.3, 0, 0, .08, 1.5, .9);
    mb.k('stripe').add(GEO.box, null, 0, 1.15, 0, 0, 0, 0, 1.26, .12, 6);
    const pr = new THREE.Group(); pr.position.set(0, 1.35, 4.1); body.add(pr); const blade = new THREE.Mesh(GEO.box, VM.dark); blade.scale.set(.12, 1.9, .04); pr.add(blade); const sp = new THREE.Mesh(new THREE.ConeGeometry(.16, .35, 10).rotateX(PI / 2), VM.chrome); sp.position.z = .1; pr.add(sp); P.prop = pr;
    for (const [x, z] of [[-1.1, .6], [1.1, .6], [0, 3]]) { const w = new THREE.Mesh(hg('pw', () => new THREE.CylinderGeometry(.24, .24, .14, 14).rotateZ(PI / 2)), VM.rubber); w.position.set(x, .24, z); body.add(w); mb.k('dark').add(GEO.box, null, x * .8, .6, z, 0, 0, x * .4, .05, .8, .06); }
    for (const sx of [-1, 1]) mb.k(sx > 0 ? 'indL' : 'indR').add(GEO.sph, null, sx * 5.5, 2.1, .9, 0, 0, 0, .08, .08, .08);
    for (const sx of [-1, 1]) { mb.k('inter').add(GEO.box, null, sx * .3, 1.05, .6, 0, 0, 0, .45, .1, .45); mb.k('inter').add(GEO.box, null, sx * .3, 1.4, .35, -.2, 0, 0, .45, .6, .1); }
    mb.k('dark').add(GEO.box, null, 0, 1.5, 1.6, 0, 0, 0, 1, .3, .3);
  } else {
    const r = type === 'airliner' ? 2.0 : .95;
    mb.k('paint').add(lathe([[1e-4, -L / 2], [r * .25, -L / 2 + .5 * s], [r * .8, -L / 2 + 3 * s], [r, -L / 2 + 6 * s], [r, L / 2 - 4 * s], [r * .85, L / 2 - 2 * s], [r * .45, L / 2 - .5 * s], [1e-4, L / 2]], 22), null, 0, r + .9 * s * .6, 0, PI / 2, 0, 0);
    const fy = r + .9 * s * .6;
    mb.k('stripe').add(lathe([[r + .01, -L / 2 + 6 * s], [r + .01, L / 2 - 4 * s]], 22), null, 0, fy - r * .2, 0, PI / 2, 0, 0, 1, 1, .18);
    mb.k('glass').add(GEO.box, null, 0, fy + r * .45, L / 2 - 1.6 * s, -.4, 0, 0, r * 1.1, .2 * s, .9 * s);
    const wing = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(d.W / 2, -3.5 * s), new THREE.Vector2(d.W / 2, -4.6 * s), new THREE.Vector2(0, -3.2 * s * 1.6)]);
    for (const sx of [-1, 1]) { const wg = new THREE.ExtrudeGeometry(wing, { depth: .25 * s, bevelEnabled: false }).rotateX(PI / 2); if (sx < 0) wg.scale(-1, 1, 1); mb.k('paint').add(wg, null, 0, fy - r * .5, L * .12, 0, 0, 0); }
    const tail = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-2.6 * s, 0), new THREE.Vector2(-3.4 * s, 3.4 * s), new THREE.Vector2(-2.4 * s, 3.4 * s)]);
    mb.k('stripe').add(new THREE.ExtrudeGeometry(tail, { depth: .2 * s, bevelEnabled: false }).translate(0, 0, -.1 * s).rotateY(-PI / 2), null, 0, fy + r * .6, -L / 2 + 3.4 * s);
    for (const sx of [-1, 1]) mb.k('paint').add(GEO.box, null, sx * 2.4 * s, fy + .2, -L / 2 + 1.6 * s, 0, sx * .3, 0, 4 * s, .12 * s, 1.4 * s);
    if (type === 'airliner' || type === 'cargoplane') for (const sx of [-1, 1]) { mb.k('dark').add(GEO.cyl, null, sx * 5.8, fy - r * .9, L * .1, PI / 2, 0, 0, .9, 3.2, .9); mb.k('chrome').add(GEO.cyl, null, sx * 5.8, fy - r * .9, L * .1 + 1.6, PI / 2, 0, 0, .75, .1, .75); }
    else for (const sx of [-1, 1]) mb.k('dark').add(GEO.cyl, null, sx * 1.6, fy + .3, -L / 2 + 4, PI / 2, 0, 0, .5, 2.6, .5);
    if (type === 'airliner') { const wt = canvasTex(512, 16, (g, w, h) => { g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2430'; for (let x = 6; x < w; x += 9) g.fillRect(x, 4, 5, 8); }); for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(L - 14, .7), new THREE.MeshStandardMaterial({ map: wt })); m.position.set(sx * (r + .02), fy + .4, -1); m.rotation.y = sx * PI / 2; body.add(m); } const lg = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.4), new THREE.MeshStandardMaterial({ map: textTex('AIR MADRID', { col: '#0b4ea2', size: 90, w: 512, h: 96 }), transparent: true })); for (const sx of [-1, 1]) { const c = lg.clone(); c.position.set(sx * (r + .03), fy + 1.2, 4); c.rotation.y = sx * PI / 2; body.add(c); } }
    for (const [x, z] of [[-r * 1.6, L * .05], [r * 1.6, L * .05], [0, L / 2 - 3 * s]]) { const w = new THREE.Mesh(GEO.cylX, VM.rubber); w.scale.set(.3 * s * .6, .5 * s * .6, .5 * s * .6); w.position.set(x, .3 * s * .6 + .02, z); body.add(w); mb.k('dark').add(GEO.box, null, x, (fy - r) / 2 + .2, z, 0, 0, 0, .12 * s, fy - r, .12 * s); }
    for (const sx of [-1, 1]) mb.k(sx > 0 ? 'indL' : 'indR').add(GEO.sph, null, sx * d.W / 2, fy - r * .5, L * .12 - 4.2 * s, 0, 0, 0, .12 * s, .12 * s, .12 * s);
    P.seatY = fy;
  }
  mb.meshes(M, body, true);
  P.seat = new THREE.Vector3(...d.seat);
  return { g, P };
}
// ---------------------------------------------------------------------
//  creación
// ---------------------------------------------------------------------
function spawnVehicle(type, x, z, h, opt = {}) {
  const d = VDEF[type];
  const M = d.cls === 'car' ? buildCar(type, opt) : d.cls === 'heli' ? buildHeli(type, opt) : d.cls === 'plane' ? buildPlane(type, opt) : buildMoto(type, opt);
  M.g.rotation.order = 'YXZ'; scene.add(M.g);
  const v = { type, d, x, z, y: opt.y || 0, h, vx: 0, vz: 0, vy: 0, w: 0, steer: 0, spd: 0, rpm: 900, gear: 1, eng: !!opt.eng, lights: 0, ind: 0, hazard: 0, win: 0, winT: 0, hp: d.hp || (d.cls === 'car' ? (d.mass > 3000 ? 1500 : 1000) : d.cls === 'moto' ? 400 : 200), maxHp: 0, driver: null, ai: opt.ai || null, parked: !!opt.parked, police: !!d.police, siren: 0, flat: 0, mesh: M.g, P: M.P, pitch: 0, roll: 0, lean: 0, fire: 0, dead: 0, rot: 0, th: 0, bank: 0, pitchA: 0, knock: 0, horn: 0, story: opt.story || null, smokeT: 0, mission: opt.mission || null, susp: 0, bob: 0, brake: 0, rev: 0, id: Math.random() };
  v.maxHp = v.hp; v.col = opt.col;
  if (d.air && type !== 'heli' && type !== 'policeheli') v.y = 0;
  VEHS.push(v); vehVisual(v, .016);
  return v;
}
function removeVehicle(v) {
  const i = VEHS.indexOf(v); if (i >= 0) VEHS.splice(i, 1);
  scene.remove(v.mesh);
  if (v.npcDriver) { removeNPC(v.npcDriver); v.npcDriver = null; }
  v.mesh.traverse(o => { if (o.isMesh && o.userData.ownGeo) o.geometry.dispose(); });
}
function vehDamage(v, dmg, by) {
  if (v.dead) return; v.hp -= dmg;
  if (by === player && v.npcDriver && !v.police && Math.random() < .3) { v.ai && (v.ai.flee = 8); }
  if (v.hp <= 0 && !v.fire) { v.fire = 4 + rnd(0, 2); v.hp = 0; }
}
// ---------------------------------------------------------------------
//  DEFORMACIÓN DE CARROCERÍA (modelo de aplastamiento por zonas)
//  Cada golpe crea o profundiza una "abolladura" en el marco local del coche:
//  la chapa se comprime hacia dentro con caída suave, el capó/techo se pliega
//  hacia arriba, aparecen arrugas y los cristales se agrietan o estallan.
//  Siempre se recalcula desde la geometría original → sin errores acumulados.
//  Solo afecta a la carrocería (nunca a personas ni armas dentro del coche).
// ---------------------------------------------------------------------
const _dfM = new THREE.Matrix4(), _dfI = new THREE.Matrix4(), _dfL = new THREE.Vector3(), _dfP = new THREE.Vector3(), _dfD = new THREE.Vector3(), _dfN3 = new THREE.Matrix3(), _dfA = new THREE.Vector3(), _dfB = new THREE.Vector3(), _dfC = new THREE.Vector3();
function vehDeform(v, wx, wz, str, wy) {
  if (!v || v.d.cls !== 'car' || !v.P || !v.P.body || str < 2.5) return;
  const d = v.d, body = v.P.body, hl = d.L / 2, hw = d.W / 2;
  v.mesh.updateMatrixWorld(true);
  _dfI.copy(body.matrixWorld).invert();
  _dfL.set(wx, wy != null ? wy : v.y + GY(v.x, v.z) + .55, wz).applyMatrix4(_dfI);
  // punto de impacto sobre la caja del coche y normal hacia dentro
  const lon = Math.abs(_dfL.z) / hl > Math.abs(_dfL.x) / hw;
  const sgn = lon ? Math.sign(_dfL.z) || 1 : Math.sign(_dfL.x) || 1;
  const S = lon ? { x: cl(_dfL.x, -hw, hw), z: sgn * hl, nx: 0, nz: -sgn, tx: 1, tz: 0 } : { x: sgn * hw, z: cl(_dfL.z, -hl, hl), nx: -sgn, nz: 0, tx: 0, tz: 1 };
  S.y = cl(_dfL.y, .35, d.H * .7);
  const k = (v.heavy ? .2 : 1) * (d.mass > 3000 ? .55 : 1) * (lon ? 1 : .65);
  const dD = cl((str - 2.5) * .042, 0, .55) * k, maxD = lon ? (sgn > 0 ? 1.15 : .85) : .5;
  if (dD < .01) return;
  v.dents = v.dents || [];
  let D = v.dents.find(q => q.lon === lon && q.sgn === sgn && Math.abs(q.x - S.x) + Math.abs(q.z - S.z) < 1.1);
  if (D) { D.D = Math.min(maxD, D.D + dD * .8); D.x = (D.x + S.x) / 2; D.z = (D.z + S.z) / 2; }
  else { D = Object.assign(S, { D: Math.min(maxD, dD), lon, sgn }); v.dents.push(D); if (v.dents.length > 8) v.dents.shift(); }
  D.R = (lon ? hw * 1.05 : .75) + D.D * 1.1;
  const belt = d.H * .58;
  const mats = new Set(Object.values(v.P.mats));
  body.traverse(o => {
    if (!o.isMesh || !mats.has(o.material) && !o.userData.cracked || o.material === VM.rubber || o.material === VM.rim) return;
    if (v.P.wheels.some(w => w.g && (w.g === o || w.g.getObjectById(o.id)))) return;
    const g0 = o.geometry; if (g0.index || !g0.attributes.position) return;
    if (!o.userData.ownGeo) { o.geometry = g0.clone(); o.userData.ownGeo = 1; o.userData.orig = Float32Array.from(g0.attributes.position.array); o.userData.origN = g0.attributes.normal ? Float32Array.from(g0.attributes.normal.array) : null; }
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, a = P.array, O = o.userData.orig, ON = o.userData.origN, n = P.count;
    _dfM.copy(_dfI).multiply(o.matrixWorld);                 // malla → cuerpo
    _dfN3.setFromMatrix4(new THREE.Matrix4().copy(_dfM).invert());
    const moved = new Uint8Array(n / 3 | 0); let any = false, maxPush = 0;
    for (let i = 0; i < n; i++) {
      const q = i * 3; _dfP.set(O[q], O[q + 1], O[q + 2]).applyMatrix4(_dfM);
      let dx = 0, dy = 0, dz = 0;
      for (const E of v.dents) {
        const rx = _dfP.x - E.x, rz = _dfP.z - E.z, dd = rx * E.nx + rz * E.nz, t = rx * E.tx + rz * E.tz, vy = _dfP.y - E.y;
        if (dd > E.D * 2.6) continue;
        const wl = 1 - smooth(E.R * .3, E.R, Math.abs(t)); if (wl <= 0) continue;
        const wv = 1 - .65 * smooth(.45, 1.3, Math.abs(vy));
        let push = (dd < 0 ? E.D - dd * .9 : E.D * Math.pow(Math.max(0, 1 - dd / (2.2 * E.D)), 1.4)) * wl * wv;
        // arrugas de la chapa
        push *= 1 + .12 * Math.sin(t * 13 + vy * 9) * Math.min(1, E.D * 3);
        dx += E.nx * push; dz += E.nz * push;
        // capó / techo / maletero se pliegan hacia arriba; laterales se abomban
        if (E.lon && _dfP.y > belt * .8) dy += E.D * .32 * wl * Math.sin(PI * cl(dd / (2.4 * E.D), 0, 1)) * (1 + .3 * Math.sin(t * 9));
        if (!E.lon) dy -= push * .12;
        dx += E.tx * Math.sign(t) * push * .06; dz += E.tz * Math.sign(t) * push * .06;
        if (push > maxPush) maxPush = push;
      }
      if (dx || dy || dz) {
        _dfD.set(dx, dy, dz).applyMatrix3(_dfN3);
        a[q] = O[q] + _dfD.x; a[q + 1] = O[q + 1] + _dfD.y; a[q + 2] = O[q + 2] + _dfD.z;
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > .004) { moved[i / 3 | 0] = 1; any = true; }
      } else { a[q] = O[q]; a[q + 1] = O[q + 1]; a[q + 2] = O[q + 2]; }
    }
    // normales: originales donde no hay daño, planas (chapa doblada) donde sí
    if (N && ON) { const na = N.array; na.set(ON);
      for (let t = 0; t < moved.length; t++) { if (!moved[t]) continue; const k3 = t * 9;
        _dfA.set(a[k3], a[k3 + 1], a[k3 + 2]); _dfB.set(a[k3 + 3], a[k3 + 4], a[k3 + 5]); _dfC.set(a[k3 + 6], a[k3 + 7], a[k3 + 8]);
        _dfB.sub(_dfA); _dfC.sub(_dfA); _dfB.cross(_dfC); if (_dfB.lengthSq() < 1e-12) continue; _dfB.normalize();
        for (let j = 0; j < 3; j++) { const m = k3 + j * 3, oN = ON[m] * _dfB.x + ON[m + 1] * _dfB.y + ON[m + 2] * _dfB.z; if (oN < 0) _dfB.negate(); na[m] = lerp(ON[m], _dfB.x, .75); na[m + 1] = lerp(ON[m + 1], _dfB.y, .75); na[m + 2] = lerp(ON[m + 2], _dfB.z, .75); } }
      N.needsUpdate = true; }
    P.needsUpdate = true; g.computeBoundingSphere();
    // cristales: se agrietan y, con golpes fuertes, estallan
    if ((o.material === VM.glass || o.userData.cracked) && any) {
      if (maxPush > .32 && !o.userData.gone) { o.userData.gone = 1; o.visible = false; AU.glass(); const p = _dfP.set(D.x, D.y + .4, D.z).applyMatrix4(body.matrixWorld); for (let q = 0; q < 26; q++) PFXA.emit(p.x, p.y, p.z, rnd(-3, 3), rnd(0, 3), rnd(-3, 3), rnd(.6, 1.2), .05, .03, .85, .95, 1, .9, 9.8, .3); }
      else if (!o.userData.cracked) { o.material = VM.glassCracked; o.userData.cracked = 1; AU.glass(); }
    }
  });
  // trozos de pintura y plástico
  const pw = _dfP.set(D.x, D.y, D.z).applyMatrix4(body.matrixWorld), pc = v.P.mats.paint ? v.P.mats.paint.color : null;
  for (let i = 0; i < Math.min(18, 4 + dD * 40); i++) { const dark = Math.random() < .4; PFX.emit(pw.x, pw.y, pw.z, rnd(-3, 3) - D.nx * 2, rnd(1, 4), rnd(-3, 3) - D.nz * 2, rnd(.8, 1.6), .07, .06, dark ? .08 : pc ? pc.r : .5, dark ? .08 : pc ? pc.g : .5, dark ? .08 : pc ? pc.b : .5, 1, 9.8, .3); }
  // faros, pilotos, dirección y motor
  if (D.lon && D.D > .18) { if (sgn > 0) v.headBroken = 1; else v.tailBroken = 1; }
  if (D.lon && sgn > 0 && D.D > .45) { v.pull = cl((v.pull || 0) + (S.x > 0 ? -1 : 1) * .03 + rnd(-.02, .02), -.14, .14); if (D.D > .8) v.hp = Math.min(v.hp, v.maxHp * .25); }
  if (!D.lon && D.D > .3) for (const dr of v.P.doors) dr.jam = 1;
}
function vehExplode(v) {
  if (typeof stockShock === 'function' && v.type === 'taxi') stockShock('TCM', -.06);
  v.dead = 1; explode(v.x, v.y + .5, v.z, v.d.cls === 'car' ? 1.3 : .8, v.lastHitBy || null);
  // carrocería quemada
  v.mesh.traverse(o => { if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); o.material.color.setHex(0x1a1a1a); if (o.material.emissive) o.material.emissive.setHex(0); o.material.metalness = .1; } });
  v.eng = false; v.lights = 0;
  if (v.driver === player) { exitVehicle(true); hurtPlayer(999, null, true); }
  if (v.npcDriver) { const n = v.npcDriver; unseatNPC(n, v); hurtNPC(n, 999, v.lastHitBy, 0, 0); }
  v.burnT = 25; v.ai = null;
}
// ---------------------------------------------------------------------
//  FÍSICA DE COCHES / MOTOS / BICIS
// ---------------------------------------------------------------------
const GEARS = [0, 9, 17, 27, 39, 54, 75, 999];
function carPhysics(v, dt, inp) {
  const d = v.d, f = fw(v.h), rx = -f[1], rz = f[0];
  let vf = v.vx * f[0] + v.vz * f[1], vl = v.vx * rx + v.vz * rz;
  const bst = v.boostT > 0; if (bst) { v.boostT -= dt; if (Math.random() < dt * 30) { const f0 = fw(v.h); FX.fire(v.x - f0[0] * d.L * .5, v.y + .8 + GY(v.x, v.z), v.z - f0[1] * d.L * .5, .7); } }
  const flat = v.flat ? .55 : 1, vmax = d.vmax * flat * (v.hp < v.maxHp * .2 ? .7 : 1) * (bst ? 1.55 : 1);
  let acc = 0, brake = 0;
  const on = v.eng && v.hp > 0;
  if (inp.t > 0) { if (vf < -.5) brake = d.brk; else if (on) acc = d.pow * inp.t * (1 - Math.pow(cl(vf / vmax, 0, 1), 2)) * (v.gearT > 0 ? .3 : 1); }
  else if (inp.t < 0) { if (vf > .5) brake = d.brk; else if (on) acc = -d.pow * .55 * (-inp.t) * (vf < -9 ? 0 : 1); }
  if (d.cls === 'bike') { acc = inp.t > 0 ? d.pow * inp.t * (1 - cl(vf / vmax, 0, 1)) : inp.t < 0 && vf < .3 ? -1 : 0; }
  vf += acc * dt; if (bst && inp.t >= 0 && v.eng) vf += 14 * dt;
  if (v.onGround !== false) vf -= 9.8 * slopeAt(v.x, v.z, f[0], f[1], 2) * dt * (inp.hb && Math.abs(vf) < 1 ? 0 : 1); // pendiente
  if (brake) vf = Math.sign(vf) * Math.max(0, Math.abs(vf) - brake * dt);
  // resistencias
  vf -= vf * (.018 + Math.abs(vf) * .0012) * dt * 10 * (on || d.cls === 'bike' ? 1 : 1.5) * .1;
  if (!inp.t) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 1.4 * dt);
  if (inp.hb) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 9 * dt);
  // dirección (menos ángulo a alta velocidad)
  const sMax = (d.cls === 'car' ? .6 : .5) * (1 - cl(Math.abs(vf) / (vmax * 1.1), 0, .72));
  v.steer += (inp.s * sMax + (v.pull || 0) * cl(Math.abs(v.spd || 0) / 10, 0, 1) - v.steer) * damp(d.cls === 'car' ? 7 : 9, dt);
  // agarre lateral
  const grip = d.grip * (v.driver === player && player.skills ? 1 + player.skills.drive * .0012 : 1) * (v.up && v.up.susp ? 1.08 : 1) * (typeof wxGrip === 'function' ? wxGrip() : 1) * (inp.hb ? .22 : 1) * (v.flat ? .6 : 1) * (v.onGround === false ? .05 : 1);
  const slip = Math.abs(vl);
  vl -= vl * Math.min(1, grip * 9 * dt);
  // rotación
  const wt = vf * Math.tan(v.steer) / d.wb;
  v.w += (wt * (inp.hb ? 1.25 : 1) - v.w) * Math.min(1, (inp.hb ? 4 : 10) * grip * dt);
  if (inp.hb && Math.abs(vf) > 6) vl += v.w * Math.abs(vf) * .12 * dt * 10;
  if (v.flat) v.w += Math.sin(G.T * 13) * .04 * Math.min(1, Math.abs(vf) / 10);
  v.h += v.w * dt;
  if (d.prof === 'tank') v.h += inp.s * .55 * dt * (1 - cl(Math.abs(v.spd || 0) / 8, 0, 1)); // gira sobre sí mismo
  const f2 = fw(v.h), r2x = -f2[1], r2z = f2[0];
  v.vx = f2[0] * vf + r2x * vl; v.vz = f2[1] * vf + r2z * vl;
  // marchas
  const af = Math.abs(vf); v.gearT = (v.gearT || 0) - dt;
  let g = 1; while (g < 7 && af > GEARS[g] * vmax / 75) g++; if (g !== v.gear) { v.gear = g; v.gearT = .18; }
  const lo = GEARS[v.gear - 1] * vmax / 75, hi = GEARS[v.gear] * vmax / 75;
  v.rpm = on ? lerp(v.rpm, 900 + cl((af - lo) / Math.max(1, hi - lo), 0, 1) * 5600 + (inp.t > 0 ? 400 : 0), damp(8, dt)) : lerp(v.rpm, 0, damp(3, dt));
  v.brake = brake > 0 || inp.hb ? 1 : 0; v.rev = vf < -.3 && inp.t < 0 ? 1 : 0;
  v.spd = vf; v.slip = slip + (inp.hb ? af * .3 : 0);
  v.accel = acc - (brake ? Math.sign(vf) * brake : 0);
}
function integrateVehicle(v, dt) {
  // posición + colisiones con edificios, agua y obstáculos
  const d = v.d;
  const fl = islandH(v.x, v.z); if (fl > v.y + .02 && v.y < fl) { v.susp = -.14; if (hyp(v.vx, v.vz) > 14) { FX.shake = Math.max(FX.shake || 0, .3); vehDamage(v, 2); } } v.vy -= 9.8 * dt; v.y += v.vy * dt; if (v.y <= fl) { if (v.vy < -6) { vehDamage(v, -v.vy * 8); v.susp = -.12; } v.y = fl; v.vy = 0; v.onGround = true; } else v.onGround = v.y < fl + .05;
  let nx = v.x + v.vx * dt, nz = v.z + v.vz * dt;
  const f = fw(v.h), n = Math.max(2, Math.ceil(d.L / d.W)), r = d.W * .5;
  let hit = false, nnx = 0, nnz = 0;
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - .5) * (d.L - d.W); let cx = nx + f[0] * o, cz = nz + f[1] * o;
    let id = v.tun ? -1 : bAt(cx, cz, r, v.y + .5); if (id >= 0 && BLD.info[id] && BLD.info[id].tunGate && v === player.veh) id = -1; // el coche del jugador puede bajar a cualquier rampa
    if (id >= 0) { const N = bPush(id, cx, cz, r); if (N) { nx += N.x * N.pen; nz += N.z * N.pen; nnx += N.x; nnz += N.z; hit = true; } }
    const ro = v.tun ? null : roundHit(cx, cz, r); if (ro) { const dx = cx - ro.x, dz = cz - ro.z, dl = hyp(dx, dz) || 1, pen = ro.r + r - dl; nx += dx / dl * pen; nz += dz / dl * pen; nnx += dx / dl; nnz += dz / dl; hit = true; }
    const m = v.tun ? 0 : mGet(cx, cz); if (m === M_WATER) { const dl = hyp(v.vx, v.vz) || 1; nx = v.x - v.vx / dl * .05; nz = v.z - v.vz / dl * .05; nnx -= v.vx / dl; nnz -= v.vz / dl; hit = true; }
  }
  if (hit) {
    const L = hyp(nnx, nnz) || 1; nnx /= L; nnz /= L;
    const vn = v.vx * nnx + v.vz * nnz;
    if (vn < 0) { v.vx -= 1.3 * vn * nnx; v.vz -= 1.3 * vn * nnz; v.vx *= .8; v.vz *= .8; if (-vn > 4) { vehDamage(v, -vn * 5); vehDeform(v, v.x - nnx * d.L * .5 * Math.abs(fw(v.h)[0] * nnx + fw(v.h)[1] * nnz) - nnx * d.W * .5 * (1 - Math.abs(fw(v.h)[0] * nnx + fw(v.h)[1] * nnz)), v.z - nnz * d.L * .5 * Math.abs(fw(v.h)[0] * nnx + fw(v.h)[1] * nnz) - nnz * d.W * .5 * (1 - Math.abs(fw(v.h)[0] * nnx + fw(v.h)[1] * nnz)), -vn * 1.2); AU.crash(-vn * (v.driver === player ? 1 : .3)); if (v.driver === player) FX.shake = Math.min(1, -vn / 20); FX.sparks(nx - nnx * d.W / 2, .6 + GY(nx, nz), nz - nnz * d.W / 2, nnx, .3, nnz, 8); if (d.cls !== 'car' && -vn > 9 && v.driver) bailOut(v, -vn); } }
    v.w *= .6;
  }
  if (G.inside == null && v.driver === player && G.mode === 'story' && !G.unlocked) { const Z = CENTER_ZONE; if (nx < Z.x0 || nx > Z.x1 || nz < Z.z0 || nz > Z.z1) { nx = cl(nx, Z.x0, Z.x1); nz = cl(nz, Z.z0, Z.z1); v.vx *= -.3; v.vz *= -.3; lockedMsg(); } }
  v.x = nx; v.z = nz;
}
// colisiones entre vehículos y atropellos
function vehicleContacts(dt) {
  for (let i = 0; i < VEHS.length; i++) {
    const a = VEHS[i]; if (a.d.air && a.y > 1) continue;
    for (let j = i + 1; j < VEHS.length; j++) {
      const b = VEHS[j]; if (b.d.air && b.y > 1) continue; if (!a.tun !== !b.tun) continue;
      const R = (a.d.L + b.d.L) * .5; if (Math.abs(a.x - b.x) > R || Math.abs(a.z - b.z) > R) continue;
      const fa = fw(a.h), fb = fw(b.h), na = Math.max(2, Math.ceil(a.d.L / a.d.W)), nb = Math.max(2, Math.ceil(b.d.L / b.d.W)), ra = a.d.W * .5, rb = b.d.W * .5;
      let best = null;
      for (let p = 0; p < na; p++) { const oa = (p / (na - 1) - .5) * (a.d.L - a.d.W), ax = a.x + fa[0] * oa, az = a.z + fa[1] * oa;
        for (let q = 0; q < nb; q++) { const ob = (q / (nb - 1) - .5) * (b.d.L - b.d.W), bx = b.x + fb[0] * ob, bz = b.z + fb[1] * ob, dx = bx - ax, dz = bz - az, dd = hyp(dx, dz), pen = ra + rb - dd; if (pen > 0 && (!best || pen > best.pen)) best = { pen, nx: dx / (dd || 1), nz: dz / (dd || 1) }; } }
      if (!best) continue;
      const ma = a.heavy ? 1e6 : a.parked || (a.ai && !a.knock && !a.driver) ? a.d.mass * 1.5 || 1000 : a.d.mass || 1000, mbm = b.heavy ? 1e6 : b.parked || (b.ai && !b.knock && !b.driver) ? b.d.mass * 1.5 || 1000 : b.d.mass || 1000, tot = ma + mbm;
      a.x -= best.nx * best.pen * mbm / tot; a.z -= best.nz * best.pen * mbm / tot; b.x += best.nx * best.pen * ma / tot; b.z += best.nz * best.pen * ma / tot;
      const rv = (b.vx - a.vx) * best.nx + (b.vz - a.vz) * best.nz;
      if (rv < 0) {
        const J = -(1 + .25) * rv / (1 / ma + 1 / mbm);
        a.vx -= J / ma * best.nx; a.vz -= J / ma * best.nz; b.vx += J / mbm * best.nx; b.vz += J / mbm * best.nz;
        if (-rv > 3) { const dm = -rv * 4; { const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2; vehDeform(a, cx, cz, -rv * mbm / tot * 2.2); vehDeform(b, cx, cz, -rv * ma / tot * 2.2); } vehDamage(a, dm * mbm / tot * (a.heavy ? .05 : 1)); vehDamage(b, dm * ma / tot * (b.heavy ? .05 : 1)); AU.crash(-rv * ((a.driver === player || b.driver === player) ? 1 : .25)); if (a.driver === player || b.driver === player) { FX.shake = Math.min(1, -rv / 15); const o = a.driver === player ? b : a; if (o.police) crime(.6); else if (o.ai && -rv > 6) crime(.15); } FX.sparks((a.x + b.x) / 2, .6 + GY(a.x, a.z), (a.z + b.z) / 2, 0, .5, 0, 6);
          for (const v of [a, b]) if (v.ai && !v.driver) { v.knock = 2.5; } }
        for (const v of [a, b]) if (v.d.cls !== 'car' && -rv > 8 && v.driver) bailOut(v, -rv);
      }
    }
    // atropellos
    const sp = hyp(a.vx, a.vz); if (sp < 3 || a.d.air) continue;
    const fa = fw(a.h);
    const runOver = (e) => {
      const dx = e.x - a.x, dz = e.z - a.z; if (Math.abs(dx) > a.d.L || Math.abs(dz) > a.d.L) return false;
      const lf = dx * fa[0] + dz * fa[1], ll = dx * -fa[1] + dz * fa[0];
      return Math.abs(lf) < a.d.L / 2 + .3 && Math.abs(ll) < a.d.W / 2 + .3;
    };
    for (const n of PEDS) if (!n.dead && !n.seated && !n.inside && n.hitCD <= 0 && runOver(n)) {
      n.hitCD = .8; const dm = sp * sp * .35;
      hurtNPC(n, dm, a.driver || null, a.vx / sp, a.vz / sp, false, false, 0, { vx: a.vx * 1.1, vz: a.vz * 1.1, vy: sp * .3 });
      a.vx *= .92; a.vz *= .92; AU.punch(); FX.blood(n.x, 1 + GY(n.x, n.z), n.z, 10, a.vx / sp, a.vz / sp);
      if (a.driver === player) crime(n.role === 'cop' ? 1.2 : .5);
    }
    if (!player.veh && !player.dead && player.hitCD <= 0 && !G.inside && runOver(player)) { player.hitCD = 1; hurtPlayer(sp * sp * .15 + 5, a.driver, false, { vx: a.vx, vz: a.vz, vy: sp * .25 }); a.vx *= .9; a.vz *= .9; }
  }
}
// ---------------------------------------------------------------------
//  HELICÓPTERO (estabilizado, fácil)
// ---------------------------------------------------------------------
function heliPhysics(v, dt, inp) {
  const on = v.eng && v.hp > 0; v.rot += ((on ? 1 : 0) - v.rot) * dt * .45; const lift = v.rot > .7;
  const grounded = v.y <= v.groundY + .05;
  // vertical
  const tvy = lift ? (inp.up - inp.dn) * 9 : -12;
  v.vy += (tvy - v.vy) * dt * (lift ? 1.6 : .6); if (lift && !inp.up && !inp.dn) v.vy *= Math.exp(-dt * 2);
  // horizontal: inclinación según entrada
  const f = fw(v.h), rx = -f[1], rz = f[0];
  const air = v.y > v.groundY + .4;
  const tF = air ? inp.t * 32 : 0, tS = air ? inp.strafe * 14 : 0;
  let vf = v.vx * f[0] + v.vz * f[1], vs = v.vx * rx + v.vz * rz;
  vf += (tF - vf) * dt * .9; vs += (tS - vs) * dt * 1.2;
  if (air) v.h += inp.s * 1.3 * dt;
  v.vx = f[0] * vf + rx * vs; v.vz = f[1] * vf + rz * vs;
  if (!air) { v.vx *= Math.exp(-dt * 5); v.vz *= Math.exp(-dt * 5); }
  v.pitchA += (cl(vf * .012, -.35, .35) - v.pitchA) * dt * 3; v.bank += ((air ? -inp.s * .25 + vs * .015 : 0) - v.bank) * dt * 3;
  const nx = v.x + v.vx * dt, nz = v.z + v.vz * dt; let ny = v.y + v.vy * dt;
  const top = bTop(nx, nz), rh = roundHit(nx, nz, 3);
  if (ny < top && top > 0) {
    if (v.y >= top - 1.2 && v.vy > -7 && hyp(v.vx, v.vz) < 12) { ny = top; v.vy = Math.max(0, v.vy); v.vx *= .9; v.vz *= .9; }
    else { const sp = hyp(v.vx, v.vz); if (sp > 22 || v.vy < -12) { airCrash(v, '💥 ¡El helicóptero se ha estrellado!'); return; } vehDamage(v, 50 + sp * 8); vehDeform(v, v.x + v.vx / (sp || 1) * 2.5, v.z + v.vz / (sp || 1) * 2.5, 6 + sp * 1.2, GY(v.x, v.z) + v.y + 1.5); v.vx *= -.4; v.vz *= -.4; AU.crash(20); FX.sparks(v.x, v.y + 2 + GY(v.x, v.z), v.z); ny = v.y; return; }
  }
  v.groundY = top;
  if (ny <= 0) { if (v.vy < -14 || (v.vy < -6 && Math.abs(v.bank) > .5)) { v.y = 0; airCrash(v, '💥 ¡El helicóptero se ha estrellado!'); return; } if (v.vy < -8) { vehDamage(v, -v.vy * 25); vehDeform(v, v.x, v.z, -v.vy * 1.6, GY(v.x, v.z) + .2); } ny = 0; v.vy = Math.max(0, v.vy); }
  v.x = nx; v.z = nz; v.y = Math.min(ny, 900);
  v.spd = vf; v.rpm = v.rot * 4000;
}
// ---------------------------------------------------------------------
//  AVIÓN: inercia, sustentación, pérdida, tren, flaps, timón y choques
// ---------------------------------------------------------------------
function airCrash(v, why) {
  if (v.dead) return;
  const sp = hyp(v.vx, v.vz);
  if (v.driver === player) notify(why || '💥 ¡Te has estrellado!');
  v.hp = 0; v.fire = 0; v.spin = rnd(-2, 2) + (v.bank > 0 ? 1.5 : -1.5);
  vehExplode(v);
  // los restos siguen con la inercia y caen
  v.vx *= .55; v.vz *= .55; v.vy = Math.min(v.vy || 0, 2); v.burnT = 25; v.wreckAir = 1;
  for (let i = 0; i < 30; i++) PFX.emit(v.x, v.y + GY(v.x, v.z) + 1, v.z, rnd(-12, 12) + v.vx * .3, rnd(2, 14), rnd(-12, 12) + v.vz * .3, rnd(1.5, 3), .2, .2, .15, .15, .15, 1, 9.8, .2);
  for (const n of PEDS) if (!n.dead && hyp(n.x - v.x, n.z - v.z) < 14 && Math.abs((n.y || 0) - v.y) < 8) hurtNPC(n, 300, v.driver === player ? player : null, 0, 0);
  if (sp > 40) FX.shake = 1.4;
}
// restos en caída libre (aviones y helicópteros destruidos en el aire)
function wreckFall(v, dt) {
  v.vy = (v.vy || 0) - 9.8 * dt; v.x += v.vx * dt; v.z += v.vz * dt; v.y += v.vy * dt;
  v.bank += (v.spin || 1) * dt; v.pitchA -= dt * .4; v.vx *= Math.exp(-dt * .15); v.vz *= Math.exp(-dt * .15);
  if (Math.random() < dt * 30) FX.smoke(v.x, v.y + GY(v.x, v.z) + 1, v.z, .08, 1.6);
  if (Math.random() < dt * 20) FX.fire(v.x, v.y + GY(v.x, v.z) + .5, v.z, 1);
  const top = bTop(v.x, v.z);
  if (v.y <= Math.max(0, top)) {
    v.y = Math.max(0, top); explode(v.x, v.y, v.z, 1.2, null); v.vx *= .15; v.vz *= .15; v.vy = 0; v.wreckAir = 0; v.bank = cl(v.bank, -.6, .6); v.pitchA = cl(v.pitchA, -.2, .2);
  }
}
function planePhysics(v, dt, inp) {
  const d = v.d, on = v.eng && v.hp > 0;
  if (v.ldg == null) { v.ldg = 1; v.flaps = 0; v.assist = 1; }
  v.th = cl(v.th + (inp.t * .5) * dt, 0, 1); if (!on) v.th = 0;
  const air = v.y > .6, vs = d.vtake * (v.flaps ? .8 : 1);
  let sp = v.spdA || 0;
  // empuje y resistencia (velocidad terminal = vmax·√gas)
  const acc = d.vmax * .065, k = acc / (d.vmax * d.vmax), dragMul = 1 + (v.ldg && air ? .18 : 0) + (v.flaps ? .3 : 0) + (v.belly ? 3 : 0);
  sp += (v.th * acc - sp * sp * k * dragMul - (air ? Math.sin(v.pitchA) * 9.8 : 0)) * dt;
  if (!air) { sp -= (v.ldg ? .6 : 14) * dt; if (inp.t < 0 && v.th < .05) sp -= 9 * dt; }
  sp = Math.max(0, sp);
  const ratio = sp / vs, ctrl = cl(ratio, .15, 1.1);
  // mandos: cabeceo (Espacio/Shift), alabeo (A/D), timón (Q/E)
  const pIn = (inp.up ? 1 : 0) - (inp.dn ? 1 : 0), rIn = -inp.s, yIn = inp.yaw || 0;
  if (air) {
    v.pitchA += pIn * .75 * ctrl * dt;
    v.bank += rIn * 1.7 * ctrl * dt;
    if (v.assist) { if (!rIn) v.bank -= v.bank * Math.min(1, dt * 1.3); if (!pIn) v.pitchA += (.04 - v.pitchA) * Math.min(1, dt * .6); }
    v.bank = cl(v.bank, -1.45, 1.45); v.pitchA = cl(v.pitchA, -1.1, 1.1);
    // giro coordinado por alabeo + timón
    v.h += -Math.tan(v.bank) * 9.8 / Math.max(sp, 12) * d.turn * 2.6 * dt + yIn * .3 * ctrl * dt;
  } else {
    v.bank += (0 - v.bank) * Math.min(1, dt * 4);
    v.h += (inp.s * .5 + yIn * .3) * dt * cl(sp / 8, 0, 1);
    if (ratio > .85 && pIn > 0) v.pitchA = Math.min(.25, v.pitchA + .4 * dt); else v.pitchA += (0 - v.pitchA) * Math.min(1, dt * 2);
  }
  // sustentación y pérdida
  let vyT = Math.sin(v.pitchA) * sp;
  if (air) {
    vyT -= (1 - Math.cos(v.bank)) * sp * .18;
    if (ratio < 1) { vyT = vyT * ratio - (1 - ratio) * 24; v.pitchA -= (1 - ratio) * .7 * dt; v.bank += Math.sign(v.bank || 1) * (1 - ratio) * .6 * dt;
      if (v.driver === player && (!v.stallT || G.T - v.stallT > 2.5)) { v.stallT = G.T; UI.toast('⚠ PÉRDIDA DE SUSTENTACIÓN · acelera y baja el morro'); AU.tone(880, .25, .08, 'square'); AU.tone(880, .25, .08, 'square', .35); } }
  } else if (ratio < 1) vyT = 0;
  v.vy += (vyT - (v.vy || 0)) * Math.min(1, dt * 3);
  const f = fw(v.h), hs = Math.cos(v.pitchA) * sp;
  const nx = v.x + f[0] * hs * dt, nz = v.z + f[1] * hs * dt; let ny = v.y + v.vy * dt;
  // colisión: morro, cola y puntas de ala contra edificios y suelo
  const rx = -f[1], rz = f[0], half = d.L * .45, wing = d.W * .48, sb = Math.sin(v.bank), sp2 = Math.sin(v.pitchA);
  const pts = [[half, 0, half * sp2], [-half, 0, -half * sp2], [0, wing, -wing * sb], [0, -wing, wing * sb]];
  for (const [lo, la, dy] of pts) {
    const px = nx + f[0] * lo + rx * la, pz = nz + f[1] * lo + rz * la, py = ny + 1 + dy;
    const top = bTop(px, pz);
    if (top > 0 && py < top - .3) { if (hyp(v.vx, v.vz) > 6 || air) { v.x = nx; v.z = nz; v.y = Math.max(ny, 0); airCrash(v, '💥 ¡Te has estampado contra un edificio!'); return; } }
    if (air && la && py < -.2 && Math.abs(v.bank) > .35) { v.x = nx; v.z = nz; v.y = 0; airCrash(v, '💥 Has tocado el suelo con un ala.'); return; }
  }
  if (air && v.vy < -2) for (const o of VEHS) if (o !== v && !o.d.air && Math.abs(o.x - nx) < d.W * .5 && Math.abs(o.z - nz) < d.W * .5 && ny < o.d.H) { vehDamage(o, 9999); airCrash(v); return; }
  // toma de contacto
  if (ny <= 0) {
    if (air) {
      const okAtt = Math.abs(v.bank) < .3 && v.pitchA > -.14;
      if (v.ldg && okAtt && v.vy > -5) { if (v.driver === player && v.vy < -3) { FX.shake = .5; UI.toast('Aterrizaje duro'); vehDamage(v, -v.vy * 20); vehDeform(v, v.x, v.z, -v.vy * 3, GY(v.x, v.z) + .3); } AU.crash(6); FX.tire(v.x, v.z); }
      else if (!v.ldg && okAtt && v.vy > -4) { v.belly = 1; vehDamage(v, v.maxHp * .35); { const f = fw(v.h); for (const k of [.3, 0, -.3]) vehDeform(v, v.x + f[0] * v.d.L * k, v.z + f[1] * v.d.L * k, 14, GY(v.x, v.z) + .2); } AU.crash(15); if (v.driver === player) notify('¡Aterrizaje de panza! (sin tren, pulsa G)'); }
      else { v.x = nx; v.z = nz; v.y = 0; airCrash(v, v.vy < -12 ? '💥 Caída en picado.' : '💥 Aterrizaje fallido.'); return; }
    }
    ny = 0; v.vy = 0;
  }
  if (v.belly && !air) { if (Math.random() < dt * 30) FX.sparks(v.x, GY(v.x, v.z) + .2, v.z, 0, 1, 0, 3); if (sp < 1) v.belly = 0; }
  v.x = nx; v.z = nz; v.y = Math.min(ny, 1800); v.spdA = sp; v.spd = sp; v.vx = f[0] * hs; v.vz = f[1] * hs;
  v.rot = on ? .3 + v.th * .7 : Math.max(0, v.rot - dt); v.rpm = v.rot * 3000;
}
// choques en el aire (aviones / helicópteros entre sí)
function airContacts() {
  for (let i = 0; i < VEHS.length; i++) { const a = VEHS[i]; if (!a.d.air || a.dead || a.y < 2) continue;
    for (let j = i + 1; j < VEHS.length; j++) { const b = VEHS[j]; if (!b.d.air || b.dead || b.y < 2) continue;
      const R = (a.d.L + b.d.L) * .32; if (Math.abs(a.x - b.x) < R && Math.abs(a.z - b.z) < R && Math.abs(a.y - b.y) < R * .6 && hyp(a.x - b.x, a.z - b.z) < R) { airCrash(a, '💥 ¡Colisión en el aire!'); airCrash(b, '💥 ¡Colisión en el aire!'); } } }
}
// ---------------------------------------------------------------------
//  VISUAL
// ---------------------------------------------------------------------
const _sw = new THREE.Vector3();
function vehVisual(v, dt) {
  const m = v.mesh, P = v.P, d = v.d;
  const gyv = GY(v.x, v.z) + (v.tun ? v.tun.dy : 0); m.position.set(v.x, v.y + gyv, v.z); m.rotation.y = v.h;
  if (!d.air || v.y < .3) { const f = fw(v.h), L = Math.max(1.2, d.L * .45), W2 = Math.max(.5, (d.W || 1) * .45);
    const tp = -Math.atan((hAt(v.x + f[0] * L, v.z + f[1] * L) - hAt(v.x - f[0] * L, v.z - f[1] * L)) / (2 * L) + (v.tun ? v.tun.gr : 0)), tr = Math.atan((hAt(v.x + f[1] * W2, v.z - f[0] * W2) - hAt(v.x - f[1] * W2, v.z + f[0] * W2)) / (2 * W2));
    v.tp = lerp(v.tp || 0, tp, damp(10, dt)); v.tr = lerp(v.tr || 0, d.cls === 'car' ? tr : 0, damp(10, dt));
    if (d.cls !== 'heli' && d.cls !== 'plane') { m.rotation.x = v.tp; m.rotation.z = v.tr; } }
  if (d.cls === 'heli') {
    m.rotation.x = v.pitchA + (v.y < .3 ? v.tp : 0); m.rotation.z = v.bank;
    P.rotor.rotation.y += v.rot * 32 * dt; P.rotor2.rotation.x += v.rot * 45 * dt; P.blur.material.opacity = v.rot * .25;
    if (P.spot) P.spot.intensity = v.siren ? 4 : 0;
    return;
  }
  if (d.cls === 'plane') { m.rotation.x = -v.pitchA + (v.y < .3 ? v.tp : 0); m.rotation.z = v.bank; if (P.prop) P.prop.rotation.z += v.rot * 60 * dt; return; }
  const spd = v.spd || 0;
  for (const w of P.wheels) { w.spin.rotation.x += spd * dt / d.wr; if (w.front) w.g.rotation.y = v.steer; }
  if (P.fork) P.fork.rotation.y = v.steer * 1.2;
  if (P.lean) { const l = cl(-v.w * Math.abs(spd) * .09, -.75, .75); v.lean += (l - v.lean) * damp(6, dt); P.lean.rotation.z = v.lean; if (v.parked && !v.driver) P.lean.rotation.z = .2; }
  else {
    const latA = v.w * spd, lonA = v.accel || 0;
    v.roll += (cl(latA * .006, -.05, .05) - v.roll) * damp(5, dt); v.pitch += (cl(-lonA * .004, -.04, .04) - v.pitch) * damp(5, dt);
    v.susp += (-v.susp) * damp(8, dt); v.bob = Math.sin(G.T * 11 + v.id * 9) * .004 * Math.min(1, Math.abs(spd) / 10);
    P.body.rotation.z = v.roll; P.body.rotation.x = v.pitch; P.body.position.y = v.susp + v.bob;
  }
  if (P.crank) P.crank.rotation.x += spd * dt * 1.8;
  if (P.sw) P.sw.rotation.z = v.steer * 2.6;
  const M = P.mats, night = SKY.night, blink = Math.floor(G.T * 2.6) % 2 === 0;
  M.head.emissiveIntensity = v.lights && !v.headBroken ? 3 : 0;
  M.tail.emissiveIntensity = v.tailBroken ? 0 : v.brake ? 4 : v.lights ? 1.6 : .05;
  if (M.rev && M.rev.emissive) M.rev.emissiveIntensity = v.rev ? 2.5 : 0;
  const L = (v.ind === 1 || v.hazard) && blink, R = (v.ind === 2 || v.hazard) && blink;
  M.indL.emissiveIntensity = L ? 3 : 0; M.indR.emissiveIntensity = R ? 3 : 0;
  if (P.beam) P.beam.material.opacity = v.lights ? .18 + night * .25 : 0;
  if (M.barB) { const ph = Math.floor(G.T * 9) % 4; M.barB.emissiveIntensity = v.siren && (ph === 0 || ph === 2) ? 6 : 0; M.barB2.emissiveIntensity = v.siren && (ph === 1 || ph === 3) ? 6 : 0; }
  // ventanillas y puertas
  v.win += (v.winT - v.win) * damp(3, dt);
  if (P.shell) { for (let i = 0; i < P.doors.length; i++) { const dr = P.doors[i], vis = Math.abs(dr.pv.rotation.y) > .05; dr.win.visible = false; for (const o of P.doorParts[i]) o.visible = vis; } }
  for (const dr of P.doors) { if (!P.shell) { dr.win.position.y = dr.wy - v.win * dr.wh * .95; dr.win.visible = v.win < .97; } dr.pv.rotation.y += (-dr.s * dr.open * 1.1 - dr.pv.rotation.y) * damp(9, dt); }
  // humo / fuego por daños
  if (v.hp < v.maxHp * .3 && v.hp > 0 && Math.random() < dt * 8) { const f = fw(v.h); FX.smoke(v.x + f[0] * d.L * .4, v.y + 1 + GY(v.x, v.z), v.z + f[1] * d.L * .4, v.hp < v.maxHp * .15 ? .12 : .5, .8); }
  if (v.slip > 6 && Math.random() < dt * 20 && d.cls === 'car') { const f = fw(v.h); FX.tire(v.x - f[0] * d.L * .4, v.z - f[1] * d.L * .4); }
}
function updateVehicles(dt) {
  airContacts();
  for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i];
    if (v.fire > 0) { v.fire -= dt; FX.fire(v.x, v.y + 1 + GY(v.x, v.z), v.z, 1.2); if (Math.random() < .3) FX.smoke(v.x, v.y + 2 + GY(v.x, v.z), v.z, .1, 1.4); if (v.fire <= 0) { if (v.d.air && v.y > 3) airCrash(v); else vehExplode(v); } }
    if (v.dead && v.wreckAir) { v.burnT -= dt; wreckFall(v, dt); vehVisual(v, dt); continue; }
    if (v.dead) { v.burnT -= dt; if (v.burnT > 0 && Math.random() < dt * 6) FX.smoke(v.x, v.y + 1.2 + GY(v.x, v.z), v.z, .1, 1.2); v.vx *= Math.exp(-dt * 3); v.vz *= Math.exp(-dt * 3); integrateVehicle(v, dt); vehVisual(v, dt); continue; }
    if (v.driver === player) { /* player.js */ }
    else if (v.ai || v.copUnit || v.raceAI) { /* traffic.js / police.js / race.js */ }
    else if (v.d.cls === 'heli') { if (!v.policeAI) { heliPhysics(v, dt, { t: 0, s: 0, up: 0, dn: 0, strafe: 0 }); } }
    else if (v.d.cls === 'plane') { if (v.y > .5) planePhysics(v, dt, { t: 0, s: 0, up: 0, dn: 1 }); }
    else { if (v.knock) v.knock = Math.max(0, v.knock - dt); carPhysics(v, dt, { t: 0, s: 0, hb: v.parked ? 1 : 0 }); integrateVehicle(v, dt); }
    vehVisual(v, dt);
  }
}
function bailOut(v, sp) { if (v.driver === player) { exitVehicle(true); hurtPlayer(sp * 1.5, null, false, { vx: v.vx * .8, vz: v.vz * .8, vy: 4 }); } else if (v.npcDriver) { const n = v.npcDriver; unseatNPC(n, v); hurtNPC(n, sp * 4, null, 0, 0, false, false, 0, { vx: v.vx * .8, vz: v.vz * .8, vy: 4 }); } v.vx *= .5; v.vz *= .5; }
// puntos del volante en mundo para la IK del conductor
function wheelGripsW(v, out) {
  const P = v.P; if (P.sw) { P.sw.updateWorldMatrix(true, false); out[0].copy(P.swGrips[0]); P.sw.localToWorld(out[0]); out[1].copy(P.swGrips[1]); P.sw.localToWorld(out[1]); return true; }
  if (P.grips) { const par = P.fork || P.body; par.updateWorldMatrix(true, false); out[0].copy(P.grips[0]); par.localToWorld(out[0]); out[1].copy(P.grips[1]); par.localToWorld(out[1]); return true; }
  return false;
}
