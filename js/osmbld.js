// =====================================================================
//  osmbld.js — edificios REALES de Madrid (OpenStreetMap + Catastro):
//  huella exacta, alturas por plantas, patios interiores, medianeras
//  ocultas, cúpulas y tejados a cuatro aguas. Sustituyen a los edificios
//  procedurales dentro de la zona cubierta. Las calles se estrechan a su
//  anchura real (la que dejan las fachadas) y cada edificio tiene colisión.
//  Datos: js/osmbuildings.js (tools/osmbuild.py) © colaboradores de OSM, ODbL
// =====================================================================
const OSMB = { ok: false, B: [], cov: new Set(), CS: 400 };

async function loadOsmBuildings() {
  if (typeof OSM_BLD_B64 === 'undefined' || !OSM_BLD_B64 || typeof DecompressionStream === 'undefined') return;
  try {
    const bin = atob(OSM_BLD_B64), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const buf = await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const hd = new Uint32Array(buf, 0, 8), nB = hd[0], nR = hd[1], nV = hd[2];
    let o = 32; const al = n => (n + 3) & ~3;
    const I32 = new Int32Array(buf, o, nB * 2); o += nB * 8;
    const U16 = new Uint16Array(buf, o, nB * 8); o += al(nB * 16);
    const RL = new Uint16Array(buf, o, nR); o += al(nR * 2);
    const CO = new Int16Array(buf, o, nV * 2); o += al(nV * 4);
    const HD = new Uint8Array(buf, o, nV);
    let ri = 0, vi = 0;
    for (let b = 0; b < nB; b++) {
      const nv = U16[b * 8], nr = U16[b * 8 + 1], fl = U16[b * 8 + 5];
      let px = I32[b * 2], pz = I32[b * 2 + 1];
      const rings = [], hid = [];
      for (let r = 0; r < nr; r++) {
        const n = RL[ri++], R = new Float32Array(n * 2), H = new Uint8Array(n);
        for (let k = 0; k < n; k++) { px += CO[vi * 2]; pz += CO[vi * 2 + 1]; R[k * 2] = px / 10; R[k * 2 + 1] = pz / 10; H[k] = HD[vi]; vi++; }
        rings.push(R); hid.push(H);
      }
      const R0 = rings[0]; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let k = 0; k < R0.length; k += 2) { x0 = Math.min(x0, R0[k]); x1 = Math.max(x1, R0[k]); z0 = Math.min(z0, R0[k + 1]); z1 = Math.max(z1, R0[k + 1]); }
      OSMB.B.push({ rings, hid, h: U16[b * 8 + 2] / 10, mh: U16[b * 8 + 3] / 10, col: U16[b * 8 + 4], st: fl & 15, roof: (fl >> 4) & 3, est: (fl >> 6) & 1, cls: fl >> 8, rh: U16[b * 8 + 6] / 10, x0, x1, z0, z1, id: b });
      if (nv) OSMB.cov.add(Math.floor((x0 + x1) / 2 / OSMB.CS) * 100003 + Math.floor((z0 + z1) / 2 / OSMB.CS));
    }
    // dilatar la cobertura una celda (bordes de manzana)
    const add = [];
    for (const k of OSMB.cov) { const i = Math.round(k / 100003), j = k - i * 100003; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) add.push((i + a) * 100003 + j + c); }
    for (const k of add) OSMB.cov.add(k);
    OSMB.ok = OSMB.B.length > 0;
    console.log('Edificios OSM:', OSMB.B.length);
  } catch (e) { console.warn('osm edificios', e); OSMB.ok = false; }
}
function osmCovered(x, z) { return OSMB.ok && OSMB.cov.has(Math.floor(x / OSMB.CS) * 100003 + Math.floor(z / OSMB.CS)); }

// recorre las celdas (de tamaño R, centros) dentro de los anillos (par-impar, con patios)
function scanRings(rings, R, ox, oz, cb) {
  let z0 = 1e9, z1 = -1e9; const R0 = rings[0];
  for (let k = 1; k < R0.length; k += 2) { z0 = Math.min(z0, R0[k]); z1 = Math.max(z1, R0[k]); }
  const xs = [];
  for (let j = Math.ceil((z0 - oz) / R - .5); oz + (j + .5) * R <= z1; j++) {
    const z = oz + (j + .5) * R; xs.length = 0;
    for (const P of rings) { const n = P.length / 2; for (let i = 0, k = n - 1; i < n; k = i++) { const zi = P[i * 2 + 1], zk = P[k * 2 + 1]; if ((zi > z) !== (zk > z)) xs.push(P[i * 2] + (z - zi) / (zk - zi) * (P[k * 2] - P[i * 2])); } }
    xs.sort((a, b) => a - b);
    for (let q = 0; q + 1 < xs.length; q += 2) { const i0 = Math.ceil((xs[q] - ox) / R - .5), i1 = Math.floor((xs[q + 1] - ox) / R - .5); for (let i = i0; i <= i1; i++) cb(i, j); }
  }
}

