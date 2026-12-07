// =====================================================================
//  humans.js — personajes humanoides con esqueleto jerárquico,
//  cara (ojos, nariz, orejas, cejas, boca), pelo, barba, ropa por capas,
//  manos con dedos y animación procedural (andar, correr, saltar,
//  apuntar con IK de dos huesos, golpear, conducir, pedalear, morir…)
// =====================================================================
const HMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: 0, envMapIntensity: .6 });
HMAT.map = canvasTex(128, 128, (g, w, h) => { noiseFill(g, w, h, '#f4f4f4', .06, 4000, 1); g.strokeStyle = 'rgba(0,0,0,.03)'; for (let i = 0; i < w; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } }, [3, 3]);
const SKINS = [0xf3cfb3, 0xe8b996, 0xd9a27c, 0xc68a64, 0xa86e4a, 0x8a5636, 0x5e3a26];
const HAIRC = [0x16110e, 0x2b1b12, 0x4a2f1c, 0x6e4426, 0x9a6a3a, 0xc9a25e, 0xd8c8a0, 0x8a8a8a, 0x7a2a1a];
const TOPC = [0xc0392b, 0x2471a3, 0x1e8449, 0xf4d03f, 0xf2f3f4, 0x7d3c98, 0x148f77, 0xdc7633, 0x1c2833, 0x922b21, 0x5d6d7e, 0xe8daef, 0x212f3d, 0xa9cce3, 0xf5b7b1];
const LEGC = [0x1b2631, 0x2e4053, 0x3b3b3b, 0x6e5a3a, 0x283d63, 0x7f8c8d, 0x1f1f1f, 0x4a5a6a, 0xb7a58a];
const TOPS = ['tee', 'tee', 'shirt', 'hoodie', 'jacket', 'polo', 'tank', 'suit', 'coat'];
const LEGS = ['jeans', 'jeans', 'trousers', 'tracksuit', 'shorts', 'skirt'];
const HAIRS = ['short', 'short', 'buzz', 'long', 'pony', 'curly', 'mohawk', 'bald', 'side'];
const wpick = w => { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i; return w.length - 1; };
function randomLook(sex = ri(2), kind = 'civ') {
  // Madrid: sobre todo pieles claras y morenas, también más oscuras; tono algo distinto en cada persona
  const ti = Math.min(6, wpick([.16, .24, .24, .15, .09, .07, .05])), skin = new THREE.Color(SKINS[ti]).lerp(new THREE.Color(SKINS[Math.min(6, ti + 1)]), Math.random() * .6).getHex();
  const ra = Math.random(), age = ra < .3 ? rnd(-.15, .1) : ra < .7 ? rnd(.1, .45) : ra < .9 ? rnd(.45, .7) : rnd(.7, .92);
  const o = { sex, age, skin, hairC: pick(HAIRC), hair: sex ? pick(['long', 'pony', 'long', 'bob', 'curly', 'bun']) : pick(HAIRS), beard: !sex && Math.random() < .35 ? pick(['full', 'goatee', 'stache', 'stubble']) : 'none',
    top: pick(TOPS), topC: pick(TOPC), top2: pick(TOPC), legs: sex ? pick(['jeans', 'skirt', 'trousers', 'jeans', 'leggings']) : pick(['jeans', 'jeans', 'trousers', 'tracksuit', 'shorts']), legC: pick(LEGC),
    shoe: pick(['sneaker', 'sneaker', 'boot', 'formal']), shoeC: pick([0x222222, 0xf2f2f2, 0x5a3a1c, 0x1a2a4a, 0x8a1a1a]), hat: Math.random() < .12 ? pick(['cap', 'beanie']) : null, glasses: Math.random() < .15 ? 1 : 0, fat: rnd(.92, 1.18), hs: rnd(.94, 1.06) * (sex ? .95 : 1) };
  if (age > .45 && Math.random() < (age - .35) * 1.5) o.hairC = pick([0x8a8a8a, 0xb4b2ae, 0xd6d4cf, 0x6e6a66, 0x9a948c]);
  if (!sex && age > .45 && Math.random() < (age - .3) * .7) o.hair = pick(['bald', 'buzz', 'short']);
  if (age > .6) { o.top = pick(['coat', 'shirt', 'jacket', 'polo', 'suit']); o.hat = Math.random() < .2 ? 'cap' : null; }
  if (kind === 'cop') Object.assign(o, { top: 'police', topC: 0x101a33, legs: 'trousers', legC: 0x101a33, shoe: 'boot', shoeC: 0x111111, hat: 'police', hair: sex ? 'bun' : 'short', glasses: 0, age: Math.min(age, .4), hairC: pick(HAIRC.slice(0, 5)), beard: Math.random() < .3 ? 'stubble' : 'none' });
  if (kind === 'clerk') Object.assign(o, { top: 'polo', hat: null });
  if (kind === 'gang') Object.assign(o, { top: pick(['hoodie', 'tank', 'jacket']), topC: pick([0x111111, 0x8a1a1a, 0x1a1a3a]), legs: 'tracksuit', legC: 0x111111, hat: pick(['cap', 'beanie', null]) });
  if (o.top === 'suit') { o.legs = 'trousers'; o.legC = o.topC; o.shoe = 'formal'; }
  return o;
}
const HGEO = {}; // caché de geometrías de extremidades
// tronco anatómico: anillos de sección superelíptica [y, semiancho, fondo delante, fondo detrás]
function torsoGeo(rings, seg = 28, n = 2.15) {
  const pos = [], idx = [], R = rings.length;
  for (let r = 0; r < R; r++) { const [y, hw, df, db] = rings[r];
    for (let i = 0; i < seg; i++) { const a = i / seg * TAU, c = Math.cos(a), s = Math.sin(a);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * hw, z = Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * (s > 0 ? df : db);
      pos.push(x, y, z); } }
  for (let r = 0; r < R - 1; r++) for (let i = 0; i < seg; i++) { const a = r * seg + i, b = r * seg + (i + 1) % seg, c2 = a + seg, d = b + seg; idx.push(a, c2, b, b, c2, d); }
  // tapas
  const b0 = pos.length / 3; pos.push(0, rings[0][0] - .005, 0); const t0 = pos.length / 3; pos.push(0, rings[R - 1][0] + .005, 0);
  for (let i = 0; i < seg; i++) { idx.push(b0, i, (i + 1) % seg); idx.push(t0, (R - 1) * seg + (i + 1) % seg, (R - 1) * seg + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g;
}
// cabeza esculpida estilo clásico (San Andreas): rasgos en la propia malla
// (nariz, labios, cuencas, pómulos, mandíbula cuadrada) y la luz hace el resto
function headGeo(fem) {
  const g = new THREE.SphereGeometry(1, 48, 36), P = g.attributes.position, gs = (v, m, s) => Math.exp(-((v - m) * (v - m)) / (2 * s * s));
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const fr = Math.max(0, z), front = cl(z * 3, 0, 1);
    // mandíbula (cuadrada en hombre, fina en mujer) y nuca
    if (y < -.1) { const t = Math.pow((-y - .1) / .9, 1.6); x *= 1 - (fem ? .3 : .17) * t; if (z < 0) z *= 1 - .4 * t; }
    if (z > 0) z *= 1 - .14 * gs(y, -.2, .45) * (1 - gs(x, 0, .25) * .3);                // cara plana
    x *= 1 - .06 * gs(y, .35, .25);                                                       // sienes
    // frente y arco superciliar
    for (const s of [-1, 1]) z += (fem ? .015 : .03) * gs(x, s * .33, .18) * gs(y, .24, .06) * front;
    // cuencas de los ojos
    for (const s of [-1, 1]) z -= .055 * gs(x, s * .34, .12) * gs(y, .09, .085) * front;
    // pómulos
    for (const s of [-1, 1]) { x += s * .03 * gs(x, s * .6, .14) * gs(y, -.08, .14) * front; z += .02 * gs(x, s * .5, .12) * gs(y, -.1, .1) * front; }
    // nariz: puente, dorso y punta + aletas
    if (y > -.34 && y < .22) { const k = cl((.16 - y) / .38, 0, 1), sx = lerp(.06, .1, k), amt = lerp(.03, fem ? .15 : .19, k) * (y < -.21 ? Math.exp(-Math.pow((y + .21) / .045, 2)) : 1); z += amt * gs(x, 0, sx) * front; }
    for (const s of [-1, 1]) z += .045 * gs(x, s * .1, .045) * gs(y, -.24, .045) * front;
    z -= .025 * gs(x, 0, .12) * gs(y, -.33, .03) * front;                                 // bajo la nariz
    // labios y boca
    z += (fem ? .045 : .035) * gs(x, 0, .17) * gs(y, -.41, .045) * front;
    z += (fem ? .045 : .035) * gs(x, 0, .15) * gs(y, -.5, .045) * front;
    z -= .02 * gs(x, 0, .2) * gs(y, -.455, .015) * front;
    for (const s of [-1, 1]) z -= .02 * gs(x, s * .22, .04) * gs(y, -.45, .05) * front;   // comisuras
    // barbilla
    z += (fem ? .035 : .055) * gs(x, 0, fem ? .16 : .26) * gs(y, -.76, .1) * front;
    // cráneo / occipital
    if (z < 0 && y > -.3) z -= .05 * gs(y, .2, .35);
    if (y < -.86) { const k = (y + .86) / .14; x *= 1 + k * .18; z *= 1 + k * .18; }
    P.setXYZ(i, x * .088, y * .12 + .102, z * .1 + .002);
  }
  g.computeVertexNormals(); return g;
}
// textura de cara: discreta y natural (la forma la da la malla)
const FACE_TEX = {};
function faceTex(L) {
  const eye = L.eye || (L.eye = pick([0x2a1a0e, 0x3a2414, 0x4a3018, 0x2a3a4a, 0x2e3a22]));
  const key = [L.skin, L.sex, eye, L.beard, L.hairC].join('|'); if (FACE_TEX[key]) return FACE_TEX[key];
  const W = 512, H = 256, col = c => new THREE.Color(c), css = (c, a = 1) => { const q = c.clone().convertLinearToSRGB(); return `rgba(${cl(q.r, 0, 1) * 255 | 0},${cl(q.g, 0, 1) * 255 | 0},${cl(q.b, 0, 1) * 255 | 0},${a})`; };
  const sk = col(L.skin), shade = sk.clone().multiplyScalar(.62), deep = sk.clone().multiplyScalar(.4), hair = col(L.hairC), lipC = sk.clone().lerp(col(L.sex ? 0xa83040 : 0x9a4a40), L.sex ? .45 : .28).multiplyScalar(.92);
  const PX = (ux, uy) => { const th = Math.acos(cl(uy, -1, 1)), st = Math.max(.05, Math.sin(th)), ph = Math.acos(cl(-ux / st, -1, 1)); return [ph / TAU * W, th / PI * H]; };
  const t = canvasTex(W, H, (g) => {
    g.fillStyle = css(sk); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3000; i++) { g.fillStyle = Math.random() > .5 ? 'rgba(255,235,220,.03)' : 'rgba(60,20,10,.035)'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    const blob = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, css(c, a)); gr.addColorStop(1, css(c, 0)); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
    // modelado suave: sombra en sienes, bajo la mandíbula, rubor en mejillas
    for (const s of [-1, 1]) { const [x, y] = PX(s * .8, .2); blob(x, y, 40, 40, shade, .25); const [cx, cy] = PX(s * .45, -.2); blob(cx, cy, 22, 16, col(0xc05050), L.sex ? .14 : .06); }
    { const [x, y] = PX(0, -.95); blob(x, y + 10, 90, 30, shade, .45); }
    g.filter = 'blur(1.2px)';
    // ojos: pequeños, almendrados, con sombra de párpado
    for (const s of [-1, 1]) {
      const [x, y] = PX(s * .34, .085), ew = 9.6, eh = 4.1;
      blob(x, y - 1, 15, 10, deep, .28);                                                   // cuenca
      g.save(); g.beginPath(); g.moveTo(x - ew, y + .5); g.quadraticCurveTo(x, y - eh * 1.25, x + ew, y - .3); g.quadraticCurveTo(x, y + eh * 1.05, x - ew, y + .5); g.closePath(); g.clip();
      g.fillStyle = '#d9d0c4'; g.fillRect(x - ew, y - eh * 2, ew * 2, eh * 4);
      g.fillStyle = css(col(eye)); g.beginPath(); g.arc(x, y + .3, eh * 1.05, 0, TAU); g.fill();
      g.fillStyle = '#080605'; g.beginPath(); g.arc(x, y + .3, eh * .48, 0, TAU); g.fill();
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - ew, y - eh * 2, ew * 2, eh * 1.6);      // sombra del párpado superior
      g.restore();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - 1.4, y - 1.2, 1.2, 1.2);
      g.strokeStyle = L.sex ? '#1a0d08' : css(deep, .9); g.lineWidth = L.sex ? 1.8 : 1.3; g.beginPath(); g.moveTo(x - ew, y + .5); g.quadraticCurveTo(x, y - eh * 1.25, x + ew, y - .3); g.stroke();
      g.strokeStyle = css(shade, .6); g.lineWidth = 1; g.beginPath(); g.moveTo(x - ew * .9, y - eh * 1.2); g.quadraticCurveTo(x, y - eh * 2.1, x + ew * .9, y - eh * 1.1); g.stroke(); // pliegue
      // cejas
      const [bx, by] = PX(s * .34, .25), bw = 10;
      g.fillStyle = css(hair.clone().lerp(sk, .15), L.sex ? .75 : .85); g.beginPath();
      g.moveTo(bx - s * bw, by + 2.2); g.quadraticCurveTo(bx, by - (L.sex ? 3.5 : 2.6), bx + s * bw * 1.05, by + .6); g.quadraticCurveTo(bx, by + (L.sex ? -.8 : .6), bx - s * bw, by + 3.6); g.fill();
    }
    // nariz: aletas y sombra inferior
    { const [x, y] = PX(0, -.255); for (const s of [-1, 1]) blob(x + s * 4.5, y + 1, 3.2, 2, deep, .75); blob(x, y + 5, 12, 4, shade, .35); }
    // boca
    { const [x, y] = PX(0, -.455), mw = 13;
      g.fillStyle = css(lipC); g.beginPath(); g.moveTo(x - mw, y); g.quadraticCurveTo(x - mw * .45, y - 4.2, x, y - 2.6); g.quadraticCurveTo(x + mw * .45, y - 4.2, x + mw, y); g.quadraticCurveTo(x, y + 6, x - mw, y); g.fill();
      g.strokeStyle = css(deep, .8); g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - mw, y); g.quadraticCurveTo(x, y + 1, x + mw, y); g.stroke();
      blob(x, y + 10, 10, 4, shade, .3); }
    // barba / sombra de afeitado (sombra suave, no puntos)
    if (!L.sex && L.beard !== 'none') {
      const a = L.beard === 'stubble' ? .22 : .7, bc = L.beard === 'stubble' ? deep : hair;
      const area = (ux0, ux1, uy0, uy1) => { for (let i = 0; i < 1600; i++) { const ux = rnd(ux0, ux1), uy = rnd(uy0, uy1); if (Math.abs(ux) > .55 + (uy + 1) * .35) continue; if (Math.abs(ux) < .17 && uy > -.52 && uy < -.38) continue; const [px, py] = PX(ux, uy); g.fillStyle = css(bc, a * .35); g.fillRect(px, py, 2.4, 2.4); } };
      if (L.beard === 'full' || L.beard === 'stubble') area(-.7, .7, -1, -.3);
      if (L.beard === 'goatee') area(-.18, .18, -.9, -.33);
      if (L.beard === 'stache' || L.beard === 'goatee') area(-.2, .2, -.4, -.33);
    }
    g.filter = 'none';
  });
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4;
  FACE_TEX[key] = t; return t;
}
function hg(k, fn) { return HGEO[k] || (HGEO[k] = fn()); }
const darken = (c, f) => { const x = new THREE.Color(c); x.multiplyScalar(f); return x.getHex(); };

