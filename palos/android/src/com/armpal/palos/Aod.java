package com.armpal.palos;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.media.AudioManager;
import android.os.BatteryManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.SystemClock;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;

/** Lo que se ve al apagar la pantalla: hora y widgets sobre negro, encima del bloqueo pero sin desbloquear nada. */
public class Aod extends Activity implements SensorEventListener, Runnable {
    static final int LOW = 15;
    static Aod me;
    static long mia = -10000; // cuándo la encendimos nosotros
    WebView web; long born; boolean near, negra, blo, espera, lista;
    final Handler h = new Handler();

    /** Escucha el botón de apagar mientras el panel lateral está activo. */
    static class Off extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            if (Intent.ACTION_USER_PRESENT.equals(i.getAction())) { if (me != null) me.finish(); Edge.refresh(); Tonos.toca(c, "abre"); return; }
            boolean brazo = brazo(c) && !low(c);
            if (Intent.ACTION_SCREEN_ON.equals(i.getAction())) {
                if (Edge.me != null) { Edge.me.vela(false); Edge.refresh(); }
                if (me != null && me.espera) { me.espera = false; if (candado(c)) me.bloqueo(); else me.finish(); } // la has encendido antes de que saliera el reposo
                else if (me != null && me.negra && SystemClock.elapsedRealtime() - mia > 2500) { if (candado(c)) me.bloqueo(); else me.finish(); } // la has encendido tú con el botón
                return;
            }
            if (Edge.me != null) Edge.me.vela(brazo);
            if (me != null && (brazo || me.blo || bloq(c))) { if (SystemClock.elapsedRealtime() - me.born > 1500) me.negro(); return; }
            if (me != null) { // ya estaba puesta: la segunda pulsación apaga de verdad
                if (SystemClock.elapsedRealtime() - me.born > 1500) me.finish();
                return;
            }
            boolean q = wanted(c);
            if (q || (brazo || bloq(c)) && !llamada(c)) try {
                // sin esto el móvil se puede dormir a medio dibujar, y al encenderlo se cuela el bloqueo de Android
                despierta(c, android.os.PowerManager.PARTIAL_WAKE_LOCK, "palos:pinta", 5000);
                c.startActivity(new Intent(c, Aod.class).putExtra("negra", !q).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION | Intent.FLAG_ACTIVITY_NO_USER_ACTION));
            } catch (RuntimeException e) { }
        }
    }

    static final android.os.PowerManager.WakeLock[] velas = new android.os.PowerManager.WakeLock[2]; // guardadas: si se pierden, Android las suelta antes de tiempo
    static void despierta(Context c, int f, String n, long ms) {
        int i = f == android.os.PowerManager.PARTIAL_WAKE_LOCK ? 0 : 1; if (velas[i] == null) { velas[i] = ((android.os.PowerManager) c.getApplicationContext().getSystemService(POWER_SERVICE)).newWakeLock(f, n); velas[i].setReferenceCounted(false); } velas[i].acquire(ms);
    }
    static boolean wanted(Context c) {
        if (!c.getSharedPreferences("edge", 0).getBoolean("off", false) || low(c)) return false;
        // en una llamada la pantalla se apaga sola al acercar el móvil: ahí no pintamos nada
        return !llamada(c);
    }
    static boolean llamada(Context c) { return ((AudioManager) c.getSystemService(AUDIO_SERVICE)).getMode() != AudioManager.MODE_NORMAL; }
    static boolean brazo(Context c) { return c.getSharedPreferences("edge", 0).getBoolean("brazo", false); }
    static boolean bloq(Context c) { return c.getSharedPreferences("edge", 0).getBoolean("bloq", false); }
    /** Nuestra pantalla de bloqueo solo pinta algo si Android tiene puesto el suyo. */
    static boolean candado(Context c) { return bloq(c) && ((KeyguardManager) c.getSystemService(KEYGUARD_SERVICE)).isKeyguardLocked(); }
    static boolean low(Context c) {
        if (c.getSharedPreferences("edge", 0).getBoolean("ahorro", false)) return true;
        Intent b = c.getApplicationContext().registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        return b != null && b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) == 0 && b.getIntExtra(BatteryManager.EXTRA_LEVEL, 100) * 100 / Math.max(1, b.getIntExtra(BatteryManager.EXTRA_SCALE, 100)) <= LOW;
    }
    /** Con el móvil bloqueado con clave no se abre el panel: enseña avisos. */
    static boolean locked(Context c) {
        KeyguardManager k = (KeyguardManager) c.getSystemService(KEYGUARD_SERVICE);
        return k.isKeyguardLocked() && k.isKeyguardSecure();
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        me = this;
        born = SystemClock.elapsedRealtime();
        negra = getIntent().getBooleanExtra("negra", false); // se deja preparada sin encender nada, para que levantar el brazo sea inmediato
        espera = !negra; // el reposo enciende la pantalla cuando ya está dibujado, no antes
        if (android.os.Build.VERSION.SDK_INT >= 27) setShowWhenLocked(true); // Android lo sabe desde ya, sin esperar a la ventana
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED);
        brillo(0.04f);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        Bridge br = new Bridge(this, null, null); br.aod = this;
        web = Bridge.webView(this, br, negra ? "#aod-negra" : "#aod");
        web.setBackgroundColor(Color.BLACK);
        setContentView(web);
        SensorManager m = (SensorManager) getSystemService(SENSOR_SERVICE);
        Sensor s = m.getDefaultSensor(Sensor.TYPE_PROXIMITY);
        if (s != null) m.registerListener(this, s, SensorManager.SENSOR_DELAY_NORMAL);
        h.postDelayed(this, 60000); h.postDelayed(new Runnable() { @Override public void run() { if (me == Aod.this && !lista) lista(); } }, 1500);
        Edge.refresh();
    }
    /** La página ya sabe pintarse. */
    void lista() {
        boolean ya = lista; lista = true; if (ya) return;
        if (blo) js("bloqueo()"); else if (negra) prepara(); else if (espera) enciende();
    }
    @SuppressWarnings("deprecation") void enciende() {
        espera = false; mia = SystemClock.elapsedRealtime(); awake(!near);
        despierta(this, android.os.PowerManager.SCREEN_DIM_WAKE_LOCK | android.os.PowerManager.ACQUIRE_CAUSES_WAKEUP, "palos:reposo", 2000);
    }
    /** Con la pantalla apagada dejamos el bloqueo ya dibujado: al encender es lo primero que hay. En modo brazo no, que ahí se enciende otra cosa. */
    void prepara() { if (!candado(this) || brazo(this) && !low(this)) return; brillo(WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE); js("bloqueo()"); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override public void onBackPressed() { if (!blo) finish(); }
    @Override public void finish() { super.finish(); overridePendingTransition(0, android.R.anim.fade_out); }
    @Override protected void onDestroy() {
        if (me == this) me = null;
        h.removeCallbacks(this);
        ((SensorManager) getSystemService(SENSOR_SERVICE)).unregisterListener(this);
        web.destroy();
        Edge.refresh();
        super.onDestroy();
    }

    void js(String s) { web.evaluateJavascript("window.PalUI&&PalUI." + s, null); }
    void brillo(float v) { WindowManager.LayoutParams p = getWindow().getAttributes(); p.screenBrightness = v; p.buttonBrightness = 0f; getWindow().setAttributes(p); }
    /** Has levantado el brazo. Enciende la pantalla sin quitar el bloqueo. */
    @SuppressWarnings("deprecation") void sube(boolean marcha) {
        if (near || llamada(this) || low(this)) return;
        negra = false; mia = SystemClock.elapsedRealtime();
        ((android.os.PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(android.os.PowerManager.SCREEN_BRIGHT_WAKE_LOCK | android.os.PowerManager.ACQUIRE_CAUSES_WAKEUP, "palos:mira").acquire(2000);
        brillo(WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE);
        awake(true);
        js("brazo('" + (marcha ? "marcha" : "mira") + "')");
    }
    void baja() { if (wanted(this)) { brillo(0.04f); js("brazo('baja')"); } else negro(); }
    void bloqueo() { if (!candado(this)) { finish(); return; } negra = false; blo = true; mia = SystemClock.elapsedRealtime(); brillo(WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE); awake(false); js("bloqueo()"); }
    /** Has tirado de la correa. El PIN o la huella los pide Android: aquí no se quita nada. */
    @SuppressWarnings("deprecation") void entra() {
        KeyguardManager k = (KeyguardManager) getSystemService(KEYGUARD_SERVICE); if (!k.isKeyguardLocked()) { finish(); return; }
        if (android.os.Build.VERSION.SDK_INT >= 26) { k.requestDismissKeyguard(this, null); return; }
        if (k.isKeyguardSecure()) { finish(); return; } getWindow().addFlags(WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD); h.postDelayed(new Runnable() { @Override public void run() { finish(); } }, 350);
    }
    /** Negra del todo: Android la apaga cuando toque, según el tiempo que tengas puesto. */
    void negro() {
        negra = true; blo = false;
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        awake(false); brillo(0.01f); js("brazo('negra')"); prepara();
    }

    /** En el bolsillo no cuentan los toques, y la pantalla se deja apagar. */
    @Override public boolean dispatchTouchEvent(MotionEvent e) {
        if (near) return true;
        if (negra) { if (e.getActionMasked() == MotionEvent.ACTION_UP) { if (candado(this)) bloqueo(); else finish(); } return true; }
        if (Edge.me != null) Edge.me.toca();
        return super.dispatchTouchEvent(e);
    }
    @Override public void onAccuracyChanged(Sensor s, int a) { }
    @Override public void onSensorChanged(SensorEvent e) { covered(e.values[0] < Math.min(5f, e.sensor.getMaximumRange())); }
    void covered(boolean n) { near = n; awake(!negra && !blo && !n && !low(this)); }
    void awake(boolean on) {
        on &= !espera;
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
    @Override public void run() { awake(!negra && !blo && !near && !low(this)); h.postDelayed(this, 60000); }
}
