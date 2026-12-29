# Tomas del edit: python tomas.py <carpeta> <toma[,toma]> [ancho] [muestras] [f0] [f1] [paso]. PNG con transparencia (el fondo lo pone edit.py). Necesita `pip install bpy pillow`.
import sys, os, time; sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from armpal import *; import armpal; from PIL import Image
D = sys.argv[1] + '/'; I = os.path.join(AQUI, '../img/en/'); os.makedirs(D, exist_ok=True)
sal = lambda u: 1 - (1 - min(1, max(0, u))) ** 3
def ent(u): u = min(1, max(0, u)); return u * u * (3 - 2 * u)
mez = lambda a, b, u: tuple(p + (q - p) * u for p, q in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * u
def tex(t, arriba='inicio', abajo='apps'):
    n = D + '_%s_%s_%s' % (t, arriba, abajo)
    if not os.path.exists(n + 'f.png'):
        a, b = [Image.open(I + t + '_' + q + '.webp').convert('RGB') for q in (arriba, abajo)]; p = Image.new('RGB', (a.width, a.height * 2)); p.paste(a, (0, 0)); p.paste(b, (0, a.height)); p.save(n + 'p.png'); Image.open(I + t + '_fuera.webp').convert('RGB').save(n + 'f.png')
    return n + 'p.png', n + 'f.png'
def oscuro(k=1):
    mundo(.05, color=(.55, .6, 1)); luz('techo', (0, 160, 420), (0, 0, 0), 460, 150, 30000 * k); luz('dcha', (420, 60, 60), (0, 0, -20), 50, 460, 17000 * k, (.72, .8, 1)); luz('izq', (-420, 100, 60), (0, 0, -20), 50, 460, 15000 * k, (.86, .8, 1)); luz('front', (-160, -480, 240), (0, 0, 0), 260, 110, 9000 * k)
ANCHO = 60
def claro_k(): global ANCHO; ANCHO = 130; claro()
def claro():
    mundo(.6); luz('techo', (0, 60, 420), (0, 0, 0), 380, 240, 24000); luz('dcha', (430, -120, 80), (0, 0, -20), 60, 420, 9000); luz('izq', (-430, -60, 60), (0, 0, -20), 60, 420, 7000)
    bpy.ops.mesh.primitive_plane_add(size=1); p = bpy.context.object; p.scale = (ANCHO, 34, 1); p.location = (0, -62, 22); p.rotation_euler = (PI / 2 - .3, 0, 0); p.data.materials.append(mat('bandera0', (.004, .004, .005), .9)); p.visible_camera = False  # quita el velo de la pantalla
    for s in (-1, 1):  # paneles negros a los lados: dibujan el contorno del metal
        bpy.ops.mesh.primitive_plane_add(size=1); p = bpy.context.object; p.scale = (16, 50, 1); p.location = (s * 30, -14, 2); p.rotation_euler = (0, PI / 2, .3 * s); p.data.materials.append(mat('bandera', (.004, .004, .005), .9)); p.visible_camera = False
def boton(i, u): O['boton%d' % i].location.y = .062 * u
# toma: (frames a 30 fps, luz, tema, mm, f, función(u, i) -> cámara de, a, apertura)
def t_abre(u, i): a = 140 * sal(u * 1.45) ; return mez((-60, -470, 330), (-190, -420, 215), sal(u)), mez((0, 0, 0), (0, 6, -20), sal(u)), a
def t_cams(u, i): return mez((-60, 95, 175), (-165, -60, 115), ent(u) * .7 + u * .3), mez((-62, 4, 10), (-66, 6, 10), u), 0
def t_puertos(u, i): return mez((-150, -190, 34), (40, -215, 20), sal(u) * .75 + u * .25), mez((-34, -35, -4), (-2, -35, -4), sal(u) * .75 + u * .25), 140
def t_sim(u, i): O['sim'].location.y = -2.15 * sal(u * 1.7); return mez((-190, -175, 85), (-150, -190, 105), u), (-33, -48, -6), 140
def t_boton(u, i):
    for k in (0, 1, 2): boton(k, max(0, 1 - abs(u * 20 - (3, 8, 13)[k]) / 3))
    return mez((90, -165, 45), (60, -150, 26), u), (26, -35, -5), 140
def t_pliega(u, i): a = 180 - 180 * ent(u / .42) if u < .5 else 180 * sal((u - .5) / .5) * .78; return (460, -70, 40), (0, 30, 2), a
def t_tema(u, i): return (-10, -330, 330), (0, 30, 6), 150
def t_correa(u, i): return mez((-230, -260, -40), (-120, -290, 20), sal(u) * .7 + u * .3), (-36, -48, -46), 140
def t_bisagra(u, i): return mez((250, 60, 30), (215, -30, 70), u), (70, 30, 2), 176 - 60 * sal(u * 1.2)
def t_piezas(u, i):
    k = sal(u * 1.25)
    for o in O['raiz'].children: o.location.z = o.get('z0', 0) + (lambda n: 0 if n in ('sim', 'tapa') or n.startswith(('boton', 'usb', 'base', 'malla', 'tornillo', 'lomo')) else 5.4 if n.startswith('hoja') and 'marco' not in n else 2.7 if n.startswith('hoja_marco') else -3.4 if n.startswith(('silla', 'trab', 'pasador')) else -6.0 if n.startswith('almoh') else -9.6)(o.name) * k 
    return mez((-250, -430, 180), (-330, -390, 130), u), (0, 0, -22), 180
def t_final(u, i): a = -1.1 + 1.35 * (sal(u) * .8 + u * .2); return (480 * math.sin(a), -480 * math.cos(a), 170), (0, 8, -18), 140
def t_canto(u, i): return (-190, -420, 60), (0, 8, -12), 130
def t_cerrado(u, i): return (-150, -300, 330), (0, 0, 0), 0
TOMAS = {'abre': (40, oscuro, 'cosmos', 58, 5.6, t_abre), 'cams': (20, oscuro, 'cosmos', 75, 11, t_cams), 'puertos': (20, oscuro, 'neon', 75, 11, t_puertos), 'sim': (20, claro, 'armpal', 75, 11, t_sim), 'boton': (20, oscuro, 'neon', 75, 11, t_boton), 'pliega': (40, claro, 'cristal', 58, 9, t_pliega),
    'correa': (20, claro, 'armpal', 75, 9, t_correa), 'bisagra': (20, oscuro, 'aurora', 75, 11, t_bisagra), 'piezas': (40, oscuro, 'solar', 48, 9, t_piezas), 'final': (40, claro, 'liquido', 54, 6, t_final), 'canto': (1, oscuro, 'nubes', 50, 9, t_canto), 'cerrado': (1, oscuro, 'aurora', 50, 9, t_cerrado)}
for t in 'armpal cosmos neon aurora solar liquido nubes orbita'.split(): TOMAS['tema_' + t] = (1, claro if t in ('armpal', 'nubes', 'liquido') else oscuro, t, 54, 9, t_tema)
def mesa():  # una habitación de verdad, desenfocada, y una mesa de madera oscura
    e = os.path.join(bpy.utils.resource_path('LOCAL'), 'datafiles/studiolights/world/interior.exr'); mundo(.9, e, giro=MESA_GIRO); luz('ventana', (-420, 160, 300), (0, 0, 0), 240, 260, 16000, (1, .95, .88))
    M = mat('madera', (.2, .1, .05), .38, manchas=.18); N = M.node_tree.nodes; L = M.node_tree.links; P = N['Principled BSDF']; c = N.new('ShaderNodeTexCoord'); m = N.new('ShaderNodeMapping'); m.inputs['Scale'].default_value = (.12, 1.6, 1); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.4; t.inputs['Detail'].default_value = 9; t.inputs['Distortion'].default_value = 1.1
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = (.045, .02, .01, 1); r.color_ramp.elements[1].position = .7; r.color_ramp.elements[1].color = (.23, .115, .055, 1); L.new(c.outputs['Object'], m.inputs[0]); L.new(m.outputs[0], t.inputs['Vector']); L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], P.inputs['Base Color']); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .25; b.inputs['Distance'].default_value = .01; L.new(t.outputs[0], b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal'])
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -8.3)); p = bpy.context.object; p.scale = (110, 70, 1); bpy.ops.object.transform_apply(scale=True, location=False); p.data.materials.append(M)
MESA_GIRO = float(os.environ.get('GIRO', 4.2))
def t_foto(u, i): return (-170, -400, 175), (0, 6, 1), 140
TOMAS['foto'] = (1, mesa, 'cosmos', 50, 2.8, t_foto)
# ---- edit oscuro: casi nada de luz, y dos tiras que barren los cantos
BA = {}
def negro():
    mundo(0); BA['a'] = luz('tira', (0, -330, 120), (0, 0, 0), 26, 320, 9000, (.85, .9, 1)); BA['b'] = luz('tira2', (0, 0, 330), (0, 0, 0), 26, 420, 11000, (.85, .9, 1)); luz('contra', (0, 420, 120), (0, 0, 0), 420, 14, 6000, (.6, .7, 1))
