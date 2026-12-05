// =====================================================================
//  inside.js — interiores para TODOS los edificios
//  · Cualquier fachada (edificios reales de OSM, procedurales y monumentos)
//    tiene puerta: E junto a la pared → portal, piso, oficina, iglesia, bar…
//  · 17 interiores nuevos, construidos la primera vez que se entra (no cuestan
//    nada al arrancar) y pintados distinto en cada edificio.
//  · Los interiores antiguos (tiendas, casa, club…) ganan rodapiés, molduras,
//    cuadros, ventanas con vistas, plantas, extintor y cartel de salida.
// =====================================================================
const IN2 = { I: {}, shops: {}, slot: 0, base: { x: -40000, z: 40500 } };

// ---------------------------------------------------------------- materiales y texturas (una sola vez)
let IM = null;
function in2Mats() {
  if (IM) return IM;
  const noise = (g, w, h, n, a, cols) => { for (let i = 0; i < n; i++) { g.fillStyle = cols ? cols[i % cols.length] : `rgba(0,0,0,${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
  const T = (fn, w = 256, h = 256) => canvasTex(w, h, fn);
  const tex = {
    parquet: T((g, w, h) => { for (let j = 0; j < 16; j++) { const off = (j % 2) * 64 + (j * 37 % 64); for (let i = -1; i < 3; i++) { const l = 30 + Math.random() * 18; g.fillStyle = `hsl(${26 + Math.random() * 8},${42 + Math.random() * 14}%,${l}%)`; g.fillRect(i * 128 + off, j * 16, 128, 16); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * 128 + off, j * 16, 1, 16); } g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, j * 16, w, 1); for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(40,20,5,.12)'; g.fillRect(Math.random() * w, j * 16 + Math.random() * 16, 20 + Math.random() * 40, 1); } } }),
    marble: T((g, w, h) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#2b2a2c' : '#e9e3d6'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(120,110,100,.25)'; for (let k = 0; k < 40; k++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += Math.random() * 30 - 15; y += Math.random() * 30 - 15; g.lineTo(x, y); } g.stroke(); } g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 64, 0, 1, h); g.fillRect(0, i * 64, w, 1); } }),
    terrazo: T((g, w, h) => { g.fillStyle = '#cfc6b6'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, 0, ['#a49a8a', '#e8e2d6', '#7a7268', '#b8a48a', '#f2eee6']); g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i <= 2; i++) { g.fillRect(i * 128, 0, 1, h); g.fillRect(0, i * 128, w, 1); } }),
    hidraulica: T((g, w, h) => { const S = 64; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * S, y = j * S; g.fillStyle = '#e6dccb'; g.fillRect(x, y, S, S); g.fillStyle = '#8a2e22'; g.beginPath(); g.arc(x, y, S * .42, 0, PI * 2); g.arc(x + S, y, S * .42, 0, PI * 2); g.arc(x, y + S, S * .42, 0, PI * 2); g.arc(x + S, y + S, S * .42, 0, PI * 2); g.fill(); g.fillStyle = '#2f4a5a'; g.beginPath(); g.moveTo(x + S / 2, y + 10); g.lineTo(x + S - 10, y + S / 2); g.lineTo(x + S / 2, y + S - 10); g.lineTo(x + 10, y + S / 2); g.fill(); g.fillStyle = '#d9b45a'; g.beginPath(); g.arc(x + S / 2, y + S / 2, 7, 0, PI * 2); g.fill(); } g.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i <= 4; i++) { g.fillRect(i * S, 0, 1, h); g.fillRect(0, i * S, w, 1); } }),
    carpet: T((g, w, h) => { g.fillStyle = '#4a5260'; g.fillRect(0, 0, w, h); noise(g, w, h, 9000, 0, ['#3e4552', '#565e6c', '#444b58']); g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 64, 0, 1, h); g.fillRect(0, i * 64, w, 1); } }),
    concrete: T((g, w, h) => { g.fillStyle = '#8e8c88'; g.fillRect(0, 0, w, h); noise(g, w, h, 7000, 0, ['#83817c', '#9a9894', '#7a7874']); g.strokeStyle = 'rgba(40,40,40,.25)'; for (let k = 0; k < 5; k++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += Math.random() * 24 - 12; y += Math.random() * 24 - 12; g.lineTo(x, y); } g.stroke(); } g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }),
    tileW: T((g, w, h) => { const S = 32; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const l = 92 + Math.random() * 5; g.fillStyle = `hsl(200,8%,${l}%)`; g.fillRect(i * S, j * S, S, S); } g.fillStyle = '#b8bcbe'; for (let i = 0; i <= 8; i++) { g.fillRect(i * S, 0, 2, h); g.fillRect(0, i * S, w, 2); } }),
    stone: T((g, w, h) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const l = 70 + Math.random() * 10; g.fillStyle = `hsl(38,14%,${l}%)`; g.fillRect(i * 128 + (j % 2) * 64, j * 64, 128, 64); g.fillRect(i * 128 + (j % 2) * 64 - 256, j * 64, 128, 64); } noise(g, w, h, 3000, .12); g.fillStyle = 'rgba(0,0,0,.25)'; for (let j = 0; j <= 4; j++) g.fillRect(0, j * 64, w, 1); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) g.fillRect(i * 128 + (j % 2) * 64, j * 64, 1, 64); }),
    red: T((g, w, h) => { g.fillStyle = '#8a1622'; g.fillRect(0, 0, w, h); noise(g, w, h, 6000, 0, ['#7a1420', '#9a1c28', '#84141f']); g.strokeStyle = '#c9a03e'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); }),
    gotele: T((g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = Math.random() * w, y = Math.random() * h, r = 1 + Math.random() * 2.2; g.fillStyle = 'rgba(0,0,0,.07)'; g.beginPath(); g.arc(x + .8, y + .8, r, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, y, r * .8, 0, PI * 2); g.fill(); } }),
  };
  const em = (c, i = 1.6, map = null) => new THREE.MeshStandardMaterial({ color: map ? 0xffffff : 0x111111, map, emissive: c, emissiveMap: map, emissiveIntensity: i, roughness: .4 });
  // cuadros
  const paint = k => canvasTex(256, 192, (g, w, h) => {
    if (k === 0) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb0d8'); gr.addColorStop(.6, '#f2dcb0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#f7d36a'; g.beginPath(); g.arc(190, 60, 18, 0, PI * 2); g.fill(); for (const [c, y] of [['#6c8a4a', 120], ['#4e6e3a', 145], ['#3a5630', 170]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .03 + y) * 14); g.lineTo(w, h); g.fill(); } }
    else if (k === 1) { g.fillStyle = '#f1ece0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { g.fillStyle = `hsl(${Math.random() * 360},70%,${40 + Math.random() * 25}%)`; if (i % 2) g.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 70, 20 + Math.random() * 70); else { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 0, PI * 2); g.fill(); } } }
    else if (k === 2) { g.fillStyle = '#1e1812'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(128, 80, 5, 128, 80, 70); gr.addColorStop(0, '#d8b090'); gr.addColorStop(1, 'rgba(120,80,50,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(128, 82, 34, 44, 0, 0, PI * 2); g.fill(); g.fillStyle = '#2a2018'; g.beginPath(); g.ellipse(128, 200, 80, 70, 0, 0, PI * 2); g.fill(); g.fillStyle = '#f0e8d8'; g.fillRect(112, 128, 32, 10); }
    else if (k === 3) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e98a4a'); gr.addColorStop(1, '#f4d08a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3040'; for (let x = 0; x < w; x += 18) { const bh = 30 + Math.random() * 60; g.fillRect(x, h - bh, 16, bh); } g.beginPath(); g.arc(120, h - 92, 18, PI, 0); g.fill(); g.fillRect(102, h - 92, 36, 92); g.fillStyle = '#d4a640'; g.fillRect(118, h - 124, 4, 14); }
    else if (k === 4) { g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a4a2e'; g.fillRect(0, 130, w, 62); for (const [x, c, r] of [[80, '#c8341e', 22], [120, '#e2b832', 20], [160, '#6a8a2a', 18], [104, '#8a2a5a', 14]]) { g.fillStyle = c; g.beginPath(); g.arc(x, 122, r, 0, PI * 2); g.fill(); } g.fillStyle = '#d8d0c0'; g.fillRect(170, 70, 22, 60); }
    else if (k === 5) { g.fillStyle = '#121010'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${70 + Math.random() * 40},50,.8)`; g.beginPath(); g.ellipse(30 + i * 26, 120 + Math.random() * 20, 10, 30, 0, 0, PI * 2); g.fill(); g.beginPath(); g.arc(30 + i * 26, 82 + Math.random() * 20, 8, 0, PI * 2); g.fill(); } }
    else if (k === 6) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc8e8'); gr.addColorStop(.55, '#d8ecf6'); gr.addColorStop(.56, '#2a6a9a'); gr.addColorStop(1, '#1a4a72'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 30; i++) { g.beginPath(); const x = Math.random() * w, y = 110 + Math.random() * 80; g.moveTo(x, y); g.lineTo(x + 14, y); g.stroke(); } g.fillStyle = '#f4f0e8'; g.beginPath(); g.moveTo(150, 100); g.lineTo(180, 100); g.lineTo(165, 50); g.fill(); }
    else { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (const x of [70, 150, 210]) g.fillRect(x, 0, 6, h); for (const y of [60, 130]) g.fillRect(0, y, w, 6); g.fillStyle = '#c8201e'; g.fillRect(0, 0, 70, 60); g.fillStyle = '#1e48a8'; g.fillRect(156, 136, 54, 56); g.fillStyle = '#f2c81e'; g.fillRect(216, 0, 40, 60); }
    noise(g, w, h, 1500, .08);
  });
  const view = night => canvasTex(256, 160, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); if (night) { gr.addColorStop(0, '#0a1020'); gr.addColorStop(1, '#2a2a3a'); } else { gr.addColorStop(0, '#8ab8e0'); gr.addColorStop(1, '#dce8f0'); } g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let x = -10; x < w; x += 34) { const bh = 70 + Math.random() * 80, c = night ? '#141418' : pick(['#d8c8a8', '#c9a882', '#e6dcc8', '#b98a6a']); g.fillStyle = c; g.fillRect(x, h - bh, 32, bh); for (let yy = h - bh + 8; yy < h - 6; yy += 14) for (let xx = x + 4; xx < x + 28; xx += 9) { g.fillStyle = night ? (Math.random() < .45 ? '#f6d48a' : '#1c1c22') : 'rgba(40,50,60,.55)'; g.fillRect(xx, yy, 5, 8); } }
  });
  const sign = (txt, bg, fg, w = 256, h = 64) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${Math.round(h * .55)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2); });
  IM = {
    tex,
    wood: stdMat(0x8a5a36, .6), dwood: stdMat(0x4a2e1c, .55), lwood: stdMat(0xc49a6c, .6), white: stdMat(0xf4f2ee, .6), offw: stdMat(0xe8e2d6, .85),
    black: stdMat(0x1c1c1e, .5), metal: stdMat(0xb8bcc2, .3, .85), chrome: stdMat(0xe0e4e8, .12, 1), steel: stdMat(0x6e747c, .4, .8), grey: stdMat(0x7a7e84, .7),
    glass: lmMats().glassT, mirror: stdMat(0xdfe8ee, .02, 1), red: stdMat(0xb01e2a, .6), green: stdMat(0x1f7a3c, .6), blue: stdMat(0x24508a, .6), yellow: stdMat(0xe8b818, .6), orange: stdMat(0xe0701c, .6),
    fabric: stdMat(0x56677a, .95), fabric2: stdMat(0x8a3a2e, .95), fabric3: stdMat(0x5a6a3a, .95), beige: stdMat(0xd8c8a8, .95), leather: stdMat(0x3a2418, .45), gold: stdMat(0xd4a640, .28, .95), brass: stdMat(0xb08a3e, .35, .85),
    stone: stdMat(0xd8d0c0, .8), ceramic: stdMat(0xf6f6f4, .12), plant: stdMat(0x2f6a2a, .9), plant2: stdMat(0x4a8a34, .9), pot: stdMat(0xa8552e, .85), paper: stdMat(0xfafaf6, .9), cloth: stdMat(0xf2f0ea, .95),
    rope: stdMat(0x8a1622, .8), concrete: stdMat(0x9a9894, .95), yellowLine: stdMat(0xe8c020, .7), rubber: stdMat(0x202022, .9), tileB: stdMat(0x2e6a8a, .3),
    lamp: em(0xfff3dc, 1.7), lampW: em(0xeef4ff, 1.8), screen: em(0x5a8ad8, 1.1), screen2: em(0x3ac8a0, 1.0), tv: em(0x9ab8e8, 1.3), candle: em(0xffb040, 2.2), neonG: em(0x20e070, 2.4), neonR: em(0xff3040, 2.2), amber: em(0xffb020, 1.6),
    stained: [0xd8343a, 0x2a5ad8, 0xe8c030, 0x2ab060, 0x9a3ad0].map(c => em(c, 1.4)),
    paint: [0, 1, 2, 3, 4, 5, 6, 7].map(k => new THREE.MeshStandardMaterial({ map: paint(k), roughness: .6 })),
    viewDay: new THREE.MeshBasicMaterial({ map: view(0) }), viewNight: new THREE.MeshBasicMaterial({ map: view(1) }),
    exitSign: em(0x30ff80, 1.4, sign('SALIDA', '#0a7a3a', '#ffffff')),
    floors: {},
  };
  for (const k in tex) IM.floors[k] = new THREE.MeshStandardMaterial({ map: tex[k], roughness: k === 'marble' || k === 'tileW' ? .25 : k === 'carpet' || k === 'red' ? .95 : .6, metalness: 0 });
  return IM;
}
const IN_PAL = { warm: [0xefe6d4, 0xe8dcc4, 0xf2eadb, 0xe6d6bc, 0xdcd2c0], cool: [0xe4e8ea, 0xdfe6e4, 0xeef0ee, 0xd9e0e6], color: [0xc9d8c4, 0xd8c4b0, 0xc4ccd8, 0xe0cfa8, 0xd8b8b0, 0xb8c8c0] };

