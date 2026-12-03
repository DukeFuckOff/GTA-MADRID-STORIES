// =====================================================================
//  planes.js — modelos de avión nuevos: fuselaje con morro redondeado y
//  cola levantada, alas en flecha con perfil aerodinámico, motores con
//  góndola, winglets, cola en T del jet, ventanillas y librea.
//  Sustituye a buildPlane de vehicles.js (military.js lo envuelve después).
// =====================================================================
// tubo a lo largo de z: prof = [[z, r, yc, ey]], opcionalmente solo un arco
function planeTube(prof, seg = 24, th0 = 0, th1 = TAU, uv = 0) {
  const pos = [], uvs = [], idx = [], full = th1 - th0 >= TAU - 1e-6, n = full ? seg : seg + 1, L = prof[prof.length - 1][0] - prof[0][0];
  for (let i = 0; i < prof.length; i++) { const [z, r, yc = 0, ey = 1] = prof[i];
    for (let j = 0; j < n; j++) { const a = th0 + (th1 - th0) * j / seg; pos.push(Math.sin(a) * r, yc + Math.cos(a) * r * ey, z); uvs.push(uv ? (z - prof[0][0]) / uv : (z - prof[0][0]) / L, j / seg); } }
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < (full ? seg : seg); j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// perfil de fuselaje: morro elíptico, tramo recto y cola que se estrecha y sube
function fuseProf(L, r, o = {}) {
  const nose = o.nose || .14, tail = o.tail || .28, up = o.up == null ? .55 : o.up, tip = o.tip || .12, ey = o.ey || 1.04, N = 30, out = [];
  for (let i = 0; i <= N; i++) { const t = i / N, z = -L / 2 + t * L; let rr = r, yc = 0;
    if (t > 1 - nose) { const u = (t - (1 - nose)) / nose; rr = r * Math.pow(Math.max(0, 1 - u * u), .5 * (o.blunt || 1)); yc = -u * u * r * (o.droop || .18); if (i === N) rr = .001; }
    else if (t < tail) { const u = 1 - t / tail; rr = r * (tip + (1 - tip) * Math.pow(1 - u, .75)); yc = up * r * Math.pow(u, 1.4); if (i === 0) rr = Math.max(.01, rr * .4); }
    out.push([z, rr, yc, ey]); }
  return out;
}
// ala con perfil, estrechamiento, flecha y diedro (lado +x; leading edge en z=0 hacia -z)
const AIRFOIL = [[0, 0], [.03, .55], [.12, .9], [.3, 1], [.6, .72], [.9, .2], [1, .03], [1, -.03], [.9, -.08], [.6, -.25], [.3, -.42], [.12, -.4], [.03, -.25]];
function wingGeo(span, cr, ct, sweep, th, dih = 0, x0 = 0) {
  const pos = [], idx = [], P = AIRFOIL, n = P.length, sec = (x, c, z0, y0) => { for (const [u, v] of P) pos.push(x, y0 + v * th * c * .5, z0 - u * c); };
  sec(x0, cr, 0, 0); sec(x0 + span, ct, -sweep, dih);
  for (let j = 0; j < n; j++) { const a = j, b = (j + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
  for (let j = 1; j < n - 1; j++) { idx.push(n, n + j + 1, n + j); idx.push(0, j, j + 1); } // tapas
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
}
function mirrorX(g) { const m = g.clone(); m.scale(-1, 1, 1); const a = m.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; } m.attributes.position.needsUpdate = true; m.computeVertexNormals(); return m; }
// góndola de motor a reacción (eje z, entrada hacia +z)
function nacelleGeo(R, len) { return lathe([[R * .55, -len / 2], [R * .78, -len * .3], [R * .97, len * .1], [R, len * .35], [R * .93, len / 2], [R * .86, len / 2 - .02]], 20).rotateX(PI / 2); }
function windowTex(rows, opt = {}) {
  return canvasTex(1024, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#121a24';
    for (let x = opt.start || 30; x < w - (opt.end || 30); x += opt.step || 13) { if (opt.doors && opt.doors.some(d => Math.abs(x - d * w) < 18)) continue; g.beginPath(); g.roundRect(x, h * .32, opt.ww || 7, h * .4, 3); g.fill(); }
    if (opt.doors) { g.strokeStyle = 'rgba(40,50,60,.8)'; g.lineWidth = 2; for (const d of opt.doors) { g.beginPath(); g.roundRect(d * w - 9, h * .12, 18, h * .8, 4); g.stroke(); } } });
}
const PLANE_FX = { beacon: new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a1a, emissiveIntensity: 0 }), strobe: new THREE.MeshStandardMaterial({ color: 0xdddddd, emissive: 0xffffff, emissiveIntensity: 0 }),
  fan: new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1a1c1f'; g.fillRect(0, 0, w, h); g.translate(64, 64); for (let i = 0; i < 22; i++) { g.rotate(TAU / 22); g.fillStyle = i % 2 ? '#5a5f66' : '#3a3e44'; g.beginPath(); g.moveTo(8, -2); g.quadraticCurveTo(40, -12, 62, -4); g.lineTo(62, 4); g.quadraticCurveTo(40, -2, 8, 4); g.fill(); } }), metalness: .8, roughness: .35 }) };
