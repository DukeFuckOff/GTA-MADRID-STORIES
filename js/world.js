// =====================================================================
//  world.js — monumentos, edificios emblemáticos, tiendas, cajeros,
//  interiores, garaje, casa de Francisco y aeropuerto de Barajas
// =====================================================================
const SHOPS = [], ATMS = [], DOORS = [], PLACES = {}, INTERIORS = {}, TARGETS = [], WFX = { poles: [], flags: [], neons: [], rotors: [] };
let LM = null; // materiales de monumentos
function lmMats() {
  if (LM) return LM;
  const glass = new THREE.MeshStandardMaterial({ color: 0x4d6c88, roughness: .05, metalness: .9 });
  const glassT = new THREE.MeshStandardMaterial({ color: 0xa8c8d8, roughness: .05, metalness: .6, transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide });
  LM = {
    stone: stdMat(0xe6dfd0, .82), granite: stdMat(0xb9b2a5, .85), white: stdMat(0xf3f0e8, .7), brick: stdMat(0xa6573b, .9), slate: stdMat(0x3d424a, .55, .25),
    gold: stdMat(0xd8a93e, .3, .95), bronze: stdMat(0x4f6650, .45, .7), dark: stdMat(0x24262a, .7), green: stdMat(0x3f7a40, .95), metal: stdMat(0xb4b8be, .3, .9),
    wood: stdMat(0x8a6240, .8), ochre: stdMat(0xd1a26e, .85), red: stdMat(0xa8452f, .85), copper: stdMat(0x5f9b86, .5, .5), sand: stdMat(0xd9bf86, .95),
    concrete: stdMat(0xc9c6bf, .9), dirt: stdMat(0x8a6a48, 1), lampE: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4dd, emissiveIntensity: 1.2 }), steel: stdMat(0x50555c, .4, .8), paint: stdMat(0xb8c0b0, .85), asph: stdMat(0x2c2e31, .95), glass, glassT, water: MAT.water, black: stdMat(0x111214, .6),
    pitch: new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#3f8a3a' : '#468f40'; g.fillRect(0, i * h / 10, w, h / 10); } g.strokeStyle = '#eee'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16); g.beginPath(); g.moveTo(8, h / 2); g.lineTo(w - 8, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 30, 0, TAU); g.stroke(); }), roughness: .9 }),
  };
  return LM;
}
// marco local: (lx,lz) → mundo
function FR(cx, cz, rot, base) { const c = Math.cos(rot), s = Math.sin(rot); return { cx, cz, rot, c, s, base: base != null ? base : hAt(cx, cz), w: (lx, lz) => [cx + lx * c + lz * s, cz - lx * s + lz * c] }; }
function fb(mb, key, f, lx, ly, lz, w, h, d, geo = GEO.box, ry = 0) { const p = f.w(lx, lz); mb.k(key).add(geo, null, p[0], ly + f.base, p[1], 0, f.rot + ry, 0, w, h, d); }
function fcol(f, lx, lz, w, d, h, y0 = 0) { const p = f.w(lx, lz); return bAdd(p[0], p[1], w, d, f.rot, h, y0); }
function fbld(f, lx, lz, w, d, floors, opt = {}) { const p = f.w(lx, lz); return addBuilding(p[0], p[1], w, d, f.rot, floors, Object.assign({ base: f.base }, opt, { base: f.base })); }
const LMB = new MB(); // todos los monumentos en un único conjunto de mallas por material

// ---------------------------------------------------------------------
//  reserva de suelo para monumentos (antes de generar las calles pequeñas)
// ---------------------------------------------------------------------
const LANDMARKS = {
  edEspana: [40.4238, -3.7094, 70, 56, 0], torreMadrid: [40.4251, -3.7124, 40, 22, -.55], cervantes: [40.4233, -3.7119, 30, 22, 0],
  palacio: [40.4187, -3.7143, 132, 132, 0], almudena: [40.4157, -3.7147, 42, 96, 0], debod: [40.4240, -3.7178, 36, 60, 0],
  correos: [40.41585, -3.7035, 62, 44, 0], solN: [40.4178, -3.7035, 36, 18, 0], pmayor: [40.4150, -3.7074, 160, 126, 0], teatro: [40.4184, -3.7103, 62, 78, 0],
  bancoEsp: [40.4183, -3.6953, 88, 66, 0], cibelesP: [40.41875, -3.6914, 98, 76, 0], prado: [40.4138, -3.6926, 52, 190, 0], atocha: [40.4060, -3.6912, 52, 150, 0],
  colonT: [40.4243, -3.6922, 44, 24, 0], nuevosMin: [40.4448, -3.6933, 110, 190, 0], picasso: [40.4500, -3.6899, 50, 34, 0], bbva: [40.4480, -3.6901, 30, 30, 0], europa: [40.4515, -3.6901, 34, 34, 0],
  bernabeu: [40.4531, -3.6880, 240, 194, 0], kioE: [40.4667, -3.6874, 38, 38, 0], kioW: [40.4667, -3.6902, 38, 38, 0],
  cepsa: [40.4760, -3.6864, 52, 40, 0], pwc: [40.4770, -3.6863, 46, 46, 0], cristal: [40.4780, -3.6864, 44, 44, 0], emperador: [40.4790, -3.6865, 42, 42, 0], caleido: [40.4751, -3.6866, 36, 36, 0],
  ventas: [40.4323, -3.6632, 118, 118, 0],
  metropolis: [40.41875, -3.6978, 30, 26, -.5], arcoV: [40.4381, -3.7214, 44, 14, .6], faro: [40.4367, -3.7230, 16, 16, 0],
  sfGrande: [40.4100, -3.7157, 66, 72, 0], sanMiguel: [40.4155, -3.7091, 40, 28, .2], reinaSofia: [40.4080, -3.6948, 90, 56, -.15], retiroMon: [40.4182, -3.6824, 70, 40, 0], cristalP: [40.4137, -3.6822, 60, 32, 0],
};
function reserveLandmarks() { for (const k in LANDMARKS) { const [la, lo, w, d, r] = LANDMARKS[k], [x, z] = LL(la, lo); fillRect(x, z, w + 6, d + 6, r, M_RES); } }
function LF(k) { const [la, lo, w, d, r] = LANDMARKS[k], [x, z] = LL(la, lo); return Object.assign(FR(x, z, r, footBase(x, z, w, d, r) - .4), { W: w, D: d }); }

// colocar un edificio junto a la calle más cercana
function placeAlongRoad(lat, lon, w, d, opt = {}) {
  const [px, pz] = lon == null ? lat : LL(lat, lon);
  let best = null;
  for (let rad = 1; rad <= 3 && !best; rad++) for (const id of edgesNear(px, pz, rad)) {
    const e = RG.edges[id]; if (e.type === 'hw' || e.type === 'ring' || (opt.minW && e.w < opt.minW)) continue;
    const A = RG.nodes[e.a], B = RG.nodes[e.b];
    const m0 = (A.e.length > 2 ? A.r + e.sw : 0) + w / 2 + 1, m1 = e.len - (B.e.length > 2 ? B.r + e.sw : 0) - w / 2 - 1; if (m1 < m0) continue;
    const tp = cl((px - A.x) * e.ux + (pz - A.z) * e.uz, m0, m1);
    for (const tt of [tp, tp + 15, tp - 15, tp + 30, tp - 30, tp + 50, tp - 50]) {
      const t = cl(tt, m0, m1);
      for (const side of [-1, 1]) {
        if (opt.side && opt.side !== side) continue;
        const rx = -e.uz * side, rz = e.ux * side, off = e.w / 2 + e.sw + d / 2 + .3;
        const cx = A.x + e.ux * t + rx * off, cz = A.z + e.uz * t + rz * off, dist = hyp(cx - px, cz - pz);
        if (best && dist >= best.dist) continue;
        const rot = Math.atan2(-e.uz, e.ux);
        if (!rectFree(cx, cz, w, d, rot, v => v === M_FREE)) continue;
        const sx = A.x + e.ux * t + rx * (e.w / 2 + e.sw * .55), sz = A.z + e.uz * t + rz * (e.w / 2 + e.sw * .55);
        best = { dist, x: cx, z: cz, rot, e, t, side, fx: -rx, fz: -rz, door: [sx, sz], curb: [A.x + e.ux * t + rx * (e.w / 2 - 1.3), A.z + e.uz * t + rz * (e.w / 2 - 1.3)], heading: Math.atan2(e.ux, e.uz), w, d };
      }
    }
  }
  if (best) fillRect(best.x, best.z, w + .6, d + .6, best.rot, M_RES);
  else console.warn('placeAlongRoad: sin hueco en', lat, lon, w, d);
  return best;
}
// cara frontal de un edificio colocado: (lx a lo largo, altura) → mundo
function frontPt(p, lx, off = 0) { const fx = p.fx, fz = p.fz, ux = Math.cos(p.rot), uz = -Math.sin(p.rot); return [p.x + fx * (p.d / 2 + off) + ux * lx, p.z + fz * (p.d / 2 + off) + uz * lx]; }

// ---------------------------------------------------------------------
//  rótulos
// ---------------------------------------------------------------------
const BRANDS = {
  mercadona: { t: 'MERCADONA', bg: '#ffffff', fg: '#1d8a3c', acc: '#f08a1c', glow: '#2bd65a' },
  dia: { t: 'DIA', bg: '#e3051b', fg: '#ffffff', acc: '#ffffff', glow: '#ff4040', pct: 1 },
  carrefour: { t: 'Carrefour express', bg: '#ffffff', fg: '#1b4f9c', acc: '#e3051b', glow: '#3d7bff', font: 'italic 900' },
  armeria: { t: 'ARMERÍA EL CASTIZO', bg: '#1a1a1a', fg: '#e3b74a', acc: '#e3b74a', glow: '#ffcc55' },
  primark: { t: 'PRIMARK', bg: '#ffffff', fg: '#0d2c6c', acc: '#0d2c6c', glow: '#6aa0ff' },
  ropa: { t: 'MODA CASTIZA', bg: '#101010', fg: '#ffffff', acc: '#cc1f3c', glow: '#ffffff' },
  pelu: { t: 'PELUQUERÍA', bg: '#f7f2e8', fg: '#7a1f2e', acc: '#1f3a7a', glow: '#ff6a8a' },
  gas: { t: 'GASOLINERA 24H', bg: '#d4161c', fg: '#ffffff', acc: '#ffb000', glow: '#ff5a2a' },
  bar: { t: 'BAR MANOLO', bg: '#6a2b12', fg: '#f6d27a', acc: '#f6d27a', glow: '#ffb24a' },
  banco: { t: 'BANCO CASTIZO', bg: '#0c3d8c', fg: '#ffffff', acc: '#ffcc00', glow: '#4d8dff' },
  club: { t: 'CLUB NEÓN', bg: null, fg: '#ff3df0', acc: '#35e0ff', glow: '#ff3df0' },
  casino: { t: '★ CASINO ★', bg: '#0a0a0a', fg: '#f2c94c', acc: '#c81e2e', glow: '#ffd36a' },
  flor: { t: 'FLORISTERÍA', bg: '#f4fbf2', fg: '#2f7d3a', acc: '#e8457a', glow: '#ff8ab0' },
  regalos: { t: 'REGALOS · SOUVENIRS', bg: '#c81e2e', fg: '#ffd400', acc: '#ffd400', glow: '#ffb000' },
  casa: { t: '', bg: '#333333', fg: '#ffffff', acc: '#333333', glow: '#ffd9a0' },
  hospital: { t: 'HOSPITAL', bg: '#ffffff', fg: '#d4161c', acc: '#d4161c', glow: '#ff5050' },
  policia: { t: 'POLICÍA', bg: '#0c2c6c', fg: '#ffffff', acc: '#ffffff', glow: '#4d8dff' },
  capitol: { t: 'CAPITOL', bg: null, fg: '#ff3d6e', acc: '#ff3d6e', glow: '#ff3d6e' },
  tiopepe: { t: 'TÍO PEPE', bg: null, fg: '#ff2a2a', acc: '#ffcc00', glow: '#ff2a2a' },
};
// rótulo: caja de luz con carcasa metálica (o letras sueltas de neón si no tiene fondo)
const SIGN_TEX = {};
function signTexture(b) {
  const key = b.t + '|' + b.bg + '|' + b.fg; if (SIGN_TEX[key]) return SIGN_TEX[key];
  return SIGN_TEX[key] = canvasTex(1024, 256, (g, W, H) => {
    const font = f => `${b.font || '900'} ${f}px ${b.ff || '"Oswald", "Arial Narrow", Arial, sans-serif'}`;
    if (b.bg) {
      // fondo con la luz algo más fuerte en el centro (tubos fluorescentes detrás del metacrilato)
      const bg = new THREE.Color(b.bg), gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#' + bg.clone().multiplyScalar(.86).getHexString()); gr.addColorStop(.5, b.bg); gr.addColorStop(1, '#' + bg.clone().multiplyScalar(.8).getHexString());
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = b.acc; g.fillRect(0, H - 22, W, 22); g.fillRect(0, 0, W, 8);
      const rg = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * .55); rg.addColorStop(0, 'rgba(255,255,255,.14)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
    } else g.clearRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 132; g.font = font(fs);
    while (g.measureText(b.t).width > W - 70 && fs > 40) { fs -= 6; g.font = font(fs); }
    const y = H / 2 - (b.bg ? 4 : 0);
    if (!b.bg) { // neón: tubo brillante con halo y borde blanco por dentro
      g.shadowColor = b.glow; g.shadowBlur = 40; g.lineWidth = 10; g.strokeStyle = b.fg; g.strokeText(b.t, W / 2, y);
      g.shadowBlur = 18; g.fillStyle = b.fg; g.fillText(b.t, W / 2, y); g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.75)'; g.strokeText(b.t, W / 2, y);
    } else { // letras corpóreas: sombra y canto
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillText(b.t, W / 2 + 5, y + 6);
      g.fillStyle = b.fg; g.fillText(b.t, W / 2, y);
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.18)'; g.strokeText(b.t, W / 2, y - 1);
    }
    if (b.pct) { g.font = '900 100px Arial'; g.fillStyle = b.fg; g.fillText('%', W - 90, 70); }
  });
}
const SIGN_CASE = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: .4, metalness: .7 });
function signMesh(b, w, h) {
  const tx = signTexture(b);
  // dos caras de verdad (la trasera girada 180°) para que el texto no salga en espejo por detrás
  const a = w / 2, c = h / 2, dz = b.bg ? .1 : .01, sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute([-a, -c, dz, a, -c, dz, a, c, dz, -a, c, dz, a, -c, -dz, -a, -c, -dz, -a, c, -dz, a, c, -dz], 3));
  sg.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3));
  sg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  sg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: .18, transparent: !b.bg, roughness: b.bg ? .25 : .5, metalness: 0 }));
  WFX.neons.push(m.material);
  if (b.bg) { // carcasa: marco de aluminio y laterales
    const cs = new THREE.Mesh(GEO.box, SIGN_CASE); cs.scale.set(w + .12, h + .12, .18); cs.castShadow = true; m.add(cs);
    const lip = new THREE.Mesh(GEO.box, SIGN_CASE); lip.scale.set(w + .16, .05, .24); lip.position.y = c + .07; m.add(lip);
  } else { // letras de neón: soportes al muro
    for (const sx of [-.42, 0, .42]) { const st = new THREE.Mesh(GEO.box, SIGN_CASE); st.scale.set(.04, h * .9, .12); st.position.set(sx * w, 0, -.08); m.add(st); }
  }
  return m;
}
function placeSign(p, brand, w, h, y, lx = 0, off = .35) { const [x, z] = frontPt(p, lx, off); const m = signMesh(BRANDS[brand], w, h); m.position.set(x, y, z); m.rotation.y = Math.atan2(p.fx, p.fz); scene.add(m); return m; }
// fachada comercial: escaparate iluminado y puerta
function storefront(p, brand, width) {
  const b = BRANDS[brand], f = FR(p.x, p.z, p.rot), sgn = p.side > 0 ? -1 : 1; // cara frontal en z local = sgn*d/2
  const fz = sgn * (p.d / 2 + .06);
  const win = new THREE.MeshStandardMaterial({ color: 0x223040, roughness: .05, metalness: .5, emissive: new THREE.Color(b.glow), emissiveIntensity: .05 });
  WFX.neons.push(win);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(GEO.box, win); const [x, z] = f.w(s * width * .28, fz); m.position.set(x, 1.7, z); m.rotation.y = p.rot; m.scale.set(width * .36, 2.6, .08); scene.add(m); }
  fb(LMB, 'dark', f, 0, 1.3, fz, 2.2, 2.6, .16); fb(LMB, 'metal', f, 0, 2.7, fz, 2.6, .14, .2);
  const dm = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x0e1418, roughness: .05, metalness: .7, emissive: 0xfff0c8, emissiveIntensity: .08 }));
  const [x, z] = f.w(0, fz + sgn * .05); dm.position.set(x, 1.2, z); dm.rotation.y = p.rot; dm.scale.set(1.8, 2.3, .06); scene.add(dm); WFX.neons.push(dm.material);
  // toldo
  if (brand === 'bar' || brand === 'pelu' || brand === 'ropa' || brand === 'flor') { const aw = new THREE.Mesh(GEO.box, stdMat(brand === 'bar' ? 0x7a2a10 : brand === 'pelu' ? 0x7a1f2e : 0x222222, .8)); const [ax, az] = f.w(0, fz + sgn * .7); aw.position.set(ax, 3.3, az); aw.rotation.set(sgn * -.35, p.rot, 0, 'YXZ'); aw.scale.set(width * .9, .08, 1.6); aw.castShadow = true; scene.add(aw); }
}

