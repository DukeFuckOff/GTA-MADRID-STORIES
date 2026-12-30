# Más tomas, con el mismo uso que tomas.py: evolución (e_*), dominó (d_domino), ciudad (c_ciudad), Pal en 3D (w_pal), boceto a real (x_*) y temas (y_*).
from tomas import *; import tomas, random, numpy as np
def fuera_armpal():
    for o in list(O['raiz'].children_recursive): bpy.data.objects.remove(o)
def emi(n, img=None, col=(1, 1, 1), f=1.):  # pantalla o luz que no molesta al muestreo
    m = mat(n, (.004, .004, .005), .12, emi=img, fuerza=f); P = m.node_tree.nodes['Principled BSDF']; P.inputs['Emission Strength'].default_value = f
    if not img: P.inputs['Emission Color'].default_value = (*col, 1)
    m.cycles.emission_sampling = 'NONE' if f < 3 else 'AUTO'; return m
def dibuja(n, w, h, fn):
    f = D + '_' + n + '.png'
    if not os.path.exists(f): from PIL import ImageDraw; im = Image.new('RGB', (w, h)); fn(ImageDraw.Draw(im), im); im.save(f)
    return f
def letra_(t): from PIL import ImageFont; pant_g(); return ImageFont.truetype(D + '_letra.ttf', t)
def plano(n, w, h, y, m, pa=None, cx=0, cz=0): return malla(n, [(cx - w / 2, y, cz - h / 2), (cx + w / 2, y, cz - h / 2), (cx + w / 2, y, cz + h / 2), (cx - w / 2, y, cz + h / 2)], [(0, 1, 2, 3)], m, pa, 0, uv=lambda p: ((p[0] - cx) / w + .5, (p[2] - cz) / h + .5))
# ---- evolución: móviles inventados, de pie y mirando a -y. e_1995 … e_2020: entra girando, se deja ver y sale girando
LCD = ((96, 112, 60), (24, 30, 14))
def lcd(n, w, h, L, c=LCD):
    def f(d, im):
        d.rectangle((0, 0, w, h), fill=c[0])
        for t, s, x, y in L: d.text((x * w, y * h), t, font=letra_(s), fill=c[1], anchor='mm')
    return dibuja(n, w, h, f)
def teclas(r, m, mt, x0, dx, z0, dz, nx, nz, w, h, y, rad, alto=1.6):
    for i in range(nx):
        for j in range(nz): losa('tc', w, h, rad, y, y - alto, m, r, b1=.6, cx=x0 + i * dx, cy=z0 - j * dz, eje='y'); mt and losa('tn', w * .22, h * .3, .2, y - alto, y - alto - .06, mt, r, cx=x0 + i * dx, cy=z0 - j * dz, eje='y')
def m1995(r):
    c = mat('gris', (.055, .056, .06), .55, grano=.4, escala=90, bisel=.6); k = mat('tec', (.55, .55, .53), .5); t = mat('ti', (.03, .03, .03), .5)
    losa('cu', 58, 150, 7, 17, -17, c, r, b0=3, b1=4, cy=-8, eje='y'); disco('ant', 9, 66, 120, c, r, -19, 4, b1=3); losa('mb', 46, 30, 3, -16, -17.6, mat('mb', (.012, .012, .014), .2), r, cy=44, eje='y'); plano('pa', 38, 19, -17.75, emi('lcd', lcd('l95', 380, 190, [('10:42', 110, .5, .55)]), f=.55), r, cz=44)
    teclas(r, k, t, -15, 15, 14, 12, 3, 4, 11, 7.5, -16.6, 2); teclas(r, mat('ver', (.05, .32, .10), .5), None, -15, 30, 25, 0, 1, 1, 11, 6, -16.6, 2); teclas(r, mat('roj', (.5, .03, .03), .5), None, 15, 30, 25, 0, 1, 1, 11, 6, -16.6, 2)
    [losa('rj', 14, 1.4, .6, -16.8, -17.3, t, r, cy=59 + 2.6 * i, eje='y') for i in range(3)]; [disco('mi', 1.4, -16.8, -17.3, t, r, -4 + 4 * i, -72, 'y') for i in range(3)]
def m2000(r):
    a = mat('az', (.02, .07, .22), .32, capa=.6, bisel=.5); p = mat('pl', (.52, .54, .57), .35, .7); k = mat('tec', (.75, .77, .78), .4); t = mat('ti', (.05, .06, .1), .5)
    losa('cu', 48, 116, 19, 10, -10, a, r, b0=5, b1=6, eje='y'); losa('ma', 38, 38, 9, -8.8, -10.6, p, r, b1=.6, cy=27, eje='y'); plano('pa', 29, 23, -10.7, emi('lcd', lcd('l00', 348, 276, [('10:42', 104, .5, .42), ('Menu', 52, .5, .82)]), f=.6), r, cz=26)
    losa('ok', 13, 6, 3, -9, -11.4, k, r, b1=.8, cy=1, eje='y'); teclas(r, k, t, -13, 13, -10, 10, 3, 4, 10, 6.4, -9.2, 3)
