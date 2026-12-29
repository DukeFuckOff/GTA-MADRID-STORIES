package com.armpal.palos;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.Build;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;

/** Alarmas y avisos de citas. Android solo guarda la siguiente; al sonar, o al encender el móvil, se calcula otra vez. */
public class Citas extends BroadcastReceiver {
    static SharedPreferences p(Context c) { return c.getSharedPreferences("alarmas", 0); }

    static synchronized void pon(Context c, String j) {
        try {
            JSONArray a = new JSONObject(j).getJSONArray("a"), h = new JSONArray(p(c).getString("h", "[]")), q = new JSONArray(); // las de una vez que ya sonaron y la interfaz aún no sabe
            for (int i = 0; i < h.length(); i++) for (int k = 0; k < a.length(); k++) if (a.getJSONObject(k).getLong("id") == h.getLong(i)) q.put(h.getLong(i));
            p(c).edit().putString("j", j).putString("h", q.toString()).apply(); programa(c, System.currentTimeMillis());
        } catch (Exception e) { android.util.Log.e("PalOS", "citas", e); }
    }
    static JSONArray hechas(Context c) { try { return new JSONArray(p(c).getString("h", "[]")); } catch (Exception e) { return new JSONArray(); } }
    static boolean esta(JSONArray l, long id) { for (int i = 0; i < l.length(); i++) if (l.optLong(i) == id) return true; return false; }

    /** La próxima vez que toca, después de `de`. di: días, 0 lunes. */
    static long proxima(JSONObject a, long de) throws Exception {
        JSONArray d = a.getJSONArray("di"); Calendar x = Calendar.getInstance();
        for (int i = 0; i < 8; i++) { x.setTimeInMillis(de); x.add(Calendar.DAY_OF_YEAR, i); x.set(Calendar.HOUR_OF_DAY, a.getInt("h")); x.set(Calendar.MINUTE, a.getInt("m")); x.set(Calendar.SECOND, 0); x.set(Calendar.MILLISECOND, 0); if (x.getTimeInMillis() > de && (d.length() == 0 || esta(d, (x.get(Calendar.DAY_OF_WEEK) + 5) % 7))) return x.getTimeInMillis(); }
        return 0;
    }
    static void programa(Context c, long de) throws Exception {
        JSONObject j = new JSONObject(p(c).getString("j", "{\"a\":[],\"e\":[]}")); JSONArray a = j.getJSONArray("a"), e = j.getJSONArray("e"), h = hechas(c); long m = 0, luego = p(c).getLong("luego", 0);
        for (int i = 0; i < a.length(); i++) { JSONObject x = a.getJSONObject(i); if (esta(h, x.getLong("id"))) continue; long t = proxima(x, de); if (t > 0 && (m == 0 || t < m)) m = t; }
        for (int i = 0; i < e.length(); i++) { long t = e.getJSONObject(i).getLong("ts"); if (t > de && (m == 0 || t < m)) m = t; }
        if (luego > de && (m == 0 || luego < m)) m = luego;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); PendingIntent pi = PendingIntent.getBroadcast(c, 5, new Intent(c, Citas.class).setAction("toca"), PendingIntent.FLAG_UPDATE_CURRENT); am.cancel(pi);
        p(c).edit().putLong("sig", m).apply(); if (m > 0) am.setAlarmClock(new AlarmManager.AlarmClockInfo(m, Timbre.open(c)), pi);
    }
    static void luego(Context c) { p(c).edit().putLong("luego", System.currentTimeMillis() + 540000).apply(); try { programa(c, System.currentTimeMillis()); } catch (Exception e) { } }

    @Override public void onReceive(Context c, Intent i) {
        try {
            if (Intent.ACTION_BOOT_COMPLETED.equals(i.getAction()) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) try { Main.edge(c); } catch (RuntimeException e) { } // el panel, el bloqueo y Brazal, sin esperar a que abras PalOS
            if (!"toca".equals(i.getAction())) { programa(c, System.currentTimeMillis()); return; } // móvil recién encendido o cambio de hora
            long s = p(c).getLong("sig", 0); if (s == 0 || System.currentTimeMillis() < s - 60000) { programa(c, System.currentTimeMillis()); return; }
            JSONObject j = new JSONObject(p(c).getString("j", "{\"a\":[],\"e\":[]}")); JSONArray a = j.getJSONArray("a"), e = j.getJSONArray("e"), h = hechas(c); String t = null;
            for (int k = 0; k < a.length(); k++) { JSONObject x = a.getJSONObject(k); if (esta(h, x.getLong("id")) || proxima(x, s - 1) != s) continue; t = x.getString("t"); if (x.getJSONArray("di").length() == 0) h.put(x.getLong("id")); }
            if (p(c).getLong("luego", 0) == s) { if (t == null) t = p(c).getString("t", "Alarma"); }
            for (int k = 0; k < e.length(); k++) if (e.getJSONObject(k).getLong("ts") == s) aviso(c, e.getJSONObject(k), k);
            p(c).edit().putString("h", h.toString()).apply(); programa(c, Math.max(s, System.currentTimeMillis()));
            if (t != null) { p(c).edit().putString("t", t).apply(); Intent x = new Intent(c, Sonando.class).putExtra("t", t); if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(x); else c.startService(x); }
        } catch (Exception e) { android.util.Log.e("PalOS", "citas", e); }
    }
    static void aviso(Context c, JSONObject e, int n) throws Exception {
        NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) { m.createNotificationChannel(new NotificationChannel("citas", "Citas", NotificationManager.IMPORTANCE_HIGH)); b = new Notification.Builder(c, "citas"); } else b = new Notification.Builder(c).setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
        m.notify(100 + n % 50, b.setSmallIcon(R.drawable.stat).setContentTitle(e.getString("t")).setContentText("Es a las " + e.getString("h")).setCategory(Notification.CATEGORY_EVENT).setVisibility(Notification.VISIBILITY_PRIVATE).setAutoCancel(true).setContentIntent(Timbre.open(c)).build());
    }
}
