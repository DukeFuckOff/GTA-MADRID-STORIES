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

    static JSONArray list() {
        JSONArray out = new JSONArray();
        Notifs s = me;
        if (s == null) return out;
        try {
            StatusBarNotification[] all = s.getActiveNotifications();
            if (all == null) return out;
            for (StatusBarNotification n : all) {
                if (n.isOngoing() || out.length() >= 12 || (n.getNotification().flags & Notification.FLAG_GROUP_SUMMARY) != 0) continue;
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
