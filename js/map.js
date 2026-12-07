// =====================================================================
//  map.js — generación del mapa de Madrid: máscara de usos del suelo,
//  grafo de calles (cruces, glorietas, semáforos), edificios, aceras,
//  bordillos, marcas viales, árboles, farolas y terreno.
// =====================================================================
const MAP = { x0: -5500, x1: 8900, z0: -7400, z1: 2800, R: 4 };
MAP.W = Math.ceil((MAP.x1 - MAP.x0) / MAP.R); MAP.H = Math.ceil((MAP.z1 - MAP.z0) / MAP.R);
const MK = new Uint8Array(MAP.W * MAP.H);
const M_FREE = 0, M_ROAD = 1, M_WALK = 2, M_PARK = 3, M_WATER = 4, M_PLAZA = 5, M_BLD = 6, M_RES = 7, M_AIR = 8, M_FIELD = 9, M_BUF = 10, M_PATH = 11;
function mIdx(x, z) { const i = ((x - MAP.x0) / MAP.R) | 0, j = ((z - MAP.z0) / MAP.R) | 0; return (i < 0 || j < 0 || i >= MAP.W || j >= MAP.H) ? -1 : j * MAP.W + i; }
function mGet(x, z) { const k = mIdx(x, z); return k < 0 ? M_FIELD : MK[k]; }
function mSet(x, z, v) { const k = mIdx(x, z); if (k >= 0) MK[k] = v; }
function fillCapsule(ax, az, bx, bz, r, code, cond) {
  const R = MAP.R, i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - MAP.x0) / R)), i1 = Math.min(MAP.W - 1, Math.ceil((Math.max(ax, bx) + r - MAP.x0) / R));
  const j0 = Math.max(0, Math.floor((Math.min(az, bz) - r - MAP.z0) / R)), j1 = Math.min(MAP.H - 1, Math.ceil((Math.max(az, bz) + r - MAP.z0) / R));
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1e-9, r2 = r * r;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = MAP.x0 + (i + .5) * R, z = MAP.z0 + (j + .5) * R;
    let t = ((x - ax) * dx + (z - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + dx * t - x, ez = az + dz * t - z;
    if (ex * ex + ez * ez <= r2) { const k = j * MAP.W + i; if (!cond || cond(MK[k])) MK[k] = code; }
  }
}
function pip(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (((a[1] > z) !== (b[1] > z)) && (x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; }
function fillPoly(P, code, cond) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  const R = MAP.R;
  for (let j = Math.max(0, Math.floor((z0 - MAP.z0) / R)); j <= Math.min(MAP.H - 1, Math.ceil((z1 - MAP.z0) / R)); j++)
    for (let i = Math.max(0, Math.floor((x0 - MAP.x0) / R)); i <= Math.min(MAP.W - 1, Math.ceil((x1 - MAP.x0) / R)); i++) {
      const x = MAP.x0 + (i + .5) * R, z = MAP.z0 + (j + .5) * R;
      if (pip(x, z, P)) { const k = j * MAP.W + i; if (!cond || cond(MK[k])) MK[k] = code; }
    }
}
function fillRect(cx, cz, w, d, rot, code, cond) { const c = Math.cos(rot), s = Math.sin(rot), hw = w / 2, hd = d / 2; const P = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([a, b]) => [cx + a * c + b * s, cz - a * s + b * c]); fillPoly(P, code, cond); }
// ¿punto de acera sin ninguna calzada a menos de r metros? (para no plantar mobiliario en la carretera)
function sideOk(x, z, r = .5) {
  if (mGet(x, z) !== M_WALK) return false;
  for (let k = 0; k < 8; k++) { const a = k * PI / 4; if (mGet(x + Math.cos(a) * r, z + Math.sin(a) * r) === M_ROAD) return false; }
  return true;
}
function rectFree(cx, cz, w, d, rot, ok, inset = 2.2) {
  const c = Math.cos(rot), s = Math.sin(rot); w = Math.max(1, w - inset * 2); d = Math.max(1, d - inset * 2);
  for (let a = -.5; a <= .5; a += .25) for (let b = -.5; b <= .5; b += .25) { const lx = a * w, lz = b * d; const v = mGet(cx + lx * c + lz * s, cz - lx * s + lz * c); if (!ok(v)) return false; }
  // pasada fina: ni un metro de calzada debajo del edificio (las calles estrechas se colaban entre muestras)
  const W2 = w / 2 + inset - .5, D2 = d / 2 + inset - .5, nx = Math.ceil(W2 * 2 / 1.5), nz = Math.ceil(D2 * 2 / 1.5);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const lx = -W2 + i * W2 * 2 / nx, lz = -D2 + j * D2 * 2 / nz; if (mGet(cx + lx * c + lz * s, cz - lx * s + lz * c) === M_ROAD) return false; }
  return true;
}

// =====================================================================
//  EDIFICIOS — colisión (OBB) + hash espacial
// =====================================================================
// =====================================================================
//  TERRENO — relieve real de Madrid (cotas interpoladas, en metros
//  respecto a Barajas ≈ 610 m). El río va encajado al fondo del valle.
// =====================================================================
const TER = { S: 20, W: 0, H: 0, h: null, ready: false };
function hAt(x, z) {
  if (!TER.ready) return 0;
  const fx = (x - MAP.x0) / TER.S, fz = (z - MAP.z0) / TER.S;
  if (fx < 0 || fz < 0 || fx >= TER.W - 1 || fz >= TER.H - 1) return 0;
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, W = TER.W, h = TER.h, k = j * W + i;
  // misma triangulación que la malla del terreno (PlaneGeometry: diagonal de (i,j+1) a (i+1,j)); con bilineal el suelo
  // visible y el físico no coincidían (hasta metros en laderas) → tierra que tapaba calles y se podía atravesar
  if (u + v <= 1) return h[k] + (h[k + 1] - h[k]) * u + (h[k + W] - h[k]) * v;
  return h[k + W + 1] + (h[k + W] - h[k + W + 1]) * (1 - u) + (h[k + 1] - h[k + W + 1]) * (1 - v);
}
function slopeAt(x, z, hx, hz, d = 2) { return (hAt(x + hx * d, z + hz * d) - hAt(x - hx * d, z - hz * d)) / (2 * d); }
function buildTerrain() {
  const S = TER.S, W = TER.W = Math.ceil((MAP.x1 - MAP.x0) / S) + 1, H = TER.H = Math.ceil((MAP.z1 - MAP.z0) / S) + 1;
  const pts = ELEV.map(([la, lo, e]) => { const [x, z] = LL(la, lo); return [x, z, e - 610]; });
  pts.push([3800, -2950, 80], [4500, -3450, 62], [5300, -4000, 40], [6000, -4500, 15]);
  const h = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = MAP.x0 + i * S, z = MAP.z0 + j * S; let sw = 0, sv = 0;
    for (const p of pts) { const d2 = (p[0] - x) ** 2 + (p[1] - z) ** 2 + 90000; const w = 1 / (d2 * d2); sw += w; sv += w * p[2]; }
    h[j * W + i] = sv / sw;
  }
  // suavizado (caja 5x5, 3 pasadas)
  const tmp = new Float32Array(W * H);
  for (let pass = 0; pass < 3; pass++) {
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let s = 0, n = 0; for (let a = -2; a <= 2; a++) { const ii = i + a; if (ii < 0 || ii >= W) continue; s += h[j * W + ii]; n++; } tmp[j * W + i] = s / n; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let s = 0, n = 0; for (let a = -2; a <= 2; a++) { const jj = j + a; if (jj < 0 || jj >= H) continue; s += tmp[jj * W + i]; n++; } h[j * W + i] = s / n; }
  }
  // valle del Manzanares: la ribera (Madrid Río) baja hasta el nivel del agua
  const RV = riverPts();
  const rlev = RV.map((p, i) => 588 - 610 + 10 * (1 - i / (RV.length - 1)));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = MAP.x0 + i * S, z = MAP.z0 + j * S; let bd = 1e9, lv = 0;
    for (let k = 0; k < RV.length - 1; k++) { const a = RV[k], b = RV[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; const t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1), d = hyp(a[0] + dx * t - x, a[1] + dz * t - z); if (d < bd) { bd = d; lv = lerp(rlev[k], rlev[k + 1], t) + 2; } }
    const k = j * W + i, f = 1 - smooth(60, 260, bd);
    if (f > 0) h[k] = lerp(h[k], lv, f);
  }
  // El Retiro: lomas suaves (sube hacia el este como el real) en vez de una mesa plana
  { const RP = PARKS.find(p => p[0] === 'El Retiro'); if (RP) { const P = RP[1].map(q => LL(q[0], q[1]));
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    const dEdge = (x, z) => { let d = 1e9; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); d = Math.min(d, hyp(a[0] + dx * t - x, a[1] + dz * t - z)); } return d; };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = MAP.x0 + i * S, z = MAP.z0 + j * S; if (x < x0 || x > x1 || z < z0 || z > z1 || !pip(x, z, P)) continue;
      const f = smooth(20, 110, dEdge(x, z)), u = (x - x0) / (x1 - x0);
      h[j * W + i] += f * (2.6 * Math.sin(x / 83 + 1.3) * Math.cos(z / 97 - .4) + 1.4 * Math.sin((x + z) / 47) * Math.sin((x - z) / 61) + 4.5 * (u - .4)); } } }
  { const [px, pz] = LL(PRISON.lat, PRISON.lon), lv = hAtRaw(h, W, px, pz); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = MAP.x0 + i * S, z = MAP.z0 + j * S, e = Math.max(Math.abs(x - px) / (PRISON.W / 2 + 60), Math.abs(z - pz) / (PRISON.D / 2 + 60)); if (e < 1.8) h[j * W + i] = lerp(lv, h[j * W + i], smooth(1, 1.8, e)); } }
  // lagos planos, aeropuerto llano y bordes del mapa a 0
  for (const [n, la, lo, w, d] of LAKES) { const [lx, lz] = LL(la, lo), lv = hAtRaw(h, W, lx, lz); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = MAP.x0 + i * S, z = MAP.z0 + j * S, e = hyp((x - lx) / (w / 2 + 40), (z - lz) / (d / 2 + 40)); if (e < 1.6) h[j * W + i] = lerp(lv, h[j * W + i], smooth(1, 1.6, e)); } }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = MAP.x0 + i * S, z = MAP.z0 + j * S, k = j * W + i;
    const da = Math.max(AIRPORT.x0 - 250 - x, x - AIRPORT.x1 - 250, AIRPORT.z0 - 250 - z, z - AIRPORT.z1 - 250);
    h[k] *= smooth(0, 500, da);
    const de = Math.min(x - MAP.x0, MAP.x1 - x, z - MAP.z0, MAP.z1 - z); h[k] *= smooth(0, 600, de);
  }
  TER.h = h; TER.ready = true;
}
function hAtRaw(h, W, x, z) { const i = Math.round((x - MAP.x0) / TER.S), j = Math.round((z - MAP.z0) / TER.S); return h[j * W + i] || 0; }
// base de una huella (mínimo del terreno en sus esquinas)
function footBase(x, z, w, d, rot) { const c = Math.cos(rot), s = Math.sin(rot); let m = hAt(x, z); for (const [a, b] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { const lx = a * w, lz = b * d; m = Math.min(m, hAt(x + lx * c + lz * s, z - lx * s + lz * c)); } return m; }
const BLD = { x: [], z: [], hw: [], hd: [], c: [], s: [], h: [], y0: [], n: 0, grid: new Map(), CS: 40, info: [] };
function bKey(i, j) { return i * 100003 + j; }
// y0 es relativo al terreno; se guarda en absoluto (base = punto más bajo de la huella)
function bAdd(x, z, w, d, rot, h, y0 = 0, info = null, baseAbs = null) {
  const id = BLD.n++, base = baseAbs != null ? baseAbs : footBase(x, z, w, d, rot) - .4;
  BLD.x.push(x); BLD.z.push(z); BLD.hw.push(w / 2); BLD.hd.push(d / 2); BLD.c.push(Math.cos(rot)); BLD.s.push(Math.sin(rot)); BLD.h.push(h + (baseAbs != null || y0 ? 0 : .4)); BLD.y0.push(base + y0); BLD.info.push(info);
  const r = Math.hypot(w, d) / 2 + 1, CS = BLD.CS;
  for (let i = Math.floor((x - r) / CS); i <= Math.floor((x + r) / CS); i++) for (let j = Math.floor((z - r) / CS); j <= Math.floor((z + r) / CS); j++) {
    const k = bKey(i, j); let a = BLD.grid.get(k); if (!a) BLD.grid.set(k, a = []); a.push(id);
  }
  return id;
}
// ¿punto (con radio) dentro de algún edificio por debajo de la altura y?
function bAt(x, z, r = 0, y = 0) {
  const a = BLD.grid.get(bKey(Math.floor(x / BLD.CS), Math.floor(z / BLD.CS))); if (!a) return -1;
  y += hAt(x, z); // y relativo → absoluto
  for (const id of a) {
    if (y > BLD.y0[id] + BLD.h[id] - .3 || y < BLD.y0[id] - 2.5) continue;
    const dx = x - BLD.x[id], dz = z - BLD.z[id], c = BLD.c[id], s = BLD.s[id];
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    if (Math.abs(lx) < BLD.hw[id] + r && Math.abs(lz) < BLD.hd[id] + r) return id;
  }
  return -1;
}
// empuja un círculo fuera del edificio; devuelve normal o null
const _bn = { x: 0, z: 0, pen: 0 };
function bPush(id, x, z, r) {
  const dx = x - BLD.x[id], dz = z - BLD.z[id], c = BLD.c[id], s = BLD.s[id];
  let lx = dx * c - dz * s, lz = dx * s + dz * c;
  const px = BLD.hw[id] + r - Math.abs(lx), pz = BLD.hd[id] + r - Math.abs(lz);
  if (px <= 0 || pz <= 0) return null;
  let nx = 0, nz = 0;
  if (px < pz) { nx = Math.sign(lx) || 1; _bn.pen = px; } else { nz = Math.sign(lz) || 1; _bn.pen = pz; }
  _bn.x = nx * c + nz * s; _bn.z = -nx * s + nz * c;
  return _bn;
}
// altura del techo bajo (x,z)
// altura del techo bajo (x,z), relativa al terreno
function bTop(x, z) {
  const a = BLD.grid.get(bKey(Math.floor(x / BLD.CS), Math.floor(z / BLD.CS))); if (!a) return 0;
  let t = -1e9;
  for (const id of a) { const dx = x - BLD.x[id], dz = z - BLD.z[id], c = BLD.c[id], s = BLD.s[id]; if (Math.abs(dx * c - dz * s) < BLD.hw[id] && Math.abs(dx * s + dz * c) < BLD.hd[id]) t = Math.max(t, BLD.y0[id] + BLD.h[id]); }
  return t < -1e8 ? 0 : Math.max(0, t - hAt(x, z));
}
// rayo contra edificios: devuelve t más cercano (o Infinity) + normal
const _rh = { t: Infinity, nx: 0, ny: 0, nz: 0, id: -1 };
function bRay(ox, oy, oz, dx, dy, dz, maxT) {
  _rh.t = Infinity; _rh.id = -1;
  const seen = new Set(), CS = BLD.CS, step = CS * .5;
  for (let t = 0; t <= maxT + step; t += step) {
    const x = ox + dx * t, z = oz + dz * t;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const arr = BLD.grid.get(bKey(Math.floor(x / CS) + a, Math.floor(z / CS) + b)); if (!arr) continue;
      for (const id of arr) {
        if (seen.has(id)) continue; seen.add(id);
        const c = BLD.c[id], s = BLD.s[id], rx = ox - BLD.x[id], rz = oz - BLD.z[id];
        const lox = rx * c - rz * s, loz = rx * s + rz * c, ldx = dx * c - dz * s, ldz = dx * s + dz * c;
        let t0 = 0, t1 = maxT, ax = 0;
        const sl = (o, d, mn, mx, axis) => { if (Math.abs(d) < 1e-9) return o >= mn && o <= mx; let a1 = (mn - o) / d, a2 = (mx - o) / d; if (a1 > a2) { const q = a1; a1 = a2; a2 = q; } if (a1 > t0) { t0 = a1; ax = axis * (d > 0 ? -1 : 1); } if (a2 < t1) t1 = a2; return t0 <= t1; };
        if (!sl(lox, ldx, -BLD.hw[id], BLD.hw[id], 1)) continue;
        if (!sl(loz, ldz, -BLD.hd[id], BLD.hd[id], 2)) continue;
        if (!sl(oy, dy, BLD.y0[id], BLD.y0[id] + BLD.h[id], 3)) continue;
        if (t0 < _rh.t && t0 > 0) {
          _rh.t = t0; _rh.id = id;
          if (Math.abs(ax) === 1) { _rh.nx = ax * c; _rh.nz = -ax * s; _rh.ny = 0; }
          else if (Math.abs(ax) === 2) { const q = ax / 2; _rh.nx = q * s; _rh.nz = q * c; _rh.ny = 0; }
          else { _rh.nx = 0; _rh.nz = 0; _rh.ny = ax / 3; }
        }
      }
    }
    if (_rh.t < t) break;
  }
  return _rh;
}
// obstáculos circulares (islas de glorieta, fuentes, monumentos)
const ROUND_OBS = [];
function roundHit(x, z, r) { for (const o of ROUND_OBS) { if (o.ring) continue; const d = hyp(x - o.x, z - o.z); if (d < o.r + r) return o; } return null; } // la plaza central de las glorietas se puede pisar (solo chocan fuentes y monumentos)
function islandH(x, z) { if (G.inside || !WORLD.rings) return 0; for (const c of WORLD.rings) { const dx = x - c.x, dz = z - c.z, R = c.r - 8; if (Math.abs(dx) < R && Math.abs(dz) < R && dx * dx + dz * dz < R * R) return .45; } return 0; } // altura del bordillo de la isla