// ---------------------------------------------------------------------
//  construcción del humanoide
// ---------------------------------------------------------------------
function makeHuman(look, opts = {}) {
  const L = look, sx = L.sex ? .92 : 1, fat = L.fat || 1, sk = L.skin, tc = L.topC, lc = L.legC;
  const H = { look: L, b: {}, root: new THREE.Group(), meshes: [], st: {}, t: rnd(0, 100), hs: L.hs || 1, grip: null, held: null };
  const B = H.b, R = H.root; R.rotation.order = 'YXZ';
  const body = new THREE.Group(); body.scale.setScalar(H.hs); R.add(body); H.body = body;
  const grp = (name, par, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.name = name; par.add(g); B[name] = g; return g; };
  const useSkin = typeof SKIN !== 'undefined' && SKIN.ok && !opts.noSkin;
  const mesh = (gb, par) => { if (gb.empty || useSkin) return null; const m = new THREE.Mesh(gb.build(), HMAT); m.castShadow = true; m.receiveShadow = false; par.add(m); H.meshes.push(m); return m; };
  const sleeveL = { tee: .55, polo: .55, tank: 0, shirt: 1, hoodie: 1, jacket: 1, suit: 1, coat: 1, police: 1 }[L.top];
  const legSkin = L.legs === 'shorts' ? 'shorts' : L.legs === 'skirt' ? 'skirt' : null;
  // ---- caderas ----
  const hips = grp('hips', body, 0, .94, 0);
  { const g = new GB(); const hw = (L.sex ? .175 : .16) * fat;
    g.add(hg('hipsT' + L.sex, () => torsoGeo(L.sex ? [[-.13, .07, .05, .06], [-.1, .135, .085, .11], [-.04, .168, .095, .125], [.03, .165, .09, .11], [.1, .14, .085, .088], [.12, .13, .082, .082]] : [[-.13, .07, .05, .06], [-.1, .13, .085, .1], [-.04, .158, .095, .112], [.03, .156, .092, .102], [.1, .145, .088, .09], [.12, .14, .086, .086]])), lc, 0, 0, 0, 0, 0, 0, hw / (L.sex ? .175 : .16), 1, fat);
    g.add(hg("Cylinder(1, 1, 1, 14)", () => new THREE.CylinderGeometry(1, 1, 1, 14)), L.legs === 'tracksuit' ? darken(lc, .7) : 0x2a1d14, 0, .075, 0, 0, 0, 0, hw * .98, .035, .11 * fat);
    if (L.legs !== 'tracksuit' && L.legs !== 'leggings') g.add(GEO.box, 0xb8b0a0, 0, .075, .108 * fat, 0, 0, 0, .04, .03, .01);
    if (legSkin === 'skirt') g.add(hg("Llathe([[.33, -.42], [.3, -.3], [.2, -.05], [.17, .06], [1e-4, .07]], 16)", () => lathe([[.33, -.42], [.3, -.3], [.2, -.05], [.17, .06], [1e-4, .07]], 16)), lc, 0, 0, 0, 0, 0, 0, fat, 1, .75 * fat);
    mesh(g, hips); }
  // ---- columna / pecho ----
  const spine = grp('spine', hips, 0, .1, 0);
  { const g = new GB(); g.add(hg('abdT' + L.sex, () => torsoGeo(L.sex ? [[-.01, .14, .086, .084], [.06, .128, .082, .08], [.13, .125, .085, .082], [.2, .14, .092, .088], [.22, .145, .094, .09]] : [[-.01, .142, .088, .086], [.07, .14, .09, .085], [.14, .145, .094, .088], [.2, .152, .1, .094], [.22, .154, .102, .096]])), tc, 0, 0, 0, 0, 0, 0, fat, 1, fat); mesh(g, spine); }
  const chest = grp('chest', spine, 0, .2, 0);
  { const g = new GB(), cw = sx * fat;
    const prof = L.sex ? [[1e-4, 0], [.15, 0], [.155, .08], [.16, .16], [.165, .22], [.14, .28], [.09, .31], [1e-4, .32]] : [[1e-4, 0], [.152, 0], [.165, .08], [.178, .16], [.18, .23], [.155, .285], [.1, .31], [1e-4, .32]];
    void prof; g.add(hg('chestT' + L.sex, () => torsoGeo(L.sex ? [[-.01, .142, .09, .088], [.07, .15, .1, .092], [.15, .158, .108, .096], [.22, .165, .098, .098], [.27, .16, .088, .094], [.3, .125, .07, .08], [.325, .065, .045, .05]] : [[-.01, .152, .1, .094], [.07, .165, .114, .1], [.15, .18, .122, .106], [.21, .19, .118, .108], [.26, .182, .1, .1], [.295, .14, .075, .085], [.325, .07, .048, .055]])), tc, 0, 0, 0, 0, 0, 0, cw, 1, fat);
    for (const s of [-1, 1]) g.add(GEO.sph, tc, s * .07 * sx, .285, -.012, 0, 0, s * -.45, .08, .028, .06); // trapecios
    if (L.sex) for (const s of [-1, 1]) g.add(GEO.sph, tc, s * .062, .155, .062 * fat, -.25, 0, 0, .066, .058, .046);
    for (const s of [-1, 1]) g.add(GEO.sph, tc, s * .175 * sx, .232, 0, 0, 0, s * .35, .052, .05, .056); // deltoides
    // detalles de ropa
    if (L.top === 'shirt' || L.top === 'polo' || L.top === 'suit') { for (const s of [-1, 1]) g.add(GEO.box, L.top === 'suit' ? 0xf4f4f4 : darken(tc, .85), s * .04, .3, .085, .5, 0, s * .6, .07, .015, .05); }
    if (L.top === 'shirt') for (let k = 0; k < 4; k++) g.add(GEO.sph, 0xeeeeee, 0, .05 + k * .07, .104 * fat, 0, 0, 0, .007, .007, .004);
    if (L.top === 'tee' || L.top === 'tank' || L.top === 'police') g.add(hg("Torus(.05, .012, 6, 14)", () => new THREE.TorusGeometry(.05, .012, 6, 14)), darken(tc, .8), 0, .31, .01, PI / 2, 0, 0, 1, 1.1, 1);
    if (L.top === 'hoodie') { g.add(hg("Torus(.085, .035, 8, 16, PI * 1.4)", () => new THREE.TorusGeometry(.085, .035, 8, 16, PI * 1.4)), darken(tc, .9), 0, .3, -.03, PI / 2 + .3, 0, PI * .8, 1, 1.1, 1); g.add(GEO.box, darken(tc, .85), 0, .06, .1 * fat, 0, 0, 0, .18, .08, .015); for (const s of [-1, 1]) g.add(GEO.cylL, 0xeeeeee, s * .03, .23, .105 * fat, 0, 0, 0, .004, .1, .004); }
    if (L.top === 'jacket' || L.top === 'suit' || L.top === 'coat') { g.add(GEO.box, L.top === 'suit' ? 0xf4f4f4 : L.top2, 0, .17, .103 * fat, 0, 0, 0, .07, .26, .01); for (const s of [-1, 1]) g.add(GEO.box, darken(tc, .75), s * .05, .2, .105 * fat, 0, 0, s * .35, .025, .22, .012); if (L.top === 'suit') g.add(GEO.box, 0x7a1a1a, 0, .17, .11 * fat, 0, 0, 0, .025, .2, .006); }
    if (L.top === 'police') { g.add(hg("Llathe([[1e-4, -.02], [.165, -.02], [.17, .1], [.172, .2], [.15, .26], [1e-4, .27]], 14)", () => lathe([[1e-4, -.02], [.165, -.02], [.17, .1], [.172, .2], [.15, .26], [1e-4, .27]], 14)), 0x1a2238, 0, 0, 0, 0, 0, 0, cw * 1.04, 1, .7 * fat); g.add(GEO.box, 0xf2f2f2, 0, .17, -.12 * fat, 0, 0, 0, .2, .045, .01); g.add(GEO.box, 0xd8c060, .07, .2, .118 * fat, 0, 0, 0, .04, .045, .01); g.add(GEO.box, 0xf2f2f2, 0, .13, .118 * fat, 0, 0, 0, .12, .02, .01); }
    if (L.top === 'coat') g.add(hg("Llathe([[.2, -.45], [.17, -.2], [.16, 0], [1e-4, .01]], 14)", () => lathe([[.2, -.45], [.17, -.2], [.16, 0], [1e-4, .01]], 14)), tc, 0, 0, 0, 0, 0, 0, cw, 1, .7 * fat);
    mesh(g, chest); }
  // ---- cuello y cabeza ----
  const neck = grp('neck', chest, 0, .3, 0);
  { const g = new GB(); g.add(hg("Cylinder(.046, .052, .1, 10)", () => new THREE.CylinderGeometry(.046, .052, .1, 10)), sk, 0, .03, 0); mesh(g, neck); }
  const head = grp('head', neck, 0, .08, .005);
  { const g = new GB(), lip = darken(sk, .78), brow = L.hairC, hc = L.hairC;
    if (!useSkin) { const fm = new THREE.Mesh(hg('head' + (L.sex ? 'f' : 'm'), () => headGeo(L.sex)), new THREE.MeshStandardMaterial({ map: faceTex(L), roughness: .62, metalness: 0, envMapIntensity: .5 })); fm.castShadow = true; head.add(fm); H.faceMesh = fm; }
    for (const s of [-1, 1]) { g.add(GEO.sph, sk, s * .084, .094, -.008, 0, s * .45, s * -.12, .009, .026, .018); g.add(GEO.sph, darken(sk, .8), s * .087, .094, -.006, 0, s * .45, 0, .004, .016, .01); }   // orejas
    // pelo
    const hair0 = g.L.length;
    const cap = (sc, th = .55, y = .105, col = hc) => g.add(hg('Sphere-cap' + th, () => new THREE.SphereGeometry(1, 20, 12, 0, TAU, 0, PI * th)), col, 0, y + .012, -.01, -.28, 0, 0, .095 * sc, .13 * sc, .105 * sc);
    switch (L.hair) {
      case 'short': cap(1.04, .5); g.add(GEO.sph, hc, 0, .085, -.035, 0, 0, 0, .092, .085, .08); break;
      case 'buzz': cap(1.035, .5, .1, darken(hc, 1)); break;
      case 'side': cap(1.05, .5); g.add(GEO.sph, hc, .03, .19, .03, 0, 0, .3, .07, .03, .07); g.add(GEO.sph, hc, 0, .085, -.035, 0, 0, 0, .093, .085, .08); break;
      case 'long': cap(1.06, .55); g.add(GEO.sph, hc, 0, .03, -.05, 0, 0, 0, .1, .17, .07); for (const s of [-1, 1]) g.add(GEO.sph, hc, s * .075, .04, -.01, 0, 0, 0, .035, .14, .06); break;
      case 'bob': cap(1.07, .58); g.add(GEO.sph, hc, 0, .06, -.035, 0, 0, 0, .108, .09, .085); break;
      case 'pony': cap(1.04, .52); g.add(GEO.sph, hc, 0, .09, -.11, 0, 0, 0, .035, .035, .035); g.add(GEO.sph, hc, 0, .01, -.13, .3, 0, 0, .03, .1, .03); break;
      case 'bun': cap(1.04, .52); g.add(GEO.sph, hc, 0, .16, -.09, 0, 0, 0, .045, .042, .045); break;
      case 'curly': for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), e = rnd(.1, 1.2); g.add(GEO.sphL, hc, Math.cos(a) * Math.cos(e) * .095, .12 + Math.sin(e) * .1, Math.sin(a) * Math.cos(e) * .1 - .01, 0, 0, 0, .04, .04, .04); } break;
      case 'mohawk': cap(1.01, .5, .102, darken(hc, .7)); g.add(GEO.box, hc, 0, .215, -.01, 0, 0, 0, .025, .06, .2); break;
      case 'afro': g.add(GEO.sph, hc, 0, .15, -.01, 0, 0, 0, .14, .13, .14); break;
    }
    // la barba va pintada en la textura de la cara (más natural que una pieza 3D)
    if (L.hat === 'cap') { g.add(hg("Sphere(1, 16, 10, 0, TAU, 0, PI * .5)", () => new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, PI * .5)), L.top2, 0, .135, -.005, 0, 0, 0, .1, .085, .11); g.add(GEO.box, L.top2, 0, .14, .1, -.15, 0, 0, .15, .012, .09); }
    if (L.hat === 'beanie') g.add(hg("Sphere(1, 16, 10, 0, TAU, 0, PI * .55)", () => new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, PI * .55)), L.top2, 0, .13, -.005, -.1, 0, 0, .1, .11, .11);
    if (L.hat === 'police') { g.add(hg("Cylinder(.105, .1, .07, 16)", () => new THREE.CylinderGeometry(.105, .1, .07, 16)), 0x0c1430, 0, .2, -.005); g.add(GEO.box, 0x0c1430, 0, .17, .095, -.2, 0, 0, .17, .012, .08); g.add(GEO.box, 0xd8c060, 0, .21, .1, 0, 0, 0, .03, .03, .01); g.add(GEO.box, 0xf2f2f2, 0, .175, 0, 0, 0, 0, .212, .015, .2); }
    if (L.glasses) { for (const s of [-1, 1]) g.add(hg("Torus(.017, .003, 4, 10)", () => new THREE.TorusGeometry(.017, .003, 4, 10)), 0x111111, s * .034, .107, .1); g.add(GEO.box, 0x111111, 0, .108, .1, 0, 0, 0, .02, .003, .003); for (const s of [-1, 1]) g.add(GEO.box, 0x111111, s * .07, .108, .06, 0, s * .2, 0, .003, .003, .08); }
    void hair0; // con modelo 3D real no se añade nada procedural encima
    H.headMesh = mesh(g, head); }
  // ---- brazos ----
  const armL = (s) => {
    const sh = grp(s > 0 ? 'shL' : 'shR', chest, s * .2 * sx * fat, .245, 0);
    { const g = new GB(); g.add(hg('ua', () => limbGeo(.05, .041, .28, .006)), sk, 0, 0, 0, 0, 0, 0, fat, 1, fat);
      if (sleeveL > 0) g.add(hg('ua' + sleeveL, () => limbGeo(.055, .047, .28 * Math.min(1, sleeveL * 1.6) - .02, .004)), tc, 0, .005, 0, 0, 0, 0, fat, 1, fat);
      if (L.top === 'police' || L.top === 'tee') g.add(GEO.box, L.top === 'police' ? 0xd8c060 : darken(tc, .85), s * .052, -.08, 0, 0, 0, 0, .006, .05, .04);
      mesh(g, sh); }
    const el = grp(s > 0 ? 'elL' : 'elR', sh, 0, -.28, 0);
    { const g = new GB(); g.add(hg('fa', () => limbGeo(.04, .031, .25, .006)), sk);
      if (sleeveL >= 1) g.add(hg('fas', () => limbGeo(.049, .04, .23, .002)), tc, 0, .005, 0);
      if (sleeveL >= 1) g.add(hg("Cylinder(.041, .041, .03, 10)", () => new THREE.CylinderGeometry(.041, .041, .03, 10)), L.top === 'suit' ? 0xf4f4f4 : darken(tc, .8), 0, -.225, 0);
      if (s < 0 && !opts.noWatch && Math.random() < .5) g.add(hg("Cylinder(.034, .034, .02, 10)", () => new THREE.CylinderGeometry(.034, .034, .02, 10)), 0x222222, 0, -.2, 0);
      mesh(g, el); }
    const hand = grp(s > 0 ? 'hL' : 'hR', el, 0, -.255, 0);
    { const g = new GB(); g.add(GEO.sph, sk, 0, -.045, 0, 0, 0, 0, .023, .05, .041);
      for (let k = 0; k < 4; k++) g.add(hg('fing', () => limbGeo(.0095, .008, .055, 0, 6)), sk, -s * .0, -.09, -.027 + k * .018, .25, 0, 0, 1, 1, 1);
      g.add(hg('thumb', () => limbGeo(.011, .009, .045, 0, 6)), sk, -s * .0 + 0, -.035, .038, -.6, 0, s * .4);
      mesh(g, hand); }
    return { sh, el, hand };
  };
  armL(1); armL(-1);
  // arma en la mano derecha
  H.grip = grp('grip', B.hR, 0, -.075, .01); H.grip.rotation.x = PI / 2;
  H.lgrip = grp('lgrip', B.hL, 0, -.075, .01); H.lgrip.rotation.x = PI / 2;
  // ---- piernas ----
  for (const s of [1, -1]) {
    const th = grp(s > 0 ? 'thL' : 'thR', hips, s * .092 * fat * (L.sex ? 1.05 : 1), -.04, 0);
    const legC = legSkin ? sk : lc;
    { const g = new GB(); g.add(hg('th' + (L.sex ? 'f' : 'm'), () => limbGeo(L.sex ? .082 : .078, .055, .43, .008)), legC, 0, 0, 0, 0, 0, 0, fat, 1, fat);
      if (legSkin === 'shorts') g.add(hg('ths', () => limbGeo(.088, .07, .22, .002)), lc, 0, .01, 0, 0, 0, 0, fat, 1, fat);
      if (L.legs === 'tracksuit') g.add(GEO.box, 0xf2f2f2, s * .075 * fat, -.2, 0, 0, 0, 0, .006, .4, .012);
      if (L.legs === 'jeans') g.add(GEO.box, darken(lc, .8), s * .07 * fat, -.15, -.01, 0, 0, 0, .004, .3, .006);
      mesh(g, th); }
    const kn = grp(s > 0 ? 'knL' : 'knR', th, 0, -.43, 0);
    { const g = new GB(); g.add(hg('sh', () => limbGeo(.055, .038, .42, .012)), legSkin ? sk : lc);
      if (L.legs === 'tracksuit') g.add(GEO.box, 0xf2f2f2, s * .055, -.2, 0, 0, 0, 0, .006, .4, .012);
      mesh(g, kn); }
    const ft = grp(s > 0 ? 'ftL' : 'ftR', kn, 0, -.43, 0);
    { const g = new GB(), sc = L.shoeC, sole = L.shoe === 'sneaker' ? 0xf2f2f2 : 0x1a1a1a;
      g.add(GEO.sph, sc, 0, -.025, .04, 0, 0, 0, .048, .042, .12); g.add(GEO.box, sole, 0, -.062, .04, 0, 0, 0, .095, .022, .25);
      g.add(GEO.sph, sc, 0, -.035, .12, 0, 0, 0, .046, .034, .05);
      if (L.shoe === 'boot') g.add(hg("Cylinder(.05, .052, .1, 10)", () => new THREE.CylinderGeometry(.05, .052, .1, 10)), sc, 0, .02, 0);
      if (L.shoe === 'sneaker') g.add(GEO.box, 0xffffff, s * .047, -.03, .04, 0, 0, 0, .004, .02, .1);
      mesh(g, ft); }
  }
  // armas
  H.weapons = {};
  H.setWeapon = (id) => setHumanWeapon(H, id);
  R.userData.human = H;
  if (useSkin) attachSkin(H, L);
  return H;
}
function setHumanWeapon(H, id) {
  if (H.wid === id) return; H.wid = id;
  if (H.held) { H.held.parent && H.held.parent.remove(H.held); H.held = null; }
  if (!id || id === 'fists') return;
  const m = weaponMesh(id); if (!m) return;
  H.grip.add(m); H.held = m;
}
function disposeHuman(H) { if (H.root.parent) H.root.parent.remove(H.root); for (const m of H.meshes) m.geometry.dispose(); }