def m2004(r):
    s = mat('pla', (.62, .64, .67), .25, .9, bisel=.4); k = mat('tec', (.80, .82, .85), .3, .5); t = mat('ti', (.05, .15, .4), .5); n = mat('ne', (.012, .012, .015), .12)
    losa('ba', 50, 84, 8, 6, -4, s, r, b0=2, b1=1.4, cy=-44, eje='y'); teclas(r, k, t, -14.5, 14.5, -38, 11, 3, 4, 12.5, 8, -3.6, 1.6, 1.); losa('nav', 17, 17, 8.4, -3.6, -5, k, r, b1=.5, cy=-19, eje='y'); disco('nav2', 7, -4.6, -5.4, s, r, 0, -19, 'y')
    q = bpy.data.objects.new('ta', None); bpy.context.collection.objects.link(q); q.parent = r; q.rotation_euler = (-.28, 0, 0); disco('bi', 9, -24, 24, s, r, 1, 0, 'x', b0=.6, b1=.6)
    losa('tp', 50, 84, 8, 6, -3, s, q, b0=2, b1=1, cy=46, eje='y'); losa('tn', 43, 62, 3, -2.8, -3.3, n, q, cy=46, eje='y')
    def f(d, im):
        for y in range(480): d.line((0, y, 360, y), fill=(20 + y // 6, 90 + y // 8, 190 - y // 9))
        d.ellipse((230, 40, 320, 130), fill=(255, 226, 120)); d.polygon([(0, 480), (0, 330), (120, 250), (250, 350), (360, 290), (360, 480)], fill=(30, 120, 60)); d.text((180, 200), '10:42', font=letra_(100), fill='white', anchor='mm')
    plano('pa', 35, 47, -3.4, emi('pc', dibuja('l04', 360, 480, f), f=1.1), q, cz=46); [losa('au', 9, .9, .4, -3, -3.5, n, q, cy=81 + 1.7 * i, eje='y') for i in range(2)]
def m2007(r):
    c = mat('ng', (.014, .014, .016), .25, capa=.5, bisel=.4); p = mat('cr', (.6, .6, .63), .16, 1); k = mat('tec', (.05, .052, .058), .3, capa=.4); t = mat('ti', (.7, .7, .72), .5)
    losa('cu', 64, 114, 12, 7, -7, c, r, b0=3, b1=3, eje='y'); losa('ar', 66, 116, 13, 1.6, -1.6, p, r, b0=.6, b1=.6, eje='y'); teclas(r, k, t, -26.1, 5.8, -13, 9.5, 10, 4, 5.3, 7.4, -6.6, 1.2, 1.1); disco('bo', 8, -6.8, -9, mat('bola', (.7, .72, .76), .1, 1), r, 0, -1, 'y', b1=1.5); [losa('tx', 11, 5, 1.6, -6.7, -7.8, k, r, b1=.3, cx=x, cy=-1, eje='y') for x in (-23, -11, 11, 23)]
    def f(d, im):
        for y in range(380): d.line((0, y, 500, y), fill=(16, 26 + y // 12, 60 + y // 6))
        d.text((250, 110), '10:42', font=letra_(110), fill='white', anchor='mm'); [d.rounded_rectangle((30 + 92 * i, 250, 102 + 92 * i, 322), 14, fill=q) for i, q in enumerate(((235, 180, 60), (90, 190, 240), (240, 100, 90), (120, 210, 120), (200, 200, 220)))]
    plano('pa', 53, 40, -7.15, emi('pc', dibuja('l07', 500, 380, f), f=1.1), r, cz=30)
def m2012(r):
    c = mat('bl', (.80, .80, .80), .22, capa=.6, bisel=.3); losa('cu', 68, 132, 9, 4.5, -4.5, c, r, b0=1.8, b1=1, eje='y'); losa('ar', 69, 133, 9.4, 1.8, -1.8, mat('cr', (.6, .6, .63), .16, 1), r, b0=.4, b1=.4, eje='y'); [losa('bt', w, 2, .9, -4.4, -4.62, mat('bt%d' % x, (.35, .35, .37), .5), r, cx=x, cy=-59, eje='y') for x, w in ((-20, 7), (0, 9), (20, 7))]; losa('au', 13, 1.6, .7, -4.4, -4.6, mat('ne', (.03, .03, .03), .5), r, cy=59, eje='y')
    def f(d, im):
        for y in range(1060): d.line((0, y, 600, y), fill=(30 + y // 14, 120 - y // 16, 150 + y // 16))
        d.text((300, 190), '10:42', font=letra_(170), fill='white', anchor='mm')
        for i in range(16): x, y = 40 + i % 4 * 136, 430 + i // 4 * 150; d.rounded_rectangle((x, y, x + 108, y + 108), 20, fill=[(240, 90, 80), (250, 190, 70), (90, 200, 130), (80, 160, 240), (230, 230, 235), (170, 110, 230)][(i * 5 + i // 4) % 6])
    plano('pa', 60, 106, -4.62, emi('pc', dibuja('l12', 600, 1060, f), f=1.1), r)
def evo(fn):
    def lz(): fuera_armpal(); fn(O['raiz']); oscuro(1.25)
    return lz
def e2020(r): armpal.GEN[0] = pant_g(); armpal.generico(); q = [o for o in r.children]; e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); [setattr(o, 'parent', e) for o in q]; e.rotation_euler = (PI / 2, 0, 0); e.parent = r
def t_evo(u, i): s = 2 * i / 29 - 1; O['raiz'].rotation_euler = (-.10, 0, .05 + .30 * s + 1.75 * s ** 5); return (0, -470, 60), (0, 0, 0), None
for a, f in (('1995', m1995), ('2000', m2000), ('2004', m2004), ('2007', m2007), ('2012', m2012), ('2020', e2020)): TOMAS['e_' + a] = (30, evo(f), 'cosmos', 62, 14, t_evo)
# ---- dominó: 22 móviles en fila contra el Armpal. Cada uno se apoya en el siguiente; el ángulo sale de la geometría, no hay simulación
DN, DS, DH, DW = 22, 42., 146., 8.; DT = 4.6; D0 = 14  # fotogramas entre fichas, y en qué fotograma cae la primera
XA = -78 - 40.  # base de la última ficha
def tope(phi): return phi + math.asin(max(-1, min(1, (DS * math.cos(phi) - DW) / DH)))
def angulos(i):
    t = (i - D0) / DT; A = [0.] * DN; ul = math.atan2(40. - 0, 100.)
    if t <= 0: return A
    n = min(DN - 1, int(t)); v = t - n; mx = tope(0) if n < DN - 1 else ul; A[n] = mx * (min(1, v) ** 1.7)
    if n == DN - 1 and v > 1: A[n] = ul - .10 * abs(math.sin((v - 1) * 1.7)) * math.exp(-(v - 1) * .8)
    for k in range(n - 1, -1, -1): A[k] = tope(A[k + 1])
    return A
def domino():
    mundo(.35, color=(.8, .85, 1)); luz('techo', (-500, 60, 700), (-400, 0, 0), 1600, 300, 200000); luz('frente', (-300, -700, 260), (-350, 0, 0), 1300, 160, 60000, (.9, .92, 1)); luz('fondo', (-300, 700, 200), (-350, 0, 0), 1400, 200, 90000, (.7, .6, 1))
    m = mat('suelo', (.045, .03, .10), .36); pf = [(-1500, -83), (900, -83)] + [(900 + 500 * math.sin(a * PI / 32), -83 + 500 * (1 - math.cos(a * PI / 32))) for a in range(1, 17)] + [(1400, 3000)]; malla('ciclo', [(x, y, z) for y, z in pf for x in (-4000, 4000)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(pf) - 1)], m, None, 60)
    C = [(.55, .56, .6), (.03, .03, .035), (.45, .02, .03), (.03, .12, .42), (.62, .45, .26), (.05, .30, .24)]; M = [mat('d%d' % k, c, .28, .85, bisel=.2) for k, c in enumerate(C)]; ne = mat('dn', (.006, .006, .008), .06); pa = emi('dp', pant_g(), f=1.2); ba = mat('db', (.02, .02, .024), .2); O['do'] = []
    for k in range(DN):
        e = bpy.data.objects.new('dom', None); bpy.context.collection.objects.link(e); e.location = Vector((XA - (DN - 1 - k) * DS, 0, -83)) * K; O['do'].append(e)
        losa('dc', 70, DH, 9, -DW, 0, M[k % 6], e, b0=1, b1=1, cy=DH / 2, eje='x'); losa('dg', 66, DH - 4, 7.4, -.1, .12, ne, e, cy=DH / 2, eje='x')
        malla('ds', [(.16, -31.5, 4), (.16, 31.5, 4), (.16, 31.5, DH - 4), (.16, -31.5, DH - 4)], [(0, 1, 2, 3)], pa, e, 0, uv=lambda p: ((p[1] + 31.5) / 63, (p[2] - 4) / (DH - 8))); losa('dk', 22, 24, 6, -DW, -DW - 1.6, ba, e, b1=.4, cx=16, cy=DH - 20, eje='x')
        [disco('dl', 8, -DW - 1.4, -DW - 2.2, ne, e, 21 - 10 * j, DH - 14 - 10 * j, 'x') for j in (0, 1)]
def t_domino(u, i):
    for e, a in zip(O['do'], angulos(i)): e.rotation_euler = (0, a, 0)
    gol = D0 + DT * (DN - .02); q = (i - gol) / 30; O['raiz'].rotation_euler = (0, .035 * math.sin(q * 26) * math.exp(-q * 5) if q > 0 else 0, 0); o = sal((q - .7) / .9); brillo(1.35 * ent((q - .8) * 3), 1.1); x = XA - (DN - 1) * DS + DS * max(0, (i - D0) / DT); x = min(x, -40)
    s = ent((i - gol + 26) / 60); x = mez(x, 6, s); d = mez((250, -520, 190), (60, -560, 130), s); return (x + d[0], d[1], -83 + d[2] + 20), (x + 30 * (1 - s), 0, -83 + mez(52, 74, s)), 142 * o
TOMAS['d_domino'] = (240, domino, 'cosmos', 48, 26, t_domino)
# ---- el Armpal, del tamaño de un barrio: 1 mm son unos 2 metros
def ventanas(d, im):
    R = random.Random(3)
    for y in range(64):
        for x in range(32):
            c = R.random(); v = R.uniform(.35, 1); q = (0, 0, 0) if c < .52 else tuple(int(k * v) for k in ((255, 205, 130) if c < .86 else (190, 215, 255) if c < .97 else (255, 120, 190))); d.rectangle((x * 16 + 3, y * 16 + 3, x * 16 + 12, y * 16 + 11), fill=q)
def ciudad():
    R = random.Random(11); mundo(.10, color=(.20, .24, .62)); luz('luna', (-700, 500, 900), (0, 0, 0), 500, 500, 120000, (.45, .55, 1)); luz('fre', (-300, -900, 300), (0, 0, 0), 700, 200, 50000, (.8, .7, 1)); w = dibuja('vent', 512, 1024, ventanas)
    M = [];
    for k, c in enumerate(((.05, .05, .065), (.07, .06, .06), (.035, .045, .07))): m = mat('edi%d' % k, c, .45, emi=w, fuerza=1.5); m.cycles.emission_sampling = 'NONE'; M.append(m)
    te = mat('azotea', (.03, .03, .036), .8); ne = [emi('ne%d' % k, None, c, 6) for k, c in enumerate(((1, .08, .4), (.1, .6, 1), (.6, .15, 1), (1, .5, .1)))]
    s = mat('calle', (.012, .012, .016), .13, manchas=.25); bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -8.32)); p = bpy.context.object; p.scale = (700, 700, 1); p.data.materials.append(s)
    v, f, U, mi = [], [], [], []
    def caja(x, y, a, b, h, m):
        n = len(v); z = -83.2; v.extend([(x - a / 2, y - b / 2, z), (x + a / 2, y - b / 2, z), (x + a / 2, y + b / 2, z), (x - a / 2, y + b / 2, z), (x - a / 2, y - b / 2, z + h), (x + a / 2, y - b / 2, z + h), (x + a / 2, y + b / 2, z + h), (x - a / 2, y + b / 2, z + h)]); u0, v0 = R.randrange(32) / 32, R.randrange(64) / 64
        for (i, j), l in zip(((0, 1), (1, 2), (2, 3), (3, 0)), (a, b, a, b)): q = max(1, round(l / 1.35)) / 32; g = max(1, round(h / 1.35)) / 64; f.append((n + i, n + j, n + 4 + j, n + 4 + i)); U.extend([(u0, v0), (u0 + q, v0), (u0 + q, v0 + g), (u0, v0 + g)]); mi.append(m)
        f.append((n + 4, n + 5, n + 6, n + 7)); U.extend([(0, 0)] * 4); mi.append(3)
    P = 25
    for ix in range(-20, 21):
        for iy in range(-24, 26):
            x, y = ix * P, iy * P
            if abs(x) < 95 and -62 < y < 66: continue
            if ix == 0 and y < 0: continue  # la avenida por la que se llega
            fr = y < 0; h0 = 26 if fr else 44; n = R.choice((1, 1, 2, 4))
            for (ox, oy, t) in {1: [(0, 0, 19)], 2: [(-5, 0, 9), (5, 0, 9)], 4: [(-5, -5, 9), (5, -5, 9), (-5, 5, 9), (5, 5, 9)]}[n]:
                h = R.uniform(.35, 1.25) ** 1.4 * h0 + 5; h = min(h, 34 if fr and abs(x) < 130 else 90); b = 19 if n == 2 else t; k = R.randrange(3); caja(x + ox, y + oy, t, b, h, k); h > 20 and R.random() < .5 and caja(x + ox, y + oy, t * .6, b * .6, h + R.uniform(3, 9), k)
                if R.random() < .10: q = losa('neo', t * .5, 1.2, .5, 0, .5, R.choice(ne), None, eje='y'); q.location = Vector((x + ox, y + oy - b / 2 - .6, -83 + h * R.uniform(.5, .95))) * K
    me = bpy.data.meshes.new('ciudad'); me.from_pydata([Vector(p) * K for p in v], [], f); l = me.uv_layers.new(name='UVMap'); [setattr(l.data[i], 'uv', q) for i, q in enumerate(U)]; [me.materials.append(m) for m in (*M, te)]; [setattr(p, 'material_index', m) for p, m in zip(me.polygons, mi)]; o = bpy.data.objects.new('ciudad', me); bpy.context.collection.objects.link(o)
    O['co'] = []  # coches: dos hileras en la avenida y en las calles que cruzan
    lb, lr = emi('faro', None, (1, .93, .8), 14), emi('piloto', None, (1, .03, .02), 9)
    def coche(eje, c, s, m): q = losa('co', 1.5, .55, .2, 0, .5, m, None); O['co'].append((q, eje, c, s, R.uniform(0, 600))); return q
    for k in range(46): coche('y', 1.5 if k % 2 else -1.5, 1 if k % 2 else -1, lr if k % 2 else lb)
    for iy in (-12, -9, -6, -4, -3, 3, 5): [coche('x', (iy + .5) * P + (1.5 if k % 2 else -1.5), 1 if k % 2 else -1, lr if k % 2 else lb) for k in range(16)]
def t_ciudad(u, i):
    for q, e, c, s, o in O['co']: p = (o + s * i * 1.1) % 600 - 520; q.location = Vector((c, p if p < -66 and p > O.get('cy', -999) + 14 else -900, -82.6) if e == 'y' else (p + 220, c, -82.6)) * K
    v = ent(u * 1.05); y = -520 + 215 * v; O['cy'] = y - 30; z = -77 + 6 * u + 118 * ent((u - .22) / .6); brillo(1.7, 1); return (14 * math.sin(u * 2.4) * ent(u * 2), y - 30, z), (0, mez(-200, 0, ent(u / .6)), mez(-66, -26, ent((u - .1) / .6))), mez(0, 122, ent((u - .30) / .28))
TOMAS['c_ciudad'] = (240, ciudad, 'cosmos', 34, 200, t_ciudad)
# ---- Pal, fuera de la pantalla: una bola algo cuadrada con dos ojos. 15 fotogramas por golpe
def pal3():
    oscuro(1.15); r = O['pal'] = bpy.data.objects.new('pal', None); bpy.context.collection.objects.link(r); r.rotation_mode = 'XYZ'; e_ = .82; v, f = [], []; n, m = 36, 72; sp = lambda c, k: math.copysign(abs(c) ** k, c); A, B_, C_ = 15.5, 13.5, 13.6
    for i in range(1, n):
        for j in range(m): a, b = -PI / 2 + PI * i / n, 2 * PI * j / m; v.append((A * sp(math.cos(a), e_) * sp(math.cos(b), e_), B_ * sp(math.cos(a), e_) * sp(math.sin(b), e_), C_ * sp(math.sin(a), e_) + C_))
    v += [(0, 0, 0), (0, 0, 2 * C_)]; q = lambda i, j: i * m + j % m
    for i in range(n - 2): f += [(q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j)) for j in range(m)]
    f += [(len(v) - 2, q(0, j + 1), q(0, j)) for j in range(m)] + [(len(v) - 1, q(n - 2, j), q(n - 2, j + 1)) for j in range(m)]
    pi_ = mat('piel', (.42, .13, .84), .3, capa=.5); P = pi_.node_tree.nodes['Principled BSDF']; P.inputs['Subsurface Weight'].default_value = .35; P.inputs['Subsurface Radius'].default_value = (.6, .3, .8); P.inputs['Subsurface Scale'].default_value = .4; P.inputs['Emission Color'].default_value = (.62, .30, 1, 1); P.inputs['Emission Strength'].default_value = .16
    malla('pal_c', v, f, pi_, r, 80); ng = mat('pupila', (.004, .003, .008), .05, capa=1); bl = emi('brillo_o', None, (1, 1, 1), 1.6); ir = emi('iris', None, (.55, .25, 1), .55); O['ojos'] = []
    for s in (-1, 1):
        o = bpy.data.objects.new('ojo', None); bpy.context.collection.objects.link(o); o.parent = r; o.location = Vector((s * 5.6, -12.6, 14.6)) * K; o.rotation_euler = (-.06, 0, s * .20); O['ojos'].append(o)
        for d, w, h, x, z, y, g in ((ng, 5.6, 10.4, 0, 0, 0, 1.5), (ir, 4.0, 3.6, 0, -2.9, -.85, .55), (bl, 2.5, 3.5, -.3, 2.5, -1.05, .6)):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=40, ring_count=20); k = bpy.context.object; k.scale = Vector((w / 2, g, h / 2)) * K; k.location = Vector((x, y, z)) * K; k.parent = o; k.data.materials.append(d); k.data.shade_smooth()