// =====================================================================
//  GRAFO DE CALLES
// =====================================================================
const RG = { nodes: [], edges: [], egrid: new Map(), ECS: 100 };
const RT = { hw: { sw: 0, sp: 27, ln: 3 }, av: { sw: 6, sp: 15, ln: 0 }, st: { sw: 4, sp: 12, ln: 0 }, mn: { sw: 3, sp: 9, ln: 1 }, ring: { sw: 4, sp: 10, ln: 0 } };
function buildGraph(polys) {
  // 1) segmentos
  const segs = [];
  polys.forEach((p, pi) => { for (let i = 0; i < p.pts.length - 1; i++) { const a = p.pts[i], b = p.pts[i + 1]; if (hyp(a[0] - b[0], a[1] - b[1]) > .5) segs.push({ a, b, p: pi, ts: [0, 1] }); } });
  // 2) hash de segmentos
  const CS = 60, H = new Map();
  segs.forEach((s, i) => { for (let x = Math.floor(Math.min(s.a[0], s.b[0]) / CS); x <= Math.floor(Math.max(s.a[0], s.b[0]) / CS); x++) for (let z = Math.floor(Math.min(s.a[1], s.b[1]) / CS); z <= Math.floor(Math.max(s.a[1], s.b[1]) / CS); z++) { const k = x * 100003 + z; let a = H.get(k); if (!a) H.set(k, a = []); a.push(i); } });
  // 3) intersecciones
  const done = new Set();
  for (const arr of H.values()) for (let u = 0; u < arr.length; u++) for (let v = u + 1; v < arr.length; v++) {
    const i = arr[u], j = arr[v]; if (segs[i].p === segs[j].p && Math.abs(i - j) <= 1) continue;
    const key = i < j ? i * 1e6 + j : j * 1e6 + i; if (done.has(key)) continue; done.add(key);
    const A = segs[i], B = segs[j];
    const rx = A.b[0] - A.a[0], rz = A.b[1] - A.a[1], sx = B.b[0] - B.a[0], sz = B.b[1] - B.a[1];
    const den = rx * sz - rz * sx; if (Math.abs(den) < 1e-6) continue;
    const qx = B.a[0] - A.a[0], qz = B.a[1] - A.a[1];
    const t = (qx * sz - qz * sx) / den, w = (qx * rz - qz * rx) / den;
    if (t >= -1e-6 && t <= 1 + 1e-6 && w >= -1e-6 && w <= 1 + 1e-6) { A.ts.push(cl(t, 0, 1)); B.ts.push(cl(w, 0, 1)); }
  }
  // 4) nodos
  const NH = new Map(), NC = 6;
  const nodeAt = (x, z) => {
    const ix = Math.floor(x / NC), iz = Math.floor(z / NC);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = NH.get((ix + a) * 100003 + iz + b); if (L) for (const id of L) { const n = RG.nodes[id]; if (hyp(n.x - x, n.z - z) < 3.5) return id; } }
    const id = RG.nodes.length; RG.nodes.push({ id, x, z, e: [], r: 0, tl: null });
    const k = ix * 100003 + iz; let L = NH.get(k); if (!L) NH.set(k, L = []); L.push(id); return id;
  };
  const EM = new Map();
  for (const s of segs) {
    const ts = [...new Set(s.ts.map(t => Math.round(t * 1e5) / 1e5))].sort((a, b) => a - b);
    let prev = null;
    for (const t of ts) {
      const x = s.a[0] + (s.b[0] - s.a[0]) * t, z = s.a[1] + (s.b[1] - s.a[1]) * t, n = nodeAt(x, z);
      if (prev != null && prev !== n) {
        const k = prev < n ? prev + ',' + n : n + ',' + prev, P = polys[s.p];
        const ex = EM.get(k);
        if (!ex || ex.w < P.w) {
          if (ex) ex.dead = 1;
          const e = { id: RG.edges.length, a: prev, b: n, w: P.w, type: P.type, name: P.name, ow: P.ow ? 1 : 0, sw: RT[P.type].sw, sp: RT[P.type].sp };
          RG.edges.push(e); EM.set(k, e);
        }
      }
      prev = n;
    }
  }
  RG.edges = RG.edges.filter(e => !e.dead);
  // 5) limpiar tramos muertos cortos
  for (let pass = 0; pass < 3; pass++) {
    const deg = new Array(RG.nodes.length).fill(0);
    for (const e of RG.edges) { deg[e.a]++; deg[e.b]++; }
    RG.edges = RG.edges.filter(e => { const L = hyp(RG.nodes[e.a].x - RG.nodes[e.b].x, RG.nodes[e.a].z - RG.nodes[e.b].z); return !((deg[e.a] === 1 || deg[e.b] === 1) && L < 18 && e.type !== 'hw'); });
  }
  // reindexar
  RG.edges.forEach((e, i) => e.id = i);
  for (const n of RG.nodes) n.e = [];
  for (const e of RG.edges) {
    const A = RG.nodes[e.a], B = RG.nodes[e.b];
    e.len = hyp(B.x - A.x, B.z - A.z); e.ux = (B.x - A.x) / e.len; e.uz = (B.z - A.z) / e.len;
    e.lanes = e.type === 'hw' ? 3 : e.type === 'mn' ? 1 : Math.max(1, Math.min(4, Math.floor((e.w - 1) / 2 / 3.3)));
    if (e.ow) e.lanes = Math.max(1, Math.floor(e.w / 3.4));
    A.e.push(e.id); B.e.push(e.id);
  }
  for (const n of RG.nodes) {
    let r = 0; for (const id of n.e) r = Math.max(r, RG.edges[id].w / 2);
    n.r = n.e.length > 2 ? r + 1.5 : n.e.length === 2 ? Math.min(r, 3) : 0;
  }
  // hash de aristas
  for (const e of RG.edges) {
    const A = RG.nodes[e.a], B = RG.nodes[e.b], E = RG.ECS, S = new Set();
    for (let t = 0; t <= e.len; t += 25) { const x = A.x + e.ux * t, z = A.z + e.uz * t; S.add(Math.floor(x / E) * 100003 + Math.floor(z / E)); }
    S.add(Math.floor(B.x / E) * 100003 + Math.floor(B.z / E));
    for (const k of S) { let a = RG.egrid.get(k); if (!a) RG.egrid.set(k, a = []); a.push(e.id); }
  }
  // semáforos en cruces importantes
  for (const n of RG.nodes) {
    if (n.e.length < 3) continue;
    const big = n.e.filter(id => RG.edges[id].type === 'av' || RG.edges[id].type === 'st').length;
    if (big < 2 || n.e.some(id => (USE_OSM ? RG.edges[id].type === 'ring' : RG.edges[id].ow) || RG.edges[id].type === 'hw')) continue;
    const e0 = RG.edges[n.e[0]], a0 = Math.atan2(e0.uz, e0.ux), ax = {};
    for (const id of n.e) { const e = RG.edges[id]; ax[id] = Math.abs(Math.sin(Math.atan2(e.uz, e.ux) - a0)) < .55 ? 0 : 1; }
    // con calles de OSM un cruce grande son varios nodos (calzadas separadas): mismo ciclo para los nodos cercanos
    n.tl = { ax, off: USE_OSM ? hash2(Math.floor(n.x / 70), Math.floor(n.z / 70)) * 40 : srnd(0, 40), cyc: 34 };
  }
}
function tlState(n, eid) { // 0 verde, 1 ámbar, 2 rojo
  if (!n.tl) return 0;
  const t = (G.T + n.tl.off) % n.tl.cyc, ph = t < 17 ? 0 : 1, tt = t % 17, a = n.tl.ax[eid];
  if (a === ph) return tt < 13.5 ? 0 : 1;
  return 2;
}
function edgesNear(x, z, rad = 1) {
  const E = RG.ECS, ix = Math.floor(x / E), iz = Math.floor(z / E), out = new Set();
  for (let a = -rad; a <= rad; a++) for (let b = -rad; b <= rad; b++) { const L = RG.egrid.get((ix + a) * 100003 + iz + b); if (L) for (const id of L) out.add(id); }
  return out;
}
// punto más cercano de la red
function nearestEdge(x, z, filter) {
  let best = null, bd = 1e9;
  for (let rad = 1; rad <= 4 && !best; rad++) for (const id of edgesNear(x, z, rad)) {
    const e = RG.edges[id]; if (filter && !filter(e)) continue;
    const A = RG.nodes[e.a]; let t = (x - A.x) * e.ux + (z - A.z) * e.uz; t = cl(t, 0, e.len);
    const px = A.x + e.ux * t, pz = A.z + e.uz * t, d = hyp(px - x, pz - z);
    if (d < bd) { bd = d; best = { e, t, x: px, z: pz, d }; }
  }
  return best;
}
function nearestNode(x, z) { const ne = nearestEdge(x, z); if (!ne) return 0; return ne.t < ne.e.len / 2 ? ne.e.a : ne.e.b; }
// A* sobre el grafo
function findPath(from, to, maxIt = 6000) {
  if (from === to) return [from];
  const N = RG.nodes, tgt = N[to], open = [[0, from]], g = new Map([[from, 0]]), came = new Map();
  let it = 0;
  while (open.length && it++ < maxIt) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
    const [, cur] = open.splice(bi, 1)[0];
    if (cur === to) { const p = [cur]; let c = cur; while (came.has(c)) { c = came.get(c); p.push(c); } return p.reverse(); }
    for (const eid of N[cur].e) {
      const e = RG.edges[eid]; if (e.ow && e.a !== cur) continue;
      const nb = e.a === cur ? e.b : e.a, cost = g.get(cur) + e.len * (e.type === 'mn' ? 1.25 : e.type === 'hw' ? .7 : 1);
      if (!g.has(nb) || cost < g.get(nb)) { g.set(nb, cost); came.set(nb, cur); open.push([cost + hyp(N[nb].x - tgt.x, N[nb].z - tgt.z), nb]); }
    }
  }
  return null;
}

// =====================================================================
//  GENERACIÓN
// =====================================================================
const WORLD = { awnings: [], bollards: [], roadPolys: [], pedPolys: [], parks: [], plazas: [], river: [], lakes: [], rings: [], frontage: [], bList: [], trees: [], lamps: [], benches: [], tlights: [], decor: [] };
function distToPoly(x, z, pts) { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1; let t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1); d = Math.min(d, hyp(a[0] + dx * t - x, a[1] + dz * t - z)); } return d; }
function clipByCircles(pts, circles) {
  // divide una polilínea en tramos fuera de los círculos
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 3)); for (let k = 0; k < n; k++) dense.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  dense.push(pts[pts.length - 1]);
  const inside = p => circles.some(c => hyp(p[0] - c.x, p[1] - c.z) < c.r - 6);
  const out = []; let cur = [];
  for (const p of dense) { if (inside(p)) { if (cur.length > 1) out.push(cur); cur = []; } else cur.push(p); }
  if (cur.length > 1) out.push(cur);
  // simplificar (mantener esquinas)
  return out.map(L => { const R = [L[0]]; for (let i = 1; i < L.length - 1; i++) { const a = R[R.length - 1], b = L[i], c = L[i + 1]; const c1 = Math.atan2(b[1] - a[1], b[0] - a[0]), c2 = Math.atan2(c[1] - b[1], c[0] - b[0]); if (Math.abs(ad(c1, c2)) > .04 || hyp(b[0] - a[0], b[1] - a[1]) > 160) R.push(b); } R.push(L[L.length - 1]); return R; });
}
// calles reales de OpenStreetMap (js/osmdata.js); sin ese archivo se usa el trazado hecho a mano de mapdata.js
const USE_OSM = typeof OSM_ROADS !== 'undefined' && OSM_ROADS.length > 0 && !/[?&]osm=0\b/.test(location.search);
const OSM_KEEP = ['Carretera de la Prisión'];
function riverPts() { return typeof OSM_RIVER !== 'undefined' && OSM_RIVER.length > 1 ? OSM_RIVER.map(p => [p[0], p[1]]) : RIVER.map(p => LL(p[0], p[1])); }
// pega los extremos de una polilínea al vértice más cercano de las calles dadas (hasta 80 m) para que queden conectadas
// Los edificios singulares (LANDMARKS) tienen huella aproximada: si una calle real de OSM
// les pasa por encima, se desplaza el edificio unos metros (sin pisar avenidas) y las
// callejuelas que aún queden debajo se cortan. Así ningún edificio corta la carretera.
function fitLandmarks(polys) {
  const pts = [];
  for (const m of polys) { if (m.type === 'ring') continue; const P = m.pts, maj = m.type === 'av' || m.type === 'hw';
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 2));
      for (let k = 0; k <= n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, m.w / 2 + (maj ? 3 : 1.5), maj ? 12 : 1]); } }
  const inR = (px, pz, x, z, hw, hd, c, s, m) => { const dx = px - x, dz = pz - z, a = dx * c - dz * s, b = dx * s + dz * c; return Math.abs(a) < hw + m && Math.abs(b) < hd + m; };
  const rects = [];
  for (const k in LANDMARKS) {
    const L = LANDMARKS[k], [la, lo, w, d, r] = L, [x, z] = LL(la, lo), c = Math.cos(r), s = Math.sin(r), hw = w / 2 + 3, hd = d / 2 + 3, R = hyp(hw, hd) + 70;
    (WORLD.lmOrig ||= []).push([x, z, w / 2 + 2, d / 2 + 2, c, s]);
    const near = pts.filter(p => Math.abs(p[0] - x) < R && Math.abs(p[1] - z) < R);
    const score = (ox, oz) => { let n = 0; for (const p of near) if (inR(p[0], p[1], x + ox, z + oz, hw, hd, c, s, p[2])) n += p[3]; return n; };
    let best = score(0, 0), bx = 0, bz = 0;
    const search = (R, st) => { for (let ox = -R; ox <= R; ox += st) for (let oz = -R; oz <= R; oz += st) {
      const sc = score(ox, oz) + hyp(ox, oz) * (R > 30 ? .6 : 1.5); if (sc < best) { best = sc; bx = ox; bz = oz; } } };
    if (best > 0) search(30, 2);
    const majHits = (ox, oz) => near.some(p => p[3] > 1 && inR(p[0], p[1], x + ox, z + oz, hw, hd, c, s, p[2]));
    if (majHits(bx, bz)) search(90, 3); // aún encima de una avenida: buscar más lejos
    // este edificio ya ocupa su sitio: los siguientes no pueden solaparse con él
    { const X = x + bx, Z = z + bz; for (let a = -hw; a <= hw; a += 3) for (let b = -hd; b <= hd; b += 3) pts.push([X + a * c + b * s, Z - a * s + b * c, 2, 12]); }
    if (bx || bz) { (WORLD.lmMoved ||= []).push([k, bx, bz, best | 0]); const [x1, z1] = LL(la + .001, lo + .001); L[0] = la + bz / ((z1 - z) / .001); L[1] = lo + bx / ((x1 - x) / .001); }
    rects.push([x + bx, z + bz, hw, hd, c, s]); (WORLD.lmRects ||= []).push([x + bx, z + bz, hw - 1, hd - 1, c, s]);
  }
  // cortar las calles (no avenidas) que sigan debajo de un edificio singular
  const out = [];
  for (const m of polys) {
    if (m.type === 'ring' || m.type === 'av' || m.type === 'hw') { out.push(m); continue; }
    const P = m.pts, dense = [];
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 2));
      for (let k = 0; k < n; k++) dense.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, k === 0]); }
    dense.push([P[P.length - 1][0], P[P.length - 1][1], true]);
    const ok = dense.map(p => !rects.some(q => inR(p[0], p[1], q[0], q[1], q[2], q[3], q[4], q[5], m.w / 2 + 1.5)));
    if (ok.every(v => v)) { out.push(m); continue; }
    let cur = [];
    const flush = () => { const C = cur.filter((p, i) => p[2] || i === 0 || i === cur.length - 1).map(p => [p[0], p[1]]); let len = 0; for (let i = 0; i < C.length - 1; i++) len += hyp(C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1]); if (C.length > 1 && len > 6) out.push(Object.assign({}, m, { pts: C })); cur = []; };
    dense.forEach((p, i) => { if (ok[i]) cur.push(p); else flush(); }); flush();
  }
  polys.length = 0; polys.push(...out);
}

