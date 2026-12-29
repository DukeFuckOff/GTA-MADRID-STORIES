package com.armpal.guardia;

import android.app.AppOpsManager;
import android.app.admin.DevicePolicyManager;
import android.content.*;
import android.content.pm.*;
import android.os.Build;
import android.provider.Settings;
import java.io.*;
import java.util.*;
import com.armpal.guardia.Motor.*;

/** Revisor de apps: quién es cada una, de dónde ha salido y qué puede hacer. */
class Apps {
    static final Set<String> TIENDAS = new HashSet<String>(Arrays.asList("com.android.vending", "com.sec.android.app.samsungapps", "com.amazon.venezia", "org.fdroid.fdroid", "org.fdroid.basic", "com.aurora.store", "foundation.e.apps", "com.huawei.appmarket", "com.xiaomi.mipicks", "com.machiav3lli.fdroid", "com.looker.droidify"));
    static final String PLATAFORMA = "27196e386b875e76adf700e7ea84e4c6eee33dfa", TESTKEY = "61ed377e85d386a8dfee6b864bd85b0bfaa5af81";
    /** Lo que interesa a quien espía o roba, con su texto. */
    static final Object[][] TOCA = {{"RECORD_AUDIO", R.string.o_mic}, {"CAMERA", R.string.o_cam}, {"ACCESS_FINE_LOCATION", R.string.o_sitio}, {"ACCESS_COARSE_LOCATION", R.string.o_sitio}, {"READ_SMS", R.string.o_sms}, {"RECEIVE_SMS", R.string.o_sms}, {"SEND_SMS", R.string.o_sms2}, {"READ_CALL_LOG", R.string.o_llam}, {"READ_CONTACTS", R.string.o_cont}, {"READ_CALENDAR", R.string.o_cal}, {"READ_EXTERNAL_STORAGE", R.string.o_arch}, {"CALL_PHONE", R.string.o_llama}};

    static class App { String p, n, cert = "", de; boolean sis, act, parada; long desde; final Nota s = new Nota(); final LinkedHashSet<Integer> toca = new LinkedHashSet<Integer>(); }
    static class Manos { Set<String> acc, av, adm = new HashSet<String>(), nombres = new HashSet<String>(); String tec; boolean publica; }