def t_pal(u, i):
    b = i / 15; r = O['pal']; ap = 128; brillo(1.35, 1.1); W_ = lambda a, c: ent((b - a) / (c - a)); pos = Vector((40, 40, 30)); esc = 0.; sq = 1.; gi = 0.; ca = 0.; CE = (-35, -286, 121 + 2.2 * math.sin(b * 2.1))
    S = [(1., 1.9, (44, 47, 24), (22, 2, .4), 34), (3.6, 4.2, (22, 2, .4), (-6, -6, .4), 22), (4.6, 5.2, (-6, -6, .4), (-34, -19, .4), 22), (8.6, 9.5, (-34, -19, .4), CE, 40), (12.6, 13.5, CE, (10, 0, .4), 40), (14.2, 15., (10, 0, .4), (44, 47, 24), 30)]
    if b >= 1.: esc = min(1, .25 + (b - 1) / .45)
    for a, c, p, q, h in S:
        if b >= a: v = min(1, (b - a) / (c - a)); pos = Vector(p).lerp(Vector(q), v) + Vector((0, 0, h * 4 * v * (1 - v))); t = (b - c) / .5; sq = 1 + .22 * math.sin(PI * v) if v < 1 else 1 - .30 * math.exp(-t * 3.2) * math.cos(t * 9)
        elif 0 < a - b < .22 and b > 1: sq = 1 - .26 * (1 - (a - b) / .22)
    if b > 14.75: esc = max(0, 1 - (b - 14.75) / .3)
    cerca = W_(8.7, 9.4) * (1 - W_(12.6, 13.2)); gi = .55 * (W_(2.4, 2.7) - W_(2.9, 3.2)) - .6 * (W_(2.9, 3.2) - W_(3.4, 3.7)) + .15; gi *= 1 - cerca; ca = .5 * (W_(5.7, 6.) - W_(7., 7.4)) + (.16 * math.sin((b - 10) * 2.4) if 10 < b < 12.4 else 0); z = 1 / math.sqrt(sq); r.location = pos * K; r.scale = (esc * z, esc * z, esc * sq); r.rotation_euler = (ca if b < 9 else -.44 * cerca, ca if b > 9 else 0, gi)
    bl = min([abs(b - q) for q in (2.2, 3.45, 6.4, 7.7, 7.95, 10.2, 11.4, 11.65, 13.9)]); pa = max(.08, min(1, bl / .09)); su = 1 + .22 * (W_(5.8, 6.0) - W_(7, 7.3))
    for o in O['ojos']: o.scale = (su, 1, pa * su)
    a = -.30 + .02 * b; d = mez(430, 400, W_(4, 6)); q = mez((6, 8, -8), (-12, -4, 2), W_(4, 6)); O['foco'] = tuple(Vector(q).lerp(pos + Vector((0, -12, 14)), W_(8.6, 9.3) * (1 - W_(12.7, 13.4)))); return (q[0] + d * math.sin(a), q[1] - d * math.cos(a), 190), q, ap
