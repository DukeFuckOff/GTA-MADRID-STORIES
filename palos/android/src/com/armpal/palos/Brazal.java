package com.armpal.palos;

import android.app.*;
import android.app.admin.DevicePolicyManager;
import android.content.*;
import android.content.pm.*;
import android.os.Build;
import android.provider.Settings;
import java.security.MessageDigest;
import java.util.*;
import org.json.JSONArray;
import org.json.JSONObject;

/** Brazal, la seguridad de PalOS. Repasa cómo está el móvil y qué apps tienen demasiada mano. No es un antivirus: no lee archivos ni compara virus. Nada de esto sale del móvil. */
class Brazal {
    static final List<String> TIENDAS = Arrays.asList("com.android.vending", "com.google.android.feedback", "com.sec.android.app.samsungapps", "com.amazon.venezia", "org.fdroid.fdroid", "com.aurora.store", "foundation.e.apps", "com.huawei.appmarket", "com.xiaomi.mipicks");
    /** Permisos con los que se espía a alguien, y su clave en la interfaz. */
    static final String[][] ESPIA = {{"RECORD_AUDIO", "mic"}, {"CAMERA", "cam"}, {"ACCESS_FINE_LOCATION", "sitio"}, {"READ_SMS", "sms"}, {"RECEIVE_SMS", "sms"}, {"READ_CALL_LOG", "llam"}, {"READ_CONTACTS", "cont"}};
    static SharedPreferences p(Context c) { return c.getSharedPreferences("brazal", 0); }

