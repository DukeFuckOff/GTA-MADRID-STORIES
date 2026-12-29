# "POV: it's 2030": python sitios.py <tomas s_*> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe.
from edit import *
S = [('cocina', 'Breakfast.'), ('terraza', 'Work.'), ('patio', 'Lunch break.'), ('bosque', 'Weekend.'), ('playa', 'Golden hour.'), ('gamer', 'One last game.'), ('calle', 'The way home.'), ('noche', 'Goodnight.')]
def foto(n, z, x=0, y=0, g=0): im = np.zeros((H, W, 3), np.float32); return pega(im, capa('s_' + n, 0), z, W / 2 + x, H / 2 + y, g)
def velo(im, a=.5, b=.55):
    s = np.ones((H, 1, 1), np.float32); s[:640, 0, 0] = np.linspace(1 - a, 1, 640); s[1330:, 0, 0] = np.linspace(1, 1 - b, H - 1330); im *= s
def cuadro(f):
    b = f / 30; mano = lambda k: 5 * math.sin(b * 1.7 * k) + 3 * math.sin(b * 3.1 * k + 1)  # pulso de llevar el móvil en la mano
    if b < 16:
        k = int(b / 2); t = b % 2; n, l = S[k]; d = 1 if k % 2 else -1; im = foto(n, 1.09 + .22 * (1 - sal(t / .7, 4)) + .02 * t, d * (60 * (1 - sal(t / .6)) - 10 * t) + mano(1), mano(1.3), d * .02 * (1 - sal(t / .6))); velo(im)
        u = b % 2
        if u > 1.8: im = cv2.blur(im, (int(1 + 160 * ((u - 1.8) / .2) ** 2), 1))  # barrido de cámara entre sitios
        elif u < .16 and k: im = cv2.blur(im, (int(1 + 160 * (1 - u / .16) ** 2), 1))
        rotulo(im, (('POV: it’s 2030', 150, 800),), NG_, b + .4, 250, 4.35, hal=.6); rotulo(im, ((l, 128, 800),), NG_, t - .15, 1440 if b < 4 else 270, 1.8, hal=.8)
    elif b < 20:
        k = int((b - 16) * 2);  # de claro a oscuro, para que no parpadee
        t = (b - 16) * 2 % 1; im = foto(S[[0, 1, 2, 3, 4, 5, 6, 7][k]][0], 1.06 + .14 * (1 - sal(t)), mano(2), mano(2)); velo(im); rotulo(im, (('Same phone.', 150, 800),), NG_, b - 16, 270, 4, hal=.7)
    else:
        t = b - 20; im = foto('calle', 1.05 + .16 * (1 - sal(t)) + .012 * t, mano(.6), 70 + mano(.7)); velo(im, .55, .65); rotulo(im, (('Always on', 150, 800), ('your arm.', 150, 800)), NG_, t, 330, 2.9, hal=.9); rotulo(im, (('Armpal', 230, 800),), NG_, t - 3, 260, hal=.9); rotulo(im, (('Would you wear it?', 84, 700),), NG_, t - 3.6, 430, hal=.95); tinte(im, '#ffffff', t, .5, .7)
        if t > 6.6: im *= 1 - .8 * (t - 6.6) / .4
    rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), '#e6e6ee', b - .3, 1580, hal=.9)
    im = im * VIN + grano(f); return (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 27, 30)