TOMAS['w_pal'] = (270, pal3, 'cosmos', 52, 11, t_pal)
# ---- del boceto a lo real: la misma cámara en las dos; las líneas del plano las saca el montaje de aquí
def t_x(u, i): a = -.75 + 1.25 * u; brillo(1.35 * ent((u - .74) * 14), 1.1); return (510 * math.sin(a), -510 * math.cos(a), 235 - 60 * u), (0, 8, -14), 114
def barro(): claro(); bpy.context.view_layer.material_override = mat('barro', (.60, .57, .54), .75)
for n, lz in (('x_barro', barro), ('x_real', claro)): TOMAS[n] = (150, lz, 'cosmos', 50, 14, t_x)
# ---- temas
TEMAS = 'cosmos solar aurora neon abismo onix bunker orbita clasico alba nubes liquido cristal armpal'.split(); LUCES = {'alba', 'nubes', 'liquido', 'armpal', 'cristal', 'clasico'}
for t in TEMAS: TOMAS['y_' + t] = (1, claro_k if t in LUCES else oscuro, t, 50, 12, lambda u, i, t=t: (brillo(.62 if t in ('nubes', 'liquido', 'cristal', 'armpal') else 1.35, 1), ((-130, -430, 235), (0, 10, -16), 112))[1])
# ---- lluvia de bolas: física de Bullet, calculada una vez y guardada en _bolas.npz. La gravedad es de juguete para que se vea
NB, AB = 280, 126  # cuántas, y fotograma en el que se abre
def ab_bolas(i): t = (i - AB) / 8; return 0 if t <= 0 else 104 * (1 - (1 - min(1, t)) ** 2) + 5 * math.sin((t - 1) * 1.6) * math.exp(-(t - 1) * .9) * (t > 1)
def fisica():
    f = D + '_bolas.npz'
    if os.path.exists(f): return np.load(f)['p']
    s = bpy.context.scene; bpy.ops.rigidbody.world_add(); w = s.rigidbody_world; s.gravity = (0, 0, -150); s.render.fps = 30; w.substeps_per_frame = 24; w.solver_iterations = 30; w.point_cache.frame_start = 1; w.point_cache.frame_end = 400; R = random.Random(8); T = []
    def cuerpo(o, tipo, forma, cin=False): bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type=tipo); b = o.rigid_body; b.collision_shape = forma; b.friction = .7; b.restitution = .35; b.kinematic = cin; b.use_margin = True; b.collision_margin = .02; T.append(o); return b
    def caja(c, d): bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(c) * K); o = bpy.context.object; o.scale = Vector(d) * K; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return o
    for c, d in (((0, 0, -123), (4000, 4000, 80)), ((0, 1, -4.6), (156, 70, 9.4)), ((0, 0, -28), (128, 60, 36)), ((-34, 0, -52), (44, 78, 62)), ((34, 0, -52), (44, 78, 62)), ((0, 560, 0), (4000, 80, 3000))): cuerpo(caja(c, d), 'PASSIVE', 'BOX')
    t = caja((0, 0, 0), (156, 70, 9.4)); me = t.data; [setattr(v, 'co', v.co + Vector((0, 36, -4.7)) * K) for v in me.vertices]; t.rotation_mode = 'XYZ'; t.location = Vector((0, 35.1, .25)) * K; cuerpo(t, 'PASSIVE', 'CONVEX_HULL', True)
    for i in range(0, 260): t.rotation_euler = (PI + 0 - math.radians(ab_bolas(i)), 0, 0); t.keyframe_insert('rotation_euler', frame=i + 41)
    B = []
    for k in range(NB):
        r = R.choice((6.5, 8, 9.5)); su_ = int(8 + 112 * k / NB) if k < NB - 60 else int(118 + 34 * (k - NB + 60) / 60); fin_ = k >= NB - 60; bpy.ops.mesh.primitive_uv_sphere_add(radius=r * K, segments=12, ring_count=8, location=Vector((R.uniform(-66, 66) if fin_ else R.uniform(-150, 150), R.uniform(-22, 24) if fin_ else R.uniform(-150, 90), 330 + R.uniform(0, 60))) * K); o = bpy.context.object; b = cuerpo(o, 'ACTIVE', 'SPHERE'); b.mass = .1; b.friction = .6; b.restitution = .12 if fin_ else .3; b.linear_damping = .10; b.angular_damping = .88; b.friction = .9; b.kinematic = True; b.keyframe_insert('kinematic', frame=su_); b.kinematic = False; b.keyframe_insert('kinematic', frame=su_ + 1); o['r'] = r; B.append(o)
    P = np.zeros((240, NB, 4), np.float32); dg = None
    for i in range(1, 281):
        s.frame_set(i)
        if i > 40: dg = bpy.context.evaluated_depsgraph_get(); P[i - 41] = [(*(o.evaluated_get(dg).matrix_world.translation / K), o['r']) for o in B]
    [bpy.data.objects.remove(o) for o in (*T,)]; bpy.ops.rigidbody.world_remove(); np.savez_compressed(f, p=P); return P
def bolas():
    P = O['bo'] = fisica(); mundo(.55, color=(.95, .96, 1)); luz('techo', (-60, 0, 700), (0, 0, 0), 900, 600, 130000); luz('izq', (-600, -300, 260), (0, 0, 0), 200, 500, 45000, (.86, .9, 1)); luz('dcha', (600, -160, 200), (0, 0, 0), 200, 500, 42000, (1, .9, .86))
    m = mat('suelo', (.62, .60, .72), .5); pf = [(-1500, -83.1), (420, -83.1)] + [(420 + 400 * math.sin(a * PI / 32), -83.1 + 400 * (1 - math.cos(a * PI / 32))) for a in range(1, 17)] + [(820, 3000)]; malla('ciclo', [(x, y, z) for y, z in pf for x in (-4000, 4000)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(pf) - 1)], m, None, 60)
    M = [mat('b%d' % k, c, .22, capa=.8) for k, c in enumerate(((.42, .13, .84), (.02, .26, .85), (.95, .55, .03), (.90, .06, .20), (.03, .55, .40), (.85, .85, .88)))]; O['bb'] = []
    for k in range(NB):
        if k < 6: bpy.ops.mesh.primitive_uv_sphere_add(radius=K, segments=40, ring_count=24); o = bpy.context.object; o.data.materials.append(M[k]); o.data.shade_smooth()
        else: o = bpy.data.objects.new('b', O['bb'][k % 6].data); bpy.context.collection.objects.link(o)
        O['bb'].append(o)
