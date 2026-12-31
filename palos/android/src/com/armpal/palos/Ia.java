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

/** El cerebro de Pal: la IA que elija quien lleva el móvil, con su propia clave. Cada clave se guarda cifrada, no vuelve nunca a la interfaz, solo se manda a su servicio y no entra en la copia de la nube. */
class Ia {
    /** Un servicio de IA. tipo: g = Gemini, a = Anthropic, o = el formato de OpenAI, que hablan todos los demás. */
    static class Casa {
        final String id, n, tipo; String base;
        Casa(String i, String n, String t, String b) { id = i; this.n = n; tipo = t; base = b; }
        /** Las claves de Google se guardaron sin apellido antes de haber más de una. */
        String c(String k) { return id.equals("google") ? k : k + "_" + id; }
        String[] cab(String k) {
            if (tipo.equals("g")) return new String[] { "x-goog-api-key", k };
            if (tipo.equals("a")) return new String[] { "x-api-key", k, "anthropic-version", "2026-10-21" };
            return k.isEmpty() ? null : new String[] { "Authorization", "Bearer " + k };
        }
    }
    static final Casa[] CASAS = {
        new Casa("google", "Google", "g", "https://generativelanguage.googleapis.com/v1beta/"), new Casa("groq", "Groq", "o", "https://api.groq.com/openai/v1/"),
        new Casa("router", "OpenRouter", "o", "https://openrouter.ai/api/v1/"), new Casa("mistral", "Mistral", "o", "https://api.mistral.ai/v1/"),
        new Casa("openai", "OpenAI", "o", "https://api.openai.com/v1/"), new Casa("claude", "Anthropic", "a", "https://api.anthropic.com/v1/"),
        new Casa("deep", "DeepSeek", "o", "https://api.deepseek.com/"), new Casa("otra", "Tu IA", "o", "") };
    static final Pattern GEM = Pattern.compile("models/gemini-(?:(\\d+(?:\\.\\d+)?)-)?flash(-lite)?(-latest)?"), GPT = Pattern.compile("gpt-(\\d+(?:\\.\\d+)?)o?(-mini|-nano)?"), TAM = Pattern.compile("(\\d+)b\\b"), DIR = Pattern.compile("https://[A-Za-z0-9.\\-]+(:\\d{1,5})?(/[A-Za-z0-9._~\\-/]*)?");
    /** Lo que no sirve para charlar: voz, imagen, buscar por significado, filtros. */
    static final Pattern NO = Pattern.compile("(?i)embed|whisper|tts|audio|realtime|image|transcri|moderation|guard|ocr|dall-e|sora|rerank|instruct-0914|davinci|babbage|orpheus|voxtral|codex|computer-use|deep-research|search-");
    static Ia me;
    static synchronized Ia get(Context c) { if (me == null) me = new Ia(c.getApplicationContext()); return me; }
    interface Sale { void js(String codigo); }

    final SharedPreferences p; final Handler ui = new Handler(Looper.getMainLooper()); final ExecutorService ex = Executors.newSingleThreadExecutor();
    final Map<String, Long> cansado = new HashMap<String, Long>(); // modelos que han agotado su cupo

    Ia(Context c) { p = c.getSharedPreferences("ia", 0); }
    Casa casa() { Casa z = casa(p.getString("q", "google")); return z == null ? CASAS[0] : z; }
    Casa casa(String id) { for (Casa z : CASAS) if (z.id.equals(id)) { if (id.equals("otra")) { Casa y = new Casa(z.id, z.n, z.tipo, p.getString("u", "")); return y; } return z; } return null; }
    boolean on(Casa z) { return p.contains(z.c("k")); }