// ---------------------------------------------------------------- constructor genérico
function in2New(type, W, D, H, opt = {}) {
  const M = in2Mats(), ox = IN2.base.x + (IN2.slot % 8) * 160, oz = IN2.base.z + Math.floor(IN2.slot / 8) * 160; IN2.slot++;
  const grp = new THREE.Group(); grp.position.set(ox, 0, oz); grp.visible = false; scene.add(grp);
  const I = { type, ox, oz, W, D, H, grp, boxes: [], walls: [], lamps: [], acts: [], npcs: [], gen: 1, views: [] };
  I.wallMat = new THREE.MeshStandardMaterial({ color: 0xefe6d4, roughness: .92, map: opt.gotele === false ? null : M.tex.gotele });
  I.accMat = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: .8 });
  I.pal = opt.pal || 'warm';
  const mb = new MB(), pv = new GB();
  const mats = Object.assign({}, M, { wall: I.wallMat, acc: I.accMat });
  // caja con colisión (solo ejes alineados; rot = 0 o ±PI/2)
  const B = (key, x, y, z, w, h, d, col = true) => { mb.k(key).add(GEO.box, null, x, y, z, 0, 0, 0, w, h, d); if (col) I.boxes.push({ x: ox + x, z: oz + z, hw: w / 2, hd: d / 2, y0: y - h / 2, y1: y + h / 2 }); };
  const G = (key, geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => mb.k(key).add(geo, null, x, y, z, rx, ry, rz, sx, sy, sz);
  const C = (c, geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => pv.add(geo, c, x, y, z, rx, ry, rz, sx, sy, sz);
  const col = (x, z, w, d, y1 = 2) => I.boxes.push({ x: ox + x, z: oz + z, hw: w / 2, hd: d / 2, y0: 0, y1 });
  // suelo / techo
  const floor = (k, rep, x = 0, z = 0, w = W, d = D, y = 0) => { const g = new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * w / rep, U.getY(i) * d / rep); const m = new THREE.Mesh(g, M.floors[k]); m.position.set(x, y + .002, z); m.receiveShadow = true; grp.add(m); return m; };
  const ceil = (c = 0xf4f4f0, y = H) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(PI / 2), stdMat(c, .95)); m.position.y = y; grp.add(m); };
  // pared interior (eje alineado) con huecos de puerta [desde, hasta] a lo largo
  const wall = (x0, z0, x1, z1, gaps = [], h = H, key = 'wall', t = .14) => {
    const horiz = Math.abs(z1 - z0) < .01, L = horiz ? Math.abs(x1 - x0) : Math.abs(z1 - z0), s0 = horiz ? Math.min(x0, x1) : Math.min(z0, z1);
    const segs = []; let a = 0; for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g0 > a) segs.push([a, g0]); a = g1; } if (a < L) segs.push([a, L]);
    for (const [u0, u1] of segs) { const c = s0 + (u0 + u1) / 2, l = u1 - u0; if (l < .05) continue; if (horiz) { B(key, c, h / 2, z0, l, h, t); I.walls.push({ x: ox + c, z: oz + z0, hw: l / 2, hd: t / 2 + .05 }); } else { B(key, x0, h / 2, c, t, h, l); I.walls.push({ x: ox + x0, z: oz + c, hw: t / 2 + .05, hd: l / 2 }); } }
    // dinteles sobre las puertas
    for (const [g0, g1] of gaps) { const c = s0 + (g0 + g1) / 2, l = g1 - g0; if (h > 2.3) { if (horiz) B(key, c, (h + 2.2) / 2, z0, l, h - 2.2, t, false); else B(key, x0, (h + 2.2) / 2, c, t, h - 2.2, l, false); }
      // marco de la puerta
      if (horiz) { G('dwood', GEO.box, c - l / 2, 1.1, z0, 0, 0, 0, .06, 2.2, t + .04); G('dwood', GEO.box, c + l / 2, 1.1, z0, 0, 0, 0, .06, 2.2, t + .04); G('dwood', GEO.box, c, 2.2, z0, 0, 0, 0, l + .12, .06, t + .04); }
      else { G('dwood', GEO.box, x0, 1.1, c - l / 2, 0, 0, 0, t + .04, 2.2, .06); G('dwood', GEO.box, x0, 1.1, c + l / 2, 0, 0, 0, t + .04, 2.2, .06); G('dwood', GEO.box, x0, 2.2, c, 0, 0, 0, t + .04, .06, l + .12); } }
  };
  // paredes exteriores con la puerta de la calle centrada delante (z = +D/2)
  const shell = (doorW = 2.4, frontKey = 'wall') => {
    B('wall', 0, H / 2, -D / 2 - .1, W, H, .2); B('wall', -W / 2 - .1, H / 2, 0, .2, H, D); B('wall', W / 2 + .1, H / 2, 0, .2, H, D);
    B(frontKey, -(W / 2 + doorW / 2) / 2, H / 2, D / 2 + .1, W / 2 - doorW / 2, H, .2); B(frontKey, (W / 2 + doorW / 2) / 2, H / 2, D / 2 + .1, W / 2 - doorW / 2, H, .2);
    if (H > 2.6) B(frontKey, 0, (H + 2.6) / 2, D / 2 + .1, doorW, H - 2.6, .2, false);
    G('glass', GEO.box, 0, 1.3, D / 2 + .12, 0, 0, 0, doorW - .1, 2.6, .04); G('metal', GEO.box, 0, 1.3, D / 2 + .1, 0, 0, 0, .05, 2.6, .08);
    // rodapié y moldura
    for (const [x, z, w, d] of [[0, -D / 2 + .02, W, .03], [-W / 2 + .02, 0, .03, D], [W / 2 - .02, 0, .03, D], [-(W / 2 + doorW / 2) / 2, D / 2 - .02, W / 2 - doorW / 2, .03], [(W / 2 + doorW / 2) / 2, D / 2 - .02, W / 2 - doorW / 2, .03]]) { G('dwood', GEO.box, x, .06, z, 0, 0, 0, w, .12, d); G('white', GEO.box, x, H - .05, z, 0, 0, 0, w, .1, d * 2.5); }
    // cartel de salida y extintor junto a la puerta
    G('exitSign', GEO.box, 0, Math.min(H - .25, 2.85), D / 2 - .04, 0, 0, 0, .6, .16, .04);
    C(0xc81e1e, GEO.cylL, doorW / 2 + .6, .35, D / 2 - .14, 0, 0, 0, .09, .55, .09); C(0x1a1a1a, GEO.box, doorW / 2 + .6, .68, D / 2 - .14, 0, 0, 0, .06, .1, .06);
  };
  const lamp = (x, z, kind = 0, y = H) => { if (kind === 0) G('lamp', GEO.box, x, y - .03, z, 0, 0, 0, 1.2, .04, 1.2); else if (kind === 1) { G('lamp', GEO.sphL, x, y - .55, z, 0, 0, 0, .22, .18, .22); G('black', GEO.cylL, x, y - .25, z, 0, 0, 0, .01, .5, .01); G('white', GEO.cone, x, y - .5, z, 0, 0, 0, .35, .25, .35); } else if (kind === 2) { // araña
      G('brass', GEO.cylL, x, y - .5, z, 0, 0, 0, .02, 1, .02); G('brass', GEO.torus, x, y - 1.05, z, PI / 2, 0, 0, .7, .7, 1); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; G('candle', GEO.sphL, x + Math.cos(a) * .7, y - .95, z + Math.sin(a) * .7, 0, 0, 0, .07, .1, .07); } G('lamp', GEO.sphL, x, y - 1.15, z, 0, 0, 0, .18, .18, .18); }
    else if (kind === 3) G('lampW', GEO.box, x, y - .02, z, 0, 0, 0, .6, .03, 1.2);
    I.lamps.push({ x: ox + x, z: oz + z, y: y - .5 }); };
  const plant = (x, z, s = 1, colI = true) => { G('pot', GEO.cylL, x, .22 * s, z, 0, 0, 0, .22 * s, .44 * s, .22 * s); for (let k = 0; k < 6; k++) G(k % 2 ? 'plant' : 'plant2', GEO.sphL, x + rnd(-.18, .18) * s, (.6 + k * .14) * s, z + rnd(-.18, .18) * s, 0, 0, 0, .26 * s, .3 * s, .26 * s); if (colI) col(x, z, .5 * s, .5 * s, 1); };
  const pic = (x, y, z, w, h, ry, k = ri(8)) => { mb.k('dwood').add(GEO.box, null, x, y, z, 0, ry, 0, w + .1, h + .1, .04); const m = new THREE.Mesh(GEO.plane, M.paint[k % 8]); m.position.set(x + Math.sin(ry) * .025, y, z + Math.cos(ry) * .025); m.rotation.y = ry; m.scale.set(w, h, 1); grp.add(m); };
  // ventana a la calle con vistas (día / noche) en una pared lateral (side -1 izq, 1 dcha; 0 fondo)
  const win = (side, u, y = 1.55, w = 1.4, h = 1.5) => {
    const x = side ? side * (W / 2 - .01) : u, z = side ? u : -D / 2 + .01, ry = side ? -side * PI / 2 : 0;
    const m = new THREE.Mesh(GEO.plane, M.viewDay); m.position.set(x, y, z); m.rotation.y = ry; m.scale.set(w, h, 1); grp.add(m); I.views.push(m);
    const ax = side ? 0 : 1, az = side ? 1 : 0, nx = side ? -side * .03 : 0, nz = side ? 0 : .03;
    for (const s of [-1, 1]) { G('white', GEO.box, x + ax * s * w / 2 + nx, y, z + az * s * w / 2 + nz, 0, ry, 0, .07, h + .07, .06); G('white', GEO.box, x + nx, y + s * h / 2, z + nz, 0, ry, 0, w + .07, .07, .06); }
    G('white', GEO.box, x + nx, y, z + nz, 0, ry, 0, .04, h, .04); G('white', GEO.box, x + nx * 2.5, y - h / 2 - .04, z + nz * 2.5, 0, ry, 0, w + .2, .04, .16);
    // radiador debajo (muy de piso de Madrid)
    if (y > 1.3) { for (let k = 0; k < 8; k++) G('white', GEO.box, x + ax * (k - 3.5) * .1 + nx * 3, .55, z + az * (k - 3.5) * .1 + nz * 3, 0, ry, 0, .07, .55, .08); }
  };
  const finish = () => { if (!pv.empty) { const m = new THREE.Mesh(pv.build(), VCMAT); m.receiveShadow = true; grp.add(m); } mb.meshes(mats, grp, false); };
  I.exit = { x: ox, z: oz + D / 2 - 1.2 }; I.spawn = { x: ox, z: oz + D / 2 - 2, h: PI };
  return { I, M, B, G, C, col, floor, ceil, wall, shell, lamp, plant, pic, win, finish, ox, oz };
}
const chairAt = (k, x, z, ry, key = 'dwood', seat = 'fabric') => { k.G(key, GEO.box, x, .45, z, 0, ry, 0, .44, .05, .44); k.G(key, GEO.box, x - Math.sin(ry) * .2, .72, z - Math.cos(ry) * .2, 0, ry, 0, .44, .5, .05); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const lx = a * .19, lz = b * .19; k.G(key, GEO.box, x + lx * Math.cos(ry) + lz * Math.sin(ry), .22, z - lx * Math.sin(ry) + lz * Math.cos(ry), 0, ry, 0, .035, .44, .035); } if (seat) k.G(seat, GEO.box, x, .49, z, 0, ry, 0, .4, .04, .4); };
const tableAt = (k, x, z, w, d, key = 'wood', top = null, h = .76) => { k.B(key, x, h - .02, z, w, .04, d, false); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.G(key, GEO.box, x + a * (w / 2 - .06), h / 2 - .02, z + b * (d / 2 - .06), 0, 0, 0, .05, h - .04, .05); if (top) k.G(top, GEO.box, x, h + .005, z, 0, 0, 0, w + .1, .01, d + .1); k.col(x, z, w, d, h); };
const shelfAt = (k, x, z, w, d, h, ry0 = 0, items = true, key = 'wood') => { const horiz = Math.abs(ry0) < .1; k.B(key, x, h / 2, z, horiz ? w : d, h, horiz ? d : w); if (items) for (let lv = 0; lv < Math.floor(h / .42); lv++) for (let u = -w / 2 + .12; u < w / 2 - .1; u += .16 + Math.random() * .1) { const c = new THREE.Color().setHSL(Math.random(), .45 + Math.random() * .4, .25 + Math.random() * .45).getHex(), bh = .2 + Math.random() * .14; if (horiz) k.C(c, GEO.box, x + u, .2 + lv * .42 + bh / 2, z + (d / 2 + .005) * (ry0 >= 0 ? 1 : -1) * 0 + d * .02, 0, 0, 0, .1, bh, d + .04); else k.C(c, GEO.box, x + d * .02, .2 + lv * .42 + bh / 2, z + u, 0, 0, 0, d + .04, bh, .1); } };

