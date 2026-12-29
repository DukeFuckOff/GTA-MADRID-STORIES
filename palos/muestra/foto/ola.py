# Ola de pliegues: python ola.py <tomas f_*> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe. Los golpes están en olas.py.
from edit import *; from olas import *
C = [('titanio', '#9ea3b8', '#eef0f7'), ('negro', '#0a0b10', '#4a4e60'), ('rojo', '#8f2024', '#ff9d92'), ('azul', '#174a9c', '#93c2ff'), ('arena', '#a87a45', '#ffe6bf'), ('claro', '#4b9c93', '#d6f7f0')]
XS, YS = (W / 4, W * 3 / 4), (533, 999, 1465); TW, TH = W // 2, 466
@functools.lru_cache(8)
def azulejo(k): f = fondo(C[k][1], C[k][2], .5, .5); return cv2.resize(f, (TW, TH), interpolation=cv2.INTER_AREA)
def postura(k, v):  # abierto = 104 grados: más allá, el reflejo tapa la pantalla
    return capa('f_' + C[k][0], int(round(max(0, min(1, v)) * 11)))
def cuadro(f):
    b = f / 30; im = np.zeros((H, W, 3), np.float32) + np.float32([.045, .03, .03]); so = [x for x in SOLO if x[0] <= b < x[0] + 1]
    if so:
        g, k = so[0]; t = b - g; v = sal(t / .4) if t < .55 else 1 - sal((t - .55) / .4); im = fondo(C[k][1], C[k][2]).copy(); pega(im, postura(k, v), 1.18 + .05 * v, W / 2, 960 - 20 * v, 0, 1, .4); tinte(im, C[k][2], t, .25, .35)
    else:
        for k in range(6):
            x, y = XS[k % 2], YS[k // 2]; v = abre(k, b); d = min([b - g for g, q, a in EV if q == k and b >= g] + [9]); z = 1 + .07 * max(0, 1 - d / .35) ** 2; x0, y0 = int(x - TW / 2), int(y - TH / 2); s = azulejo(k).copy(); lien = np.zeros((TH, TW, 3), np.float32); a = postura(k, v); e = .53 * z * W / a.shape[1]
            M = np.float32([[e, 0, TW / 2 - e * a.shape[1] / 2], [0, e, TH / 2 + 2 - e * a.shape[0] / 2]]); q = cv2.warpAffine(a, M, (TW, TH), flags=cv2.INTER_AREA); so_ = cv2.GaussianBlur(cv2.resize(q[..., 3], (TW // 6, TH // 6), interpolation=cv2.INTER_AREA), (0, 0), 5); s *= 1 - .4 * cv2.resize(np.roll(so_, 5, 0), (TW, TH))[..., None]; s = s * (1 - q[..., 3:]) + q[..., :3]; d < .3 and np.multiply(s, 1 + .3 * (1 - d / .3), s)
            im[y0:y0 + TH, x0:x0 + TW] = s
    y = 210 if not so else 230
    rotulo(im, (('Sound on.', 92, 800),), NG_, b + .3, y, 5.8); rotulo(im, (('Every snap is a note.', 92, 800),), NG_, b - 6, y, 11.7); b < FIN and rotulo(im, (('Solo.', 150, 800),), NG_, b - 22, y + 20, 5.9, hal=.6); rotulo(im, (('Which one’s yours?', 92, 800),), NG_, b - FIN, y)
    rotulo(im, (('3D design. The foldable isn’t built yet.', 42, 700),), '#ffffff', b + 1, 1735 if not so else 1700, hal=.8 if so else 0)
    return (np.clip(im * (1 if not so else VIN) + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 32, 30)