def barre(x, y=None):
    if y is None: BA['a'].location.x = BA['b'].location.x = x * K
    else: BA['a'].location = Vector((340, y, 60)) * K; BA['a'].rotation_euler = (Vector((60, 0, 0)) * K - BA['a'].location).to_track_quat('-Z', 'Y').to_euler(); BA['b'].location.x = 9999
def o_canto(u, i): brillo(0, 0); barre(-140 + 460 * u); return mez((-95, -185, 15), (-10, -190, 11), u), mez((-45, -35, -3), (-8, -35, -3), u), 0
def o_cams(u, i): brillo(0, 0); barre(-340 + 560 * u); return mez((-125, -40, 135), (-150, 20, 120), u), (-66, 4, 10), 0
def o_lado(u, i): brillo(0, 0); barre(0, -190 + 520 * u); return mez((225, -70, 40), (225, 10, 34), u), mez((78, 12, 0), (78, 24, 0), u), 60
def o_cerrado(u, i): brillo(0, 1.1 * ent((u - .72) / .08)); barre(-520 + 900 * u); return mez((-60, -420, 210), (-20, -400, 235), u), (0, 0, -14), 0
def o_abre(u, i): brillo(1.5 * ent(u * 5), 1); barre(-160 + 120 * u); return mez((-40, -470, 200), (-120, -400, 190), sal(u)), (0, 8, -8), 150 * sal(u * 1.9)
def o_final(u, i): brillo(1.35, 1); barre(-260 + 420 * u); a = -.55 + .62 * u; return (440 * math.sin(a), -440 * math.cos(a), 165 - 25 * u), (0, 8, -14), 140
for n, N, tm, mm, fn in (('o_canto', 50, 'onix', 80, o_canto), ('o_cams', 50, 'onix', 80, o_cams), ('o_lado', 50, 'onix', 70, o_lado), ('o_cerrado', 50, 'cosmos', 56, o_cerrado), ('o_abre', 40, 'cosmos', 54, o_abre), ('o_final', 80, 'cosmos', 56, o_final)): TOMAS[n] = (N, negro, tm, mm, 9, fn)
# ---- edit de colores: k_<color>_<vista>, y giro_<color>, donde cada color hace solo sus fotogramas de la vuelta
COLS = ['titanio', 'negro', 'rojo', 'azul', 'arena', 'claro']; TC = dict(titanio='cosmos', negro='onix', rojo='solar', azul='abismo', arena='alba', claro='aurora')
VI = {'a': (50, (-190, -420, 215), (0, 6, -20), 140), 'b': (62, (-175, -150, 200), (-45, 0, 0), 0), 'c': (64, (-150, -330, -10), (-20, -20, -24), 125)}
def t_giro(u, i): a = -.5 + 2 * PI * i / 144; return (500 * math.sin(a), -500 * math.cos(a), 150), (0, 4, -18), 140
for c in COLS:
    for v, (mm, de, a, ab) in VI.items(): TOMAS['k_%s_%s' % (c, v)] = (1, claro_k, TC[c], mm, 8, lambda u, i, de=de, a=a, ab=ab: (de, a, ab))
    TOMAS['giro_' + c] = (144, claro_k, TC[c], 46, 9, t_giro)
