package com.armpal.palos;

import android.annotation.SuppressLint;
import android.app.ActivityManager;
import android.bluetooth.BluetoothAdapter;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.media.AudioManager;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.StatFs;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.text.Collator;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** `window.Pal`: lo que la interfaz puede pedirle al móvil. */
public class Bridge implements Ia.Sale {
    static volatile boolean torch;
    final Context c; final Main main; final Edge edge; Aod aod;
    /** Contesta a quien ha preguntado: PalOS o la isla que va encima de otras apps. */
    public void js(String x) { if (main != null) { if (Main.me == main) main.js(x); } else if (edge != null && Edge.me == edge) edge.js(x); }
    boolean alguien() { return main != null || edge != null && edge.islaOn; }
    final Handler ui = new Handler(Looper.getMainLooper()); String que;

    Bridge(Context c, Main main, Edge edge) { this.c = c; this.main = main; this.edge = edge; }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    static WebView webView(Context c, Bridge b, String hash) {
        // en horizontal el teclado de Android taparía todo con su propio cuadro de texto
        WebView w = new WebView(c) {
            @Override public android.view.inputmethod.InputConnection onCreateInputConnection(android.view.inputmethod.EditorInfo o) {
                android.view.inputmethod.InputConnection i = super.onCreateInputConnection(o);
                o.imeOptions |= android.view.inputmethod.EditorInfo.IME_FLAG_NO_EXTRACT_UI | android.view.inputmethod.EditorInfo.IME_FLAG_NO_FULLSCREEN;
                return i;
            }
        };
        w.getSettings().setJavaScriptEnabled(true);
        w.getSettings().setDomStorageEnabled(true);
        w.getSettings().setTextZoom(100); w.getSettings().setMediaPlaybackRequiresUserGesture(false);
        w.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        w.setVerticalScrollBarEnabled(false);
        // solo se carga lo que va dentro del APK
        w.setWebViewClient(new WebViewClient() {
            @Override @SuppressWarnings("deprecation") public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
        });
        w.getSettings().setBlockNetworkLoads(true);
        if (b == null) return w; // la barra de Rumbo pone su propio puente
        w.addJavascriptInterface(b, "Pal");
        w.loadUrl("file:///android_asset/index.html" + hash);
        return w;
    }