function snapToOsm(pts, polys) {
  for (const k of [0, pts.length - 1]) {
    const p = pts[k]; let best = null, bd = 80;
    for (const m of polys) for (const q of m.pts) { const d = hyp(q[0] - p[0], q[1] - p[1]); if (d < bd && m.type !== 'mn') { bd = d; best = q; } }
    if (best) pts[k] = [best[0], best[1]];
  }
}
function extendEnds(pts, d) {
  if (pts.length < 2) return pts; const P = pts.map(p => p.slice());
  const a = P[0], b = P[1], L1 = hyp(a[0] - b[0], a[1] - b[1]) || 1; P[0] = [a[0] + (a[0] - b[0]) / L1 * d, a[1] + (a[1] - b[1]) / L1 * d];
  const y = P[P.length - 1], x = P[P.length - 2], L2 = hyp(y[0] - x[0], y[1] - x[1]) || 1; P[P.length - 1] = [y[0] + (y[0] - x[0]) / L2 * d, y[1] + (y[1] - x[1]) / L2 * d];
  return P;
}
async function generateMap(progress) {
  const tick = async (p, t) => { progress(p, t); await new Promise(r => setTimeout(r, 0)); };
  await tick(.02, 'Trazando el término municipal…');
  makeTextures(); groundMaterials();
  buildTerrain();
  await loadOsmBuildings();   // osmbld.js: edificios reales
  MK.fill(M_FIELD);
  // zona urbana: toda la zona con edificios reales de OSM (de Moncloa a Canillas y de Usera a Tetuán)
  const URBAN = [LL(40.4800, -3.7365), LL(40.4800, -3.6435), LL(40.3940, -3.6435), LL(40.3940, -3.7365)];
  WORLD.urban = URBAN;
  fillPoly(URBAN, M_FREE);
  // pequeñas zonas industriales / urbanizaciones a lo largo de la A-2
  WORLD.suburbs = [[3700, -3300, 520, 300], [4600, -3700, 600, 340], [5500, -4300, 420, 260], [3500, -2200, 380, 420]];
  for (const s of WORLD.suburbs) fillRect(s[0], s[1], s[2], s[3], -.6, M_FREE);
  // parques
  for (const [n, pts] of PARKS) WORLD.parks.push({ n, P: pts.map(p => LL(p[0], p[1])) });
  osmGreen(); // osmbld.js: silueta real de los parques (Casa de Campo, Retiro…) y el resto de zonas verdes de OSM
  for (const p of WORLD.parks) if (!p.osm) fillPoly(p.P, M_PARK);
  for (const [n, pts] of PLAZAS) { const P = pts.map(p => LL(p[0], p[1])); WORLD.plazas.push({ n, P }); fillPoly(P, M_PLAZA); }
  // aeropuerto
  fillPoly([[AIRPORT.x0, AIRPORT.z0], [AIRPORT.x1, AIRPORT.z0], [AIRPORT.x1, AIRPORT.z1], [AIRPORT.x0, AIRPORT.z1]], M_AIR);
  // río + Madrid Río
  const RV = riverPts(); WORLD.river = RV;
  for (let i = 0; i < RV.length - 1; i++) fillCapsule(RV[i][0], RV[i][1], RV[i + 1][0], RV[i + 1][1], 55, M_PARK, v => v !== M_WATER);
  for (let i = 0; i < RV.length - 1; i++) fillCapsule(RV[i][0], RV[i][1], RV[i + 1][0], RV[i + 1][1], 17, M_WATER);
  osmWater(); // osmbld.js: lagos y estanques reales
  // lagos aproximados a mano: solo si OSM no trae ya un lago real cerca (antes salía el de la Casa de Campo repetido)
  for (const [n, la, lo, w, d] of LAKES) { const [x, z] = LL(la, lo);
    if ((WORLD.waterPolys || []).some(q => { let cx = 0, cz = 0; for (const p of q.P) { cx += p[0]; cz += p[1]; } cx /= q.P.length; cz /= q.P.length; return pip(x, z, q.P) || hyp(cx - x, cz - z) < 450 && q.P.length > 8; })) continue;
    WORLD.lakes.push({ n, x, z, w, d }); const P = []; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; P.push([x + Math.cos(a) * w / 2, z + Math.sin(a) * d / 2]); } fillPoly(P, M_WATER); }
  parkPaths();
  await tick(.08, 'Trazando Gran Vía, Castellana y el Paseo del Prado…');
  // glorietas
  const circles = ROUNDABOUTS.map(([n, la, lo, r, mon]) => { const [x, z] = LL(la, lo); return { n, x, z, r, mon }; });
  WORLD.rings = circles;
  // calles principales
  const majors = [];
  if (USE_OSM) {
    // calles reales de OpenStreetMap (osmdata.js): ya vienen recortadas a la zona urbana y a las glorietas
    for (const [ni, type, w, ow, f] of OSM_ROADS) { const pts = []; for (let i = 0; i < f.length; i += 2) pts.push([f[i], f[i + 1]]); majors.push({ name: ni >= 0 ? OSM_NAMES[ni] : null, type, w, ow, pts }); }
    // accesos que no están en OSM (A-2 hasta Barajas, prisión): sus extremos se pegan a la calle real más cercana
    const extra = REAL_STREETS.filter(r => OSM_KEEP.includes(r[0])).map(([name, type, w, pts]) => ({ name, type, w, pts: pts.map(p => LL(p[0], p[1])) }))
      .concat(ROADS_M.map(([name, type, w, pts]) => ({ name, type, w, pts: pts.map(p => [p[0], p[1]]) })));
    for (const m of extra) { snapToOsm(m.pts, majors); majors.push(m); }
    fitLandmarks(majors);
  } else {
    for (const [name, type, w, pts] of ROADS) for (const piece of clipByCircles(pts.map(p => LL(p[0], p[1])), circles)) majors.push({ name, type, w, pts: piece });
    for (const [name, type, w, pts] of REAL_STREETS) for (const piece of clipByCircles(pts.map(p => LL(p[0], p[1])), circles)) majors.push({ name, type, w, pts: piece.length > 1 ? extendEnds(piece, 6) : piece });
    for (const [name, type, w, pts] of ROADS_M) majors.push({ name, type, w, pts: pts.map(p => [p[0], p[1]]) });
  }
  reserveLandmarks();
  for (const c of circles) { const P = []; for (let k = 0; k <= 20; k++) { const a = k / 20 * TAU; P.push([c.x + Math.cos(a) * c.r, c.z - Math.sin(a) * c.r]); } majors.push({ name: c.n, type: 'ring', w: 12, pts: P, ow: 1 }); }
  // zona de exclusión alrededor de las principales (para las secundarias)
  if (!USE_OSM) for (const m of majors) for (let i = 0; i < m.pts.length - 1; i++) { const a = m.pts[i], b = m.pts[i + 1]; fillCapsule(a[0], a[1], b[0], b[1], m.w / 2 + 16, M_BUF, v => v === M_FREE); }
  await tick(.14, 'Generando calles de los barrios…');
  // calles secundarias por distrito
  const minors = [];
  for (const [dn, r, ang, sp, fl, w, noGrid] of DISTRICTS) {
    if (noGrid || USE_OSM) continue; // con OSM las calles de los barrios ya son las reales
    const [xa, za] = LL(r[0], r[1]), [xb, zb] = LL(r[2], r[3]);
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), z0 = Math.min(za, zb), z1 = Math.max(za, zb), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const a = ang * PI / 180, ca = Math.cos(a), sa = Math.sin(a), ext = Math.hypot(x1 - x0, z1 - z0) / 2 + 20;
    for (const dir of [0, 1]) for (let o = -ext; o <= ext; o += sp) {
      const off = o + srnd(-sp * .12, sp * .12);
      const pts = [];
      for (let t = -ext; t <= ext; t += 6) {
        let lx = dir ? off : t, lz = dir ? t : off;
        if (dn !== 'Salamanca' && dn !== 'Chamberí' && dn !== 'Chamartín') { lx += dir ? Math.sin(t * .011 + o) * 6 : 0; lz += dir ? 0 : Math.sin(t * .013 + o) * 6; }
        const x = cx + lx * ca - lz * sa, z = cz + lx * sa + lz * ca;
        pts.push([x, z, x >= x0 && x <= x1 && z >= z0 && z <= z1]);
      }
      // tramos dentro del rectángulo y en terreno libre
      let cur = [], reason = 0;
      const flush = (endReason) => {
        if (cur.length > 2) {
          let P = cur.map(p => [p[0], p[1]]);
          const L = P.length;
          // extender extremos hacia la calle principal
          const ex = (i0, i1) => { const A = P[i0], B = P[i1], L1 = hyp(A[0] - B[0], A[1] - B[1]) || 1; return [A[0] + (A[0] - B[0]) / L1, A[1] + (A[1] - B[1]) / L1]; };
          if (cur.startReason === M_BUF) { for (let k = 0; k < 12; k++) { const d = ex(0, 1), np = [P[0][0] + (d[0] - P[0][0]) * 4, P[0][1] + (d[1] - P[0][1]) * 4]; P.unshift(np); if (mGet(np[0], np[1]) !== M_BUF) break; } }
          if (endReason === M_BUF) { for (let k = 0; k < 12; k++) { const d = ex(P.length - 1, P.length - 2), np = [P[P.length - 1][0] + (d[0] - P[P.length - 1][0]) * 4, P[P.length - 1][1] + (d[1] - P[P.length - 1][1]) * 4]; P.push(np); if (mGet(np[0], np[1]) !== M_BUF) break; } }
          if (L > 3 && SR() > .06) minors.push({ name: 'Calle de ' + dn, type: 'mn', w, pts: [P[0], ...P.filter((p, i) => i % 3 === 0 && i > 0 && i < P.length - 1), P[P.length - 1]] });
        }
        cur = [];
      };
      for (const p of pts) {
        const v = mGet(p[0], p[1]);
        if (p[2] && v === M_FREE) { if (!cur.length) cur.startReason = reason; cur.push(p); }
        else { reason = v; flush(v); }
      }
      flush(0);
    }
  }
  // restaurar la zona de exclusión
  for (let k = 0; k < MK.length; k++) if (MK[k] === M_BUF) MK[k] = M_FREE;
  const all = majors.concat(minors);
  await tick(.2, 'Calculando cruces y semáforos…');
  buildGraph(all);
  osmNarrowRoads();          // calles a su anchura real entre fachadas
  WORLD.roadPolys = all;
  // rasterizar calzadas y aceras
  for (const e of RG.edges) {
    const A = RG.nodes[e.a], B = RG.nodes[e.b];
    fillCapsule(A.x, A.z, B.x, B.z, e.w / 2 + e.sw, M_WALK, v => v !== M_ROAD && v !== M_WATER && v !== M_AIR);
  }
  for (const e of RG.edges) { const A = RG.nodes[e.a], B = RG.nodes[e.b]; fillCapsule(A.x, A.z, B.x, B.z, e.w / 2, M_ROAD); }
  if (USE_OSM) for (const [ni, w, f] of OSM_PEDS) { const P = []; for (let i = 0; i < f.length; i += 2) P.push([f[i], f[i + 1]]); const n = OSM_NAMES[ni]; WORLD.pedPolys.push({ n, w, P }); for (let i = 0; i < P.length - 1; i++) fillCapsule(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w / 2, M_PLAZA, v => v !== M_ROAD && v !== M_PARK && v !== M_WATER && v !== M_RES); }
  else for (const [n, w, pts] of PEDS_ROADS) { const P = pts.map(p => LL(p[0], p[1])); WORLD.pedPolys.push({ n, w, P }); for (let i = 0; i < P.length - 1; i++) fillCapsule(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w / 2, M_PLAZA, v => v !== M_ROAD); }
  for (const c of circles) { const P = []; for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; P.push([c.x + Math.cos(a) * (c.r - 7), c.z + Math.sin(a) * (c.r - 7)]); } fillPoly(P, M_RES); ROUND_OBS.push({ x: c.x, z: c.z, r: c.r - 7.5, ring: 1 }); }
  await tick(.3, 'Levantando monumentos…');
  buildLandmarks();          // world.js
  await tick(.42, 'Construyendo manzanas y fachadas…');
  genBuildings();
  await tick(.6, 'Plantando árboles y farolas…');
  genStreetProps();
  buildMadrid2026();         // decor.js (necesita los edificios ya generados)
  await tick(.7, 'Asfaltando calles…');
  buildGround();
  buildRoadMeshes();
  await tick(.8, 'Renderizando edificios…');
  buildBuildingMeshes();
  buildPropMeshes(); buildHedges(); buildStreetDetail(); // street.js
  await tick(.9, 'Dibujando el mapa…');
  buildMinimapCanvas();
}

// altura por zona (plantas)
function floorsAt(x, z, onAv) {
  for (const [dn, r, ang, sp, fl] of DISTRICTS) { const [xa, za] = LL(r[0], r[1]), [xb, zb] = LL(r[2], r[3]); if (x >= Math.min(xa, xb) && x <= Math.max(xa, xb) && z >= Math.min(za, zb) && z <= Math.max(za, zb)) return Math.round(srnd(fl[0], fl[1] + .99)) + (onAv ? sri(3) : 0); }
  if (!pip(x, z, WORLD.urban)) return 2 + sri(3);
  const d = hyp(x, z); return Math.round(cl(8 - d / 900, 4, 8) + srnd(0, 2)) + (onAv ? sri(3) : 0);
}
const FACADE_COLS = [0xe9dcbf, 0xdcc196, 0xd7a685, 0xc6825e, 0xeee9df, 0xcdc8bf, 0xe3cf98, 0xd9b8a0, 0xbfae8e, 0xe7d3b8, 0xc4c9c4, 0xd3936c];
const BRICK_COLS = [0xa95b3b, 0x9c4f32, 0xb36a45, 0x8e4a30];
function styleFor(x, z, floors, onAv, typ) {
  // 0 balcones clásico, 1 clásico liso, 2 ladrillo, 3 oficinas, 4 muro cortina, 6 miradores, 7 años 60
  if (typ === 'tower') return SR() < .6 ? 4 : 3;
  if (floors >= 12) return SR() < .5 ? 3 : 4;
  const d = hyp(x, z);
  if (d < 1600) return spick([0, 0, 0, 1, 1, 6, 2, 8, 10, 11]);
  if (d < 3200) return spick([0, 1, 1, 6, 2, 7, 3, 8, 9, 11]);
  return spick([7, 7, 2, 2, 3, 1, 9, 9]);
}
function addBuilding(x, z, w, d, rot, floors, opt = {}) {
  const fh = opt.fh || 3.4, h = floors * fh + (opt.extra || 0);
  const st = opt.style != null ? opt.style : styleFor(x, z, floors, opt.av, opt.typ);
  let col = opt.col != null ? opt.col : st === 2 || st === 11 ? spick(BRICK_COLS) : st === 8 ? spick([0xe8e2d4, 0xd9d0bd, 0xcfc4ae]) : st === 9 ? spick([0xf2f0ea, 0xe6e4dc, 0xd8dcdc]) : st === 10 ? spick([0xe8c98a, 0xdcb07a, 0xe9d4a8, 0xd99d7a]) : st === 4 ? spick([0x8fa4b8, 0x7d8e9e, 0x9fb2c2, 0x6f8494]) : st === 3 ? spick([0xd8d8d2, 0xb9b4aa, 0xcfc6b5, 0x9aa1a6]) : spick(FACADE_COLS);
  const id = bAdd(x, z, w, d, rot, h, opt.y0 || 0, opt.info || null, opt.base != null ? opt.base + (opt.y0 || 0) : null);
  if (opt.base != null) BLD.y0[id] = opt.base + (opt.y0 || 0);
  WORLD.bList.push({ x, z, w, d, rot, h: BLD.h[id], y0: BLD.y0[id], st, front: opt.front || 0, col, fh, roof: opt.roof != null ? opt.roof : (st <= 2 || st === 6) && SR() < .55 ? 1 : 0, shop: opt.shop ? 1 : 0, noRender: opt.noRender });
  return id;
}
function genBuildings() {
  const okF = v => v === M_FREE;
  tunReserve();        // tunnel.js: zanjas de las bocas de los túneles
  osmPlaceBuildings(); // edificios reales; los procedurales solo fuera de su cobertura
  // fachadas a lo largo de cada calle
  for (const e of RG.edges) {
    if (e.type === 'hw' || e.type === 'ring') continue;
    const A = RG.nodes[e.a], B = RG.nodes[e.b];
    for (const side of [-1, 1]) {
      const rx = -e.uz * side, rz = e.ux * side; // derecha*side
      let t = A.e.length > 2 ? A.r + e.sw + 1 : 0;
      const tEnd = e.len - (B.e.length > 2 ? B.r + e.sw + 1 : 0);
      while (t < tEnd - 6) {
        const lw = Math.min(srnd(11, 22), tEnd - t), dep = srnd(13, 20);
        const off = e.w / 2 + e.sw + dep / 2 + .3;
        const cx = A.x + e.ux * (t + lw / 2) + rx * off, cz = A.z + e.uz * (t + lw / 2) + rz * off;
        const rot = Math.atan2(-e.uz, e.ux);
        if (lw > 6 && !osmCovered(cx, cz) && rectFree(cx, cz, lw, dep, rot, okF)) {
          const onAv = e.type === 'av', f = floorsAt(cx, cz, onAv);
          fillRect(cx, cz, lw, dep, rot, M_BLD, okF);
          const shop = e.type !== 'mn' || SR() < .4, front = side > 0 ? -1 : 1;
          const id = addBuilding(cx, cz, lw, dep, rot, f, { av: onAv, shop, front });
          const B0 = WORLD.bList[WORLD.bList.length - 1];
          // ático retranqueado
          if (f >= 5 && B0.st !== 3 && B0.st !== 4 && SR() < .4) addBuilding(cx - Math.sin(rot) * front * 2, cz - Math.cos(rot) * front * 2, lw - 1.5, dep - 4.5, rot, 1, { base: BLD.y0[id] + BLD.h[id], style: 9, col: 0xf0eee8, roof: 0 });
          if (shop && SR() < .45) WORLD.awnings.push({ x: cx + Math.sin(rot) * front * (dep / 2 + .7), z: cz + Math.cos(rot) * front * (dep / 2 + .7), y: BLD.y0[id] + 3.3, w: lw * .82, rot, front, col: spick([0x2f5d3a, 0x7a2018, 0x1f3a6a, 0x5a4a3a, 0x8a6a1a, 0x222222, 0xb84a2a]) });
        }
        t += lw;
      }
    }
  }
  // relleno del interior de manzanas
  const S = 22;
  for (let z = MAP.z0 + 40; z < MAP.z1 - 40; z += S) for (let x = MAP.x0 + 40; x < MAP.x1 - 40; x += S) {
    if (mGet(x, z) !== M_FREE || osmCovered(x, z)) continue;
    if (!rectFree(x, z, S - 1, S - 1, 0, okF)) continue;
    if (SR() < .22) continue; // patios
    let w = S - 2; let xx = x;
    // fusionar con la siguiente celda libre
    if (SR() < .5 && rectFree(x + S, z, S - 1, S - 1, 0, okF)) { w = S * 2 - 2; xx = x + S / 2; }
    const f = Math.max(3, floorsAt(xx, z, false) - 1);
    fillRect(xx, z, w + 2, S, 0, M_BLD, okF);
    addBuilding(xx, z, w, S - 2, 0, f, {});
  }
}

