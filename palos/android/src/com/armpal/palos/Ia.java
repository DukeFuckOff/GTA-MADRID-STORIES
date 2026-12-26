package com.armpal.palos;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.*;
import org.json.*;

/** El cerebro de Pal: Gemini con la clave de quien lleva el móvil. La clave se guarda cifrada, no vuelve nunca a la interfaz y no entra en la copia de la nube. */
class Ia {
    static String BASE = "https://generativelanguage.googleapis.com/v1beta/";
    static final Pattern VALE = Pattern.compile("models/gemini-(?:(\\d+(?:\\.\\d+)?)-)?flash(-lite)?(-latest)?");
    static Ia me;
    static synchronized Ia get(Context c) { if (me == null) me = new Ia(c.getApplicationContext()); return me; }
    interface Sale { void js(String codigo); }

    final SharedPreferences p; final Handler ui = new Handler(Looper.getMainLooper()); final ExecutorService ex = Executors.newSingleThreadExecutor();
    final Map<String, Long> cansado = new HashMap<String, Long>(); // modelos que han agotado su cupo

    Ia(Context c) { p = c.getSharedPreferences("ia", 0); }
    boolean on() { return p.contains("k"); }

    void cmd(final String op, final String arg, final Sale s) {
        if (op.equals("off")) p.edit().clear().apply();
        if (op.equals("state") || op.equals("off")) { di(s, estado(null)); return; }
        ex.execute(new Runnable() { public void run() {
            JSONObject o = new JSONObject();
            try {
                if (op.equals("key")) o = clave(arg.trim());
                else if (op.equals("ask")) { JSONObject a = new JSONObject(arg); o.put("id", a.opt("id")); try { o.put("text", pregunta(a)); } catch (Exception e) { o.put("err", porque(e)); } }
            } catch (Exception e) { try { o = estado(porque(e)); } catch (Exception x) { } }
            di(s, o);
        } });
    }
    void di(final Sale s, final JSONObject o) { ui.post(new Runnable() { public void run() { s.js(Red.js("ia", o)); } }); }
    JSONObject estado(String msg) { try { JSONObject o = new JSONObject().put("on", on()); if (msg != null) o.put("msg", msg); return o; } catch (JSONException e) { return new JSONObject(); } }

    static class Fallo extends Exception { final int code; Fallo(int c, String m) { super(m); code = c; } }
    static String porque(Throwable e) {
        if (Red.sinRed(e)) return "No llego a Google. ¿Hay red?";
        if (e instanceof Fallo) return e.getMessage();
        return "Algo ha fallado al pensar. Prueba otra vez";
    }
    static Fallo fallo(Red r) {
        String m = r.body.contains("API_KEY_INVALID") || r.code == 401 ? "Google dice que esa clave no vale" : r.code == 429 ? "Se ha gastado el cupo gratis de Google. Vuelve en un rato" : r.body.contains("FAILED_PRECONDITION") || r.body.contains("location is not supported") ? "Google no da la versión gratis en tu país con esta clave" : r.code == 403 ? "Esa clave no tiene permiso para usar Gemini" : r.code >= 500 ? "Google está saturado. Prueba en un momento" : "Google ha dado el error " + r.code;
        return new Fallo(r.code, m);
    }

