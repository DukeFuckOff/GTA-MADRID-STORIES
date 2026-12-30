# De qué lo hacemos: python materiales.py <toma n_mat> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe, dos golpes por material.
from edit import *
Q = [('Gold', '#120c02', '#7a5312'), ('Wood', '#1c130a', '#8a6a45'), ('Marble', '#4b4f58', '#c9ccd3'), ('Lava', '#080302', '#4d1406'), ('Candy', '#a83560', '#ffc4d8'), ('Jade', '#04201a', '#3f8f74'), ('Chocolate', '#2a160d', '#a5795a')]
def cuadro(f):
    b = f / 30
    if b < 14: k = int(b / 2); t = b - 2 * k; n, c0, c1 = Q[k]; im = fondo(c0, c1).copy(); pega(im, capa('n_mat', 30 * k + min(29, int(t * 15))), 1.22 + .10 * (1 - sal(t / .5)), W / 2, 975, 0, 1, .35); rotulo(im, (('%d. %s' % (k + 1, n), 170 if len(n) < 8 else 150, 800),), NG_, t + .1, 270, hal=.55); tinte(im, c1, t, .35, .55); rotulo(im, (('What should it be made of?', 78, 700),), NG_, b + .4, 1460, 5.6, hal=.6)
    else:
        t = b - 14; im = fondo('#07060f', '#2a2350').copy()
        for k, (n, c0, c1) in enumerate(Q):
            s = t + .1 - .1 * k
            if s < 0: continue
            x, y = ((200, 540, 880)[k % 3], (650, 980)[k // 3]) if k < 6 else (540, 1310); e = rebote(s / .4); w, h = 312, 300; c = cv2.resize(fondo(c0, c1, .5, .5), (w, h), interpolation=cv2.INTER_AREA); a = capa('n_mat', 30 * k + 18); z = w * 1.12 / a.shape[1]; q = cv2.warpAffine(a, np.float32([[z, 0, w / 2 - z * a.shape[1] / 2], [0, z, h / 2 + 14 - z * a.shape[0] * .5]]), (w, h), flags=cv2.INTER_AREA); c = c * (1 - q[..., 3:]) + q[..., :3]; m = np.zeros((h, w), np.uint8); cv2.rectangle(m, (26, 0), (w - 27, h - 1), 255, -1); cv2.rectangle(m, (0, 26), (w - 1, h - 27), 255, -1); [cv2.circle(m, p, 26, 255, -1, cv2.LINE_AA) for p in ((26, 26), (w - 27, 26), (26, h - 27), (w - 27, h - 27))]; m = m.astype(np.float32)[..., None] / 255
            pega(im, np.dstack([c * m, m]), w / W * e, x, y, 0, min(1, s / .12)); rotulo(im, ((str(k + 1), 74, 800),), NG_, s, y - 108, x=x - 112, hal=.8)
        rotulo(im, (('Pick a number.', 140, 800),), NG_, t - .7, 270)
    rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1595, hal=.7); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 20, 30)
