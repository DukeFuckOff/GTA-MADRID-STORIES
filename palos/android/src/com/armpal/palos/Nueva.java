package com.armpal.palos;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import org.json.JSONObject;

/** Versiones nuevas. Solo se instala lo que va firmado con la misma clave que este PalOS, y Android pregunta siempre antes. */
class Nueva {
    static final String[] DE = {"https://raw.githubusercontent.com/DukeFuckOff/GTA-MADRID-STORIES/claude/dazzling-darwin-84jbai/palos/", "https://raw.githubusercontent.com/DukeFuckOff/GTA-MADRID-STORIES/HEAD/palos/"};
    static JSONObject hay; static String base; static boolean bajando;

    static void di(JSONObject o) { Main.manda("nueva(" + o.toString().replace("\u2028", " ").replace("\u2029", " ") + ")"); }
    static void err(String t) { try { di(new JSONObject().put("st", "err").put("err", t)); } catch (Exception e) { } }
    /** Una vez al día, y sin decir nada si no hay novedades. */
    static void cadaDia(Context c) { android.content.SharedPreferences p = c.getSharedPreferences("nueva", 0); if (System.currentTimeMillis() - p.getLong("v", 0) < 86400000L) return; p.edit().putLong("v", System.currentTimeMillis()).apply(); cmd(c, "dia"); }
    static int codigo(Context c) throws Exception { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; }

    static void cmd(final Context c, final String op) {
        Casa.ex.execute(new Runnable() { @Override public void run() {
            try { if (op.equals("pon")) pon(c); else mira(c, op.equals("dia")); } catch (Throwable e) { bajando = false; if (!op.equals("dia")) err(Red.sinRed(e) ? "Sin conexión" : e instanceof IOException && e.getMessage() != null ? e.getMessage() : "No he podido mirarlo"); }
        } });
    }
    static void mira(Context c, boolean callado) throws Exception {
        JSONObject m = null; for (String d : DE) { Red r = Red.pide(d + "version.json", null, null, 15000, 20000); if (r.code != 200) continue; JSONObject j = new JSONObject(r.body); if (m == null || j.getInt("code") > m.getInt("code")) { m = j; base = d; } }
        if (m == null) throw new IOException("No encuentro las versiones"); boolean n = m.getInt("code") > codigo(c); hay = n ? m : null;
        if (n) di(new JSONObject().put("st", "hay").put("v", m.getString("v")).put("n", m.optString("n"))); else if (!callado) di(new JSONObject().put("st", "dia"));
    }
    static void pon(Context c) throws Exception {
        if (bajando) return; if (hay == null) mira(c, true); if (hay == null) return;
        if (Build.VERSION.SDK_INT >= 26 && !c.getPackageManager().canRequestPackageInstalls()) { err("Deja a PalOS instalar sus versiones y vuelve a tocar"); c.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; }
        bajando = true; File d = Build.VERSION.SDK_INT < 24 && c.getExternalCacheDir() != null ? c.getExternalCacheDir() : c.getCacheDir(), f = new File(d, "PalOS-nuevo.apk"); f.delete(); MessageDigest h = MessageDigest.getInstance("SHA-256");
        HttpURLConnection q = (HttpURLConnection) new URL(base + "PalOS-v8.apk").openConnection();
        try {
            q.setConnectTimeout(10000); q.setReadTimeout(30000); q.setInstanceFollowRedirects(false); q.setRequestProperty("User-Agent", "PersonalMobileBrowser/1.0"); if (q.getResponseCode() != 200) throw new IOException("No puedo bajarla"); int L = q.getContentLength(), n, v = -1; long s = 0; InputStream i = q.getInputStream(); OutputStream o = new FileOutputStream(f);
            try { byte[] b = new byte[65536]; while ((n = i.read(b)) > 0) { s += n; if (s > 60000000) throw new IOException("Pesa demasiado"); o.write(b, 0, n); h.update(b, 0, n); int k = L > 0 ? (int) (s * 100 / L) : 0; if (k / 5 != v) { v = k / 5; di(new JSONObject().put("st", "baja").put("pct", k)); } } } finally { o.close(); i.close(); }
        } finally { q.disconnect(); bajando = false; }
        StringBuilder x = new StringBuilder(); for (byte b : h.digest()) x.append(String.format("%02x", b)); if (!x.toString().equalsIgnoreCase(hay.getString("sha"))) { f.delete(); throw new IOException("La descarga no ha llegado bien"); }
        if (!mia(c, f)) { f.delete(); throw new IOException("Esa versión no es de confianza: no la instalo"); }
        di(new JSONObject().put("st", "hay").put("callado", true).put("v", hay.getString("v")).put("n", hay.optString("n")));
        Uri u; if (Build.VERSION.SDK_INT < 24) { f.setReadable(true, false); u = Uri.fromFile(f); } else u = Casa.Presta.de(c, f);
        c.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION));
    }
    /** Mismo paquete, misma firma y más nueva. */
    @SuppressWarnings("deprecation") static boolean mia(Context c, File f) throws Exception {
        PackageManager m = c.getPackageManager(); PackageInfo a = m.getPackageArchiveInfo(f.getPath(), PackageManager.GET_SIGNATURES), b = m.getPackageInfo(c.getPackageName(), PackageManager.GET_SIGNATURES); return a != null && igual(a.packageName, c.getPackageName(), a.signatures, b.signatures) && a.versionCode > b.versionCode;
    }
    static boolean igual(String p, String q, Signature[] a, Signature[] b) { return q.equals(p) && a != null && b != null && a.length > 0 && Arrays.equals(a, b); }
}
