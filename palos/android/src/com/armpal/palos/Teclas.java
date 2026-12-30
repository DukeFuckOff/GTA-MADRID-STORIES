package com.armpal.palos;

import android.accessibilityservice.AccessibilityService;
import android.media.AudioManager;
import android.os.Handler;
import android.view.KeyEvent;
import android.view.accessibility.AccessibilityEvent;

/** Mantener una tecla de volumen en cualquier app, y el botón Atrás de los nuestros (Botones). Solo mira esas dos teclas: ni pide ni puede leer la pantalla. */
public class Teclas extends AccessibilityService {
    final Handler h = new Handler(); int musica, timbre; boolean abierta;
    final Runnable larga = new Runnable() { @Override public void run() { if (Edge.me == null || !Edge.me.isla()) return; abierta = true; vuelve(); } };

    /** ¿Es la tecla que se ha elegido para la isla? */
    static boolean mia(android.content.Context c, int k) { return (k == KeyEvent.KEYCODE_VOLUME_UP ? "up" : k == KeyEvent.KEYCODE_VOLUME_DOWN ? "down" : "-").equals(c.getSharedPreferences("edge", 0).getString("isla", "home")); }

    static Teclas yo;
    @Override protected void onServiceConnected() { yo = this; }
    static boolean atras() { return yo != null && yo.performGlobalAction(GLOBAL_ACTION_BACK); }

    @Override protected boolean onKeyEvent(KeyEvent e) {
        if (Main.front || !mia(this, e.getKeyCode())) return false; // con PalOS delante lo hace PalOS
        AudioManager a = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (e.getAction() == KeyEvent.ACTION_DOWN) {
            if (e.getRepeatCount() > 0) return abierta;
            h.removeCallbacks(larga); abierta = false; if (a.getMode() != AudioManager.MODE_NORMAL || Aod.me != null) return false;
            musica = a.getStreamVolume(AudioManager.STREAM_MUSIC); timbre = a.getStreamVolume(AudioManager.STREAM_RING); h.postDelayed(larga, 450);
        } else { h.removeCallbacks(larga); if (abierta) { abierta = false; h.postDelayed(new Runnable() { @Override public void run() { vuelve(); } }, 60); } }
        return false; // la tecla sigue su camino: un toque corto sube o baja como siempre
    }
    /** Lo que se movió el volumen mientras mantenías se deshace. */
    void vuelve() {
        AudioManager a = (AudioManager) getSystemService(AUDIO_SERVICE);
        try { if (a.getStreamVolume(AudioManager.STREAM_MUSIC) != musica) a.setStreamVolume(AudioManager.STREAM_MUSIC, musica, 0); if (a.getStreamVolume(AudioManager.STREAM_RING) != timbre) a.setStreamVolume(AudioManager.STREAM_RING, timbre, 0); } catch (SecurityException e) { }
    }
    @Override public void onAccessibilityEvent(AccessibilityEvent e) { }
    @Override public void onInterrupt() { }
    @Override public boolean onUnbind(android.content.Intent i) { yo = null; h.removeCallbacks(larga); return super.onUnbind(i); }
}
