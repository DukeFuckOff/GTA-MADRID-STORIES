# Edit de colores: python colores.py <tomas k_* y giro_*> <salida> <musica.wav | golpes>. 150 BPM, 24 fotogramas por golpe.
from edit import *
C = [('titanio', 'Titanium', '#ffffff', '#b9c3d6', TI), ('negro', 'Midnight', '#5d6272', '#15161c', NG_), ('rojo', 'Ruby', '#ffd9d4', '#e2928c', '#5a0d12'), ('azul', 'Ocean', '#d5e8ff', '#7fb0ea', '#0b2a5c'), ('arena', 'Sand', '#fff1dc', '#e0bd90', '#4d3215'), ('claro', 'Clear', '#eefcff', '#a9d6d6', '#123c3e')]
def cuadro(f):
    b = f / 24
    if b < 12:  # da una vuelta entera y cambia de color en cada golpe
        k = int(b); t = b % 1; c, n, f1, f2, tx = C[k % 6]; im = fondo(f2, f1).copy(); a = texto((('%d' % (k % 6 + 1), 760, 800),), tx); pega(im, a, a.shape[1] / W * (1.1 + .1 * (1 - sal(t))), W / 2, 560, 0, .13)
        rotulo(im, ((n, 190, 800),), tx, t + .22, 330); pega(im, capa('giro_' + c, int(b * 12)), 1.06 + .07 * (1 - sal(t / .7)), W / 2, H * .56, sombra=.3)
    elif b < 24:
        k = int((b - 12) / 2); t = (b - 12) % 2; v = 'bc'[int(t)]; c, n, f1, f2, tx = C[k]; im = fondo(f2, f1).copy(); e = t % 1; l = 1 if int(t) else -1
        pega(im, capa('k_%s_%s' % (c, v), 0), 1.0 + .2 * (1 - sal(e / .8, 4)) + .03 * e, W / 2 + l * 90 * (1 - sal(e / .6, 4)), H * (.56 if v == 'b' else .6), l * (.05 * (1 - sal(e / .7)) + .012 * e), sombra=.3)
        rotulo(im, (('%d. %s' % (k + 1, n), 170, 800),), tx, t, 330, 2)
    else:
        t = b - 24; im = fondo('#c9d2e6', '#ffffff').copy(); rotulo(im, (('Which one?', 170, 800),), TI, t - 3 if t < 3 else t - 3 + .001, 300); q = 1 + .012 * max(0, 1 - (t % 1) / .4)
        for k, (c, n, f1, f2, tx) in enumerate(C):
            u = (t - k * .5) / .6
            if u <= 0: continue
            r = rebote(u); x, y = 285 + 510 * (k % 2), 560 + 345 * (k // 2); h = cv2.resize(fondo(f2, f1), (480, 325)); m = tarjeta(480, 325); a = np.dstack([h * m, m]); pega(im, a, 480 / W * (.5 + .5 * r) * q, x, y, 0, min(1, u * 4), sombra=.12)
            pega(im, capa('k_%s_a' % c, 0), .40 * (.5 + .5 * r) * q, x + 26, y + 14, 0, min(1, u * 4)); z = texto((('%d' % (k + 1), 78, 800),), tx); pega(im, z, z.shape[1] / W * q, x - 196, y - 100, 0, min(1, u * 4))
        rotulo(im, (('Comment your number', 80, 800),), TI, t - 4, 1465); rotulo(im, (('3D design. The foldable isn’t built yet.', 42, 700),), '#4a5068', t - 1, 1560)
    im = im * VIN + grano(f); return (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
@functools.lru_cache(4)
def tarjeta(w, h): q = Image.new('L', (w * 2, h * 2)); ImageDraw.Draw(q).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), 80, fill=255); return np.asarray(q.resize((w, h), Image.LANCZOS)).astype(np.float32)[..., None] / 255
if __name__ == '__main__': monta(cuadro, 34, 24)
