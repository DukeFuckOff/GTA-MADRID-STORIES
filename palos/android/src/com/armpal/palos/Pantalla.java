package com.armpal.palos;

import android.content.*;
import android.graphics.*;
import android.media.*;
import android.net.nsd.*;
import android.net.wifi.WifiManager;
import android.os.*;
import android.view.*;
import android.widget.FrameLayout;
import android.widget.ImageView;
import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.*;
import org.json.*;

/** Ver y tocar otro móvil desde el Armpal, por WiFi, con la depuración inalámbrica que su dueño enciende y empareja con un código.
 *  La imagen la manda `screenrecord` y los toques los hace `input`, que ya vienen en Android: en el otro no se instala ni se deja nada.
 *  Solo con PalOS delante y sin bloquear. Al salir se corta. No se graba ni se guarda ninguna imagen. */
class Pantalla {
    static Pantalla me; static final Handler ui = new Handler(Looper.getMainLooper());
    static final Pattern DIR = Pattern.compile("(\\d{1,3}(?:\\.\\d{1,3}){3}):(\\d{2,5})"), CUR = Pattern.compile("cur=(\\d+)x(\\d+)"), TOQUE = Pattern.compile("([dmu]),(-?[0-9.]{1,8}),(-?[0-9.]{1,8})");
    static final Set<String> TECLAS = new HashSet<String>(Arrays.asList("3", "4", "187", "24", "25", "85", "26", "224", "66", "67", "61", "19", "20", "21", "22", "111", "112")); // y ninguna más
    final Main c; volatile boolean fuera, uniendo; volatile String st = "busca", mal = "", quien = "", modelo = ""; volatile Adb adb; volatile int dw, dh, giro; volatile boolean viva, fotos;
    final Map<String, String> par = new ConcurrentHashMap<String, String>(), cons = new ConcurrentHashMap<String, String>(); final ExecutorService hilo = Executors.newSingleThreadExecutor(), dedo = Executors.newSingleThreadExecutor();
    Pantalla(Main c) { this.c = c; }

    static synchronized String cmd(Main c, String op, String a) {
        try {
            if (op.equals("sal")) { cierra(); return "{\"st\":\"busca\"}"; } if (Aod.locked(c) || !Main.front) return "{\"st\":\"busca\"}";
            if (me == null) { if (!op.matches("entra|mira")) return "{\"st\":\"busca\"}"; me = new Pantalla(c); me.empieza(); } final Pantalla p = me; p.haz(op, a == null ? "" : a); return p.estado().toString();
        } catch (JSONException e) { return "{\"st\":\"no\"}"; }
    }
    static synchronized void cierra() { final Pantalla p = me; me = null; if (p != null) p.fin(); }
    JSONObject estado() throws JSONException { return new JSONObject().put("st", st).put("mal", mal).put("n", modelo).put("w", dw).put("h", dh).put("viva", viva).put("fotos", fotos).put("par", !par.isEmpty()).put("con", !cons.isEmpty()).put("sab", sabidos(c).length() > 0); }

    // ---------------------------------------------------------------- lo que se recuerda: la llave, sellada, y los móviles emparejados
    static SharedPreferences caja(Context c) { return c.getSharedPreferences("pantalla", 0); }
    static JSONObject sabidos(Context c) { try { return new JSONObject(caja(c).getString("l", "{}")); } catch (JSONException e) { return new JSONObject(); } }
    static Adb.Llave llave(Context c) throws Exception { String s = caja(c).getString("k", null); if (s != null) try { return new Adb.Llave(android.util.Base64.decode(Cloud.open(s), 0)); } catch (Exception e) { caja(c).edit().clear().commit(); } byte[] k = Adb.Llave.nueva(); caja(c).edit().putString("k", Cloud.seal(android.util.Base64.encodeToString(k, 2))).commit(); return new Adb.Llave(k); }
    void apunta(String n, String m, String d) { try { JSONObject o = sabidos(c); JSONObject x = o.optJSONObject(n); if (x == null) x = new JSONObject(); if (m != null) x.put("m", m); if (d != null) x.put("d", d); caja(c).edit().putString("l", o.put(n, x).toString()).apply(); } catch (JSONException e) { } }

