# Pal se multiplica: python pales.py <toma r_pales> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
def cuadro(f):
    b = f / 30; im = np.zeros((H, W, 3), np.float32); k = min(1, max(0, (b - 6) / 3)) * 7 * (b < 10.2); pega(im, capa('r_pales', min(239, f // 2)), 1.03 + (.05 * sal((b - 13.1) / .5) if b > 13.1 else 0), W / 2 + k * math.sin(b * 75), 960 + k * math.cos(b * 61))
    rotulo(im, (('He doubles every beat.', 94, 800),), NG_, b + .5, 250, 1.4, hal=.6)
    if 1 <= b < 10.6: n = 2 ** max(0, min(8, int(b) - 1)); t = b - min(9, int(b)); rotulo(im, ((str(n), int(300 + 70 * (1 - sal(t / .4))), 800),), NG_, t + .15, 290, hal=.6)
    for t0, du, l, y in ((10.8, 2.1, (('Oh no.', 200, 800),), 270), (13.2, 2.5, (('They know.', 180, 800),), 270), (15.9, 99, (('Would you keep', 118, 800), ('all of them?', 118, 800)), 240)): rotulo(im, l, NG_, b - t0, y, du, hal=.6)
    rotulo(im, (('3D animation. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.8); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 20, 30)