function planeFxUpdate() { const t = G.T % 1.2; PLANE_FX.beacon.emissiveIntensity = t < .12 ? 7 : 0; const t2 = (G.T + .5) % 1.4; PLANE_FX.strobe.emissiveIntensity = t2 < .05 || (t2 > .15 && t2 < .2) ? 12 : 0; }
function regTex(reg, col) { return textTex(reg, { col: col || '#222222', size: 80, w: 512, h: 96 }); }
function tailLogo(col) { return canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 92, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(128, 128, 80, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 120px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 128, 136); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(128, 60, 12, 0, TAU); g.fill(); }, null, true); }
buildPlane = function (type, opt = {}) {
  const d = VDEF[type], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f2, metalness: .35, roughness: .32, clearcoat: 1, clearcoatRoughness: .2 });
  const stripe = new THREE.MeshStandardMaterial({ color: opt.col || pick([0xc8102e, 0x0b4ea2, 0xf2a900, 0x1d8a3c]), roughness: .4, metalness: .2 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, metalness: .85, roughness: .3 });
  const M = { paint, stripe, metal, glass: VM.glass, dark: VM.dark, rubber: VM.rubber, chrome: VM.chrome, inter: VM.inter,
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 }), tail: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }), indL: new THREE.MeshStandardMaterial({ color: 0x6a0808, emissive: 0xff2020, emissiveIntensity: 1.4 }), indR: new THREE.MeshStandardMaterial({ color: 0x0a4a0a, emissive: 0x20ff40, emissiveIntensity: 1.4 }), rev: VM.dark };
  const mb = new MB(), P = { wheels: [], mats: M, body, doors: [] }, L = d.L;
  const win = (geo, tex) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .2, metalness: .3, polygonOffset: true, polygonOffsetFactor: -2 })); body.add(m); return m; };
  const gearLeg = (x, z, yTop, rw, ww, n = 1) => { mb.k('metal').add(GEO.cylL, null, x, yTop / 2 + rw * .6, z, 0, 0, 0, rw * .22, yTop - rw * .6, rw * .22);
    for (let k = 0; k < n; k++) { const off = n > 1 ? (k - (n - 1) / 2) * ww * 1.3 : 0; const w = new THREE.Mesh(GEO.cylX, VM.rubber); w.scale.set(ww, rw * 2, rw * 2); w.position.set(x + off, rw, z); body.add(w); mb.k('chrome').add(GEO.cylX, null, x + off, rw, z, 0, 0, 0, ww * 1.02, rw * .9, rw * .9); } };

  if (type === 'cessna') {
    // avioneta de ala alta: capó, cabina acristalada, cono de cola
    const fy = 1.35, prof = [[-4.1, .08, .55, 1.2], [-3.4, .16, .48, 1.2], [-2.2, .3, .3, 1.25], [-1, .5, .12, 1.3], [-.2, .62, .05, 1.35], [.8, .66, .05, 1.35], [1.9, .64, 0, 1.25], [2.7, .58, -.06, 1.05], [3.4, .52, -.12, 1], [3.85, .44, -.12, 1], [4.05, .22, -.12, 1], [4.1, .02, -.12, 1]];
    mb.k('paint').add(planeTube(prof, 20), null, 0, fy, 0);
    mb.k('stripe').add(planeTube(prof.slice(1, 10).map(p => [p[0], p[1] * 1.012, p[2], p[3]]), 20, PI * .56, PI * .66), null, 0, fy, 0); mb.k('stripe').add(planeTube(prof.slice(1, 10).map(p => [p[0], p[1] * 1.012, p[2], p[3]]), 20, -PI * .66, -PI * .56), null, 0, fy, 0);
    // cristales: parabrisas y ventanillas laterales
    mb.k('glass').add(planeTube([[-.4, .6, .06, 1.34], [.3, .64, .05, 1.36], [1.2, .655, .04, 1.32], [1.75, .64, 0, 1.25]].map(p => [p[0], p[1] * 1.01, p[2], p[3]]), 20, -PI * .42, PI * .42), null, 0, fy, 0);
    const wing = wingGeo(5.2, 1.55, 1.1, .12, .14, .18, .2);
    for (const gg of [wing, mirrorX(wing)]) mb.k('paint').add(gg, null, 0, fy + .86, 1.65);
    for (const sx of [-1, 1]) { mb.k('stripe').add(GEO.box, null, sx * 5.3, fy + 1.03, .9, 0, 0, 0, .3, .05, 1.1); mb.k('metal').add(GEO.cylL, null, sx * 1.55, fy + .25, .95, 0, 0, sx * -1.08, .03, 2.3, .05); mb.k(sx > 0 ? 'indL' : 'indR').add(GEO.sph, null, sx * 5.45, fy + 1.03, 1.0, 0, 0, 0, .07, .07, .1); }
    const fin = wingGeo(1.35, 1.25, .62, .75, .1).rotateZ(PI / 2); mb.k('stripe').add(fin, null, 0, fy + .45, -2.95);
    const stab = wingGeo(1.6, .85, .5, .25, .1, .05, .05); for (const gg of [stab, mirrorX(stab)]) mb.k('paint').add(gg, null, 0, fy + .5, -3.25);
    mb.k('tail').add(GEO.sph, null, 0, fy + 1.82, -3.92, 0, 0, 0, .05, .05, .05);
    // tren fijo con carenados
    for (const [x, z, r] of [[-1.15, .55, .23], [1.15, .55, .23], [0, 3.15, .2]]) { gearLeg(x, z, fy - .45, r, .13); mb.k('paint').add(GEO.sph, null, x, r + .05, z - .05, 0, 0, 0, .14, .22, .42); if (x) mb.k('metal').add(GEO.box, null, x * .65, fy - .62, z, 0, 0, x * .55, .04, .9, .1); }
    // hélice de dos palas torcidas y cono
    const pr = new THREE.Group(); pr.position.set(0, fy - .12, 4.12); body.add(pr); for (const s of [-1, 1]) { const b = new THREE.Mesh(GEO.box, VM.dark); b.scale.set(.16, .9, .03); b.position.y = s * .48; b.rotation.y = s * .35; pr.add(b); }
    const sp = new THREE.Mesh(new THREE.ConeGeometry(.17, .38, 14).rotateX(PI / 2), VM.chrome); sp.position.z = .14; pr.add(sp); P.prop = pr;
    for (const sx of [-1, 1]) { mb.k('inter').add(GEO.box, null, sx * .3, fy - .3, .6, 0, 0, 0, .45, .1, .45); mb.k('inter').add(GEO.box, null, sx * .3, fy + .05, .35, -.2, 0, 0, .45, .6, .1); }
    mb.k('dark').add(GEO.box, null, 0, fy + .15, 1.55, -.3, 0, 0, 1, .28, .3);
    for (const sx of [-1, 1]) { const rg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .32), new THREE.MeshStandardMaterial({ map: regTex('EC-' + String.fromCharCode(65 + ri(26), 65 + ri(26), 65 + ri(26)), '#222'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); rg.position.set(sx * .42, fy + .15, -2.2); rg.rotation.y = sx * PI / 2; body.add(rg); }
    { const bc = new THREE.Mesh(GEO.sph, PLANE_FX.beacon); bc.scale.set(.06, .05, .08); bc.position.set(0, fy + 1.86, -3.6); body.add(bc); } mb.k('head').add(GEO.sph, null, -1.6, fy + .86, 2.2, 0, 0, 0, .06, .04, .05);
    P.seatY = fy;
  } else if (type === 'jet') {
    // reactor privado: alas bajas con winglets, motores traseros y cola en T
    const r = 1.0, fy = 1.95, prof = fuseProf(L, r, { nose: .2, tail: .3, up: .45, tip: .14, blunt: .8, droop: .35, ey: 1.06 });
    mb.k('paint').add(planeTube(prof, 24), null, 0, fy, 0);
    const band = (a0, a1, k = 1.008) => planeTube(prof.slice(3, 26).map(p => [p[0], p[1] * k, p[2], p[3]]), 24, a0, a1);
    mb.k('stripe').add(band(PI * .6, PI * .67), null, 0, fy, 0); mb.k('stripe').add(band(-PI * .67, -PI * .6), null, 0, fy, 0);
    const wt = windowTex(1, { start: 300, end: 330, step: 54, ww: 26, doors: [.69] }); for (const s of [1, -1]) win(planeTube(prof.slice(8, 24).map(p => [p[0], p[1] * 1.012, p[2], p[3]]), 8, s * PI * .38, s * PI * .52, 0), wt);
    mb.k('glass').add(planeTube(prof.slice(26, 29).map(p => [p[0], p[1] * 1.01, p[2], p[3]]), 16, -PI * .32, PI * .32), null, 0, fy, 0);
    const wing = wingGeo(6.1, 3.3, 1.15, 2.9, .13, .45, .55); for (const gg of [wing, mirrorX(wing)]) mb.k('paint').add(gg, null, 0, fy - r * .62, 1.6);
    const wl = wingGeo(1.0, 1.0, .45, .55, .1).rotateZ(PI / 2 - .2); for (const sx of [-1, 1]) { mb.k('stripe').add(sx > 0 ? wl : mirrorX(wl), null, sx * 6.62, fy - r * .62 + .45, -1.25); mb.k(sx > 0 ? 'indL' : 'indR').add(GEO.sph, null, sx * 6.7, fy - r * .62 + .5, -1.4, 0, 0, 0, .08, .08, .1); }
    const fin = wingGeo(2.7, 3.1, 1.7, 2.6, .1).rotateZ(PI / 2); mb.k('stripe').add(fin, null, 0, fy + r * .55, -L / 2 + 3.3);
    const stab = wingGeo(2.6, 1.6, .8, 1.25, .09, .1, .05); for (const gg of [stab, mirrorX(stab)]) mb.k('paint').add(gg, null, 0, fy + r * .55 + 2.62, -L / 2 + .75);
    mb.k('tail').add(GEO.sph, null, 0, fy + r * .55 + 2.75, -L / 2 - .9, 0, 0, 0, .07, .07, .07);
    for (const sx of [-1, 1]) { mb.k('paint').add(nacelleGeo(.5, 2.6), null, sx * 1.65, fy + .42, -4.4); mb.k('dark').add(GEO.cyl, null, sx * 1.65, fy + .42, -3.12, PI / 2, 0, 0, .4, .04, .4); mb.k('chrome').add(new THREE.ConeGeometry(.14, .3, 12).rotateX(PI / 2), null, sx * 1.65, fy + .42, -3.05);
      mb.k('stripe').add(GEO.box, null, sx * 1.2, fy + .42, -4.4, 0, 0, 0, .7, .14, 1.4); mb.k('dark').add(GEO.cyl, null, sx * 1.65, fy + .42, -5.72, PI / 2, 0, 0, .32, .06, .32); }
    gearLeg(-1.25, -.9, fy - r * .8, .3, .18); gearLeg(1.25, -.9, fy - r * .8, .3, .18); gearLeg(0, L / 2 - 2.6, fy - r * .85, .22, .12);
    mb.k('head').add(GEO.sph, null, 0, .8, L / 2 - 2.5, 0, 0, 0, .1, .08, .06);
    for (const sx of [-1, 1]) { const rg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .5), new THREE.MeshStandardMaterial({ map: regTex('EC-' + String.fromCharCode(65 + ri(26), 65 + ri(26), 65 + ri(26)), '#222'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); rg.position.set(sx * r * 1.03, fy + .35, -L / 2 + 5.2); rg.rotation.y = sx * PI / 2; body.add(rg); }
    { const bc = new THREE.Mesh(GEO.sph, PLANE_FX.beacon); bc.scale.set(.1, .07, .14); bc.position.set(0, fy + r * 1.06, 0); body.add(bc); for (const sx of [-1, 1]) { const sb = new THREE.Mesh(GEO.sph, PLANE_FX.strobe); sb.scale.setScalar(.07); sb.position.set(sx * 6.75, fy - r * .62 + .38, -1.7); body.add(sb); } }
    P.seatY = fy;
  } else {
    // avión de línea (y de transporte): fuselaje largo, alas en flecha, motores bajo ala
    const cargo = type === 'cargoplane', r = cargo ? 2.3 : 2.0, fy = cargo ? 3.9 : 4.2;
    const prof = fuseProf(L, r, { nose: cargo ? .12 : .13, tail: cargo ? .3 : .27, up: cargo ? .7 : .52, tip: .1, blunt: cargo ? .7 : .85, droop: .22, ey: 1.04 });
    mb.k('paint').add(planeTube(prof, 28), null, 0, fy, 0);
    const sub = (a, b, k) => prof.slice(a, b).map(p => [p[0], p[1] * k, p[2], p[3]]);
    if (!cargo) {
      // ventanillas, línea de librea y vientre
      const wt = windowTex(1, { step: 12, ww: 6, doors: [.05, .22, .93] }); for (const s of [1, -1]) win(planeTube(sub(8, 27, 1.006), 6, s * PI * .41, s * PI * .47, 0), wt);
      mb.k('stripe').add(planeTube(sub(4, 28, 1.004), 28, PI * .56, PI * .62), null, 0, fy, 0); mb.k('stripe').add(planeTube(sub(4, 28, 1.004), 28, -PI * .62, -PI * .56), null, 0, fy, 0);
      mb.k('metal').add(planeTube(sub(6, 26, 1.002), 28, PI * .8, PI * 1.2), null, 0, fy, 0);
      const lg = new THREE.Mesh(new THREE.PlaneGeometry(12, 2), new THREE.MeshStandardMaterial({ map: textTex('AIR MADRID', { col: '#' + stripe.color.getHexString(), size: 90, w: 512, h: 96 }), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
      for (const sx of [-1, 1]) { const c = lg.clone(); c.position.set(sx * (r * 1.02), fy + r * .62, 2); c.rotation.y = sx * PI / 2; c.rotation.x = 0; body.add(c); }
    }
    // cabina: cristales del morro
    mb.k('dark').add(planeTube(sub(27, 30, 1.008), 24, -PI * .36, PI * .36), null, 0, fy - .05, 0);
    // alas: alta en el de transporte, baja en el de línea
    const span = d.W / 2 - (cargo ? .3 : 1.4), wy = cargo ? fy + r * .85 : fy - r * .55, wz = cargo ? L * .13 : L * .12;
    const wing = wingGeo(span, cargo ? 5.6 : 7.2, cargo ? 2.4 : 1.9, cargo ? 2.2 : 7.6, .13, cargo ? -.5 : 1.25, cargo ? .2 : 1.2);
    for (const gg of [wing, mirrorX(wing)]) mb.k('paint').add(gg, null, 0, wy, wz);
    if (!cargo) { const wl = wingGeo(2.2, 1.6, .7, 1.1, .1).rotateZ(PI / 2 - .15); for (const sx of [-1, 1]) mb.k('stripe').add(sx > 0 ? wl : mirrorX(wl), null, sx * (span + 1.15), wy + 1.2, wz - 7.4); }
    for (const sx of [-1, 1]) mb.k(sx > 0 ? 'indL' : 'indR').add(GEO.sph, null, sx * (span + 1.3), wy + (cargo ? -.5 : 1.3), wz - (cargo ? 2.6 : 7.8), 0, 0, 0, .14, .14, .2);
    // carenado ala-fuselaje
    if (!cargo) mb.k('paint').add(GEO.sph, null, 0, fy - r * .55, wz - 3.6, 0, 0, 0, r * 1.05, r * .55, 7);
    else for (const sx of [-1, 1]) mb.k('paint').add(GEO.sph, null, sx * r * .9, r * .75, -1, 0, 0, 0, .9, .9, 5.5);
    // cola
    const tz = -L / 2 + (cargo ? 6.8 : 7.6), fin = wingGeo(cargo ? 8 : 7, cargo ? 7 : 6.6, cargo ? 3 : 2.4, cargo ? 4 : 5.2, .1).rotateZ(PI / 2);
    mb.k('stripe').add(fin, null, 0, fy + r * .65 + (cargo ? r * .4 : 0), tz);
    const sy = cargo ? fy + r * .65 + r * .4 + 7.8 : fy + r * .45, stab = wingGeo(cargo ? 6.5 : 6.6, cargo ? 3.4 : 4, cargo ? 1.6 : 1.5, cargo ? 1.4 : 3.6, .09, cargo ? 0 : .6, .4);
    for (const gg of [stab, mirrorX(stab)]) mb.k('paint').add(gg, null, 0, sy, cargo ? tz - 3.6 : -L / 2 + 5.4);
    mb.k('tail').add(GEO.sph, null, 0, fy + r * .2, -L / 2 - .1, 0, 0, 0, .14, .14, .14);
    { const hexc = '#' + stripe.color.getHexString(), lgM = new THREE.MeshStandardMaterial({ map: tailLogo(cargo ? '#4b5320' : hexc), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, roughness: .4 });
      for (const sx of [-1, 1]) { const lg = new THREE.Mesh(new THREE.PlaneGeometry(cargo ? 3.2 : 3.6, cargo ? 3.2 : 3.6), lgM); lg.position.set(sx * .4, fy + r * .65 + (cargo ? r * .4 + 4 : 3.6), tz - (cargo ? 3.6 : 3.4)); lg.rotation.y = sx * PI / 2; body.add(lg);
        const rg = new THREE.Mesh(new THREE.PlaneGeometry(5, .95), new THREE.MeshStandardMaterial({ map: regTex(cargo ? 'T.21-04' : 'EC-' + 'MAD'.split('').map(() => String.fromCharCode(65 + ri(26))).join(''), '#333333'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); rg.position.set(sx * r * 1.02, fy + r * .25, -L / 2 + 10); rg.rotation.y = sx * PI / 2; body.add(rg); }
      const bc = new THREE.Mesh(GEO.sph, PLANE_FX.beacon); bc.scale.set(.2, .14, .3); bc.position.set(0, fy + r * 1.04, wz - 2); body.add(bc); const bc2 = bc.clone(); bc2.position.y = fy - r * 1.03; body.add(bc2);
      for (const sx of [-1, 1]) { const sb = new THREE.Mesh(GEO.sph, PLANE_FX.strobe); sb.scale.setScalar(.12); sb.position.set(sx * (span + 1.3), wy + (cargo ? -.5 : 1.3), wz - (cargo ? 3.1 : 8.3)); body.add(sb); } }
    // motores
    const engX = cargo ? [-11, -5.5, 5.5, 11] : [-6.2, 6.2];
    for (const ex of engX) { const ax = Math.abs(ex), le = wz - (cargo ? 2.2 : 7.6) * ((ax - (cargo ? .2 : 1.2)) / span), wyx = wy + (cargo ? -.5 : 1.25) * ((ax - (cargo ? .2 : 1.2)) / span);
      if (cargo) { // turbohélice
        mb.k('paint').add(nacelleGeo(.8, 5.2), null, ex, wyx - .45, le - 1.2); const pr = new THREE.Group(); pr.position.set(ex, wyx - .45, le + 1.55); body.add(pr); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(GEO.box, VM.dark); b.scale.set(.32, 2.1, .06); b.position.set(Math.sin(k * TAU / 6) * 1.05, Math.cos(k * TAU / 6) * 1.05, 0); b.rotation.z = -k * TAU / 6; pr.add(b); } const sp = new THREE.Mesh(new THREE.ConeGeometry(.35, .8, 14).rotateX(PI / 2), VM.chrome); sp.position.z = .3; pr.add(sp); (P.props = P.props || []).push(pr); continue; }
      const ny = wyx - 1.35, nz = le + .1; mb.k('paint').add(nacelleGeo(1.15, 4.8), null, ex, ny, nz); mb.k('stripe').add(planeTube([[nz + 1.7, 1.155, 0], [nz + 2.35, 1.085, 0]], 24), null, ex, ny, 0);
      { const fan = new THREE.Mesh(new THREE.CircleGeometry(.98, 28), PLANE_FX.fan); fan.position.set(ex, ny, nz + 1.86); body.add(fan); (P.fans = P.fans || []).push(fan); } mb.k('chrome').add(new THREE.ConeGeometry(.32, .7, 16).rotateX(PI / 2), null, ex, ny, nz + 2.1);
      mb.k('metal').add(new THREE.ConeGeometry(.6, 1.6, 16).rotateX(-PI / 2), null, ex, ny, nz - 3.0); mb.k('paint').add(GEO.box, null, ex, wyx - .6, nz - .4, 0, 0, 0, .3, .9, 3.6); }
    // tren de aterrizaje
    if (cargo) { for (const sx of [-1, 1]) for (const z of [-2.6, .4]) gearLeg(sx * r * .9, z, r * .5, .55, .4, 2); gearLeg(0, L / 2 - 4.5, fy - r * .85, .45, .3, 2); }
    else { for (const sx of [-1, 1]) gearLeg(sx * 2.9, wz - 4.6, fy - r * .55, .62, .42, 2); gearLeg(0, L / 2 - 4.4, fy - r * .9, .42, .26, 2); }
    mb.k('head').add(GEO.sph, null, 0, 1.4, L / 2 - 4.2, 0, 0, 0, .2, .15, .1);
    P.seatY = fy;
  }
  mb.meshes(M, body, true);
  if (P.props) { const pp = P.props; P.prop = { rotation: { get z() { return pp[0].rotation.z; }, set z(v) { for (const q of pp) q.rotation.z = v; } } }; }
  P.seat = new THREE.Vector3(...d.seat);
  return { g, P };
};
