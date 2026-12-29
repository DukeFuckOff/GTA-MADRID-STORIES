# Tu móvil contra el Armpal: python pelea.py <tomas g_*, y las del primer edit> <salida> <musica.wav | golpes>. 150 BPM, 24 fotogramas por golpe.
from edit import *
# golpe, prueba, (toma del móvil, texto), (toma del Armpal, texto), quién gana
R_ = [(3, 'USB-A PORT', ('g_puerto', 'nope'), ('puertos', 'yep'), 1), (6, 'FOLDS', ('g_frente', 'only once'), ('h_pliega', 'as often as you like'), 1), (9, 'SCREENS', ('g_frente', '1'), ('cerrado', '2'), 1),
      (12, 'STAYS ON YOUR ARM', ('g_tras', 'good luck'), ('correa', 'strapped in'), 1), (15, 'FITS IN A POCKET', ('g_frente', 'easy'), ('canto', '…no'), 0), (18, 'ACTUALLY EXISTS', ('g_tras', 'obviously'), ('h_gana', 'working on it'), 0)]
RO, VI_ = '#ff3d4f', '#7a4dff'
@functools.lru_cache(2)
def masc(s):  # mitad de arriba o de abajo, con el corte en diagonal
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); l = 985 - (x - W / 2) * .16; m = np.clip((l - y) / 1.5 + .5, 0, 1); return (m if not s else 1 - m)[..., None]
def vidas(b):  # puntos y vida de cada uno
    p = [0, 0]; v = [1., 1.]
    for g, _, _, _, w in R_:
        u = sal((b - g - 1.5) / .5) if b > g + 1.5 else 0
        if u: p[w] += 1; v[1 - w] -= (.17 if w else (.12 if g == 15 else .52)) * u
    if b > 22: v[0] -= max(0, v[0]) * sal((b - 22) / .4)
    return p, v
def marcador_(im, b):
    p, v = vidas(b); P = Image.new('RGBA', (W, 330)); d = ImageDraw.Draw(P)
    for s, (n, c) in enumerate((('YOUR PHONE', RO), ('ARMPAL', VI_))):
        x0, x1 = (50, 436) if not s else (644, 1030); d.rounded_rectangle((x0, 190, x1, 234), 12, fill=(0, 0, 0, 170), outline=(255, 255, 255, 255), width=5); an = int((x1 - x0 - 16) * max(0, v[s])); an > 14 and d.rounded_rectangle((x1 - 8 - an, 198, x1 - 8, 226) if not s else (x0 + 8, 198, x0 + 8 + an, 226), 7, fill=(*hexa(c), 255)); d.text((x0 if not s else x1, 182), n, font=letra(48, 800), fill='white', anchor='ls' if not s else 'rs', stroke_width=4, stroke_fill=(0, 0, 0, 200))
    d.text((W / 2, 212), '%d-%d' % tuple(p), font=letra(86, 800), fill='white', anchor='mm', stroke_width=6, stroke_fill=(0, 0, 0, 220)); a = np.asarray(P).astype(np.float32)[..., [2, 1, 0, 3]] / 255; a[..., :3] *= a[..., 3:]; im[:330] = im[:330] * (1 - a[..., 3:]) + a[..., :3]
def mitad(im, s, n, i, esc, x, y, giro=0, apaga=0.):
    f = fondo('#1a0508', '#8c1d28').copy() if not s else fondo('#0a0618', '#4a2bb0').copy(); pega(f, capa(n, i), esc, x, y, giro); f *= 1 - apaga; m = masc(s); im *= 1 - m; im += f * m
def cartel(im, t, l, col, y, dur=99, g=0):  # letras de juego de pelea: caen de grande a su tamaño
    if t < 0 or t > dur: return
    a = texto(l, col); z = 1 + 1.4 * (1 - sal(t / .28, 2)); q = 10 * max(0, 1 - t / .5); s_ = a.copy(); s_[..., :3] = 0; o = min(1, t / .1) * min(1, (dur - t) / .12)
    pega(im, s_, a.shape[1] / W * z, W / 2 + 7, y + 9, g, o * .7); pega(im, a, a.shape[1] / W * z, W / 2 + q * math.sin(t * 50), y + q * math.cos(t * 43), g, o)
