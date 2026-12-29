package com.armpal.palos;

import android.Manifest;
import android.content.*;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.CalendarContract;
import android.provider.ContactsContract.CommonDataKinds.Phone;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import java.io.*;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/** Lo que piden las apps de la casa: fotos, música, archivos, calendario y contactos. Todo se queda en el móvil. */
class Casa {
    static final ExecutorService ex = Executors.newSingleThreadExecutor();

    static boolean tiene(Context c, String p) { return Build.VERSION.SDK_INT < 23 || c.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
    static String[] permisos(String k) {
        if (k.equals("fich")) return new String[]{Manifest.permission.READ_EXTERNAL_STORAGE, Manifest.permission.WRITE_EXTERNAL_STORAGE};
        if (k.equals("cont")) return new String[]{Manifest.permission.READ_CONTACTS, Manifest.permission.CALL_PHONE};
        if (k.equals("cal")) return new String[]{Manifest.permission.READ_CALENDAR};
        return null;
    }
    static boolean puede(Context c, String k) { return tiene(c, permisos(k)[0]); }
    static void manda(String op, JSONObject o) { Main.manda("casa('" + op + "'," + o.toString().replace("\u2028", " ").replace("\u2029", " ") + ")"); }
    static void dice(String op, String t) { try { manda(op, new JSONObject().put("msg", t)); } catch (Exception e) { } }

    static void cmd(final Context c, final String op, final String a) {
        ex.execute(new Runnable() { @Override public void run() {
            try { new Casa(c.getApplicationContext()).haz(op, a); } catch (Throwable e) { android.util.Log.e("PalOS", op, e); dice(op.equals("dir") ? "nada" : op, "No he podido"); }
        } });
    }
    final Context c; final ContentResolver cr;
    Casa(Context c) { this.c = c; cr = c.getContentResolver(); }

    boolean falta(String op, String k) throws Exception { if (puede(c, k)) return false; manda(op, new JSONObject().put("perm", false).put("l", new JSONArray())); return true; }

    void haz(String op, String a) throws Exception {
        if (op.equals("musica")) { if (!falta(op, "fich")) manda(op, new JSONObject().put("l", musica())); }
        else if (op.equals("fotos")) { if (!falta(op, "fich")) manda(op, new JSONObject().put("l", fotos())); }
        else if (op.equals("mini") || op.equals("foto")) { int co = a.indexOf(','); long id = Long.parseLong(co < 0 ? a : a.substring(0, co)); Bitmap b = op.equals("mini") ? mini(id, co < 0 ? 260 : 640) : grande(id, 1600); if (b != null) manda(op, new JSONObject().put("id", id).put("u", jpg(b, op.equals("mini") ? 72 : 85))); else if (op.equals("mini")) manda(op, new JSONObject().put("id", id).put("u", "")); }
        else if (op.equals("fborra")) { int n = cr.delete(uri(Long.parseLong(a)), null, null); dice("nada", n > 0 ? "Borrada" : "Android no deja borrarla"); haz("fotos", ""); }
        else if (op.equals("fcomp") || op.equals("abrev")) { long id = Long.parseLong(a); Uri u = uri(id); if (op.equals("abrev")) ve(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "video/*")); else comparte(u, id < 0 ? "video/*" : "image/*"); }
        else if (op.equals("guarda")) { if (falta("nada", "fich")) { dice("nada", "Falta el permiso de archivos"); return; } guarda(a); haz("fotos", ""); }
        else if (op.equals("dir")) { if (!falta(op, "fich")) dir(a); }
        else if (op.equals("abre") || op.equals("comparte") || op.equals("nube")) {
            final File f = ruta(a); if (!f.isFile()) throw new IOException(); final Uri u = Presta.de(c, f); String m = Cloud.Files.mime(f.getName());
            if (op.equals("abre")) { if (!ve(new Intent(Intent.ACTION_VIEW).setDataAndType(u, m).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))) dice("nada", "No tienes app para abrir esto"); }
            else if (op.equals("comparte")) comparte(u, m);
            else new android.os.Handler(android.os.Looper.getMainLooper()).post(new Runnable() { @Override public void run() { Cloud.get(c).upload(new ArrayList<Uri>(Collections.singletonList(u)), false); } });
        }
        else if (op.equals("aborra")) { File f = ruta(a); if (f.equals(raiz())) throw new IOException(); String[] l = f.list(); if (f.isDirectory() && l != null && l.length > 0) { dice("nada", "La carpeta no está vacía"); return; } boolean ok = f.delete(); mira(f); dice("nada", ok ? "Borrado" : "Android no deja borrarlo"); dir(padre(a)); }
        else if (op.equals("nombre") || op.equals("carpeta")) {
            JSONArray j = new JSONArray(a); String p = j.getString(0), n = j.getString(1); if (n.isEmpty() || n.contains("/") || n.startsWith(".")) throw new IOException();
            if (op.equals("carpeta")) { File f = new File(ruta(p), n); dice("nada", f.mkdir() ? "Carpeta creada" : "No se puede crear aquí"); dir(p); return; }
            File f = ruta(p), g = new File(f.getParentFile(), n); if (f.equals(raiz())) throw new IOException(); if (g.exists()) dice("nada", "Ya hay algo con ese nombre"); else { boolean ok = f.renameTo(g); mira(f); mira(g); dice("nada", ok ? "Listo" : "Android no deja cambiarlo"); } dir(padre(p));
        }
        else if (op.equals("cal")) { if (!falta(op, "cal")) manda(op, new JSONObject().put("l", cal(a))); }
        else if (op.equals("cont")) { if (!falta(op, "cont")) manda(op, new JSONObject().put("l", cont())); }
    }

    // ---- música y fotos. Los vídeos llevan el número en negativo
    JSONArray musica() throws Exception {
        JSONArray l = new JSONArray(); Cursor q = cr.query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, new String[]{"_id", "title", "artist", "duration"}, "is_music != 0 AND duration > 20000", null, "title COLLATE NOCASE");
        if (q != null) try { while (q.moveToNext() && l.length() < 3000) { String a = q.getString(2); l.put(new JSONObject().put("id", q.getLong(0)).put("t", String.valueOf(q.getString(1))).put("a", a == null || a.equals("<unknown>") ? "" : a).put("d", q.getLong(3))); } } finally { q.close(); }
        return l;
    }
    JSONArray fotos() throws Exception {
        final List<JSONObject> l = new ArrayList<JSONObject>();
        for (int v = 0; v < 2; v++) {
            Cursor q = cr.query(v == 0 ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Video.Media.EXTERNAL_CONTENT_URI, new String[]{"_id", "date_modified"}, null, null, "date_modified DESC");
            if (q != null) try { for (int n = 0; q.moveToNext() && n < 600; n++) { JSONObject o = new JSONObject().put("id", v == 0 ? q.getLong(0) : -q.getLong(0)).put("f", q.getLong(1) * 1000); if (v == 1) o.put("v", 1); l.add(o); } } finally { q.close(); }
        }
        Collections.sort(l, new Comparator<JSONObject>() { @Override public int compare(JSONObject a, JSONObject b) { long x = a.optLong("f"), y = b.optLong("f"); return x < y ? 1 : x > y ? -1 : 0; } });
        JSONArray o = new JSONArray(); for (int i = 0; i < l.size() && i < 800; i++) o.put(l.get(i)); return o;
    }
    static Uri uri(long id) { return ContentUris.withAppendedId(id < 0 ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI, Math.abs(id)); }
    @SuppressWarnings("deprecation") Bitmap mini(long id, int px) {
        Bitmap b = id < 0 ? MediaStore.Video.Thumbnails.getThumbnail(cr, -id, MediaStore.Video.Thumbnails.MINI_KIND, null) : grande(id, px); if (b == null) return null;
        float k = (float) px / Math.max(b.getWidth(), b.getHeight()); return k >= 1 ? b : Bitmap.createScaledBitmap(b, Math.max(1, Math.round(b.getWidth() * k)), Math.max(1, Math.round(b.getHeight() * k)), true);
    }
    Bitmap grande(long id, int max) {
        try {
            BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; InputStream i = cr.openInputStream(uri(id)); try { BitmapFactory.decodeStream(i, null, o); } finally { i.close(); }
            int s = 1; while (Math.max(o.outWidth, o.outHeight) / (s * 2) >= max) s *= 2; o.inJustDecodeBounds = false; o.inSampleSize = s; if (max < 400) o.inPreferredConfig = Bitmap.Config.RGB_565;
            i = cr.openInputStream(uri(id)); Bitmap b; try { b = BitmapFactory.decodeStream(i, null, o); } finally { i.close(); } if (b == null) return null;
            int g = 0; Cursor q = cr.query(uri(id), new String[]{"orientation"}, null, null, null); if (q != null) try { if (q.moveToFirst()) g = q.getInt(0); } finally { q.close(); }
            float k = Math.min(1f, (float) max / Math.max(b.getWidth(), b.getHeight())); if (g == 0 && k == 1f) return b; Matrix m = new Matrix(); m.postScale(k, k); m.postRotate(g); return Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
        } catch (Exception e) { return null; } catch (OutOfMemoryError e) { return null; }
    }
    static String jpg(Bitmap b, int q) { ByteArrayOutputStream o = new ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.JPEG, q, o); return "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP); }
    /** Solo acepta las imágenes que hace nuestro editor. */
    void guarda(String u) throws IOException {
        String cab = "data:image/jpeg;base64,"; if (!u.startsWith(cab)) throw new IOException(); byte[] b = Base64.decode(u.substring(cab.length()), 0);
        File f = nueva(Environment.DIRECTORY_PICTURES, "PalOS"); OutputStream o = new FileOutputStream(f); try { o.write(b); } finally { o.close(); } mira(f);
    }
    static File nueva(String donde, String n) throws IOException { File d = new File(Environment.getExternalStoragePublicDirectory(donde), "PalOS"); if (!d.isDirectory() && !d.mkdirs()) throw new IOException(); return new File(d, n + "_" + new SimpleDateFormat("yyyyMMdd_HHmmss_SSS", Locale.US).format(new Date()) + ".jpg"); }
    void mira(File f) { android.media.MediaScannerConnection.scanFile(c, new String[]{f.getPath()}, null, null); }

    // ---- archivos: nunca fuera del almacenamiento compartido
    static File raiz() throws IOException { return Environment.getExternalStorageDirectory().getCanonicalFile(); }
    static File ruta(String p) throws IOException { File r = raiz(), f = new File(r, p).getCanonicalFile(); if (!f.equals(r) && !f.getPath().startsWith(r.getPath() + File.separator)) throw new IOException("fuera"); return f; }
    static String padre(String p) { int i = p.lastIndexOf('/'); return i < 0 ? "" : p.substring(0, i); }
    void dir(String p) throws Exception {
        File[] l = ruta(p).listFiles(); JSONArray o = new JSONArray(); if (l == null) l = new File[0];
        Arrays.sort(l, new Comparator<File>() { @Override public int compare(File a, File b) { boolean x = a.isDirectory(), y = b.isDirectory(); return x != y ? x ? -1 : 1 : a.getName().compareToIgnoreCase(b.getName()); } });
        for (File f : l) { if (f.isHidden() || o.length() >= 500) continue; JSONObject j = new JSONObject().put("n", f.getName()); if (f.isDirectory()) j.put("d", 1); else { String m = Cloud.Files.mime(f.getName()); j.put("s", f.length()).put("t", m.startsWith("image/") ? "img" : m.startsWith("audio/") ? "aud" : m.startsWith("video/") ? "vid" : m.endsWith("/pdf") ? "pdf" : m.contains("zip") ? "zip" : ""); } o.put(j); }
        manda("dir", new JSONObject().put("p", p).put("l", o));
    }

    // ---- calendario y contactos: solo se leen
    JSONArray cal(String m) throws Exception {
        JSONArray l = new JSONArray(); String[] x = m.split("-"); Calendar a = Calendar.getInstance(); a.clear(); a.set(Integer.parseInt(x[0]), Integer.parseInt(x[1]) - 1, 1); long ini = a.getTimeInMillis(); a.add(Calendar.MONTH, 1); long fin = a.getTimeInMillis();
        SimpleDateFormat d = new SimpleDateFormat("yyyy-MM-dd", Locale.US), du = new SimpleDateFormat("yyyy-MM-dd", Locale.US), h = new SimpleDateFormat("HH:mm", Locale.US); du.setTimeZone(TimeZone.getTimeZone("UTC"));
        Cursor q = CalendarContract.Instances.query(cr, new String[]{CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN, CalendarContract.Instances.ALL_DAY}, ini, fin);
        if (q != null) try { while (q.moveToNext() && l.length() < 400) { Date t = new Date(q.getLong(1)); boolean todo = q.getInt(2) != 0; String n = q.getString(0); l.put(new JSONObject().put("t", n == null ? "Sin título" : n).put("d", (todo ? du : d).format(t)).put("h", todo ? "" : h.format(t)).put("c", 1)); } } finally { q.close(); }
        return l;
    }
    JSONArray cont() throws Exception {
        JSONArray l = new JSONArray(); Set<String> ya = new HashSet<String>(); Cursor q = cr.query(Phone.CONTENT_URI, new String[]{Phone.DISPLAY_NAME, Phone.NUMBER}, null, null, Phone.DISPLAY_NAME + " COLLATE LOCALIZED");
        if (q != null) try { while (q.moveToNext() && l.length() < 3000) { String n = q.getString(0), t = q.getString(1); if (t == null || !ya.add(n + "|" + t.replaceAll("[^0-9+]", ""))) continue; l.put(new JSONObject().put("n", n == null ? t : n).put("t", t)); } } finally { q.close(); }
        return l;
    }

    boolean ve(Intent i) { try { c.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (RuntimeException e) { return false; } }
    void comparte(Uri u, String m) { Intent s = new Intent(Intent.ACTION_SEND).setType(m).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); s.setClipData(ClipData.newRawUri("", u)); ve(Intent.createChooser(s, "Compartir").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); }

    /** Presta a otra app el archivo que has elegido, y solo ese: la dirección lleva un número al azar, no la ruta. */
    public static class Presta extends ContentProvider {
        static final Map<String, File> L = new LinkedHashMap<String, File>();
        static Uri de(Context c, File f) { String k = UUID.randomUUID().toString(); synchronized (L) { L.put(k, f); if (L.size() > 30) L.remove(L.keySet().iterator().next()); } return new Uri.Builder().scheme("content").authority(c.getPackageName() + ".presta").appendPath(k).appendPath(f.getName()).build(); }
        static File file(Uri u) throws FileNotFoundException { List<String> s = u.getPathSegments(); File f; synchronized (L) { f = s.size() == 2 ? L.get(s.get(0)) : null; } if (f == null) throw new FileNotFoundException(); return f; }
        @Override public boolean onCreate() { return true; }
        @Override public String getType(Uri u) { return Cloud.Files.mime(String.valueOf(u.getLastPathSegment())); }
        @Override public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException { if (!"r".equals(m)) throw new FileNotFoundException(); return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.MODE_READ_ONLY); }
        @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { android.database.MatrixCursor r = new android.database.MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}); try { File f = file(u); r.addRow(new Object[]{f.getName(), f.length()}); } catch (FileNotFoundException e) { } return r; }
        @Override public Uri insert(Uri u, ContentValues v) { return null; }
        @Override public int delete(Uri u, String s, String[] a) { return 0; }
        @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
    }
}
