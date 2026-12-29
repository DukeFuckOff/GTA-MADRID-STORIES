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
def rueda(n, w, spp, f0, f1, paso):
    N, lz, tema, mm, f, fn = TOMAS[n]; limpia(); hace(*tex(tema)); lz(); ajusta(w, w * 16 // 9, spp); [pinta(c) for c in COLS if '_' + c in n]; n.startswith('o_') and pinta('noche'); O['paso'] = n; s = bpy.context.scene; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('HILOS', 4)); s.render.film_transparent = n != 'foto'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.compression = 30
    c = camara_foto((0, -400, 100), (0, 0, 0), mm=mm, f=f)
    for i in range(f0, min(N, f1), paso):
        F = D + '%s_%02d.png' % (n, i)
        if os.path.exists(F): continue
        de, a, ab = fn(i / max(1, N - 1), i); pliega(ab)
        if n == 'piezas': fn(i / (N - 1), i)
        mira(c, de, a); s.cycles.seed = i; s.render.filepath = F; t = time.time(); bpy.ops.render.render(write_still=True); print(n, i, round(time.time() - t, 1), flush=True)
if __name__ == '__main__':
    A = sys.argv[3:] + [None] * 5; w = int(A[0] or 720); spp = int(A[1] or 20)
    for n in sys.argv[2].split(','): rueda(n, w, spp, int(A[2] or 0), int(A[3] or 999), int(A[4] or 1))