    void cmd(final String op, final String arg, final Sale s) {
        if (op.equals("off")) { Casa z = casa(); SharedPreferences.Editor e = p.edit(); for (String k : new String[] { "k", "m", "l", "e" }) e.remove(z.c(k)); if (z.id.equals("otra")) e.remove("u"); e.apply(); }
        else if (op.equals("usa")) { if (casa(arg) != null) p.edit().putString("q", arg).apply(); }
        else if (op.equals("mod")) { Casa z = casa(); if (arg.isEmpty()) p.edit().remove(z.c("e")).apply(); else if (lista(z.c("l")).contains(arg)) p.edit().putString(z.c("e"), arg).apply(); }
        if (op.equals("state") || op.equals("off") || op.equals("usa") || op.equals("mod")) { di(s, estado(null)); return; }
        ex.execute(new Runnable() { public void run() {
            JSONObject o = new JSONObject();
            try {
                if (op.equals("lista")) { Casa z = casa(); try { guarda(p.edit(), z, modelos(z, Cloud.open(p.getString(z.c("k"), "")))); o = estado(null); } catch (Exception e) { o = estado(porque(z, e)); } }
                else if (op.equals("key")) { JSONObject a = new JSONObject(arg); Casa z = casa(a.getString("q")); try { o = clave(z, a.getString("k").trim(), a.optString("u").trim()); } catch (Exception e) { o = estado(porque(z, e)); } }
                else if (op.equals("ask")) { JSONObject a = new JSONObject(arg); o.put("id", a.opt("id")); Casa z = casa(); try { o.put("text", pregunta(z, a)); } catch (Exception e) { o.put("err", porque(z, e)); } }
            } catch (Exception e) { o = estado("Algo ha fallado al pensar. Prueba otra vez"); }
            di(s, o);
        } });
    }
    void di(final Sale s, final JSONObject o) { ui.post(new Runnable() { public void run() { s.js(Red.js("ia", o)); } }); }
    /** Lo que ve la interfaz: qué IA, si tiene clave y qué modelos hay. Nunca la clave. */
    JSONObject estado(String msg) {
        try {
            Casa z = casa(); JSONArray c = new JSONArray(); for (Casa x : CASAS) if (on(x)) c.put(x.id);
            JSONObject o = new JSONObject().put("on", on(z)).put("q", z.id).put("n", z.n).put("c", c).put("e", p.getString(z.c("e"), "")).put("l", new JSONArray(lista(z.c("l"))));
            if (z.id.equals("otra")) o.put("u", z.base); if (msg != null) o.put("msg", msg); return o;
        } catch (JSONException e) { return new JSONObject(); }
    }
    List<String> lista(String k) { List<String> l = new ArrayList<String>(); try { JSONArray a = new JSONArray(p.getString(k, "[]")); for (int i = 0; i < a.length(); i++) l.add(a.getString(i)); } catch (JSONException e) { } return l; }

    static class Fallo extends Exception { final int code; Fallo(int c, String m) { super(m); code = c; } }
    static String porque(Casa z, Throwable e) {
        if (Red.sinRed(e)) return "No llego a " + z.n + ". ¿Hay red?";
        if (e instanceof Fallo) return e.getMessage();
        if (e instanceof JSONException) return z.n + " ha contestado algo que no entiendo";
        return "Algo ha fallado al pensar. Prueba otra vez";
    }
    static String cupo(Casa z) { return z.id.equals("google") ? "Se ha gastado el cupo gratis de Google. Vuelve en un rato" : z.n + " pide que esperes: vas muy rápido o se ha gastado el cupo"; }
    static Fallo fallo(Casa z, Red r) {
        String b = r.body, n = z.n;
        if (r.code == 402 || b.contains("insufficient_quota") || b.contains("credit balance")) return new Fallo(402, "En " + n + " no te queda saldo");
        return new Fallo(r.code, r.code == 401 || b.contains("API_KEY_INVALID") ? n + " dice que esa clave no vale" : r.code == 429 ? cupo(z)
            : z.tipo.equals("g") && (b.contains("FAILED_PRECONDITION") || b.contains("location is not supported")) ? "Google no da la versión gratis en tu país con esta clave"
            : r.code == 403 ? "Esa clave no tiene permiso en " + n : r.code == 404 ? "Ese modelo ya no está en " + n + ". Elige otro" : r.code >= 500 ? n + " está saturado. Prueba en un momento" : n + " ha dado el error " + r.code);
    }

