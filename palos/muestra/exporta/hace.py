# De piezas.json (saca.js) a Armpal.glb y Armpal.obj, en su tamaño: python3 hace.py CARPETA. Las pantallas llevan el tema Armpal.
import json, struct, sys, io, os, unicodedata, zipfile, numpy as np
from PIL import Image
O = sys.argv[1]; AQ = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(O + '/piezas.json')); B = bytearray(); V = []; A = []; MS = []; MA = []; mi = {}
limpio = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().replace(' ', '_')
TX = ['Pantalla_arriba', 'Pantalla_abajo', 'Pantalla_fuera']; PT = {'Tapa_Pantalla_dentro': 0, 'Base_Pantalla': 1, 'Tapa_Pantalla_fuera': 2}; IMG = []
for t, f in zip(TX, ['inicio', 'apps', 'fuera']):
    b = io.BytesIO(); Image.open(f'{AQ}/../img/armpal_{f}.webp').convert('RGB').save(b, 'PNG'); IMG.append(b.getvalue()); open(f'{O}/{t}.png', 'wb').write(b.getvalue())
def view(d, t=None):
    while len(B) % 4: B.append(0)
    v = {'buffer': 0, 'byteOffset': len(B), 'byteLength': len(d)}; B.extend(d)
    if t: v['target'] = t
    V.append(v); return len(V) - 1
srgb = lambda c: [round(12.92 * x if x <= .0031308 else 1.055 * x ** (1 / 2.4) - .055, 4) for x in c]
N = []; hijos = {}; obj = ['mtllib Armpal.mtl']; mtl = []; base = 1; tot = 0; mn = np.full(3, 1e9); mx = -mn
for e in L:
    nom = limpio(e['n']).replace('c26313a', 'Camara_frontal'); p, n, u = (np.array(e[k], np.float32).reshape(-1, c) for k, c in (('p', 3), ('no', 3), ('u', 2)))
    t = p.reshape(-1, 3, 3); g = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); ok = np.linalg.norm(g, axis=1) > 1e-7; k3 = np.repeat(ok, 3); p, n, u, g = p[k3], n[k3], u[k3], g[ok]
    mal = np.einsum('ij,ij->i', g, n.reshape(-1, 3, 3).mean(1)) < 0
    for a in (p, n, u): q = a.reshape(-1, 3, a.shape[1]); q[mal] = q[mal][:, [0, 2, 1]]
    _, ix, inv = np.unique(np.round(np.hstack([p, n, u]), 4), axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); p, n, u = p[ix], n[ix], u[ix]; tot += len(inv) // 3; mn = np.minimum(mn, p.min(0)); mx = np.maximum(mx, p.max(0))
    tx = PT.get(nom); mat = nom if tx is not None else limpio(nom.split('_', 1)[1]).replace('c26313a', 'Camara_frontal')
    if mat not in mi:
        mi[mat] = len(MA); c = [1, 1, 1] if tx is not None else e['c']; m = {'name': mat, 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorFactor': c + [e['o']], 'metallicFactor': e['m'], 'roughnessFactor': e['r']}}
        if tx is not None: m['pbrMetallicRoughness']['baseColorTexture'] = {'index': tx}; m['emissiveTexture'] = {'index': tx}; m['emissiveFactor'] = [.7] * 3
        if e['o'] < 1: m['alphaMode'] = 'BLEND'
        MA.append(m); mtl.append(f"newmtl {mat}\nKd {' '.join(map(str, srgb(c)))}\nd {e['o']}" + (f'\nmap_Kd {TX[tx]}.png' if tx is not None else ''))
    i = len(A)
    for d, ty in ((p, 'VEC3'), (n, 'VEC3'), (u, 'VEC2')):
        x = {'bufferView': view(d.astype('<f4').tobytes(), 34962), 'componentType': 5126, 'count': len(d), 'type': ty}
        if d is p: x['min'] = d.min(0).tolist(); x['max'] = d.max(0).tolist()
        A.append(x)
    A.append({'bufferView': view(inv.astype('<u4').tobytes(), 34963), 'componentType': 5125, 'count': len(inv), 'type': 'SCALAR'})
    MS.append({'name': nom, 'primitives': [{'attributes': {'POSITION': i, 'NORMAL': i + 1, 'TEXCOORD_0': i + 2}, 'indices': i + 3, 'material': mi[mat]}]}); N.append({'name': nom, 'mesh': len(MS) - 1}); hijos.setdefault(nom.split('_')[0], []).append(len(N) - 1)
    obj.append('o ' + nom); obj += ['v %.4f %.4f %.4f' % tuple(q) for q in p]; obj += ['vt %.5f %.5f' % (q[0], 1 - q[1]) for q in u]; obj += ['vn %.4f %.4f %.4f' % tuple(q) for q in n]; obj.append('usemtl ' + mat); obj += ['f ' + ' '.join('%d/%d/%d' % (q, q, q) for q in r) for r in inv.reshape(-1, 3) + base]; base += len(ix)
G = []  # cada grupo gira por la bisagra, que está en el 0 y va a lo largo de z
for k, h in hijos.items(): N.append({'name': k, 'children': h}); G.append(len(N) - 1)
N.append({'name': 'Armpal', 'children': G, 'scale': [.001] * 3}); im = [{'name': t, 'mimeType': 'image/png', 'bufferView': view(d)} for t, d in zip(TX, IMG)]
while len(B) % 4: B.append(0)
J = json.dumps({'asset': {'version': '2.0', 'generator': 'Armpal'}, 'scene': 0, 'scenes': [{'nodes': [len(N) - 1]}], 'nodes': N, 'meshes': MS, 'materials': MA, 'accessors': A, 'bufferViews': V, 'buffers': [{'byteLength': len(B)}], 'images': im, 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}], 'textures': [{'source': i, 'sampler': 0} for i in range(3)]}, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
open(O + '/Armpal.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(B)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(B), b'BIN\0') + B)
open(O + '/Armpal.obj', 'w').write('\n'.join(obj) + '\n'); open(O + '/Armpal.mtl', 'w').write('\n\n'.join(mtl) + '\n')
with zipfile.ZipFile(O + '/Armpal-obj.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in ['Armpal.obj', 'Armpal.mtl'] + [t + '.png' for t in TX]: z.write(f'{O}/{f}', f)
print(len(L), 'piezas', tot, 'triángulos', 'mm', np.round(mx - mn, 1), hijos.keys()); print([m['name'] for m in MA])
