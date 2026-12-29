package com.armpal.guardia;

import android.content.*;
import android.content.pm.PackageInfo;
import android.os.Environment;
import java.io.*;
import java.net.*;
import java.util.*;
import org.json.*;
import com.armpal.guardia.Motor.*;

/** El repaso entero. Uno a la vez, en segundo plano, y lo que encuentra se queda guardado en el móvil y en ningún otro sitio. */
class Escaner {
    static volatile boolean va; static volatile String donde = ""; static volatile int hechas, total; static volatile Thread hilo;
    static Lista lista;
    static synchronized Lista lista(Context c) throws IOException {
        if (lista != null) return lista; File f = new File(c.getFilesDir(), "lista.txt"); Lista l = null;
        if (f.exists()) try { InputStream i = new FileInputStream(f); try { l = Motor.lee(i); } finally { i.close(); } } catch (IOException e) { }
        InputStream i = c.getAssets().open("lista.txt"); Lista s; try { s = Motor.lee(i); } finally { i.close(); }
        if (l != null && l.de.compareTo(s.de) > 0) { for (Map.Entry<String, String> x : s.h.entrySet()) if (!l.h.containsKey(x.getKey())) l.h.put(x.getKey(), x.getValue()); s = l; } return lista = s;
    }
    static SharedPreferences p(Context c) { return c.getSharedPreferences("guardia", 0); }
    static File sd() { return Environment.getExternalStorageDirectory(); }
    static boolean lee(Context c) { return android.os.Build.VERSION.SDK_INT < 23 || c.checkSelfPermission(android.Manifest.permission.READ_EXTERNAL_STORAGE) == android.content.pm.PackageManager.PERMISSION_GRANTED; }

