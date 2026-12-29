package com.armpal.guardia;

import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.zip.*;

/** El motor: lee archivos y los compara con la lista. No usa nada de Android, así que se prueba en un ordenador (prueba/). */
class Motor {
    static final int BIEN = 0, OJO = 1, MAL = 2;
    /** Lo que se ha visto en un archivo o una app: la nota y los motivos, en claves («doble», «lista:Nombre»…). */
    static class Nota { int n; final LinkedHashSet<String> r = new LinkedHashSet<String>(); void pon(int k, String m) { if (k > n) n = k; r.add(m); } }

    // ---- la lista de cosas malas conocidas
    static class Lista {
        final Map<String, String> h = new HashMap<String, String>(), c = new HashMap<String, String>(), p = new HashMap<String, String>(); String de = "";
        int n() { return h.size() + c.size() + p.size(); }
        String huella(String x) { return x == null || x.length() < 16 ? null : h.get(x.substring(0, 16)); }
    }
    static Lista lee(InputStream e) throws IOException {
        Lista l = new Lista(); BufferedReader b = new BufferedReader(new InputStreamReader(e, "UTF-8")); String s;
        while ((s = b.readLine()) != null) {
            if (s.startsWith("# ")) { l.de = s.substring(2); continue; } String[] x = s.split(" ", 3); if (x.length < 3 || x[0].length() != 2) continue;
            Map<String, String> m = x[0].charAt(0) == 'h' ? l.h : x[0].charAt(0) == 'c' ? l.c : x[0].charAt(0) == 'p' ? l.p : null; if (m != null) m.put(x[1], x[0].charAt(1) + ":" + x[2]);
        }
        return l;
    }
    /** Un control parental o de empresa no es un virus, pero vigila: se dice y que decida la persona. */
    static void anota(Nota n, String x) { if (x != null) n.pon(x.charAt(0) == 'r' ? OJO : MAL, (x.charAt(0) == 'r' ? "vigila" : x.charAt(0) == 'e' ? "espia" : "virus") + x.substring(1)); }

    /** La lista de Echap, tal como la publican: su ioc.yaml y su samples.csv. */
    static void yaml(InputStream e, char tipo, Set<String> claves, List<String> sale) throws IOException {
        BufferedReader b = new BufferedReader(new InputStreamReader(e, "UTF-8")); String s, n = null, k = "";
        while ((s = b.readLine()) != null) {
            if (s.startsWith("- name:")) { n = pela(s.substring(7)); k = ""; } else if (s.matches("  [a-z_0-9]+:.*")) k = s.trim().split(":")[0];
            else if (n != null && s.trim().startsWith("- ")) { String v = pela(s.trim().substring(2)); if (k.equals("packages") && v.matches("[A-Za-z0-9_.]{3,200}")) sale.add("p" + tipo + " " + v + " " + n); else if (k.equals("certificates") && v.matches("[0-9A-Fa-f]{40}") && !claves.contains(v.toLowerCase(Locale.ROOT))) sale.add("c" + tipo + " " + v.toLowerCase(Locale.ROOT) + " " + n); }
        }
    }
    static void csv(InputStream e, List<String> sale) throws IOException {
        BufferedReader b = new BufferedReader(new InputStreamReader(e, "UTF-8")); String s;
        while ((s = b.readLine()) != null) { String[] x = s.split(",", 5); if (x.length == 5 && x[0].matches("[0-9A-Fa-f]{64}")) sale.add("he " + x[0].substring(0, 16).toLowerCase(Locale.ROOT) + " " + pela(x[4])); }
    }
    static String pela(String s) { s = s.trim(); return s.length() > 1 && (s.charAt(0) == '"' || s.charAt(0) == '\'') ? s.substring(1, s.length() - 1) : s; }
    /** Claves que Android reparte con su código: las lleva cualquier ROM libre. Nunca pueden señalar a nadie. */
    static final Set<String> PUBLICAS = new HashSet<String>(Arrays.asList("61ed377e85d386a8dfee6b864bd85b0bfaa5af81", "27196e386b875e76adf700e7ea84e4c6eee33dfa", "5b368cff2da2686996bc95eac190eaa4f5630fe5", "b79df4a82e90b57ea76525ab7037ab238a42f5d3"));