# ---- se monta solo: 15 fotogramas por golpe (120 BPM). pieza: (golpe en que encaja, desplazamiento en mm, vuelta)
MO = [('lomo', 1, (0, 0, -34), 0), ('pila', 2, (0, -10, 62), .5), ('pila_et', 2, (0, -10, 62), .5), ('altavoz', 3, (0, -34, 40), -.6), ('cable', 3, (0, 0, 88), .4), ('placa_c', 3.5, (0, -40, 74), -.3), ('chip_b', 3.5, (0, -40, 74), -.3), ('smd_b', 3.5, (0, -40, 74), -.3),
    ('placa_t', 4, (0, -30, 78), .3), ('chip_t', 4, (0, -30, 78), .3), ('smd_t', 4, (0, -30, 78), .3), ('vent', 4.5, (0, 0, 112), 0), ('vent_n', 4.5, (0, 0, 112), 0), ('aspa', 5, (0, 0, 134), 0),
    ('cristal_fuera', 5.5, (0, 0, -40), 0), ('pantalla_fuera', 5.5, (0, 0, -40), 0), ('isla', 6, (0, 0, -34), 0), ('cam_fondo', 6.25, (0, 0, -30), 0), ('cam_tubo', 6.5, (0, 0, -36), 0), ('cam_el', 6.75, (0, 0, -44), 0), ('cam_cristal', 7, (0, 0, -54), 0), ('cam_aro2', 7.25, (0, 0, -62), 0), ('cam_aro', 7.5, (0, 0, -70), 0), ('flash', 7.75, (0, 0, -50), 0),
    ('hoja_marco', 8, (0, 0, 150), 0), ('hoja', 9, (0, 0, 185), 0), ('camF', 9, (0, 0, 185), 0), ('sim', 10.5, (0, -44, 0), 0), ('boton0', 11, (0, -26, 0), 0), ('boton1', 11.25, (0, -32, 0), 0), ('boton2', 11.5, (0, -38, 0), 0), ('usb', 10, (0, -30, 0), 0), ('tornillo', 11.75, (0, 0, 0), 0),
    ('silla', 12, (0, 0, -52), .0), ('trabilla', 12, (0, 0, -52), 0), ('pasador', 12, (0, 0, -52), 0), ('almohadilla', 13, (0, 0, -74), 0), ('correa_i', 14, (-30, 0, -96), 0), ('correa_d', 14.5, (30, 0, -96), 0)]
MD = {n: r for n, *r in MO}
def clave(o):
    n = o.name.split('.')[0]
    if n in ('chip', 'smd'): return n + ('_b' if o.parent == O['raiz'] else '_t')
    if n == 'correa': return 'correa_i' if o['cx'] < 0 else 'correa_d'
    for p in (n, 'lomo' if n.startswith('lomo') else '', 'usb' if n.startswith('usb') else '', 'flash' if n.startswith('flash') else '', 'camF' if n.startswith('camF') else ''):
        if p in MD: return p
def cae(b, g):  # 0 en su sitio, 1 fuera: flota, y en el último medio golpe entra de golpe con un rebote pequeño
    t = (g - b) / .6
    if t >= 1: return 1 + .12 * (t - 1) / 10
    if t > 0: return 1 - (1 - t) ** 3
    return -.022 * math.exp(t * 7) * math.sin(-t * 14)
