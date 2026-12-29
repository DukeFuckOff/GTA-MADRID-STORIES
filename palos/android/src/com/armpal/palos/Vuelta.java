package com.armpal.palos;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.os.Build;
import android.provider.Settings;
import org.json.JSONObject;

/** Volver a Android en el móvil de pruebas (Galaxy J7 2017): PalOS se aparta entero y sale el inicio de Samsung. Knox solo se lee: ni se toca ni se puede arreglar. */
final class Vuelta {
    static final int DENTRO = 0, FUERA = 1, ELIGE = 2;
    static SharedPreferences p(Context c) { return c.getSharedPreferences("vuelta", 0); }
    /** Con PalOS apartado no hay panel, ni giro, ni reposo. Las alarmas siguen sonando. */
    static boolean fuera(Context c) { return p(c).getInt("e", DENTRO) != DENTRO; }
    static void pon(Context c, int e) { p(c).edit().putInt("e", e).apply(); }

    static boolean prueba() { return Build.MODEL != null && Build.MODEL.startsWith("SM-J730") || Build.DEVICE != null && Build.DEVICE.startsWith("j7y17"); }
    static String prop(String k) {
        try { String v = (String) Class.forName("android.os.SystemProperties").getMethod("get", String.class).invoke(null, k); return v == null ? "" : v.trim(); } catch (Exception e) { return ""; } catch (LinkageError e) { return ""; }
    }
    /** "0" entero, "1" ha saltado, "" este Android no lo cuenta. Solo vale con el Android de Samsung: con otra ROM miente (ver mira). */
    static String knox() {
        String a = prop("ro.boot.warranty_bit"), b = prop("ro.warranty_bit");
        return a.equals("1") || b.equals("1") ? "1" : a.equals("0") || b.equals("0") ? "0" : "";
    }
    static boolean serie(Context c) { return !prop("ro.build.version.sep").isEmpty() || !prop("ro.build.version.sem").isEmpty() || c.getPackageManager().hasSystemFeature("com.samsung.feature.samsung_experience_mobile") || hay(c, "com.sec.android.app.launcher"); }
    static boolean hay(Context c, String p) { try { c.getPackageManager().getApplicationInfo(p, 0); return true; } catch (PackageManager.NameNotFoundException e) { return false; } }

    static boolean inicio(Context c) {
        ResolveInfo r = c.getPackageManager().resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), PackageManager.MATCH_DEFAULT_ONLY);
        return r != null && r.activityInfo.packageName.equals(c.getPackageName());
    }
    /** El inicio que traía el móvil. El de reserva de Ajustes (prioridad negativa) es una pantalla vacía y no vale. */
    static ResolveInfo otro(Context c) {
        ResolveInfo m = null; int n = -1;
        for (ResolveInfo r : c.getPackageManager().queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)) {
            if (r.activityInfo.packageName.equals(c.getPackageName()) || r.priority < 0 || r.activityInfo.packageName.equals("com.android.settings")) continue;
            int v = r.activityInfo.packageName.equals("com.sec.android.app.launcher") ? 2 : (r.activityInfo.applicationInfo.flags & ApplicationInfo.FLAG_SYSTEM) != 0 ? 1 : 0;
            if (v > n) { n = v; m = r; }
        }
        return m;
    }
    static String mira(Context c) {
        JSONObject o = new JSONObject();
        try {
            if (!prueba()) return o.put("test", false).toString();
            ResolveInfo r = otro(c); String b = Build.BOOTLOADER;
            o.put("test", true).put("serie", serie(c)).put("knox", serie(c) ? knox() : "1").put("def", inicio(c)).put("ini", nombre(c, r));
            o.put("bl", b == null || b.equals(Build.UNKNOWN) ? "" : b).put("csc", prop("ro.csc.sales_code")).put("seg", segura(c) != null);
        } catch (Exception e) { android.util.Log.e("PalOS", "vuelta", e); }
        return o.toString();
    }
    static String nombre(Context c, ResolveInfo r) { if (r == null) return ""; CharSequence n = null; try { n = r.loadLabel(c.getPackageManager()); } catch (RuntimeException e) { } return n == null || n.length() == 0 ? r.activityInfo.packageName : n.toString(); }
    static Intent segura(Context c) { return c.getPackageManager().getLaunchIntentForPackage("com.samsung.knox.securefolder"); }

    /** Se aparta. Si PalOS es el inicio fijo, primero hay que elegir el otro: eso solo lo puede hacer Android. */
    static boolean va(Context c) {
        if (!prueba() || otro(c) == null) return false;
        if (!inicio(c)) return lanza(c);
        pon(c, ELIGE); c.stopService(new Intent(c, Edge.class));
        try { c.startActivity(new Intent(Settings.ACTION_HOME_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (RuntimeException e) { pon(c, DENTRO); Main.edge(c); return false; }
    }
    static boolean lanza(Context c) {
        ResolveInfo r = otro(c); if (r == null) return false;
        pon(c, FUERA); c.stopService(new Intent(c, Edge.class));
        try { c.startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).setComponent(new ComponentName(r.activityInfo.packageName, r.activityInfo.name)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; }
        catch (RuntimeException e) { pon(c, DENTRO); Main.edge(c); return false; }
    }
    /** PalOS vuelve a estar delante. Devuelve qué contar: "" nada, "sigue" no se eligió otro inicio, "vuelve" estaba apartado, "fuera" se acaba de elegir y ya sale Android. */
    static String alVolver(Context c) {
        int e = p(c).getInt("e", DENTRO); if (e == DENTRO) return "";
        if (e == ELIGE && !inicio(c) && lanza(c)) return "fuera";
        pon(c, DENTRO); return e == ELIGE ? "sigue" : "vuelve";
    }
}
