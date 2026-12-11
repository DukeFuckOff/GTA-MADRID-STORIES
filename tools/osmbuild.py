#!/usr/bin/env python3
"""osmbuild.py — convierte los edificios de OpenStreetMap (building + building:part,
bajados por teselas de Overpass con `out tags geom`) en un blob binario compacto
para el juego: js/osmbuildings.js

  python3 tools/osmbuild.py <dir_con_b_*.json> js/osmbuildings.js

Formato (little endian, gzip + base64):
  cabecera Uint32[8]: nB, nRing, nVert, nRect, 0,0,0,0
  I32  [nB*2]      primer vértice de cada edificio (dm)
  U16  [nB*8]      nVert, nRing, h(dm), minh(dm), color565(0=auto), flags, roofh(dm), nRect
                   flags: bits0-3 estilo, 4-5 tejado (0 plano,1 cúpula,2 pirámide), 6 tipo calle?, 8-11 clase
  U16  [nRing]     vértices de cada anillo (el primero es el exterior, CCW en x,z)
  I16  [nVert*2]   deltas en dm desde el vértice anterior (el primero de cada edificio = 0,0)
  U8   [nVert]     altura oculta de la pared que sale de cada vértice (0.5 m; 255 = medianera completa)
  I16  [nRect*5]   rectángulos de colisión: cx,cz (dm relativos al primer vértice), w,d (dm), rot (1e-4 rad)
"""
import sys, os, json, math, glob, gzip, base64, struct, re
from collections import defaultdict

RECTS = False  # las colisiones se calculan en el juego (ahorra ~30 %)
LAT0, LON0, MLAT, MLON = 40.4169, -3.7035, 111320, 84830
def P(lat, lon): return ((lon - LON0) * MLON, -(lat - LAT0) * MLAT)

def num(v):
    if v is None: return None
    m = re.match(r'\s*(-?[0-9]+(?:[.,][0-9]+)?)', str(v))
    if not m: return None
    x = float(m.group(1).replace(',', '.'))
    if 'ft' in str(v) or "'" in str(v): x *= .3048
    return x

def area(r):
    s = 0
    for i in range(len(r)):
        x1, z1 = r[i]; x2, z2 = r[(i + 1) % len(r)]
        s += x1 * z2 - x2 * z1
    return s / 2

def pip(x, z, r):
    c = False; n = len(r); j = n - 1
    for i in range(n):
        xi, zi = r[i]; xj, zj = r[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi: c = not c
        j = i
    return c

def rdp(pts, eps):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; dx, dz = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dz) or 1e-9
    dm, im = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs((pts[i][0] - a[0]) * dz - (pts[i][1] - a[1]) * dx) / L
        if d > dm: dm, im = d, i
    if dm > eps: return rdp(pts[:im + 1], eps)[:-1] + rdp(pts[im:], eps)
    return [a, b]

def simplify(r, eps=.35):
    # anillo cerrado: se parte por el vértice más lejano al primero
    if len(r) < 4: return r
    far = max(range(len(r)), key=lambda i: (r[i][0] - r[0][0]) ** 2 + (r[i][1] - r[0][1]) ** 2)
    a = rdp(r[:far + 1], eps); b = rdp(r[far:] + [r[0]], eps)
    out = a[:-1] + b[:-1]
    # quitar duplicados
    o2 = []
    for p in out:
        if not o2 or math.hypot(p[0] - o2[-1][0], p[1] - o2[-1][1]) > .15: o2.append(p)
    if len(o2) > 2 and math.hypot(o2[0][0] - o2[-1][0], o2[0][1] - o2[-1][1]) < .15: o2.pop()
    return o2

def join_ways(ways):
    """une trozos de vía en anillos cerrados"""
    rings = []; segs = [list(w) for w in ways if len(w) > 1]
    key = lambda p: (round(p[0], 7), round(p[1], 7))
    while segs:
        cur = segs.pop(0)
        changed = True
        while key(cur[0]) != key(cur[-1]) and changed:
            changed = False
            for i, s in enumerate(segs):
                if key(s[0]) == key(cur[-1]): cur += s[1:]
                elif key(s[-1]) == key(cur[-1]): cur += s[::-1][1:]
                elif key(s[-1]) == key(cur[0]): cur = s[:-1] + cur
                elif key(s[0]) == key(cur[0]): cur = s[::-1][:-1] + cur
                else: continue
                segs.pop(i); changed = True; break
        if key(cur[0]) == key(cur[-1]) and len(cur) >= 4: rings.append(cur[:-1])
    return rings

