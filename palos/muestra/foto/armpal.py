# El Armpal para fotos: modelo de Blender (bpy + Cycles) hecho con las medidas del modelo de componentes. Todo en milímetros; 1 unidad de Blender = 1 cm.
# x: a lo ancho · y: del borde libre (-35) al pliegue (+35) · z: 0 es la pantalla. Es un render: el plegable no está fabricado.
import bpy, bmesh, math, os
from mathutils import Vector, Matrix
K = .1; PI = math.pi; AQUI = os.path.dirname(os.path.abspath(__file__))
O = {}  # objetos que se animan

def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- materiales
def mat(n, color=(.8, .8, .8), r=.4, m=0., bisel=0., grano=0., escala=60., capa=0., ior=1.5, manchas=0., emi=None, fuerza=1., alfa=None):
    M = bpy.data.materials.new(n); M.use_nodes = True; N = M.node_tree.nodes; L = M.node_tree.links; P = N['Principled BSDF']
    P.inputs['Base Color'].default_value = (*color, 1); P.inputs['Roughness'].default_value = r; P.inputs['Metallic'].default_value = m; P.inputs['IOR'].default_value = ior
    P.inputs['Coat Weight'].default_value = capa; P.inputs['Coat Roughness'].default_value = .03
    co = N.new('ShaderNodeTexCoord'); nor = None
    if bisel and (n == 'Acero' or os.environ.get('BISEL') != '0'): b = N.new('ShaderNodeBevel'); b.samples = 4; b.inputs['Radius'].default_value = bisel * K; nor = b.outputs[0]
    if grano:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = escala; t.inputs['Detail'].default_value = 3; L.new(co.outputs['Object'], t.inputs['Vector'])
        u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = grano; u.inputs['Distance'].default_value = .002; L.new(t.outputs[0], u.inputs['Height'])
        if nor: L.new(nor, u.inputs['Normal'])
        nor = u.outputs[0]
    if nor: L.new(nor, P.inputs['Normal'])
    if manchas:  # huellas y polvo muy leves: cambian la rugosidad, no el color
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.3; t.inputs['Detail'].default_value = 8; t.inputs['Roughness'].default_value = .65; L.new(co.outputs['Object'], t.inputs['Vector'])
        q = N.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value = .42; q.inputs['From Max'].default_value = .72; q.inputs['To Min'].default_value = r; q.inputs['To Max'].default_value = r + manchas; L.new(t.outputs[0], q.inputs['Value']); L.new(q.outputs[0], P.inputs['Roughness'])
    if emi:
        i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(emi, check_existing=True); i.interpolation = 'Cubic'; i.extension = 'EXTEND'; L.new(i.outputs[0], P.inputs['Emission Color']); P.inputs['Emission Strength'].default_value = fuerza; M['img'] = i.name
    return M

def aluminio(nom, lin):
    al = mat(nom, (.60, .615, .635), .27, 1, bisel=.16, grano=.10, escala=260)
    # líneas de antena: plástico gris en x = ±lin mm
    N = al.node_tree.nodes; L = al.node_tree.links; P = N['Principled BSDF']; co = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(co.outputs['Object'], s.inputs[0])
    a = N.new('ShaderNodeMath'); a.operation = 'ABSOLUTE'; L.new(s.outputs[0], a.inputs[0]); c = N.new('ShaderNodeMath'); c.operation = 'COMPARE'; c.inputs[1].default_value = lin * K; c.inputs[2].default_value = .55 * K; L.new(a.outputs[0], c.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (.60, .615, .635, 1); mx.inputs[7].default_value = (.36, .375, .39, 1); L.new(c.outputs[0], mx.inputs[0]); L.new(mx.outputs[2], P.inputs['Base Color'])
    iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L.new(c.outputs[0], iv.inputs[1]); L.new(iv.outputs[0], P.inputs['Metallic'])
    return al

def materiales(pan, fuera):
    G = {}
    for nom, lin in (('alu', 50), ('alu2', 67)): G[nom] = aluminio(nom, lin)
    G['pulido'] = mat('Metal pulido', (.72, .73, .75), .10, 1, bisel=.08)
    G['acero'] = mat('Acero', (.52, .53, .55), .24, 1, bisel=.06, grano=.05, escala=200)
    G['oro'] = mat('Contactos', (.95, .66, .28), .22, 1)
    G['negro'] = mat('Cristal negro', (.004, .005, .006), .035, 0, manchas=.09, ior=1.52)
    G['marco'] = mat('Marco de pantalla', (.006, .007, .008), .25)
    G['hueco'] = mat('Dentro', (.012, .013, .014), .6)
    G['plast'] = mat('Plástico negro', (.018, .019, .021), .42)
    G['azul'] = mat('Lengüeta azul', (.02, .16, .62), .4)
    G['blanco'] = mat('Policarbonato', (.80, .815, .83), .36, 0, bisel=.5, grano=.05, escala=140)
    G['acento'] = mat('Botón', (.10, .52, .90), .25, .85, bisel=.12)
    G['espuma'] = mat('Almohadilla', (.02, .021, .024), .9, 0, grano=.5, escala=46)
    G['goma'] = mat('Correa', (.013, .014, .016), .55, 0, bisel=.3)
    # tejido de la correa: dos ondas cruzadas
    N = G['goma'].node_tree.nodes; L = G['goma'].node_tree.links; uv = N.new('ShaderNodeUVMap'); w = [N.new('ShaderNodeTexWave') for _ in (0, 1)]
    for k, (q, d) in enumerate(zip(w, 'XY')): q.bands_direction = d; q.inputs['Scale'].default_value = 30; L.new(uv.outputs[0], q.inputs['Vector'])
    m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; L.new(w[0].outputs[1], m.inputs[0]); L.new(w[1].outputs[1], m.inputs[1]); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .55; b.inputs['Distance'].default_value = .006; L.new(m.outputs[0], b.inputs['Height']); L.new(b.outputs[0], N['Principled BSDF'].inputs['Normal'])
    G['lente'] = mat('Lente', (1, 1, 1), 0, 0, ior=1.5); G['lente'].node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1
    for n, c in (('capa1', (.10, .03, .28)), ('capa2', (.02, .12, .30)), ('capa3', (.03, .20, .13))): G[n] = mat('Elemento ' + n, c, .04, .75)
    G['flash'] = mat('Fósforo', (.95, .78, .30), .5); G['sim'] = mat('nano-SIM', (.86, .88, .90), .45)
    G['pant'] = mat('Pantalla plegable', (.003, .003, .004), .05, 0, emi=pan, fuerza=1.35, manchas=.05); G['fuera'] = mat('Pantalla exterior', (.003, .003, .004), .035, 0, emi=fuera, fuerza=1., manchas=.09)
    return G

# ---------- geometría
def malla(n, v, f, ma, pa=None, liso=35, uv=None):
    me = bpy.data.meshes.new(n); me.from_pydata([Vector(p) * K for p in v], [], f); me.validate(); o = bpy.data.objects.new(n, me); bpy.context.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if uv:
        l = me.uv_layers.new(name='UVMap')
        for i, d in enumerate(me.loops): l.data[i].uv = uv(v[d.vertex_index])
    if ma: me.materials.append(ma)
    if liso: me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(liso))
    if pa: o.parent = pa
    return o
