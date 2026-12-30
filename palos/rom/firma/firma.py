#!/usr/bin/env python3
"""Cambia las claves públicas de Android (test-keys) de una ROM por claves propias.
  firma.py claves DIR            crea las claves en DIR. Si se pierden, no se puede actualizar la base sin borrar el móvil.
  firma.py firma DIR RAIZ...     firma en su sitio los APK de cada partición ya montada para escribir
  firma.py mira DIR RAIZ...      comprueba que no queda nada con las públicas
apt install apksigner zipalign openssl; pip install cryptography"""
import hashlib, io, os, re, shutil, struct, subprocess, sys, tempfile, warnings, zipfile
from concurrent.futures import ThreadPoolExecutor
from cryptography.hazmat.primitives.serialization import Encoding, pkcs7
warnings.filterwarnings('ignore')
# SHA-1 de los certificados públicos de AOSP -> nombre de la clave nueva
PUB = {'27196e386b875e76adf700e7ea84e4c6eee33dfa': 'platform', '61ed377e85d386a8dfee6b864bd85b0bfaa5af81': 'releasekey', '5b368cff2da2686996bc95eac190eaa4f5630fe5': 'shared',
       'b79df4a82e90b57ea76525ab7037ab238a42f5d3': 'media', '7c8bdabd21f953a1b18ccbe7b91393d9fdf94830': 'networkstack'}
CLAVES = sorted(set(PUB.values()))

def claves(d):
    os.makedirs(d, mode=0o700, exist_ok=True)
    for n in CLAVES:
        k, c = d + '/%s.pk8' % n, d + '/%s.x509.pem' % n
        if os.path.exists(k) or os.path.exists(c): sys.exit('ya hay claves en %s: no las piso' % d)
    for n in CLAVES:
        k, c = d + '/%s.pk8' % n, d + '/%s.x509.pem' % n
        with tempfile.NamedTemporaryFile(dir=d) as t:
            subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '10000', '-subj', '/CN=Armpal ' + n, '-keyout', t.name, '-out', c], check=True, stderr=subprocess.DEVNULL)
            subprocess.run(['openssl', 'pkcs8', '-in', t.name, '-topk8', '-outform', 'DER', '-out', k, '-nocrypt'], check=True)
        os.chmod(k, 0o600)

def der(d, n): return subprocess.run(['openssl', 'x509', '-in', d + '/%s.x509.pem' % n, '-outform', 'DER'], check=True, capture_output=True).stdout
def apks(raices):
    for r in raices:
        for b, _, fs in os.walk(r):
            for f in sorted(fs):
                p = os.path.join(b, f)
                if f.endswith('.apk') and not os.path.islink(p): yield p
def bloque(p):
    """Primer certificado de la firma v2 o v3, para los APK sin v1."""
    with open(p, 'rb') as f:
        f.seek(max(0, os.path.getsize(p) - 65600)); c = f.read(); e = struct.unpack_from('<I', c, c.rindex(b'PK\5\6') + 16)[0]
        f.seek(e - 24); t, m = struct.unpack('<Q16s', f.read(24))
        if m != b'APK Sig Block 42': return None
        f.seek(e - t); x = f.read(t - 24)
    i = 0; L = {}
    while i < len(x): n, k = struct.unpack_from('<QI', x, i); L[k] = x[i + 12:i + 8 + n]; i += 8 + n
    x = L.get(0x7109871a) or L.get(0xf05368c0)
    if not x: return None
    def u(o): return struct.unpack_from('<I', x, o)[0]
    o = 12; o += 4 + u(o) # firmantes > firmante > datos firmados; salta los resúmenes
    return x[o + 8:o + 8 + u(o + 4)]
def certs(p):
    """Certificados del APK. En la base del J7 todos llevan firma v1."""
    with zipfile.ZipFile(p) as z:
        s = [n for n in z.namelist() if re.fullmatch(r'META-INF/[^/]+\.(RSA|EC|DSA)', n)]
        if s: return [c.public_bytes(Encoding.DER) for c in pkcs7.load_der_pkcs7_certificates(z.read(s[0]))]
    c = bloque(p)
    if not c: raise ValueError('%s: sin firma que sepa leer' % p)
    return [c]

def cambia(p, t, pares):
    """Copia el APK con el manifiesto cambiado. Pierde el alineado: después hay que pasar zipalign."""
    n = 0
    with zipfile.ZipFile(p) as a, zipfile.ZipFile(t, 'w') as b:
        for i in a.infolist():
            x = a.read(i)
            if i.filename == 'AndroidManifest.xml':
                for v, w in pares: n += x.count(v); x = x.replace(v, w)
            i.extra = b''; b.writestr(i, x)
    return n

