# Un día entero en 8 s: python dia.py <toma c_dia> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe. Antes: python noche.py <carpeta> pantalla c_dia 0 1
from edit import *
import nochevieja as nv
nv.PA = {'p': np.load(sys.argv[1] + '/_pantalla_c_dia.npz')['p'], 'f0': 0}  # cámara quieta: vale la misma para todos
QUE = [(7, 9.2, 'Alarm.'), (9.2, 11.6, 'Maps.'), (11.6, 14, 'Notes.'), (14, 16.4, 'Timer.'), (16.4, 18.9, 'Music.'), (18.9, 21.4, 'Torch.'), (21.4, 24, 'Rest.')]
def cuadro(f):
    b = f / 30; i = min(239, f / 2); a = int(i); q = capa('c_dia', a); q = (q if i == a or a == 239 else (q + capa('c_dia', a + 1)) / 2).copy(); h = 7 + 17 * min(1, i / 205); m = int(h * 4) * 15; hora = '%02d:%02d' % (m // 60 % 24, m % 60); q = nv.reloj(q, 0, hora, 'Sunday 27 December')
    im = np.zeros((H, W, 3), np.float32); pega(im, q, 1.0 + .0025 * b, W / 2, H / 2); g = im.mean(2, keepdims=True); im = np.maximum(0, g + (im - g) * 1.35) * .94; fin = 16
    if b < fin:
        rotulo(im, ((hora, 230, 800),), NG_, 9, 270, hal=.75)
        for h0, h1, t in QUE: t0 = (h0 - 7) / 17 * 205 / 15; t1 = (h1 - 7) / 17 * 205 / 15 if h1 < 24 else fin - .1; rotulo(im, ((t, 130, 800),), NG_, b - t0 + (.4 if h0 == 7 else 0), 1440, t1 - t0 + (.4 if h0 == 7 else 0), hal=.85)
    else: rotulo(im, (('What would you', 118, 800), ('use it for first?', 118, 800)), NG_, b - fin, 250, hal=.75)
    rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.9); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 19, 30)