// ---------------------------------------------------------------------
//  construcción de monumentos
// ---------------------------------------------------------------------
function fountain(x, z, r, jet = 4, key = 'granite') {
  const f = FR(x, z, 0);
  fb(LMB, key, f, 0, .35, 0, r, .7, r, new THREE.CylinderGeometry(1, 1.05, 1, 32));
  fb(LMB, 'water', f, 0, .62, 0, r * .92, .1, r * .92, new THREE.CylinderGeometry(1, 1, 1, 32));
  fb(LMB, key, f, 0, 1.2, 0, r * .18, 2.4, r * .18, new THREE.CylinderGeometry(1, 1.3, 1, 16));
  fb(LMB, key, f, 0, 2.5, 0, r * .4, .3, r * .4, new THREE.CylinderGeometry(1, .7, 1, 20));
  if (jet) { const j = new THREE.Mesh(new THREE.ConeGeometry(.6, jet, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: .45, roughness: .1, depthWrite: false })); j.position.set(x, 2.6 + jet / 2, z); j.rotation.x = PI; scene.add(j); WFX.flags.push({ jet: j, b: jet }); }
}
function statue(x, z, h, key = 'bronze', f0 = null, ped = 'granite') {
  const f = f0 || FR(x, z, 0);
  fb(LMB, ped, f, 0, h * .3, 0, h * .35, h * .6, h * .35); fb(LMB, ped, f, 0, h * .62, 0, h * .42, h * .06, h * .42);
  fb(LMB, key, f, 0, h * .75, 0, h * .09, h * .2, h * .07, GEO.sph); fb(LMB, key, f, 0, h * .9, 0, h * .045, h * .05, h * .045, GEO.sph);
  fb(LMB, key, f, 0, h * .68, 0, h * .12, h * .1, h * .1, GEO.sph);
}
function horseStatue(x, z, rot, h, key = 'bronze') {
  const f = FR(x, z, rot);
  fb(LMB, 'granite', f, 0, h * .45, 0, h * .9, h * .9, h * .45);
  const y = h * .9;
  fb(LMB, key, f, 0, y + h * .5, 0, h * .55, h * .28, h * .2, GEO.sph);
  fb(LMB, key, f, h * .48, y + h * .75, 0, h * .12, h * .28, h * .1, GEO.sph, -.0);
  fb(LMB, key, f, h * .6, y + h * .9, 0, h * .17, h * .08, h * .08, GEO.sph);
  for (const [a, b] of [[.3, .12], [.3, -.12], [-.3, .12], [-.3, -.12]]) fb(LMB, key, f, h * a, y + h * .2, h * b, h * .05, h * .42, h * .05, GEO.cylL);
  fb(LMB, key, f, 0, y + h * .85, 0, h * .12, h * .3, h * .1, GEO.sph); fb(LMB, key, f, 0, y + h * 1.05, 0, h * .06, h * .07, h * .06, GEO.sph);
  fb(LMB, key, f, -h * .5, y + h * .45, 0, h * .05, h * .35, h * .05, GEO.cylL);
}
function monumentAt(c) {
  const L = lmMats(), f = FR(c.x, c.z, 0), r = c.r - 8;
  fb(LMB, 'granite', f, 0, .2, 0, r, .4, r, new THREE.CylinderGeometry(1, 1, 1, 36));
  fb(LMB, 'green', f, 0, .42, 0, r - 1, .06, r - 1, new THREE.CylinderGeometry(1, 1, 1, 36));
  if (c.mon === 'cibeles') {
    fountain(c.x, c.z, 15, 0);
    const g = FR(c.x, c.z, PI * .25);
    fb(LMB, 'stone', g, 0, 2.2, 0, 4.5, 2.4, 2.6); // carro
    for (const s of [-1, 1]) { fb(LMB, 'stone', g, 2.6, 1.8, s * 1.1, 1.8, .9, .7, GEO.sph); fb(LMB, 'stone', g, 3.4, 2.5, s * 1.1, .6, .6, .55, GEO.sph); for (const k of [-1, 1]) fb(LMB, 'stone', g, -1.2, 1.4, k * 1.4, 1.5, 1.5, .3, GEO.cyl, 0); }
    fb(LMB, 'stone', g, -.6, 4.6, 0, .8, 2.2, .7, GEO.sph); fb(LMB, 'stone', g, -.6, 6.1, 0, .35, .4, .35, GEO.sph); fb(LMB, 'stone', g, -.6, 6.5, 0, .3, .3, .3, new THREE.CylinderGeometry(.6, 1, 1, 8));
    ROUND_OBS.push({ x: c.x, z: c.z, r: 15.5 });
  } else if (c.mon === 'neptuno') { fountain(c.x, c.z, 11, 0); statue(c.x, c.z, 7, 'stone', null, 'stone'); ROUND_OBS.push({ x: c.x, z: c.z, r: 11.5 }); }
  else if (c.mon === 'alcala') {
    const g = FR(c.x, c.z, -.08);
    for (let i = -2; i <= 2; i++) { const w = i === 0 ? 4.2 : 3.4; }
    for (const px of [-17, -10.5, -4.2, 4.2, 10.5, 17]) fb(LMB, 'granite', g, px, 9.5, 0, 2.8, 19, 8);
    fb(LMB, 'granite', g, 0, 15.5, 0, 37, 5, 8.4); fb(LMB, 'stone', g, 0, 18.6, 0, 37.6, 1.2, 9); fb(LMB, 'granite', g, 0, 20.8, 0, 14, 3.2, 7); fb(LMB, 'stone', g, 0, 23, 0, 10, 1.2, 6);
    for (const px of [-7.3, 7.3]) { fb(LMB, 'granite', g, px, 7, 0, 2.8, 14, 8); }
    for (const px of [-13.8, 13.8]) fb(LMB, 'stone', g, px, 12.2, 0, 3.6, .4, 8.6);
    fb(LMB, 'stone', g, 0, 25, 0, 3, 3, 2.2, GEO.sph);
    for (const px of [-17, -10.5, -4.2, 4.2, 10.5, 17]) bAdd(...g.w(px, 0), 2.8, 8, -.08, 19);
  } else if (c.mon === 'colon') {
    fb(LMB, 'stone', f, 0, 2, 0, 5, 4, 5); fb(LMB, 'stone', f, 0, 11, 0, 1.4, 14, 1.4, new THREE.CylinderGeometry(.7, 1, 1, 16)); statue(c.x, c.z, 3, 'stone', FR(c.x, c.z + 0, 0));
    const top = FR(c.x, c.z, 0); fb(LMB, 'stone', top, 0, 18.5, 0, .8, 2, .6, GEO.sph);
    // gran bandera de España
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.18, .32, 50, 10), L.metal); pole.position.set(c.x + 18, 25, c.z + 10); scene.add(pole);
    const fl = canvasTex(256, 170, (g, w, h) => { g.fillStyle = '#c60b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc400'; g.fillRect(0, h / 4, w, h / 2); });
    const fg = new THREE.PlaneGeometry(21, 14, 20, 6), flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: fl, side: THREE.DoubleSide, roughness: .8 }));
    flag.position.set(c.x + 18 + 10.5, 42, c.z + 10); scene.add(flag); WFX.flags.push({ mesh: flag, base: fg.attributes.position.array.slice() });
    ROUND_OBS.push({ x: c.x, z: c.z, r: 4 });
  } else if (c.mon === 'obelisco') {
    fountain(c.x, c.z, 16, 6); fb(LMB, 'gold', f, 22, 46, 0, 2.6, 92, 2.6, new THREE.CylinderGeometry(.35, 1, 1, 8)); ROUND_OBS.push({ x: c.x + 22, z: c.z, r: 2 }); ROUND_OBS.push({ x: c.x, z: c.z, r: 16.5 });
  } else if (c.mon === 'ptoledo') {
    const g = FR(c.x, c.z, .3);
    for (const px of [-9, -3, 3, 9]) fb(LMB, 'granite', g, px, 7, 0, 2.6, 14, 6);
    fb(LMB, 'granite', g, 0, 15.5, 0, 22, 3.5, 6.4); fb(LMB, 'stone', g, 0, 18.5, 0, 8, 3, 4); fb(LMB, 'bronze', g, 0, 21, 0, 2.4, 2.5, 1.5, GEO.sph);
    for (const px of [-9, -3, 3, 9]) bAdd(...g.w(px, 0), 2.6, 6, .3, 14);
  } else if (c.mon === 'fuente') { fountain(c.x, c.z, Math.min(9, r * .45), 3); ROUND_OBS.push({ x: c.x, z: c.z, r: Math.min(9, r * .45) + .5 }); }
  else { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; WORLD.trees.push({ x: c.x + Math.cos(a) * r * .5, z: c.z + Math.sin(a) * r * .5, s: 1, k: 0 }); } }
}
function buildLandmarks() {
  const L = lmMats(), n0 = scene.children.length;
  // ===== PLAZA DE ESPAÑA =====
  { const f = LF('edEspana'); fbld(f, 0, 0, 70, 56, 9, { style: 2, col: 0xb8735a, fh: 3.6, shop: 1 }); fbld(f, 0, -4, 36, 26, 26, { style: 1, col: 0xd9c4ad, fh: 3.5, y0: 32, roof: 0 }); fbld(f, 0, -4, 22, 16, 3, { style: 1, col: 0xd9c4ad, y0: 123, roof: 0 }); fb(LMB, 'slate', f, 0, 134.5, -4, 14, 2.4, 10); fb(LMB, 'stone', f, 0, 136, -4, 3, 6, 3); }
  { const f = LF('torreMadrid'); fbld(f, 0, 0, 40, 22, 10, { style: 7, col: 0xe3ddd0, shop: 1 }); fbld(f, 0, 0, 26, 16, 31, { style: 7, col: 0xe8e2d5, y0: 34, roof: 0 }); fb(LMB, 'metal', f, 0, 145, 0, .4, 8, .4); }
  { const f = LF('cervantes'); const [x, z] = f.w(0, 0);
    fb(LMB, 'water', f, 0, .15, 8, 26, .2, 10); fb(LMB, 'granite', f, 0, .2, 8, 27, .3, 11);
    fb(LMB, 'stone', f, 0, 2, 0, 12, 4, 9); fb(LMB, 'stone', f, 0, 9, 0, 6, 10, 5); fb(LMB, 'stone', f, 0, 16, 0, 4, 4, 4); fb(LMB, 'stone', f, 0, 20, 0, 2, 4, 2, GEO.sph); fb(LMB, 'bronze', f, 0, 23, 0, 3.6, 1, 3.6, GEO.sph);
    statue(...f.w(0, -3.2), 2.2, 'stone'); horseStatue(...f.w(-2, 6), 0, 1.6); horseStatue(...f.w(2.2, 6), 0, 1.3);
    bAdd(x, z, 12, 9, 0, 22); }
  // ===== PALACIO REAL =====
  { const f = LF('palacio'), W = 132, D = 30, fl = { style: 1, col: 0xf1ece0, fh: 6, roof: 0 };
    fbld(f, 0, -51, W, D, 6, fl); fbld(f, 0, 51, W, D, 6, fl); fbld(f, -51, 0, D, W - 2 * D, 6, fl); fbld(f, 51, 0, D, W - 2 * D, 6, fl);
    for (const [a, b] of [[-58, -58], [58, -58], [-58, 58], [58, 58]]) fbld(f, a, b, 20, 20, 7, { style: 1, col: 0xf3eee2, fh: 6, roof: 0 });
    for (let i = -6; i <= 6; i++) for (const s of [-1, 1]) { fb(LMB, 'stone', f, i * 9.5, 37.5, s * 66.4, 1.1, 1.6, 1.1); fb(LMB, 'stone', f, s * 66.4, 37.5, i * 9.5, 1.1, 1.6, 1.1); }
    fb(LMB, 'granite', f, 0, .1, 0, 72, .2, 72); fb(LMB, 'slate', f, 0, 42, -40, 14, 14, 14, new THREE.SphereGeometry(1, 20, 12, 0, TAU, 0, PI / 2)); fb(LMB, 'gold', f, 0, 50, -40, .6, 4, .6, GEO.cylL); }
  // ===== ALMUDENA =====
  { const f = LF('almudena'); fbld(f, 0, 6, 34, 84, 7, { style: 1, col: 0xd9d6cf, fh: 4.2, roof: 0 }); fbld(f, 0, 6, 70, 22, 7, { style: 1, col: 0xd9d6cf, fh: 4.2, roof: 0 });
    for (const s of [-1, 1]) fbld(f, s * 13, -40, 10, 10, 12, { style: 1, col: 0xdedad2, fh: 4.2, roof: 0 });
    fb(LMB, 'stone', f, 0, 37, 6, 14, 12, 14, new THREE.CylinderGeometry(1, 1, 1, 24)); fb(LMB, 'slate', f, 0, 43, 6, 13, 16, 13, new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, PI / 2)); fb(LMB, 'gold', f, 0, 61, 6, .7, 3, .7, GEO.cylL);
    for (const s of [-1, 1]) fb(LMB, 'slate', f, s * 13, 52, -40, 4.5, 6, 4.5, new THREE.ConeGeometry(1, 1, 4)); }
  // ===== TEMPLO DE DEBOD =====
  { const f = LF('debod'); fb(LMB, 'granite', f, 0, .5, 0, 34, 1, 56); fb(LMB, 'water', f, 0, .9, 8, 30, .1, 36);
    fb(LMB, 'ochre', f, 0, 4.4, -16, 11, 7, 18); fb(LMB, 'ochre', f, 0, 8.2, -16, 12, .8, 19); bAdd(...f.w(0, -16), 11, 18, 0, 8);
    for (const zz of [8, 20]) { for (const s of [-1, 1]) { fb(LMB, 'ochre', f, s * 2.6, 3.5, zz, 1.6, 6, 1.6); bAdd(...f.w(s * 2.6, zz), 1.6, 1.6, 0, 6); } fb(LMB, 'ochre', f, 0, 6.9, zz, 7, 1, 1.8); } }
  // ===== PUERTA DEL SOL =====
  { const f = LF('correos'); fbld(f, 0, 0, 62, 44, 4, { style: 2, col: 0xb5654b, fh: 4.2, roof: 1, shop: 0 });
    fb(LMB, 'stone', f, 0, 20, -20, 7, 6, 6); fb(LMB, 'white', f, 0, 20.5, -23.1, 3, 3, .2, GEO.cyl, 0); fb(LMB, 'dark', f, 0, 24, -20, 2.6, 1.6, 2.6, new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, PI / 2)); fb(LMB, 'metal', f, 0, 26.2, -20, .2, 3, .2, GEO.cylL);
    const clock = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), new THREE.MeshStandardMaterial({ color: 0xf8f4e0, emissive: 0xfff2c0, emissiveIntensity: .4 })); const [cx, cz] = f.w(0, -23.25); clock.position.set(cx, 20.6, cz); clock.rotation.y = PI; scene.add(clock);
    const [ox, oz] = LL(40.4171, -3.7029); statue(ox, oz, 4.2, 'bronze', null, 'granite'); fountain(...LL(40.4170, -3.7042), 5, 3); fountain(...LL(40.4168, -3.7024), 5, 3);
    ROUND_OBS.push({ x: ox, z: oz, r: 1.3 });
    const g = LF('solN'); fbld(g, 0, 0, 36, 18, 6, { style: 0, col: 0xe9dcc0, fh: 3.8, shop: 1 });
    const sg = signMesh(BRANDS.tiopepe, 18, 4.5); const [sx, sz] = g.w(0, 0); sg.position.set(sx, 6 * 3.8 + 3, sz + 6); scene.add(sg);
    const sb = new THREE.Mesh(GEO.box, L.dark); sb.position.set(sx, 6 * 3.8 + 1, sz + 6); sb.scale.set(18, .3, .3); scene.add(sb); }
  // ===== PLAZA MAYOR =====
  { const f = LF('pmayor'), op = { style: 0, col: 0xa95a3e, fh: 4.3, roof: 1, shop: 1 }, hw = 64.5, hd = 47, dp = 15;
    for (const s of [-1, 1]) { fbld(f, -41, s * (hd + dp / 2), 77, dp, 4, op); fbld(f, 41, s * (hd + dp / 2), 77, dp, 4, op); fbld(f, s * (hw + dp / 2), -26, dp, 41, 4, op); fbld(f, s * (hw + dp / 2), 26, dp, 41, 4, op); }
    fbld(f, 0, -(hd + dp / 2), 22, dp + 1, 5, { style: 0, col: 0xb8442e, fh: 4.3, roof: 1, shop: 0 });
    for (const s of [-1, 1]) { fb(LMB, 'slate', f, s * 9, 30, -(hd + 8), 3.5, 8, 3.5, new THREE.ConeGeometry(1, 1, 4)); fb(LMB, 'brick', f, s * 9, 23, -(hd + 8), 4, 6, 4); }
    fb(LMB, 'granite', f, 0, .08, 0, 129, .1, 94); horseStatue(...f.w(0, 0), PI / 2, 2.6); bAdd(...f.w(0, 0), 3, 3, 0, 5); }
  // ===== TEATRO REAL =====
  { const f = LF('teatro'); fbld(f, 0, 0, 62, 78, 6, { style: 1, col: 0xe0d2b9, fh: 4.6, roof: 0, shop: 0 }); fb(LMB, 'slate', f, 0, 29, 8, 40, 9, 46, new THREE.CylinderGeometry(.5, .5, 1, 4, 1, false, PI / 4)); }
  // ===== CIBELES / PRADO =====
  { const f = LF('bancoEsp'); fbld(f, 0, 0, 88, 66, 5, { style: 1, col: 0xe8e2d4, fh: 5.6, roof: 0 }); fb(LMB, 'slate', f, 36, 30, -26, 7, 8, 7, new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, PI / 2)); fb(LMB, 'stone', f, 36, 29, -26, 7.2, 1.2, 7.2, GEO.cyl); }
  { const f = LF('cibelesP'); fbld(f, 0, 0, 98, 76, 6, { style: 1, col: 0xf6f3ec, fh: 5.2, roof: 0 }); fbld(f, 0, -20, 20, 20, 13, { style: 1, col: 0xf6f3ec, fh: 5.2, roof: 0 });
    for (const [a, b] of [[-44, -34], [44, -34], [-44, 34], [44, 34]]) { fbld(f, a, b, 9, 9, 8, { style: 1, col: 0xf6f3ec, fh: 5.2, roof: 0 }); fb(LMB, 'slate', f, a, 45.5, b, 6, 7, 6, new THREE.ConeGeometry(1, 1, 8)); }
    fb(LMB, 'slate', f, 0, 72, -20, 12, 8, 12, new THREE.ConeGeometry(1, 1, 8)); }
  { const f = LF('prado'); fbld(f, 0, 0, 52, 190, 3, { style: 1, col: 0xc9876a, fh: 6, roof: 0 }); fbld(f, -4, 0, 36, 60, 4, { style: 1, col: 0xd9c6ad, fh: 6, roof: 0 });
    for (let i = -3; i <= 3; i++) { fb(LMB, 'stone', f, -27, 8, i * 4.2, 1.6, 16, 1.6, GEO.cyl); } fb(LMB, 'stone', f, -27.5, 17, 0, 3, 2, 30); }
  // ===== ATOCHA =====
  { const f = LF('atocha'); fbld(f, 0, -70, 52, 14, 5, { style: 2, col: 0xb9653f, fh: 5, roof: 0 }); fbld(f, 0, 70, 52, 12, 3, { style: 2, col: 0xb9653f, fh: 5, roof: 0 });
    for (const s of [-1, 1]) { fbld(f, s * 23, 0, 6, 126, 3, { style: 2, col: 0xb9653f, fh: 4, roof: 0 }); fbld(f, s * 20, -70, 10, 14, 7, { style: 2, col: 0xb16039, fh: 5, roof: 0 }); }
    const v = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 128, 28, 1, true, 0, PI), L.glassT); v.rotation.set(PI / 2, 0, PI / 2, 'YXZ'); const [vx, vz] = f.w(0, 0); v.position.set(vx, 12, vz); v.rotation.set(0, f.rot, 0); v.geometry.rotateZ(PI / 2).rotateY(PI / 2); scene.add(v);
    const ribs = new THREE.Mesh(new THREE.CylinderGeometry(24.2, 24.2, 128, 28, 12, true, 0, PI).rotateZ(PI / 2).rotateY(PI / 2), new THREE.MeshStandardMaterial({ color: 0x334455, wireframe: true })); ribs.position.set(vx, 12, vz); ribs.rotation.y = f.rot; scene.add(ribs);
    for (let i = 0; i < 26; i++) WORLD.trees.push({ x: vx + srnd(-14, 14), z: vz + srnd(-50, 50), s: srnd(.6, .9), k: 1 }); }
  // ===== COLÓN / CASTELLANA =====
  { const f = LF('colonT'); for (const s of [-1, 1]) fbld(f, s * 11, 0, 18, 20, 28, { style: 3, col: 0xd8d6cf, fh: 3.6, roof: 0 });
    fb(LMB, 'copper', f, 0, 104, 0, 42, 6, 22); fb(LMB, 'copper', f, 0, 109, 0, 10, 6, 10, GEO.cyl); fb(LMB, 'copper', f, 0, 113, 0, 1, 6, 1, GEO.cylL); bAdd(...f.w(0, 0), 42, 22, 0, 6, 101); }
  { const f = LF('nuevosMin'); fbld(f, 0, -70, 110, 50, 6, { style: 2, col: 0xb97350, fh: 4 }); fbld(f, 0, 70, 110, 50, 6, { style: 2, col: 0xb97350, fh: 4 }); fbld(f, 35, 0, 40, 90, 5, { style: 2, col: 0xb97350, fh: 4 }); }
  { const f = LF('picasso'); fbld(f, 0, 0, 50, 34, 43, { style: 3, col: 0xf1f1ec, fh: 3.65, roof: 0, typ: 'tower' }); fb(LMB, 'concrete', f, 0, 158.5, 0, 50, 1, 34); PLACES.picassoRoof = [...f.w(0, 0), 159]; }
  { const f = LF('bbva'); fbld(f, 0, 0, 30, 30, 29, { style: 3, col: 0x8a6440, fh: 3.7, roof: 0, typ: 'tower' }); }
  { const f = LF('europa'); fbld(f, 0, 0, 34, 34, 32, { style: 4, col: 0x8fa6b8, fh: 3.8, roof: 0, typ: 'tower' }); fb(LMB, 'white', f, 0, 124, 0, 30, 4, 30, new THREE.CylinderGeometry(.5, .5, 1, 4, 1, false, PI / 4)); }
  // ===== BERNABÉU =====
  { const f = LF('bernabeu'), [x, z] = f.w(0, 0);
    const skin = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#9aa1a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 14, 0); gr.addColorStop(0, '#d8dde2'); gr.addColorStop(.5, '#f4f6f8'); gr.addColorStop(1, '#a8afb6'); g.fillStyle = gr; g.fillRect(i * 16, 0, 12, h); } g.fillStyle = 'rgba(20,25,30,.6)'; for (let j = 0; j < 4; j++) g.fillRect(0, 18 + j * 28, w, 6); });
    skin.repeat.set(4, 1);
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.04, 1, 64, 1, true), new THREE.MeshStandardMaterial({ map: skin, roughness: .3, metalness: .85, side: THREE.DoubleSide })); shell.scale.set(118, 70, 95); shell.position.set(x, 35, z); shell.castShadow = shell.receiveShadow = true; scene.add(shell);
    const roof = new THREE.Mesh(new THREE.RingGeometry(.55, 1, 64, 1), new THREE.MeshStandardMaterial({ color: 0xcfd4d8, roughness: .35, metalness: .8, side: THREE.DoubleSide })); roof.rotation.x = -PI / 2; roof.scale.set(118, 95, 1); roof.position.set(x, 70, z); scene.add(roof);
    const stands = new THREE.Mesh(new THREE.CylinderGeometry(.92, .55, 1, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: .8, side: THREE.DoubleSide })); stands.scale.set(110, 50, 88); stands.position.set(x, 30, z); scene.add(stands);
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(105, 68).rotateX(-PI / 2), L.pitch); pitch.rotation.y = PI / 2; pitch.position.set(x, 4.2, z); scene.add(pitch);
    bAdd(x, z, 220, 176, 0, 70); PLACES.bernabeu = [x, z]; }
  // ===== PLAZA DE CASTILLA — PUERTA DE EUROPA =====
  for (const [k, sgn] of [['kioE', 1], ['kioW', -1]]) { const f = LF(k), [x, z] = f.w(0, 0);
    const geo = new THREE.BoxGeometry(34, 114, 34).translate(0, 57, 0); const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setX(i, pos.getX(i) - sgn * y * Math.tan(15 * PI / 180)); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, L.glass); m.position.set(x + sgn * 14, 0, z); m.castShadow = true; scene.add(m);
    const fr = new THREE.Mesh(geo.clone(), new THREE.MeshStandardMaterial({ color: 0xd23030, wireframe: true })); fr.position.copy(m.position); fr.scale.set(1.01, 1, 1.01); scene.add(fr);
    bAdd(x + sgn * 14, z, 34, 34, 0, 30); bAdd(x, z, 34, 34, 0, 80, 30); bAdd(x - sgn * 14, z, 34, 34, 0, 114, 60); }
  // ===== CUATRO TORRES =====
  { const t = (k, fn) => fn(LF(k));
    t('cepsa', f => { for (const s of [-1, 1]) fbld(f, s * 20, 0, 12, 40, 62, { style: 4, col: 0x93a9bd, fh: 3.95, roof: 0, typ: 'tower' }); fbld(f, 0, 0, 28, 30, 55, { style: 4, col: 0x6f8aa3, fh: 3.95, roof: 0, typ: 'tower' }); fb(LMB, 'white', f, 0, 238, 0, 52, 16, 40); fb(LMB, 'white', f, 0, 228, 0, 28, 4, 1); });
    t('pwc', f => { const [x, z] = f.w(0, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(21, 23, 236, 3).translate(0, 118, 0), L.glass); m.position.set(x, 0, z); m.castShadow = true; scene.add(m); const cr = new THREE.Mesh(new THREE.CylinderGeometry(19, 21, 12, 3).translate(0, 238, 0), L.white); cr.position.set(x, 0, z); scene.add(cr); bAdd(x, z, 32, 32, 0, 244); });
    t('cristal', f => { fbld(f, 0, 0, 44, 44, 60, { style: 4, col: 0x9ab7c9, fh: 3.95, roof: 0, typ: 'tower' }); fb(LMB, 'glass', f, 0, 241, 0, 40, 18, 40, new THREE.CylinderGeometry(.6, .72, 1, 4, 1, false, PI / 4)); fb(LMB, 'green', f, 0, 250.5, 0, 24, 1, 24); });
    t('emperador', f => { fbld(f, 0, 0, 42, 42, 56, { style: 4, col: 0x7a8f9f, fh: 3.95, roof: 0, typ: 'tower' }); for (const s of [-1, 1]) fb(LMB, 'black', f, s * 21.5, 110, 0, 1.5, 220, 43); fb(LMB, 'black', f, 0, 224, 0, 44, 3, 44); });
    t('caleido', f => { fbld(f, 0, 0, 36, 36, 46, { style: 4, col: 0xa8b8c2, fh: 3.95, roof: 0, typ: 'tower' }); }); }
  // ===== LAS VENTAS =====
  { const f = LF('ventas'), [x, z] = f.w(0, 0);
    const ar = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#b4583a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8dcc5'; for (let i = 0; i < 48; i++) { for (const y of [20, 70]) { g.beginPath(); g.moveTo(i * 21.3 + 4, y + 36); g.lineTo(i * 21.3 + 4, y + 12); g.arc(i * 21.3 + 10.6, y + 12, 6.6, PI, 0); g.lineTo(i * 21.3 + 17.2, y + 36); g.fill(); } } g.fillStyle = 'rgba(30,20,20,.75)'; for (let i = 0; i < 48; i++) for (const y of [24, 74]) { g.beginPath(); g.moveTo(i * 21.3 + 6, y + 32); g.lineTo(i * 21.3 + 6, y + 9); g.arc(i * 21.3 + 10.6, y + 9, 4.6, PI, 0); g.lineTo(i * 21.3 + 15.2, y + 32); g.fill(); } });
    ar.repeat.set(3, 1);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(55, 56, 22, 48, 1, true), new THREE.MeshStandardMaterial({ map: ar, roughness: .85, side: THREE.DoubleSide })); ring.position.set(x, 11, z); ring.castShadow = true; scene.add(ring);
    const sand = new THREE.Mesh(new THREE.CircleGeometry(30, 40).rotateX(-PI / 2), L.sand); sand.position.set(x, .25, z); scene.add(sand);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(54, 32, 18, 48, 1, true), stdMat(0xc9c2b2, .9, 0, { side: THREE.DoubleSide })); st.position.set(x, 10, z); scene.add(st);
    ROUND_OBS.push({ x, z, r: 56 }); }
  // ===== RETIRO =====
  { const f = LF('retiroMon'); for (let i = -7; i <= 7; i++) { const a = i / 7 * 1.2; fb(LMB, 'stone', f, Math.sin(a) * 28, 6, -Math.cos(a) * 18 + 10, 1.4, 12, 1.4, GEO.cyl); } fb(LMB, 'stone', f, 0, 12.6, -6, 46, 1.4, 6); fb(LMB, 'stone', f, 0, 2, 4, 10, 4, 8); fb(LMB, 'stone', f, 0, 14, 4, 3, 20, 3, GEO.cyl); horseStatue(...f.w(0, 4), PI, 2.2); bAdd(...f.w(0, 4), 10, 8, 0, 25); }
  { const f = LF('cristalP'), [x, z] = f.w(0, 0); const pc = new THREE.Mesh(GEO.boxB, L.glassT); pc.position.set(x, 0, z); pc.scale.set(54, 12, 26); scene.add(pc);
    const dm = new THREE.Mesh(new THREE.SphereGeometry(10, 20, 10, 0, TAU, 0, PI / 2), L.glassT); dm.position.set(x, 12, z); scene.add(dm);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(54, 12, 26, 12, 4, 6).translate(0, 6, 0), new THREE.MeshStandardMaterial({ color: 0x6a7a80, wireframe: true })); fr.position.set(x, 0, z); scene.add(fr);
    fb(LMB, 'water', f, 0, .1, 26, 40, .1, 18); bAdd(x, z, 54, 26, 0, 16); }
  // ===== EDIFICIO METRÓPOLIS (Gran Vía con Alcalá) =====
  { const f = LF('metropolis'); fbld(f, 0, 0, 30, 26, 8, { style: 1, col: 0xf2ede2, fh: 4.4, roof: 0 });
    fb(LMB, 'stone', f, 0, 37, 0, 16, 4, 16, GEO.cyl); fb(LMB, 'slate', f, 0, 40, 0, 8.5, 8, 8.5, new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, PI / 2));
    fb(LMB, 'gold', f, 0, 47.5, 0, .9, 2.4, .9, GEO.cyl); fb(LMB, 'gold', f, 0, 50, 0, .9, 2.6, .9); fb(LMB, 'gold', f, 0, 51, 0, 3.2, .35, .9); bAdd(...f.w(0, 0), 16, 16, 0, 12, 35); }
  // ===== ARCO DE LA VICTORIA (Moncloa) =====
  { const f = LF('arcoV'); for (const s of [-1, 1]) { fb(LMB, 'granite', f, s * 15, 15, 0, 12, 30, 12); bAdd(...f.w(s * 15, 0), 12, 12, f.rot, 30); for (const t of [-1, 1]) fb(LMB, 'granite', f, s * 15 + t * 4.4, 14, 6.3, 1.6, 26, 1.6, GEO.cyl); }
    fb(LMB, 'granite', f, 0, 34, 0, 42, 8, 12); fb(LMB, 'stone', f, 0, 39, 0, 30, 2, 9); bAdd(...f.w(0, 0), 42, 12, f.rot, 10, 30);
    fb(LMB, 'bronze', f, 0, 41.6, 0, 7, 1.2, 2.6); for (const s of [-1.5, -.5, .5, 1.5]) fb(LMB, 'bronze', f, s * 1.5, 43.4, .4, .7, 2.6, 2.2); fb(LMB, 'bronze', f, 0, 45, -.6, 1, 3.4, 1, GEO.cyl); }
  // ===== FARO DE MONCLOA (110 m) =====
  { const f = LF('faro'); fb(LMB, 'steel', f, 0, 4, 0, 10, 8, 10); for (const a of [0, 1, 2, 3]) { const lx = Math.cos(a * PI / 2 + PI / 4) * 3, lz = Math.sin(a * PI / 2 + PI / 4) * 3; fb(LMB, 'steel', f, lx, 52, lz, .8, 92, .8, GEO.cylL); }
    fb(LMB, 'metal', f, 0, 52, 0, 2.6, 96, 2.6, GEO.cylL); fb(LMB, 'glass', f, 0, 96, 0, 9, 8, 9, GEO.cyl); fb(LMB, 'steel', f, 0, 100.5, 0, 10, 1, 10, GEO.cyl); fb(LMB, 'steel', f, 0, 106, 0, .4, 10, .4, GEO.cylL); bAdd(...f.w(0, 0), 10, 10, 0, 100); }
  // ===== SAN FRANCISCO EL GRANDE =====
  { const f = LF('sfGrande'); fbld(f, 0, 10, 60, 52, 4, { style: 1, col: 0xe6dcc6, fh: 5.5, roof: 0 }); fbld(f, 0, -24, 40, 14, 5, { style: 1, col: 0xe6dcc6, fh: 5, roof: 0 });
    fb(LMB, 'stone', f, 0, 26, 10, 36, 8, 36, GEO.cyl); fb(LMB, 'slate', f, 0, 30, 10, 17, 22, 17, new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, PI / 2)); fb(LMB, 'stone', f, 0, 53, 10, 3, 5, 3, GEO.cyl); fb(LMB, 'gold', f, 0, 57, 10, .4, 3, .4);
    for (const s of [-1, 1]) { fb(LMB, 'stone', f, s * 17, 33, -26, 7, 10, 7); fb(LMB, 'slate', f, s * 17, 41, -26, 6, 6, 6, new THREE.ConeGeometry(.7, 1, 4)); } bAdd(...f.w(0, 10), 36, 36, 0, 52); }
  // ===== MERCADO DE SAN MIGUEL (hierro y cristal) =====
  { const f = LF('sanMiguel'), [x, z] = f.w(0, 0); fb(LMB, 'granite', f, 0, .25, 0, 40, .5, 28);
    for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) fb(LMB, 'steel', f, i * 4.8, 4, s * 13.6, .35, 8, .35);
    for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) fb(LMB, 'steel', f, s * 19.6, 4, i * 5.4, .35, 8, .35);
    const pc = new THREE.Mesh(GEO.boxB, L.glassT); pc.position.set(x, 0, z); pc.rotation.y = f.rot; pc.scale.set(39.6, 8, 27.4); scene.add(pc);
    fb(LMB, 'slate', f, 0, 8.4, 0, 41, .8, 29); fb(LMB, 'glass', f, 0, 9.6, 0, 22, 1.6, 10); bAdd(x, z, 40, 28, f.rot, 9.2); }
  // ===== MUSEO REINA SOFÍA (con las torres de ascensores de cristal) =====
  { const f = LF('reinaSofia'); fbld(f, 0, 6, 90, 44, 4, { style: 1, col: 0xd9cbb2, fh: 5.5, roof: 0 });
    for (const s of [-1, 1]) { const pc = new THREE.Mesh(GEO.boxB, L.glassT), [x, z] = f.w(s * 14, -18); pc.position.set(x, 0, z); pc.rotation.y = f.rot; pc.scale.set(4, 26, 4); scene.add(pc); fb(LMB, 'steel', f, s * 14, 13, -18, 4.2, 26, 4.2, new THREE.BoxGeometry(1, 1, 1, 1, 6, 1)); bAdd(x, z, 4, 4, f.rot, 26); }
    fb(LMB, 'red', f, 30, 24, 20, 40, 2, 30); }
  // glorietas
  for (const c of WORLD.rings) monumentAt(c);
  // ===== PUENTES SOBRE EL MANZANARES (pretiles de granito con pilastras y farolas) =====
  for (const e of RG.edges) { if (e.type === 'ring') continue; const A = RG.nodes[e.a]; let t0 = -1;
    for (let t = 0; t <= e.len + 2; t += 2) { const x = A.x + e.ux * Math.min(t, e.len), z = A.z + e.uz * Math.min(t, e.len), w = t <= e.len && mGet(x, z) === M_WATER;
      if (w && t0 < 0) t0 = t; if ((!w || t > e.len) && t0 >= 0) { const a = Math.max(0, t0 - 8), b2 = Math.min(e.len, t + 6), L = b2 - a, mx = A.x + e.ux * (a + b2) / 2, mz = A.z + e.uz * (a + b2) / 2, rot = Math.atan2(-e.uz, e.ux), f = FR(mx, mz, rot);
        for (const s of [-1, 1]) { const o = s * (e.w / 2 + Math.max(e.sw, 1.5) + .3); fb(LMB, 'granite', f, 0, .55, o, L, 1.1, .5); bAdd(...f.w(0, o), L, .5, rot, 1.1);
          for (let k = -L / 2 + 1; k <= L / 2 - 1; k += 9) { fb(LMB, 'granite', f, k, .75, o, .9, 1.5, .8); fb(LMB, 'dark', f, k, 2.6, o, .12, 2.4, .12, GEO.cylL); fb(LMB, 'lampE', f, k, 3.9, o, .35, .45, .35, GEO.sphL); }
          fb(LMB, 'stone', f, 0, -1.2, o * .98, L, 2.6, 1.4); }
        t0 = -1; } } }
  // ===== TIENDAS, CASA, GARAJE, ETC. =====
  buildShopsAndPlaces();
  buildAirport(); buildMilitaryBase(); buildStreetProps();
  // asentar en el relieve todo lo colocado suelto (lo combinado ya lleva la cota)
  for (let i = n0; i < scene.children.length; i++) { const o = scene.children[i]; if (o.position.x === 0 && o.position.y === 0 && o.position.z === 0) continue; if (o.userData.abs) continue; o.position.y += hAt(o.position.x, o.position.z); }
  LMB.meshes(L, scene, true);
}