    static void cmd(final Context c, final String op, final String a) {
        if (op.equals("guardia")) { p(c).edit().putBoolean("no", !a.equals("1")).apply(); return; }
        if (op.equals("abre")) { abre(c, a); return; }
        if (op.equals("repasa")) Casa.ex.execute(new Runnable() { @Override public void run() { String o; try { o = repasa(c).toString(); } catch (Throwable e) { android.util.Log.e("PalOS", "brazal", e); o = "{\"err\":true}"; } Main.manda("casa('brazal'," + o.replace("\u2028", " ").replace("\u2029", " ") + ")"); } });
    }
    /** Cada cosa se arregla en su pantalla de Android: PalOS no toca nada por su cuenta. */
    static void abre(Context c, String a) {
        Intent i = a.equals("parche") ? new Intent("android.settings.SYSTEM_UPDATE_SETTINGS") : a.equals("puertas") ? new Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS) : a.equals("acc") ? new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            : a.equals("av") ? new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS") : a.startsWith("p:") && a.matches("p:[A-Za-z0-9_.]+") ? new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.parse("package:" + a.substring(2))) : new Intent(Settings.ACTION_SECURITY_SETTINGS);
        try { c.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (RuntimeException e) { try { c.startActivity(new Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (RuntimeException x) { } }
    }

    static int global(Context c, String k) { return Settings.Global.getInt(c.getContentResolver(), k, 0); }
    static JSONObject repasa(Context c) throws Exception {
        KeyguardManager k = (KeyguardManager) c.getSystemService(Context.KEYGUARD_SERVICE); DevicePolicyManager d = (DevicePolicyManager) c.getSystemService(Context.DEVICE_POLICY_SERVICE);
        JSONObject o = new JSONObject().put("sdk", Build.VERSION.SDK_INT).put("ver", Build.VERSION.RELEASE).put("clave", Build.VERSION.SDK_INT >= 23 ? k.isDeviceSecure() : k.isKeyguardSecure());
        if (Build.VERSION.SDK_INT >= 23) o.put("parche", Build.VERSION.SECURITY_PATCH); o.put("cifra", d == null ? 0 : d.getStorageEncryptionStatus());
        o.put("usb", global(c, Settings.Global.ADB_ENABLED) == 1); if (Build.VERSION.SDK_INT < 26) o.put("raras", Settings.Secure.getInt(c.getContentResolver(), Settings.Secure.INSTALL_NON_MARKET_APPS, 0) == 1);
        o.put("guardia", !p(c).getBoolean("no", false)).put("viva", Edge.me != null);
        JSONArray l = new JSONArray(); int n = 0; Set<String>[] M = manos(c);
        for (PackageInfo i : c.getPackageManager().getInstalledPackages(PackageManager.GET_PERMISSIONS)) { if (delSistema(c, i)) continue; n++; JSONObject a = app(c, i, M); if (!a.getString("e").equals("ok") && l.length() < 60) l.put(a); }
        return o.put("n", n).put("l", l);
    }
    static boolean delSistema(Context c, PackageInfo i) { return i.applicationInfo == null || (i.applicationInfo.flags & (ApplicationInfo.FLAG_SYSTEM | ApplicationInfo.FLAG_UPDATED_SYSTEM_APP)) != 0 || i.packageName.equals(c.getPackageName()); }
    static Set<String> paquetes(String lista) { Set<String> s = new HashSet<String>(); if (lista != null) for (String x : lista.split(":")) { int b = x.indexOf('/'); if (b > 0) s.add(x.substring(0, b)); } return s; }
    /** Quién tiene accesibilidad, quién administra el móvil, quién lee los avisos y quién es el teclado. */
    @SuppressWarnings("unchecked") static Set<String>[] manos(Context c) {
        Set<String> adm = new HashSet<String>(); DevicePolicyManager d = (DevicePolicyManager) c.getSystemService(Context.DEVICE_POLICY_SERVICE); List<ComponentName> l = d == null ? null : d.getActiveAdmins(); if (l != null) for (ComponentName x : l) adm.add(x.getPackageName());
        ContentResolver r = c.getContentResolver(); return new Set[]{paquetes(Settings.Secure.getString(r, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES)), adm, paquetes(Settings.Secure.getString(r, "enabled_notification_listeners")), paquetes(Settings.Secure.getString(r, Settings.Secure.DEFAULT_INPUT_METHOD))};
    }
    static JSONObject app(Context c, PackageInfo i, Set<String>[] M) throws Exception {
        PackageManager m = c.getPackageManager(); String q = null; try { q = m.getInstallerPackageName(i.packageName); } catch (RuntimeException e) { }
        Set<String> r = new LinkedHashSet<String>(); if (q == null || !TIENDAS.contains(q)) r.add("fuera"); String[] K = {"acc", "adm", "av", "tec"}; for (int j = 0; j < 4; j++) if (M[j].contains(i.packageName)) r.add(K[j]);
        Intent a = m.getLaunchIntentForPackage(i.packageName); if (a == null) r.add("oculta"); Set<String> e = new LinkedHashSet<String>();
        if (i.requestedPermissions != null) for (int j = 0; j < i.requestedPermissions.length; j++) for (String[] x : ESPIA) if (i.requestedPermissions[j].equals("android.permission." + x[0]) && (i.requestedPermissionsFlags == null || (i.requestedPermissionsFlags[j] & PackageInfo.REQUESTED_PERMISSION_GRANTED) != 0)) e.add(x[1]);
        JSONObject o = new JSONObject().put("p", i.packageName).put("n", String.valueOf(m.getApplicationLabel(i.applicationInfo))).put("r", new JSONArray(r)).put("v", new JSONArray(e)).put("e", nota(r, e.size()));
        if (a != null && a.getComponent() != null) o.put("c", a.getComponent().flattenToString()); if (!o.getString("e").equals("ok")) o.put("s", firma(m, i.packageName)); return o;
    }
    /** ok, ojo o mal. Venir de fuera no es malo; venir de fuera y además mandar en la pantalla, sí. */
    static String nota(Set<String> r, int espia) {
        boolean f = r.contains("fuera"), manda = r.contains("acc") || r.contains("adm") || r.contains("tec");
        if (f && (manda || r.contains("oculta") && espia > 0)) return "mal";
        return f || r.contains("acc") || r.contains("adm") || r.contains("av") || r.contains("oculta") && espia > 2 ? "ojo" : "ok";
    }
    @SuppressWarnings("deprecation") static String firma(PackageManager m, String p) {
        try { byte[] h = MessageDigest.getInstance("SHA-256").digest(m.getPackageInfo(p, PackageManager.GET_SIGNATURES).signatures[0].toByteArray()); StringBuilder s = new StringBuilder(); for (int i = 0; i < 8; i++) s.append(String.format("%02x", h[i])); return s.toString(); } catch (Exception e) { return ""; }
    }

    /** La guardia: mira cada app en cuanto se instala. */
    static class Guardia extends BroadcastReceiver {
        @Override public void onReceive(final Context c, Intent i) {
            if (i.getData() == null || i.getBooleanExtra(Intent.EXTRA_REPLACING, false) || p(c).getBoolean("no", false)) return; final String q = i.getData().getSchemeSpecificPart();
            Casa.ex.execute(new Runnable() { @Override public void run() { try { mira(c, q); } catch (Throwable e) { } } });
        }
    }
    static void mira(Context c, String q) throws Exception {
        PackageInfo i = c.getPackageManager().getPackageInfo(q, PackageManager.GET_PERMISSIONS); if (delSistema(c, i)) return; JSONObject a = app(c, i, manos(c)); String e = a.getString("e"); if (e.equals("ok")) return;
        NotificationManager n = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) { n.createNotificationChannel(new NotificationChannel("brazal", "Brazal", NotificationManager.IMPORTANCE_DEFAULT)); b = new Notification.Builder(c, "brazal"); } else b = new Notification.Builder(c);
        n.notify(57, b.setSmallIcon(R.drawable.stat).setContentTitle("Brazal ha visto una app nueva").setContentText(a.getString("n") + (e.equals("mal") ? " no viene de una tienda y pide demasiado" : " no viene de una tienda")).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c, 57, new Intent(c, Main.class).putExtra("app", "brz"), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0))).build());
    }

    // ---- enlaces trampa en Rumbo. Se mira solo la dirección, aquí mismo
    static final List<String> MARCAS = Arrays.asList("caixabank", "bbva", "bizum", "paypal", "netflix", "whatsapp", "instagram"), DOBLES = Arrays.asList("com", "org", "gob", "co", "net", "edu", "nom");
    /** Por qué esta dirección huele mal, o null. */
    static String raro(String u) {
        String a = u.replaceFirst("^[a-zA-Z]+:/*", ""); int f = a.length(); for (char x : new char[]{'/', '?', '#', '\\'}) { int j = a.indexOf(x); if (j >= 0 && j < f) f = j; } a = a.substring(0, f);
        if (a.indexOf('@') >= 0) return "Lleva una arroba para esconder a dónde va de verdad: " + a.substring(a.lastIndexOf('@') + 1);
        String h = a.replaceFirst(":\\d*$", "").toLowerCase(Locale.ROOT); if (h.endsWith(".")) h = h.substring(0, h.length() - 1);
        if (h.matches("\\d+\\.\\d+\\.\\d+\\.\\d+")) return h.matches("(10|127|192\\.168|172\\.(1[6-9]|2\\d|3[01]))\\..*") ? null : "Es un número en vez de un nombre. Las webs normales no hacen eso";
        String n = h; try { n = java.net.IDN.toUnicode(h); } catch (RuntimeException e) { } int t = n.lastIndexOf('.'); boolean latino = t < 0 || n.substring(t).matches("\\.[a-z]+");
        if (latino) for (int i = 0; i < n.length(); i++) { Character.UnicodeBlock b = Character.UnicodeBlock.of(n.charAt(i)); if (b == Character.UnicodeBlock.CYRILLIC || b == Character.UnicodeBlock.GREEK || b == Character.UnicodeBlock.ARMENIAN || b == Character.UnicodeBlock.CHEROKEE) return "Usa letras de otro alfabeto que parecen las nuestras: " + h; }
        String[] L = n.split("\\."); int z = L.length; if (z < 2) return null; int r = z > 2 && L[z - 1].length() == 2 && DOBLES.contains(L[z - 2]) ? z - 3 : z - 2;
        for (String m : MARCAS) if (!L[r].equals(m)) for (int i = 0; i <= r; i++) if (Arrays.asList(L[i].split("-")).contains(m)) return "Dice " + m + ", pero la web es de " + L[r] + "." + n.substring(n.indexOf(L[r] + ".") + L[r].length() + 1);
        return null;
    }
}
