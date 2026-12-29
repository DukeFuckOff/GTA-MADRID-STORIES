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

    /** Lo que se ha comido Pal, por si te arrepientes. Solo en memoria: al reiniciar no queda nada. */
    static final java.util.LinkedList<JSONObject> comidos = new java.util.LinkedList<JSONObject>();
    static String nombre(String p) { try { android.content.pm.PackageManager m = me.getPackageManager(); return m.getApplicationLabel(m.getApplicationInfo(p, 0)).toString(); } catch (Exception e) { return p; } }
    static void come(StatusBarNotification n) {
        android.os.Bundle e = n.getNotification().extras; CharSequence t = e.getCharSequence(Notification.EXTRA_TITLE), x = e.getCharSequence(Notification.EXTRA_TEXT);
        synchronized (comidos) { try { comidos.addFirst(new JSONObject().put("a", nombre(n.getPackageName())).put("t", t == null ? "" : t.toString()).put("x", x == null ? "" : x.toString()).put("h", System.currentTimeMillis())); } catch (org.json.JSONException z) { } while (comidos.size() > 20) comidos.removeLast(); }
    }
    static String comidos() { synchronized (comidos) { return new JSONArray(comidos).toString(); } }

    /** Un aviso suelto, por su clave. */
    static StatusBarNotification busca(String k) { Notifs s = me; if (s == null || k == null) return null; try { StatusBarNotification[] a = s.getActiveNotifications(new String[]{k}); return a == null || a.length == 0 ? null : a[0]; } catch (RuntimeException e) { return null; } }
    /** El botón de contestar que trae el propio aviso, si lo trae: el de Android 7+ o el que hacen para relojes. */
    static Notification.Action responder(Notification n) {
        java.util.List<Notification.Action> l = new java.util.ArrayList<Notification.Action>(); if (n.actions != null) l.addAll(java.util.Arrays.asList(n.actions)); l.addAll(new Notification.WearableExtender(n).getActions());
        for (Notification.Action a : l) if (a.actionIntent != null && a.getRemoteInputs() != null) for (android.app.RemoteInput r : a.getRemoteInputs()) if (r.getAllowFreeFormInput()) return a;
        return null;
    }
    /** quita, abre o responde. La respuesta se la damos a la app que mandó el aviso; PalOS no la guarda ni la envía. */
    static boolean cmd(android.content.Context c, String op, String k, String t) {
        StatusBarNotification n = busca(k); Notifs s = me; if (n == null || s == null) return false;
        try {
            if (op.equals("quita")) { if (!n.isClearable()) return false; come(n); s.cancelNotification(k); return true; }
            if (op.equals("abre")) { android.app.PendingIntent p = n.getNotification().contentIntent; if (p == null) return false; p.send(); if ((n.getNotification().flags & Notification.FLAG_AUTO_CANCEL) != 0) s.cancelNotification(k); return true; }
            if (!op.equals("responde") || t == null || t.trim().isEmpty() || t.length() > 2000) return false;
            Notification.Action a = responder(n.getNotification()); if (a == null) return false;
            android.os.Bundle b = new android.os.Bundle(); for (android.app.RemoteInput r : a.getRemoteInputs()) if (r.getAllowFreeFormInput()) b.putCharSequence(r.getResultKey(), t);
            android.content.Intent i = new android.content.Intent(); android.app.RemoteInput.addResultsToIntent(a.getRemoteInputs(), i, b); a.actionIntent.send(c, 0, i); return true;
        } catch (Exception e) { return false; }
    }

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
            if (all != null) for (StatusBarNotification x : all) if (n < 12 && sale(x)) { n++; if (x.isClearable()) { come(x); s.cancelNotification(x.getKey()); } }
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
                out.put(new JSONObject().put("a", app).put("t", t == null ? "" : t.toString()).put("x", x == null ? "" : x.toString()).put("k", n.getKey()).put("o", n.getNotification().contentIntent != null).put("q", n.isClearable()).put("r", responder(n.getNotification()) != null));
            }
        } catch (Exception e) { }
        return out;
    }
}
