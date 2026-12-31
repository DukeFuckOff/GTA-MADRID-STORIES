package com.armpal.palos;

import android.accessibilityservice.AccessibilityService;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.ResolveInfo;
import android.os.Build;
import android.os.SystemClock;

/** Mantener el botón de encendido. Android no le da ese botón a ninguna app, pero avisa al sacar su menú: PalOS lo cierra y pone el suyo.
 *  Apagar de verdad solo puede el sistema. En la ROM lo hace PalOSCambio, que ya tiene ese permiso; si no, el último toque es en el menú de Android. */
class Energia {
    static final String REINICIO = "com.armpal.cambio.ENERGIA";
    static long pasa; // hasta cuándo se deja salir el de Android

    static boolean vale() { return Build.VERSION.SDK_INT < 31; } // desde Android 12 no se puede cerrar el suyo
    static boolean toca(boolean puesto, boolean vale, String motivo, long ahora, long pasa) { return puesto && vale && "globalactions".equals(motivo) && ahora >= pasa; }

    /** Android acaba de sacar su menú. Bloqueado o en una llamada se queda el suyo. */
    static void sale(final Edge e, String motivo) {
        if (!toca(e.getSharedPreferences("edge", 0).getBoolean("apa", true), vale(), motivo, SystemClock.elapsedRealtime(), pasa) || Aod.me != null || Aod.locked(e)) return;
        if (((android.media.AudioManager) e.getSystemService(Context.AUDIO_SERVICE)).getMode() != android.media.AudioManager.MODE_NORMAL) return;
        Main m = Main.me; if (Main.front && m != null) m.js("apaga()"); else { if (e.panelOn && !e.islaOn) e.hidePanel(); if (!e.abre("apaga()")) return; }
        for (int t : new int[]{40, 220, 600}) e.panel.postDelayed(new Runnable() { @Override public void run() { if (SystemClock.elapsedRealtime() >= pasa) cierra(e); } }, t);
    }
    @SuppressWarnings("deprecation") static void cierra(Context c) { try { c.sendBroadcast(new Intent(Intent.ACTION_CLOSE_SYSTEM_DIALOGS).addFlags(Intent.FLAG_RECEIVER_FOREGROUND)); } catch (RuntimeException e) { } }

    /** La app de la ROM que puede apagar, solo si es del sistema. */
    static Intent directo(Context c) {
        Intent i = new Intent(REINICIO).setPackage("com.armpal.cambio").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); ResolveInfo r = c.getPackageManager().resolveActivity(i, 0);
        return r != null && (r.activityInfo.applicationInfo.flags & ApplicationInfo.FLAG_SYSTEM) != 0 ? i : null;
    }
    /** ya: apaga PalOS. menu: abre el de Android. mano: hay que mantener el botón otra vez. */
    static String como(Context c) { return directo(c) != null ? "ya" : Teclas.yo != null ? "menu" : "mano"; }
    static void haz(Context c, String op) {
        Intent i = op.equals("android") ? null : directo(c); pasa = SystemClock.elapsedRealtime() + (i == null && Teclas.yo == null ? 15000 : 3000);
        if (i != null) try { c.startActivity(i.putExtra("op", op)); return; } catch (RuntimeException e) { }
        if (Teclas.yo != null) Teclas.yo.performGlobalAction(AccessibilityService.GLOBAL_ACTION_POWER_DIALOG);
    }
}