def t_monta(u, i):
    b = i / 15; F9 = b >= 9; brillo(1.35 * ent((b - 15.95) * 4), 1.0 * (b > 16)); ap = 180 - 40 * sal((b - 16) / 1.3) if b > 16 else 180; pliega(ap)
    if 'mo' not in O:
        O['mo'] = [];
        for o in list(O['raiz'].children) + list(O['tapa'].children):
            if o.name.startswith(('hoja', 'lomo')) or not (o.data or o == O['sim']): continue
            c = [sum(v[k] for v in o.bound_box) / 8 for k in range(3)] if o.data else (0, 0, 0); o['cx'] = c[0]; q = clave(o)
            if q: O['mo'].append((o, q, Vector(c), o.location.copy()))
    def pon(o, q, c, l):
        g, d, r = MD[q]; e = cae(b, g); s = math.sin(b * .9 + g * 2.1) * 2.2 * min(1, max(0, e)); R = Matrix.Rotation(r * e, 3, 'X') @ Matrix.Rotation(r * .5 * e, 3, 'Z'); o.rotation_euler = R.to_euler(); o.location = l + (Vector(d) * e + Vector((0, 0, s))) * K + c - R @ c
        if q == 'aspa' or q == 'vent_n': o.location = l + (Vector(d) * e + Vector((0, 0, s))) * K
    for x in O['mo']: pon(*x)
    for o in O['lomo']: pon(o, 'lomo', Vector(), o.location.copy())
    for n in ('hoja', 'hoja_marco'): o = bpy.data.objects[n]; pon(o, n, Vector(), o.location.copy())
    e = cae(b, 1); O['tapa'].location.y += 34 * e * K; O['tapa'].location.z += 6 * e * K
    if b < 6 or 8 <= b < 10: a = -.62 + .055 * b; return (560 * math.sin(a), 35 - 560 * math.cos(a), 330 - 6 * b), (0, 32, 34 - (0 if b < 8 else 16)), ap
    if b < 8: v = (b - 6) / 2; return mez((-215, -10, -120), (-190, 130, -130), v), (-52, 66, -22 + 8 * v), ap
    if b < 12: v = (b - 10) / 2; return mez((-150, -205, 60), (-60, -225, 50), v), mez((-36, -48, -6), (6, -40, -6), v), ap
    v = sal((b - 15) / 2.5); a = -.62 + .055 * b; k = mez(560, 440, v); return (k * math.sin(a), 20 - k * math.cos(a), mez(mez(120, 190, (b - 12) / 3), 190, v)), (0, mez(32, 8, v), mez(-34, -16, v)), ap
def taller(): mundo(.22, color=(.75, .82, 1)); luz('techo', (0, 160, 420), (0, 20, 0), 460, 200, 26000); luz('dcha', (420, 0, 60), (0, 20, -20), 70, 460, 14000, (.8, .88, 1)); luz('izq', (-420, 0, 80), (0, 20, -20), 70, 460, 14000, (1, .92, .84)); luz('front', (-160, -480, 200), (0, 0, 0), 260, 120, 9000); luz('abajo', (-160, 60, -420), (0, 40, 0), 260, 200, 9000, (.8, .86, 1))
TOMAS['m_monta'] = (300, taller, 'cosmos', 50, 10, t_monta)
# ---- contra un móvil cualquiera
def pant_g():  # pantalla de bloqueo inventada
    from PIL import ImageDraw, ImageFont; f = D + '_gen.png'
    if not os.path.exists(f):
        im = Image.new('RGB', (680, 1510)); d = ImageDraw.Draw(im)
        for y in range(1510): u = y / 1510; d.line((0, y, 680, y), fill=(int(70 + 40 * u), int(84 + 30 * u), int(104 + 10 * u)))
        F = D + '_letra.ttf'
        if not os.path.exists(F): from fontTools.ttLib import TTFont; t = TTFont(AQUI + '/../gabarito.woff2'); t.flavor = None; t.save(F)
        d.text((340, 250), '10:42', font=ImageFont.truetype(F, 190), fill='white', anchor='mm'); d.text((340, 390), 'Just a phone', font=ImageFont.truetype(F, 46), fill='white', anchor='mm'); d.rounded_rectangle((230, 1465, 450, 1475), 5, fill='white'); im.save(f)
    return f
def g_pose(rx, rz, x=0, z=0): r = O['raiz']; r.rotation_euler = (rx, 0, rz); r.location = Vector((x, 0, z)) * K
def t_gfrente(u, i): g_pose(PI / 2 - .12, .28 + .2 * u); return (0, -470, 60), (0, 0, 0), None
def t_gtras(u, i): g_pose(PI / 2 - .1, PI - .4); return (0, -470, 60), (0, 0, 0), None
def t_gpuerto(u, i): g_pose(0, 0); return (-60, -250, 45), (0, -78, 0), None
def t_gcae(u, i): e = u ** 2; g_pose(PI / 2 - .12 - 1.5 * e, .28 + 2.2 * u, 40 * u, 30 * math.sin(u * 3) - 260 * e); return (0, -470, 60), (0, 0, 0), None
for n, (N, mm, f) in {'g_frente': (1, 62, t_gfrente), 'g_tras': (1, 62, t_gtras), 'g_puerto': (1, 62, t_gpuerto), 'g_cae': (20, 62, t_gcae)}.items(): TOMAS[n] = (N, oscuro, 'cosmos', mm, 11, f)
# ---- enteros en cuadro, para usarlos pequeños sin que se vea el corte
def t_gana(u, i): a = -.62 + .5 * u; return (520 * math.sin(a), -520 * math.cos(a), 215), (0, 8, -16), 140 * sal(u * 1.9)
TOMAS['h_gana'] = (40, oscuro, 'cosmos', 46, 9, t_gana); TOMAS['h_pliega'] = (40, oscuro, 'neon', 40, 9, lambda u, i: ((400, -190, 90), (0, 22, 2), t_pliega(u, i)[2]))
# las mismas, con más fotogramas, para planos lentos
for n, N in (('cams', 54), ('puertos', 54), ('correa', 72), ('bisagra', 72), ('h_gana', 100)): TOMAS['l_' + n] = (N, *TOMAS[n][1:])
# ---- 'POV: it's 2030': el Armpal en sitios. Cada uno: mapa de luz, giro, fuerza, suelo, luces extra, cámara
def sitio(exr, giro, fz, suelo, luces, tam=(110, 70), adornos=None):
    def f():
        mundo(fz, os.path.join(bpy.utils.resource_path('LOCAL'), 'datafiles/studiolights/world/%s.exr' % exr), giro=giro)
        for i, l in enumerate(luces): luz('l%d' % i, *l)
        M = SUELO[suelo](); bpy.ops.mesh.primitive_grid_add(size=1, x_subdivisions=2, y_subdivisions=2, location=(0, 0, -8.3)); p = bpy.context.object; p.scale = (*tam, 1); bpy.ops.object.transform_apply(scale=True, location=False); p.data.materials.append(M); adornos and adornos()
    return f
