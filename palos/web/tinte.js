// Viste cualquier app con el material del tema, la conozca PalOS o no.
// 1) separa el dibujo del fondo en el icono que trae la app  2) lo reduce a dos tintas  3) lo fabrica como el resto del juego.
// Todo pasa en el móvil, sin red. No hay lista de apps.
{
const Z = 144, lim = (x, a, b) => x < a ? a : x > b ? b : x, pas = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, dis = (a, b) => Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2])), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lona = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
// distancia al borde, en píxeles: positiva dentro, negativa fuera
const G = 1e9, f1 = new Float64Array(Z), zz = new Float64Array(Z + 1), vv = new Int32Array(Z);
function linea(g, o, s) { vv[0] = 0; zz[0] = -G; zz[1] = G; f1[0] = g[o]; for (let q = 1, k = 0, r = 0; q < Z; q++) { f1[q] = g[o + q * s]; const q2 = q * q; do { r = vv[k]; zz[k + 1] = 0; const x = (f1[q] - f1[r] + q2 - r * r) / (q - r) / 2; if (x > zz[k] || k === 0 && x > -G) { k++; vv[k] = q; zz[k] = x; zz[k + 1] = G; break; } k--; } while (k > -1); if (k < 0) { k = 0; vv[0] = q; zz[0] = -G; zz[1] = G; } } for (let q = 0, k = 0; q < Z; q++) { while (zz[k + 1] < q) k++; const r = vv[k]; g[o + q * s] = f1[r] + (q - r) * (q - r); } }
function borde(m) { const a = new Float64Array(Z * Z), b = new Float64Array(Z * Z), d = new Float32Array(Z * Z); for (let i = 0; i < Z * Z; i++) { const x = m[i], e = .5 - x; a[i] = x >= .999 ? 0 : x <= .001 ? G : Math.max(0, e) * Math.max(0, e); b[i] = x >= .999 ? G : x <= .001 ? 0 : Math.max(0, -e) * Math.max(0, -e); } [a, b].forEach(g => { for (let x = 0; x < Z; x++) linea(g, x, Z); for (let y = 0; y < Z; y++) linea(g, y * Z, 1); }); for (let i = 0; i < Z * Z; i++) d[i] = Math.sqrt(b[i]) - Math.sqrt(a[i]); return d; }

// media de las vecinas, dos pasadas: quita los dientes del relieve
function suave(d, r) { let a = d; for (let v = 0; v < 2; v++) { [1, Z].forEach(s => { const b = new Float32Array(Z * Z), o = s === 1 ? Z : 1; for (let l = 0; l < Z; l++) { let t = 0; const q = k => a[l * o + lim(k, 0, Z - 1) * s]; for (let k = -r; k <= r; k++) t += q(k); for (let k = 0; k < Z; k++) { b[l * o + k * s] = t / (2 * r + 1); t += q(k + r + 1) - q(k - r); } } a = b; }); } return a; }
const lee = im => { const c = lona(Z), x = c.getContext('2d'); x.drawImage(im, 0, 0, Z, Z); return x.getImageData(0, 0, Z, Z).data; };
const caja = m => { let a = Z, b = Z, c = -1, d = -1, n = 0; for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) if (m[y * Z + x] > .5) { n++; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return { x: a, y: b, w: c - a + 1, h: d - b + 1, n }; };