def rr(w, h, r, cx=0, cy=0, n=10, rf=None):  # rectángulo redondeado; rf: radio de las esquinas del pliegue (+y)
    P = []; r = max(.01, min(r, w / 2 - .001, h / 2 - .001)); rf = r if rf is None else max(.01, min(rf, w / 2 - .001, h / 2 - .001))
    for sx, sy, a0, q in ((1, 1, 0, rf), (-1, 1, 90, rf), (-1, -1, 180, r), (1, -1, 270, r)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); P.append((cx + sx * (w / 2 - q) + q * math.cos(a), cy + sy * (h / 2 - q) + q * math.sin(a)))
    return P
def capas(n, L, ma, pa=None, eje='z', liso=35, tapas=True):  # une contornos con los mismos puntos: L = [(contorno, altura)]
    q = {'z': lambda p, h: (p[0], p[1], h), 'y': lambda p, h: (p[0], h, p[1]), 'x': lambda p, h: (h, p[0], p[1])}[eje]; v = [q(p, h) for c, h in L for p in c]; m = len(L[0][0]); f = []
    for k in range(len(L) - 1):
        for i in range(m): j = (i + 1) % m; f.append((k * m + i, k * m + j, k * m + m + j, k * m + m + i))
    if tapas: f += [tuple(range(m)), tuple(range((len(L) - 1) * m, len(L) * m))]
    return malla(n, v, f, ma, pa, liso)
def losa(n, w, h, r, z0, z1, ma, pa=None, b0=0, b1=0, cx=0, cy=0, eje='z', rf=None, s=6, liso=35):  # prisma con los cantos redondeados
    L = []; sg = 1 if z1 > z0 else -1
    if b0:
        for i in range(s + 1): a = i / s * PI / 2; d = b0 * (1 - math.sin(a)); L.append((rr(w - 2 * d, h - 2 * d, r - d, cx, cy, rf=None if rf is None else rf - d), z0 + sg * b0 * (1 - math.cos(a))))
    else: L.append((rr(w, h, r, cx, cy, rf=rf), z0))
    if b1:
        for i in range(s + 1): a = i / s * PI / 2; d = b1 * (1 - math.cos(a)); L.append((rr(w - 2 * d, h - 2 * d, r - d, cx, cy, rf=None if rf is None else rf - d), z1 - sg * b1 * (1 - math.sin(a))))
    else: L.append((rr(w, h, r, cx, cy, rf=rf), z1))
    return capas(n, L, ma, pa, eje, liso)
def disco(n, d, z0, z1, ma, pa=None, cx=0, cy=0, eje='z', b0=0, b1=0): return losa(n, d, d, d / 2, z0, z1, ma, pa, b0, b1, cx, cy, eje)
def aro(n, de, di, z0, z1, ma, pa=None, cx=0, cy=0, b=.15, m=72):
    P = [(di / 2, z0), (de / 2, z0), (de / 2, z1 - b if z1 > z0 else z1 + b), (de / 2 - b, z1), (di / 2 + b, z1), (di / 2, z1 - b if z1 > z0 else z1 + b)]
    v = [(cx + r * math.cos(i / m * 2 * PI), cy + r * math.sin(i / m * 2 * PI), z) for i in range(m) for r, z in P]; k = len(P); return malla(n, v, [(i * k + j, i * k + (j + 1) % k, ((i + 1) % m) * k + (j + 1) % k, ((i + 1) % m) * k + j) for i in range(m) for j in range(k)], ma, pa, 30)
