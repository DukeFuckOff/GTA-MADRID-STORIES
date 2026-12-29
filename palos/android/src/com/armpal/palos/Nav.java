package com.armpal.palos;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.util.*;
import org.json.*;

/** Rumbo, el navegador. Las webs van en WebViews sueltas SIN puente con PalOS; la barra es otra WebView nuestra. */
public class Nav extends Activity {
    static final int MAX = 8;
    static final String[] BAD = {"doubleclick.net", "googlesyndication.com", "googleadservices.com", "google-analytics.com", "googletagmanager.com", "googletagservices.com", "adnxs.com", "adsrvr.org", "criteo.com", "criteo.net", "taboola.com", "outbrain.com", "scorecardresearch.com", "amazon-adsystem.com", "rubiconproject.com", "pubmatic.com", "openx.net", "casalemedia.com", "smartadserver.com", "hotjar.com", "quantserve.com", "moatads.com", "adform.net", "teads.tv", "chartbeat.com", "connect.facebook.net", "ads-twitter.com", "analytics.tiktok.com", "clarity.ms"};
    static final String READ = "(function(){var b=null,m=0;document.querySelectorAll('article,main,section,div').forEach(function(e){var n=0;for(var i=0;i<e.children.length;i++)if(e.children[i].tagName==='P')n+=e.children[i].textContent.length;if(n>m){m=n;b=e}});if(!b||m<400)return 'no';var t=document.title,o=[];b.querySelectorAll('h2,h3,p,li').forEach(function(e){var x=e.textContent.trim();if(x)o.push([e.tagName,x])});document.head.innerHTML='';document.body.innerHTML='';document.body.removeAttribute('class');document.body.style.cssText='margin:0;padding:24px 20px 60px;background:#fff8f2;color:#241612;font:19px/1.6 Georgia,serif;max-width:680px';var h=document.createElement('h1');h.textContent=t;h.style.cssText='font-size:30px;line-height:1.15';document.body.appendChild(h);o.forEach(function(x){var e=document.createElement(x[0]==='LI'?'p':x[0]);e.textContent=x[1];document.body.appendChild(e)});window.scrollTo(0,0);return 'si'})()";

    // lo que se apunta de cada página para el buscador: título, resumen y titulares de la propia web. Si hay contraseña de por medio, nada.
    static final String APRENDE = "(function(){try{if(document.querySelector('input[type=password]'))return null;var d=document.querySelector('meta[name=description],meta[property=\"og:description\"]'),o=[],v={};[].slice.call(document.links,0,400).forEach(function(a){var t=(a.textContent||'').replace(/\\s+/g,' ').trim();if(o.length<60&&a.host===location.host&&t.length>17&&t.length<141&&a.search.length<41&&!v[a.href]){v[a.href]=1;o.push([a.href,t])}});return{t:document.title,d:d?d.content:'',l:o}}catch(e){return null}})()";

    final List<WebView> tabs = new ArrayList<WebView>();
    int cur = -1, prog = 100; volatile int blocked; boolean pc, ready, full = true;
    String pending, pendQ; FrameLayout root, pages; WebView bar; View video; WebChromeClient.CustomViewCallback videoCb; ValueCallback<Uri[]> chooser;