    /** Prueba la clave pidiendo la lista de modelos: así no hay ningún nombre fijo que caduque. */
    JSONObject clave(Casa z, String k, String u) throws Exception {
        if (z.id.equals("otra")) {
            u = u.replaceAll("/+(chat/completions/*)?$", ""); if (!DIR.matcher(u).matches()) return estado("La dirección tiene que empezar por https");
            z = new Casa(z.id, z.n, z.tipo, u + "/"); if (!k.matches("[!-~]{0,300}")) return estado("Eso no parece una clave");
        } else if (!k.matches("[A-Za-z0-9_.\\-]{20,300}")) return estado("Eso no parece una clave");
        if (z.id.equals("router")) { Red r = Red.pide(z.base + "key", z.cab(k), null, 15000, 1 << 20); if (r.code != 200) throw fallo(z, r); } // su lista es pública: no prueba la clave
        List<String> l = modelos(z, k); if (l.isEmpty()) return estado("Esa clave no tiene ningún modelo que pueda usar");
        SharedPreferences.Editor e = p.edit().putString("q", z.id).putString(z.c("k"), Cloud.seal(k)).remove(z.c("e")); if (z.id.equals("otra")) e.putString("u", z.base);
        guarda(e, z, l); cansado.clear(); return estado("Pal ya piensa");
    }
    /** m: los que se prueban solos, por orden. l: los que se pueden elegir a mano. */
    static void guarda(SharedPreferences.Editor e, Casa z, List<String> l) { e.putString(z.c("m"), new JSONArray(solos(z, l)).toString()).putString(z.c("l"), new JSONArray(l).toString()).apply(); }
    static List<String> solos(Casa z, List<String> l) {
        List<String> r = new ArrayList<String>(); if (z.id.equals("router")) { r.add("openrouter/free"); for (String m : l) if (m.endsWith(":free")) r.add(m); } // en automático, solo los gratis
        else for (String m : l) if (nota(z, m) > 0) r.add(m);
        if (r.isEmpty()) r = l; return new ArrayList<String>(r.subList(0, Math.min(r.size(), 6)));
    }
    static List<String> modelos(final Casa z, String k) throws Exception {
        boolean g = z.tipo.equals("g"); Red r = Red.pide(z.base + "models" + (g ? "?pageSize=1000" : z.tipo.equals("a") ? "?limit=1000" : ""), z.cab(k), null, 15000, 6 << 20); if (r.code != 200) throw fallo(z, r);
        List<String> l = new ArrayList<String>(); JSONArray a = new JSONObject(r.body).optJSONArray(g ? "models" : "data");
        for (int i = 0; a != null && i < a.length(); i++) {
            JSONObject o = a.getJSONObject(i); String n = o.optString(g ? "name" : "id"); JSONObject c = o.optJSONObject("capabilities");
            if (n.isEmpty() || n.length() > 120 || l.contains(n) || NO.matcher(n).find() || !o.optBoolean("active", true)) continue;
            if (g ? !GEM.matcher(n).matches() || !o.optString("supportedGenerationMethods").contains("generateContent") : c != null && !c.optBoolean("completion_chat", true)) continue;
            if (z.id.equals("openai") && !n.matches("(gpt-|chatgpt-|o\\d).*")) continue;
            l.add(n);
        }
        Collections.sort(l, new Comparator<String>() { public int compare(String x, String y) { return Double.compare(nota(z, y), nota(z, x)); } }); // a igual nota, el orden que da el servicio
        return l;
    }
    /** Cuál va antes. Más de cero: vale para el automático. */
    static double nota(Casa z, String n) {
        Matcher m;
        if (z.id.equals("google")) { m = GEM.matcher(n); return !m.matches() ? 0 : (m.group(3) != null ? 1000 : m.group(1) == null ? 1 : Double.parseDouble(m.group(1)) * 10) - (m.group(2) != null ? .5 : 0); }
        if (z.id.equals("openai")) { m = GPT.matcher(n); return !m.matches() ? 0 : Double.parseDouble(m.group(1)) * 10 - (m.group(2) == null ? 0 : m.group(2).equals("-mini") ? .2 : .4); }
        if (z.id.equals("claude")) return n.contains("opus") ? 3 : n.contains("sonnet") ? 2 : n.contains("haiku") ? 1 : 0; // vienen del más nuevo al más viejo
        if (z.id.equals("mistral")) return n.matches("mistral-(large|medium|small)-latest") ? n.contains("large") ? 3 : n.contains("medium") ? 2 : 1 : 0;
        if (z.id.equals("router")) return n.endsWith(":free") || n.equals("openrouter/free") ? 1 : 0;
        if (z.id.equals("groq")) { m = TAM.matcher(n); return m.find() ? Double.parseDouble(m.group(1)) : 0; }
        return 1;
    }