def resta(o, C):  # agujeros de verdad
    bm = bmesh.new()
    for c in C: bm.from_mesh(c.data)
    me = bpy.data.meshes.new('cortes'); bm.to_mesh(me); bm.free(); q = bpy.data.objects.new('cortes', me); bpy.context.collection.objects.link(q)
    m = o.modifiers.new('b', 'BOOLEAN'); m.object = q; m.solver = 'EXACT'; m.use_self = True; dg = bpy.context.evaluated_depsgraph_get(); r = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); ma = o.data.materials[0]; o.data = r
    if not r.materials: r.materials.append(ma)
    r.shade_smooth(); r.set_sharp_from_angle(angle=math.radians(32)); bpy.data.objects.remove(q)
    for c in C: bpy.data.objects.remove(c)

def cuerpo(n, gr, bi, G, pa, al='alu'):  # medio móvil: esquinas de 9 mm por fuera y cantos rectos en el pliegue
    o = losa(n, 156, 70, 9, -gr, .2, G[al], pa, b0=bi, b1=.45, rf=1.2); C = [losa('c', 152.8, 90, 7.4, -1.1, 3, None, cy=11.6)]; return o, C

def usb_a(G, pa, y, x, z):
    losa('usbA_fondo', 13.5, 5.7, .4, y + 11, y + 11.3, G['hueco'], pa, cx=x, cy=z, eje='y')
    capas('usbA_funda', [(rr(13.1, 5.3, .45, x, z), y + .25), (rr(13.1, 5.3, .45, x, z), y + 11), (rr(12.5, 4.7, .3, x, z), y + 11), (rr(12.5, 4.7, .3, x, z), y + .25), (rr(13.1, 5.3, .45, x, z), y + .25)], G['acero'], pa, 'y', tapas=False)
    losa('usbA_lengua', 11.6, 1.9, .2, y + 1.4, y + 11, G['azul'], pa, b0=.2, cx=x, cy=z + 1.05, eje='y')
    for i in range(4): losa('usbA_c', 1.1, .12, .05, y + 1.9, y + 9, G['oro'], pa, cx=x - 3.5 + i * 2.33, cy=z + .06, eje='y')
def usb_c(G, pa, y, x, z):
    losa('usbC_fondo', 9.2, 3.5, 1.5, y + 7.5, y + 7.8, G['hueco'], pa, cx=x, cy=z, eje='y')
    capas('usbC_funda', [(rr(9.0, 3.3, 1.55, x, z), y + .2), (rr(9.0, 3.3, 1.55, x, z), y + 7.5), (rr(8.4, 2.7, 1.3, x, z), y + 7.5), (rr(8.4, 2.7, 1.3, x, z), y + .2), (rr(9.0, 3.3, 1.55, x, z), y + .2)], G['acero'], pa, 'y', tapas=False)
    losa('usbC_lengua', 6.7, .7, .3, y + 1.0, y + 7.5, G['plast'], pa, b0=.15, cx=x, cy=z, eje='y')
    for i in range(12):
        for s in (-1, 1): losa('usbC_c', .26, .05, .02, y + 1.35, y + 5, G['oro'], pa, cx=x - 2.75 + i * .5, cy=z + s * .36, eje='y')
def tornillo(G, pa, x, y, z, s):
    P = [(1.45 * math.cos(a), 1.45 * math.sin(a)) for a in [i / 60 * 2 * PI for i in range(60)]]; q = [((.62 + .16 * math.cos(5 * i / 60 * 2 * PI)) * math.cos(i / 60 * 2 * PI), (.62 + .16 * math.cos(5 * i / 60 * 2 * PI)) * math.sin(i / 60 * 2 * PI)) for i in range(60)]
    m = lambda R, e=1: [(y + a * e, z + b * e) for a, b in R]; capas('tornillo', [(m(P), x - s * 1), (m(P), x - s * .12), (m(P, .93), x), (m(q, 1.08), x), (m(q), x - s * .08), (m(q), x - s * .7)], G['acero'], pa, 'x', liso=30)
def camara(G, pa, x, y, z):  # z: cara del cristal; mira hacia -z
    aro('cam_aro', 11.4, 9.5, z + .2, z - 1.25, G['pulido'], pa, x, y, .22); aro('cam_aro2', 9.5, 8.3, z + .2, z - .8, G['plast'], pa, x, y, .1)
    for i, (d, h) in enumerate(((8.3, .5), (7.2, 1.1), (6.2, 1.7), (5.2, 2.3))): aro('cam_tubo', d, d - 1.05, z + h + .6, z + h - .5, G['plast'] if i % 2 else G['hueco'], pa, x, y, .06)
    for i, (d, h, m) in enumerate(((5.6, 1.5, 'capa1'), (4.0, 2.5, 'capa2'), (2.3, 3.0, 'capa3'))):  # elementos con su tratamiento, algo curvos
        R = d * .95; L = [((lambda rr_: [(x + rr_ * math.cos(a / 48 * 2 * PI), y + rr_ * math.sin(a / 48 * 2 * PI)) for a in range(48)])(d / 2 * k / 8 + .001), z + h + R - math.sqrt(R * R - (d / 2 * k / 8) ** 2)) for k in range(9)]; capas('cam_el', L, G[m], pa)
    disco('cam_fondo', 8.2, z + 3.6, z + 3.9, G['hueco'], pa, x, y)
    disco('cam_cristal', 9.3, z - .55, z - .95, G['lente'], pa, x, y, b1=.12)

