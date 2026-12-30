# Los temas de PalOS: python temas.py <tomas y_*> <salida> <musica.wav | golpes>. 150 BPM, 24 fotogramas por golpe, golpe y medio por tema.
from edit import *
Q = [('cosmos', 'Cosmos', '#0b0820', '#5b36b5'), ('solar', 'Solar', '#05101f', '#23507f'), ('aurora', 'Aurora', '#04140f', '#1f7d5c'), ('neon', 'Neon', '#03140d', '#0f6b48'), ('abismo', 'Abyss', '#03141c', '#12718a'), ('onix', 'Onyx', '#060606', '#3c3a37'), ('bunker', 'Bunker', '#031006', '#22692f'), ('orbita', 'Orbit', '#08081a', '#38408f'), ('clasico', 'Classic', '#7f8aa3', '#e8ecf6'), ('alba', 'Dawn', '#a3603f', '#ffd9b8'), ('nubes', 'Clouds', '#7ba3d6', '#e9f4ff'), ('liquido', 'Liquid', '#5ea9c9', '#e2f8ff'), ('cristal', 'Glass', '#6d93b8', '#e6f3ff'), ('armpal', 'Armpal', '#8d96b5', '#f0f2fb')]
NT = len(Q); FI = NT * 1.5
def cuadro(f):
    b = f / 24
    if b < FI: k = int(b / 1.5); t = b - 1.5 * k; n, l, c0, c1 = Q[k]; im = fondo(c0, c1).copy(); CO, HA = (TI, 0) if n in ('clasico', 'nubes', 'liquido', 'cristal', 'armpal') else (NG_, .55); pega(im, capa('y_' + n, 0), 1.04 + .10 * (1 - sal(t / .5)) + .015 * t, W / 2, 925, .03 * (-1) ** k * (1 - sal(t / .5)), 1, .35); rotulo(im, (('%d. %s' % (k + 1, l), 170, 800),), CO, t + .1, 270, hal=HA); tinte(im, c1, t, .35, .55); rotulo(im, (('Same phone. 14 looks.', 88, 700),), CO, b - .4, 1470, 5.4, hal=HA); rotulo(im, (('Keep yours in mind…', 88, 700),), CO, b - 13.5, 1470, 5.4, hal=HA)
    else:
        t = b - FI; CO, HA = NG_, .7; im = fondo('#07060f', '#2a2350').copy()
        for k, (n, l, c0, c1) in enumerate(Q):
            s = t - .07 * k
            if s < 0: continue
            x, y = 145 + 263 * (k % 4) + (263 if k >= 12 else 0), (600, 860, 1120, 1380)[k // 4]; e = rebote(s / .4); w, h = 244, 236; c = cv2.resize(fondo(c0, c1, .5, .5), (w, h), interpolation=cv2.INTER_AREA); a = capa('y_' + n, 0); z = w * 1.12 / a.shape[1]; q = cv2.warpAffine(a, np.float32([[z, 0, w / 2 - z * a.shape[1] / 2], [0, z, h / 2 + 12 - z * a.shape[0] * .5]]), (w, h), flags=cv2.INTER_AREA); c = c * (1 - q[..., 3:]) + q[..., :3]; m = np.zeros((h, w), np.uint8); cv2.rectangle(m, (22, 0), (w - 23, h - 1), 255, -1); cv2.rectangle(m, (0, 22), (w - 1, h - 23), 255, -1); [cv2.circle(m, p, 22, 255, -1, cv2.LINE_AA) for p in ((22, 22), (w - 23, 22), (22, h - 23), (w - 23, h - 23))]; m = m.astype(np.float32)[..., None] / 255
            pega(im, np.dstack([c * m, m]), w / W * e, x, y, 0, min(1, s / .12)); rotulo(im, ((str(k + 1), 62, 800),), NG_, s, y - 84, x=x - 86 + (12 if k > 8 else 0), hal=.8)
        rotulo(im, (('Which one’s yours?', 116, 800),), NG_, t - 1, 260); rotulo(im, (('Comment your number', 80, 700),), '#c9b2ff', t - 2, 400)
    rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), CO, 9, 1595, hal=HA); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, FI + 8, 24)
