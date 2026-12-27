package com.armpal.palos;

import android.app.Notification;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import org.json.JSONArray;
import org.json.JSONObject;

/** Notificaciones para el panel. Se quedan en el móvil: nunca van a la nube ni salen a internet. */
public class Notifs extends NotificationListenerService {
    static volatile Notifs me;
    @Override public void onListenerConnected() { me = this; }
    @Override public void onListenerDisconnected() { me = null; }
    @Override public void onDestroy() { me = null; super.onDestroy(); }
    @Override public void onNotificationPosted(StatusBarNotification n) { me = this; }
    @Override public void onNotificationRemoved(StatusBarNotification n) { }

    static boolean sale(StatusBarNotification n) {
        android.os.Bundle e = n.getNotification().extras;
        return !n.isOngoing() && (n.getNotification().flags & Notification.FLAG_GROUP_SUMMARY) == 0 && (e.getCharSequence(Notification.EXTRA_TITLE) != null || e.getCharSequence(Notification.EXTRA_TEXT) != null);
    }
    /** Pal se come los avisos: solo los que salen en el panel y se pueden quitar. */
    static void clear() {
        Notifs s = me;
        if (s == null) return;
        try {
            StatusBarNotification[] all = s.getActiveNotifications();
            int n = 0;
            if (all != null) for (StatusBarNotification x : all) if (n < 12 && sale(x)) { n++; if (x.isClearable()) s.cancelNotification(x.getKey()); }
        } catch (Exception e) { }
    }

    /** Lo que está sonando, o null. Sale del mismo permiso de los avisos. */
    static JSONObject musica() {
        Notifs s = me;
        if (s == null) return null;
        try {
            java.util.List<android.media.session.MediaController> l = ((android.media.session.MediaSessionManager) s.getSystemService(MEDIA_SESSION_SERVICE)).getActiveSessions(new android.content.ComponentName(s, Notifs.class));
            for (android.media.session.MediaController m : l) {
                android.media.MediaMetadata d = m.getMetadata(); android.media.session.PlaybackState p = m.getPlaybackState();
                CharSequence t = d == null ? null : d.getDescription().getTitle(), a = d == null ? null : d.getDescription().getSubtitle();
                if (t != null) return new JSONObject().put("t", t.toString()).put("a", a == null ? "" : a.toString()).put("p", p != null && p.getState() == android.media.session.PlaybackState.STATE_PLAYING);
            }
        } catch (Exception e) { }
        return null;
    }

    static JSONArray list() {
        JSONArray out = new JSONArray();
        Notifs s = me;
        if (s == null) return out;
        try {
            StatusBarNotification[] all = s.getActiveNotifications();
            if (all == null) return out;
            for (StatusBarNotification n : all) {
                if (out.length() >= 12 || !sale(n)) continue;
                CharSequence t = n.getNotification().extras.getCharSequence(Notification.EXTRA_TITLE), x = n.getNotification().extras.getCharSequence(Notification.EXTRA_TEXT);
                if (t == null && x == null) continue;
                String app = n.getPackageName();
                try { app = s.getPackageManager().getApplicationLabel(s.getPackageManager().getApplicationInfo(app, 0)).toString(); } catch (Exception e) { }
                out.put(new JSONObject().put("a", app).put("t", t == null ? "" : t.toString()).put("x", x == null ? "" : x.toString()));
            }
        } catch (Exception e) { }
        return out;
    }
}
