package com.armpal.guardia;

import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.net.Uri;
import android.os.*;
import android.text.format.DateUtils;
import android.view.*;
import android.widget.*;
import java.io.File;
import java.util.*;
import org.json.*;
import com.armpal.guardia.Motor.*;

/** La cara del antivirus. A la izquierda, cómo está; a la derecha, lo que hay. */
public class Pantalla extends Activity {
    static final int CELESTE = 0xff62c9f6, FONDO = 0xff05080b, CAJA = 0xff10181f, GRIS = 0xff9db0bc, OJO = 0xffffc46b, ROJO = 0xffff8a8a, PULSA = 1200;
    Typeface f; final Handler h = new Handler(); TextView tit, sub, bot; LinearLayout der; ScrollView sc; String en = ""; int vez; boolean pedir;
    interface Hace { void hace(); }

    int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    TextView txt(CharSequence s, float t, int c, boolean g) { TextView v = new TextView(this); v.setText(s); v.setTextSize(2, t); v.setTextColor(c); v.setTypeface(f, g ? Typeface.BOLD : Typeface.NORMAL); v.setLineSpacing(0, 1.08f); return v; }
    static int color(int n) { return n == Motor.MAL ? ROJO : n == Motor.OJO ? OJO : GRIS; }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); f = Typeface.createFromAsset(getAssets(), "g.ttf"); getWindow().setBackgroundDrawable(new ColorDrawable(FONDO)); Guardia.cadaDia(this);
        LinearLayout t = new LinearLayout(this), i = new LinearLayout(this); i.setOrientation(LinearLayout.VERTICAL); i.setGravity(Gravity.CENTER_VERTICAL); i.setPadding(dp(28), dp(20), dp(20), dp(20));
        tit = txt("", 27, Color.WHITE, true); i.addView(tit); sub = txt("", 14.5f, GRIS, false); sub.setPadding(0, dp(6), 0, dp(18)); sub.setMaxLines(5); sub.setEllipsize(android.text.TextUtils.TruncateAt.END); i.addView(sub);
        bot = txt("", 17, 0xff04222f, true); bot.setGravity(Gravity.CENTER); bot.setMinHeight(dp(50)); bot.setPadding(dp(18), dp(10), dp(18), dp(10)); bot.setBackground(forma(CELESTE, 25)); bot.setClickable(true); bot.setFocusable(true); bot.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { boton(); } }); i.addView(bot, new LinearLayout.LayoutParams(-1, -2));
        t.addView(i, new LinearLayout.LayoutParams(0, -1, 36)); der = new LinearLayout(this); der.setOrientation(LinearLayout.VERTICAL); der.setPadding(dp(8), dp(20), dp(28), dp(24)); sc = new ScrollView(this); sc.addView(der); t.addView(sc, new LinearLayout.LayoutParams(0, -1, 64)); t.setBackgroundColor(FONDO); setContentView(t);
        String p = getIntent().getStringExtra("p"); if (b != null) en = b.getString("en", ""); else if (p != null) en = "app:" + p; pinta();
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); String p = i.getStringExtra("p"); va(p == null ? "" : "app:" + p); }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putString("en", en); }
    /** Una app que se pinta encima puede esconder a qué le estás dando. Solo frena lo que da confianza; un filtro de luz también cuenta y por eso se explica. */
    boolean tapado; boolean robado() { if (tapado) { sub.setText(R.string.tapado); sub.setTextColor(OJO); } return tapado; }
    @Override public boolean dispatchTouchEvent(MotionEvent e) { if (e.getActionMasked() == MotionEvent.ACTION_DOWN) tapado = (e.getFlags() & MotionEvent.FLAG_WINDOW_IS_OBSCURED) != 0; else tapado |= (e.getFlags() & MotionEvent.FLAG_WINDOW_IS_OBSCURED) != 0; return super.dispatchTouchEvent(e); }
    static volatile boolean viva;
    @Override protected void onResume() { super.onResume(); viva = true; pinta(); }
    @Override protected void onPause() { super.onPause(); viva = false; h.removeCallbacksAndMessages(null); }
    @Override public void onBackPressed() { if (en.isEmpty()) super.onBackPressed(); else va(en.startsWith("app:") && deLista ? "apps" : ""); }
    boolean deLista;
    void va(String a) { en = a; sc.scrollTo(0, 0); pinta(); }
    GradientDrawable forma(int c, int r) { GradientDrawable g = new GradientDrawable(); g.setColor(c); g.setCornerRadius(dp(r)); return g; }

    // ---- izquierda
    void boton() {
        if (Escaner.va) { Thread t = Escaner.hilo; if (t != null) t.interrupt(); return; }
        if (!Escaner.lee(this) && !pedir) { pedir = true; requestPermissions(new String[]{android.Manifest.permission.READ_EXTERNAL_STORAGE, android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1); return; } // si dice que no, se miran solo las apps
        repasa();
    }
    @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) { repasa(); }
    void repasa() { en = ""; Escaner.empieza(getApplicationContext(), new Runnable() { @Override public void run() { h.post(new Runnable() { @Override public void run() { pinta(); } }); } }); pinta(); }
    final Runnable late = new Runnable() { @Override public void run() { if (!Escaner.va) pinta(); else estado(null, 0, 0); } };
    void estado(JSONObject o, int mal, int ojo) {
        sub.setTextColor(GRIS);
        if (Escaner.va) { h.removeCallbacks(late); h.postDelayed(late, 250); tit.setText(R.string.mirando); sub.setText((Escaner.total < 0 ? getString(R.string.s) : Escaner.total == 0 ? "" : getString(R.string.van, Escaner.hechas, Math.max(Escaner.total, Escaner.hechas))) + "\n" + Escaner.donde); bot.setText(R.string.parar); tit.setTextColor(Color.WHITE); return; }
        bot.setText(R.string.revisar); int n = mal + ojo; if (o == null && n == 0) { tit.setText(R.string.t); tit.setTextColor(Color.WHITE); sub.setText(R.string.nunca); return; }
        tit.setText(n == 0 ? getString(R.string.bien) : getResources().getQuantityString(R.plurals.cosas, n, n)); tit.setTextColor(mal > 0 ? ROJO : n > 0 ? OJO : Color.WHITE);
        if (o == null) { sub.setText(R.string.nunca); return; } int nf = o.optInt("nf"); sub.setText(getResources().getQuantityString(R.plurals.apps, o.optInt("na"), o.optInt("na")) + (nf < 0 ? "" : " · " + getResources().getQuantityString(R.plurals.archivos, nf, nf)) + "\n" + hace(o.optLong("t")) + (nf < 0 ? "\n" + getString(R.string.sinarch) : ""));
    }

    // ---- derecha. Lo que tarda se lee en otro hilo; `vez` evita que una lectura vieja pise lo nuevo
    void pinta() {
        h.removeCallbacksAndMessages(null); final int v = ++vez; final Context c = getApplicationContext(); if (Escaner.va) estado(null, 0, 0);
        final String e = en; new Thread() { @Override public void run() { Hace x; try { x = e.equals("apps") ? apps(c) : e.equals("usos") ? usos(c) : e.startsWith("app:") ? app(c, e.substring(4)) : e.startsWith("f:") ? archivo(c, e.substring(2)) : e.equals("como") ? como() : e.equals("sis") ? sistema(c) : inicio(c); } catch (final Throwable t) { android.util.Log.e("Guardia", e, t); x = new Hace() { @Override public void hace() { der.addView(txt(getString(R.string.no), 16, GRIS, false)); } }; }
            final Hace y = x; h.post(new Runnable() { @Override public void run() { if (v != vez || isFinishing()) return; der.removeAllViews(); y.hace(); } });
            if (e.length() > 0) try { final JSONObject o = Escaner.visto(c); final List<Cosa> l = cosas(c, o, Escaner.lista(c)); final int m = malas(l); h.post(new Runnable() { @Override public void run() { if (v == vez && !isFinishing()) estado(o, m, l.size() - m); } }); } catch (Exception t) { android.util.Log.e("Guardia", "izquierda", t); } } }.start(); // la portada ya lo hace ella
    }
    static class Cosa { String t, d, a; int n; Drawable i; }
    /** Todo lo que hay que mirar, lo peor primero. */
    List<Cosa> cosas(Context c, JSONObject o, Lista k) throws Exception {
        List<Cosa> l = new ArrayList<Cosa>(); PackageManager q = getPackageManager();
        // las apps se miran ahora mismo, sin esperar al repaso: puede haber una recién instalada
        Apps.Manos ma = Apps.manos(c, true); for (PackageInfo pi : Apps.lista(c)) { Apps.App y = Apps.mira(c, pi, k, ma, false); if (y.s.n == 0 || y.parada || Apps.fio(c, y)) continue; Cosa z = new Cosa(); z.t = y.n; z.d = Textos.motivo(this, y.s); z.a = "app:" + y.p; z.n = y.s.n; z.i = q.getApplicationIcon(pi.applicationInfo); l.add(z); }
        if (o != null) { JSONArray g = o.getJSONArray("f");
            for (int i = 0; i < g.length(); i++) { JSONObject x = g.getJSONObject(i); Cosa z = new Cosa(); File w = new File(x.getString("f")); if (sueltos(c).contains(w.getPath())) continue; z.t = visible(w.getName()); z.d = Textos.motivo(this, claves(x)); z.a = "f:" + w.getPath(); z.n = x.getInt("n"); l.add(z); } }
        if (!Sistema.cambios(c).isEmpty()) { Cosa z = new Cosa(); z.t = getString(R.string.s); z.d = getString(R.string.s_mal); z.a = "sis"; z.n = Motor.MAL; l.add(z); }
        Collections.sort(l, new Comparator<Cosa>() { @Override public int compare(Cosa a, Cosa b) { return b.n - a.n; } }); return l;
    }
    static int malas(List<Cosa> l) { int m = 0; for (Cosa z : l) if (z.n == Motor.MAL) m++; return m; }
    Hace inicio(final Context c) throws Exception {
        final JSONObject o = Escaner.visto(c); final Lista k = Escaner.lista(c); final int cuantas = Apps.lista(c).size(); final List<Cosa> l = cosas(c, o, k); final int mal = malas(l), ojo = l.size() - mal;
        return new Hace() { @Override public void hace() {
            estado(o, mal, ojo); for (final Cosa z : l) fila(z.i, z.t, z.d, color(z.n), new Runnable() { @Override public void run() { deLista = false; va(z.a); } }); if (!l.isEmpty()) hueco();
            fila(null, getString(R.string.a), getResources().getQuantityString(R.plurals.apps, cuantas, cuantas) + ". " + getString(R.string.a2), 0, new Runnable() { @Override public void run() { va("apps"); } });
            fila(null, getString(R.string.u), getString(R.string.u2), 0, new Runnable() { @Override public void run() { va("usos"); } });
            fila(null, getString(R.string.s), getString(R.string.s2), 0, new Runnable() { @Override public void run() { va("sis"); } });
            fila(null, getString(R.string.l), getString(R.string.l2, k.n(), k.de), 0, new Runnable() { @Override public void run() { actualiza(); } });
            fila(null, getString(R.string.c), getString(R.string.c2), 0, new Runnable() { @Override public void run() { va("como"); } });
        } };
    }
    static Set<String> sueltos(Context c) { return c.getSharedPreferences("fio", 0).getStringSet("/archivos", new HashSet<String>()); }
    static List<String> claves(JSONObject x) throws JSONException { JSONArray r = x.getJSONArray("r"); List<String> s = new ArrayList<String>(); for (int i = 0; i < r.length(); i++) s.add(r.getString(i)); return s; }
    /** El truco de las letras al revés no debe funcionar también aquí. */
    static String visible(String s) { return s.replaceAll("[\u202a-\u202e\u2066-\u2069\u200e\u200f]", "\u25c7"); }

    Hace apps(final Context c) throws Exception {
        final Lista k = Escaner.lista(c); Apps.Manos m = Apps.manos(c, true); final List<Apps.App> l = new ArrayList<Apps.App>(); final Map<String, Drawable> ic = new HashMap<String, Drawable>(); for (PackageInfo i : Apps.lista(c)) { l.add(Apps.mira(c, i, k, m, false)); ic.put(i.packageName, getPackageManager().getApplicationIcon(i.applicationInfo)); }
        Collections.sort(l, new Comparator<Apps.App>() { @Override public int compare(Apps.App a, Apps.App b) { return a.s.n != b.s.n ? b.s.n - a.s.n : a.n.compareToIgnoreCase(b.n); } });
        return new Hace() { @Override public void hace() { atras(R.string.a); if (l.isEmpty()) der.addView(txt(getString(R.string.a0), 16, GRIS, false)); for (final Apps.App a : l) fila(ic.get(a.p), a.n, a.parada ? getString(R.string.parada) : a.s.n > 0 ? Apps.fio(c, a) ? getString(R.string.fias) : Textos.motivo(Pantalla.this, a.s) : de(a), a.parada || Apps.fio(c, a) ? 0 : a.s.n == 0 ? 0 : color(a.s.n), new Runnable() { @Override public void run() { deLista = true; va("app:" + a.p); } }); } };
    }
    String nombre(String p) { try { return String.valueOf(getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(p, 0))); } catch (PackageManager.NameNotFoundException e) { return p; } }
    String de(Apps.App a) { return a.act ? getString(R.string.deserie) : Apps.TIENDAS.contains(a.de) ? getString(R.string.de, nombre(a.de)) : getString(R.string.r_fuera); }
    Hace app(final Context c, final String p) throws Exception {
        PackageInfo i; try { i = getPackageManager().getPackageInfo(p, PackageManager.GET_PERMISSIONS); } catch (PackageManager.NameNotFoundException e) { return new Hace() { @Override public void hace() { va(deLista ? "apps" : ""); } }; }
        final Apps.App a = Apps.mira(c, i, Escaner.lista(c), Apps.manos(c, true), true); final Drawable d = getPackageManager().getApplicationIcon(i.applicationInfo); final String ver = i.versionName; final boolean fio = Apps.fio(c, a);
        return new Hace() { @Override public void hace() {
            atras(0); LinearLayout l = new LinearLayout(Pantalla.this); l.setGravity(Gravity.CENTER_VERTICAL); ImageView v = new ImageView(Pantalla.this); v.setImageDrawable(d); l.addView(v, new LinearLayout.LayoutParams(dp(46), dp(46))); LinearLayout w = new LinearLayout(Pantalla.this); w.setOrientation(LinearLayout.VERTICAL); w.setPadding(dp(14), 0, 0, 0); w.addView(txt(a.n, 22, Color.WHITE, true)); w.addView(txt(p + (ver == null ? "" : " · " + ver), 13, GRIS, false)); l.addView(w); der.addView(l); hueco();
            caja(getString(a.parada ? R.string.parada : fio ? R.string.fias : a.s.n == Motor.MAL ? R.string.v_mal : a.s.n == Motor.OJO ? R.string.v_ojo : R.string.v_bien), razones(a.s.r), a.parada || fio ? GRIS : a.s.n == 0 ? CELESTE : color(a.s.n));
            StringBuilder s = new StringBuilder(); for (int x : a.toca) s.append(s.length() > 0 ? ", " : "").append(getString(x)); caja(getString(R.string.puede), s.length() == 0 ? getString(R.string.nada) : s.toString(), 0); caja(getString(R.string.origen), de(a) + "\n" + getString(R.string.desde, DateUtils.formatDateTime(c, a.desde, DateUtils.FORMAT_SHOW_DATE | DateUtils.FORMAT_SHOW_YEAR)), 0);
            if (a.s.r.contains("adm")) fila(null, getString(R.string.b_adm), getString(R.string.b_adm2), 0, new Runnable() { @Override public void run() { abre(new Intent().setClassName("com.android.settings", "com.android.settings.DeviceAdminSettings"), new Intent("android.settings.SECURITY_SETTINGS")); } });
            if (!a.sis) fila(null, getString(a.parada ? R.string.b_sigue : R.string.b_para), getString(a.parada ? R.string.b_sigue2 : R.string.b_para2), 0, new Runnable() { @Override public void run() { if (a.parada && robado()) return; if (!Apps.para(c, p, !a.parada)) Toast.makeText(c, R.string.no, Toast.LENGTH_LONG).show(); pinta(); } });
            fila(null, getString(a.sis ? R.string.b_quita0 : R.string.b_quita), getString(a.sis ? R.string.b_quita02 : R.string.b_quita2), 0, new Runnable() { @Override public void run() { abre(new Intent(Intent.ACTION_DELETE, Uri.parse("package:" + p)), null); } });
            fila(null, getString(R.string.b_aj), getString(R.string.b_aj2), 0, new Runnable() { @Override public void run() { abre(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + p)), null); } });
            if (fio || a.s.n > 0 && !Apps.lista(a.s)) fila(null, getString(fio ? R.string.b_nofio : R.string.b_fio), getString(fio ? R.string.b_nofio2 : R.string.b_fio2), 0, new Runnable() { @Override public void run() { if (!fio && robado()) return; SharedPreferences.Editor e = getSharedPreferences("fio", 0).edit(); if (fio) e.remove(p); else e.putString(p, a.cert); e.apply(); pinta(); } });
        } };
    }
    String razones(Collection<String> r) { StringBuilder s = new StringBuilder(); for (String k : r) s.append(s.length() > 0 ? "\n" : "").append(Textos.uno(this, k)); return s.length() == 0 ? getString(R.string.nadararo) : s.toString(); }
    Hace archivo(final Context c, final String p) throws Exception {
        final File x = new File(p); if (!x.exists()) return new Hace() { @Override public void hace() { va(""); } }; final Nota s = new Nota(); if (Motor.archivo(x, Escaner.lista(c), s)) Apps.suelto(c, x, Escaner.lista(c), s);
        return new Hace() { @Override public void hace() {
            atras(0); der.addView(txt(visible(x.getName()), 21, Color.WHITE, true)); der.addView(txt(visible(x.getParent()) + " · " + android.text.format.Formatter.formatShortFileSize(c, x.length()), 13, GRIS, false)); hueco(); caja(getString(s.n == Motor.MAL ? R.string.f_mal : s.n == Motor.OJO ? R.string.v_ojo : R.string.v_bien), razones(s.r), s.n == 0 ? CELESTE : color(s.n));
            fija(getString(R.string.f_borra), getString(R.string.f_borra2), new Runnable() { @Override public void run() { boolean y = x.delete(); if (y) android.media.MediaScannerConnection.scanFile(c, new String[]{p}, null, null); Toast.makeText(c, y ? R.string.f_ya : R.string.f_no, Toast.LENGTH_LONG).show(); va(""); } });
            if (s.n == Motor.OJO) fila(null, getString(R.string.b_fio), getString(R.string.f_fio2), 0, new Runnable() { @Override public void run() { if (robado()) return; Set<String> l = new HashSet<String>(sueltos(c)); l.add(p); getSharedPreferences("fio", 0).edit().putStringSet("/archivos", l).apply(); va(""); } });
        } };
    }
    Hace usos(final Context c) throws Exception {
        final List<Apps.Uso> l = Apps.usos(c); final List<Cosa> s = new ArrayList<Cosa>(); final PackageManager q = getPackageManager(); for (Apps.Uso u : l) { ApplicationInfo a; try { a = q.getApplicationInfo(u.p, 0); } catch (PackageManager.NameNotFoundException e) { continue; } Cosa z = new Cosa(); z.a = u.p; z.n = (a.flags & ApplicationInfo.FLAG_SYSTEM) != 0 ? 1 : 0; z.t = String.valueOf(q.getApplicationLabel(a)); z.d = getString(u.que) + " · " + hace(u.t) + (z.n == 1 ? " · " + getString(R.string.deserie) : ""); z.i = q.getApplicationIcon(a); s.add(z); if (s.size() == 60) break; }
        return new Hace() { @Override public void hace() { atras(R.string.u); if (s.isEmpty()) der.addView(txt(getString(R.string.u0), 16, GRIS, false)); for (final Cosa z : s) fila(z.i, z.t, z.d, 0, new Runnable() { @Override public void run() { deLista = false; if (z.n == 0) va("app:" + z.a); else abre(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + z.a)), null); } }); } };
    }
    Hace sistema(final Context c) {
        final Set<String> l = Sistema.cambios(c); final SharedPreferences p = Escaner.p(c); final long desde = p.getLong("desde", 0), visto = p.getLong("visto", 0); final int n = p.getInt("piezas", 0), se = Sistema.selinux(); final boolean pub = Motor.PUBLICAS.contains(Apps.cert(getPackageManager(), "android")); final String su = Sistema.root(), par = Build.VERSION.SDK_INT >= 23 ? Build.VERSION.SECURITY_PATCH : "";
        return new Hace() { @Override public void hace() {
            atras(R.string.s); if (!l.isEmpty()) { StringBuilder s = new StringBuilder(getString(R.string.s_mal2)); int k = 0; for (String x : l) if (k++ < 15) s.append("\n").append(x); if (l.size() > 15) s.append("\n…"); caja(getString(R.string.s_mal), s.toString(), ROJO); }
            else caja(getString(visto == 0 ? R.string.s_aun : R.string.s_int), visto == 0 ? getString(R.string.s_int0) : getString(R.string.s_int1, n, DateUtils.formatDateTime(c, desde, DateUtils.FORMAT_SHOW_DATE | DateUtils.FORMAT_SHOW_YEAR)), visto == 0 ? 0 : CELESTE);
            if (!l.isEmpty()) fila(null, getString(R.string.s_yo), getString(R.string.s_yo2), 0, new Runnable() { @Override public void run() { if (robado()) return; Sistema.olvida(c); pinta(); } });
            if (se == 0) caja(getString(R.string.s_se), getString(R.string.s_se2), ROJO); if (su != null) caja(getString(R.string.s_su), getString(R.string.s_su2, su), OJO);
            if (pub) caja(getString(R.string.s_pub), getString(R.string.s_pub2), OJO); caja(getString(R.string.s_boot), getString(R.string.s_boot2), OJO); if (par.length() > 0) { String d = par; try { d = DateUtils.formatDateTime(c, new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).parse(par).getTime(), DateUtils.FORMAT_SHOW_DATE | DateUtils.FORMAT_SHOW_YEAR); } catch (java.text.ParseException e) { } caja(getString(R.string.s_par), getString(R.string.s_par2, d), 0); } if (se == 1) caja(getString(R.string.s_se1), getString(R.string.s_se12), 0);
        } };
    }
    Hace como() { return new Hace() { @Override public void hace() { atras(R.string.c); caja(getString(R.string.c_si), getString(R.string.c_si2), CELESTE); caja(getString(R.string.c_no), getString(R.string.c_no2), OJO); caja(getString(R.string.c_priv), getString(R.string.c_priv2), 0); caja(getString(R.string.c_de), getString(R.string.c_de2), 0); } }; }
    void actualiza() {
        Toast.makeText(this, R.string.bajando, Toast.LENGTH_SHORT).show(); final Context c = getApplicationContext(); new Thread() { @Override public void run() { int n = -1; try { n = Escaner.actualiza(c); } catch (Throwable e) { android.util.Log.e("Guardia", "lista", e); } final int k = n; h.post(new Runnable() { @Override public void run() { Toast.makeText(c, k < 0 ? getString(R.string.l_no) : getString(R.string.l_si, k), Toast.LENGTH_LONG).show(); pinta(); } }); } }.start();
    }

    CharSequence hace(long t) { return System.currentTimeMillis() - t < 60000 ? getString(R.string.ahora) : DateUtils.getRelativeTimeSpanString(t, System.currentTimeMillis(), DateUtils.MINUTE_IN_MILLIS); }

    // ---- piezas
    void hueco() { der.addView(new View(this), new LinearLayout.LayoutParams(1, dp(10))); }
    void atras(int t) { TextView v = txt("‹  " + getString(t == 0 ? R.string.volver : t), 19, t == 0 ? CELESTE : Color.WHITE, true); v.setMinHeight(dp(48)); v.setGravity(Gravity.CENTER_VERTICAL); v.setClickable(true); v.setContentDescription(getString(R.string.volver)); v.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View w) { onBackPressed(); } }); der.addView(v, new LinearLayout.LayoutParams(-1, -2)); if (Escaner.va) return; }
    void caja(String t, String d, int borde) { LinearLayout m = new LinearLayout(this); m.setOrientation(LinearLayout.VERTICAL); m.setPadding(dp(18), dp(12), dp(18), dp(13)); GradientDrawable g = forma(borde == 0 ? CAJA : 0, 18); if (borde != 0) g.setStroke(dp(1.5f), borde); m.setBackground(g); m.addView(txt(t, 16, borde == 0 ? Color.WHITE : borde, true)); TextView v = txt(d, 14.5f, 0xffd5e0e7, false); v.setPadding(0, dp(3), 0, 0); m.addView(v); pon(m); }
    void pon(View v) { LinearLayout.LayoutParams q = new LinearLayout.LayoutParams(-1, -2); q.bottomMargin = dp(9); der.addView(v, q); }
    LinearLayout textos(Drawable i, String t, String d, int c) { LinearLayout l = new LinearLayout(this); l.setGravity(Gravity.CENTER_VERTICAL); l.setPadding(dp(16), dp(11), dp(16), dp(12)); l.setMinimumHeight(dp(56)); if (i != null) { ImageView v = new ImageView(this); v.setImageDrawable(i); LinearLayout.LayoutParams q = new LinearLayout.LayoutParams(dp(36), dp(36)); q.rightMargin = dp(14); l.addView(v, q); } LinearLayout w = new LinearLayout(this); w.setOrientation(LinearLayout.VERTICAL); w.addView(txt(t, 17, Color.WHITE, true)); if (d.length() > 0) w.addView(txt(d, 14, c == 0 ? GRIS : c, false)); l.addView(w, new LinearLayout.LayoutParams(0, -2, 1)); return l; }
    void fila(Drawable i, String t, String d, int c, final Runnable r) { LinearLayout l = textos(i, t, d, c); l.setBackground(new RippleDrawable(android.content.res.ColorStateList.valueOf(0x3362c9f6), forma(CAJA, 18), forma(-1, 18))); l.setClickable(true); l.setFocusable(true); l.setContentDescription(t + ". " + d); l.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { r.run(); } }); pon(l); }
    /** Lo que no se puede deshacer se mantiene pulsado. */
    void fija(String t, String d, final Runnable r) {
        final FrameLayout m = new FrameLayout(this); m.setBackground(forma(CAJA, 18)); m.setClipToOutline(true); final View ll = new View(this); ll.setBackgroundColor(0x55ff8a8a); ll.setPivotX(0); ll.setScaleX(0); m.addView(ll, new FrameLayout.LayoutParams(-1, 0)); m.addView(textos(null, t, d, 0)); m.setClickable(true); m.setFocusable(true); m.setContentDescription(t + ". " + d);
        final Runnable ya = new Runnable() { @Override public void run() { m.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); r.run(); } };
        m.setOnTouchListener(new View.OnTouchListener() { @Override public boolean onTouch(View v, MotionEvent e) { int a = e.getActionMasked(); if (a == MotionEvent.ACTION_DOWN) { ll.getLayoutParams().height = m.getHeight(); ll.requestLayout(); ll.animate().scaleX(1).setDuration(PULSA).start(); h.postDelayed(ya, PULSA); } else if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL) { h.removeCallbacks(ya); ll.animate().scaleX(0).setDuration(180).start(); } return true; } }); pon(m);
    }
    void abre(Intent a, Intent b) { try { startActivity(a); } catch (RuntimeException e) { if (b != null) abre(b, null); else Toast.makeText(this, R.string.no, Toast.LENGTH_LONG).show(); } }
}
