// =====================================================================
//  Viaje en Metro: vagón por dentro, túnel con luces que pasan, andenes
//  de salida y llegada con el nombre de la estación, pasajeros, megafonía
//  ("Próxima estación…"), aviso de cierre de puertas y traqueteo.
//  El decorado se construye una sola vez lejos del mapa y se ve con una
//  cinemática (Espacio la salta).
// =====================================================================
const METRO_SET = { built: false, ox: -40000, oz: 41500 };
const METRO_LINES = [['1', '#38a3dc'], ['2', '#e2001a'], ['3', '#ffd000'], ['4', '#a0522d'], ['5', '#96bf0d'], ['6', '#9ea0a2'], ['8', '#ef7fb4'], ['10', '#005aa9']];
const SEG = 20, SEGN = 7, STATION_L = 110;

function metroBuild() {
  const M = METRO_SET; if (M.built) return M; M.built = true;
  const root = new THREE.Group(); root.position.set(M.ox, 0, M.oz); root.visible = false; scene.add(root); M.root = root;
  const B = GEO.box, add = (par, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; par.add(m); return m; };
  // ---------------- materiales ----------------
  const panel = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { noiseFill(g, w, h, '#e6e8ea', .025, 900, 2); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 0, 2, h); g.fillRect(w / 2, 0, 1, h); }, [1, 1]), roughness: .45, metalness: .05 });
  const floorM = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => noiseFill(g, w, h, '#55585e', .12, 5000, 2), [20, 3]), roughness: .7 });
  const seatM = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w, h) => { noiseFill(g, w, h, '#1b4c9c', .1, 1600, 1); g.strokeStyle = 'rgba(255,40,40,.35)'; g.lineWidth = 3; for (let y = 10; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 12); g.stroke(); } }, [3, 1]), roughness: .9 });
  const greyM = stdMat(0x8a8e94, .5, .3), darkM = stdMat(0x2a2c30, .6, .2), steel = stdMat(0xd8dce0, .22, .95), doorM = stdMat(0xb8bcc2, .4, .5);
  const lampM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e8, emissiveIntensity: 2.4 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fb4c0, transparent: true, opacity: .1, roughness: .05, metalness: .8, depthWrite: false });
  // ---------------- vagón (x de -10 a 10, suelo en y=0) ----------------
  const car = new THREE.Group(); root.add(car); M.car = car;
  const W2 = 1.38, L2 = 10, CEIL = 2.3, DOORS = [-6, 0, 6], DW = .7;
  add(car, B, floorM, 0, -.05, 0, 2 * L2, .1, 2 * W2);
  add(car, B, panel, 0, CEIL + .04, 0, 2 * L2, .08, 2 * W2);
  for (const s of [-1, 1]) {
    add(car, B, lampM, 0, CEIL - .02, s * .55, 2 * L2 - .6, .03, .16);
    add(car, B, steel, 0, 1.95, s * .78, 2 * L2 - .4, .035, .035); // barra del techo
    // pared: zócalo y banda alta continuas, montantes entre ventanas
    for (const dx of DOORS) add(car, B, panel, dx, 2.17, s * W2, 2 * DW, .26, .06);
    const gaps = [[-L2, -6 - DW], [-6 + DW, -DW], [DW, 6 - DW], [6 + DW, L2]];
    for (const [a, b] of gaps) {
      add(car, B, panel, (a + b) / 2, .43, s * W2, b - a, .86, .06);
      add(car, B, panel, (a + b) / 2, 2.08, s * W2, b - a, .44, .06);
      add(car, B, glass, (a + b) / 2, 1.36, s * (W2 - .01), b - a, 1.02, .01);
      for (let x = a; x <= b + .01; x += (b - a) / 2) add(car, B, panel, x, 1.36, s * W2, .14, 1.02, .07);
      // asiento corrido estilo Metro de Madrid
      const cx = (a + b) / 2, ln = b - a - .15;
      add(car, B, seatM, cx, .46, s * (W2 - .27), ln, .09, .46);
      add(car, B, seatM, cx, .7, s * (W2 - .06), ln, .5, .07).rotation.x = s * -.12;
      add(car, B, darkM, cx, .2, s * (W2 - .3), ln, .4, .34);
    }
    // marcos de puerta y barras verticales
    for (const dx of DOORS) {
      add(car, B, darkM, dx - DW, 1.0, s * (W2 - .02), .08, 2.0, .1); add(car, B, darkM, dx + DW, 1.0, s * (W2 - .02), .08, 2.0, .1);
      add(car, B, darkM, dx, 2.0, s * (W2 - .02), 2 * DW + .08, .08, .1);
      add(car, GEO.cyl, steel, dx - DW - .15, 1.15, s * (W2 - .55), .02, 2.3, .02); add(car, GEO.cyl, steel, dx + DW + .15, 1.15, s * (W2 - .55), .02, 2.3, .02);
    }
  }
  // puertas (dos hojas por hueco) — se abren las del lado del andén (z+)
  M.doors = [];
  for (const s of [-1, 1]) for (const dx of DOORS) for (const sd of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(dx + sd * DW / 2, 0, s * (W2 - .04)); car.add(g);
    add(g, B, doorM, 0, .5, 0, DW - .02, 1.0, .05); add(g, B, doorM, 0, 1.88, 0, DW - .02, .22, .05);
    add(g, B, doorM, sd * (DW / 2 - .05), 1.33, 0, .08, .9, .05); add(g, B, doorM, -sd * (DW / 2 - .03), 1.33, 0, .05, .9, .05);
    add(g, B, glass, 0, 1.33, 0, DW - .1, .9, .01);
    M.doors.push({ g, x0: g.position.x, sd, s });
  }
  // barras centrales
  for (const x of [-8, -3, 3, 8]) add(car, GEO.cyl, steel, x, 1.15, 0, .022, 2.3, .022);
  // testeros con pasillo de intercomunicación
  for (const s of [-1, 1]) {
    add(car, B, panel, s * L2, 1.15, -.95, .08, 2.3, .9); add(car, B, panel, s * L2, 1.15, .95, .08, 2.3, .9); add(car, B, panel, s * L2, 2.15, 0, .08, .3, 1.0);
    add(car, B, stdMat(0x3a3c40, .9), s * (L2 + .6), 1.0, 0, 1.2, 2.0, 1.3); // fuelle
    add(car, B, new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xfff2e0, emissiveIntensity: .25 }), s * (L2 + 1.25), 1.0, 0, .05, 2.0, 1.0); // siguiente coche
  }
  // pantallas LED sobre las puertas y planos de línea
  M.led = canvasTex(512, 64, () => {}); M.led.encoding = THREE.sRGBEncoding;
  const ledM = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: M.led, emissiveIntensity: 1.6 });
  M.lineMap = canvasTex(1024, 96, () => {});
  const mapM = new THREE.MeshStandardMaterial({ map: M.lineMap, roughness: .6 });
  for (const s of [-1, 1]) {
    for (const dx of DOORS) add(car, GEO.plane, ledM, dx, 2.13, s * (W2 - .045), 1.1, .14, 1, s > 0 ? PI : 0);
    for (const x of [-3, 3]) add(car, GEO.plane, mapM, x, 2.1, s * (W2 - .04), 4, .38, 1, s > 0 ? PI : 0);
    for (const x of [-8.3, 8.3]) { const k = ri(ADS.length), [t, fg, bg, sub] = ADS[k]; add(car, GEO.plane, new THREE.MeshStandardMaterial({ map: textTex(t, { bg, col: fg, size: 46, w: 512, h: 96 }), roughness: .5 }), x, 2.1, s * (W2 - .04), 2.2, .38, 1, s > 0 ? PI : 0); }
  }
  M.lights = [-6, 0, 6].map(x => { const l = new THREE.PointLight(0xfff4e6, 0, 14, 1.4); l.position.set(x, 2.1, 0); car.add(l); return l; });
  // ---------------- túnel: tramos de 20 m que se desplazan ----------------
  const tunT = canvasTex(512, 256, (g, w, h) => { noiseFill(g, w, h, '#34322f', .05, 4000, 3); g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, h * .55, w, 6); }, [2, 1]);
  const tunM = new THREE.MeshStandardMaterial({ map: tunT, roughness: .95, emissive: 0x050403 });
  const tlamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe2b0, emissiveIntensity: 3 });
  const cable = stdMat(0x151515, .7);
  M.tun = new THREE.Group(); root.add(M.tun); M.segs = [];
  for (let k = -SEGN; k <= SEGN; k++) {
    const g = new THREE.Group(); g.position.x = k * SEG; M.tun.add(g); M.segs.push(g);
    for (const s of [-1, 1]) {
      add(g, GEO.plane, tunM, 0, 1.0, s * 2.0, SEG, 4.4, 1, s > 0 ? PI : 0);
      add(g, B, tlamp, 4, 1.7, s * 1.96, .5, .1, .06);
      add(g, B, cable, 0, 1.15, s * 1.94, SEG, .05, .05); add(g, B, cable, 0, 1.28, s * 1.94, SEG, .05, .05);
    }
    add(g, GEO.plane, tunM, 0, 3.2, 0, SEG, 4, 1).rotation.x = PI / 2;
    add(g, GEO.plane, stdMat(0x262421, .95), 0, -1.1, 0, SEG, 4, 1).rotation.x = -PI / 2;
  }
  // ---------------- estación ----------------
  const tileT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8c8c2'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }, [STATION_L / 2, 3]);
  const tileM = new THREE.MeshStandardMaterial({ map: tileT, roughness: .25, metalness: .05 });
  const platT = canvasTex(256, 256, (g, w, h) => noiseFill(g, w, h, '#b9b6ae', .1, 6000, 2), [STATION_L / 4, 1]);
  const S = new THREE.Group(); root.add(S); S.visible = false; M.st = S;
  add(S, B, new THREE.MeshStandardMaterial({ map: platT, roughness: .6 }), 0, -.15, 3.9, STATION_L, .3, 4.6);
  add(S, B, stdMat(0xf2c200, .6), 0, .005, 1.82, STATION_L, .01, .22); // franja amarilla
  add(S, GEO.plane, tileM, 0, 2.4, 6.2, STATION_L, 5.4, 1, PI); // pared del andén
  add(S, GEO.plane, tileM, 0, 1.6, -2.1, STATION_L, 5.4, 1); // pared de vías
  add(S, GEO.plane, stdMat(0xe8e6e0, .8), 0, 5.0, 2, STATION_L, 8.4, 1).rotation.x = PI / 2;
  add(S, GEO.plane, stdMat(0x262421, .95), 0, -1.1, 0, STATION_L, 4, 1).rotation.x = -PI / 2;
  for (let x = -STATION_L / 2 + 5; x < STATION_L / 2; x += 10) { add(S, B, lampM, x, 4.95, 1.2, 7, .04, .25); add(S, B, lampM, x, 4.95, 4.5, 7, .04, .25); }
  M.stNames = []; M.stMat = new THREE.MeshStandardMaterial({ roughness: .4, emissive: 0xffffff, emissiveIntensity: .18 });
  for (let x = -STATION_L / 2 + 8; x < STATION_L / 2; x += 14) {
    add(S, GEO.plane, M.stMat, x, 2.7, 6.17, 4.2, .62, 1, PI);
    add(S, GEO.plane, M.stMat, x + 7, 2.9, -2.07, 4.2, .62, 1);
    add(S, B, stdMat(0x7a7c80, .4, .6), x + 4, .45, 5.6, 2, .08, .45); add(S, B, stdMat(0x7a7c80, .4, .6), x + 4, .22, 5.6, .1, .45, .3);
  }
  M.diamond = new THREE.MeshStandardMaterial({ transparent: true, roughness: .4, emissive: 0x401010, emissiveIntensity: .4 });
  for (let x = -STATION_L / 2 + 15; x < STATION_L / 2; x += 28) add(S, GEO.plane, M.diamond, x, 3.6, 6.16, .9, .9, 1, PI);
  for (let x = -STATION_L / 2 + 4; x < STATION_L / 2; x += 28) { const k = ri(ADS.length), [t, fg, bg, sub] = ADS[k]; add(S, GEO.plane, new THREE.MeshStandardMaterial({ map: textTex(t, { bg, col: fg, size: 60, w: 512, h: 256 }), roughness: .3, emissive: 0xffffff, emissiveIntensity: .1 }), x, 1.9, -2.07, 3.2, 1.8, 1); }
  return M;
}
function metroLed(txt, col) { const M = METRO_SET, c = M.led.image, g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = col; g.fillRect(6, 10, 44, 44); g.fillStyle = '#fff'; g.font = '900 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(METRO_RIDE.line[0], 28, 33); g.fillStyle = '#ffb21a'; g.font = '700 30px "Courier New", monospace'; g.textAlign = 'left'; g.fillText(txt, 62, 34); M.led.needsUpdate = true; }
function metroLineMap(names, col) {
  const c = METRO_SET.lineMap.image, g = c.getContext('2d'), w = c.width, h = c.height; g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, w, h);
  g.fillStyle = col; g.fillRect(40, 40, w - 80, 12);
  names.forEach((n, i) => { const x = 40 + i * (w - 80) / (names.length - 1); g.fillStyle = '#fff'; g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.arc(x, 46, i === 0 || i === names.length - 1 ? 13 : 9, 0, TAU); g.fill(); g.stroke(); g.fillStyle = i === names.length - 1 ? '#c8102e' : '#222'; g.font = (i === names.length - 1 ? '900 ' : '600 ') + '17px Arial'; g.textAlign = 'center'; g.fillText(n.length > 16 ? n.slice(0, 15) + '.' : n, x, 82); });
  METRO_SET.lineMap.needsUpdate = true;
}
function metroStation(name) {
  const M = METRO_SET; M.stMat.map && M.stMat.map.dispose(); M.diamond.map && M.diamond.map.dispose();
  M.stMat.map = textTex(name.toUpperCase(), { bg: '#1c3f94', col: '#fff', size: 58, w: 512, h: 80, draw: (g, w, h) => { g.fillStyle = '#e1251b'; g.fillRect(0, h - 8, w, 8); } }); M.stMat.emissiveMap = M.stMat.map; M.stMat.needsUpdate = true;
  M.diamond.map = metroSignTex(name); M.diamond.needsUpdate = true;
}
function metroSay(t) { try { if (!('speechSynthesis' in window) || CFG.vol <= 0) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; if (typeof RADIO !== 'undefined' && RADIO.voice) u.voice = RADIO.voice; u.rate = .95; u.pitch = 1.05; u.volume = Math.min(1, CFG.vol * 1.2); speechSynthesis.speak(u); } catch (e) { } }
function metroChime() { if (!AU.ctx) return; AU.tone(988, .18, .07, 'sine'); AU.tone(784, .18, .07, 'sine', .2); AU.tone(988, .18, .07, 'sine', .4); AU.tone(784, .3, .07, 'sine', .6); }
function metroRumble(on) {
  const R = METRO_RIDE; if (!AU.ctx) return; const c = AU.ctx;
  if (on && !R.snd && AU.noiseBuf) { const src = c.createBufferSource(); src.buffer = AU.noiseBuf; src.loop = true; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 12; const g = c.createGain(), g2 = c.createGain(); g.gain.value = 0; g2.gain.value = 0; src.connect(lp); lp.connect(g); g.connect(AU.sfx); src.connect(bp); bp.connect(g2); g2.connect(AU.sfx); src.start(); R.snd = { src, g, g2, lp }; }
  if (!on && R.snd) { try { R.snd.src.stop(); } catch (e) { } R.snd = null; }
}
const METRO_RIDE = { on: false };
// d(t): acelera, crucero a 60 km/h y frena; L = recorrido visible
function metroDist(t) { const R = METRO_RIDE, a = R.a, ta = R.ta, T = R.T; if (t <= 0) return 0; if (t < ta) return .5 * a * t * t; if (t < T - ta) return .5 * a * ta * ta + R.vmax * (t - ta); if (t < T) return R.L - .5 * a * (T - t) * (T - t); return R.L; }
function metroTick(dt) {
  const R = METRO_RIDE, M = METRO_SET; if (!R.on) return; R.t += dt;
  const DOOR = 2.6, tm = R.t - DOOR, d = metroDist(tm), v = (metroDist(tm + .05) - d) / .05;
  R.v = v;
  // tramos de túnel (se ocultan donde está la estación)
  M.tun.position.x = -(d % SEG);
  let sx = null; if (d < 170) { sx = -d; if (R.stName !== R.from) { metroStation(R.from); R.stName = R.from; } } else if (R.L - d < 170) { sx = R.L - d; if (R.stName !== R.to) { metroStation(R.to); R.stName = R.to; } }
  M.st.visible = sx !== null; if (sx !== null) M.st.position.x = sx;
  for (const g of M.segs) { const wx = M.tun.position.x + g.position.x; g.visible = sx === null || Math.abs(wx - sx) > STATION_L / 2 + SEG / 2; }
  // gente esperando en el andén de llegada
  for (const p of R.wait) p.H.root.visible = M.st.visible && R.stName === R.to;
  if (M.st.visible) for (const p of R.wait) p.H.root.position.x = (sx || 0) + p.x;
  // puertas
  const open = R.t < DOOR ? 1 - smooth(.6, 1.9, R.t) : smooth(R.T + DOOR + .4, R.T + DOOR + 1.6, R.t);
  for (const D of M.doors) D.g.position.x = D.x0 + (D.s > 0 ? D.sd * open * .66 : 0);
  // megafonía y avisos
  if (!R.ev.close && R.t > .2) { R.ev.close = 1; metroChime(); metroLed('Cierre de puertas', R.line[1]); }
  if (!R.ev.next && tm > 2.5) { R.ev.next = 1; metroLed('Próxima: ' + R.to, R.line[1]); metroSay('Próxima estación: ' + R.to + '.'); }
  if (!R.ev.arr && tm > R.T - 4) { R.ev.arr = 1; metroLed(R.to, R.line[1]); metroSay(R.to + '. Salida por el lado derecho.'); }
  if (!R.ev.open && tm > R.T + .3) { R.ev.open = 1; metroChime(); }
  // pasajeros y traqueteo
  const sway = Math.sin(R.t * 2.3) * .006 * Math.min(1, v / 8) + Math.sin(R.t * 11) * .0025 * Math.min(1, v / 10);
  for (const p of R.pax) { p.H.root.rotation.z = sway * (p.stand ? 2.5 : 1); animHuman(p.H, p.st, dt); }
  for (const p of R.wait) if (p.H.root.visible) animHuman(p.H, p.st, dt);
  if (R.me) animHuman(R.me, { mode: 'sit', spd: 0 }, dt);
  R.sway = sway;
  if (R.snd) { const c = AU.ctx.currentTime, k = Math.min(1, v / 17); R.snd.g.gain.setTargetAtTime(.04 + k * .45 + Math.abs(Math.sin(R.t * 9)) * .05 * k, c, .1); R.snd.lp.frequency.setTargetAtTime(140 + k * 260, c, .2); const brake = tm > R.T - R.ta && tm < R.T ? smooth(R.T - 3, R.T - .5, tm) * (1 - smooth(R.T - .5, R.T, tm)) : 0; R.snd.g2.gain.setTargetAtTime(brake * .05, c, .1); }
}
function metroRide(fromName, dest, km, done) {
  const M = metroBuild(), R = METRO_RIDE, OX = M.ox, OZ = M.oz;
  const hsh = [...(fromName + dest.n)].reduce((a, c) => a + c.charCodeAt(0), 0);
  Object.assign(R, { on: true, t: 0, from: fromName, to: dest.n, line: METRO_LINES[hsh % METRO_LINES.length], vmax: 17, a: 2.6, ev: {}, stName: '', pax: [], wait: [], me: null, done });
  R.ta = R.vmax / R.a; R.T = cl(12 + km * 2.2, 15, 26); R.L = R.vmax * (R.T - R.ta);
  const total = R.T + 2.6 + 3.2;
  // plano de línea con estaciones intermedias reales del trayecto
  const A = METRO_EXITS.find(m => m.n === fromName) || dest, dx = dest.x - A.x, dz = dest.z - A.z, L2 = dx * dx + dz * dz || 1;
  const mids = METRO_EXITS.filter(m => m !== A && m !== dest).map(m => { const t = ((m.x - A.x) * dx + (m.z - A.z) * dz) / L2, px = A.x + dx * t - m.x, pz = A.z + dz * t - m.z; return { n: m.n, t, d: Math.hypot(px, pz) }; }).filter(m => m.t > .08 && m.t < .92 && m.d < 1200).sort((a, b) => a.t - b.t).slice(0, 5).map(m => m.n);
  metroLineMap([fromName, ...mids, dest.n], R.line[1]); metroLed(fromName, R.line[1]); metroStation(fromName); R.stName = fromName;
  UI.fade(.5, () => {
    M.root.visible = true; SKY.interior = true; M.lights.forEach(l => l.intensity = 1.25);
    // tú, sentado; pasajeros sentados, de pie y mirando el móvil
    try { R.me = makeHuman(player.look, { noWatch: true }); R.me.root.position.set(OX + 1.6, .03, OZ - 1.06); R.me.root.rotation.y = 0; scene.add(R.me.root); } catch (e) { R.me = null; }
    const seats = [[-7.4, -1], [-7.6, 1], [-4.2, 1], [-4.6, -1], [-1.2, 1], [2.4, 1], [3.4, -1], [4.4, 1], [8.2, -1]].sort(() => Math.random() - .5).slice(0, 4 + ri(3));
    for (const [x, s] of seats) { const H = makeHuman(randomLook()); H.root.position.set(OX + x, .03, OZ + s * 1.06); H.root.rotation.y = s > 0 ? PI : 0; scene.add(H.root); R.pax.push({ H, st: { mode: 'sit', spd: 0, phone: Math.random() < .5 } }); }
    for (const x of [-3.2, 2.9].slice(0, 1 + ri(2))) { const H = makeHuman(randomLook()); H.root.position.set(OX + x + .3, 0, OZ + rnd(-.25, .25)); H.root.rotation.y = rnd(0, TAU); scene.add(H.root); R.pax.push({ H, stand: 1, st: { mode: 'loco', spd: 0, ph: 0, phone: Math.random() < .5 } }); }
    for (let i = 0; i < 4; i++) { const H = makeHuman(randomLook()); const x = rnd(-14, 14); H.root.position.set(OX + x, 0, OZ + rnd(3, 5)); H.root.rotation.y = PI + rnd(-.4, .4); H.root.visible = false; scene.add(H.root); R.wait.push({ H, x, st: { mode: 'loco', spd: 0, ph: 0, phone: Math.random() < .4 } }); }
    metroRumble(true);
    const P = (x, y, z) => [OX + x, y, OZ + z], T1 = 6.5, T2 = Math.max(4, R.T * .5), T3 = Math.max(3, total - T1 - T2 - 3.4);
    const shake = () => { cam.position.y += R.sway * 6; cam.rotation.z += R.sway * .6; };
    cutscene([
      { abs: true, dur: T1, fov: 64, from: P(-9.3, 1.72, -.55), to: P(-8.5, 1.68, -.35), look: P(6, 1.15, .25), lookTo: P(6, 1.1, .1), update: dt => { metroTick(dt); shake(); } },
      { abs: true, dur: T2, fov: 58, from: P(-2.7, 1.2, -.95), to: P(-.9, 1.18, -.95), look: P(-2.3, 1.2, 2.2), lookTo: P(-.4, 1.15, 2.2), update: dt => { metroTick(dt); shake(); } },
      { abs: true, dur: T3, fov: 62, from: P(-4.5, 1.75, .55), to: P(-3.8, 1.7, .4), look: P(2.5, 1.0, 1.4), lookTo: P(2.5, 1.0, 1.6), update: dt => { metroTick(dt); shake(); } },
      { abs: true, dur: 3.4, fov: 60, from: P(-1.4, 1.62, -.75), to: P(-.4, 1.62, .25), look: P(.1, 1.35, 4.5), lookTo: P(.2, 1.4, 5.5), update: (dt, t) => { metroTick(dt); if (t > 2.6 && !R.ev.fade) { R.ev.fade = 1; UI.fade(.5, () => metroEnd(false)); } } },
    ], () => { if (R.on) UI.fade(.25, () => metroEnd(true)); });
  });
}
function metroEnd(skipped) {
  const R = METRO_RIDE, M = METRO_SET; if (!R.on) return; R.on = false;
  if (G.cut) { const C = G.cut; G.cut = null; UI.letterbox(false); }
  if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) { }
  metroRumble(false);
  for (const p of [...R.pax, ...R.wait]) disposeHuman(p.H); if (R.me) disposeHuman(R.me);
  R.pax = []; R.wait = []; R.me = null;
  M.root.visible = false; M.lights.forEach(l => l.intensity = 0); SKY.interior = false; cam.rotation.z = 0;
  const d = R.done; R.done = null; d && d();
}
