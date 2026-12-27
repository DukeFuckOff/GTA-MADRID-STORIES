package com.armpal.palos;

import android.app.*;
import android.content.*;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.provider.MediaStore;
import android.database.Cursor;
import org.json.JSONArray;
import org.json.JSONObject;

/** El tocadiscos: sigue sonando con la pantalla apagada y obedece a cascos, panel y bloqueo. */
@SuppressWarnings("deprecation")
public class Disco extends Service implements MediaPlayer.OnCompletionListener, MediaPlayer.OnPreparedListener, MediaPlayer.OnErrorListener, AudioManager.OnAudioFocusChangeListener {
    static volatile Disco me;
    long[] ids = new long[0]; int i, fallos; String t = "", a = ""; MediaPlayer p; MediaSession s; AudioManager am; boolean listo, volver;
    final BroadcastReceiver cascos = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent x) { if (suena()) pausa(false); } }; // al quitar los cascos, silencio

    static void cmd(Context c, String op, String a) {
        if (op.equals("disco") && me == null) return;
        Intent x = new Intent(c, Disco.class).putExtra("op", op).putExtra("a", a);
        if (Build.VERSION.SDK_INT >= 26 && op.equals("toca")) c.startForegroundService(x); else try { c.startService(x); } catch (IllegalStateException e) { }
    }
    static JSONObject json() {
        Disco d = me; if (d == null || d.ids.length == 0) return null;
        try { return new JSONObject().put("id", d.ids[d.i]).put("t", d.t).put("a", d.a).put("p", d.suena()).put("d", d.listo ? d.p.getDuration() : 0).put("ms", d.listo ? d.p.getCurrentPosition() : 0); } catch (Exception e) { return null; }
    }
    boolean suena() { try { return listo && p.isPlaying(); } catch (IllegalStateException e) { return false; } }

    @Override public IBinder onBind(Intent x) { return null; }
    @Override public void onCreate() {
        super.onCreate(); me = this; am = (AudioManager) getSystemService(AUDIO_SERVICE);
        s = new MediaSession(this, "PalOS"); s.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        s.setCallback(new MediaSession.Callback() { @Override public void onPlay() { pausa(true); } @Override public void onPause() { pausa(false); } @Override public void onSkipToNext() { salta(1); } @Override public void onSkipToPrevious() { salta(-1); } @Override public void onStop() { stopSelf(); } });
        registerReceiver(cascos, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY)); aviso();
    }
    @Override public int onStartCommand(Intent x, int f, int id) {
        String op = x == null ? null : x.getStringExtra("op"), q = x == null ? null : x.getStringExtra("a"); if (op == null) { stopSelf(); return START_NOT_STICKY; }
        try {
            if (op.equals("toca")) { aviso(); JSONObject j = new JSONObject(q); JSONArray l = j.getJSONArray("ids"); long[] n = new long[l.length()]; for (int k = 0; k < n.length; k++) n[k] = l.getLong(k); if (n.length == 0) return START_NOT_STICKY; ids = n; i = Math.max(0, Math.min(n.length - 1, j.getInt("i"))); fallos = 0; pon(); }
            else if (q.equals("pausa")) pausa(!suena()); else if (q.equals("sig")) salta(1); else if (q.equals("ant")) salta(-1); else if (q.equals("fuera")) stopSelf();
        } catch (Exception e) { }
        return START_NOT_STICKY;
    }
    void salta(int n) { if (ids.length == 0) return; if (n < 0 && listo && p.getCurrentPosition() > 4000) { p.seekTo(0); return; } i = (i + n + ids.length) % ids.length; pon(); }
    void pon() {
        listo = false; if (p != null) p.release(); p = new MediaPlayer(); t = "Canción"; a = ""; Uri u = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, ids[i]);
        Cursor q = getContentResolver().query(u, new String[]{"title", "artist"}, null, null, null); if (q != null) try { if (q.moveToFirst()) { t = q.getString(0); a = q.getString(1); if (a == null || a.equals("<unknown>")) a = ""; } } finally { q.close(); }
        try { p.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build()); p.setWakeMode(this, android.os.PowerManager.PARTIAL_WAKE_LOCK); p.setOnCompletionListener(this); p.setOnPreparedListener(this); p.setOnErrorListener(this); p.setDataSource(this, u); p.prepareAsync(); } catch (Exception e) { onError(p, 0, 0); }
        aviso();
    }
    @Override public void onPrepared(MediaPlayer m) { if (m != p) return; listo = true; fallos = 0; pausa(true); }
    @Override public void onCompletion(MediaPlayer m) { if (m == p && listo) salta(1); }
    @Override public boolean onError(MediaPlayer m, int x, int y) { listo = false; if (++fallos >= Math.min(ids.length, 5)) { Casa.dice("nada", "No puedo leer esa canción"); stopSelf(); } else salta(1); return true; }
    void pausa(boolean toca) {
        if (!listo) return; volver = false; if (toca) { if (am.requestAudioFocus(this, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return; p.setVolume(1, 1); p.start(); } else p.pause(); aviso(); Main.manda("casa('disco',{})");
    }
    @Override public void onAudioFocusChange(int f) {
        if (!listo) return; if (f == AudioManager.AUDIOFOCUS_GAIN) { p.setVolume(1, 1); if (volver) pausa(true); } else if (f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) p.setVolume(.25f, .25f); else { boolean v = suena() && f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT; if (suena()) pausa(false); volver = v; }
    }
    PendingIntent boton(String q, int n) { return PendingIntent.getService(this, n, new Intent(this, Disco.class).putExtra("op", "disco").putExtra("a", q), PendingIntent.FLAG_UPDATE_CURRENT); }
    void aviso() {
        boolean k = suena(); s.setActive(true);
        s.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS).setState(k ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, listo ? p.getCurrentPosition() : 0, 1f).build());
        s.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, t).putString(MediaMetadata.METADATA_KEY_ARTIST, a).build());
        Notification.Builder b; if (Build.VERSION.SDK_INT >= 26) { NotificationChannel ch = new NotificationChannel("disco", "Música", NotificationManager.IMPORTANCE_LOW); ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch); b = new Notification.Builder(this, "disco"); } else b = new Notification.Builder(this).setPriority(Notification.PRIORITY_LOW);
        b.setSmallIcon(R.drawable.stat).setContentTitle(t.isEmpty() ? "Música" : t).setContentText(a).setShowWhen(false).setOngoing(k).setVisibility(Notification.VISIBILITY_PUBLIC).setContentIntent(Timbre.open(this)).setDeleteIntent(boton("fuera", 14))
            .addAction(android.R.drawable.ic_media_previous, "Anterior", boton("ant", 11)).addAction(k ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play, k ? "Pausar" : "Seguir", boton("pausa", 12)).addAction(android.R.drawable.ic_media_next, "Siguiente", boton("sig", 13))
            .setStyle(new Notification.MediaStyle().setMediaSession(s.getSessionToken()).setShowActionsInCompactView(0, 1, 2));
        startForeground(3, b.build()); if (!k && listo) stopForeground(false);
    }
    @Override public void onDestroy() { me = null; unregisterReceiver(cascos); if (p != null) p.release(); listo = false; am.abandonAudioFocus(this); s.release(); stopForeground(true); super.onDestroy(); }
}
