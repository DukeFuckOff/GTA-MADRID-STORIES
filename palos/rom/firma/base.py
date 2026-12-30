#!/usr/bin/env python3
"""Firma el zip de la /e/OS del J7 con claves propias y deja otro zip igual de instalable.
  sudo base.py CLAVES e.zip salida.zip     (hace falta poder montar imágenes; unos 6 GB libres)
Las claves se hacen antes con «firma.py claves CLAVES». pip install brotli cryptography"""
import hashlib, os, shutil, subprocess, sys, tempfile, zipfile
from concurrent.futures import ThreadPoolExecutor
import brotli
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import firma
B = 4096; CERO = bytes(B); PARTES = ('system', 'vendor')

def tramos(a): v = list(map(int, a.split(',')))[1:]; return list(zip(v[::2], v[1::2]))
def abre(z, n, img):
    """transfer.list + new.dat.br -> imagen"""
    L = z.read(n + '.transfer.list').decode().split('\n'); d = brotli.Decompressor(); tope = 0
    if L[0] != '4' or z.getinfo(n + '.patch.dat').file_size: sys.exit('formato que no conozco')
    with z.open(n + '.new.dat.br') as f, open(img, 'wb') as o:
        buf = bytearray()
        for l in L[4:]:
            if not l: continue
            c, a = l.split(' ', 1)
            if c not in ('new', 'zero', 'erase'): sys.exit('orden que no conozco: ' + c)
            for s, e in tramos(a):
                tope = max(tope, e)
                if c != 'new': continue
                o.seek(s * B); k = (e - s) * B
                while k:
                    if not buf:
                        x = f.read(1 << 20)
                        if not x: sys.exit('datos cortos')
                        buf += d.process(x); continue
                    m = min(k, len(buf)); o.write(buf[:m]); del buf[:m]; k -= m
        o.truncate(tope * B)
    return tope
def libres(img):
    """Bloques sin usar, según el propio ext4"""
    s = set(); t = subprocess.run(['dumpe2fs', img], capture_output=True, text=True, check=True, env={**os.environ, 'LC_ALL': 'C'}).stdout
    if 'Block size:               4096' not in t: sys.exit('bloques que no son de 4096')
    for l in t.split('\n'):
        if l.startswith('  Free blocks: '):
            for r in l[15:].split(', '):
                if r.strip(): a, _, b = r.partition('-'); s.update(range(int(a), int(b or a) + 1))
    return s
def junta(l):
    r = []
    for b in l:
        if r and r[-1][1] == b: r[-1][1] = b + 1
        else: r.append([b, b + 1])
    return r
def orden(c, r): return '%s %d,%s' % (c, 2 * len(r), ','.join('%d,%d' % tuple(x) for x in r))
def cierra(img, base):
    """imagen -> transfer.list + new.dat.br"""
    n = os.path.getsize(img) // B; lib = libres(img); nue = []; cer = []
    with open(img, 'rb') as f:
        for b in range(n):
            x = f.read(B)
            if b not in lib: (cer if x == CERO else nue).append(b)
    L = ['4', str(len(nue) + len(cer)), '0', '0']
    if lib: L.append(orden('erase', junta(sorted(lib))))
    L += [orden('new', junta(nue[i:i + 1024])) for i in range(0, len(nue), 1024)] + [orden('zero', junta(cer[i:i + 1024])) for i in range(0, len(cer), 1024)]
    open(base + '.transfer.list', 'w').write('\n'.join(L) + '\n'); c = brotli.Compressor(quality=5)
    with open(img, 'rb') as f, open(base + '.new.dat.br', 'wb') as o:
        for s, e in junta(nue):
            f.seek(s * B); k = (e - s) * B
            while k: x = f.read(min(k, 1 << 22)); k -= len(x); o.write(c.process(x))
        o.write(c.finish())
def huella(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        while x := f.read(1 << 22): h.update(x)
    return h.hexdigest()

def main(d, ent, sal):
    if os.path.exists(sal): sys.exit('ya existe ' + sal)
    t = tempfile.mkdtemp(dir=os.path.dirname(os.path.abspath(sal))); m = []
    try:
        z = zipfile.ZipFile(ent); P = [t + '/' + p for p in PARTES]
        for p in PARTES: abre(z, p, '%s/%s.img' % (t, p))
        for p in P: os.mkdir(p); subprocess.run(['mount', '-o', 'loop', p + '.img', p], check=True); m.append(p)
        firma.firma(d, P)
        if firma.mira(d, P): sys.exit('MAL: algo ha quedado sin firmar bien')
        for p in list(m): subprocess.run(['umount', p], check=True); m.remove(p)
        for p in P: subprocess.run(['e2fsck', '-fn', p + '.img'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with ThreadPoolExecutor(2) as e: list(e.map(lambda p: cierra(p + '.img', p), P))
        with zipfile.ZipFile(sal, 'w') as o:
            for i in z.infolist():
                if i.filename in ('META-INF/com/android/otacert',): continue # la firma del zip entero ya no vale
                f = t + '/' + i.filename; x = i.filename in [p + s for p in PARTES for s in ('.transfer.list', '.new.dat.br')]; j = zipfile.ZipInfo(i.filename, i.date_time); j.compress_type = i.compress_type; j.external_attr = i.external_attr
                with (open(f, 'rb') if x else z.open(i)) as a, o.open(j, 'w', force_zip64=False) as b: shutil.copyfileobj(a, b, 1 << 20)
        # a comprobar: se abre el zip nuevo y tiene que salir lo mismo que se ha firmado
        y = zipfile.ZipFile(sal)
        for p in PARTES:
            r, s = '%s/%s.vuelta' % (t, p), '%s/%s.img' % (t, p); abre(y, p, r); lib = libres(s)
            with open(r, 'rb') as a, open(s, 'rb') as b:
                n = os.path.getsize(s) // B
                if os.path.getsize(r) != os.path.getsize(s): sys.exit('MAL: tamaño de ' + p)
                for k in range(n):
                    if a.read(B) != b.read(B) and k not in lib: sys.exit('MAL: %s bloque %d' % (p, k))
        print('BIEN', sal, os.path.getsize(sal) >> 20, 'MB'); print('sha256', huella(sal))
    finally:
        for p in m: subprocess.run(['umount', p])
        shutil.rmtree(t)
if __name__ == '__main__':
    if len(sys.argv) != 4: sys.exit(__doc__)
    main(*sys.argv[1:])
