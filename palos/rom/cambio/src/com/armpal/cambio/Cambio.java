package com.armpal.cambio;

import android.app.Activity;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.os.*;
import android.view.*;
import android.widget.*;

/** Cambiar de OS: salir de PalOS cuando quieras. Aquí no se borra ni se instala nada: solo se lleva al sitio donde se hace, y lo que reinicia hay que mantenerlo pulsado. */
public class Cambio extends Activity {
    static final int CELESTE = 0xff62c9f6, FONDO = 0xff05080b, CAJA = 0xff10181f, GRIS = 0xff9db0bc, OJO = 0xffffc46b, PULSA = 1800, MINIMA = 50;
    Typeface f; final Handler h = new Handler(); boolean dentro; TextView bat; View salta; ScrollView sc;

    // ---- el móvil de pruebas: Galaxy J7 2017 (SM-J730F)
    static String prop(String k) { try { return (String) Class.forName("android.os.SystemProperties").getMethod("get", String.class).invoke(null, k); } catch (Exception e) { return ""; } }
    static String cargador() { String b = prop("ro.boot.bootloader"); return b.length() > 0 ? b : Build.BOOTLOADER == null ? "" : Build.BOOTLOADER; }
    static boolean esJ7() { return cargador().startsWith("J730F") || cargador().length() < 8 && Build.DEVICE.startsWith("j7y17lte"); }
    /** El nivel del cargador: J730FXXU8CUE8 es un 8. Un firmware con menos no entra. */
    static String nivel() { String b = cargador(); return b.matches("J730F[A-Z]{3}[0-9A-Z]{5}") ? b.substring(8, 9) : null; }