def hace(pan, fuera, vacio=False):  # vacio: carcasas huecas de verdad, para verlas por dentro
    G = materiales(pan, fuera); raiz = bpy.data.objects.new('Armpal', None); bpy.context.collection.objects.link(raiz); O['raiz'] = raiz
    # ---- base
    b, C = cuerpo('base', 9.2, 2, G, raiz); F = -35
    port = lambda w, h, r, x, z, d=14: C.append(losa('c', w, h, r, F - 3, F + d, None, cx=x, cy=z, eje='y'))
    port(13.7, 5.9, .5, -20, -4.8); port(9.4, 3.7, 1.6, 0, -4.75); port(13.75, 2.15, .5, -37, -5.2, 12)
    for x in (14, 24, 37): port(8.7, 2.9, 1.4, x, -4.75, 2.4)
    for s in (-1, 1):
        for i in range(6): C.append(disco('c', 1.25, F - 3, F + 2.5, None, None, s * (54.5 + i * 2.1), -4.9, 'y'))
    C.append(disco('c', .8, F - 3, F + 2.5, None, None, 9.3, -4.75, 'y') if 0 else disco('c', .7, F - 3, F + 2.5, None, None, 46, -4.75, 'y'))
    for s in (-1, 1):
        for y in (24, 28.8): C.append(disco('c', 3.1, s * 77, s * 80, None, None, y, -4.7, 'x'))
    if vacio: C.append(losa('c', 150.8, 64, 5.5, -7.9, 1, None, cy=1.2))
    resta(b, C); usb_a(G, raiz, F, -20, -4.8); usb_c(G, raiz, F, 0, -4.75)
    for s in (-1, 1):
        for y in (24, 28.8): tornillo(G, raiz, s * 77.85, y, -4.7, s)
        losa('malla', 14, 3, 1, F + 1.6, F + 1.8, G['hueco'], raiz, cx=s * 59.8, cy=-4.9, eje='y')
    for i, x in enumerate((14, 24, 37)): O['boton%d' % i] = losa('boton%d' % i, 8.4, 2.6, 1.28, F + 1.6, F - .55, G['acento'] if i == 2 else G['alu'], raiz, b1=.4, cx=x, cy=-4.75, eje='y')
    # bandeja de la SIM: sale entera
    t = O['sim'] = bpy.data.objects.new('sim', None); bpy.context.collection.objects.link(t); t.parent = raiz
    f = losa('sim_tapa', 13.55, 1.95, .45, F + .02, F + 1.1, G['alu'], t, b0=.12, cx=-37, cy=-5.2, eje='y'); resta(f, [disco('c', 1.0, F - 1, F + 3, None, None, -32.3, -5.2, 'y')])
    m = losa('sim_marco', 13.3, 15, .8, -5.9, -4.7, G['alu'], t, cx=-37, cy=F + 8.4, b1=.1); resta(m, [losa('c', 11.0, 7.6, .3, -7, -3, None, cx=-37.2, cy=F + 6.6), losa('c', 12.4, 8.9, .5, -5.45, -3, None, cx=-37.2, cy=F + 6.6)])
    losa('sim_carta', 12.3, 8.8, .5, -5.45, -4.75, G['sim'], t, cx=-37.2, cy=F + 6.6, b1=.05)
    for i in range(3):
        for j in (-1, 1): losa('sim_c', 3.1, 3.2, .5, -4.76, -4.72, G['oro'], t, cx=-37.2 + (i - 1) * 3.4, cy=F + 6.6 + j * 1.75)
    # ---- tapa: mismas coordenadas que en el modelo de componentes, girada en el pliegue
    ta = O['tapa'] = bpy.data.objects.new('tapa', None); bpy.context.collection.objects.link(ta); ta.parent = raiz
    c, C = cuerpo('tapa_marco', 9.8, 1.6, G, ta, 'alu2'); C.append(losa('c', 152.8, 66.8, 6.8, -9.1, -13, None, rf=1))
    for a in (-62, 25.5):
        for i in range(7): C.append(losa('c', 2.4, 2.5, 1, F - 3, F + 3, None, cx=a + i * 23 / 6, cy=-3.6, eje='y'))
    for s in (-1, 1):
        for i in range(8): C.append(losa('c', 2.4, 2.2, 1, s * 75, s * 80, None, cx=-14 + i * 4, cy=-5.4, eje='x'))
        for y in (24, 28.8): C.append(disco('c', 3.1, s * 77, s * 80, None, None, y, -4.7, 'x'))
    C.append(losa('c', 26, 2.4, .9, .9, -1.2, None, cy=-35.3))
    if vacio: C.append(losa('c', 150.8, 64, 5.5, -7.4, 1, None, cy=1.2))
    resta(c, C)
    for a in (-50.5, 37): losa('rejilla', 27, 3, .5, F + 1.7, F + 1.9, G['hueco'], ta, cx=a, cy=-3.6, eje='y')
    for s in (-1, 1):
        losa('rejilla2', 32, 3, .5, s * 76, s * 75.8, G['hueco'], ta, cx=0, cy=-5.4, eje='x')
        for y in (24, 28.8): tornillo(G, ta, s * 77.85, y, -4.7, s)
    v = losa('cristal_fuera', 152.5, 66.5, 6.6, -9.14, -9.9, G['negro'], ta, b1=.3, rf=1)
    malla('pantalla_fuera', [(-12 + sx * 55.04, sy * 30.96, -9.915) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], G['fuera'], ta, 0, uv=lambda p: ((p[0] + 12) / 110.08 + .5, .5 - p[1] / 61.92) if 0 else (.5 - (p[0] + 12) / 110.08, .5 + p[1] / 61.92))
    # isla: tres cámaras, flash, micro y sensor
    i_ = losa('isla', 14.2, 62, 7, -9.93, -11.0, G['negro'], ta, b1=.45, cx=68.3, cy=.6); C = [disco('c', 9.45, -8, -13, None, None, 68.3, y) for y in (-22, -6, 10)] + [disco('c', 5.3, -8, -13, None, None, 68.3, 22), disco('c', .8, -10.2, -13, None, None, 68.3, 27.4)]; resta(i_, C)
    resta(v, [disco('c', 9.45, -8, -13, None, None, 68.3, y) for y in (-22, -6, 10)] + [disco('c', 5.3, -8, -13, None, None, 68.3, 22)])
    for y in (-22, -6, 10): camara(G, ta, 68.3, y, -11.0)
    disco('flash_led', 4.6, -9.6, -9.9, G['flash'], ta, 68.3, 22); aro('flash_aro', 5.5, 4.7, -10, -11.12, G['pulido'], ta, 68.3, 22, .08); disco('flash_lente', 4.7, -10.4, -10.95, G['lente'], ta, 68.3, 22, b1=.1)
    for d in (3.9, 3.1, 2.3, 1.5): aro('flash_onda', d, d - .35, -10.2, -10.45, G['lente'], ta, 68.3, 22, .05)
    # ---- pantalla plegable, marco negro y pliegue: se rehacen con el ángulo
    O['G'] = G; O['lomo'] = [losa('lomo%d' % k, 8.8, 8.8, 4.4, x0, x1, G['alu'], raiz, b0=.5, b1=.5, eje='x', s=4) for k, (x0, x1) in enumerate(((-77, -40.2), (-39.8, 39.8), (40.2, 77)))]
    disco('camF_aro', 3.9, -.02, .2, G['marco'], ta, -70.6, 0); disco('camF', 2.2, .1, .23, G['capa2'], ta, -70.6, 0)
    # ---- brazalete: silla blanca, almohadilla, trabillas y dos correas
    a, h, zc = 89, 68, -45.6; el = lambda A, B, t: (A / 2 * math.cos(t), zc + B / 2 * math.sin(t)); T0 = math.asin((-39.5 - zc) / 36.4); fu = [el(97.8, 72.8, T0 + (math.radians(52) - T0) * i / 10) for i in range(11)]; p = fu[-1]; bz = lambda q0, q1, q2, q3, t: tuple(q0[k] * (1 - t) ** 3 + 3 * q1[k] * t * (1 - t) ** 2 + 3 * q2[k] * t * t * (1 - t) + q3[k] * t ** 3 for k in (0, 1))
    der = fu + [bz(p, (p[0] - 3.5, p[1] + 2.6), (33.2, -12.6), (32, -9.3), i / 10) for i in range(1, 11)]; T1 = math.asin((-39.5 - zc) / 34); inn = [el(a, h, T1 + (PI - 2 * T1) * i / 48) for i in range(49)]
    per = der + [(-y, z) for y, z in reversed(der)] + list(reversed(inn)); s = capas('silla', [(per, -66), (per, 66)], G['blanco'], raiz, 'x', 40); q = s.modifiers.new('b', 'BEVEL'); q.width = 1.3 * K; q.segments = 5; q.limit_method = 'ANGLE'; q.angle_limit = math.radians(50); q.harden_normals = False
    pad = [el(88.8, 67.8, math.radians(20) + math.radians(140) * i / 40) for i in range(41)] + [el(82, 61, math.radians(160) - math.radians(140) * i / 40) for i in range(41)]; s = capas('almohadilla', [(pad, -60), (pad, 60)], G['espuma'], raiz, 'x', 40); q = s.modifiers.new('b', 'BEVEL'); q.width = 1.6 * K; q.segments = 4; q.limit_method = 'ANGLE'; q.angle_limit = math.radians(50)
    for x in (-38, 38):
        for sg in (-1, 1):
            tr = losa('trabilla', 48, 10.6, 2.2, -38.2, -31, G['blanco'], raiz, b0=.9, b1=.9, cx=x, cy=sg * 49.2); resta(tr, [losa('c', 40.4, 3.4, 1, -45, -25, None, cx=x, cy=sg * 50.6)])
            for ex in (-1, 1): disco('pasador', 2.4, x + ex * 24.02, x + ex * 24.35, G['pulido'], raiz, sg * 50.6, -34.6, 'x', b1=.1)
        # la correa: rodea el brazo, sube por la trabilla de delante y vuelve sobre sí misma
        def tira(n, C, g, an, punta=False):
            Q = [C[0]]
            for p in C[1:]:
                if math.dist(p, Q[-1]) > .5: Q.append(p)
            N = len(Q) - 1; v, f, U = [], [], []; L = [0]
            for p, q in zip(Q, Q[1:]): L.append(L[-1] + math.dist(p, q))
            for i in range(N + 1):
                a, b = Q[max(0, i - 1)], Q[min(N, i + 1)]; t = math.dist(a, b); nx, nz = -(b[1] - a[1]) / t, (b[0] - a[0]) / t; w = an / 2; o1, o2 = [(Q[i][0] + nx * g / 2 * e, Q[i][1] + nz * g / 2 * e) for e in (1, -1)]
                if punta: e_ = max(0, 1 - (L[-1] - L[i]) / 12); w *= .35 + .65 * math.sqrt(max(0, 1 - e_ ** 2))
                m1, m2 = [(o1[0] * (1 - k) + o2[0] * k, o1[1] * (1 - k) + o2[1] * k) for k in (.2, .8)]
                for yz, dx in ((o1, w - .5), (o1, -w + .5), (m1, -w), (m2, -w), (o2, -w + .5), (o2, w - .5), (m2, w), (m1, w)): v.append((x + dx, *yz)); U.append((dx * .1, L[i] * .1))
            for i in range(N): f += [(i * 8 + j, i * 8 + (j + 1) % 8, i * 8 + 8 + (j + 1) % 8, i * 8 + 8 + j) for j in range(8)]
            f += [tuple(range(8)), tuple(range(N * 8, N * 8 + 8))]; idx = {(round(p[0], 4), round(p[1], 4), round(p[2], 4)): u for p, u in zip(v, U)}; return malla(n, v, f, G['goma'], raiz, 50, uv=lambda p: idx[(round(p[0], 4), round(p[1], 4), round(p[2], 4))])
        def vuelta(sg, baja):  # del ojal hacia fuera, por encima del labio de la trabilla, y abajo pegada a la otra capa
            c = [(sg * (53.2 - 3.0 * math.cos(a)), -29.6 + 3.0 * math.sin(a)) for a in [i / 14 * PI for i in range(15)]]; c += [(sg * 56.2, -29.6 - i) for i in range(1, 10)]
            t0 = math.radians(6); e = lambda t: (sg * 52.6 * math.cos(t), zc + 37.1 * math.sin(t)); q0 = (sg * 56.2, -39); q1 = e(-t0); c += [bz(q0, (sg * 56.2, -43), (sg * 52.9, -45), q1, i / 8) for i in range(1, 9)]; return c + [e(-t0 - i * .035) for i in range(1, baja)]
        abajo = [(-50.4 * math.cos(t), zc - 34.6 * math.sin(t)) for t in [i / 80 * PI for i in range(81)]]
        tira('correa', list(reversed(vuelta(-1, 12))) + [(-50.2, -31), (-50.2, -38)] + abajo + [(50.2, -38), (50.2, -31)] + vuelta(1, 30), 2.0, 38, True)
    pliega(140); return raiz