// ---------------- calles a su anchura real ----------------
function osmNarrowRoads() {
  if (!OSMB.ok) return;
  // máscara de 1 m de los edificios que tocan el suelo
  let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9;
  for (const b of OSMB.B) { X0 = Math.min(X0, b.x0); X1 = Math.max(X1, b.x1); Z0 = Math.min(Z0, b.z0); Z1 = Math.max(Z1, b.z1); }
  X0 = Math.floor(X0) - 2; Z0 = Math.floor(Z0) - 2; const W = Math.ceil(X1 - X0) + 4, H = Math.ceil(Z1 - Z0) + 4, bits = new Uint8Array((W * H + 7) >> 3);
  for (const b of OSMB.B) { if (b.mh > 2.5 || b.cls === 11) continue; scanRings(b.rings, 1, X0, Z0, (i, j) => { if (i >= 0 && j >= 0 && i < W && j < H) { const k = j * W + i; bits[k >> 3] |= 1 << (k & 7); } }); }
  const isB = (x, z) => { const i = Math.floor(x - X0), j = Math.floor(z - Z0); if (i < 0 || j < 0 || i >= W || j >= H) return false; const k = j * W + i; return (bits[k >> 3] >> (k & 7)) & 1; };
  OSMB.isB = isB;
  let nW = 0, nS = 0;
  for (const e of RG.edges) {
    if (e.type === 'hw' || e.type === 'ring') continue;
    const A = RG.nodes[e.a], B = RG.nodes[e.b];
    const t0 = (A.e.length > 2 ? A.r + 2 : 1), t1 = e.len - (B.e.length > 2 ? B.r + 2 : 1); if (t1 - t0 < 3) continue;
    const maxD = e.w / 2 + e.sw + 1, cl = [[], []];
    for (let t = t0; t <= t1; t += 3) for (const [si, side] of [[0, -1], [1, 1]]) {
      const rx = -e.uz * side, rz = e.ux * side; let d = 1e9;
      for (let o = 0; o <= maxD; o += .5) if (isB(A.x + e.ux * t + rx * o, A.z + e.uz * t + rz * o)) { d = o; break; }
      cl[si].push(d);
    }
    // percentil 20 por lado (ignora soportales y huecos sueltos)
    const pc = a => { const s = a.slice().sort((p, q) => p - q); return s[Math.floor(s.length * .2)]; };
    const C = Math.min(pc(cl[0]), pc(cl[1]));
    if (C >= e.w / 2 + e.sw) continue;
    const minHalf = e.ow ? Math.max(2.4, e.lanes * 1.6) : e.type === 'mn' ? 2.5 : Math.max(3.2, e.lanes * 3.1);
    let sw = Math.max(1.4, C - e.w / 2 - .15);
    if (C - e.w / 2 < 1.4) { const hw = Math.max(minHalf, C - 1.4); if (hw < e.w / 2) { e.w = Math.round(hw * 2 * 10) / 10; nW++; } sw = Math.max(1.2, C - e.w / 2 - .1); }
    if (sw < e.sw) { e.sw = Math.round(sw * 10) / 10; nS++; }
    e.lanes = e.type === 'mn' ? 1 : Math.max(1, Math.min(4, Math.floor((e.w - 1) / 2 / 3.3)));
    if (e.ow) e.lanes = Math.max(1, Math.floor(e.w / 3.4));
  }
  console.log('OSM: calles estrechadas', nW, 'aceras ajustadas', nS);
}

