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

/** Ver y tocar otro aparato desde el Armpal. Un móvil, por cable (depuración USB: su dueño toca Permitir) o por WiFi (depuración inalámbrica: su dueño da un código). Un ordenador, por VNC.
 *  La imagen la manda `screenrecord` y los toques los hace `input`, que ya vienen en Android: en el otro no se instala ni se deja nada.
 *  Solo con PalOS delante y sin bloquear. Al salir se corta. No se graba ni se guarda ninguna imagen. */
class Pantalla {
    static Pantalla me; static final Handler ui = new Handler(Looper.getMainLooper());
    static final Pattern DIR = Pattern.compile("(\\d{1,3}(?:\\.\\d{1,3}){3}):(\\d{2,5})"), CUR = Pattern.compile("cur=(\\d+)x(\\d+)"), COMBO = Pattern.compile("(\\d{1,2}),(\\d{1,9})"), TOQUE = Pattern.compile("([dmuhbr]),(-?[0-9.]{1,8}),(-?[0-9.]{1,8})");
    static final Set<String> TECLAS = new HashSet<String>(Arrays.asList("3", "4", "187", "24", "25", "85", "26", "224", "66", "67", "61", "19", "20", "21", "22", "111", "112")); // y ninguna más
    final Main c; volatile boolean fuera, uniendo; volatile String st = "busca", mal = "", det = "", cab = "", via = "", quien = "", modelo = ""; volatile Adb adb; volatile int dw, dh, giro; volatile boolean viva, fotos;
    final Map<String, String> par = new ConcurrentHashMap<String, String>(), cons = new ConcurrentHashMap<String, String>(), pcs = new ConcurrentHashMap<String, String>(); final ExecutorService hilo = Executors.newSingleThreadExecutor(), dedo = Executors.newSingleThreadExecutor();
    Pantalla(Main c) { this.c = c; }

    static synchronized String cmd(Main c, String op, String a) {
        try {
            if (op.equals("sal")) { cierra(); return "{\"st\":\"busca\"}"; } if (Aod.locked(c)) return "{\"st\":\"busca\"}"; if (!Main.front) return me != null && op.equals("mira") ? me.estado().toString() : "{\"st\":\"busca\"}"; // mientras Android pregunta, se espera
            if (me == null) { if (!op.matches("entra|mira")) return "{\"st\":\"busca\"}"; me = new Pantalla(c); me.empieza(); } final Pantalla p = me; p.haz(op, a == null ? "" : a); p.cable(); return p.estado().toString();
        } catch (JSONException e) { return "{\"st\":\"no\"}"; }
    }
    static synchronized void cierra() { final Pantalla p = me; me = null; if (p != null) p.fin(); }
    JSONObject estado() throws JSONException { return new JSONObject().put("st", st).put("mal", mal).put("n", modelo).put("w", dw).put("h", dh).put("viva", viva).put("fotos", fotos).put("par", !par.isEmpty()).put("con", !cons.isEmpty()).put("sab", sabidos(c).length() > 0).put("cab", cab).put("det", det).put("via", via).put("pc", vnc != null).put("pcs", caja(c).getString("pcd", pcs.isEmpty() ? "" : pcs.values().iterator().next())).put("pcc", caja(c).contains("pcc")).put("dir", par.isEmpty() ? "" : par.values().iterator().next()); }

    // ---------------------------------------------------------------- lo que se recuerda: la llave, sellada, y los móviles emparejados
    static SharedPreferences caja(Context c) { return c.getSharedPreferences("pantalla", 0); }
    static JSONObject sabidos(Context c) { try { return new JSONObject(caja(c).getString("l", "{}")); } catch (JSONException e) { return new JSONObject(); } }
    static Adb.Llave llave(Context c) throws Exception { String s = caja(c).getString("k", null); if (s != null) try { return new Adb.Llave(android.util.Base64.decode(Cloud.open(s), 0)); } catch (Exception e) { caja(c).edit().clear().commit(); } byte[] k = Adb.Llave.nueva(); caja(c).edit().putString("k", Cloud.seal(android.util.Base64.encodeToString(k, 2))).commit(); return new Adb.Llave(k); }
    void apunta(String n, String m, String d) { try { JSONObject o = sabidos(c); JSONObject x = o.optJSONObject(n); if (x == null) x = new JSONObject(); if (m != null) x.put("m", m); if (d != null) x.put("d", d); caja(c).edit().putString("l", o.put(n, x).toString()).apply(); } catch (JSONException e) { } }