    // ---- huellas
    static String hex(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(Character.forDigit(x >> 4 & 15, 16)).append(Character.forDigit(x & 15, 16)); return s.toString(); }
    static String sha1(byte[] b) { try { return hex(MessageDigest.getInstance("SHA-1").digest(b)); } catch (Exception e) { return ""; } }
    /** SHA-256 y SHA-1 en una pasada: cada lista usa la suya. */
    static String[] huellas(InputStream e, long tope) throws IOException {
        try {
            MessageDigest a = MessageDigest.getInstance("SHA-256"), b = MessageDigest.getInstance("SHA-1"); byte[] t = new byte[65536]; int n; long l = 0;
            while ((n = e.read(t)) > 0) { if ((l += n) > tope || Thread.currentThread().isInterrupted()) return null; a.update(t, 0, n); b.update(t, 0, n); }
            return new String[]{hex(a.digest()), hex(b.digest())};
        } catch (java.security.NoSuchAlgorithmException x) { throw new IOException(x); }
    }

    // ---- archivos
    static final String EICAR = "X5O!P%@AP[4\\PZX54(P^)7CC)7}$" + "EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*"; // el virus de mentira con el que se prueban los antivirus
    static final Set<String> INOFENSIVOS = new HashSet<String>(Arrays.asList("jpg", "jpeg", "png", "gif", "webp", "heic", "bmp", "mp3", "m4a", "ogg", "opus", "wav", "flac", "mp4", "mkv", "3gp", "webm", "mov", "avi", "pdf", "txt", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "csv", "epub", "html"));
    static final Set<String> DE_PC = new HashSet<String>(Arrays.asList("exe", "scr", "msi", "bat", "cmd", "vbs", "ps1", "jar", "lnk", "hta", "com", "pif", "wsf", "js"));
    static String ext(String n) { int i = n.lastIndexOf('.'); return i < 0 ? "" : n.substring(i + 1).trim().toLowerCase(Locale.ROOT); }
    static final long GRANDE = 600L << 20, DENTRO = 120L << 20;