def firma(d, raices):
    nuevo = {n: der(d, n) for n in CLAVES}; pub = {}; toca = []
    for p in apks(raices):
        c = certs(p); h = hashlib.sha1(c[0]).hexdigest()
        if h in PUB: pub[PUB[h]] = c[0]; toca.append((p, PUB[h]))
    pares = [] # huellas SHA-256 escritas a mano en un manifiesto (Trichrome: el navegador exige la firma de su biblioteca)
    for n, v in pub.items():
        for f in (str.lower, str.upper): pares.append(tuple(f(hashlib.sha256(x).hexdigest()).encode('utf-16le') for x in (v, nuevo[n])))
    tmp = tempfile.mkdtemp()
    def una(x):
        i, (p, n) = x; t, s = '%s/%d.apk' % (tmp, i), '%s/%d-f.apk' % (tmp, i); st = os.stat(p); m = 0
        with zipfile.ZipFile(p) as z: man = z.read('AndroidManifest.xml')
        ent = p
        if any(v in man for v, _ in pares): m = cambia(p, t, pares); ent = t + '.a'; subprocess.run(['zipalign', '-p', '-f', '4', t, ent], check=True); os.unlink(t)
        subprocess.run(['apksigner', 'sign', '--key', d + '/%s.pk8' % n, '--cert', d + '/%s.x509.pem' % n, '--v1-signing-enabled', 'true', '--v2-signing-enabled', 'true', '--v3-signing-enabled', 'false', '--v4-signing-enabled', 'false', '--out', s, ent], check=True, capture_output=True)
        return p, n, s, st, m
    try:
        with ThreadPoolExecutor(3) as e:
            for p, n, s, st, m in e.map(una, enumerate(toca)):
                with open(s, 'rb') as a, open(p, 'r+b') as b: b.truncate(0); shutil.copyfileobj(a, b, 1 << 20) # el mismo inodo: guarda dueño, permisos y SELinux
                os.utime(p, ns=(st.st_atime_ns, st.st_mtime_ns)); os.unlink(s); m and os.unlink(s.replace('-f.apk', '.apk.a')); print('%-13s %+8d %s%s' % (n, os.path.getsize(p) - st.st_size, p, ' (manifiesto: %d)' % m if m else ''))
    finally: shutil.rmtree(tmp)
    for r in raices:
        for b, _, fs in os.walk(r):
            for f in fs:
                p = os.path.join(b, f)
                if f.endswith('mac_permissions.xml') and not os.path.islink(p):
                    s = o = open(p, encoding='latin1').read()
                    for n, v in pub.items(): s = re.sub(v.hex(), nuevo[n].hex(), s, flags=re.I)
                    if s != o:
                        st = os.stat(p)
                        with open(p, 'r+', encoding='latin1') as x: x.truncate(0); x.write(s)
                        os.utime(p, ns=(st.st_atime_ns, st.st_mtime_ns))
                        print('politica     ', p)
                elif f == 'otacerts.zip':
                    m = io.BytesIO(); st = os.stat(p)
                    with zipfile.ZipFile(m, 'w') as z: z.write(d + '/releasekey.x509.pem', 'releasekey.x509.pem')
                    with open(p, 'r+b') as x: x.truncate(0); x.write(m.getvalue())
                    os.utime(p, ns=(st.st_atime_ns, st.st_mtime_ns))
                    print('actualizador ', p)

def mira(d, raices):
    nuevo = {hashlib.sha1(der(d, n)).hexdigest(): n for n in CLAVES}; cuenta = {}; mal = 0; L = list(apks(raices)); otros = 0
    for p in L:
        h = hashlib.sha1(certs(p)[0]).hexdigest(); k = nuevo.get(h) or ('PÚBLICA ' + PUB[h] if h in PUB else 'de fuera'); cuenta[k] = cuenta.get(k, 0) + 1
        if h in PUB: mal += 1; print('MAL pública', p)
    def v(p): return p, subprocess.run(['apksigner', 'verify', '--min-sdk-version', '29', p], capture_output=True, text=True)
    with ThreadPoolExecutor(3) as e:
        for p, r in e.map(v, L):
            if r.returncode: mal += 1; print('MAL firma', p, (r.stdout + r.stderr)[:200])
    for p in L: # lo que va sin comprimir tiene que caer alineado o Android no lo abre
        with zipfile.ZipFile(p) as z, open(p, 'rb') as f:
            for i in z.infolist():
                if i.compress_type == 0 and i.file_size and not i.filename.startswith('META-INF/'):
                    f.seek(i.header_offset + 26); a, b = struct.unpack('<HH', f.read(4)); o = i.header_offset + 30 + a + b
                    if o % (4096 if i.filename.endswith('.so') else 4): otros += 1; print('sin alinear', p, i.filename)
    mal += otros; print(cuenta, 'MAL: %d' % mal if mal else 'firmas BIEN', '· sin alinear: %d' % otros); return 1 if mal else 0

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == 'claves': claves(a[1])
    elif len(a) > 2 and a[0] == 'firma': firma(a[1], a[2:])
    elif len(a) > 2 and a[0] == 'mira': sys.exit(mira(a[1], a[2:]))
    else: sys.exit(__doc__)