    void haz(String op, String a) {
        if (op.equals("cod") && a.matches("\\d{6}")) empareja(a, null); else if (op.equals("codir")) { int i = a.indexOf(' '); if (i == 6 && a.substring(0, 6).matches("\\d{6}")) empareja(a.substring(0, 6), a.substring(7)); }
        else if (op.equals("dir")) { Iterator<String> i = sabidos(c).keys(); une(!quien.isEmpty() ? quien : i.hasNext() ? i.next() : "", a); } else if (op.equals("otra")) { mal = det = recien = ""; pedido = fallido = null; final Closeable x = abriendo; if (x != null) new Thread() { @Override public void run() { try { x.close(); } catch (IOException e) { } } }.start(); if (!uniendo && adb == null && vnc == null) st = "busca"; prueba(); } else if (op.equals("olvida")) { corta(); caja(c).edit().clear().apply(); st = "busca"; mal = det = ""; fallido = pedido = null; quien = ""; }
        else if (op.equals("toca")) toca(a); else if (op.equals("tecla") && TECLAS.contains(a)) ordena("input keyevent " + a); else if (op.equals("texto") && vnc != null) { final Vnc v = vnc; final String t = a.length() > 200 ? a.substring(0, 200) : a; red(new Hace() { @Override public void ya() throws IOException { v.texto(t); } }); } else if (op.equals("texto")) { String s = texto(a); if (s != null) ordena("input text " + s); }
        else if (op.equals("rect")) coloca(a); else if (op.equals("pc")) { int i = a.indexOf('\n'); if (i > 0) ordenador(a.substring(0, i), a.substring(i + 1)); } else if (op.equals("zoom")) { zoom = zoom == 1 ? 2.2f : 1; acomoda(); } else if (op.equals("dos")) dos(a); else if (op.equals("combo")) { final Matcher m = COMBO.matcher(a); final Vnc v = vnc; if (v != null && m.matches()) red(new Hace() { @Override public void ya() throws IOException { v.pulsa(Integer.parseInt(m.group(1)), Integer.parseInt(m.group(2))); } }); }
    }
    /** Solo letras de las de siempre, entre comillas simples: nada de lo que escribas puede ser una orden. */
    static String texto(String a) { if (a.isEmpty() || a.length() > 200) return null; StringBuilder s = new StringBuilder("'"); for (char x : a.toCharArray()) { if (x < 32 || x > 126) return null; s.append(x == '\'' ? "'\\''" : x == ' ' ? "%s" : String.valueOf(x)); } return s.append("'").toString(); }
    static String[] casa(String d) { Matcher m = DIR.matcher(d.trim()); if (!m.matches()) return null; try { InetAddress x = InetAddress.getByName(m.group(1)); int p = Integer.parseInt(m.group(2)); return (x.isSiteLocalAddress() || x.isLinkLocalAddress()) && p > 0 && p < 65536 ? new String[]{m.group(1), m.group(2)} : null; } catch (IOException e) { return null; } }