    @JavascriptInterface public String status() {
        JSONObject o = new JSONObject();
        try {
            Intent b = c.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            int pct = 0, temp = 0; boolean chg = false;
            if (b != null) {
                pct = Math.round(100f * b.getIntExtra(BatteryManager.EXTRA_LEVEL, 0) / Math.max(1, b.getIntExtra(BatteryManager.EXTRA_SCALE, 100)));
                temp = Math.round(b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10f);
                chg = b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0;
            }
            o.put("bat", pct).put("temp", temp).put("chg", chg);
            NetworkInfo n = ((ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE)).getActiveNetworkInfo();
            if (n == null || !n.isConnected()) o.put("net", "Sin red");
            else if (n.getType() == ConnectivityManager.TYPE_WIFI) {
                WifiManager w = (WifiManager) c.getApplicationContext().getSystemService(Context.WIFI_SERVICE);
                o.put("net", "WiFi").put("sig", WifiManager.calculateSignalLevel(w.getConnectionInfo().getRssi(), 5));
            } else { String s = n.getSubtypeName(); o.put("net", "LTE".equals(s) ? "4G" : s == null || s.isEmpty() ? "Datos" : s); }
            BluetoothAdapter bt = BluetoothAdapter.getDefaultAdapter();
            boolean bon = false;
            try { bon = bt != null && bt.isEnabled(); } catch (SecurityException e) { }
            o.put("bt", bon);
            ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
            ((ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(m);
            o.put("ram", gb(m.totalMem - m.availMem) + " de " + gb(m.totalMem) + " GB");
            StatFs f = new StatFs(Environment.getDataDirectory().getPath());
            o.put("disk", gb(f.getTotalBytes() - f.getAvailableBytes()) + " de " + gb(f.getTotalBytes()) + " GB");
            AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            o.put("vol", Math.round(100f * a.getStreamVolume(AudioManager.STREAM_MUSIC) / a.getStreamMaxVolume(AudioManager.STREAM_MUSIC)));
            Cielo.estado(c, o); o.put("toff", Settings.System.getInt(c.getContentResolver(), Settings.System.SCREEN_OFF_TIMEOUT, 30000) / 1000).putOpt("gra", Graba.json());
            o.put("model", Build.MODEL).put("torch", torch).put("overOk", Main.overOk(c)).put("asis", tieneYo("assistant")).put("acces", tieneYo("enabled_accessibility_services"));
            String on = Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
            o.put("notOk", on != null && on.contains(c.getPackageName() + "/")).put("nots", Notifs.list()).putOpt("mus", Notifs.musica());
            o.put("sil", a.getRingerMode() != AudioManager.RINGER_MODE_NORMAL).putOpt("dis", Disco.json()).put("hechas", Citas.hechas(c));
            String te = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.DEFAULT_INPUT_METHOD); ResolveInfo ho = c.getPackageManager().resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), PackageManager.MATCH_DEFAULT_ONLY);
            o.put("perm", new JSONObject().put("fich", Casa.puede(c, "fich")).put("cont", Casa.puede(c, "cont")).put("cal", Casa.puede(c, "cal")).put("tecl", te != null && te.startsWith(c.getPackageName() + "/")).put("home", ho != null && ho.activityInfo.packageName.equals(c.getPackageName())));
        } catch (Exception e) { android.util.Log.e("PalOS", "status", e); }
        return o.toString();
    }
    /** Las piezas que tiene este móvil. La interfaz decide con esto (web/movil.js); no sale de aquí. */
    @JavascriptInterface public String movil() {
        JSONObject o = new JSONObject();
        try {
            PackageManager p = c.getPackageManager(); ActivityManager a = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE); ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo(); a.getMemoryInfo(m);
            android.hardware.SensorManager s = (android.hardware.SensorManager) c.getSystemService(Context.SENSOR_SERVICE); android.os.Vibrator v = (android.os.Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            o.put("sdk", Build.VERSION.SDK_INT).put("ver", Build.VERSION.RELEASE).put("ram", m.totalMem / 1048576).put("baja", a.isLowRamDevice()).put("nuc", Runtime.getRuntime().availableProcessors());
            o.put("acc", s.getDefaultSensor(android.hardware.Sensor.TYPE_ACCELEROMETER) != null).put("prox", s.getDefaultSensor(android.hardware.Sensor.TYPE_PROXIMITY) != null).put("vib", v != null && v.hasVibrator());
            o.put("flash", Build.VERSION.SDK_INT >= 23 && p.hasSystemFeature(PackageManager.FEATURE_CAMERA_FLASH)).put("cam", p.hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY)).put("bt", BluetoothAdapter.getDefaultAdapter() != null);
            android.telephony.TelephonyManager t = (android.telephony.TelephonyManager) c.getSystemService(Context.TELEPHONY_SERVICE);
            o.put("tel", p.hasSystemFeature(PackageManager.FEATURE_TELEPHONY)).put("sims", t == null || Build.VERSION.SDK_INT < 23 ? 1 : t.getPhoneCount());
            o.put("oido", android.speech.SpeechRecognizer.isRecognitionAvailable(c) || Main.dictado().resolveActivity(p) != null).put("wa", Vuelta.hay(c, "com.whatsapp")).put("pais", t == null || t.getSimCountryIso() == null ? "" : t.getSimCountryIso().toLowerCase(java.util.Locale.US)).put("ene", Energia.vale()).put("cambio", cambio()).put("sis", (c.getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_SYSTEM) != 0);
        } catch (Exception e) { android.util.Log.e("PalOS", "movil", e); }
        return o.toString();
    }
    /** Modo TEST: "info" devuelve los datos técnicos; "on" y "off" encienden y apagan los sensores en directo. */
    @JavascriptInterface public String prueba(final String op) {
        if (op.equals("info")) return Prueba.info(c);
        ui.post(new Runnable() { @Override public void run() { if (op.equals("on") && main != null && Main.front) Prueba.abre(c); else Prueba.cierra(); } }); return "{}";
    }
    /** El motor web es demasiado viejo para PalOS: lleva a su ficha en la tienda. */
    @JavascriptInterface public void visor() {
        String p = "com.google.android.webview"; if (Build.VERSION.SDK_INT >= 26) try { p = WebView.getCurrentWebViewPackage().packageName; } catch (RuntimeException e) { } // sin motor puesto no hay a quién preguntar
        if (!start(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + p)))) start(new Intent(Settings.ACTION_SETTINGS));
    }
    static String gb(long b) { return String.format(new Locale("es"), "%.1f", b / 1073741824.0); }

    @JavascriptInterface public String apps() {
        final PackageManager pm = c.getPackageManager();
        List<ResolveInfo> l = pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0);
        final Collator co = Collator.getInstance(new Locale("es"));
        Collections.sort(l, new Comparator<ResolveInfo>() {
            @Override public int compare(ResolveInfo a, ResolveInfo b) { return co.compare(a.loadLabel(pm).toString(), b.loadLabel(pm).toString()); }
        });
        JSONArray out = new JSONArray();
        try {
            for (ResolveInfo r : l) if (!r.activityInfo.packageName.equals(c.getPackageName()))
                out.put(new JSONObject().put("p", new ComponentName(r.activityInfo.packageName, r.activityInfo.name).flattenToString()).put("n", r.loadLabel(pm).toString()));
        } catch (Exception e) { }
        return out.toString();
    }
    @JavascriptInterface public String icon(String comp) {
        try {
            return png(c.getPackageManager().getActivityIcon(ComponentName.unflattenFromString(comp)), 0, 144);
        } catch (Exception e) { return ""; }
    }

    /** Una capa suelta del icono, sin su fondo: "f" el dibujo (Android 8+), "m" la silueta (Android 13+). Vacío si no la tiene. */
    @JavascriptInterface public String capa(String comp, String cual) {
        if (Build.VERSION.SDK_INT < 26) return "";
        try {
            Drawable d = Capa.de(c.getPackageManager().getActivityIcon(ComponentName.unflattenFromString(comp)), cual.equals("m"));
            // la capa mide 108 y solo se ven los 72 del centro
            return d == null ? "" : png(d, -36, 180);
        } catch (Exception e) { return ""; }
    }
    static String png(Drawable d, int a, int b) {
        Bitmap m = Bitmap.createBitmap(144, 144, Bitmap.Config.ARGB_8888);
        d.setBounds(a, a, b, b);
        d.draw(new Canvas(m));
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        m.compress(Bitmap.CompressFormat.PNG, 100, o);
        return "data:image/png;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    }
    /** Aparte para que Android 5 a 7 no tenga que cargar una clase que no existe allí. */
    static final class Capa {
        static Drawable de(Drawable d, boolean silueta) throws Exception {
            if (!(d instanceof android.graphics.drawable.AdaptiveIconDrawable)) return null;
            if (silueta) return Build.VERSION.SDK_INT < 33 ? null : (Drawable) d.getClass().getMethod("getMonochrome").invoke(d);
            return ((android.graphics.drawable.AdaptiveIconDrawable) d).getForeground();
        }
    }

    volatile int[] desde; volatile long cuando;
    /** Toque corto; nunca más de 80 ms. */
    @JavascriptInterface public void vib(int ms) {
        android.os.Vibrator v = (android.os.Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
        if (v != null && ms > 0) v.vibrate(Math.min(80, ms));
    }
    /** Cambiar de idioma: `shouldOverrideUrlLoading` corta que la página se recargue sola, así que se pide desde aquí. */
    @JavascriptInterface public void recarga() { if (main == null) return; ui.post(new Runnable() { @Override public void run() { if (main.web != null) main.web.reload(); if (Edge.me != null && Edge.me.web != null) Edge.me.web.reload(); } }); }
    @JavascriptInterface public void clearNots() { Notifs.clear(); }
    /** Un aviso concreto: quitarlo, abrirlo o contestarlo. Sobre el bloqueo, nada. */
    @JavascriptInterface public boolean aviso(String op, String k, String t) { return aod == null && !Aod.locked(c) && Notifs.cmd(c, op, k, t); }
    @JavascriptInterface public String comidos() { return aod != null || Aod.locked(c) ? "[]" : Notifs.comidos(); }
    /** Brazal, la seguridad. Contesta por PalUI.casa('brazal'). */
    @JavascriptInterface public void brazal(String op, String a) { if (main != null) Brazal.cmd(c, op, a); }
    /** Hacer de teclado de otro aparato. Bloqueado o con PalOS detrás no contesta ni manda nada. */
    @JavascriptInterface public String enlace(String op, String a) { return main == null ? "{\"st\":\"no\"}" : Enlace.cmd(main, op, a); }
    /** Ver y tocar otro móvil por WiFi. Las órdenes que se le pueden dar están contadas: tocar, unas pocas teclas y escribir. */
    @JavascriptInterface public String pantalla(String op, String a) { return main == null ? "{\"st\":\"no\"}" : Pantalla.cmd(main, op, a); }
    /** Grabadora. "mira" contesta al momento; lo demás, por PalUI.casa('graba'). Bloqueado no graba ni enseña nada. */
    @JavascriptInterface public String graba(String op, String a) { if (op.equals("mira")) return Graba.mira(); if (main != null && !Aod.locked(c)) Graba.cmd(main, op, a); return ""; }
    @JavascriptInterface public String volumenes() { return Trastos.volumenes(c); }
    @JavascriptInterface public void volumen(String k, int v) { Trastos.volumen(c, k, v); }
    /** 0 silencio, 1 vibrar, 2 sonar. false si falta el permiso de «no molestar» y se ha abierto su pantalla. */
    @JavascriptInterface public boolean modoSon(int m) { return Trastos.modo(c, m); }
    /** Segundos hasta que la pantalla se apaga sola. */
    @JavascriptInterface public boolean apaga(int s) { return Trastos.apaga(c, s); }
    @JavascriptInterface public void calida(String k, int f) { c.getSharedPreferences("edge", 0).edit().putString("calida", k).putInt("calidaf", f).apply(); ui.post(new Runnable() { @Override public void run() { if (Edge.me != null && Edge.me.calor != null) Edge.me.calor.mira(); } }); }
    /** Cielo, el tiempo. Contesta por PalUI.casa('cielo'). */
    @JavascriptInterface public void cielo(String op, String a) { if (main != null) Cielo.cmd(op, a); }
    /** Brillo de 0 a 100; -1 cambia entre automático y a mano. Si falta el permiso, false, y al soltar abre su pantalla. */
    @JavascriptInterface public boolean brillo(int v, boolean fin) { return Cielo.brillo(c, v, fin); }
    /** true si el móvil es plegable: Android 11 o más dice el ángulo de la bisagra (sensor 36). */
    @JavascriptInterface public boolean bisagra() { return main != null && Main.bisagra(c) != null; }
    /** true una sola vez por cada encendido del móvil. */
    @JavascriptInterface public boolean arranque() { return main != null && arranque(c, android.os.SystemClock.elapsedRealtime()); }
    static synchronized boolean arranque(Context c, long up) {
        android.content.SharedPreferences p = c.getSharedPreferences("edge", 0); int n = Build.VERSION.SDK_INT >= 24 ? Settings.Global.getInt(c.getContentResolver(), "boot_count", 0) : 0; long t = (System.currentTimeMillis() - up) / 60000;
        boolean q = n > 0 ? n != p.getInt("bn", -1) : Math.abs(t - p.getLong("bt", 0)) > 3; p.edit().putInt("bn", n).putLong("bt", t).apply(); return q && up < 900000;
    }
    /** El color de detrás, para que Android no enseñe blanco mientras la interfaz se pinta. */
    @JavascriptInterface public void fondo(final String h) {
        if (main == null || !h.matches("#[0-9a-fA-F]{6}")) return; c.getSharedPreferences("edge", 0).edit().putString("fondo", h).apply();
        ui.post(new Runnable() { @Override public void run() { main.fondo(); } });
    }
    /** La pantalla de reposo o de bloqueo ya está dibujada. */
    @JavascriptInterface public void listo() { if (aod != null) ui.post(new Runnable() { @Override public void run() { aod.lista(); } }); }
    @JavascriptInterface public void palma(final boolean on) {
        if (main != null) ui.post(new Runnable() { @Override public void run() { main.palma(on); } });
    }
    /** El icono que se acaba de tocar: la siguiente app que se abra nace de ahí. */
    @JavascriptInterface public void from(double x, double y, double w, double h) {
        float d = c.getResources().getDisplayMetrics().density;
        desde = new int[]{(int) (x * d), (int) (y * d), Math.max(1, (int) (w * d)), Math.max(1, (int) (h * d))}; cuando = System.currentTimeMillis();
    }
    /** Guardar o traer la copia de PalOS en un archivo. */
    @JavascriptInterface public void archivo(final String op, final String t) { if (main != null && !Aod.locked(c)) ui.post(new Runnable() { @Override public void run() { if (main != null) main.pideArchivo(op.equals("guarda"), t); } }); }
    /** Volver a Android, solo en el móvil de pruebas: "mira" cuenta cómo está, "va" aparta PalOS y "segura" abre la Carpeta Segura. */
    @JavascriptInterface public String vuelta(final String op) {
        if (op.equals("mira")) return Vuelta.mira(c);
        if (main == null || Aod.locked(c)) return "";
        if (op.equals("segura")) { Intent i = Vuelta.segura(c); return i != null && start(i) ? "ok" : ""; }
        if (op.equals("va")) ui.post(new Runnable() { @Override public void run() { if (main != null && !Vuelta.va(main)) main.js("deVuelta('no')"); } }); return "ok";
    }
    /** La app oculta de la ROM que reinicia para poner otro sistema. Solo vale la que viene dentro del sistema. */
    boolean cambio() { try { return (c.getPackageManager().getApplicationInfo("com.armpal.cambio", 0).flags & android.content.pm.ApplicationInfo.FLAG_SYSTEM) != 0; } catch (android.content.pm.PackageManager.NameNotFoundException e) { return false; } }
    boolean start(Intent i) {
        final int[] r = desde; desde = null;
        try { c.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), r == null || main == null || System.currentTimeMillis() - cuando > 800 ? null : Build.VERSION.SDK_INT >= 23
            ? android.app.ActivityOptions.makeClipRevealAnimation(main.web, r[0], r[1], r[2], r[3]).toBundle() : android.app.ActivityOptions.makeScaleUpAnimation(main.web, r[0], r[1], r[2], r[3]).toBundle()); return true; } catch (RuntimeException e) { return false; }
    }
    @JavascriptInterface public void open(String comp) {
        start(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setComponent(ComponentName.unflattenFromString(comp)));
    }
    boolean tieneYo(String k) { String s = Settings.Secure.getString(c.getContentResolver(), k); return s != null && s.contains(c.getPackageName() + "/"); }
    @JavascriptInterface public boolean launch(String k) {
        if (k.equals("web")) return start(new Intent(c, Nav.class));
        if (k.equals("phone")) return start(new Intent(Intent.ACTION_DIAL));
        if (k.equals("cam")) return start(new Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA));
        if (k.equals("alarm")) return start(new Intent("android.intent.action.SHOW_ALARMS"));
        if (k.equals("down")) return start(new Intent(android.app.DownloadManager.ACTION_VIEW_DOWNLOADS));
        String cat = k.equals("msg") ? Intent.CATEGORY_APP_MESSAGING : k.equals("gal") ? Intent.CATEGORY_APP_GALLERY : k.equals("mail") ? Intent.CATEGORY_APP_EMAIL : k.equals("cont") ? Intent.CATEGORY_APP_CONTACTS
            : k.equals("maps") ? Intent.CATEGORY_APP_MAPS : k.equals("caln") ? Intent.CATEGORY_APP_CALENDAR : k.equals("store") ? Intent.CATEGORY_APP_MARKET : k.equals("music") ? Intent.CATEGORY_APP_MUSIC : null;
        if (cat == null) return false;
        return start(Intent.makeMainSelectorActivity(Intent.ACTION_MAIN, cat));
    }
    @JavascriptInterface public void settings(String k) {
        Uri me = Uri.parse("package:" + c.getPackageName());
        if (k.equals("wifi")) start(new Intent(Settings.ACTION_WIFI_SETTINGS));
        else if (k.equals("bt")) start(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
        else if (k.equals("notok")) start(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS"));
        else if (k.equals("over")) { if (Build.VERSION.SDK_INT >= 23) start(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, me)); }
        else if (k.equals("tecl")) { String l = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ENABLED_INPUT_METHODS); if (l != null && l.contains(c.getPackageName() + "/")) ui.post(new Runnable() { @Override public void run() { ((android.view.inputmethod.InputMethodManager) c.getSystemService(Context.INPUT_METHOD_SERVICE)).showInputMethodPicker(); } }); else start(new Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)); }
        else if (k.equals("asis")) { if (!start(new Intent(Settings.ACTION_VOICE_INPUT_SETTINGS))) start(new Intent(Settings.ACTION_SETTINGS)); }
        else if (k.equals("acces")) start(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
        else if (k.equals("home")) start(new Intent(Settings.ACTION_HOME_SETTINGS));
        // cambiar de OS: solo se abre la pantalla de Android que toca; lo que borra lo confirma ella
        else if (k.equals("quita")) start(new Intent(Intent.ACTION_DELETE, me));
        else if (k.equals("cuentas")) start(new Intent(Settings.ACTION_SYNC_SETTINGS));
        else if (k.equals("fabrica")) start(new Intent(Settings.ACTION_PRIVACY_SETTINGS));
        else if (k.equals("cambio")) { if (cambio()) start(new Intent().setClassName("com.armpal.cambio", "com.armpal.cambio.Cambio")); }
        else start(new Intent(Settings.ACTION_SETTINGS));
    }
    @JavascriptInterface public boolean torch(boolean on) {
        if (Build.VERSION.SDK_INT < 23) return false;
        try {
            CameraManager m = (CameraManager) c.getSystemService(Context.CAMERA_SERVICE);
            for (String id : m.getCameraIdList()) if (Boolean.TRUE.equals(m.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE))) { m.setTorchMode(id, on); torch = on; return true; }
        } catch (Exception e) { }
        return false;
    }
    @JavascriptInterface public void volume(int v) {
        AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        try { a.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(v / 100f * a.getStreamMaxVolume(AudioManager.STREAM_MUSIC)), 0); } catch (SecurityException e) { }
    }
    @JavascriptInterface public void edge(boolean left, int y) {
        c.getSharedPreferences("edge", 0).edit().putBoolean("left", left).putInt("y", y).apply();
    }
    @JavascriptInterface public void keep(String j) { c.getSharedPreferences("copia", 0).edit().putString("s", j).apply(); }
    @JavascriptInterface public String kept() { return c.getSharedPreferences("copia", 0).getString("s", ""); }
    @JavascriptInterface public void wrist(String a) {
        c.getSharedPreferences("edge", 0).edit().putString("wrist", a).apply();
        ui.post(new Runnable() { @Override public void run() { Edge.refresh(); } });
    }
    @JavascriptInterface public void cloud(final String op, final String arg) {
        ui.post(new Runnable() { @Override public void run() { Cloud.get(c).cmd(op, arg); } });
    }
    @JavascriptInterface public void pick(final boolean release) {
        if (main != null) ui.post(new Runnable() { @Override public void run() { main.pick(release); } });
    }
    @JavascriptInterface public void dim(final boolean dim, final boolean keep) {
        if (main != null) ui.post(new Runnable() { @Override public void run() { main.dim(dim, keep); } });
    }
    @JavascriptInterface public void panelClosed() {
        if (edge != null) ui.post(new Runnable() { @Override public void run() { edge.hidePanel(); } });
    }
    /** Abre una web en Rumbo. Solo http y https. */
    @JavascriptInterface public boolean site(String u) { return (u.startsWith("https://") || u.startsWith("http://")) && start(new Intent(Intent.ACTION_VIEW, Uri.parse(u), c, Nav.class)); }
    /** Busca en Brújula, el buscador de Rumbo. */
    @JavascriptInterface public boolean busca(String q) { return start(new Intent(c, Nav.class).putExtra("q", q)); }
    /** Pal piensa con la IA elegida. Contesta por PalUI.ia(). */
    @JavascriptInterface public void ia(final String op, final String arg) {
        if (alguien()) ui.post(new Runnable() { @Override public void run() { Ia.get(c).cmd(op, arg, Bridge.this); } });
    }
    /** Abre el teléfono con el número puesto; llamar lo decides tú. */
    @JavascriptInterface public boolean dial(String n) { return n.matches("\\+?[0-9]{3,16}") && start(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + n))); }
    /** Temporizador: suena aunque PalOS esté cerrado o la pantalla apagada. 0 lo quita. */
    @JavascriptInterface public void timer(double ms) { Timbre.set(c, (long) ms); }
    /** Dictado del propio móvil. Vuelve por PalUI.oido(). */
    @JavascriptInterface public boolean voice() {
        final Intent i = Main.dictado();
        if (main == null || i.resolveActivity(c.getPackageManager()) == null) return false;
        ui.post(new Runnable() { @Override public void run() { try { main.startActivityForResult(i, 4); } catch (RuntimeException e) { } } });
        return true;
    }
    /** Modo brazo: encender al levantarlo y pantalla de marcha al andar. */
    @JavascriptInterface public void brazo(boolean on, int fino) {
        c.getSharedPreferences("edge", 0).edit().putBoolean("brazo", on).putInt("fino", fino).apply();
        ui.post(new Runnable() { @Override public void run() { Edge.refresh(); } });
    }
    /** Botones de la música, como los de unos cascos. */
    @JavascriptInterface public void mando(String q) {
        int k = q.equals("sig") ? android.view.KeyEvent.KEYCODE_MEDIA_NEXT : q.equals("ant") ? android.view.KeyEvent.KEYCODE_MEDIA_PREVIOUS : android.view.KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        a.dispatchMediaKeyEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_DOWN, k)); a.dispatchMediaKeyEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_UP, k));
    }
    /** Desde la pantalla de mirar: abre PalOS (Android pide antes el bloqueo) y Pal se pone a escuchar. */
    @JavascriptInterface public void pal() { start(new Intent(c, Main.class).putExtra("pal", true)); aodClose(); }
    @JavascriptInterface public void di(final String t, final String l) { if (alguien()) ui.post(new Runnable() { @Override public void run() { Voz.get(c).di(t, l, Bridge.this); } }); }
    /** En qué idioma escucha el micrófono. */
    @JavascriptInterface public void oido(String l) { if (alguien() && l != null && l.matches("[a-z]{2,3}(-[A-Z]{2})?")) Main.lengua = l; }
    @JavascriptInterface public void calla() { ui.post(new Runnable() { @Override public void run() { if (Voz.me != null) Voz.me.calla(); } }); }
    @JavascriptInterface public int oye(boolean on) { return main != null ? main.oye(on) : edge != null && edge.islaOn ? edge.oye(on) : -1; }
    /** Los botones encima de las demás apps. */
    @JavascriptInterface public void botones(boolean on, boolean izda, boolean gra) { android.content.SharedPreferences s = c.getSharedPreferences("edge", 0); if (s.getBoolean("bot", true) == on && s.getBoolean("botizda", false) == izda && s.getBoolean("botgra", false) == gra) return; s.edit().putBoolean("bot", on).putBoolean("botizda", izda).putBoolean("botgra", gra).apply(); ui.post(new Runnable() { @Override public void run() { Edge.refresh(); } }); }
    /** Apagar y reiniciar. Solo desde el menú que ha abierto la persona, nunca bloqueado. */
    @JavascriptInterface public String energia(final String op) {
        if (op.equals("si") || op.equals("no")) { c.getSharedPreferences("edge", 0).edit().putBoolean("apa", op.equals("si")).apply(); return ""; }
        if (op.equals("mira")) return Energia.como(c); if (!op.matches("apaga|reinicia|android") || aod != null || !alguien() || Aod.locked(c)) return "";
        ui.postDelayed(new Runnable() { @Override public void run() { Energia.haz(c, op); } }, 220); return "ok";
    }
    /** El botón que se mantiene para sacar la isla. */
    @JavascriptInterface public void isla(String k) { if (k != null && k.matches("home|back|rec|lupa|tab|up|down|no")) c.getSharedPreferences("edge", 0).edit().putString("isla", k).apply(); }
    /** Desde la isla, encima de otra app: lo que necesita PalOS entero se abre allí. */
    @JavascriptInterface public void va(final String k) { if (edge == null || !edge.islaOn || k == null || k.length() > 60000 || Aod.locked(c)) return; ui.post(new Runnable() { @Override public void run() { Main.orden = k; if (!start(new Intent(c, Main.class))) Main.orden = null; edge.hidePanel(); } }); }
    @JavascriptInterface public void turn(boolean on) {
        c.getSharedPreferences("edge", 0).edit().putBoolean("turn", on).apply();
        ui.post(new Runnable() { @Override public void run() { Edge.refresh(); } });
    }
    @JavascriptInterface public void screenOff(boolean on) { c.getSharedPreferences("edge", 0).edit().putBoolean("off", on).apply(); }
    @JavascriptInterface public void aodClose() {
        if (aod != null) ui.post(new Runnable() { @Override public void run() { aod.finish(); } });
    }
    @JavascriptInterface public void rest() { start(new Intent(c, Main.class).putExtra("rest", true)); }

    // ---- apps de la casa y sistema (v9)
    @JavascriptInterface public void casa(final String op, final String a) {
        if (op.equals("toca") || op.equals("disco")) Disco.cmd(c, op, a);
        else if (op.equals("copia") || op.startsWith("c") && op.matches("cpon|cfija|cborra")) ui.post(new Runnable() { @Override public void run() { Copias.cmd(c, op, a); } });
        else if (op.equals("captura")) ui.post(new Runnable() { @Override public void run() { Captura.pide(c); } });
        else if (op.equals("perm")) { if (main != null && Casa.permisos(a) != null) ui.post(new Runnable() { @Override public void run() { main.pidePerm(a); } }); }
        else Casa.cmd(c, op, a);
    }
    /** Llama. Solo desde el teclado de números o un contacto que tocas; la IA y la voz no llegan aquí. */
    /** Abre el mensaje ya escrito en la app de mensajes o en WhatsApp. Enviarlo lo haces tú allí. */
    @JavascriptInterface public boolean mensaje(String a, String n, String t) {
        if (!alguien() || Aod.locked(c) || n == null || !n.matches("\\+?[0-9]{2,16}")) return false; if (t == null) t = ""; if (t.length() > 1000) t = t.substring(0, 1000);
        if ("wa".equals(a)) return start(new Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/" + n.replace("+", "") + (t.isEmpty() ? "" : "?text=" + Uri.encode(t)))).setPackage("com.whatsapp"));
        return start(new Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:" + n)).putExtra("sms_body", t));
    }
    @JavascriptInterface public boolean llama(String n) {
        if (!n.matches("\\+?[0-9]{2,16}")) return false; Uri u = Uri.parse("tel:" + n);
        return Casa.tiene(c, android.Manifest.permission.CALL_PHONE) && start(new Intent(Intent.ACTION_CALL, u)) || start(new Intent(Intent.ACTION_DIAL, u));
    }
    @JavascriptInterface public void alarmas(String j) { Citas.pon(c, j); }
    @JavascriptInterface public void sonido(String k, String b) { Tonos.cmd(c, k, b); }
    @JavascriptInterface public void nueva(String op) { Nueva.cmd(c, op.equals("pon") ? "pon" : "mira"); }
    @JavascriptInterface public void camara(final String op) { if (op.equals("abre")) start(new Intent(c, Camara.class)); else ui.post(new Runnable() { @Override public void run() { if (Camara.me != null) Camara.me.cmd(op); } }); }
    @JavascriptInterface public void bloqueo(boolean on) { c.getSharedPreferences("edge", 0).edit().putBoolean("bloq", on).apply(); }
    @JavascriptInterface public void ahorro(boolean on) { c.getSharedPreferences("edge", 0).edit().putBoolean("ahorro", on).apply(); ui.post(new Runnable() { @Override public void run() { Edge.refresh(); } }); }
    /** Del reposo al bloqueo, y del bloqueo a lo de Android (que pide el PIN si lo hay). */
    @JavascriptInterface public void aBloqueo() { if (aod != null) ui.post(new Runnable() { @Override public void run() { aod.bloqueo(); } }); }
    @JavascriptInterface public void entra() { if (aod != null) ui.post(new Runnable() { @Override public void run() { aod.entra(); } }); }
    @JavascriptInterface public String que() { return que == null ? "Alarma" : que; }
    @JavascriptInterface public void suena(String op) { Intent i = new Intent(c, Sonando.class).putExtra("op", op.equals("luego") ? "luego" : "para"); if (Sonando.me != null) c.startService(i); if (Suena.me != null) ui.post(new Runnable() { @Override public void run() { if (Suena.me != null) Suena.me.finish(); } }); }
}
