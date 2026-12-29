# Plátano para la escala: python platano.py <toma p_platano> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
TX = [(-.4, 2.6, (('How big is it?', 150, 800),)), (3.05, 1.5, (('Banana for scale.', 122, 800),)), (4.6, 1.3, (('6.1 inches wide.', 130, 800),)), (6, .95, (('And a can.', 150, 800),)), (7, .95, (('And a card.', 150, 800),)), (8, .95, (('A coin?', 150, 800),)), (9, .95, (('Okay, stop.', 150, 800),)), (10, 1.7, (('STOP.', 260, 800),)), (12, 99, (('What should I', 124, 800), ('compare next?', 124, 800)))]
GO = (3, 6, 7, 8, 9, 10)
def cuadro(f):
    b = f / 30; im = fondo('#2f86d6', '#cfeaff').copy(); i = min(239, f / 2); a = int(i); q = capa('p_platano', a); q = q if i == a or a >= 239 else (q + capa('p_platano', a + 1)) / 2; g = max([x for x in GO if x <= b] + [-9]); k = 16 * max(0, 1 - (b - g) / .4) ** 2; pega(im, q, 1.02 + (.006 * (b - 16) if b > 16 else 0), W / 2 + k * math.sin(b * 70), 960 + k * math.cos(b * 57))
    for t0, du, l in TX: rotulo(im, l, '#0b1b30', b - t0, 260 if l[0][1] < 200 else 280, du)
    rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#17345a', b - .3, 1590); return (np.clip(im * (.35 + .65 * VIN) + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 19, 30)