// =====================================================================
//  MOBILIARIO URBANO
// =====================================================================
function genStreetProps() {
  for (const e of RG.edges) {
    const A = RG.nodes[e.a], B = RG.nodes[e.b];
    if (e.type === 'ring') continue;
    const inPark = mGet((A.x + B.x) / 2, (A.z + B.z) / 2) === M_PARK;
    const t0 = (A.e.length > 2 ? A.r : 0) + 6, t1 = e.len - (B.e.length > 2 ? B.r : 0) - 6;
    for (const side of [-1, 1]) {
      const rx = -e.uz * side, rz = e.ux * side;
      // farolas
      // farolas: a ambos lados, enfrentadas en avenidas y al tresbolillo en calles (como en Madrid)
      const lampSp = e.type === 'hw' ? 45 : e.type === 'mn' ? 33 : e.type === 'st' ? 28 : 25;
      if (e.len < 25 && SR() < .6) continue;
      if (e.type === 'hw' && side > 0) continue;
      if (e.type === 'mn' && e.w < 7 && side > 0) continue; // callejones: un solo lado
      const stag = e.type === 'av' ? 0 : lampSp / 2;
      for (let t = t0 + srnd(0, 6) + (side > 0 ? stag : 0); t < t1; t += lampSp) {
        const o = e.type === 'hw' ? e.w / 2 + 1.5 : e.w / 2 + .8;
        const x = A.x + e.ux * t + rx * o, z = A.z + e.uz * t + rz * o;
        if (!sideOk(x, z, .45)) continue; // nunca encima ni pegada a otra calzada
        const centro = hyp(x, z) < 1700 || (hyp(x + 100, z + 300) < 2400 && e.type !== 'av' && hash2(x | 0, z | 0) < .5);
        WORLD.lamps.push({ x, z, rot: Math.atan2(-rx, -rz), type: e.type === 'hw' ? 1 : centro ? (e.type === 'av' ? 3 : 0) : 2 });
      }
      // árboles (plátanos de sombra en avenidas)
      if ((e.type === 'av' || (e.type === 'st' && SR() < .5)) && !inPark) {
        for (let t = t0 + 4; t < t1; t += srnd(10, 14)) {
          const o = e.w / 2 + Math.min(e.sw - .8, 2.2);
          const x = A.x + e.ux * t + rx * o, z = A.z + e.uz * t + rz * o;
          if (mGet(x, z) === M_WALK) WORLD.trees.push({ x, z, s: srnd(.9, 1.25), k: 0 });
        }
      }
      if (e.type !== 'hw' && e.sw >= 3 && !inPark) for (let t = t0 + srnd(5, 20); t < t1; t += srnd(35, 60)) {
        if (SR() < .45) continue; const o = e.w / 2 + e.sw - .7;
        const bx = A.x + e.ux * t + rx * o, bz = A.z + e.uz * t + rz * o;
        if (sideOk(bx, bz, .6)) WORLD.benches.push({ x: bx, z: bz, rot: Math.atan2(-rx, -rz) });
      }
    }
    // bulevar central con árboles (Castellana, Prado, Recoletos)
    if (e.w >= 28 && e.type === 'av') {
      for (let t = t0; t < t1; t += 12) { const x = A.x + e.ux * t, z = A.z + e.uz * t; WORLD.trees.push({ x, z, s: srnd(1.1, 1.4), k: 0, med: 1 }); }
    }
  }
  // parques: árboles
  for (const p of WORLD.parks) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p.P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    const big = p.n === 'Casa de Campo', pine = big || p.k === 'f', area = (x1 - x0) * (z1 - z0), n = p.osm ? Math.min(pine ? 2500 : 900, area / (pine ? 140 : p.k === 'g' ? 600 : 220)) : Math.min(big ? 7000 : 1500, area / (big ? 260 : 160));
    for (let i = 0; i < n; i++) { const x = srnd(x0, x1), z = srnd(z0, z1); if (mGet(x, z) === M_PARK && pip(x, z, p.P)) WORLD.trees.push({ x, z, s: srnd(.8, 1.6), k: pine ? (SR() < .7 ? 1 : 2) : sri(3) }); }
  }
  // El Retiro: bosque denso de castaños, olmos, plátanos, pinos y cedros (antes 900 árboles en 1,2 km²: un césped pelado)
  { const RP = PARKS.find(p => p[0] === 'El Retiro'); if (RP) { const P = RP[1].map(q => LL(q[0], q[1])); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    let n = 0; for (let x = x0; x < x1; x += 11) for (let z = z0; z < z1; z += 11) { if (SR() > .62) continue; const tx = x + srnd(-4.5, 4.5), tz = z + srnd(-4.5, 4.5); if (mGet(tx, tz) !== M_PARK || !pip(tx, tz, P)) continue;
      let ok = true; for (const [ox, oz] of [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]]) if (mGet(tx + ox, tz + oz) !== M_PARK) ok = false; if (!ok) continue;
      const r = SR(); WORLD.trees.push({ x: tx, z: tz, s: srnd(1.05, 1.9), k: r < .55 ? 0 : r < .78 ? 1 : 2 }); n++; }
    console.log('Árboles del Retiro:', n); } }
  // Madrid Río
  for (let i = 0; i < 1400; i++) { const k = sri(WORLD.river.length - 1), a = WORLD.river[k], b = WORLD.river[k + 1], t = SR(), x = a[0] + (b[0] - a[0]) * t + srnd(-50, 50), z = a[1] + (b[1] - a[1]) * t + srnd(-50, 50); if (mGet(x, z) === M_PARK) WORLD.trees.push({ x, z, s: srnd(.7, 1.3), k: sri(3) }); }
  // campo exterior: encinas dispersas
  for (let i = 0; i < 2500; i++) { const x = srnd(-5200, 8700), z = srnd(-7200, 2000); if (mGet(x, z) === M_FIELD) WORLD.trees.push({ x, z, s: srnd(.7, 1.2), k: 2 }); }
  // bolardos en las esquinas de los cruces
  for (const n of RG.nodes) if (n.e.length > 2) for (const id of n.e) {
    const e = RG.edges[id]; if (e.sw <= 0 || e.type === 'ring') continue;
    const out = e.a === n.id ? 1 : -1, ux = e.ux * out, uz = e.uz * out;
    for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const t = n.r + .8 + k * 1.6, o = e.w / 2 + .45; const bx = n.x + ux * t - uz * side * o, bz = n.z + uz * t + ux * side * o; if (sideOk(bx, bz, .3)) WORLD.bollards.push({ x: bx, z: bz }); }
  }
  // bancos en los parques
  for (const p of WORLD.parks) { if (p.n === 'Casa de Campo') continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p.P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); } for (let i = 0; i < Math.min(p.osm ? 30 : 120, (x1 - x0) * (z1 - z0) / (p.osm ? 9000 : 6000)); i++) { const x = srnd(x0, x1), z = srnd(z0, z1); if (mGet(x, z) === M_PARK && pip(x, z, p.P)) WORLD.benches.push({ x, z, rot: srnd(0, TAU) }); } }
  // semáforos
  for (const n of RG.nodes) if (n.tl) for (const id of n.e) {
    const e = RG.edges[id], out = e.a === n.id ? 1 : -1, ux = e.ux * out, uz = e.uz * out;
    // semáforo a la derecha de la vía entrante (para los coches que llegan por esta arista)
    const rx = uz, rz = -ux; // derecha del coche que entra (va en -u)
    // el poste va en la acera: se busca el primer hueco libre de calzada (antes caían en mitad del cruce)
    let x = 0, z = 0, ok = false;
    for (let t = n.r + 1.5; t < Math.min(n.r + 14, e.len * .45) && !ok; t += 1) for (const o of [.6, 1.1, 1.6]) {
      x = n.x + ux * t + rx * (e.w / 2 + o); z = n.z + uz * t + rz * (e.w / 2 + o); if (sideOk(x, z, .35)) { ok = true; break; } }
    if (ok) WORLD.tlights.push({ x, z, rot: Math.atan2(ux, uz), node: n, eid: id });
  }
}

