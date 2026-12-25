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
    WebView web; long born; boolean near;
    final Handler h = new Handler();

    /** Escucha el botón de apagar mientras el panel lateral está activo. */
    static class Off extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            if (Intent.ACTION_USER_PRESENT.equals(i.getAction())) { if (me != null) me.finish(); return; }
            if (me != null) { // ya estaba puesta: la segunda pulsación apaga de verdad
                if (SystemClock.elapsedRealtime() - me.born > 1500) me.finish();
                return;
            }
            if (wanted(c)) try {
                c.startActivity(new Intent(c, Aod.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION | Intent.FLAG_ACTIVITY_NO_USER_ACTION));
            } catch (RuntimeException e) { }
        }
    }

    static boolean wanted(Context c) {
        if (!c.getSharedPreferences("edge", 0).getBoolean("off", false) || low(c)) return false;
        // en una llamada la pantalla se apaga sola al acercar el móvil: ahí no pintamos nada
        return ((AudioManager) c.getSystemService(AUDIO_SERVICE)).getMode() == AudioManager.MODE_NORMAL;
    }
    static boolean low(Context c) {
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
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.screenBrightness = 0.04f; p.buttonBrightness = 0f;
        getWindow().setAttributes(p);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        Bridge br = new Bridge(this, null, null); br.aod = this;
        web = Bridge.webView(this, br, "#aod");
        web.setBackgroundColor(Color.BLACK);
        setContentView(web);
        SensorManager m = (SensorManager) getSystemService(SENSOR_SERVICE);
        Sensor s = m.getDefaultSensor(Sensor.TYPE_PROXIMITY);
        if (s != null) m.registerListener(this, s, SensorManager.SENSOR_DELAY_NORMAL);
        h.postDelayed(this, 60000);
        Edge.refresh();
    }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override public void onBackPressed() { finish(); }
    @Override protected void onDestroy() {
        if (me == this) me = null;
        h.removeCallbacks(this);
        ((SensorManager) getSystemService(SENSOR_SERVICE)).unregisterListener(this);
        web.destroy();
        Edge.refresh();
        super.onDestroy();
    }

    /** En el bolsillo no cuentan los toques, y la pantalla se deja apagar. */
    @Override public boolean dispatchTouchEvent(MotionEvent e) { return near || super.dispatchTouchEvent(e); }
    @Override public void onAccuracyChanged(Sensor s, int a) { }
    @Override public void onSensorChanged(SensorEvent e) { covered(e.values[0] < Math.min(5f, e.sensor.getMaximumRange())); }
    void covered(boolean n) { near = n; awake(!n && !low(this)); }
    void awake(boolean on) {
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
    @Override public void run() { awake(!near && !low(this)); h.postDelayed(this, 60000); }
}
