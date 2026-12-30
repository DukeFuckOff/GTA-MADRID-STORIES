# Encuentra al que duerme: python busca.py <toma q_busca> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe. El dormido cae en (DX, DY).
from edit import *
DX, DY = 870, 1155
def cuadro(f):
    b = f / 30; i = 0 if b < 12 else min(12, int((b - 12) * 13)) if b < 14.6 else min(23, 13 + int((b - 14.6) * 11)); z = 1 + .012 * min(b, 12) / 12 + 1.0 * (sal((b - 12.1) / .8) if b > 12.1 else 0) * (1 - ent((b - 15.9) / .8)); v = min(1, max(0, (z - 1.012) / 1.0)); im = np.zeros((H, W, 3), np.float32); ox, oy = W / 2 + (680 - DX) * v, H / 2 + (980 - DY) * v  # el punto se acerca al centro, sin enseñar el borde
    pega(im, capa('q_busca', i), z, ox + (DX - W / 2) * (1 - z), oy + (DY - H / 2) * (1 - z)); y = np.arange(H, dtype=np.float32)[:, None, None]; im *= 1 - .62 * np.clip((y - 1320) / 130, 0, 1) * np.clip((1760 - y) / 130, 0, 1) - .45 * np.clip((430 - y) / 130, 0, 1)
    if 12.1 < b < 14.5: X, Y = DX + ox - W / 2, DY + oy - H / 2; r = 105 + 260 * (1 - sal((b - 12.1) / .5)); m = np.zeros((H, W), np.uint8); cv2.circle(m, (int(X * 16), int(Y * 16)), int(r * 16), 255, 12, cv2.LINE_AA, 4); m = m[..., None].astype(np.float32) / 255; im = im * (1 - m) + np.float32([.42, .84, 1]) * m
    for t0, du, l, y_ in ((-.4, 12.3, (('One of them is asleep.', 94, 800), ('Find him.', 118, 800)), 210), (12.4, 2.1, (('There.', 200, 800),), 260), (14.7, 1.6, (('Oops. Sorry.', 150, 800),), 260), (16.4, 99, (('How fast did', 118, 800), ('you find him?', 118, 800)), 220)): rotulo(im, l, NG_, b - t0, y_, du, hal=.7)
    if 2 <= b < 12: n = 5 - int((b - 2) / 2); t = (b - 2) % 2; rotulo(im, ((str(n), int(190 + 50 * (1 - sal(t / .4))), 800),), '#ffd76a', t + .15, 1465, hal=.8)
    rotulo(im, (('3D animation. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.9); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 20, 30)
