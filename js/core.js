// =====================================================================
//  GRAND THEFT AUTO: MADRID STORIES — core.js
//  Utilidades, renderer, escena, ajustes, geometría combinada
// =====================================================================
'use strict';
THREE.ColorManagement.legacyMode = false;

const PI = Math.PI, TAU = PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = n => Math.random() * n | 0;
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[ri(a.length)];
const $ = id => document.getElementById(id);
const ad = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const fw = h => [Math.sin(h), Math.cos(h)];
const hyp = Math.hypot;
const smooth = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (k, dt) => 1 - Math.exp(-k * dt);

// RNG con semilla (el mapa siempre es el mismo)
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let SR = mulberry(20261127);
const srnd = (a, b) => a + SR() * (b - a), sri = n => SR() * n | 0, spick = a => a[SR() * a.length | 0];
function hash2(x, z) { let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// Coordenadas reales: origen en la Puerta del Sol (km 0). x = este, z = -norte (metros)
const LAT0 = 40.4169, LON0 = -3.7035, MLAT = 111320, MLON = 84830;
const LL = (lat, lon) => [(lon - LON0) * MLON, -(lat - LAT0) * MLAT];

// ---------------- almacenamiento seguro ----------------
// Varios respaldos por si el navegador bloquea localStorage (visores, iframes,
// modo incógnito, Chromebook con cookies bloqueadas…):
// localStorage → IndexedDB → window.name (dura mientras la pestaña siga abierta) → memoria
const store = {
  mem: {}, mode: 'mem', db: null,
  init() {
    try { const t = '__ms_t'; localStorage.setItem(t, '1'); localStorage.removeItem(t); this.mode = 'local'; } catch (e) { }
    try { if (typeof window.name === 'string' && window.name.startsWith('MSSAVE:')) Object.assign(this.mem, JSON.parse(window.name.slice(7))); } catch (e) { }
    if (this.mode !== 'local') { this.mode = Object.keys(this.mem).length ? 'tab' : 'mem'; this.idbOpen(); }
  },
  idbOpen() {
    try { const r = indexedDB.open('madrid_stories', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { this.db = r.result; this.mode = 'idb'; try { const q = this.db.transaction('kv').objectStore('kv').openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return; if (!(c.key in this.mem)) this.mem[c.key] = c.value; c.continue(); }; } catch (e) { } }; r.onerror = () => { }; } catch (e) { }
  },
  mirror() { try { const o = {}; for (const k in this.mem) if (k.startsWith('ms_')) o[k] = this.mem[k]; window.name = 'MSSAVE:' + JSON.stringify(o); } catch (e) { } },
  get(k, d) { if (this.mode === 'local') { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { } } const v = this.mem[k]; return v == null ? d : JSON.parse(v); },
  set(k, v) { const j = JSON.stringify(v); this.mem[k] = j;
    if (this.mode === 'local') { try { localStorage.setItem(k, j); return true; } catch (e) { this.mode = 'mem'; this.idbOpen(); } }
    if (this.db) try { this.db.transaction('kv', 'readwrite').objectStore('kv').put(j, k); } catch (e) { }
    this.mirror(); return true; },
  del(k) { delete this.mem[k]; if (this.mode === 'local') try { localStorage.removeItem(k); } catch (e) { } if (this.db) try { this.db.transaction('kv', 'readwrite').objectStore('kv').delete(k); } catch (e) { } this.mirror(); },
  persistent() { return this.mode === 'local' || this.mode === 'idb'; }
};
store.init();

// ---------------- ajustes ----------------
const CFG_DEF = { quality: 2, shadows: 1, draw: 1700, sens: 1, fov: 72, invY: 0, vol: .8, sfx: 1, music: .5, dayLen: 30, peds: 1, traffic: 1, fps: 0, post: 1, dynres: 0, subs: 1, bob: 1, mph: 0, touch: 0, touchSize: 1, touchAlpha: .75, real: 0, voices: 1, fiesta: 0, metroRide: 1, cb: 0, cine: 1, ssao: 1 };
const CFG = Object.assign({}, CFG_DEF, store.get('ms_cfg', {}));
// Chromebook (o equipo modesto): se detecta la primera vez y se activa el modo ligero
const IS_CROS = /CrOS/.test(navigator.userAgent) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 && /Chrome/.test(navigator.userAgent) && !/Mobile/.test(navigator.userAgent) && (navigator.deviceMemory || 8) <= 4);
// (el modo Chromebook ya no se activa solo: se elige en Ajustes → Gráficos)
function saveCfg() { store.set('ms_cfg', CFG); }
const QUAL = [
  { pr: 1, sh: 1024, lamps: 1, name: 'Baja' },
  { pr: 1.1, sh: 2048, lamps: 3, name: 'Media' },
  { pr: 1.5, sh: 4096, lamps: 5, name: 'Alta' },
  { pr: 2, sh: 4096, lamps: 8, name: 'Ultra' }];