def pliega(ab):  # 0 cerrado, 180 plano
    g = math.radians(180 - ab); ta = O['tapa']; zp = .25
    ta.matrix_local = Matrix.Translation(Vector((0, 35.1, zp)) * K) @ Matrix.Rotation(g, 4, 'X') @ Matrix.Translation(Vector((0, 35.1, -zp)) * K) @ Matrix.Rotation(PI, 4, 'Z')
    # la hoja: plana, arco en el pliegue y plana. d: a qué distancia del pliegue empieza a doblar
    for n in ('hoja', 'hoja_marco'):
        if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
    G = O['G']; th = PI - g; d = 7.5 if ab > 40 else 7.5 * max(.12, ab / 40); r = d * math.tan(th / 2) if ab < 179 else 0; dr = (math.cos(g), math.sin(g)); P = []; me = 33.4
    for i in range(9): P.append((35.1 - me + (me - d) * i / 8 - 1.6, 0)) if 0 else P.append((-33.1 + (35.1 - d + 33.1) * i / 8, 0))
    if ab < 179:
        for i in range(1, 24): a = g * i / 24; P.append((35.1 - d + r * math.sin(a), r * (1 - math.cos(a))))
    else:
        for i in range(1, 24): u = i / 24; P.append((35.1 - d + 2 * d * u, -.16 * math.exp(-((u - .5) / .17) ** 2)))  # la marca del pliegue
    for i in range(9): q = d + (68.2 - d) * i / 8; P.append((35.1 + q * dr[0], q * dr[1]))
    S = [0]
    for p, q in zip(P, P[1:]): S.append(S[-1] + math.dist(p, q))
    T = S[-1]
    def hoja(n, an, m, alt, ma, rad):
        v, f, U = [], [], []; nx = 60; H = []
        def en(s):
            for p, q, a, b in zip(P, P[1:], S, S[1:]):
                if s <= b + 1e-6: k = (s - a) / (b - a); return (p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k)
            return P[-1]
        esq = [rad * (1 - math.cos(k / 14 * PI / 2)) for k in range(15)]; H = sorted(set([m + e for e in esq] + [T - m - e for e in esq] + [s for s in S if m + rad + .3 < s < T - m - rad - .3]))
        for s in H:
            y, z = en(s)
            e_ = min(s - m, T - m - s); w = an / 2
            if e_ < rad: w -= rad - math.sqrt(max(0, rad * rad - (rad - max(0, e_)) ** 2))
            for i in range(nx + 1): v.append((-w + 2 * w * i / nx, y, z)); U.append(((-w + 2 * w * i / nx) / an + .5, (s - m) / (T - 2 * m)))
        for k in range(len(H) - 1):
            for i in range(nx): a = k * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
        idx = U; me_ = bpy.data.meshes.new(n); me_.from_pydata([Vector(p) * K for p in v], [], f); o = bpy.data.objects.new(n, me_); bpy.context.collection.objects.link(o); l = me_.uv_layers.new(name='UVMap')
        for i, q in enumerate(me_.loops): l.data[i].uv = idx[q.vertex_index]
        me_.materials.append(ma); me_.shade_smooth(); o.parent = O['raiz']; q = o.modifiers.new('d', 'DISPLACE'); q.strength = alt * K; q.mid_level = 0
        return o
    T = S[-1]; hoja('hoja_marco', 152.6, 0, .02, G['marco'], 7.2); hoja('hoja', 148.6, 2.0, .07, G['pant'], 5.4)
    m = (math.sin(g / 2), -math.cos(g / 2))  # hacia fuera del pliegue
    q = 3.2 + 1.8 * min(1, ab / 120)
    for o in O['lomo']: o.location = Vector((0, 35.1 + q * m[0], zp + q * m[1])) * K