def t_bolas(u, i):
    for o, p in zip(O['bb'], O['bo'][i]): o.location = Vector(p[:3]) * K; o.scale = (p[3],) * 3
    brillo(1.45 * ent((i - AB - 3) / 8), 1.2); a = -.34 + .55 * u; s = ent((i - AB) / 30); d = 640 - 60 * s; return (d * math.sin(a), -d * math.cos(a), mez(200, 170, s)), (0, 0, mez(-10, 8, s)), ab_bolas(i)
TOMAS['r_bolas'] = (240, bolas, 'cosmos', 46, 22, t_bolas)
# ---- Pal y la tapa: 15 fotogramas por golpe
def ab_tapa(b):
    P = [(0, 118), (3.6, 118), (4.1, 112), (4.6, 118), (5.1, 110), (5.5, 116), (6.3, 7), (6.45, 13), (6.6, 7), (8.6, 7), (9.6, 122), (99, 122)]
    for (a, x), (c, y) in zip(P, P[1:]):
        if b <= c: u = (b - a) / (c - a); return mez(x, y, u ** 2 if y == 7 else ent(u))
def t_tapa(u, i):
    b = i / 15; ap = ab_tapa(b); r = O['pal']; brillo(1.35, 1.1); W_ = lambda a, c: ent((b - a) / (c - a)); py = -12; mx = .92 * (35.1 - py) * math.tan(math.radians(min(ap, 80))) / 27.2; e = min(1, mx); plano_ = 6.2 < b < 11.5
    if plano_ and b > 6.4: e = min(e, .15)
    sa = 0
    if b >= 11.5: t = (b - 11.5) / .6; e = 1 + .5 * math.exp(-t * 1.6) * math.cos(t * 7); sa = 30 * max(0, 4 * t * (1 - t)) if t < 1 else 0
    if b < 3: s = b % 1; sa = 11 * 4 * s * (1 - s) if s < .62 else 0; e = 1 + .10 * math.sin(s * 2 * PI)
    z = min(2.1, 1 / math.sqrt(max(e, .05))); gi = .5 * (W_(3.2, 3.5) - W_(4.0, 4.3)) - .5 * (W_(4.3, 4.6) - W_(5.0, 5.2)); r.location = Vector((0, py, .4 + sa)) * K; r.scale = (z, z, e); r.rotation_euler = (0, .10 * math.sin(b * 6) * (b < 3), gi)
    bl = min([abs(b - q) for q in (1.4, 3.1, 4.3, 10.2, 10.5, 13.2, 14.9)]); pa = max(.08, min(1, bl / .09)); su = 1 + .25 * (W_(5.2, 5.4) if b < 6.5 else 0); acostado = plano_ and b > 6.5
    for s, o in zip((-1, 1), O['ojos']):
        if acostado: o.location = Vector((s * 5.0, 1.5, 28.4)) * K; o.rotation_euler = (-PI / 2, 0, 0); o.scale = (.55, .02 / .15, .55 * pa)
        else: o.location = Vector((s * 5.6, -12.6, 14.6)) * K; o.rotation_euler = (-.06, 0, s * .20); o.scale = (su, 1, pa * su)
    s = W_(8.8, 9.8) * (1 - W_(11.4, 12)); a = -.28 + .035 * b; return (mez(420, 330, s) * math.sin(a), -mez(420, 330, s) * math.cos(a), mez(165, 300, s)), (0, 0, mez(4, -6, s)), ap