def nodos(M): return M.node_tree.nodes, M.node_tree.links, M.node_tree.nodes['Principled BSDF']
def ruido(N, L, esc, det=8, dist=0., estira=(1, 1, 1)):
    c = N.new('ShaderNodeTexCoord'); m = N.new('ShaderNodeMapping'); m.inputs['Scale'].default_value = estira; t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = esc; t.inputs['Detail'].default_value = det; t.inputs['Distortion'].default_value = dist; L.new(c.outputs['Object'], m.inputs[0]); L.new(m.outputs[0], t.inputs['Vector']); return t
def rampa(N, L, t, P): r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = P[0][0], (*P[0][1], 1); e[1].position, e[1].color = P[-1][0], (*P[-1][1], 1); [setattr(e.new(p), 'color', (*c, 1)) for p, c in P[1:-1]]; L.new(t.outputs[0], r.inputs[0]); return r
def relieve(N, L, P, t, fz, d): b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = fz; b.inputs['Distance'].default_value = d; L.new(t.outputs[0], b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal'])
def s_asfalto():  # mojado: charcos donde el ruido grande baja
    M = mat('asfalto', (.02, .02, .022), .5); N, L, P = nodos(M); g = ruido(N, L, .11, 4); r = rampa(N, L, g, [(.44, (.02,) * 3), (.52, (.55,) * 3)]); L.new(r.outputs[0], P.inputs['Roughness']); f = ruido(N, L, 7, 4); x = N.new('ShaderNodeMath'); x.operation = 'MULTIPLY'; L.new(f.outputs[0], x.inputs[0]); L.new(r.outputs[0], x.inputs[1]); relieve(N, L, P, x, .9, .06); return M
def s_marmol(): M = mat('mármol', (.8, .8, .8), .12); N, L, P = nodos(M); t = ruido(N, L, .16, 12, 2.2); r = rampa(N, L, t, [(.40, (.82, .81, .79)), (.485, (.70, .69, .68)), (.50, (.24, .24, .26)), (.515, (.72, .71, .70)), (.62, (.84, .83, .81))]); L.new(r.outputs[0], P.inputs['Base Color']); return M
def s_arena(): M = mat('arena', (.55, .40, .25), .95); N, L, P = nodos(M); relieve(N, L, P, ruido(N, L, .5, 12), 1., .9); return M
def s_roca(): M = mat('roca', (.1, .1, .1), .85); N, L, P = nodos(M); t = ruido(N, L, .8, 15, 0); r = rampa(N, L, t, [(.30, (.02, .02, .02)), (.5, (.10, .095, .088)), (.66, (.21, .20, .18)), (.8, (.27, .26, .23))]); L.new(r.outputs[0], P.inputs['Base Color']); relieve(N, L, P, t, 1., 1.); return M
def s_madera(o=1.): M = mat('madera2', (.2, .1, .05), .4, manchas=.15); N, L, P = nodos(M); t = ruido(N, L, 1.4, 9, 1.1, (.12, 1.6, 1)); r = rampa(N, L, t, [(.32, (.05 * o, .03 * o, .018 * o)), (.7, (.30 * o, .185 * o, .10 * o))]); L.new(r.outputs[0], P.inputs['Base Color']); relieve(N, L, P, t, .2, .01); return M
def s_negra(): M = mat('mesa_n', (.012, .012, .015), .16, manchas=.2); return M
SUELO = {'asfalto': s_asfalto, 'marmol': s_marmol, 'arena': s_arena, 'roca': s_roca, 'madera': s_madera, 'negra': s_negra, 'clara': lambda: s_madera(2.2)}
def neon(p, tam, col, fz, rot=(0, 0, 0)):  # tubo de luz que sí se ve
    m = mat('neon', (0, 0, 0), .5); P = m.node_tree.nodes['Principled BSDF']; P.inputs['Emission Color'].default_value = (*col, 1); P.inputs['Emission Strength'].default_value = fz; o = losa('neon', *tam, min(tam) / 2 - .01, -1.5, 1.5, m, None); o.location = Vector(p) * K; o.rotation_euler = rot; return o
def ad_calle():
    import random; R = random.Random(4)
    for k in range(16): neon((R.uniform(-700, 700), R.uniform(500, 1500), R.uniform(60, 700)), (R.choice((8, 14, 60)), R.uniform(80, 260)), R.choice(((1, .05, .35), (.05, .7, 1), (1, .45, .05), (.5, .1, 1), (.1, 1, .5))), 9, (PI / 2, 0, 0))
    m = mat('gota', (1, 1, 1), 0, ior=1.33); m.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=12, ring_count=8); g = bpy.context.object; g.data.materials.append(m); g.data.shade_smooth(); g.location.z = -500
    for k in range(420): o = g.copy(); s = R.uniform(.25, 1.1) * K; bpy.context.collection.objects.link(o); o.scale = (s, s, s * .45); o.parent = O['raiz']; o.location = Vector((R.uniform(-75, 75), R.uniform(-33, 27), .35)) * K