// ---------------------------------------------------------------- tipos
const IN2_DEF = {
  // portal de un bloque de viviendas: conserje, buzones, escalera y ascensor
  portal(k) {
    const { I, B, G, C, wall, floor, ceil, shell, lamp, plant, pic } = k, W = I.W, D = I.D, H = I.H;
    floor('marble', 1.6); ceil(0xf2eee6); shell(2.2, 'wall');
    // zócalo de madera / mármol
    for (const s of [-1, 1]) B('dwood', s * (W / 2 - .03), .55, 0, .06, 1.1, D, false); B('dwood', 0, .55, -D / 2 + .03, W, 1.1, .06, false);
    // buzones
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { G('brass', GEO.box, -W / 2 + .06, 1.25 + r * .28, -1 + c * .34, 0, 0, 0, .05, .24, .3); G('black', GEO.box, -W / 2 + .09, 1.3 + r * .28, -1 + c * .34, 0, 0, 0, .01, .03, .2); }
    G('paper', GEO.box, -W / 2 + .05, 2.6, 0, 0, 0, 0, .02, .5, .8);
    // mostrador del portero
    B('dwood', W / 2 - 1.4, .55, 1, .6, 1.1, 2.2); G('stone', GEO.box, W / 2 - 1.4, 1.12, 1, 0, 0, 0, .7, .04, 2.3); I.clerk = { x: k.ox + W / 2 - .7, z: k.oz + 1, h: -PI / 2 }; C(0x222222, GEO.box, W / 2 - 1.3, 1.25, .4, 0, 0, 0, .2, .2, .25);
    // escalera (al fondo, a la izquierda) con barandilla de forja
    for (let s = 0; s < 9; s++) B('stone', -W / 2 + 1.6, .09 + s * .18, -D / 2 + 4.6 - s * .3, 2.6, .18 + s * .36 * 0 + .18, .3, s < 3);
    k.col(-W / 2 + 1.6, -D / 2 + 3.2, 2.7, 3);
    for (let s = 0; s < 9; s++) G('black', GEO.box, -W / 2 + 2.95, .6 + s * .18, -D / 2 + 4.6 - s * .3, 0, 0, 0, .02, .9, .02); G('dwood', GEO.box, -W / 2 + 2.95, 1.1 + 4 * .18, -D / 2 + 3.4, -.54, 0, 0, .06, .06, 3.1);
    // ascensor
    const lx = W / 2 - 2, lz = -D / 2;
    B('steel', lx, H / 2, lz + .1, 2.2, H, .2); G('chrome', GEO.box, lx - .42, 1.05, lz + .22, 0, 0, 0, .8, 2.1, .04); G('chrome', GEO.box, lx + .42, 1.05, lz + .22, 0, 0, 0, .8, 2.1, .04); G('black', GEO.box, lx, 1.05, lz + .23, 0, 0, 0, .02, 2.1, .04);
    G('amber', GEO.box, lx, 2.35, lz + .22, 0, 0, 0, .3, .12, .02); G('lamp', GEO.box, lx + 1.0, 1.2, lz + .22, 0, 0, 0, .08, .14, .02);
    I.lift = { x: k.ox + lx, z: k.oz + lz + 1.1 };
    pic(W / 2 - .03, 1.9, -1.8, 1.1, .8, -PI / 2); G('mirror', GEO.box, W / 2 - .03, 1.7, 3.6, 0, 0, 0, .03, 1.4, .9);
    plant(-W / 2 + .5, D / 2 - .6); plant(W / 2 - .5, D / 2 - .6);
    lamp(0, 0, 2); lamp(0, D / 2 - 2.5, 1); lamp(-W / 2 + 1.6, -D / 2 + 2.5, 1);
    I.npcs.push({ x: -1.5, z: 1.5, act: 'talk' });
  },
  // piso: recibidor, salón con balcón, cocina, dormitorio y baño
  piso(k) {
    const { I, B, G, C, wall, floor, ceil, lamp, plant, pic, win } = k, W = I.W, D = I.D, H = I.H, M = k.M;
    floor('parquet', 2.2); floor('tileW', 1.2, -W / 2 + 2.6, -D / 2 + 2.25, 5.2, 4.5); floor('hidraulica', 1.2, W / 2 - 1.8, D / 2 - 2, 3.6, 4); ceil(0xf6f4f0);
    // paredes exteriores (puerta de entrada delante, en el centro)
    B('wall', 0, H / 2, -D / 2 - .1, W, H, .2); B('wall', -W / 2 - .1, H / 2, 0, .2, H, D); B('wall', W / 2 + .1, H / 2, 0, .2, H, D);
    B('wall', -(W / 2 + .6) / 2, H / 2, D / 2 + .1, W / 2 - .6, H, .2); B('wall', (W / 2 + .6) / 2, H / 2, D / 2 + .1, W / 2 - .6, H, .2); B('wall', 0, (H + 2.15) / 2, D / 2 + .1, 1.2, H - 2.15, .2, false);
    G('dwood', GEO.box, 0, 1.07, D / 2 + .04, 0, 0, 0, 1.1, 2.12, .05); G('brass', GEO.sphL, .42, 1.05, D / 2 - .0, 0, 0, 0, .04, .04, .04); G('brass', GEO.cylL, 0, 1.55, D / 2, PI / 2, 0, 0, .02, .02, .02);
    // tabiques: pasillo central (x -1.1 .. 1.1) de delante a detrás
    wall(-1.1, D / 2, -1.1, -D / 2, [[1.2, 2.1], [5.6, 6.5]]);      // izquierda: salón (delante) y cocina (detrás)
    wall(1.1, D / 2, 1.1, -D / 2, [[1.5, 2.4], [6.2, 7.1]]);        // derecha: baño (delante) y dormitorio (detrás)
    wall(-W / 2, -D / 2 + 4.5, -1.1, -D / 2 + 4.5, [[1.6, 2.6]]);   // salón | cocina
    wall(1.1, D / 2 - 4, W / 2, D / 2 - 4, []);                     // baño | dormitorio
    // rodapiés
    for (const [x, z, w, d] of [[0, -D / 2 + .02, W, .03], [-W / 2 + .02, 0, .03, D], [W / 2 - .02, 0, .03, D]]) G('white', GEO.box, x, .05, z, 0, 0, 0, w, .1, d);
    // SALÓN (izquierda delante)
    const sx = -W / 2 + (W / 2 - 1.1) / 2, sz = D / 2 - (D - 4.5) / 2;
    B('fabric', -W / 2 + .55, .25, sz, .9, .5, 2.4); G('fabric', GEO.box, -W / 2 + .18, .65, sz, 0, 0, 0, .25, .6, 2.4); for (const s of [-1, 1]) G('fabric', GEO.box, -W / 2 + .55, .45, sz + s * 1.15, 0, 0, 0, .9, .4, .2);
    for (const s of [-1, 0, 1]) C(pick([0xc8a050, 0x8a2a2a, 0xe8e2d6]), GEO.box, -W / 2 + .45, .62, sz + s * .7, 0, 0, .25, .12, .36, .36);
    C(0x8a6a4a, GEO.box, sx + .2, .2, sz, 0, 0, 0, 1.6, .03, 2.4); // alfombra
    tableAt(k, sx, sz, .9, .55, 'dwood', null, .42); C(0xf2f2f2, GEO.cylL, sx + .1, .48, sz + .1, 0, 0, 0, .05, .1, .05); C(0x2a5a8a, GEO.box, sx - .2, .45, sz - .1, 0, 0, 0, .28, .02, .2);
    B('dwood', -1.1 - .28, .3, sz, .45, .6, 2.2); G('black', GEO.box, -1.1 - .36, 1.15, sz, 0, 0, 0, .06, .72, 1.25); const tv = new THREE.Mesh(GEO.box, M.tv); tv.position.set(-1.1 - .4, 1.15, sz); tv.scale.set(.01, .64, 1.15); I.grp.add(tv); I.tv = tv;
    shelfAt(k, -W / 2 + 1.6, D / 2 - .2, 1.6, .3, 2.0, 0); pic(-W / 2 + 1.6, 2.35, D / 2 - .05, .9, .45, PI);
    win(-1, sz - 1.2, 1.5, 1.2, 1.6); pic(-1.1 - .1, 1.9, sz + 1.6, .6, .45, -PI / 2);
    // mesa de comedor
    tableAt(k, sx, sz - 2.3 + .3, 1.4, .8, 'wood'); for (const s of [-1, 1]) { chairAt(k, sx - .4, sz - 2 + s * .62, s > 0 ? PI : 0); chairAt(k, sx + .4, sz - 2 + s * .62, s > 0 ? PI : 0); }
    lamp(sx, sz + .4, 1); lamp(sx, sz - 2, 1);
    // COCINA (izquierda detrás)
    const kz = -D / 2 + 2.25;
    B('white', -W / 2 + .32, .45, kz, .6, .9, 4.2); G('stone', GEO.box, -W / 2 + .32, .92, kz, 0, 0, 0, .64, .04, 4.2); B('white', -W / 2 + 2.6, .45, -D / 2 + .32, 3.4, .9, .6); G('stone', GEO.box, -W / 2 + 2.6, .92, -D / 2 + .32, 0, 0, 0, 3.4, .04, .64);
    G('white', GEO.box, -W / 2 + .2, 1.9, kz, 0, 0, 0, .36, .7, 4.2); G('white', GEO.box, -W / 2 + 2.6, 1.9, -D / 2 + .2, 0, 0, 0, 3.4, .7, .36);
    G('chrome', GEO.box, -W / 2 + .32, .95, kz - .6, 0, 0, 0, .45, .02, .55); G('chrome', GEO.cylL, -W / 2 + .12, 1.12, kz - .6, 0, 0, 0, .02, .34, .02); // fregadero
    G('black', GEO.box, -W / 2 + .32, .95, kz + .8, 0, 0, 0, .5, .02, .58); for (const [a, b] of [[-.12, -.13], [.12, -.13], [-.12, .13], [.12, .13]]) G('grey', GEO.torus, -W / 2 + .32 + a, .965, kz + .8 + b, PI / 2, 0, 0, .08, .08, .4);
    B('chrome', -W / 2 + 4.1, .95, -D / 2 + .38, .7, 1.9, .7); G('black', GEO.box, -W / 2 + 3.76, 1.2, -D / 2 + .73, 0, 0, 0, .02, .4, .02); // frigorífico
    G('white', GEO.box, -W / 2 + 1.4, .45, -D / 2 + .62, 0, 0, 0, .58, .02, .02); G('black', GEO.cylX, -W / 2 + 1.4, .45, -D / 2 + .63, 0, PI / 2, 0, .2, .01, .2); // lavadora
    tableAt(k, -W / 2 + 2.6, kz + .6, .9, .7, 'lwood'); chairAt(k, -W / 2 + 2.6, kz + 1.2, PI); chairAt(k, -W / 2 + 3.3, kz + .6, -PI / 2);
    C(0xc8341e, GEO.sphL, -W / 2 + 2.6, .82, kz + .6, 0, 0, 0, .06, .06, .06); C(0xe2b832, GEO.sphL, -W / 2 + 2.5, .82, kz + .55, 0, 0, 0, .05, .05, .05);
    win(0, -W / 2 + 2.4, 1.75, 1.0, 1.0); lamp(-W / 2 + 2.4, kz, 3);
    // BAÑO (derecha delante)
    const bx = W / 2 - 1.8, bz = D / 2 - 2;
    B('ceramic', W / 2 - .4, .3, bz - .8, .75, .6, 1.7); G('tileB', GEO.box, W / 2 - .4, .62, bz - .8, 0, 0, 0, .6, .02, 1.5); G('chrome', GEO.cylL, W / 2 - .1, 1.9, bz - 1.5, 0, 0, 0, .02, .6, .02);
    B('ceramic', bx - .2, .2, D / 2 - .35, .38, .4, .5); G('ceramic', GEO.box, bx - .2, .55, D / 2 - .12, 0, 0, 0, .38, .4, .14); // váter
    B('ceramic', bx + .9, .8, D / 2 - .3, .55, .12, .4); G('ceramic', GEO.cylL, bx + .9, .4, D / 2 - .25, 0, 0, 0, .08, .8, .08); G('mirror', GEO.box, bx + .9, 1.55, D / 2 - .03, 0, 0, 0, .6, .8, .02);
    for (const s of [-1, 1]) G('tileB', GEO.box, bx, .7, bz + s * 0, 0, 0, 0, .001, 0, 0); G('ceramic', GEO.box, W / 2 - .02, 1.1, bz, 0, 0, 0, .02, 2.2, 3.9);
    lamp(bx, bz, 3);
    // DORMITORIO (derecha detrás)
    const dz = -D / 2 + (D - 4) / 2;
    B('beige', W / 2 - 1.2, .25, dz, 2.0, .5, 1.6); G('cloth', GEO.box, W / 2 - 1.25, .53, dz, 0, 0, 0, 1.85, .08, 1.62); G('dwood', GEO.box, W / 2 - .12, .7, dz, 0, 0, 0, .1, 1.2, 1.7);
    for (const s of [-1, 1]) { C(0xf6f4f0, GEO.box, W / 2 - .45, .63, dz + s * .4, 0, 0, 0, .35, .12, .55); B('dwood', W / 2 - .3, .25, dz + s * 1.1, .45, .5, .4); G('lamp', GEO.cylL, W / 2 - .3, .62, dz + s * 1.1, 0, 0, 0, .08, .2, .08); }
    I.bed = { x: k.ox + W / 2 - 1.2, z: k.oz + dz, y: .6 };
    B('wood', 1.1 + .35, 1.1, dz - .9, .6, 2.2, 1.6); G('dwood', GEO.box, 1.1 + .66, 1.1, dz - .9, 0, 0, 0, .01, 2.1, .01);   // armario
    tableAt(k, 1.1 + .5, -D / 2 + .5, 1.0, .5, 'lwood'); chairAt(k, 1.1 + .5, -D / 2 + 1.0, PI); C(0x222222, GEO.box, 1.1 + .5, .82, -D / 2 + .45, -.2, 0, 0, .34, .02, .24);
    win(1, dz + 1.6, 1.55, 1.1, 1.4); win(0, W / 2 - 1.4, 1.55, 1.1, 1.4); pic(1.1 + .08, 1.7, dz + 1, .7, .5, PI / 2);
    lamp(W / 2 - 2, dz, 1);
    // pasillo
    lamp(0, D / 2 - 2, 0); lamp(0, -D / 2 + 2.5, 0); pic(-1.1 + .09, 1.6, -.5, .5, .7, PI / 2); pic(1.1 - .09, 1.6, .5, .5, .7, -PI / 2);
    G('dwood', GEO.box, .8, .45, D / 2 - .6, 0, 0, 0, .5, .9, .35); C(0x2a3a5a, GEO.box, .8, .95, D / 2 - .6, 0, 0, 0, .3, .08, .2);
    I.exit = { x: k.ox, z: k.oz + D / 2 - .9 }; I.spawn = { x: k.ox, z: k.oz + D / 2 - 1.6, h: PI };
  },
  // oficinas diáfanas con recepción, puestos y sala de reuniones acristalada
  oficina(k) {
    const { I, B, G, C, wall, floor, ceil, shell, lamp, plant, pic, win } = k, W = I.W, D = I.D, H = I.H;
    floor('carpet', 3); ceil(0xeef0f0); shell(2.4);
    for (let x = -W / 2 + 2; x < W / 2 - 1; x += 3) for (let z = -D / 2 + 2; z < D / 2 - 1; z += 3) lamp(x, z, 3);
    // recepción
    B('white', 0, .55, D / 2 - 3.2, 3.2, 1.1, .7); G('lwood', GEO.box, 0, 1.12, D / 2 - 3.2, 0, 0, 0, 3.3, .04, .8); I.clerk = { x: k.ox, z: k.oz + D / 2 - 4, h: 0 };
    G('blue', GEO.box, 0, 2.3, D / 2 - .05, 0, 0, 0, 2.6, .5, .04);
    // puestos de trabajo
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -W / 2 + 3 + c * 3.4, z = -D / 2 + 3 + r * 3; if (x > W / 2 - 7 && z < -D / 2 + 7) continue;
      tableAt(k, x, z, 1.6, .8, 'white'); G('black', GEO.box, x, 1.02, z - .2, 0, 0, 0, .55, .34, .03); const s = new THREE.Mesh(GEO.box, k.M.screen); s.position.set(x, 1.02, z - .18); s.scale.set(.5, .3, .01); I.grp.add(s); G('black', GEO.box, x, .8, z - .2, 0, 0, 0, .05, .1, .05); G('grey', GEO.box, x, .775, z + .05, 0, 0, 0, .45, .02, .15);
      chairAt(k, x, z + .7, PI, 'black', 'black'); G('grey', GEO.box, x, .9, z - .42, 0, 0, 0, 1.6, .3, .03);
      C(pick([0xffffff, 0xd8341e, 0x2a5ad8]), GEO.cylL, x + .6, .82, z + .1, 0, 0, 0, .04, .1, .04); if (Math.random() < .5) C(0xfafaf6, GEO.box, x - .5, .78, z + .1, 0, .3, 0, .21, .02, .3);
      if (Math.random() < .55) I.npcs.push({ x: x + .4, z: z + .8, act: pick(['phone', 'stand', 'talk']) }); }
    // sala de reuniones acristalada (fondo derecha)
    const mx = W / 2 - 3.5, mz = -D / 2 + 3;
    G('glass', GEO.box, mx - 3.4, H / 2, mz, 0, 0, 0, .04, H, 6); G('glass', GEO.box, mx, H / 2, mz + 3, 0, 0, 0, 7, H, .04); k.col(mx - 3.4, mz - .5, .1, 5); k.col(mx + .5, mz + 3, 6, .1);
    tableAt(k, mx, mz, 3.4, 1.3, 'dwood'); for (let u = -1.2; u <= 1.2; u += .8) for (const s of [-1, 1]) chairAt(k, mx + u, mz + s * 1, s > 0 ? PI : 0, 'black', 'black');
    G('white', GEO.box, W / 2 - .05, 1.6, mz, 0, 0, 0, .03, 1.1, 2.2); const sc = new THREE.Mesh(GEO.box, k.M.screen2); sc.position.set(mx, 1.7, -D / 2 + .05); sc.scale.set(2, 1.1, .02); I.grp.add(sc);
    // impresora, fuente de agua, plantas, ventanas
    B('grey', -W / 2 + .6, .5, 1, .7, 1, .6); G('black', GEO.box, -W / 2 + .6, 1.02, 1, 0, 0, 0, .6, .04, .5); B('white', -W / 2 + .4, .6, 2.5, .35, 1.2, .35); C(0x8ac8f0, GEO.cylL, -W / 2 + .4, 1.4, 2.5, 0, 0, 0, .14, .4, .14);
    for (const p of [[-W / 2 + .6, D / 2 - .6], [W / 2 - .6, D / 2 - .6], [-W / 2 + .6, -D / 2 + .6]]) plant(p[0], p[1], 1.2);
    for (let z = -D / 2 + 2; z < D / 2 - 2; z += 3) { win(-1, z, 1.7, 2.2, 1.8); win(1, z, 1.7, 2.2, 1.8); }
    pic(-W / 2 + 4, 1.8, D / 2 - .05, 1.2, .8, PI);
  },
  // iglesia: nave con columnas, bancos, retablo dorado, vidrieras y velas
  iglesia(k) {
    const { I, B, G, C, floor, ceil, shell, lamp, pic } = k, W = I.W, D = I.D, H = I.H, M = k.M;
    floor('stone', 3); ceil(0xe8dcc4); shell(2.8);
    I.wallMat.color.setHex(0xbfb398);
    // columnas y arcos
    for (let z = -D / 2 + 4; z < D / 2 - 3; z += 4) for (const s of [-1, 1]) { B('beige', s * 4.2, H / 2, z, .9, H, .9); G('stone', GEO.box, s * 4.2, .2, z, 0, 0, 0, 1.2, .4, 1.2); G('stone', GEO.box, s * 4.2, H - .4, z, 0, 0, 0, 1.2, .5, 1.2); }
    for (const s of [-1, 1]) G('stone', GEO.box, s * 4.2, H - .3, 0, 0, 0, 0, .6, .6, D - 4);
    // bancos
    for (let z = -D / 2 + 9; z < D / 2 - 4; z += 1.25) for (const s of [-1, 1]) { const x = s * 1.95; B('dwood', x, .44, z, 2.9, .06, .45, true); G('dwood', GEO.box, x, .75, z + .22, 0, 0, 0, 2.9, .55, .05); G('dwood', GEO.box, x, .22, z - .2, 0, 0, 0, 2.9, .06, .2); for (const e of [-1, 1]) G('dwood', GEO.box, x + e * 1.42, .45, z, 0, 0, 0, .06, .9, .5); }
    // presbiterio, altar y retablo
    B('stone', 0, .25, -D / 2 + 3.5, W - 1, .5, 5); G('red', GEO.box, 0, .51, -D / 2 + 3.5, 0, 0, 0, 3, .01, 5);
    B('stone', 0, .5 + .5, -D / 2 + 3, 2.4, 1, 1); G('cloth', GEO.box, 0, 1.52, -D / 2 + 3, 0, 0, 0, 2.5, .04, 1.1); for (const s of [-1, 1]) { G('brass', GEO.cylL, s * .9, 1.75, -D / 2 + 3, 0, 0, 0, .03, .4, .03); G('candle', GEO.sphL, s * .9, 2.0, -D / 2 + 3, 0, 0, 0, .03, .06, .03); }
    for (let r = 0; r < 3; r++) for (let c = -2; c <= 2; c++) { G('gold', GEO.box, c * 1.6, 2.4 + r * 2.6, -D / 2 + .25, 0, 0, 0, 1.5, 2.5, .3); pic(c * 1.6, 2.4 + r * 2.6, -D / 2 + .42, 1.0, 1.7, 0, (r * 5 + c + 10) % 3 === 0 ? 2 : 5); }
    G('dwood', GEO.box, 0, 9.2, -D / 2 + .5, 0, 0, 0, .14, 2.2, .14); G('dwood', GEO.box, 0, 9.7, -D / 2 + .5, 0, 0, 0, 1.2, .14, .14);
    I.altar = { x: k.ox, z: k.oz - D / 2 + 6.4 };
    // velas votivas
    B('dwood', W / 2 - .9, .5, -2, .8, 1, 2.5); for (let i = 0; i < 24; i++) G('candle', GEO.sphL, W / 2 - .9 + rnd(-.3, .3), 1.05, -2 + rnd(-1.1, 1.1), 0, 0, 0, .025, .04, .025);
    // vidrieras
    for (let z = -D / 2 + 6; z < D / 2 - 4; z += 4) for (const s of [-1, 1]) { const m = new THREE.Mesh(GEO.plane, M.stained[(z + s * 7 + 50 | 0) % 5]); m.position.set(s * (W / 2 - .02), H - 3.2, z); m.rotation.y = -s * PI / 2; m.scale.set(1.2, 3.4, 1); I.grp.add(m); G('stone', GEO.box, s * (W / 2 - .03), H - 3.2, z, 0, 0, 0, .05, 3.6, .1); }
    // confesionario y pila
    B('dwood', -W / 2 + .8, 1.2, 2, 1.2, 2.4, 1.6); G('gold', GEO.box, -W / 2 + .8, 2.45, 2, 0, 0, 0, 1.25, .1, 1.65); G('stone', GEO.cylL, 2.2, .5, D / 2 - 2, 0, 0, 0, .35, 1, .35); G('stone', GEO.sph, 2.2, 1.0, D / 2 - 2, 0, 0, 0, .45, .2, .45);
    for (let z = -D / 2 + 6; z < D / 2 - 4; z += 6) lamp(0, z, 2, H - 2.5);
    for (let i = 0; i < 6; i++) I.npcs.push({ x: pick([-1, 1]) * rnd(1.2, 2.8), z: rnd(-D / 2 + 9.6, D / 2 - 5), act: 'stand' });
  },
  restaurante(k) {
    const { I, B, G, C, floor, ceil, shell, lamp, plant, pic, win } = k, W = I.W, D = I.D, H = I.H;
    floor('hidraulica', 1.2); ceil(0xefe6d4); shell(2.2);
    // barra con vitrina de tapas y botellero
    B('dwood', -1, .55, -D / 2 + 2.3, W - 6, 1.1, .7); G('stone', GEO.box, -1, 1.12, -D / 2 + 2.3, 0, 0, 0, W - 5.9, .05, .8); I.counter = { x: k.ox - 1, z: k.oz - D / 2 + 2.3 }; I.clerk = { x: k.ox - 1, z: k.oz - D / 2 + 1.3, h: 0 }; I.menuPt = { x: k.ox - 1, z: k.oz - D / 2 + 3.3 };
    I.register = { x: k.ox + W / 2 - 4.6, y: 1.25, z: k.oz - D / 2 + 2.3, hw: .3, hh: .2, hd: .25 };
    G('glass', GEO.box, -2, 1.3, -D / 2 + 2.3, 0, 0, 0, 3, .35, .5); for (let i = 0; i < 12; i++) C(pick([0xe8c860, 0xc8341e, 0xf2e2b0, 0x6a8a2a]), GEO.box, -3.3 + i * .23, 1.18, -D / 2 + 2.3, 0, 0, 0, .18, .05, .2);
    for (let x = -W / 2 + 1; x < W / 2 - 1; x += .28) k.C(pick([0x2a5a2a, 0x5a1a10, 0xd8d0a0, 0x1a1a1a]), GEO.cylL, x, 1.7 + (ri(2) ? .45 : 0), -D / 2 + .2, 0, 0, 0, .04, .3, .04);
    G('dwood', GEO.box, 0, 1.52, -D / 2 + .18, 0, 0, 0, W - 1, .04, .3); G('dwood', GEO.box, 0, 1.98, -D / 2 + .18, 0, 0, 0, W - 1, .04, .3);
    for (let i = 0; i < 6; i++) C(0x8a2a1a, GEO.sph, -W / 2 + 1.5 + i * 1.2, 2.6, -D / 2 + 1.5, 0, 0, 0, .13, .36, .11); // jamones
    // mesas con mantel
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = -W / 2 + 2.4 + c * ((W - 4.8) / 3), z = -D / 2 + 5.2 + r * 3.2; tableAt(k, x, z, 1.0, 1.0, 'wood', 'cloth'); for (const [a, b, ry] of [[0, .7, PI], [0, -.7, 0], [.7, 0, -PI / 2], [-.7, 0, PI / 2]]) chairAt(k, x + a, z + b, ry, 'dwood', 'fabric2');
      C(0xf6f6f2, GEO.cylL, x + .2, .8, z, 0, 0, 0, .12, .02, .12); C(0x8a1a2a, GEO.cylL, x - .2, .86, z + .1, 0, 0, 0, .035, .2, .035); if (Math.random() < .6) I.npcs.push({ x: x + .7, z: z + .05, act: 'talk' }); }
    for (const z of [-1, 2]) pic(-W / 2 + .03, 1.9, z, 1.0, .7, PI / 2); pic(W / 2 - .03, 1.9, 0, 1.2, .8, -PI / 2);
    win(1, D / 2 - 2.2, 1.6, 1.6, 1.6); plant(W / 2 - .5, D / 2 - .6); lamp(-W / 4, 0, 1); lamp(W / 4, 0, 1); lamp(0, D / 2 - 2.4, 1); lamp(0, -D / 2 + 2.3, 1);
  },
  cafeteria(k) {
    const { I, B, G, C, floor, ceil, shell, lamp, plant, pic, win } = k, W = I.W, D = I.D, H = I.H;
    floor('terrazo', 3); ceil(0xf4efe6); shell(2.2);
    B('dwood', 0, .55, -D / 2 + 2, W - 3, 1.1, .7); G('stone', GEO.box, 0, 1.12, -D / 2 + 2, 0, 0, 0, W - 2.9, .05, .8); I.counter = { x: k.ox, z: k.oz - D / 2 + 2 }; I.clerk = { x: k.ox, z: k.oz - D / 2 + 1.1, h: 0 }; I.menuPt = { x: k.ox, z: k.oz - D / 2 + 3 };
    I.register = { x: k.ox + W / 2 - 2.2, y: 1.25, z: k.oz - D / 2 + 2, hw: .3, hh: .2, hd: .25 };
    // cafetera y vitrina de bollería
    G('chrome', GEO.box, -2.2, 1.45, -D / 2 + 1.9, 0, 0, 0, .9, .6, .5); G('black', GEO.box, -2.2, 1.78, -D / 2 + 1.9, 0, 0, 0, .9, .06, .5); for (let i = 0; i < 6; i++) C(0xf6f6f2, GEO.cylL, -2.5 + i * .12, 1.82, -D / 2 + 1.9, 0, 0, 0, .04, .05, .04);
    G('glass', GEO.box, .8, 1.35, -D / 2 + 2, 0, 0, 0, 1.6, .45, .55); for (let i = 0; i < 10; i++) C(pick([0xd89a4a, 0xc8803a, 0xf2d290, 0x6a3a1a]), GEO.sphL, .1 + i * .15, 1.2, -D / 2 + 2 + rnd(-.15, .15), 0, 0, 0, .07, .04, .06);
    G('black', GEO.box, 0, 2.3, -D / 2 + .05, 0, 0, 0, 3, .9, .03); G('paper', GEO.box, 0, 2.3, -D / 2 + .07, 0, 0, 0, 2.6, .7, .01);
    for (let i = 0; i < 5; i++) { G('chrome', GEO.cylL, -2 + i * 1, .38, -D / 2 + 2.75, 0, 0, 0, .03, .76, .03); G('red', GEO.cyl, -2 + i * 1, .78, -D / 2 + 2.75, 0, 0, 0, .18, .05, .18); }
    for (const [x, z] of [[-W / 2 + 1.6, 1], [-W / 2 + 1.6, 3.2], [W / 2 - 1.6, 1], [W / 2 - 1.6, 3.2], [0, 2.3]]) { k.G('stone', GEO.cyl, x, .74, z, 0, 0, 0, .38, .03, .38); k.G('black', GEO.cylL, x, .37, z, 0, 0, 0, .03, .74, .03); k.col(x, z, .7, .7, .76); chairAt(k, x - .6, z, PI / 2, 'black', null); chairAt(k, x + .6, z, -PI / 2, 'black', null); C(0xf6f6f2, GEO.cylL, x, .79, z, 0, 0, 0, .05, .06, .05); if (Math.random() < .5) I.npcs.push({ x: x + .6, z: z + .5, act: pick(['phone', 'talk']) }); }
    pic(-W / 2 + .03, 1.8, -1, .9, .6, PI / 2); win(1, -1, 1.6, 1.4, 1.5); plant(-W / 2 + .5, D / 2 - .6); lamp(-2, 0, 1); lamp(2, 0, 1); lamp(0, D / 2 - 2, 1);
  },
  farmacia(k) {
    const { I, B, G, C, floor, ceil, shell, lamp } = k, W = I.W, D = I.D, H = I.H;
    floor('terrazo', 3); ceil(0xf6f8f6); shell(2.2); I.wallMat.color.setHex(0xf2f6f2);
    B('white', 0, .55, -D / 2 + 2.2, W - 3, 1.1, .7); G('green', GEO.box, 0, 1.12, -D / 2 + 2.2, 0, 0, 0, W - 2.9, .04, .8); I.counter = { x: k.ox, z: k.oz - D / 2 + 2.2 }; I.clerk = { x: k.ox, z: k.oz - D / 2 + 1.3, h: 0 }; I.menuPt = { x: k.ox, z: k.oz - D / 2 + 3.2 };
    I.register = { x: k.ox + 2, y: 1.25, z: k.oz - D / 2 + 2.2, hw: .3, hh: .2, hd: .25 };
    // cruz verde y cajoneras
    for (const [a, b] of [[0, 0], [.35, 0], [-.35, 0], [0, .35], [0, -.35]]) G('neonG', GEO.box, a, 2.4 + b, -D / 2 + .06, 0, 0, 0, .34, .34, .04);
    for (let x = -W / 2 + .8; x < W / 2 - .5; x += 1.2) { if (Math.abs(x) < 1) continue; B('white', x, 1.1, -D / 2 + .3, 1.1, 2.2, .5); for (let r = 0; r < 6; r++) G('grey', GEO.box, x, .3 + r * .32, -D / 2 + .56, 0, 0, 0, 1, .26, .02); }
    for (const s of [-1, 1]) shelfAt(k, s * (W / 2 - .3), .5, 3.4, .45, 1.8, PI / 2);
    G('white', GEO.box, -W / 2 + 1.5, .55, D / 2 - 1.2, 0, 0, 0, .9, 1.1, .5); C(0xd83a2a, GEO.box, -W / 2 + 1.5, 1.4, D / 2 - 1.2, 0, 0, 0, .5, .3, .3);
    lamp(-1.5, 0, 3); lamp(1.5, 0, 3); lamp(0, D / 2 - 2, 3);
  },
  bazar(k) {
    const { I, B, G, C, floor, ceil, shell, lamp } = k, W = I.W, D = I.D, H = I.H;
    floor('terrazo', 3); ceil(0xf2f2ee); shell(2.2);
    B('white', W / 2 - 1.8, .55, D / 2 - 2.5, .7, 1.1, 2); I.counter = { x: k.ox + W / 2 - 1.8, z: k.oz + D / 2 - 2.5 }; I.clerk = { x: k.ox + W / 2 - 1, z: k.oz + D / 2 - 2.5, h: -PI / 2 }; I.menuPt = { x: k.ox + W / 2 - 2.8, z: k.oz + D / 2 - 2.5 };
    I.register = { x: k.ox + W / 2 - 1.8, y: 1.25, z: k.oz + D / 2 - 2, hw: .3, hh: .2, hd: .25 };
    for (let x = -W / 2 + 1.5; x < W / 2 - 3; x += 2.2) shelfAt(k, x, -1, 5.5, .8, 2.2, PI / 2, true, 'metal');
    shelfAt(k, 0, -D / 2 + .3, W - 1, .5, 2.4, 0, true, 'metal'); shelfAt(k, -W / 2 + .3, 3.5, 3, .5, 2.2, PI / 2, true, 'metal');
    for (let i = 0; i < 14; i++) C(new THREE.Color().setHSL(Math.random(), .8, .55).getHex(), GEO.sphL, rnd(-W / 2 + 1, W / 2 - 3), H - .6 - Math.random() * .4, rnd(-D / 2 + 1, D / 2 - 3), 0, 0, 0, .18, .18, .18); // globos y farolillos colgados
    G('red', GEO.box, 0, H - .25, D / 2 - .05, 0, 0, 0, 3, .3, .03);
    for (let x = -W / 2 + 2; x < W / 2; x += 3) for (let z = -D / 2 + 2; z < D / 2; z += 3) lamp(x, z, 3);
  },
  hotel(k) {
    const { I, B, G, C, floor, ceil, shell, lamp, plant, pic } = k, W = I.W, D = I.D, H = I.H;
    floor('marble', 2); ceil(0xf4efe4); shell(3);
    B('dwood', 0, .6, -D / 2 + 3, 5, 1.2, .8); G('stone', GEO.box, 0, 1.22, -D / 2 + 3, 0, 0, 0, 5.1, .05, .9); G('gold', GEO.box, 0, .6, -D / 2 + 3.42, 0, 0, 0, 5, .06, .02); I.counter = { x: k.ox, z: k.oz - D / 2 + 3 }; I.clerk = { x: k.ox, z: k.oz - D / 2 + 2, h: 0 }; I.menuPt = { x: k.ox, z: k.oz - D / 2 + 4 };
    G('dwood', GEO.box, 0, 2.6, -D / 2 + .05, 0, 0, 0, 7, 3.2, .05); G('gold', GEO.box, 0, 3.4, -D / 2 + .09, 0, 0, 0, 3.2, .5, .02); for (let i = 0; i < 5; i++) G('black', GEO.cyl, -2 + i, 2.5, -D / 2 + .09, PI / 2, 0, 0, .3, .02, .3);
    for (const s of [-1, 1]) { B('fabric', s * 5, .25, 2, 2.4, .5, .9); G('fabric', GEO.box, s * 5, .6, 2.45, 0, 0, 0, 2.4, .6, .2); tableAt(k, s * 5, 3.3, 1.2, .6, 'dwood', null, .45); B('fabric', s * 5, .25, 4.6, 2.4, .5, .9); G('fabric', GEO.box, s * 5, .6, 4.15, 0, 0, 0, 2.4, .6, .2); I.npcs.push({ x: s * 6.4, z: 3.3, act: pick(['phone', 'talk']) }); }
    for (const s of [-1, 1]) { B('steel', s * (W / 2 - 1.5), H / 2, -D / 2 + .1, 2.2, H, .2); G('gold', GEO.box, s * (W / 2 - 1.5), 1.1, -D / 2 + .22, 0, 0, 0, 1.6, 2.2, .04); }
    G('brass', GEO.box, W / 2 - 3, .4, D / 2 - 2.5, 0, 0, 0, 1, .05, .6); for (const [a, b] of [[-.45, -.25], [.45, -.25], [-.45, .25], [.45, .25]]) G('brass', GEO.cylL, W / 2 - 3 + a, 1, D / 2 - 2.5 + b, 0, 0, 0, .02, 1.6, .02); C(0x3a2a1a, GEO.box, W / 2 - 3, .7, D / 2 - 2.5, 0, 0, 0, .7, .5, .4); k.col(W / 2 - 3, D / 2 - 2.5, 1.1, .7);
    for (const p of [[-W / 2 + .7, D / 2 - .7], [W / 2 - .7, D / 2 - .7], [-W / 2 + .7, -D / 2 + 3], [W / 2 - .7, -D / 2 + 3]]) plant(p[0], p[1], 1.5);
    for (const s of [-1, 1]) pic(s * (W / 2 - .03), 2.2, 2.5, 1.6, 1.1, -s * PI / 2);
    lamp(0, 1.5, 2, H); lamp(0, -D / 2 + 3.5, 1); lamp(-5, 3, 1); lamp(5, 3, 1);
    I.npcs.push({ x: -2, z: 5, act: 'stand' });
  },
  museo(k) {
    const { I, B, G, C, floor, ceil, shell, lamp, pic } = k, W = I.W, D = I.D, H = I.H;
    floor('parquet', 2.5); ceil(0xf6f6f2); shell(3); I.wallMat.color.setHex(pick([0xb8433a, 0x2e4a6a, 0xeeeae2, 0x5a6a4a])); I.wallMat.map = null;
    // tabiques de salas
    k.wall(-W / 6, -D / 2, -W / 6, D / 2 - 6, [], H - 1.5); k.wall(W / 6, -D / 2 + 6, W / 6, D / 2, [], H - 1.5);
    const art = [];
    for (let z = -D / 2 + 2.5; z < D / 2 - 2; z += 3.4) { art.push([-W / 2 + .05, z, PI / 2]); art.push([W / 2 - .05, z, -PI / 2]); }
    for (let z = -D / 2 + 2; z < D / 2 - 7; z += 3.4) { art.push([-W / 6 - .12, z, -PI / 2]); art.push([-W / 6 + .12, z, PI / 2]); }
    for (let z = -D / 2 + 8; z < D / 2 - 1; z += 3.4) { art.push([W / 6 - .12, z, -PI / 2]); art.push([W / 6 + .12, z, PI / 2]); }
    for (let x = -W / 2 + 2.5; x < W / 2 - 2; x += 3.4) art.push([x, -D / 2 + .05, 0]);
    I.art = [];
    for (const [x, z, ry] of art) { const w = rnd(1.1, 2.2), h = w * rnd(.6, 1.1); pic(x, 2.2 + h * .1, z, w, h, ry); G('gold', GEO.box, x, 2.2 + h * .1, z, 0, ry, 0, w + .2, h + .2, .02); I.lamps.length < 40 && 0; I.art.push({ x: k.ox + x + Math.sin(ry) * 1.2, z: k.oz + z + Math.cos(ry) * 1.2 }); }
    // bancos centrales, esculturas, cordones
    for (const x of [-W / 3, 0, W / 3]) { B('leather', x, .25, 0, 2.2, .45, .6); }
    for (const [x, z] of [[-W / 3, -D / 4], [W / 3, D / 4], [0, -D / 3]]) { B('white', x, .5, z, .7, 1, .7); G('stone', GEO.sph, x, 1.5, z, 0, 0, 0, .28, .5, .22); G('stone', GEO.box, x, 1.15, z, 0, 0, 0, .35, .3, .25); }
    for (const [x, z, ry] of art.slice(0, 12)) for (const s of [-1, 1]) { G('brass', GEO.cylL, x + Math.sin(ry) * .7 + Math.cos(ry) * s * .9, .45, z + Math.cos(ry) * .7 - Math.sin(ry) * s * .9, 0, 0, 0, .025, .9, .025); }
    for (let x = -W / 2 + 3; x < W / 2; x += 4) for (let z = -D / 2 + 3; z < D / 2; z += 4) lamp(x, z, 0);
    I.npcs.push({ x: W / 2 - 1.5, z: D / 2 - 2, act: 'stand' }); for (let i = 0; i < 6; i++) I.npcs.push({ x: rnd(-W / 2 + 1.5, W / 2 - 1.5), z: rnd(-D / 2 + 1.5, D / 2 - 3), act: 'stand' });
  },
  palacio(k) { // Salón del Trono (Palacio Real)
    const { I, B, G, C, floor, ceil, shell, lamp, pic } = k, W = I.W, D = I.D, H = I.H;
    floor('marble', 2); floor('red', 6, 0, 0, 4, D - 2, .01); ceil(0xe8d8b0); shell(3); I.wallMat.color.setHex(0xa8202a); I.wallMat.map = k.M.tex.red;
    for (let z = -D / 2 + 3; z < D / 2 - 2; z += 4) for (const s of [-1, 1]) { G('gold', GEO.box, s * (W / 2 - .1), H / 2, z, 0, 0, 0, .2, H, .5); pic(s * (W / 2 - .06), 3.2, z + 2, 1.6, 2.2, -s * PI / 2, 2); G('mirror', GEO.box, s * (W / 2 - .05), 3, z, 0, 0, 0, .02, 3, .4); }
    B('red', 0, .2, -D / 2 + 2.5, 7, .4, 4); for (let i = 0; i < 3; i++) G('red', GEO.box, 0, .1 + i * .13, -D / 2 + 4.8 + i * .3, 0, 0, 0, 7, .13, .3);
    for (const s of [-1, 1]) { B('gold', s * 1.1, .9, -D / 2 + 2, .9, 1, .8); G('red', GEO.box, s * 1.1, 1.0, -D / 2 + 2, 0, 0, 0, .7, .08, .6); G('gold', GEO.box, s * 1.1, 1.8, -D / 2 + 1.65, 0, 0, 0, .9, 1.4, .1); for (const e of [-1, 1]) G('gold', GEO.sphL, s * 1.1 + e * .45, 1.5, -D / 2 + 2.3, 0, 0, 0, .12, .12, .12); C(0xd4a640, GEO.cylL, s * 3, 1.2, -D / 2 + 3.6, 0, 0, 0, .25, .5, .25); }
    G('red', GEO.box, 0, 5.5, -D / 2 + .3, 0, 0, 0, 6, 5, .1); G('gold', GEO.box, 0, 8.2, -D / 2 + .4, 0, 0, 0, 6.5, .5, .4); G('gold', GEO.sph, 0, 6.5, -D / 2 + .45, 0, 0, 0, .8, .8, .1);
    for (let z = -D / 2 + 6; z < D / 2 - 2; z += 6) lamp(0, z, 2, H - 1.5);
    for (let i = 0; i < 8; i++) I.npcs.push({ x: rnd(-W / 2 + 2, W / 2 - 2), z: rnd(-D / 2 + 7, D / 2 - 3), act: 'stand' });
    for (const s of [-1, 1]) I.npcs.push({ x: s * 2.6, z: -D / 2 + 6, act: 'stand' });
  },
  teatro(k) {
    const { I, B, G, C, floor, ceil, shell, lamp } = k, W = I.W, D = I.D, H = I.H;
    floor('red', 4); ceil(0x5a1a1a); shell(2.6); I.wallMat.color.setHex(0x7a1a22); I.wallMat.map = null;
    B('dwood', 0, .6, -D / 2 + 3.5, W, 1.2, 7); const cur = new THREE.Mesh(new THREE.BoxGeometry(W, H - 1.2, .2), stdMat(0x9a0e1e, .9)); cur.position.set(0, (H + 1.2) / 2, -D / 2 + 6.9); I.grp.add(cur); I.boxes.push({ x: k.ox, z: k.oz - D / 2 + 6.9, hw: W / 2, hd: .1, y0: 1.2, y1: H });
    G('gold', GEO.box, 0, H - .6, -D / 2 + 7.1, 0, 0, 0, W, 1.2, .3); for (const s of [-1, 1]) G('gold', GEO.box, s * (W / 2 - .5), H / 2, -D / 2 + 7.1, 0, 0, 0, 1, H, .4);
    for (let r = 0; r < 12; r++) for (let c = -7; c <= 7; c++) { if (c === 0) continue; const x = c * .62, z = -D / 2 + 9 + r * 1.0, y = r * .12; k.C(0x9a1020, GEO.box, x, .45 + y, z, 0, 0, 0, .52, .1, .5); k.C(0x9a1020, GEO.box, x, .8 + y, z + .23, 0, 0, 0, .52, .6, .08); k.C(0x2a1a10, GEO.box, x, (.42 + y) / 2, z, 0, 0, 0, .5, .42 + y, .4); }
    for (let r = 0; r < 12; r++) for (const s of [-1, 1]) k.col(s * 2.6, -D / 2 + 9 + r, 4.1, .6, .9);
    for (const s of [-1, 1]) for (let f = 0; f < 3; f++) { G('gold', GEO.box, s * (W / 2 - 1), 3 + f * 2.2, 2, 0, 0, 0, 2, .3, D - 14); G('red', GEO.box, s * (W / 2 - 1), 2.6 + f * 2.2, 2, 0, 0, 0, 1.8, .8, D - 14); }
    lamp(0, 4, 2, H - 1); lamp(0, -D / 2 + 9, 1, H - 1);
    for (let i = 0; i < 14; i++) I.npcs.push({ x: pick([-1, 1]) * rnd(1, 4), z: -D / 2 + 9.2 + ri(12), act: 'stand' });
  },
  nave(k) {
    const { I, B, G, C, floor, ceil, shell, lamp } = k, W = I.W, D = I.D, H = I.H;
    floor('concrete', 6); ceil(0x6a6e72); shell(4, 'wall'); I.wallMat.color.setHex(0xb8b4aa);
    for (let x = -W / 2 + 4; x < W / 2 - 2; x += 6) for (const z of [-D / 4, D / 4]) { B('steel', x, H / 2, z, .4, H, .4); G('yellow', GEO.box, x, .6, z, 0, 0, 0, .46, 1.2, .46); }
    for (let x = -W / 2; x < W / 2; x += 4) G('steel', GEO.box, x, H - .3, 0, 0, 0, 0, .25, .5, D);
    for (let z = -D / 2 + 1.2; z < D / 2 - 3; z += 3.5) { B('orange', -W / 2 + 1, 2.2, z, 1.6, .1, 3, false); B('blue', -W / 2 + 1, 2.2, z, 1.8, 4.4, .1, false); k.col(-W / 2 + 1, z, 1.8, 3.2, 4);
      for (let lv = 0; lv < 3; lv++) { G('blue', GEO.box, -W / 2 + 1, .1 + lv * 1.5, z, 0, 0, 0, 1.8, .1, 3.1); for (let p = 0; p < 2; p++) { C(0xb08a5a, GEO.box, -W / 2 + 1, .25 + lv * 1.5, z - .75 + p * 1.5, 0, 0, 0, 1.2, .14, 1.2); C(pick([0xc8a878, 0xb89868, 0xd8b888]), GEO.box, -W / 2 + 1, .7 + lv * 1.5, z - .75 + p * 1.5, 0, 0, 0, 1.1, .8, 1.1); } } }
    // carretilla elevadora
    { const x = 2, z = 1; B('yellow', x, .7, z, 1.2, 1, 2); G('black', GEO.box, x, 1.6, z + .3, 0, 0, 0, 1.1, .05, 1.2); for (const s of [-1, 1]) { G('black', GEO.box, x + s * .55, 1.4, z + .3, 0, 0, 0, .06, 1.4, .06); G('steel', GEO.box, x + s * .3, 1.4, z - 1.3, 0, 0, 0, .1, 2.6, .1); G('steel', GEO.box, x + s * .3, .1, z - 1.7, 0, 0, 0, .12, .05, 1.1); } for (const [a, b] of [[-.55, -.6], [.55, -.6], [-.55, .6], [.55, .6]]) G('rubber', GEO.cylX, x + a, .25, z + b, 0, 0, 0, .25, .2, .25); }
    for (let i = 0; i < 6; i++) { const x = W / 2 - 1 - (i % 3) * .7, z = -D / 2 + 1 + Math.floor(i / 3) * .7; k.C(pick([0x2a5a9a, 0xc81e1e, 0x2a8a3a]), GEO.cylL, x, .45, z, 0, 0, 0, .3, .9, .3); } k.col(W / 2 - 1.7, -D / 2 + 1.35, 2.2, 1.5, 1);
    B('wood', W / 2 - .6, .45, 2, .9, .9, 3); for (let i = 0; i < 6; i++) C(pick([0xc81e1e, 0x3a3a3a, 0xe8b818]), GEO.box, W / 2 - .6, .95, .9 + i * .4, 0, 0, 0, .3, .1, .2);
    G('grey', GEO.box, 0, H / 2 - .5, -D / 2 + .05, 0, 0, 0, 6, H - 1, .05); for (let i = 0; i < 12; i++) G('steel', GEO.box, 0, .4 + i * .5, -D / 2 + .09, 0, 0, 0, 6, .05, .02);
    for (let x = -W / 2 + 2; x < W / 2; x += 6) for (let z = -D / 2 + 3; z < D / 2; z += 6) lamp(x, z, 3, H - .6);
    for (let x = -W / 2 + 3; x < W / 2 - 2; x += 1.2) G('yellowLine', GEO.box, x, .006, 0, 0, 0, 0, .7, .01, .1);
    I.npcs.push({ x: 0, z: 3, act: 'stand' }); I.npcs.push({ x: 4, z: -2, act: 'phone' });
  },
  colegio(k) {
    const { I, B, G, C, floor, ceil, shell, lamp, pic, win } = k, W = I.W, D = I.D, H = I.H;
    floor('terrazo', 3); ceil(0xf4f4f0); shell(2); I.wallMat.color.setHex(pick([0xe8e0c8, 0xd8e4d0, 0xe4dcd0]));
    G('green', GEO.box, 0, 1.6, -D / 2 + .05, 0, 0, 0, 5, 1.3, .04); G('dwood', GEO.box, 0, .9, -D / 2 + .1, 0, 0, 0, 5, .05, .12); C(0xf2f2f2, GEO.box, -1, 1.7, -D / 2 + .075, 0, 0, 0, 1.6, .02, .001); C(0xf2f2f2, GEO.box, .9, 1.5, -D / 2 + .075, 0, 0, 0, 1.2, .02, .001);
    tableAt(k, -W / 2 + 2.5, -D / 2 + 2, 1.6, .8, 'dwood'); chairAt(k, -W / 2 + 2.5, -D / 2 + 1.3, 0, 'dwood', null);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = -W / 2 + 3 + c * 2.6, z = -D / 2 + 4 + r * 1.8; tableAt(k, x, z, 1.1, .55, 'lwood', null, .72); chairAt(k, x - .25, z + .5, PI, 'blue', null); chairAt(k, x + .25, z + .5, PI, 'blue', null); }
    for (let i = 0; i < 4; i++) pic(W / 2 - .03, 1.8, -D / 2 + 2 + i * 2.4, 1, .7, -PI / 2, i % 2 ? 0 : 6);
    shelfAt(k, -W / 2 + .3, 2, 3, .4, 1.6, PI / 2); for (let z = -D / 2 + 2; z < D / 2 - 2; z += 3) win(-1, z, 1.7, 1.8, 1.4);
    for (let x = -W / 2 + 3; x < W / 2; x += 4) for (let z = -D / 2 + 2.5; z < D / 2; z += 3.5) lamp(x, z, 3);
    I.npcs.push({ x: -W / 2 + 2.5, z: -D / 2 + 3, act: 'talk' }); for (let i = 0; i < 7; i++) I.npcs.push({ x: -W / 2 + 3 + ri(4) * 2.6 + .25, z: -D / 2 + 4.5 + ri(4) * 1.8, act: 'stand' });
  },
  hospital(k) {
    const { I, B, G, C, floor, ceil, shell, lamp, plant } = k, W = I.W, D = I.D, H = I.H;
    floor('tileW', 1.5); ceil(0xf6f8f8); shell(2.4); I.wallMat.color.setHex(0xe4eeea);
    B('white', 0, .55, D / 2 - 3.5, 3, 1.1, .7); G('blue', GEO.box, 0, 1.12, D / 2 - 3.5, 0, 0, 0, 3.1, .04, .8); I.counter = { x: k.ox, z: k.oz + D / 2 - 3.5 }; I.clerk = { x: k.ox, z: k.oz + D / 2 - 4.3, h: 0 }; I.menuPt = { x: k.ox, z: k.oz + D / 2 - 2.6 };
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const x = -W / 2 + 1.5 + c * .6, z = D / 2 - 3 + r * 1.4; G('blue', GEO.box, x, .45, z, 0, 0, 0, .5, .06, .45); G('blue', GEO.box, x, .72, z + .22, 0, 0, 0, .5, .5, .05); G('chrome', GEO.box, x, .22, z, 0, 0, 0, .04, .44, .4); } k.col(-W / 2 + 3, D / 2 - 2.3, 3.8, 2.2, .9);
    for (let i = 0; i < 4; i++) { const x = -W / 2 + 2.2 + i * 3.6, z = -D / 2 + 2.2; B('white', x, .4, z, 1, .5, 2.1); G('cloth', GEO.box, x, .68, z, 0, 0, 0, .95, .08, 2); C(0xf6f6f6, GEO.box, x, .76, z - .8, 0, 0, 0, .6, .1, .35); G('chrome', GEO.box, x, .9, z - 1.05, 0, 0, 0, 1, .5, .04);
      G('fabric3', GEO.box, x + 1.6, 1.3, z, 0, 0, 0, .02, 2.2, 2.4); G('chrome', GEO.cylL, x - .7, 1, z - .6, 0, 0, 0, .015, 2, .015); C(0xd8e8f8, GEO.box, x - .7, 1.8, z - .6, 0, 0, 0, .12, .2, .04); if (i % 2) I.npcs.push({ x: x + .9, z: z + .4, act: 'stand' }); }
    B('red', W / 2 - .6, .9, 2, .8, 1.8, .7); G('lamp', GEO.box, W / 2 - .6, 1.2, 1.64, 0, 0, 0, .6, .8, .02);
    plant(W / 2 - .6, D / 2 - .6); for (let x = -W / 2 + 2; x < W / 2; x += 3.5) for (let z = -D / 2 + 2; z < D / 2; z += 3.5) lamp(x, z, 3);
    I.npcs.push({ x: -W / 2 + 2, z: D / 2 - 2.2, act: 'phone' });
  },
  banco(k) {
    const { I, B, G, C, floor, ceil, shell, lamp, plant } = k, W = I.W, D = I.D, H = I.H;
    floor('marble', 2); ceil(0xf2eee4); shell(2.6);
    B('dwood', 0, .6, -D / 2 + 3.2, W - 3, 1.2, .8); G('stone', GEO.box, 0, 1.22, -D / 2 + 3.2, 0, 0, 0, W - 2.9, .05, .9); G('glass', GEO.box, 0, 1.9, -D / 2 + 3.4, 0, 0, 0, W - 3, 1.3, .03);
    for (let x = -W / 2 + 3; x < W / 2 - 2; x += 2.4) { G('brass', GEO.box, x - 1.2, 1.9, -D / 2 + 3.4, 0, 0, 0, .06, 1.3, .06); C(0x222222, GEO.box, x, 1.45, -D / 2 + 2.9, 0, 0, 0, .4, .3, .05); }
    I.counter = { x: k.ox, z: k.oz - D / 2 + 3.2 }; I.clerk = { x: k.ox, z: k.oz - D / 2 + 2.2, h: 0 };
    B('steel', 0, 1.3, -D / 2 + .3, 2.6, 2.6, .5); G('chrome', GEO.cyl, 0, 1.3, -D / 2 + .58, PI / 2, 0, 0, 1.1, .08, 1.1); for (let i = 0; i < 6; i++) G('chrome', GEO.box, 0, 1.3, -D / 2 + .62, 0, 0, i * PI / 6, 1.5, .06, .04);
    for (let z = 0; z < D / 2 - 3; z += 1.2) for (const s of [-1, 1]) G('chrome', GEO.cylL, s * 1.4, .5, z, 0, 0, 0, .04, 1, .04); G('rope', GEO.box, -1.4, .9, (D / 2 - 3) / 2, 0, 0, 0, .03, .03, D / 2 - 3); G('rope', GEO.box, 1.4, .9, (D / 2 - 3) / 2, 0, 0, 0, .03, .03, D / 2 - 3);
    B('steel', W / 2 - .5, .9, 1, .6, 1.8, .9); const sc = new THREE.Mesh(GEO.box, k.M.screen); sc.position.set(W / 2 - .81, 1.3, 1); sc.scale.set(.01, .3, .4); I.grp.add(sc); I.atm = { x: k.ox + W / 2 - 1.4, z: k.oz + 1 };
    plant(-W / 2 + .6, D / 2 - .6, 1.3); plant(W / 2 - .6, D / 2 - .6, 1.3); lamp(0, 0, 2); lamp(-W / 4, -D / 2 + 3, 1); lamp(W / 4, -D / 2 + 3, 1);
    for (let i = 0; i < 3; i++) I.npcs.push({ x: rnd(-1, 1), z: 1 + i * 1.3, act: 'phone' });
  },
  parking(k) {
    const { I, B, G, C, floor, ceil, shell, lamp } = k, W = I.W, D = I.D, H = I.H;
    floor('concrete', 6); ceil(0x8a8a86); shell(3.4); I.wallMat.color.setHex(0xb0aea8); I.wallMat.map = null;
    for (let x = -W / 2 + 5; x < W / 2 - 2; x += 5.2) for (const z of [-D / 2 + 5.4, D / 2 - 5.4]) { B('concrete', x, H / 2, z, .5, H, .5); G('yellow', GEO.box, x, .5, z, 0, 0, 0, .52, .2, .52); G('black', GEO.box, x, .3, z, 0, 0, 0, .52, .2, .52); }
    for (let x = -W / 2 + 2.5; x < W / 2; x += 2.6) for (const s of [-1, 1]) { G('paper', GEO.box, x, .005, s * (D / 2 - 2.6), 0, 0, 0, .1, .01, 5); }
    for (let x = -W / 2 + 3.8; x < W / 2 - 1; x += 2.6) for (const s of [-1, 1]) { if (Math.random() < .3) continue; const c = pick([0xf2f2f2, 0x1a1a1a, 0x8a1a1a, 0x2a3a5a, 0x9a9a9a, 0x3a4a3a]), z = s * (D / 2 - 2.6);
      C(c, GEO.box, x, .55, z, 0, 0, 0, 1.75, .6, 4.2); C(c, GEO.box, x, 1.05, z + s * .2, 0, 0, 0, 1.6, .5, 2.2); C(0x1a2028, GEO.box, x, 1.06, z + s * .2, 0, 0, 0, 1.62, .4, 2.0); for (const [a, b] of [[-.8, -1.3], [.8, -1.3], [-.8, 1.3], [.8, 1.3]]) C(0x111111, GEO.cylX, x + a, .32, z + b, 0, 0, 0, .32, .2, .32); k.col(x, z, 1.8, 4.3, 1.3); }
    for (let x = -W / 2 + 3; x < W / 2; x += 3) G('yellowLine', GEO.box, x, .006, 0, 0, 0, 0, 1.5, .01, .12);
    B('steel', -W / 2 + 1, .8, D / 2 - 1.5, .6, 1.6, .5); G('amber', GEO.box, -W / 2 + 1, 1.2, D / 2 - 1.24, 0, 0, 0, .4, .3, .02);
    for (let x = -W / 2 + 2; x < W / 2; x += 5) for (const z of [-D / 4, D / 4, 0]) lamp(x, z, 3, H - .1);
  },
  estacion(k) { // Atocha: jardín tropical bajo la marquesina de hierro
    const { I, B, G, C, floor, ceil, shell, lamp, plant } = k, W = I.W, D = I.D, H = I.H;
    floor('stone', 3); shell(3); I.wallMat.color.setHex(0xc8a888);
    // marquesina de hierro y cristal (medio cilindro aplastado)
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(W / 2, W / 2, D, 24, 1, true, -PI / 2, PI), new THREE.MeshStandardMaterial({ color: 0xd8e8f0, emissive: 0xc8dcf0, emissiveIntensity: .55, side: THREE.DoubleSide, roughness: .3 }));
    roof.rotation.set(-PI / 2, 0, 0); roof.position.set(0, H - 4, 0); roof.scale.set(1, 1, .3); I.grp.add(roof);
    for (let z = -D / 2 + 2; z < D / 2; z += 4) G('steel', GEO.torus, 0, H - 4, z, 0, 0, 0, W / 2, W / 2 * .3, 1);
    // estanque con tortugas y palmeras
    G('stone', GEO.cyl, 0, .3, -2, 0, 0, 0, 7, .6, 7); const pond = new THREE.Mesh(new THREE.CircleGeometry(6.6, 32).rotateX(-PI / 2), stdMat(0x2a6a6a, .1, .3)); pond.position.set(0, .55, -2); I.grp.add(pond); k.col(0, -2, 13, 13, .6);
    for (let i = 0; i < 8; i++) C(0x4a5a2a, GEO.sphL, rnd(-4, 4), .58, -2 + rnd(-4, 4), 0, 0, 0, .15, .05, .12);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = rnd(8, 11), x = Math.cos(a) * r, z = -2 + Math.sin(a) * r; if (Math.abs(x) > W / 2 - 1.5 || z > D / 2 - 3) continue; const h = rnd(4, 10); G('wood', GEO.cylL, x, h / 2, z, rnd(-.08, .08), 0, rnd(-.08, .08), .18, h, .18); for (let f = 0; f < 7; f++) { const b = f / 7 * TAU; G('plant2', GEO.box, x + Math.cos(b) * 1.1, h + .1, z + Math.sin(b) * 1.1, 0, -b, .5, 2.4, .05, .5); } k.col(x, z, .5, .5); }
    for (let i = 0; i < 40; i++) { const x = rnd(-W / 2 + 2, W / 2 - 2), z = rnd(-D / 2 + 2, D / 2 - 4); if (hyp(x, z + 2) < 7.5) continue; C(pick([0x2f6a2a, 0x4a8a34, 0x3a7a3a]), GEO.sphL, x, .5, z, 0, 0, 0, rnd(.5, 1), rnd(.4, .9), rnd(.5, 1)); }
    for (let x = -W / 2 + 3; x < W / 2; x += 6) for (const z of [D / 2 - 4]) { B('dwood', x, .25, z, 2, .45, .5); }
    lamp(0, 6, 1, 6); lamp(-8, -8, 1, 6); lamp(8, -8, 1, 6);
    for (let i = 0; i < 10; i++) I.npcs.push({ x: rnd(-W / 2 + 2, W / 2 - 2), z: rnd(5, D / 2 - 3), act: pick(['phone', 'stand', 'talk']) });
  },
};
const IN2_SIZE = { portal: [10, 14, 4], piso: [12, 10, 2.8], oficina: [24, 18, 3.2], iglesia: [16, 34, 13], restaurante: [16, 13, 3.6], cafeteria: [11, 9, 3.3], farmacia: [10, 9, 3.2], bazar: [12, 14, 3.2], hotel: [20, 15, 5.5],
  museo: [26, 22, 6.5], palacio: [16, 30, 11], teatro: [16, 30, 11], nave: [26, 20, 8], colegio: [14, 11, 3.4], hospital: [18, 13, 3.3], banco: [16, 13, 4.5], parking: [30, 22, 2.9], estacion: [36, 40, 18] };