// ---------------------------------------------------------------------
//  tiendas y lugares
// ---------------------------------------------------------------------
const SHOP_LIST = [
  ['primark', 'Primark Gran Vía', 'ropa', 40.4205, -3.7043, 36, 24, 9, { minW: 16 }],
  ['mercadona', 'Mercadona Antón Martín', 'super', 40.4110, -3.6992, 30, 24, 5, { yard: 1 }],
  ['mercadona', 'Mercadona Bilbao', 'super', 40.4295, -3.7060, 40, 26, 6],
  ['mercadona', 'Mercadona Chamberí', 'super', 40.4420, -3.6990, 40, 26, 7],
  ['dia', 'Dia Ópera', 'super', 40.4190, -3.7085, 18, 18, 6], ['dia', 'Dia Chueca', 'super', 40.4245, -3.6990, 18, 18, 6], ['dia', 'Dia Lavapiés', 'super', 40.4070, -3.7030, 18, 18, 5], ['dia', 'Dia Cuatro Caminos', 'super', 40.4450, -3.7030, 18, 18, 7],
  ['carrefour', 'Carrefour Express Sevilla', 'super', 40.4175, -3.6990, 20, 18, 6], ['carrefour', 'Carrefour Express Goya', 'super', 40.4250, -3.6800, 20, 18, 7], ['carrefour', 'Carrefour Express Castellana', 'super', 40.4400, -3.6930, 22, 18, 9],
  ['armeria', 'Armería El Castizo', 'armeria', 40.4128, -3.7070, 18, 16, 5], ['armeria', 'Armería Salamanca', 'armeria', 40.4325, -3.6845, 18, 16, 7], ['armeria', 'Armería Tetuán', 'armeria', 40.4590, -3.6975, 18, 16, 6],
  ['ropa', 'Moda Castiza Preciados', 'ropa', 40.4182, -3.7062, 22, 18, 6], ['ropa', 'Moda Castiza Serrano', 'ropa', 40.4265, -3.6870, 24, 18, 7],
  ['pelu', 'Peluquería Malasaña', 'pelu', 40.4232, -3.7035, 14, 16, 5], ['pelu', 'Barbería Salamanca', 'pelu', 40.4310, -3.6815, 14, 16, 6], ['pelu', 'Peluquería Embajadores', 'pelu', 40.4095, -3.7045, 14, 16, 5],
  ['club', 'Club Neón', 'club', 40.4216, -3.6990, 24, 20, 5], ['club', 'Sala Malasaña', 'club', 40.4256, -3.7046, 22, 18, 5], ['club', 'Discoteca Castellana', 'club', 40.4472, -3.6912, 26, 20, 7],
  ['casino', 'Casino Gran Vía', 'casino', 40.4194, -3.6998, 30, 24, 8], ['casino', 'Casino Castellana', 'casino', 40.4412, -3.6912, 30, 24, 10],
  ['flor', 'Floristería Las Rosas', 'flor', 40.4161, -3.7082, 12, 14, 5], ['flor', 'Floristería del Retiro', 'flor', 40.4222, -3.6822, 12, 14, 6], ['flor', 'Flores de Chamberí', 'flor', 40.4342, -3.7052, 12, 14, 6], ['flor', 'Claveles de Lavapiés', 'flor', 40.4080, -3.7000, 12, 14, 5],
  ['regalos', 'Souvenirs Plaza Mayor', 'regalos', 40.4146, -3.7060, 14, 14, 4], ['regalos', 'Regalos El Oso', 'regalos', 40.4178, -3.7026, 14, 14, 5], ['regalos', 'Adornos Castizos', 'regalos', 40.4115, -3.6995, 14, 14, 5], ['regalos', 'Bazar Gran Vía', 'regalos', 40.4201, -3.7008, 14, 14, 8],
  ['bar', 'Bar Manolo', 'bar', 40.4160, -3.7058, 16, 16, 4], ['bar', 'Bar Casa Paco', 'bar', 40.4140, -3.6985, 16, 16, 5], ['bar', 'Bar La Castellana', 'bar', 40.4350, -3.6915, 16, 16, 8],
];
const BANKS = [[40.4172, -3.7012], [40.4195, -3.7000], [40.4215, -3.7070], [40.4140, -3.7050], [40.4262, -3.6890], [40.4330, -3.6880], [40.4300, -3.7140], [40.4105, -3.6950], [40.4390, -3.7000], [40.4520, -3.6912], [40.4055, -3.7060], [40.4240, -3.6780], [40.4122, -3.7060], [40.4183, -3.7080], [40.4235, -3.7010], [40.4270, -3.6990], [40.4200, -3.6870], [40.4290, -3.6810], [40.4350, -3.6850], [40.4420, -3.7040], [40.4470, -3.6930], [40.4560, -3.6905], [40.4080, -3.6950], [40.4250, -3.7120], [40.4330, -3.7090], [40.4400, -3.6780]];
const GAS_LIST = [[40.4150, -3.7190], [40.4395, -3.6735], [40.4050, -3.6815], [40.4470, -3.6990],
  [40.4306, -3.6880], [40.4560, -3.6895], [40.4230, -3.7150], [40.4000, -3.7020], [40.3960, -3.6850], [40.4280, -3.6700], [40.4170, -3.6680],
  [40.4100, -3.6620], [40.4420, -3.7110], [40.4500, -3.7050], [40.4350, -3.7200], [40.3900, -3.7150], [40.4080, -3.7300], [40.4600, -3.6780],
  [40.4380, -3.6560], [40.3990, -3.6700], [40.4640, -3.7000], [40.3850, -3.6950], [40.4460, -3.6600], [40.4200, -3.7330]];
