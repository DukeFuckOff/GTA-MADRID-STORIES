package com.armpal.palos;

import android.app.KeyguardManager;
import android.inputmethodservice.InputMethodService;
import android.os.Handler;
import android.os.Looper;
import android.text.InputType;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.FrameLayout;
import org.json.JSONArray;
import org.json.JSONObject;

/** El teclado, para todas las apps. No guarda ni manda nada: ni tiene red ni memoria de lo que escribes. */
public class Tecla extends InputMethodService {
    WebView web; boolean lista; String pend; final Handler h = new Handler(Looper.getMainLooper());

    @Override public void onCreate() { super.onCreate(); Copias.abre(this); }
    @Override public boolean onEvaluateFullscreenMode() { return false; } // en horizontal Android taparía la app entera
    @Override public View onCreateInputView() {
        if (web != null) web.destroy(); lista = false; web = Bridge.webView(this, null, ""); web.getSettings().setMediaPlaybackRequiresUserGesture(false); web.setBackgroundColor(0xff101418); web.addJavascriptInterface(new Puente(), "Tec"); web.loadUrl("file:///android_asset/teclado.html");
        FrameLayout f = new FrameLayout(this); f.addView(web, new FrameLayout.LayoutParams(-1, Math.round(206 * getResources().getDisplayMetrics().density))); return f;
    }
    static boolean clave(int t) { int c = t & InputType.TYPE_MASK_CLASS, v = t & InputType.TYPE_MASK_VARIATION; return c == InputType.TYPE_CLASS_TEXT && (v == InputType.TYPE_TEXT_VARIATION_PASSWORD || v == InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD || v == InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD) || c == InputType.TYPE_CLASS_NUMBER && v == InputType.TYPE_NUMBER_VARIATION_PASSWORD; }
    static JSONObject info(EditorInfo e) throws Exception {
        int t = e.inputType, c = t & InputType.TYPE_MASK_CLASS, v = t & InputType.TYPE_MASK_VARIATION, a = e.imeOptions & EditorInfo.IME_MASK_ACTION; boolean num = c == InputType.TYPE_CLASS_NUMBER || c == InputType.TYPE_CLASS_PHONE || c == InputType.TYPE_CLASS_DATETIME;
        return new JSONObject().put("clave", clave(t)).put("num", num).put("nomay", v == InputType.TYPE_TEXT_VARIATION_URI || v == InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS || v == InputType.TYPE_TEXT_VARIATION_WEB_EMAIL_ADDRESS || a == EditorInfo.IME_ACTION_SEARCH || a == EditorInfo.IME_ACTION_GO).put("ir", accion(e));
    }
    static boolean accion(EditorInfo e) { int a = e.imeOptions & EditorInfo.IME_MASK_ACTION; return (e.imeOptions & EditorInfo.IME_FLAG_NO_ENTER_ACTION) == 0 && a != EditorInfo.IME_ACTION_NONE && a != EditorInfo.IME_ACTION_UNSPECIFIED; }
    boolean secreta() { EditorInfo e = getCurrentInputEditorInfo(); return e == null || clave(e.inputType); }
    String antes() { InputConnection c = getCurrentInputConnection(); if (c == null || secreta()) return ""; CharSequence s = c.getTextBeforeCursor(60, 0); return s == null ? "" : s.toString(); }
    void js(String s) { if (lista && web != null) web.evaluateJavascript(s, null); else pend = s; }
    static String q(String s) { return JSONObject.quote(s).replace("\u2028", " ").replace("\u2029", " "); }

    @Override public void onStartInputView(EditorInfo e, boolean otra) { super.onStartInputView(e, otra); if (web != null) web.onResume(); try { Copias.lee(); js("abre(" + info(e) + "," + q(antes()) + ")"); } catch (Exception x) { } }
    @Override public void onFinishInputView(boolean f) { super.onFinishInputView(f); if (web != null) web.onPause(); }
    @Override public void onUpdateSelection(int a, int b, int c, int d, int e, int f) { super.onUpdateSelection(a, b, c, d, e, f); if (!secreta()) js("pon(" + q(antes()) + ")"); }
    @Override public void onDestroy() { if (web != null) web.destroy(); web = null; super.onDestroy(); }

