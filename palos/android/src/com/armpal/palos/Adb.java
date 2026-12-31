package com.armpal.palos;

import java.io.*;
import java.math.BigInteger;
import java.net.*;
import java.security.*;
import java.security.cert.*;
import java.security.interfaces.*;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.RSAPublicKeySpec;
import java.util.*;
import java.util.concurrent.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import javax.net.ssl.*;
import org.conscrypt.Conscrypt;

/** La depuración inalámbrica de Android vista desde el otro lado: emparejar con el código de seis cifras, conectar y abrir canales.
 *  Es el mismo protocolo que usa el `adb` de un ordenador, y pide lo mismo: que la persona lo encienda en el otro móvil y lea allí el código. Nada de esto se lo salta. */
class Adb implements Closeable {
    static final int CNXN = 0x4e584e43, STLS = 0x534c5453, OPEN = 0x4e45504f, OKAY = 0x59414b4f, WRTE = 0x45545257, CLSE = 0x45534c43, TOPE = 1 << 20;
    static final class Malo extends IOException { Malo(String m) { super(m); } }

    // ---------------------------------------------------------------- la llave: un RSA y un certificado que se firma a sí mismo
    static final class Llave {
        final PrivateKey pri; final RSAPublicKey pub; final X509Certificate cert;
        Llave(byte[] pkcs8) throws GeneralSecurityException, IOException {
            KeyFactory f = KeyFactory.getInstance("RSA"); RSAPrivateCrtKey k = (RSAPrivateCrtKey) f.generatePrivate(new PKCS8EncodedKeySpec(pkcs8)); pri = k; pub = (RSAPublicKey) f.generatePublic(new RSAPublicKeySpec(k.getModulus(), k.getPublicExponent()));
            byte[] alg = der(0x30, der(6, new byte[]{0x2a, (byte) 0x86, 0x48, (byte) 0x86, (byte) 0xf7, 0x0d, 1, 1, 0x0b}), der(5)), n = der(0x30, der(0x31, der(0x30, der(6, new byte[]{0x55, 4, 3}), der(0x0c, "PalOS".getBytes("UTF-8")))));
            byte[] ca = der(0xa3, der(0x30, der(0x30, der(6, new byte[]{0x55, 0x1d, 0x13}), der(1, new byte[]{-1}), der(4, der(0x30, der(1, new byte[]{-1}))))));
            byte[] tbs = der(0x30, der(0xa0, der(2, new byte[]{2})), der(2, new byte[]{1}), alg, n, der(0x30, der(0x17, "200101000000Z".getBytes("UTF-8")), der(0x17, "491231235959Z".getBytes("UTF-8"))), n, pub.getEncoded(), ca);
            Signature s = Signature.getInstance("SHA256withRSA"); s.initSign(pri); s.update(tbs); byte[] g = s.sign(), g0 = new byte[g.length + 1]; System.arraycopy(g, 0, g0, 1, g.length);
            cert = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(der(0x30, tbs, alg, der(3, g0))));
        }
        static byte[] nueva() throws GeneralSecurityException { KeyPairGenerator g = KeyPairGenerator.getInstance("RSA"); g.initialize(2048); return g.generateKeyPair().getPrivate().getEncoded(); }
        /** Como la guarda Android: tamaño, inverso, módulo y R² al revés, y exponente. */
        String publica() {
            BigInteger n = pub.getModulus(), b32 = BigInteger.ONE.shiftLeft(32); byte[] r = new byte[524]; pon(r, 0, 64); pon(r, 4, b32.subtract(n.mod(b32).modInverse(b32)).intValue());
            System.arraycopy(le(n, 256), 0, r, 8, 256); System.arraycopy(le(BigInteger.ONE.shiftLeft(4096).mod(n), 256), 0, r, 264, 256); pon(r, 520, pub.getPublicExponent().intValue()); return b64(r) + " PalOS@Armpal";
        }
    }
    static byte[] der(int t, byte[]... p) { int n = 0; for (byte[] x : p) n += x.length; ByteArrayOutputStream o = new ByteArrayOutputStream(); o.write(t); if (n < 128) o.write(n); else if (n < 256) { o.write(0x81); o.write(n); } else { o.write(0x82); o.write(n >> 8); o.write(n); } for (byte[] x : p) o.write(x, 0, x.length); return o.toByteArray(); }
    static void pon(byte[] b, int i, int v) { for (int k = 0; k < 4; k++) b[i + k] = (byte) (v >> 8 * k); }
    static int lee(byte[] b, int i) { return b[i] & 255 | (b[i + 1] & 255) << 8 | (b[i + 2] & 255) << 16 | (b[i + 3] & 255) << 24; }
    static byte[] le(BigInteger v, int n) { byte[] a = v.toByteArray(), r = new byte[n]; for (int i = 0; i < n && i < a.length; i++) r[i] = a[a.length - 1 - i]; return r; }
    static BigInteger deLe(byte[] b) { byte[] r = new byte[b.length + 1]; for (int i = 0; i < b.length; i++) r[b.length - i] = b[i]; return new BigInteger(r); }
    static String b64(byte[] b) { String a = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"; StringBuilder s = new StringBuilder(); for (int i = 0; i < b.length; i += 3) { int v = (b[i] & 255) << 16 | (i + 1 < b.length ? b[i + 1] & 255 : 0) << 8 | (i + 2 < b.length ? b[i + 2] & 255 : 0); s.append(a.charAt(v >> 18)).append(a.charAt(v >> 12 & 63)).append(i + 1 < b.length ? a.charAt(v >> 6 & 63) : '=').append(i + 2 < b.length ? a.charAt(v & 63) : '='); } return s.toString(); }

    // ---------------------------------------------------------------- SPAKE2 sobre Ed25519, igual que BoringSSL: los dos demuestran que saben el código sin decirlo
    static final BigInteger P = BigInteger.ONE.shiftLeft(255).subtract(BigInteger.valueOf(19)), L = BigInteger.ONE.shiftLeft(252).add(new BigInteger("27742317777372353535851937790883648493")), DD = BigInteger.valueOf(-121665).multiply(BigInteger.valueOf(121666).modInverse(P)).mod(P);
    static final BigInteger[] CERO = {BigInteger.ZERO, BigInteger.ONE, BigInteger.ONE, BigInteger.ZERO};
    static final BigInteger[] BB = punto(le(BigInteger.valueOf(4).multiply(BigInteger.valueOf(5).modInverse(P)).mod(P), 32)), MM = punto(hex("5ada7e4bf6ddd9adb6626d32131c6b5c51a1e347a3478f53cfcf441b88eed12e")), NN = punto(hex("10e3df0ae37d8e7a99b5fe74b44672103dbddcbd06af680d71329a11693bc778"));
    static byte[] hex(String s) { byte[] r = new byte[s.length() / 2]; for (int i = 0; i < r.length; i++) r[i] = (byte) Integer.parseInt(s.substring(2 * i, 2 * i + 2), 16); return r; }
    static BigInteger[] punto(byte[] b) {
        byte[] c = b.clone(); int s = c[31] >> 7 & 1; c[31] &= 127; BigInteger y = deLe(c).mod(P), y2 = y.multiply(y), x2 = y2.subtract(BigInteger.ONE).multiply(DD.multiply(y2).add(BigInteger.ONE).modInverse(P)).mod(P), x = x2.modPow(P.add(BigInteger.valueOf(3)).shiftRight(3), P);
        if (!x.multiply(x).mod(P).equals(x2)) x = x.multiply(BigInteger.valueOf(2).modPow(P.subtract(BigInteger.ONE).shiftRight(2), P)).mod(P); if (!x.multiply(x).mod(P).equals(x2)) return null;
        if ((x.testBit(0) ? 1 : 0) != s) x = P.subtract(x); return new BigInteger[]{x, y, BigInteger.ONE, x.multiply(y).mod(P)};
    }
    static BigInteger[] suma(BigInteger[] p, BigInteger[] q) {
        BigInteger a = p[1].subtract(p[0]).multiply(q[1].subtract(q[0])).mod(P), b = p[1].add(p[0]).multiply(q[1].add(q[0])).mod(P), c = p[3].multiply(DD.shiftLeft(1)).mod(P).multiply(q[3]).mod(P), d = p[2].multiply(q[2]).shiftLeft(1).mod(P), e = b.subtract(a), f = d.subtract(c), g = d.add(c), h = b.add(a);
        return new BigInteger[]{e.multiply(f).mod(P), g.multiply(h).mod(P), f.multiply(g).mod(P), e.multiply(h).mod(P)};
    }
    static BigInteger[] veces(BigInteger k, BigInteger[] p) { BigInteger[] r = CERO; for (int i = k.bitLength() - 1; i >= 0; i--) { r = suma(r, r); if (k.testBit(i)) r = suma(r, p); } return r; }
    static BigInteger[] menos(BigInteger[] p) { return new BigInteger[]{P.subtract(p[0]).mod(P), p[1], p[2], P.subtract(p[3]).mod(P)}; }
    static byte[] enBytes(BigInteger[] p) { BigInteger z = p[2].modInverse(P); byte[] r = le(p[1].multiply(z).mod(P), 32); if (p[0].multiply(z).mod(P).testBit(0)) r[31] |= (byte) 128; return r; }

    static final class Spake {
        final boolean yo; final byte[] hash, msg; final BigInteger w, x;
        /** `cliente`: quien lee el código. El otro lado solo se usa en las pruebas. */
        Spake(boolean cliente, byte[] clave) throws GeneralSecurityException {
            yo = cliente; hash = MessageDigest.getInstance("SHA-512").digest(clave); BigInteger k = deLe(hash).mod(L); for (int i = 0; i < 3; i++) if (k.testBit(i)) k = k.add(L.shiftLeft(i)); w = k;
            byte[] r = new byte[64]; new SecureRandom().nextBytes(r); x = deLe(r).mod(L).shiftLeft(3); msg = enBytes(suma(veces(x, BB), veces(w, yo ? MM : NN)));
        }
        byte[] acaba(byte[] otro) throws GeneralSecurityException {
            BigInteger[] q = otro.length == 32 ? punto(otro) : null; if (q == null) throw new GeneralSecurityException("punto"); byte[] dh = enBytes(veces(x, suma(q, menos(veces(w, yo ? NN : MM)))));
            MessageDigest d = MessageDigest.getInstance("SHA-512"); byte[] a = "adb pair client\0".getBytes(), b = "adb pair server\0".getBytes(); for (byte[] v : new byte[][]{a, b, yo ? msg : otro, yo ? otro : msg, dh, hash}) { byte[] n = new byte[8]; pon(n, 0, v.length); d.update(n); d.update(v); } return d.digest();
        }
    }
    static byte[] hkdf(byte[] k) throws GeneralSecurityException { Mac m = Mac.getInstance("HmacSHA256"); m.init(new SecretKeySpec(new byte[32], "HmacSHA256")); byte[] p = m.doFinal(k); m.init(new SecretKeySpec(p, "HmacSHA256")); m.update("adb pairing_auth aes-128-gcm key".getBytes()); m.update((byte) 1); return Arrays.copyOf(m.doFinal(), 16); }
    static byte[] gcm(int modo, byte[] k, byte[] d) throws GeneralSecurityException { Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(modo, new SecretKeySpec(k, "AES"), new GCMParameterSpec(128, new byte[12])); return c.doFinal(d); }

    // ---------------------------------------------------------------- TLS 1.3. Android 9 no lo trae, por eso va Conscrypt dentro
    static Provider prov; static synchronized Provider prov() { if (prov == null) prov = Conscrypt.newProvider(); return prov; }
    /** `adb` no comprueba el certificado del móvil, porque es de usar y tirar: quien es quien lo demuestra el código al emparejar, y después la llave de este lado. */
    static SSLContext tls(final Llave k) throws GeneralSecurityException {
        SSLContext c = SSLContext.getInstance("TLSv1.3", prov());
        c.init(new KeyManager[]{new X509ExtendedKeyManager() {
            @Override public String[] getClientAliases(String t, Principal[] i) { return new String[]{"k"}; } @Override public String chooseClientAlias(String[] t, Principal[] i, Socket s) { return "k"; } @Override public String chooseEngineClientAlias(String[] t, Principal[] i, SSLEngine e) { return "k"; }
            @Override public String[] getServerAliases(String t, Principal[] i) { return new String[]{"k"}; } @Override public String chooseServerAlias(String t, Principal[] i, Socket s) { return "k"; } @Override public String chooseEngineServerAlias(String t, Principal[] i, SSLEngine e) { return "k"; }
            @Override public X509Certificate[] getCertificateChain(String a) { return new X509Certificate[]{k.cert}; } @Override public PrivateKey getPrivateKey(String a) { return k.pri; }
        }}, new TrustManager[]{new X509TrustManager() { @Override public void checkClientTrusted(X509Certificate[] c, String a) { } @Override public void checkServerTrusted(X509Certificate[] c, String a) { } @Override public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; } }}, null);
        return c;
    }
    static Socket enchufa(String h, int p, int ms) throws IOException { Socket s = new Socket(); s.connect(new InetSocketAddress(h, p), ms); s.setTcpNoDelay(true); return s; }

    /** Empareja. Devuelve cómo se llama el otro en la red, para reconocerlo luego. */
    static String empareja(String h, int p, String cod, Llave k) throws IOException, GeneralSecurityException {
        Socket t = enchufa(h, p, 5000); t.setSoTimeout(10000);
        try { SSLSocket s = (SSLSocket) tls(k).getSocketFactory().createSocket(t, h, p, true); s.setUseClientMode(true); s.setEnabledProtocols(new String[]{"TLSv1.3"}); s.startHandshake(); return trato(true, s, cod, k.publica(), 0); } finally { t.close(); }
    }
    static String trato(boolean cliente, SSLSocket s, String cod, String digo, int tipo) throws IOException, GeneralSecurityException {
        byte[] e = Conscrypt.exportKeyingMaterial(s, "adb-label\0", null, 64), c = cod.getBytes(), z = Arrays.copyOf(c, c.length + 64); System.arraycopy(e, 0, z, c.length, 64); Spake y = new Spake(cliente, z); DataInputStream i = new DataInputStream(s.getInputStream()); OutputStream o = s.getOutputStream();
        trozo(o, 0, y.msg); byte[] k = hkdf(y.acaba(trozo(i, 0, 64))), yo = new byte[8192], a = digo.getBytes(); yo[0] = (byte) tipo; System.arraycopy(a, 0, yo, 1, a.length); trozo(o, 1, gcm(Cipher.ENCRYPT_MODE, k, yo)); byte[] r;
        try { r = gcm(Cipher.DECRYPT_MODE, k, trozo(i, 1, 16384)); } catch (GeneralSecurityException x) { throw new Malo("codigo"); } catch (EOFException x) { throw new Malo("codigo"); } catch (SocketException x) { throw new Malo("codigo"); }
        int n = 1; while (n < r.length && r[n] != 0) n++; return new String(r, 1, n - 1, "UTF-8");
    }
    static void trozo(OutputStream o, int t, byte[] b) throws IOException { byte[] r = new byte[6 + b.length]; r[0] = 1; r[1] = (byte) t; r[2] = (byte) (b.length >> 24); r[3] = (byte) (b.length >> 16); r[4] = (byte) (b.length >> 8); r[5] = (byte) b.length; System.arraycopy(b, 0, r, 6, b.length); o.write(r); o.flush(); }
    static byte[] trozo(DataInputStream i, int t, int max) throws IOException { int v = i.readUnsignedByte(), q = i.readUnsignedByte(), n = i.readInt(); if (v != 1 || q != t || n <= 0 || n > max) throw new Malo("trato"); byte[] b = new byte[n]; i.readFully(b); return b; }

    // ---------------------------------------------------------------- la conexión
    Socket s; DataInputStream in; OutputStream out; final Map<Integer, Flujo> F = new ConcurrentHashMap<Integer, Flujo>(); int sig = 1, max = 4096; String cartel = ""; volatile boolean rota;
    Adb(String h, int p, Llave k) throws IOException, GeneralSecurityException {
        s = enchufa(h, p, 5000);
        try {
            s.setSoTimeout(10000); in = new DataInputStream(s.getInputStream()); out = s.getOutputStream(); saluda(); Msj m = recibe();
            if (m.c == STLS) { envia(STLS, 0x01000000, 0, new byte[0], 0, 0); SSLSocket t = (SSLSocket) tls(k).getSocketFactory().createSocket(s, h, p, true); t.setUseClientMode(true); t.setEnabledProtocols(new String[]{"TLSv1.3"}); try { t.startHandshake(); s = t; in = new DataInputStream(new BufferedInputStream(t.getInputStream(), 65536)); out = t.getOutputStream(); m = recibe(); } catch (SSLException x) { throw new Malo("llave"); } catch (EOFException x) { throw new Malo("llave"); } catch (SocketException x) { throw new Malo("llave"); } }
            else throw new Malo("inseguro"); // sin TLS iría todo a la vista
            if (m.c != CNXN) throw new Malo("llave"); max = Math.max(4096, Math.min(TOPE, m.b)); cartel = new String(m.d, "UTF-8"); s.setSoTimeout(0);
        } catch (IOException x) { s.close(); throw x; } catch (GeneralSecurityException x) { s.close(); throw x; }
        Thread t = new Thread("adb") { @Override public void run() { oye(); } }; t.setDaemon(true); t.start();
    }
    /** Por cable: el otro manda un reto, se firma con la llave de este Armpal y, si no la conoce, le pregunta a su dueño en su pantalla. */
    Adb(InputStream i, OutputStream o, Closeable c, Llave k, Runnable pregunta) throws IOException, GeneralSecurityException {
        cable = c; in = new DataInputStream(i); out = o; boolean firmado = false, dada = false;
        try {
            saluda(); while (true) { Msj m = recibe(); if (m.c == CNXN) { max = Math.max(4096, Math.min(TOPE, m.b)); cartel = new String(m.d, "UTF-8"); break; } if (m.c != AUTH || m.a != 1) continue; // restos de otra vez
                if (!firmado) { firmado = true; byte[] f = firma(k, m.d); envia(AUTH, 2, 0, f, 0, f.length); } else if (!dada) { dada = true; byte[] q = (k.publica() + "\0").getBytes(); envia(AUTH, 3, 0, q, 0, q.length); if (pregunta != null) pregunta.run(); } }
        } catch (IOException x) { c.close(); throw x; } catch (GeneralSecurityException x) { c.close(); throw x; }
        Thread t = new Thread("adb") { @Override public void run() { oye(); } }; t.setDaemon(true); t.start();
    }
    static final int AUTH = 0x48545541; Closeable cable; static final byte[] SHA = {0x30, 0x21, 0x30, 9, 6, 5, 0x2b, 14, 3, 2, 0x1a, 5, 0, 4, 20};
    /** El reto se firma como si ya fuera un resumen SHA-1, que es lo que espera adbd. */
    static byte[] firma(Llave k, byte[] reto) throws IOException, GeneralSecurityException { if (reto.length != 20) throw new Malo("trato"); Signature g = Signature.getInstance("NONEwithRSA"); g.initSign(k.pri); g.update(SHA); g.update(reto); return g.sign(); }
    void saluda() throws IOException { byte[] b = "host::features=shell_v2,cmd".getBytes(); envia(CNXN, 0x01000001, TOPE, b, 0, b.length); }
    static final class Msj { int c, a, b; byte[] d; }
    Msj recibe() throws IOException { byte[] h = new byte[24]; in.readFully(h); Msj m = new Msj(); m.c = lee(h, 0); m.a = lee(h, 4); m.b = lee(h, 8); int n = lee(h, 12); if (n < 0 || n > TOPE || lee(h, 20) != ~m.c) throw new Malo("mensaje"); m.d = new byte[n]; in.readFully(m.d); return m; }
    synchronized void envia(int c, int a, int b, byte[] d, int o, int n) throws IOException { byte[] r = new byte[24 + n]; int q = 0; for (int i = 0; i < n; i++) q += d[o + i] & 255; pon(r, 0, c); pon(r, 4, a); pon(r, 8, b); pon(r, 12, n); pon(r, 16, q); pon(r, 20, ~c); if (cable != null) { out.write(r, 0, 24); if (n > 0) out.write(d, o, n); return; } /* por USB, la cabecera y lo demás van en envíos distintos */ System.arraycopy(d, o, r, 24, n); out.write(r); out.flush(); }
    void oye() {
        try { while (!rota) { Msj m = recibe(); Flujo f = F.get(m.b); if (m.c == OKAY && f != null) { f.otro = m.a; f.paso.release(); } else if (m.c == WRTE && f != null) f.cola.add(m.d); else if (m.c == CLSE && f != null) f.fin(); } }
        catch (IOException x) { } finally { close(); }
    }
    Flujo abre(String serv) throws IOException { Flujo f; synchronized (F) { f = new Flujo(sig++); F.put(f.id, f); } byte[] b = (serv + "\0").getBytes("UTF-8"); envia(OPEN, f.id, 0, b, 0, b.length); if (!f.espera(8000) || f.otro == 0) { f.close(); throw new Malo("canal"); } return f; }
    /** Una orden corta y lo que contesta. */
    String di(String orden) throws IOException { Flujo f = abre("exec:" + orden); ByteArrayOutputStream o = new ByteArrayOutputStream(); try { byte[] b; while ((b = f.lee(6000)) != null && b.length > 0 && o.size() < 1 << 18) o.write(b); } finally { f.close(); } return o.toString("UTF-8"); }
    @Override public void close() { rota = true; try { if (cable != null) cable.close(); else s.close(); } catch (IOException x) { } for (Flujo f : F.values()) f.fin(); F.clear(); }

    class Flujo implements Closeable {
        final int id; volatile int otro; volatile boolean cerrado; final Semaphore paso = new Semaphore(0); final LinkedBlockingQueue<byte[]> cola = new LinkedBlockingQueue<byte[]>(); final byte[] FIN = new byte[0];
        Flujo(int i) { id = i; }
        boolean espera(int ms) throws IOException { try { return paso.tryAcquire(ms, TimeUnit.MILLISECONDS); } catch (InterruptedException x) { Thread.currentThread().interrupt(); throw new InterruptedIOException(); } }
        /** null: se ha acabado. Vacío: no ha llegado nada en ese rato. */
        byte[] lee(int ms) throws IOException { byte[] b; try { b = cola.poll(ms, TimeUnit.MILLISECONDS); } catch (InterruptedException x) { Thread.currentThread().interrupt(); throw new InterruptedIOException(); } if (b == null) return new byte[0]; if (b == FIN) { cola.add(FIN); return null; } if (!cerrado) envia(OKAY, id, otro, b, 0, 0); return b.length == 0 ? lee(ms) : b; }
        void escribe(byte[] b) throws IOException { for (int o = 0; o < b.length; o += max) { if (cerrado) throw new Malo("cerrado"); envia(WRTE, id, otro, b, o, Math.min(max, b.length - o)); if (!espera(8000)) throw new Malo("lento"); } }
        void fin() { if (cerrado) return; cerrado = true; F.remove(id); cola.add(FIN); paso.release(); }
        @Override public void close() { if (!cerrado) { try { envia(CLSE, id, otro, FIN, 0, 0); } catch (IOException x) { } fin(); } }
    }
}
