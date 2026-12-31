package com.armpal.palos;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.WindowManager;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import java.util.ArrayList;
import java.util.List;

/** El launcher: una WebView con PalOS a pantalla completa. */
public class Main extends Activity implements android.hardware.SensorEventListener {
    static boolean front;
    static Main me;
    /** Lo que pide la isla desde encima de otra app, y si hay que sacarla al volver. Van por aquí y no en el Intent, para que otra app no pueda mandarlos. */
    static volatile String orden; static volatile boolean mini; static long fue;
    int antes = -1; boolean larga;
    ValueCallback<Uri[]> photo;
    WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = Bridge.webView(this, new Bridge(this, this, null), ""); enlaza = Enlace.escucha(this);
        web.setWebChromeClient(new WebChromeClient() { // elegir foto de fondo
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (photo != null) photo.onReceiveValue(null);
                photo = cb;
                try { startActivityForResult(p.createIntent(), 1); } catch (RuntimeException e) { photo = null; return false; }
                return true;
            }
        });
        setContentView(new Tapa(this, web)); fondo();
        me = this;
        Cloud.clean(this); Copias.abre(this);
    }
    /** Sin esto la WebView nace blanca y da un fogonazo al volver. */
    void fondo() { int f = 0xff000000; try { f = android.graphics.Color.parseColor(getSharedPreferences("edge", 0).getString("fondo", "#000000")); } catch (RuntimeException e) { } web.setBackgroundColor(f); getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(f)); }
    /** Los botones de volumen con nuestra barra. En llamada o sonando el móvil, los de Android. */
    static boolean vol(int k) { return k == android.view.KeyEvent.KEYCODE_VOLUME_UP || k == android.view.KeyEvent.KEYCODE_VOLUME_DOWN; }
    @Override public boolean onKeyDown(int k, android.view.KeyEvent e) {
        android.media.AudioManager a = (android.media.AudioManager) getSystemService(AUDIO_SERVICE); if (!vol(k) || a.getMode() != android.media.AudioManager.MODE_NORMAL) return super.onKeyDown(k, e);
        int s = android.media.AudioManager.STREAM_MUSIC; if (e.getRepeatCount() == 0) { antes = a.getStreamVolume(s); larga = false; } else if (larga) return true;
        else if (antes >= 0 && Teclas.mia(this, k)) { larga = true; try { a.setStreamVolume(s, antes, 0); } catch (SecurityException x) { } js("mini()"); return true; }
        try { a.adjustStreamVolume(s, k == android.view.KeyEvent.KEYCODE_VOLUME_UP ? android.media.AudioManager.ADJUST_RAISE : android.media.AudioManager.ADJUST_LOWER, 0); } catch (SecurityException x) { return super.onKeyDown(k, e); }
        js("vol(" + Math.round(100f * a.getStreamVolume(s) / a.getStreamMaxVolume(s)) + ")"); return true;
    }
    @Override public boolean onKeyUp(int k, android.view.KeyEvent e) { return vol(k) && ((android.media.AudioManager) getSystemService(AUDIO_SERVICE)).getMode() == android.media.AudioManager.MODE_NORMAL || super.onKeyUp(k, e); }
    // tapar la pantalla con la palma o la manga la duerme
    boolean palma, oye;
    final android.os.Handler reloj = new android.os.Handler();
    final Runnable tapada = new Runnable() { @Override public void run() { if (front) js("palma()"); } };
    void palma(boolean on) { palma = on; siente(); }
    void siente() {
        boolean q = palma && front;
        if (q == oye) return;
        android.hardware.SensorManager m = (android.hardware.SensorManager) getSystemService(SENSOR_SERVICE);
        reloj.removeCallbacks(tapada);
        if (!q) { m.unregisterListener(this); oye = false; return; }
        android.hardware.Sensor s = m.getDefaultSensor(android.hardware.Sensor.TYPE_PROXIMITY);
        if (s != null) oye = m.registerListener(this, s, android.hardware.SensorManager.SENSOR_DELAY_NORMAL);
    }
    @Override public void onAccuracyChanged(android.hardware.Sensor s, int a) { }
    @Override public void onSensorChanged(android.hardware.SensorEvent e) {
        reloj.removeCallbacks(tapada);
        if (e.values[0] < Math.min(4f, e.sensor.getMaximumRange())) reloj.postDelayed(tapada, 700);
    }
    // la bisagra de un plegable: abierto del todo es una pantalla, doblado son dos. En los demás móviles no existe y no se escucha nada
    static android.hardware.Sensor bisagra(android.content.Context c) { return ((android.hardware.SensorManager) c.getSystemService(SENSOR_SERVICE)).getDefaultSensor(36); }
    int ang = -9;
    final android.hardware.SensorEventListener dobla = new android.hardware.SensorEventListener() {
        @Override public void onAccuracyChanged(android.hardware.Sensor s, int a) { }
        @Override public void onSensorChanged(android.hardware.SensorEvent e) { int a = Math.round(e.values[0]); if (Math.abs(a - ang) < 3) return; ang = a; js("dobla(" + a + ")"); }
    };
    void pliegue(boolean on) { android.hardware.SensorManager m = (android.hardware.SensorManager) getSystemService(SENSOR_SERVICE); m.unregisterListener(dobla); android.hardware.Sensor s = on ? bisagra(this) : null; ang = -9; if (s != null) m.registerListener(dobla, s, android.hardware.SensorManager.SENSOR_DELAY_UI); }
    @Override protected void onResume() {
        super.onResume();
        front = true; pliegue(true);
        siente();
        web.onResume();
        js("resume()");
        String vu = Vuelta.alVolver(this); if (vu.equals("fuera")) return; if (!vu.isEmpty()) js("deVuelta('" + vu + "')");
        startEdge();
        Edge.refresh();
        if (getIntent().getBooleanExtra("pal", false)) { getIntent().removeExtra("pal"); js("brazoPal()"); }
        else if (Edge.me != null && Edge.me.brazo.marcha) js("brazo('marcha')");
        String app = getIntent().getStringExtra("app"); if (app != null) { getIntent().removeExtra("app"); if (app.equals("gal") || app.equals("brz")) js("abre('" + app + "')"); }
        String o = orden; orden = null; if (o != null && !Aod.locked(this)) js("llega(" + org.json.JSONObject.quote(o) + ")"); if (mini) { mini = false; if (!Aod.locked(this)) js("mini()"); }
        Captura.entrega(); Nueva.cadaDia(this);
        if (getIntent().getBooleanExtra("rest", false)) { getIntent().removeExtra("rest"); js("rest()"); }
    }
    android.content.BroadcastReceiver enlaza;
    @Override protected void onStop() { super.onStop(); Enlace.cierra(); Pantalla.cierra(); }
    @Override protected void onPause() {
        super.onPause();
        front = false; fue = android.os.SystemClock.elapsedRealtime(); pliegue(false);
        siente(); Prueba.cierra();
        oido.cierra();
        if (Voz.me != null) Voz.me.calla();
        web.onPause();
        Edge.refresh();
    }
    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (!i.getBooleanExtra("rest", false) && !i.getBooleanExtra("pal", false) && i.getStringExtra("app") == null && orden == null && !mini) js("home()");
    }
    @Override public void onBackPressed() { js("back()"); }
    @Override protected void onDestroy() { if (me == this) me = null; if (enlaza != null) unregisterReceiver(enlaza); web.destroy(); super.onDestroy(); }

    void pick(boolean release) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try { startActivityForResult(i, release ? 3 : 2); } catch (RuntimeException e) { }
    }
    // los botones de Android de la pantalla sobran: la línea ya trae los suyos. Arrastrando desde el borde vuelven a salir
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) entera(getWindow().getDecorView()); }
    static void entera(android.view.View v) { v.setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LAYOUT_STABLE | android.view.View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | android.view.View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY); }
    static volatile String lengua = "es-ES";
    static Intent dictado() {
        return new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, lengua).putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 1);
    }
    @Override protected void onActivityResult(int q, int r, Intent d) {
        if (q == 1) { if (photo != null) photo.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r, d)); photo = null; return; }
        if (r != RESULT_OK || d == null) return;
        if (q == 11 || q == 12) { archivo(q == 11, d.getData()); return; }
        if (q == 4) {
            ArrayList<String> t = d.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
            if (t != null && !t.isEmpty()) js("oido(" + org.json.JSONObject.quote(t.get(0)) + ")");
            return;
        }
        List<Uri> l = new ArrayList<Uri>();
        if (d.getClipData() != null) for (int i = 0; i < d.getClipData().getItemCount(); i++) l.add(d.getClipData().getItemAt(i).getUri());
        else if (d.getData() != null) l.add(d.getData());
        if (!l.isEmpty()) Cloud.get(this).upload(l, q == 3);
    }

    /** La copia de PalOS en un archivo. El sitio lo elige la persona en Android, así que no hace falta permiso. */
    String copia;
    void pideArchivo(boolean guarda, String t) {
        copia = guarda ? t : null; Intent i = new Intent(guarda ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(guarda ? "application/json" : "*/*");
        if (guarda) i.putExtra(Intent.EXTRA_TITLE, "PalOS-" + new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date()) + ".json");
        try { startActivityForResult(i, guarda ? 11 : 12); } catch (RuntimeException e) { js("archivo('mal')"); }
    }
    void archivo(final boolean guarda, final Uri u) {
        final String t = copia; copia = null; if (u == null || guarda && t == null) { js("archivo('mal')"); return; }
        new Thread() { @Override public void run() {
            String r = "archivo('mal')";
            try {
                if (guarda) { java.io.OutputStream o = getContentResolver().openOutputStream(u, "wt"); try { o.write(t.getBytes("UTF-8")); } finally { o.close(); } r = "archivo('ok')"; }
                else { java.io.InputStream e = getContentResolver().openInputStream(u); java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); try { byte[] b = new byte[16384]; int n; while ((n = e.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 24 << 20) throw new java.io.IOException("grande"); } } finally { e.close(); } r = "archivo('lee'," + org.json.JSONObject.quote(o.toString("UTF-8")).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029") + ")"; }
            } catch (Exception e) { android.util.Log.e("PalOS", "archivo", e); }
            final String f = r; runOnUiThread(new Runnable() { @Override public void run() { if (me != null) js(f); } });
        } }.start();
    }

    final Oido oido = new Oido(this, new Ia.Sale() { public void js(String x) { Main.this.js(x); } });
    /** 1 escucha, 0 pide permiso, -1 este móvil no sabe. */
    int oye(final boolean on) {
        if (!android.speech.SpeechRecognizer.isRecognitionAvailable(this)) return -1;
        if (on && Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) { vela(true); requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 7); return 0; }
        runOnUiThread(new Runnable() { @Override public void run() { oido.oye(on); } });
        return 1;
    }
    /** Con un velo delante, Android no deja tocar el diálogo de permisos. */
    static void vela(boolean q) { if (Edge.me != null && Edge.me.calor != null) Edge.me.calor.aparta(q); }
    @Override public void onRequestPermissionsResult(int q, String[] p, int[] g) { vela(false); if (q == 9) { if (g.length > 0 && g[0] == 0) Graba.cmd(this, "empieza", ""); else Casa.dice("nada", "Sin micrófono no puedo grabar"); return; } if (q == 7) js("micro(" + (g.length > 0 && g[0] == 0) + ")"); else if (q == 8) { boolean ok = g.length > 0 && g[0] == 0; js("casa('perm',{no:" + !ok + "})");
        if (!ok && g.length > 0 && Build.VERSION.SDK_INT >= 23 && !shouldShowRequestPermissionRationale(p[0])) startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } } // si dijo «no volver a preguntar», solo se puede ahí
    void pidePerm(String k) { if (Casa.puede(this, k) || Build.VERSION.SDK_INT < 23) js("casa('perm',{})"); else { vela(true); requestPermissions(Casa.permisos(k), 8); } }
    static void manda(final String s) { final Edge e = Edge.me; if (e != null && e.islaOn) { e.panel.post(new Runnable() { @Override public void run() { if (Edge.me == e) e.js(s); } }); return; } final Main m = me; if (m != null) m.runOnUiThread(new Runnable() { @Override public void run() { if (me == m) m.js(s); } }); }

    void js(String c) { web.evaluateJavascript("window.PalUI&&PalUI." + c, null); }

    static boolean overOk(android.content.Context c) { return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c); }

    void startEdge() { edge(this); }
    static void edge(android.content.Context c) {
        if (!overOk(c) || Vuelta.fuera(c)) return;
        Intent i = new Intent(c, Edge.class);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
    }
    void dim(boolean dim, boolean keep) {
        if (keep || dim) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.screenBrightness = dim ? 0.04f : WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
        getWindow().setAttributes(p);
    }
}
