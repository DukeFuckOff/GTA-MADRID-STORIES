package com.armpal.palos;

import android.content.*;
import android.database.Cursor;
import android.database.sqlite.*;
import android.os.Handler;
import android.os.Looper;
import java.net.URLEncoder;
import java.text.Normalizer;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.*;

/** Brújula, el buscador: pregunta a la vez a tu rastro (en el móvil), a la Wikipedia y a un índice abierto. El orden lo pone brujula.js. */
class Busca extends SQLiteOpenHelper {
    static String WIKI = "https://es.wikipedia.org/w/api.php", ABIERTO = "https://api.mwmbl.org/api/v1/search/";
    static final int MAX = 6000;
    static Busca me;
    static synchronized Busca get(Context c) { if (me == null) me = new Busca(c.getApplicationContext()); return me; }
    final Handler ui = new Handler(Looper.getMainLooper()); final ExecutorService red = Executors.newFixedThreadPool(2), disco = Executors.newSingleThreadExecutor(); final SharedPreferences p;

    Busca(Context c) { super(c, "rastro.db", null, 1); p = c.getSharedPreferences("rumbo", 0); }
    @Override public void onCreate(SQLiteDatabase d) { d.execSQL("CREATE TABLE p(u TEXT PRIMARY KEY, t TEXT, d TEXT, n TEXT, v INTEGER, f INTEGER)"); }
    @Override public void onUpgrade(SQLiteDatabase d, int a, int b) { }

    interface Fuente { JSONArray dame() throws Exception; }
    void cmd(final String q, final Ia.Sale s) {
        lanza(disco, "rastro", q, s, new Fuente() { public JSONArray dame() throws Exception { return rastro(q); } });
        lanza(red, "wiki", q, s, new Fuente() { public JSONArray dame() throws Exception { return wiki(q); } });
        lanza(red, "abierto", q, s, new Fuente() { public JSONArray dame() throws Exception { return abierto(q); } });
    }
    void lanza(ExecutorService e, final String src, final String q, final Ia.Sale s, final Fuente f) {
        e.execute(new Runnable() { public void run() {
            final JSONObject o = new JSONObject();
            try { o.put("q", q).put("src", src); try { o.put("r", f.dame()); } catch (Exception x) { o.put("err", Red.sinRed(x) ? "sin red" : "no contesta"); } } catch (JSONException x) { }
            ui.post(new Runnable() { public void run() { s.js(Red.js("hallado", o)); } });
        } });
    }
    static String e(String s) throws Exception { return URLEncoder.encode(s, "UTF-8"); }
    static JSONObject fila(String t, String u, String d) throws JSONException { return new JSONObject().put("t", corta(t, 160)).put("u", u).put("d", corta(d, 320)); }
    static String corta(String s, int n) { s = s == null ? "" : s.replaceAll("\\s+", " ").trim(); return s.length() > n ? s.substring(0, n).replaceAll("\\s\\S*$", "") + "…" : s; }

    static JSONArray wiki(String q) throws Exception {
        Red r = Red.pide(WIKI + "?action=query&format=json&formatversion=2&generator=search&gsrlimit=6&gsrsearch=" + e(q) + "&prop=extracts%7Cinfo&inprop=url&exintro=1&explaintext=1&exsentences=2&exlimit=6", null, null, 9000, 1 << 20); if (r.code != 200) throw new Exception("" + r.code);
        JSONObject c = new JSONObject(r.body).optJSONObject("query"); JSONArray a = c == null ? null : c.optJSONArray("pages"); List<JSONObject> l = new ArrayList<JSONObject>();
        for (int i = 0; a != null && i < a.length(); i++) l.add(a.getJSONObject(i));
        Collections.sort(l, new Comparator<JSONObject>() { public int compare(JSONObject x, JSONObject y) { return x.optInt("index") - y.optInt("index"); } });
        JSONArray o = new JSONArray(); for (JSONObject x : l) if (Nav.web(x.optString("fullurl"))) o.put(fila(x.optString("title"), x.optString("fullurl"), x.optString("extract"))); return o;
    }
    static String trozos(Object v) { if (!(v instanceof JSONArray)) return v == null || v == JSONObject.NULL ? "" : v.toString(); StringBuilder s = new StringBuilder(); JSONArray a = (JSONArray) v; for (int i = 0; i < a.length(); i++) { JSONObject x = a.optJSONObject(i); s.append(x == null ? a.optString(i) : x.optString("value")); } return s.toString(); }
    static JSONArray abierto(String q) throws Exception {
        Red r = Red.pide(ABIERTO + "?s=" + e(q), null, null, 9000, 1 << 20); if (r.code != 200) r = Red.pide(ABIERTO.replace("/v1/", "/v2/") + "?q=" + e(q), null, null, 9000, 1 << 20); if (r.code != 200) throw new Exception("" + r.code);
        Object v = new JSONTokener(r.body).nextValue(); JSONArray a = v instanceof JSONArray ? (JSONArray) v : ((JSONObject) v).optJSONArray("results"), o = new JSONArray();
        for (int i = 0; a != null && i < a.length() && o.length() < 60; i++) { JSONObject x = a.getJSONObject(i); if (Nav.web(x.optString("url"))) o.put(fila(trozos(x.opt("title")), x.optString("url"), trozos(x.has("extract") ? x.opt("extract") : x.opt("content")))); }
        return o;
    }

