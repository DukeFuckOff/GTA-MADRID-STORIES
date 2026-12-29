# Saca del modelo de Blender (armpal.py, en muestra/foto de la rama de los vídeos; cópialo a esta carpeta) la geometría para la web, foto.json. Cambia dos cosas: bisagra escondida y punta de correa lisa. Hace falta bpy y un p.png cualquiera.
import sys, re, json, math, base64
import numpy as np
src = open('armpal.py').read()
def cambia(a, b, n=1):
    global src; assert src.count(a) == n, (src.count(a), a); src = src.replace(a, b)
# sin tornillos en los lados
cambia("        for y in (24, 28.8): C.append(disco('c', 3.1, s * 77, s * 80, None, None, y, -4.7, 'x'))\n", "        pass\n", 2)
cambia("        for y in (24, 28.8): tornillo(G, raiz, s * 77.85, y, -4.7, s)\n", "")
cambia("        for y in (24, 28.8): tornillo(G, ta, s * 77.85, y, -4.7, s)\n", "")
# el lomo: una sola pieza que se mete entre las dos mitades, como en un Fold
a = src.index("O['lomo'] = ["); b = src.index("\n", a)
src = src[:a] + "O['lomo'] = [losa('lomo', 16.4, 7, 3.4, -76.4, 76.4, G['alu'], raiz, b0=.8, b1=.8, eje='x', s=5)]" + src[b:]
# la correa: puntos cada milímetro y punta redonda de verdad
cambia("            N = len(Q) - 1; v, f, U", """            R_ = [Q[0]]; ac = 0
            LL = [0]
            for p, q in zip(Q, Q[1:]): LL.append(LL[-1] + math.dist(p, q))
            tot = LL[-1]; pts = sorted(set([tot * i / int(tot / 2.2) for i in range(int(tot / 2.2) + 1)] + [tot - 19 * (1 - math.cos(i / 16 * PI / 2)) for i in range(17)])); k_ = 0; R_ = []
            for s_ in pts:
                while k_ < len(LL) - 2 and LL[k_ + 1] < s_: k_ += 1
                t_ = min(1, max(0, (s_ - LL[k_]) / (LL[k_ + 1] - LL[k_]))); R_.append((Q[k_][0] + (Q[k_ + 1][0] - Q[k_][0]) * t_, Q[k_][1] + (Q[k_ + 1][1] - Q[k_][1]) * t_))
            Q = R_; N = len(Q) - 1; v, f, U""")
cambia("e_ = max(0, 1 - (L[-1] - L[i]) / 12); w *= .35 + .65 * math.sqrt(max(0, 1 - e_ ** 2))", "e_ = max(0, 1 - (L[-1] - L[i]) / 19); w = max(1.2, w * math.sqrt(max(0, 1 - e_ ** 2)))")
PAN=__import__("os").path.abspath("p.png"); M = {'__file__': 'x', '__name__': 'armpal'}; exec(compile(src, 'armpal', 'exec'), M); import bpy, bmesh
M['__file__'] = 'x'; M['limpia'](); M["hace"](PAN, PAN) ; O = M['O']; M['pliega'](180); bpy.context.view_layer.update()
SALTA = ('hoja', 'hoja_marco', 'pantalla_fuera'); out = {}; dg = bpy.context.evaluated_depsgraph_get(); K = .1
def raiz_de(o):
    while o:
        if o is O['sim']: return 'sim'
        if o is O['tapa']: return 'tapa'
        o = o.parent
    return 'todo'
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH' or o.name.split('.')[0] in SALTA: continue
    n = o.name.split('.')[0]; g = 'lomo' if n == 'lomo' else 'correa' if n == 'correa' else raiz_de(o); ma = o.data.materials[0].name if o.data.materials else 'Aluminio'
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e)
    lin = {'alu': 50, 'alu2': 67}.get(ma)
    if n in ('base', 'tapa_marco') and lin:
        bm = bmesh.new(); bm.from_mesh(me)
        for s in (-1, 1):
            for d in (-.55, .55): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=((s * lin + d) * K, 0, 0), plane_no=(1, 0, 0), dist=1e-5)
        me.materials.append(None)
        for f in bm.faces:
            if abs(abs(f.calc_center_median().x) - lin * K) < .5 * K: f.material_index = 1
        bm.to_mesh(me); bm.free()
        me.set_sharp_from_angle(angle=math.radians(32))
    me.calc_loop_triangles(); mw = np.array(o.matrix_world); no = np.linalg.inv(mw[:3, :3]).T
    if n == 'lomo': mw = np.eye(4); no = np.eye(3)
    co = np.array([v.co for v in me.vertices]) @ mw[:3, :3].T + mw[:3, 3]; cn = np.array([c.vector for c in me.corner_normals]) @ no.T; cn /= np.linalg.norm(cn, axis=1)[:, None] + 1e-9
    for t in me.loop_triangles:
        k = (g, 'antena' if t.material_index == 1 and lin else ma)
        L = out.setdefault(k, ([], [])); a, b, c = [co[v] for v in t.vertices]
        if np.linalg.norm(np.cross(b - a, c - a)) < 1e-9: continue
        for v, l in zip(t.vertices, t.loops): L[0].append(co[v]); L[1].append(cn[l])
k = 1.6 / 156 / K; J = []; tt = 0
for (g, m), (P, N) in out.items():
    P = np.array(P); N = np.array(N); P = P[:, [1, 2, 0]] * k; N = N[:, [1, 2, 0]]
    if g != 'lomo': P -= np.array([35.1 * K * k, .25 * K * k, 0])
    q = np.concatenate([np.round(P * 20000), np.round(N * 127)], 1).astype(np.int16); u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.reshape(-1); tt += len(inv) // 3
    b = lambda a: base64.b64encode(a.tobytes()).decode(); J.append(dict(g=g, m=m, p=b(u[:, :3].astype('<i2')), n=b(u[:, 3:].astype('i1')), i=b(inv.astype('<u4' if len(u) > 65535 else '<u2')), w=int(len(u) > 65535))); print(g, m, len(u), len(inv) // 3, P.min(0).round(3), P.max(0).round(3))
json.dump(J, open('foto.json', 'w'), separators=(',', ':')); import os; print(tt, os.path.getsize('foto.json') // 1024, 'KB')
