package com.armpal.palos;

import android.app.*;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Vibrator;
import java.io.File;

/** La alarma mientras suena, con el sonido del tema. A los diez minutos se rinde y lo deja apuntado. */
public class Sonando extends Service implements Runnable {
    static Sonando me; MediaPlayer p; String t = "Alarma"; final Handler h = new Handler();
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int f, int id) {
        String op = i == null ? "para" : i.getStringExtra("op"); if (i != null && i.getStringExtra("t") != null) t = i.getStringExtra("t"); me = this; aviso(false);
        if (op != null) { if (op.equals("luego")) Citas.luego(this); fin(); return START_NOT_STICKY; }
        toca(); h.removeCallbacks(this); h.postDelayed(this, 600000); return START_NOT_STICKY;
    }
    PendingIntent boton(String q, int n) { return PendingIntent.getService(this, n, new Intent(this, Sonando.class).putExtra("op", q), PendingIntent.FLAG_UPDATE_CURRENT); }
    void aviso(boolean perdida) {
        NotificationManager m = (NotificationManager) getSystemService(NOTIFICATION_SERVICE); Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) { NotificationChannel ch = new NotificationChannel("alarma", "Alarmas", NotificationManager.IMPORTANCE_HIGH); ch.setSound(null, null); m.createNotificationChannel(ch); b = new Notification.Builder(this, "alarma"); } else b = new Notification.Builder(this).setPriority(Notification.PRIORITY_MAX);
        b.setSmallIcon(R.drawable.stat).setContentTitle(t).setContentText(perdida ? "Ha sonado diez minutos y no has contestado" : "Sonando").setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC);
        if (perdida) { m.notify(6, b.setAutoCancel(true).setContentIntent(Timbre.open(this)).build()); return; }
        PendingIntent a = PendingIntent.getActivity(this, 6, new Intent(this, Suena.class).putExtra("t", t).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION), PendingIntent.FLAG_UPDATE_CURRENT);
        startForeground(5, b.setOngoing(true).setContentIntent(a).setFullScreenIntent(a, true).addAction(0, "9 min más", boton("luego", 21)).addAction(0, "Parar", boton("para", 22)).build());
    }
    @SuppressWarnings("deprecation") void toca() {
        calla(); File f = Tonos.de(this, "alarma"); Uri u = f.exists() ? Uri.fromFile(f) : RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM); if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        ((Vibrator) getSystemService(VIBRATOR_SERVICE)).vibrate(new long[]{0, 500, 700}, 0);
        try { p = new MediaPlayer(); p.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build()); p.setDataSource(this, u); p.setLooping(true); p.prepare(); p.start(); } catch (Exception e) { p = null; }
    }
    void calla() { ((Vibrator) getSystemService(VIBRATOR_SERVICE)).cancel(); if (p != null) { p.release(); p = null; } }
    void fin() { calla(); h.removeCallbacks(this); if (Suena.me != null) Suena.me.finish(); stopForeground(true); stopSelf(); }
    @Override public void run() { fin(); aviso(true); }
    @Override public void onDestroy() { calla(); if (me == this) me = null; super.onDestroy(); }
}
