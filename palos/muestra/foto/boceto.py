# Del plano a lo real: python boceto.py <tomas x_barro y x_real> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe. Las líneas salen de la toma de barro.
from edit import *
def pl(n, i): im = np.zeros((H, W, 3), np.float32); a = capa(n, i); q = cv2.warpAffine(a, np.float32([[W / a.shape[1] * 1.04, 0, -W * .02], [0, W / a.shape[1] * 1.04, -H * .02 + 40]]), (W, H), flags=cv2.INTER_CUBIC); return np.clip(q, 0, 1)
@functools.lru_cache(1)
def papel():
    im = fondo('#0a2350', '#1c4f9c').copy()
    for s, v in ((54, .035), (270, .08)): im[::s] += v; im[:, ::s] += v
    return im
def plano(q, t):
    g = (q[..., :3].mean(2) * 255 + 0 * q[..., 3]).astype(np.uint8); e = cv2.Canny(cv2.GaussianBlur(g, (0, 0), 1.2), 14, 38) | cv2.Canny((q[..., 3] * 255).astype(np.uint8), 60, 160); e = cv2.GaussianBlur(cv2.dilate(e, np.ones((2, 2), np.uint8)).astype(np.float32) / 255, (0, 0), .8); y = np.arange(H, dtype=np.float32)[:, None]; im = papel().copy(); im *= 1 - .35 * q[..., 3:]
    m = np.clip((260 + 1500 * t - y) / 60, 0, 1) if t < 1.1 else 1.; e = np.clip(e * 1.25, 0, 1) * m; gl = cv2.GaussianBlur(e, (0, 0), 7) * .8; im += (e + gl)[..., None] * np.float32([1, .93, .8]); return im
def cuadro(f):
    b = f / 30; i = int(min(149, f / 2)); ba = pl('x_barro', i); re = pl('x_real', i) if b > 5.2 else None
    a = plano(ba, (b + .5) / 1.6) if b < 3.9 else None; c = fondo('#8d857b', '#ddd5ca') * (1 - ba[..., 3:]) + ba[..., :3] if b > 3 and b < 6.3 else None; r = None
    if re is not None: k = ent((b - 7.35) * 3, 1); r = (fondo('#8a90a4', '#e8ebf4') * (1 - k) + fondo('#05040d', '#4b2f9e') * k) * (1 - re[..., 3:]) + re[..., :3]
    im = a if b < 3.2 else c if b < 5.5 else r
    for t0, x, y in ((3.2, a, c), (5.5, c, r)):  # barrido con una línea de luz
        u = (b - t0) / .7
        if 0 <= u < 1: l = sal(u, 2) * (H + 300) - 150; yy = np.arange(H, dtype=np.float32)[:, None, None] - .18 * (np.arange(W, dtype=np.float32)[None, :, None] - W / 2); m = np.clip((l - yy) / 3, 0, 1); im = x * (1 - m) + y * m + np.exp(-((yy - l) / 14) ** 2) * np.float32([1, .9, .8]) * .9
    im = im.copy(); z = lambda t0: b - t0; ti = TI if 3.6 < b < 7.4 else NG_; h = 0 if ti == TI else .5
    for t0, du, l in ((-.4, 3.5, 'First, a drawing.'), (3.7, 1.8, 'Then, a shape.'), (6., 1.35, 'Then, a body.'), (7.5, 2.6, 'Then, a soul.'), (10.4, 99, 'Would you wear it?')): rotulo(im, ((l, 126 if len(l) < 18 else 112, 800),), ti, b - t0, 270, du, hal=h)
    tinte(im, '#8b5cff', b - 7.4, .5, .7); rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), ti, 9, 1590, hal=h); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 15, 30)