    // ---------------------------------------------------------------- encontrarlo en la WiFi
    NsdManager nsd; WifiManager.MulticastLock cerrojo; final List<NsdManager.DiscoveryListener> oidos = new ArrayList<NsdManager.DiscoveryListener>(); final LinkedList<NsdServiceInfo> pendientes = new LinkedList<NsdServiceInfo>(); boolean resolviendo;
    void empieza() { ui.post(new Runnable() { @Override public void run() { if (fuera) return; try {
        WifiManager w = (WifiManager) c.getApplicationContext().getSystemService(Context.WIFI_SERVICE); cerrojo = w.createMulticastLock("palos"); cerrojo.setReferenceCounted(false); cerrojo.acquire();
        nsd = (NsdManager) c.getSystemService(Context.NSD_SERVICE); escucha("_adb-tls-pairing._tcp", par); escucha("_adb-tls-connect._tcp", cons); escucha("_rfb._tcp", pcs);
    } catch (RuntimeException e) { android.util.Log.e("PalOS", "pantalla", e); } } }); cable(); prueba(); }
    void escucha(String t, final Map<String, String> m) {
        NsdManager.DiscoveryListener l = new NsdManager.DiscoveryListener() {
            @Override public void onStartDiscoveryFailed(String s, int e) { } @Override public void onStopDiscoveryFailed(String s, int e) { } @Override public void onDiscoveryStarted(String s) { } @Override public void onDiscoveryStopped(String s) { }
            @Override public void onServiceFound(final NsdServiceInfo i) { ui.post(new Runnable() { @Override public void run() { pendientes.add(i); resuelve(); } }); }
            @Override public void onServiceLost(NsdServiceInfo i) { m.remove(i.getServiceName()); }
        }; oidos.add(l); nsd.discoverServices(t, NsdManager.PROTOCOL_DNS_SD, l);
    }
    /** Android solo sabe resolver de uno en uno. */
    void resuelve() {
        if (fuera || resolviendo || pendientes.isEmpty()) return; resolviendo = true; final NsdServiceInfo q = pendientes.poll(); final Map<String, String> m = q.getServiceType().contains("pairing") ? par : q.getServiceType().contains("rfb") ? pcs : cons;
        nsd.resolveService(q, new NsdManager.ResolveListener() {
            @Override public void onResolveFailed(NsdServiceInfo i, int e) { ui.postDelayed(new Runnable() { @Override public void run() { resolviendo = false; if (!fuera) { pendientes.add(q); resuelve(); } } }, 700); }
            @Override public void onServiceResolved(final NsdServiceInfo i) { ui.post(new Runnable() { @Override public void run() { resolviendo = false; InetAddress h = i.getHost(); if (h instanceof Inet4Address) { m.put(i.getServiceName(), h.getHostAddress() + ":" + i.getPort()); if (m == cons) prueba(); } resuelve(); } }); }
        });
    }
    /** ¿Hay alguno de los tuyos a la vista? Pues con ese. Si no se anuncia, se prueba donde estaba la última vez. */
    void prueba() {
        if (fuera || uniendo || adb != null || vnc != null || cab.equals("listo") || cab.equals("permiso")) return; JSONObject s = sabidos(c); for (Map.Entry<String, String> e : cons.entrySet()) if (s.has(e.getKey()) || !recien.isEmpty() && e.getValue().startsWith(recien + ":")) { une(s.has(e.getKey()) || quien.isEmpty() ? e.getKey() : quien, e.getValue()); return; }
        if (recien.isEmpty() && st.equals("busca") && mal.isEmpty() && cons.isEmpty()) { Iterator<String> i = s.keys(); if (i.hasNext()) { String n = i.next(), d = s.optJSONObject(n).optString("d"); if (!d.isEmpty()) une(n, d); } }
    }