    void haz(String op, String a) {
        if (op.equals("cod") && a.matches("\\d{6}")) empareja(a, null); else if (op.equals("codir")) { int i = a.indexOf(' '); if (i == 6 && a.substring(0, 6).matches("\\d{6}")) empareja(a.substring(0, 6), a.substring(7)); }
        else if (op.equals("dir")) { Iterator<String> i = sabidos(c).keys(); une(!quien.isEmpty() ? quien : i.hasNext() ? i.next() : "", a); } else if (op.equals("otra")) { mal = ""; st = "busca"; prueba(); } else if (op.equals("olvida")) { corta(); caja(c).edit().clear().apply(); st = "busca"; mal = ""; }
        else if (op.equals("toca")) toca(a); else if (op.equals("tecla") && TECLAS.contains(a)) ordena("input keyevent " + a); else if (op.equals("texto")) { String s = texto(a); if (s != null) ordena("input text " + s); }
        else if (op.equals("rect")) coloca(a);
    }
    /** Solo letras de las de siempre, entre comillas simples: nada de lo que escribas puede ser una orden. */
    static String texto(String a) { if (a.isEmpty() || a.length() > 200) return null; StringBuilder s = new StringBuilder("'"); for (char x : a.toCharArray()) { if (x < 32 || x > 126) return null; s.append(x == '\'' ? "'\\''" : x == ' ' ? "%s" : String.valueOf(x)); } return s.append("'").toString(); }
    static String[] casa(String d) { Matcher m = DIR.matcher(d.trim()); if (!m.matches()) return null; try { InetAddress x = InetAddress.getByName(m.group(1)); int p = Integer.parseInt(m.group(2)); return (x.isSiteLocalAddress() || x.isLinkLocalAddress()) && p > 0 && p < 65536 ? new String[]{m.group(1), m.group(2)} : null; } catch (IOException e) { return null; } }

    // ---------------------------------------------------------------- encontrarlo en la WiFi
    NsdManager nsd; WifiManager.MulticastLock cerrojo; final List<NsdManager.DiscoveryListener> oidos = new ArrayList<NsdManager.DiscoveryListener>(); final LinkedList<NsdServiceInfo> pendientes = new LinkedList<NsdServiceInfo>(); boolean resolviendo;
    void empieza() { ui.post(new Runnable() { @Override public void run() { if (fuera) return; try {
        WifiManager w = (WifiManager) c.getApplicationContext().getSystemService(Context.WIFI_SERVICE); cerrojo = w.createMulticastLock("palos"); cerrojo.setReferenceCounted(false); cerrojo.acquire();
        nsd = (NsdManager) c.getSystemService(Context.NSD_SERVICE); escucha("_adb-tls-pairing._tcp", par); escucha("_adb-tls-connect._tcp", cons);
    } catch (RuntimeException e) { android.util.Log.e("PalOS", "pantalla", e); } } }); prueba(); }
    void escucha(String t, final Map<String, String> m) {
        NsdManager.DiscoveryListener l = new NsdManager.DiscoveryListener() {
            @Override public void onStartDiscoveryFailed(String s, int e) { } @Override public void onStopDiscoveryFailed(String s, int e) { } @Override public void onDiscoveryStarted(String s) { } @Override public void onDiscoveryStopped(String s) { }
            @Override public void onServiceFound(final NsdServiceInfo i) { ui.post(new Runnable() { @Override public void run() { pendientes.add(i); resuelve(); } }); }
            @Override public void onServiceLost(NsdServiceInfo i) { m.remove(i.getServiceName()); }
        }; oidos.add(l); nsd.discoverServices(t, NsdManager.PROTOCOL_DNS_SD, l);
    }
    /** Android solo sabe resolver de uno en uno. */
    void resuelve() {
        if (fuera || resolviendo || pendientes.isEmpty()) return; resolviendo = true; final NsdServiceInfo q = pendientes.poll(); final Map<String, String> m = q.getServiceType().contains("pairing") ? par : cons;
        nsd.resolveService(q, new NsdManager.ResolveListener() {
            @Override public void onResolveFailed(NsdServiceInfo i, int e) { ui.postDelayed(new Runnable() { @Override public void run() { resolviendo = false; if (!fuera) { pendientes.add(q); resuelve(); } } }, 700); }
            @Override public void onServiceResolved(final NsdServiceInfo i) { ui.post(new Runnable() { @Override public void run() { resolviendo = false; InetAddress h = i.getHost(); if (h instanceof Inet4Address) { m.put(i.getServiceName(), h.getHostAddress() + ":" + i.getPort()); if (m == cons) prueba(); } resuelve(); } }); }
        });
    }
    /** ¿Hay alguno de los tuyos a la vista? Pues con ese. Si no se anuncia, se prueba donde estaba la última vez. */
    void prueba() {
        if (fuera || uniendo || adb != null) return; JSONObject s = sabidos(c); for (Map.Entry<String, String> e : cons.entrySet()) if (s.has(e.getKey())) { une(e.getKey(), e.getValue()); return; }
        if (st.equals("busca") && mal.isEmpty() && cons.isEmpty()) { Iterator<String> i = s.keys(); if (i.hasNext()) { String n = i.next(), d = s.optJSONObject(n).optString("d"); if (!d.isEmpty()) une(n, d); } }
    }