# ---------- colores: marco, silla, correa y botón; 'claro' es la versión transparente, con lo de dentro a la vista
COLOR = {'titanio': None, 'negro': ((.022, .023, .026), (.018, .019, .021), (.012, .012, .014), (.02, .02, .022)), 'rojo': ((.42, .012, .022), (.36, .010, .018), (.10, .006, .010), (.8, .8, .82)), 'azul': ((.022, .10, .36), (.02, .085, .30), (.008, .02, .06), (.95, .42, .05)),
    'arena': ((.62, .43, .25), (.62, .50, .37), (.20, .105, .045), (.30, .13, .05)), 'claro': 'claro', 'noche': ((.40, .41, .43), (.016, .017, .019), (.012, .012, .014), (.30, .31, .33))}
def pinta(c):
    G = O['G']; q = COLOR[c]
    if q is None: return
    def base(m, col):
        P = m.node_tree.nodes['Principled BSDF']; P.inputs['Base Color'].default_value = (*col, 1)
    if q == 'claro':
        for n in ('alu', 'alu2', 'blanco'):
            m = G[n]; N = m.node_tree.nodes; L = m.node_tree.links; P = N['Principled BSDF']
            for k in ('Base Color', 'Metallic'):
                for l in list(P.inputs[k].links): L.remove(l)
            P.inputs['Metallic'].default_value = 0; P.inputs['Base Color'].default_value = (.93, .96, 1, 1); P.inputs['Transmission Weight'].default_value = 1; P.inputs['Roughness'].default_value = .04 if n != 'blanco' else .08; P.inputs['IOR'].default_value = 1.33  # menos que el plástico de verdad, para que se vea limpio en paredes finas
        base(G['goma'], (.62, .65, .69)); P = G['espuma'].node_tree.nodes['Principled BSDF']; base(G['espuma'], (.9, .95, 1)); P.inputs['Transmission Weight'].default_value = 1; P.inputs['Roughness'].default_value = .25; P.inputs['IOR'].default_value = 1.2
        P = G['negro'].node_tree.nodes['Principled BSDF']; base(G['negro'], (.95, .97, 1)); P.inputs['Transmission Weight'].default_value = 1; P.inputs['IOR'].default_value = 1.33; c = bpy.context.scene.cycles; c.max_bounces = 28; c.transmission_bounces = 28; dentro(); return
    for n in ('alu', 'alu2'):
        for x in G[n].node_tree.nodes:
            if x.type == 'MIX': x.inputs[6].default_value = (*q[0], 1); x.inputs[7].default_value = (*[v * .55 + .01 for v in q[0]], 1)
    base(G['blanco'], q[1]); base(G['goma'], q[2]); base(G['acento'], q[3])
