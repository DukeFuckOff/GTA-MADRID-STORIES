# El Armpal se monta solo: python monta.py <tomas m_monta> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
MA = [(1, '#ffffff'), (6, None), (8, None), (10, None), (12, None), (16, '#8f6bff')]
def cuadro(f):
    b = f / 30; esc = [a for a, _ in MA if a <= b and a not in (1,)]; e0 = esc[-1] if esc else 0; t = b - e0
    im = fondo('#6f7fae', '#dbe4fa').copy() if b < 16 else fondo('#05040d', '#4b2f9e').copy()
    if 16 <= b < 16.6: k = (b - 16) / .6; im = fondo('#6f7fae', '#dbe4fa') * (1 - k) + im * k
    z = 1.0 + (.12 * (1 - sal(t / .7)) if e0 else 0) + .006 * t; golpe = [g for g in GO if 0 <= b - g < .35]; q = 7 * (1 - (b - golpe[-1]) / .35) ** 2 if golpe else 0
    if b < 6: z = .9 + .006 * b
    if b >= 20: z += .012 * (b - 20)
    pega(im, capa('m_monta', int(b * 15)), z, W / 2, H * (.565 if b < 6 else .5 if b < 15 else .5 + .04 * sal((b - 15) / 1.5)) + q * math.cos(b * 60), 0, 1, sombra=.22 if b < 15.8 else 0)
    if b < 5.6: rotulo(im, (('Nobody’s touching it.', 96, 800),), TI, b + .3, 210, 5.8)
    elif 6 <= b < 8: im *= 1 - .82 * np.exp(-((np.arange(H, dtype=np.float32) - 1480) / 150) ** 4)[:, None, None] * min(1, (b - 6) / .2, (8 - b) / .2); rotulo(im, (('3 cameras. 1 flash.', 104, 800),), NG_, b - 6, 1480, 1.95)
    elif 8 <= b < 10: rotulo(im, (('Folding screen.', 120, 800),), TI, b - 8.75, 260, 1.2)
    elif 10 <= b < 12: rotulo(im, (('SIM. USB-A. USB-C.', 108, 800),), TI, b - 10, 260, 1.95)
    elif 12 <= b < 15.9: rotulo(im, (('Now the best part…', 104, 800),), TI, b - 12, 230, 3.8)
    if b >= 16: rotulo(im, (('Armpal', 230, 800),), NG_, b - 16.1, 260); rotulo(im, (('Would you wear it?', 84, 700),), NG_, b - 18, 430); rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#d5d5e2', b - 16.6, 1530); tinte(im, '#b9a6ff', b - 16, .5, .8)
    im = im * VIN + grano(f); return (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
GO = [1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 9, 10.5, 11, 11.25, 11.5, 12, 13, 14, 14.5]
if __name__ == '__main__': monta(cuadro, 22, 30)