const IN2_NAME = { portal: 'Portal', piso: 'Piso', oficina: 'Oficinas', iglesia: 'Iglesia', restaurante: 'Restaurante', cafeteria: 'Cafetería', farmacia: 'Farmacia', bazar: 'Bazar', hotel: 'Hotel', museo: 'Museo', palacio: 'Salón del Trono', teatro: 'Teatro', nave: 'Nave industrial', colegio: 'Colegio', hospital: 'Centro de salud', banco: 'Banco', parking: 'Parking', estacion: 'Estación' };
function in2Get(type) {
  if (IN2.I[type]) return IN2.I[type];
  const [W, D, H] = IN2_SIZE[type], k = in2New(type, W, D, H, { gotele: !['nave', 'parking', 'museo'].includes(type) });
  IN2_DEF[type](k); k.finish();
  const I = k.I;
  if (I.register) { I.regMesh = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: .4, metalness: .5 })); I.regMesh.position.set(I.register.x - I.ox, 1.25, I.register.z - I.oz); I.regMesh.scale.set(.46, .23, .41); I.grp.add(I.regMesh); }
  return IN2.I[type] = I;
}
// pintar el interior según el edificio (cada portal y cada piso es distinto)
function in2Paint(I, seed) {
  const r = n => osmHash(seed * 13 + n);
  if (['portal', 'piso', 'oficina', 'restaurante', 'cafeteria', 'bazar', 'hotel', 'colegio', 'hospital', 'banco'].includes(I.type)) {
    const pal = I.type === 'piso' ? (r(1) < .4 ? IN_PAL.color : IN_PAL.warm) : I.type === 'oficina' || I.type === 'hospital' ? IN_PAL.cool : IN_PAL.warm;
    I.wallMat.color.setHex(pal[Math.floor(r(2) * pal.length)]);
  }
  const night = SKY.night > .5; for (const v of I.views) v.material = night ? IM.viewNight : IM.viewDay;
}

