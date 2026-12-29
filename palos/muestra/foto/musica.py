# Música y efectos de los edits, hechos desde cero: python musica.py salida.wav [edit|oscuro|colores]
import numpy as np, sys, wave
SR = 48000; R = np.random.default_rng(7)
def pista(bpm, golpes):  # prepara las variables de una canción nueva
    global B, N, mix, sec, duck; B = SR * 60 // bpm; N = golpes * B + SR // 4; mix = np.zeros((N, 2)); sec = np.zeros((N, 2)); duck = np.ones(N)
def pon(t, x, v=1, pan=0, bus=None):
    i = int(t * B); b = mix if bus is None else bus; x = x[:max(0, N - i)]; b[i:i + len(x), 0] += x * v * min(1, 1 - pan); b[i:i + len(x), 1] += x * v * min(1, 1 + pan)
T = lambda s: np.arange(int(s * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filtro(x, a, b): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * np.clip((f - a * .8) / (a * .2 + 1), 0, 1) * np.clip((b * 1.2 - f) / (b * .2), 0, 1), len(x))
def bombo(): t = T(.32); f = 48 + 170 * np.exp(-t * 38); return np.tanh(3.2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)) + filtro(R.normal(size=len(t)), 2500, 9000) * np.exp(-t * 260) * .5
def bajo(m, s, a=None):  # 808 saturado, con deslizamiento
    t = T(s); f = hz(m) * np.ones(len(t)) if a is None else hz(m + (a - m) * np.clip((t / s - .45) * 4, 0, 1)); w = np.sin(2 * np.pi * np.cumsum(f) / SR); x = np.tanh(5 * w * np.exp(-t * 2.2)); return x * np.minimum(1, t * 400) * np.minimum(1, (s - t) * 80)
def cencerro(m, s=.3): t = T(s); x = sum(np.sign(np.sin(2 * np.pi * hz(m) * k * t)) for k in (1, 1.504)) * .5; return filtro(x, 500, 7000) * (np.exp(-t * 11) * .8 + np.exp(-t * 60) * .6)
def palma(): t = T(.24); e = np.exp(-t * 22) + sum(np.exp(-np.abs(t - d) * 700) * .7 for d in (.0, .011, .023)); return filtro(R.normal(size=len(t)), 900, 8500) * e * .9
def plato(s=.05, g=80): t = T(s); return filtro(R.normal(size=len(t)), 7500, 14500) * np.exp(-t * g)
def aire(s, sube=True): t = T(s); u = t / s; x = R.normal(size=len(t)); lo, hi = filtro(x, 250, 1200), filtro(x, 2000, 9000); e = u ** 2.2 if sube else (1 - u) ** 2; return (lo * (1 - e) + hi * e) * e * np.minimum(1, (s - t) * 200)
def golpe(): t = T(1.4); return np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t * 7)) / SR)) * np.exp(-t * 2.8) + filtro(R.normal(size=len(t)), 300, 6000) * np.exp(-t * 5) * .55
def clic(f=2600, g=300): t = T(.05); return (np.sin(2 * np.pi * f * t) * .5 + filtro(R.normal(size=len(t)), 1500, 9000)) * np.exp(-t * g)
def obturador(): x = np.zeros(int(.16 * SR)); a = clic(1900, 220); x[:len(a)] += a; i = int(.07 * SR); x[i:i + len(a)] += a * .8; return x
def stab(ns, s): t = T(s); x = sum(((hz(n) * d * t + p) % 1 * 2 - 1) for n in ns for d, p in ((1, 0), (1.006, .3), (.994, .7))) / len(ns) / 3; return filtro(x, 200, 5200) * np.exp(-t * 5)
def agacha(b, hondo=.25, largo=.42):  # el bombo aparta lo demás
    i = int(b * B); m = B // 2; e = np.clip(np.arange(m) / (B * largo), 0, 1) ** .7; duck[i:i + m] = np.minimum(duck[i:i + m], (hondo + (1 - hondo) * e)[:max(0, N - i)])
def capa_(ns, s, corte=900, v=.3, sube=.3):  # colchón de sierras desafinadas
    t = T(s); x = sum(((hz(n) * d * t + p) % 1 * 2 - 1) for n in ns for d, p in ((1, 0), (1.004, .3), (.997, .7), (2.003, .1))) / len(ns) / 4; return filtro(x, 60, corte) * np.minimum(1, t / (s * sube)) * np.minimum(1, (s - t) / .4) * v
