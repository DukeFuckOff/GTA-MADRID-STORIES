package com.armpal.palos;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.WindowManager;
import android.webkit.WebView;

/** El launcher: una WebView con PalOS a pantalla completa. */
public class Main extends Activity {
    static boolean front;
    WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = Bridge.webView(this, new Bridge(this, this, null), "");
        setContentView(web);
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
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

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