def dentro(arriba=False):  # componentes simplificados, colocados como en el modelo de componentes
    G = O['G']; b, t = O['raiz'], O['tapa']; ba = mat('batería', (.50, .52, .55) if not arriba else (.05, .052, .06), .42, .3, bisel=.4); et = mat('etiqueta', (.75, .76, .78), .5); pl = mat('placa', (.008, .10, .055), .35, bisel=.05); ch = mat('chip', (.012, .012, .014), .3, bisel=.1); co = mat('cobre', (.85, .36, .16), .25, 1)
    for s in (-1, 1): losa('pila', 62, 33, 2, -7.6, -2.6, ba, b, b0=.6, b1=.6, cx=s * 38.5, cy=2); losa('pila_et', 40, 14, .5, -7.66, -7.6, et, b, cx=s * 38.5, cy=2); losa('altavoz', 15, 11, 2, -7.6, -3, ch, b, b0=.4, cx=s * 64, cy=-26)
    losa('placa_c', 84, 11, .6, -7.3, -6.5, pl, b, cx=4, cy=-22); losa('placa_t', 118, 44, 1.5, -6.6, -5.8, pl, t, cx=-6, cy=-2)
    for x, y, w, h in ((-20, -22, 7, 5), (8, -22, 6, 6), (22, -23, 4, 3), (36, -21, 7, 4)): losa('chip', w, h, .3, -8, -7.3, ch, b, cx=x, cy=y)
    for x, y, w, h in ((-10, 0, 16, 16), (12, 4, 12, 10), (-32, -8, 9, 9), (-32, 8, 9, 7), (30, -10, 8, 6), (32, 8, 6, 9), (12, -12, 7, 5)): losa('chip', w, h, .4, -7.6, -6.6, ch, t, cx=x, cy=y)
    for x in (-50.5, 37): aro('vent', 17, 15.5, -5.7, -2, ch, t, x, -15.4); disco('vent_n', 6, -5, -2.2, co, t, x, -15.4); [losa('aspa', 1, 5.4, .2, -4.8, -2.4, ch, t, cx=x + 5.4 * math.cos(a), cy=-15.4 + 5.4 * math.sin(a)) for a in [i * PI / 5 for i in range(10)]]
    import random; R = random.Random(3)
    for i in range(70): losa('smd', R.choice((1.2, .8)), .7, .1, -7.0, -6.6, R.choice((ch, co, et)), t, cx=R.uniform(-62, 48), cy=R.uniform(-22, 18))
    for i in range(30): losa('smd', 1, .6, .1, -7.7, -7.3, R.choice((ch, co, et)), b, cx=R.uniform(-36, 44), cy=R.uniform(-26.5, -18))
    losa('cable', 9, 40, 1, -8, -7.75, co, b, cx=0, cy=4)
    if not arriba:  # chapa detrás de la pantalla, como en el modelo de componentes: sin ella se ve la pantalla por detrás
        for p in (b, t): losa('chapa', 149, 63, 5, -1.5, -1.0, mat('chapa', (.62, .64, .67), .35, .85), p, cy=1.2)
    if arriba:
        for o in list(b.children) + list(t.children):
            n = o.name.split('.')[0]
            if n in ('chip', 'smd', 'placa_c', 'placa_t', 'pila_et', 'cable'):
                e = {'pila_et': -5.1, 'cable': -7.87}.get(n, -6.55 if o.parent == b else -6.0) * K; o.data.transform(Matrix.Translation((0, 0, 2 * e)) @ Matrix.Diagonal((1, 1, -1, 1))); o.data.flip_normals()