// ---- 1 y 2: dibujo (m), reparto de tintas (t) y sus colores
function separa(D, capa) {
  const n = Z * Z, S = new Float32Array(n), m = new Float32Array(n), t = new Float32Array(n), C = i => [D[i * 4], D[i * 4 + 1], D[i * 4 + 2]];
  for (let i = 0; i < n; i++) S[i] = D[i * 4 + 3] / 255; const B = caja(S); if (B.n < n * .01) return null;
  const placa = !capa && B.n / (B.w * B.h) > .74 && B.w / B.h > .82 && B.w / B.h < 1.22; let fondo = null, foto = false;
  if (placa) {
    const d = borde(S), an = []; for (let i = 0; i < n; i++) if (d[i] > 4 && d[i] < 5.6) an.push(i);
    const paso = Math.max(1, Math.floor(an.length / 44)); let R = []; for (let k = 0; k < an.length; k += paso) R.push({ x: an[k] % Z, y: an[k] / Z | 0, c: C(an[k]) });
    // el fondo puede ser un degradado: se ajusta un plano de color y se descarta lo que no encaje (dibujos que llegan al borde)
    const llano = L => { const N = L.length, q = [0, 1, 2].map(() => [0, 0, 0]); let mx = 0, my = 0, xx = 0, yy = 0, xy = 0; L.forEach(p => { mx += p.x / N; my += p.y / N; }); const mc = [0, 1, 2].map(k => L.reduce((z, p) => z + p.c[k] / N, 0)); L.forEach(p => { const u = p.x - mx, w = p.y - my; xx += u * u; yy += w * w; xy += u * w; }); const dt = xx * yy - xy * xy || 1; [0, 1, 2].forEach(k => { let a = 0, b = 0; L.forEach(p => { a += (p.x - mx) * (p.c[k] - mc[k]); b += (p.y - my) * (p.c[k] - mc[k]); }); q[k] = [mc[k], (a * yy - b * xy) / dt, (b * xx - a * xy) / dt]; }); return p => q.map(z => z[0] + z[1] * (p.x - mx) + z[2] * (p.y - my)); };
    const pr = llano(R), cerca = R.filter(p => dis(p.c, pr(p)) < 60); if (cerca.length > R.length * .6) R = cerca;
    const med = [0, 1, 2].map(k => R.map(p => p.c[k]).sort((a, b) => a - b)[R.length >> 1]);
    fondo = med; let a = 0;
    for (let i = 0; i < n; i++) { if (d[i] < 2.5) continue; const x = i % Z, y = i / Z | 0; let w = 0, r = 0, g = 0, b = 0; for (let k = 0; k < R.length; k++) { const q = R[k], dx = x - q.x, dy = y - q.y, p = 1 / (dx * dx + dy * dy + 9); w += p; r += q.c[0] * p; g += q.c[1] * p; b += q.c[2] * p; } m[i] = pas(26, 66, dis(C(i), [r / w, g / w, b / w])); a += m[i]; }
    const k = a / B.n; if (k < .025 || k > .8) foto = true;
  } else for (let i = 0; i < n; i++) m[i] = pas(.3, .7, S[i]);
  // dos colores que resuman el dibujo
  let A = null, E = null, resto = 0;
  const P = []; for (let i = Z + 1; i < n - Z - 1; i += 2) if (m[i] > .85 && m[i - 1] > .85 && m[i + 1] > .85 && m[i - Z] > .85 && m[i + Z] > .85) { const c = C(i); if (dis(c, C(i + 1)) + dis(c, C(i - 1)) + dis(c, C(i + Z)) + dis(c, C(i - Z)) < 60) P.push(c); } // solo zonas lisas: los bordes suavizados no son un color
  if (!foto && P.length > 20) {
    A = P[P.length >> 1]; let l = -1; P.forEach(c => { const q = dis(c, A); if (q > l) { l = q; E = c; } });
    let na = 0, ne = 0; for (let v = 0; v < 7; v++) { const s = [0, 0, 0, 0], u = [0, 0, 0, 0]; resto = 0; P.forEach(c => { const p = dis(c, A), q = dis(c, E), o = p <= q ? s : u; resto += Math.min(p, q); o[0] += c[0]; o[1] += c[1]; o[2] += c[2]; o[3]++; }); na = s[3]; ne = u[3]; if (na) A = [s[0] / na, s[1] / na, s[2] / na]; if (ne) E = [u[0] / ne, u[1] / ne, u[2] / ne]; }
    resto /= P.length; if (ne > na) { const x = A; A = E; E = x; const y = na; na = ne; ne = y; } if (dis(A, E) < 72 || ne < (na + ne) * .05) E = null; if (placa && resto > 52) foto = true;
  } else if (!foto) return null;
  // una foto o un dibujo muy cargado: se queda entero, en claros y oscuros
  if (foto) { const L = []; let q = [0, 0, 0], k = 0; for (let i = 0; i < n; i++) { m[i] = S[i]; if (S[i] > .9) { const c = C(i); L.push(lum(c)); q = [q[0] + c[0], q[1] + c[1], q[2] + c[2]]; k++; } } L.sort((a, b) => a - b); const h = L[L.length * .55 | 0]; for (let i = 0; i < n; i++) t[i] = pas(h - 14, h + 14, lum(C(i))); A = mix(q.map(x => x / k), [0, 0, 0], .35); E = [255, 255, 255]; }
  else if (E) for (let i = 0; i < n; i++) if (m[i] > 0) { const c = C(i), p = dis(c, A), q = dis(c, E); t[i] = pas(.35, .65, p / (p + q + .01)); }
  return { m, t, a: A, b: E, fondo, foto, D, limpio: !foto };
}
// encaja el dibujo en una caja de `l` píxeles, centrado
function encaja(s, l) {
  const B = caja(s.m); if (B.n < 12) return null; if (B.n / (B.w * B.h) > .85) l *= .9; const k = l / Math.max(B.w, B.h), out = [0, 1].map(v => { const c = lona(Z), x = c.getContext('2d'), I = x.createImageData(Z, Z); for (let i = 0; i < Z * Z; i++) { I.data[i * 4 + 3] = 255 * s.m[i] * (v ? s.t[i] : 1); } x.putImageData(I, 0, 0); const d = lona(Z), y = d.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, B.x, B.y, B.w, B.h, (Z - B.w * k) / 2, (Z - B.h * k) / 2, B.w * k, B.h * k); const D = y.getImageData(0, 0, Z, Z).data, r = new Float32Array(Z * Z); for (let i = 0; i < Z * Z; i++) r[i] = D[i * 4 + 3] / 255; return r; });
  let px = null; if (s.foto) { const c = lona(Z), x = c.getContext('2d'), I = x.createImageData(Z, Z), d = lona(Z), y = d.getContext('2d'); I.data.set(s.D); x.putImageData(I, 0, 0); y.drawImage(c, B.x, B.y, B.w, B.h, (Z - B.w * k) / 2, (Z - B.h * k) / 2, B.w * k, B.h * k); px = y.getImageData(0, 0, Z, Z).data; }
  return { m: out[0], e: out[1], dos: !!s.b, px };
}

