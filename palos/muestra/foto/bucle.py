# Bucle infinito: python bucle.py <tomas b_*> <salida> <musica.wav | golpes>. 100 BPM, 36 fotogramas por golpe, 4 golpes por Armpal; el último enlaza con el primero.
from edit import *; import json
C = [('titanio', '#b9bcc9', '#f4f5fa'), ('rojo', '#7d1420', '#ff9a8f'), ('azul', '#0b2a66', '#7fb4ff'), ('claro', '#2f8a82', '#d9fbf4'), ('arena', '#94683a', '#ffe9c6'), ('negro', '#08080d', '#4a4d60')]; NC = len(C)
J = json.load(open(D + 'b_titanio.json')); V = np.float32([(x * W, (1 - y) * H) for x, y in J]); AN = H * (V[1, 0] - V[0, 0] + V[2, 0] - V[3, 0]) / (V[3, 1] - V[0, 1] + V[2, 1] - V[1, 1]); I_ = np.float32([(W / 2 - AN / 2, 0), (W / 2 + AN / 2, 0), (W / 2 + AN / 2, H), (W / 2 - AN / 2, H)])
HO = cv2.getPerspectiveTransform(I_, V); HO /= np.cbrt(np.linalg.det(HO)); w_, v_ = np.linalg.eig(HO); vi = np.linalg.inv(v_)
def pot(p): m = (v_ @ np.diag(w_.astype(complex) ** p) @ vi).real; return m / m[2, 2]
def borde():  # contorno de la pantalla en la escena de dentro, con sus esquinas redondas (las del pliegue, rectas)
    r = H * .078; x0, x1 = I_[0, 0], I_[1, 0]; P = []
    for cx, cy, a in ((x0 + r, r, 180), (x1 - r, r, 270)): P += [(cx + r * math.cos(math.radians(a + 6 * i)), cy + r * math.sin(math.radians(a + 6 * i))) for i in range(16)]
    return np.float32(P + [(x1, H), (x0, H)])
BO = borde()
@functools.lru_cache(8)
def tela(k):  # fondo ancho de cada nivel, a 1/8
    a, b = [np.float32(hexa(c)[::-1]) / 255 for c in C[k][1:]]; y, x = np.mgrid[0:H // 8, 0:int(AN) // 8].astype(np.float32); d = np.sqrt(((x - AN / 16) / 125) ** 2 + ((y - H / 16 + 10) / 150) ** 2); d = np.clip(d, 0, 1)[..., None]; d = d * d * (3 - 2 * d); return b * (1 - d) + a * d
LI = dict(flags=cv2.INTER_LINEAR)
def nivel(im, k, M, rec):
    esc = abs(np.linalg.det(M[:2, :2])) ** .5
    if rec is None: m = 1.
    else:
        m = np.zeros((H, W), np.uint8); q = cv2.perspectiveTransform(BO[None], M)[0]; cv2.fillPoly(m, [np.round(np.clip(q, -9000, 9000) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = (m.astype(np.float32) / 255)[..., None]
    f = cv2.warpPerspective(tela(k), M @ np.float64([[8, 0, W / 2 - AN / 2], [0, 8, 0], [0, 0, 1]]), (W, H), borderMode=cv2.BORDER_REPLICATE, **LI); im *= 1 - m; im += f * m
    a = capa('b_' + C[k][0], 0); s = W / a.shape[1]
    if esc < .5: n = 2 if esc > .25 else 4; a = reduce_(k, n); s = W / a.shape[1]
    q = cv2.warpPerspective(a, M @ np.diag([s, s, 1.]), (W, H), flags=cv2.INTER_CUBIC if esc > 1 else cv2.INTER_LINEAR); np.clip(q, 0, 1, q); im *= 1 - q[..., 3:] * m; im += q[..., :3] * m
@functools.lru_cache(16)
def reduce_(k, n): a = capa('b_' + C[k][0], 0); return cv2.resize(a, (a.shape[1] // n, a.shape[0] // n), interpolation=cv2.INTER_AREA)
def reflejo(im, M):  # el brillo del cristal, encima de lo que hay dentro de la pantalla
    m = np.zeros((H, W), np.uint8); q = cv2.perspectiveTransform(BO[None], M @ HO)[0]; cv2.fillPoly(m, [np.round(np.clip(q, -9000, 9000) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    a = capa('b_brillo', 0); s = W / a.shape[1]; b = cv2.warpPerspective(a[..., :3], M @ np.diag([s, s, 1.]), (W, H), **LI); im += .55 * b * (m.astype(np.float32) / 255)[..., None]
def cuadro(f):
    b = f / 36; u = b / 4; k0 = int(u) % NC; p = u % 1; p = p + .045 * math.sin(2 * math.pi * p) * -1; V_ = pot(-p); im = np.zeros((H, W, 3), np.float32)
    for n in range(4): M = V_ @ pot(n) if n else V_; nivel(im, (k0 + n) % NC, M, None if not n else 1); n < 3 and reflejo(im, M)
    for t0, du, l in ((.15, 5.2, 'Wait for the end.'), (6, 4.6, 'Almost there…'), (11.5, 4.6, 'Any second now…'), (17, 6.6, 'There is no end.')): rotulo(im, ((l, 122, 800),), NG_, b - t0, 235, du, hal=.75)
    rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.9); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 4 * NC, 36)
