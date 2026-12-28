"""Junta los idiomas en web/lenguas.js: python3 hacer.py. 00.txt son las frases en español; en los demás, cada idioma empieza por @código nombre y lleva las frases en el mismo orden."""
import glob, json, os
d = os.path.dirname(os.path.abspath(__file__)); K = open(d + '/00.txt', encoding='utf-8').read().strip().split('\n'); n = [len(x.split('|')) for x in K]
# 1: las letras de PalOS no traen las suyas y manda la del móvil. 2: van en los -ext.woff2, que Búnker no tiene
SIN = {c: 1 for c in ('vi', 'az')}; SIN.update({c: 2 for c in 'ro pl cs sk hu hr sl lt lv et cy tr uz'.split()})
MAS = dict(l.split('=') for l in open(d + '/mas.txt', encoding='utf-8').read().strip().split('\n'))
L = []
for f in sorted(glob.glob(d + '/0[1-9].txt')):
    for b in open(f, encoding='utf-8').read().strip().split('@')[1:]:
        h, *t = b.strip().split('\n'); c, nom = h.split(' ', 1); assert [len(x.split('|')) for x in t] == n, h
        assert all(x.strip() == x and x for l in t for x in l.split('|')), h
        L.append([c, nom, SIN.get(c, 0), '|'.join(t) + '|' + MAS[c]])
L.sort(key=lambda x: (ord(x[1][0]) > 0x250, x[1].casefold().replace('č', 'c').replace('í', 'i'))); assert len({x[0] for x in L}) == len(L)
o = '// Lo hace idiomas/hacer.py. Cada idioma: código, nombre, si usa la letra del móvil y las frases en el orden de la primera línea.\nPalBase.LENGUAS = { K: ' + json.dumps('|'.join(K) + '|Más idiomas', ensure_ascii=False) + ', L: [\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in L) + '\n],\n// días y meses de los idiomas que algunos navegadores no traen (datos de Unicode CLDR)\nF: ' + open(d + '/fechas.json', encoding='utf-8').read().replace('\n', ' ') + ' };\n'
open(d + '/../web/lenguas.js', 'w', encoding='utf-8').write(o); print(len(L), 'idiomas', len(o.encode()) // 1024, 'KB')