// ---------------- colocación, colisiones y máscara ----------------
function osmHash(i) { i = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b); i ^= i >>> 13; i = Math.imul(i, 0xc2b2ae35); i ^= i >>> 16; return (i >>> 0) / 4294967296; }
function osmRects(b) {
  const R = b.rings[0], n = R.length / 2; let best = null;
  for (let i = 0; i < n; i++) {
    const ax = R[i * 2], az = R[i * 2 + 1], cx = R[((i + 1) % n) * 2], cz = R[((i + 1) % n) * 2 + 1], L = hyp(cx - ax, cz - az); if (L < .5) continue;
    const ux = (cx - ax) / L, uz = (cz - az) / L; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let k = 0; k < n; k++) { const u = R[k * 2] * ux + R[k * 2 + 1] * uz, v = -R[k * 2] * uz + R[k * 2 + 1] * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const ar = (u1 - u0) * (v1 - v0); if (!best || ar < best.ar) best = { ar, ux, uz, u0, u1, v0, v1 };
  }
  if (!best) return [];
  const { ar, ux, uz, u0, u1, v0, v1 } = best, rot = Math.atan2(-uz, ux), out = [];
  const rect = (ua, ub, va, vb) => { const cu = (ua + ub) / 2, cv = (va + vb) / 2; out.push([cu * ux - cv * uz, cu * uz + cv * ux, ub - ua, vb - va, rot]); };
  if (b.area >= ar * .86 && b.rings.length === 1) { rect(u0, u1, v0, v1); return out; }
  const S = Math.max(1.5, Math.sqrt(ar) / 22), nu = Math.max(1, Math.ceil((u1 - u0) / S)), nv = Math.max(1, Math.ceil((v1 - v0) / S));
  // rejilla en el marco del rectángulo
  const rr = b.rings.map(P => { const Q = new Float32Array(P.length); for (let k = 0; k < P.length; k += 2) { Q[k] = P[k] * ux + P[k + 1] * uz; Q[k + 1] = -P[k] * uz + P[k + 1] * ux; } return Q; });
  const G = new Uint8Array(nu * nv); scanRings(rr, S, u0, v0, (i, j) => { if (i >= 0 && j >= 0 && i < nu && j < nv) G[j * nu + i] = 1; });
  let open = new Map();
  for (let j = 0; j <= nv; j++) {
    const cur = new Map();
    if (j < nv) for (let i = 0; i < nu;) { if (G[j * nu + i]) { let k = i; while (k < nu && G[j * nu + k]) k++; cur.set(i * 4096 + k, 1); i = k; } else i++; }
    const nxt = new Map();
    for (const [k, j0] of open) { if (cur.has(k)) nxt.set(k, j0); else if (out.length < 48) { const i0 = Math.floor(k / 4096), i1 = k % 4096; rect(u0 + i0 * S, Math.min(u1, u0 + i1 * S), v0 + j0 * S, Math.min(v1, v0 + j * S)); } }
    for (const k of cur.keys()) if (!nxt.has(k)) nxt.set(k, j);
    open = nxt;
  }
  return out;
}
const OSM_FC = [0xe9dcbf, 0xdcc196, 0xd7a685, 0xc6825e, 0xeee9df, 0xcdc8bf, 0xe3cf98, 0xd9b8a0, 0xbfae8e, 0xe7d3b8, 0xc4c9c4, 0xd3936c, 0xf0e6d2, 0xe8d8b0];
function osmColor(b) {
  if (b.col) { const c = b.col; return muteCol(((c >> 11) * 255 / 31) << 16 | (((c >> 5) & 63) * 255 / 63) << 8 | ((c & 31) * 255 / 31)); }
  const r = osmHash(b.id * 7 + 3), pk = a => a[Math.floor(r * a.length)], st = b.st;
  if (b.cls === 6 || b.cls === 7) return pk([0xe6dcc8, 0xd8ccb4, 0xcfc3a8, 0xe9e1d0]);   // piedra de Colmenar / granito
  return st === 2 || st === 11 ? pk([0xbd7450, 0xb0663f, 0xc4805a, 0xa86244]) : st === 8 ? pk([0xe8e2d4, 0xd9d0bd, 0xcfc4ae]) : st === 9 ? pk([0xf2f0ea, 0xe6e4dc, 0xd8dcdc]) : st === 10 ? pk([0xe8c98a, 0xdcb07a, 0xe9d4a8, 0xd99d7a]) : st === 4 ? pk([0x8fa4b8, 0x7d8e9e, 0x9fb2c2, 0x6f8494]) : st === 3 ? pk([0xd8d8d2, 0xb9b4aa, 0xcfc6b5, 0x9aa1a6]) : st === 7 ? pk([0xc9b9a0, 0xb8a888, 0xd4c8b0, 0xa89a84]) : pk(OSM_FC);
}
// medianeras: una pared marcada como oculta solo se oculta si de verdad hay un vecino colocado detrás
// (si el vecino se quitó —monumento, calzada, agua— o es más bajo, la casa se quedaba abierta: "solo fachada")
function osmFixPartyWalls() {
  const CS = 50, grid = new Map(), key = (x, z) => Math.floor(x / CS) * 100003 + Math.floor(z / CS);
  for (const b of OSMB.list) { if (b.mh > 1 || b.cls === 11) continue; for (let i = Math.floor(b.x0 / CS); i <= Math.floor(b.x1 / CS); i++) for (let j = Math.floor(b.z0 / CS); j <= Math.floor(b.z1 / CS); j++) { const k = i * 100003 + j; let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(b); } }
  const inRing = (R, x, z) => { let c = false; const n = R.length / 2; for (let i = 0, j = n - 1; i < n; j = i++) { const xi = R[i * 2], zi = R[i * 2 + 1], xj = R[j * 2], zj = R[j * 2 + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const topAt = (self, x, z) => { const a = grid.get(key(x, z)); if (!a) return null; let t = null; for (const o of a) { if (o === self || x < o.x0 || x > o.x1 || z < o.z0 || z > o.z1) continue; if (!inRing(o.rings[0], x, z)) continue; let hole = false; for (let r = 1; r < o.rings.length; r++) if (inRing(o.rings[r], x, z)) { hole = true; break; } if (hole) continue; const tp = o.base + o.h; if (t === null || tp > t) t = tp; } return t; };
  let nOpen = 0, nLow = 0;
  for (const b of OSMB.list) {
    const yM = b.base + b.mh, yT = b.base + b.h;
    b.rings.forEach((R, ri) => {
      const n = R.length / 2, H = b.hid[ri];
      for (let i = 0; i < n; i++) {
        if (!H[i]) continue;
        const ax = R[i * 2], az = R[i * 2 + 1], bx = R[((i + 1) % n) * 2], bz = R[((i + 1) % n) * 2 + 1], L = hyp(bx - ax, bz - az); if (L < .05) continue;
        const nx = (bz - az) / L, nz = -(bx - ax) / L; let nTop = 1e9;
        for (const t of L > 6 ? [.15, .5, .85] : [.5]) { const tp = topAt(b, ax + (bx - ax) * t + nx * .6, az + (bz - az) * t + nz * .6); if (tp === null) { nTop = -1e9; break; } nTop = Math.min(nTop, tp); }
        if (nTop <= yM + .3) { H[i] = 0; nOpen++; }                                   // no hay vecino: pared entera
        else if (nTop < yT - .3) { const hv = Math.max(1, Math.min(254, Math.round((nTop - yM) / .5))); if (H[i] === 255 || hv < H[i]) { H[i] = hv; nLow++; } } // vecino más bajo: se ve la parte de arriba
      }
    });
  }
  console.log('Medianeras corregidas: abiertas', nOpen, 'más bajas', nLow);
}
function osmPlaceBuildings() {
  if (!OSMB.ok) return;
  const lm = (WORLD.lmOrig || []).concat(WORLD.lmRects || []);
  const inLm = (x, z) => lm.some(q => { const dx = x - q[0], dz = z - q[1], a = dx * q[4] - dz * q[5], b = dx * q[5] + dz * q[4]; return Math.abs(a) < q[2] && Math.abs(b) < q[3]; });
  let nSkip = [0, 0, 0, 0], nRect = 0;
  OSMB.list = [];
  // contornos de manzana entera que se solapan con los edificios de dentro (multipolígonos, centros comerciales…):
  // pared encima de pared → z-fighting, losas negras y molduras cruzando la calle. Si dentro hay 2+ edificios, fuera.
  { const G = new Map(), CS = 40, key = (i, j) => i * 100003 + j, ctr = b => [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
    for (const b of OSMB.B) { const [x, z] = ctr(b), k = key(Math.floor(x / CS), Math.floor(z / CS)); let a = G.get(k); if (!a) G.set(k, a = []); a.push(b); }
    const inR = (R, x, z) => { let c = false; for (let i = 0, j = R.length / 2 - 1; i < R.length / 2; j = i++) { const xi = R[i * 2], zi = R[i * 2 + 1], xj = R[j * 2], zj = R[j * 2 + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    let nBlk = 0;
    for (const b of OSMB.B) { if ((b.x1 - b.x0) * (b.z1 - b.z0) < 1500 || b.cls === 11) continue; let cnt = 0;
      for (let i = Math.floor(b.x0 / CS); i <= Math.floor(b.x1 / CS) && cnt < 2; i++) for (let j = Math.floor(b.z0 / CS); j <= Math.floor(b.z1 / CS) && cnt < 2; j++) for (const o of G.get(key(i, j)) || []) { if (o === b || o.mh > 2.5) continue; const [x, z] = ctr(o); if ((o.x1 - o.x0) * (o.z1 - o.z0) < (b.x1 - b.x0) * (b.z1 - b.z0) * .6 && inR(b.rings[0], x, z)) cnt++; }
      if (cnt >= 2) { b.blockOutline = 1; nBlk++; } }
    console.log('Contornos de manzana solapados quitados:', nBlk); }
  for (const b of OSMB.B) {
    if (b.blockOutline) continue;
    // área y centroide
    let A = 0, cx = 0, cz = 0; const R = b.rings[0], n = R.length / 2;
    for (let i = 0, k = n - 1; i < n; k = i++) { const cr = R[k * 2] * R[i * 2 + 1] - R[i * 2] * R[k * 2 + 1]; A += cr; cx += (R[k * 2] + R[i * 2]) * cr; cz += (R[k * 2 + 1] + R[i * 2 + 1]) * cr; }
    cx /= 3 * A || 1; cz /= 3 * A || 1; A = Math.abs(A / 2); b.cx = cx; b.cz = cz; b.area = A;
    // tiras finísimas (muros, fachadas sueltas mal cartografiadas): dan losas negras y z-fighting con la manzana
    { let P = 0; for (let i = 0, k = n - 1; i < n; k = i++) P += hyp(R[i * 2] - R[k * 2], R[i * 2 + 1] - R[k * 2 + 1]); if (b.cls !== 11 && b.cls !== 10 && b.h > 4 && 2 * A / (P || 1) < 2.6) { nSkip[0]++; continue; } }
    // monumentos hechos a mano: su edificio real no se duplica
    if (inLm(cx, cz) || inLm((b.x0 * 3 + b.x1) / 4, cz) || inLm((b.x0 + b.x1 * 3) / 4, cz)) { nSkip[0]++; continue; }
    // celdas que ocupa (máscara de 4 m)
    let cRes = 0, cRoad = 0, cAll = 0, cWat = 0, cPark = 0;
    scanRings(b.rings, MAP.R, MAP.x0, MAP.z0, (i, j) => { if (i < 0 || j < 0 || i >= MAP.W || j >= MAP.H) return; const v = MK[j * MAP.W + i]; cAll++; if (v === M_RES) cRes++; else if (v === M_ROAD) cRoad++; else if (v === M_WATER) cWat++; else if (v === M_PARK || v === M_PATH) cPark++; });
    if (cRes > Math.max(1, cAll * .08)) { nSkip[1]++; continue; }            // tiendas / monumentos del juego
    if (b.mh < 3.5 && b.cls !== 11 && cRoad > Math.max(2, cAll * .12)) { nSkip[2]++; continue; } // encima de la calzada
    if (cWat > cAll * .35) { nSkip[3]++; continue; }                         // dentro de un estanque o del río
    // pabellones y monumentos de los parques (Retiro, Casa de Campo…): sin pisos ni ventanas de bloque de viviendas
    if (cAll && cPark > cAll * .5 && b.cls !== 11 && b.cls !== 10 && b.cls !== 13) {
      b.mon = 1; b.st = 8; if (b.est) b.h = Math.min(b.h, b.area > 600 ? 12 : 7.5); if (cWat > cAll * .04) b.h = Math.min(b.h, 4.5); // embarcaderos y quioscos a la orilla
    }
    // base: punto más bajo del terreno bajo la huella
    let base = 1e9; const st = Math.max(1, Math.floor(n / 14));
    for (let k = 0; k < n; k += st) base = Math.min(base, hAt(R[k * 2], R[k * 2 + 1])); base = Math.min(base, hAt(cx, cz)) - .3;
    b.base = base;
    if (b.mh < 2.6 && b.cls !== 11) fillPoly(Array.from({ length: n }, (_, k) => [R[k * 2], R[k * 2 + 1]]), M_BLD, v => v === M_FREE);
    // colisión
    if (b.cls !== 11 || b.mh > 2) for (const [x, z, w, d, rot] of osmRects(b)) { if (w < .6 || d < .6) continue; bAdd(x, z, w, d, rot, b.h - b.mh, b.mh, b, base); nRect++; }
    OSMB.list.push(b);
  }
  osmFixPartyWalls();
  console.log('OSM colocados', OSMB.list.length, 'saltados (monumento, tienda, calzada, agua)', nSkip, 'colisiones', nRect);
}

// ---------------- malla (compacta: indexada, atributos de 8 bits y sin copia en RAM tras subirla a la GPU) ----------------
class OsmBuf {
  constructor() { this.n = 0; this.ni = 0; this.cap = 4096; this.icap = 8192; this.alloc(); }
  alloc() {
    const g = (A, old, k) => { const a = new A(this.cap * k); if (old) a.set(old.subarray(0, Math.min(old.length, a.length))); return a; };
    this.pos = g(Float32Array, this.pos, 3); this.nrm = g(Int8Array, this.nrm, 3); this.col = g(Uint8Array, this.col, 3); this.inf = g(Uint8Array, this.inf, 4); this.ab = g(Float32Array, this.ab, 4);
  }
  v(x, y, z, nx, ny, nz, c, inf, u, vh, td, cw = 0) {
    if (this.n >= this.cap) { this.cap *= 2; this.alloc(); }
    const i = this.n++, i3 = i * 3, i4 = i * 4;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z;
    this.nrm[i3] = Math.round(nx * 127); this.nrm[i3 + 1] = Math.round(ny * 127); this.nrm[i3 + 2] = Math.round(nz * 127);
    this.col[i3] = c[0]; this.col[i3 + 1] = c[1]; this.col[i3 + 2] = c[2];
    this.inf[i4] = inf[0]; this.inf[i4 + 1] = inf[1]; this.inf[i4 + 2] = inf[2]; this.inf[i4 + 3] = inf[3];
    this.ab[i4] = u; this.ab[i4 + 1] = vh; this.ab[i4 + 2] = td; this.ab[i4 + 3] = cw;
    return i;
  }
  t(a, b, c, nx, ny, nz) {
    // orientar según la normal deseada
    const P = this.pos, ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
    const ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
    if ((uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz < 0) { const t = b; b = c; c = t; }
    if (this.ni + 3 > this.icap) { this.icap *= 2; const n = new Uint32Array(this.icap); if (this.idx) n.set(this.idx); this.idx = n; }
    if (!this.idx) this.idx = new Uint32Array(this.icap);
    this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c;
  }
  geo() {
    if (!this.ni) return null;
    const g = new THREE.BufferGeometry(), n = this.n, free = function () { this.array = null; };
    const A = (arr, k, norm) => new THREE.BufferAttribute(arr.slice(0, n * k), k, norm).onUpload(free);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, n * 3), 3));
    g.setAttribute('normal', A(this.nrm, 3, true)); g.setAttribute('color', A(this.col, 3, true));
    g.setAttribute('aInfo', A(this.inf, 4, false)); g.setAttribute('aB', A(this.ab, 4, false));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? this.idx.slice(0, this.ni) : Uint16Array.from(this.idx.subarray(0, this.ni)), 1).onUpload(free));
    g.computeBoundingSphere(); g.attributes.position.onUpload(free);
    return g;
  }
}
function osmBuildMeshes() {
  if (!OSMB.ok || !OSMB.list) return;
  const mat = facadeMaterial(true), rmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .25 }), CH = 400, chunks = new Map(), col = new THREE.Color();
  for (const b of OSMB.list) { const k = Math.floor(b.cx / CH) * 100003 + Math.floor(b.cz / CH); let a = chunks.get(k); if (!a) chunks.set(k, a = []); a.push(b); }
  const v2 = (x, z) => new THREE.Vector2(x, z), TERRA = [77, 28, 18], SLATE = [82, 87, 94];
  let tris = 0, verts = 0;
  for (const [, list] of chunks) {
    const F = new OsmBuf(), RF = new OsmBuf();
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, hmax = 0;
    for (const b of list) {
      col.setHex(osmColor(b)).convertSRGBToLinear(); const c = [col.r * 255 | 0, col.g * 255 | 0, col.b * 255 | 0];
      const sd = Math.floor(osmHash(b.id) * 61 + .5), base = b.base, yT = base + b.h, yM = base + b.mh;
      const FL = fdFloors(b), fh = FL.fh, par = FL.par, fh10 = Math.min(255, Math.round(fh * 10)), yTop = yT + par;
      const street = !b.mon && b.mh < 1 && b.h > 5.5 && (b.cls <= 1 || b.cls === 3 || b.cls === 9), center = hyp(b.cx, b.cz) < 2600;
      x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); z0 = Math.min(z0, b.z0); z1 = Math.max(z1, b.z1); hmax = Math.max(hmax, yT + b.rh);
      // paredes
      b.rings.forEach((R, ri) => {
        const n = R.length / 2, H = b.hid[ri]; let u = 0;
        for (let i = 0; i < n; i++) {
          const ax = R[i * 2], az = R[i * 2 + 1], bx = R[((i + 1) % n) * 2], bz = R[((i + 1) % n) * 2 + 1], L = hyp(bx - ax, bz - az);
          if (L < .05) continue;
          const hv = H[i]; if (hv === 255) { u += L; continue; }
          const ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz, nz = -ux; // normal exterior (anillo CCW en x,z)
          const yb = hv ? yM + hv * .5 : yM, hb = yb - base;
          if (yT - yb < .2) { u += L; continue; }
          // ¿da a la calle? → bajos comerciales
          const mv = mGet((ax + bx) / 2 + nx * 4, (az + bz) / 2 + nz * 4), onSt = ri === 0 && hv === 0 && (mv === M_WALK || mv === M_ROAD || mv === M_PLAZA);
          const shop = street && onSt && osmHash(b.id * 31 + i) < (center ? .75 : .45) ? 1 : 0, inf = [b.st, shop, fh10, sd];
          // ventanas que encajan en la pared: n celdas enteras (u en celdas, con desfase entero por pared)
          const nW = b.mon ? 0 : fdWallN(L, b.st), cwW = nW ? L / nW : 0, uo = nW ? Math.floor(osmHash(b.id * 3 + i * 7 + ri) * 8) : 0; // desfase pequeño: los varyings grandes pierden precisión y salen puntitos
          const a0 = F.v(ax, yb, az, nx, 0, nz, c, inf, uo, hb / fh, yTop - yb, cwW), b0 = F.v(bx, yb, bz, nx, 0, nz, c, inf, uo + nW, hb / fh, yTop - yb, cwW);
          const b1 = F.v(bx, yTop, bz, nx, 0, nz, c, inf, uo + nW, (b.h + par) / fh, 0, cwW), a1 = F.v(ax, yTop, az, nx, 0, nz, c, inf, uo, (b.h + par) / fh, 0, cwW);
          F.t(a0, b0, b1, nx, 0, nz); F.t(a0, b1, a1, nx, 0, nz); tris += 2;
          // pretil de la azotea: cara interior
          if (par) { const ip = [b.st, 0, fh10, sd], p0 = F.v(ax, yT, az, -nx, 0, -nz, c, ip, 0, b.h / fh, par, 0), p1 = F.v(bx, yT, bz, -nx, 0, -nz, c, ip, L / fh, b.h / fh, par, 0), p2 = F.v(bx, yTop, bz, -nx, 0, -nz, c, ip, L / fh, (b.h + par) / fh, 0, 0), p3 = F.v(ax, yTop, az, -nx, 0, -nz, c, ip, 0, (b.h + par) / fh, 0, 0); F.t(p0, p1, p2, -nx, 0, -nz); F.t(p0, p2, p3, -nx, 0, -nz); tris += 2; }
          // toldos de las tiendas (los balcones, aires y miradores los pone facade.js en 3D de cerca)
          if (onSt && b.mh < 1 && b.h >= 7 && L >= 6 && b.st !== 3 && b.st !== 4 && b.st !== 7 && hyp(b.cx, b.cz) < 5200) {
            const rot = Math.atan2(-uz, ux);
            if (shop && osmHash(b.id * 13 + i) < .3 && L < 30) WORLD.awnings.push({ x: (ax + bx) / 2 + nx * .7, z: (az + bz) / 2 + nz * .7, y: base + 3.3, w: Math.min(L * .8, 14), rot, front: -1, col: [0x2f5d3a, 0x7a2018, 0x1f3a6a, 0x5a4a3a, 0x8a6a1a, 0x222222, 0xb84a2a][Math.floor(osmHash(b.id + i) * 7)] });
          }
          u += L;
        }
      });
      // azotea / tejado
      const inf = [b.st, 0, fh10, sd];
      if (b.roof === 2 && b.rings.length === 1 && b.rh > .5) {
        const R = b.rings[0], n = R.length / 2;
        for (let i = 0; i < n; i++) {
          const ax = R[i * 2], az = R[i * 2 + 1], cx = R[((i + 1) % n) * 2], cz = R[((i + 1) % n) * 2 + 1];
          const ex = cx - ax, ez = cz - az, L = hyp(ex, ez) || 1, dm = hyp((ax + cx) / 2 - b.cx, (az + cz) / 2 - b.cz) || 1;
          let nx = ez / L, nz = -ex / L, ny = dm / b.rh; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
          const p = RF.v(ax, yT, az, nx, ny, nz, TERRA, inf, 0, b.h, 0), q = RF.v(cx, yT, cz, nx, ny, nz, TERRA, inf, 0, b.h, 0), r = RF.v(b.cx, yT + b.rh, b.cz, nx, ny, nz, TERRA, inf, 0, b.h, 0);
          RF.t(p, q, r, nx, ny, nz); tris++;
        }
      } else {
        const contour = [], holes = [];
        b.rings.forEach((R, ri) => { const a = []; for (let k = 0; k < R.length; k += 2) a.push(v2(R[k], R[k + 1])); if (ri === 0) contour.push(...a); else holes.push(a); });
        let faces = []; try { faces = THREE.ShapeUtils.triangulateShape(contour, holes); } catch (e) { faces = []; }
        const all = contour.concat(...holes), top = all.map(p => F.v(p.x, yT, p.y, 0, 1, 0, c, inf, p.x / 3, p.y / fh, 0, 0));
        for (const f of faces) { F.t(top[f[0]], top[f[1]], top[f[2]], 0, 1, 0); tris++; }
        // cara inferior de los cuerpos volados (soportales, pasarelas)
        if (b.mh > 2.2) { const cd = c.map(v => v >> 1), bot = all.map(p => F.v(p.x, yM, p.y, 0, -1, 0, cd, inf, p.x / 3, p.y / fh, b.h - b.mh, 0)); for (const f of faces) { F.t(bot[f[0]], bot[f[1]], bot[f[2]], 0, -1, 0); tris++; } }
      }
      // cúpula (pizarra)
      if (b.roof === 1 && b.rh > .5) {
        const r = Math.min(b.x1 - b.x0, b.z1 - b.z0) / 2, SEG = 20, RNG = 7, ids = [];
        for (let j = 0; j <= RNG; j++) for (let i = 0; i <= SEG; i++) {
          const a = i / SEG * TAU, e = j / RNG * PI / 2, ce = Math.cos(e), se = Math.sin(e);
          const nx = Math.cos(a) * ce / r, ny = se / b.rh, nz = Math.sin(a) * ce / r, nl = Math.hypot(nx, ny, nz);
          ids.push(RF.v(b.cx + Math.cos(a) * ce * r, yT + se * b.rh, b.cz + Math.sin(a) * ce * r, nx / nl, ny / nl, nz / nl, SLATE, inf, 0, b.h, 0));
        }
        for (let j = 0; j < RNG; j++) for (let i = 0; i < SEG; i++) {
          const p00 = ids[j * (SEG + 1) + i], p10 = ids[j * (SEG + 1) + i + 1], p01 = ids[(j + 1) * (SEG + 1) + i], p11 = ids[(j + 1) * (SEG + 1) + i + 1];
          const a = (i + .5) / SEG * TAU, nx = Math.cos(a), nz = Math.sin(a);
          RF.t(p00, p10, p11, nx, .3, nz); RF.t(p00, p11, p01, nx, .3, nz); tris += 2;
        }
      }
    }
    verts += F.n + RF.n;
    for (const [B, m] of [[F, mat], [RF, rmat]]) {
      const g = B.geo(); if (!g) continue;
      const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; scene.add(ms);
      CHUNKS.push({ m: ms, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: hyp(x1 - x0, z1 - z0) / 2, big: hmax > 60 });
    }
  }
  console.log('OSM malla: triángulos', tris, 'vértices', verts);
}

