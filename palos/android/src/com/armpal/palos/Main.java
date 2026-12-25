package com.armpal.palos;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.WindowManager;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import java.util.ArrayList;
import java.util.List;

/** El launcher: una WebView con PalOS a pantalla completa. */
public class Main extends Activity {
    static boolean front;
    static Main me;
    ValueCallback<Uri[]> photo;
    WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = Bridge.webView(this, new Bridge(this, this, null), "");
        web.setWebChromeClient(new WebChromeClient() { // elegir foto de fondo
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (photo != null) photo.onReceiveValue(null);
                photo = cb;
                try { startActivityForResult(p.createIntent(), 1); } catch (RuntimeException e) { photo = null; return false; }
                return true;
            }
        });
        setContentView(web);
        me = this;
        Cloud.clean(this);
    }
    @Override protected void onResume() {
        super.onResume();
        front = true;
        web.onResume();
        js("resume()");
        startEdge();
        Edge.refresh();
        if (getIntent().getBooleanExtra("rest", false)) { getIntent().removeExtra("rest"); js("rest()"); }
    }
    @Override protected void onPause() {
        super.onPause();
        front = false;
        web.onPause();
        Edge.refresh();
    }
    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (!i.getBooleanExtra("rest", false)) js("home()");
    }
    @Override public void onBackPressed() { js("back()"); }
    @Override protected void onDestroy() { if (me == this) me = null; web.destroy(); super.onDestroy(); }

    void pick(boolean release) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try { startActivityForResult(i, release ? 3 : 2); } catch (RuntimeException e) { }
    }
    static Intent oye() {
        return new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "es-ES").putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 1);
    }
    @Override protected void onActivityResult(int q, int r, Intent d) {
        if (q == 1) { if (photo != null) photo.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r, d)); photo = null; return; }
        if (r != RESULT_OK || d == null) return;
        if (q == 4) {
            ArrayList<String> t = d.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
            if (t != null && !t.isEmpty()) js("oido(" + org.json.JSONObject.quote(t.get(0)) + ")");
            return;
        }
        List<Uri> l = new ArrayList<Uri>();
        if (d.getClipData() != null) for (int i = 0; i < d.getClipData().getItemCount(); i++) l.add(d.getClipData().getItemAt(i).getUri());
        else if (d.getData() != null) l.add(d.getData());
        if (!l.isEmpty()) Cloud.get(this).upload(l, q == 3);
    }

    void js(String c) { web.evaluateJavascript("window.PalUI&&PalUI." + c, null); }

    static boolean overOk(android.content.Context c) { return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c); }

    void startEdge() {
        if (!overOk(this)) return;
        Intent i = new Intent(this, Edge.class);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
    }
    void dim(boolean dim, boolean keep) {
        if (keep || dim) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.screenBrightness = dim ? 0.04f : WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
        getWindow().setAttributes(p);
    }
}