let GAS_TEX = null;
function gasPriceTex() { if (GAS_TEX) return GAS_TEX; GAS_TEX = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#c8141a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('⛽', w / 2, 52); g.font = 'bold 17px Arial'; g.fillText('GASOLINERA', w / 2, 88); g.fillText('24 H', w / 2, 110);
  const rows = [['SP 95', '1,62'], ['SP 98', '1,78'], ['DIÉSEL', '1,55'], ['GLP', '0,99']]; rows.forEach((r, i) => { const y = 150 + i * 82; g.fillStyle = '#111'; g.fillRect(8, y, w - 16, 70); g.fillStyle = '#ddd'; g.font = 'bold 15px Arial'; g.fillText(r[0], w / 2, y + 20); g.fillStyle = '#ffb21a'; g.font = 'bold 32px monospace'; g.fillText(r[1], w / 2, y + 58); }); }); return GAS_TEX; }
function addShop(brand, name, type, p, floors) {
  const id = SHOPS.length;
  addBuilding(p.x, p.z, p.w, p.d, p.rot, floors, { shop: 1, col: brand === 'mercadona' ? 0xefefe8 : undefined, info: { shop: id } });
  storefront(p, brand, p.w);
  placeSign(p, brand, Math.min(p.w * .8, 14), Math.min(p.w * .8, 14) / 4.2, 4.1);
  const s = { id, brand, name, type, x: p.door[0], z: p.door[1], p, robbedT: -1e9, hp: 0 };
  SHOPS.push(s); DOORS.push({ kind: 'shop', shop: s, x: s.x, z: s.z, label: 'Entrar en ' + name });
  if (brand === 'pelu') { const [px, pz] = frontPt(p, p.w * .5 - 1, .3); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 1.4, 12), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#d11', '#fff', '#13a', '#fff'][i % 4]; g.save(); g.translate(0, i * 8 - 16); g.transform(1, .5, 0, 1, 0, 0); g.fillRect(0, 0, 64, 8); g.restore(); } }), emissive: 0x222222 })); pole.position.set(px, 2.6, pz); scene.add(pole); WFX.poles.push(pole); }
  return s;
}
function buildShopsAndPlaces() {
  for (const [brand, name, type, la, lo, w, d, fl, opt] of SHOP_LIST) {
    let p = placeAlongRoad(la, lo, w + (opt && opt.yard ? 24 : 0), d, opt || {});
    if (!p) continue;
    if (opt && opt.yard) {
      // dividir: tienda + patio de carga ("parte trasera")
      const ux = Math.cos(p.rot), uz = -Math.sin(p.rot), sp = { ...p, w, x: p.x - ux * 12, z: p.z - uz * 12 };
      sp.door = [p.door[0] - ux * 12, p.door[1] - uz * 12];
      const s = addShop(brand, name, type, sp, fl);
      const yx = p.x + ux * (w / 2), yz = p.z + uz * (w / 2), f = FR(yx, yz, p.rot), sgn = p.side > 0 ? -1 : 1;
      // muros del patio, muelle de carga, palés
      fb(LMB, 'concrete', f, 0, .05, 0, 25, .1, d); fb(LMB, 'concrete', f, 0, 1.6, -sgn * (d / 2 - .2), 25, 3.2, .4); bAdd(...f.w(0, -sgn * (d / 2 - .2)), 25, .4, p.rot, 3.2);
      fb(LMB, 'concrete', f, 12.3, 1.6, 0, .4, 3.2, d); bAdd(...f.w(12.3, 0), .4, d, p.rot, 3.2);
      fb(LMB, 'concrete', f, -8, .6, -sgn * (d / 2 - 3), 9, 1.2, 5); bAdd(...f.w(-8, -sgn * (d / 2 - 3)), 9, 5, p.rot, 1.2);
      fb(LMB, 'dark', f, -12.4, 2, -sgn * (d / 2 - 6), .2, 3.2, 3.2);
      for (let k = 0; k < 6; k++) { fb(LMB, 'wood', f, srnd(-4, 8), .15, -sgn * srnd(2, d / 2 - 2), 1.2, .15, 1, GEO.box, srnd(0, 3)); fb(LMB, 'wood', f, 5 + k * .3, .5, sgn * (k - 3), 1, .7, 1); }
      PLACES.mercaYard = { x: yx, z: yz, rot: p.rot, f, sgn, d, s, back: f.w(-9, -sgn * (d / 2 - 6)), truck: f.w(2, sgn * 2), truckH: p.heading + (p.side > 0 ? 0 : 0) };
      PLACES.merca = s;
    } else { const s = addShop(brand, name, type, p, fl); if (brand === 'primark') PLACES.primark = s; }
  }
  // gasolineras
  for (const [la, lo] of GAS_LIST) {
    const p = placeAlongRoad(la, lo, 40, 30, { minW: 14 }); if (!p) continue;
    const f = FR(p.x, p.z, p.rot), sgn = p.side > 0 ? -1 : 1;
    fb(LMB, 'concrete', f, 0, .06, 0, 40, .1, 30);
    for (const [a, b] of [[-12, -4], [12, -4], [-12, 6], [12, 6]]) { fb(LMB, 'white', f, a, 3, sgn * b, .5, 6, .5); bAdd(...f.w(a, sgn * b), .5, .5, p.rot, 6); }
    fb(LMB, 'white', f, 0, 6.3, sgn * 1, 32, .7, 16); bAdd(...f.w(0, sgn * 1), 32, 16, p.rot, .8, 5.9);
    const cs = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0xd4161c, emissive: 0xd4161c, emissiveIntensity: .25 })); const [cx, cz] = f.w(0, sgn * 1); cs.position.set(cx, 6.3, cz); cs.rotation.y = p.rot; cs.scale.set(32.2, .35, 16.2); scene.add(cs); WFX.neons.push(cs.material);
    for (const a of [-6, 6]) { fb(LMB, 'metal', f, a, .9, sgn * 1, 1, 1.8, .7); fb(LMB, 'red', f, a, 1.9, sgn * 1, 1.1, .3, .8); bAdd(...f.w(a, sgn * 1), 1, .7, p.rot, 1.8); }
    const sp = { ...p, w: 16, d: 10, x: f.w(0, sgn * 10)[0], z: f.w(0, sgn * 10)[1] }; sp.door = f.w(0, sgn * 4.6);
    const s = addShop('gas', 'Gasolinera 24H', 'gas', sp, 1);
    s.repair = f.w(0, sgn * 1);
    DOORS.push({ kind: 'repair', x: s.repair[0], z: s.repair[1], r: 9, label: 'Reparar vehículo (300 €)' });
    const tot = new THREE.Mesh(GEO.boxB, stdMat(0xd4161c, .5)); const [tx, tz] = f.w(-18, -sgn * 13); tot.position.set(tx, 0, tz); tot.scale.set(1.2, 7, .5); tot.rotation.y = p.rot; scene.add(tot);
    { const pm = new THREE.MeshBasicMaterial({ map: gasPriceTex() }); for (const sd of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 4.4), pm); pl.position.set(tx + Math.sin(p.rot) * sd * .26, 4.6, tz + Math.cos(p.rot) * sd * .26); pl.rotation.y = p.rot + (sd < 0 ? PI : 0); scene.add(pl); } }
  }
  // bancos con cajero
  BANKS.forEach(([la, lo], i) => {
    const p = placeAlongRoad(la, lo, 18, 16); if (!p) return;
    addBuilding(p.x, p.z, p.w, p.d, p.rot, 6 + (i % 3), { shop: 1 }); placeSign(p, 'banco', 9, 1.6, 4.2); storefront(p, 'banco', 18);
    const [ax, az] = frontPt(p, 4.5, .25); addATM(ax, az, Math.atan2(p.fx, p.fz));
  });
  // comisaría y hospitales
  for (const [k, la, lo, w, d, fl, brand] of [['comisaria', 40.4210, -3.7090, 26, 20, 5, 'policia'], ['hospital', 40.4405, -3.7190, 44, 30, 9, 'hospital'], ['hospital2', 40.4190, -3.6705, 60, 40, 8, 'hospital']]) {
    const p = placeAlongRoad(la, lo, w, d); if (!p) continue;
    addBuilding(p.x, p.z, p.w, p.d, p.rot, fl, { style: brand === 'hospital' ? 7 : 1, col: brand === 'hospital' ? 0xf0f0ec : 0xe2ddd2, shop: 0 });
    placeSign(p, brand, 10, 2, 6); PLACES[k] = { x: p.door[0], z: p.door[1], h: Math.atan2(-p.fx, -p.fz), curb: p.curb, ch: p.heading };
  }
  // casa de Francisco (lado sur de la Plaza de España)
  { const p = placeAlongRoad(40.4219, -3.7117, 22, 18, { minW: 12 });
    if (p) { addBuilding(p.x, p.z, p.w, p.d, p.rot, 7, { style: 0, col: 0xe1cfa6, fh: 3.5, shop: 0 }); storefront(p, 'casa', 4);
      const nm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .35), new THREE.MeshStandardMaterial({ map: textTex('Nº 7', { bg: '#1d3557', size: 70 }), roughness: .5 })); const [nx, nz] = frontPt(p, 1.8, .08); nm.position.set(nx, 2.7, nz); nm.rotation.y = Math.atan2(p.fx, p.fz); scene.add(nm);
      PLACES.house = { x: p.door[0], z: p.door[1], h: Math.atan2(p.fx, p.fz), p, curb: p.curb, ch: p.heading, e: p.e, t: p.t, side: p.side };
      DOORS.push({ kind: 'house', x: p.door[0], z: p.door[1], label: 'Entrar en casa' }); } }
  // garaje (misión 3)
  { const p = placeAlongRoad(40.4012, -3.6858, 30, 24, { minW: 14 });
    if (p) { const f = FR(p.x, p.z, p.rot), sgn = p.side > 0 ? -1 : 1, H = 6;
      const corr = new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7d8288' : '#9aa0a6'; g.fillRect(i * 8, 0, 8, h); } }), roughness: .6, metalness: .5 });
      const add = (lx, ly, lz, w, h, d) => { const m = new THREE.Mesh(GEO.box, corr); const [x, z] = f.w(lx, lz); m.position.set(x, ly, z); m.rotation.y = p.rot; m.scale.set(w, h, d); m.castShadow = m.receiveShadow = true; scene.add(m); };
      add(0, H / 2, -sgn * 11.8, 30, H, .4); bAdd(...f.w(0, -sgn * 11.8), 30, .4, p.rot, H);
      for (const s of [-1, 1]) { add(s * 14.8, H / 2, 0, .4, H, 24); bAdd(...f.w(s * 14.8, 0), .4, 24, p.rot, H); add(s * 10, H / 2, sgn * 11.8, 10, H, .4); bAdd(...f.w(s * 10, sgn * 11.8), 10, .4, p.rot, H); }
      add(0, H + .2, 0, 30.4, .4, 24.4); bAdd(...f.w(0, 0), 30, 24, p.rot, .5, H);
      add(0, H - .9, sgn * 11.8, 10, 1.8, .3);
      const fl = new THREE.Mesh(GEO.box, LM.concrete); const [gx, gz] = f.w(0, 0); fl.position.set(gx, .03, gz); fl.rotation.y = p.rot; fl.scale.set(29, .06, 23); scene.add(fl);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.2), new THREE.MeshStandardMaterial({ map: textTex('TALLER PACO', { bg: '#202020', col: '#ffcc00', size: 70 }), emissive: 0x333333 })); const [sx, sz] = f.w(0, sgn * 12.05); sg.position.set(sx, H - .3, sz); sg.rotation.y = Math.atan2(p.fx, p.fz); scene.add(sg);
      PLACES.garage = { x: gx, z: gz, rot: p.rot, inX: f.w(0, sgn * 2)[0], inZ: f.w(0, sgn * 2)[1], ent: f.w(0, sgn * 18), h: Math.atan2(-p.fx, -p.fz), f, sgn }; } }
  // callejón de Malasaña (misión 2)
  { const ne = nearestEdge(...LL(40.4262, -3.7058), e => e.type === 'mn');
    if (ne) { const e = ne.e, rx = -e.uz, rz = e.ux, rot = Math.atan2(-e.uz, e.ux);
      for (const side of [1, -1]) { const off = e.w / 2 + e.sw + 13, cx = ne.x + rx * side * off, cz = ne.z + rz * side * off;
        if (!rectFree(cx, cz, 7, 26, rot, v => v === M_FREE)) continue;
        fillRect(cx, cz, 7, 26, rot, M_RES);
        const f = FR(cx, cz, rot);
        for (const s of [-1, 1]) { fbld(f, s * 6.5, 0, 6, 26, 5, { style: 2, col: 0x9a5a40, shop: 0 }); }
        fbld(f, 0, side * 14.5, 13, 3, 5, { style: 2, col: 0x8f5038, shop: 0 });
        const gt = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#7a4a3a'; g.fillRect(0, 0, w, h); const cs = ['#ff3d6e', '#35e0ff', '#ffd23a', '#7dff5a']; for (let i = 0; i < 14; i++) { g.strokeStyle = cs[i % 4]; g.lineWidth = rnd(3, 9); g.beginPath(); g.moveTo(rnd(0, w), rnd(0, h)); g.bezierCurveTo(rnd(0, w), rnd(0, h), rnd(0, w), rnd(0, h), rnd(0, w), rnd(0, h)); g.stroke(); } g.font = '900 44px Arial'; g.fillStyle = '#fff'; g.fillText('MDRD', 40, 80); });
        for (const s of [-1, 1]) { const gm = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), new THREE.MeshStandardMaterial({ map: gt, roughness: .9 })); const [x, z] = f.w(s * 3.48, 0); gm.position.set(x, 1.9, z); gm.rotation.y = rot + s * -PI / 2; scene.add(gm); }
        for (const k of [0, 1]) { fb(LMB, 'green', f, -1.6 + k * 3, .7, side * (8 - k * 4), 1.8, 1.4, 1.2); bAdd(...f.w(-1.6 + k * 3, side * (8 - k * 4)), 1.8, 1.2, rot, 1.4); }
        PLACES.alley = { x: f.w(0, side * 10)[0], z: f.w(0, side * 10)[1], h: Math.atan2(-rx * side, -rz * side), mouth: f.w(0, -side * 12) };
        break; } } }
  // Lavapiés (Guillermo) y Castellana (Jeff)
  buildPrison();
  PLACES.lavapies = sidewalkPt(40.4088, -3.7009);
  PLACES.jeff = sidewalkPt(40.4325, -3.6912, e => e.name === 'Paseo de la Castellana');
  PLACES.joaquin = PLACES.primark ? { x: PLACES.primark.x, z: PLACES.primark.z } : sidewalkPt(40.4203, -3.7043);
}
// ---------------------------------------------------------------------
//  CÁRCEL (Misión 5)
// ---------------------------------------------------------------------
function buildPrison() {
  const L = lmMats(), [cx, cz] = LL(PRISON.lat, PRISON.lon), W = PRISON.W, D = PRISON.D, H = 4;
  fillRect(cx, cz, W + 30, D + 30, 0, M_RES);
  const f = FR(cx, cz, 0, hAt(cx, cz) - .05);
  const wall = (lx, lz, w, d, h, key = 'concrete', y0 = 0) => { fb(LMB, key, f, lx, y0 + h / 2, lz, w, h, d); const [x, z] = f.w(lx, lz); bAdd(x, z, w, d, 0, h, y0, null, f.base); };
  const bars = (a, b, z, h = H, solid = true) => { for (let x = a; x <= b; x += .22) fb(LMB, 'steel', f, x, h / 2, z, .05, h, .05); fb(LMB, 'steel', f, (a + b) / 2, h - .1, z, b - a, .08, .08); fb(LMB, 'steel', f, (a + b) / 2, 1.1, z, b - a, .06, .06); if (solid) { const [x, zz] = f.w((a + b) / 2, z); bAdd(x, zz, b - a, .2, 0, h, 0, null, f.base); } };
  // muro exterior y torres
  wall(0, -D / 2, W, 1, 7, 'paint'); wall(0, D / 2, W, 1, 7, 'paint'); wall(-W / 2, 0, 1, D, 7, 'paint'); wall(W / 2, 0, 1, D, 7, 'paint');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { wall(sx * W / 2, sz * D / 2, 5, 5, 12, 'granite'); fb(LMB, 'glass', f, sx * W / 2, 13, sz * D / 2, 4.6, 2, 4.6); fb(LMB, 'slate', f, sx * W / 2, 14.4, sz * D / 2, 5.6, .8, 5.6); }
  for (let x = -W / 2; x <= W / 2; x += 3) for (const z of [-D / 2, D / 2]) fb(LMB, 'steel', f, x, 7.4, z, .06, .8, .06);
  fb(LMB, 'dark', f, W / 2 + .1, 3, 0, .3, 6, 10);
  const sg = signMesh({ t: 'CENTRO PENITENCIARIO', bg: '#e8e8e2', fg: '#1b2a4a', acc: '#c81e2e', glow: '#8ab4ff' }, 16, 2.4); const [sx, sz] = f.w(0, -D / 2 - .6); sg.position.set(sx, 5, sz); sg.rotation.y = PI; scene.add(sg);
  // galería de celdas (x -40..40, z -50..-30)
  wall(0, -50, 80, .4, H); wall(-40, -40, .4, 20, H); wall(40, -40, .4, 20, H);
  wall(-5, -30, 70, .4, H); wall(37, -30, 6, .4, H);              // puerta al patio en x 30..34
  wall(-33, -40, 14, .3, H); wall(9, -40, 62, .3, H);             // puerta al comedor en x -26..-22
  wall(-10, -45, .3, 10, H);
  fb(LMB, 'concrete', f, 0, H + .15, -40, 80.6, .3, 20.6); { const [x, z] = f.w(0, -40); bAdd(x, z, 80.6, 20.6, 0, .4, H, null, f.base); }
  for (let x = -36; x <= 36; x += 6) fb(LMB, 'lampE', f, x, H - .04, -38, 1.6, .05, .4);
  for (let x = -36; x <= -12; x += 8) fb(LMB, 'lampE', f, x, H - .04, -45, 1.6, .05, .4);
  fb(LMB, 'granite', f, 0, .03, -40, 79.6, .06, 19.6);
  for (let k = 0; k <= 6; k++) wall(-36 + k * 5, -33, .25, 6, H);
  for (let k = 0; k < 6; k++) { const a = -36 + k * 5; bars(a + .15, a + 3.4, -36); fb(LMB, 'wood', f, a + 1.6, .3, -31.2, 2, .4, .9); fb(LMB, 'white', f, a + 1.6, .55, -31.2, 1.9, .12, .85); const [bx, bz] = f.w(a + 1.6, -31.2); bAdd(bx, bz, 2, .9, 0, .55, 0, null, f.base); if (k !== 2) bars(a + 1.8, a + 3.2, -29.75, 1.2, false); }
  // barrotes de la ventana de TU celda (se rompen)
  const bg = new THREE.Group(), [wx, wz] = f.w(-23.5, -29.7); bg.position.set(wx, 1.6, wz);
  for (let x = -.7; x <= .7; x += .17) { const r = new THREE.Mesh(GEO.box, L.steel); r.position.set(x, 0, 0); r.scale.set(.05, 1.2, .05); bg.add(r); }
  const fr = new THREE.Mesh(GEO.box, L.steel); fr.scale.set(1.5, .06, .06); fr.position.y = .6; bg.add(fr); const fr2 = fr.clone(); fr2.position.y = -.6; bg.add(fr2); scene.add(bg);
  // comedor
  for (const [x, z] of [[-32, -47], [-20, -47], [-32, -43], [-20, -43]]) { fb(LMB, 'steel', f, x, .75, z, 5, .08, 1.2); fb(LMB, 'steel', f, x, .4, z - .9, 5, .06, .35); fb(LMB, 'steel', f, x, .4, z + .9, 5, .06, .35); const [tx, tz] = f.w(x, z); bAdd(tx, tz, 5, 1.2, 0, .8, 0, null, f.base); }
  wall(-38.8, -45, 1.6, 7, 1.1, 'steel'); for (let k = 0; k < 6; k++) fb(LMB, 'metal', f, -38.4, 1.18, -47.5 + k, .5, .05, .7);
  // patio
  fb(LMB, 'dirt', f, 0, .04, 12, W - 2, .06, D / 2 + 23);
  fb(LMB, 'steel', f, 50, 1.6, 34, .2, 3.2, .2); fb(LMB, 'white', f, 50, 3.4, 33.6, 1.8, 1.1, .08); fb(LMB, 'red', f, 50, 3.05, 33.1, .5, .04, .5, new THREE.TorusGeometry(1, .08, 6, 16)); { const [x, z] = f.w(50, 34); bAdd(x, z, .3, .3, 0, 3.4, 0, null, f.base); }
  // mesa de merienda (aquí se cava el túnel)
  fb(LMB, 'wood', f, -60, .78, 20, 2.4, .08, 1); for (const s of [-1, 1]) { fb(LMB, 'wood', f, -60, .45, 20 + s * .75, 2.4, .06, .35); fb(LMB, 'wood', f, -60 + s * .9, .38, 20, .08, .76, 1.6); }
  { const [x, z] = f.w(-60, 20); bAdd(x, z, 2.4, 1, 0, .8, 0, null, f.base); }
  for (let k = 0; k < 4; k++) { fb(LMB, 'wood', f, -20 + k * 12, .45, 52, 2, .08, .45); }
  const P = PLACES.prison = { f, bars: bg,
    bed: f.w(-24.4, -32.2), cell: f.w(-23.5, -33.2), window: f.w(-23.5, -30.7), outWin: f.w(-23.5, -27.5), comedor: f.w(-26, -45), spoons: f.w(-37.4, -45),
    patio: f.w(10, -10), table: f.w(-60, 21.4), tunnel: f.w(-84, 20), car: [...f.w(-90, 6), PI],
    guards: [f.w(0, 20), f.w(40, 0), f.w(-40, 40), f.w(30, -38)], inmates: [f.w(10, 10), f.w(20, 30), f.w(-20, 15), f.w(30, 40), f.w(-10, 40)],
    lightA: [...f.w(0, -38)], lightB: [...f.w(-25, -45)] };
  P.lightA = [P.lightA[0], f.base + H - .6, P.lightA[1]]; P.lightB = [P.lightB[0], f.base + H - .6, P.lightB[1]];
}
function sidewalkPt(la, lo, filter) {
  const [x, z] = LL(la, lo), ne = nearestEdge(x, z, filter || (e => e.type !== 'hw' && e.type !== 'ring')); if (!ne) return { x, z, h: 0 };
  const e = ne.e, rx = -e.uz, rz = e.ux, s = ((x - ne.x) * rx + (z - ne.z) * rz) >= 0 ? 1 : -1, o = e.w / 2 + Math.max(1.5, e.sw * .6);
  return { x: ne.x + rx * s * o, z: ne.z + rz * s * o, h: Math.atan2(-rx * s, -rz * s), e, t: ne.t, side: s, curb: [ne.x + rx * s * (e.w / 2 - 1.3), ne.z + rz * s * (e.w / 2 - 1.3)], ch: Math.atan2(e.ux, e.uz) };
}
// ---------------------------------------------------------------------
//  cajeros automáticos
// ---------------------------------------------------------------------
function addATM(x, z, rot) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  const b = new MB(), mats = { body: stdMat(0x5a6470, .4, .6), dark: stdMat(0x15181c, .5), scr: new THREE.MeshStandardMaterial({ color: 0x1a4a8a, emissive: 0x2a7aff, emissiveIntensity: .7 }) };
  b.k('body').add(GEO.box, null, 0, .85, 0, 0, 0, 0, .9, 1.7, .6); b.k('dark').add(GEO.box, null, 0, 1.3, .31, -.3, 0, 0, .6, .4, .05); b.k('scr').add(GEO.box, null, 0, 1.32, .33, -.3, 0, 0, .45, .3, .03); b.k('dark').add(GEO.box, null, 0, .95, .34, 0, 0, 0, .5, .2, .08); b.k('dark').add(GEO.box, null, 0, .7, .32, 0, 0, 0, .4, .04, .05);
  const ms = b.meshes(mats, g); WFX.neons.push(mats.scr);
  const a = { x: x + Math.sin(rot) * .5, z: z + Math.cos(rot) * .5, ax: x, az: z, rot, hp: 80, broken: 0, g, ms, resetT: 0 };
  ATMS.push(a); bAdd(x, z, .9, .6, rot, 1.7);
  TARGETS.push({ kind: 'atm', atm: a, x, y: .85 + hAt(x, z), z, hw: .5, hh: .85, hd: .4 });
  DOORS.push({ kind: 'atm', atm: a, x: a.x, z: a.z, label: 'Usar cajero' });
}

