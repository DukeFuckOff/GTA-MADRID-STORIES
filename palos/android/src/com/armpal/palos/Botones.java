package com.armpal.palos;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;

/**
 * Recientes, Inicio y Atrás encima de las demás apps. Al salir de PalOS se ven unos segundos y se encogen en una raya abajo;
 * al tocarla vuelven. Encogidos casi no tapan, que ahí es donde muchas apps ponen lo de escribir.
 * Atrás lo hace Android por el servicio de accesibilidad (Teclas), que ni pide ni puede leer la pantalla.
 */
class Botones extends View {
    static final int REC = 0, INI = 1, ATR = 2, VE = 3000, SIGUE = 4000;
    final Edge e; final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); final Path t = new Path(); final RectF r = new RectF();
    boolean puesta, abierta, izda, grande, larga; int dedo = -1;
    final Runnable encoge = new Runnable() { @Override public void run() { if (dedo < 0) abre(false); } };
    final Runnable isla = new Runnable() { @Override public void run() { if (dedo >= 0 && boton().equals(pref().getString("isla", "home")) && e.isla()) { larga = true; toca(18); } } };
    final Runnable sale = new Runnable() { @Override public void run() { if (quiere()) { mete(); abre(true); } } };

    Botones(Edge e) { super(e); this.e = e; }
    SharedPreferences pref() { return e.getSharedPreferences("edge", 0); }

    /** Nunca con PalOS delante (tiene los suyos), ni en reposo, ni con el móvil bloqueado. */
    boolean quiere() { return pref().getBoolean("bot", true) && !Main.front && !e.propia && !e.panelOn && Aod.me == null && !Aod.locked(e); }
    void mira() {
        removeCallbacks(sale); e.panel.removeCallbacks(sale); izda = pref().getBoolean("botizda", false); grande = pref().getBoolean("botgra", false);
        if (!quiere()) { quita(); return; }
        if (puesta) coloca(); else e.panel.postDelayed(sale, 500); // al pasar de una pantalla nuestra a otra no tiene que asomar
    }
    void quita() { if (e.panel != null) e.panel.removeCallbacks(sale); removeCallbacks(encoge); removeCallbacks(isla); dedo = -1; if (puesta) { puesta = false; e.wm.removeView(this); } }
    WindowManager.LayoutParams sitio() {
        WindowManager.LayoutParams q = e.params(abierta ? 3 * ancho() + e.dp(12) : e.dp(120), abierta ? e.dp(grande ? 60 : 50) : e.dp(18), WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL);
        q.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL; return q;
    }
    int ancho() { return e.dp(grande ? 82 : 68); }
    void mete() { if (puesta) return; abierta = true; try { e.wm.addView(this, sitio()); puesta = true; } catch (RuntimeException x) { puesta = false; } }
    void coloca() { if (puesta) try { e.wm.updateViewLayout(this, sitio()); invalidate(); } catch (RuntimeException x) { } }
    void abre(boolean si) { removeCallbacks(encoge); abierta = si; coloca(); if (si) postDelayed(encoge, VE); setContentDescription(e.getString(si ? R.string.bot : R.string.botmas)); }

    int cual(int i) { return i == 1 ? INI : izda == (i == 0) ? ATR : REC; }
    String boton() { int k = cual(dedo); return k == REC ? "rec" : k == INI ? "home" : "back"; }
    void toca(int ms) { ((android.os.Vibrator) e.getSystemService(Context.VIBRATOR_SERVICE)).vibrate(ms); }

    @Override protected void onDraw(Canvas c) {
        float d = e.dens, w = getWidth(), h = getHeight(); p.setStyle(Paint.Style.FILL);
        if (!abierta) { // blanca con borde oscuro: se ve sobre cualquier fondo
            r.set(w / 2 - 44 * d, h - 10 * d, w / 2 + 44 * d, h - 4 * d); p.setColor(0x990d1b26); c.drawRoundRect(r, 3 * d, 3 * d, p); r.inset(d, d); p.setColor(0xddffffff); c.drawRoundRect(r, 2 * d, 2 * d, p); return;
        }
        r.set(2 * d, 2 * d, w - 2 * d, h - 4 * d); p.setColor(0xe60d1b26); c.drawRoundRect(r, r.height() / 2, r.height() / 2, p);
        float z = (w - 12 * d) / 3, y = r.centerY(), g = grande ? 1.25f : 1;
        for (int i = 0; i < 3; i++) {
            float x = 6 * d + z * (i + .5f); int k = cual(i);
            if (i == dedo) { p.setStyle(Paint.Style.FILL); p.setColor(0x4062c9f6); c.drawCircle(x, y, r.height() / 2 - 2 * d, p); }
            p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2.4f * d); p.setStrokeCap(Paint.Cap.ROUND); p.setStrokeJoin(Paint.Join.ROUND); p.setColor(i == dedo ? 0xff62c9f6 : 0xffffffff);
            if (k == REC) c.drawLine(x - 8 * d * g, y, x + 8 * d * g, y, p); else if (k == INI) c.drawCircle(x, y, 7.5f * d * g, p);
            else { t.reset(); t.moveTo(x + 5 * d * g, y - 8 * d * g); t.lineTo(x - 6 * d * g, y); t.lineTo(x + 5 * d * g, y + 8 * d * g); c.drawPath(t, p); }
        }
    }
    @Override public boolean onTouchEvent(MotionEvent m) {
        int a = m.getActionMasked();
        if (!abierta) { if (a == MotionEvent.ACTION_DOWN) { toca(8); dedo = -1; abre(true); } return true; }
        int i = Math.max(0, Math.min(2, (int) (m.getX() / (getWidth() / 3f))));
        if (a == MotionEvent.ACTION_DOWN) { removeCallbacks(encoge); dedo = i; larga = false; toca(8); postDelayed(isla, 450); invalidate(); }
        else if (a == MotionEvent.ACTION_MOVE) { if (dedo >= 0 && (i != dedo || m.getY() < -e.dp(24))) { dedo = -1; removeCallbacks(isla); invalidate(); } }
        else if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL) {
            removeCallbacks(isla); int k = dedo < 0 || larga || a == MotionEvent.ACTION_CANCEL ? -1 : cual(dedo); dedo = -1; invalidate(); removeCallbacks(encoge); postDelayed(encoge, SIGUE); if (k >= 0) haz(k);
        }
        return true;
    }
    void haz(int k) {
        if (Aod.locked(e)) return;
        if (k == ATR) {
            if (Teclas.atras()) return;
            android.widget.Toast.makeText(e, R.string.botatras, android.widget.Toast.LENGTH_LONG).show();
            try { e.startActivity(new Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (RuntimeException x) { }
            return;
        }
        if (k == REC) Main.orden = "rec";
        try { e.startActivity(new Intent(e, Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (RuntimeException x) { Main.orden = null; }
    }
}
