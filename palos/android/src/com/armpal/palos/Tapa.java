package com.armpal.palos;

import android.content.Context;
import android.graphics.Rect;
import android.view.ViewTreeObserver;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Avisa a la página de cuánto tapa el teclado. A pantalla completa, Android 9 no encoge la ventana, así que hay que medirlo.
 *  Donde sí la encoge, la página se queda con su alto de siempre: si no, PalOS entero se haría pequeño al escribir. */
class Tapa extends FrameLayout implements ViewTreeObserver.OnGlobalLayoutListener {
    final WebView web; int an, al, antes = -1; final Rect r = new Rect(); final int[] p = new int[2];
    Tapa(Context c, WebView w) { super(c); web = w; addView(w, new LayoutParams(-1, -1)); }

    @Override protected void onMeasure(int w, int h) {
        int W = MeasureSpec.getSize(w), H = MeasureSpec.getSize(h); if (W != an) { an = W; al = H; } else if (H > al) al = H;
        super.onMeasure(w, MeasureSpec.makeMeasureSpec(al, MeasureSpec.EXACTLY)); setMeasuredDimension(W, H);
    }
    @Override protected void onAttachedToWindow() { super.onAttachedToWindow(); antes = -1; getViewTreeObserver().addOnGlobalLayoutListener(this); }
    @Override protected void onDetachedFromWindow() { getViewTreeObserver().removeOnGlobalLayoutListener(this); super.onDetachedFromWindow(); }
    /** Menos de un 15 % no es un teclado: es una barra de Android. */
    static int tapado(int fondo, int visible, int alto) { int t = fondo - visible; return alto <= 0 || t < alto * .15f ? 0 : Math.min(t, alto); }
    @Override public void onGlobalLayout() {
        int a = web.getHeight(); if (a <= 0) return; getWindowVisibleDisplayFrame(r); web.getLocationOnScreen(p);
        int t = tapado(p[1] + a, r.bottom, a); if (t == antes) return; antes = t;
        web.evaluateJavascript("window.PalUI&&PalUI.teclado&&PalUI.teclado(" + (float) t / a + ")", null);
    }
}