    static boolean bad(String host) { if (host == null) return false; for (String b : BAD) if (host.equals(b) || host.endsWith("." + b)) return true; return false; }
    static boolean web(String u) { return u != null && (u.startsWith("https://") || u.startsWith("http://")); }
    int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        root = new FrameLayout(this); root.setFitsSystemWindows(true); root.setBackgroundColor(0xff000000);
        pages = new FrameLayout(this); FrameLayout.LayoutParams l = new FrameLayout.LayoutParams(-1, -1); l.bottomMargin = dp(48); root.addView(pages, l);
        bar = Bridge.webView(this, null, ""); bar.addJavascriptInterface(new Js(), "Nav"); bar.loadUrl("file:///android_asset/nav.html");
        root.addView(bar, new FrameLayout.LayoutParams(-1, -1, Gravity.BOTTOM)); setContentView(root);
        take(getIntent());
    }
    void take(Intent i) { String q = i == null ? null : i.getStringExtra("q"); if (q != null && !q.trim().isEmpty()) { q = q.length() > 300 ? q.substring(0, 300) : q; if (ready) busca(q); else pendQ = q; return; }
        String u = i == null ? null : i.getDataString(); if (web(u)) { if (ready) { go(u, true); js("expand(false)"); } else pending = u; } }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); take(i); }
    @Override protected void onResume() { super.onResume(); if (cur >= 0) tabs.get(cur).onResume(); bar.onResume(); js("theme()"); }
    @Override protected void onPause() { super.onPause(); if (cur >= 0) tabs.get(cur).onPause(); CookieManager.getInstance().flush(); }
    @Override protected void onDestroy() { for (WebView w : tabs) w.destroy(); bar.destroy(); super.onDestroy(); }
    @Override public void onBackPressed() { if (video != null) hideVideo(); else js("back()"); }
    void busca(String q) { js(Red.js("busca", JSONObject.quote(q))); }
    final Ia.Sale sale = new Ia.Sale() { public void js(String c) { Nav.this.js(c); } };
    void js(String c) { bar.evaluateJavascript("window.NavUI&&NavUI." + c, null); }

    void push() {
        try {
            JSONArray t = new JSONArray(); for (WebView w : tabs) t.put(new JSONObject().put("t", w.getTitle() == null ? "" : w.getTitle()).put("u", w.getUrl() == null ? String.valueOf(w.getTag()) : w.getUrl()));
            WebView w = cur < 0 ? null : tabs.get(cur);
            js("state(" + new JSONObject().put("tabs", t).put("cur", cur).put("prog", prog).put("blocked", blocked).put("pc", pc).put("memo", Busca.get(this).memo()).put("back", w != null && w.canGoBack()).put("fwd", w != null && w.canGoForward()).toString().replace("\u2028", " ").replace("\u2029", " ") + ")");
        } catch (JSONException e) { }
    }
    void show(int i) { cur = i; pages.removeAllViews(); for (int k = 0; k < tabs.size(); k++) if (k == i) { pages.addView(tabs.get(k)); tabs.get(k).onResume(); } else tabs.get(k).onPause(); prog = 100; push(); }
    void close(int i) { if (i < 0 || i >= tabs.size()) return; pages.removeAllViews(); tabs.remove(i).destroy(); show(cur >= i ? Math.max(tabs.isEmpty() ? -1 : 0, cur - 1) : cur); }

    /** Desde la portada siempre en pestaña nueva. */
    void go(String u, boolean fresh) {
        if (!web(u) || frena(null, u)) return;
        if (fresh || cur < 0) { if (tabs.size() >= MAX) close(0); tabs.add(page()); cur = tabs.size() - 1; tabs.get(cur).setTag(u); tabs.get(cur).loadUrl(u); show(cur); }
        else tabs.get(cur).loadUrl(u);
    }
    /** Brazal huele la dirección antes de entrar. Si decides entrar, no vuelve a preguntar por esa web hasta que cierres Rumbo. */
    final java.util.Set<String> fiadas = new java.util.HashSet<String>(); android.app.AlertDialog aviso;
    boolean frena(final WebView v, final String u) {
        String q = Brazal.raro(u); final String h = String.valueOf(Uri.parse(u).getEncodedAuthority()); if (q == null || fiadas.contains(h)) return false; if (aviso != null && aviso.isShowing()) return true;
        aviso = new android.app.AlertDialog.Builder(this, android.R.style.Theme_Material_Dialog_Alert).setTitle("Brazal no se fía de este enlace").setMessage(q).setPositiveButton("No entrar", null)
            .setNegativeButton("Entrar igual", new android.content.DialogInterface.OnClickListener() { @Override public void onClick(android.content.DialogInterface d, int w) { fiadas.add(h); if (v == null) go(u, true); else v.loadUrl(u); } }).create(); aviso.setOnDismissListener(new android.content.DialogInterface.OnDismissListener() { @Override public void onDismiss(android.content.DialogInterface d) { if (cur < 0) js("expand(true)"); } }); aviso.show(); return true;
    }
    void ua(WebView w) { String d = WebSettings.getDefaultUserAgent(this); w.getSettings().setUserAgentString(pc ? d.replaceFirst("\\([^)]*\\)", "(X11; Linux x86_64)").replace(" Mobile", "").replace("Version/4.0 ", "") : d.replace("; wv", "").replace("Version/4.0 ", "")); w.getSettings().setUseWideViewPort(true); w.getSettings().setLoadWithOverviewMode(true); }

    WebView page() {
        final WebView w = new WebView(this); final WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setBuiltInZoomControls(true); s.setDisplayZoomControls(false); ua(w);
        w.setWebViewClient(new WebViewClient() {
            @Override @SuppressWarnings("deprecation") public boolean shouldOverrideUrlLoading(WebView v, String u) {
                if (web(u)) return frena(v, u);
                if (u.startsWith("tel:") || u.startsWith("mailto:") || u.startsWith("market:") || u.startsWith("geo:") || u.startsWith("whatsapp:")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (RuntimeException e) { }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (r.isForMainFrame() || !bad(r.getUrl().getHost())) return null;
                blocked++; return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            }
            @Override public void onPageStarted(WebView v, String u, Bitmap f) { push(); }
            @Override public void onPageFinished(WebView v, String u) { push(); if (u == null || !u.equals(v.getUrl()) || !Busca.get(Nav.this).memo()) return; final String url = u;
                v.evaluateJavascript(APRENDE, new ValueCallback<String>() { @Override public void onReceiveValue(String r) { if (r != null && r.startsWith("{") && r.length() < 60000) try { Busca.get(Nav.this).aprende(url, new JSONObject(r)); } catch (JSONException e) { } } }); }
            @Override public void doUpdateVisitedHistory(WebView v, String u, boolean r) { push(); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { int i = tabs.indexOf(v); if (i >= 0) close(i); return true; }
        });
        w.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView v, int p) { if (cur >= 0 && tabs.get(cur) == v) { prog = p; push(); } }
            @Override public void onReceivedTitle(WebView v, String t) { push(); }
            @Override public void onShowCustomView(View v, CustomViewCallback cb) { video = v; videoCb = cb; root.addView(v, new FrameLayout.LayoutParams(-1, -1)); v.setBackgroundColor(0xff000000); getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }
            @Override public void onHideCustomView() { hideVideo(); }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { if (chooser != null) chooser.onReceiveValue(null); chooser = cb; try { startActivityForResult(p.createIntent(), 1); } catch (RuntimeException e) { chooser = null; return false; } return true; }
        });
        w.setDownloadListener(new DownloadListener() { @Override public void onDownloadStart(String u, String ua, String cd, String mime, long len) { download(u, ua, cd, mime); } });
        return w;
    }
    void hideVideo() { if (video == null) return; root.removeView(video); video = null; getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); if (videoCb != null) videoCb.onCustomViewHidden(); videoCb = null; }
    @Override protected void onActivityResult(int q, int r, Intent d) { if (q == 1 && chooser != null) { chooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r, d)); chooser = null; } }
    void toast(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    /** Con nube conectada, las descargas van directas allí y no ocupan sitio. */
    void download(String u, String ua, String cd, String mime) {
        if (!web(u)) { toast("Esta descarga no se puede guardar"); return; }
        String name = URLUtil.guessFileName(u, cd, mime), ck = CookieManager.getInstance().getCookie(u); Cloud cl = Cloud.get(this);
        if (cl.on()) { toast("Guardando en tu nube: " + name); cl.fetch(u, name, ck, ua, new Handler.Callback() { @Override public boolean handleMessage(Message m) { Toast.makeText(getApplicationContext(), String.valueOf(m.obj), Toast.LENGTH_LONG).show(); return true; } }); return; }
        try {
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(u)).setTitle(name).setMimeType(mime).addRequestHeader("User-Agent", ua).setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED).setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, name);
            if (ck != null) r.addRequestHeader("Cookie", ck);
            ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(r); toast("Descargando " + name);
        } catch (RuntimeException e) { toast("No se ha podido descargar"); }
    }

    /** Solo lo ve nuestra barra (nav.html), nunca las webs. */
    class Js {
        void ui(Runnable r) { runOnUiThread(r); }
        @JavascriptInterface public void ready() { ui(new Runnable() { public void run() { ready = true; if (pending != null) { Nav.this.go(pending, true); pending = null; js("expand(false)"); } else push(); if (pendQ != null) { busca(pendQ); pendQ = null; } } }); }
        @JavascriptInterface public void busca(final String q) { if (q.length() <= 300) ui(new Runnable() { public void run() { Busca.get(Nav.this).cmd(q, sale); } }); }
        @JavascriptInterface public void ia(final String op, final String arg) { if (op.equals("state") || op.equals("ask")) ui(new Runnable() { public void run() { Ia.get(Nav.this).cmd(op, arg, sale); } }); }
        @JavascriptInterface public void memo(final boolean on) { ui(new Runnable() { public void run() { Busca.get(Nav.this).memo(on); push(); } }); }
        @JavascriptInterface public void go(final String u) { ui(new Runnable() { public void run() { Nav.this.go(u, true); } }); }
        @JavascriptInterface public void sel(final int i) { ui(new Runnable() { public void run() { if (i >= 0 && i < tabs.size()) show(i); } }); }
        @JavascriptInterface public void close(final int i) { ui(new Runnable() { public void run() { Nav.this.close(i); } }); }
        @JavascriptInterface public void quit() { ui(new Runnable() { public void run() { startActivity(new Intent(Nav.this, Main.class)); } }); }
        @JavascriptInterface public void expand(final boolean o) { ui(new Runnable() { public void run() { full = o; ViewGroup.LayoutParams p = bar.getLayoutParams(); p.height = o ? -1 : dp(48); bar.setLayoutParams(p); } }); }
        @JavascriptInterface public void desktop(final boolean o) { ui(new Runnable() { public void run() { pc = o; for (WebView w : tabs) ua(w); if (cur >= 0) tabs.get(cur).reload(); } }); }
        @JavascriptInterface public void wipe() { ui(new Runnable() { public void run() {
            WebView t = new WebView(Nav.this); t.clearCache(true); t.clearFormData(); t.destroy(); while (!tabs.isEmpty()) Nav.this.close(0);
            CookieManager.getInstance().removeAllCookies(null); // el almacenamiento de las webs, sin tocar el de PalOS (file://)
            WebStorage.getInstance().getOrigins(new ValueCallback<Map>() { @Override public void onReceiveValue(Map m) { if (m != null) for (Object k : m.keySet()) if (!String.valueOf(k).startsWith("file")) WebStorage.getInstance().deleteOrigin(String.valueOf(k)); } });
            Busca.get(Nav.this).olvida(); blocked = 0; push(); toast("Rastro borrado"); } }); }
        @JavascriptInterface public void act(final String a) { ui(new Runnable() { public void run() {
            if (cur < 0) return; WebView w = tabs.get(cur);
            if (a.equals("back")) w.goBack(); else if (a.equals("fwd")) w.goForward(); else if (a.equals("re")) w.reload();
            else if (a.equals("read")) w.evaluateJavascript(READ, new ValueCallback<String>() { @Override public void onReceiveValue(String r) { if (!"\"si\"".equals(r)) toast("Aquí no hay un texto largo que leer"); } });
        } }); }
    }
}
