// =====================================================================
//  real.js — vida real:
//  · Fachadas con aparatos de aire acondicionado, parabólicas, toldos de
//    balcón y macetas (instancias por zonas, solo se ven de cerca)
//  · Persianas metálicas de las tiendas bajadas por la noche
//  · Gasolina: el coche gasta, se para si te quedas seco y repostas
//    parándote en una gasolinera
//  · Radares de la DGT en avenidas y autovías: foto y multa
// =====================================================================
const REAL = { radars: [], flash: 0, fuelT: 0 };
// ---------------- fachadas ----------------
const _bbmR = buildBuildingMeshes;
buildBuildingMeshes = function () { _bbmR(); try { facadeClutter(); } catch (e) { console.warn('fachadas', e); } try { balconies3D(); } catch (e) { console.warn('balcones', e); } };
function facadeClutter() {
  const acTex = canvasTex(64, 48, (g, w, h) => { g.fillStyle = '#d9d9d4'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a9a96'; g.beginPath(); g.arc(22, 24, 17, 0, TAU); g.fill(); g.strokeStyle = '#5a5a58'; g.lineWidth = 1.5; for (let r = 4; r < 17; r += 4) { g.beginPath(); g.arc(22, 24, r, 0, TAU); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 8; y < 42; y += 4) g.fillRect(44, y, 16, 1.5); g.fillStyle = 'rgba(80,60,40,.25)'; g.fillRect(0, h - 6, w, 6); });
  const awTex = [['#2f6b3a', '#e8e2d0'], ['#c25a1a', '#efe4cc'], ['#1f3f7a', '#e8e8e8'], ['#7a1a1a', '#e8dcc0']].map(([a, b]) => canvasTex(64, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 8, 0, 8, h); } g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h - 8, w, 8); }));
  const M = { ac: new THREE.MeshStandardMaterial({ map: acTex, roughness: .55, metalness: .2 }), dish: new THREE.MeshStandardMaterial({ color: 0xe6e6e2, roughness: .4, metalness: .3, side: THREE.DoubleSide }), pot: new THREE.MeshStandardMaterial({ color: 0xa4502c, roughness: .9 }), leaf: new THREE.MeshStandardMaterial({ color: 0x3f7a2e, roughness: .9 }), aw: awTex.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: THREE.DoubleSide })) };
  const G = { ac: new THREE.BoxGeometry(.85, .58, .32), dish: new THREE.SphereGeometry(.42, 12, 6, 0, TAU, 0, .9).rotateX(-PI / 2).scale(1, 1, .45), pot: new THREE.BoxGeometry(.7, .22, .22), leaf: new THREE.IcosahedronGeometry(.2, 0), aw: new THREE.PlaneGeometry(1.7, 1.25) };
  const CH = 400, groups = new Map(), [cx0, cz0] = LL(40.4169, -3.7035);
  const put = (k, kind, x, y, z, ry, rx = 0, sc = 1) => { let g = groups.get(k); if (!g) groups.set(k, g = { ac: [], dish: [], pot: [], leaf: [], aw0: [], aw1: [], aw2: [], aw3: [], x: 0, z: 0, n: 0 }); g[kind].push([x, y, z, ry, rx, sc]); g.x += x; g.z += z; g.n++; };
  let rs = 12345; const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  for (const b of WORLD.bList) {
    if ((b.noRender && !b.virt) || !b.front || b.st === 3 || b.st === 4 || b.h < 7 || hyp(b.x - cx0, b.z - cz0) > 5200) continue;
    const fw = b.st === 9 ? 5.5 : 4.1, floors = Math.round(b.h / b.fh), cols = Math.max(1, Math.floor(b.w / fw)), c = Math.cos(b.rot), s = Math.sin(b.rot), fz = b.front * (b.d / 2), k = Math.floor(b.x / CH) + ',' + Math.floor(b.z / CH);
    const W = (lx, y, lz) => [b.x + lx * c + lz * s, b.y0 + y, b.z - lx * s + lz * c], ry = b.rot + (b.front > 0 ? 0 : PI);
    for (let f = 1; f < floors; f++) for (let i = 0; i < cols; i++) { const lx = -b.w / 2 + (i + .5) * (b.w / cols), r = R();
      if (r < .16) { const p = W(lx + (R() < .5 ? -1.25 : 1.25), f * b.fh + .45, fz + b.front * .17); put(k, 'ac', ...p, ry); }
      else if (r < .2 && b.st !== 2) { const p = W(lx, f * b.fh + b.fh * .82, fz + b.front * .55); put(k, 'aw' + Math.floor(R() * 4), ...p, ry, b.front * -.75); }
      else if (r < .26 && (b.st === 0 || b.st === 10)) { const p = W(lx, f * b.fh + .25, fz + b.front * .3); put(k, 'pot', ...p, ry); for (let q = 0; q < 3; q++) { const pl = W(lx - .22 + q * .22, f * b.fh + .42, fz + b.front * .3); put(k, 'leaf', ...pl, R() * TAU, 0, .8 + R() * .6); } }
      else if (r < .275) { const p = W(lx + 1.3, f * b.fh + 1.6, fz + b.front * .3); put(k, 'dish', ...p, ry + (R() - .5) * .8, -.3); } }
    // parabólicas en la azotea
    if (!b.roof && R() < .35) for (let q = 0; q < 1 + Math.floor(R() * 3); q++) { const p = W((R() - .5) * b.w * .7, b.h + .5, (R() - .5) * b.d * .7); put(k, 'dish', ...p, R() * TAU, -.5, 1.4); }
  }
  const o = new THREE.Object3D();
  for (const [k, g] of groups) {
    const grp = new THREE.Group(); let any = 0;
    for (const kind of ['ac', 'dish', 'pot', 'leaf', 'aw0', 'aw1', 'aw2', 'aw3']) { const L = g[kind]; if (!L.length) continue; const geo = kind.startsWith('aw') ? G.aw : G[kind], mat = kind.startsWith('aw') ? M.aw[+kind[2]] : M[kind];
      const im = new THREE.InstancedMesh(geo, mat, L.length); L.forEach(([x, y, z, ry, rx, sc], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.rotateX(rx); o.scale.setScalar(sc); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = kind === 'aw0' || kind === 'ac'; im.receiveShadow = true; grp.add(im); any = 1; }
    if (!any) continue; scene.add(grp); CHUNKS.push({ m: grp, x: g.x / g.n, z: g.z / g.n, r: CH * .75, small: 1 });
  }
}
// ---------------- balcones, galerías y miradores en 3D ----------------
function balconies3D() {
  const railT = canvasTex(128, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5); g.fillRect(0, h - 16, w, 2);
    for (let x = 2; x < w; x += 7) g.fillRect(x, 0, 2.2, h); g.strokeStyle = '#fff'; g.lineWidth = 2; for (let x = 0; x < w; x += 21) { g.beginPath(); g.arc(x + 10.5, h - 26, 6, 0, TAU); g.stroke(); } }, null, true);
  railT.wrapS = THREE.RepeatWrapping;
  const M = { slab: new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: .8 }), rail: new THREE.MeshStandardMaterial({ color: 0x1c1c1e, map: railT, alphaTest: .5, side: THREE.DoubleSide, roughness: .5, metalness: .6 }),
    mir: new THREE.MeshStandardMaterial({ color: 0x9fb6c8, roughness: .08, metalness: .6, envMapIntensity: 1.4 }), frame: new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: .6 }) };
  const CH = 400, groups = new Map(), [cx0, cz0] = LL(40.4169, -3.7035), o = new THREE.Object3D(); let rs = 777; const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  const add = (k, kind, x, y, z, ry, sx, sy, sz) => { let g = groups.get(k); if (!g) groups.set(k, g = { slab: [], rail: [], mir: [], frame: [], x: 0, z: 0, n: 0 }); g[kind].push([x, y, z, ry, sx, sy, sz]); g.x += x; g.z += z; g.n++; };
  for (const b of WORLD.bList) {
    if ((b.noRender && !b.virt) || !b.front || b.h < 9 || hyp(b.x - cx0, b.z - cz0) > 3800) continue;
    const st = b.st, kind = st === 0 ? 'bal' : st === 10 ? 'gal' : st === 6 ? 'mir' : (st === 1 || st === 8) && R() < .55 ? 'bal' : null; if (!kind) continue;
    const fw = 4.1, floors = Math.round(b.h / b.fh), c = Math.cos(b.rot), s = Math.sin(b.rot), fz = b.front * (b.d / 2), k = Math.floor(b.x / CH) + ',' + Math.floor(b.z / CH), ry = b.rot;
    const W = (lx, lz) => [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
    const k0 = Math.ceil(-b.w / 2 / fw), k1 = Math.floor(b.w / 2 / fw) - 1;
    for (let f = 1; f < floors - (b.roof ? 0 : 0); f++) { const yb = b.y0 + f * b.fh + b.fh * .2; if (b.y0 + b.h - yb < 1.4) continue;
      if (kind === 'gal') { const [x, z] = W(0, fz + b.front * .55); add(k, 'slab', x, yb - .07, z, ry, b.w - .4, .16, 1.1); const nS = Math.max(1, Math.round((b.w - .4) / 2.1)), sw = (b.w - .4) / nS; for (let q = 0; q < nS; q++) { const [rx, rz] = W(-(b.w - .4) / 2 + (q + .5) * sw, fz + b.front * 1.08); add(k, 'rail', rx, yb + .5, rz, ry, sw, 1, 1); } continue; }
      for (let i = k0; i <= k1; i++) { const lx = (i + .5) * fw;
        if (kind === 'mir') { if (f < 1 || R() < .25) continue; const [x, z] = W(lx, fz + b.front * .38); add(k, 'mir', x, yb + b.fh * .32, z, ry, 2.6, b.fh * .74, .72); add(k, 'frame', x, yb - .05, z, ry, 2.8, .12, .82); add(k, 'frame', x, yb + b.fh * .71, z, ry, 2.8, .12, .82); continue; }
        if (f === 1 && st !== 0 && R() < .3) continue; const wide = st === 0 && f === 1 && R() < .35 ? 2 : 1, bw = wide > 1 ? fw * 2 - .5 : 2.15;
        if (wide > 1 && i === k1) continue; const cx = wide > 1 ? lx + fw / 2 : lx; if (wide > 1) i++;
        const [x, z] = W(cx, fz + b.front * .3); add(k, 'slab', x, yb - .07, z, ry, bw, .14, .62);
        const [fx, fz2] = W(cx, fz + b.front * .58); add(k, 'rail', fx, yb + .48, fz2, ry, bw - .1, .96, 1);
        for (const sd of [-1, 1]) { const [sx, sz] = W(cx + sd * (bw / 2 - .05), fz + b.front * .31); add(k, 'rail', sx, yb + .48, sz, ry + PI / 2, .52, .96, 1); } } } }
  const geo = { slab: new THREE.BoxGeometry(1, 1, 1), rail: new THREE.PlaneGeometry(1, 1), mir: new THREE.BoxGeometry(1, 1, 1), frame: new THREE.BoxGeometry(1, 1, 1) };
  for (const [k, g] of groups) { const grp = new THREE.Group();
    for (const kind of ['slab', 'rail', 'mir', 'frame']) { const L = g[kind]; if (!L.length) continue; const im = new THREE.InstancedMesh(geo[kind], M[kind], L.length);
      L.forEach(([x, y, z, ry, sx, sy, sz], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
      im.castShadow = kind !== 'rail' && kind !== 'mir'; im.receiveShadow = true; grp.add(im); }
    scene.add(grp); CHUNKS.push({ m: grp, x: g.x / g.n, z: g.z / g.n, r: CH * .75, small: 1 }); }
}
// ---------------- persianas de tiendas ----------------
function shutUpdate(dt) { const h = G.hour, closed = h < 8.5 || h > 21.5 ? 1 : (h < 9.2 ? (9.2 - h) / .7 : h > 20.8 ? (h - 20.8) / .7 : 0); SHUTU.value += (closed - SHUTU.value) * Math.min(1, dt * .5); }
// ---------------- gasolina ----------------
const GAS_PRICE = 1.62, TANK = 50;
function usesFuel(v) { return v && (v.d.cls === 'car' || v.d.cls === 'moto') && !v.d.air; }
const _carPhysR = carPhysics;
carPhysics = function (v, dt, inp) {
  if (v === player.veh && usesFuel(v)) { if (v.fuel == null) v.fuel = v.owned || v.keep ? 1 : .25 + Math.random() * .7;
    const sp = hyp(v.vx, v.vz); v.fuel = Math.max(0, v.fuel - sp * dt / 26000 * (1 + Math.max(0, inp.t) * .8) * (v.d.cls === 'moto' ? .5 : 1) * (CFG.real ? 1.4 : 1));
    if (v.fuel <= 0) { if (!v.dryT) { v.dryT = 1; notify('⛽ Te has quedado sin gasolina. Empuja… o roba otro coche. En las gasolineras ⛽ del mapa puedes repostar.', 6); } inp = Object.assign({}, inp, { t: Math.min(0, inp.t) * 0 }); } else v.dryT = 0;
    if (v.fuel < .12 && !v.lowT) { v.lowT = 1; UI.toast('⛽ Reserva: busca una gasolinera'); } if (v.fuel > .2) v.lowT = 0; }
  return _carPhysR(v, dt, inp);
};
function fuelUpdate(dt) {
  const v = player.veh, el = $('fuelG'); if (!el) return; if (!usesFuel(v)) { el.style.display = 'none'; return; }
  const f = v.fuel == null ? 1 : v.fuel; el.style.display = 'block'; el.innerHTML = `⛽ <i style="width:${Math.round(f * 100)}%;background:${f < .12 ? '#ff4a3a' : f < .3 ? '#ffb13a' : '#6fd35f'}"></i>`;
  // repostar parado junto a una gasolinera
  REAL.fuelT -= dt; if (REAL.fuelT > 0) return; REAL.fuelT = .5;
  if (hyp(v.vx, v.vz) > .8 || f > .97) { REAL.pump = 0; return; }
  const g = SHOPS.find(s => s.type === 'gas' && hyp(s.x - v.x, s.z - v.z) < 22); if (!g) { REAL.pump = 0; return; }
  REAL.pump = (REAL.pump || 0) + .5; if (REAL.pump < 1.5) { UI.toast('⛽ Repostando en ' + g.name + '…'); return; }
  const litres = (1 - f) * TANK * (v.d.cls === 'moto' ? .3 : 1), cost = Math.round(litres * GAS_PRICE * 100) / 100;
  if (player.cash + player.bank < cost) { UI.toast('⛽ No te llega para llenar el depósito'); REAL.pump = -20; return; }
  const c = Math.min(player.cash, cost); addMoney(-c); player.bank -= cost - c; v.fuel = 1; REAL.pump = 0; AU.cash(); notify(`⛽ Depósito lleno: ${litres.toFixed(1)} L × ${GAS_PRICE.toFixed(2)} € = <b>${cost.toFixed(2)} €</b>`, 4);
}
// ---------------- radares de la DGT ----------------
const _bspR = buildShopsAndPlaces;
buildShopsAndPlaces = function () { _bspR(); try { buildRadars(); } catch (e) { console.warn('radares', e); } };
function buildRadars() {
  const cand = RG.edges.filter(e => !e.dead && (e.type === 'av' || e.type === 'hw' || e.type === 'ring') && e.len > 160); let n = 0;
  const boxM = new THREE.MeshStandardMaterial({ color: 0x8a9096, roughness: .5, metalness: .6 }), poleM = new THREE.MeshStandardMaterial({ color: 0x5a5e62, roughness: .6, metalness: .5 }), lensM = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .1, metalness: .8 });
  for (let i = 0; i < cand.length && n < 26; i++) { const e = cand[(i * 2654435761 >>> 0) % cand.length]; if (REAL.radars.some(r => hyp(r.x - RG.nodes[e.a].x, r.z - RG.nodes[e.a].z) < 500)) continue;
    const A = RG.nodes[e.a], t = e.len * .5, o = e.w / 2 + 1.2, x = A.x + e.ux * t - e.uz * o, z = A.z + e.uz * t + e.ux * o, y = hAt(x, z);
    if (!sideOk(x, z, .4)) continue; // el radar va en la acera, nunca en otra calzada
    const lim = e.type === 'hw' ? 100 : e.type === 'ring' ? 70 : 50, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = Math.atan2(-e.ux, -e.uz);
    const pole = new THREE.Mesh(GEO.cyl, poleM); pole.scale.set(.09, 3.6, .09); pole.position.y = 1.8; g.add(pole);
    const box = new THREE.Mesh(GEO.box, boxM); box.scale.set(.5, .62, .7); box.position.y = 3.7; g.add(box); const lens = new THREE.Mesh(GEO.cyl, lensM); lens.rotation.x = PI / 2; lens.scale.set(.12, .05, .12); lens.position.set(0, 3.75, .36); g.add(lens);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), new THREE.MeshStandardMaterial({ map: textTex(String(lim), { bg: '#ffffff', col: '#111111', size: 64, w: 128, h: 128, draw: (c) => { c.strokeStyle = '#d4161c'; c.lineWidth = 14; c.beginPath(); c.arc(64, 64, 55, 0, TAU); c.stroke(); } }), roughness: .5 })); sg.position.set(0, 2.6, .1); g.add(sg);
    g.userData.abs = 1; scene.add(g); REAL.radars.push({ x, z, e, lim, cd: 0 }); n++; }
}
function radarUpdate(dt) {
  REAL.flash = Math.max(0, REAL.flash - dt * 4); const fl = $('radarFlash'); if (fl) fl.style.opacity = REAL.flash;
  const v = player.veh; if (!v || v.d.air) return; const kmh = hyp(v.vx, v.vz) * 3.6;
  for (const r of REAL.radars) { r.cd -= dt; if (r.cd > 0) continue; const d = hyp(r.x - v.x, r.z - v.z); if (d > 16) continue;
    if (kmh > r.lim * 1.1 + 3) { r.cd = 15; const over = kmh - r.lim, fine = over > 60 ? 600 : over > 40 ? 500 : over > 20 ? 300 : 100, pts = over > 60 ? 6 : over > 40 ? 4 : over > 20 ? 2 : 0;
      REAL.flash = 1; AU.tone(2400, .05, .06); player.bank -= fine; player.cnt = player.cnt || {}; player.cnt.multas = (player.cnt.multas || 0) + 1; player.puntos = Math.max(0, (player.puntos == null ? 12 : player.puntos) - pts);
      setTimeout(() => notify(`📸 <b>Multa de la DGT</b><br>${Math.round(kmh)} km/h en un tramo de ${r.lim}. Sanción: <b>${fine} €</b>${pts ? ' y ' + pts + ' puntos' : ''}.<br>Te quedan ${player.puntos} puntos del carnet.`, 7), 900);
      if (player.puntos <= 0 && !player.sinCarnet) { player.sinCarnet = 1; setTimeout(() => notify('🪪 Te has quedado sin puntos: conduces sin carnet. Como te pare la policía…', 6), 4000); }
      if (fine >= 500) chirp(`Pillado a ${Math.round(kmh)} km/h por un radar de Madrid 😳📸`, '@DGTes_fan'); } else r.cd = 2; }
}
// ---------------- HUD ----------------
(function () { const sp = document.getElementById('speedo'); if (sp) { const d = document.createElement('div'); d.id = 'fuelG'; sp.appendChild(d); }
  const f = document.createElement('div'); f.id = 'radarFlash'; document.body.appendChild(f);
  const st = document.createElement('style'); st.textContent = '#fuelG{display:none;position:absolute;left:50%;bottom:-18px;transform:translateX(-50%);width:120px;font:700 12px Rajdhani,sans-serif;color:#fff;text-shadow:0 1px 2px #000;white-space:nowrap}#fuelG i{display:inline-block;height:6px;max-width:90px;border-radius:3px;vertical-align:middle;margin-left:4px;box-shadow:0 0 0 1px rgba(255,255,255,.4)}#radarFlash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40}'; document.head.appendChild(st); })();
