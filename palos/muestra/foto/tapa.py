# Pal y la tapa: python tapa.py <toma w_tapa> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
def cuadro(f):
    b = f / 30; im = fondo('#080512', '#33206b').copy(); k = 22 * max(0, 1 - (b - 6.3) / .6) ** 2 if b >= 6.3 else 0; k += 12 * max(0, 1 - (b - 11.5) / .5) if b >= 11.5 else 0; pega(im, capa('w_tapa', min(239, f // 2)), 1.02, W / 2 + k * math.sin(b * 80), 980 + k * math.cos(b * 67))
    for t0, du, l, s in ((-.4, 3.4, 'Pal found the hinge.', 108), (3.4, 2.3, 'Pal. Move.', 170), (6.7, 1.8, '…', 200), (9.7, 1.7, 'He’s fine.', 170), (12., 2.3, 'He’s FINE.', 180), (14.5, 99, 'What’s next for Pal?', 108)): rotulo(im, ((l, s, 800),), NG_, b - t0, 250, du, hal=.6)
    rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#d5d5e2', 9, 1590, hal=.7); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 18, 30)
