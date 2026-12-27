package com.armpal.palos;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;

/** La pantalla de la alarma: encima del bloqueo, sin quitarlo. */
public class Suena extends Activity {
    static Suena me; WebView web;
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); if (Sonando.me == null) { finish(); return; } me = this;
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        Bridge br = new Bridge(this, null, null); br.que = getIntent().getStringExtra("t"); web = Bridge.webView(this, br, "#suena"); setContentView(web);
    }
    @Override public void onBackPressed() { } // para pararla hay que elegir
    @Override protected void onDestroy() { if (me == this) me = null; if (web != null) web.destroy(); super.onDestroy(); }
}