def brillo(p=1.35, f=1.): O['G']['pant'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = p; O['G']['fuera'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = f

def generico():  # un móvil cualquiera, sin marca: losa negra, dos cámaras y un USB-C
    G = O['G']; r = O['raiz']
    for o in list(r.children_recursive): bpy.data.objects.remove(o)
    al = mat('marco_g', (.20, .205, .215), .32, 1, bisel=.2); c = losa('g_cuerpo', 74, 158, 11, -4, 4, al, r, b0=1.2, b1=1.2); resta(c, [losa('c', 9.2, 3.4, 1.6, -82, -70, None, cx=0, cy=0, eje='y')])
    losa('g_c', 9.2, 3.4, 1.6, -78, -72, G['hueco'], r, cx=0, cy=0, eje='y'); losa('g_frente', 71.5, 155.5, 10, 3.9, 4.35, G['negro'], r, b1=.25); losa('g_tras', 71.5, 155.5, 10, -3.9, -4.35, mat('g_tras', (.06, .063, .07), .3, bisel=.2), r, b1=.25)
    p = malla('g_pant', [(-34, -75.5, 4.37), (34, -75.5, 4.37), (34, 75.5, 4.37), (-34, 75.5, 4.37)], [(0, 1, 2, 3)], mat('g_pant', (.003, .003, .004), .05, emi=GEN[0], fuerza=1.1), r, 0, uv=lambda p: (p[0] / 68 + .5, p[1] / 151 + .5)); disco('g_cam', 3.6, 4.3, 4.42, G['hueco'], r, 0, 69)
    losa('g_isla', 26, 46, 9, -4.3, -5.8, G['negro'], r, b1=.4, cx=20, cy=50); [camara(G, r, 20, y, -5.8) for y in (60, 40)]
    for y, h in ((22, 10), (36, 10)): losa('g_boton', 2.2, h, 1, 36.6, 37.6, al, r, b1=.3, cx=y, cy=0, eje='x') if 0 else losa('g_boton', h, 2.2, 1, 36.6, 37.7, al, r, b1=.3, cx=y, cy=0, eje='x')
GEN = [None]

# ---------- cámara y luces
def camara_foto(de, a, mm=85, f=5.6, foco=None):
    c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o; c.lens = mm; c.sensor_width = 36; c.sensor_fit = 'VERTICAL' if 0 else 'AUTO'; c.clip_start = .05; mira(o, de, a, foco); c.dof.use_dof = True; c.dof.aperture_fstop = f / 10; c.dof.aperture_blades = 9
    return o
def mira(o, de, a, foco=None): p = Vector(de) * K; q = Vector(a) * K; o.location = p; o.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler(); o.data.dof.focus_distance = ((Vector(foco) * K if foco else q) - p).length
def luz(n, de, a, w, h, W, col=(1, 1, 1)):
    l = bpy.data.lights.new(n, 'AREA'); l.shape = 'RECTANGLE'; l.size = w * K; l.size_y = h * K; l.energy = W; l.color = col; o = bpy.data.objects.new(n, l); bpy.context.collection.objects.link(o); o.location = Vector(de) * K; o.rotation_euler = (Vector(a) * K - o.location).to_track_quat('-Z', 'Y').to_euler(); return o
def mundo(f, exr=None, giro=0, color=(1, 1, 1)):
    w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links; b = N['Background']; b.inputs[1].default_value = f; b.inputs[0].default_value = (*color, 1)
    if exr: t = N.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(exr); m = N.new('ShaderNodeMapping'); c = N.new('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value[2] = giro; L.new(c.outputs['Generated'], m.inputs[0]); L.new(m.outputs[0], t.inputs[0]); L.new(t.outputs[0], b.inputs[0])
def ajusta(w, h, spp, sal=None):
    import addon_utils; addon_utils.enable('cycles'); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 8; c.transmission_bounces = 8; c.glossy_bounces = 5; c.diffuse_bounces = 3; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 96; s.render.use_persistent_data = True
    if sal: s.render.filepath = sal
