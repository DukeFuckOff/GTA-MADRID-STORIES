# Marte: python marte.py <toma c_marte> <salida> <musica.wav | golpes>. 90 BPM, 40 fotogramas por golpe.
from edit import *
AB_ = 112 / 30 * 1.5
@functools.lru_cache(1)
def cielo():
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]; c = lambda h: np.float32(hexa(h)[::-1]) / 255; f = lambda a, b: np.clip((y - a) / (b - a), 0, 1); im = c('#2a1210') * (1 - f(0, .22)) + c('#7a3420') * f(0, .22) * (1 - f(.22, .5)) + c('#f0a060') * f(.22, .5); im = np.repeat(im, W, 1).copy()
    xx, yy = np.meshgrid(np.arange(W), np.arange(H)); d = np.hypot(xx - 800, (yy - 640)); im += np.exp(-(d / 330) ** 2)[..., None] * np.float32([.42, .52, .55]); m = np.clip((44 - d) / 2, 0, 1)[..., None]; im = im * (1 - m) + np.float32([.93, .98, 1]) * m
    R = np.random.default_rng(6)
    for _ in range(90): v = R.random() ** 2; x, y_ = R.integers(4, W - 4), int(R.random() ** 1.6 * 460); es = np.zeros((9, 9, 3), np.float32); cv2.circle(es, (4, 4), 1, (v,) * 3, -1, cv2.LINE_AA); y0 = max(4, y_); im[y0 - 4:y0 + 5, x - 4:x + 5] = np.maximum(im[y0 - 4:y0 + 5, x - 4:x + 5], es[:, :min(9, W - x + 4)])
    return cv2.resize(im, (W, H))
PO = np.random.default_rng(9).uniform(0, 1, (170, 4)).astype(np.float32)
def polvo(b):  # polvo que cruza con el viento: cerca, grande y desenfocado; lejos, fino
    t = b / 1.5; ca = [np.zeros((H, W), np.uint8) for _ in range(3)]
    for x, y, z, w in PO: v = .16 + .5 * z; X = ((x + t * v) % 1.15 - .08) * W; Y = (.28 + .74 * y + .014 * math.sin(t * 2 + w * 20) + .006 * math.sin(t * 5 + w * 60)) * H; q = 2 if z > .9 else int(z > .5); cv2.ellipse(ca[q], ((float(X), float(Y)), (float((5, 9, 34)[q] + 8 * w), float((1.6, 2.4, 20)[q])), -4.), int(90 + 150 * w), -1, cv2.LINE_AA)
    return sum(cv2.GaussianBlur(c, (0, 0), d).astype(np.float32) / 255 * k for c, d, k in zip(ca, (.8, 1.8, 11), (.40, .42, .42)))[..., None] * np.float32([.55, .78, 1])
def cuadro(f):
    b = f / 40; i = min(209, f / 2); a = int(i); q = capa('c_marte', a); q = q if i == a else (q + capa('c_marte', a + 1)) / 2; im = cielo().copy(); q = q.copy(); g = q[..., :3].mean(2, keepdims=True); q[..., :3] = g + (q[..., :3] - g) * .88
    pega(im, q, 1.02 + max(0, b - 10.4) * .006, W / 2, 965); y = np.arange(H, dtype=np.float32)[:, None, None]; im += np.exp(-((y - 700) / 210) ** 2) * np.float32([.10, .15, .22]) * .8 + polvo(b)
    for t0, du, l, y_ in ((-.4, 2.5, (('Day 1 on Mars.', 140, 800),), 270), (2.4, 2.4, (('Wait. What’s that?', 118, 800),), 270), (AB_ + .5, 2.9, (('Armpal', 230, 800),), 270), (9.3, 99, (('Where should I', 120, 800), ('leave the next one?', 108, 800)), 240)): rotulo(im, l, NG_, b - t0, y_, du, hal=.6)
    rotulo(im, (('3D animation. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.7); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 13, 40)
