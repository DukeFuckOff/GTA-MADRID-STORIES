package com.armpal.palos;

import android.annotation.TargetApi;
import android.bluetooth.*;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.Pattern;
import org.json.*;

/** El Armpal como teclado Bluetooth de otro aparato (HID, Android 9 y siguientes). Solo mientras se ve la app Enlace: al salir o apagar la pantalla se corta.
 *  Lo que escribes no se guarda en ningún sitio: entra como teclas y se manda. */
@TargetApi(28)
class Enlace {
    static Enlace me; static final Handler ui = new Handler(Looper.getMainLooper());
    static final Pattern TECLAS = Pattern.compile("[0-9a-f]{2}-[0-9a-f]{2}(,[0-9a-f]{2}-[0-9a-f]{2}){0,399}");
    final Main c; final BluetoothAdapter bt = BluetoothAdapter.getDefaultAdapter();
    volatile BluetoothHidDevice hid; volatile BluetoothDevice con; volatile boolean lista, fallo, yendo, pidiendo, fuera; volatile List<BluetoothDevice> conocidos = new ArrayList<BluetoothDevice>();
    final ExecutorService cola = Executors.newSingleThreadExecutor();
    volatile int luz = -1, ms; volatile String p = ""; long t0; volatile int antes; // las luces del teclado, que las manda el otro: prueban que su sistema está vivo
    Enlace(Main c) { this.c = c; }
    /** Avisa a la página cuando se conecta un ordenador o una tele, para que elijas modo. Solo con PalOS delante. */
    static android.content.BroadcastReceiver escucha(final Main c) {
        if (!puede(c)) return null; android.content.BroadcastReceiver r = new android.content.BroadcastReceiver() { @Override public void onReceive(android.content.Context x, Intent i) { try {
            final BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE); if (d == null || me != null || !Main.front || Aod.locked(c) || d.getBondState() != BluetoothDevice.BOND_BONDED || !sirve(d.getBluetoothClass() == null ? 0x1f00 : d.getBluetoothClass().getDeviceClass())) return;
            c.js("enlaza(" + JSONObject.quote(nombre(d)) + ")");
        } catch (RuntimeException e) { android.util.Log.e("PalOS", "enlace", e); } } };
        c.registerReceiver(r, new android.content.IntentFilter(BluetoothDevice.ACTION_ACL_CONNECTED)); return r;
    }

    static boolean puede(android.content.Context c) { return Build.VERSION.SDK_INT >= 28 && c.getPackageManager().hasSystemFeature(android.content.pm.PackageManager.FEATURE_BLUETOOTH); }
    /** Desde la página. Contesta con cómo está ahora mismo. */
    static synchronized String cmd(final Main c, final String op, final String a) {
        try {
            if (!puede(c)) return "{\"st\":\"no\"}"; if (op.equals("sal")) { cierra(); return "{\"st\":\"busca\"}"; }
            if (me == null) { if (!op.matches("entra|mira") || Aod.locked(c)) return "{\"st\":\"busca\"}"; me = new Enlace(c); } final Enlace e = me;
            if (op.equals("tec")) e.teclea(a); else if (op.equals("raton")) e.raton(a); else if (op.equals("boton")) e.boton(a); else if (op.equals("prueba")) e.prueba();
            else ui.post(new Runnable() { @Override public void run() { try { e.haz(op, a); } catch (RuntimeException x) { android.util.Log.e("PalOS", "enlace", x); } } });
            return e.estado().toString();
        } catch (Exception e) { return "{\"st\":\"no\"}"; }
    }
    static synchronized void cierra() { final Enlace e = me; me = null; if (e != null) ui.post(new Runnable() { @Override public void run() { e.fin(); } }); }

    JSONObject estado() throws JSONException {
        JSONObject o = new JSONObject(); if (bt == null || fallo) return o.put("st", "no"); if (!bt.isEnabled()) return o.put("st", "off");
        BluetoothDevice d = con; if (d != null) return o.put("st", "con").put("n", nombre(d)).put("pc", clase(d) == 0x100).put("p", p).put("ms", ms).put("luz", luz); if (yendo) return o.put("st", "espera"); if (!lista) return o.put("st", "busca");
        List<BluetoothDevice> l = new ArrayList<BluetoothDevice>(); for (BluetoothDevice x : bt.getBondedDevices()) if (sirve(x.getBluetoothClass() == null ? 0x1f00 : x.getBluetoothClass().getDeviceClass())) l.add(x);
        Collections.sort(l, new Comparator<BluetoothDevice>() { public int compare(BluetoothDevice x, BluetoothDevice y) { int p = (clase(y) == 0x100 ? 1 : 0) - (clase(x) == 0x100 ? 1 : 0); return p != 0 ? p : nombre(x).compareToIgnoreCase(nombre(y)); } });
        conocidos = l; JSONArray j = new JSONArray(); for (BluetoothDevice x : l) j.put(new JSONObject().put("n", nombre(x)).put("pc", clase(x) == 0x100)); return o.put("st", "listo").put("l", j).put("yo", bt.getName());
    }
    static int clase(BluetoothDevice d) { BluetoothClass k = d.getBluetoothClass(); return k == null ? 0x1f00 : k.getMajorDeviceClass(); }
    /** Cascos, relojes, mandos y otros teclados no se pueden manejar desde aquí. */
    static boolean sirve(int d) { int k = d & 0x1f00; return k == 0x400 ? (d & 0xff) >= 0x24 : k != 0x500 && k != 0x600 && k != 0x700 && k != 0x800 && k != 0x900; } // las teles dicen que son «vídeo»
    static String nombre(BluetoothDevice d) { String n = d.getName(); return n == null || n.isEmpty() ? "Bluetooth" : n; }

    void haz(String op, String a) {
        if (fuera) return; if (bt != null && bt.isEnabled() && hid == null && !pidiendo && !fallo) prepara();
        if (bt != null && !bt.isEnabled()) { con = null; lista = yendo = pidiendo = false; hid = null; }
        if (op.equals("enciende")) c.startActivity(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE));
        else if (op.equals("visible")) c.startActivity(new Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE).putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 120));
        else if (op.equals("con") && hid != null) { int i = Integer.parseInt(a); final List<BluetoothDevice> l = conocidos; if (i < 0 || i >= l.size()) return; yendo = hid.connect(l.get(i)); if (yendo) ui.postDelayed(new Runnable() { @Override public void run() { if (con == null) yendo = false; } }, 15000); }
        else if (op.equals("suelta") && hid != null) { yendo = false; BluetoothDevice d = con; con = null; if (d != null) hid.disconnect(d); }
    }
    void prepara() {
        pidiendo = true;
        boolean ok = bt.getProfileProxy(c, new BluetoothProfile.ServiceListener() {
            @Override public void onServiceConnected(int p, BluetoothProfile x) { if (fuera) { bt.closeProfileProxy(p, x); return; } hid = (BluetoothHidDevice) x; if (!apunta()) fallo = true; }
            @Override public void onServiceDisconnected(int p) { hid = null; con = null; lista = pidiendo = false; }
        }, BluetoothProfile.HID_DEVICE);
        if (!ok) { fallo = true; return; } ui.postDelayed(new Runnable() { @Override public void run() { if (!fuera && !lista && bt.isEnabled()) fallo = true; } }, 8000); // hay marcas que lo quitan: ni contesta
    }
    boolean apunta() {
        return hid.registerApp(new BluetoothHidDeviceAppSdpSettings("PalOS", "Teclado del Armpal", "Armpal", BluetoothHidDevice.SUBCLASS1_COMBO, FORMA), null, null, new Executor() { @Override public void execute(Runnable r) { ui.post(r); } }, new Oye());
    }
    class Oye extends BluetoothHidDevice.Callback {
        @Override public void onAppStatusChanged(BluetoothDevice d, boolean si) { if (!fuera) { lista = si; if (!si) con = null; } }
        @Override public void onConnectionStateChanged(BluetoothDevice d, int s) { if (fuera) return; if (s == BluetoothProfile.STATE_CONNECTED) { if (!d.equals(con)) { luz = -1; p = ""; } con = d; yendo = false; } else if (s == BluetoothProfile.STATE_CONNECTING) yendo = true; else if (s == BluetoothProfile.STATE_DISCONNECTED) { if (d == null || d.equals(con)) con = null; yendo = false; } }
        @Override public void onGetReport(BluetoothDevice d, byte t, byte id, int n) { BluetoothHidDevice h = hid; if (h != null) h.replyReport(d, t, id, new byte[id == 1 ? 8 : id == 2 ? 4 : 2]); }
        @Override public void onSetReport(BluetoothDevice d, byte t, byte id, byte[] x) { BluetoothHidDevice h = hid; if (h != null) h.reportError(d, BluetoothHidDevice.ERROR_RSP_SUCCESS); luces(x); }
        @Override public void onInterruptData(BluetoothDevice d, byte id, byte[] x) { if (id == 1) luces(x); }
    }
    void luces(byte[] x) { if (fuera || x == null || x.length == 0) return; int v = x[x.length - 1] & 31; if (p.equals("va") && antes == 0) { ms = (int) (android.os.SystemClock.elapsedRealtime() - t0); antes = 1; p = "bien"; } luz = v; }
    /** Bloq Mayús, y a esperar a que el otro cambie la luz. Luego se deja como estaba. */
    void prueba() {
        if (con == null || p.equals("va") || !Main.front || Aod.locked(c)) return; p = "va"; antes = 0; t0 = android.os.SystemClock.elapsedRealtime();
        cola.execute(new Runnable() { @Override public void run() { try {
            mayus(); for (int i = 0; i < 60 && p.equals("va"); i++) Thread.sleep(50); if (p.equals("va")) p = "mal"; else Thread.sleep(120); mayus();
        } catch (InterruptedException e) { } } });
    }
    void mayus() throws InterruptedException { BluetoothHidDevice h = hid; BluetoothDevice d = con; if (h == null || d == null) return; byte[] r = new byte[8]; r[2] = 0x39; h.sendReport(d, 1, r); try { Thread.sleep(150); } finally { h.sendReport(d, 1, new byte[8]); } }
    static final Pattern RATON = Pattern.compile("[0-3](,-?[0-9]{1,4}){3}"), BOTON = Pattern.compile("[0-9a-f]{2,3}");
    void suma(final byte[][] l, final int id, final int ms) {
        if (!Main.front || Aod.locked(c)) return;
        cola.execute(new Runnable() { @Override public void run() { for (byte[] r : l) { BluetoothHidDevice h = hid; BluetoothDevice d = con; if (h == null || d == null) return; h.sendReport(d, id, r); if (ms > 0) try { Thread.sleep(ms); } catch (InterruptedException e) { return; } } } });
    }
    /** «botones,x,y,rueda». Un salto largo va en varios. */
    void raton(String a) { if (a != null && RATON.matcher(a).matches()) suma(pasos(a), 2, 0); }
    static byte[][] pasos(String a) {
        String[] p = a.split(","); int b = Integer.parseInt(p[0]), x = Integer.parseInt(p[1]), y = Integer.parseInt(p[2]), w = Integer.parseInt(p[3]), n = Math.min(12, Math.max(1, (Math.max(Math.max(Math.abs(x), Math.abs(y)), Math.abs(w)) + 126) / 127)); byte[][] r = new byte[n][];
        for (int i = 0; i < n; i++) r[i] = new byte[]{(byte) b, trozo(x, i, n), trozo(y, i, n), trozo(w, i, n)}; return r;
    }
    static byte trozo(int v, int i, int n) { return (byte) Math.max(-127, Math.min(127, v * (i + 1) / n - v * i / n)); }
    /** Inicio, atrás, volumen… Se pulsa y se suelta. */
    void boton(String a) { if (a == null || !BOTON.matcher(a).matches()) return; int k = Integer.parseInt(a, 16); if (k > 0 && k <= 0x23c) suma(new byte[][]{{(byte) k, (byte) (k >> 8)}, new byte[2]}, 3, 40); }
    /** «mm-kk»: teclas de control y código. Solo con PalOS delante y sin bloquear. */
    void teclea(String a) {
        if (a == null || !TECLAS.matcher(a).matches() || !Main.front || Aod.locked(c)) return; final byte[][] l = informes(a);
        cola.execute(new Runnable() { @Override public void run() { for (byte[] r : l) { BluetoothHidDevice h = hid; BluetoothDevice d = con; if (h == null || d == null) return; h.sendReport(d, 1, r); try { Thread.sleep(8); } catch (InterruptedException e) { h.sendReport(d, 1, new byte[8]); return; } } } });
    }
    /** Cada tecla se pulsa y se suelta. */
    static byte[][] informes(String a) {
        String[] p = a.split(","); byte[][] r = new byte[p.length * 2][]; for (int i = 0; i < p.length; i++) { r[2 * i] = new byte[8]; r[2 * i][0] = (byte) Integer.parseInt(p[i].substring(0, 2), 16); r[2 * i][2] = (byte) Integer.parseInt(p[i].substring(3), 16); r[2 * i + 1] = new byte[8]; } return r;
    }
    void fin() {
        fuera = true; cola.shutdownNow(); BluetoothHidDevice h = hid; BluetoothDevice d = con; hid = null; con = null; if (h == null) return;
        try { if (d != null) { h.sendReport(d, 1, new byte[8]); h.sendReport(d, 2, new byte[4]); h.sendReport(d, 3, new byte[2]); h.disconnect(d); } h.unregisterApp(); bt.closeProfileProxy(BluetoothProfile.HID_DEVICE, h); } catch (RuntimeException e) { android.util.Log.e("PalOS", "enlace", e); }
    }
    static byte[] b(String s) { String[] p = s.trim().split("\\s+"); byte[] r = new byte[p.length]; for (int i = 0; i < p.length; i++) r[i] = (byte) Integer.parseInt(p[i], 16); return r; }
    /** Lo que el Armpal dice que es. Teclado (1), ratón (2) y botones de móvil y música (3). Si se cambia, hay que volver a emparejarlo todo. */
    static final byte[] FORMA = b("05 01 09 06 A1 01 85 01 05 07 19 E0 29 E7 15 00 25 01 75 01 95 08 81 02 95 01 75 08 81 01 05 08 19 01 29 05 95 05 75 01 91 02 95 01 75 03 91 01 05 07 19 00 29 65 15 00 25 65 95 06 75 08 81 00 C0"
        + " 05 01 09 02 A1 01 85 02 09 01 A1 00 05 09 19 01 29 03 15 00 25 01 95 03 75 01 81 02 95 01 75 05 81 01 05 01 09 30 09 31 09 38 15 81 25 7F 75 08 95 03 81 06 C0 C0"
        + " 05 0C 09 01 A1 01 85 03 19 00 2A 3C 02 15 00 26 3C 02 95 01 75 10 81 00 C0");
}