    // ---------------------------------------------------------------- emparejar y unirse
    void empareja(final String cod, String dir) {
        if (uniendo) return; if (dir == null) { Iterator<String> i = par.values().iterator(); if (!i.hasNext()) { mal = "nopar"; return; } dir = i.next(); } final String[] h = casa(dir); if (h == null) { mal = "dir"; return; }
        uniendo = true; st = "empareja"; mal = ""; hilo.execute(new Runnable() { @Override public void run() {
            try { String n = Adb.empareja(h[0], Integer.parseInt(h[1]), cod, llave(c)); if (fuera) return; apunta(n, null, null); quien = n; st = "busca"; }
            catch (Adb.Malo e) { mal = e.getMessage().equals("codigo") ? "codigo" : "red"; st = "busca"; } catch (IOException e) { mal = "red"; st = "busca"; } catch (Throwable e) { android.util.Log.e("PalOS", "pantalla", e); mal = "aqui"; st = "busca"; } finally { uniendo = false; }
            if (mal.isEmpty()) prueba();
        } });
    }
    void une(final String n, String dir) {
        final String[] h = casa(dir); if (h == null) { mal = "dir"; return; } if (uniendo || adb != null) return; uniendo = true; st = "une"; mal = "";
        hilo.execute(new Runnable() { @Override public void run() {
            Adb a = null; try {
                if (fuera) return; a = new Adb(h[0], Integer.parseInt(h[1]), llave(c)); Matcher m = Pattern.compile("ro\\.product\\.model=([^;]{1,40})").matcher(a.cartel); modelo = m.find() ? m.group(1) : "Android"; if (!mide(a)) throw new Adb.Malo("canal"); if (!n.isEmpty()) apunta(n, modelo, h[0] + ":" + h[1]);
                a.di("input keyevent 224"); synchronized (Pantalla.this) { if (fuera) { a.close(); return; } adb = a; } st = "con"; vigila(a); ve(a);
            } catch (IOException e) { if (a != null) a.close(); String x = e.getMessage(); mal = e instanceof Adb.Malo && "llave".equals(x) ? "llave" : e instanceof Adb.Malo && "inseguro".equals(x) ? "inseguro" : "nohay"; st = "busca"; } catch (Throwable e) { if (a != null) a.close(); android.util.Log.e("PalOS", "pantalla", e); mal = "aqui"; st = "busca"; } finally { uniendo = false; }
        } });
    }
    static int[] mira(String s) { Matcher m = CUR.matcher(s); if (!m.find()) return null; int w = Integer.parseInt(m.group(1)), h = Integer.parseInt(m.group(2)); return w > 0 && h > 0 && w < 10000 && h < 10000 ? new int[]{w, h} : null; }
    boolean mide(Adb a) throws IOException { int[] t = mira(a.di("dumpsys window displays | grep -m1 cur=")); if (t == null) { Matcher m = Pattern.compile("(\\d+)x(\\d+)\\s*$").matcher(a.di("wm size").trim()); if (dw > 0) return true; if (!m.find()) return false; t = new int[]{Integer.parseInt(m.group(1)), Integer.parseInt(m.group(2))}; } if (t[0] != dw || t[1] != dh) { dw = t[0]; dh = t[1]; acomoda(); } return true; }
    /** Mira cada poco si el otro se ha girado o se ha ido. */
    void vigila(final Adb a) { Thread t = new Thread("pantalla-vigila") { @Override public void run() { try { while (!fuera && !a.rota) { Thread.sleep(1200); mide(a); } } catch (InterruptedException e) { } catch (IOException e) { } if (!fuera && adb == a) { a.close(); adb = null; viva = false; st = "busca"; mal = "ido"; quita(); } } }; t.setDaemon(true); t.start(); }
    void corta() { Adb a = adb; adb = null; viva = false; if (a != null) a.close(); quita(); }
    void fin() {
        fuera = true; final Adb a = adb; adb = null; new Thread() { @Override public void run() { if (a != null) a.close(); } }.start(); hilo.shutdownNow(); dedo.shutdownNow(); quita();
        ui.post(new Runnable() { @Override public void run() { for (NsdManager.DiscoveryListener l : oidos) try { nsd.stopServiceDiscovery(l); } catch (RuntimeException e) { } oidos.clear(); if (cerrojo != null && cerrojo.isHeld()) cerrojo.release(); } });
    }