TOMAS['w_tapa'] = (240, pal3, 'cosmos', 52, 11, t_tapa)
# ---- de qué lo hacemos: siete materiales, 30 fotogramas cada uno
def vetas(n, tipo, cols, esc, dist=0., det=4, r=.3, m=0., capa=0., emi=0., relieve=0., eje='X', pos=None, sub=0.):
    M = mat(n, cols[0], r, m, capa=capa); N, L = M.node_tree.nodes, M.node_tree.links; P = N['Principled BSDF']; co = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(co.outputs['Object'], mp.inputs[0]); mp.inputs['Scale'].default_value = esc
    if tipo == 'onda': t = N.new('ShaderNodeTexWave'); t.bands_direction = eje; t.inputs['Scale'].default_value = 1; t.inputs['Distortion'].default_value = dist; t.inputs['Detail'].default_value = det; t.inputs['Detail Scale'].default_value = 1.4
    else: t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1; t.inputs['Detail'].default_value = det; t.inputs['Distortion'].default_value = dist
    L.new(mp.outputs[0], t.inputs['Vector']); sa = t.outputs[1] if tipo == 'onda' else t.outputs[0]; ra = N.new('ShaderNodeValToRGB'); e = ra.color_ramp.elements; pos = pos or [k / (len(cols) - 1) for k in range(len(cols))]
    while len(e) < len(cols): e.new(.5)
    for q, p, c in zip(e, pos, cols): q.position = p; q.color = (*c, 1)
    L.new(sa, ra.inputs[0]); L.new(ra.outputs[0], P.inputs['Base Color'])
    if emi: L.new(ra.outputs[0], P.inputs['Emission Color']); P.inputs['Emission Strength'].default_value = emi; M.cycles.emission_sampling = 'NONE'
    if relieve: b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = abs(relieve); b.inputs['Distance'].default_value = .03; b.invert = relieve < 0; L.new(sa, b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal'])
    if sub: P.inputs['Subsurface Weight'].default_value = sub; P.inputs['Subsurface Radius'].default_value = (.4, .7, .5); P.inputs['Subsurface Scale'].default_value = .5
    return M
def materiales_():
    claro_k(); G = O['G']; ne = (.012, .008, .006); cu = [vetas('cuero', 'ruido', [(.10, .045, .02), (.17, .08, .035)], (9, 9, 9), r=.55, relieve=.5)] * 2
    O['ms'] = [  # chapa, base y correa
        (mat('oro_', (1., .62, .20), .16, 1), mat('oro2', (.92, .52, .15), .30, 1), mat('co1', (.03, .012, .012), .5)),
        (vetas('nogal', 'onda', [(.10, .042, .016), (.21, .10, .042), (.30, .155, .07)], (.10, .55, .55), 7, 5, r=.38, capa=.35, relieve=.15, eje='Z'), vetas('haya', 'onda', [(.42, .24, .11), (.60, .39, .21)], (.10, .5, .5), 6, 5, r=.45, relieve=.12, eje='Z'), cu[0]),
        (vetas('marmol', 'ruido', [(.84, .84, .85), (.80, .80, .82), (.16, .17, .20), (.82, .82, .84), (.88, .88, .88)], (.32, .32, .32), 2.2, 8, r=.10, capa=.5, pos=(0, .455, .49, .53, 1)), vetas('marmol2', 'ruido', [(.012, .013, .016), (.02, .02, .025), (.75, .62, .38), (.02, .02, .025), (.012, .013, .016)], (.3, .3, .3), 2.5, 8, r=.10, capa=.5, pos=(0, .475, .495, .515, 1)), mat('co3', (.62, .60, .57), .55)),
        (vetas('lava', 'ruido', [(.01, .006, .005), (.03, .008, .004), (.9, .07, .004), (1., .30, .03), (.03, .008, .004), (.01, .006, .005)], (.55, .55, .55), 1.6, 5, r=.7, emi=2.2, relieve=-.5, pos=(0, .44, .485, .50, .55, 1)), vetas('lava2', 'ruido', [(.01, .006, .005), (.03, .008, .004), (.9, .07, .004), (1., .30, .03), (.03, .008, .004), (.01, .006, .005)], (.4, .4, .4), 1.6, 5, r=.7, emi=2.2, relieve=-.5, pos=(0, .44, .485, .50, .55, 1)), mat('co4', ne, .8)),
        (vetas('caramelo', 'onda', [(.92, .90, .88), (.92, .90, .88), (.80, .02, .06), (.80, .02, .06)], (.34, .34, .34), r=.12, capa=1, eje='DIAGONAL', pos=(0, .48, .52, 1)), vetas('chicle', 'onda', [(.95, .42, .60), (.95, .42, .60), (.95, .80, .86), (.95, .80, .86)], (.22, .22, .22), r=.15, capa=1, eje='DIAGONAL', pos=(0, .48, .52, 1), sub=.2), mat('co5', (.80, .02, .06), .3, capa=.6)),
        (vetas('jade', 'ruido', [(.02, .20, .10), (.06, .36, .20), (.30, .62, .42)], (.4, .4, .4), 1.2, 6, r=.12, capa=.6, sub=.3), vetas('jade2', 'ruido', [(.25, .52, .36), (.42, .68, .50), (.70, .84, .72)], (.35, .35, .35), 1.2, 6, r=.14, capa=.6, sub=.3), mat('co6', (.65, .42, .14), .25, 1)),
        (vetas('choco', 'onda', [(.085, .032, .014), (.10, .038, .017)], (.8, .8, .8), r=.30, capa=.3, relieve=.6, eje='X', sub=.1), vetas('choco2', 'onda', [(.80, .66, .46), (.84, .71, .52)], (.8, .8, .8), r=.32, capa=.3, relieve=.5, eje='X', sub=.1), mat('co7', (.13, .05, .022), .4))]
    q = {G['alu'].name: 0, G['alu2'].name: 0, G['blanco'].name: 1, G['goma'].name: 2}; O['sl'] = [(s, q[s.material.name]) for o in O['raiz'].children_recursive if o.type == 'MESH' for s in o.material_slots if s.material and s.material.name in q]
def t_mat(u, i):
    k = min(6, i // 30); v = (i % 30) / 29
    for s, q in O['sl']: s.material = O['ms'][k][q]
    a = (-1) ** k * (-.62 + .95 * sal(v * 1.3) + .12 * v); brillo(1.3, 1); return (470 * math.sin(a), -470 * math.cos(a), 235), (0, 8, -17), 112
TOMAS['n_mat'] = (210, materiales_, 'cosmos', 50, 14, t_mat)
# ---- Pal se multiplica: el doble en cada golpe, hasta 256
NP_ = 256
def fisica_pal():
    f = D + '_pales.npz'
    if os.path.exists(f): return np.load(f)['p']
    s = bpy.context.scene; bpy.ops.rigidbody.world_add(); w = s.rigidbody_world; s.gravity = (0, 0, -150); s.render.fps = 30; w.substeps_per_frame = 24; w.solver_iterations = 30; w.point_cache.frame_start = 1; w.point_cache.frame_end = 400; R = random.Random(5); T = []
    def cuerpo(o, tipo, forma): bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type=tipo); b = o.rigid_body; b.collision_shape = forma; b.friction = .8; b.restitution = .3; b.use_margin = True; b.collision_margin = .02; T.append(o); return b
    def caja(c, d, rx=0): bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(c) * K); o = bpy.context.object; o.scale = Vector(d) * K; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.rotation_euler = (rx, 0, 0); return o
    g = math.radians(76); n = Vector((0, math.cos(g), math.sin(g))); q = Vector((0, 35.1, .25)) + n * 36 + Vector((0, math.sin(g), -math.cos(g))) * 4.7
    for c, d, rx in (((0, 0, -123), (4000, 4000, 80), 0), ((0, 1, -4.6), (156, 70, 9.4), 0), ((0, 0, -28), (128, 60, 36), 0), ((-34, 0, -52), (44, 78, 62), 0), ((34, 0, -52), (44, 78, 62), 0), (tuple(q), (156, 72, 9.4), g), ((0, 560, 0), (4000, 80, 3000), 0)): cuerpo(caja(c, d, rx), 'PASSIVE', 'BOX')
    B = []; k = 0
    for t in range(9):  # tandas: 1, 1, 2, 4 … 128
        for j in range(1 if t == 0 else 2 ** (t - 1)):
            f0 = int(15 * (t + 1) + (13 * j / max(1, 2 ** (t - 1)) if t > 3 else 4 * (j % 3) if t else 0)); e = R.uniform(.50, .66) if t else .66; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); o = bpy.context.object; o.scale = Vector((15.2, 13.2, 13.4)) * K * e; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.rotation_mode = 'XYZ'
            b = cuerpo(o, 'ACTIVE', 'CONVEX_HULL'); b.mass = .1; b.linear_damping = .08; b.angular_damping = .5; x = 0 if t == 0 else R.uniform(-60, 60); z = R.uniform(20, 58); a = Vector((x, 26 + z * .25 - 12, z if t else 16)); v = Vector((x * .05 + R.uniform(-4, 4), -R.uniform(2.5, 9), R.uniform(3, 11))) if t else Vector((0, -.9, 2.6))
            for q_, p in ((1, a), (f0 + 40, a), (f0 + 42, a + v * 2)): o.location = p * K; o.keyframe_insert('location', frame=q_)
            o.rotation_euler = (0, 0, R.uniform(-.5, .5)) if t else (0, 0, 0); o.keyframe_insert('rotation_euler', frame=1); o.rotation_euler = (o.rotation_euler[0] - (.25 if t else 0), R.uniform(-.2, .2) if t else 0, o.rotation_euler[2]); o.keyframe_insert('rotation_euler', frame=f0 + 42)
            [setattr(p, 'interpolation', 'LINEAR') for l in o.animation_data.action.layers for st in l.strips for cb in st.channelbags for c in cb.fcurves for p in c.keyframe_points]
            b.kinematic = True; b.keyframe_insert('kinematic', frame=f0 + 41); b.kinematic = False; b.keyframe_insert('kinematic', frame=f0 + 42); [setattr(c, 'hide', 0) for c in ()]; o['e'] = e; o['f'] = f0; B.append(o)
    # mientras esperan, que no estorben a los que ya han salido
    for o in B: o.rigid_body.collision_collections[0] = True
    for o in B: f0 = o['f']; o.location = Vector((o.location.x / K, 0, -400 - 40 * (B.index(o) % 9))) * K; o.keyframe_insert('location', frame=1); o.keyframe_insert('location', frame=f0 + 39)
    P = np.zeros((240, len(B), 8), np.float32)
    for i in range(1, 281):
        s.frame_set(i)
        if i > 40:
            dg = bpy.context.evaluated_depsgraph_get()
            for k, o in enumerate(B): m = o.evaluated_get(dg).matrix_world; P[i - 41, k] = (*(m.translation / K), *m.to_quaternion(), o['e'] * min(1, max(0, (i - 40 - o['f']) / 4)))
    [bpy.data.objects.remove(o) for o in T]; bpy.ops.rigidbody.world_remove(); np.savez_compressed(f, p=P); return P
def pales():
    P = O['bo'] = fisica_pal(); pal3(); r = O['pal']; bpy.context.view_layer.update(); L = [o for o in r.children_recursive if o.type == 'MESH']; me = []; bpy.ops.object.select_all(action='DESELECT')
    for o in L: m = o.matrix_world.copy(); o.parent = None; o.matrix_world = Matrix.Translation(Vector((0, 0, -13.6)) * K) @ m; o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); b = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); O['bb'] = []
    for k in range(P.shape[1]): o = bpy.data.objects.new('p', b.data); bpy.context.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; O['bb'].append(o)
    bpy.data.objects.remove(b); m = mat('suelo', (.05, .03, .12), .3); pf = [(-1500, -83.1), (420, -83.1)] + [(420 + 400 * math.sin(a * PI / 32), -83.1 + 400 * (1 - math.cos(a * PI / 32))) for a in range(1, 17)] + [(820, 3000)]; malla('ciclo', [(x, y, z) for y, z in pf for x in (-4000, 4000)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(pf) - 1)], m, None, 60); luz('gen', (-100, -500, 700), (0, 0, -40), 900, 500, 90000, (.92, .88, 1)); luz('tras', (300, 500, 500), (0, 0, 0), 700, 400, 60000, (.7, .6, 1))