def cuadro(f):
    b = f / 24; im = np.zeros((H, W, 3), np.float32); bob = 8 * math.sin(b * PI_)
    if b < 21:
        r = [x for x in R_ if x[0] <= b < x[0] + 3]
        if not r: e = sal((b + .35) / .8); mitad(im, 0, 'g_frente', 0, .92, W / 2 - 700 * (1 - e), 600 + bob, -.12); mitad(im, 1, 'h_gana', 39, .95, W / 2 + 700 * (1 - e), 1420 - bob, .05); cartel(im, b, (('VS', 330, 800),), '#ffd21f', 985, 1.4); cartel(im, b - 1.4, (('FIGHT!', 260, 800),), '#ffffff', 985, 1.6) if b > 1.4 else None
        else:
            g, pr, (tm, xm), (ta, xa), w = r[0]; t = b - g; z = 1 + .1 * (1 - sal(t / .5)); u = t - 1.5; go = max(0, 1 - u / .5) if u >= 0 else 0; q = 26 * go ** 2
            i = int(min(1, t / 3) * (cuantos(ta) - 1)); em = {'g_puerto': 1.0, 'g_tras': .95, 'g_frente': .95}[tm]; mac = ta in ('puertos', 'cams', 'correa')
            mitad(im, 0, tm, 0, em * z, W / 2 + (q * math.sin(b * 60) if w else 0), (640 if tm != 'g_puerto' else 760) + bob * .6, -.1 + (.12 * sal(u / .4) if w and u > 0 else 0), .5 * sal(u / .4) if w and u > 0 else 0)
            mitad(im, 1, ta, i, (1.16 if mac else .95 if ta[0] == 'h' else .8) * z, W / 2 + (q * math.sin(b * 60) if not w else 0), 1420 - bob * .6, 0 if mac else .03, .5 * sal(u / .4) if not w and u > 0 else 0)
            for s, x, y in ((0, xm, 770), (1, xa, 1610)): cartel(im, t - .5 - .45 * s, ((x, 92 if len(x) < 14 else 76, 800),), '#ffffff', y)
            cartel(im, t, ((pr, 150 if len(pr) < 11 else 104, 800),), '#ffd21f', 985, 2.95, -.0)
            if u >= 0: cartel(im, u, (('+1', 210, 800),), RO if not w else '#b79bff', 520 if not w else 1290, 1.4); tinte(im, RO if not w else VI_, u, .3, .4)
    elif b < 24:
        t = b - 21; go = max(0, 1 - (t - 1) / .5) if t >= 1 else 0; q = 40 * go ** 2; im += fondo('#0a0618', '#4a2bb0')
        if t < 1: pega(im, capa('g_frente', 0), 1 + .02 * math.sin(t * 40), W / 2, 960)
        else: pega(im, capa('g_cae', int((t - 1) * 12)), 1.0, W / 2 + 60 * (t - 1), 960)
        x = -500 + (W / 2 + 500 + 60) * ent(t, 2.6) if t < 1 else W / 2 - 30 + 20 * sal(t - 1); pega(im, capa('h_gana', 39), 1.0, x + q * math.sin(b * 60), 1080, .35 * (1 - min(1, t)) - .1); cartel(im, t, (('FINISH IT', 170, 800),), '#ffd21f', 470, .98); cartel(im, t - 1, (('K.O.', 420, 800),), '#ff3d4f', 520); tinte(im, '#ffffff', t - 1, .5, .8)
    else:
        t = b - 24; im += fondo('#05040d', '#4b2f9e'); pega(im, capa('h_gana', int(min(39, 6 + t * 7))), 1.12 + .1 * (1 - sal(t)) + .006 * t, W / 2, 1090); cartel(im, t, (('ARMPAL WINS', 142, 800),), '#ffd21f', 330); rotulo(im, (('(once it’s built)', 78, 700),), NG_, t - 1, 450); rotulo(im, (('Who’s your pick?', 96, 800),), NG_, t - 2.5, 1440); rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#d5d5e2', t - .5, 1560); tinte(im, '#ffd21f', t, .4, .6)
    if b < 24: marcador_(im, b); rotulo(im, (('3D design, not built yet', 40, 700),), '#ffffff', b - .2, 1740)
    im = im * VIN + grano(f); return (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
PI_ = math.pi
if __name__ == '__main__': monta(cuadro, 31, 24)