    // ---------------------------------------------------------------- la imagen
    TextureView tv; ImageView iv; volatile Surface sup; float rx, ry, rw, rh; boolean puesto;
    /** Tamaño que se le pide: el lado largo a 1280 y todo múltiplo de 16, que es lo que tragan los codificadores. */
    static int[] talla(int w, int h) { float k = Math.min(1f, 1280f / Math.max(w, h)); return new int[]{Math.max(16, Math.round(w * k / 16) * 16), Math.max(16, Math.round(h * k / 16) * 16)}; }
    void ve(final Adb a) { Thread t = new Thread("pantalla-ve") { @Override public void run() {
        int fallos = 0; while (!fuera && !a.rota && adb == a) try {
            Surface s = sup; if (s == null || !s.isValid()) { Thread.sleep(80); continue; }
            if (fallos >= 3) { fotos = true; foto(a); continue; } int w = dw, h = dh; long t0 = SystemClock.elapsedRealtime(); if (video(a, s, w, h) || SystemClock.elapsedRealtime() - t0 > 20000) fallos = 0; else if (dw == w && dh == h && sup == s) { fallos++; Thread.sleep(250); }
        } catch (InterruptedException e) { return; } catch (IOException e) { if (a.rota) return; fallos++; } catch (RuntimeException e) { android.util.Log.e("PalOS", "pantalla", e); fallos++; }
    } }; t.setDaemon(true); t.start(); }
    /** Un tramo de vídeo. Android los corta a los tres minutos, así que al acabar se pide otro. */
    boolean video(final Adb a, final Surface s, final int w, final int h) throws IOException {
        int[] t = talla(w, h); Adb.Flujo f = a.abre("exec:screenrecord --output-format=h264 --bit-rate 4000000 --size " + t[0] + "x" + t[1] + " --time-limit 175 - 2>/dev/null"); final Deco d = new Deco(s, t[0], t[1]); Nal n = new Nal(d); boolean algo = false; long ini = SystemClock.elapsedRealtime();
        try { while (!fuera && adb == a && sup == s && dw == w && dh == h) { byte[] b = f.lee(algo && n.hay() ? 16 : 300); if (b == null) break; if (b.length == 0) { n.vacia(); if (!algo && SystemClock.elapsedRealtime() - ini > 5000) break; continue; } algo = true; n.mete(b, b.length); if (d.vistas > 0 && !viva) { viva = true; fotos = false; } } }
        finally { f.close(); d.cierra(); } return d.vistas > 0;
    }
    /** Si su vídeo no va, a base de capturas: lento, pero se ve. */
    void foto(Adb a) throws IOException, InterruptedException {
        Adb.Flujo f = a.abre("exec:screencap -p 2>/dev/null"); ByteArrayOutputStream o = new ByteArrayOutputStream(); try { byte[] b; while ((b = f.lee(5000)) != null && b.length > 0 && o.size() < 30 << 20) o.write(b); } finally { f.close(); }
        BitmapFactory.Options q = new BitmapFactory.Options(); q.inSampleSize = 2; q.inPreferredConfig = Bitmap.Config.RGB_565; final Bitmap m = BitmapFactory.decodeByteArray(o.toByteArray(), 0, o.size(), q); if (m == null) { Thread.sleep(1500); return; }
        viva = true; ui.post(new Runnable() { @Override public void run() { if (iv != null) { iv.setVisibility(View.VISIBLE); iv.setImageBitmap(m); } } });
    }
    interface Sale { void cuadro(byte[] b, int n, boolean conf); }
    /** Parte el chorro en cuadros. Un cuadro solo se sabe acabado cuando empieza el siguiente, o cuando deja de llegar nada. */
    static class Nal {
        final Sale s; byte[] b = new byte[1 << 16]; int n, visto; int ini = -1; boolean conf, cuadro; Nal(Sale s) { this.s = s; }
        boolean hay() { return ini >= 0 && cuadro; }
        void mete(byte[] d, int k) {
            if (n + k > b.length) b = Arrays.copyOf(b, Math.max(b.length * 2, n + k)); System.arraycopy(d, 0, b, n, k); n += k; int i = visto;
            for (; i + 4 < n; i++) if (b[i] == 0 && b[i + 1] == 0 && b[i + 2] == 1) {
                int t = b[i + 3] & 31, e = i > 0 && b[i - 1] == 0 ? i - 1 : i; boolean img = t == 1 || t == 5, primero = !img || (b[i + 4] & 0x80) != 0, cf = t == 7 || t == 8;
                if (ini < 0) ini = e; else if (cuadro && primero || conf && !cf && !cuadro) { suelta(e); i -= e; e = 0; } if (img) cuadro = true; if (cf) conf = true; i += 3;
            } visto = i;
        }
        void suelta(int h) { if (h > ini) s.cuadro(Arrays.copyOfRange(b, ini, h), h - ini, conf && !cuadro); System.arraycopy(b, h, b, 0, n - h); n -= h; ini = 0; conf = cuadro = false; }
        void vacia() { if (!hay()) return; suelta(n); ini = -1; visto = 0; }
    }
    static class Deco implements Sale {
        final MediaCodec m; volatile int vistas; volatile boolean fuera; final Thread t; long pts;
        Deco(Surface s, int w, int h) throws IOException {
            m = MediaCodec.createDecoderByType("video/avc"); MediaFormat f = MediaFormat.createVideoFormat("video/avc", w, h); f.setInteger("low-latency", 1); try { m.configure(f, s, null, 0); m.start(); } catch (RuntimeException e) { m.release(); throw e; }
            t = new Thread("pantalla-pinta") { @Override public void run() { MediaCodec.BufferInfo i = new MediaCodec.BufferInfo(); try { while (!fuera) { int k = m.dequeueOutputBuffer(i, 20000); if (k >= 0) { m.releaseOutputBuffer(k, true); vistas++; } } } catch (IllegalStateException e) { } } }; t.setDaemon(true); t.start();
        }
        @Override public void cuadro(byte[] b, int n, boolean conf) { int k; for (int i = 0; i < 100 && !fuera; i++) if ((k = m.dequeueInputBuffer(10000)) >= 0) { ByteBuffer q = m.getInputBuffer(k); q.clear(); if (n > q.remaining()) { m.queueInputBuffer(k, 0, 0, pts, 0); return; } q.put(b, 0, n); m.queueInputBuffer(k, 0, n, pts += 16000, conf ? MediaCodec.BUFFER_FLAG_CODEC_CONFIG : 0); return; } }
        void cierra() { fuera = true; try { t.join(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } try { m.stop(); } catch (RuntimeException e) { } m.release(); }
    }