    // ---------------------------------------------------------------- emparejar y unirse
    String recien = ""; // dónde estaba el que se acaba de emparejar
    synchronized boolean coge() { if (fuera || uniendo || adb != null || vnc != null) return false; uniendo = true; return true; }
    static String cuenta(Throwable e) { String m = e.getMessage(); return (e.getClass().getSimpleName() + (m == null ? "" : ": " + m)).replaceAll("[^ -~]", "").trim(); }
    void empareja(final String cod, String dir) {
        if (uniendo) return; if (dir == null) { Iterator<String> i = par.values().iterator(); if (!i.hasNext()) { mal = "nopar"; return; } dir = i.next(); } final String[] h = casa(dir); if (h == null) { mal = "dir"; return; }
        if (!coge()) return; st = "empareja"; mal = det = ""; via = "wifi"; hilo.execute(new Runnable() { @Override public void run() {
            try { String n = Adb.empareja(h[0], Integer.parseInt(h[1]), cod, llave(c)); if (fuera) return; apunta(n, null, null); quien = n; recien = h[0]; st = "busca"; }
            catch (Adb.Malo e) { mal = e.getMessage().equals("codigo") ? "codigo" : "red"; det = cuenta(e); st = "busca"; } catch (IOException e) { mal = "red"; det = cuenta(e); st = "busca"; } catch (Throwable e) { android.util.Log.e("PalOS", "pantalla", e); mal = "aqui"; det = cuenta(e); st = "busca"; } finally { uniendo = false; }
            if (mal.isEmpty()) prueba();
        } });
    }
    void une(final String n, String dir) {
        final String[] h = casa(dir); if (h == null) { mal = "dir"; return; } if (!coge()) return; st = "une"; mal = det = ""; via = "wifi";
        hilo.execute(new Runnable() { @Override public void run() {
            Adb a = null; try {
                if (fuera) return; a = new Adb(h[0], Integer.parseInt(h[1]), llave(c)); entra(a); if (!n.isEmpty()) apunta(n, modelo, h[0] + ":" + h[1]);
            } catch (IOException e) { if (a != null) a.close(); String x = e.getMessage(); mal = e instanceof Adb.Malo && "llave".equals(x) ? "llave" : e instanceof Adb.Malo && "inseguro".equals(x) ? "inseguro" : "nohay"; det = cuenta(e); st = "busca"; } catch (Throwable e) { if (a != null) a.close(); android.util.Log.e("PalOS", "pantalla", e); mal = "aqui"; det = cuenta(e); st = "busca"; } finally { uniendo = false; }
        } });
    }
    void entra(Adb a) throws IOException {
        Matcher m = Pattern.compile("ro\\.product\\.model=([^;]{1,40})").matcher(a.cartel); modelo = m.find() ? m.group(1) : "Android"; if (!mide(a)) throw new Adb.Malo("canal");
        a.di("input keyevent 224"); synchronized (this) { if (fuera) { a.close(); return; } adb = a; } st = "con"; vigila(a); ve(a);
    }

    // ---------------------------------------------------------------- por cable: se mira solo mientras tienes Control abierto
    volatile String pedido, fallido; volatile Closeable abriendo;
    void cable() {
        if (fuera || adb != null || vnc != null || uniendo) return; if (!Cable.puede(c)) { cab = Cable.reves(c) ? "reves" : "nohost"; return; } final android.hardware.usb.UsbDevice d = Cable.busca(c, true);
        if (d == null) { pedido = fallido = null; cab = Cable.busca(c, false) != null ? "sindep" : Cable.reves(c) ? "reves" : "no"; return; } String n = d.getDeviceName();
        if (n.equals(fallido)) { cab = "mal"; return; } if (!Cable.usb(c).hasPermission(d)) { cab = "permiso"; if (!n.equals(pedido)) { pedido = n; Cable.pregunta(c, d); } return; }
        if (!coge()) return; cab = "listo"; fallido = n; st = "une"; mal = det = ""; via = "cable"; hilo.execute(new Runnable() { @Override public void run() {
            Adb a = null; try {
                if (fuera) return; Cable u = new Cable(c, d); abriendo = u; if (fuera) { u.close(); return; } a = new Adb(u.entra, u.sale, u, llave(c), new Runnable() { @Override public void run() { st = "acepta"; } }); st = "une"; entra(a); fallido = null;
            } catch (Throwable e) { if (a != null) a.close(); android.util.Log.e("PalOS", "cable", e); mal = e instanceof IOException ? "cable" : "aqui"; det = cuenta(e); st = "busca"; } finally { abriendo = null; uniendo = false; }
        } });
    }