// ---------------------------------------------------------------- ¿qué hay detrás de esta fachada?
const LM_IN = { palacio: ['palacio', 'Palacio Real'], almudena: ['iglesia', 'Catedral de la Almudena'], sfGrande: ['iglesia', 'Basílica de San Francisco el Grande'], prado: ['museo', 'Museo del Prado'], reinaSofia: ['museo', 'Museo Reina Sofía'],
  bancoEsp: ['banco', 'Banco de España'], correos: ['oficina', 'Real Casa de Correos'], cibelesP: ['oficina', 'Palacio de Cibeles (Ayuntamiento)'], nuevosMin: ['oficina', 'Nuevos Ministerios'], edEspana: ['hotel', 'Hotel RIU Plaza España'],
  torreMadrid: ['portal', 'Torre de Madrid'], atocha: ['estacion', 'Estación de Atocha'], teatro: ['teatro', 'Teatro Real'], sanMiguel: ['restaurante', 'Mercado de San Miguel'], metropolis: ['oficina', 'Edificio Metrópolis'],
  picasso: ['oficina', 'Torre Picasso'], bbva: ['oficina', 'Torre BBVA'], europa: ['oficina', 'Torre Europa'], cepsa: ['oficina', 'Torre Cepsa'], pwc: ['oficina', 'Torre PwC'], cristal: ['oficina', 'Torre de Cristal'], emperador: ['oficina', 'Torre Emperador'],
  caleido: ['oficina', 'Caleido'], kioE: ['oficina', 'Torre KIO'], kioW: ['oficina', 'Torre KIO'], colonT: ['oficina', 'Torres de Colón'], cervantes: ['museo', 'Casa de Cervantes'], debod: ['museo', 'Templo de Debod'], solN: ['oficina', 'Puerta del Sol'], cristalP: ['museo', 'Palacio de Cristal'] };
