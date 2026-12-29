package com.armpal.guardia;

import android.content.Context;
import android.os.Build;
import java.io.*;
import java.util.*;

/** El propio Android: apunta la huella de sus piezas y avisa si cambian sin haber instalado nada. Quien tenga el móvil abierto en la mano podría engañarlo; una app que se cuele, no tan fácil. */
class Sistema {
    static final String[] DONDE = {"app", "priv-app", "framework", "bin", "xbin", "etc", "product/app", "product/priv-app", "product/etc", "addon.d"};
    static String prop(String k) { try { return (String) Class.forName("android.os.SystemProperties").getMethod("get", String.class).invoke(null, k); } catch (Exception e) { return ""; } }
    static String linea(File f) { try { BufferedReader b = new BufferedReader(new FileReader(f)); try { String s = b.readLine(); return s == null ? "" : s; } finally { b.close(); } } catch (IOException e) { return ""; } }
    /** Cambia al instalar la ROM base o la capa de PalOS: entonces es normal que cambien las piezas. */
    static String puesta() { return Build.VERSION.INCREMENTAL + " " + prop("ro.palos.version") + " " + linea(new File("/system/etc/palos/puesta")); }
    static File f(Context c) { return new File(c.getFilesDir(), "sistema.txt"); }
    static void junta(File d, Map<String, String> m) throws IOException {
        File[] l = d.listFiles(); if (l == null) return; Arrays.sort(l); for (File x : l) { if (Thread.currentThread().isInterrupted()) throw new InterruptedIOException(); if (!x.getCanonicalPath().equals(x.getPath())) { m.put(x.getPath(), ">" + x.getCanonicalPath()); continue; } // un enlace: importa a dónde lleva
            if (x.isDirectory()) { junta(x, m); continue; } if (!x.canRead()) continue; Escaner.donde = x.getName(); try { InputStream i = new FileInputStream(x); try { String[] h = Motor.huellas(i, Long.MAX_VALUE); if (h == null) throw new InterruptedIOException(); m.put(x.getPath(), h[0].substring(0, 32)); } finally { i.close(); } } catch (FileNotFoundException e) { } }
    }
    static Map<String, String> lee(Context c) { Map<String, String> m = new TreeMap<String, String>(); try { BufferedReader b = new BufferedReader(new InputStreamReader(new FileInputStream(f(c)), "UTF-8")); try { String s; while ((s = b.readLine()) != null) { int i = s.indexOf(' '); if (i > 0) m.put(s.substring(i + 1), s.substring(0, i)); } } finally { b.close(); } } catch (IOException e) { } return m; }
    /** Compara y devuelve lo que ha cambiado. La primera vez, o tras instalar, solo apunta. */
    static List<String> mira(Context c) throws IOException {
        File r = new File("/system").getCanonicalFile(); Map<String, String> hoy = new TreeMap<String, String>(), antes; for (String d : DONDE) { File x = new File(r, d); if (x.getCanonicalPath().equals(x.getPath())) junta(x, hoy); } List<String> l = new ArrayList<String>(); String p = puesta();
        antes = lee(c); boolean igual = p.equals(Escaner.p(c).getString("puesta", null)) && !antes.isEmpty();
        if (igual) { for (Map.Entry<String, String> x : hoy.entrySet()) if (!x.getValue().equals(antes.get(x.getKey()))) l.add(x.getKey()); for (String x : antes.keySet()) if (!hoy.containsKey(x)) l.add(x); }
        else { File t = new File(c.getFilesDir(), "sistema.tmp"); Writer w = new OutputStreamWriter(new FileOutputStream(t), "UTF-8"); try { for (Map.Entry<String, String> x : hoy.entrySet()) w.write(x.getValue() + " " + x.getKey() + "\n"); } finally { w.close(); } if (!t.renameTo(f(c))) throw new IOException("sistema"); Escaner.p(c).edit().putString("puesta", p).putLong("desde", System.currentTimeMillis()).apply(); }
        Escaner.p(c).edit().putInt("piezas", hoy.size()).putLong("visto", System.currentTimeMillis()).putStringSet("cambios", new HashSet<String>(l)).apply(); return l;
    }
    static Set<String> cambios(Context c) { return new TreeSet<String>(Escaner.p(c).getStringSet("cambios", new HashSet<String>())); }
    static void olvida(Context c) { Escaner.p(c).edit().remove("puesta").remove("cambios").remove("visto").apply(); }
    /** 1 encendido, 0 apagado, -1 no se sabe. Si no deja leerlo, es que está encendido: apagado no prohíbe nada. */
    static int selinux() { File x = new File("/sys/fs/selinux/enforce"); try { FileInputStream i = new FileInputStream(x); try { return i.read() == '0' ? 0 : 1; } finally { i.close(); } } catch (IOException e) { return String.valueOf(e.getMessage()).contains("EACCES") ? 1 : -1; } }
    static String root() { for (String d : (System.getenv("PATH") + ":/system/xbin:/system/bin:/sbin:/su/bin:/debug_ramdisk").split(":")) if (new File(d, "su").exists() || new File(d, "magisk").exists()) return d; return null; }
}
