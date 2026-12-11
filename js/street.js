// =====================================================================
//  street.js — detalles de calle realistas: placas de azulejo con el
//  nombre real de la calle, señales de tráfico (dirección prohibida en
//  las calles de sentido único, ceda el paso), papeleras, alcorques bajo
//  los árboles de las aceras, buzones de Correos y mupis iluminados.
// =====================================================================
const STREET = { plaques: 0, signs: 0, mupis: [] };
const SW_Y = .15; // altura de la acera
// partir el nombre: «Calle de la Montera» → tipo «CALLE», nombre «DE LA MONTERA»
function plaqueParts(n) {
  const m = /^(Calle|Plaza|Avenida|Paseo|Glorieta|Ronda|Travesía|Costanilla|Cuesta|Carrera|Callejón|Camino|Puerta|Bulevar|Plazuela|Pasaje|Carretera)\s+(.*)$/i.exec(n);
  return m ? [m[1].toUpperCase(), m[2].toUpperCase()] : ['', n.toUpperCase()];
}
// placa de azulejo (centro histórico) o placa moderna azul (resto)
function drawPlaque(g, x, y, W, H, name, azulejo) {
  const [ty, nm] = plaqueParts(name);
  g.save(); g.translate(x, y);
  if (azulejo) {
    g.fillStyle = '#f3eddc'; g.fillRect(0, 0, W, H);
    // juntas de los azulejos
    g.strokeStyle = 'rgba(120,110,90,.35)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(W * k / 4, 0); g.lineTo(W * k / 4, H); g.stroke(); }
    g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
    // doble filete azul cobalto y esquinas ocres
    g.strokeStyle = '#1d3f8f'; g.lineWidth = 5; g.strokeRect(5, 5, W - 10, H - 10); g.lineWidth = 2; g.strokeRect(12, 12, W - 24, H - 24);
    g.fillStyle = '#c98a2a'; for (const [cx, cy] of [[12, 12], [W - 12, 12], [12, H - 12], [W - 12, H - 12]]) { g.beginPath(); g.arc(cx, cy, 6, 0, TAU); g.fill(); }
    g.fillStyle = '#1d3f8f'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ty) { g.font = 'italic 700 22px Georgia, "Times New Roman", serif'; g.fillText(ty, W / 2, 31); }
    let fs = 44; g.font = `900 ${fs}px Georgia, "Times New Roman", serif`;
    while (g.measureText(nm).width > W - 30 && fs > 14) { fs -= 2; g.font = `900 ${fs}px Georgia, "Times New Roman", serif`; }
    g.lineWidth = 1.2; g.strokeStyle = '#1d3f8f'; g.fillText(nm, W / 2, ty ? H * .66 : H / 2); g.strokeText(nm, W / 2, ty ? H * .66 : H / 2);
  } else {
    g.fillStyle = '#20407e'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 15px "Rajdhani", Arial, sans-serif'; g.fillText('MADRID' + (ty ? ' · ' + ty : ''), W / 2, 25);
    let fs = 42; g.font = `700 ${fs}px "Rajdhani", Arial, sans-serif`;
    while (g.measureText(nm).width > W - 26 && fs > 14) { fs -= 2; g.font = `700 ${fs}px "Rajdhani", Arial, sans-serif`; }
    g.fillText(nm, W / 2, H * .62);
  }
  g.restore();
}
// señales de tráfico (texturas)
function trafficSignTex(kind) {
  return canvasTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    if (kind === 'prohibida') { g.fillStyle = '#c8102e'; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(20, 52, 88, 24); }
    else if (kind === 'ceda') { const tri = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(64 - r, 64 - r * .58); g.lineTo(64 + r, 64 - r * .58); g.lineTo(64, 64 + r * 1.0); g.closePath(); g.fill(); }; tri(62, '#c8102e'); tri(40, '#fff'); }
    else if (kind === 'peatones') { g.fillStyle = '#1f4fa0'; g.fillRect(4, 4, 120, 120); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(64, 14); g.lineTo(116, 110); g.lineTo(12, 110); g.closePath(); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.arc(66, 48, 7, 0, TAU); g.fill(); g.lineWidth = 7; g.strokeStyle = '#111'; g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 58); g.lineTo(60, 80); g.lineTo(50, 98); g.moveTo(60, 80); g.lineTo(72, 98); g.moveTo(52, 70); g.lineTo(76, 66); g.stroke();
      g.fillStyle = '#111'; for (let k = 0; k < 4; k++) g.fillRect(30 + k * 18, 102, 10, 5); }
  }, null);
}
function buildStreetDetail() {
  const DO = new THREE.Object3D();
  const near = (x, z, r) => bAt(x, z, r) >= 0 || roundHit(x, z, r);
  const walkOk = (x, z) => sideOk(x, z, .45);
  // ---------------- placas de calle en las esquinas ----------------
  // todas las esquinas de Madrid con su nombre real; se dibujan solo las cercanas (atlas dinámico)
  // (se calcula en el primer tick: los edificios de OSM se registran después del mapa)
  const C = [];
  const facade = (x, z, rx, rz) => { // distancia hasta la fachada saliendo de (x,z) hacia (rx,rz)
    for (let d = 0; d <= 9; d += .25) { const px = x + rx * d, pz = z + rz * d; if (bAt(px, pz, 0, 3) >= 0 || mGet(px, pz) === M_BLD) return d; }
    return -1;
  };
  const genC = () => {
  for (const n of RG.nodes) {
    if (n.e.length < 2) continue;
    if (n.e.length === 2) { const a = RG.edges[n.e[0]], b = RG.edges[n.e[1]]; if (!a.name || !b.name || a.name === b.name) continue; } // solo si cambia de nombre
    const used = new Set(), dSol = hyp(n.x, n.z);
    for (const id of n.e) {
      const e = RG.edges[id]; if (!e.name || e.type === 'hw' || e.type === 'ring' || used.has(e.name) || e.len < 12) continue;
      const sg = e.a === n.id ? 1 : -1, ux = e.ux * sg, uz = e.uz * sg;
      for (const side of [1, -1]) {
        const rx = -uz * side, rz = ux * side, along = (n.r || 0) + e.sw + 2.4, out = e.w / 2 + .4;
        const x0 = n.x + ux * along + rx * out, z0 = n.z + uz * along + rz * out;
        const d = facade(x0, z0, rx, rz); if (d < 0) continue;
        const x = x0 + rx * (d - .06), z = z0 + rz * (d - .06);
        C.push({ x, z, y: hAt(x, z) + 3.1, nx: -rx, nz: -rz, name: e.name, az: dSol < 1500 }); used.add(e.name); break;
      }
      if (used.size >= 3) break;
    }
  }
  for (const c of C) { const k = Math.floor(c.x / PG) + ',' + Math.floor(c.z / PG); let l = pgrid.get(k); if (!l) pgrid.set(k, l = []); l.push(c); }
  STREET.list = C; STREET.total = C.length;
  };
  const PG = 100, pgrid = new Map(); let gen = false;
  // atlas 1024×2048: 4×18 = 72 nombres a la vez, LRU
  const CW = 256, CH = 112, COLS = 4, ROWS = 18, AW = 1024, AH = 2048, NS = COLS * ROWS, MAXQ = 320;
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g2 = cv.getContext('2d');
  const atlas = new THREE.CanvasTexture(cv); atlas.anisotropy = 4; atlas.wrapS = atlas.wrapT = THREE.ClampToEdgeWrapping;
  if (THREE.sRGBEncoding) atlas.encoding = THREE.sRGBEncoding;
  const slotOf = new Map(), slotName = new Array(NS).fill(null), slotT = new Float64Array(NS);
  const PA = new Float32Array(MAXQ * 12), NA = new Float32Array(MAXQ * 12), UA = new Float32Array(MAXQ * 8), IA = new Uint16Array(MAXQ * 6);
  for (let q = 0; q < MAXQ; q++) { const k = q * 4; IA.set([k, k + 1, k + 2, k, k + 2, k + 3], q * 6); }
  const geo = new THREE.BufferGeometry();
  const pa = new THREE.BufferAttribute(PA, 3), na = new THREE.BufferAttribute(NA, 3), ua = new THREE.BufferAttribute(UA, 2);
  for (const at of [pa, na, ua]) at.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', pa); geo.setAttribute('normal', na); geo.setAttribute('uv', ua); geo.setIndex(new THREE.BufferAttribute(IA, 1)); geo.setDrawRange(0, 0);
  const pm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: atlas, roughness: .3, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
  pm.frustumCulled = false; pm.receiveShadow = true; scene.add(pm);
  let tick = 0, lx = 1e9, lz = 1e9;
  STREET.tick = (force) => {
    if (!gen) { gen = true; const t0 = performance.now(); genC(); STREET.genMs = performance.now() - t0; }
    const cp = cam.position; tick++;
    if (!force && hyp(cp.x - lx, cp.z - lz) < 6) return; lx = cp.x; lz = cp.z;
    const R = 190, near = [];
    const gx = Math.floor(cp.x / PG), gz = Math.floor(cp.z / PG), gr = Math.ceil(R / PG);
    for (let i = gx - gr; i <= gx + gr; i++) for (let j = gz - gr; j <= gz + gr; j++) {
      const l = pgrid.get(i + ',' + j); if (!l) continue;
      for (const c of l) { const d = hyp(c.x - cp.x, c.z - cp.z); if (d < R) { c._d = d; near.push(c); } }
    }
    near.sort((a, b) => a._d - b._d);
    let q = 0, drawn = 0; const now = tick;
    for (const c of near) {
      if (q >= MAXQ) break;
      let s = slotOf.get(c.name);
      if (s == null) {
        if (drawn >= 24) continue; // no colapsar un frame: el resto entra en el siguiente
        let best = 0, bt = Infinity; for (let i = 0; i < NS; i++) { if (slotName[i] === null) { best = i; bt = -1; break; } if (slotT[i] < bt) { bt = slotT[i]; best = i; } }
        if (bt === now) break; // atlas lleno con nombres de este mismo frame
        if (slotName[best] !== null) slotOf.delete(slotName[best]);
        s = best; slotName[s] = c.name; slotOf.set(c.name, s);
        const x0 = (s % COLS) * CW, y0 = Math.floor(s / COLS) * CH; g2.clearRect(x0, y0, CW, CH); drawPlaque(g2, x0 + 2, y0 + 2, CW - 4, CH - 4, c.name, c.az); drawn++;
      }
      slotT[s] = now;
      const w = c.az ? .95 : .9, h = w * CH / CW, tx = c.nz, tz = -c.nx;
      const u0 = ((s % COLS) * CW + 3) / AW, u1 = ((s % COLS) * CW + CW - 3) / AW, v1 = 1 - (Math.floor(s / COLS) * CH + 3) / AH, v0 = 1 - (Math.floor(s / COLS) * CH + CH - 3) / AH;
      let k = 0;
      for (const [a, b, uu, vv] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) {
        const o = q * 12 + k * 3; PA[o] = c.x + tx * a * w / 2; PA[o + 1] = c.y + b * h / 2; PA[o + 2] = c.z + tz * a * w / 2;
        NA[o] = c.nx; NA[o + 1] = 0; NA[o + 2] = c.nz; UA[q * 8 + k * 2] = uu; UA[q * 8 + k * 2 + 1] = vv; k++;
      }
      q++;
    }
    if (drawn) atlas.needsUpdate = true;
    pa.needsUpdate = na.needsUpdate = ua.needsUpdate = true; geo.setDrawRange(0, q * 6); STREET.plaques = q;
    if (drawn >= 24) lx = 1e9; // quedan nombres por dibujar: repetir pronto
  };
  // ---------------- señales de tráfico ----------------
  const signs = { prohibida: [], ceda: [], peatones: [] };
  const put = (list, n, ex, ez, e, dx, dz) => { // señal a la derecha del conductor que avanza en (dx, dz) hacia el nodo n
    const back = n.r + 2.5, rx = -dz, rz = dx, o = e.w / 2 + .55, x = n.x - dx * back + rx * o, z = n.z - dz * back + rz * o;
    if (!walkOk(x, z) || near(x, z, .4) || hyp(x, z) > 6000) return; list.push({ x, z, rot: Math.atan2(-dx, -dz) });
  };
  for (const e of RG.edges) {
    if (e.type === 'hw' || e.type === 'ring' || e.len < 30) continue; const A = RG.nodes[e.a], B = RG.nodes[e.b];
    // dirección prohibida: al final de una calle de sentido único, mirando a quien quiera entrar por ahí
    if (e.ow && B.e.length >= 3) put(signs.prohibida, B, 0, 0, e, -e.ux, -e.uz);
    // ceda el paso: calle pequeña que desemboca en una grande sin semáforo
    if (e.type === 'mn') for (const [n, dx, dz] of [[B, e.ux, e.uz], [A, -e.ux, -e.uz]]) {
      if (n.tl || n.e.length < 3 || (e.ow && n === A)) continue;
      if (n.e.some(id => { const t = RG.edges[id].type; return t === 'av' || t === 'st'; })) put(signs.ceda, n, 0, 0, e, dx, dz);
    }
    // paso de peatones: en las avenidas, antes de los cruces con semáforo
    if ((e.type === 'av' || e.type === 'st') && B.tl && SR() < .5) put(signs.peatones, B, 0, 0, e, e.ux, e.uz);
  }
  const pole = new GB(); pole.add(new THREE.CylinderGeometry(.035, .04, 2.75, 8), 0x8f9499, 0, 1.375, 0); pole.add(GEO.box, 0x5d6166, 0, 2.3, -.03, 0, 0, 0, .62, .62, .02);
  const allS = [].concat(...Object.values(signs)); STREET.signs = allS.length;
  const placeS = (o, s) => { o.position.set(s.x, hAt(s.x, s.z) + SW_Y, s.z); o.rotation.set(0, s.rot, 0); o.scale.setScalar(1); };
  instChunks(allS, pole.build(), VCMAT_M, placeS, 600, true);
  for (const [k, list] of Object.entries(signs)) {
    const mat = new THREE.MeshStandardMaterial({ map: trafficSignTex(k), transparent: true, alphaTest: .4, roughness: .35, emissive: 0x222222, emissiveMap: null });
    instChunks(list, new THREE.PlaneGeometry(.6, .6).translate(0, 2.3, 0), mat, placeS, 600, false);
  }
  // ---------------- papeleras, buzones y mupis ----------------
  const bins = [], posts = [], mupis = [];
  for (const e of RG.edges) {
    if (e.type === 'hw' || e.type === 'ring' || e.sw < 3 || e.len < 40) continue; const A = RG.nodes[e.a], h0 = hash2(e.a * 3, e.b * 7);
    const sideOf = t => (Math.floor(t / 10) % 2 ? 1 : -1);
    for (let t = 18 + h0 * 30; t < e.len - 15; t += e.type === 'mn' ? 70 : 48) {
      const s = sideOf(t), o = e.w / 2 + .45, x = A.x + e.ux * t - e.uz * o * s, z = A.z + e.uz * t + e.ux * o * s;
      if (walkOk(x, z) && !near(x, z, .5)) bins.push({ x, z, rot: Math.atan2(e.ux * s, e.uz * s) });
    }
    if ((e.type === 'av' || e.type === 'st') && h0 < .22 && e.len > 90) { const t = e.len * .5, o = e.w / 2 + e.sw - .9, x = A.x + e.ux * t + e.uz * o, z = A.z + e.uz * t - e.ux * o;
      if (walkOk(x, z) && !near(x, z, .8)) posts.push({ x, z, rot: Math.atan2(-e.uz, e.ux) }); }
    if (e.type === 'av' && e.len > 120) for (let t = 70 + h0 * 40; t < e.len - 50; t += 230) { const o = e.w / 2 + 1.3, x = A.x + e.ux * t - e.uz * o, z = A.z + e.uz * t + e.ux * o;
      if (walkOk(x, z) && !near(x, z, 1.2)) mupis.push({ x, z, rot: Math.atan2(-e.uz, e.ux), ad: hash2(x | 0, z | 0) }); }
  }
  // papelera madrileña: poste con cubo verde oscuro abatible y tapa
  const pb = new GB(); pb.add(new THREE.CylinderGeometry(.03, .03, 1.1, 6), 0x2c3530, 0, .55, -.26);
  pb.add(new THREE.CylinderGeometry(.21, .18, .55, 12, 1, true), 0x2f4a3a, 0, .72, 0); pb.add(new THREE.CylinderGeometry(.215, .215, .05, 12), 0x23362b, 0, 1.0, 0);
  pb.add(new THREE.CylinderGeometry(.18, .18, .02, 12), 0x1b2a21, 0, .45, 0); pb.add(GEO.box, 0x2c3530, 0, .85, -.2, 0, 0, 0, .05, .05, .12);
  instChunks(bins, pb.build(), VCMAT, (o, b) => { o.position.set(b.x, hAt(b.x, b.z) + SW_Y, b.z); o.rotation.set(0, b.rot, 0); o.scale.setScalar(1); }, 600, true);
  // buzón de Correos amarillo
  const bz = new GB(); bz.add(GEO.box, 0x2a2a2a, 0, .2, 0, 0, 0, 0, .34, .4, .3); bz.add(GEO.box, 0xf6c700, 0, .78, 0, 0, 0, 0, .5, .76, .42);
  bz.add(new THREE.CylinderGeometry(.25, .25, .5, 16, 1, false, 0, PI), 0xf6c700, 0, 1.16, 0, 0, 0, PI / 2); bz.add(GEO.box, 0x1a1a1a, 0, .98, .215, 0, 0, 0, .3, .03, .02); bz.add(GEO.box, 0x1f3f8a, 0, .7, .215, 0, 0, 0, .22, .16, .01);
  instChunks(posts, bz.build(), VCMAT, (o, b) => { o.position.set(b.x, hAt(b.x, b.z) + SW_Y, b.z); o.rotation.set(0, b.rot, 0); o.scale.setScalar(1); }, 600, true);
  for (const b of posts) bAdd(b.x, b.z, .5, .42, b.rot, 1.4);
  // mupis: panel publicitario retroiluminado (se enciende de noche)
  const mf = new GB(); mf.add(GEO.box, 0x3b3f45, 0, 1.3, 0, 0, 0, 0, 1.4, 2.3, .22); mf.add(GEO.box, 0x2b2e33, 0, .08, 0, 0, 0, 0, .8, .16, .3);
  instChunks(mupis, mf.build(), VCMAT_M, (o, b) => { o.position.set(b.x, hAt(b.x, b.z) + SW_Y, b.z); o.rotation.set(0, b.rot, 0); o.scale.setScalar(1); }, 600, true);
  for (const b of mupis) bAdd(b.x, b.z, 1.4, .3, b.rot, 2.4);
  const adK = [0, 1, 2, 3, 4, 5].filter(k => ADS[k]);
  for (const k of adK) {
    const [a, fg, bg, sub] = ADS[k], tx = canvasTex(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg); gr.addColorStop(1, '#050505'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = fg; g.textAlign = 'center'; let fs = 46; g.font = `900 ${fs}px "Oswald", Arial`; while (g.measureText(a).width > w - 20 && fs > 16) { fs -= 2; g.font = `900 ${fs}px "Oswald", Arial`; }
      g.fillText(a, w / 2, h * .42); g.font = '700 20px "Rajdhani", Arial'; g.globalAlpha = .9; g.fillText(sub, w / 2, h * .62); g.globalAlpha = 1; g.fillStyle = fg; g.fillRect(w * .3, h * .72, w * .4, 4); }, null);
    const mat = new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: .25, roughness: .1 });
    WFX.neons.push(mat);
    const two = new THREE.PlaneGeometry(1.2, 1.9).translate(0, 1.35, .115), back = new THREE.PlaneGeometry(1.2, 1.9).rotateY(PI).translate(0, 1.35, -.115);
    const geo = new GB(); geo.addM(two, 0xffffff, new THREE.Matrix4()); geo.addM(back, 0xffffff, new THREE.Matrix4());
    instChunks(mupis.filter(m => Math.floor(m.ad * adK.length) === adK.indexOf(k)), geo.build(), mat, (o, b) => { o.position.set(b.x, hAt(b.x, b.z) + SW_Y, b.z); o.rotation.set(0, b.rot, 0); o.scale.setScalar(1); }, 600, false);
  }
  // ---------------- alcorques: rejilla de fundición bajo los árboles de la acera ----------------
  const pits = WORLD.trees.filter(t => !t.med && mGet(t.x, t.z) === M_WALK);
  const grate = canvasTex(128, 128, g => { g.fillStyle = '#2a2622'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#3d3a35'; g.strokeStyle = '#4a4640'; g.lineWidth = 5;
    for (let r = 14; r < 64; r += 11) { g.beginPath(); g.arc(64, 64, r, 0, TAU); g.stroke(); } for (let a = 0; a < 16; a++) { g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a / 16 * TAU) * 90, 64 + Math.sin(a / 16 * TAU) * 90); g.stroke(); }
    g.fillStyle = '#3b2a1c'; g.beginPath(); g.arc(64, 64, 13, 0, TAU); g.fill(); g.strokeStyle = '#55524c'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 122); }, null);
  const gm = new THREE.MeshStandardMaterial({ map: grate, roughness: .6, metalness: .5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  instChunks(pits, new THREE.PlaneGeometry(1.5, 1.5).rotateX(-PI / 2), gm, (o, t) => { o.position.set(t.x, hAt(t.x, t.z) + SW_Y + .015, t.z); o.rotation.set(0, Math.round(hash2(t.x | 0, t.z | 0) * 4) * PI / 2, 0); o.scale.setScalar(1); }, 600, false);
}