const LM_CLOSED = { bernabeu: 'Santiago Bernabéu: hoy no hay partido 🏟️', ventas: 'Las Ventas: la plaza está cerrada', faro: 'Faro de Moncloa: cerrado por obras', arcoV: null, pmayor: null, retiroMon: null };
function in2Landmark(px, pz) {
  for (const k in LANDMARKS) { const [la, lo, w, d, r] = LANDMARKS[k], [x, z] = LL(la, lo), c = Math.cos(r), s = Math.sin(r), dx = px - x, dz = pz - z, a = dx * c - dz * s, b = dx * s + dz * c;
    if (Math.abs(a) < w / 2 + 2.5 && Math.abs(b) < d / 2 + 2.5) return k; }
  return null;
}
function in2StreetName(x, z) { let best = null, bd = 60; if (typeof edgesNear !== 'function') return null; for (const id of edgesNear(x, z, 1)) { const e = RG.edges[id]; if (!e.name) continue; const A = RG.nodes[e.a], t = cl((x - A.x) * e.ux + (z - A.z) * e.uz, 0, e.len), d = hyp(A.x + e.ux * t - x, A.z + e.uz * t - z); if (d < bd) { bd = d; best = e.name; } } return best; }
// elige el interior según el tipo de edificio (OSM) y la puerta (hay bajos comerciales y portales en la misma manzana)
function in2Kind(info, h, area, seed) {
  const r = osmHash(seed), r2 = osmHash(seed * 7 + 1);
  const shopK = () => r2 < .3 ? 'restaurante' : r2 < .58 ? 'cafeteria' : r2 < .72 ? 'farmacia' : r2 < .9 ? 'bazar' : 'banco';
  if (!info) return h > 40 ? 'oficina' : r < .38 ? shopK() : 'portal';
  const c = info.cls;
  if (c === 6) return 'iglesia'; if (c === 7) return r < .5 ? 'museo' : 'oficina'; if (c === 8) return r < .55 ? 'colegio' : 'hospital'; if (c === 9) return 'hotel';
  if (c === 4) return 'oficina'; if (c === 5) return 'nave'; if (c === 14) return 'parking'; if (c === 12) return 'nave'; if (c === 3) return r < .25 ? 'oficina' : shopK();
  if (c === 2) return 'piso';
  if (h > 45 && c === 1) return 'oficina';
  return r < .36 ? shopK() : 'portal';
}
// puerta en la pared que tiene el jugador delante (o null)
function in2Door() {
  if (G.inside || player.veh || player.dead || player.y > 1.2 || player.sitB) return null;
  const px = player.x, pz = player.z, [fx, fz] = fw(player.h);
  // monumentos
  const lk = in2Landmark(px + fx * 1.2, pz + fz * 1.2);
  if (lk && in2Landmark(px - fx * 1.5, pz - fz * 1.5) !== lk) {
    if (lk in LM_CLOSED) return LM_CLOSED[lk] ? { label: '🚪 ' + LM_CLOSED[lk].split(':')[0], fn: () => notify(LM_CLOSED[lk]) } : null;
    const def = LM_IN[lk] || ['oficina', 'Edificio'];
    const id = bAt(px + fx * 1.1, pz + fz * 1.1, .2, 1);
    if (id < 0) return null;
    return { label: '🚪 Entrar: ' + def[1], fn: () => in2Enter({ type: def[0], name: def[1], x: px, z: pz, p: { fx: -fx, fz: -fz }, seed: lk.length * 977 + 3, forceOpen: 1, lm: lk }) };
  }
  let id = -1;
  for (const d of [.7, 1.1]) { id = bAt(px + fx * d, pz + fz * d, 0, 1); if (id >= 0) break; }
  if (id < 0) return null;
  const hw = BLD.hw[id], hd = BLD.hd[id], h = BLD.h[id], info = BLD.info[id];
  if (hw * hd < 5 || h < 2.6 || BLD.y0[id] > hAt(px, pz) + 1.2) return null;               // quioscos, marquesinas, cornisas
  if (info && (info.cls === 10 || info.cls === 11 || info.cls === 13)) return null;
  if (info && info.virt) return null;
  const c = BLD.c[id], s = BLD.s[id], dx = px - BLD.x[id], dz = pz - BLD.z[id], lx = dx * c - dz * s, lz = dx * s + dz * c;
  let nlx = 0, nlz = 0; if (Math.abs(lx) - hw > Math.abs(lz) - hd) nlx = Math.sign(lx); else nlz = Math.sign(lz);
  const nx = c * nlx + s * nlz, nz = -s * nlx + c * nlz;                                     // normal hacia fuera (mundo)
  if (fx * nx + fz * nz > -.55) return null;                                                // mirando a la pared
  const dist = nlx ? Math.abs(lx) - hw : Math.abs(lz) - hd; if (dist > 1.3) return null;
  // la puerta: un hueco cada ~9 m de fachada (mismo edificio + tramo → mismo interior)
  const along = nlx ? lz : lx, seg = Math.floor(along / 9);
  const bid = info ? info.id || id : Math.round(BLD.x[id] * 3 + BLD.z[id] * 7);
  const seed = (Math.abs(bid) % 1000003) * 31 + (seg + 50) * 7 + (nlx + 2) * 3 + nlz + 7;
  const area = info ? info.area || hw * hd * 4 : hw * hd * 4;
  const type = in2Kind(info, h, area, seed);
  const street = in2StreetName(px, pz), num = 1 + (Math.abs(seed) % 97);
  const nm = type === 'portal' ? `Portal · ${street || 'Madrid'}, ${num}` : type === 'piso' ? `Casa · ${street || 'Madrid'}, ${num}` : (IN2_NAME[type] + (street ? ' · ' + street : ''));
  const wx = px - nx * dist, wz = pz - nz * dist;
  const ic = { portal: '🏢', piso: '🏠', oficina: '💼', iglesia: '⛪', restaurante: '🍽️', cafeteria: '☕', farmacia: '💊', bazar: '🛍️', hotel: '🏨', museo: '🖼️', nave: '🏭', colegio: '🏫', hospital: '🏥', banco: '🏦', parking: '🅿️' }[type] || '🚪';
  // la misma puerta es siempre el mismo local (si le revientas la caja, sigue reventada un rato)
  const shop = IN2.shops[seed] || (IN2.shops[seed] = { type, name: nm, seed, forceOpen: 1, gen: 1 });
  Object.assign(shop, { x: wx, z: wz, p: { fx: nx, fz: nz } });
  return { label: `${ic} Entrar: ${IN2_NAME[type]}`, fn: () => in2Enter(shop) };
}