// =====================================================================
//  TERRENO + CALLES (mallas)
// =====================================================================
const NIGHTU = { value: 0 }, SHUTU = { value: 0 };
const TEX = {};
function makeTextures() {
  { const N = 512, hc = document.createElement('canvas'); hc.width = hc.height = N; const hg = hc.getContext('2d');
    hg.fillStyle = '#808080'; hg.fillRect(0, 0, N, N);
    for (let i = 0; i < 60000; i++) { const v = rnd(70, 200) | 0; hg.fillStyle = `rgb(${v},${v},${v})`; hg.fillRect(rnd(0, N), rnd(0, N), rnd(1, 3), rnd(1, 3)); } // grava del aglomerado
    hg.strokeStyle = '#3a3a3a'; hg.lineWidth = 2; for (let i = 0; i < 10; i++) { hg.beginPath(); let x = rnd(0, N), y = rnd(0, N); hg.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rnd(-30, 30); y += rnd(-30, 30); hg.lineTo(x, y); } hg.stroke(); } // grietas
    TEX.asphN = nrmTex(hc, 1.6); }
  TEX.asph = canvasTex(512, 512, (g, w, h) => {
    // aglomerado asfáltico: base gris con grava fina clara y oscura, manchitas sueltas y alguna grieta fina (sin manchones)
    noiseFill(g, w, h, '#3b3d41', .07, 26000, 1);
    for (let i = 0; i < 9000; i++) { const v = Math.random() < .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${rnd(.04, .12)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(.6, 1.6), rnd(.6, 1.6)); }
    for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(0,0,0,${rnd(.03, .07)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(3, 11), rnd(2, 7), rnd(0, 3), 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(15,15,15,.28)'; g.lineWidth = .8; for (let i = 0; i < 4; i++) { g.beginPath(); let x = rnd(0, w), y = rnd(0, h); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += rnd(-14, 14); y += rnd(-14, 14); g.lineTo(x, y); } g.stroke(); }
  });
  // baldosa madrileña de cuatro pastillas (gris, con juntas, manchas y piezas cambiadas) + su relieve
  { const N = 512, T = 64, hc = document.createElement('canvas'); hc.width = hc.height = N; const hg = hc.getContext('2d');
    hg.fillStyle = '#808080'; hg.fillRect(0, 0, N, N);
    TEX.walk = canvasTex(N, N, (g, w, h) => {
      noiseFill(g, w, h, '#9d9890', .05, 14000, 1);
      for (let i = 0; i < N / T; i++) for (let j = 0; j < N / T; j++) {
        const x = i * T, y = j * T, tv = rnd(-12, 12) + (Math.random() < .06 ? rnd(-30, 18) : 0);
        g.fillStyle = tv > 0 ? `rgba(255,250,240,${tv / 120})` : `rgba(20,18,15,${-tv / 110})`; g.fillRect(x + 2, y + 2, T - 4, T - 4);
        hg.fillStyle = '#8a8a8a'; hg.fillRect(x + 2, y + 2, T - 4, T - 4);
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const px = x + 7 + a * 27, py = y + 7 + b * 27, ps = 23;
          g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(px, py, ps, ps);
          g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(px, py + ps - 2, ps, 2); g.fillRect(px + ps - 2, py, 2, ps);
          hg.fillStyle = '#b4b4b4'; hg.fillRect(px, py, ps, ps); }
        if (Math.random() < .04) { g.strokeStyle = 'rgba(30,28,25,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + rnd(0, T), y); g.lineTo(x + rnd(0, T), y + T); g.stroke(); }
      }
      g.strokeStyle = 'rgba(55,50,45,.55)'; g.lineWidth = 3;
      for (let i = 0; i <= N / T; i++) { g.beginPath(); g.moveTo(i * T, 0); g.lineTo(i * T, h); g.stroke(); g.beginPath(); g.moveTo(0, i * T); g.lineTo(w, i * T); g.stroke(); }
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(30,25,20,${rnd(.03, .1)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(6, 40), rnd(5, 28), rnd(0, 3), 0, TAU); g.fill(); } // manchas (chicles, café, lluvia)
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(40,38,35,${rnd(.2, .4)})`; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(1, 2.5), 0, TAU); g.fill(); }
    });
    TEX.walkN = nrmTex(hc, 2.2); }
  TEX.granite = canvasTex(256, 256, (g, w, h) => { noiseFill(g, w, h, '#bdb5a8', .08, 9000, 1); g.strokeStyle = 'rgba(80,70,60,.25)'; g.lineWidth = 1.5; for (let j = 0; j < 8; j++) { g.beginPath(); g.moveTo(0, j * 32); g.lineTo(w, j * 32); g.stroke(); for (let i = 0; i < 5; i++) { const x = i * 64 + (j % 2) * 32; g.beginPath(); g.moveTo(x, j * 32); g.lineTo(x, j * 32 + 32); g.stroke(); } } });
  TEX.grass = canvasTex(512, 512, (g, w, h) => { // césped: manchas grandes + briznas
    g.fillStyle = '#4a6a2c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(20, 90), gr = g.createRadialGradient(x, y, 0, x, y, r), c = pick(['74,100,40', '60,86,34', '88,108,48', '98,104,56', '52,78,30']); gr.addColorStop(0, `rgba(${c},.5)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 26000; i++) { const x = rnd(0, w), y = rnd(0, h), l = rnd(2, 6), a = rnd(-.5, .5); g.strokeStyle = `rgba(${rnd(40, 120) | 0},${rnd(80, 150) | 0},${rnd(20, 55) | 0},${rnd(.25, .7)})`; g.lineWidth = rnd(.6, 1.3); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = pick(['rgba(240,240,230,.8)', 'rgba(240,210,60,.8)']); g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(.8, 1.6), 0, TAU); g.fill(); } // florecillas
  });
  TEX.field = canvasTex(256, 256, (g, w, h) => { noiseFill(g, w, h, '#a89a6a', .12, 12000, 2); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(110,120,60,${rnd(.1, .4)})`; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(1, 6), 0, TAU); g.fill(); } });
  TEX.detail = canvasTex(256, 256, (g, w, h) => noiseFill(g, w, h, '#808080', .18, 20000, 1), null, false);
  TEX.lane = canvasTex(16, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f2f2ee'; g.fillRect(2, 0, 12, 34); }, null, true);
  TEX.solid = canvasTex(16, 16, (g, w, h) => { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); });
  TEX.zebra = canvasTex(64, 16, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f0f0ea'; g.fillRect(0, 0, 32, 16); });
  TEX.water = canvasTex(256, 256, (g, w, h) => { noiseFill(g, w, h, '#2e5866', .08, 6000, 2); }, null, true);
}
const MAT = {};
function groundMaterials() {
  const det = TEX.detail;
  MAT.asph = new THREE.MeshStandardMaterial({ map: TEX.asph, roughness: .92, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  MAT.asph.color.setRGB(2.75, 2.62, 2.4); // albedo real del asfalto (~0,1), algo cálido para compensar el cielo azul
  MAT.walk = new THREE.MeshStandardMaterial({ map: TEX.walk, roughness: .88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
  MAT.curb = new THREE.MeshStandardMaterial({ color: 0xbab5ab, roughness: .8 });
  MAT.mark = new THREE.MeshStandardMaterial({ map: TEX.lane, transparent: true, roughness: .7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 });
  MAT.markS = new THREE.MeshStandardMaterial({ map: TEX.solid, roughness: .7, depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 });
  MAT.zebra = new THREE.MeshStandardMaterial({ map: TEX.zebra, transparent: true, roughness: .7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 });
  MAT.granite = new THREE.MeshStandardMaterial({ map: TEX.granite, roughness: .85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  MAT.granite.color.setScalar(.5); MAT.walk.color.setScalar(.8);
  if (TEX.walkN) { MAT.walk.normalMap = TEX.walkN; MAT.walk.normalScale.set(.9, .9); MAT.walk.color.setScalar(.86); }
  if (TEX.asphN) { MAT.asph.normalMap = TEX.asphN; MAT.asph.normalScale.set(.35, .35); }
  MAT.grass = new THREE.MeshStandardMaterial({ map: TEX.grass, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  MAT.water = new THREE.MeshStandardMaterial({ color: 0x33463a, roughness: .09, metalness: .1, envMapIntensity: .9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  MAT.water.onBeforeCompile = s => {
    s.uniforms.uT = SKYU.time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform float uT;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{float a=sin(vWp.x*.35+uT*1.3)*.5+sin(vWp.z*.42-uT*1.1)*.5+sin((vWp.x+vWp.z)*.9+uT*2.)*.25;float b=cos(vWp.z*.33+uT*1.2)*.5+cos(vWp.x*.5-uT*.9)*.5;normal=normalize(normal+vec3(a*.12,0.,b*.12));}');
  };
}
// constructor troceado por zonas (para descartar lo que no se ve) + adaptación al relieve
class CB {
  constructor(CH = 500) { this.CH = CH; this.M = new Map(); }
  k(x, z) { const key = Math.floor(x / this.CH) + ',' + Math.floor(z / this.CH); let g = this.M.get(key); if (!g) this.M.set(key, g = new GB()); return g; }
  meshes(mat, opt = {}) {
    for (const [key, gb] of this.M) {
      if (gb.empty) continue; const geo = gb.build(); if (opt.uv) opt.uv(geo); if (opt.fix) opt.fix(geo); drapeY(geo, opt.dy || 0);
      geo.computeBoundingSphere(); const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = !!opt.shadow; scene.add(m);
      const [a, b] = key.split(',').map(Number); CHUNKS.push({ m, x: (a + .5) * this.CH, z: (b + .5) * this.CH, r: this.CH * .75, road: 1 });
    }
  }
}
function drapeY(geo, dy = 0) { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + hAt(P.getX(i), P.getZ(i)) + dy); P.needsUpdate = true; geo.computeBoundingSphere(); return geo; }
// cuadrilátero plano troceado a lo largo (≤18 m) para seguir el terreno
function quadS(cb, cx, cz, L, W, ang, y, col = 0xffffff) {
  const n = Math.max(1, Math.ceil(L / 18)), ax = Math.cos(ang), az = -Math.sin(ang);
  for (let k = 0; k < n; k++) { const o = ((k + .5) / n - .5) * L, x = cx + ax * o, z = cz + az * o; cb.k(x, z).add(GEO.plane, col, x, y, z, -PI / 2, 0, ang, L / n + .02, W, 1); }
}
function boxS(cb, cx, cz, L, H, D, rot, y) {
  const n = Math.max(1, Math.ceil(L / 18)), ax = Math.cos(rot), az = -Math.sin(rot);
  for (let k = 0; k < n; k++) { const o = ((k + .5) / n - .5) * L, x = cx + ax * o, z = cz + az * o; cb.k(x, z).add(GEO.box, 0xffffff, x, y, z, 0, rot, 0, L / n + .01, H, D); }
}
// caminos de arena (albero), setos y parterres en los parques
function parkPaths() {
  WORLD.hedges = []; WORLD.beds = [];
  const isP = v => v === M_PARK, seg = (pts, w) => { const P = pts.map(p => Array.isArray(p) && p[0] > 40.3 && p[0] < 40.6 && p[1] > -3.9 && p[1] < -3.5 ? LL(p[0], p[1]) : p); /* lat/lon de Madrid o ya en metros */ for (let i = 0; i < P.length - 1; i++) fillCapsule(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w / 2, M_PATH, isP); return P; };
  // El Retiro (paseos reales aproximados)
  const R = [
    [[[40.4198, -3.6868], [40.4192, -3.6857], [40.4186, -3.6846]], 9],                            // Paseo de la Argentina (de las Estatuas)
    [[[40.4152, -3.6886], [40.4128, -3.6855], [40.4102, -3.6826]], 9],                            // Paseo de Fernán Núñez
    [[[40.4165, -3.6880], [40.4164, -3.6840], [40.4163, -3.6800]], 7],                            // Paseo de México
    [[[40.4112, -3.6886], [40.4111, -3.6850], [40.4112, -3.6805]], 7],                            // Paseo de Cuba
    [[[40.4178, -3.6850], [40.4158, -3.6834], [40.4138, -3.6822]], 6],                            // Paseo de Venezuela → Palacio de Cristal
    [[[40.4205, -3.6808], [40.4170, -3.6797], [40.4130, -3.6800], [40.4098, -3.6812], [40.4092, -3.6845], [40.4100, -3.6878]], 10], // Paseo de Coches
    [[[40.4196, -3.6832], [40.4180, -3.6815], [40.4160, -3.6810]], 6],
  ];
  for (const [p, w] of R) seg(p, w);
  // paseo alrededor del Estanque Grande
  { const [lx, lz] = LL(40.4181, -3.6836), ring = []; for (let k = 0; k <= 32; k++) { const a = k / 32 * TAU; ring.push([lx + Math.cos(a) * 80, lz + Math.sin(a) * 45]); } seg(ring, 8); }
  // setos a ambos lados del Paseo de la Argentina
  { const P = [[40.4198, -3.6868], [40.4186, -3.6846]].map(p => LL(p[0], p[1])), dx = P[1][0] - P[0][0], dz = P[1][1] - P[0][1], L = hyp(dx, dz), ux = dx / L, uz = dz / L;
    for (let t = 4; t < L - 4; t += 7) for (const s of [-1, 1]) WORLD.hedges.push({ x: P[0][0] + ux * t - uz * s * 6.5, z: P[0][1] + uz * t + ux * s * 6.5, rot: Math.atan2(-uz, ux), len: 5.5, h: .9, w: .8 }); }
  // El Parterre (junto a la Puerta de Felipe IV): parterres con borde de seto
  { const [cx, cz] = LL(40.4160, -3.6872); for (let i = -1; i <= 1; i++) for (let j = -2; j <= 1; j++) { const x = cx + i * 13, z = cz + j * 17 + 8; if (mGet(x, z) !== M_PARK) continue; WORLD.beds.push({ x, z, rot: 0, w: 9, d: 13 }); for (const [ox, oz, rot, len] of [[0, -7, 0, 10], [0, 7, 0, 10], [-5, 0, PI / 2, 14], [5, 0, PI / 2, 14]]) WORLD.hedges.push({ x: x + ox, z: z + oz, rot, len, h: .55, w: .5 }); } }
  // La Rosaleda: corona de parterres
  { const [cx, cz] = LL(40.4108, -3.6845); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, x = cx + Math.cos(a) * 24, z = cz + Math.sin(a) * 24; if (mGet(x, z) === M_PARK) WORLD.beds.push({ x, z, rot: -a, w: 4, d: 10 }); } fillCapsule(cx - 30, cz, cx + 30, cz, 3, M_PATH, isP); fillCapsule(cx, cz - 30, cx, cz + 30, 3, M_PATH, isP); }
  // caminos reales de OSM dentro de los parques (Casa de Campo, Parque del Oeste, Madrid Río…)
  if (typeof OSM_PATHS !== 'undefined') for (const [w, f] of OSM_PATHS) for (let i = 0; i + 3 < f.length; i += 2) fillCapsule(f[i], f[i + 1], f[i + 2], f[i + 3], w / 2, M_PATH, isP);
  // resto de parques: anillo + radios
  for (const p of WORLD.parks) { if (p.n === 'El Retiro' || p.real || (p.osm && p.A > 30000)) continue; let cx = 0, cz = 0; for (const q of p.P) { cx += q[0]; cz += q[1]; } cx /= p.P.length; cz /= p.P.length;
    const big = p.n === 'Casa de Campo', ring = p.P.map(q => [cx + (q[0] - cx) * (big ? .55 : .72), cz + (q[1] - cz) * (big ? .55 : .72)]); ring.push(ring[0]); seg(ring, big ? 7 : 5);
    for (const q of p.P) seg([[cx, cz], [lerp(cx, q[0], .97), lerp(cz, q[1], .97)]], big ? 6 : 4); }
  // Madrid Río: paseos peatonales y carril bici a ambos lados del río
  const RV = WORLD.river;
  for (let i = 0; i < RV.length - 1; i++) { const a = RV[i], b = RV[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
    for (const s of [-1, 1]) { fillCapsule(a[0] + nx * s * 24, a[1] + nz * s * 24, b[0] + nx * s * 24, b[1] + nz * s * 24, 3.5, M_PATH, isP); fillCapsule(a[0] + nx * s * 40, a[1] + nz * s * 40, b[0] + nx * s * 40, b[1] + nz * s * 40, 2, M_PATH, isP);
      for (let t = 6; t < L; t += 9) WORLD.hedges.push({ x: a[0] + (b[0] - a[0]) * t / L + nx * s * 20, z: a[1] + (b[1] - a[1]) * t / L + nz * s * 20, rot: Math.atan2(-(b[1] - a[1]), b[0] - a[0]), len: 7, h: .7, w: 1.2 }); } }
}
function buildGround() {
  // textura de usos del suelo (1px = 8 m) para el terreno, con sombreado del relieve
  const S = 4, W = Math.ceil((MAP.x1 - MAP.x0) / S), H = Math.ceil((MAP.z1 - MAP.z0) / S);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H);
  const COL = { [M_FREE]: [112, 108, 98], [M_ROAD]: [70, 72, 76], [M_WALK]: [128, 124, 118], [M_PARK]: [86, 118, 58], [M_WATER]: [40, 70, 80], [M_PLAZA]: [140, 132, 118], [M_BLD]: [120, 116, 110], [M_RES]: [150, 146, 138], [M_AIR]: [104, 104, 100], [M_FIELD]: [128, 126, 86], [M_PATH]: [146, 122, 86] };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = MAP.x0 + i * S + 4, z = MAP.z0 + j * S + 4, v = mGet(x, z), k = (j * W + i) * 4, n = (hash2(i, j) - .5) * 14;
    let C = COL[v] || COL[0];
    // solares y patios entre edificios reales: mezcla de terrizo, hierba seca y losa
    if (v === M_FREE) { const q = hash2(i >> 2, j >> 2), r = hash2(i >> 3 ^ 77, j >> 3); C = q < .3 ? [104, 106, 72] : q < .55 ? [128, 116, 92] : r < .5 ? [112, 108, 98] : [96, 94, 90]; }
    const sh = cl(1 + (hAt(x - 8, z - 8) - hAt(x + 8, z + 8)) * .04, .8, 1.15);
    img.data[k] = (C[0] + n) * sh; img.data[k + 1] = (C[1] + n) * sh; img.data[k + 2] = (C[2] + n) * sh; img.data[k + 3] = 255;
  }
  tunPunchGround(img, W, H); // agujeros sobre las rampas de los túneles
  g.putImageData(img, 0, 0);
  const lt = new THREE.CanvasTexture(c); lt.encoding = THREE.sRGBEncoding; lt.anisotropy = 4;
  const gm = new THREE.MeshStandardMaterial({ map: lt, roughness: .95, alphaTest: TUN.hole.size ? .5 : 0 });
  gm.onBeforeCompile = s => {
    s.uniforms.tDet = { value: TEX.detail }; s.uniforms.tGrass = { value: TEX.grass }; s.uniforms.tGran = { value: TEX.granite };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform sampler2D tDet;uniform sampler2D tGrass;uniform sampler2D tGran;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat dt=texture2D(tDet,vWp.xz*.25).r*.6+texture2D(tDet,vWp.xz*.031).r*.8;diffuseColor.rgb*=.55+dt*.75;vec3 gr=mix(texture2D(tGrass,vWp.xz*.11).rgb,texture2D(tGrass,vWp.xz*.017+.3).rgb,.45);float rg=diffuseColor.g/max(diffuseColor.r,.004);float isG=smoothstep(1.45,1.75,rg)*step(diffuseColor.b,diffuseColor.g*.6);diffuseColor.rgb=mix(diffuseColor.rgb,gr*(.55+dt*.3),isG*.95);');
  };
  const pg = new THREE.PlaneGeometry(MAP.x1 - MAP.x0, MAP.z1 - MAP.z0, Math.round((MAP.x1 - MAP.x0) / TER.S), Math.round((MAP.z1 - MAP.z0) / TER.S)).rotateX(-PI / 2);
  pg.translate((MAP.x0 + MAP.x1) / 2, 0, (MAP.z0 + MAP.z1) / 2);
  const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); lt.flipY = false;
  drapeY(pg, -.02); pg.computeVertexNormals();
  const ground = new THREE.Mesh(pg, gm); ground.receiveShadow = true; scene.add(ground);
  // campo exterior
  // (anillo con hueco del tamaño del mapa: si fuese un plano entero taparía las zonas bajas, p. ej. Madrid Río a -17 m)
  const osh = new THREE.Shape([new THREE.Vector2(-30000, -30000), new THREE.Vector2(30000, -30000), new THREE.Vector2(30000, 30000), new THREE.Vector2(-30000, 30000)]);
  const ix0 = MAP.x0 + 30 - 1500, ix1 = MAP.x1 - 30 - 1500, iz0 = -(MAP.z1 - 30 + 2500), iz1 = -(MAP.z0 + 30 + 2500);
  osh.holes.push(new THREE.Path([new THREE.Vector2(ix0, iz0), new THREE.Vector2(ix0, iz1), new THREE.Vector2(ix1, iz1), new THREE.Vector2(ix1, iz0)]));
  const og = new THREE.ShapeGeometry(osh).rotateX(-PI / 2), ouv = og.attributes.uv; for (let i = 0; i < ouv.count; i++) ouv.setXY(i, ouv.getX(i) / 50, ouv.getY(i) / 50);
  const outer = new THREE.Mesh(og, new THREE.MeshStandardMaterial({ map: TEX.field, roughness: 1, color: 0x9a9a6e }));
  outer.position.set(1500, -.6, -2500); outer.receiveShadow = true; scene.add(outer);
  // agua: río (sigue el fondo del valle) y lagos
  const RV = WORLD.river, rg = new CB(800), rw = new CB(800);
  for (let i = 0; i < RV.length - 1; i++) {
    const a = RV[i], b = RV[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]), ang = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    quadS(rg, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + 34, 34, ang, .05);
    for (const s of [-1, 1]) { const nx = -(b[1] - a[1]) / L * s, nz = (b[0] - a[0]) / L * s, rot = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      boxS(rw, mx + nx * 17.6, mz + nz * 17.6, L + 2, 1.5, .55, rot, .2);   // pretil de granito
      boxS(rw, mx + nx * 17.6, mz + nz * 17.6, L + 2, .12, .8, rot, .99);   // albardilla
      quadS(rw, mx + nx * 16.6, mz + nz * 16.6, L + 2, 1.6, rot, .07); }   // escollera a ras del agua
  }
  for (const l of WORLD.lakes) rg.k(l.x, l.z).add(new THREE.CircleGeometry(.5, 40), 0xffffff, l.x, .08, l.z, -PI / 2, 0, 0, l.w, l.d, 1);
  for (const w of WORLD.waterPolys || []) rg.k(w.P[0][0], w.P[0][1]).add(new THREE.ShapeGeometry(new THREE.Shape(w.P.map(q => new THREE.Vector2(q[0], -q[1])))), 0xffffff, 0, .1, 0, -PI / 2, 0, 0, 1, 1, 1);
  rg.meshes(MAT.water);
  rw.meshes(new THREE.MeshStandardMaterial({ map: TEX.granite, color: 0xc9c0b0, roughness: .9 }), { shadow: true });
  if (typeof riverFootbridges === 'function') riverFootbridges();
  // calles peatonales (granito)
  const pl = new CB();
  for (const p of WORLD.pedPolys) for (let i = 0; i < p.P.length - 1; i++) { const a = p.P[i], b = p.P[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]); quadS(pl, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + p.w, p.w, -Math.atan2(b[1] - a[1], b[0] - a[0]), .07); }
  pl.meshes(MAT.granite, { uv: geo => { const P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) * .2, P.getZ(i) * .2); } });
}
function buildRoadMeshes() {
  const asph = new CB(), walk = new CB(), curb = new CB(), mark = new CB(), markS = new CB(), zeb = new CB();
  const N = RG.nodes;
  // ---- rejilla de tramos: para no pintar aceras, bordillos ni líneas encima de OTRA calzada ----
  const GC = 40, grid = new Map(), gk = (i, j) => i * 100003 + j;
  RG.edges.forEach((e, ei) => { const A = N[e.a], B = N[e.b], m = e.w / 2 + 2;
    const x0 = Math.floor((Math.min(A.x, B.x) - m) / GC), x1 = Math.floor((Math.max(A.x, B.x) + m) / GC), z0 = Math.floor((Math.min(A.z, B.z) - m) / GC), z1 = Math.floor((Math.max(A.z, B.z) + m) / GC);
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = gk(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(ei); } });
  const hubs = N.filter(n => n.e.length > 2);
  const hubGrid = new Map(); for (const n of hubs) { const k = gk(Math.floor(n.x / GC), Math.floor(n.z / GC)); if (!hubGrid.has(k)) hubGrid.set(k, []); hubGrid.get(k).push(n); }
  const onOther = (x, z, self, pad) => { const i = Math.floor(x / GC), j = Math.floor(z / GC);
    for (const ei of grid.get(gk(i, j)) || []) { if (ei === self) continue; const o = RG.edges[ei], A = N[o.a], dx = x - A.x, dz = z - A.z, t = dx * o.ux + dz * o.uz;
      if (t < -.5 || t > o.len + .5) continue; if (Math.abs(-dx * o.uz + dz * o.ux) < o.w / 2 + pad) return true; }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const n of hubGrid.get(gk(i + a, j + b)) || []) { const se = RG.edges[self]; if (se && (n === N[se.a] || n === N[se.b])) continue; if (hyp(x - n.x, z - n.z) < n.r + .6 + pad) return true; }
    return false; };
  // trocea una tira (de t0 a t1 a lo largo del tramo, desplazada 'off') en los trozos que no pisan otra calzada
  const strip = (e, ei, A, t0, t1, off, pad, emit) => { const st = 2, n = Math.max(1, Math.ceil((t1 - t0) / st)), d = (t1 - t0) / n, rx = -e.uz, rz = e.ux; let run = -1;
    for (let k = 0; k <= n; k++) { let free = false; if (k < n) { const t = t0 + (k + .5) * d; free = !onOther(A.x + e.ux * t + rx * off, A.z + e.uz * t + rz * off, ei, pad); }
      if (free && run < 0) run = k; else if (!free && run >= 0) { const a = t0 + run * d, b = t0 + k * d, L = b - a; if (L > .6) emit(A.x + e.ux * (a + L / 2) + rx * off, A.z + e.uz * (a + L / 2) + rz * off, L); run = -1; } } };
  RG.edges.forEach((e, ei) => {
    const A = N[e.a], B = N[e.b], ang = -Math.atan2(e.uz, e.ux), rot = Math.atan2(-e.uz, e.ux);
    const t0 = A.e.length > 2 ? A.r : 0, t1 = e.len - (B.e.length > 2 ? B.r : 0), L = t1 - t0;
    if (L <= .5) return;
    const cx = A.x + e.ux * (t0 + L / 2), cz = A.z + e.uz * (t0 + L / 2);
    quadS(asph, cx, cz, L + 1, e.w, ang, .04);
    if (e.sw > 0) for (const s of [-1, 1]) {
      const o = (e.w / 2 + e.sw / 2) * s, oc = (e.w / 2 + .12) * s;
      strip(e, ei, A, t0, t1, o, e.sw / 2, (x, z, l) => quadS(walk, x, z, l, e.sw, ang, .15));
      strip(e, ei, A, t0, t1, oc, .25, (x, z, l) => boxS(curb, x, z, l, .16, .26, rot, .08));
    }
    if (L > 8) {
      const m0 = t0 + 2, m1 = t1 - 2, mk = (cb, o, w) => strip(e, ei, A, m0, m1, o, .3, (x, z, l) => quadS(cb, x, z, l, w, ang, .055));
      if (e.ow) { for (let k = 1; k < e.lanes; k++) mk(mark, (k - e.lanes / 2) * 3.4, .14); }
      else if (e.type === 'mn') mk(mark, 0, .12);
      else {
        for (const s of [-.12, .12]) mk(markS, s, .12);
        for (let k = 1; k < e.lanes; k++) for (const s of [-1, 1]) mk(mark, k * 3.3 * s, .13);
        for (const s of [-1, 1]) mk(markS, (e.w / 2 - .45) * s, .12);
      }
      for (const [nd, sgn, t] of [[A, 1, t0], [B, -1, t1]]) {
        if (nd.e.length < 3) continue;
        const zx = A.x + e.ux * (t + sgn * 2.2), zz = A.z + e.uz * (t + sgn * 2.2);
        zeb.k(zx, zz).add(GEO.plane, 0xffffff, zx, .056, zz, -PI / 2, 0, ang, 3, e.w - .6, 1);
        if (!e.ow) { const sx = A.x + e.ux * (t + sgn * 4.3) + (-e.uz) * (-sgn) * e.w / 4, sz = A.z + e.uz * (t + sgn * 4.3) + e.ux * (-sgn) * e.w / 4; markS.k(sx, sz).add(GEO.plane, 0xffffff, sx, .056, sz, -PI / 2, 0, ang, .4, e.w / 2 - .6, 1); }
      }
    }
  });
  for (const n of N) if (n.e.length > 2) asph.k(n.x, n.z).add(new THREE.CircleGeometry(n.r + .6, 16).rotateX(-PI / 2), 0xffffff, n.x, .045, n.z);
  const wuv = sc => geo => { const P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) * sc, P.getZ(i) * sc); };
  asph.meshes(MAT.asph, { uv: wuv(.07) });
  walk.meshes(MAT.walk, { uv: wuv(.35) });
  curb.meshes(MAT.curb);
  mark.meshes(MAT.mark, { fix: geo => fixDashUV(geo, 6) });
  markS.meshes(MAT.markS);
  zeb.meshes(MAT.zebra, { fix: geo => fixDashUV(geo, 1.2, 1) });
}
// repetir la textura de guiones según la longitud del quad
function fixDashUV(geo, period, across) {
  const P = geo.attributes.position, U = geo.attributes.uv;
  for (let i = 0; i < P.count; i += 6) {
    // quad no indexado: 6 vértices; estimar longitud a partir de los vértices
    let mx = 0; const v0 = [P.getX(i), P.getZ(i)];
    for (let k = 1; k < 6; k++) mx = Math.max(mx, hyp(P.getX(i + k) - v0[0], P.getZ(i + k) - v0[1]));
    // longitud ≈ diagonal ≈ largo del quad
    for (let k = 0; k < 6; k++) { const u = U.getX(i + k), v = U.getY(i + k); if (across) U.setXY(i + k, v * mx / period, u); else U.setXY(i + k, v, u * mx / period); }
  }
  U.needsUpdate = true;
}

// =====================================================================
//  EDIFICIOS (instancias con shader de fachada)
// =====================================================================
let FACADE_ATLAS;
function makeAtlas() {
  // 8 teselas de 128x128: 0 balcón clásico, 1 clásico liso, 2 ladrillo, 3 oficinas, 4 cristal, 5 bajo comercial, 6 mirador, 7 años 60
  const c = document.createElement('canvas'); c.width = 1536; c.height = 256; const g = c.getContext('2d');
  const win = (x, y, w, h, frame = '#e8e4da') => {
    g.fillStyle = frame; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, '#4b5f72'); gr.addColorStop(.6, '#1f2c38'); gr.addColorStop(1, '#3a4a5a');
    g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = frame; g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x, y + h * .35, w, 3);
  };
  const T = (i, fn) => { g.save(); g.translate(i * 128, 0); g.beginPath(); g.rect(0, 0, 128, 128); g.clip(); fn(); g.restore(); };
  // 0 balcón clásico madrileño
  T(0, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 0, 128, 5);
    g.fillStyle = '#efe9dc'; g.fillRect(30, 10, 68, 98); win(38, 16, 52, 84);
    g.fillStyle = '#3c5a3a'; g.fillRect(28, 16, 9, 84); g.fillRect(91, 16, 9, 84); // contraventanas
    g.fillStyle = '#d8d2c4'; g.fillRect(24, 100, 80, 6); g.fillStyle = '#1b1b1b'; g.fillRect(26, 84, 76, 2.5); for (let x = 28; x < 102; x += 5) g.fillRect(x, 84, 1.6, 16); g.fillRect(26, 99, 76, 2);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(24, 106, 80, 4); });
  // 1 clásico liso
  T(1, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, 0, 128, 4); win(36, 26, 56, 70); g.fillStyle = '#e1dbcd'; g.fillRect(30, 96, 68, 7); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(30, 103, 68, 3); g.fillStyle = '#e6e0d4'; g.fillRect(30, 18, 68, 6); });
  // 2 ladrillo visto
  T(2, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < 128; y += 8) { g.fillRect(0, y, 128, 1.5); for (let x = (y / 8 % 2) * 12; x < 128; x += 24) g.fillRect(x, y, 1.5, 8); } win(34, 24, 60, 72, '#cfcabe'); g.fillStyle = '#d6d0c4'; g.fillRect(30, 96, 68, 6); });
  // 3 oficinas (bandas horizontales)
  T(3, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); const gr = g.createLinearGradient(0, 30, 0, 100); gr.addColorStop(0, '#5b7590'); gr.addColorStop(1, '#22303d'); g.fillStyle = gr; g.fillRect(0, 30, 128, 70); g.fillStyle = '#d0d0cc'; for (let x = 0; x < 128; x += 32) g.fillRect(x, 30, 3, 70); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, 100, 128, 4); });
  // 4 muro cortina de cristal
  T(4, () => { const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#7f9fbc'); gr.addColorStop(.5, '#3a5670'); gr.addColorStop(1, '#5c7a96'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = '#9aa6b0'; g.fillRect(0, 0, 128, 4); g.fillRect(0, 0, 3, 128); g.fillRect(64, 0, 2, 128); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 60, 128, 2); });
  // 5 bajo comercial
  T(5, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2b2b2b'; g.fillRect(8, 22, 112, 106); const gr = g.createLinearGradient(0, 30, 0, 128); gr.addColorStop(0, '#5f6e78'); gr.addColorStop(1, '#1a2026'); g.fillStyle = gr; g.fillRect(14, 30, 100, 98); g.fillStyle = '#2b2b2b'; g.fillRect(62, 30, 4, 98); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 128, 14); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(14, 30, 100, 3); });
  // 6 mirador acristalado
  T(6, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f4f4f0'; g.fillRect(22, 8, 84, 104); for (let k = 0; k < 3; k++) win(28 + k * 26, 16, 20, 80, '#f8f8f6'); g.fillStyle = '#cfc9bc'; g.fillRect(18, 104, 92, 8); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(18, 112, 92, 4); });
  // 7 años 60 (terrazas)
  T(7, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); win(16, 20, 44, 64, '#ddd'); win(70, 34, 42, 50, '#ddd'); g.fillStyle = '#c8c2b5'; g.fillRect(0, 88, 128, 8); g.fillStyle = '#8f8a80'; g.fillRect(0, 76, 128, 3); for (let x = 2; x < 128; x += 8) g.fillRect(x, 76, 2, 12); });
  // canal alfa: máscara de ventana
  // 8 piedra neoclásica (pilastras y frontón)
  T(8, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, 0, 12, 128); g.fillRect(116, 0, 12, 128); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(2, 0, 4, 128);
    win(40, 30, 48, 66, '#efe8da'); g.fillStyle = '#e6dfcf'; g.beginPath(); g.moveTo(32, 26); g.lineTo(64, 12); g.lineTo(96, 26); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(32, 26, 64, 3); g.fillStyle = '#ddd5c4'; g.fillRect(34, 96, 60, 8); for (let x = 36; x < 92; x += 6) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 104, 3, 10); } });
  // 9 moderno blanco (bandas de terrazas)
  T(9, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); const gr = g.createLinearGradient(0, 24, 0, 100); gr.addColorStop(0, '#4a6278'); gr.addColorStop(1, '#1c2632'); g.fillStyle = gr; g.fillRect(6, 24, 116, 74); g.fillStyle = '#f4f4f2'; g.fillRect(60, 24, 4, 74); g.fillStyle = '#eeeeec'; g.fillRect(0, 98, 128, 12); g.fillStyle = 'rgba(30,35,40,.5)'; g.fillRect(0, 88, 128, 2); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 110, 128, 4); });
  // 10 corrala (galería con barandilla)
  T(10, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); win(44, 22, 40, 60, '#f4efe6'); g.fillStyle = '#5a3a24'; g.fillRect(44, 22, 40, 60); g.fillStyle = '#3a4a5a'; g.fillRect(48, 26, 32, 30); g.fillStyle = '#d8cfbd'; g.fillRect(0, 86, 128, 6); g.fillStyle = '#2a2a2a'; g.fillRect(0, 84, 128, 2); for (let x = 2; x < 128; x += 6) g.fillRect(x, 84, 1.5, 22); g.fillRect(0, 104, 128, 2); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 92, 128, 14); g.fillStyle = '#7a5030'; g.fillRect(14, 60, 6, 24); g.fillRect(108, 60, 6, 24); });
  // 11 neomudéjar (ladrillo con arcos)
  T(11, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < 128; y += 7) { g.fillRect(0, y, 128, 1.2); for (let x = (y / 7 % 2) * 10; x < 128; x += 20) g.fillRect(x, y, 1.2, 7); }
    g.fillStyle = '#e8dcc6'; g.beginPath(); g.moveTo(36, 100); g.lineTo(36, 44); g.arc(64, 44, 28, PI, 0); g.lineTo(92, 100); g.fill(); g.fillStyle = '#2a3846'; g.beginPath(); g.moveTo(42, 98); g.lineTo(42, 46); g.arc(64, 46, 22, PI, 0); g.lineTo(86, 98); g.fill(); g.fillStyle = '#e8dcc6'; g.fillRect(62, 26, 4, 72); g.fillRect(42, 62, 44, 3); g.fillStyle = 'rgba(120,40,20,.35)'; for (let x = 4; x < 128; x += 16) g.fillRect(x, 4, 8, 8); });
  const id = g.getImageData(0, 0, 1536, 128), d = id.data, mk = g.createImageData(1536, 128), m = mk.data;
  for (let i = 0; i < d.length; i += 4) { const r = d[i], b = d[i + 2]; const v = (b > r + 12 && b > 50 && r < 150) ? 255 : 0; m[i] = m[i + 1] = m[i + 2] = v; m[i + 3] = 255; }
  g.putImageData(mk, 0, 128);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.LinearEncoding; t.premultiplyAlpha = false; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  FACADE_ATLAS = t;
}
// merged = geometría fusionada (edificios reales de OSM): las coordenadas de fachada vienen en el atributo aB
function facadeMaterial(merged) {
  makeAtlas();
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, metalness: 0, vertexColors: !!merged });
  if (merged) m.customProgramCacheKey = () => 'facadeMerged';
  m.onBeforeCompile = s => {
    s.uniforms.tAt = { value: FACADE_ATLAS }; s.uniforms.uNight = NIGHTU; s.uniforms.uShut = SHUTU;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (merged ? 'attribute vec4 aInfo;attribute vec3 aB;' : 'attribute vec3 aInfo;') + 'varying vec3 vInfo;varying vec2 vFu;varying float vRoof;varying float vTopD;varying float vH;varying float vWp;varying float vSd;')
      .replace('#include <begin_vertex>', merged ? `#include <begin_vertex>
        vInfo=vec3(aInfo.x,aInfo.y,aInfo.z*.1); float fw=vInfo.x<3.5&&vInfo.x>2.5?3.2:(vInfo.x>3.5&&vInfo.x<4.5?2.6:(vInfo.x>8.5&&vInfo.x<9.5?5.5:4.1));
        vFu=vec2(aB.x/fw,aB.y/vInfo.z); vRoof=step(.5,normal.y); vTopD=aB.z; vH=aB.y; vSd=aInfo.w/61.; vWp=aB.x+vSd*97.;` : `#include <begin_vertex>
        vec3 isc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 lp=position*isc; float fw=aInfo.x<3.5&&aInfo.x>2.5?3.2:(aInfo.x>3.5&&aInfo.x<4.5?2.6:(aInfo.x>8.5&&aInfo.x<9.5?5.5:4.1));
        vFu=vec2((abs(normal.z)>.5?lp.x:lp.z)/fw,lp.y/aInfo.z); vRoof=step(.5,normal.y); vInfo=aInfo; vTopD=isc.y-lp.y; vH=lp.y; vWp=(abs(normal.z)>.5?lp.x:lp.z)+lp.y*.0; vSd=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453); vSd=floor(vSd*61.+.5)/61.; vWp+=vSd*97.;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tAt;uniform float uNight;uniform float uShut;varying vec3 vInfo;varying vec2 vFu;varying float vRoof;varying float vTopD;varying float vH;varying float vWp;varying float vSd;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <map_fragment>', `
        float st=vInfo.x; vec2 cell=floor(vFu); vec2 f=fract(vFu);
        float shop=vInfo.y; float tile=st; if(vFu.y<1.&&shop>.5)tile=5.; if(vFu.y<1.&&shop<.5&&st<2.5)tile=1.;
        float fu=(tile+clamp(f.x,.006,.994))/12.;float fv=clamp(f.y,.01,.99)*.5;
        vec4 tx=texture2D(tAt,vec2(fu,.5+fv)); float glass=texture2D(tAt,vec2(fu,fv)).r;
        vec3 wall=diffuseColor.rgb*vColor;
        vec3 c=mix(wall*tx.rgb, pow(tx.rgb,vec3(2.2))*1.2, glass);
        if(tile==4.)c=pow(tx.rgb,vec3(2.2))*1.3;
        float sd=floor(vSd*61.+.5)/61.;
        float isWall=(1.-glass)*step(tile,3.5)+(1.-glass)*step(4.5,tile);
        // revoco con manchas, desconchones y variación de color
        float n1=vn(vec2(vWp,vH)*1.9),n2=vn(vec2(vWp,vH)*8.),n3=vn(vec2(vWp,vH)*.18);
        c*=mix(1.,(.9+.1*n1+.06*n2)*mix(.88,1.05,n3),isWall);
        // churretes de lluvia y suciedad bajo los alféizares
        float stk=vn(vec2(vWp*3.1,vH*.22))*vn(vec2(vWp*11.,vH*.6));
        c*=1.-isWall*.22*smoothstep(.3,.62,stk)*smoothstep(0.,6.,vTopD);
        c*=1.-isWall*.16*smoothstep(.22,.0,f.y)*step(.5,1.-step(4.5,tile)*step(tile,5.5));
        // suciedad a pie de calle
        c*=1.-.28*(1.-smoothstep(0.,2.4,vH))*(1.-glass);
        // zócalo de granito en portales
        if(vH<.85&&tile!=5.&&vRoof<.5){c=vec3(.36,.35,.33)*(.75+.35*n2)*(.85+.15*vn(vec2(vWp*20.,vH*20.)));glass=0.;}
        // impostas entre plantas
        if((st<2.5||st==6.||st==8.||st==10.||st==11.)&&vFu.y>1.){float fy=fract(vFu.y);if(fy<.035)c=wall*1.08;else if(fy<.07)c*=.78;}
        // cornisa y su sombra
        if(vTopD<.35)c=wall*.55; else if(vTopD<.85)c=wall*1.1*(.9+.1*n2); else if(vTopD<1.25)c*=.66;
        // hueco de ventana: sombra del dintel y del lateral
        if(glass>.5&&tile!=4.){float ga=texture2D(tAt,vec2(fu,clamp(f.y+.05,.01,.99)*.5)).r,gl=texture2D(tAt,vec2(fu-.0035,fv)).r;c*=mix(1.,.45,1.-ga);c*=mix(1.,.72,1.-gl);
          // persianas enrollables a distintas alturas y cortinas
          float hb=hh(cell*1.71+sd*13.);float lvl=hb<.3?0.:(hb-.3)/.7;vec3 pc=hb>.82?vec3(.62,.52,.38):(sd>.66?vec3(.22,.36,.27):(sd>.33?vec3(.78,.74,.66):vec3(.45,.33,.22)));
          if(f.y>mix(.9,.18,lvl)&&lvl>.02){c=pc*(.82+.18*step(.5,fract(f.y*55.)))*(.85+.15*n1);glass=0.;}
          else if(hh(cell+sd*5.)>.6)c=mix(c,vec3(.55,.42,.3)*.35,.35);}
        // persianas metálicas de las tiendas cerradas (con algún grafiti)
        float shut=0.;if(tile==5.&&hh(cell*.91+sd)<uShut*.92&&f.y>.18){shut=1.;float gr=vn(vec2(vWp*.7,vH*1.3)+sd*30.);vec3 gc=mix(vec3(.85,.2,.4),vec3(.2,.6,.9),hh(cell+sd));c=vec3(.5,.51,.52)*(.8+.2*step(.5,fract(vH*14.)))*(.85+.2*n2);c=mix(c,gc*.7,smoothstep(.62,.7,gr)*.8);glass=0.;}
        float rnd=hh(cell+vInfo.zz*7.31);
        c*=mix(.92,1.06,hh(vec2(cell.y,vInfo.z)));
        c*=.8+.2*smoothstep(0.,1.6,vFu.y); c*=1.-.06*smoothstep(.3,1.,fract(vFu.y))*(1.-glass);
        if(vRoof>.5){float rk=hh(vec2(vSd*17.3,vInfo.z));vec3 rc=rk<.42?vec3(.30,.12,.075):(rk<.8?vec3(.15,.145,.14):vec3(.27,.26,.245));c=rc*(.8+.2*hh(floor(vFu*3.)))*(.85+.25*n3);glass=0.;}
        diffuseColor.rgb=c; vec3 gW=vec3(glass*(1.-vRoof));`)
      .replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,gW.x);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.55,gW.x);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float lit=step(.58,hh(cell*1.37+vInfo.zz))*gW.x; vec3 lc=mix(vec3(1.,.78,.45),vec3(.8,.9,1.),step(.8,hh(cell+3.1)));
        if(tile==5.)lit=gW.x*(1.-uShut*.85); if(hh(cell+7.7)>.93)lc=vec3(.45,.55,1.);
        totalEmissiveRadiance+=lc*lit*uNight*(.9+.6*hh(cell+.5));`);
  };
  return m;
}
function buildBuildingMeshes() {
  osmBuildMeshes(); tunBuildMeshes();
  const mat = facadeMaterial(), CH = 500, chunks = new Map();
  for (const b of WORLD.bList) { if (b.noRender) continue; const k = Math.floor(b.x / CH) + ',' + Math.floor(b.z / CH); let a = chunks.get(k); if (!a) chunks.set(k, a = []); a.push(b); }
  const o = new THREE.Object3D(), col = new THREE.Color();
  WORLD.bChunks = [];
  for (const [k, list] of chunks) {
    const geo = GEO.boxB.clone();
    const info = new Float32Array(list.length * 3);
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, hmax = 0;
    list.forEach((b, i) => {
      o.position.set(b.x, b.y0, b.z); o.rotation.set(0, b.rot, 0); o.scale.set(b.w, b.h, b.d); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, col.setHex(muteCol(b.col))); info[i * 3] = b.st; info[i * 3 + 1] = b.shop; info[i * 3 + 2] = b.fh;
      x0 = Math.min(x0, b.x - 30); x1 = Math.max(x1, b.x + 30); z0 = Math.min(z0, b.z - 30); z1 = Math.max(z1, b.z + 30); hmax = Math.max(hmax, b.y0 + b.h);
    });
    geo.setAttribute('aInfo', new THREE.InstancedBufferAttribute(info, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, hmax / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, z1 - z0, hmax) / 2);
    im.castShadow = true; im.receiveShadow = true; scene.add(im); WORLD.bChunks.push(im); CHUNKS.push({ m: im, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, big: hmax > 60 });
  }
  // tejados abuhardillados y maquinaria en azoteas
  const roofs = WORLD.bList.filter(b => b.roof && !b.noRender && b.w > 8), mansard = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(.36, 1), new THREE.Vector2(-.36, 1)]), { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
  const rm = new THREE.InstancedMesh(mansard, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85 }), roofs.length);
  const rc = new THREE.Color();
  roofs.forEach((b, i) => { o.position.set(b.x, b.y0 + b.h, b.z); o.rotation.set(0, b.rot, 0); o.scale.set(b.w - .4, 2.6, b.d - .4); o.updateMatrix(); rm.setMatrixAt(i, o.matrix); rm.setColorAt(i, rc.setHex(SR() < .45 ? 0x6c7178 : spick([0x9a5c40, 0x8a5038, 0xa86a4c]))); });
  rm.castShadow = true; rm.receiveShadow = true; rm.frustumCulled = false; scene.add(rm);
  const flat = WORLD.bList.filter(b => !b.roof && !b.noRender && b.w > 10 && SR() < .5), acs = [];
  for (const b of flat) { const n = 1 + sri(3); for (let k = 0; k < n; k++) { const lx = srnd(-b.w * .35, b.w * .35), lz = srnd(-b.d * .35, b.d * .35), c = Math.cos(b.rot), s = Math.sin(b.rot); acs.push([b.x + lx * c + lz * s, b.y0 + b.h, b.z - lx * s + lz * c, srnd(1.2, 3.5), srnd(1, 2.2), srnd(1.2, 3), b.rot]); } }
  const am = new THREE.InstancedMesh(GEO.boxB, new THREE.MeshStandardMaterial({ color: 0x9a9a96, roughness: .6, metalness: .3 }), acs.length);
  acs.forEach((a, i) => { o.position.set(a[0], a[1], a[2]); o.rotation.set(0, a[6], 0); o.scale.set(a[3], a[4], a[5]); o.updateMatrix(); am.setMatrixAt(i, o.matrix); });
  am.castShadow = true; am.frustumCulled = false; scene.add(am);
}

