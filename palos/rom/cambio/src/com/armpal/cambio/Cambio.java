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
    static final int CELESTE = 0xff62c9f6, FONDO = 0xff05080b, CAJA = 0xff10181f, GRIS = 0xff9db0bc, PULSA = 1800;
    Typeface f; final Handler h = new Handler();

    int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    TextView txt(int s, float t, int c, boolean g) { TextView v = new TextView(this); v.setText(s); v.setTextSize(2, t); v.setTextColor(c); v.setTypeface(f, g ? Typeface.BOLD : Typeface.NORMAL); v.setLineSpacing(0, 1.08f); return v; }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); f = Typeface.createFromAsset(getAssets(), "g.ttf");
        LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setPadding(dp(28), dp(20), dp(28), dp(24));
        l.addView(txt(R.string.t, 27, Color.WHITE, true)); TextView s = txt(R.string.s, 14.5f, GRIS, false); s.setPadding(0, dp(3), 0, dp(14)); l.addView(s);
        boolean sam = Build.MANUFACTURER.equalsIgnoreCase("samsung");
        fila(l, R.string.a, R.string.a2, new Runnable() { @Override public void run() { va("android.settings.HOME_SETTINGS", "android.settings.MANAGE_DEFAULT_APPS_SETTINGS"); } }, false);
        fila(l, R.string.d, R.string.d2, new Runnable() { @Override public void run() { borra(); } }, false);
        fila(l, R.string.b, R.string.b2, new Runnable() { @Override public void run() { reinicia("recovery"); } }, true);
        if (sam) fila(l, R.string.c, R.string.c2, new Runnable() { @Override public void run() { reinicia("download"); } }, true);
        TextView n = txt(R.string.n, 13, GRIS, false); n.setPadding(0, dp(12), 0, 0); l.addView(n);
        ScrollView v = new ScrollView(this); v.setBackgroundColor(FONDO); v.setFillViewport(true); v.addView(l); setContentView(v); getWindow().setBackgroundDrawable(new ColorDrawable(FONDO));
    }

    /** Una opción. Si `fija`, se llena mientras la mantienes pulsada y solo entonces hace algo. */
    void fila(LinearLayout l, int t, int d, final Runnable r, final boolean fija) {
        final FrameLayout m = new FrameLayout(this); GradientDrawable g = new GradientDrawable(); g.setColor(CAJA); g.setCornerRadius(dp(18)); m.setBackground(g); m.setClipToOutline(true);
        final View lleno = new View(this); lleno.setBackgroundColor(0x5562c9f6); lleno.setPivotX(0); lleno.setScaleX(0); m.addView(lleno, new FrameLayout.LayoutParams(-1, 0));
        LinearLayout c = new LinearLayout(this); c.setOrientation(LinearLayout.VERTICAL); c.setPadding(dp(18), dp(12), dp(18), dp(13));
        c.addView(txt(t, 18, Color.WHITE, true)); c.addView(txt(d, 14, GRIS, false)); if (fija) { TextView p = txt(R.string.p, 13, CELESTE, true); p.setPadding(0, dp(4), 0, 0); c.addView(p); } m.addView(c, new FrameLayout.LayoutParams(-1, -2));
        LinearLayout.LayoutParams q = new LinearLayout.LayoutParams(-1, -2); q.bottomMargin = dp(9); l.addView(m, q);
        m.setClickable(true); m.setFocusable(true); m.setContentDescription(getString(t) + ". " + getString(d));
        if (!fija) { m.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { r.run(); } }); return; }
        final Runnable ya = new Runnable() { @Override public void run() { m.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); r.run(); } };
        m.setOnTouchListener(new View.OnTouchListener() { @Override public boolean onTouch(View v, MotionEvent e) {
            int a = e.getActionMasked();
            if (a == MotionEvent.ACTION_DOWN) { lleno.getLayoutParams().height = m.getHeight(); lleno.requestLayout(); lleno.animate().scaleX(1).setDuration(PULSA).setInterpolator(null).start(); h.postDelayed(ya, PULSA); }
            else if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL || a == MotionEvent.ACTION_MOVE && (e.getX() < 0 || e.getY() < 0 || e.getX() > v.getWidth() || e.getY() > v.getHeight())) { h.removeCallbacks(ya); lleno.animate().scaleX(0).setDuration(180).start(); }
            return true;
        } });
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
    @Override protected void onPause() { super.onPause(); h.removeCallbacksAndMessages(null); }
}