    // ---------------------------------------------------------------- dónde va. La página deja el hueco y dice cuál es; los toques los recoge ella
    void coloca(String a) { final String[] p = a.split(","); ui.post(new Runnable() { @Override public void run() {
        if (fuera) return; if (p.length != 5) { puesto = false; if (tv != null) { tv.setVisibility(View.INVISIBLE); iv.setVisibility(View.INVISIBLE); } return; } try { rx = Float.parseFloat(p[0]); ry = Float.parseFloat(p[1]); rw = Float.parseFloat(p[2]); rh = Float.parseFloat(p[3]); giro = p[4].equals("1") ? 1 : 0; } catch (NumberFormatException e) { return; }
        puesto = true; if (tv == null) monta(); tv.setVisibility(View.VISIBLE); pone();
    } }); }
    void monta() {
        FrameLayout f = (FrameLayout) c.web.getParent(); tv = new TextureView(c); iv = new ImageView(c); iv.setScaleType(ImageView.ScaleType.FIT_XY); iv.setVisibility(View.INVISIBLE); for (View v : new View[]{tv, iv}) { v.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO); f.addView(v, new FrameLayout.LayoutParams(1, 1)); }
        tv.setSurfaceTextureListener(new TextureView.SurfaceTextureListener() { @Override public void onSurfaceTextureAvailable(SurfaceTexture t, int w, int h) { sup = new Surface(t); } @Override public void onSurfaceTextureSizeChanged(SurfaceTexture t, int w, int h) { } @Override public boolean onSurfaceTextureDestroyed(SurfaceTexture t) { sup = null; return true; } @Override public void onSurfaceTextureUpdated(SurfaceTexture t) { } });
    }
    void acomoda() { ui.post(new Runnable() { @Override public void run() { if (!fuera && puesto) pone(); } }); }
    void pone() {
        int W = c.web.getWidth(), H = c.web.getHeight(); float[] q = hueco(rw * W, rh * H, dw, dh, giro); int an = Math.max(1, Math.round(giro == 1 ? q[3] : q[2])), al = Math.max(1, Math.round(giro == 1 ? q[2] : q[3])); float cx = rx * W + q[0] + q[2] / 2, cy = ry * H + q[1] + q[3] / 2;
        for (View v : new View[]{tv, iv}) { FrameLayout.LayoutParams l = (FrameLayout.LayoutParams) v.getLayoutParams(); l.width = an; l.height = al; l.gravity = Gravity.TOP | Gravity.LEFT; l.leftMargin = 0; l.topMargin = 0; v.setLayoutParams(l); v.setTranslationX(cx - an / 2f); v.setTranslationY(cy - al / 2f); v.setPivotX(an / 2f); v.setPivotY(al / 2f); v.setRotation(giro == 1 ? 90 : 0); }
    }
    void quita() { ui.post(new Runnable() { @Override public void run() { puesto = false; if (tv == null) return; ViewGroup f = (ViewGroup) tv.getParent(); if (f != null) { f.removeView(tv); f.removeView(iv); } tv = null; iv = null; sup = null; } }); }
    /** Lo más grande que cabe sin deformarse, centrado: x, y, ancho, alto. */
    static float[] hueco(float W, float H, int w, int h, int giro) { float a = giro == 1 ? h : w, b = giro == 1 ? w : h; if (a <= 0 || b <= 0) { a = 9; b = 20; } float k = Math.min(W / a, H / b); return new float[]{(W - a * k) / 2, (H - b * k) / 2, a * k, b * k}; }
    /** De un punto del hueco a uno de su pantalla. null si cae fuera. */
    static int[] punto(float x, float y, float W, float H, int w, int h, int giro, boolean pega) {
        float[] q = hueco(W, H, w, h, giro); float u = (x * W - q[0]) / q[2], v = (y * H - q[1]) / q[3]; if (!pega && (u < 0 || v < 0 || u > 1 || v > 1)) return null; u = Math.max(0, Math.min(1, u)); v = Math.max(0, Math.min(1, v));
        float a = giro == 1 ? v : u, b = giro == 1 ? 1 - u : v; return new int[]{Math.min(w - 1, Math.round(a * w)), Math.min(h - 1, Math.round(b * h))};
    }

