# El Armpal, del tamaño de un barrio: python ciudad.py <toma c_ciudad> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
@functools.lru_cache(1)
def cielo():
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]; c = lambda h: np.float32(hexa(h)[::-1]) / 255; f = lambda a, b: np.clip((y - a) / (b - a), 0, 1); im = c('#05061a') * (1 - f(0, .3)) + c('#1b1546') * f(0, .3) * (1 - f(.3, .5)) + c('#6d2f7d') * f(.3, .5) * (1 - f(.5, .62)) + c('#e0785f') * f(.5, .62); im = np.repeat(im, W, 1).copy()
    R = np.random.default_rng(4); es = np.zeros_like(im)
    for _ in range(170): x, y_ = R.integers(4, W - 4), int(R.random() ** 1.4 * 700); v = R.random() ** 2 * (1 - y_ / 760); cv2.circle(es, (int(x), y_), 1 + (R.random() < .12), (float(v),) * 3, -1, cv2.LINE_AA)
    return np.maximum(im, es)
def cuadro(f):
    b = f / 30; i = min(239, f / 2); a = int(i); im = cielo().copy(); q = capa('c_ciudad', a); q = q if i == a or b < 10 else (q + capa('c_ciudad', a + 1)) / 2; z = 1 + (.006 * (b - 16) if b > 16 else 0); k = 7 * max(0, 1 - abs(b - 7.2) / 2.2); pega(im, q, z + .01, W / 2 + k * math.sin(b * 41), 960 + k * math.cos(b * 37))
    gl = cv2.GaussianBlur(cv2.resize(np.clip(im - .62, 0, 1), (W // 6, H // 6), interpolation=cv2.INTER_AREA), (0, 0), 9); im = (im + cv2.resize(gl, (W, H)) * .9) * 1.18  # resplandor de las luces
    for t0, du, l, y in ((-.4, 4.6, (('POV: you turn', 128, 800), ('the corner', 128, 800)), 230), (9.4, 3.3, (('Armpal', 220, 800),), 250), (13, 99, (('Which city should', 112, 800), ('it land in?', 112, 800)), 230)): rotulo(im, l, NG_, b - t0, y, du, hal=.7)
    rotulo(im, (('3D animation. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.9); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 19, 30)