    // ---------------------------------------------------------------- un ordenador, por VNC
    interface Hace { void ya() throws IOException; }
    void red(final Hace h) { if (fuera || !Main.front || Aod.locked(c)) return; dedo.execute(new Runnable() { @Override public void run() { try { h.ya(); } catch (IOException e) { } } }); }
    volatile Vnc vnc; volatile Bitmap lam; volatile float zoom = 1, vx = .5f, vy = .5f; volatile boolean repinta;
    void ordenador(String dir, String clave) {
        dir = dir.trim(); if (dir.indexOf(':') < 0) dir += ":5900"; final String[] h = casa(dir); if (h == null) { mal = "dir"; return; } final String d = dir; if (clave.isEmpty() && dir.equals(caja(c).getString("pcd", ""))) try { String g = caja(c).getString("pcc", null); if (g != null) clave = Cloud.open(g); } catch (Exception e) { }
        final String k = clave; if (!coge()) return; st = "une"; mal = det = ""; via = "pc"; hilo.execute(new Runnable() { @Override public void run() {
            Vnc v = null; try {
                if (fuera) return; v = new Vnc(h[0], Integer.parseInt(h[1]), k, new Vnc.Lienzo() {
                    @Override public void talla(int w, int h) { Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); b.setHasAlpha(false); b.setDensity(0); lam = b; dw = w; dh = h; ui.post(new Runnable() { @Override public void run() { if (iv != null && lam != null) iv.setImageBitmap(lam); if (!fuera && puesto) pone(); } }); }
                    @Override public void trozo(int[] p, int x, int y, int w, int h) { lam.setPixels(p, 0, w, x, y, w, h); }
                    @Override public void copia(int sx, int sy, int x, int y, int w, int h) { int[] p = new int[w * h]; lam.getPixels(p, 0, w, sx, sy, w, h); lam.setPixels(p, 0, w, x, y, w, h); }
                    @Override public void listo() { viva = true; if (repinta) return; repinta = true; ui.post(new Runnable() { @Override public void run() { repinta = false; if (iv != null) iv.invalidate(); } }); }
                });
                SharedPreferences.Editor e = caja(c).edit().putString("pcd", d); if (k.isEmpty()) e.remove("pcc"); else e.putString("pcc", Cloud.seal(k)); e.apply(); modelo = v.nombre.isEmpty() ? "PC" : v.nombre; zoom = 1; vx = vy = .5f;
                synchronized (Pantalla.this) { if (fuera) { v.close(); return; } vnc = v; } st = "con"; final Vnc w = v; Thread t = new Thread("pantalla-pc") { @Override public void run() { String por = ""; try { w.oye(); } catch (Throwable e) { por = cuenta(e); } w.close(); if (!fuera && vnc == w) { vnc = null; viva = false; det = por; mal = "ido"; st = "busca"; quita(); } } }; t.setDaemon(true); t.start(); acomoda();
            } catch (Throwable e) { if (v != null) v.close(); String x = e.getMessage(); mal = e instanceof Vnc.Malo ? "clave".equals(x) ? "clave" : "seguridad".equals(x) ? "seguridad" : "novnc" : e instanceof IOException ? "nopc" : "aqui"; det = cuenta(e); st = "busca"; } finally { uniendo = false; }
        } });
    }
    /** Cómo se ve: escala y dónde empieza. Con zoom no se sale de los bordes. */
    static float[] vista(float W, float H, int w, int h, float z, float cx, float cy) { float k = Math.min(W / w, H / h) * z, a = w * k, b = h * k; return new float[]{k, a <= W ? (W - a) / 2 : Math.max(W - a, Math.min(0, W / 2 - cx * a)), b <= H ? (H - b) / 2 : Math.max(H - b, Math.min(0, H / 2 - cy * b))}; }
    static int[] puntoPc(float x, float y, float W, float H, int w, int h, float z, float cx, float cy) { float[] v = vista(W, H, w, h, z, cx, cy); return new int[]{Math.max(0, Math.min(w - 1, (int) ((x * W - v[1]) / v[0]))), Math.max(0, Math.min(h - 1, (int) ((y * H - v[2]) / v[0])))}; }
    float rue;
    /** Dos dedos: con zoom mueven la vista; sin él, bajan. */
    void dos(String a) {
        String[] p = a.split(","); final Vnc v = vnc; if (v == null || p.length != 2) return; float x, y; try { x = Float.parseFloat(p[0]); y = Float.parseFloat(p[1]); } catch (NumberFormatException e) { return; } float W = rw * c.web.getWidth(), H = rh * c.web.getHeight(), k = vista(W, H, dw, dh, zoom, vx, vy)[0];
        if (zoom > 1) { float mx = Math.min(.5f, W / (2 * dw * k)), my = Math.min(.5f, H / (2 * dh * k)); vx = Math.max(mx, Math.min(1 - mx, vx - x * W / (dw * k))); vy = Math.max(my, Math.min(1 - my, vy - y * H / (dh * k))); acomoda(); return; }
        rue -= y * 14; final int n = (int) rue; rue -= n; if (n != 0) red(new Hace() { @Override public void ya() throws IOException { v.rueda(n); } });
    }
    static int[] mira(String s) { Matcher m = CUR.matcher(s); if (!m.find()) return null; int w = Integer.parseInt(m.group(1)), h = Integer.parseInt(m.group(2)); return w > 0 && h > 0 && w < 10000 && h < 10000 ? new int[]{w, h} : null; }
    boolean mide(Adb a) throws IOException { int[] t = mira(a.di("dumpsys window displays | grep -m1 cur=")); if (t == null) { Matcher m = Pattern.compile("(\\d+)x(\\d+)\\s*$").matcher(a.di("wm size").trim()); if (dw > 0) return true; if (!m.find()) return false; t = new int[]{Integer.parseInt(m.group(1)), Integer.parseInt(m.group(2))}; } if (t[0] != dw || t[1] != dh) { dw = t[0]; dh = t[1]; acomoda(); } return true; }
    /** Mira cada poco si el otro se ha girado o se ha ido. */
    void vigila(final Adb a) { Thread t = new Thread("pantalla-vigila") { @Override public void run() { try { while (!fuera && !a.rota) { Thread.sleep(1200); mide(a); } } catch (InterruptedException e) { } catch (IOException e) { } if (!fuera && adb == a) { a.close(); quita(); viva = false; mal = "ido"; st = "busca"; adb = null; } } }; t.setDaemon(true); t.start(); }
    void corta() { final Adb a = adb; final Vnc v = vnc; adb = null; vnc = null; viva = false; new Thread() { @Override public void run() { if (a != null) a.close(); if (v != null) v.close(); } }.start(); quita(); }
    void fin() {
        fuera = true; final Closeable x = abriendo; if (x != null) try { x.close(); } catch (IOException e) { } corta(); hilo.shutdownNow(); dedo.shutdownNow();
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
        puesto = true; if (tv == null) monta(); tv.setVisibility(vnc == null ? View.VISIBLE : View.INVISIBLE); if (vnc != null) iv.setVisibility(View.VISIBLE); pone();
    } }); }
    void monta() {
        FrameLayout f = (FrameLayout) c.web.getParent(); tv = new TextureView(c); iv = new ImageView(c); iv.setScaleType(ImageView.ScaleType.FIT_XY); iv.setVisibility(View.INVISIBLE); for (View v : new View[]{tv, iv}) { v.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO); f.addView(v, new FrameLayout.LayoutParams(1, 1)); }
        tv.setSurfaceTextureListener(new TextureView.SurfaceTextureListener() { @Override public void onSurfaceTextureAvailable(SurfaceTexture t, int w, int h) { sup = new Surface(t); } @Override public void onSurfaceTextureSizeChanged(SurfaceTexture t, int w, int h) { } @Override public boolean onSurfaceTextureDestroyed(SurfaceTexture t) { sup = null; return true; } @Override public void onSurfaceTextureUpdated(SurfaceTexture t) { } });
    }
    void acomoda() { ui.post(new Runnable() { @Override public void run() { if (!fuera && puesto) pone(); } }); }
    void pone() {
        if (tv == null) return; int W = c.web.getWidth(), H = c.web.getHeight(); if (vnc != null && lam != null) { FrameLayout.LayoutParams l = (FrameLayout.LayoutParams) iv.getLayoutParams(); l.width = Math.max(1, Math.round(rw * W)); l.height = Math.max(1, Math.round(rh * H)); l.gravity = Gravity.TOP | Gravity.LEFT; iv.setLayoutParams(l); iv.setTranslationX(rx * W); iv.setTranslationY(ry * H); iv.setRotation(0); iv.setScaleType(ImageView.ScaleType.MATRIX); float[] v = vista(l.width, l.height, dw, dh, zoom, vx, vy); Matrix m = new Matrix(); m.setScale(v[0], v[0]); m.postTranslate(v[1], v[2]); if (iv.getDrawable() == null) iv.setImageBitmap(lam); iv.setImageMatrix(m); return; }
        float[] q = hueco(rw * W, rh * H, dw, dh, giro); int an = Math.max(1, Math.round(giro == 1 ? q[3] : q[2])), al = Math.max(1, Math.round(giro == 1 ? q[2] : q[3])); float cx = rx * W + q[0] + q[2] / 2, cy = ry * H + q[1] + q[3] / 2;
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
        Matcher m = TOQUE.matcher(a); if (!m.matches()) return; char k = m.group(1).charAt(0); int[] p; if (vnc != null) { raton(k, m.group(2), m.group(3)); return; } if (adb == null || "hbr".indexOf(k) >= 0) return; try { p = punto(Float.parseFloat(m.group(2)), Float.parseFloat(m.group(3)), rw * c.web.getWidth(), rh * c.web.getHeight(), dw, dh, giro, k != 'd'); } catch (NumberFormatException e) { return; }
        if (k == 'd') { if (p == null) return; abajo = true; ordena("input motionevent DOWN " + p[0] + " " + p[1]); return; } if (!abajo) return; if (k == 'u') { abajo = false; synchronized (ult) { pend = null; } ordena("input motionevent UP " + p[0] + " " + p[1]); return; }
        boolean ya; synchronized (ult) { ya = pend != null; pend = "input motionevent MOVE " + p[0] + " " + p[1]; } if (!ya) pide(null);
    }
    int[] mov;
    /** h: solo mueve. d, m, u: con el izquierdo cogido. b: un clic. r: un clic con el derecho. */
    void raton(final char k, String x, String y) {
        final Vnc v = vnc; final int[] p; try { p = puntoPc(Float.parseFloat(x), Float.parseFloat(y), rw * c.web.getWidth(), rh * c.web.getHeight(), dw, dh, zoom, vx, vy); } catch (NumberFormatException e) { return; }
        if (k == 'h' || k == 'm') { boolean ya; synchronized (ult) { ya = mov != null; mov = new int[]{k == 'm' ? 1 : 0, p[0], p[1]}; } if (!ya) red(new Hace() { @Override public void ya() throws IOException { int[] q; synchronized (ult) { q = mov; mov = null; } if (q != null) v.raton(q[0], q[1], q[2]); } }); return; }
        synchronized (ult) { mov = null; } red(new Hace() { @Override public void ya() throws IOException { if (k == 'd') { v.raton(0, p[0], p[1]); v.raton(1, p[0], p[1]); } else if (k == 'u') { v.raton(1, p[0], p[1]); v.raton(0, p[0], p[1]); } else { v.raton(0, p[0], p[1]); v.raton(k == 'b' ? 1 : 4, p[0], p[1]); v.raton(0, p[0], p[1]); } } });
    }
    void ordena(String o) { pide(o); }
    void pide(final String o) {
        if (fuera || adb == null || !Main.front || Aod.locked(c)) return; dedo.execute(new Runnable() { @Override public void run() {
            String q = o; if (q == null) { synchronized (ult) { q = pend; pend = null; } if (q == null) return; } Adb a = adb; if (a == null) return;
            try { if (sh == null || sh.cerrado || deQuien != a) { sh = a.abre("exec:sh"); deQuien = a; } sh.escribe((q + " </dev/null >/dev/null 2>&1; echo .\n").getBytes("UTF-8")); byte[] b; while ((b = sh.lee(3000)) != null && b.length > 0 && b[b.length - 1] != '\n') { } if (b == null || b.length == 0) { sh.close(); sh = null; } } catch (IOException e) { sh = null; }
        } });
    }
}