def piano(m, s=2.5): t = T(s); return sum(np.sin(2 * np.pi * hz(m) * k * t * (1 + .0004 * k * k)) * np.exp(-t * (1.6 + k * .9)) / k ** 1.4 for k in range(1, 9)) * np.minimum(1, t * 300)
def lata(m, s=.18): t = T(s); return np.sin(2 * np.pi * hz(m) * t + 2.2 * np.sin(2 * np.pi * hz(m) * 2 * t) * np.exp(-t * 25)) * np.exp(-t * 16)
def cierra(sal, eco=.1):
    global mix; mix += sec * duck[:, None]; e = np.zeros_like(mix); d = B * 3 // 4; e[d:] = sec[:-d, ::-1] * eco; e[2 * d:] += sec[:-2 * d] * eco * .5; mix += e * duck[:, None]
    x = np.tanh(mix * .95); x = np.stack([filtro(x[:, c], 25, 15500) for c in (0, 1)], 1); n = int(.12 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; x *= .8 / np.abs(x).max()
    w = wave.open(sal, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); print(N / SR)
def edit():
    pista(180, 46)
    GR = [29, 29, 32, 27]
    # intro: marcador que sube, y la carta
    for k in range(5):
        pon(k, bombo(), .35); pon(k, stab([53, 56, 60], .3), .28); [pon(k + j / 3, clic(900 + 130 * (k * 3 + j), 160), .22, pan=(-1) ** j * .4) for j in range(3)]
    pon(4.4, aire(.2), .3); pon(5, golpe(), .75); pon(5, clic(500, 60), .7); [pon(5 + i * .25, cencerro(72 + (0, 3, 7, 12)[i % 4] + 12 * (i // 4), .2), .3) for i in range(8)]
    pon(5.2, aire(.93), .75); [pon(7 + i / 6, palma(), .15 + i * .07) for i in range(5)]
    # drop
    D = 8
    for c in range(8):
        b = D + c * 4; g = GR[c // 2 % 4]; brk = c == 6
        for q in ([0, 1.5, 2, 3.5] if c % 2 == 0 else [0, .75, 2, 2.75, 3.5]) if not brk else [0, 2]: pon(b + q, bombo(), .95); i = int((b + q) * B); e = np.clip(np.arange(B // 2) / (B * .42), 0, 1) ** .7; duck[i:i + B // 2] = np.minimum(duck[i:i + B // 2], .25 + .75 * e[:N - i])
        pon(b, bajo(g, 1.5 * B / SR), .62, bus=sec); pon(b + 1.5, bajo(g, .5 * B / SR), .55, bus=sec); pon(b + 2, bajo(g, 2 * B / SR, g + (12 if c % 2 else 3)), .6, bus=sec)
        for q in (1, 3): pon(b + q, palma(), .55)
        for q in range(8): pon(b + q / 2, plato(), .2 + .08 * (q % 2), pan=.25 * (-1) ** q)
        if c % 2: [pon(b + 3 + j / 6, plato(.03, 140), .2) for j in range(6)]
        M = [(0, 65), (.75, 65), (1.5, 68), (2, 65), (2.75, 63), (3.25, 60)] if c % 2 == 0 else [(0, 65), (.75, 72), (1.5, 70), (2, 68), (2.5, 65), (3, 63), (3.5, 60)]
        for q, m in M: pon(b + q, cencerro(m + (12 if c >= 4 and q in (.75, 2) else 0)), .34, pan=.15, bus=sec); pon(b + q, cencerro(m, .22), .1, pan=-.6, bus=sec)
        pon(b, stab([g + 24, g + 31, g + 36], .6), .22, bus=sec)
    for b in (8, 24): pon(b, golpe(), .7); pon(b, plato(1.2, 3.5), .28)
    # cada corte: un soplo que llega justo al golpe; y los sonidos del aparato
    for b in (12, 14, 16, 18, 20, 24, 28, 30, 32, 36, 40): pon(b - .75, aire(.25), .34, pan=(-1) ** (b // 2) * .3)
    for b, f in ((13, obturador), (13.5, obturador)): pon(b, f(), .6)
    pon(16.15, clic(1500, 90), .6); [pon(18 + q, clic(1100, 170), .65) for q in (.3, .8, 1.3)]; pon(20.9, clic(420, 60), .7); pon(23, clic(700, 90), .5); [pon(24 + i / 2, obturador(), .32) for i in range(8)]; [pon(32 + i * .18, clic(700 + 160 * i, 140), .4) for i in range(7)]
    # cierre
    pon(40, golpe(), .95); pon(40, stab([53, 56, 60, 65], 1.8), .5); pon(40, bajo(29, 1.6), .5); [pon(40 + q, cencerro(m, .5), .3) for q, m in ((0, 77), (1, 72), (2, 68), (3, 65))]; pon(43.6, aire(.8), .3)
    cierra(sys.argv[1])

def oscuro():  # 90 BPM: 11 golpes a oscuras, uno de silencio y 10 abierto
    pista(90, 22); acc = [(0, (41, 53, 60, 63)), (4, (37, 49, 56, 65)), (8, (39, 51, 58, 62))]
    for b, c in acc: pon(b, capa_(c, min(4, 11 - b) * B / SR + .3, 700 + 60 * b, .75, .35), .55); pon(b, capa_([c[0] - 12], min(4, 11 - b) * B / SR + .3, 200, 1, .1), .7)
    for b, m in ((0, 72), (1.5, 68), (2.5, 67), (4, 77), (5.5, 72), (6.5, 68), (8, 79), (9, 77), (9.5, 75), (10, 74)): pon(b, piano(m), .5, pan=.2, bus=sec); pon(b, piano(m - 12), .22, pan=-.2, bus=sec)
    for b in range(0, 11): pon(b, bombo(), .22 + .03 * b); pon(b + .28, bombo(), .12 + .02 * b)
    for b in (0, 2.75, 5.5, 8.25): pon(b, golpe(), .42); pon(max(0, b - .5), aire(.35), .3 if b else 0)
    pon(8, aire(3 * B / SR), .8); [pon(9 + i / 4, plato(.04, 120), .1 + .03 * i) for i in range(8)]; pon(10.1, clic(900, 80), .5)
    b = 12; pon(b, golpe(), 1); pon(b, golpe(), .6, pan=.3); pon(b, plato(2.2, 1.8), .35); pon(b, stab([41, 53, 60, 65, 68], 2.4), .8)
    for c, (g, ac) in enumerate(((29, (53, 60, 65, 68)), (25, (49, 56, 65, 68)), (27, (51, 58, 63, 67)))):
        b = 12 + 4 * c; du = min(4, 22 - b); pon(b, capa_(ac, du * B / SR, 3200, 1, .02), .62, bus=sec); pon(b, bajo(g, 1.7 * B / SR), .55, bus=sec)
        for q in range(du):
            if q % 2 == 0: pon(b + q, bombo(), .95); agacha(b + q)
            else: pon(b + q, palma(), .6)
            if q % 4 == 2: pon(b + q + .5, bombo(), .8); agacha(b + q + .5); pon(b + q, bajo(g, 1.2 * B / SR, g + 3), .5, bus=sec)
            [pon(b + q + k / 4, plato(), .16 + .1 * (k == 2), pan=.3 * (-1) ** k) for k in range(4)]
        for q, m in ((0, 77), (.75, 80), (1.5, 84), (2, 82), (3, 80), (3.5, 79)):
            if q < du: pon(b + q, piano(m, 1.4), .42, pan=.25, bus=sec); pon(b + q, lata(m, .3), .18, pan=-.3, bus=sec)
    cierra(sys.argv[1], .22)
def colores():  # 150 BPM, alegre y saltarín: 32 golpes y 2 de cola
    pista(150, 34); GR = [33, 29, 36, 31]; AC = [(57, 60, 64, 67), (53, 57, 60, 64), (60, 64, 67, 71), (55, 59, 62, 67)]
    for c in range(8):
        b = 4 * c; g, ac = GR[c % 4], AC[c % 4]; corta = c == 5
        for q in (0, 1, 2, 2.67, 3.33) if not corta else (0, 2): pon(b + q, bombo(), .85); agacha(b + q, .3, .35)
        for q in (1, 3): pon(b + q, palma(), .5)
        for q in range(8): pon(b + q / 2, plato(), .14 + .16 * (q % 2), pan=.2)
        for q, du in ((0, .5), (.67, .4), (1.5, .4), (2.33, .5), (3.33, .4)): pon(b + q, stab([n + 12 for n in ac], .35), .42, bus=sec); pon(b + q, bajo(g, du * B / SR), .5, bus=sec)
        for q, m in ((0, 0), (.5, 2), (1, 3), (1.67, 2), (2, 1), (2.67, 3), (3, 2), (3.5, 0)): pon(b + q, lata(ac[m] + 24), .3, pan=.35 * (-1) ** int(q * 2), bus=sec)
        if c: pon(b - .5, aire(.2), .28)
    for b in (0, 12, 24): pon(b, golpe(), .55); pon(b, plato(1, 4), .22)
    [pon(q, clic(700 + 90 * q, 110), .3) for q in range(12)]; [pon(12 + q, obturador(), .35) for q in range(12)]
    pon(32, golpe(), .9); pon(32, bombo(), .9); pon(32, stab([57, 64, 69, 72, 76], 1), .7); pon(32, bajo(33, .7), .5); cierra(sys.argv[1], .14)
if __name__ == '__main__': globals()[sys.argv[2] if len(sys.argv) > 2 else 'edit']()
