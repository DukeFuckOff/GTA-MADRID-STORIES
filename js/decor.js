// =====================================================================
//  decor.js — interiores más realistas: estanterías llenas de producto
//  (textura de envases), carteles de pasillo, cintas de caja, carritos,
//  armas expuestas en panel, munición, maniquíes vestidos, pilas de ropa,
//  grifos de cerveza, pizarra con el menú, tele con el fútbol, carteles
// =====================================================================
function productTex(kind) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#e8e8e4'; g.fillRect(0, 0, w, h);
    const rows = 4, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      g.fillStyle = '#c9ccd0'; g.fillRect(0, r * rh + rh - 6, w, 6); g.fillStyle = '#f2d21a'; for (let x = 8; x < w; x += 46) g.fillRect(x, r * rh + rh - 6, 16, 5); // precios
      let x = 2; while (x < w) {
        const typ = kind === 'bottles' ? 2 : ri(4), cw = typ === 2 ? rnd(10, 16) : typ === 1 ? rnd(14, 20) : rnd(18, 34), ch = typ === 2 ? rnd(rh * .6, rh * .85) : rnd(rh * .45, rh * .82), y = r * rh + rh - 6 - ch;
        const hue = ri(360), col = `hsl(${hue},${rnd(45, 85) | 0}%,${rnd(35, 60) | 0}%)`, n = 1 + ri(3);
        for (let k = 0; k < n && x < w; k++) {
          if (typ === 2) { g.fillStyle = col; g.fillRect(x + cw * .3, y, cw * .4, ch * .2); g.fillRect(x, y + ch * .2, cw, ch * .8); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x, y + ch * .5, cw, ch * .22); }
          else if (typ === 1) { g.fillStyle = col; g.fillRect(x, y, cw, ch); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, y, 3, ch); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, cw, 3); }
          else { g.fillStyle = col; g.fillRect(x, y, cw, ch); g.fillStyle = `hsl(${(hue + 180) % 360},70%,92%)`; g.fillRect(x + 2, y + ch * .25, cw - 4, ch * .3); g.fillStyle = `hsl(${hue},80%,25%)`; g.fillRect(x + 4, y + ch * .3, cw - 8, ch * .08); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + cw - 3, y, 3, ch); }
          x += cw + 1;
        }
        x += rnd(1, 4);
      }
    }
  });
}
function signTex(txt, bg, fg = '#fff', w = 1024, h = 128, size = 0) { size = size || Math.min(72, 1700 / Math.max(6, txt.length)); return textTex(txt, { bg, col: fg, size, w, h, font: '"Rajdhani", Arial, sans-serif', weight: 800 }); }
function decorInterior(type, I) {
  const g = I.grp, W = I.W, D = I.D, H = I.H, add = (geo, mat, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const plane = new THREE.PlaneGeometry(1, 1), box = GEO.box, chrome = stdMat(0xc8ccd0, .25, .9), dark = stdMat(0x24262a, .6);
  if (type === 'super' || type === 'gas') {
    const pt = [productTex(), productTex(), productTex('bottles')];
    const len = D - 9;
    for (const rx of type === 'super' ? [-8, -4, 0, 4] : [-3]) for (const sgn of [-1, 1]) { const m = new THREE.MeshStandardMaterial({ map: pt[ri(3)].clone(), roughness: .6 }); m.map.needsUpdate = true; m.map.repeat.set(len / 3.2, 1);
      const p = add(plane, m, rx + sgn * .62, 1, -1, sgn > 0 ? PI / 2 : -PI / 2, len, 1.95, 1); p.castShadow = false; }
    if (type === 'super') {
      const names = ['BEBIDAS', 'LÁCTEOS', 'DROGUERÍA', 'DESAYUNO', 'CONSERVAS'];
      [-8, -4, 0, 4].forEach((x, i) => { const s = add(plane, new THREE.MeshStandardMaterial({ map: signTex(names[i], '#1d8a3c'), side: THREE.DoubleSide, emissive: 0x0a2a10 }), x, H - .9, -1, 0, 2.4, .6, 1); s.castShadow = false; add(new THREE.CylinderGeometry(.01, .01, .6), chrome, x, H - .3, -1); });
      // cinta de caja y carritos
      const cx = W / 2 - 4, cz = D / 2 - 3.5; add(box, dark, cx - 2.6, .9, cz, 0, 2.2, .06, .5); add(box, chrome, cx - 2.6, .45, cz, 0, 2.2, .9, .45);
      for (let k = 0; k < 4; k++) { const c = new THREE.Group(); c.position.set(-W / 2 + 2 + k * .35, 0, D / 2 - 1.2); g.add(c); const wm = new THREE.MeshStandardMaterial({ color: 0xc81e2e, wireframe: true }); const b = new THREE.Mesh(new THREE.BoxGeometry(.55, .45, .9, 3, 3, 4), wm); b.position.y = .75; c.add(b); for (const [x, z] of [[-.22, -.35], [.22, -.35], [-.22, .35], [.22, .35]]) { const w = new THREE.Mesh(GEO.sphL, dark); w.scale.setScalar(.06); w.position.set(x, .06, z); c.add(w); } }
      add(plane, new THREE.MeshStandardMaterial({ map: signTex('OFERTA · 2ª UNIDAD -50%', '#f2d21a', '#c81e2e') }), -W / 2 + .03, 2.4, 0, PI / 2, 4, 1, 1);
    }
  }
  if (type === 'armeria') {
    // panel perforado con armas reales colgadas
    const peg = add(plane, new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#6a5a48'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3026'; for (let y = 4; y < h; y += 8) for (let x = 4; x < w; x += 8) { c.beginPath(); c.arc(x, y, 1.4, 0, TAU); c.fill(); } }, [6, 2]) }), 0, 1.8, -D / 2 + .22, 0, W - 1, 2.4, 1); peg.castShadow = false;
    const ids = ['ak', 'm4', 'shotgun', 'spas', 'mp5', 'smg', 'sniper', 'lmg', 'sawnoff'];
    ids.forEach((id, i) => { const m = weaponMesh(id); if (!m) return; const col = i % 3, row = Math.floor(i / 3); m.position.set(-W / 2 + 2.2 + col * ((W - 3.6) / 2), 1.05 + row * .72, -D / 2 + .3); m.rotation.set(0, PI / 2, 0); m.scale.setScalar(1.25); g.add(m); });
    for (let k = 0; k < 5; k++) { const p = weaponMesh(['pistol', 'deagle', 'revolver', 'pistol', 'deagle'][k]); if (!p) continue; p.position.set(-2.2 + k * 1.1, 1.18, -1.5); p.rotation.set(-PI / 2, 0, PI / 2); p.scale.setScalar(1.4); g.add(p); }
    const am = stdMat(0x4b5320, .7); for (let k = 0; k < 14; k++) add(box, am, -W / 2 + .5 + (k % 2) * .4, .15 + Math.floor(k / 2) * .26, 2.2 + rnd(-.1, .1), rnd(-.2, .2), .38, .24, .26);
    add(plane, new THREE.MeshStandardMaterial({ map: canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#f4f0e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.beginPath(); c.arc(64, 60, 22, 0, TAU); c.arc(64, 60, 14, 0, TAU); c.fill('evenodd'); c.beginPath(); c.arc(64, 60, 7, 0, TAU); c.fill(); c.fillRect(54, 85, 20, 70); }) }), W / 2 - .03, 1.7, 1, -PI / 2, 1, 1.25, 1);
    add(plane, new THREE.MeshStandardMaterial({ map: signTex('ARMERÍA · LICENCIA OBLIGATORIA', '#2a2a2a', '#f2d21a') }), 0, H - .45, -D / 2 + .22, 0, 6, .6, 1);
  }
  if (type === 'ropa') {
    for (let k = 0; k < 4; k++) { const L = Object.assign(randomLook(k % 2), { skin: 0xeeeeea, hairC: 0xeeeeea, hair: 'bald', beard: 'none', hat: null, glasses: 0 }); const Hm = makeHuman(L, { noSkin: true, noWatch: true }); animHumanProc(Hm, { mode: 'loco', spd: 0, lookAround: false }, 1); Hm.root.position.set(-W / 2 + 3 + k * 3.6, .12, -D / 2 + 1.4); g.add(Hm.root); add(GEO.cyl, stdMat(0x222222, .4, .5), -W / 2 + 3 + k * 3.6, .06, -D / 2 + 1.4, 0, .5, .12, .5); }
    for (let t = 0; t < 3; t++) { const x = -3 + t * 3.5, z = D / 2 - 4; add(box, stdMat(0xe8e2d8, .6), x, .45, z, 0, 1.6, .9, .9); for (let k = 0; k < 6; k++) for (let n = 0; n < 4; n++) add(box, stdMat(new THREE.Color().setHSL(Math.random(), .5, .45).getHex(), .9), x - .55 + (k % 3) * .55, .93 + n * .07, z - .2 + Math.floor(k / 3) * .42, rnd(-.05, .05), .42, .065, .34); }
    add(plane, new THREE.MeshStandardMaterial({ map: signTex('NUEVA COLECCIÓN', '#111', '#fff') }), 0, H - .5, -D / 2 + .22, 0, 5, .7, 1);
  }
  if (type === 'bar') {
    // grifos de cerveza, tapas, tele y pizarra con el menú
    for (let k = 0; k < 3; k++) { const x = -3 + k * .45, z = -D / 2 + 2.4; add(GEO.cylL, chrome, x, 1.3, z, 0, .03, .35, .03); add(box, stdMat([0xd8a020, 0x2a2a2a, 0xc81e2e][k], .5), x, 1.55, z + .05, 0, .06, .14, .02); }
    const vit = add(box, lmMats().glassT, 2, 1.3, -D / 2 + 2.4, 0, 2.2, .35, .5); vit.castShadow = false;
    for (let k = 0; k < 6; k++) { add(GEO.cyl, stdMat(0xf4f4f0, .3), 1.2 + k * .32, 1.17, -D / 2 + 2.4, 0, .13, .02, .13); add(GEO.sphL, stdMat([0xd89a40, 0x8a2a1a, 0xe8d8a0][k % 3], .7), 1.2 + k * .32, 1.21, -D / 2 + 2.4, 0, .09, .04, .09); }
    add(plane, new THREE.MeshStandardMaterial({ map: canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#1e2a22'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a3a'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); c.fillStyle = '#f4f0e0'; c.font = '700 26px Rajdhani, Arial'; c.textAlign = 'center'; c.fillText('MENÚ DEL DÍA', w / 2, 44); c.font = '600 20px Rajdhani, Arial'; c.textAlign = 'left'; ['Caña ........ 2,20 €', 'Vermut ...... 3,00 €', 'Bravas ...... 5,50 €', 'Bocata de', '  calamares .. 4,50 €', 'Croquetas ... 7,00 €', 'Oreja ....... 6,50 €', 'Tortilla .... 3,00 €'].forEach((t, i) => c.fillText(t, 22, 84 + i * 28)); }) }), -W / 2 + .03, 1.9, 0, PI / 2, 1.3, 1.6, 1);
    const tv = add(box, dark, W / 2 - .12, 2.3, 0, 0, .08, .9, 1.6); tv.castShadow = false;
    add(plane, new THREE.MeshBasicMaterial({ map: canvasTex(256, 144, (c, w, h) => { c.fillStyle = '#2f8a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(10, 10, w - 20, h - 20); c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, h - 10); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 20, 0, TAU); c.stroke(); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#fff' : '#c81e2e'; c.beginPath(); c.arc(rnd(20, w - 20), rnd(20, h - 20), 3, 0, TAU); c.fill(); } c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(8, 8, 90, 18); c.fillStyle = '#fff'; c.font = '700 13px Arial'; c.fillText('MAD 2 - 1 BCN', 12, 21); }), toneMapped: false }), W / 2 - .17, 2.3, 0, -PI / 2, 1.5, .84, 1);
    add(plane, new THREE.MeshStandardMaterial({ map: signTex('BAR · TABERNA', '#6a2a10', '#f4e0b0') }), -1, H - .45, -D / 2 + .22, 0, 4, .6, 1);
  }
  // en general: algo de vegetación y carteles
  if (type !== 'club' && type !== 'casino' && type !== 'house') { const pot = stdMat(0x8a4a2a, .8), lf = new THREE.MeshStandardMaterial({ map: leafTex(0), alphaTest: .45, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) { const x = sx * (W / 2 - .6), z = D / 2 - .7; add(GEO.cyl, pot, x, .25, z, 0, .25, .5, .25); for (let k = 0; k < 6; k++) { const p = add(plane, lf, x, .9, z, k * PI / 6, .9, .9, 1); p.rotation.x = rnd(-.3, .3); p.castShadow = false; } } }
}
const _buildInteriorsBase = buildInteriors;
buildInteriors = function () { _buildInteriorsBase(); for (const k in INTERIORS) { try { decorInterior(k, INTERIORS[k]); } catch (e) { console.warn('decor', k, e); } } };
// =====================================================================
//  mobiliario urbano: bocas de Metro (rombo rojo), marquesinas de la EMT,
//  contenedores de reciclaje y quioscos
// =====================================================================
const METRO_ST = [['Sol', 40.4169, -3.7033], ['Gran Vía', 40.4198, -3.7016], ['Callao', 40.4202, -3.7057], ['Plaza de España', 40.4236, -3.7122], ['Ópera', 40.4180, -3.7092], ['Banco de España', 40.4193, -3.6955], ['Sevilla', 40.4176, -3.6996], ['Atocha', 40.4083, -3.6935], ['Retiro', 40.4205, -3.6855], ['Colón', 40.4250, -3.6900], ['Tribunal', 40.4262, -3.7012], ['Bilbao', 40.4287, -3.7022], ['Chueca', 40.4228, -3.6976], ['Lavapiés', 40.4089, -3.7010], ['La Latina', 40.4115, -3.7090], ['Tirso de Molina', 40.4124, -3.7044], ['Antón Martín', 40.4126, -3.6986], ['Príncipe Pío', 40.4210, -3.7200], ['Moncloa', 40.4351, -3.7190], ['Nuevos Ministerios', 40.4460, -3.6920], ['Santiago Bernabéu', 40.4500, -3.6905], ['Plaza de Castilla', 40.4667, -3.6890], ['Cuatro Caminos', 40.4468, -3.7038], ['Goya', 40.4247, -3.6750], ['Manuel Becerra', 40.4285, -3.6688], ['Ventas', 40.4310, -3.6635], ['Quevedo', 40.4326, -3.7035], ['Argüelles', 40.4302, -3.7155]];
function metroSignTex(name) { return canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.translate(128, 128); g.rotate(PI / 4); g.fillStyle = '#e1251b'; g.fillRect(-84, -84, 168, 168); g.restore(); g.fillStyle = '#2050a8'; g.fillRect(14, 104, 228, 48); g.fillStyle = '#fff'; g.font = '900 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('METRO', 128, 129); }, null, true); }
const METRO_EXITS = [], BUS_STOPS = [];
function buildStreetProps() {
  const L = lmMats(), rail = stdMat(0x2a2e34, .4, .7);
  // bocas de metro
  for (const [n, la, lo] of METRO_ST) {
    const [px, pz] = LL(la, lo); let best = null;
    for (let r = 4; r < 60 && !best; r += 4) for (let a = 0; a < TAU && !best; a += .4) { const x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r; if (mGet(x, z) === M_WALK || mGet(x, z) === M_PLAZA) { const ne = nearestEdge(x, z), e = ne && ne.e; const ok = [[0, 0], [1.6, 0], [-1.6, 0], [0, 3.4], [0, -3.4]].every(([dx, dz]) => { const m = mGet(x + dx, z + dz); return m === M_WALK || m === M_PLAZA; }) && bAt(x, z, 2.5) < 0; if (ok) best = { x, z, rot: e ? Math.atan2(-e.uz, e.ux) : 0 }; } }
    if (!best) continue; const f = FR(best.x, best.z, best.rot);
    { const [ex, ez] = f.w(0, 3.2); METRO_EXITS.push({ n, x: ex, z: ez, rot: best.rot }); DOORS.push({ kind: 'metro', st: n, x: ex, z: ez, r: 3 }); }
    fb(LMB, 'dark', f, 0, -.02, 0, 1.9, .06, 4.2); // hueco de escalera (oscuro)
    for (const s of [-1, 1]) { fb(LMB, 'granite', f, s * 1.05, .45, 0, .2, .9, 4.2); fb(LMB, 'steel', f, s * 1.05, 1.0, 0, .05, .05, 4.2); }
    fb(LMB, 'granite', f, 0, .45, -2.1, 2.3, .9, .2); fb(LMB, 'steel', f, 0, 1.0, -2.1, 2.3, .05, .05);
    for (let k = 0; k < 8; k++) fb(LMB, 'concrete', f, 0, -.15 - k * .32, 1.9 - k * .5, 1.8, .08, .45);
    bAdd(best.x, best.z, 2.3, 4.3, best.rot, 1);
    const [sx, sz] = f.w(1.4, 2.3); fb(LMB, 'steel', FR(sx, sz, best.rot), 0, 1.4, 0, .08, 2.8, .08, GEO.cylL);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshStandardMaterial({ map: metroSignTex(n), transparent: true, side: THREE.DoubleSide, emissive: 0x401010, emissiveIntensity: .4 })); sg.position.set(sx, hAt(sx, sz) + 3.1, sz); sg.rotation.y = best.rot; scene.add(sg); sg.userData.abs = 1;
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .28), new THREE.MeshStandardMaterial({ map: textTex(n.toUpperCase(), { bg: '#2050a8', col: '#fff', size: 46, w: 512, h: 96 }), side: THREE.DoubleSide })); nm.position.set(sx, hAt(sx, sz) + 2.35, sz); nm.rotation.y = best.rot; scene.add(nm); nm.userData.abs = 1;
  }
  // marquesinas EMT y contenedores
  const shel = [], bins = [];
  for (const e of RG.edges) { if (e.sw < 3 || e.type === 'hw' || e.type === 'ring') continue; const A = RG.nodes[e.a];
    if (e.type === 'av') for (let t = 60; t < e.len - 40; t += 380) { const o = e.w / 2 + e.sw - 1, x = A.x + e.ux * t - e.uz * o, z = A.z + e.uz * t + e.ux * o; if (mGet(x, z) === M_WALK && bAt(x, z, 1.5) < 0) shel.push({ x, z, rot: Math.atan2(-e.uz, e.ux), name: e.name || 'Avenida' }); }
    if (e.type === 'st' || e.type === 'mn') for (let t = 30 + (hash2(e.a, e.b) * 60 | 0); t < e.len - 15; t += 140) { const o = e.w / 2 + .9, x = A.x + e.ux * t + e.uz * o, z = A.z + e.uz * t - e.ux * o; if (mGet(x, z) === M_WALK && bAt(x, z, 1) < 0) bins.push({ x, z, rot: Math.atan2(-e.uz, e.ux), k: ri(4) }); } }
  const sb = new GB(); sb.add(GEO.box, 0x30343a, 0, 2.55, 0, 0, 0, 0, 3.4, .1, 1.5); for (const x of [-1.6, 1.6]) sb.add(GEO.box, 0x30343a, x, 1.25, -.55, 0, 0, 0, .08, 2.5, .08); sb.add(GEO.box, 0x30343a, 0, .45, -.45, 0, 0, 0, 2.6, .06, .4); sb.add(GEO.box, 0xe02020, 0, 2.62, .72, 0, 0, 0, 3.4, .2, .06); sb.add(GEO.box, 0xf4f4f0, 1.9, 1.3, -.55, 0, 0, 0, .9, 1.8, .12);
  const sg2 = new GB(); sg2.add(GEO.box, 0xffffff, 0, 1.4, -.6, 0, 0, 0, 3.2, 2.1, .02);
  instChunks(shel, sb.build(), VCMAT, (o, t) => { o.position.set(t.x, hAt(t.x, t.z), t.z); o.rotation.set(0, t.rot, 0); o.scale.setScalar(1); });
  instChunks(shel, sg2.build(), lmMats().glassT, (o, t) => { o.position.set(t.x, hAt(t.x, t.z), t.z); o.rotation.set(0, t.rot, 0); o.scale.setScalar(1); }, 600, false);
  for (const s of shel) { bAdd(s.x, s.z, 3.4, 1.4, s.rot, 2.6); const f = fw(s.rot + PI / 2); const st = { n: s.name, x: s.x, z: s.z, rot: s.rot }; void f; BUS_STOPS.push(st); DOORS.push({ kind: 'bus', stop: st, x: st.x, z: st.z, r: 2.6 }); }
  const cols = [0xf2c21a, 0x2a6ab8, 0x2f8a3a, 0x7a7e82];
  for (let k = 0; k < 4; k++) { const b = new GB(); if (k === 2) { b.add(GEO.sph, cols[k], 0, .8, 0, 0, 0, 0, .8, .85, .8); b.add(GEO.cyl, cols[k], 0, .3, 0, 0, 0, 0, .8, .6, .8); } else { b.add(GEO.boxB, cols[k], 0, .1, 0, 0, 0, 0, 1.6, 1.25, 1); b.add(GEO.box, 0x3a3e44, 0, 1.38, 0, -.05, 0, 0, 1.64, .08, 1.06); } for (const x of [-.6, .6]) b.add(GEO.cylX, 0x1a1a1a, x, .08, .4, 0, 0, 0, .06, .08, .08);
    instChunks(bins.filter(q => q.k === k), b.build(), VCMAT, (o, t) => { o.position.set(t.x, hAt(t.x, t.z), t.z); o.rotation.set(0, t.rot, 0); o.scale.setScalar(1); }); }
  for (const q of bins) bAdd(q.x, q.z, 1.6, 1, q.rot, 1.4);
}
// =====================================================================
//  MADRID 2026: pantallas LED de Callao, terrazas, BiciMAD, patinetes
//  eléctricos y las grúas de Madrid Nuevo Norte
// =====================================================================
const ADS = [['KULTURA FM 101.4', '#ff2a6a', '#14002a', 'LA RADIO DE MADRID'], ['CINE CALLAO', '#ffd23a', '#101010', 'ESTRENO ESTE VIERNES'], ['MADRID 2026', '#ffffff', '#c8102e', 'VIVE TU CIUDAD'], ['CHIRP', '#ffffff', '#1d9bf0', '¿QUÉ PASA EN MADRID?'], ['BANCO CASTIZO', '#f2c21a', '#0b3a6a', 'TU DINERO, SEGURO'], ['COMIDA YA', '#ffffff', '#2ad16a', 'A DOMICILIO EN 20 MIN'], ['MERCACENTRO', '#ffffff', '#1d8a3c', 'FRESCO CADA DÍA']];
function adTex(k, t) { const [a, fg, bg, b] = ADS[k]; return (c => { const g = c.getContext('2d'), w = c.width, h = c.height; const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, bg); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(255,255,255,${.04 + .03 * Math.sin(t * 2 + i)})`; g.beginPath(); g.arc((i * 97 + t * 40) % w, h * (.2 + .6 * ((i * .37) % 1)), 60 + i * 10, 0, TAU); g.fill(); }
  g.fillStyle = fg; g.textAlign = 'center'; g.font = '900 64px Arial'; g.fillText(a, w / 2, h * .48); g.font = '700 30px Arial'; g.globalAlpha = .85; g.fillText(b, w / 2, h * .78); g.globalAlpha = 1; return c; });
}
function buildMadrid2026() {
  const L = lmMats(); WFX.screens = [];
  // pantallas LED de Callao
  const [cx, cz] = LL(40.4202, -3.7058), cy = hAt(cx, cz);
  // edificios altos alrededor de la plaza, en direcciones distintas; la pantalla va en la fachada que da a la plaza
  const cand = []; for (let id = 0; id < BLD.x.length; id++) { const d = hyp(BLD.x[id] - cx, BLD.z[id] - cz); if (d > 15 && d < 170 && BLD.h[id] > 18) cand.push([d, id]); } cand.sort((a, b) => a[0] - b[0]);
  const used = []; let nScr = 0;
  for (const [, id] of cand) { if (nScr >= 4) break; const ang0 = Math.atan2(BLD.x[id] - cx, BLD.z[id] - cz); if (used.some(a => Math.abs(Math.atan2(Math.sin(a - ang0), Math.cos(a - ang0))) < .75)) continue;
    const dx = Math.sin(ang0), dz = Math.cos(ang0), r = bRay(cx, cy + 14, cz, dx, 0, dz, 180); if (r.id < 0 || BLD.h[r.id] < 12 || r.t < 6 || r.t > 175) continue; used.push(ang0); nScr++;
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); m.position.set(cx + dx * (r.t - .35), cy + 14 + rnd(-2, 4), cz + dz * (r.t - .35)); m.lookAt(cx, m.position.y, cz); scene.add(m); m.userData.abs = 1;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(14.6, 7.6, .3), stdMat(0x111111, .5, .5)); fr.position.copy(m.position).addScaledVector(new THREE.Vector3(dx, 0, dz), .2); fr.lookAt(cx, fr.position.y, cz); scene.add(fr); fr.userData.abs = 1;
    WFX.screens.push({ c, tex, k: ri(ADS.length), t: rnd(0, 6) }); }
  // terrazas delante de los bares
  for (const s of SHOPS) { if (s.type !== 'bar') continue; const ne = nearestEdge(s.x, s.z); if (!ne) continue; const ux = ne.e.ux, uz = ne.e.uz, tx = ne.x - s.x, tz = ne.z - s.z, tl = hyp(tx, tz) || 1, nx = tx / tl, nz = tz / tl;
    for (let k = -1; k <= 1; k++) { const x = s.x + nx * 3.2 + ux * k * 2.6, z = s.z + nz * 3.2 + uz * k * 2.6; if (mGet(x, z) !== M_WALK || bAt(x, z, .7) >= 0) continue; const f = FR(x, z, Math.atan2(-uz, ux));
      fb(LMB, 'metal', f, 0, .72, 0, .7, .04, .7, GEO.cyl); fb(LMB, 'metal', f, 0, .36, 0, .04, .72, .04, GEO.cylL);
      for (const [ox, oz] of [[-.6, 0], [.6, 0], [0, -.6], [0, .6]]) { fb(LMB, 'dark', f, ox, .45, oz, .38, .04, .38); fb(LMB, 'dark', f, ox * 1.25, .7, oz * 1.25, ox ? .04 : .38, .45, oz ? .04 : .38); }
      fb(LMB, 'metal', f, 0, 1.2, 0, .03, 2.4, .03, GEO.cylL); fb(LMB, k ? 'white' : 'red', f, 0, 2.35, 0, 1.4, .35, 1.4, GEO.cone); } }
  // BiciMAD y patinetes eléctricos
  const bici = [], pat = [];
  for (const e of RG.edges) { if (e.sw < 3 || (e.type !== 'av' && e.type !== 'st')) continue; const A = RG.nodes[e.a];
    for (let t = 80 + hash2(e.a, 7) * 200; t < e.len - 30; t += 520) { const o = e.w / 2 + e.sw - .9, x = A.x + e.ux * t + e.uz * o, z = A.z + e.uz * t - e.ux * o; if (mGet(x, z) === M_WALK && bAt(x, z, 2) < 0 && hyp(x, z) < 4500) bici.push({ x, z, rot: Math.atan2(-e.uz, e.ux) }); }
    for (let t = 20 + hash2(e.b, 3) * 120; t < e.len - 10; t += 170) { const o = e.w / 2 + .5, x = A.x + e.ux * t - e.uz * o, z = A.z + e.uz * t + e.ux * o; if (mGet(x, z) === M_WALK && bAt(x, z, .5) < 0 && hyp(x, z) < 4500) pat.push({ x, z, rot: hash2(x | 0, z | 0) * TAU }); } }
  const bb = new GB(); bb.add(GEO.box, 0x30343a, 0, .9, -.1, 0, 0, 0, .12, 1.8, .3); bb.add(GEO.box, 0xffffff, 0, 1.55, .06, 0, 0, 0, .1, .5, .02);
  for (let k = 0; k < 7; k++) { const z = -3.6 + k * 1.2; bb.add(GEO.box, 0x8a9096, 0, .45, z, 0, 0, 0, .08, .9, .08); bb.add(GEO.torus, 0x1a1a1a, .9, .34, z, 0, PI / 2, 0, .34, .34, .34); bb.add(GEO.torus, 0x1a1a1a, -.2, .34, z, 0, PI / 2, 0, .34, .34, .34); bb.add(GEO.box, 0xf4f4f0, .35, .62, z, 0, 0, -.25, 1.1, .08, .08); bb.add(GEO.box, 0x1b6ab8, .35, .5, z, 0, 0, 0, .5, .12, .1); bb.add(GEO.box, 0x222222, -.05, .95, z, 0, 0, 0, .25, .05, .5); }
  instChunks(bici, bb.build(), VCMAT, (o, t) => { o.position.set(t.x, hAt(t.x, t.z), t.z); o.rotation.set(0, t.rot, 0); o.scale.setScalar(1); });
  for (const b of bici) bAdd(b.x, b.z, 1.6, 8.6, b.rot, 1.2);
  const pb = new GB(); pb.add(GEO.box, 0x1a1a1a, 0, .12, 0, 0, 0, 0, .18, .05, .95); pb.add(GEO.cylL, 0x2a2e34, 0, .62, .42, -.15, 0, 0, .025, 1.05, .025); pb.add(GEO.box, 0x2a2e34, 0, 1.12, .48, 0, 0, 0, .5, .04, .04); pb.add(GEO.box, 0x2ad16a, 0, .5, .4, 0, 0, 0, .06, .3, .06); pb.add(GEO.cylX, 0x111111, 0, .1, .44, 0, 0, 0, .1, .1, .1); pb.add(GEO.cylX, 0x111111, 0, .1, -.44, 0, 0, 0, .1, .1, .1);
  instChunks(pat, pb.build(), VCMAT, (o, t) => { o.position.set(t.x, hAt(t.x, t.z), t.z); o.rotation.set(0, t.rot, .32); o.scale.setScalar(1); });
  // Madrid Nuevo Norte (Chamartín): grúas torre y estructuras en obras
  const [nx0, nz0] = LL(40.4745, -3.6800);
  for (let k = 0; k < 5; k++) { const x = nx0 + (k % 3) * 70 - 70, z = nz0 + Math.floor(k / 3) * 90 - 45; if (bAt(x, z, 4) >= 0 || mGet(x, z) === M_ROAD) continue; const f = FR(x, z, k * .7), H = 52 + k * 6;
    for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fb(LMB, 'gold', f, ox * .9, H / 2, oz * .9, .14, H, .14);
    for (let y = 3; y < H; y += 3) fb(LMB, 'gold', f, 0, y, 0, 2, .1, 2);
    fb(LMB, 'gold', f, 14, H + .8, 0, 42, .8, 1.2); fb(LMB, 'gold', f, -9, H + .8, 0, 14, .8, 1.2); fb(LMB, 'concrete', f, -14, H, 0, 4, 2.4, 2.4); fb(LMB, 'dark', f, 0, H + 2.6, 0, 2.4, 2.6, 2.4); fb(LMB, 'steel', f, 26, H - 8, 0, .04, 16, .04);
    bAdd(x, z, 3, 3, 0, H);
    // esqueleto de hormigón
    const g2 = FR(x + 22, z + 18, 0); for (let fl = 0; fl < 6; fl++) { fb(LMB, 'concrete', g2, 0, fl * 3.4 + 3.3, 0, 24, .3, 16); if (fl < 5) for (let i = -1; i <= 1; i++) for (const j of [-1, 1]) fb(LMB, 'concrete', g2, i * 11, fl * 3.4 + 1.7, j * 7.5, .5, 3.4, .5); } bAdd(x + 22, z + 18, 24, 16, 0, 17); }
}
function screensUpdate(dt) { if (!WFX.screens) return; for (const S of WFX.screens) { S.t += dt; S.f = (S.f || 0) - dt; if (S.f > 0) continue; S.f = .25; if (S.t > 7) { S.t = 0; S.k = (S.k + 1) % ADS.length; } if (hyp(player.x - S.c.x || 0, 0) > 1e9) continue; adTex(S.k, S.t)(S.c); S.tex.needsUpdate = true; } }