COLORS = {'white': 0xf2f0ea, 'black': 0x222222, 'grey': 0x9a9a96, 'gray': 0x9a9a96, 'red': 0xa04030, 'brown': 0x8a5a3a, 'beige': 0xe0cfa8,
          'yellow': 0xe3cf78, 'orange': 0xd9864a, 'blue': 0x5a7aa0, 'green': 0x5a8a5a, 'pink': 0xe0a8a0, 'cream': 0xefe6cc, 'tan': 0xd2b48c,
          'silver': 0xb8bcc0, 'lightgrey': 0xc8c8c4, 'darkgrey': 0x5a5a58, 'maroon': 0x7a2a20, 'ivory': 0xf6f0dc, 'sandybrown': 0xe0a060}
def col565(v):
    if not v: return 0
    v = v.strip().lower().replace(' ', '')
    c = None
    if re.match(r'^#?[0-9a-f]{6}$', v): c = int(v.lstrip('#'), 16)
    elif re.match(r'^#[0-9a-f]{3}$', v): c = int(''.join(ch * 2 for ch in v[1:]), 16)
    elif v in COLORS: c = COLORS[v]
    if c is None: return 0
    r, g, b = c >> 16 & 255, c >> 8 & 255, c & 255
    return max(1, (r >> 3) << 11 | (g >> 2) << 5 | (b >> 3))

def hsh(i):
    i = (i * 2654435761) & 0xffffffff
    return ((i ^ (i >> 15)) & 0xffff) / 65535

CLS = {'apartments': 0, 'residential': 0, 'yes': 1, 'house': 2, 'detached': 2, 'terrace': 2, 'semidetached_house': 2, 'commercial': 3, 'retail': 3,
       'office': 4, 'industrial': 5, 'warehouse': 5, 'church': 6, 'cathedral': 6, 'chapel': 6, 'religious': 6, 'basilica': 6, 'palace': 7,
       'government': 7, 'public': 7, 'civic': 7, 'museum': 7, 'school': 8, 'university': 8, 'college': 8, 'hospital': 8, 'hotel': 9,
       'garage': 10, 'garages': 10, 'shed': 10, 'kiosk': 10, 'roof': 11, 'carport': 11, 'train_station': 12, 'transportation': 12, 'stadium': 13,
       'grandstand': 13, 'parking': 14, 'construction': 1, 'service': 10}

