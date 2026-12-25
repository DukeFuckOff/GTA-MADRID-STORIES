package com.armpal.palos;

import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.webkit.MimeTypeMap;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.KeyStore;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import org.json.*;

/** La nube: carpeta PalOS/ en el WebDAV del usuario. Todo en un hilo, de una en una. */
class Cloud {
    static final String DIR = "PalOS/", COPIA = "palos-copia.json";
    static Cloud me;
    static synchronized Cloud get(Context c) { if (me == null) me = new Cloud(c.getApplicationContext()); return me; }

    final Context c; final SharedPreferences p; final Handler ui = new Handler(Looper.getMainLooper());
    final ExecutorService ex = Executors.newSingleThreadExecutor();
    List<Dav.Item> files = new ArrayList<Dav.Item>(); long used = -1, free = -1; boolean copy;

    interface Job { void run(Dav d) throws Exception; }

    Cloud(Context c) { this.c = c; p = c.getSharedPreferences("cloud", 0); }
    boolean on() { return p.contains("u"); }

    void cmd(final String op, final String arg) {
        if (op.equals("state")) { push(null, null, null, true); return; }
        if (op.equals("login")) { login(arg); return; }
        if (op.equals("logout")) { p.edit().clear().apply(); files.clear(); used = free = -1; push(null, "Nube desconectada", null, true); return; }
        if (!on()) { push(null, null, null, true); return; }
        if (op.equals("mine")) { p.edit().remove("hold").apply(); push(null, "Vale, a partir de ahora se guarda la de este móvil", null, true); return; }
        if (op.equals("backup") && p.getBoolean("hold", false)) return; // hay una copia anterior y aún no has dicho qué hacer con ella
        if (op.equals("list")) job(files.isEmpty() ? "Mirando tu nube…" : "", new Job() { public void run(Dav d) throws Exception { refresh(d); push(null, null, null, true); } });
        else if (op.equals("backup")) job(null, new Job() { public void run(Dav d) throws Exception { byte[] b = arg.getBytes("UTF-8"); d.put(DIR + COPIA, new ByteArrayInputStream(b), b.length); } });
        else if (op.equals("restore")) job("Bajando la copia…", new Job() { public void run(Dav d) throws Exception { ByteArrayOutputStream o = new ByteArrayOutputStream(); d.get(DIR + COPIA, o); p.edit().remove("hold").apply(); push(null, null, o.toString("UTF-8"), true); } });
        else if (op.equals("delete")) job("Borrando…", new Job() { public void run(Dav d) throws Exception { d.simple("DELETE", DIR + Dav.enc(arg), 200, 202, 204); refresh(d); push(null, "Borrado", null, true); } });
        else if (op.equals("open")) job("Bajando " + arg + "…", new Job() { public void run(Dav d) throws Exception { open(d, arg); push(null, null, null, true); } });
    }
    void job(final String busy, final Job j) {
        if (busy != null && !busy.isEmpty()) push(busy, null, null, false);
        ex.execute(new Runnable() { public void run() {
            try { if (on()) j.run(new Dav(p.getString("u", ""), open(p.getString("a", "")))); }
            catch (Throwable e) { if (busy != null) push(null, why(e), null, true); } // la copia automática falla en silencio y reintenta al siguiente cambio
        } });
    }
    static String why(Throwable e) {
        if (e instanceof Dav.Err) { int k = ((Dav.Err) e).code; return k == 401 || k == 403 ? "Usuario o contraseña incorrectos" : k == 404 ? "No está en tu nube" : k == 507 ? "Tu nube está llena" : "La nube ha dado error " + k; }
        if (e instanceof java.net.UnknownHostException || e instanceof java.net.SocketException || e instanceof java.net.SocketTimeoutException) return "No llego a tu nube. ¿Hay red?";
        if (e instanceof javax.net.ssl.SSLException) return "La conexión con esa nube no es segura";
        return "Ha fallado: " + e.getMessage();
    }
    void login(String arg) {
        final String url, a;
        try { JSONArray x = new JSONArray(arg); url = x.getString(0); a = Base64.encodeToString((x.getString(1) + ":" + x.getString(2)).getBytes("UTF-8"), Base64.NO_WRAP); } catch (Exception e) { return; }
        push("Conectando…", null, null, false);
        ex.execute(new Runnable() { public void run() {
            try { Dav d = new Dav(url, a); d.simple("MKCOL", DIR, 201, 405); refresh(d); p.edit().putString("u", url).putString("a", seal(a)).putBoolean("hold", copy).apply(); push(null, "Nube conectada", null, true); }
            catch (Throwable e) { push(null, why(e), null, false); }
        } });
    }
    void refresh(Dav d) throws IOException {
        List<Dav.Item> l = new ArrayList<Dav.Item>();
        boolean k = false;
        for (Dav.Item i : d.list(DIR, 1)) if (i.name.equals(COPIA)) k = true; else if (!i.dir) l.add(i);
        Collections.sort(l, new Comparator<Dav.Item>() { public int compare(Dav.Item a, Dav.Item b) { return a.name.compareToIgnoreCase(b.name); } });
        if (d.free < 0) try { d.list("", 0); } catch (IOException e) { }
        files = l; copy = k; used = d.used; free = d.free;
    }
    Set<String> names() { Set<String> s = new HashSet<String>(); s.add(COPIA); for (Dav.Item i : files) s.add(i.name); return s; }