def ad_gamer():
    neon((0, 330, 60), (6, 700), (.6, .1, 1), 14, (PI / 2, PI / 2, 0)); k = mat('tecla', (.02, .02, .024), .45, bisel=.3); C = [(1, .1, .5), (.4, .2, 1), (.05, .7, 1)]
    for f in range(5):
        for c in range(15): o = losa('t', 16, 16, 2.5, 0, 9, k, None, b1=1.5, cx=-175 + c * 19, cy=78 + f * 19); o.location.z = -7.6; q = neon((-175 + c * 19, 78 + f * 19, -78), (17.5, 17.5), C[(c + f) % 3 if 0 else min(2, c // 5)], 5); q.scale.z = .3
    x = losa('mon', 620, 350, 6, 300, 306, mat('mon', (.01, .01, .012), .4), None, cx=60, cy=190, eje='y'); im = tex('cosmos')[0]
    malla('mon_p', [(-240, 299, 25), (360, 299, 25), (360, 299, 355), (-240, 299, 355)], [(0, 1, 2, 3)], mat('mon_p', (.003, .003, .004), .3, emi=im, fuerza=.8), None, 0, uv=lambda p: ((p[0] + 240) / 600, .5 + (p[2] - 25) / 660))
def ad_noche():
    l = mat('pantalla_l', (.9, .75, .55), .8); P = l.node_tree.nodes['Principled BSDF']; P.inputs['Emission Color'].default_value = (1, .55, .22, 1); P.inputs['Emission Strength'].default_value = 3.2; losa('lampara', 130, 130, 64, 95, 215, l, None, cx=190, cy=230); losa('pie', 16, 16, 7.9, -83, 95, mat('laton', (.7, .45, .2), .25, 1), None, cx=190, cy=230)
    for k, c in enumerate(((.30, .05, .05), (.05, .12, .22), (.55, .45, .3))): losa('libro', 150 - 8 * k, 105, 2, -83 + 22 * k, -62 + 22 * k, mat('tapa%d' % k, c, .55, bisel=.5), None, cx=-215 + 6 * k, cy=190)
def ad_cafe():
    w = mat('taza', (.75, .74, .72), .15); aro('taza', 84, 76, -78, 12, w, None, -175, 165, 1.5); disco('cafe', 77, -20, -8, mat('cafe', (.035, .014, .006), .08), None, -175, 165); aro('plato', 150, 20, -83, -77, w, None, -175, 165, 2)
S_ = {'s_noche': (sitio('night', 0, .25, 'madera', [((-300, -300, 330), (0, 0, 0), 300, 200, 1500, (.35, .5, 1)), ((190, 180, 210), (0, 0, 0), 120, 120, 5200, (1, .62, .3))], adornos=ad_noche), 'onix', (-150, -400, 170)),
    's_gamer': (sitio('night', 0, .05, 'negra', [((-420, 100, 220), (0, 0, 0), 60, 420, 12000, (.1, .55, 1)), ((420, 60, 200), (0, 0, 0), 60, 420, 12000, (1, .1, .55))], adornos=ad_gamer), 'neon', (-170, -400, 190)),
    's_calle': (sitio('night', 1, .35, 'asfalto', [((-400, 260, 300), (0, 0, 0), 60, 420, 15000, (1, .08, .4)), ((420, 120, 240), (0, 0, 0), 60, 420, 13000, (.05, .6, 1)), ((0, -420, 380), (0, 0, 0), 200, 120, 3500)], (900, 900), ad_calle), 'cosmos', (-160, -420, 95)),
    's_cocina': (sitio('interior', 4.2, 1.1, 'marmol', [((-420, 160, 300), (0, 0, 0), 240, 260, 13000, (1, .96, .9))], adornos=ad_cafe), 'armpal', (150, -400, 190)),
    's_bosque': (sitio('forest', .6, 1.3, 'roca', [((-300, 300, 420), (0, 0, 0), 60, 60, 26000, (1, .9, .7))], (300, 200)), 'aurora', (-190, -390, 130)),
    's_playa': (sitio('sunrise', 2.6, 1.3, 'arena', [((380, 420, 130), (0, 0, 0), 120, 90, 24000, (1, .55, .25))], (120, 80)), 'solar', (-120, -400, 210)),
    's_terraza': (sitio('city', 2.4, 1.1, 'clara', [((-350, -100, 420), (0, 0, 0), 60, 60, 22000, (1, .95, .88))]), 'nubes', (180, -390, 180)),
    's_patio': (sitio('courtyard', .4, 1.1, 'madera', [((300, 200, 400), (0, 0, 0), 80, 80, 20000, (1, .93, .82))]), 'liquido', (-60, -430, 200))}
for n, (lz, tm, de) in S_.items(): TOMAS[n] = (1, lz, tm, 50, 2.8, lambda u, i, de=de: (de, (0, 6, 1), 140))
# ---- bucle infinito: la mitad de arriba de la pantalla, casi de frente. b_<color> y b_brillo (pantalla apagada, solo reflejos)
def esquinas(n):  # dónde cae la pantalla de arriba en la imagen (de 0 a 1), para meter dentro el siguiente
    import json; from bpy_extras.object_utils import world_to_camera_view as w2c; s = bpy.context.scene; bpy.context.view_layer.update(); m = O['tapa'].matrix_world
    json.dump([list(w2c(s, s.camera, m @ (Vector((x, y, .45)) * K))[:2]) for x, y in ((75.6, -33.2), (-75.6, -33.2), (-75.6, 33.4), (75.6, 33.4))], open(D + n + '.json', 'w'))
def t_bucle(u, i): O['paso'] == 'b_brillo' and brillo(0, 0); O['fin'] = esquinas; return (0, -330, 330), (0, 26, -4), 140
for c in COLS: TOMAS['b_' + c] = (1, oscuro if c == 'negro' else claro, TC[c], 46, 16, t_bucle)
TOMAS['b_brillo'] = (1, claro, 'cosmos', 46, 16, t_bucle)
# ---- ola: 16 posturas de cerrado a abierto por color; el montaje las recorre como quiera
for c in COLS: TOMAS['f_' + c] = (16, claro_k, TC[c], 46, 9, lambda u, i: ((-190, -470, 200), (0, 8, -18), 142 * u))
# ---- ¿qué es esto?: de la lente a todo el Armpal, alejándose siempre al mismo ritmo
def t_que(u, i):
    k = ent(u * .5) * 2 if u < .06 else u; d = 46 * (860 / 46) ** (1 - (1 - k) ** 1.15); v = ent((u - .25) / .7); a, h = mez(-1.35, -.32, v), mez(1.05, .42, v); q = mez((-68.3, -4, 9), (0, 6, -18), ent((u - .12) / .75)); brillo(1.35 * ent((u - .86) * 12), 1.1 * ent((u - .55) * 12))
    return (q[0] + d * math.sin(a) * math.cos(h), q[1] - d * math.cos(a) * math.cos(h), q[2] + d * math.sin(h)), q, 142 * sal((u - .84) / .15)
TOMAS['q_que'] = (240, oscuro, 'cosmos', 75, 60, t_que)
# ---- plátano para la escala: 15 fotogramas por golpe; cada cosa cae en su golpe
def tubo(n, P, R, ma, m=24, s=.0):  # tubo por los puntos P con radios R (en el plano xy)
    v, f = [], []
    for i, (p, r) in enumerate(zip(P, R)):
        a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; t = (Vector(b) - Vector(a)).normalized(); no = Vector((-t.y, t.x, 0))
        for j in range(m): g = j / m * 2 * PI; q = r * (1 + s * math.cos(5 * g)); v.append(tuple(Vector(p) + no * q * math.cos(g) + Vector((0, 0, 1)) * q * math.sin(g)))
    for i in range(len(P) - 1): f += [(i * m + j, i * m + (j + 1) % m, i * m + m + (j + 1) % m, i * m + m + j) for j in range(m)]
    return malla(n, v, f + [tuple(range(m)), tuple(range(len(v) - m, len(v)))], ma, None, 40)
def grupo(n, L):
    e = bpy.data.objects.new(n, None); bpy.context.collection.objects.link(e)
    for o in L: o.parent = e
    return e
COSAS = {}
def cosas():
    S = COSAS; S.clear()
    am = mat('plátano', (.86, .56, .03), .42); N, L, P = nodos(am); r = rampa(N, L, ruido(N, L, 2.2, 9, .6, (.5, 1, 1)), [(.34, (.12, .055, .012)), (.40, (.78, .47, .025)), (.6, (.90, .60, .04))]); L.new(r.outputs[0], P.inputs['Base Color']); ma = mat('punta', (.05, .035, .015), .7)
    A = [math.radians(-148 + 116 * i / 40) for i in range(41)]; C = [(98 * math.cos(a), 98 * math.sin(a) + 90, 0) for a in A]; R = [17.5 * min(1, .28 + 1.5 * math.sin(PI * min(1, max(0, (i + .5) / 41))) ** .8) for i in range(41)]
    t = Vector(C[-1]) - Vector(C[-2]); S['platano'] = grupo('platano', [tubo('pl', C, R, am, 25, .035), tubo('rabo', [tuple(Vector(C[-1]) + t * k) for k in (0, 1.2, 2.6, 3.6)], [5.2, 4.2, 3.8, 5], am, 25), tubo('rabo2', [tuple(Vector(C[-1]) + t * k) for k in (3.6, 3.9)], [5, 4.6], ma, 25), tubo('punta', [tuple(Vector(C[0]) - t * 0 + (Vector(C[0]) - Vector(C[1])) * k) for k in (0, .5)], [5, 3], ma, 25)])
    S['tarjeta'] = grupo('tarjeta', [losa('tj', 85.6, 54, 3.2, -.4, .4, mat('tarj', (.05, .08, .22), .28, .3), b0=.1, b1=.1), losa('chip', 12, 9.5, 1.6, .4, .46, mat('chip_t', (.85, .62, .28), .25, 1), cx=-26, cy=5)] + [losa('num', 13, 2.4, .4, .4, .5, mat('num%d' % i, (.7, .72, .76), .3, 1), cx=-27 + 18 * i, cy=-8) for i in range(4)])
    S['moneda'] = grupo('moneda', [aro('mo_a', 25.75, 18.7, -1.1, 1.1, mat('laton_m', (.80, .58, .26), .28, 1), b=.25), disco('mo_c', 18.7, -.85, .85, mat('niquel', (.62, .62, .62), .3, 1)), losa('mo_r', 7, 1.6, .5, .85, 1.0, mat('ni2', (.7, .7, .7), .2, 1))])
    S['pila_aa'] = grupo('pila_aa', [disco('aa', 14.2, -24.5, 11, mat('aa1', (.02, .02, .022), .3), b0=.6), disco('aa2', 14.2, 11, 24.5, mat('aa2', (.75, .38, .12), .3, .9), b1=.6), disco('aa3', 5.5, 24.5, 26, mat('aa3', (.7, .7, .72), .25, 1), b1=.3)])
    S['lapiz'] = grupo('lapiz', [capas('lp', [([(3.7 * math.cos(k * PI / 3), 3.7 * math.sin(k * PI / 3)) for k in range(6)], -88), ([(3.7 * math.cos(k * PI / 3), 3.7 * math.sin(k * PI / 3)) for k in range(6)], 68)], mat('lp', (.75, .09, .05), .35), None, 'x', 20), capas('lp_m', [([(3.5 * math.cos(k * PI / 12), 3.5 * math.sin(k * PI / 12)) for k in range(24)], 68), ([(1. * math.cos(k * PI / 12), 1. * math.sin(k * PI / 12)) for k in range(24)], 84)], mat('lpm', (.72, .5, .28), .7), None, 'x'), capas('lp_g', [([(1. * math.cos(k * PI / 12), 1. * math.sin(k * PI / 12)) for k in range(24)], 84), ([(.2 * math.cos(k * PI / 12), .2 * math.sin(k * PI / 12)) for k in range(24)], 88)], mat('lpg', (.03, .03, .03), .4), None, 'x')])
    la = mat('lata', (.75, .76, .78), .22, 1); S['lata'] = grupo('lata', [capas('lt', [([(d / 2 * math.cos(k * PI / 32), d / 2 * math.sin(k * PI / 32)) for k in range(64)], z) for d, z in ((50, 0), (56, 2), (66, 11), (66, 103), (62, 108), (54, 114), (54, 116), (51.5, 116), (51, 112))], la), disco('lt_b', 66.3, 13, 101, mat('lt_b', (.05, .16, .42), .3, .3)), losa('anilla', 16, 24, 7, 112.6, 113.8, la, cy=5)])
SITIO_ = {'platano': (3, (10, -96, 17.5), .1), 'lata': (6, (104, 122, 0), .3), 'tarjeta': (7, (-50, -205, .5), .22), 'moneda': (8, (28, -205, 1.2), -.3), 'pila_aa': (9, (72, -200, 7.1), .5), 'lapiz': (10, (0, -160, 3.4), .06)}
def estudio():
    mundo(.75); luz('techo', (-120, 60, 620), (0, -40, -80), 420, 320, 48000); luz('dcha', (560, -120, 160), (0, 0, -40), 80, 460, 15000); luz('izq', (-560, -60, 160), (0, 0, -40), 80, 460, 15000)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -8.3)); p = bpy.context.object; p.scale = (400, 400, 1); p.is_shadow_catcher = True; cosas()
def t_platano(u, i):
    b = i / 15; t = sal((b - 2.6) / 1.4); v = sal((b - 5.6) / 1.6)
    for n, (g, l, r) in SITIO_.items():
        o = COSAS[n]; e = (b - g) / .8; h = 620 * max(0, -e) ** 1.7 + (26 * 4 * (e / .75) * (1 - e / .75) if 0 < e < .75 else 7 * 4 * ((e - .75) / .4) * (1 - (e - .75) / .4) if .75 < e < 1.15 else 0); w = max(0, 1 - max(0, e) / 1.15) if e > 0 else 1
        o.location = Vector((l[0], l[1], l[2] - 83 + h)) * K; o.rotation_euler = (.35 * w * (1 if e < 0 else math.sin(e * 9)) + (PI / 2 if n == 'pila_aa' else 0), 0, r + .8 * max(0, -e))
        for q in o.children: q.hide_render = e < -1.6
    a = -.34 + .024 * b; d = mez(mez(560, 720, t), 960, v); q = mez(mez((0, 4, -20), (0, -30, -50), t), (0, -42, -56), v); h = mez(.46, .64, v); return (q[0] + d * math.sin(a) * math.cos(h), q[1] - d * math.cos(a) * math.cos(h), q[2] + d * math.sin(h)), q, 140
TOMAS['p_platano'] = (240, estudio, 'cosmos', 58, 22, t_platano)
def rueda(n, w, spp, f0, f1, paso):
    N, lz, tema, mm, f, fn = TOMAS[n]; limpia(); hace(*tex(tema), vacio=n == 'm_monta' or '_claro' in n); lz(); n == 'm_monta' and dentro(True);
    if n[:2] == 'g_': armpal.GEN[0] = pant_g(); armpal.generico()
    ajusta(w, w * 16 // 9, spp); [pinta(c) for c in COLS if '_' + c in n]; n.startswith('o_') and pinta('noche'); O['paso'] = n; s = bpy.context.scene; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('HILOS', 4)); s.render.film_transparent = n != 'foto' and n[:2] != 's_'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.compression = 30
    c = camara_foto((0, -400, 100), (0, 0, 0), mm=mm, f=f)
    for i in range(f0, min(N, f1), paso):
        F = D + '%s_%02d.png' % (n, i)
        if os.path.exists(F): continue
        de, a, ab = fn(i / max(1, N - 1), i); ab is None or n == 'm_monta' or pliega(ab)
        if n == 'piezas': fn(i / (N - 1), i)
        mira(c, de, a); O.get('fin') and O['fin'](n); s.cycles.seed = i; s.render.filepath = F; t = time.time(); bpy.ops.render.render(write_still=True); print(n, i, round(time.time() - t, 1), flush=True)
if __name__ == '__main__':
    A = sys.argv[3:] + [None] * 5; w = int(A[0] or 720); spp = int(A[1] or 20)
    for n in sys.argv[2].split(','): rueda(n, w, spp, int(A[2] or 0), int(A[3] or 999), int(A[4] or 1))