    // ---------------------------------------------------------------- los dedos. Un `sh` abierto y una orden detrás de otra: la siguiente no sale hasta que la anterior ha acabado
    boolean abajo; Adb.Flujo sh; Adb deQuien; final Object ult = new Object(); String pend; // de los movimientos solo importa el último
    void toca(String a) {
        Matcher m = TOQUE.matcher(a); if (!m.matches() || adb == null) return; char k = m.group(1).charAt(0); int[] p; try { p = punto(Float.parseFloat(m.group(2)), Float.parseFloat(m.group(3)), rw * c.web.getWidth(), rh * c.web.getHeight(), dw, dh, giro, k != 'd'); } catch (NumberFormatException e) { return; }
        if (k == 'd') { if (p == null) return; abajo = true; ordena("input motionevent DOWN " + p[0] + " " + p[1]); return; } if (!abajo) return; if (k == 'u') { abajo = false; synchronized (ult) { pend = null; } ordena("input motionevent UP " + p[0] + " " + p[1]); return; }
        boolean ya; synchronized (ult) { ya = pend != null; pend = "input motionevent MOVE " + p[0] + " " + p[1]; } if (!ya) pide(null);
    }
    void ordena(String o) { pide(o); }
    void pide(final String o) {
        if (fuera || adb == null || !Main.front || Aod.locked(c)) return; dedo.execute(new Runnable() { @Override public void run() {
            String q = o; if (q == null) { synchronized (ult) { q = pend; pend = null; } if (q == null) return; } Adb a = adb; if (a == null) return;
            try { if (sh == null || sh.cerrado || deQuien != a) { sh = a.abre("exec:sh"); deQuien = a; } sh.escribe((q + " </dev/null >/dev/null 2>&1; echo .\n").getBytes("UTF-8")); byte[] b; while ((b = sh.lee(3000)) != null && b.length > 0 && b[b.length - 1] != '\n') { } if (b == null || b.length == 0) { sh.close(); sh = null; } } catch (IOException e) { sh = null; }
        } });
    }
}