    void push(String busy, String msg, String restore, boolean state) {
        final JSONObject o = new JSONObject();
        try {
            if (busy != null) o.put("busy", busy); if (msg != null) o.put("msg", msg); if (restore != null) o.put("restore", restore);
            if (state) { JSONArray f = new JSONArray(); for (Dav.Item i : files) f.put(new JSONObject().put("n", i.name).put("s", Math.max(0, i.size))); JSONObject s = new JSONObject().put("on", on()).put("hold", p.getBoolean("hold", false)).put("files", f); if (free >= 0) s.put("free", free).put("used", used); o.put("state", s); }
        } catch (JSONException e) { }
        final String js = "cloud(" + o.toString().replace("\u2028", " ").replace("\u2029", " ") + ")";
        ui.post(new Runnable() { public void run() { if (Main.me != null) Main.me.js(js); } });
    }

    // ---- subir
    void upload(final List<Uri> l, final boolean release) {
        job("Subiendo…", new Job() { public void run(Dav d) throws Exception {
            refresh(d); int ok = 0, kept = 0;
            for (int i = 0; i < l.size(); i++) {
                Uri u = l.get(i); String[] m = meta(u);
                String name = Dav.unique(m[0], names());
                push("Subiendo " + (i + 1) + " de " + l.size() + ": " + name, null, null, false);
                send(d, name, c.getContentResolver().openInputStream(u), Dav.num(m[1]));
                Dav.Item it = new Dav.Item(); it.name = name; files.add(it); ok++;
                if (release) { boolean del = false; try { del = DocumentsContract.deleteDocument(c.getContentResolver(), u); } catch (Exception e) { } if (!del) kept++; }
            }
            refresh(d);
            push(null, kept > 0 ? "Subido, pero Android no deja borrar " + kept + " del móvil" : release ? "Subido y espacio liberado" : ok == 1 ? "Subido" : ok + " archivos subidos", null, true);
        } });
    }
    String[] meta(Uri u) {
        String n = null, s = null;
        Cursor q = c.getContentResolver().query(u, null, null, null, null);
        if (q != null) try { if (q.moveToFirst()) { int a = q.getColumnIndex(OpenableColumns.DISPLAY_NAME), b = q.getColumnIndex(OpenableColumns.SIZE); if (a >= 0) n = q.getString(a); if (b >= 0) s = q.getString(b); } } finally { q.close(); }
        return new String[]{n == null ? "archivo" : n, s == null ? "" : s};
    }
    /** Si no se sabe el tamaño, pasa antes por un temporal. */
    void send(Dav d, String name, InputStream in, long len) throws IOException {
        if (in == null) throw new IOException("no se puede leer");
        File t = null;
        try {
            if (len <= 0) { t = File.createTempFile("sube", null, c.getCacheDir()); OutputStream o = new FileOutputStream(t); try { copy(in, o); } finally { o.close(); } in.close(); in = new FileInputStream(t); len = t.length(); }
            d.put(DIR + Dav.enc(name), in, len);
        } finally { in.close(); if (t != null) t.delete(); }
    }
    static void copy(InputStream i, OutputStream o) throws IOException { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); }

    /** Descarga del navegador directa a la nube, sin pasar por el almacenamiento. */
    void fetch(final String url, final String name, final String cookie, final String ua, final Handler.Callback done) {
        ex.execute(new Runnable() { public void run() {
            String msg;
            try {
                Dav d = new Dav(p.getString("u", ""), open(p.getString("a", ""))); refresh(d);
                HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
                h.setConnectTimeout(15000); h.setReadTimeout(60000); h.setRequestProperty("User-Agent", ua); h.setRequestProperty("Accept-Encoding", "identity");
                if (cookie != null) h.setRequestProperty("Cookie", cookie);
                if (h.getResponseCode() != 200) throw new IOException("la web responde " + h.getResponseCode());
                String n = Dav.unique(name, names());
                send(d, n, h.getInputStream(), Dav.num(String.valueOf(h.getHeaderField("Content-Length")))); refresh(d); push(null, null, null, true); msg = "En tu nube: " + n;
            } catch (Throwable e) { msg = why(e); }
            final String m = msg; ui.post(new Runnable() { public void run() { android.os.Message x = new android.os.Message(); x.obj = m; done.handleMessage(x); } });
        } });
    }

    // ---- abrir: se baja a la caché y se vacía sola
    static File cache(Context c) { File f = new File(c.getCacheDir(), "nube"); f.mkdirs(); return f; }
    static void clean(Context c) { File[] l = cache(c).listFiles(); if (l != null) for (File f : l) if (System.currentTimeMillis() - f.lastModified() > 6 * 3600000L) f.delete(); }
    void open(Dav d, String name) throws IOException {
        File f = new File(cache(c), Dav.unique(name, new HashSet<String>()));
        OutputStream o = new FileOutputStream(f);
        try { d.get(DIR + Dav.enc(name), o); } catch (IOException e) { f.delete(); throw e; } finally { o.close(); }
        Uri u = new Uri.Builder().scheme("content").authority(c.getPackageName() + ".nube").appendPath(f.getName()).build();
        Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, Files.mime(f.getName())).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        try { c.startActivity(i); } catch (ActivityNotFoundException e) { throw new IOException("no tienes app para abrir esto"); }
    }

    // ---- la contraseña se guarda cifrada con una clave que no sale del móvil (Android 6+)
    static SecretKey key() throws Exception {
        KeyStore k = KeyStore.getInstance("AndroidKeyStore"); k.load(null);
        if (k.containsAlias("nube")) return (SecretKey) k.getKey("nube", null);
        KeyGenerator g = KeyGenerator.getInstance("AES", "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder("nube", KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setBlockModes("GCM").setEncryptionPaddings("NoPadding").build());
        return g.generateKey();
    }
    static String seal(String s) throws Exception {
        if (Build.VERSION.SDK_INT < 23) return s;
        Cipher x = Cipher.getInstance("AES/GCM/NoPadding"); x.init(Cipher.ENCRYPT_MODE, key());
        return "k:" + Base64.encodeToString(x.getIV(), Base64.NO_WRAP) + ":" + Base64.encodeToString(x.doFinal(s.getBytes("UTF-8")), Base64.NO_WRAP);
    }
    static String open(String s) throws Exception {
        if (!s.startsWith("k:")) return s;
        String[] a = s.split(":"); Cipher x = Cipher.getInstance("AES/GCM/NoPadding");
        x.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(a[1], 0)));
        return new String(x.doFinal(Base64.decode(a[2], 0)), "UTF-8");
    }

    /** Presta a otras apps el archivo que acabas de abrir, y solo ese. */
    public static class Files extends ContentProvider {
        static String mime(String n) { int d = n.lastIndexOf('.'); String m = d < 0 ? null : MimeTypeMap.getSingleton().getMimeTypeFromExtension(n.substring(d + 1).toLowerCase(Locale.US)); return m == null ? "application/octet-stream" : m; }
        File file(Uri u) throws FileNotFoundException { String n = u.getLastPathSegment(); if (n == null || n.contains("/") || n.startsWith("..")) throw new FileNotFoundException(); return new File(cache(getContext()), n); }
        @Override public boolean onCreate() { return true; }
        @Override public String getType(Uri u) { return mime(String.valueOf(u.getLastPathSegment())); }
        @Override public android.os.ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException { if (!"r".equals(m)) throw new FileNotFoundException(); return android.os.ParcelFileDescriptor.open(file(u), android.os.ParcelFileDescriptor.MODE_READ_ONLY); }
        @Override public Cursor query(Uri u, String[] pr, String s, String[] a, String o) { android.database.MatrixCursor r = new android.database.MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}); try { File f = file(u); r.addRow(new Object[]{f.getName(), f.length()}); } catch (FileNotFoundException e) { } return r; }
        @Override public Uri insert(Uri u, ContentValues v) { return null; }
        @Override public int delete(Uri u, String s, String[] a) { return 0; }
        @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
    }
}