    // ---- tu rastro: las páginas que abres y los titulares que enlazan. No sale del móvil.
    static String llano(String s) { return Normalizer.normalize(s.toLowerCase(Locale.ROOT), Normalizer.Form.NFD).replaceAll("\\p{M}+", "").replaceAll("[^a-z0-9]+", " ").trim(); }
    boolean memo() { return p.getBoolean("memo", true); }
    void memo(boolean on) { p.edit().putBoolean("memo", on).apply(); if (!on) olvida(); }
    static String limpia(String u) { int i = u.indexOf('#'); return i < 0 ? u : u.substring(0, i); }
    void aprende(final String u, final JSONObject o) {
        if (!memo() || !u.startsWith("https://") || u.length() > 500) return;
        disco.execute(new Runnable() { public void run() { try { guarda(u, o); } catch (RuntimeException e) { } } });
    }
    void guarda(String u, JSONObject o) {
        SQLiteDatabase b = getWritableDatabase(); long f = System.currentTimeMillis(); String host = android.net.Uri.parse(u).getHost(); if (host == null) return;
        b.beginTransaction();
        try {
            pon(b, limpia(u), o.optString("t"), o.optString("d"), host, 1, f); JSONArray l = o.optJSONArray("l");
            // una web solo puede hablar de sí misma: los enlaces a otras no se apuntan
            for (int i = 0; l != null && i < l.length() && i < 60; i++) { JSONArray x = l.optJSONArray(i); if (x == null) continue; String v = limpia(x.optString(0)); if (v.startsWith("https://") && v.length() < 500 && host.equals(android.net.Uri.parse(v).getHost())) pon(b, v, x.optString(1), "", host, 0, f); }
            b.execSQL("DELETE FROM p WHERE u IN (SELECT u FROM p ORDER BY v>0 DESC, f DESC LIMIT -1 OFFSET " + MAX + ")"); b.setTransactionSuccessful();
        } finally { b.endTransaction(); }
    }
    static void pon(SQLiteDatabase b, String u, String t, String d, String host, int v, long f) {
        t = corta(t, 160); if (t.isEmpty()) return; int va = 0; Cursor c = b.rawQuery("SELECT v FROM p WHERE u=?", new String[]{u}); try { if (c.moveToFirst()) va = c.getInt(0); } finally { c.close(); }
        if (v == 0 && va > 0) return; // un titular no pisa una página que sí has abierto
        ContentValues x = new ContentValues(); x.put("u", u); x.put("t", t); x.put("d", corta(d, 320)); x.put("n", " " + llano(t + " " + d + " " + host)); x.put("v", va + v); x.put("f", f); b.insertWithOnConflict("p", null, x, SQLiteDatabase.CONFLICT_REPLACE);
    }
    JSONArray rastro(String q) throws JSONException {
        JSONArray o = new JSONArray(); String z = llano(q); if (z.isEmpty()) return o; List<String> a = new ArrayList<String>(); StringBuilder w = new StringBuilder();
        for (String t : z.split(" ")) if (t.length() > 2 && a.size() < 6) { w.append(w.length() > 0 ? " AND " : "").append("n LIKE ?"); a.add("% " + t + "%"); } if (a.isEmpty()) return o;
        Cursor c = getReadableDatabase().rawQuery("SELECT t,u,d,v FROM p WHERE " + w + " ORDER BY v DESC, f DESC LIMIT 12", a.toArray(new String[0]));
        try { while (c.moveToNext()) o.put(fila(c.getString(0), c.getString(1), c.getString(2)).put("v", c.getInt(3))); } finally { c.close(); } return o;
    }
    void olvida() { disco.execute(new Runnable() { public void run() { try { getWritableDatabase().delete("p", null, null); } catch (RuntimeException e) { } } }); }
}
