package com.armpal.palos;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

/** El temporizador. Lo despierta Android, así que no depende de que PalOS esté abierto. */
public class Timbre extends BroadcastReceiver {
    static final int ID = 7;
    static final long[] VIBRA = {0, 400, 250, 400, 250, 700};

    static void set(Context c, long ms) {
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Timbre.class), PendingIntent.FLAG_UPDATE_CURRENT);
        a.cancel(p);
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(ID);
        if (ms <= 0) return;
        // como un despertador: exacto también con el móvil dormido
        a.setAlarmClock(new AlarmManager.AlarmClockInfo(System.currentTimeMillis() + ms, open(c)), p);
    }
    static PendingIntent open(Context c) { return PendingIntent.getActivity(c, 1, new Intent(c, Main.class), PendingIntent.FLAG_UPDATE_CURRENT); }

    @Override public void onReceive(Context c, Intent i) {
        Uri s = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (s == null) s = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        AudioAttributes at = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build();
        NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("timbre", "Temporizador", NotificationManager.IMPORTANCE_HIGH);
            ch.setSound(s, at); ch.enableVibration(true); ch.setVibrationPattern(VIBRA);
            m.createNotificationChannel(ch);
            b = new Notification.Builder(c, "timbre");
        } else b = new Notification.Builder(c).setSound(s, at).setVibrate(VIBRA).setPriority(Notification.PRIORITY_MAX);
        Notification n = b.setSmallIcon(R.drawable.stat).setContentTitle("¡Tiempo!").setContentText("Toca para pararlo").setCategory(Notification.CATEGORY_ALARM).setAutoCancel(true).setContentIntent(open(c)).build();
        n.flags |= Notification.FLAG_INSISTENT; // suena hasta que lo toques o lo quites
        m.notify(ID, n);
    }
}