def t_pales(u, i):
    from mathutils import Euler, Quaternion
    for k, (o, p) in enumerate(zip(O['bb'], O['bo'][i])):
        o.location = Vector(p[:3]) * K; o.rotation_quaternion = p[3:7]; v = ent((i - 196 - (k * 7 % 11) * .5) / 9)
        if v > 0: o.rotation_quaternion = Quaternion(p[3:7]).slerp(Euler((-.32, 0, math.atan2(p[0] - 118, 640 + p[1]) * -1)).to_quaternion(), v); o.location.z += .9 * K * 8 * v * (1 - v)  # todos se giran a mirar
        o.scale = (max(1e-4, p[7]),) * 3; o.hide_render = bool(p[7] <= 0)
    brillo(1.4, 1.1); s = ent((i - 60) / 110); d = mez(430, 660, s); a = -.22 + .4 * u; return (d * math.sin(a), -d * math.cos(a), mez(170, 230, s)), (0, 0, mez(4, -14, s)), 104
TOMAS['r_pales'] = (240, pales, 'cosmos', 46, 22, t_pales)
# ---- Marte: medio enterrado en una duna, al atardecer. El cielo lo pone el montaje
def duna(x, y):
    n = lambda a, b: sum(math.sin(a * f + 1.7 * f + 2.1 * math.sin(b * f * .7)) / f for f in (1, 2.03, 3.9)); h = 26 * n(x / 330 + y / 900, y / 260) + 60 * math.exp(-((y - 620) / 260) ** 2) * (1 + .5 * math.sin(x / 210)); r = math.hypot(x, y - 5); k = math.exp(-(r / 150) ** 2); return (h - 45) * (1 - k) + k * (-30 + .10 * y - .10 * x) + 1.5 * math.sin((y + 14 * math.sin(x / 46)) / 6.5) * (1 - .6 * k)
def marte():
    mundo(.35, color=(1, .55, .36)); luz('sol', (760, 900, 330), (0, 0, -20), 130, 130, 520000, (1, .62, .34)); luz('rel', (-500, -600, 420), (0, 0, 0), 700, 500, 34000, (1, .70, .55)); R = random.Random(4)
    m = mat('arena', (.36, .115, .045), .92, grano=.5, escala=14); nx, ny = 300, 360; X = [math.copysign(abs(k / nx * 2 - 1) ** 1.7, k / nx * 2 - 1) * 1300 for k in range(nx + 1)]; Y = [-560 + 1900 * (k / ny) ** 1.25 for k in range(ny + 1)]; malla('dunas', [(x, y, duna(x, y)) for y in Y for x in X], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], m, None, 80)
    from mathutils import noise; ro = mat('roca', (.17, .06, .032), .9, grano=.6, escala=8); pi = []
    for k in range(4):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1); o = bpy.context.object; o.location.x = 999
        for v in o.data.vertices: v.co *= 1 + .55 * noise.noise(v.co * 1.3 + Vector((k * 9, 0, 0))) + .18 * noise.noise(v.co * 3.6)
        o.data.materials.append(ro); o.data.shade_smooth(); pi.append(o)
    for k in range(150):
        x, y = R.uniform(-700, 700), -330 + 1300 * R.random() ** 1.3
        if abs(x) < 125 and -200 < y < 110: continue
        if abs(x) < 60 and y < 0: continue
        o = bpy.data.objects.new('r', pi[k % 4].data); bpy.context.collection.objects.link(o); e = R.choice((3, 4, 6, 9, 16)) * (1 + (y > 250) * 1.6); o.scale = (e * K, e * K * R.uniform(.7, 1.1), e * K * R.uniform(.5, .8)); o.rotation_euler = (0, 0, R.uniform(0, 6)); o.location = Vector((x, y, duna(x, y) + e * .15)) * K
    O['raiz'].rotation_euler = (.05, -.10, .16)
def t_marte(u, i):
    v = ent(u * 1.1); brillo(1.5 * ent((i - 112) / 14) if i < 200 else 1.5, 1); a = -.50 + .62 * v; d = mez(560, 330, v); return (d * math.sin(a), -d * math.cos(a), mez(52, 128, v)), (0, 0, mez(26, 14, v)), 108 * ent((i - 88) / 34)
TOMAS['c_marte'] = (210, marte, 'cosmos', 40, 24, t_marte)
# ---- zoom infinito: de frente a la mitad de arriba, para que dentro quepa otra foto igual
def infinito(k):
    def lz():
        materiales_() if k else claro_k()
        for s, q in (O['sl'] if k else []): s.material = O['ms'][k - 1][q]
    return lz
def t_inf(u, i): g = math.radians(76); n = Vector((0, -math.sin(g), math.cos(g))); c = Vector((0, 35.1 + 35.5 * math.cos(g), .25 + 35.5 * math.sin(g))); brillo(1.2, 1); return tuple(c + n * 760), tuple(c), 104
for q, k in (('titanio', 0), ('negro', 0), ('rojo', 0), ('azul', 0), ('oro', 1), ('nogal', 2), ('caramelo', 5), ('jade', 6)): TOMAS['i_' + q] = (1, infinito(k), 'cosmos', 82, 40, t_inf)
# ---- Pal en Marte: gravedad de poca monta. 15 fotogramas por golpe
def marte2():
    global oscuro
    q = oscuro; oscuro = lambda *a: None; pal3(); oscuro = q; marte(); O['pal'].parent = O['raiz']
def t_marte2(u, i):
    b = i / 15; r = O['pal']; brillo(1.5, 1); W_ = lambda a, c: ent((b - a) / (c - a)); pos = Vector((-34, -8, .4)); sq = 1.; hu = lambda t: math.exp(-t * 3.2) * math.cos(t * 9)
    S = [(1., 2.1, (-34, -8, .4), (-12, -14, .4), 26), (2.4, 3.5, (-12, -14, .4), (8, -10, .4), 30), (4.6, 5.3, (8, -10, .4), (8, -10, 420), 0), (10.2, 10.75, (8, -10, 420), (8, -10, .4), 0), (12.6, 14.4, (8, -10, .4), (8, -10, .4), 78)]
    for a, c, p, q, h in S:
        if b >= a:
            v = min(1, (b - a) / (c - a)); pos = Vector(p).lerp(Vector(q), v ** (1.6 if a == 10.2 else 1)) + Vector((0, 0, h * 4 * v * (1 - v))); t = (b - c) / .5; k = .62 if a == 10.2 else .28
            sq = 1 + (.45 if h == 0 else .16) * math.sin(PI * min(1, v * 1.2) * .5) if v < 1 else 1 - k * hu(t) if a != 4.6 else 1
        elif 0 < a - b < (.8 if a == 4.6 else .25) and pos.z < 1: sq = 1 - (.42 if a == 4.6 else .24) * ent((1 - (a - b) / (.8 if a == 4.6 else .25)) * 1.3)
    sq = max(.34, sq); gi = -.5 * (W_(.1, .3) - W_(.5, .7)) + .1; ca = .10 * math.sin(b * 25) * (W_(4.0, 4.5) * (b < 4.6)); z = 1 / math.sqrt(sq); r.location = pos * K; r.scale = (z, z, sq); r.rotation_euler = (-.12 * (W_(3.6, 3.9) - W_(4.5, 4.6)), ca, gi)
    bl = min([abs(b - q) for q in (.8, 2.25, 3.7, 11.5, 11.75, 14.9)]); pa = max(.08, min(1, bl / .09)); su = 1 + .25 * (W_(11, 11.3) - W_(12, 12.3)) + .2 * (W_(3.7, 4) - W_(5, 5.2))
    for o in O['ojos']: o.scale = (su, 1, pa * su)
    a = -.02 + .012 * b; m = W_(4.8, 5.8) - W_(9.7, 10.5); d = 350; return (d * math.sin(a), -d * math.cos(a), 112 - 26 * m), (0, 0, 22 + 34 * m), 108