    /** Qué es de verdad, por cómo empieza. */
    static String tipo(byte[] b, int n) {
        if (n > 3 && b[0] == 'P' && b[1] == 'K' && (b[2] == 3 || b[2] == 5)) return "zip"; if (n > 3 && b[0] == 0x7f && b[1] == 'E' && b[2] == 'L' && b[3] == 'F') return "elf";
        if (n > 7 && b[0] == 'd' && b[1] == 'e' && b[2] == 'x' && b[3] == '\n') return "dex"; if (n > 4 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F') return "pdf";
        if (n > 64 && b[0] == 'M' && b[1] == 'Z') { int o = b[60] & 255 | (b[61] & 255) << 8 | (b[62] & 255) << 16; return o + 1 < n && o > 0 && b[o] == 'P' && b[o + 1] == 'E' ? "exe" : "mz"; }
        return n > 3 && (b[0] & 255) == 0xd0 && (b[1] & 255) == 0xcf && b[2] == 0x11 && (b[3] & 255) == 0xe0 ? "ole" : "";
    }
    /** El nombre solo: extensiones dobles y letras que escriben al revés para esconder la de verdad. */
    static void nombre(String n, Nota s) {
        String e = ext(n), r = n.contains(".") ? ext(n.substring(0, n.lastIndexOf('.'))) : "";
        if (n.indexOf('\u202e') >= 0 || n.indexOf('\u202d') >= 0 || n.indexOf('\u2066') >= 0 || n.indexOf('\u2067') >= 0) s.pon(MAL, "reves");
        if (INOFENSIVOS.contains(r) && (e.equals("apk") || e.equals("apks") || e.equals("xapk") || DE_PC.contains(e))) s.pon(MAL, "doble");
    }
    /** true si es una app de Android: quien llama puede mirarle la firma y los permisos. */
    static boolean archivo(File f, Lista l, Nota s) throws IOException {
        long z = f.length(); if (z == 0) return false; String nom = f.getName(), e = ext(nom); nombre(nom, s); byte[] b = new byte[4096]; int n = 0, k;
        InputStream i = new FileInputStream(f); try { while (n < b.length && (k = i.read(b, n, b.length - n)) > 0) n += k; } finally { i.close(); }
        String t = tipo(b, n); if (z <= 128 && new String(b, 0, n, "ISO-8859-1").startsWith(EICAR)) s.pon(MAL, "virus:EICAR"); boolean apk = false;
        if (z <= GRANDE && !(z > 50L << 20 && t.isEmpty())) { // un vídeo largo no hace falta leerlo entero: no puede ser una app
            i = new BufferedInputStream(new FileInputStream(f), 65536); String[] h; try { h = huellas(i, GRANDE); } finally { i.close(); } if (h != null) { anota(s, l.huella(h[0])); anota(s, l.huella(h[1])); }
        }
        if (t.equals("zip")) apk = zip(f, e, l, s);
        else if ((t.equals("elf") || t.equals("dex") || t.equals("exe")) && INOFENSIVOS.contains(e)) s.pon(MAL, "disfraz");
        else if (t.equals("exe")) s.pon(OJO, "pc");
        else if (t.equals("pdf")) { if (z <= 30L << 20 && pdf(f)) s.pon(OJO, "pdf"); }
        else if (t.equals("ole") && z <= 30L << 20 && busca(f, "_VBA_PROJECT".getBytes("UTF-16LE"))) s.pon(OJO, "macro");
        return apk;
    }
    static boolean zip(File f, String e, Lista l, Nota s) throws IOException {
        ZipFile z; try { z = new ZipFile(f); } catch (IOException x) { if (e.equals("apk")) s.pon(OJO, "roto"); return false; } catch (IllegalArgumentException x) { return false; }
        try {
            ZipEntry man = z.getEntry("AndroidManifest.xml"); boolean apk = man != null && (z.getEntry("classes.dex") != null || z.getEntry("resources.arsc") != null || binario(z, man)); // hay apps sin código
            if (apk && !e.equals("apk")) { if (INOFENSIVOS.contains(e)) s.pon(MAL, "disfraz"); else s.pon(OJO, "apkraro"); }
            if (z.getEntry("word/vbaProject.bin") != null || z.getEntry("xl/vbaProject.bin") != null || z.getEntry("ppt/vbaProject.bin") != null) s.pon(OJO, "macro");
            long queda = DENTRO; int m = 0;
            for (Enumeration<? extends ZipEntry> x = z.entries(); x.hasMoreElements() && m++ < 20000;) {
                ZipEntry q = x.nextElement(); if (q.isDirectory()) continue; String n = q.getName(), c = n.substring(n.lastIndexOf('/') + 1), d = ext(c); if (!apk) { Nota t = new Nota(); nombre(c, t); if (t.n > 0) s.pon(MAL, "dentro"); }
                boolean app = d.equals("apk"); if (app) s.pon(BIEN, apk ? "llevaapk" : "zipapk"); if (!app && !(!apk && (d.equals("dex") || DE_PC.contains(d)))) continue;
                if (q.getSize() > queda || queda <= 0) { s.pon(BIEN, "gordo"); continue; } // las bombas zip dicen que ocupan poco: se corta por lo leído, no por lo que digan
                InputStream i = z.getInputStream(q); String[] h; Cuenta cu = new Cuenta(i); try { h = huellas(cu, queda); } catch (IOException y) { h = null; } finally { i.close(); } queda -= cu.n; if (h != null) { anota(s, l.huella(h[0])); anota(s, l.huella(h[1])); }
            }
            return apk;
        } catch (RuntimeException x) { return false; } finally { z.close(); }
    }
    /** El manifiesto de una app va compilado; el de un proyecto a medio hacer es texto. */
    static boolean binario(ZipFile z, ZipEntry e) throws IOException { InputStream i = z.getInputStream(e); try { return i.read() == 3 && i.read() == 0 && i.read() == 8; } finally { i.close(); } }
    static class Cuenta extends FilterInputStream { long n; Cuenta(InputStream i) { super(i); } @Override public int read(byte[] b, int o, int l) throws IOException { int k = super.read(b, o, l); if (k > 0) n += k; return k; } }
    /** Un PDF que ejecuta cosas al abrirlo. Un formulario normal lleva JavaScript y no se señala. */
    static boolean pdf(File f) throws IOException { return busca(f, "/Launch".getBytes("US-ASCII")) || busca(f, "/OpenAction".getBytes("US-ASCII")) && busca(f, "/JavaScript".getBytes("US-ASCII")); }
    static boolean busca(File f, byte[] q) throws IOException {
        InputStream i = new BufferedInputStream(new FileInputStream(f), 65536); try { byte[] b = new byte[65536 + q.length]; int l = 0, n;
            while ((n = i.read(b, l, b.length - l)) > 0) { int t = l + n; o: for (int a = 0; a <= t - q.length; a++) { if (b[a] != q[0]) continue; for (int k = 1; k < q.length; k++) if (b[a + k] != q[k]) continue o; return true; } l = Math.min(q.length - 1, t); System.arraycopy(b, t - l, b, 0, l); }
            return false; } finally { i.close(); }
    }
}
