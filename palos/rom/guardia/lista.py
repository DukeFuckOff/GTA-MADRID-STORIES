#!/usr/bin/env python3
"""Hace assets/lista.txt con lo que hay publicado y se puede usar citándolo:
  git clone https://github.com/AssoEchap/stalkerware-indicators   (CC-BY 4.0)
  git clone https://github.com/eset/malware-ioc                   (BSD de 2 cláusulas)
Uso: lista.py carpeta-de-echap carpeta-de-eset >assets/lista.txt
Cada línea: qué (h huella del archivo, c certificado, p nombre de paquete), tipo (e espía, r control remoto, v virus), dato y nombre."""
import csv, glob, os, re, subprocess, sys, yaml
echap, eset = sys.argv[1:3]
# claves públicas de Android: las lleva medio mundo, ROM libres incluidas
PUBLICAS = {'61ed377e85d386a8dfee6b864bd85b0bfaa5af81', '27196e386b875e76adf700e7ea84e4c6eee33dfa', '5b368cff2da2686996bc95eac190eaa4f5630fe5', 'b79df4a82e90b57ea76525ab7037ab238a42f5d3'}
fecha = lambda d: subprocess.check_output(['git', '-C', d, 'log', '-1', '--format=%cs'], text=True).strip()
L = {}
def pon(q, t, d, n):
    d = d.strip().lower() if q != 'p' else d.strip()
    if q == 'c' and d in PUBLICAS: return
    if q == 'h': d = d[:16]
    L.setdefault((q, d), (t, re.sub(r'\s+', ' ', n).strip()))
for f, t in ('ioc.yaml', 'e'), ('watchware.yaml', 'r'):
    for x in yaml.safe_load(open(os.path.join(echap, f))):
        for p in x.get('packages') or []: pon('p', t, p, x['name'])
        for c in x.get('certificates') or []: pon('c', t, c, x['name'])
for r in csv.DictReader(open(os.path.join(echap, 'samples.csv'))):
    if re.fullmatch('[0-9a-fA-F]{64}', r['SHA256'].strip()): pon('h', 'e', r['SHA256'], r['App'])
for f in sorted(glob.glob(os.path.join(eset, '**', 'README*'), recursive=True)):
    s = open(f, errors='replace').read(); H = list(re.finditer(r'\b(?:[0-9a-fA-F]{64}|[0-9a-fA-F]{40})\b', s))
    for i, h in enumerate(H): # la detección va en la misma fila, que a veces ocupa varias líneas
        a = re.search(r'Android/[A-Za-z0-9_.]+', s[h.end():min(h.end() + 300, H[i + 1].start() if i + 1 < len(H) else len(s))].split('|===')[0])
        if a: pon('h', 'v', h.group(0), a.group(0).rstrip('.'))
SOLO = dict(spyloan='SpyLoan', vajraspy='VajraSpy', aridspy='AridSpy', ngate='NGate', evilvideo='EvilVideo', callphantom='CallPhantom', prospytospy='ProSpy', promptspy='PromptSpy', ghostchat='GhostChat') # las que no ponen la detección; miradas una a una
# y las campañas que son enteras de Android traen sus muestras en ficheros aparte
for d in sorted(glob.glob(os.path.join(eset, '*', ''))):
    r = ''.join(open(f, errors='replace').read() for f in glob.glob(d + 'README*'))
    c = os.path.basename(d[:-1])
    if c not in SOLO and ('Android/' not in r or re.search(r'\b(?:Win32|Win64|MSIL|OSX|Linux|iOS|JS|VBS|PowerShell|HTML|Python|WinGo|BAT|LNK|PDF|PHP|NSIS)/[A-Z]', r)): continue
    for f in glob.glob(d + 'samples.sha*'):
        for h in re.findall(r'\b(?:[0-9a-fA-F]{64}|[0-9a-fA-F]{40})\b', open(f).read()): pon('h', 'v', h, 'Android/' + SOLO.get(c, c))
print('# Echap %s · ESET %s' % (fecha(echap), fecha(eset)))
for (q, d), (t, n) in sorted(L.items()): print(q + t, d, n)