    /** Prueba la clave pidiendo la lista de modelos: así no hay ningún nombre fijo que caduque. */
    JSONObject clave(String k) throws Exception {
        if (!k.matches("[A-Za-z0-9_.\\-]{20,200}")) return estado("Eso no parece una clave de Google");
        List<String> l = modelos(k); if (l.isEmpty()) return estado("Esa clave no tiene ningún modelo que pueda usar");
        p.edit().putString("k", Cloud.seal(k)).putString("m", new JSONArray(l).toString()).apply(); cansado.clear(); return estado("Pal ya piensa");
    }
    static List<String> modelos(String k) throws Exception {
        Red r = Red.pide(BASE + "models?pageSize=1000", k, null, 15000, 2 << 20); if (r.code != 200) throw fallo(r);
        List<String> l = new ArrayList<String>(); JSONArray a = new JSONObject(r.body).optJSONArray("models");
        for (int i = 0; a != null && i < a.length(); i++) { String n = a.getJSONObject(i).optString("name"); if (VALE.matcher(n).matches() && a.getJSONObject(i).optString("supportedGenerationMethods").contains("generateContent")) l.add(n); }
        return ordena(l);
    }
    /** Primero los alias «latest», luego de más nuevo a más viejo; el ligero, detrás del normal. */
    static List<String> ordena(List<String> l) {
        Collections.sort(l, new Comparator<String>() { public int compare(String a, String b) { return Double.compare(nota(b), nota(a)); } });
        return l.size() > 6 ? new ArrayList<String>(l.subList(0, 6)) : l;
    }
    static double nota(String n) { Matcher m = VALE.matcher(n); if (!m.matches()) return -1; return (m.group(3) != null ? 1000 : m.group(1) == null ? 0 : Double.parseDouble(m.group(1)) * 10) - (m.group(2) != null ? 1 : 0); }

    String pregunta(JSONObject a) throws Exception {
        if (!on()) throw new Fallo(0, "Falta la clave de Google");
        String k; try { k = Cloud.open(p.getString("k", "")); } catch (Exception e) { p.edit().clear().apply(); throw new Fallo(0, "He perdido la clave. Ponla otra vez"); }
        JSONArray c = new JSONArray(), t = a.getJSONArray("turns");
        for (int i = 0; i < t.length(); i++) c.put(new JSONObject().put("role", "pal".equals(t.getJSONObject(i).getString("r")) ? "model" : "user").put("parts", new JSONArray().put(new JSONObject().put("text", t.getJSONObject(i).getString("t")))));
        String q = new JSONObject().put("contents", c).put("systemInstruction", new JSONObject().put("parts", new JSONArray().put(new JSONObject().put("text", a.getString("sys"))))).put("generationConfig", new JSONObject().put("maxOutputTokens", 4096)).toString();
        Fallo f = null; int van = 0;
        for (int vuelta = 0; vuelta < 2; vuelta++) {
            JSONArray l = new JSONArray(p.getString("m", "[]")); boolean viejos = false;
            for (int i = 0; i < l.length() && van < 6; i++) {
                String m = l.getString(i); Long z = cansado.get(m); if (z != null && z > System.currentTimeMillis()) { if (f == null) f = new Fallo(429, "Se ha gastado el cupo gratis de Google. Vuelve en un rato"); continue; }
                van++; Red r = Red.pide(BASE + m + ":generateContent", k, q, 45000, 2 << 20);
                if (r.code == 200) return texto(new JSONObject(r.body));
                f = fallo(r);
                if (r.code == 429) cansado.put(m, System.currentTimeMillis() + 30 * 60000L); else if (r.code == 404) viejos = true; else if (r.code < 500) throw f;
            }
            if (!viejos || vuelta > 0) break;
            p.edit().putString("m", new JSONArray(modelos(k)).toString()).apply(); // Google los retira: se pide la lista otra vez
        }
        throw f == null ? new Fallo(0, "Ningún modelo ha contestado") : f;
    }
    static String texto(JSONObject o) throws Exception {
        JSONArray c = o.optJSONArray("candidates"); JSONObject x = c == null || c.length() == 0 ? null : c.getJSONObject(0).optJSONObject("content"); JSONArray q = x == null ? null : x.optJSONArray("parts"); StringBuilder s = new StringBuilder();
        for (int i = 0; q != null && i < q.length(); i++) if (!q.getJSONObject(i).optBoolean("thought")) s.append(q.getJSONObject(i).optString("text"));
        if (s.toString().trim().isEmpty()) throw new Fallo(0, o.has("promptFeedback") ? "De eso no puedo hablar" : "Me he quedado en blanco. Prueba otra vez");
        return s.toString().trim();
    }
}
