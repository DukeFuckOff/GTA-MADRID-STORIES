package com.armpal.guardia;

import android.app.*;
import android.app.job.*;
import android.content.*;
import android.content.pm.*;
import android.os.Build;
import java.util.*;
import org.json.*;

/** De guardia: mira cada app en cuanto se instala, y una vez al día, cargando, lo repasa todo. */
public class Guardia extends IntentService {
    public Guardia() { super("guardia"); }
    public static class Oye extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            String a = i.getAction(); if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) { cadaDia(c); estreno(c); return; }
            if (i.getData() == null || Intent.ACTION_PACKAGE_ADDED.equals(a) && i.getBooleanExtra(Intent.EXTRA_REPLACING, false)) return; // si es una actualización llega también PACKAGE_REPLACED
            c.startService(new Intent(c, Guardia.class).setData(i.getData()).putExtra("nueva", Intent.ACTION_PACKAGE_ADDED.equals(a)));
        }
    }
    static void cadaDia(Context c) {
        JobScheduler j = (JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE); for (JobInfo x : j.getAllPendingJobs()) if (x.getId() == 1) return;
        j.schedule(new JobInfo.Builder(1, new ComponentName(c, Diario.class)).setPeriodic(86400000L).setRequiresCharging(true).setPersisted(true).build());
    }
    /** Recién puesta la ROM: a los cinco minutos se apunta cómo está el sistema, sin esperar a que alguien pulse. */
    static boolean nueva(Context c) { return !Sistema.puesta().equals(Escaner.p(c).getString("puesta", null)); }
    static void estreno(Context c) { if (nueva(c)) ((JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE)).schedule(new JobInfo.Builder(2, new ComponentName(c, Diario.class)).setMinimumLatency(300000).setOverrideDeadline(1800000).build()); }
    public static class Diario extends JobService {
        @Override public boolean onStartJob(final JobParameters p) { final Context c = getApplicationContext(); if (Pantalla.viva || p.getJobId() == 2 && !nueva(c)) return false; /* con la app delante manda el botón */ return Escaner.empieza(c, new Runnable() { @Override public void run() { resume(c); jobFinished(p, false); } }); }
        @Override public boolean onStopJob(JobParameters p) { Thread t = Escaner.hilo; if (t != null) t.interrupt(); return true; }
    }
    @Override protected void onHandleIntent(Intent i) {
        if (i == null || i.getData() == null) return; String p = i.getData().getSchemeSpecificPart(); if (p == null || p.equals(getPackageName())) return;
        try {
            PackageInfo q = getPackageManager().getPackageInfo(p, PackageManager.GET_PERMISSIONS); int f = q.applicationInfo.flags; if ((f & ApplicationInfo.FLAG_SYSTEM) != 0 && (f & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0) return;
            Apps.App a = Apps.mira(this, q, Escaner.lista(this), Apps.manos(this, true), true); if (a.s.n == 0 || Apps.fio(this, a)) return; boolean para = Apps.lista(a.s) && !a.sis && !a.parada && Apps.para(this, p, true);
            avisa(this, p, getString(para ? R.string.n_para : a.s.n == Motor.MAL ? R.string.n_mal : R.string.n_ojo, a.n), Textos.motivo(this, a.s), para || a.s.n == Motor.MAL, new Intent(this, Pantalla.class).putExtra("p", p));
        } catch (PackageManager.NameNotFoundException e) { } catch (Throwable e) { android.util.Log.e("Guardia", p, e); }
    }
    /** Tras el repaso diario se avisa solo de lo malo, y solo si es nuevo. */
    static void resume(Context c) {
        try { JSONObject o = Escaner.visto(c); if (o == null) return; TreeSet<String> s = new TreeSet<String>(); JSONArray a = o.getJSONArray("a"), f = o.getJSONArray("f"); for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).getInt("n") == Motor.MAL) s.add(a.getJSONObject(i).getString("p")); for (int i = 0; i < f.length(); i++) if (f.getJSONObject(i).getInt("n") == Motor.MAL) s.add(f.getJSONObject(i).getString("f"));
            if (!Sistema.cambios(c).isEmpty()) s.add("/system"); Set<String> ya = Escaner.p(c).getStringSet("dicho", new HashSet<String>()); boolean nuevo = !ya.containsAll(s); Escaner.p(c).edit().putStringSet("dicho", s).apply(); if (nuevo) avisa(c, "repaso", c.getString(R.string.n_repaso), c.getResources().getQuantityString(R.plurals.cosas, s.size(), s.size()), true, new Intent(c, Pantalla.class)); } catch (Exception e) { android.util.Log.e("Guardia", "resume", e); }
    }
    static void avisa(Context c, String id, String t, String x, boolean alto, Intent i) {
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP).setData(android.net.Uri.parse("g:" + id)); Notification.Builder b = new Notification.Builder(c).setSmallIcon(R.drawable.n).setColor(alto ? 0xffff8a8a : 0xff62c9f6).setContentTitle(t).setContentText(x).setStyle(new Notification.BigTextStyle().bigText(x)).setAutoCancel(true).setPriority(alto ? Notification.PRIORITY_HIGH : Notification.PRIORITY_DEFAULT).setCategory(Notification.CATEGORY_STATUS).setContentIntent(PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT)); if (alto) b.setDefaults(Notification.DEFAULT_ALL);
        ((NotificationManager) c.getSystemService(NOTIFICATION_SERVICE)).notify(id, 1, b.build());
    }
}
