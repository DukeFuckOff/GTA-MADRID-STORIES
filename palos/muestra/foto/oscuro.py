# Edit oscuro: python oscuro.py <tomas o_*> <salida> <musica.wav | golpes>. 90 BPM, 40 fotogramas por golpe.
from edit import *
P = [(0, 2.75, 'o_canto'), (2.75, 5.5, 'o_cams'), (5.5, 8.25, 'o_lado'), (8.25, 11, 'o_cerrado'), (12, 14, 'o_abre'), (16, 20, 'o_final')]
RAP = [('o_canto', 22), ('o_cams', 30), ('o_lado', 26), ('o_abre', 8)]  # cuatro cortes de medio golpe
def cuadro(f):
    b = f / 40; im = np.zeros((H, W, 3), np.float32); B2 = '#ffffff'
    if 11 <= b < 12: rotulo(im, (('It goes on', 84, 500), ('your arm.', 150, 800)), B2, b - 11.05, 800, .95)
    elif 14 <= b < 16: k = int((b - 14) * 2); t = (b - 14) * 2 % 1; n, i = RAP[k]; pega(im, capa(n, i + int(t * 10)), 1.05 + .12 * (1 - sal(t)), W / 2, H * .52)
    else:
        a, z, n = [p for p in P if p[0] <= min(b, 19.99) < p[1]][0]; u = (min(b, 20) - a) / (z - a); N = cuantos(n); g = u * (N - 1)
        if n == 'o_abre' : im += fondo('#000000', '#1b1040') * min(1, (b - 12) * 2)
        if n == 'o_final': im += fondo('#000000', '#1b1040') * (.75 + .25 * math.cos((b - 16) * 1.5))
        pega(im, capa(n, int(g)), 1.03 + .05 * u + (.16 * (1 - sal(b - 12)) if n == 'o_abre' else 0) + .02 * max(0, b - 20), W / 2, H * (.52 if b < 11 else .55), 0, min(1, (b - a) * 6) if a and a < 12 else 1)
        if n == 'o_abre': tinte(im, '#b9a6ff', b - 12, .6, .8)
    im = im * 1.25; im = np.clip(im, 0, 4); im = im / (1 + .18 * im) * 1.12  # un punto más de luz: TikTok se come los negros
    im += .012
    for t0, d, l, y in ((.25, 2.3, (('It was never meant', 96, 600),), 330), (3, 2.3, (('for your pocket.', 104, 700),), 330), (5.8, 2.2, (('Look closer.', 120, 700),), 1400)): rotulo(im, l, B2, b - t0, y, d)
    if b >= 16: rotulo(im, (('Armpal', 230, 800),), B2, b - 16, 280); rotulo(im, (('Would you wear it?', 84, 700),), B2, b - 18, 450)
    if b >= 12: rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#d5d5e2', b - 12.4, 1520)
    if b > 21.6: im *= 1 - .8 * (b - 21.6) / .4
    im = im * VIN + grano(f); return (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 22, 40)
