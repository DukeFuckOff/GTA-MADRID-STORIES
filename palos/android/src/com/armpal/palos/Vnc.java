package com.armpal.palos;

import java.io.*;
import java.net.*;
import java.util.*;
import java.util.zip.*;
import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;

/** Ver y manejar un ordenador que comparta su pantalla por VNC (RFB 3.3 a 3.8). Java pelado, para poder probarlo contra un servidor de verdad.
 *  VNC no cifra la imagen: por eso solo se deja usar dentro de la red de casa. Lo que copien en el otro no se lee. */
class Vnc implements Closeable {
    interface Lienzo { void talla(int w, int h); void trozo(int[] px, int x, int y, int w, int h); void copia(int sx, int sy, int x, int y, int w, int h); void listo(); }
    static class Malo extends IOException { Malo(String s) { super(s); } }
    static final int MAX = 1 << 24;
    final Socket s; final DataInputStream in; final OutputStream out; final Lienzo l; volatile int w, h; String nombre = ""; volatile boolean rota; int px, py;
    Vnc(String host, int puerto, String clave, Lienzo l) throws IOException {
        this.l = l; s = Adb.enchufa(host, puerto, 5000);
        try {
            s.setSoTimeout(10000); in = new DataInputStream(new BufferedInputStream(s.getInputStream(), 65536)); out = s.getOutputStream();
            byte[] v = new byte[12]; in.readFully(v); String q = new String(v, "US-ASCII"); if (!q.matches("RFB \\d{3}\\.\\d{3}\n")) throw new Malo("novnc"); int m = Integer.parseInt(q.substring(8, 11)); if (Integer.parseInt(q.substring(4, 7)) > 3) m = 8; m = m >= 8 ? 8 : m == 7 ? 7 : 3; manda(("RFB 003.00" + m + "\n").getBytes("US-ASCII"));
            int t = 0; if (m == 3) { t = in.readInt(); if (t == 0) throw new Malo("rechaza"); } else { int n = in.readUnsignedByte(); if (n == 0) throw new Malo("rechaza"); byte[] b = new byte[n]; in.readFully(b); for (byte x : b) if (x == 2 || x == 1 && t == 0) t = x; if (t != 0) manda(new byte[]{(byte) t}); }
            if (t == 2) { byte[] r = new byte[16]; in.readFully(r); if (clave.isEmpty()) throw new Malo("clave"); manda(reto(r, clave)); } else if (t != 1) throw new Malo("seguridad");
            if (t == 2 || m == 8) { int r; try { r = in.readInt(); } catch (EOFException x) { throw new Malo("clave"); } if (r != 0) throw new Malo("clave"); }
            manda(new byte[]{1}); int a = in.readUnsignedShort(), b = in.readUnsignedShort(); byte[] pf = new byte[16]; in.readFully(pf); int n = in.readInt(); if (n < 0 || n > 4096) throw new Malo("trato"); byte[] no = new byte[n]; in.readFully(no); nombre = new String(no, "UTF-8"); talla(a, b);
            manda(new byte[]{0, 0, 0, 0, 32, 24, 0, 1, 0, (byte) 255, 0, (byte) 255, 0, (byte) 255, 16, 8, 0, 0, 0, 0}); // 32 bits, azul primero
            int[] e = {16, 1, 0, -223}; ByteArrayOutputStream o = new ByteArrayOutputStream(); DataOutputStream d = new DataOutputStream(o); d.writeByte(2); d.writeByte(0); d.writeShort(e.length); for (int x : e) d.writeInt(x); manda(o.toByteArray()); s.setSoTimeout(0); s.setKeepAlive(true);
        } catch (IOException x) { s.close(); throw x; } catch (RuntimeException x) { s.close(); throw x; }
    }
    /** Al revés que en todas partes: en VNC cada letra de la clave va con los bits dados la vuelta. */
    static byte[] reto(byte[] r, String clave) throws IOException { byte[] k = new byte[8], c = clave.getBytes("ISO-8859-1"); for (int i = 0; i < 8 && i < c.length; i++) k[i] = (byte) (Integer.reverse(c[i]) >>> 24); try { Cipher d = Cipher.getInstance("DES/ECB/NoPadding"); d.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(k, "DES")); return d.doFinal(r); } catch (java.security.GeneralSecurityException e) { throw new IOException(e.toString()); } }
    synchronized void manda(byte[] b) throws IOException { out.write(b); out.flush(); }
    void talla(int a, int b) throws IOException { if (a < 1 || b < 1 || (long) a * b > MAX) throw new Malo("talla"); w = a; h = b; l.talla(a, b); }
    void pide(boolean solo) throws IOException { manda(new byte[]{3, (byte) (solo ? 1 : 0), 0, 0, 0, 0, (byte) (w >> 8), (byte) w, (byte) (h >> 8), (byte) h}); }

    /** Lee lo que llegue hasta que se corte. */
    void oye() throws IOException {
        pide(false); while (!rota) { int t = in.readUnsignedByte();
            if (t == 0) { in.readUnsignedByte(); int n = in.readUnsignedShort(); boolean otra = false; for (int i = 0; i < n; i++) otra |= cuadro(); l.listo(); pide(!otra); }
            else if (t == 1) { in.readUnsignedByte(); in.readUnsignedShort(); salta(in.readUnsignedShort() * 6L); } else if (t == 3) { in.readUnsignedByte(); in.readUnsignedShort(); salta(in.readInt() & 0xffffffffL); } else if (t != 2) throw new Malo("trato"); }
    }
    void salta(long n) throws IOException { byte[] b = new byte[8192]; while (n > 0) { int k = (int) Math.min(n, b.length); in.readFully(b, 0, k); n -= k; } }
    int[] T = new int[4096]; byte[] zc = new byte[0], zs = new byte[32768]; int zi, zn; final Inflater inf = new Inflater();
    boolean cuadro() throws IOException {
        int x = in.readUnsignedShort(), y = in.readUnsignedShort(), a = in.readUnsignedShort(), b = in.readUnsignedShort(), e = in.readInt(); if (e == -223) { talla(a, b); return true; } if (x + a > w || y + b > h) throw new Malo("trato"); if (a == 0 || b == 0) { if (e == 16) salta(in.readInt()); return false; }
        if (e == 1) { int sx = in.readUnsignedShort(), sy = in.readUnsignedShort(); if (sx + a > w || sy + b > h) throw new Malo("trato"); l.copia(sx, sy, x, y, a, b); return false; }
        if (e == 0) { byte[] f = new byte[a * 4]; int[] p = new int[a]; for (int j = 0; j < b; j++) { in.readFully(f); for (int i = 0; i < a; i++) p[i] = 0xff000000 | (f[i * 4 + 2] & 255) << 16 | (f[i * 4 + 1] & 255) << 8 | f[i * 4] & 255; l.trozo(p, x, y + j, a, 1); } return false; }
        if (e != 16) throw new Malo("trato"); int n = in.readInt(); if (n < 0 || n > 1 << 26) throw new Malo("trato"); if (zc.length < n) zc = new byte[n]; in.readFully(zc, 0, n); inf.setInput(zc, 0, n); zi = zn = 0;
        for (int j = 0; j < b; j += 64) for (int i = 0; i < a; i += 64) { int tw = Math.min(64, a - i), th = Math.min(64, b - j); losa(tw * th, tw, th); l.trozo(T, x + i, y + j, tw, th); } return false;
    }
    int z() throws IOException { if (zi == zn) { try { zn = inf.inflate(zs); } catch (DataFormatException e) { throw new Malo("trato"); } zi = 0; if (zn <= 0) throw new Malo("trato"); } return zs[zi++] & 255; }
    int color() throws IOException { int b = z(), g = z(), r = z(); return 0xff000000 | r << 16 | g << 8 | b; }
    int largo() throws IOException { int n = 1, k; do { k = z(); n += k; } while (k == 255); return n; }
    void losa(int n, int tw, int th) throws IOException {
        int t = z(); if (t == 0) { for (int i = 0; i < n; i++) T[i] = color(); return; } if (t == 1) { Arrays.fill(T, 0, n, color()); return; } if (t > 16 && t < 128 || t == 129) throw new Malo("trato");
        if (t == 128) { for (int i = 0; i < n; ) { int c = color(), k = i + largo(); if (k > n) throw new Malo("trato"); Arrays.fill(T, i, k, c); i = k; } return; }
        int m = t & 127; int[] P = new int[128]; for (int i = 0; i < m; i++) P[i] = color();
        if (t > 128) { for (int i = 0; i < n; ) { int c = z(), k = i + (c > 127 ? largo() : 1); if (k > n) throw new Malo("trato"); Arrays.fill(T, i, k, P[c & 127]); i = k; } return; }
        int bi = m == 2 ? 1 : m <= 4 ? 2 : 4; for (int j = 0; j < th; j++) { int c = 0, q = 0; for (int i = 0; i < tw; i++) { if (q == 0) { c = z(); q = 8; } q -= bi; T[j * tw + i] = P[c >> q & (1 << bi) - 1]; } }
    }

    // ---------------------------------------------------------------- lo que haces tú
    synchronized void raton(int b, int x, int y) throws IOException { px = Math.max(0, Math.min(w - 1, x)); py = Math.max(0, Math.min(h - 1, y)); manda(new byte[]{5, (byte) b, (byte) (px >> 8), (byte) px, (byte) (py >> 8), (byte) py}); }
    /** La rueda, en VNC, son los botones cuatro y cinco. */
    void rueda(int n) throws IOException { int b = n < 0 ? 8 : 16; for (int i = 0; i < Math.min(12, Math.abs(n)); i++) { raton(b, px, py); raton(0, px, py); } }
    void tecla(boolean abajo, int k) throws IOException { manda(new byte[]{4, (byte) (abajo ? 1 : 0), 0, 0, (byte) (k >> 24), (byte) (k >> 16), (byte) (k >> 8), (byte) k}); }
    static final int[] MOD = {0xffe3, 0xffe1, 0xffe9, 0xffeb, 0, 0, 0xfe03}; // control, mayús, alt, Windows y AltGr
    void pulsa(int mod, int k) throws IOException { for (int i = 0; i < 7; i++) if ((mod >> i & 1) != 0 && MOD[i] != 0) tecla(true, MOD[i]); if (k != 0) { tecla(true, k); tecla(false, k); } for (int i = 6; i >= 0; i--) if ((mod >> i & 1) != 0 && MOD[i] != 0) tecla(false, MOD[i]); }
    void texto(String t) throws IOException { for (int i = 0; i < t.length(); ) { int c = t.codePointAt(i); i += Character.charCount(c); if (c < 32 || c > 126 && c < 160) continue; pulsa(0, c < 256 ? c : 0x01000000 | c); } }
    @Override public void close() { rota = true; try { s.close(); } catch (IOException e) { } }
}
