// =====================================================================
//  weather.js — tiempo atmosférico dinámico: despejado, nubes, niebla,
//  lluvia y tormenta con rayos (relámpago, trueno con retardo real,
//  impactos que dañan), asfalto mojado, menos agarre y sonido de lluvia
// =====================================================================
const WX_TYPES = {
  clear: { n: 'Despejado', ic: '☀️', cloud: .25, ovc: 0, rain: 0, fog: 0, w: 5 },
  cloudy: { n: 'Nublado', ic: '⛅', cloud: .7, ovc: .45, rain: 0, fog: .1, w: 3 },
  fog: { n: 'Niebla', ic: '🌫️', cloud: .6, ovc: .6, rain: 0, fog: 1, w: 1 },
  rain: { n: 'Lluvia', ic: '🌧️', cloud: .9, ovc: .75, rain: .6, fog: .3, w: 2 },
  storm: { n: 'Tormenta', ic: '⛈️', cloud: 1, ovc: .92, rain: 1, fog: .4, storm: 1, w: 1.2 },
};
const WX = { cur: 'clear', next: 0, cloud: .25, ovc: 0, rain: 0, fog: 0, wet: 0, storm: 0, flash: 0, boltT: 8, bolts: [], rainMesh: null, N: 3200, snd: null };