    int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    TextView txt(CharSequence s, float t, int c, boolean g) { TextView v = new TextView(this); v.setText(s); v.setTextSize(2, t); v.setTextColor(c); v.setTypeface(f, g ? Typeface.BOLD : Typeface.NORMAL); v.setLineSpacing(0, 1.08f); return v; }
    TextView txt(int s, float t, int c, boolean g) { return txt(getString(s), t, c, g); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); f = Typeface.createFromAsset(getAssets(), "g.ttf"); getWindow().setBackgroundDrawable(new ColorDrawable(FONDO));
        if (b != null && b.getBoolean("dentro")) samsung(); else inicio();
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putBoolean("dentro", dentro); }
    @Override public void onBackPressed() { if (dentro) inicio(); else super.onBackPressed(); }

    LinearLayout hoja(int t, int s) {
        h.removeCallbacksAndMessages(null); LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setPadding(dp(28), dp(20), dp(28), dp(24));
        l.addView(txt(t, 27, Color.WHITE, true)); TextView v = txt(s, 14.5f, GRIS, false); v.setPadding(0, dp(3), 0, dp(14)); l.addView(v);
        sc = new ScrollView(this); sc.setBackgroundColor(FONDO); sc.setFillViewport(true); sc.addView(l); setContentView(sc); return l;
    }
    void inicio() {
        dentro = false; LinearLayout l = hoja(R.string.t, R.string.s);
        fila(l, getString(R.string.a), getString(R.string.a2), new Runnable() { @Override public void run() { va("android.settings.HOME_SETTINGS", "android.settings.MANAGE_DEFAULT_APPS_SETTINGS"); } }, false);
        fila(l, getString(R.string.d), getString(R.string.d2), new Runnable() { @Override public void run() { borra(); } }, false);
        if (esJ7()) fila(l, getString(R.string.c), getString(R.string.c1), new Runnable() { @Override public void run() { samsung(); } }, false);
        fila(l, getString(R.string.b), getString(R.string.b2), new Runnable() { @Override public void run() { reinicia("recovery"); } }, true);
        if (!esJ7() && Build.MANUFACTURER.equalsIgnoreCase("samsung")) fila(l, getString(R.string.c), getString(R.string.c2), new Runnable() { @Override public void run() { reinicia("download"); } }, true);
        TextView n = txt(R.string.n, 13, GRIS, false); n.setPadding(0, dp(12), 0, 0); l.addView(n);
    }

    // ---- volver al Android de Samsung, solo en el J7
    static final int[] PASOS = { R.string.p1, R.string.p2, R.string.p3, R.string.p4 };
    SharedPreferences guardado() { return getSharedPreferences("volver", 0); }
    void samsung() {
        if (Math.abs(System.currentTimeMillis() - guardado().getLong("t", 0)) > 86400000L) guardado().edit().clear().apply(); // lo marcado vale un día
        dentro = true; final LinearLayout l = hoja(R.string.c, R.string.v);
        String n = nivel(), b = cargador();
        caja(l, getString(R.string.m), "SM-J730F" + (b.length() > 0 ? " · " + b : "") + "\n" + (n != null ? getString(R.string.m2, n) : getString(R.string.m3)), CELESTE);
        // ro.boot.warranty_bit no se mira: con otra ROM puesta no es de fiar. Con otro sistema puesto, el fusible ya ha saltado
        caja(l, "Knox · 0x1", getString(R.string.k1), OJO);
        TextView x = txt(R.string.q, 18, Color.WHITE, true); x.setPadding(0, dp(8), 0, dp(8)); l.addView(x);
        for (int i = 0; i < PASOS.length; i++) paso(l, "p" + i, i == 2 ? getString(PASOS[i], n != null ? n : "?") : getString(PASOS[i]));
        bat = txt("", 14.5f, GRIS, false); bat.setPadding(dp(4), dp(2), 0, dp(12)); l.addView(bat);
        fila(l, getString(R.string.e), getString(R.string.e2), new Runnable() { @Override public void run() { comparte(); } }, false);
        salta = fila(l, getString(R.string.r), getString(R.string.r2), new Runnable() { @Override public void run() { if (listo()) { guardado().edit().clear().commit(); reinicia("download"); } } }, true); mira();
    }
    void caja(LinearLayout l, String t, String d, int c) {
        LinearLayout m = new LinearLayout(this); m.setOrientation(LinearLayout.VERTICAL); m.setPadding(dp(18), dp(12), dp(18), dp(13)); GradientDrawable g = new GradientDrawable(); g.setColor(0); g.setStroke(dp(1.5f), c); g.setCornerRadius(dp(18)); m.setBackground(g);
        m.addView(txt(t, 16, c, true)); TextView v = txt(d, 14.5f, 0xffd5e0e7, false); v.setPadding(0, dp(3), 0, 0); m.addView(v); LinearLayout.LayoutParams q = new LinearLayout.LayoutParams(-1, -2); q.bottomMargin = dp(9); l.addView(m, q);
    }
    void paso(LinearLayout l, final String k, String t) {
        CheckBox c = new CheckBox(this); c.setText(t); c.setTextSize(2, 15.5f); c.setTextColor(Color.WHITE); c.setTypeface(f); c.setPadding(dp(8), dp(7), 0, dp(7)); c.setMinHeight(dp(48)); c.setButtonTintList(android.content.res.ColorStateList.valueOf(CELESTE));
        c.setChecked(guardado().getBoolean(k, false)); c.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() { @Override public void onCheckedChanged(CompoundButton b, boolean on) { guardado().edit().putBoolean(k, on).putLong("t", System.currentTimeMillis()).apply(); mira(); } }); l.addView(c);
    }
    int bateria() { Intent i = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED)); return i == null ? -1 : i.getIntExtra("level", -1) * 100 / Math.max(1, i.getIntExtra("scale", 100)); }
    boolean listo() { for (int i = 0; i < PASOS.length; i++) if (!guardado().getBoolean("p" + i, false)) return false; return bateria() >= MINIMA; }
    void mira() {
        if (!dentro || bat == null) return; int b = bateria(); bat.setText(getString(b >= MINIMA ? R.string.b5 : R.string.b6, b)); bat.setTextColor(b >= MINIMA ? GRIS : OJO);
        boolean y = listo(); salta.setAlpha(y ? 1 : .4f); salta.setEnabled(y); h.removeCallbacks(late); h.postDelayed(late, 5000);
    }
    final Runnable late = new Runnable() { @Override public void run() { mira(); } };
    /** En modo descarga la pantalla ya no puede ayudar: los pasos hay que tenerlos en el PC. */
    void comparte() {
        String n = nivel(); Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, getString(R.string.c)).putExtra(Intent.EXTRA_TEXT, getString(R.string.guia, cargador().length() > 0 ? cargador() : "?", n != null ? n : "?"));
        try { startActivity(Intent.createChooser(i, getString(R.string.e))); } catch (RuntimeException e) { Toast.makeText(this, R.string.no, Toast.LENGTH_LONG).show(); }
    }

    /** Una opción. Si `fija`, se llena mientras la mantienes pulsada y solo entonces hace algo. */
    View fila(LinearLayout l, String t, String d, final Runnable r, final boolean fija) {
        final FrameLayout m = new FrameLayout(this); GradientDrawable g = new GradientDrawable(); g.setColor(CAJA); g.setCornerRadius(dp(18)); m.setBackground(g); m.setClipToOutline(true);
        final View lleno = new View(this); lleno.setBackgroundColor(0x5562c9f6); lleno.setPivotX(0); lleno.setScaleX(0); m.addView(lleno, new FrameLayout.LayoutParams(-1, 0));
        LinearLayout c = new LinearLayout(this); c.setOrientation(LinearLayout.VERTICAL); c.setPadding(dp(18), dp(12), dp(18), dp(13));
        c.addView(txt(t, 18, Color.WHITE, true)); c.addView(txt(d, 14, GRIS, false)); if (fija) { TextView p = txt(R.string.p, 13, CELESTE, true); p.setPadding(0, dp(4), 0, 0); c.addView(p); } m.addView(c, new FrameLayout.LayoutParams(-1, -2));
        LinearLayout.LayoutParams q = new LinearLayout.LayoutParams(-1, -2); q.bottomMargin = dp(9); l.addView(m, q);
        m.setClickable(true); m.setFocusable(true); m.setContentDescription(t + ". " + d);
        if (!fija) { m.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { r.run(); } }); return m; }
        final Runnable ya = new Runnable() { @Override public void run() { m.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); r.run(); } };
        m.setOnTouchListener(new View.OnTouchListener() { @Override public boolean onTouch(View v, MotionEvent e) {
            int a = e.getActionMasked(); if (!v.isEnabled()) { if (a == MotionEvent.ACTION_UP) Toast.makeText(Cambio.this, R.string.falta, Toast.LENGTH_SHORT).show(); return true; }
            if (a == MotionEvent.ACTION_DOWN) { lleno.getLayoutParams().height = m.getHeight(); lleno.requestLayout(); lleno.animate().scaleX(1).setDuration(PULSA).setInterpolator(null).start(); h.postDelayed(ya, PULSA); }
            else if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL || a == MotionEvent.ACTION_MOVE && (e.getX() < 0 || e.getY() < 0 || e.getX() > v.getWidth() || e.getY() > v.getHeight())) { h.removeCallbacks(ya); lleno.animate().scaleX(0).setDuration(180).start(); }
            return true;
        } });
        return m;
    }
    void va(String... acciones) {
        for (String a : acciones) try { startActivity(new Intent(a)); return; } catch (RuntimeException e) { }
        try { startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS)); } catch (RuntimeException e) { Toast.makeText(this, R.string.no, Toast.LENGTH_LONG).show(); }
    }
    /** La pantalla «Sistema» de Ajustes, que es donde está el borrado. */
    void borra() { try { startActivity(new Intent().setClassName("com.android.settings", "com.android.settings.Settings$SystemDashboardActivity")); } catch (RuntimeException e) { va("android.settings.PRIVACY_SETTINGS"); } }
    void reinicia(final String a) {
        new Thread() { @Override public void run() { try { ((PowerManager) getSystemService(POWER_SERVICE)).reboot(a); } catch (RuntimeException e) { android.util.Log.e("Cambio", a, e); h.post(new Runnable() { @Override public void run() { Toast.makeText(Cambio.this, R.string.no, Toast.LENGTH_LONG).show(); } }); } } }.start();
    }
    @Override protected void onResume() { super.onResume(); mira(); }
    @Override protected void onPause() { super.onPause(); h.removeCallbacksAndMessages(null); }
}