// ---------------------------------------------------------------- entrar / salir / cambiar de planta
function in2Populate(shop, I) {
  for (const p of I.npcs) { const n = spawnNPC(randomLook(ri(2), I.type === 'oficina' || I.type === 'banco' ? 'civ' : 'civ'), I.ox + p.x, I.oz + p.z, p.h != null ? p.h : rnd(0, TAU), 'civ', { inside: shop }); n.st = 'idle'; n.t = 1e9; n.stay = 1; n.act = p.act || 'stand'; n.keep = 1; if (I.type === 'oficina' && Math.random() < .5) Object.assign(n.H.look || {}, {}); }
  if (I.clerk) { const c = spawnNPC(randomLook(ri(2), 'clerk'), I.clerk.x, I.clerk.z, I.clerk.h || 0, 'clerk', { inside: shop }); c.st = 'clerk'; c.keep = 1; c.regRobbed = shop.regBroken; G.inside.clerk = c; }
}
function in2Enter(shop, viaKind = null) {
  if (G.wanted >= 3 && shop.type !== 'portal' && shop.type !== 'piso') { notify('¡No con la policía detrás!'); return; }
  const I = in2Get(shop.type);
  UI.fade(.35, () => {
    G.inside = { shop, I, kind: shop.type }; player.inside = shop; I.grp.visible = true; SKY.interior = true;
    player.outPos = { x: player.x, z: player.z, h: player.h };
    player.x = I.spawn.x; player.z = I.spawn.z; player.y = 0; player.h = I.spawn.h; player.yaw = player.h; player.vx = player.vz = 0;
    in2Paint(I, shop.seed); in2Lights(I, true);
    if (I.regMesh) { I.regMesh.rotation.set(shop.regBroken ? .5 : 0, 0, shop.regBroken ? .3 : 0); I.regMesh.material.color.setHex(shop.regBroken ? 0x1a1a1a : 0x3a3a3a); }
    in2Populate(shop, I);
    UI.zone(shop.name);
    if (MISSION.onEnter) MISSION.onEnter(shop);
  });
}
// subir del portal a un piso (y bajar)
function in2Switch(kind, at) {
  const S = G.inside; if (!S) return;
  UI.fade(.45, () => {
    for (let i = PEDS.length - 1; i >= 0; i--) if (PEDS[i].inside === S.shop) removeNPC(PEDS[i]);
    S.I.grp.visible = false; const I = in2Get(kind); I.grp.visible = true; S.I = I; S.kind = kind; S.clerk = null;
    const p = at || I.spawn; player.x = p.x; player.z = p.z; player.h = player.yaw = p.h != null ? p.h : PI; player.vx = player.vz = 0;
    if (kind === 'piso') { S.shop.floor = S.shop.floor || (2 + osmHash(S.shop.seed * 3) * 6 | 0); S.shop.viaPortal = 1; in2Paint(I, S.shop.seed * 5 + S.shop.floor); UI.zone(`${S.shop.floor}º ${'ABCD'[S.shop.seed % 4]} · ${S.shop.name.replace(/^Portal · /, '')}`); }
    else { in2Paint(I, S.shop.seed); UI.zone(S.shop.name); }
    in2Lights(I, true); in2Populate(S.shop, I); AU.click && AU.click();
  });
}
function in2Lights(I, on) {
  if (!on) return;
  INT_LIGHTS.forEach((l, i) => { l.intensity = I.type === 'iglesia' ? .9 : I.type === 'teatro' || I.type === 'palacio' ? 1.3 : I.type === 'estacion' ? 2 : 1.1; l.distance = Math.max(18, Math.min(60, Math.max(I.W, I.D) * 1.2)); });
  in2LightsFollow(I);
}
// las dos luces puntuales siguen a las lámparas más cercanas al jugador (interiores con varias habitaciones)
function in2LightsFollow(I) {
  if (!I.lamps || !I.lamps.length) return;
  const L = I.lamps.slice().sort((a, b) => hyp(a.x - player.x, a.z - player.z) - hyp(b.x - player.x, b.z - player.z));
  INT_LIGHTS.forEach((l, i) => { const p = L[Math.min(i, L.length - 1)]; l.position.set(p.x, Math.min(p.y, I.H - .4), p.z); });
}