    static Set<String> paquetes(String l) { Set<String> s = new HashSet<String>(); if (l != null) for (String x : l.split(":")) { int b = x.indexOf('/'); if (b > 0) s.add(x.substring(0, b)); } return s; }
    static Manos manos(Context c, boolean nombres) {
        Manos m = new Manos(); ContentResolver r = c.getContentResolver(); m.acc = paquetes(Settings.Secure.getString(r, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES)); m.av = paquetes(Settings.Secure.getString(r, "enabled_notification_listeners"));
        String t = Settings.Secure.getString(r, Settings.Secure.DEFAULT_INPUT_METHOD); m.tec = t == null || t.indexOf('/') < 0 ? "" : t.substring(0, t.indexOf('/'));
        DevicePolicyManager d = (DevicePolicyManager) c.getSystemService(Context.DEVICE_POLICY_SERVICE); List<ComponentName> l = d == null ? null : d.getActiveAdmins(); if (l != null) for (ComponentName x : l) m.adm.add(x.getPackageName());
        PackageManager q = c.getPackageManager(); m.publica = Motor.PUBLICAS.contains(cert(q, "android"));
        if (nombres) { Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER); for (ResolveInfo x : q.queryIntentActivities(i, 0)) if ((x.activityInfo.applicationInfo.flags & ApplicationInfo.FLAG_SYSTEM) != 0) m.nombres.add(llano(String.valueOf(x.loadLabel(q)))); }
        return m;
    }
    static String llano(String s) { return s.trim().toLowerCase(Locale.ROOT); }
    @SuppressWarnings("deprecation") static String cert(PackageManager m, String p) { try { return Motor.sha1(m.getPackageInfo(p, PackageManager.GET_SIGNATURES).signatures[0].toByteArray()); } catch (Exception e) { return ""; } }

    /** Las que ha puesto la persona, y las de serie que alguien ha sustituido por otra versión. */
    static List<PackageInfo> lista(Context c) {
        List<PackageInfo> l = new ArrayList<PackageInfo>(); for (PackageInfo i : c.getPackageManager().getInstalledPackages(PackageManager.GET_PERMISSIONS)) if (i.applicationInfo != null && !i.packageName.equals(c.getPackageName()) && ((i.applicationInfo.flags & ApplicationInfo.FLAG_SYSTEM) == 0 || (i.applicationInfo.flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) != 0)) l.add(i); return l;
    }
    static App mira(Context c, PackageInfo i, Lista l, Manos m, boolean hondo) {
        PackageManager q = c.getPackageManager(); ApplicationInfo f = i.applicationInfo; App a = new App(); a.p = i.packageName; a.n = String.valueOf(q.getApplicationLabel(f)); a.cert = cert(q, a.p); a.desde = i.firstInstallTime; a.parada = !f.enabled;
        a.act = (f.flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) != 0; a.sis = (f.flags & ApplicationInfo.FLAG_SYSTEM) != 0; try { a.de = q.getInstallerPackageName(a.p); } catch (RuntimeException e) { }
        // 1. la lista. El nombre de paquete solo vale para las que no son de serie
        Motor.anota(a.s, l.c.get(a.cert)); if (!a.sis) Motor.anota(a.s, l.p.get(a.p));
        for (String h : huellas(c, f, i.lastUpdateTime, hondo)) Motor.anota(a.s, l.huella(h));
        // 2. con la ROM firmada con las claves públicas, cualquiera puede firmar una app que Android tome por suya
        if (m.publica && Motor.PUBLICAS.contains(a.cert)) { if (a.act) a.s.pon(Motor.OJO, "sustituida"); else a.s.pon(a.cert.equals(TESTKEY) ? Motor.OJO : Motor.MAL, "maestra"); }
        if (i.requestedPermissions != null) for (int j = 0; j < i.requestedPermissions.length; j++) if (i.requestedPermissionsFlags == null || (i.requestedPermissionsFlags[j] & PackageInfo.REQUESTED_PERMISSION_GRANTED) != 0) for (Object[] x : TOCA) if (i.requestedPermissions[j].equals("android.permission." + x[0])) a.toca.add((Integer) x[1]);
        if (a.sis) return a;
        // 3. lo que puede hacer. Cada cosa suelta es normal: lo que canta es la mezcla
        boolean fuera = !TIENDAS.contains(a.de), acc = m.acc.contains(a.p), adm = m.adm.contains(a.p), av = m.av.contains(a.p), tec = a.p.equals(m.tec), enc = encima(c, f), oculta = q.getLaunchIntentForPackage(a.p) == null && !a.parada, espia = a.toca.contains(R.string.o_mic) || a.toca.contains(R.string.o_cam) || a.toca.contains(R.string.o_sitio) || a.toca.contains(R.string.o_sms) || a.toca.contains(R.string.o_llam);
        if (fuera) a.s.pon(0, "fuera"); if (acc) a.s.pon(0, "acc"); if (adm) a.s.pon(0, "adm"); if (av) a.s.pon(0, "av"); if (tec) a.s.pon(0, "tec"); if (enc) a.s.pon(0, "encima"); if (oculta) a.s.pon(0, "oculta");
        boolean falso = m.nombres.contains(llano(a.n)) || llano(a.n).matches("(system|sistema|android|google) ?(update|service|services|servicio|servicios|actualizaci[oó]n|play services|security)?|(update|sync|system) service"); if (falso && fuera) a.s.pon(oculta || acc || adm ? Motor.MAL : Motor.OJO, "suplanta");
        if (fuera && f.targetSdkVersion < 23 && espia) a.s.pon(Motor.OJO, "vieja"); if ((f.flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0 && fuera) a.s.pon(0, "pruebas");
        if (fuera && (acc && (enc || adm || a.toca.contains(R.string.o_sms)) || oculta && espia && (acc || adm || av))) a.s.pon(Motor.MAL, "mezcla"); else if (fuera && (acc || adm || tec || av || oculta && espia)) a.s.pon(Motor.OJO, "manda");
        return a;
    }
    static boolean encima(Context c, ApplicationInfo f) { try { return Build.VERSION.SDK_INT >= 23 && ((AppOpsManager) c.getSystemService(Context.APP_OPS_SERVICE)).checkOpNoThrow("android:system_alert_window", f.uid, f.packageName) == AppOpsManager.MODE_ALLOWED; } catch (RuntimeException e) { return false; } }

    /** Leer una app entera cuesta: se guarda la huella hasta que cambie. */
    static String[] huellas(Context c, ApplicationInfo f, long t, boolean lee) {
        SharedPreferences s = c.getSharedPreferences("huellas", 0); String k = s.getString(f.packageName, ""), v = t + " " + f.sourceDir + " "; if (k.startsWith(v)) return k.substring(v.length()).split(" "); if (!lee) return new String[0];
        try { InputStream i = new FileInputStream(f.sourceDir); try { String[] h = Motor.huellas(i, Long.MAX_VALUE); if (h == null) return new String[0]; s.edit().putString(f.packageName, v + h[0] + " " + h[1]).apply(); return h; } finally { i.close(); } } catch (IOException e) { return new String[0]; }
    }
    /** Un .apk suelto: se le mira la firma y el nombre sin instalarlo. */
    @SuppressWarnings("deprecation") static void suelto(Context c, File f, Lista l, Nota n) {
        try { PackageInfo i = c.getPackageManager().getPackageArchiveInfo(f.getPath(), PackageManager.GET_SIGNATURES); if (i == null) return; Motor.anota(n, l.p.get(i.packageName)); if (i.signatures != null && i.signatures.length > 0) { String s = Motor.sha1(i.signatures[0].toByteArray()); Motor.anota(n, l.c.get(s)); if (Motor.PUBLICAS.contains(s) && !s.equals(TESTKEY) && Motor.PUBLICAS.contains(cert(c.getPackageManager(), "android"))) n.pon(Motor.MAL, "maestra"); } } catch (Throwable e) { }
    }
    static boolean fio(Context c, App a) { return a.cert.length() > 0 && a.cert.equals(c.getSharedPreferences("fio", 0).getString(a.p, null)) && !lista(a.s); }
    /** Lo que está en la lista no se puede dar por bueno de un toque. */
    static boolean lista(Nota n) { for (String x : n.r) if (x.startsWith("espia:") || x.startsWith("virus:") || x.equals("maestra") && n.n == Motor.MAL) return true; return false; }

    // ---- parar una app sin borrarla: ni se abre ni corre, y se puede deshacer
    static boolean para(Context c, String p, boolean si) { try { c.getPackageManager().setApplicationEnabledSetting(p, si ? PackageManager.COMPONENT_ENABLED_STATE_DISABLED_USER : PackageManager.COMPONENT_ENABLED_STATE_DEFAULT, 0); return true; } catch (RuntimeException e) { android.util.Log.e("Guardia", p, e); return false; } }

    // ---- quién ha usado el micro, la cámara o la ubicación. Android 10 lo apunta pero no lo enseña
    static class Uso { String p; int que; long t; }
    static final int[][] OPS = {{27, R.string.o_mic}, {26, R.string.o_cam}, {1, R.string.o_sitio}, {0, R.string.o_sitio}, {14, R.string.o_sms}};
    static List<Uso> usos(Context c) throws Exception {
        Object m = c.getSystemService(Context.APP_OPS_SERVICE); int[] k = new int[OPS.length]; for (int i = 0; i < k.length; i++) k[i] = OPS[i][0]; Map<String, Uso> r = new HashMap<String, Uso>();
        List<?> l = (List<?>) AppOpsManager.class.getMethod("getPackagesForOps", int[].class).invoke(m, k); if (l != null) for (Object x : l) {
            String p = (String) x.getClass().getMethod("getPackageName").invoke(x); for (Object o : (List<?>) x.getClass().getMethod("getOps").invoke(x)) {
                int op = (Integer) o.getClass().getMethod("getOp").invoke(o), q = 0; long t; try { t = (Long) o.getClass().getMethod("getLastAccessTime", int.class).invoke(o, 31); } catch (NoSuchMethodException e) { t = (Long) o.getClass().getMethod("getTime").invoke(o); }
                for (int[] y : OPS) if (y[0] == op) q = y[1]; if (t <= 0 || q == 0) continue; Uso u = r.get(p + q); if (u == null || u.t < t) { u = new Uso(); u.p = p; u.que = q; u.t = t; r.put(p + q, u); } } }
        List<Uso> s = new ArrayList<Uso>(r.values()); Collections.sort(s, new Comparator<Uso>() { @Override public int compare(Uso a, Uso b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; } }); return s;
    }
}