// =====================================================================
//  ÁRBOLES, FAROLAS, SEMÁFOROS, BANCOS (instancias)
// =====================================================================
const LAMP_HEADS = [], BENCH_GRID = new Map();
function nearBench(x, z, r = 1.6) { const k = Math.floor(x / 50) * 100003 + Math.floor(z / 50); let best = null, bd = r; for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) { const a = BENCH_GRID.get(k + dx * 100003 + dz); if (a) for (const b of a) { const d = hyp(b.x - x, b.z - z); if (d < bd) { bd = d; best = b; } } } return best; }
const CHUNKS = [];
let chunkT = 0;
function updateChunks(dt) {
  chunkT -= dt; if (chunkT > 0) return; chunkT = .4;
  const px = cam.position.x, pz = cam.position.z, D = CFG.draw * 1.1, Ds = Math.min(D * .6, CFG.quality >= 2 ? 700 : CFG.cb ? 360 : 480);
  for (const c of CHUNKS) { const d = hyp(c.x - px, c.z - pz) - c.r; c.m.visible = !G.inside && d < (c.small ? Ds : c.big ? D * 1.6 : D); }
}
let TL_MESH = null;
function treeGeo(kind) {
  const b = new GB();
  if (kind === 0) { // plátano de sombra
    b.add(new THREE.CylinderGeometry(.16, .26, 4.4, 6, 1, true), 0x8b7d6a, 0, 2.2, 0);
    for (const [x, y, z, r, c] of [[0, 6.2, 0, 2.6, 0x4a7430], [1.4, 5.6, .6, 1.9, 0x5a8636], [-1.3, 5.9, -.5, 2, 0x426a2c], [.3, 7.3, -.7, 1.7, 0x557f34], [-.4, 5.2, 1.2, 1.6, 0x4b7531]]) b.add(new THREE.IcosahedronGeometry(1, 1), c, x, y, z, 0, 0, 0, r, r * .85, r);
  } else if (kind === 1) { // pino piñonero
    b.add(new THREE.CylinderGeometry(.18, .3, 7, 7), 0x6a4a34, 0, 3.5, 0, .05);
    for (const [x, y, z, r, c] of [[0, 7.6, 0, 3.4, 0x2f5a2a], [1.6, 7.2, .6, 2.2, 0x37632f], [-1.5, 7.3, -.6, 2.3, 0x2c5427]]) b.add(new THREE.IcosahedronGeometry(1, 0), c, x, y, z, 0, 0, 0, r, r * .45, r);
  } else { // encina
    b.add(new THREE.CylinderGeometry(.14, .22, 2.4, 6), 0x5e4a38, 0, 1.2, 0);
    for (const [x, y, z, r, c] of [[0, 3.4, 0, 2.2, 0x3f5e2e], [1, 3, .5, 1.5, 0x48693a], [-.9, 3.1, -.4, 1.6, 0x3a5629]]) b.add(new THREE.IcosahedronGeometry(1, 0), c, x, y, z, 0, 0, 0, r, r * .8, r);
  }
  return b.build();
}
// ---- árboles realistas: tronco y ramas + tarjetas de hojas con textura recortada ----
const LEAFTEX = {};
function leafTex(kind) {
  if (LEAFTEX[kind]) return LEAFTEX[kind];
  const pal = [['#5f8a3a', '#4c7a2e', '#6e9a44', '#3f6a28', '#86a956'], ['#2f5226', '#3a6230', '#284a22', '#466e36', '#22401c'], ['#3f5a2c', '#4a6634', '#344e26', '#55703c', '#2d4422']][kind];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const R = mulberry(31 + kind);
  for (let i = 0; i < (kind === 1 ? 900 : 520); i++) {
    const a = R() * TAU, r = Math.pow(R(), .7) * 118, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * .9; g.save(); g.translate(x, y); g.rotate(R() * TAU);
    g.fillStyle = pal[(R() * pal.length) | 0];
    if (kind === 1) { g.fillRect(-.8, -9, 1.6, 18); }                                                             // agujas de pino
    else if (kind === 0) { const s = 6 + R() * 7; g.beginPath(); for (let k = 0; k < 5; k++) { const aa = k / 5 * TAU - PI / 2, rr = k % 2 ? s * .55 : s; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.fill(); } // hoja palmeada (plátano)
    else { g.beginPath(); g.ellipse(0, 0, 2.6 + R() * 2, 5 + R() * 3, 0, 0, TAU); g.fill(); }                      // encina
    g.restore();
  }
  // ramitas
  g.strokeStyle = 'rgba(70,52,34,.8)'; g.lineWidth = 1.6; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(128, 128); const a = R() * TAU; g.quadraticCurveTo(128 + Math.cos(a + .4) * 50, 128 + Math.sin(a + .4) * 50, 128 + Math.cos(a) * 105, 128 + Math.sin(a) * 105); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  return LEAFTEX[kind] = t;
}
function treeParts(kind) {
  const R = mulberry(7 + kind * 13), r = (a, b) => a + R() * (b - a), bark = new GB(), pos = [], nor = [], uv = [], col = [];
  const P = kind === 0 ? { h: 4.6, tr: .2, cy: 7.2, rx: 3.6, ry: 2.9, n: 125, s: 1.75, br: 7, cl: 9 } : kind === 1 ? { h: 7.4, tr: .24, cy: 8.6, rx: 4.4, ry: 1.7, n: 130, s: 1.8, br: 7, cl: 8 } : { h: 2.4, tr: .2, cy: 3.9, rx: 2.8, ry: 2.1, n: 85, s: 1.45, br: 5, cl: 7 };
  // racimos: las hojas se agrupan alrededor de unos cuantos centros → copa con bultos y huecos, no una bola
  const CL = []; for (let i = 0; i < P.cl; i++) { const u = r(-.6, 1), th = r(0, TAU), sx = Math.sqrt(1 - u * u), uu = kind === 1 ? Math.abs(u) * .9 - .2 : u; CL.push([sx * Math.cos(th) * r(.45, .85), uu * r(.45, .85), sx * Math.sin(th) * r(.45, .85)]); }
  const barkC = kind === 0 ? 0x9a8e7a : kind === 1 ? 0x6a4a34 : 0x5a4636;
  bark.add(new THREE.CylinderGeometry(P.tr * .75, P.tr * 1.25, P.h, 8, 3), barkC, 0, P.h / 2, 0);
  for (let i = 0; i < P.br; i++) { const a = i / P.br * TAU + r(-.3, .3), L = r(P.rx * .45, P.rx * .8), el = kind === 1 ? r(.15, .4) : r(.5, .9), q = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
    const m = new THREE.Matrix4().compose(new THREE.Vector3(0, P.h - .2, 0).addScaledVector(q, L / 2), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q), new THREE.Vector3(1, 1, 1));
    bark.addM(new THREE.CylinderGeometry(P.tr * .25, P.tr * .55, L, 5), barkC, m); }
  // tarjetas de hojas repartidas por la copa (normales esféricas → iluminación suave)
  const v = new THREE.Vector3(), n = new THREE.Vector3(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < P.n; i++) {
    const c0 = CL[i % P.cl], sp = .42;
    const px = c0[0] + r(-sp, sp), py = c0[1] + r(-sp, sp) * .8, pz = c0[2] + r(-sp, sp), u = cl(py, -1, 1), rr = Math.min(1, Math.hypot(px, py, pz));
    n.set(px, kind === 1 ? py * .6 : py, pz).normalize();
    v.set(px * P.rx, P.cy + py * P.ry, pz * P.rx);
    ax.set(r(-1, 1), r(-1, 1), r(-1, 1)).normalize(); ay.crossVectors(ax, n.clone().add(new THREE.Vector3(r(-.5, .5), r(-.5, .5), r(-.5, .5))).normalize()).normalize(); ax.crossVectors(ay, n).normalize();
    if (kind === 1 && i % 3 === 0) { ay.copy(up).cross(n).normalize(); ax.crossVectors(ay, up).normalize(); }
    const s = P.s * r(.75, 1.25), sh = .75 + .25 * (u * .5 + .5) * rr, cc = [sh * r(.9, 1.05), sh * r(.95, 1.05), sh * r(.85, 1)];
    const corners = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]];
    const Q = corners.map(([a, b, tu, tv]) => [v.x + (ax.x * a + ay.x * b) * s / 2, v.y + (ax.y * a + ay.y * b) * s / 2, v.z + (ax.z * a + ay.z * b) * s / 2, tu, tv]);
    for (const k of [0, 1, 2, 0, 2, 3]) { const q = Q[k]; pos.push(q[0], q[1], q[2]); const nn = v.clone().sub(new THREE.Vector3(0, P.cy, 0)).normalize().lerp(up, .25).normalize(); nor.push(nn.x, nn.y, nn.z); uv.push(q[3], q[4]); col.push(...cc); }
  }
  const leaves = new THREE.BufferGeometry(); leaves.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); leaves.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); leaves.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); leaves.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return { bark: bark.build(), leaves };
}
// estación del año según la fecha: los plátanos de sombra amarillean en otoño y se quedan medio pelados en invierno
function treeSeason(kind) {
  const d = new Date(), m = d.getMonth() + 1 + d.getDate() / 31;
  if (kind !== 0) return { tint: kind === 1 ? [.95, 1, .9] : [.9, .95, .85], thin: 0, vari: .3 }; // pinos y encinas: siempre verdes
  if (m >= 3.5 && m < 5) return { tint: [1.12, 1.15, .8], thin: .05, vari: .4 };   // primavera: verde claro, brotando
  if (m >= 5 && m < 9.6) return { tint: [1, 1, 1], thin: 0, vari: .35 };           // verano
  if (m >= 9.6 && m < 11) return { tint: [1.45, 1.05, .45], thin: .12, vari: .9 }; // otoño: amarillos y ocres
  if (m >= 11 && m < 12.4) return { tint: [1.5, .92, .4], thin: .45, vari: 1 };   // otoño tardío
  return { tint: [1.25, .82, .45], thin: .72, vari: .8 };                          // invierno: casi pelados, hojas secas
}
function leafMat(kind) {
  const m = new THREE.MeshStandardMaterial({ map: leafTex(kind), alphaTest: .45, side: THREE.DoubleSide, vertexColors: true, roughness: .85, metalness: 0, envMapIntensity: .6 });
  m.userData.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafTex(kind), alphaTest: .45, side: THREE.DoubleSide });
  // translucidez: la luz atraviesa las hojas por detrás
  const SE = treeSeason(kind);
  m.onBeforeCompile = s => {
    s.uniforms.uT = SKYU.time; s.uniforms.sTint = { value: new THREE.Vector3(...SE.tint) }; s.uniforms.sThin = { value: SE.thin }; s.uniforms.sVar = { value: SE.vari };
    // las copas se mecen con el viento (más arriba y en las puntas), cada árbol con su fase
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;\nvarying float vPh;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float ph = 0.;
      #ifdef USE_INSTANCING
      ph = instanceMatrix[3].x * .37 + instanceMatrix[3].z * .23;
      #endif
      vPh = ph; float hk = max(0., position.y - 3.) * .05;
      transformed.x += (sin(uT * 1.3 + ph) * .7 + sin(uT * 3.7 + ph * 2. + position.y) * .3) * hk;
      transformed.z += (cos(uT * 1.1 + ph * 1.3) * .6 + sin(uT * 4.3 + position.x) * .25) * hk;`);
    // estación: tono de la hoja (verde, amarillo, ocre) y copa más rala en invierno
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 sTint; uniform float sThin, sVar; varying float vPh;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float hc = fract(sin(dot(floor(vUv * 9.) + vPh, vec2(12.99, 78.23))) * 43758.5); if (hc < sThin) discard;
          float tv = fract(sin(vPh * 7.13) * 4375.8); diffuseColor.rgb *= mix(vec3(1.), sTint, clamp(.92 + (tv - .5) * sVar + (hc - .5) * .45, 0., 1.2)); }`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * 0.18;'); };
  m.customProgramCacheKey = () => 'leaf' + kind;
  return m;
}
function instChunks(list, geo, mat, fn, CH = 600, shadow = true) {
  const chunks = new Map(); for (const t of list) { const k = Math.floor(t.x / CH) + ',' + Math.floor(t.z / CH); let a = chunks.get(k); if (!a) chunks.set(k, a = []); a.push(t); }
  const o = new THREE.Object3D(), out = [];
  for (const L of chunks.values()) {
    const g = geo.clone(), im = new THREE.InstancedMesh(g, mat, L.length);
    let cx = 0, cz = 0; L.forEach((t, i) => { fn(o, t, i, im); o.updateMatrix(); im.setMatrixAt(i, o.matrix); cx += t.x; cz += t.z; });
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx / L.length, 5, cz / L.length), CH * .85);
    im.castShadow = shadow; im.receiveShadow = true; if (mat.userData && mat.userData.depth) im.customDepthMaterial = mat.userData.depth; scene.add(im); out.push(im); CHUNKS.push({ m: im, x: cx / L.length, z: cz / L.length, r: CH * .75, small: 1 });
  }
  return out;
}
function buildPropMeshes() {
  const o = new THREE.Object3D();
  const tm = VCMAT.clone(); tm.roughness = .9;
  for (const k of [0, 1, 2]) { const TP = treeParts(k), list = WORLD.trees.filter(t => t.k === k), place = (o, t) => { o.position.set(t.x, hAt(t.x, t.z) - .1, t.z); o.rotation.set(0, hash2(t.x * 7, t.z * 3) * TAU, 0); o.scale.setScalar(t.s); };
    instChunks(list, TP.bark, tm, place); instChunks(list, TP.leaves, leafMat(k), place); }
  // ===== FAROLAS =====
  // 0 fernandina «Villa de Madrid» (centro), 3 fernandina de dos brazos (avenidas del centro),
  // 2 moderna con luminaria LED (barrios), 1 báculo de autovía con lámpara de sodio
  const IRON = 0x1c2420, GREY = 0x7b8086;
  const lantern = (g, lx, y) => { // farol: base, montantes, tejadillo con corona y remate
    g.add(new THREE.CylinderGeometry(.15, .19, .07, 4), IRON, lx, y, 0, 0, PI / 4, 0);
    for (const [cx, cz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(GEO.box, IRON, lx + cx * .16, y + .3, cz * .16, cz * .14, 0, -cx * .14, .025, .58, .025);
    g.add(new THREE.CylinderGeometry(.33, .3, .05, 4), IRON, lx, y + .6, 0, 0, PI / 4, 0);
    g.add(new THREE.CylinderGeometry(.05, .3, .2, 4), IRON, lx, y + .72, 0, 0, PI / 4, 0);
    g.add(new THREE.CylinderGeometry(.035, .055, .14, 8), IRON, lx, y + .88, 0);
    g.add(new THREE.SphereGeometry(.05, 8, 6), IRON, lx, y + .98, 0);
  };
  const column = (g, h) => { // pedestal, fuste estriado con anillos y capitel
    g.add(new THREE.CylinderGeometry(.27, .31, .5, 8), IRON, 0, .25, 0);
    g.add(new THREE.CylinderGeometry(.2, .25, .16, 12), IRON, 0, .58, 0);
    g.add(new THREE.CylinderGeometry(.12, .16, h * .35, 12), IRON, 0, .66 + h * .175, 0);
    g.add(new THREE.TorusGeometry(.14, .03, 6, 14), IRON, 0, .66 + h * .35, 0, PI / 2, 0, 0);
    g.add(new THREE.CylinderGeometry(.075, .105, h * .55, 10), IRON, 0, .7 + h * .35 + h * .275, 0);
    g.add(new THREE.TorusGeometry(.09, .025, 6, 12), IRON, 0, .7 + h * .9 - .05, 0, PI / 2, 0, 0);
    g.add(new THREE.CylinderGeometry(.17, .09, .2, 12), IRON, 0, .7 + h * .9 + .08, 0);
  };
  const lf = new GB(); column(lf, 3.2); lantern(lf, 0, 3.78); const lampF = lf.build();
  const ld = new GB(); column(ld, 3.6); // dos brazos con volutas
  ld.add(GEO.box, IRON, 0, 4.3, 0, 0, 0, 0, 1.9, .07, .07);
  for (const sx of [-1, 1]) { ld.add(new THREE.TorusGeometry(.22, .025, 5, 10, PI), IRON, sx * .45, 4.08, 0, 0, 0, sx > 0 ? PI : 0); lantern(ld, sx * .95, 4.34); }
  ld.add(new THREE.SphereGeometry(.07, 8, 6), IRON, 0, 4.45, 0);
  const lampD = ld.build();
  const lm2 = new GB(); // moderna: báculo cónico, brazo curvo y luminaria plana
  lm2.add(new THREE.CylinderGeometry(.2, .24, .35, 10), GREY, 0, .17, 0); lm2.add(new THREE.CylinderGeometry(.055, .1, 7.2, 10), GREY, 0, 3.8, 0);
  for (let k = 0; k < 6; k++) { const a0 = k / 6 * PI / 2, a1 = (k + 1) / 6 * PI / 2, r = .7, y0 = 7.4 + Math.sin(a0) * r * .4, z0 = (1 - Math.cos(a0)) * r, y1 = 7.4 + Math.sin(a1) * r * .4, z1 = (1 - Math.cos(a1)) * r;
    lm2.add(GEO.box, GREY, 0, (y0 + y1) / 2, (z0 + z1) / 2, -Math.atan2(y1 - y0, z1 - z0), 0, 0, .07, .07, hyp(y1 - y0, z1 - z0) + .02); }
  lm2.add(GEO.box, GREY, 0, 7.68, 1.15, 0, 0, 0, .07, .07, .9);
  lm2.add(GEO.box, 0x50555b, 0, 7.66, 1.75, .05, 0, 0, .34, .1, .72);
  const lampM = lm2.build();
  const lb2 = new GB(); lb2.add(new THREE.CylinderGeometry(.08, .13, 9, 8), 0x8c9096, 0, 4.5, 0); lb2.add(GEO.box, 0x8c9096, 0, 9, .9, 0, 0, 0, .12, .12, 1.9); lb2.add(GEO.box, 0x5a5e64, 0, 8.9, 1.8, 0, 0, 0, .3, .15, .6);
  const lampH = lb2.build();
  const lm = VCMAT_M.clone(); lm.roughness = .45; lm.metalness = .6;
  const placeL = (o, l) => { o.position.set(l.x, hAt(l.x, l.z) + .1, l.z); o.rotation.set(0, l.rot, 0); o.scale.setScalar(1); };
  for (const [ty, geo] of [[0, lampF], [3, lampD], [2, lampM], [1, lampH]]) instChunks(WORLD.lamps.filter(l => l.type === ty), geo, lm, placeL, 600, ty !== 1);
  // fuentes de luz de cada farola (posición, color y alcance según el tipo)
  const LT = { 0: { col: 0xffb75e, y: 4.1, f: [[0, 0]], pool: 17, glass: 'fern' }, 3: { col: 0xffb75e, y: 4.66, f: [[0, -.95], [0, .95]], pool: 18, glass: 'fern' },
    2: { col: 0xf3eee4, y: 7.58, f: [[1.75, 0]], pool: 24, glass: 'led' }, 1: { col: 0xffa347, y: 8.8, f: [[1.8, 0]], pool: 30, glass: 'sod' } };
  WORLD.LT = LT;
  const bulbs = [];
  for (const l of WORLD.lamps) { const T = LT[l.type], fx = Math.sin(l.rot), fz = Math.cos(l.rot), g0 = hAt(l.x, l.z) + .1;
    for (const [fw, lat] of T.f) { const bx = l.x + fx * fw + fz * lat, bz = l.z + fz * fw - fx * lat; bulbs.push({ x: bx, z: bz, y: T.y + g0, g: hAt(bx, bz), t: l.type, rot: l.rot, col: T.col }); } }
  WORLD.bulbs = bulbs;
  // cristales y luminarias emisivos (se encienden de noche)
  const glassM = { fern: new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffb058, emissiveIntensity: 0, roughness: .15, transparent: true, opacity: .92 }),
    led: new THREE.MeshStandardMaterial({ color: 0xe8ecf0, emissive: 0xfff4e6, emissiveIntensity: 0, roughness: .3 }),
    sod: new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xff9a3a, emissiveIntensity: 0 }) };
  WORLD.bulbMats = glassM;
  const gF = new THREE.CylinderGeometry(.27, .17, .52, 4, 1).rotateY(PI / 4), gL = new THREE.BoxGeometry(.3, .03, .64), gS = new THREE.SphereGeometry(.2, 6, 4);
  instChunks(bulbs.filter(b => LT[b.t].glass === 'fern'), gF, glassM.fern, (o, b) => { o.position.set(b.x, b.y - .27, b.z); o.rotation.set(0, b.rot, 0); o.scale.setScalar(1); }, 600, false);
  instChunks(bulbs.filter(b => b.t === 2), gL, glassM.led, (o, b) => { o.position.set(b.x, b.y + .02, b.z); o.rotation.set(.05, b.rot, 0); o.scale.setScalar(1); }, 600, false);
  instChunks(bulbs.filter(b => b.t === 1), gS, glassM.sod, (o, b) => { o.position.set(b.x, b.y, b.z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); }, 600, false);
  // charcos de luz en el suelo, del color de cada lámpara
  const POOLTEX = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.3, 'rgba(255,255,255,.55)'); gr.addColorStop(.65, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, null, false);
  const poolM = new THREE.MeshBasicMaterial({ map: POOLTEX, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 });
  WORLD.poolMat = poolM;
  const pc = new THREE.Color();
  instChunks(bulbs, new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), poolM, (o, b, i, im) => { const r = LT[b.t].pool; o.position.set(b.x, b.g + .25, b.z); o.rotation.set(0, b.rot, 0); o.scale.set(r, 1, r * (b.t === 2 || b.t === 1 ? 1.3 : 1)); im.setColorAt(i, pc.set(b.col).multiplyScalar(b.t === 2 ? .6 : .85)); }, 600, false);
  // halos alrededor de cada farol (se ven de lejos: calles enteras iluminadas)
  { const P = new Float32Array(bulbs.length * 3), C = new Float32Array(bulbs.length * 3);
    bulbs.forEach((b, i) => { P[i * 3] = b.x; P[i * 3 + 1] = b.y - (b.t === 0 || b.t === 3 ? .3 : .05); P[i * 3 + 2] = b.z; pc.set(b.col); C[i * 3] = pc.r; C[i * 3 + 1] = pc.g; C[i * 3 + 2] = pc.b; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const hm = new THREE.PointsMaterial({ size: 1.5, map: GLOWTEX, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false });
    const pts = new THREE.Points(g, hm); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 2; scene.add(pts); WORLD.halo = pts; }
  // semáforos
  const tb = new GB(); tb.add(new THREE.CylinderGeometry(.07, .09, 3.4, 8), 0x2a2c2e, 0, 1.7, 0); tb.add(GEO.box, 0x1c1d1f, 0, 3.05, .1, 0, 0, 0, .32, .95, .25); tb.add(GEO.box, 0x1c1d1f, 0, 3.05, .24, 0, 0, 0, .4, 1.05, .04);
  instChunks(WORLD.tlights, tb.build(), VCMAT, (o, t) => { o.position.set(t.x, hAt(t.x, t.z) + .1, t.z); o.rotation.set(0, t.rot, 0); o.scale.setScalar(1); }, 600, false);
  // luces del semáforo (3 por cabeza) — color actualizado en tiempo real
  const lg = new THREE.SphereGeometry(.09, 8, 6);
  const tlm = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  TL_MESH = new THREE.InstancedMesh(lg, tlm, WORLD.tlights.length * 3); TL_MESH.frustumCulled = false;
  WORLD.tlights.forEach((t, i) => { for (let k = 0; k < 3; k++) { o.position.set(t.x + Math.sin(t.rot) * .24, 3.45 - k * .3 + hAt(t.x, t.z), t.z + Math.cos(t.rot) * .24); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); TL_MESH.setMatrixAt(i * 3 + k, o.matrix); TL_MESH.setColorAt(i * 3 + k, new THREE.Color(0x222222)); } });
  scene.add(TL_MESH);
  // bancos
  const bb = new GB(); bb.add(GEO.box, 0x6b4a2e, 0, .45, 0, 0, 0, 0, 1.8, .06, .45); bb.add(GEO.box, 0x6b4a2e, 0, .75, -.22, -.25, 0, 0, 1.8, .4, .05); for (const s of [-.8, .8]) bb.add(GEO.box, 0x222222, s, .23, 0, 0, 0, 0, .06, .46, .5);
  instChunks(WORLD.benches, bb.build(), VCMAT, (o, t) => { o.position.set(t.x, hAt(t.x, t.z) + .15, t.z); o.rotation.set(0, t.rot, 0); o.scale.setScalar(1); }, 600, true);
  for (const b of WORLD.benches) { const k = Math.floor(b.x / 50) * 100003 + Math.floor(b.z / 50); let a = BENCH_GRID.get(k); if (!a) BENCH_GRID.set(k, a = []); a.push(b); }
  // bolardos
  const bo = new GB(); bo.add(new THREE.CylinderGeometry(.09, .11, .9, 8), 0x2a2c30, 0, .45, 0); bo.add(new THREE.SphereGeometry(.1, 8, 4, 0, TAU, 0, PI / 2), 0xb8bcc0, 0, .9, 0); bo.add(new THREE.CylinderGeometry(.095, .095, .06, 8), 0xc8b040, 0, .75, 0);
  instChunks(WORLD.bollards, bo.build(), VCMAT_M, (o, t) => { o.position.set(t.x, hAt(t.x, t.z) + .15, t.z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); }, 600, false);
  // toldos de los comercios
  const aw = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.5, -.55), new THREE.Vector2(1.5, -.85), new THREE.Vector2(1.42, -.85), new THREE.Vector2(1.42, -.6), new THREE.Vector2(0, -.06)]), { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).rotateY(-PI / 2);
  const awm = new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide });
  instChunks(WORLD.awnings, aw, awm, (o, a, i, im) => { o.position.set(a.x - Math.sin(a.rot) * a.front * .7, a.y, a.z - Math.cos(a.rot) * a.front * .7); o.rotation.set(0, a.rot + (a.front > 0 ? 0 : PI), 0); o.scale.set(a.w, 1, 1); im.setColorAt(i, new THREE.Color(a.col)); }, 600, true);
}
const _tlc = [new THREE.Color(0x30ff60), new THREE.Color(0xffb000), new THREE.Color(0xff2a1a), new THREE.Color(0x1a1a1a)];
let tlTimer = 0;
function updateTrafficLights(dt) {
  tlTimer -= dt; if (tlTimer > 0 || !TL_MESH) return; tlTimer = .25;
  const px = player.x, pz = player.z;
  WORLD.tlights.forEach((t, i) => {
    if (Math.abs(t.x - px) > 400 || Math.abs(t.z - pz) > 400) return;
    const s = tlState(t.node, t.eid);
    TL_MESH.setColorAt(i * 3, s === 2 ? _tlc[2] : _tlc[3]); TL_MESH.setColorAt(i * 3 + 1, s === 1 ? _tlc[1] : _tlc[3]); TL_MESH.setColorAt(i * 3 + 2, s === 0 ? _tlc[0] : _tlc[3]);
  });
  TL_MESH.instanceColor.needsUpdate = true;
}
// luces dinámicas de farola cerca del jugador (noche)
const LAMP_LIGHTS = [];
function initLampLights() { for (let i = 0; i < 10; i++) { const l = new THREE.PointLight(0xffc07a, 0, 30, 2); scene.add(l); LAMP_LIGHTS.push(l); } }
let lampT = 0;
function updateLampLights(dt) {
  const n = SKY.night, q = CFG.cb ? 1 : QUAL[CFG.quality].lamps;
  if (WORLD.bulbMats) { WORLD.bulbMats.fern.emissiveIntensity = n * 4; WORLD.bulbMats.led.emissiveIntensity = n * 5; WORLD.bulbMats.sod.emissiveIntensity = n * 3.5; }
  if (WORLD.poolMat) WORLD.poolMat.opacity = n * (.62 + WX.rain * .3); // charcos de luz bien visibles (más con el suelo mojado)
  if (WORLD.halo) { WORLD.halo.visible = n > .05 && !G.inside; WORLD.halo.material.opacity = Math.min(1, n * .55 * (1 + (WX.fog + WX.rain) * .5)); }
  lampT -= dt; if (lampT > 0) return; lampT = .5;
  if (n < .05 || G.inside) { LAMP_LIGHTS.forEach(l => l.intensity = 0); return; }
  const px = cam.position.x, pz = cam.position.z, near = [];
  for (const b of WORLD.bulbs) { const d = Math.abs(b.x - px) + Math.abs(b.z - pz); if (d < 110) near.push([d, b]); }
  near.sort((a, b) => a[0] - b[0]);
  // las luces siempre existen (así no se recompilan los sombreadores): solo se mueven y se apagan
  LAMP_LIGHTS.forEach((l, i) => { const b = i < q && near[i] && near[i][1];
    if (b) { l.position.set(b.x, b.y - .45, b.z); l.color.setHex(b.col); l.distance = b.t === 0 ? 24 : b.t === 3 ? 27 : 32; l.intensity = n * (b.t === 2 ? 2.4 : 2.2); } else l.intensity = 0; });
}

