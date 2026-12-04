#!/usr/bin/env python3
"""osmtunnels.py — túneles viarios reales de Madrid (Calle 30, Pío XII, Sor Ángela de la Cruz,
Plaza de España, O'Donnell, Atocha, Plaza Mayor…) desde los JSON de Overpass de las calles
(`out tags geom`). Une las vías en cadenas y marca qué extremos son bocas (salen a la superficie).

  python3 tools/osmtunnels.py <dir_con_t*.json> js/tunnels.js
"""
import sys, os, json, glob, math
LAT0, LON0, MLAT, MLON = 40.4169, -3.7035, 111320, 84830
def P(la, lo): return ((lo - LON0) * MLON, -(la - LAT0) * MLAT)
X0, X1, Z0, Z1 = -5300, 8700, -7200, 2600
TYPES = {'motorway': 9, 'motorway_link': 7, 'trunk': 8.5, 'trunk_link': 7, 'primary': 8, 'primary_link': 6.5, 'secondary': 7.5, 'secondary_link': 6.5, 'tertiary': 7}

def main(src, out):
    ways = {}; surf = set()
    key = lambda g: (round(g['lat'], 7), round(g['lon'], 7))
    for f in sorted(glob.glob(os.path.join(src, 't*.json'))):
        for e in json.load(open(f))['elements']:
            if e['type'] != 'way' or not e.get('geometry'): continue
            t = e.get('tags', {}); hw = t.get('highway')
            if not hw: continue
            if t.get('tunnel') == 'yes' and hw in TYPES: ways[e['id']] = e
            elif t.get('tunnel') not in ('yes',) and hw not in ('footway', 'path', 'cycleway', 'steps', 'pedestrian', 'service', 'track'):
                for g in e['geometry']:
                    if g: surf.add(key(g))
    print('vías en túnel', len(ways))
    # extremos
    ends = {}
    for i, e in ways.items():
        g = [x for x in e['geometry'] if x]
        for k in (key(g[0]), key(g[-1])): ends.setdefault(k, []).append(i)
    used = set(); chains = []
    def oneway(e): return e['tags'].get('oneway') in ('yes', '1') or e['tags']['highway'] in ('motorway', 'motorway_link', 'trunk_link', 'primary_link')
    for i, e in ways.items():
        if i in used: continue
        used.add(i)
        g = [x for x in e['geometry'] if x]; pts = [key(x) for x in g]; nm = e['tags'].get('name', ''); ow = oneway(e)
        w = TYPES[e['tags']['highway']]
        try:
            ln = int(e['tags'].get('lanes', '0'))
            if ln: w = max(w * .7, ln * 3.4 + (1.6 if e['tags']['highway'].startswith('motorway') else .8))
        except ValueError: pass
        # extender hacia delante y hacia atrás mientras el nudo sea de grado 2
        for fwd in (True, False):
            while True:
                end = pts[-1] if fwd else pts[0]
                cand = [j for j in ends.get(end, []) if j not in used]
                if len(ends.get(end, [])) != 2 or len(cand) != 1: break
                j = cand[0]; f = ways[j]
                if oneway(f) != ow: break
                q = [key(x) for x in f['geometry'] if x]
                if fwd:
                    if q[0] == end: pts += q[1:]
                    elif not ow and q[-1] == end: pts += q[::-1][1:]
                    else: break
                else:
                    if q[-1] == end: pts = q[:-1] + pts
                    elif not ow and q[0] == end: pts = q[::-1][:-1] + pts
                    else: break
                used.add(j)
        xy = [P(*p) for p in pts]
        L = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(xy, xy[1:]))
        if L < 60: continue
        if not all(X0 < x < X1 and Z0 < z < Z1 for x, z in xy): continue
        pa = len(ends.get(pts[0], [])) == 1 and pts[0] in surf
        pb = len(ends.get(pts[-1], [])) == 1 and pts[-1] in surf
        chains.append((nm, round(w, 1), 1 if ow else 0, [round(c, 1) for p in xy for c in p], 1 if pa else 0, 1 if pb else 0, round(L)))
    chains.sort(key=lambda c: -c[6])
    print('cadenas', len(chains), 'km', round(sum(c[6] for c in chains) / 1000, 1), 'bocas', sum(c[4] + c[5] for c in chains))
    for c in chains[:25]: print(c[6], c[0], c[1], c[2], c[4], c[5])
    with open(out, 'w') as f:
        f.write('// Túneles viarios reales de Madrid (© colaboradores de OpenStreetMap, ODbL) — tools/osmtunnels.py\n')
        f.write('// [nombre, ancho, sentido único, [x,z,...], boca en A, boca en B]\n')
        f.write('const TUNNELS = ' + json.dumps([list(c[:6]) for c in chains], ensure_ascii=False, separators=(',', ':')) + ';\n')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
