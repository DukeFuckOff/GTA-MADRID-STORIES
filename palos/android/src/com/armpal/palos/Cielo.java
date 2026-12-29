package com.armpal.palos;

import android.content.*;
import android.hardware.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.net.URLEncoder;
import java.util.concurrent.*;
import org.json.*;

/** Cielo: el tiempo, de Open-Meteo. Le llegan el nombre que escribes al buscar y luego un punto redondeado, nada más. Y el brillo, que también es luz. */
class Cielo {
    static String SITIOS = "https://geocoding-api.open-meteo.com/v1/search", TIEMPO = "https://api.open-meteo.com/v1/forecast";
    static final ExecutorService ex = Executors.newSingleThreadExecutor();

    static void cmd(final String op, final String a) {
        ex.execute(new Runnable() { @Override public void run() {
            JSONObject o = new JSONObject();
            try {
                o.put("op", op).put("a", a);
                try { Red r = Red.pide(url(op, a), null, null, 12000, 300000); if (r.code != 200) throw new Exception("" + r.code); o.put("r", new JSONObject(r.body)); }
                catch (Exception e) { o.put("err", Red.sinRed(e) ? "sin red" : "no contesta"); }
                Casa.manda("cielo", o);
            } catch (JSONException e) { }
        } });
    }
    static String url(String op, String a) throws Exception {
        if (op.equals("busca")) return SITIOS + "?count=6&language=es&format=json&name=" + URLEncoder.encode(a.length() > 60 ? a.substring(0, 60) : a, "UTF-8");
        String[] p = a.split(","); double la = Double.parseDouble(p[0]), lo = Double.parseDouble(p[1]); if (!(Math.abs(la) <= 90 && Math.abs(lo) <= 180)) throw new Exception("punto");
        return TIEMPO + "?latitude=" + Math.round(la * 100) / 100.0 + "&longitude=" + Math.round(lo * 100) / 100.0 + "&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7";
    }

    static boolean sensor(Context c) { return ((SensorManager) c.getSystemService(Context.SENSOR_SERVICE)).getDefaultSensor(Sensor.TYPE_LIGHT) != null; }
    // el ojo nota mucho más los cambios con poca luz: la escala va al cuadrado
    static int aqui(int s) { return (int) Math.round(Math.sqrt(Math.max(0, Math.min(255, s)) / 255.0) * 100); }
    static int alli(int v) { v = Math.max(0, Math.min(100, v)); return Math.max(4, (int) Math.round(v * v / 10000.0 * 255)); }
    static void estado(Context c, JSONObject o) throws JSONException {
        ContentResolver r = c.getContentResolver();
        o.put("bri", aqui(Settings.System.getInt(r, Settings.System.SCREEN_BRIGHTNESS, 128))).put("aut", Settings.System.getInt(r, Settings.System.SCREEN_BRIGHTNESS_MODE, 0) == 1).put("luz", sensor(c));
    }
    /** ¿Nos deja Android tocar sus ajustes? Si no y `pide`, abre la pantalla donde se da. */
    static boolean puede(Context c, boolean pide) {
        if (Build.VERSION.SDK_INT < 23 || Settings.System.canWrite(c)) return true;
        if (pide) try { c.startActivity(new Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS, Uri.parse("package:" + c.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { }
        return false;
    }
    static boolean brillo(Context c, int v, boolean fin) {
        if (!puede(c, fin)) return false;
        ContentResolver r = c.getContentResolver(); String m = Settings.System.SCREEN_BRIGHTNESS_MODE;
        if (v < 0) { if (sensor(c)) Settings.System.putInt(r, m, Settings.System.getInt(r, m, 0) == 1 ? 0 : 1); return true; }
        Settings.System.putInt(r, m, 0); Settings.System.putInt(r, Settings.System.SCREEN_BRIGHTNESS, alli(v)); return true;
    }
}
