#!/usr/bin/env python3
"""Convierte calles de OpenStreetMap (JSON de Overpass, `out tags geom`) en js/osmdata.js.

Uso: python3 tools/osm2game.py tile1.json tile2.json ... [--river river.json]

Pasa lat/lon a metros del juego (origen en la Puerta del Sol), recorta las calles a la
zona urbana del mapa y a las glorietas con monumento del juego, simplifica la geometría
y asigna tipo, ancho y sentido único a cada vía.
"""
import json, math, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
LAT0, LON0, MLAT, MLON = 40.4169, -3.7035, 111320, 84830
def LL(lat, lon): return ((lon - LON0) * MLON, -(lat - LAT0) * MLAT)

# zona urbana (la misma que map.js) y glorietas del juego (mapdata.js)
mapjs = (root / 'js/map.js').read_text(encoding='utf-8')
URBAN = [LL(float(a), float(b)) for a, b in re.findall(r'LL\((40\.\d+), (-3\.\d+)\)', re.search(r'const URBAN = \[(.*?)\];', mapjs).group(1))]
mapdata = (root / 'js/mapdata.js').read_text(encoding='utf-8')
rb = re.search(r'const ROUNDABOUTS = \[(.*?)\n\];', mapdata, re.S).group(1)
CIRCLES = [(*LL(float(la), float(lo)), float(r)) for la, lo, r in re.findall(r"\['[^']*', (40\.\d+), (-3\.\d+), (\d+)", rb)]

def pip(x, z, P):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        a, b = P[i], P[j]
        if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        j = i
    return c

def dseg(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dz * dz or 1e-9
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2))
    return math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1])

def near_urban(x, z, m=25):
    if pip(x, z, URBAN): return True
    return any(dseg((x, z), URBAN[i], URBAN[(i + 1) % len(URBAN)]) < m for i in range(len(URBAN)))

def rdp(P, eps):
    if len(P) < 3: return P
    a, b = P[0], P[-1]; dm, im = 0, 0
    for i in range(1, len(P) - 1):
        d = dseg(P[i], a, b)
        if d > dm: dm, im = d, i
    if dm > eps: return rdp(P[:im + 1], eps)[:-1] + rdp(P[im:], eps)
    return [a, b]

def clip(P, inside):
    """Divide la polilínea en tramos cuyos puntos (densificados a 3 m) cumplen `inside`."""
    dense = []
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]; n = max(1, math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / 3))
        for k in range(n): dense.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, k == 0))
    dense.append((*P[-1], True))
    out, cur = [], []
    for x, z, orig in dense:
        if inside(x, z): cur.append((x, z, orig))
        else:
            if len(cur) > 1: out.append(cur)
            cur = []
    if len(cur) > 1: out.append(cur)
    # quedarse con los vértices originales y los extremos de cada tramo
    return [[(x, z) for i, (x, z, o) in enumerate(c) if o or i == 0 or i == len(c) - 1] for c in out]

def plen(P): return sum(math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) for i in range(len(P) - 1))

HW = {'motorway', 'trunk', 'motorway_link', 'trunk_link'}
TYPE = {'motorway': 'hw', 'trunk': 'av', 'motorway_link': 'hw', 'trunk_link': 'st', 'primary': 'av', 'primary_link': 'st',
        'secondary': 'av', 'secondary_link': 'st', 'tertiary': 'st', 'tertiary_link': 'st',
        'unclassified': 'mn', 'residential': 'mn', 'living_street': 'mn'}
# ancho por defecto [doble sentido, sentido único]
WDEF = {'motorway': (24, 11), 'trunk': (22, 10), 'motorway_link': (8, 7), 'trunk_link': (8, 7), 'primary': (18, 10), 'primary_link': (8, 7),
        'secondary': (15, 8), 'secondary_link': (8, 7), 'tertiary': (11, 7), 'tertiary_link': (8, 6.5),
        'unclassified': (8, 6), 'residential': (8, 6), 'living_street': (7, 5.5)}

