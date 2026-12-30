# Zoom infinito en bucle: python infinito.py <fotos i_*> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe, 3 golpes por nivel, 8 niveles y vuelve al primero.
# Antes: python noche.py <carpeta> pantalla i_titanio 0 1 (dice dónde cae la pantalla en la foto)
from edit import *
import sys
Q = [('titanio', '#1a1440', '#6a4fd0'), ('oro', '#120c02', '#8a5f18'), ('azul', '#0a2a66', '#6fb0ff'), ('caramelo', '#a83560', '#ffc4d8'), ('negro', '#050507', '#454a5e'), ('jade', '#04201a', '#3f8f74'), ('rojo', '#5e0f14', '#ff8d80'), ('nogal', '#1c130a', '#a37f55')]
PN = np.load(sys.argv[1] + '/_pantalla_i_titanio.npz')['p'][0][:, 2:] * (W, H); PW, PH = PN[1, 0] - PN[0, 0], PN[3, 1] - PN[2, 1]; CX, CY = PN[2, 0], (PN[2, 1] + PN[3, 1]) / 2; E = PH / W * 1.012; LA = int(math.ceil(PW / E / 2) * 2) + 4  # lienzo de cada nivel: tan largo como la pantalla girada
S = np.float64([[0, -E, CX + E * H / 2], [E, 0, CY - E * W / 2], [0, 0, 1]])  # de un nivel al de fuera: encoger y girar 90°
FP = np.linalg.solve(np.eye(2) - S[:2, :2], S[:2, 2])
def pot(u): c, s, e = math.cos(u * math.pi / 2), math.sin(u * math.pi / 2), E ** u; M = np.eye(3); M[:2, :2] = e * np.float64([[c, -s], [s, c]]); M[:2, 2] = FP - M[:2, :2] @ FP; return M
Z = 1.5  # las fotos van a más tamaño, para que aguanten el zoom
@functools.lru_cache(8)
def nivel(k):
    n, c0, c1 = Q[k]; w, h = int(W * Z), int(LA * Z); im = cv2.resize(fondo(c0, c1), (w, h)); a = cv2.resize(capa('i_' + n, 0), (w, int(H * Z)), interpolation=cv2.INTER_AREA); y = (h - a.shape[0]) // 2; al = a[..., 3:]; so = cv2.GaussianBlur(cv2.copyMakeBorder(a[..., 3], y, h - y - a.shape[0], 0, 0, cv2.BORDER_CONSTANT), (0, 0), 40)[..., None]; im = im * (1 - .4 * np.roll(so, 40, 0)); im[y:y + a.shape[0]] = im[y:y + a.shape[0]] * (1 - al) + a[..., :3]; return im
def cuadro(f):
    t = f / 90; k = int(t); u = t - k; V = np.linalg.inv(pot(u)); im = np.zeros((H, W, 3), np.float32); yo = (LA - H) / 2
    for j in range(-1, 5):
        M = V @ (np.linalg.inv(S) if j < 0 else np.linalg.matrix_power(S, j)) @ np.float64([[1 / Z, 0, 0], [0, 1 / Z, -yo], [0, 0, 1]]); g = nivel((k + j) % 8); e = math.hypot(M[0, 0], M[1, 0])
        if e < .5: q = max(1, int(.7 / e)); g = cv2.resize(g, (g.shape[1] // q, g.shape[0] // q), interpolation=cv2.INTER_AREA); M = M @ np.diag([int(W * Z) / g.shape[1], int(LA * Z) / g.shape[0], 1])
        r = np.zeros(g.shape[:2], np.float32); ra = max(1, int(g.shape[1] * .085)); cv2.rectangle(r, (0, ra), (g.shape[1], g.shape[0] - ra), 1, -1); cv2.rectangle(r, (0, 0), (g.shape[1] - ra, g.shape[0]), 1, -1); [cv2.circle(r, (g.shape[1] - ra, y), ra, 1, -1, cv2.LINE_AA) for y in (ra, g.shape[0] - ra)]; r[ra:-ra] = 1
        a = cv2.warpAffine(r, M[:2], (W, H), flags=cv2.INTER_LINEAR)[..., None]; c = cv2.warpAffine(g, M[:2], (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); im = im * (1 - a) + c * a
    rotulo(im, (('How deep does it go?', 104, 800),), NG_, 9, 250, hal=.9); rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.9); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 24, 30)