// =====================================================================
//  MINIMAPA (canvas pre-renderizado)
// =====================================================================
const MMAP = { S: 2, canvas: null };
function buildMinimapCanvas() {
  const S = MMAP.S = 4, W = Math.ceil((MAP.x1 - MAP.x0) / S), H = Math.ceil((MAP.z1 - MAP.z0) / S);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#6f6a55'; g.fillRect(0, 0, W, H);
  const X = x => (x - MAP.x0) / S, Z = z => (z - MAP.z0) / S;
  const poly = (P, col) => { g.fillStyle = col; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1]))); g.closePath(); g.fill(); };
  poly(WORLD.urban, '#5c5f66');
  for (const s of WORLD.suburbs) { g.save(); g.translate(X(s[0]), Z(s[1])); g.rotate(.6); g.fillStyle = '#5c5f66'; g.fillRect(-s[2] / 2 / S, -s[3] / 2 / S, s[2] / S, s[3] / S); g.restore(); }
  g.fillStyle = '#6d7075'; g.fillRect(X(AIRPORT.x0), Z(AIRPORT.z0), (AIRPORT.x1 - AIRPORT.x0) / S, (AIRPORT.z1 - AIRPORT.z0) / S);
  for (const p of WORLD.parks) poly(p.P, '#4d7a3e');
  for (let i = 0; i < WORLD.river.length - 1; i++) { const a = WORLD.river[i], b = WORLD.river[i + 1]; g.strokeStyle = '#4a86b4'; g.lineWidth = 34 / S; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(a[0]), Z(a[1])); g.lineTo(X(b[0]), Z(b[1])); g.stroke(); }
  for (const l of WORLD.lakes) { g.fillStyle = '#4a86b4'; g.beginPath(); g.ellipse(X(l.x), Z(l.z), l.w / 2 / S, l.d / 2 / S, 0, 0, TAU); g.fill(); }
  // edificios
  g.fillStyle = '#4a4c52';
  if (OSMB.list) for (const b of OSMB.list) { if (b.mh > 3) continue; g.beginPath(); for (const R of b.rings) { for (let k = 0; k < R.length; k += 2) (k ? g.lineTo : g.moveTo).call(g, X(R[k]), Z(R[k + 1])); g.closePath(); } g.fill('evenodd'); }
  if (TUN.list.length) { g.save(); g.setLineDash([6 / S * 2, 4 / S * 2]); g.strokeStyle = '#2c2d31'; g.lineCap = 'butt'; for (const T of TUN.list) { g.lineWidth = Math.max(1.5, T.w / S); g.beginPath(); T.P.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, X(p[0]), Z(p[1]))); g.stroke(); } g.restore(); }
  for (const b of WORLD.bList) { if (b.virt) continue; g.save(); g.translate(X(b.x), Z(b.z)); g.rotate(-b.rot); g.fillRect(-b.w / 2 / S, -b.d / 2 / S, b.w / S, b.d / S); g.restore(); }
  for (const p of WORLD.plazas) poly(p.P, '#a39b8c');
  // calles
  g.lineCap = 'round';
  for (const pass of [0, 1]) for (const e of RG.edges) {
    const A = RG.nodes[e.a], B = RG.nodes[e.b];
    g.strokeStyle = pass ? (e.type === 'hw' ? '#e8c25a' : e.type === 'av' ? '#f2f2f2' : '#d6d6d6') : '#2a2b2e';
    g.lineWidth = (e.w + (pass ? 0 : 5)) / S; g.beginPath(); g.moveTo(X(A.x), Z(A.z)); g.lineTo(X(B.x), Z(B.z)); g.stroke();
  }
  for (const p of WORLD.pedPolys) { g.strokeStyle = '#c4b9a6'; g.lineWidth = p.w / S; g.beginPath(); p.P.forEach((q, i) => i ? g.lineTo(X(q[0]), Z(q[1])) : g.moveTo(X(q[0]), Z(q[1]))); g.stroke(); }
  { const [px, pz] = LL(PRISON.lat, PRISON.lon); g.fillStyle = '#8a7a62'; g.fillRect(X(px - PRISON.W / 2), Z(pz - PRISON.D / 2), PRISON.W / S, PRISON.D / S); g.fillStyle = '#4a4c52'; g.fillRect(X(px - 40), Z(pz - 50), 80 / S, 20 / S); g.strokeStyle = '#ddd'; g.lineWidth = 2; g.strokeRect(X(px - PRISON.W / 2), Z(pz - PRISON.D / 2), PRISON.W / S, PRISON.D / S); }
  // pistas
  for (const x of AIRPORT.rwy) { g.fillStyle = '#2d2f33'; g.fillRect(X(x - 30), Z(AIRPORT.z0 + 100), 60 / S, (AIRPORT.z1 - AIRPORT.z0 - 200) / S); }
  MMAP.canvas = c;
}