// ---------------------------------------------------------------- tienda: menús de los interiores nuevos
const IN2_MENU = {
  restaurante: [['Cocido madrileño', '🍲', '+60 salud · tres vuelcos', 14, () => player.hp = Math.min(100, player.hp + 60)], ['Callos a la madrileña', '🥘', '+45 salud', 10, () => player.hp = Math.min(100, player.hp + 45)], ['Bocadillo de calamares', '🦑', '+30 salud', 5, () => player.hp = Math.min(100, player.hp + 30)], ['Tortilla de patatas', '🥔', '+25 salud (con cebolla)', 4, () => player.hp = Math.min(100, player.hp + 25)], ['Croquetas de jamón', '🍘', '+20 salud', 6, () => player.hp = Math.min(100, player.hp + 20)], ['Caña bien tirada', '🍺', '+5 salud', 2, () => player.hp = Math.min(100, player.hp + 5)], ['Vermut de grifo', '🍷', 'Un poquito de alegría', 3, () => { player.drunk = Math.min(1, (player.drunk || 0) + .15); }]],
  cafeteria: [['Café con leche', '☕', 'Resistencia al máximo', 1.6, () => player.stamina = 1], ['Churros con chocolate', '🍫', '+35 salud', 4, () => player.hp = Math.min(100, player.hp + 35)], ['Napolitana de chocolate', '🥐', '+15 salud', 1.8, () => player.hp = Math.min(100, player.hp + 15)], ['Tostada con tomate', '🍞', '+12 salud', 2.2, () => player.hp = Math.min(100, player.hp + 12)], ['Zumo de naranja', '🍊', '+10 salud · resistencia', 3, () => { player.hp = Math.min(100, player.hp + 10); player.stamina = 1; }]],
  farmacia: [['Botiquín completo', '🩹', 'Salud al 100%', 30, () => player.hp = 100], ['Tiritas', '🩹', '+15 salud', 3, () => player.hp = Math.min(100, player.hp + 15)], ['Ibuprofeno', '💊', '+30 salud', 6, () => player.hp = Math.min(100, player.hp + 30)], ['Vitaminas', '💪', 'Resistencia al máximo', 8, () => player.stamina = 1], ['Crema solar', '🧴', 'Para agosto en Madrid', 12, () => notify('Te echas crema. Ya no te quemas en la cola del Prado.')]],
  bazar: [['Gafas de sol', '🕶️', 'Te las pones al momento', 5, () => { player.look.glasses = 1; rebuildPlayerLook(); }], ['Paraguas', '☂️', 'Por si las moscas', 4, () => notify('Paraguas comprado. Ahora seguro que no llueve.')], ['Gorra', '🧢', 'Te la pones al momento', 4, () => { player.look.hat = 'cap'; rebuildPlayerLook(); }], ['Cargador de móvil', '🔌', 'El móvil a tope', 6, () => notify('Móvil cargado al 100%.')], ['Pilas', '🔋', 'Pack de 8', 2, () => notify('Pilas compradas.')], ['Bebida fría', '🥤', 'Resistencia al máximo', 1, () => player.stamina = 1]],
  hotel: [['Habitación (dormir y guardar)', '🛏️', 'Duermes 8 horas · salud al 100%', 90, () => { UI.close(); sleepBed(); }], ['Desayuno buffet', '🍳', 'Salud al 100%', 18, () => player.hp = 100], ['Copa en el bar de la azotea', '🍸', '+10 salud · ambiente', 14, () => { player.hp = Math.min(100, player.hp + 10); player.drunk = Math.min(1, (player.drunk || 0) + .2); }]],
  hospital: [['Consulta y curas', '🩺', 'Salud al 100%', 40, () => player.hp = 100], ['Vacuna de la gripe', '💉', 'Gratis, que es sanidad pública', 0, () => notify('Vacunado. Este invierno no te pilla.')], ['Máquina de café', '☕', 'Resistencia al máximo', 1, () => player.stamina = 1]],
  banco: [],
};
(function () {
  const _shop = UI.shop.bind(UI);
  UI.shop = function (shop) {
    const T = shop.type; if (!IN2_MENU[T]) return _shop(shop);
    if (T === 'banco') { this.atm({}); return; }
    const items = IN2_MENU[T].map(([n, ic, desc, price, fn]) => ({ n, ic, desc, price, fn }));
    let sel = 0;
    const render = () => {
      const p = this.openPanel('shop', `<header><h3>${shop.name}</h3><span>${player.cash.toLocaleString('es-ES')} €</span></header><div class="list">${items.map((it, i) => `<div class="row ${i === sel ? 'sel' : ''}" data-i="${i}"><span class="ic">${it.ic}</span><span class="nm">${it.n}<small>${it.desc}</small></span><span class="pr">${it.price ? it.price + ' €' : 'Gratis'}</span></div>`).join('')}</div><footer><span>↑↓ elegir · Enter / clic comprar · Esc salir</span><button class="btn" id="pClose">Salir</button></footer>`);
      p.querySelectorAll('.row').forEach(r => r.onclick = () => { sel = +r.dataset.i; buy(); });
      $('pClose').onclick = () => this.close();
    };
    const buy = () => { const it = items[sel]; if (!it) return; if (player.cash < it.price) { AU.fail(); this.toast('No tienes suficiente dinero'); return; } if (it.price) addMoney(-it.price); it.fn(); AU.cash(); if (this.modal === 'shop') render(); };
    this.modalKey = e => { if (e.code === 'ArrowDown') { sel = (sel + 1) % items.length; render(); } else if (e.code === 'ArrowUp') { sel = (sel + items.length - 1) % items.length; render(); } else if (e.code === 'Enter') buy(); };
    render();
  };
})();

// ---------------------------------------------------------------- interacción (envuelve nearInteract y exitInterior)
(function () {
  const _ni = nearInteract;
  nearInteract = function () {
    if (G.inside && G.inside.I.gen) {
      const I = G.inside.I, px = player.x, pz = player.z, S = G.inside;
      if (I.lift && hyp(I.lift.x - px, I.lift.z - pz) < 1.6) return { label: '🛗 Subir en el ascensor', fn: () => in2Switch('piso') };
      if (I.type === 'piso' && S.shop.viaPortal && hyp(I.exit.x - px, I.exit.z - pz) < 1.6) { const P = in2Get('portal'); return { label: '🛗 Bajar al portal', fn: () => in2Switch('portal', { x: P.lift.x, z: P.lift.z + .3, h: 0 }) }; }
      if (I.altar && hyp(I.altar.x - px, I.altar.z - pz) < 2.2) return { label: '🕯️ Encender una vela (1 €)', fn: () => { if (player.cash < 1) { notify('No llevas ni un euro suelto.'); return; } addMoney(-1); player.stamina = 1; player.hp = Math.min(100, player.hp + 5); notify('🕯️ Enciendes una vela. Te sientes en paz (+5 salud).'); } };
      if (I.atm && hyp(I.atm.x - px, I.atm.z - pz) < 1.6) return { label: '🏧 Usar cajero', fn: () => UI.atm({}) };
      if (I.art) for (const a of I.art) if (hyp(a.x - px, a.z - pz) < 1.1) return { label: '🖼️ Contemplar el cuadro', fn: () => notify(pick(['Un Goya de su época negra. Da un poco de mal rollo.', 'Un Velázquez: parece que te mira.', 'Un paisaje de la sierra de Guadarrama.', 'Arte abstracto. Tu primo dice que eso lo pinta él.', 'Un retrato de algún rey Borbón.', 'Un bodegón con melones de Villaconejos.', 'Una vista de Madrid al atardecer.'])) };
      if (I.bed && hyp(I.bed.x - px, I.bed.z - pz) < 2 && I.type === 'piso') return { label: '🛏️ Echarse una siesta', fn: sleepBed };
      if (I.tv && px < I.ox - 1.1 && hyp(I.tv.position.x + I.ox - px, I.tv.position.z + I.oz - pz) < 2.5) return { label: '📺 Ver la tele', fn: () => notify(pick(['Echan el telediario: atasco en la M-30.', 'Un partido del Madrid. Va ganando.', 'Un concurso de la tarde. Nadie acierta el bote.', 'Saber y Ganar. Te sabes dos preguntas.'])) };
    }
    const r = _ni(); if (r) return r;
    return in2Door();
  };
  const _exit = exitInterior;
  exitInterior = function () {
    const S = G.inside;
    if (S && S.kind === 'piso' && S.shop.viaPortal) { const P = in2Get('portal'); in2Switch('portal', { x: P.lift.x, z: P.lift.z + .3, h: 0 }); return; }
    return _exit();
  };
  const _fx = updateWorldFX;
  updateWorldFX = function (dt) {
    _fx(dt);
    if (G.inside && G.inside.I.gen) { const I = G.inside.I; in2LightsFollow(I); if (I.tv) I.tv.material.emissiveIntensity = 1.1 + Math.sin(G.T * 7) * .25 + Math.sin(G.T * 2.3) * .2; }
  };
})();

// ---------------------------------------------------------------- mejorar los interiores de siempre
function in2Dress(I) {
  if (!I || I.dressed) return; I.dressed = 1;
  const M = in2Mats(), mb = new MB(), pv = new GB(), W = I.W, D = I.D, H = I.H, dark = I.type === 'club' || I.type === 'casino';
  const G = (key, geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => mb.k(key).add(geo, null, x, y, z, rx, ry, rz, sx, sy, sz);
  // rodapié y moldura de escayola
  for (const [x, z, w, d] of [[0, -D / 2 + .02, W, .03], [-W / 2 + .02, 0, .03, D], [W / 2 - .02, 0, .03, D], [-W / 4 - .7, D / 2 - .02, W / 2 - 1.4, .03], [W / 4 + .7, D / 2 - .02, W / 2 - 1.4, .03]]) { G(dark ? 'black' : 'dwood', GEO.box, x, .06, z, 0, 0, 0, w, .12, d); if (!dark) G('white', GEO.box, x, H - .05, z, 0, 0, 0, w, .1, d * 2.5); }
  // cartel de salida, extintor, detector de humo, aire acondicionado
  G('exitSign', GEO.box, 0, Math.min(H - .25, 2.85), D / 2 - .03, 0, 0, 0, .6, .16, .04);
  pv.add(GEO.cylL, 0xc81e1e, 1.9, .35, D / 2 - .14, 0, 0, 0, .09, .55, .09); pv.add(GEO.box, 0x1a1a1a, 1.9, .68, D / 2 - .14, 0, 0, 0, .06, .1, .06);
  for (const [x, z] of [[-W / 4, 0], [W / 4, -D / 4]]) pv.add(GEO.cylL, 0xf4f4f4, x, H - .03, z, 0, 0, 0, .07, .04, .07);
  if (!dark && I.type !== 'super') { pv.add(GEO.box, 0xf6f6f6, W / 2 - 1.6, H - .45, -D / 2 + .14, 0, 0, 0, .9, .3, .2); pv.add(GEO.box, 0x9aa0a4, W / 2 - 1.6, H - .58, -D / 2 + .25, 0, 0, 0, .8, .03, .02); }
  // cuadros y ventanas con vistas
  const pic = (x, y, z, w, h, ry, k) => { mb.k('dwood').add(GEO.box, null, x, y, z, 0, ry, 0, w + .1, h + .1, .04); const m = new THREE.Mesh(GEO.plane, M.paint[k % 8]); m.position.set(x + Math.sin(ry) * .025, y, z + Math.cos(ry) * .025); m.rotation.y = ry; m.scale.set(w, h, 1); I.grp.add(m); };
  if (['bar', 'house', 'pelu', 'regalos', 'flor', 'casino', 'ropa'].includes(I.type)) { pic(-W / 2 + .03, 1.95, -D / 4, .9, .65, PI / 2, I.type.length); pic(W / 2 - .03, 1.95, D / 6, .8, .6, -PI / 2, I.type.length + 3); }
  I.views = I.views || [];
  if (!dark && I.type !== 'armeria') for (const [side, u] of [[-1, D / 2 - 2.2], [1, D / 2 - 2.2]]) {
    const x = side * (W / 2 - .01), ry = -side * PI / 2, w = 1.5, h = 1.5, y = 1.6;
    const m = new THREE.Mesh(GEO.plane, M.viewDay); m.position.set(x, y, u); m.rotation.y = ry; m.scale.set(w, h, 1); I.grp.add(m); I.views.push(m);
    for (const s of [-1, 1]) { G('white', GEO.box, x - side * .03, y, u + s * w / 2, 0, ry, 0, .07, h + .07, .06); G('white', GEO.box, x - side * .03, y + s * h / 2, u, 0, ry, 0, w + .07, .07, .06); }
  }
  // plantas en las esquinas de la entrada
  if (!dark) for (const s of [-1, 1]) { const x = s * (W / 2 - .45), z = D / 2 - .45; G('pot', GEO.cylL, x, .22, z, 0, 0, 0, .22, .44, .22); for (let k = 0; k < 6; k++) G(k % 2 ? 'plant' : 'plant2', GEO.sphL, x + rnd(-.18, .18), .6 + k * .14, z + rnd(-.18, .18), 0, 0, 0, .26, .3, .26); I.boxes.push({ x: I.ox + x, z: I.oz + z, hw: .25, hd: .25, y0: 0, y1: 1 }); }
  // casa de Francisco: más vida (estantería, alfombra, cocina pequeña)
  if (I.type === 'house') { for (let lv = 0; lv < 4; lv++) for (let k = 0; k < 9; k++) pv.add(GEO.box, new THREE.Color().setHSL(Math.random(), .5, .35 + Math.random() * .3).getHex(), -W / 2 + .2, .35 + lv * .45, 1 + k * .14, 0, 0, 0, .25, .3, .1); G('dwood', GEO.box, -W / 2 + .2, 1, 1.6, 0, 0, 0, .3, 2, 1.4); pv.add(GEO.box, 0x8a3a2e, 1, .01, 1, 0, 0, 0, 3, .01, 2); }
  if (!pv.empty) { const m = new THREE.Mesh(pv.build(), VCMAT); m.receiveShadow = true; I.grp.add(m); }
  mb.meshes(Object.assign({}, M), I.grp, false);
}
(function () {
  const _enter = enterInterior;
  enterInterior = function (shop) {
    const I = INTERIORS[shopInterior(shop)]; if (I) { in2Dress(I); const night = SKY.night > .5; for (const v of I.views || []) v.material = night ? IM.viewNight : IM.viewDay; }
    return _enter(shop);
  };
})();
