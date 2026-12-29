# ¿Qué es esto?: python que.py <toma q_que> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe (empieza en el golpe 1): 16 golpes de adivinanza y 6 de respuesta.
from edit import *
def cuadro(f):
    f += 30; b = f / 30; im = fondo('#04040a', '#1d1a38').copy(); b >= 13.4 and np.add(im, (fondo('#05040d', '#4b2f9e') - im) * sal((b - 13.4) / 1.5), im)
    i = f / 2; a = int(i); u = i - a; n = 'q_que'; q = capa(n, a); q = q if u < .1 or a >= 239 else (q + capa(n, a + 1)) / 2; z = 1 + (.012 * (b - 16) if b > 16 else 0); pega(im, q, z)
    im *= 1 - .6 * np.clip((520 - np.arange(H, dtype=np.float32)) / 520, 0, 1)[:, None, None]
    rotulo(im, (('What is this?', 150, 800),), NG_, b + .3, 250, 13.6)
    if b < 13.4:
        s = max(1, 6 - int((b - 1) / 2)); t = (b - 1) % 2; rotulo(im, ((str(s), 250, 800),), '#b79bff', t + .02 if b > 3 else b, 1470, 9); P = Image.new('L', (300, 300)); ImageDraw.Draw(P).arc((14, 14, 286, 286), -90, -90 + 360 * (1 - (b - 1) / 12.4), fill=255, width=16); m = np.asarray(P).astype(np.float32)[..., None] / 255; r = im[1330:1630, W // 2 - 150:W // 2 + 150]; r *= 1 - m; r += m * np.float32([1, .61, .72])
    rotulo(im, (('Armpal', 230, 800),), NG_, b - 14, 250); rotulo(im, (('A phone you wear on your arm.', 72, 700),), NG_, b - 15, 420); rotulo(im, (('Did you guess it?', 104, 800),), NG_, b - 17.5, 1440); rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#d5d5e2', b - 14, 1580); tinte(im, '#8b5cff', b - 13.4, .6, .6)
    return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 22, 30)
