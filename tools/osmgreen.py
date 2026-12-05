#!/usr/bin/env python3
"""osmgreen.py — parques, bosques y láminas de agua reales de Madrid (OpenStreetMap) → js/osmgreen.js

  python3 tools/osmgreen.py js/osmgreen.js green.json [relaciones.json ...] [--paths caminos1.json ...]
  (caminos: highway=path/track/footway/cycleway; solo se guardan los que caen dentro de un parque)

Entrada: JSON de Overpass (`out tags geom`) con leisure=park, landuse=forest/grass/meadow/recreation_ground,
natural=wood y natural=water (vías y multipolígonos). Salida: OSM_GREEN = [[nombre, tipo, [x,z,...]], ...]
con tipo 'p' parque, 'f' bosque/pinar, 'g' césped, 'w' agua. Coordenadas en metros del juego.
"""
import sys, json, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from osmbuild import P, area, simplify, join_ways

X0, X1, Z0, Z1 = -5300, 8700, -7200, 2600

def kind(t):
    if t.get('natural') == 'water':
        return None if t.get('water') in ('river', 'stream', 'canal', 'riverbank') else 'w'
    if t.get('leisure') in ('park', 'garden', 'recreation_ground') or t.get('landuse') == 'recreation_ground': return 'p'
    if t.get('landuse') == 'forest' or t.get('natural') in ('wood', 'scrub', 'shrubs'): return 'f'
    if t.get('landuse') in ('grass', 'meadow'): return 'g'
    return None

MIN = {'p': 3000, 'f': 6000, 'g': 6000, 'w': 300}

def main(out, srcs):
    psrc = []
    if '--paths' in srcs: i = srcs.index('--paths'); psrc = srcs[i + 1:]; srcs = srcs[:i]
    byid = {}
    for src in srcs:
        for e in json.load(open(src))['elements']:
            k = (e['type'], e['id'])
            # quedarse con la versión que trae geometría
            if k not in byid or (e['type'] == 'relation' and e.get('members') and not byid[k].get('members')): byid[k] = e
    els = list(byid.values())
    res = []; seen = set()
    for e in els:
        t = e.get('tags', {}); k = kind(t)
        if not k: continue
        if e['type'] == 'way':
            g = [x for x in e.get('geometry', []) if x]
            if len(g) < 4 or (g[0]['lat'], g[0]['lon']) != (g[-1]['lat'], g[-1]['lon']): continue
            rings = [[P(p['lat'], p['lon']) for p in g[:-1]]]
        else:
            outer = [[P(p['lat'], p['lon']) for p in m.get('geometry', []) if p] for m in e.get('members', []) if m.get('type') == 'way' and m.get('role') in ('outer', '')]
            rings = join_ways(outer)
        for r in rings:
            A = abs(area(r))
            if A < MIN[k]: continue
            xs = [p[0] for p in r]; zs = [p[1] for p in r]
            if max(xs) < X0 or min(xs) > X1 or max(zs) < Z0 or min(zs) > Z1: continue
            # sin recortar al borde: fillPoly ya limita a la máscara (recortar deja vértices alineados con las filas y raya el relleno)
            s = simplify(r, 2.5 if A < 1e5 else 5)
            if len(s) < 3: continue
            key = (k, round(sum(xs) / len(xs)), round(sum(zs) / len(zs)), round(A, -2))
            if key in seen: continue
            seen.add(key)
            res.append((t.get('name', ''), k, [round(c, 1) for p in s for c in p], A))
    # los grandes primero (los pequeños se pintan encima)
    res.sort(key=lambda r: -r[3])
    cnt = {}
    for r in res: cnt[r[1]] = cnt.get(r[1], 0) + 1
    print('zonas', len(res), cnt, 'Casa de Campo:', [round(r[3] / 1e4) for r in res if r[0] == 'Casa de Campo'], 'ha')
    # caminos de los parques (albero): solo los que tienen su punto medio dentro de un parque o bosque
    parks = [(r[2], min(r[2][0::2]), max(r[2][0::2]), min(r[2][1::2]), max(r[2][1::2])) for r in res if r[1] in 'pf' and r[3] > 8000]
    def inpark(x, z):
        for f, x0, x1, z0, z1 in parks:
            if x0 <= x <= x1 and z0 <= z <= z1:
                P = list(zip(f[0::2], f[1::2]))
                c = False; j = len(P) - 1
                for i in range(len(P)):
                    a, b = P[i], P[j]
                    if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
                    j = i
                if c: return True
        return False
    from osmbuild import rdp
    paths = []; pseen = set()
    W = {'track': 4, 'bridleway': 3, 'cycleway': 2.6, 'footway': 2.6, 'path': 2.2}
    for src in psrc:
        for e in json.load(open(src))['elements']:
            if e['type'] != 'way' or e['id'] in pseen: continue
            pseen.add(e['id'])
            g = [P(p['lat'], p['lon']) for p in e.get('geometry', []) if p]
            if len(g) < 2: continue
            xs = [p[0] for p in g]; zs = [p[1] for p in g]
            if max(xs) < X0 or min(xs) > X1 or max(zs) < Z0 or min(zs) > Z1: continue
            m = g[len(g) // 2]
            if not (inpark(*m) or inpark(*g[0]) or inpark(*g[-1])): continue
            s2 = rdp(g, 2.5)
            if sum(math.hypot(s2[i + 1][0] - s2[i][0], s2[i + 1][1] - s2[i][1]) for i in range(len(s2) - 1)) < 15: continue
            w = W.get(e.get('tags', {}).get('highway'), 2.2)
            if e.get('tags', {}).get('surface') in ('asphalt', 'paved', 'concrete'): w += .4
            paths.append([w, [round(c, 1) for p in s2 for c in p]])
    print('caminos en parques', len(paths))
    with open(out, 'w') as f:
        f.write('// Parques, bosques y agua reales de Madrid (© colaboradores de OpenStreetMap, ODbL) — tools/osmgreen.py\n')
        f.write("// [nombre, tipo ('p' parque, 'f' bosque, 'g' césped, 'w' agua), [x,z,...]] — de mayor a menor\n")
        f.write('const OSM_GREEN = ' + json.dumps([list(r[:3]) for r in res], ensure_ascii=False, separators=(',', ':')) + ';\n')
        f.write('// caminos de los parques: [ancho, [x,z,...]]\n')
        f.write('const OSM_PATHS = ' + json.dumps(paths, separators=(',', ':')) + ';\n')
    print(os.path.getsize(out) // 1024, 'KB')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