def main():
    args = sys.argv[1:]; river = None
    if '--river' in args: i = args.index('--river'); river = args[i + 1]; del args[i:i + 2]
    ways = {}
    for f in args:
        for e in json.load(open(f))['elements']:
            if e['type'] == 'way' and 'geometry' in e: ways[e['id']] = e
    names, nidx = [], {}
    def name_id(n):
        if not n: return -1
        if n not in nidx: nidx[n] = len(names); names.append(n)
        return nidx[n]
    roads, peds = [], []
    for wid in sorted(ways):
        e = ways[wid]; t = e['tags']; hw = t.get('highway')
        if t.get('area') == 'yes' or t.get('tunnel') in ('yes', 'culvert') or t.get('covered') == 'yes': continue
        try:
            if int(t.get('layer', '0')) < 0: continue
        except ValueError: pass
        if t.get('access') in ('no', 'private') and hw not in HW: continue
        P = [LL(g['lat'], g['lon']) for g in e['geometry'] if g]
        if len(P) < 2: continue
        if hw == 'pedestrian':
            if not t.get('name'): continue
            for piece in clip(P, lambda x, z: near_urban(x, z, 0)):
                piece = rdp(piece, .8)
                if plen(piece) > 15: peds.append([name_id(t['name']), 8, piece])
            continue
        if hw not in TYPE: continue
        ow = t.get('oneway') in ('yes', '1', 'true') or hw in ('motorway', 'motorway_link') or t.get('junction') in ('roundabout', 'circular')
        if t.get('oneway') == '-1': ow = True; P = P[::-1]
        if t.get('oneway') == 'no': ow = False
        # glorietas de OSM que coinciden con una glorieta con monumento del juego: fuera
        if t.get('junction') in ('roundabout', 'circular'):
            cx = sum(p[0] for p in P) / len(P); cz = sum(p[1] for p in P) / len(P)
            if any(math.hypot(cx - x, cz - z) < r + 25 for x, z, r in CIRCLES): continue
        w2, w1 = WDEF[hw]; w = w1 if ow else w2
        try:
            ln = int(t.get('lanes', '0').split(';')[0])
            if ln > 0: w = max(5.5 if ow else 7, min(36, ln * (3.4 if ow else 3.3) + (.4 if ow else 1)))
        except ValueError: pass
        typ = TYPE[hw]
        inside = lambda x, z: near_urban(x, z) and not any(math.hypot(x - cx, z - cz) < r - 6 for cx, cz, r in CIRCLES)
        for piece in clip(P, inside):
            piece = rdp(piece, .8)
            if plen(piece) < 4: continue
            roads.append([name_id(t.get('name') or t.get('ref')), typ, round(w, 1), 1 if ow else 0, piece])
    def flat(P): return [round(v, 1) for p in P for v in p]
    def num(v): return str(int(v)) if v == int(v) else repr(v)
    out = ['// =====================================================================',
           '//  osmdata.js — calles reales de Madrid sacadas de OpenStreetMap',
           '//  © colaboradores de OpenStreetMap, licencia ODbL (openstreetmap.org/copyright)',
           '//  Generado con tools/osm2game.py. Coordenadas en metros del juego (x, z),',
           '//  origen en la Puerta del Sol. No editar a mano.',
           '// =====================================================================',
           'const OSM_NAMES = ' + json.dumps(names, ensure_ascii=False) + ';',
           '// [nombre (índice en OSM_NAMES, -1 = sin nombre), tipo, ancho, sentido único, [x0, z0, x1, z1, …]]',
           'const OSM_ROADS = [']
    for n, typ, w, ow, P in roads: out.append(f"[{n},'{typ}',{num(w)},{ow},[{','.join(num(v) for v in flat(P))}]],")
    out.append('];')
    out.append('// calles peatonales: [nombre, ancho, [x0, z0, …]]')
    out.append('const OSM_PEDS = [')
    for n, w, P in peds: out.append(f"[{n},{w},[{','.join(num(v) for v in flat(P))}]],")
    out.append('];')
    if river:
        rw = [e for e in json.load(open(river))['elements'] if e['type'] == 'way' and e.get('tags', {}).get('waterway', 'river') == 'river' and 'Manzanares' in e.get('tags', {}).get('name', 'Manzanares')]
        # unir los tramos del río siguiendo el sentido de la corriente (fin de un tramo = inicio del siguiente)
        segs = [[LL(g['lat'], g['lon']) for g in e['geometry']] for e in rw]
        close = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1]) < 2
        line = min(segs, key=lambda s: s[0][1])  # el que empieza más al norte
        used = {id(line)}
        while True:
            nxt = [s for s in segs if id(s) not in used and close(s[0], line[-1])]
            if not nxt: break
            s = max(nxt, key=plen); used.add(id(s)); line = line + s[1:]
        if line[0][1] > line[-1][1]: line = line[::-1]
        line = [p for p in rdp(line, 2) if -5300 < p[0] < 8700 and -7400 < p[1] < 2800]
        out.append('// cauce real del Manzanares (de norte a sur)')
        out.append('const OSM_RIVER = [' + ','.join(f'[{num(round(x, 1))},{num(round(z, 1))}]' for x, z in line) + '];')
    (root / 'js/osmdata.js').write_text('\n'.join(out) + '\n', encoding='utf-8')
    print(f'{len(roads)} calles, {len(peds)} peatonales, {len(names)} nombres, {(root / "js/osmdata.js").stat().st_size // 1024} KB')

main()
