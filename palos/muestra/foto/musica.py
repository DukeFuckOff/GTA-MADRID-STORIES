# Música y efectos de los edits, hechos desde cero: python musica.py salida.wav [edit|oscuro|colores]
import numpy as np, os, sys, wave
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
def encaje(tam=1.):  # una pieza que entra en su sitio: chasquido, cuerpo y un poco de metal
    t = T(.3); return clic(1500 / tam, 120 / tam)[:0].sum() + filtro(R.normal(size=len(t)), 1200, 9000) * np.exp(-t * 170) * .9 + np.sin(2 * np.pi * (150 / tam) * t) * np.exp(-t * 26 / tam) * .9 + sum(np.sin(2 * np.pi * f / tam * t) for f in (2310, 3740, 5210)) / 3 * np.exp(-t * 34) * .28
def monta():  # 120 BPM: cada encaje es una nota del ritmo; a los 16 golpes se enciende
    pista(120, 22); gr = [33, 33, 29, 31]; G1 = [(1, 1.3), (2, 1.6), (3, .8), (3.5, .7), (4, .8), (4.5, .6), (5, .5), (5.5, 1.2), (6, 1), (6.25, .5), (6.5, .5), (6.75, .45), (7, .45), (7.25, .4), (7.5, .4), (7.75, .5), (8, 1.3), (9, 1.7), (10, .6), (10.5, .7), (11, .4), (11.25, .4), (11.5, .4), (11.75, .3), (12, 1.7), (13, 1.3), (14, 1.1), (14.5, 1.1)]
    for b, k in G1: pon(b - .02, encaje(k), .5 + .25 * min(1, k), pan=.25 * math_s(b)); pon(b - .22, aire(.1), .2)
    pon(0, capa_((57, 60, 64, 69), 8 * B / SR, 900, 1, .05), .4, bus=sec); pon(8, capa_((53, 57, 60, 65), 4 * B / SR, 1200, 1, .1), .42, bus=sec); pon(12, capa_((55, 59, 62, 67), 4 * B / SR, 2200, 1, .3), .5, bus=sec)
    for b in range(16):
        if b >= 1: pon(b, bombo(), .3 + .03 * b); agacha(b, .5)
        [pon(b + k / 4, plato(.03, 150), .06 + .006 * b, pan=.3 * (-1) ** k) for k in range(4)]
        if b >= 6 and b % 2: pon(b, palma(), .3)
        pon(b + .5, lata((69, 72, 76, 72, 69, 72, 77, 76)[b % 8], .2), .2, pan=.3, bus=sec); b >= 4 and pon(b + .75, lata((76, 79, 81, 79)[b % 4], .2), .15, pan=-.3, bus=sec); pon(b, bajo(gr[b // 4], .8 * B / SR), .28 if b > 1 else 0, bus=sec)
    pon(14.6, aire(1.35 * B / SR), .8); [pon(15 + i / 6, palma(), .1 + .05 * i) for i in range(5)]
    pon(16, golpe(), 1); pon(16, plato(2, 2), .3)
    for c, (g, ac) in enumerate(((33, (57, 60, 64, 69, 76)), (29, (53, 57, 60, 69, 77)))):
        b = 16 + 4 * c
        for q in range(4 if c == 0 else 2):
            pon(b + q, bombo(), .95); agacha(b + q); pon(b + q + .5, plato(.09, 35), .3); q % 2 and pon(b + q, palma(), .55); pon(b + q, bajo(g, .45 * B / SR), .5, bus=sec); pon(b + q + .5, bajo(g + 12, .4 * B / SR), .4, bus=sec)
            for k in (0, .75, 1.5) if q % 2 == 0 else (.25,): pon(b + q + k, stab([n + 12 for n in ac], .4), .5, bus=sec)
            pon(b + q + .5, lata(ac[(q * 2 + 1) % 5] + 24, .25), .28, pan=.3, bus=sec)
    cierra(sys.argv[1], .18)
import math; math_s = lambda b: math.sin(b * 2.3)
def chip(m, s=.12, w=.25): t = T(s); return ((hz(m) * t % 1 < w) * 2. - 1) * np.exp(-t * 14) * .5
def puno(): t = T(.28); return np.tanh(3 * np.sin(2 * np.pi * np.cumsum(70 + 240 * np.exp(-t * 45)) / SR) * np.exp(-t * 15)) + filtro(R.normal(size=len(t)), 700, 7000) * np.exp(-t * 45) * .9
def pelea():  # 150 BPM, de máquina recreativa
    pista(150, 31); gr = [28, 28, 31, 26]; esc = (0, 3, 5, 6, 7, 10)
    for c in range(7):
        b = 4 * c; g = gr[c % 4]
        for q in range(4):
            if 21 <= b + q < 22: continue
            pon(b + q, bombo(), .8); agacha(b + q, .4); q % 2 and pon(b + q, palma(), .5)
            for k in range(4): pon(b + q + k / 4, bajo(g + (12 if k == 3 else 0), .22 * B / SR), .42, bus=sec); pon(b + q + k / 4, plato(.04, 110), .12 + .1 * (k == 2), pan=.25)
            for k in range(4): pon(b + q + k / 4, chip(g + 36 + esc[(q * 3 + k * 2 + c) % 6] + (12 if (q + k) % 3 == 0 else 0)), .2, pan=.4 * (-1) ** k, bus=sec)
        pon(b, stab([g + 24, g + 31, g + 36], .4), .35, bus=sec)
    pon(0, golpe(), .8); pon(0, puno(), .8); [pon(1.4 + k * .12, chip(64 + 5 * k, .2, .5), .4) for k in range(3)]
    for r, w in ((3, 1), (6, 1), (9, 1), (12, 1), (15, 0), (18, 0)):
        pon(r, golpe(), .3); pon(r - .25, aire(.1), .3); pon(r + 1.5, puno(), 1); pon(r + 1.5, clic(2100, 60), .3); [pon(r + 1.65 + k * .1, chip((76, 83, 88)[k] if w else (60, 56, 49)[k], .16, .5), .4) for k in range(3)]
    pon(21, aire(B / SR * .98), .9); pon(22, golpe(), 1); pon(22, puno(), 1); pon(22, puno(), .6, pan=.5); [pon(22.6 + k * .2, chip(60 - 4 * k, .3, .5), .3) for k in range(5)]
    for k, m in enumerate((64, 64, 64, 67, 71, 76)): pon(24 + k * .33, chip(m, .4, .5), .45); pon(24 + k * .33, stab([m, m + 4, m + 7], .4), .4)
    pon(24, golpe(), .8); pon(28, golpe(), .7); pon(28, stab([52, 59, 64, 68, 71], 1.2), .7); pon(28, bajo(28, 1), .5); cierra(sys.argv[1], .1)
def pov():  # 120 BPM, sintetizadores cálidos
    pista(120, 27); AC = [(57, 60, 64, 67, 71), (53, 57, 60, 64, 67), (48, 55, 60, 64, 71), (55, 59, 62, 66, 69)]; gr = [33, 29, 36, 31]
    for c in range(7):
        b = 4 * c; ac, g = AC[c % 4], gr[c % 4]; du = min(4, 27 - b)
        if du <= 0: break
        pon(b, capa_(ac, du * B / SR + .2, 1500 + 250 * c, 1, .06), .5, bus=sec)
        for q in range(du):
            if b + q >= 26: break
            pon(b + q, bombo(), .6 if c else .45); agacha(b + q, .35); q % 2 and pon(b + q, palma(), .36); [pon(b + q + k / 4, plato(.035, 120), .07 + .1 * (k == 2), pan=.3) for k in range(4)]
            for k in (0, .5, .75): pon(b + q + k, bajo(g + (12 if k == .75 else 0), .3 * B / SR), .34, bus=sec)
            for k in range(4): pon(b + q + k / 4, lata(ac[(q + k * 2) % 5] + 12, .2), .17, pan=.45 * (-1) ** k, bus=sec)
        if c >= 1:
            for q, m in ((0, 4), (1.5, 3), (2.5, 2), (3, 3)):
                if q < du: pon(b + q, piano(ac[m] + 12, 1.6), .42, pan=-.15, bus=sec)
    for k in range(1, 8): pon(2 * k - .3, aire(.17), .42, pan=.3 * (-1) ** k); pon(2 * k, obturador(), .3)
    [pon(16 + k / 2, obturador(), .42) for k in range(8)]; pon(18, aire(B / SR * 2), .6); pon(0, golpe(), .4); pon(20, golpe(), .95); pon(20, plato(2, 2), .28); pon(23, golpe(), .5); cierra(sys.argv[1], .2)
def bucle():  # 100 BPM: la canción da la vuelta sin costura, con un tono que siempre sube (Shepard)
    global mix, sec, duck
    NB = 24; pista(100, NB * 2); GR = [33, 33, 36, 31, 33, 38]; AC = [(57, 60, 64, 71), (57, 62, 64, 69), (55, 60, 64, 67), (55, 59, 62, 69), (57, 60, 65, 69), (57, 62, 66, 69)]
    for v in range(2):
        for c in range(6):
            b = v * NB + 4 * c; pon(b, capa_(AC[c], 4 * B / SR + .15, 1700, 1, .05), .42, bus=sec)
            for q in range(4):
                pon(b + q, bombo(), .7); agacha(b + q, .3); q % 2 and pon(b + q, palma(), .42)
                for k in (0, .5, .75): pon(b + q + k, bajo(GR[c] + (12 if k == .5 else 0), .34 * B / SR), .36, bus=sec)
                for k in range(4): pon(b + q + k / 4, plato(.04, 110), .1 + .1 * (k == 2), pan=.3); pon(b + q + k / 4, lata(AC[c][(q + k) % 4] + 12 * ((q + k) % 3), .2), .16, pan=.45 * (-1) ** k, bus=sec)
            pon(b + 3, aire(B / SR), .3); pon(b, golpe(), .35)
    n = NB * B; t = np.arange(2 * n) / n; oc = 8; sh = np.zeros(2 * n)
    for o in range(oc): p = (o + 2 * t) % oc; sh += np.sin(2 * np.pi * np.cumsum(27.5 * 2 ** p) / SR) * np.exp(-((p - 3.6) / 1.35) ** 2)  # dos octavas por vuelta
    mix[:2 * n] += (sh * .16)[:, None]
    mix += sec * duck[:, None]; x = np.tanh(mix * .95); x = np.stack([filtro(x[:, c], 25, 15500) for c in (0, 1)], 1); x = x[n:2 * n]; m = int(.004 * SR); x *= .8 / np.abs(x).max()
    w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); print(len(x) / SR)
def ola():  # 120 BPM: cada pliegue suena
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from olas import EV, SOLO, FIN
    pista(120, 32); N_ = (60, 63, 65, 67, 70, 72)
    for g, q, a in EV: p = (-.35, .35)[q % 2]; pon(g, encaje(.6), .34, pan=p); pon(g, lata(N_[q] + (12 if a else 0), .3), .42, pan=p, bus=sec); a and pon(g, piano(N_[q], 1.2), .22, pan=p, bus=sec)
    for b in range(6, 28):
        if b < 22: pon(b, bombo(), .7 if b >= 10 else .5); agacha(b, .4)
        b % 2 and b >= 10 and b < 22 and pon(b, palma(), .4); [pon(b + k / 4, plato(.035, 120), .1 + .08 * (k == 2), pan=.2) for k in range(4) if b >= 10]
        g = (36, 36, 39, 34)[b // 4 % 4]; [pon(b + k, bajo(g + (12 if k == .75 else 0), .3 * B / SR), .4, bus=sec) for k in (0, .75)]
    for j, (g, q) in enumerate(SOLO): pon(g, encaje(1.), .8); pon(g, bombo(), .9); agacha(g, .35); pon(g, stab([N_[q] - 12, N_[q], N_[(q + 2) % 6] + 12], .5), .6, bus=sec); pon(g, lata(N_[q] + 12, .4), .5, bus=sec); pon(g + .55, encaje(.7), .6); pon(g + .55, lata(N_[(q + 3) % 6], .3), .35, bus=sec); pon(g + .55, palma(), .35)
    pon(21.5, aire(B / SR * .5), .5); pon(FIN - 1, aire(B / SR), .5); pon(FIN, golpe(), .9); pon(FIN + .75, stab([48, 55, 60, 63, 67, 70], 1.6), .7); pon(FIN + .75, bajo(36, 1.2), .5); cierra(sys.argv[1], .22)
def que():  # 120 BPM: intriga con reloj, y respuesta; el primer golpe se quita, como en la imagen
    global mix, sec, duck
    pista(120, 23); gr = [33, 33, 29, 32]
    for b in range(13):
        pon(b, clic(2400, 120), .5, pan=-.2); pon(b + .5, clic(1700, 140), .4, pan=.2); b >= 2 and pon(b, bajo(gr[b // 4 % 4], .7 * B / SR), .4 + .02 * b, bus=sec); b >= 6 and (pon(b, bombo(), .5 + .03 * b), agacha(b, .4))
        for k in range(4 if b >= 8 else 2): pon(b + k / (4 if b >= 8 else 2), lata((69, 72, 76, 75)[(b + k) % 4] + (12 if b >= 10 else 0), .2), .14 + .01 * b, pan=.4 * (-1) ** k, bus=sec)
        not b % 2 and pon(b, piano((57, 60, 64, 63, 57, 60, 68)[b // 2], 1.8), .4, bus=sec)
    pon(10.4, aire(3 * B / SR), .8); pon(13.4, golpe(), 1.); pon(13.4, plato(1.6, 3), .3); AC = [(57, 60, 64, 69), (53, 57, 60, 67), (48, 55, 64, 67)]
    for c in range(3):
        b = 14 + 3 * c; pon(b, stab([n for n in AC[c]] + [AC[c][0] - 12], 1.4), .7, bus=sec); pon(b, capa_(AC[c], 3 * B / SR, 2200, 1, .05), .5, bus=sec)
        for q in range(3): pon(b + q, bombo(), .8); agacha(b + q, .3); pon(b + q + .5, palma(), .36); [pon(b + q + k, bajo((33, 29, 36)[c], .3 * B / SR), .42, bus=sec) for k in (0, .5)]; [pon(b + q + k / 4, lata(AC[c][(q + k) % 4] + 12, .2), .22, pan=.4 * (-1) ** k, bus=sec) for k in range(4)]
    mix, sec, duck = mix[B:], sec[B:], duck[B:]; cierra(sys.argv[1], .2)
def platano():  # 120 BPM: xilófono tonto, y un golpe por cada cosa que cae
    pista(120, 19); me_ = (72, 76, 79, 76, 77, 74, 71, 74); g = (48, 48, 43, 43)
    for b in range(19):
        if b in (11,): continue
        pon(b, bajo(g[b // 2 % 4] - 12, .35 * B / SR), .4, bus=sec); pon(b + .5, stab([60, 64, 67], .2), .3, bus=sec); [pon(b + k / 2, lata(me_[(2 * b + k) % 8], .25), .4, pan=.2 * (-1) ** k, bus=sec) for k in (0, 1)]; b % 2 and pon(b, palma(), .3); pon(b + .5, plato(.05, 90), .2)
    for k, (h, m) in enumerate(((3, 1.3), (6, .9), (7, .6), (8, .5), (9, .6), (10, .8))): t = T(.42); x = np.sin(2 * np.pi * np.cumsum(1500 - 900 * t / .42) / SR) * .22 * np.minimum(1, t * 30); pon(h - .84, x, .5, pan=.2); pon(h, bombo(), min(1, m)); pon(h, encaje(m), .7); pon(h + .75, encaje(.4), .3)
    pon(10, golpe(), .7); pon(10, cencerro(60, .5), .4); pon(12, golpe(), .5); pon(18, stab([48, 60, 64, 67, 72], .8), .8); cierra(sys.argv[1], .12)
def trailer():  # 100 BPM: piano, colchón y un crescendo; silencio en «no existe» y vuelta
    pista(100, 50); AC = [(57, 60, 64, 71), (53, 57, 60, 67), (48, 55, 64, 67), (55, 59, 62, 69)]; gr = (33, 29, 36, 31); f = lambda b: min(1, .3 + b / 34)
    for c in range(12):
        b = 4 * c; ac = AC[c % 4]
        if b >= 40 and b < 44: continue
        pon(b, capa_(ac, 4 * B / SR + .4, 700 + 1500 * f(b) * (b >= 5), 1, .15), .35 + .3 * f(b), bus=sec); pon(b, bajo(gr[c % 4], 3.6 * B / SR), .28 + .16 * f(b), bus=sec)
        for k, q in enumerate((0, 1.5, 2.5, 3)): pon(b + q, piano(ac[(k * 3 + c) % 4] + 12, 2.4), .5, pan=.25 * (-1) ** k, bus=sec)
        if b >= 16:
            for q in range(4): pon(b + q, bombo(), .35 + .4 * f(b - 8)); agacha(b + q, .55); b >= 28 and q % 2 and pon(b + q, palma(), .35); [pon(b + q + k / 4, lata(ac[(q + k) % 4] + 12, .22), .1 + .1 * f(b - 10), pan=.4 * (-1) ** k, bus=sec) for k in range(4)]; b >= 24 and [pon(b + q + k / 4, plato(.04, 110), .1, pan=.3) for k in range(4)]
    for b in (5, 10, 14, 18, 21, 24, 28, 34): pon(b, golpe(), .3 + .3 * f(b)); pon(b - .6, aire(.6 * B / SR), .3)
    [pon(28 + k, encaje(.7), .35) for k in range(6)]; [pon(34 + k, obturador(), .4) for k in range(6)]
    pon(38, aire(2 * B / SR), .7); pon(40, golpe(), .8); pon(40.4, piano(57, 3), .6); pon(41.9, piano(64, 3), .7); pon(41.9, piano(69, 3), .5); pon(43, aire(B / SR), .8); pon(44, golpe(), 1); pon(44, plato(2.4, 1.6), .3); pon(48, stab([45, 57, 60, 64, 71], 1.4), .5); pon(48, piano(69, 1.4), .6); cierra(sys.argv[1], .3)
if __name__ == '__main__': globals()[sys.argv[2] if len(sys.argv) > 2 else 'edit']()
