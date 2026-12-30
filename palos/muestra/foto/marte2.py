# Pal en Marte: python marte2.py <toma c_marte2> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe. El cielo y el polvo son los de marte.py.
from edit import *
from marte import cielo, polvo
def cuadro(f):
    b = f / 30; a = min(239, f // 2); q = capa('c_marte2', a).copy(); im = cielo().copy(); g = q[..., :3].mean(2, keepdims=True); q[..., :3] = g + (q[..., :3] - g) * .88; k = 20 * max(0, 1 - (b - 10.75) / .6) ** 2 if b >= 10.75 else 0
    if 6.4 < b < 9.6:  # el puntito que cruza el cielo es él
        u = (b - 6.4) / 3.2; c = np.zeros((H, W), np.uint8); x, y = 60 + 960 * u, 640 - 190 * math.sin(math.pi * u); cv2.circle(c, (int(x * 16), int(y * 16)), 21 * 16, 255, -1, cv2.LINE_AA, 4); m = c.astype(np.float32)[..., None] / 255; im = im * (1 - m) + np.float32([.95, .55, .78]) * m
        for s in (-1, 1): cv2.circle(im, (int(x + 7 * s), int(y)), 4, (.05, .02, .05), -1, cv2.LINE_AA)
    pega(im, q, 1.02, W / 2 + k * math.sin(b * 75), 965 + k * math.cos(b * 61)); y = np.arange(H, dtype=np.float32)[:, None, None]; im += np.exp(-((y - 700) / 210) ** 2) * np.float32([.10, .15, .22]) * .6 + polvo(b * .75)
    for t0, du, l, y_ in ((-.4, 2.9, (('Day 2 on Mars.', 132, 800), ('Pal came too.', 100, 700)), 230), (3., 1.8, (('Low gravity, Pal.', 124, 800),), 260), (5.7, 1.9, (('Uh…', 200, 800),), 270), (7.8, 2.3, (('Pal?', 220, 800),), 270), (11., 1.7, (('Again.', 200, 800),), 270), (14.6, 99, (('What should he', 118, 800), ('pack for day 3?', 118, 800)), 230)): rotulo(im, l, NG_, b - t0, y_, du, hal=.6)
    rotulo(im, (('3D animation. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.7); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 18, 30)