    static JSONArray turnos(JSONArray t, String pal) throws JSONException { JSONArray c = new JSONArray(); for (int i = 0; i < t.length(); i++) c.put(new JSONObject().put("role", "pal".equals(t.getJSONObject(i).getString("r")) ? pal : "user").put("content", t.getJSONObject(i).getString("t"))); return c; }
    static JSONObject trozo(String t) throws JSONException { return new JSONObject().put("parts", new JSONArray().put(new JSONObject().put("text", t))); }
    static String cuerpo(Casa z, String m, JSONObject a) throws JSONException {
        JSONArray t = a.getJSONArray("turns"); String sys = a.getString("sys");
        if (z.tipo.equals("g")) { JSONArray c = new JSONArray(); for (int i = 0; i < t.length(); i++) c.put(trozo(t.getJSONObject(i).getString("t")).put("role", "pal".equals(t.getJSONObject(i).getString("r")) ? "model" : "user")); return new JSONObject().put("contents", c).put("systemInstruction", trozo(sys)).put("generationConfig", new JSONObject().put("maxOutputTokens", 4096)).toString(); }
        JSONArray c = turnos(t, "assistant"); JSONObject o = new JSONObject().put("model", m);
        if (z.tipo.equals("a")) return o.put("max_tokens", 16000).put("system", sys).put("messages", c).toString();
        JSONArray d = new JSONArray().put(new JSONObject().put("role", "system").put("content", sys)); for (int i = 0; i < c.length(); i++) d.put(c.get(i));
        o.put("messages", d); if (z.id.equals("openai")) o.put("max_completion_tokens", 8192); else if (!z.id.equals("groq") && !z.id.equals("otra")) o.put("max_tokens", 8192); return o.toString();
    }

    String pregunta(Casa z, JSONObject a) throws Exception {
        if (!on(z)) throw new Fallo(0, "Falta la clave de " + z.n);
        String k; try { k = Cloud.open(p.getString(z.c("k"), "")); } catch (Exception e) { p.edit().remove(z.c("k")).apply(); throw new Fallo(0, "He perdido la clave. Ponla otra vez"); }
        String mio = p.getString(z.c("e"), ""); Fallo f = null; int van = 0; long fin = System.currentTimeMillis() + 60000;
        for (int vuelta = 0; vuelta < 2; vuelta++) {
            List<String> l = mio.isEmpty() ? lista(z.c("m")) : Collections.singletonList(mio); boolean viejos = false; // si has elegido uno, no se cambia por otro a tus espaldas
            for (String m : l) {
                if (van > 5 || System.currentTimeMillis() > fin) break;
                String id = z.id + " " + m; Long c = cansado.get(id); if (mio.isEmpty() && c != null && c > System.currentTimeMillis()) { if (f == null) f = new Fallo(429, cupo(z)); continue; }
                van++; Red r = Red.pide(z.base + (z.tipo.equals("g") ? m + ":generateContent" : z.tipo.equals("a") ? "messages" : "chat/completions"), z.cab(k), cuerpo(z, m, a), z.tipo.equals("g") ? 45000 : 80000, 2 << 20);
                if (r.code == 200) return texto(z, new JSONObject(r.body));
                f = fallo(z, r);
                if (f.code == 429) cansado.put(id, System.currentTimeMillis() + (z.id.equals("google") ? 30 : 2) * 60000L); else if (f.code == 404) viejos = true; else if (f.code < 500) throw f;
            }
            if (!viejos || vuelta > 0) break;
            guarda(p.edit(), z, modelos(z, k)); if (!mio.isEmpty()) break; // los retiran: se pide la lista otra vez
        }
        throw f == null ? new Fallo(0, "Ningún modelo ha contestado") : f;
    }
    static String trozos(JSONArray q) throws JSONException { StringBuilder s = new StringBuilder(); for (int i = 0; q != null && i < q.length(); i++) { JSONObject o = q.getJSONObject(i); if (!o.optBoolean("thought") && o.optString("type", "text").equals("text")) s.append(o.optString("text")); } return s.toString(); }
    static String texto(Casa z, JSONObject o) throws Exception {
        String s = ""; boolean no = false;
        if (z.tipo.equals("a")) { s = trozos(o.optJSONArray("content")); no = "refusal".equals(o.optString("stop_reason")); }
        else {
            JSONArray c = o.optJSONArray(z.tipo.equals("g") ? "candidates" : "choices"); JSONObject y = c == null || c.length() == 0 ? null : c.getJSONObject(0), x = y == null ? null : y.optJSONObject(z.tipo.equals("g") ? "content" : "message");
            if (z.tipo.equals("g")) { s = x == null ? "" : trozos(x.optJSONArray("parts")); no = o.has("promptFeedback"); }
            else if (x != null) { Object v = x.opt("content"); s = v instanceof JSONArray ? trozos((JSONArray) v) : v instanceof String ? (String) v : ""; s = s.replaceFirst("(?s)^\\s*<think>.*?</think>", ""); no = "content_filter".equals(y.optString("finish_reason")) || !x.isNull("refusal"); }
        }
        s = s.trim(); if (s.isEmpty() || no && z.tipo.equals("a")) throw new Fallo(0, no ? "De eso no puedo hablar" : "Me he quedado en blanco. Prueba otra vez");
        return s;
    }
}