// ---------------------------------------------------------------------
//  AEROPUERTO ADOLFO SUÁREZ MADRID-BARAJAS
// ---------------------------------------------------------------------
function buildAirport() {
  const A = AIRPORT, L = lmMats(), b = new GB();
  // plataforma, pistas, rodaduras
  const conc = new THREE.Mesh(new THREE.PlaneGeometry(420, 1300).rotateX(-PI / 2), stdMat(0x8a8984, .9, 0, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); conc.position.set(7210, .14, -6000); conc.receiveShadow = true; scene.add(conc);
  const rwT = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#2a2c2f'; g.fillRect(0, 0, w, h); g.fillStyle = '#eee'; for (let y = 0; y < h; y += 64) g.fillRect(30, y, 4, 34); g.fillRect(2, 0, 2, h); g.fillRect(60, 0, 2, h); });
  rwT.repeat.set(1, 12);
  for (const x of A.rwy) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(60, 2400).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: rwT, roughness: .9, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); r.position.set(x, .3, -6000); r.receiveShadow = true; scene.add(r);
    for (const zz of [-7190, -4810]) for (let k = -6; k <= 6; k++) if (k) b.add(GEO.box, 0xeeeeee, x + k * 4, .33, zz + (zz < -6000 ? 25 : -25), 0, 0, 0, 1.8, .02, 30);
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(26, 14).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: textTex(x < 8000 ? '36L' : '36R', { size: 100 }), transparent: true, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 })); nm.position.set(x, .36, -4880); nm.rotation.y = PI; scene.add(nm);
  }
  for (const zz of [-6900, -6000, -5100]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(1300, 26).rotateX(-PI / 2), stdMat(0x35373a, .9, 0, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); t.position.set(7400 + 400, .22, zz); scene.add(t); }
  // terminal T4 con cubierta ondulada
  const tx = A.term.x, z0 = A.term.z0, z1 = A.term.z1;
  addBuilding(tx, (z0 + z1) / 2, 90, z1 - z0, 0, 4, { style: 4, col: 0x9ab0c0, fh: 4.5, roof: 0, shop: 1 });
  const rg = new THREE.PlaneGeometry(120, z1 - z0 + 60, 12, 90).rotateX(-PI / 2), rp = rg.attributes.position;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), z = rp.getZ(i); rp.setY(i, 21 + Math.sin(z * .028) * 2.6 - (x / 60) ** 2 * 2); } rg.computeVertexNormals();
  const roof = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: .5, metalness: .3, side: THREE.DoubleSide })); roof.position.set(tx, 0, (z0 + z1) / 2); roof.castShadow = true; scene.add(roof);
  const cols = ['#f2c200', '#f29a00', '#e8401c', '#c81e52', '#8a2a8a', '#2a5ab0', '#1a9ad0', '#2ab070'];
  for (let k = 0; k < 16; k++) { const zz = z0 + 30 + k * (z1 - z0 - 60) / 15; for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.2, 20, 8), stdMat(new THREE.Color(cols[k % 8]).getHex(), .5)); c.position.set(tx + s * 52, 10, zz); scene.add(c); bAdd(tx + s * 52, zz, 1.4, 1.4, 0, 20); } }
  const tsg = signMesh({ t: 'MADRID-BARAJAS T4', bg: '#ffffff', fg: '#1b2a4a', acc: '#f2c200', glow: '#8ab4ff' }, 40, 6); tsg.position.set(tx - 46, 16, (z0 + z1) / 2); tsg.rotation.y = -PI / 2; scene.add(tsg);
  // fingers
  for (let k = 0; k < 6; k++) { const zz = z0 + 100 + k * 140; b.add(GEO.box, 0xd0d0cc, tx + 75, 5.5, zz, 0, 0, 0, 60, 3.4, 4); b.add(GEO.cyl, 0x888888, tx + 102, 2, zz, 0, 0, 0, .6, 4, .6); }
  // torre de control
  { const x = 7120, z = -6750; const t = new THREE.Mesh(new THREE.CylinderGeometry(4, 6, 72, 16).translate(0, 36, 0), L.white); t.position.set(x, 0, z); t.castShadow = true; scene.add(t); const cab = new THREE.Mesh(new THREE.CylinderGeometry(10, 8, 8, 16).translate(0, 76, 0), L.glass); cab.position.set(x, 0, z); scene.add(cab); const tp = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 1.5, 16).translate(0, 80.7, 0), L.white); tp.position.set(x, 0, z); scene.add(tp); ROUND_OBS.push({ x, z, r: 6.5 }); bAdd(x, z, 10, 10, 0, 82); }
  // hangares (aviación general)
  for (const [hx, hz] of [[7150, -5080], [7260, -5080]]) {
    const f = FR(hx, hz, 0), m = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 44, 20, 1, true, -PI / 2, PI).rotateZ(PI / 2).rotateY(PI / 2), stdMat(0xb8bcc2, .5, .6, { side: THREE.DoubleSide }));
    m.position.set(hx, 0, hz); m.scale.set(1, .6, 1); m.castShadow = true; scene.add(m);
    bAdd(hx - 23.5, hz, 1, 44, 0, 12); bAdd(hx + 23.5, hz, 1, 44, 0, 12); bAdd(hx, hz + 21.5, 48, 1, 0, 14); bAdd(hx, hz, 48, 44, 0, 2, 13);
  }
  // helipuertos
  PLACES.helipads = [[7060, -5200], [7100, -5260], [7060, -5320]];
  for (const [x, z] of PLACES.helipads) { const h = new THREE.Mesh(new THREE.CircleGeometry(10, 32).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: textTex('H', { bg: '#30343a', col: '#ffffff', size: 110, w: 128, h: 128, draw: (g, w, hh) => { g.strokeStyle = '#ffcc00'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.stroke(); } }), roughness: .8 })); h.position.set(x, .2, z); scene.add(h); }
  // luces de pista
  const lm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0b0, emissiveIntensity: 1 }); WFX.neons.push(lm);
  const pts = []; for (const x of A.rwy) for (let zz = -7190; zz <= -4810; zz += 60) for (const s of [-1, 1]) pts.push([x + s * 31, zz]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.4, .3, .4), lm, pts.length), o = new THREE.Object3D(); pts.forEach((p, i) => { o.position.set(p[0], .15, p[1]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); scene.add(im);
  // valla
  for (const [x0, z0b, x1, z1b] of [[A.x0, A.z0, A.x1, A.z0], [A.x1, A.z0, A.x1, A.z1], [A.x0, A.z1, 6840, A.z1], [6920, A.z1, A.x1, A.z1]]) { const L2 = hyp(x1 - x0, z1b - z0b); b.add(GEO.box, 0x6d7278, (x0 + x1) / 2, 1.2, (z0b + z1b) / 2, 0, Math.atan2(-(z1b - z0b), x1 - x0), 0, L2, 2.4, .08); bAdd((x0 + x1) / 2, (z0b + z1b) / 2, L2, .3, Math.atan2(-(z1b - z0b), x1 - x0), 2.4); }
  const mm = new THREE.Mesh(b.build(), VCMAT); mm.receiveShadow = true; mm.castShadow = true; scene.add(mm);
  PLACES.airport = { x: 7100, z: -5600 };
}

// ---------------------------------------------------------------------
//  INTERIORES
// ---------------------------------------------------------------------
const IN_BASE = { x: -40000, z: 40000 };
const INT_LIGHTS = [];
function initInteriorLights() { for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xfff2dd, 0, 40, 1.6); scene.add(l); INT_LIGHTS.push(l); } }
function buildInteriors() {
  const types = ['super', 'armeria', 'ropa', 'pelu', 'gas', 'bar', 'house', 'club', 'casino', 'flor', 'regalos', 'piso'];
  types.forEach((t, i) => INTERIORS[t] = makeInterior(t, IN_BASE.x + i * 120, IN_BASE.z));
}
function makeInterior(type, ox, oz) {
  const DIM = { super: [26, 18], armeria: [14, 11], ropa: [22, 15], pelu: [12, 10], gas: [13, 10], bar: [16, 11], house: [14, 11], club: [22, 18], casino: [26, 20], flor: [11, 9], regalos: [13, 10], piso: [13, 10] }[type];
  const [W, D] = DIM, H = type === 'super' ? 4.2 : type === 'club' || type === 'casino' ? 5 : 3.3, grp = new THREE.Group(); grp.position.set(ox, 0, oz); scene.add(grp);
  const I = { type, ox, oz, W, D, H, grp, boxes: [], props: {}, shelves: [] };
  const mb = new MB();
  const wallC = { super: 0xf2f2ee, armeria: 0x4a3a2e, ropa: 0xf4f0ea, pelu: 0xe9e2d8, gas: 0xf0f0f0, bar: 0xb08a5e, house: 0xd8cbb0, club: 0x141018, casino: 0x3a1418, flor: 0xf2f6ee, regalos: 0xf4e4c8, piso: 0xefe9de }[type];
  const floorT = canvasTex(256, 256, (g, w, h) => { const c1 = type === 'club' ? '#18161e' : type === 'casino' ? '#5a1820' : type === 'bar' ? '#6a4a30' : type === 'house' || type === 'piso' ? '#8a6a48' : type === 'armeria' ? '#3a3a3a' : '#d8d4cc', c2 = type === 'club' ? '#0e0c12' : type === 'casino' ? '#4a121a' : type === 'bar' || type === 'house' ? '#5a3c26' : type === 'armeria' ? '#2a2a2a' : '#c2bdb2'; const wood = type === 'house' || type === 'bar'; for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { g.fillStyle = wood ? (hash2(i * 7, j) > .5 ? c1 : c2) : ((i + (j >> 1)) % 2 ? c1 : c2); g.fillRect(i * 32 + (wood && j % 2 ? 16 : 0), j * 16, 32, 16); } g.strokeStyle = 'rgba(0,0,0,.25)'; for (let j = 0; j <= 16; j++) { g.beginPath(); g.moveTo(0, j * 16); g.lineTo(w, j * 16); g.stroke(); } }, [W / 4, D / 4]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: floorT, roughness: .5, metalness: .05 })); floor.receiveShadow = true; grp.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(PI / 2), stdMat(type === 'club' ? 0x101014 : type === 'casino' ? 0x2a1a10 : 0xf4f4f0, .9)); ceil.position.y = H; grp.add(ceil);
  const wall = stdMat(wallC, .85);
  const box = (x, y, z, w, h, d, key = 'wall', col = null) => { mb.k(key).add(GEO.box, null, x, y, z, 0, 0, 0, w, h, d); if (col !== false) I.boxes.push({ x: ox + x, z: oz + z, hw: w / 2, hd: d / 2, y0: y - h / 2, y1: y + h / 2 }); };
  box(0, H / 2, -D / 2 - .1, W, H, .2); box(-W / 2 - .1, H / 2, 0, .2, H, D); box(W / 2 + .1, H / 2, 0, .2, H, D);
  box(-W / 4 - .7, H / 2, D / 2 + .1, W / 2 - 1.4, H, .2); box(W / 4 + .7, H / 2, D / 2 + .1, W / 2 - 1.4, H, .2); box(0, H - .4, D / 2 + .1, 2.8, .8, .2, 'wall', false);
  mb.k('glass').add(GEO.box, null, 0, 1.3, D / 2 + .1, 0, 0, 0, 2.6, 2.6, .05);
  // luces de techo
  if (type !== 'club') for (let x = -W / 2 + 3; x < W / 2 - 1; x += 4) for (let z = -D / 2 + 3; z < D / 2 - 1; z += 4) mb.k('lamp').add(GEO.box, null, x, H - .03, z, 0, 0, 0, 1.6, .05, .5);
  const mats = { wall, glass: lmMats().glassT, lamp: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e0, emissiveIntensity: 1.2 }), wood: stdMat(0x7a5434, .7), metal: stdMat(0xb4b8be, .35, .8), dark: stdMat(0x24262a, .6), red: stdMat(0xc81e2e, .6), green: stdMat(0x1d8a3c, .6), white: stdMat(0xf6f6f2, .5), orange: stdMat(0xf08a1c, .6), gold: stdMat(0xd8a93e, .3, .9), fridge: new THREE.MeshStandardMaterial({ color: 0xcfe8ff, emissive: 0xb8dcff, emissiveIntensity: .6, roughness: .1, transparent: true, opacity: .7 }), mirror: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0, metalness: 1 }), vc: VCMAT, fabric: stdMat(0x40506a, .95), skin: stdMat(0xc69276, .7) };
  I.exit = { x: ox, z: oz + D / 2 - 1.2 }; I.spawn = { x: ox, z: oz + D / 2 - 2, h: PI };
  const pv = new GB(); // productos (color por vértice)
  const counter = (x, z, w = 3, d = .8, rot = 0) => { box(x, .55, z, w, 1.1, d, 'wood'); I.boxes[I.boxes.length - 1].reg = 1; mb.k('dark').add(GEO.box, null, x, 1.12, z, 0, 0, 0, w + .05, .04, d + .05); I.counter = { x: ox + x, z: oz + z }; I.clerk = { x: ox + x, z: oz + z - 1, h: 0 };
    const rx = x + w * .3, rz = z; mb.k('dark').add(GEO.box, null, rx, 1.5, rz - .1, -.3, 0, 0, .35, .25, .04);
    I.register = { x: ox + rx, y: 1.25, z: oz + rz, hw: .3, hh: .2, hd: .25 }; };
  if (type === 'super' || type === 'gas') {
    counter(type === 'super' ? W / 2 - 4 : 3, D / 2 - 3.5, 3.4);
    const rows = type === 'super' ? [-8, -4, 0, 4] : [-3];
    for (const rx of rows) { for (const sgn of [-1, 1]) { box(rx + sgn * .3, 1, -1, .6, 2, D - 9, 'metal'); I.shelves.push([rx + sgn * .55, -1, D - 9]); }
      for (let lv = 0; lv < 4; lv++) for (let k = 0; k < (D - 9) / .5; k++) for (const sgn of [-1, 1]) { const c = new THREE.Color().setHSL(Math.random(), .6 + Math.random() * .3, .35 + Math.random() * .3); pv.add(GEO.box, c.getHex(), rx + sgn * .72, .4 + lv * .48, -1 - (D - 9) / 2 + .25 + k * .5, 0, 0, 0, .22, rnd(.22, .38), .4); } }
    for (let x = -W / 2 + 1.5; x < W / 2 - 6; x += 1.6) { box(x, 1.1, -D / 2 + .55, 1.5, 2.2, 1, 'fridge'); for (let lv = 0; lv < 4; lv++) for (let k = 0; k < 4; k++) pv.add(GEO.cylL, [0x2a7aff, 0xff3030, 0x30c050, 0xffd030][k], x - .55 + k * .36, .45 + lv * .45, -D / 2 + .5, 0, 0, 0, .06, .28, .06); }
    if (type === 'super') { for (let k = 0; k < 4; k++) { box(-W / 2 + 2, .45, D / 2 - 3 - k * 2, 1.6, .9, 1.4, 'wood'); for (let n = 0; n < 18; n++) pv.add(GEO.sphL, [0xff5a1a, 0xf2d21a, 0x7ab828, 0xc81e2e][k], -W / 2 + 2 + rnd(-.6, .6), .98, D / 2 - 3 - k * 2 + rnd(-.5, .5), 0, 0, 0, .09, .09, .09); }
      for (let x = -W / 2; x < W / 2; x += 4) { mb.k('green').add(GEO.box, null, x + 2, H - .5, -D / 2 + .02, 0, 0, 0, 4, .4, .02); mb.k('orange').add(GEO.box, null, x + 2, H - .2, -D / 2 + .02, 0, 0, 0, 4, .2, .02); } }
  }
  if (type === 'armeria') {
    counter(0, -1.5, 6, .9); I.clerk = { x: ox, z: oz - 2.6, h: 0 };
    for (let x = -W / 2 + 1; x < W / 2 - .5; x += 1.4) mb.k('wood').add(GEO.box, null, x, 1.7, -D / 2 + .1, 0, 0, 0, 1.2, 2.2, .1);
    I.gunRack = true;
    mb.k('glass').add(GEO.box, null, 0, 1.25, -1.5, 0, 0, 0, 5.8, .3, .8);
    box(-W / 2 + .5, .5, 1, 1, 1, 4, 'dark'); box(W / 2 - .5, .5, 1, 1, 1, 4, 'dark');
    I.menuPt = { x: ox, z: oz - .6 };
  }
  if (type === 'ropa') {
    counter(W / 2 - 3, -D / 2 + 3, 3);
    for (let x = -W / 2 + 3; x < W / 2 - 5; x += 3.2) for (const z of [-2, 2.5]) { mb.k('metal').add(GEO.box, null, x, 1.5, z, 0, 0, 0, 2.4, .04, .04); for (const s of [-1, 1]) mb.k('metal').add(GEO.box, null, x + s * 1.2, .75, z, 0, 0, 0, .04, 1.5, .04); for (let k = 0; k < 9; k++) { const c = new THREE.Color().setHSL(Math.random(), .5, .3 + Math.random() * .4); pv.add(GEO.box, c.getHex(), x - 1.05 + k * .26, 1.05, z, 0, 0, 0, .05, .85, .5); } I.boxes.push({ x: ox + x, z: oz + z, hw: 1.25, hd: .35, y0: 0, y1: 1.6 }); }
    mb.k('mirror').add(GEO.box, null, -W / 2 + .08, 1.4, -D / 2 + 3, 0, 0, 0, .05, 2.4, 1.6);
    I.mirror = { x: ox - W / 2 + 1.2, z: oz - D / 2 + 3 };
    box(-W / 2 + 1.6, 1.2, -D / 2 + 6.5, 2.2, 2.4, .1, 'dark');
  }
  if (type === 'pelu') {
    counter(W / 2 - 2.4, D / 2 - 3, 2.2);
    for (const x of [-3, 0]) { mb.k('dark').add(GEO.box, null, x, .5, -D / 2 + 2, 0, 0, 0, .7, .5, .7); mb.k('red').add(GEO.box, null, x, .9, -D / 2 + 1.8, 0, 0, 0, .7, .6, .15); mb.k('metal').add(GEO.cyl, null, x, .25, -D / 2 + 2, 0, 0, 0, .25, .5, .25); mb.k('mirror').add(GEO.box, null, x, 1.7, -D / 2 + .08, 0, 0, 0, 1.2, 1.4, .04); mb.k('white').add(GEO.box, null, x, .9, -D / 2 + .3, 0, 0, 0, 1, .2, .5); }
    I.mirror = { x: ox - 3, z: oz - D / 2 + 2.8 };
    for (let k = 0; k < 4; k++) mb.k('dark').add(GEO.box, null, W / 2 - .5, .45, -2 + k * .8, 0, 0, 0, .5, .45, .6);
  }
  if (type === 'bar') {
    box(-1, .55, -D / 2 + 2.4, W - 5, 1.1, .7, 'wood'); I.boxes[I.boxes.length - 1].reg = 1; mb.k('dark').add(GEO.box, null, -1, 1.12, -D / 2 + 2.4, 0, 0, 0, W - 4.9, .06, .78);
    I.counter = { x: ox - 1, z: oz - D / 2 + 2.4 }; I.clerk = { x: ox - 1, z: oz - D / 2 + 1.3, h: 0 };
    I.register = { x: ox + W / 2 - 4.5, y: 1.25, z: oz - D / 2 + 2.4, hw: .3, hh: .2, hd: .25 };
    for (let x = -W / 2 + 1; x < W / 2 - 2; x += .3) pv.add(GEO.cylL, pick([0x2a6a2a, 0x6a2a10, 0xd8d0a0, 0x1a1a1a]), x, 1.75 + (ri(2) ? .5 : 0), -D / 2 + .25, 0, 0, 0, .05, .3, .05);
    mb.k('wood').add(GEO.box, null, -1, 1.6, -D / 2 + .2, 0, 0, 0, W - 3, .04, .3); mb.k('wood').add(GEO.box, null, -1, 2.1, -D / 2 + .2, 0, 0, 0, W - 3, .04, .3);
    for (let k = 0; k < 5; k++) { pv.add(GEO.sph, 0x8a2a1a, -W / 2 + 2 + k * 1.4, 2.6, -D / 2 + 1.6, 0, 0, 0, .14, .38, .12); } // jamones
    for (const x of [-4, 0, 4]) { mb.k('wood').add(GEO.cyl, null, x, .75, 2.5, 0, 0, 0, .6, .05, .6); mb.k('metal').add(GEO.cylL, null, x, .37, 2.5, 0, 0, 0, .05, .75, .05); for (const s of [-1, 1]) mb.k('wood').add(GEO.box, null, x + s * .9, .45, 2.5, 0, 0, 0, .4, .05, .4); I.boxes.push({ x: ox + x, z: oz + 2.5, hw: .6, hd: .6, y0: 0, y1: .8 }); }
    for (let x = -4; x <= 3; x += 1.3) { mb.k('metal').add(GEO.cylL, null, x, .4, -D / 2 + 3.3, 0, 0, 0, .04, .8, .04); mb.k('red').add(GEO.cyl, null, x, .82, -D / 2 + 3.3, 0, 0, 0, .2, .06, .2); }
    mb.k('dark').add(GEO.box, null, W / 2 - .1, 2.2, 0, 0, 0, 0, .06, 1, 1.7);
    I.menuPt = { x: ox - 1, z: oz - D / 2 + 3.4 };
  }
  if (type === 'club') {
    // pista de baile con baldosas de colores, barra, cabina del DJ y altavoces
    I.dance = []; const dm = [];
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const m = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x111111, emissive: new THREE.Color().setHSL((i * 3 + j * 5) * .07 % 1, 1, .5), emissiveIntensity: 1 })); m.position.set(i * 1.3, .03, j * 1.3 + 1); m.scale.set(1.25, .06, 1.25); grp.add(m); dm.push(m); }
    I.danceTiles = dm;
    box(-W / 2 + 1.2, .55, 0, 1, 1.1, 10, 'wood'); I.boxes[I.boxes.length - 1].reg = 1; I.counter = { x: ox - W / 2 + 1.2, z: oz }; I.clerk = { x: ox - W / 2 + .4, z: oz, h: PI / 2 }; I.menuPt = { x: ox - W / 2 + 2.6, z: oz };
    I.register = { x: ox - W / 2 + 1.2, y: 1.25, z: oz + 3, hw: .3, hh: .2, hd: .25 };
    box(0, .7, -D / 2 + 1.5, 4, 1.4, 1.4, 'dark'); for (const s of [-1, 1]) box(s * 4.5, 1.2, -D / 2 + 1, 1.4, 2.4, 1.2, 'dark');
    for (let x = -W / 2 + 2; x < W / 2 - 1; x += 1.4) pv.add(GEO.cylL, pick([0x2a6a2a, 0x6a2a10, 0xd8d0a0, 0x1a1a1a, 0x3a6aa0]), -W / 2 + .25, 1.7 + (ri(2) ? .45 : 0), x - W / 2 + D / 2 - 2, 0, 0, 0, .05, .3, .05);
    I.lights = new THREE.PointLight(0xff3df0, 0, 18, 1.5); I.lights.position.set(0, H - .5, 1); grp.add(I.lights);
  }
  if (type === 'casino') {
    // tragaperras, mesas de ruleta y caja (atracable)
    I.slots = [];
    for (let k = 0; k < 8; k++) { const x = -W / 2 + 1.5 + k * 1.6, z = -D / 2 + .8; box(x, .9, z, 1.1, 1.8, .9, 'dark'); const sc = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x111111, emissive: new THREE.Color().setHSL(k * .13 % 1, .9, .5), emissiveIntensity: 1.4 })); sc.position.set(x, 1.3, z + .46); sc.scale.set(.8, .5, .02); grp.add(sc); I.slots.push(sc); }
    for (const [x, z] of [[-5, 1], [3, 1], [-5, 6], [3, 6]]) { box(x, .45, z, 3.6, .9, 2, 'green'); mb.k('wood').add(GEO.box, null, x, .92, z, 0, 0, 0, 3.8, .05, 2.2); mb.k('gold').add(GEO.cyl, null, x - 1.1, .99, z, 0, 0, 0, .6, .08, .6); mb.k('red').add(GEO.cyl, null, x - 1.1, 1.02, z, 0, 0, 0, .45, .04, .45); }
    counter(W / 2 - 2.5, D / 2 - 4, 3.6); I.menuPt = { x: ox, z: oz + 3.5 };
    for (let x = -W / 2 + 2; x < W / 2; x += 4) mb.k('gold').add(GEO.box, null, x, H - .2, 0, 0, 0, 0, .1, .1, D);
  }
  if (type === 'flor') {
    counter(W / 2 - 2, -D / 2 + 2.2, 2.6);
    for (let k = 0; k < 14; k++) { const x = -W / 2 + 1 + (k % 7) * 1.25, z = k < 7 ? -D / 2 + .7 : 1.5; mb.k('dark').add(GEO.cyl, null, x, .3, z, 0, 0, 0, .3, .6, .3); const c = pick([0xe8457a, 0xffd400, 0xff6a2a, 0xf4f4f4, 0xb03aa0, 0xc81e2e]); for (let n = 0; n < 9; n++) { pv.add(GEO.cylL, 0x2f7d3a, x + rnd(-.15, .15), .9, z + rnd(-.15, .15), 0, 0, 0, .012, .6, .012); pv.add(GEO.sphL, c, x + rnd(-.2, .2), 1.25 + rnd(0, .15), z + rnd(-.2, .2), 0, 0, 0, .07, .06, .07); } }
  }
  if (type === 'regalos') {
    counter(W / 2 - 2.2, D / 2 - 3, 2.6);
    for (const z of [-D / 2 + .5, -1]) { box(-1, 1, z, W - 4, 2, .5, 'wood'); for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 14; k++) { const x = -1 - (W - 4) / 2 + .3 + k * (W - 4.6) / 13, kind = (k + lv) % 4; if (kind === 0) pv.add(GEO.box, 0x111111, x, .55 + lv * .55, z + .3, 0, 0, 0, .22, .16, .08); else if (kind === 1) pv.add(GEO.cone, 0xc81e2e, x, .6 + lv * .55, z + .3, 0, 0, 0, .1, .26, .1); else if (kind === 2) pv.add(GEO.box, 0xffd400, x, .52 + lv * .55, z + .3, 0, 0, 0, .18, .12, .02); else pv.add(GEO.sphL, 0x8a5a2a, x, .55 + lv * .55, z + .3, 0, 0, 0, .09, .1, .07); } }
  }
  if (type === 'house') {
    box(-W / 2 + 1.6, .3, -D / 2 + 1.3, 2, .6, 2.4, 'fabric'); mb.k('white').add(GEO.box, null, -W / 2 + 1.6, .62, -D / 2 + 1.3, 0, 0, 0, 1.9, .08, 2.3); mb.k('white').add(GEO.box, null, -W / 2 + 1.6, .72, -D / 2 + .4, 0, 0, 0, 1.2, .14, .4); mb.k('wood').add(GEO.box, null, -W / 2 + 1.6, .7, -D / 2 + .06, 0, 0, 0, 2, 1.4, .1);
    I.bed = { x: ox - W / 2 + 1.6, z: oz - D / 2 + 1.3, y: .7 };
    box(2, .4, -1, 2.6, .8, .9, 'fabric'); mb.k('fabric').add(GEO.box, null, 2, .75, -1.4, 0, 0, 0, 2.6, .7, .2);
    mb.k('dark').add(GEO.box, null, 2, 1.3, -D / 2 + .15, 0, 0, 0, 1.6, .9, .06); box(2, .3, -D / 2 + .4, 2, .6, .5, 'wood');
    box(W / 2 - .5, .5, 1, 1, 1, 4, 'white'); mb.k('dark').add(GEO.box, null, W / 2 - .5, 1.02, 1, 0, 0, 0, 1, .04, 4); mb.k('metal').add(GEO.box, null, W / 2 - .3, 1.9, 1, 0, 0, 0, .6, .7, 2);
    box(-1.5, .38, 2, 1.4, .76, .9, 'wood');
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ map: canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7ab4e8'); gr.addColorStop(1, '#d8e8f4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#c9b89a'; for (let i = 0; i < 9; i++) g.fillRect(i * 30, rnd(40, 80), 26, h); g.fillStyle = '#eee'; g.fillRect(0, 0, w, 6); g.fillRect(w / 2 - 3, 0, 6, h); }), emissive: 0xffffff, emissiveIntensity: .5 })); win.position.set(-W / 2 + .12, 1.7, 1); win.rotation.y = PI / 2; grp.add(win);
    I.window = win;
  }
  if (!pv.empty) { const m = new THREE.Mesh(pv.build(), VCMAT); m.castShadow = false; grp.add(m); }
  mb.meshes(mats, grp, false);
  // convertir cajas a coordenadas de mundo (ya hecho) y referencia de la caja registradora
  if (I.register) { I.regMesh = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: .4, metalness: .5 })); I.regMesh.position.set(I.register.x - ox, 1.25, I.register.z - oz); I.regMesh.scale.set(.46, .23, .41); grp.add(I.regMesh); }
  grp.visible = false;
  return I;
}
function updateWorldFX(dt) {
  if (G.inside) { const I = G.inside.I;
    if (I.danceTiles) { const t = G.T; I.danceTiles.forEach((m, i) => { m.material.emissive.setHSL((t * .25 + i * .137) % 1, 1, .5); m.material.emissiveIntensity = (Math.sin(t * 8 + i) > 0 ? 1.6 : .4); }); I.lights.intensity = 2.5; I.lights.color.setHSL((t * .3) % 1, 1, .55); }
    if (I.slots) I.slots.forEach((m, i) => m.material.emissiveIntensity = 1 + Math.sin(G.T * 6 + i * 2) * .6);
  }
  for (const p of WFX.poles) p.rotation.y += dt * 2;
  const n = SKY.night;
  for (const m of WFX.neons) m.emissiveIntensity = m.userData.base == null ? (m.userData.base = m.emissiveIntensity) * (1 + n * 6) : m.userData.base * (1 + n * 6);
  for (const f of WFX.flags) {
    if (f.mesh && hyp(f.mesh.position.x - cam.position.x, f.mesh.position.z - cam.position.z) < 500) { const P = f.mesh.geometry.attributes.position, B = f.base, t = G.T; for (let i = 0; i < P.count; i++) { const x = B[i * 3] + 10.5; P.setZ(i, Math.sin(x * .35 - t * 3) * x * .07 + Math.sin(B[i * 3 + 1] * .3 + t * 2) * .2); } P.needsUpdate = true; }
    if (f.jet) f.jet.scale.y = 1 + Math.sin(G.T * 7 + f.b) * .05;
  }
}