    static synchronized boolean empieza(final Context c, final Runnable fin) {
        if (va) return false; va = true; hechas = 0; total = 0; donde = "";
        hilo = new Thread("repaso") { @Override public void run() { android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_BACKGROUND); try { todo(c); } catch (Throwable e) { android.util.Log.e("Guardia", "repaso", e); } finally { va = false; hilo = null; if (fin != null) fin.run(); } } }; hilo.start(); return true;
    }
    static void todo(Context c) throws Exception {
        Lista l = lista(c); List<PackageInfo> a = Apps.lista(c); Apps.Manos m = Apps.manos(c, true); JSONArray ja = new JSONArray(), jf = new JSONArray(); total = a.size();
        for (PackageInfo i : a) { donde = String.valueOf(c.getPackageManager().getApplicationLabel(i.applicationInfo)); Apps.App x = Apps.mira(c, i, l, m, true); if (x.s.n > 0) ja.put(new JSONObject().put("p", x.p).put("n", x.s.n).put("r", new JSONArray(x.s.r))); hechas++; if (Thread.interrupted()) return; }
        int n = 0; boolean puede = lee(c); if (puede) {
            List<File> f = new ArrayList<File>(); for (File r : raices(c)) junta(r, f, 0); total += f.size(); SharedPreferences v = c.getSharedPreferences("vistos", 0); SharedPreferences.Editor e = v.edit(); String de = l.de + " " + l.n(); boolean igual = de.equals(v.getString("lista", "")); if (!igual) e.clear().putString("lista", de); Set<String> hay = new HashSet<String>();
            for (File x : f) {
                donde = x.getName(); String k = x.getPath(), q = x.length() + " " + x.lastModified(); hay.add(k); hechas++; n++; if (igual && q.equals(v.getString(k, null))) continue; // ya se miró y estaba bien
                Nota s = new Nota(); try { if (Motor.archivo(x, l, s)) Apps.suelto(c, x, l, s); } catch (IOException y) { continue; } if (Thread.interrupted()) { e.apply(); return; }
                if (s.n > 0) { if (jf.length() < 200) jf.put(new JSONObject().put("f", k).put("n", s.n).put("r", new JSONArray(s.r))); e.remove(k); } else e.putString(k, q);
            }
            if (igual) for (String k : v.getAll().keySet()) if (!hay.contains(k) && !k.equals("lista")) e.remove(k); e.apply();
        }
        total = -1; if (!sistema(c)) return; // -1: ahora toca el sistema, que no se cuenta
        guarda(c, new JSONObject().put("t", System.currentTimeMillis()).put("na", a.size()).put("nf", puede ? n : -1).put("a", ja).put("f", jf));
    }
    static boolean sistema(Context c) { try { Sistema.mira(c); return true; } catch (InterruptedIOException e) { return false; } catch (IOException e) { android.util.Log.e("Guardia", "sistema", e); return true; } }
    static List<File> raices(Context c) { List<File> l = new ArrayList<File>(); l.add(sd()); for (File x : c.getExternalFilesDirs(null)) if (x != null) { String p = x.getPath(); int i = p.indexOf("/Android/data/"); if (i > 0 && !p.startsWith(sd().getPath())) l.add(new File(p.substring(0, i))); } return l; }
    static void junta(File d, List<File> l, int h) {
        File[] f = h > 14 ? null : d.listFiles(); if (f == null) return; for (File x : f) { if (l.size() >= 60000) return; if (x.isDirectory()) { if (!(h == 0 && x.getName().equals("Android"))) junta(x, l, h + 1); else { junta(new File(x, "media"), l, 2); } } else if (x.isFile()) l.add(x); }
    }
    static synchronized void guarda(Context c, JSONObject o) throws IOException { File f = new File(c.getFilesDir(), "res.json"), t = new File(c.getFilesDir(), "res.tmp"); FileOutputStream s = new FileOutputStream(t); try { s.write(o.toString().getBytes("UTF-8")); s.getFD().sync(); } finally { s.close(); } t.renameTo(f); }
    /** Lo último que se vio, quitando lo que ya no está. */
    static synchronized JSONObject visto(Context c) {
        try { File f = new File(c.getFilesDir(), "res.json"); byte[] b = new byte[(int) f.length()]; DataInputStream i = new DataInputStream(new FileInputStream(f)); try { i.readFully(b); } finally { i.close(); } JSONObject o = new JSONObject(new String(b, "UTF-8")); JSONArray a = o.getJSONArray("a"), g = o.getJSONArray("f"), na = new JSONArray(), ng = new JSONArray();
            for (int k = 0; k < a.length(); k++) try { c.getPackageManager().getPackageInfo(a.getJSONObject(k).getString("p"), 0); na.put(a.get(k)); } catch (android.content.pm.PackageManager.NameNotFoundException e) { } for (int k = 0; k < g.length(); k++) if (new File(g.getJSONObject(k).getString("f")).exists()) ng.put(g.get(k)); return o.put("a", na).put("f", ng);
        } catch (Exception e) { return null; }
    }

    /** Baja la lista de Echap. Solo cuando se lo pides, y no manda nada tuyo. Devuelve cuántas señas hay, o lanza. */
    static int actualiza(Context c) throws Exception {
        String B = "https://raw.githubusercontent.com/AssoEchap/stalkerware-indicators/master/"; List<String> o = new ArrayList<String>(); InputStream i = baja(B + "ioc.yaml"); try { Motor.yaml(i, 'e', Motor.PUBLICAS, o); } finally { i.close(); } i = baja(B + "watchware.yaml"); try { Motor.yaml(i, 'r', Motor.PUBLICAS, o); } finally { i.close(); } i = baja(B + "samples.csv"); try { Motor.csv(i, o); } finally { i.close(); }
        InputStream s = c.getAssets().open("lista.txt"); Lista d; try { d = Motor.lee(s); } finally { s.close(); } if (o.size() < d.n() * 8 / 10) throw new IOException("lista corta: " + o.size()); // si llega a medias o rara, se queda la que había
        File f = new File(c.getFilesDir(), "lista.txt"), t = new File(c.getFilesDir(), "lista.tmp"); Writer w = new OutputStreamWriter(new FileOutputStream(t), "UTF-8"); try { int e = d.de.indexOf(" · "); w.write("# Echap " + new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date()) + (e < 0 ? "" : d.de.substring(e)) + "\n"); for (String x : o) w.write(x + "\n"); } finally { w.close(); } if (!t.renameTo(f)) throw new IOException("no se guarda"); synchronized (Escaner.class) { lista = null; } return lista(c).n();
    }
    static InputStream baja(String u) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection(); h.setConnectTimeout(15000); h.setReadTimeout(20000); h.setRequestProperty("User-Agent", "Mozilla/5.0"); if (h.getResponseCode() != 200) throw new IOException("HTTP " + h.getResponseCode());
        ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; InputStream i = h.getInputStream(); try { while ((n = i.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 8 << 20) throw new IOException("demasiado grande"); } } finally { i.close(); } return new ByteArrayInputStream(o.toByteArray());
    }
}
