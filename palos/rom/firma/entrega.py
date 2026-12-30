#!/usr/bin/env python3
"""Cierra las claves para que solo las abra el código secreto creado en llavero.html.
  entrega.py CLAVES ARMPAL-xxxx claves-armpal.html"""
import base64, hashlib, io, json, os, sys, zipfile
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey, X25519PublicKey
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
import firma
def main(d, cod, sal):
    b = lambda x: base64.urlsafe_b64encode(x).decode().rstrip('=')
    cod = cod.strip()
    if not cod.startswith('ARMPAL-'): sys.exit('ese no es el código para el chat')
    p = base64.urlsafe_b64decode(cod[7:] + '=' * (-len(cod[7:]) % 4))
    if len(p) != 36 or hashlib.sha256(p[:32]).digest()[:4] != p[32:]: sys.exit('código mal copiado')
    p = p[:32]; z = io.BytesIO()
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as o:
        for n in firma.CLAVES:
            for e in ('.pk8', '.x509.pem'): o.write(d + '/' + n + e, n + e)
    k = X25519PrivateKey.generate(); e = k.public_key().public_bytes(Encoding.Raw, PublicFormat.Raw)
    h = hashlib.sha256(b'armpal-caja-1' + k.exchange(X25519PublicKey.from_public_bytes(p)) + e + p).digest() # clave de un solo uso: el nonce puede ser fijo
    s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'llavero.html'), encoding='utf-8').read(); assert s.count('CAJA=null') == 1
    with open(sal, 'x', encoding='utf-8') as f: f.write(s.replace('CAJA=null', 'CAJA=' + json.dumps({'e': b(e), 'd': b(AESGCM(h).encrypt(bytes(12), z.getvalue(), None))})))
if __name__ == '__main__':
    if len(sys.argv) != 4: sys.exit(__doc__)
    main(*sys.argv[1:])