function realUpdate(dt) { shutUpdate(dt); if (typeof planeFxUpdate === 'function') { planeFxUpdate(); for (const v of VEHS) if (v.P.fans) for (const f of v.P.fans) f.rotation.z += (v.eng ? 2 + (v.spdA || 0) * .3 : .1) * dt * 6; } if (G.state !== 'play') return; fuelUpdate(dt); radarUpdate(dt); }
// ---------------- perros paseando con su dueño ----------------
const DOGS = [], DOG_COLS = [0x3a2a1a, 0xc8a070, 0x1a1a1a, 0xe8e0d0, 0x8a5a30, 0x6a6a6a];
function makeDog() {
  const col = DOG_COLS[ri(DOG_COLS.length)], sz = rnd(.7, 1.25), m = new THREE.MeshStandardMaterial({ color: col, roughness: .9 }), dark = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .6 });
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.scale.setScalar(sz);
  const body = new THREE.Mesh(GEO.sph, m); body.scale.set(.16, .15, .32); body.position.y = .38; b.add(body);
  const head = new THREE.Group(); head.position.set(0, .5, .3); b.add(head); const hd = new THREE.Mesh(GEO.sph, m); hd.scale.set(.11, .11, .13); head.add(hd);
  const snout = new THREE.Mesh(GEO.sph, m); snout.scale.set(.06, .055, .09); snout.position.set(0, -.03, .11); head.add(snout); const nose = new THREE.Mesh(GEO.sph, dark); nose.scale.setScalar(.022); nose.position.set(0, -.01, .2); head.add(nose);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(GEO.sph, m); ear.scale.set(.035, .07, .03); ear.position.set(s * .07, .08, -.02); ear.rotation.z = s * .4; head.add(ear); }
  const legs = []; for (const [x, z] of [[-.08, .2], [.08, .2], [-.08, -.2], [.08, -.2]]) { const L = new THREE.Group(); L.position.set(x, .32, z); const l = new THREE.Mesh(GEO.cyl, m); l.scale.set(.035, .3, .035); l.position.y = -.15; L.add(l); b.add(L); legs.push(L); }
  const tail = new THREE.Group(); tail.position.set(0, .45, -.3); const t = new THREE.Mesh(GEO.cyl, m); t.scale.set(.025, .2, .025); t.position.y = .09; tail.add(t); tail.rotation.x = -.7; b.add(tail);
  const leash = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xc02020 }));
  leash.frustumCulled = false; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, head, legs, tail, leash, sz, ph: 0, x: 0, z: 0, h: 0, barkT: rnd(5, 20) };
}
function dogsUpdate(dt) {
  if (DOGS.length < 7 && Math.random() < dt * .5) { const n = PEDS.find(p => p.role === 'civ' && !p.seated && !p.dead && !p.dog && !p.story && p.st === 'walk' && hyp(p.x - player.x, p.z - player.z) > 25 && hyp(p.x - player.x, p.z - player.z) < 90);
    if (n) { const D = makeDog(); D.owner = n; n.dog = D; const f = fw(n.h); D.x = n.x - f[0] * 1.4; D.z = n.z - f[1] * 1.4; D.h = n.h; scene.add(D.g, D.leash); DOGS.push(D); } }
  for (let i = DOGS.length - 1; i >= 0; i--) { const D = DOGS[i], n = D.owner;
    const gone = !n || PEDS.indexOf(n) < 0 || hyp(D.x - player.x, D.z - player.z) > 160;
    if (gone) { scene.remove(D.g, D.leash); D.g.traverse(o => o.material && o.material.dispose && o.material.dispose()); if (n) n.dog = null; DOGS.splice(i, 1); continue; }
    let tx, tz, sp;
    if (n.dead || n.st === 'flee') { // sin dueño o asustado: corre/se queda ladrando
      if (n.dead) { tx = n.x + Math.sin(G.T) * 1.2; tz = n.z + Math.cos(G.T) * 1.2; } else { tx = n.x; tz = n.z; } D.leash.visible = !n.dead && false; }
    else { const f = fw(n.h); tx = n.x - f[0] * 1.3 + f[1] * .6; tz = n.z - f[1] * 1.3 - f[0] * .6; D.leash.visible = true; }
    const dx = tx - D.x, dz = tz - D.z, d = hyp(dx, dz); sp = d > .3 ? Math.min(d * 2.2, n.st === 'flee' ? 6 : 3) : 0;
    if (d > .05) { D.h += ad(D.h, Math.atan2(dx, dz)) * Math.min(1, dt * 6); D.x += dx / d * sp * dt; D.z += dz / d * sp * dt; }
    if (hyp(n.x - D.x, n.z - D.z) > 6) { D.x = tx; D.z = tz; }
    D.ph += sp * dt * 9 / D.sz; const sw = Math.min(1, sp) * .6; D.legs.forEach((L, k) => L.rotation.x = Math.sin(D.ph + (k === 0 || k === 3 ? 0 : PI)) * sw);
    D.tail.rotation.z = Math.sin(G.T * 12) * .5; D.head.rotation.x = sp < .1 ? Math.sin(G.T * .7) * .2 + .2 : 0;
    const y = hAt(D.x, D.z); D.g.position.set(D.x, y + Math.abs(Math.sin(D.ph)) * .02 * sw, D.z); D.g.rotation.y = D.h;
    if (D.leash.visible) { const p = D.leash.geometry.attributes.position; p.setXYZ(0, D.x + Math.sin(D.h) * .3 * D.sz, y + .42 * D.sz, D.z + Math.cos(D.h) * .3 * D.sz); const f = fw(n.h); p.setXYZ(1, n.x + f[1] * .25, y + .9, n.z - f[0] * .25); p.needsUpdate = true; }
    D.barkT -= dt; if (D.barkT <= 0) { D.barkT = rnd(8, 25); const pd = hyp(D.x - player.x, D.z - player.z); if (pd < 25) { const a = AU.att ? AU.att(D.x, D.z) : .5; AU.tone(420 / D.sz, .08, .08 * a, 'sawtooth', 0, -.4); AU.tone(380 / D.sz, .09, .07 * a, 'sawtooth', .16, -.4); if (pd < 6 && Math.random() < .4) say3D(n, pick(['¡Toby, quieto!', 'No muerde, ¿eh?', '¡Lola, ven aquí!', 'Es muy bueno, solo quiere jugar.'])); } } }
}
const _realUpd = realUpdate; realUpdate = function (dt) { _realUpd(dt); if (G.state === 'play' && !G.inside) dogsUpdate(dt); };
