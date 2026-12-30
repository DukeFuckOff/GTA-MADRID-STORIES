# Lluvia de bolas: python bolas.py <toma r_bolas> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
def cuadro(f):
    b = f / 30; im = np.zeros((H, W, 3), np.float32); k = 20 * max(0, 1 - (b - 8.4) / .6) ** 2 if b >= 8.4 else 0; pega(im, capa('r_bolas', min(239, f // 2)), 1.03 + (.007 * (b - 16) if b > 16 else 0), W / 2 + k * math.sin(b * 75), 960 + k * math.cos(b * 61))
    for t0, du, l, s in ((-.4, 3.6, '280 balls. One phone.', 104), (4.2, 3.6, 'Wait for it…', 150), (8.5, 3.2, 'POP.', 280), (12.2, 99, 'What do I drop next?', 108)): rotulo(im, ((l, s, 800),), TI, b - t0, 270, du)
    rotulo(im, (('3D animation. The foldable isn’t built yet.', 46, 700),), TI, 9, 1590); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 18, 30)
