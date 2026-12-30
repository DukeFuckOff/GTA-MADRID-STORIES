# Dominó: python domino.py <toma d_domino> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
CH = (14 + 4.6 * 21.98) / 15  # golpe en el que la última ficha choca con el Armpal
def cuadro(f):
    b = f / 30; i = min(239, f / 2); a = int(i); im = np.zeros((H, W, 3), np.float32); q = capa('d_domino', a); q = q if i == a or b < 11 else (q + capa('d_domino', a + 1)) / 2; k = 26 * max(0, 1 - (b - CH) / .6) ** 2 if b >= CH else 0; pega(im, q, 1.03 + (.007 * (b - 16) if b > 16 else 0), W / 2 + k * math.sin(b * 75), 960 + k * math.cos(b * 61))
    for t0, du, l, y in ((-.4, 3.4, (('Watch the last one.', 116, 800),), 250), (3.4, 4., (('Every phone falls.', 122, 800),), 250), (CH + .9, 3.2, (('Not this one.', 150, 800),), 250), (12.3, 99, (('Would you wear it?', 116, 800),), 250)): rotulo(im, l, NG_, b - t0, y, du, hal=.75)
    rotulo(im, (('3D animation. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.8); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 18, 30)