    abstract class Con implements Runnable { @Override public void run() { InputConnection c = getCurrentInputConnection(); if (c != null) haz(c); } abstract void haz(InputConnection c); }
    /** Lo único que puede tocar la página del teclado. */
    class Puente {
        @JavascriptInterface public void lista() { h.post(new Runnable() { @Override public void run() { lista = true; if (pend != null) { String p = pend; pend = null; js(p); } } }); }
        /** Del estado de PalOS solo salen el aspecto y los gustos del teclado; ni notas ni nada más. */
        @JavascriptInterface public String datos() {
            JSONObject o = new JSONObject();
            try { JSONObject s = new JSONObject(getSharedPreferences("copia", 0).getString("s", "{}")); JSONObject w = s.getJSONArray("worlds").getJSONObject(s.optInt("w")); o.put("t", w.getString("t")).put("c", w.getJSONArray("c")); for (String k : new String[]{"son", "vs", "vib", "ka", "contra", "dal"}) if (s.has(k)) o.put(k, s.get(k)); } catch (Exception e) { }
            try { android.content.SharedPreferences g = getSharedPreferences("edge", 0); String k = g.getString("ka", null); if (k != null && g.getString("kab", "A").equals(o.optString("ka", "A"))) o.put("ka", k); // si luego se cambia en Ajustes, manda Ajustes
                o.put("sil", ((android.media.AudioManager) getSystemService(AUDIO_SERVICE)).getRingerMode() != android.media.AudioManager.RINGER_MODE_NORMAL); } catch (Exception e) { }
            return o.toString();
        }
        @JavascriptInterface public void txt(final String s) { h.post(new Con() { @Override void haz(InputConnection c) { c.commitText(s, 1); } }); }
        @JavascriptInterface public void borra(final int n) { h.post(new Con() { @Override void haz(InputConnection c) { CharSequence s = c.getSelectedText(0); if (s != null && s.length() > 0) c.commitText("", 1); else if (getCurrentInputEditorInfo().inputType == InputType.TYPE_NULL) for (int i = 0; i < Math.min(n, 60); i++) sendDownUpKeyEvents(KeyEvent.KEYCODE_DEL); else c.deleteSurroundingText(n, 0); } }); }
        @JavascriptInterface public void entra() { h.post(new Con() { @Override void haz(InputConnection c) { EditorInfo e = getCurrentInputEditorInfo(); if (accion(e)) c.performEditorAction(e.imeOptions & EditorInfo.IME_MASK_ACTION); else if (e.inputType == InputType.TYPE_NULL) sendDownUpKeyEvents(KeyEvent.KEYCODE_ENTER); else c.commitText("\n", 1); } }); }
        @JavascriptInterface public void mueve(final int n) { h.post(new Con() { @Override void haz(InputConnection c) { for (int i = 0; i < Math.min(40, Math.abs(n)); i++) sendDownUpKeyEvents(n < 0 ? KeyEvent.KEYCODE_DPAD_LEFT : KeyEvent.KEYCODE_DPAD_RIGHT); } }); }
        @JavascriptInterface public String clips() { return ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).isKeyguardLocked() ? "[]" : Copias.lista().toString(); }
        @JavascriptInterface public void vib(int ms) { ((android.os.Vibrator) getSystemService(VIBRATOR_SERVICE)).vibrate(Math.max(1, Math.min(40, ms))); }
        @JavascriptInterface public void lado(String l) { String b = "A"; try { b = new JSONObject(getSharedPreferences("copia", 0).getString("s", "{}")).optString("ka", "A"); } catch (Exception e) { } getSharedPreferences("edge", 0).edit().putString("kab", b).putString("ka", l.equals("L") ? "L" : l.equals("R") ? "R" : "A").apply(); }
        @JavascriptInterface public void cierra() { h.post(new Runnable() { @Override public void run() { requestHideSelf(0); } }); }
    }
}
