package com.armpal.palos;

import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.util.DisplayMetrics;
import android.webkit.WebView;
import org.json.JSONArray;
import org.json.JSONObject;

/** Modo TEST: lo que mide cada sensor en directo y los datos técnicos del móvil. Los sensores se sueltan solos al salir. */
class Prueba implements SensorEventListener {
    static final int[] T = {Sensor.TYPE_ACCELEROMETER, Sensor.TYPE_GYROSCOPE, Sensor.TYPE_PROXIMITY, Sensor.TYPE_LIGHT, Sensor.TYPE_MAGNETIC_FIELD};
    static final String[] K = {"acc", "giro", "prox", "luz", "iman"};
    static Prueba me;
    final Context c; final long[] ult = new long[T.length];
    Prueba(Context c) { this.c = c; }

    /** Los dos, desde el hilo principal. */
    static void abre(Context c) {
        cierra(); me = new Prueba(c.getApplicationContext()); SensorManager m = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
        for (int t : T) { Sensor s = m.getDefaultSensor(t); if (s != null) m.registerListener(me, s, SensorManager.SENSOR_DELAY_UI); }
    }
    static void cierra() { if (me != null) ((SensorManager) me.c.getSystemService(Context.SENSOR_SERVICE)).unregisterListener(me); me = null; }

    @Override public void onAccuracyChanged(Sensor s, int a) { }
    @Override public void onSensorChanged(SensorEvent e) { siente(e.sensor.getType(), e.values, android.os.SystemClock.elapsedRealtime()); }
    /** Como mucho ocho veces por segundo de cada uno. Los que solo hablan al cambiar pasan siempre. */
    boolean siente(int tipo, float[] v, long t) {
        for (int i = 0; i < T.length; i++) if (T[i] == tipo) {
            if (tipo != Sensor.TYPE_PROXIMITY && ult[i] > 0 && t - ult[i] < 120) return false; ult[i] = t;
            try { JSONArray a = new JSONArray(); int n = tipo == Sensor.TYPE_PROXIMITY || tipo == Sensor.TYPE_LIGHT ? 1 : 3; for (int j = 0; j < Math.min(n, v.length); j++) a.put(Math.round(v[j] * 100) / 100.0); Casa.manda("sens", new JSONObject().put("k", K[i]).put("v", a)); } catch (Exception e) { return false; }
            return true;
        }
        return false;
    }

    static String info(Context c) {
        JSONObject o = new JSONObject();
        try {
            PackageInfo p = c.getPackageManager().getPackageInfo(c.getPackageName(), 0); DisplayMetrics d = c.getResources().getDisplayMetrics();
            o.put("v", p.versionName).put("code", p.versionCode).put("marca", Build.MANUFACTURER).put("px", d.widthPixels + " x " + d.heightPixels).put("dpi", d.densityDpi);
            if (Build.VERSION.SDK_INT >= 23) o.put("parche", Build.VERSION.SECURITY_PATCH);
            Intent b = c.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED)); if (b != null) o.put("volt", b.getIntExtra("voltage", 0));
            if (Build.VERSION.SDK_INT >= 26) try { PackageInfo w = WebView.getCurrentWebViewPackage(); if (w != null) o.put("visor", w.versionName); } catch (RuntimeException e) { }
        } catch (Exception e) { android.util.Log.e("PalOS", "prueba", e); }
        return o.toString();
    }
}