def main(src, out):
    els = {}
    for f in sorted(glob.glob(os.path.join(src, 'b_*.json'))):
        try: d = json.load(open(f))['elements']
        except Exception: continue
        for e in d: els[(e['type'], e['id'])] = e
    print('elementos', len(els))
    polys = []  # dict: rings (lista; 0 exterior), tags, part, id
    for (t, i), e in els.items():
        tg = e.get('tags', {})
        if t == 'way':
            g = e.get('geometry') or []
            if len(g) < 4: continue
            r = [(p['lat'], p['lon']) for p in g if p]
            if r[0] == r[-1]: r = r[:-1]
            rings = [r]; inner = []
        else:
            if tg.get('type') not in ('multipolygon', 'building'): continue
            ow = [[(p['lat'], p['lon']) for p in m['geometry'] if p] for m in e.get('members', []) if m.get('type') == 'way' and m.get('role') in ('outer', '') and m.get('geometry')]
            iw = [[(p['lat'], p['lon']) for p in m['geometry'] if p] for m in e.get('members', []) if m.get('type') == 'way' and m.get('role') == 'inner' and m.get('geometry')]
            rings = join_ways(ow); inner = join_ways(iw)
        part = 'building:part' in tg and tg.get('building:part') not in ('no',)
        if not part and tg.get('building') in (None, 'no'): continue
        for k, r in enumerate(rings):
            R = [P(*p) for p in r]
            holes = []
            for hr in inner:
                H = [P(*p) for p in hr]
                if pip(H[0][0], H[0][1], R): holes.append(H)
            polys.append({'rings': [R] + holes, 'tags': tg, 'part': part, 'id': i * 7 + (1 if t == 'relation' else 0) + k * 1000003})
    print('polígonos', len(polys), 'partes', sum(p['part'] for p in polys))
    # rejilla espacial
    G = 60
    def bbox(p):
        xs = [q[0] for q in p['rings'][0]]; zs = [q[1] for q in p['rings'][0]]
        return min(xs), min(zs), max(xs), max(zs)
    for p in polys:
        p['bb'] = bbox(p); p['A'] = abs(area(p['rings'][0])) - sum(abs(area(h)) for h in p['rings'][1:])
    grid = defaultdict(list)
    for n, p in enumerate(polys):
        x0, z0, x1, z1 = p['bb']
        for gi in range(int(x0 // G), int(x1 // G) + 1):
            for gj in range(int(z0 // G), int(z1 // G) + 1): grid[(gi, gj)].append(n)
    # contornos con partes → no se pintan (las partes los sustituyen)
    for n, p in enumerate(polys):
        if p['part']: continue
        x0, z0, x1, z1 = p['bb']; R = p['rings'][0]; cover = 0
        cand = set()
        for gi in range(int(x0 // G), int(x1 // G) + 1):
            for gj in range(int(z0 // G), int(z1 // G) + 1): cand.update(grid[(gi, gj)])
        for m in cand:
            q = polys[m]
            if not q['part']: continue
            cx = sum(a for a, b in q['rings'][0]) / len(q['rings'][0]); cz = sum(b for a, b in q['rings'][0]) / len(q['rings'][0])
            if x0 <= cx <= x1 and z0 <= cz <= z1 and pip(cx, cz, R): cover += q['A']
        p['skip'] = cover > p['A'] * .5
        if cover > 0 and not p['skip']: p['partial'] = 1
    # alturas: plantas conocidas de los vecinos (catastro) → estimación local para los que no tienen
    KG = 80; known = defaultdict(list)
    for p in polys:
        if p.get('skip'): continue
        tg = p['tags']
        if tg.get('building') in ('house', 'detached', 'garage', 'garages', 'shed', 'roof', 'kiosk', 'church', 'service') and not p['part']: continue
        lv = num(tg.get('building:levels')); hh = num(tg.get('height'))
        if lv is None and hh is not None: lv = (hh - 1.2) / 3.3
        if lv is None or lv < 1 or lv > 40 or p['A'] < 40: continue
        cx = (p['bb'][0] + p['bb'][2]) / 2; cz = (p['bb'][1] + p['bb'][3]) / 2
        known[(int(cx // KG), int(cz // KG))].append((cx, cz, lv, p['A']))
    def nbr_lv(cx, cz):
        for R in (1, 2, 4):
            c = []
            gi, gj = int(cx // KG), int(cz // KG)
            for a in range(gi - R, gi + R + 1):
                for b in range(gj - R, gj + R + 1):
                    for (x, z, l, A) in known.get((a, b), ()):
                        d = math.hypot(x - cx, z - cz)
                        if d < KG * (R + .5): c.append((l, min(A, 800) ** .5 / (d + 25)))
            if len(c) >= 3:
                c.sort(); W = sum(w for l, w in c); acc = 0
                for l, w in c:
                    acc += w
                    if acc >= W / 2: return l, len(c)
        return None, 0
    nbr_n = 0
    out_list = []
    for p in polys:
        if p.get('skip'): continue
        tg = p['tags']; A = p['A']
        if A < 7: continue
        bt = tg.get('building') if not p['part'] else (tg.get('building') if tg.get('building') not in (None, 'yes') else tg.get('building:part'))
        cls = CLS.get(bt or 'yes', 1)
        if tg.get('amenity') == 'place_of_worship': cls = 6
        lv = num(tg.get('building:levels')); h = num(tg.get('height'))
        mh = num(tg.get('min_height')); ml = num(tg.get('building:min_level'))
        rl = num(tg.get('roof:levels')) or 0
        if tg.get('building:part') in ('roof',) or bt == 'roof': cls = 11
        if lv is not None and lv <= 0 and h is None:
            if p['part']: continue  # partes solo subterráneas (patios sobre garaje)
            lv = 1
        fh = 3.3 if cls in (0, 1, 2) else 4.2 if cls in (3, 4, 7, 8, 9) else 3.6
        cx = (p['bb'][0] + p['bb'][2]) / 2; cz = (p['bb'][1] + p['bb'][3]) / 2; dc = math.hypot(cx, cz)
        est = 0
        if h is None:
            if lv is None:
                est = 1
                hv = hsh(p['id'])
                if cls in (0, 1):
                    nl, nn = nbr_lv(cx, cz)
                    if nl is not None:
                        nbr_n += 1
                        lv = max(1, int(round(nl + (hv - .5) * (1.4 if nn > 6 else 2.2))))
                    else: lv = (7 if dc < 1800 else 6 if dc < 3500 else 5) + int(hv * 3) - 1
                    if A < 60: lv = max(2, lv - 3)
                    if cls == 1 and A < 150: lv = min(lv, 3)
                elif cls == 2: lv = 2
                elif cls in (3,): lv = 3
                elif cls == 4: lv = 6
                elif cls == 5: h = 8
                elif cls == 6: h = 16
                elif cls == 7: lv = 4
                elif cls == 8: lv = 4
                elif cls == 9: lv = 8
                elif cls == 10: h = 3
                elif cls == 11: h = 5; mh = mh if mh is not None else 3.5
                elif cls == 12: h = 14
                elif cls == 13: h = 18
                elif cls == 14: lv = 4
            if h is None: h = lv * fh + (1.2 if lv >= 2 else .6) + rl * 2.6
        if mh is None: mh = ml * fh if ml else 0
        if cls == 11 and mh < 2.5: mh = max(mh, h - 1)  # marquesinas
        if h - mh < .8: continue
        h = min(h, 400)
        # tejado
        rs = tg.get('roof:shape', 'flat'); roof = 0
        rh = num(tg.get('roof:height')) or 0
        if rs in ('dome', 'onion'): roof = 1
        elif rs in ('pyramidal', 'hipped', 'gabled', 'cone', 'half-hipped', 'mansard') and A < 900: roof = 2
        if roof and not rh: rh = min(p['bb'][2] - p['bb'][0], p['bb'][3] - p['bb'][1]) * (.45 if roof == 1 else .22)
        if roof and rh and num(tg.get('height')) is not None and h - rh > mh + 1: h -= rh  # height incluye el tejado
        rh = min(rh, 60)
        # estilo de fachada
        mat = tg.get('building:material', '')
        hv = hsh(p['id'] * 3 + 1)
        if mat == 'glass' or (cls == 4 and h > 45): st = 4
        elif mat == 'brick': st = 2
        elif cls in (4,) or h > 38: st = 3 if hv < .55 else 4
        elif cls in (5, 12, 13, 14): st = 7
        elif cls in (6, 7): st = 1
        elif cls == 9: st = 8
        elif cls == 2: st = 2 if hv < .5 else 9
        elif dc < 1600: st = [0, 0, 0, 1, 1, 6, 2, 8, 10, 11][int(hv * 9.99)]
        elif dc < 3200: st = [0, 1, 1, 6, 2, 7, 3, 8, 9, 11][int(hv * 9.99)]
        else: st = [7, 7, 2, 2, 3, 1, 9, 9][int(hv * 7.99)]
        col = col565(tg.get('building:colour') or tg.get('colour'))
        rings = []
        for k, r in enumerate(p['rings']):
            s = simplify(r)
            if len(s) < 3: continue
            a = area(s)
            if (k == 0) != (a > 0): s = s[::-1]
            if k > 0 and abs(a) < 6: continue
            rings.append(s)
        if not rings or len(rings[0]) < 3 or (len(p['rings']) and abs(area(rings[0])) < 6): continue
        out_list.append({'rings': rings, 'h': h, 'mh': mh, 'st': st, 'roof': roof, 'rh': rh, 'col': col, 'cls': cls, 'id': p['id'], 'est': est})
    print('vecinos', nbr_n); print('edificios', len(out_list), 'estimados', sum(o['est'] for o in out_list), 'cerca(<2km) est', sum(1 for o in out_list if o['est'] and math.hypot(*o['rings'][0][0])<2000), 'cerca total', sum(1 for o in out_list if math.hypot(*o['rings'][0][0])<2000))
    # medianeras: paredes coincidentes con otra pared antiparalela
    EG = 30; eg = defaultdict(list)
    for n, b in enumerate(out_list):
        for r in b['rings']:
            for i in range(len(r)):
                a = r[i]; c = r[(i + 1) % len(r)]
                for gi in range(int(min(a[0], c[0]) // EG), int(max(a[0], c[0]) // EG) + 1):
                    for gj in range(int(min(a[1], c[1]) // EG), int(max(a[1], c[1]) // EG) + 1): eg[(gi, gj)].append((n, a, c))
    hid_tot = 0; edges_tot = 0
    for n, b in enumerate(out_list):
        b['hid'] = []
        for r in b['rings']:
            for i in range(len(r)):
                a = r[i]; c = r[(i + 1) % len(r)]; edges_tot += 1
                dx, dz = c[0] - a[0], c[1] - a[1]; L = math.hypot(dx, dz) or 1e-9; ux, uz = dx / L, dz / L
                cover = []  # (t0,t1,top)
                seen = set()
                for gi in range(int(min(a[0], c[0]) // EG), int(max(a[0], c[0]) // EG) + 1):
                    for gj in range(int(min(a[1], c[1]) // EG), int(max(a[1], c[1]) // EG) + 1):
                        for (m, p0, p1) in eg[(gi, gj)]:
                            if m == n or (m, p0, p1) in seen: continue
                            seen.add((m, p0, p1))
                            ex, ez = p1[0] - p0[0], p1[1] - p0[1]; EL = math.hypot(ex, ez) or 1e-9
                            if (ex * ux + ez * uz) / EL > -.985: continue  # antiparalela
                            # distancia perpendicular
                            d0 = (p0[0] - a[0]) * uz - (p0[1] - a[1]) * ux; d1 = (p1[0] - a[0]) * uz - (p1[1] - a[1]) * ux
                            if abs(d0) > .45 or abs(d1) > .45: continue
                            t0 = (p0[0] - a[0]) * ux + (p0[1] - a[1]) * uz; t1 = (p1[0] - a[0]) * ux + (p1[1] - a[1]) * uz
                            lo, hi = max(0, min(t0, t1)), min(L, max(t0, t1))
                            if hi - lo < .3: continue
                            o = out_list[m]
                            if o['mh'] > b['mh'] + .5: continue
                            cover.append((lo, hi, o['h']))
                hidden = 0
                if cover:
                    # altura oculta = mínimo de las alturas que cubren ≥ 92 % del tramo
                    cover.sort(key=lambda c: -c[2])
                    for top in sorted(set(c[2] for c in cover), reverse=True):
                        segs = sorted((c[0], c[1]) for c in cover if c[2] >= top)
                        tot = 0; cur0, cur1 = None, None
                        for s0, s1 in segs:
                            if cur1 is None or s0 > cur1:
                                if cur1 is not None: tot += cur1 - cur0
                                cur0, cur1 = s0, s1
                            else: cur1 = max(cur1, s1)
                        if cur1 is not None: tot += cur1 - cur0
                        if tot >= L * .92: hidden = top; break
                if hidden >= b['h'] - .3: hv = 255; hid_tot += 1
                elif hidden > b['mh'] + .5: hv = min(254, int((hidden - b['mh']) / .5))
                else: hv = 0
                b['hid'].append(hv)
    print('aristas', edges_tot, 'medianeras completas', hid_tot)
    # colisiones (solo lo que toca el suelo)
    for b in out_list:
        b['rects'] = []
        if b['mh'] > 2.6 or not RECTS: continue
        R = b['rings'][0]
        # rectángulo de área mínima (calibrado con las aristas)
        best = None
        for i in range(len(R)):
            a = R[i]; c = R[(i + 1) % len(R)]; L = math.hypot(c[0] - a[0], c[1] - a[1])
            if L < .5: continue
            ux, uz = (c[0] - a[0]) / L, (c[1] - a[1]) / L
            us = [q[0] * ux + q[1] * uz for q in R]; vs = [-q[0] * uz + q[1] * ux for q in R]
            ar = (max(us) - min(us)) * (max(vs) - min(vs))
            if best is None or ar < best[0]: best = (ar, ux, uz, min(us), max(us), min(vs), max(vs))
        if not best: continue
        ar, ux, uz, u0, u1, v0, v1 = best
        rot = math.atan2(-uz, ux)  # rotación del juego: x local → (cos r, -sin r)
        def rect(ua, ub, va, vb):
            cu, cv = (ua + ub) / 2, (va + vb) / 2
            x = cu * ux - cv * uz; z = cu * uz + cv * ux
            b['rects'].append((x, z, ub - ua, vb - va, rot))
        if b['A'] if 'A' in b else False: pass
        A = abs(area(R)) - sum(abs(area(h)) for h in b['rings'][1:])
        if A >= ar * .86 and len(b['rings']) == 1:
            rect(u0, u1, v0, v1); continue
        # descomposición en rejilla
        S = max(1.5, math.sqrt(ar) / 22)
        nu = max(1, int(math.ceil((u1 - u0) / S))); nv = max(1, int(math.ceil((v1 - v0) / S)))
        rows = []
        for j in range(nv):
            v = v0 + (j + .5) * S; row = []
            for i in range(nu):
                u = u0 + (i + .5) * S; x = u * ux - v * uz; z = u * uz + v * ux
                ins = pip(x, z, R) and not any(pip(x, z, h) for h in b['rings'][1:])
                row.append(ins)
            rows.append(row)
        # tramos por filas, fusionados verticalmente
        open_ = {}
        def runs(row):
            rr = []; i = 0
            while i < len(row):
                if row[i]:
                    k = i
                    while k < len(row) and row[k]: k += 1
                    rr.append((i, k)); i = k
                else: i += 1
            return rr
        done = []
        for j, row in enumerate(rows + [[False] * nu]):
            cur = set(runs(row)); nxt = {}
            for k, j0 in open_.items():
                if k in cur: nxt[k] = j0
                else: done.append((k[0], k[1], j0, j))
            for k in cur:
                if k not in nxt: nxt[k] = j
            open_ = nxt
        for (i0, i1, j0, j1) in done[:40]:
            rect(u0 + i0 * S, min(u1, u0 + i1 * S), v0 + j0 * S, min(v1, v0 + j1 * S))
    # orden espacial (trozos de 500 m) para que el juego trocee bien
    out_list.sort(key=lambda b: (int((b['rings'][0][0][1] + 8000) // 500), int((b['rings'][0][0][0] + 8000) // 500), b['rings'][0][0][0]))
    I32 = []; U16 = []; RL = []; CO = []; HD = []; RC = []
    nV = 0
    for b in out_list:
        x0 = round(b['rings'][0][0][0] * 10); z0 = round(b['rings'][0][0][1] * 10)
        I32 += [x0, z0]
        px, pz = x0, z0; nv = 0
        for r in b['rings']:
            RL.append(len(r))
            for q in r:
                qx, qz = round(q[0] * 10), round(q[1] * 10)
                dx, dz = qx - px, qz - pz
                dx = max(-32767, min(32767, dx)); dz = max(-32767, min(32767, dz))
                CO += [dx, dz]; px += dx; pz += dz; nv += 1
        HD += b['hid']
        assert len(b['hid']) == nv
        nV += nv
        flags = b['st'] | (b['roof'] << 4) | (b['est'] << 6) | (b['cls'] << 8)
        rects = b['rects'][:255]
        U16 += [max(0, min(65535, int(x))) for x in (nv, len(b['rings']), round(b['h'] * 10), round(b['mh'] * 10), b['col'], flags, round(b['rh'] * 10), len(rects))]
        for (x, z, w, d, rot) in rects:
            RC += [max(-32767, min(32767, round(x * 10) - x0)), max(-32767, min(32767, round(z * 10) - z0)), min(32767, round(w * 10)), min(32767, round(d * 10)), round(rot * 10000)]
    nB = len(out_list)
    def pad(bts): return bts + b'\0' * ((4 - len(bts) % 4) % 4)
    blob = struct.pack('<8I', nB, len(RL), nV, len(RC) // 5, 0, 0, 0, 0)
    blob += pad(struct.pack('<%di' % len(I32), *I32))
    blob += pad(struct.pack('<%dH' % len(U16), *U16))
    blob += pad(struct.pack('<%dH' % len(RL), *RL))
    blob += pad(struct.pack('<%dh' % len(CO), *CO))
    blob += pad(bytes(HD))
    blob += pad(struct.pack('<%dh' % len(RC), *RC))
    z = gzip.compress(blob, 9)
    b64 = base64.b64encode(z).decode()
    with open(out, 'w') as f:
        f.write('// Edificios reales de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL) — generado por tools/osmbuild.py\n')
        f.write('const OSM_BLD_B64 = "%s";\n' % b64)
    print('edificios', nB, 'vértices', nV, 'rects', len(RC) // 5, 'bruto', len(blob), 'gzip', len(z), 'b64', len(b64))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