TOMAS['c_marte2'] = (240, marte2, 'cosmos', 38, 18, t_marte2)
# ---- un día entero: cámara quieta y el sol dando la vuelta detrás de una ventana. Hora = hora_(fotograma)
def hora_(i): return 7 + 17 * min(1, i / 205)
def dia():
    mundo(.3); fo = [(-2600, -83.1), (150, -83.1)] + [(150 + 90 * math.sin(a * PI / 32), -83.1 + 90 * (1 - math.cos(a * PI / 32))) for a in range(1, 17)] + [(240, 2600)]
    malla('pared', [(x, y, z) for y, z in fo for x in (-3000, 3000)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(fo) - 1)], mat('pared', (.62, .57, .52), .8, grano=.2, escala=30), None, 60)
    l = bpy.data.lights.new('sol', 'SUN'); l.angle = .012; o = bpy.data.objects.new('sol', l); bpy.context.collection.objects.link(o); O['sol'] = o
    v, c = [], []; r = lambda x0, x1, z0, z1: (c.append(tuple(range(len(v), len(v) + 4))), v.extend([(x0, z0, 0), (x1, z0, 0), (x1, z1, 0), (x0, z1, 0)])); A, B_ = 165, 240  # hueco de la ventana, con sus palillos
    r(-4000, -A, -4000, 4000); r(A, 4000, -4000, 4000); r(-A, A, B_, 4000); r(-A, A, -4000, -B_); r(-8, 8, -B_, B_); r(-A, A, 72, 86); r(-A, A, -86, -72)
    g = malla('ventana', v, c, mat('negro_', (0, 0, 0), 1), None, 0); O['ven'] = g
    for q in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission'): setattr(g, q, False)
    O['lam'] = luz('lampara', (330, -120, 330), (0, 60, -40), 90, 90, 1, (1, .60, .30)); O['cie'] = luz('cielo', (-420, -420, 330), (0, 0, 0), 420, 420, 1); O['raiz'].rotation_euler = (0, 0, .10)
def t_dia(u, i):
    h = hora_(i); W_ = lambda a, c: ent((h - a) / (c - a)); s = min(1, max(0, (h - 6.4) / 13.4)); az = math.radians(-74 + 148 * s); el = math.radians(9 + 38 * math.sin(PI * s)); d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))); dia_ = W_(6., 7.6) * (1 - W_(19., 20.1)); al = math.sin(PI * s) ** .7
    o = O['sol']; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.data.energy = 5.2 * dia_ * (.55 + .45 * al); o.data.color = mez((1, .27, .05), (1, .88, .72), al); g = O['ven']; g.location = (Vector((0, 40, 20)) + d * 900) * K; g.rotation_euler = o.rotation_euler
    b = bpy.context.scene.world.node_tree.nodes['Background'].inputs; no = W_(19., 21); b[1].default_value = .10 + .34 * dia_ * al + .06 * dia_; b[0].default_value = (*mez((.40, .52, 1), (.85, .92, 1), dia_ * al), 1); O['lam'].data.energy = 5200 * W_(20.2, 20.5); O['cie'].data.energy = 5000 * dia_ + 700; O['cie'].data.color = (.62, .76, 1)
    brillo(.75 + .55 * dia_ * al, 1); return (-150, -520, 150), (0, 0, -12), 108
TOMAS['c_dia'] = (240, dia, 'cosmos', 53, 26, t_dia)
# ---- encuentra al que duerme. 0: todos mirando a cámara; 1-12: se giran hacia él; 13-23: se despierta y salta
DUE = (118, -150)  # dónde duerme, más o menos: es el de la fila que cae más cerca
def busca():
    pal3(); r = O['pal']; oj = O['ojos']; bpy.context.view_layer.update(); L = [o for o in r.children_recursive if o.type == 'MESH']; me = []
    for ab in (1, .1):
        for o in oj: o.scale = (1, 1, ab)
        bpy.context.view_layer.update(); C = []
        for o in L: c = o.copy(); c.data = o.data.copy(); bpy.context.collection.objects.link(c); c.parent = None; c.matrix_world = Matrix.Translation(Vector((0, 0, -13.6)) * K) @ o.matrix_world; C.append(c)
        bpy.ops.object.select_all(action='DESELECT'); [c.select_set(True) for c in C]; bpy.context.view_layer.objects.active = C[0]; bpy.ops.object.join(); b = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); me.append(b.data); bpy.data.objects.remove(b)
    [bpy.data.objects.remove(o) for o in L]; R = random.Random(8); O['me'] = me; O['gente'] = []; P = []
    for f in range(26):
        for c in range(-9, 10):
            x, y = (c + .5 * (f % 2)) * 35 + R.uniform(-4, 4), -400 + f * 31 + R.uniform(-4, 4)
            if (abs(x) < 104 and -72 < y < 112): continue
            P.append((x, y))
    P.sort(key=lambda p: math.dist(p, DUE)); O['due'] = P[0]
    for k, (x, y) in enumerate(P): o = bpy.data.objects.new('p', me[k == 0]); bpy.context.collection.objects.link(o); o['x'], o['y'], o['e'], o['g'] = x, y, R.uniform(.78, .92), R.uniform(-.16, .16); O['gente'].append(o)
    m = mat('suelo', (.05, .03, .12), .3); pf = [(-1500, -83.1), (520, -83.1)] + [(520 + 400 * math.sin(a * PI / 32), -83.1 + 400 * (1 - math.cos(a * PI / 32))) for a in range(1, 17)] + [(920, 3000)]; malla('ciclo', [(x, y, z) for y, z in pf for x in (-4000, 4000)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(pf) - 1)], m, None, 60); luz('gen', (-100, -500, 700), (0, 0, -40), 900, 500, 110000, (.92, .88, 1)); luz('tras', (300, 500, 500), (0, 0, 0), 700, 400, 60000, (.7, .6, 1))
CB = (0, -760, 520)
def t_busca(u, i):
    for k, o in enumerate(O['gente']):
        x, y, e = o['x'], o['y'], o['e']; D_ = O['due']; a = math.atan2(CB[0] - x, y - CB[1]) + o['g']; z = -83.1 + 13.4 * e; pi_ = -.42; sx = sz = 1
        if k: g = math.atan2(D_[0] - x, y - D_[1]); v = ent((i - (k * 7 % 5)) / 8); d = (g - a + PI) % (2 * PI) - PI; a += d * v; pi_ *= 1 - .75 * v; z += 26 * v * (1 - v)
        else: j = (i - 13) / 10; o.data = O['me'][0 if i >= 13 else 1]; h = min(1, max(0, j)); z += 44 * 4 * h * (1 - h); sz = 1 + .22 * math.sin(PI * h) if j >= 0 else .94; sx = 1 / math.sqrt(sz)
        o.location = Vector((x, y, z)) * K; o.rotation_euler = (pi_, 0, a); o.scale = (e * sx, e * sx, e * sz)
    brillo(1.4, 1.1); return CB, (0, -70, -60), 104
TOMAS['q_busca'] = (24, busca, 'cosmos', 48, 40, t_busca)
def pantalla(n, f0, f1, W4=((.05, .97), (.95, .97), (.95, .56), (.05, .56))):  # dónde cae la mitad de arriba de la pantalla en cada fotograma, sin renderizar: (fotograma, 4 esquinas, xy de 0 a 1)
    from bpy_extras.object_utils import world_to_camera_view as wv
    N, _, tema, mm, f, fn = TOMAS[n]; limpia(); hace(*tex(tema)); O['co'] = []; n == 'c_dia' and dia(); ajusta(810, 1440, 1); c = camara_foto((0, -400, 100), (0, 0, 0), mm=mm, f=f); L = []
    for i in range(f0, f1):
        de, a, ab = fn(i / max(1, N - 1), i); pliega(ab); mira(c, de, a); bpy.context.view_layer.update(); h = bpy.data.objects['hoja']; m = h.data; uv = m.uv_layers[0].data; U = {l.vertex_index: tuple(uv[k].uv) for k, l in enumerate(m.loops)}; e = []
        for q in W4: v = min(U, key=lambda j: math.dist(U[j], q)); p = wv(bpy.context.scene, c, h.matrix_world @ m.vertices[v].co); e.append((*U[v], p.x, 1 - p.y))
        L.append(e)
    np.savez(D + '_pantalla_' + n + '.npz', p=np.array(L), f0=f0)
if __name__ == '__main__' and sys.argv[2] == 'pantalla': pantalla(sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), *([((0, .75), (1, .75), (.5, 1), (.5, .53))] if sys.argv[3][:2] == 'i_' else []))
elif __name__ == '__main__':
    A = sys.argv[3:] + [None] * 5
    for n in sys.argv[2].split(','): rueda(n, int(A[0] or 720), int(A[1] or 20), int(A[2] or 0), int(A[3] or 999), int(A[4] or 1))