// ---------------------------------------------------------------------
//  ANIMACIÓN
// ---------------------------------------------------------------------
const _iv = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
const _iq = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
const _im = new THREE.Matrix4(), DOWNV = new THREE.Vector3(0, -1, 0);
function lr(o, x, y, z, k) { const r = o.rotation; r.x += (x - r.x) * k; r.y += (y - r.y) * k; r.z += (z - r.z) * k; }
// IK de dos huesos: hombro → codo → muñeca apuntando a target (mundo), plano de flexión hacia pole (mundo)
const ikLb = el => { const h = el.children.find(c => /^h[LR]$/.test(c.name)); return h ? h.position.length() : .255; };
function ik2(sh, el, tW, pW, la = el.position.length() || .28, lb = ikLb(el)) {
  const par = sh.parent; par.updateWorldMatrix(true, false);
  const T = par.worldToLocal(_iv[0].copy(tW)), P = par.worldToLocal(_iv[1].copy(pW)), S = sh.position;
  const D = _iv[2].subVectors(T, S); let d = D.length(); d = cl(d, .05, (la + lb) * .999); D.normalize();
  const ca = cl((la * la + d * d - lb * lb) / (2 * la * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
  const pd = _iv[3].subVectors(P, S); pd.addScaledVector(D, -pd.dot(D)); if (pd.lengthSq() < 1e-8) pd.set(0, 0, -1); pd.normalize();
  const dirE = _iv[4].copy(D).multiplyScalar(ca).addScaledVector(pd, sa).normalize();
  sh.quaternion.setFromUnitVectors(DOWNV, dirE);
  const E = _iv[5].copy(S).addScaledVector(dirE, la), TE = _iv[6].copy(S).addScaledVector(D, d).sub(E);
  TE.applyQuaternion(_iq[0].copy(sh.quaternion).invert()).normalize();
  el.quaternion.setFromUnitVectors(DOWNV, TE);
}
// orienta la mano: -y de la mano → dir, +z → up
function orientHand(hand, dirW, upW) {
  const y = _iv[0].copy(dirW).negate().normalize(), z = _iv[1].copy(upW); z.addScaledVector(y, -z.dot(y)).normalize(); const x = _iv[2].crossVectors(y, z);
  _im.makeBasis(x, y, z); _iq[1].setFromRotationMatrix(_im);
  hand.parent.getWorldQuaternion(_iq[2]); hand.quaternion.copy(_iq[2].invert().multiply(_iq[1]));
}
const _aim = new THREE.Vector3(), _up = new THREE.Vector3(), _tg = new THREE.Vector3(), _pl = new THREE.Vector3(), _rt = new THREE.Vector3(), _fg = new THREE.Vector3();
// s: { mode, spd, ph, run, air, wclass, aim, pitch, yawOff, punch, swing, fire, reload, hands, cower, talk, phone, carry, seat:{wheel:[..]}, lean }
function animHuman(H, s, dt) { if (typeof lifeLook === 'function') lifeLook(H, s, dt); animHumanProc(H, s, dt); H.st = s; if (H.skin) { skinSync(H); if (typeof lifeFace === 'function') { lifeFace(H, s, dt); lifeHair(H, dt); } } }
// zancada (dos pasos) según velocidad, como en la gente real
const sstep = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
function strideLen(sp) { return cl(.45 + .75 * sp - .03 * sp * sp, .55, 4.6); }
function gaitDims(H) { const B = H.b; return { a: B.knL.position.length(), b: B.ftL.position.length(), ty: B.thL.position.y, ank: Math.max(.05, .94 + B.thL.position.y - B.knL.position.length() - B.ftL.position.length()), toe: .12 }; }
function animHumanProc(H, s, dt) {
  const B = H.b, k = damp(14, dt), kf = damp(22, dt); H.t += dt;
  const sp = s.spd || 0, amp = cl(sp / 1.5, 0, 1), run = cl((sp - 2.6) / 3.2, 0, 1), ph = s.ph || 0, t = H.t;
  const wA = amp * (1 - run * .6), rA = run;
  let hy = .94, hx = 0, hry = 0, hrz = 0, spx = 0, spy = 0, chx = 0, chy = 0, chz = 0, hdx = -(H.lkP || 0), hdy = (s.lookY || 0) + (H.lkY || 0), nkx = 0;
  let tL = 0, tR = 0, tLz = .02, tRz = -.02, kL = .05, kR = .05, fL = 0, fR = 0;
  let aL = [.06, 0, .1], aR = [.06, 0, -.1], eL = -.12, eR = -.12, hLr = [0, 0, 0], hRr = [0, 0, 0];
  let ikMode = null;
  const mode = s.mode || 'loco'; if (mode !== 'loco') H.body.position.x = 0;
  if (mode === 'loco') {
    // ---- marcha con pies plantados: cada pie sigue una trayectoria (apoyo → despegue → vuelo → talón)
    //      y la pierna se resuelve con IK, así no patinan y la rodilla/tobillo se doblan como en la realidad
    const GD = H.gait || (H.gait = gaitDims(H)), p0 = ((ph / TAU) % 1 + 1) % 1, Ls = strideLen(sp) * cl(sp / .25, 0, 1);
    const beta = .61 - .33 * run, half = Ls * beta / 2, fOff = -.02 - .15 * run;
    const foot = (p, o) => {
      if (p < beta) { const u = p / beta; o.f = half * (1 - 2 * u) + fOff; o.st = 1; o.u = u;
        o.pt = u < .16 ? -.24 * (1 - u / .16) * (1 - run * .7) : u > .58 ? (.6 - .2 * run) * sstep((u - .58) / .42) : 0; }
      else { const v = (p - beta) / (1 - beta); o.st = 0; o.u = v;
        // andar: arco bajo; correr: el talón sube hacia el glúteo, la rodilla tira hacia delante y el pie baja bajo el cuerpo
        const fw = -half * Math.cos(PI * v) + fOff, yw = .09 * Math.sin(PI * Math.pow(v, .75));
        let fr = fw, yr = yw;
        if (run > 0) { const Lg = GD.a + GD.b, K = [[0, -half + fOff, 0], [.34, -.3 * Lg, .5 * Lg], [.7, .16 * Lg, .3 * Lg], [1, half + fOff, 0]];
          let i = 0; while (i < 2 && v > K[i + 1][0]) i++; const q = sstep((v - K[i][0]) / (K[i + 1][0] - K[i][0]));
          fr = lerp(K[i][1], K[i + 1][1], q); yr = lerp(K[i][2], K[i + 1][2], q); }
        o.f = lerp(fw, fr, run); o.swy = lerp(yw, yr, run) * amp;
        o.pt = lerp(.6 - .2 * run, -.24 * (1 - run * .7), sstep(v)) * (1 - .5 * run * Math.sin(PI * v)); }
      o.y = GD.ank + (o.pt > 0 ? GD.toe * Math.sin(o.pt) : -o.pt * .03) + (o.st ? 0 : o.swy);
      return o; };
    const FL = foot(p0, H._fl || (H._fl = {})), FR = foot((p0 + .5) % 1, H._fr || (H._fr = {}));
    // cadera: péndulo al andar (alta en apoyo medio), compresión al correr; nunca por encima de lo que alcanzan las piernas
    const Lr = (GD.a + GD.b) * (.985 + .01 * run);
    let hyD = .94 - .012 * wA - .025 * rA;
    for (const F of [FL, FR]) if (F.st) hyD -= .045 * rA * Math.sin(PI * F.u); else if (!FL.st && !FR.st) hyD += .0;
    let lim = 9; for (const F of [FL, FR]) if (F.st) lim = Math.min(lim, F.y + Math.sqrt(Math.max(.01, Lr * Lr - F.f * F.f)) - GD.ty);
    hy = amp > .02 ? Math.min(hyD, lim) : .94;
    const leg = (F) => { const d = hy + GD.ty - F.y, D = cl(Math.hypot(F.f, d), .2, (GD.a + GD.b) * .999), ph2 = Math.atan2(F.f, d);
      const al = Math.acos(cl((GD.a * GD.a + D * D - GD.b * GD.b) / (2 * GD.a * D), -1, 1)), kn = PI - Math.acos(cl((GD.a * GD.a + GD.b * GD.b - D * D) / (2 * GD.a * GD.b), -1, 1));
      const th = -(ph2 + al); return [th, kn, F.pt - (th + kn)]; };
    if (amp > .02) { [tL, kL, fL] = leg(FL); [tR, kR, fR] = leg(FR); }
    // tronco: pelvis gira con la pierna que avanza, hombros al revés, brazos contrarios a las piernas
    const c = Math.cos(TAU * p0), ca = Math.cos(TAU * (p0 - .05)), s2 = Math.sin(TAU * p0);
    hry = -c * (.1 * wA + .13 * rA); chy = c * (.19 * wA + .3 * rA); hrz = s2 * .03 * wA;
    H.body.position.x = lerp(H.body.position.x, (FL.st && !FR.st ? 1 : FR.st && !FL.st ? -1 : 0) * .018 * wA, damp(6, dt));
    spx = .03 * wA + .26 * rA; hdx = -spx * .75 + Math.sin(TAU * p0 * 2) * .015 * amp; hdy -= (hry + chy) * .8;
    const aA = .3 * wA + .7 * rA;
    aL = [ca * aA - .02 * wA - .06 * rA, 0, .06 + .08 * rA]; aR = [-ca * aA - .02 * wA - .06 * rA, 0, -.06 - .08 * rA];
    eL = -.14 - .12 * wA - Math.max(0, -ca) * .3 * wA - 1.5 * rA - Math.max(0, -ca) * .25 * rA; eR = -.14 - .12 * wA - Math.max(0, ca) * .3 * wA - 1.5 * rA - Math.max(0, ca) * .25 * rA;
    if (amp < .1) { // reposo: respiración, peso, mirar alrededor
      const br = 0; H.body.position.x *= .9; hrz = Math.sin(t * .35) * .02; hx = 0; tL = .02 + Math.sin(t * .35) * .02; tR = -.01;
      hdy += Math.sin(t * .23 + H.hs * 9) * .35 * (s.lookAround === false ? 0 : 1) * (1 - (H.lkW || 0)); hdx += Math.sin(t * .17) * .05;
      aL = [.04 + br, 0, .1]; aR = [.04 - br, 0, -.1]; eL = -.15; eR = -.15;
    }
    // inclinación en las curvas, aterrizaje y respiración agitada
    const tl = cl(-(s.turn || 0) * sp * .012, -.22, .22); hrz += tl; chz = (chz || 0) - tl * .5;
    if (s.land > 0) { const q = Math.sin(s.land / .5 * PI); hy -= .12 * q; kL += .6 * q; kR += .6 * q; tL -= .35 * q; tR -= .35 * q; spx += .15 * q; }
    if ((s.tired || 0) > .6 && amp < .3) { const br = Math.sin(t * 6) * .03 * s.tired; chx += br; spx += .06 * s.tired; hdx += br * .5; }
    if (s.air) { tL = -.75; tR = .1; kL = 1.1; kR = .55; fL = -.2; fR = .2; aL = [-.5, 0, .6]; aR = [-.3, 0, -.6]; eL = -.6; eR = -.6; hy = .94; spx = .05; }
    if (s.crouch) { hy = .62; tL = -1.25; tR = -1.1; kL = 2.0; kR = 2.0; fL = -.65; fR = -.85; spx = .35; hdx = -.25; }
  } else if (mode === 'swim') {
    // a braza, hundido hasta los hombros: pataleo de rana y brazada; parado, se mantiene a flote "pedaleando"
    const st = t * (s.run ? 7 : 4.4) + H.hs * 9, mv = cl(sp / 1.2, 0, 1), c = Math.sin(st), sc = Math.cos(st);
    tL = -.35 + c * .35; tR = -.35 - c * .35; tLz = .18; tRz = -.18; kL = .5 + Math.max(0, sc) * .7; kR = .5 + Math.max(0, -sc) * .7; fL = .45; fR = .45;
    spx = .2 + .6 * mv; hdx = -spx * .95; hy = .94;
    if (mv > .1) { aL = [-1.5 - c * .35, 0, .3 + sc * .6]; aR = [-1.5 - c * .35, 0, -.3 - sc * .6]; eL = -.2 - Math.max(0, c) * 1.0; eR = eL; chx = -c * .06; }
    else { const q = Math.sin(t * 2.3); aL = [-.3, 0, .95 + q * .3]; aR = [-.3, 0, -.95 - q * .3]; eL = -.7; eR = -.7; hdy += Math.sin(t * .4) * .3; }
  } else if (mode === 'seat' || mode === 'moto') {
    const m = mode === 'moto';
    hy = s.seatY != null ? s.seatY : .52;
    tL = m ? -1.15 : -1.45; tR = tL; tLz = m ? .32 : .08; tRz = -tLz; kL = m ? 1.85 : 1.35; kR = kL; fL = m ? -.5 : .1; fR = fL;
    spx = m ? .45 : -.12; hdx = -spx * .8;
    if (s.wheel) ikMode = 'wheel';
    else { aL = [-1.1, 0, .1]; aR = [-1.1, 0, -.1]; eL = -.5; eR = -.5; }
  } else if (mode === 'bike') {
    hy = .96; const c = Math.sin(ph), e = Math.sin(ph + PI);
    tL = -.95 + c * .5; tR = -.95 + e * .5; kL = 1.15 - c * .55; kR = 1.15 - e * .55; fL = -.15; fR = -.15; spx = .55; hdx = -.5;
    if (s.wheel) ikMode = 'wheel';
  } else if (mode === 'dead') {
    hy = .94; spx = 0; tL = -.1; tR = .15; tLz = .25; tRz = -.2; kL = .2; kR = .1; aL = [-.3, 0, 1.3]; aR = [.2, 0, -1.1]; eL = -.3; eR = -.5; hdy = .5;
  } else if (mode === 'sleep') {
    hy = .94; tL = -.05; tR = 0; kL = .3; kR = .2; aL = [0, 0, .25]; aR = [-.4, 0, -.2]; eL = -.6; eR = -1.2; hdy = .3;
  } else if (mode === 'cower') {
    hy = .5; tL = -1.6; tR = -1.5; kL = 2.3; kR = 2.3; fL = -.7; fR = -.8; spx = .65; hdx = .3; aL = [-2.2, 0, .5]; aR = [-2.2, 0, -.5]; eL = -1.9; eR = -1.9;
  } else if (mode === 'sit') {
    hy = .5; tL = -1.5; tR = -1.5; kL = 1.5; kR = 1.5; fL = 0; fR = 0; spx = -.05; aL = [-.4, 0, .1]; aR = [-.4, 0, -.1]; eL = -.9; eR = -.9;
  }
  // ---- capa superior (brazos) ----
  const wc = s.wclass || 0; // 0 nada,1 pistola,2 larga,3 cuerpo a cuerpo,4 lanzable
  if (mode === 'loco' && !s.crouch) {
    if (s.dance) { const b = Math.sin(t * 7.5), b2 = Math.sin(t * 3.75 + H.hs * 20); B.hips.position.y += 0; hy = .9 + Math.abs(b) * .05; hry = b2 * .3; chy = -b2 * .25; hrz = b * .06; aL = [-1.2 - b * .9, 0, .5 + b2 * .3]; aR = [-1.2 + b * .9, 0, -.5 + b2 * .3]; eL = -1.2 + b * .4; eR = -1.2 - b * .4; kL = .3 + Math.max(0, b) * .5; kR = .3 + Math.max(0, -b) * .5; tL = -kL * .5; tR = -kR * .5; hdx = b * .12; }
    else if (s.hands) { aL = [-2.85, 0, .35]; aR = [-2.85, 0, -.35]; eL = -.5; eR = -.5; }
    else if (s.carry) { aL = [-.9, 0, .25]; aR = [-.9, 0, -.25]; eL = -.9; eR = -.9; chx += .05; }
    else if (s.bags) { aL = [.1, 0, .25]; aR = [.1, 0, -.25]; eL = -.3; eR = -.3; }
    else if (s.phone) { aR = [-.55, .2, -.55]; eR = -2.4; hdy += .2; }
    else if (s.talk) { const g = Math.sin(t * 3.1), g2 = Math.sin(t * 2.3 + 1); aR = [-.45 + g * .2, 0, -.25]; eR = -1.3 + g2 * .3; aL = [-.2 + g2 * .15, 0, .2]; eL = -.9 + g * .2; hdx += Math.sin(t * 2) * .05; }
    else if (s.punch > 0) { // puñetazo alterno
      const p = 1 - s.punch / .32, ext = Math.sin(cl(p * 1.4, 0, 1) * PI), left = s.punchSide;
      const guardA = [-1.1, 0, .2], guardE = -2.1;
      if (left) { aL = [-1.5 * ext - (1 - ext) * 1.1, 0, .05]; eL = -2.1 * (1 - ext) - .1; aR = [-1.1, 0, -.2]; eR = -2.1; chy = .35 * ext; }
      else { aR = [-1.5 * ext - (1 - ext) * 1.1, 0, -.05]; eR = -2.1 * (1 - ext) - .1; aL = guardA; eL = guardE; chy = -.4 * ext; }
      spx += .1;
    }
    else if (wc === 0 && s.aim) { aL = [-1.1, 0, .2]; aR = [-1.1, 0, -.2]; eL = -2.1; eR = -2.1; spx += .08; }
    else if (wc === 3) {
      if (s.swing > 0) { const p = 1 - s.swing / .5, a = p < .35 ? p / .35 : 1 - (p - .35) / .65; aR = [-2.6 * a + (1 - a) * -1.2 + (p > .35 ? (p - .35) * 3.5 : 0), 0, -.4]; eR = -1.0 * a - .2; chy = -.6 * a + (p > .35 ? (p - .35) * 1.6 : 0); aL = [-.6, 0, .3]; eL = -1.2; }
      else { const swg = Math.sin(ph) * (.3 * wA + .6 * rA); aR = [s.aim ? -1.3 : -.25 + swg, 0, -.15]; eR = s.aim ? -1.4 : -.55 - .5 * rA; hRr = [s.aim ? 0 : -.2 - swg * .3, 0, 0]; }
    }
    else if (wc === 4 && s.swing > 0) { const p = 1 - s.swing / .6; aR = [p < .5 ? -2.6 * p * 2 : -2.6 + (p - .5) * 4, 0, -.3]; eR = p < .5 ? -1.6 : -.3; }
    else if (wc === 1 && !s.aim) { const swg = Math.sin(ph) * (.22 * wA + .5 * rA); aR = [-.22 + swg, 0, -.12]; eR = -.45 - .7 * rA; hRr = [-.35, 0, 0]; }
    else if (wc === 1 || wc === 2) ikMode = 'gun';
  }
  // forma de andar de cada uno: braceo, postura (los mayores, encorvados) y balanceo
  const GP = H.gp || (H.gp = (() => { const old = Math.max(0, (H.look.age || 0) - .55); return { arm: rnd(.75, 1.25) * (1 - old * .7), lean: rnd(-.03, .06) + old * .3, sway: rnd(.6, 1.4) }; })());
  if (mode === 'loco' && !s.crouch && !s.air) { spx += GP.lean; hdx -= GP.lean * .7; if (amp > .1 && !wc) { aL[0] = aL[0] * GP.arm; aR[0] = aR[0] * GP.arm; } hry *= GP.sway; hrz *= GP.sway; }
  // respiración: siempre, más rápida y honda si corre o está cansado
  { const rate = .27 + .5 * run + .25 * amp + .6 * (s.tired || 0) * (mode === 'loco' ? 1 : 0); H.brp = ((H.brp || 0) + dt * TAU * rate) % TAU;
    const inh = Math.sin(H.brp), dep = mode === 'dead' ? 0 : .014 + .02 * run + .015 * (s.tired || 0);
    chx -= inh * dep; spx -= inh * dep * .4; hdx += inh * dep * .9; if (!s.aim) { aL[2] += inh * dep * .5; aR[2] -= inh * dep * .5; } }
  // aplicar
  B.hips.position.y += (hy - B.hips.position.y) * (mode === 'loco' && amp > .1 ? damp(40, dt) : kf);
  lr(B.hips, hx, hry, hrz, k); lr(B.spine, spx * .5, spy, 0, k); lr(B.chest, spx * .5 + chx + (s.pitch && ikMode === 'gun' ? -s.pitch * .25 : 0), chy + (ikMode === 'gun' && wc === 2 ? .45 : 0), chz, k);
  lr(B.neck, nkx, hdy * .4, 0, k); lr(B.head, hdx + (ikMode === 'gun' ? -s.pitch * .5 : 0), hdy * .6 - (ikMode === 'gun' && wc === 2 ? .45 : 0), 0, k);
  const kl = mode === 'loco' && amp > .1 && !s.air ? damp(45, dt) : k;
  lr(B.thL, tL, 0, tLz, kl); lr(B.thR, tR, 0, tRz, kl); lr(B.knL, kL, 0, 0, kl); lr(B.knR, kR, 0, 0, kl); lr(B.ftL, fL, 0, 0, kl); lr(B.ftR, fR, 0, 0, kl);
  if (!ikMode) {
    lr(B.shL, aL[0], aL[1], aL[2], k); lr(B.shR, aR[0], aR[1], aR[2], k); lr(B.elL, eL, 0, 0, k); lr(B.elR, eR, 0, 0, k);
    lr(B.hL, hLr[0], hLr[1], hLr[2], k); lr(B.hR, hRr[0], hRr[1], hRr[2], k);
    if (H.grip) H.grip.rotation.x = PI / 2 + (wc === 3 ? 0 : 0);
  } else {
    H.root.updateWorldMatrix(true, true);
    if (ikMode === 'gun') {
      // dirección de apuntado en mundo
      const yaw = H.root.rotation.y + (s.yawOff || 0), pit = s.aim ? (s.pitch || 0) : -.55;
      _aim.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit));
      if (wc === 2 && !s.aim) { _aim.set(Math.sin(yaw - .6) * .8, -.55, Math.cos(yaw - .6) * .8).normalize(); }
      _up.set(0, 1, 0); _rt.crossVectors(_aim, _up).normalize(); // derecha
      const sc = H.hs;
      B.chest.getWorldPosition(_tg); const shY = _tg.y + .26 * sc;
      const base = _iv[7].set(H.root.position.x, shY, H.root.position.z);
      if (wc === 1) {
        _tg.copy(base).addScaledVector(_aim, s.aim ? .5 * sc : .25 * sc).addScaledVector(_rt, s.aim ? .02 : .12).add(_up.set(0, s.aim ? -.06 : -.22, 0));
      } else {
        _tg.copy(base).addScaledVector(_aim, (s.aim ? .26 : .18) * sc).addScaledVector(_rt, s.aim ? .17 : .14).add(_up.set(0, s.aim ? -.04 : -.12, 0));
      }
      if (!s.aim && amp > .1) { const b2 = Math.sin(ph * 2) * (.015 * wA + .035 * rA), sw2 = Math.sin(ph) * (.02 * wA + .05 * rA); _tg.y += b2; _tg.addScaledVector(_rt, sw2); }
      if (s.fire > 0) _tg.addScaledVector(_aim, -s.fire * .5);
      _pl.copy(_tg).addScaledVector(_rt, .5).add(_up.set(0, -.6, 0)).addScaledVector(_aim, -.3);
      ik2(B.shR, B.elR, _tg, _pl);
      B.elR.updateWorldMatrix(true, false);
      _up.set(0, 1, 0); if (s.fire > 0) _aim.y += s.fire * .25;
      orientHand(B.hR, _aim, _up);
      // mano izquierda al guardamanos / empuñadura
      B.hR.updateWorldMatrix(true, true);
      if (H.held && H.held.userData.fore && !s.reload) {
        _fg.copy(H.held.userData.fore); H.held.localToWorld(_fg);
        const pole = _iv[6].copy(_fg).addScaledVector(_rt, -.6).add(_up.set(0, -.7, 0));
        ik2(B.shL, B.elL, _fg, pole); B.elL.updateWorldMatrix(true, false);
        _up.set(0, 1, 0); orientHand(B.hL, _iv[5].copy(_aim).addScaledVector(_rt, .9).normalize(), _up);
      } else if (s.reload) {
        _fg.copy(_tg).add(_up.set(0, -.12, 0)).addScaledVector(_rt, -.08); ik2(B.shL, B.elL, _fg, _iv[6].copy(_fg).addScaledVector(_rt, -.5).add(_up.set(0, -.6, 0)));
      } else { lr(B.shL, aL[0], aL[1], aL[2], k); lr(B.elL, eL, 0, 0, k); }
    } else if (ikMode === 'wheel' && s.wheel) {
      for (const [side, sh, el, hd] of [[1, B.shL, B.elL, B.hL], [-1, B.shR, B.elR, B.hR]]) {
        const wp = side > 0 ? s.wheel[0] : s.wheel[1];
        _tg.copy(wp); _pl.copy(wp).add(_up.set(side * .4, -.5, -.3).applyQuaternion(H.root.getWorldQuaternion(_iq[0])));
        ik2(sh, el, _tg, _pl); el.updateWorldMatrix(true, false);
        _aim.copy(s.wheelDir || _up.set(0, 0, 1)); _up.set(0, 1, 0); orientHand(hd, _aim, _up);
      }
    }
  }
}
// pose sentado en vehículo (puntos del volante en mundo)
function humanFaceTalk(H, on) { if (H.b.head && on) H.b.head.rotation.x += Math.sin(H.t * 18) * .015; }
