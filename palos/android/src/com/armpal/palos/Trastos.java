package com.armpal.palos;

import android.app.NotificationManager;
import android.content.*;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.View;
import android.view.WindowManager;
import java.util.Calendar;
import org.json.*;

/** Lo que trae cualquier móvil: el volumen de cada cosa, sonar o vibrar, cuándo se apaga la pantalla y la luz cálida. */
class Trastos {
    static int canal(String k) { return k.equals("tono") ? AudioManager.STREAM_RING : k.equals("aviso") ? AudioManager.STREAM_NOTIFICATION : k.equals("alarma") ? AudioManager.STREAM_ALARM : k.equals("media") ? AudioManager.STREAM_MUSIC : -1; }
    static String volumenes(Context c) {
        AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); JSONObject o = new JSONObject();
        try { for (String k : new String[]{"tono", "aviso", "alarma", "media"}) o.put(k, Math.round(100f * a.getStreamVolume(canal(k)) / Math.max(1, a.getStreamMaxVolume(canal(k))))); o.put("modo", a.getRingerMode()); } catch (JSONException e) { }
        return o.toString();
    }
    static void volumen(Context c, String k, int v) {
        int s = canal(k); if (s < 0) return; AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); int m = Math.round(Math.max(0, Math.min(100, v)) / 100f * a.getStreamMaxVolume(s));
        // a cero, la llamada pasaría a silencio y eso Android no lo deja sin permiso: el silencio tiene su propio botón. La alarma nunca se queda muda
        if (!k.equals("media")) m = Math.max(1, m);
        try { a.setStreamVolume(s, m, 0); } catch (SecurityException e) { }
    }
    static boolean modo(Context c, int m) {
        if (m < 0 || m > 2) return true; AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        try { a.setRingerMode(m); if (a.getRingerMode() == m) return true; } catch (SecurityException e) { }
        if (Build.VERSION.SDK_INT >= 23 && !((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).isNotificationPolicyAccessGranted()) { try { c.startActivity(new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { } return false; }
        return true;
    }
    static boolean apaga(Context c, int s) { if (!Cielo.puede(c, true)) return false; Settings.System.putInt(c.getContentResolver(), Settings.System.SCREEN_OFF_TIMEOUT, Math.max(15, Math.min(1800, s)) * 1000); return true; }

    /** Un velo naranja encima de todo que no recibe toques. Se quita mientras PalOS pide un permiso: Android no deja darlo con algo delante. */
    static class Calor implements Runnable {
        final Edge e; final Handler h = new Handler(Looper.getMainLooper()); View v; boolean fuera;
        Calor(Edge e) { this.e = e; }
        static int cuanto(String k, int f, int hora) { return k.equals("si") || k.equals("noche") && (hora >= 22 || hora < 7) ? Math.max(10, Math.min(100, f)) : 0; }
        void mira() { h.removeCallbacks(this); run(); }
        void aparta(boolean q) { fuera = q; mira(); }
        @Override public void run() {
            SharedPreferences p = e.getSharedPreferences("edge", 0); String k = p.getString("calida", "no"); int f = fuera ? 0 : cuanto(k, p.getInt("calidaf", 45), Calendar.getInstance().get(Calendar.HOUR_OF_DAY));
            if (f == 0) pon(0); else pon(Color.argb(Math.round(f * .8f), 255, 120, 20));
            if (k.equals("noche")) h.postDelayed(this, 60000);
        }
        void pon(int color) {
            try {
                if (color == 0) { if (v != null) { e.wm.removeView(v); v = null; } return; }
                if (v == null) {
                    View n = new View(e); WindowManager.LayoutParams p = new WindowManager.LayoutParams(-1, -1, Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_SYSTEM_OVERLAY,
                        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT);
                    e.wm.addView(n, p); v = n;
                }
                v.setBackgroundColor(color);
            } catch (RuntimeException x) { v = null; } // han quitado el permiso
        }
        void quita() { h.removeCallbacks(this); pon(0); }
    }
}