// ---------------- parques, bosques y agua reales (js/osmgreen.js) ----------------
function polyArea(P) { let a = 0; for (let i = 0, k = P.length - 1; i < P.length; k = i++) a += P[k][0] * P[i][1] - P[i][0] * P[k][1]; return Math.abs(a / 2); }
function polyCen(P) { let x = 0, z = 0; for (const q of P) { x += q[0]; z += q[1]; } return [x / P.length, z / P.length]; }
// parques: sustituye la silueta aproximada de los parques hechos a mano por la real y añade el resto
function osmGreen() {
  if (typeof OSM_GREEN === 'undefined') return;
  const okP = v => v === M_FREE || v === M_FIELD || v === M_PARK;
  let nNew = 0, nRep = 0;
  for (const [n, k, f] of OSM_GREEN) {
    if (k === 'w') continue;
    const P = []; for (let i = 0; i < f.length; i += 2) P.push([f[i], f[i + 1]]);
    const A = polyArea(P), [cx, cz] = polyCen(P);
    const hand = WORLD.parks.find(p => !p.osm && (p.n === n || pip(cx, cz, p.P)));
    if (hand) { if (!hand.real) { const r = A / polyArea(hand.P); if (hand.n === n || (r > .45 && r < 2.2)) { hand.P = P; hand.real = 1; nRep++; } } continue; }
    WORLD.parks.push({ n: n || (k === 'f' ? 'Pinar' : k === 'g' ? 'Zona verde' : 'Parque'), P, osm: 1, k, A }); fillPoly(P, M_PARK, okP); nNew++;
  }
  console.log('OSM parques: nuevos', nNew, 'silueta real', nRep);
}
// láminas de agua: el terreno se allana bajo ellas (el agua queda plana) y se pintan en la máscara
function osmWater() {
  WORLD.waterPolys = [];
  if (typeof OSM_GREEN === 'undefined') return;
  const S = TER.S, W = TER.W, h = TER.h;
  for (const [n, k, f] of OSM_GREEN) {
    if (k !== 'w') continue;
    const P = []; for (let i = 0; i < f.length; i += 2) P.push([f[i], f[i + 1]]);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, hm = 1e9;
    for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); hm = Math.min(hm, hAt(q[0], q[1])); }
    const big = (x1 - x0) * (z1 - z0) > 2500;
    if (big) for (let j = Math.floor((z0 - S - MAP.z0) / S); j <= Math.ceil((z1 + S - MAP.z0) / S); j++) for (let i = Math.floor((x0 - S - MAP.x0) / S); i <= Math.ceil((x1 + S - MAP.x0) / S); i++) {
      if (i < 0 || j < 0 || i >= W || j >= TER.H) continue; const x = MAP.x0 + i * S, z = MAP.z0 + j * S;
      if (pip(x, z, P) || pip(x + 10, z, P) || pip(x - 10, z, P) || pip(x, z + 10, P) || pip(x, z - 10, P)) h[j * W + i] = Math.min(h[j * W + i], hm);
    }
    fillPoly(P, M_WATER, v => v !== M_ROAD && v !== M_AIR);
    WORLD.waterPolys.push({ n, P, y: hm });
  }
  // lagos aproximados hechos a mano que ya vienen de OSM: fuera
  WORLD.lakes = WORLD.lakes.filter(l => !WORLD.waterPolys.some(w => pip(l.x, l.z, w.P)));
  console.log('OSM agua:', WORLD.waterPolys.length);
}