// ---- 3: las fábricas
// `capa(color, cobertura)` pinta encima; cada una recibe el píxel
function pinta(f) { const c = lona(Z), x = c.getContext('2d'), I = x.createImageData(Z, Z), D = I.data; for (let i = 0; i < Z * Z; i++) { let r = 0, g = 0, b = 0, a = 0; f(i, i % Z, i / Z | 0, (q, k) => { if (k <= 0) return; if (k > 1) k = 1; r = r * (1 - k) + q[0] * k; g = g * (1 - k) + q[1] * k; b = b * (1 - k) + q[2] * k; a = a * (1 - k) + k; }); if (a > 0) { D[i * 4] = r / a; D[i * 4 + 1] = g / a; D[i * 4 + 2] = b / a; D[i * 4 + 3] = a * 255; } } x.putImageData(I, 0, 0); return c.toDataURL(); }
const cu = d => lim(d + .5, 0, 1), im = u => '<img class="tn" alt="" src="' + u + '">', oro = [[243, 230, 200], [201, 168, 106], [233, 213, 166]], BLANCO = [255, 255, 255];
// disco con volumen: claro arriba a la izquierda, hondo abajo a la derecha
const disco = (c, x, y, r, L) => { const h = Z / 2, d = r - Math.sqrt((x + .5 - h) * (x + .5 - h) + (y + .5 - h) * (y + .5 - h)), p = lim(Math.sqrt((x - h * .66) * (x - h * .66) + (y - h * .58) * (y - h * .58)) / (r * 1.62), 0, 1); c(p < .5 ? mix(L[0], L[1], p * 2) : mix(L[1], L[2], p * 2 - 1), cu(d)); return d; };
const ORB = [[[143, 208, 255], [31, 87, 200]], [[255, 178, 122], [180, 60, 26]], [[255, 230, 176], [199, 138, 60]], [[201, 246, 238], [55, 150, 176]], [[169, 184, 255], [52, 64, 180]], [[255, 196, 221], [178, 58, 120]], [[216, 200, 255], [106, 63, 192]]], suma = n => { let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 9973; return h; };
const FAB = {
  cosmos: (s, v) => { const g = encaja(s, Z * .72), u = Z / 72, d = borde(g.m), e = g.dos ? borde(g.e) : null; return im(pinta((i, x, y, c) => { const p = (x + y) / Z / 2, col = p < .5 ? mix(BLANCO, v.acc, p * 2) : mix(v.acc, v.y1, p * 2 - 1), f = Math.abs(d[i] - 1.1 * u); c(v.acc, .42 * Math.exp(-f / (3.2 * u))); c(col, cu(1.3 * u - f)); if (e) c(col, cu(1 * u - Math.abs(e[i] - 1 * u)) * .9); })); },
  abismo: (s, v) => { const g = encaja(s, Z * .5), u = Z / 64; return im(pinta((i, x, y, c) => { const d = disco(c, x, y, 29.5 * u, [v.z4, v.z3, v.z2]); c(BLANCO, g.m[i] * (g.dos ? 1 - g.e[i] * .45 : 1)); c(BLANCO, cu(d) * (1 - pas(0, 2.4 * u, d)) * .8); const hx = (x / u - 20) * .79 + (y / u - 15) * -.61, hy = (x / u - 20) * .61 + (y / u - 15) * .79; c(BLANCO, .85 * (1 - pas(.5, 1, Math.sqrt(hx * hx / 72 + hy * hy / 21)))); })); },
  alba: (s, v) => { const g = encaja(s, Z * .48), u = Z / 64, h = Z / 2; return im(pinta((i, x, y, c) => { const d = disco(c, x, y, 28 * u, [[27, 34, 48], [9, 12, 19], [4, 6, 10]]), b = pas(0, .8, (y - h) / h); c(BLANCO, g.m[i]); if (g.dos) c(v.acc, g.e[i]); c(v.acc, b * Math.exp(-Math.abs(d) / (2.6 * u)) * .75); c(BLANCO, b * cu(.9 * u - Math.abs(d))); })); },
  solar: (s, v, k) => { const g = encaja(s, Z * .5), u = Z / 64, q = suma(k), O = ORB[q % 7], m = q % 3; return im(pinta((i, x, y, c) => { const d = disco(c, x, y, 29 * u, [O[0], mix(O[0], O[1], .55), mix(O[1], [5, 6, 15], .55)]); if (m) c(O[1], cu(d) * .3 * pas(.1, .5, Math.sin(y / u * (m === 1 ? .5 : .3) + Math.sin(x / u * .09) * 2))); const j = i - Z * 3; c([5, 6, 15], (j > 0 ? g.m[j] : 0) * .4); c(BLANCO, g.m[i]); if (g.dos) c(mix(O[1], [5, 6, 15], .25), g.e[i]); })); },
  aurora: (s, v) => { const g = encaja(s, Z * .62); return im(pinta((i, x, y, c) => { const p = lim(y / Z * 1.4 - .2, 0, 1); c(p < .5 ? mix(v.z5, v.z4, p * 2) : mix(v.z4, v.z3, p * 2 - 1), g.m[i]); if (g.dos) c(mix([233, 220, 255], [154, 108, 240], p), g.e[i]); })); },
  nubes: (s, v) => { const g = encaja(s, Z * .56), u = Z / 64, d = borde(g.m); return im(pinta((i, x, y, c) => { const j = i - Math.round(3 * u) * Z; c(v.i1, (j > 0 ? pas(-4 * u, 2 * u, d[j]) : 0) * .38); c(mix(BLANCO, v.z4, pas(.4, .9, y / Z)), cu(d[i] + .8 * u)); if (g.dos) c(v.acc, g.e[i] * .8); })); },
  original: (s, v) => { const g = encaja(s, Z * .56), u = Z / 64, d = borde(g.m); return im(pinta((i, x, y, c) => { const p = lim((x + y) / Z - .5, 0, 1), k = cu(d[i]); c(mix(v.ag, v.acc, lim(p * 1.6, 0, 1)), k * (1 - cu(d[i] - 5 * u))); c(mix(v.acc, v.i1, lim(p * 1.6, 0, 1)), g.e[i]); })); },
  /* bordado en satén sobre el parche de fieltro */
  armpal: (s, v) => { const g = encaja(s, Z * .57), u = Z / 64, d = borde(g.m), r = suave(d, 3), pelo = suave(d.map((q, i) => { const k = Math.sin(i * 12.9898 + (i / Z | 0) * 4.17) * 43758.5453; return (k - Math.floor(k) - .5) * 2; }), 1), P = (a, x, y) => a[lim(y, 0, Z - 1) * Z + lim(x, 0, Z - 1)], h = (x, y) => lim(P(r, x, y), -u, 3.5 * u); return PalBase.base3('armpal') + im(pinta((i, x, y, c) => { const e = g.dos ? g.e[i] : 0, n = pelo[i]; c(mix(v.i1, [0, 12, 24], .4), pas(-3 * u, 1.5 * u, P(d, x - 1, y - 2)) * .26); const k = (h(x + 1, y + 1) - h(x - 1, y - 1)) * .045 + n * .42, b = mix(mix(v.acc, v.i1, .2), mix(v.i1, [0, 20, 60], .12), e); c(k > 0 ? mix(b, BLANCO, lim(k, 0, .5)) : mix(b, mix(v.i1, [0, 20, 50], .3), lim(-k * 1.3, 0, .6)), cu(d[i] + n * 1.6 * u)); })); },
  /* leche sobre la gota: borde gordo, luz arriba y sombra debajo */
  liquido: (s, v) => { const g = encaja(s, Z * .56), u = Z / 64, d = borde(g.m), r = suave(d, 3), h = (x, y) => { const q = lim((r[lim(y, 0, Z - 1) * Z + lim(x, 0, Z - 1)] + 1.5 * u) / (6 * u), 0, 1); return Math.sqrt(1 - (1 - q) * (1 - q)) * 4.5 * u; }; return PalBase.base3('liquido') + im(pinta((i, x, y, c) => { const j = lim(y - 5, 0, Z - 1) * Z + lim(x - 2, 0, Z - 1); c(mix(v.i1, [0, 20, 40], .35), pas(-4 * u, 1.5 * u, d[j]) * .5); const l = (h(x + 1, y) - h(x - 1, y)) * .3 + (h(x, y + 1) - h(x, y - 1)) * .5, e = g.dos ? g.e[i] : 0, b = mix(mix(BLANCO, v.acc, .1), mix(v.i1, [0, 20, 40], .25), e); c(l > 0 ? mix(b, BLANCO, lim(l, 0, 1)) : mix(b, v.acc, lim(-l * .8, 0, .85)), cu(d[i] + .4 * u)); c(BLANCO, pas(.62, .86, l) * cu(d[i] - 1.2 * u)); })); },
  onix: (s, v) => { const g = encaja(s, Z * .74), u = Z / 72, d = borde(g.m), e = g.dos ? borde(g.e) : null, O = v.o1 || oro; return im(pinta((i, x, y, c) => { const p = (x + y) / Z / 2, col = p < .5 ? mix(O[0], O[1], p * 2) : mix(O[1], O[2], p * 2 - 1); c(col, cu(d[i]) * .1); c(col, cu(d[i]) * (1 - cu(d[i] - 2.1 * u))); if (e) c(col, cu(e[i]) * (1 - cu(e[i] - 1.7 * u))); })); },
  orbita: (s, v) => { const g = encaja(s, Z * .88), h = Z / 2; return im(pinta((i, x, y, c) => { c([242, 240, 238], g.m[i]); c(v.acc, g.dos ? g.e[i] : g.m[i] * cu(x - h) * cu(h - y)); })); },
  neon: (s, v, k) => { const g = encaja(s, Z); return PalBase.insigne(k, '<image width="64" height="64" xlink:href="' + pinta((i, x, y, c) => { const l = x < Z / 2; c(l ? [251, 241, 218] : [220, 199, 155], g.m[i]); if (g.dos) c(l ? [238, 189, 85] : [192, 138, 44], g.e[i]); }) + '"/>'); },
  cristal: (s, v) => { const g = encaja(s, Z * .6), u = Z / 70, d = borde(g.m), en = (x, y) => d[lim(y, 0, Z - 1) * Z + lim(x, 0, Z - 1)]; return im(pinta((i, x, y, c) => { c([75, 58, 48], pas(-3 * u, 2.5 * u, en(x - Math.round(1.6 * u), y - Math.round(3 * u))) * .34); const gx = en(x + 1, y) - en(x - 1, y), gy = en(x, y + 1) - en(x, y - 1), l = (gx * .6 + gy * .8) / 2 * (1 - pas(0, 3.4 * u, d[i])), b = g.dos ? mix([252, 251, 250], [214, 212, 210], y / Z) : v.acc; c(l > 0 ? mix(b, BLANCO, l * .6) : mix(b, [40, 28, 24], -l * .34), cu(d[i])); if (g.dos) c(v.acc, g.e[i]); })); },
  bunker: (s, v) => { const g = encaja(s, Z), q = Z / 16; const on = [], dos = []; for (let k = 0; k < 256; k++) { let a = 0, e = 0; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const i = ((k >> 4) * q + y) * Z + (k & 15) * q + x; a += g.m[i]; e += g.e[i]; } on[k] = a > q * q * .46; dos[k] = e > a * .5; } return im(pinta((i, x, y, c) => { const k = (y / q | 0) * 16 + (x / q | 0); if (on[k]) c(dos[k] ? v.ac2 : v.acc, 1); })).replace('"tn"', '"tn px"'); },
  clasico: s => { const g = encaja(s, Z * .68), u = Z / 74, d = borde(g.m), sm = i => cu((i >= 0 && i < Z * Z ? d[i] : -99) + 5.5 * u); let a = s.a, b = s.b; if (lum(a) > 205) { const o = a; a = s.fondo && lum(s.fondo) < 205 ? s.fondo : b && lum(b) < 205 ? b : [73, 88, 101]; if (b) b = b === a ? o : lum(b) > 205 ? mix(a, [0, 0, 0], .4) : b; } return im(pinta((i, x, y, c) => { c([0, 0, 0], sm(i - Math.round(3.5 * u) * Z - Math.round(1.5 * u)) * .3); c(BLANCO, sm(i)); if (g.px) return c([g.px[i * 4], g.px[i * 4 + 1], g.px[i * 4 + 2]], g.m[i]); c(a, g.m[i]); if (b) c(b, g.e[i]); })); }
};
let sonda = null; const color = n => { if (!sonda) { sonda = document.createElement('i'); sonda.style.display = 'none'; document.body.appendChild(sonda); } sonda.style.color = 'rgb(1,2,3)'; sonda.style.color = 'var(--' + n + ')'; const m = getComputedStyle(sonda).color.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128]; };
const hechos = {}, cola = []; let va = false;
const carga = (u, f) => { if (!u) return f(null); const i = new Image(); i.onload = () => f(i); i.onerror = () => f(null); i.src = u; };
// los ya pintados se guardan en el móvil (IndexedDB) y no salen de él. Se tiran a las dos semanas, por si una app cambia de icono
const despensa = (() => {
  let db = null, listo = false; const L = [], ya = () => { if (listo) return; listo = true; L.splice(0).forEach(f => f()); }, CAD = 12096e5;
  try { const q = indexedDB.open('palico', 1); q.onupgradeneeded = () => { q.result.createObjectStore('i'); }; q.onerror = ya; q.onblocked = ya; q.onsuccess = () => { db = q.result; let t = 0; try { t = +localStorage.getItem('palicot') || 0; if (!t || Date.now() - t > CAD || t > Date.now()) { localStorage.setItem('palicot', Date.now()); db.transaction('i', 'readwrite').objectStore('i').clear(); } } catch (e) {} ya(); }; } catch (e) { ya(); }
  setTimeout(ya, 400);
  return { lee: (k, f) => { const g = () => { if (!db) return f(null); let u = false; const z = v => { if (!u) { u = true; f(typeof v === 'string' && v ? v : null); } }; try { const q = db.transaction('i').objectStore('i').get(k); q.onsuccess = () => z(q.result); q.onerror = () => z(null); } catch (e) { z(null); } setTimeout(() => z(null), 500); }; listo ? g() : L.push(g); }, pon: (k, h) => { if (db && h) try { db.transaction('i', 'readwrite').objectStore('i').put(h, k); } catch (e) {} } };
})();
function sigue() {
  const T = cola[0]; if (!T) { va = false; return; } va = true;
  const fin = (h, de) => { hechos[T.k] = h; if (!de) despensa.pon(T.k, h); cola.shift(); T.f.forEach(f => f(h)); setTimeout(sigue, 0); };
  if (hechos[T.k] != null) return fin(hechos[T.k], 1);
  despensa.lee(T.k, c => { if (c) return fin(c, 1); const O = T.lee(), haz = s => { try { return s ? FAB[T.p](s, T.v, T.n) : ''; } catch (e) { return ''; } };
  // primero la capa del dibujo (Android 8 o más), luego el icono entero y, si no hay quien lo separe, la silueta de un color (Android 13)
  carga(O.f, f => { let s = null; if (f) { const D = lee(f); let a = 0; for (let i = 3; i < D.length; i += 4) a += D[i]; a /= 255 * Z * Z; if (a > .02 && a < .62) s = separa(D, true); } if (s && s.limpio) return fin(haz(s));
    carga(O.i, g => { const e = g ? separa(lee(g)) : null; if (e && e.limpio) return fin(haz(e)); carga(O.m, h => { const w = h ? separa(lee(h), true) : null; if (w) { w.a = e ? e.a : [73, 88, 101]; w.b = null; } fin(haz(w || e || s)); }); }); }); });
}
/** f(html) con el icono de `n` en el material `p`; html vacío si no se puede. Si ya está hecho, responde al momento. */
PalBase.tinte = (n, p, lee, f) => {
  const v = { acc: color('acc'), ag: color('ag'), i1: color('i1'), ac2: color('ac2') }; if (/^(cosmos|abismo|alba|solar|aurora|nubes)$/.test(p)) ['z2', 'z3', 'z4', 'z5', 'y1'].forEach(z => { v[z] = color(z); }); if (p === 'onix' && document.body.classList.contains('t-onix')) v.o1 = [color('o1'), color('o3'), color('o2')];
  const k = n + '|' + p + (PalBase.base3 && PalBase.base3(p) ? '4' : '') + '|' + JSON.stringify(v); if (hechos[k] != null) return f(hechos[k]); if (!FAB[p]) return f(''); const y = cola.filter(c => c.k === k)[0]; if (y) return y.f.push(f); cola.push({ n, k, p, v, lee, f: [f] }); if (!va) { va = true; setTimeout(sigue, 0); }
};
// apps inventadas para la demo: ninguna está en el juego de iconos
const sv = (x, d) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 48 48"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="' + (d || ['#fff', '#fff'])[0] + '"/><stop offset="1" stop-color="' + (d || ['#fff', '#fff'])[1] + '"/></linearGradient></defs>' + x + '</svg>'), pl = c => '<rect x="2" y="2" width="44" height="44" rx="11" fill="' + c + '"/>';
PalBase.FALSAS = [
  ['demo.ola', 'Marea', sv(pl('url(#g)') + '<path d="M9 21q5-7 10 0t10 0 10 0M9 30q5-7 10 0t10 0 10 0" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>', ['#7b3ff2', '#ff5f8f'])],
  ['demo.zorro', 'Raposa', sv('<path d="M5 6l13 8h12l13-8-3 22-16 15L8 28z" fill="#f26a1b"/><path d="M8 28l16 15 16-15-10-2-6 7-6-7z" fill="#fff"/><circle cx="24" cy="38" r="3" fill="#f26a1b"/>')],
  ['demo.pan', 'Panera', sv(pl('#ffd34d') + '<path d="M12 20c0-6 5-9 12-9s12 3 12 9c0 2-1 3-2 4v12H14V24c-1-1-2-2-2-4z" fill="#7a3b12"/><path d="M19 20l3 8M26 20l3 8" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/>')],
  ['demo.rayo', 'Chispa', sv('<circle cx="24" cy="24" r="22" fill="#101418"/><path d="M27 7L12 27h10l-2 14 16-21H25z" fill="#c8ff3d"/>')],
  ['demo.hoja', 'Huerto', sv(pl('#fff') + '<path d="M11 36C9 18 20 10 38 10c0 18-9 27-24 25z" fill="#27a35a"/><path d="M10 39c4-9 9-15 18-20" fill="none" stroke="#0d5c2e" stroke-width="3" stroke-linecap="round"/>')],
  ['demo.radio', 'Antena 9', sv(pl('url(#g)') + '<circle cx="24" cy="24" r="13" fill="none" stroke="#fff" stroke-width="4"/><circle cx="24" cy="24" r="5" fill="#ffe14d"/>', ['#0aa3c2', '#0b4fa8'])],
  ['demo.bus', 'Mi Bus', sv(pl('#e2231a') + '<path d="M12 13a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v21H12z" fill="#fff"/><path d="M15 14h18v9H15z" fill="#152a4a"/><circle cx="17" cy="36" r="3.500" fill="#152a4a"/><circle cx="31" cy="36" r="3.500" fill="#152a4a"/>')],
  ['demo.reto', 'Isla Reto', sv('<clipPath id="c"><rect x="2" y="2" width="44" height="44" rx="11"/></clipPath><g clip-path="url(#c)"><path d="M0 0h48v48H0z" fill="#59c3f0"/><circle cx="36" cy="12" r="6" fill="#ffd84a"/><path d="M0 34l14-16 10 11 7-8 17 17v10H0z" fill="#2d7a3f"/><path d="M0 38h48v10H0z" fill="#e8c98a"/><path d="M14 40l4-16 3 16z" fill="#7a3b12"/><circle cx="18" cy="22" r="7" fill="#e5383b"/></g>')]
];
}