// ---------------- renderer ----------------
const ren = new THREE.WebGLRenderer({ antialias: !CFG.cb, powerPreference: 'high-performance' });
ren.outputEncoding = THREE.sRGBEncoding;
ren.toneMapping = THREE.ACESFilmicToneMapping;
ren.toneMappingExposure = 1.0;
ren.shadowMap.enabled = true;
ren.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(ren.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(70, 1, .08, 5000);
scene.add(cam);
scene.fog = new THREE.FogExp2(0xbfd1e5, 1.3 / 1700);
function applyQuality() {
  if (CFG.cb && CFG.quality > 1) CFG.quality = 1;
  const q = CFG.cb ? { pr: 1, sh: 1024, lamps: 1, name: 'Chromebook' } : QUAL[CFG.quality];
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, q.pr));
  ren.shadowMap.enabled = !!CFG.shadows;
  if (typeof sun !== 'undefined') {
    sun.castShadow = !!CFG.shadows;
    if (sun.shadow.mapSize.x !== q.sh) { sun.shadow.mapSize.set(q.sh, q.sh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  }
  resize();
}
function resize() { ren.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
resize();

// ---------------- texturas de canvas ----------------
function canvasTex(w, h, fn, rep, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (rep) t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8;
  if (srgb) t.encoding = THREE.sRGBEncoding;
  return t;
}
// mapa de normales a partir de un canvas de alturas (gris): da relieve real a baldosas, asfalto…
function nrmTex(hc, k = 2) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), out = g.createImageData(w, h), o = out.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * k, dy = (H(x, y - 1) - H(x, y + 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    o[i] = (dx / l * .5 + .5) * 255; o[i + 1] = (-dy / l * .5 + .5) * 255; o[i + 2] = (1 / l * .5 + .5) * 255; o[i + 3] = 255; }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
// colores de fachada puros («red», «yellow»…) → tonos de pintura de fachada reales
const _mcC = new THREE.Color(), _mcH = {};
function muteCol(hx) { _mcC.setHex(hx).getHSL(_mcH); _mcC.setHSL(_mcH.h, Math.min(_mcH.s, .3) * (_mcH.l > .8 ? .65 : 1), cl(_mcH.l, .3, .86)); return _mcC.getHex(); }
function noiseFill(g, w, h, base, amp, n, sz = 2) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const v = Math.random() * amp * 2 - amp; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(Math.random() * w, Math.random() * h, sz, sz); }
}
function textTex(txt, opt = {}) {
  const w = opt.w || 512, h = opt.h || 128;
  return canvasTex(w, h, (g) => {
    if (opt.bg) { g.fillStyle = opt.bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
    if (opt.draw) opt.draw(g, w, h);
    g.fillStyle = opt.col || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${opt.weight || 900} ${opt.size || 80}px ${opt.font || 'Arial, Helvetica, sans-serif'}`;
    if (opt.glow) { g.shadowColor = opt.glow; g.shadowBlur = 18; }
    g.fillText(txt, w / 2, h / 2 + (opt.dy || 0));
  });
}

// ---------------- geometrías combinadas (un draw call por pieza) ----------------
const _cc = new THREE.Color();
function mergeGeo(list) {
  let n = 0;
  const gs = list.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.g.clone(); g.applyMatrix4(p.m); n += g.attributes.position.count; return g; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  gs.forEach((g, i) => {
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    pos.set(P.array, o * 3); if (N) nor.set(N.array, o * 3); if (U) uv.set(U.array, o * 2);
    _cc.set(list[i].c == null ? 0xffffff : list[i].c);
    for (let k = 0; k < P.count; k++) { const q = (o + k) * 3; col[q] = _cc.r; col[q + 1] = _cc.g; col[q + 2] = _cc.b; }
    o += P.count; g.dispose();
  });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  G.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  G.setAttribute('color', new THREE.BufferAttribute(col, 3));
  G.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  G.computeBoundingSphere();
  return G;
}
const _ve = new THREE.Vector3(), _qe = new THREE.Quaternion(), _eu = new THREE.Euler(), _sc = new THREE.Vector3();
function mtx(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  return new THREE.Matrix4().compose(_ve.set(x, y, z), _qe.setFromEuler(_eu.set(rx, ry, rz)), _sc.set(sx, sy, sz));
}
// constructor de geometría: GB().add(geo,color,x,y,z,rx,ry,rz,sx,sy,sz)
class GB {
  constructor() { this.L = []; }
  add(g, c, x, y, z, rx, ry, rz, sx, sy, sz) { this.L.push({ g, c, m: mtx(x, y, z, rx, ry, rz, sx, sy, sz) }); return this; }
  addM(g, c, m) { this.L.push({ g, c, m }); return this; }
  get empty() { return !this.L.length; }
  build() { return mergeGeo(this.L); }
}
// multimaterial: MB.k('paint').add(...)
class MB {
  constructor() { this.K = {}; }
  k(key) { return this.K[key] || (this.K[key] = new GB()); }
  meshes(mats, parent, shadow = true) {
    const out = {};
    for (const key in this.K) {
      if (this.K[key].empty) continue;
      const m = new THREE.Mesh(this.K[key].build(), mats[key]);
      m.castShadow = shadow; m.receiveShadow = true;
      parent.add(m); out[key] = m;
    }
    return out;
  }
}
// geometrías base
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  boxB: new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0),
  sph: new THREE.SphereGeometry(1, 16, 12),
  sphL: new THREE.SphereGeometry(1, 10, 8),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 16),
  cylL: new THREE.CylinderGeometry(1, 1, 1, 8),
  cylX: new THREE.CylinderGeometry(1, 1, 1, 18).rotateZ(PI / 2),
  cone: new THREE.ConeGeometry(1, 1, 12),
  plane: new THREE.PlaneGeometry(1, 1),
  torus: new THREE.TorusGeometry(1, .08, 8, 24),
};
function lathe(prof, seg = 12) { return new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), seg); }
// extremidad redondeada (de y=0 hacia y=-len), perfil de abajo a arriba
function limbGeo(r1, r2, len, bul = 0, seg = 10) {
  const P = [];
  P.push([1e-4, -len - r2 * .7]);
  for (let i = 1; i <= 3; i++) { const a = i / 3 * PI / 2; P.push([Math.sin(a) * r2, -len - r2 * .7 * Math.cos(a)]); }
  const n = 7;
  for (let i = 1; i < n; i++) { const t = i / n; P.push([lerp(r2, r1, t) + Math.sin(t * PI) * bul, -len + len * t]); }
  for (let i = 0; i <= 3; i++) { const a = i / 3 * PI / 2; P.push([Math.cos(a) * r1, r1 * .7 * Math.sin(a)]); }
  P.push([1e-4, r1 * .7]);
  return lathe(P, seg);
}
const MATS = {};
function stdMat(c, r = .8, m = 0, extra) { const k = c + '|' + r + '|' + m + (extra ? JSON.stringify(extra) : ''); return MATS[k] || (MATS[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, extra || {}))); }
const VCMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0 });
const VCMAT_M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .5 });

// glow sprite
const GLOWTEX = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, null, false);
GLOWTEX.wrapS = GLOWTEX.wrapT = THREE.ClampToEdgeWrapping;

// estado global del juego
const G = {
  state: 'boot', mode: 'story', T: 0, hour: 9.5, paused: false, inside: null, cut: null,
  wanted: 0, wl: 0, lastCrime: -99, lastSeen: -99, unlocked: false, slot: 1, playTime: 0,
};
const keys = {};
const GY = (x, z) => G.inside || typeof hAt !== 'function' ? 0 : hAt(x, z); // cota del terreno