function weatherInit() {
  const N = WX.N, pos = new Float32Array(N * 6), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  WX.drops = new Float32Array(N * 3); for (let i = 0; i < N; i++) { WX.drops[i * 3] = rnd(-30, 30); WX.drops[i * 3 + 1] = rnd(-4, 22); WX.drops[i * 3 + 2] = rnd(-30, 30); }
  const m = new THREE.LineBasicMaterial({ color: 0xaab4c0, transparent: true, opacity: 0, depthWrite: false });
  WX.rainMesh = new THREE.LineSegments(g, m); WX.rainMesh.frustumCulled = false; WX.rainMesh.renderOrder = 4; scene.add(WX.rainMesh);
  // rayo: geometría quebrada regenerada en cada descarga
  const bm = new THREE.LineBasicMaterial({ color: 0xe8f0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  WX.boltMesh = new THREE.LineSegments(new THREE.BufferGeometry(), bm); WX.boltMesh.frustumCulled = false; scene.add(WX.boltMesh);
  WX.boltLight = new THREE.PointLight(0xcfe0ff, 0, 600, 1.5); scene.add(WX.boltLight);
  WX.next = rnd(150, 300);
  // materiales que se mojan
  WX.wetMats = ['asph', 'walk', 'granite'].map(k => MAT[k]).filter(Boolean).map(m => ({ m, r: m.roughness, c: m.color.clone() }));
}
function setWeather(k, instant) {
  if (!WX_TYPES[k]) return; WX.cur = k; WX.next = rnd(180, 420);
  if (instant) { const T = WX_TYPES[k]; WX.cloud = T.cloud; WX.ovc = T.ovc; WX.rain = T.rain; WX.fog = T.fog; WX.wet = T.rain ? 1 : 0; }
  if (G.state === 'play' && !instant) UI.toast(WX_TYPES[k].ic + ' ' + WX_TYPES[k].n);
}
function pickWeather() {
  const ks = Object.keys(WX_TYPES).filter(k => k !== WX.cur); let tot = 0; for (const k of ks) tot += WX_TYPES[k].w;
  let r = Math.random() * tot; for (const k of ks) { r -= WX_TYPES[k].w; if (r <= 0) return k; } return 'clear';
}
function rainSoundInit() {
  if (WX.snd || !AU.ctx) return; const c = AU.ctx;
  const s = c.createBufferSource(); s.buffer = AU.noiseBuf; s.loop = true;
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900; const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 6000;
  WX.snd = c.createGain(); WX.snd.gain.value = 0; s.connect(f); f.connect(f2); f2.connect(WX.snd); WX.snd.connect(AU.sfx); s.start();
}
function thunder(dist) {
  if (!AU.ctx) return; const a = cl(1 - dist / 3000, .15, 1), d = dist / 343;
  setTimeout(() => { AU.noise(2.8, .7 * a, dist < 300 ? 900 : 260, 'lowpass', 1); AU.tone(45, 2.4, .5 * a, 'sine', 0, .6); if (dist < 300) AU.noise(.25, .6 * a, 3000, 'highpass'); }, d * 1000);
}
function lightningStrike() {
  const P = player.veh || player;
  let x, z, close = Math.random() < .1;
  if (close) { const a = rnd(0, TAU), r = rnd(6, 30); x = P.x + Math.cos(a) * r; z = P.z + Math.sin(a) * r; }
  else { const a = rnd(0, TAU), r = rnd(80, 900); x = P.x + Math.cos(a) * r; z = P.z + Math.sin(a) * r; }
  // los rayos buscan lo más alto: torres cercanas
  const top = Math.max(0, bTop(x, z)), gy = hAt(x, z), y0 = gy + top;
  const pts = []; let px = x + rnd(-60, 60), py = y0 + 420, pz = z + rnd(-60, 60);
  const seg = 18; for (let i = 1; i <= seg; i++) { const t = i / seg, nx = lerp(px, x, 1 / (seg - i + 1)) + (i < seg ? rnd(-14, 14) : 0), nz = lerp(pz, z, 1 / (seg - i + 1)) + (i < seg ? rnd(-14, 14) : 0), ny = lerp(y0 + 420, y0, t);
    pts.push(new THREE.Vector3(px, py, pz), new THREE.Vector3(nx, ny, nz));
    if (Math.random() < .3 && i < seg - 2) { let bx = nx, by = ny, bz = nz; for (let j = 0; j < 4; j++) { const qx = bx + rnd(-25, 25), qy = by - rnd(10, 30), qz = bz + rnd(-25, 25); pts.push(new THREE.Vector3(bx, by, bz), new THREE.Vector3(qx, qy, qz)); bx = qx; by = qy; bz = qz; } }
    px = nx; py = ny; pz = nz; }
  WX.boltMesh.geometry.dispose(); WX.boltMesh.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  WX.boltMesh.material.opacity = 1; WX.boltT2 = .35; WX.flash = 1;
  WX.boltLight.position.set(x, y0 + 30, z); WX.boltLight.intensity = 60;
  const dist = hyp(x - (player.veh || player).x, z - (player.veh || player).z); thunder(dist);
  // impacto
  if (dist < 120) { for (let i = 0; i < 30; i++) PFXA.emit(x, y0 + .3, z, rnd(-6, 6), rnd(1, 8), rnd(-6, 6), rnd(.2, .6), .3, .05, .8, .9, 1, 1, 9.8, .5); FX.smoke(x, y0 + .5, z, .2, 1.5); FX.decal(x, y0 + .05, z, 0, 1, 0); }
  if (top < 1) {
    for (const n of PEDS) { if (n.dead) continue; const d = hyp(n.x - x, n.z - z); if (d < 5) hurtNPC(n, 200, null, (n.x - x) / (d + .1), (n.z - z) / (d + .1), false, false, 1); else if (d < 40 && n.role === 'civ') panicNPC(n, x, z); }
    for (const v of VEHS) if (hyp(v.x - x, v.z - z) < 5) { vehDamage(v, 350); v.eng = false; }
    if (!player.dead && !player.veh && hyp(player.x - x, player.z - z) < 5) { hurtPlayer(45, null, true); notify('⚡ ¡Te ha caído un rayo cerca!'); }
    if (dist < 10) FX.shake = 1.2;
  }
}
function weatherUpdate(dt) {
  if (!WX.rainMesh) return;
  if (G.state === 'play' && !G.cut) { WX.next -= dt; if (WX.next <= 0) setWeather(pickWeather()); }
  const T = WX_TYPES[WX.cur], k = Math.min(1, dt * .05);
  WX.cloud += (T.cloud - WX.cloud) * k; WX.ovc += (T.ovc - WX.ovc) * k; WX.rain += (T.rain - WX.rain) * Math.min(1, dt * .08); WX.fog += (T.fog - WX.fog) * k;
  WX.wet = cl(WX.wet + (WX.rain > .1 ? dt * .02 : -dt * .004), 0, 1);
  WX.storm = T.storm && WX.rain > .6 ? 1 : 0;
  SKYU.cloud.value = WX.cloud; SKYU.ovc.value = WX.ovc; SKYU.flash.value = WX.flash;
  const inside = !!G.inside;
  // lluvia alrededor de la cámara
  const r = inside ? 0 : WX.rain, mesh = WX.rainMesh; mesh.visible = r > .02;
  if (mesh.visible) {
    const N = WX.N, n = Math.floor(N * r), D = WX.drops, P = mesh.geometry.attributes.position.array, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
    const wx = 2.5 * WX.storm, fall = 22 * dt, len = .9;
    for (let i = 0; i < n; i++) { const q = i * 3; D[q + 1] -= fall; D[q] += wx * dt;
      if (D[q + 1] < -6) { D[q + 1] += 28; D[q] = rnd(-30, 30); D[q + 2] = rnd(-30, 30); }
      if (D[q] > 30) D[q] -= 60;
      const o = i * 6, x = cx + D[q], y = cy + D[q + 1], z = cz + D[q + 2];
      P[o] = x; P[o + 1] = y; P[o + 2] = z; P[o + 3] = x - wx * .05; P[o + 4] = y - len; P[o + 5] = z; }
    mesh.geometry.setDrawRange(0, n * 2); mesh.geometry.attributes.position.needsUpdate = true;
    mesh.material.opacity = .28 + SKY.day * .12;
    mesh.material.color.setRGB(.55 + SKY.day * .2, .6 + SKY.day * .2, .68 + SKY.day * .2);
    // salpicaduras en el suelo
    const sp = Math.floor(r * 40 * dt * 60 / 10);
    for (let i = 0; i < sp; i++) { const x = cx + rnd(-14, 14), z = cz + rnd(-14, 14); PFX.emit(x, hAt(x, z) + .05, z, 0, rnd(.6, 1.2), 0, .18, .06, .14, .75, .8, .85, .5, 9.8, 0); }
  }
  // asfalto mojado: más oscuro y reflectante
  for (const W of WX.wetMats) { W.m.roughness = lerp(W.r, .22, WX.wet * .85); W.m.color.copy(W.c).multiplyScalar(1 - WX.wet * .35); W.m.envMapIntensity = .3 + WX.wet * 1.3; }
  // rayos
  if (WX.storm && !inside) { WX.boltT -= dt; if (WX.boltT <= 0) { WX.boltT = rnd(4, 16); lightningStrike(); if (Math.random() < .3) setTimeout(() => { WX.flash = Math.max(WX.flash, .7); }, 120); } }
  if (WX.boltT2 > 0) { WX.boltT2 -= dt; WX.boltMesh.material.opacity = WX.boltT2 > 0 ? (Math.random() < .7 ? 1 : .3) * WX.boltT2 / .35 : 0; }
  WX.flash *= Math.exp(-dt * 7); WX.boltLight.intensity *= Math.exp(-dt * 10);
  // sonido
  rainSoundInit(); if (WX.snd) WX.snd.gain.setTargetAtTime(inside ? r * 0 + WX.rain * .03 : WX.rain * .16, AU.ctx.currentTime, .3);
}
// modificadores para el resto del juego
function wxLight() { return 1 - WX.ovc * .72; }
function wxGrip() { return 1 - WX.wet * .28; }
