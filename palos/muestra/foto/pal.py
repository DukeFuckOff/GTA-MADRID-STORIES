# Pal se escapa: python pal.py <toma w_pal> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
def cuadro(f):
    b = f / 30; im = fondo('#080512', '#33206b').copy(); i = min(269, f / 2); a = int(i); q = capa('w_pal', a); q = q if i == a else (q + capa('w_pal', a + 1)) / 2; k = 14 * max(0, 1 - abs(b - 9.5) / .35) + 9 * max(0, 1 - max(0, b - 14.95) / .3) * (b > 14.9); pega(im, q, 1.02, W / 2 + k * math.sin(b * 80), 980 + k * math.cos(b * 67))
    for t0, du, l, y in ((-.4, 1.8, (('This is Pal.', 150, 800),), 250), (1.6, 2.2, (('He got out.', 160, 800),), 250), (5.7, 2.1, (('Pal, no.', 160, 800),), 250), (10., 2.4, (('hi.', 260, 800),), 1440), (15.4, 99, (('Should I let him', 122, 800), ('out again?', 122, 800)), 230)): rotulo(im, l, NG_, b - t0, y, du, hal=.7)
    rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#d5d5e2', 9, 1590, hal=.7); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 20, 30)
