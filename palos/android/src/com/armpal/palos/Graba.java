package com.armpal.palos;

import android.app.*;
import android.content.*;
import android.media.*;
import android.net.Uri;
import android.os.*;
import java.io.*;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.*;

/** La grabadora. El micro solo se abre al tocar el botón rojo, y mientras graba hay un aviso fijo con «Parar». Guarda en la carpeta Grabaciones del móvil. */
public class Graba extends Service {
    static volatile Graba me; static MediaPlayer oye; static String sue;
    MediaRecorder r; File tmp; long t0, antes; boolean pausa;

    static JSONObject json() { Graba g = me; if (g == null || g.r == null) return null; try { return new JSONObject().put("ms", g.ms()).put("p", g.pausa); } catch (JSONException e) { return null; } }
    static String mira() {
        JSONObject o = json(); if (o == null) return "{\"on\":false}"; Graba g = me; double a = 0; try { if (g != null && !g.pausa) a = g.r.getMaxAmplitude() / 32767.0; } catch (RuntimeException e) { }
        try { return o.put("on", true).put("pp", Build.VERSION.SDK_INT >= 24).put("a", a).toString(); } catch (JSONException e) { return "{\"on\":false}"; }
    }
    long ms() { return antes + (pausa ? 0 : SystemClock.elapsedRealtime() - t0); }
    static File dir() throws IOException { return new File(Casa.raiz(), "Grabaciones"); }
    /** Un nombre de los nuestros, nunca una ruta. */
    static File de(String n) throws IOException { if (n == null || n.isEmpty() || n.length() > 80 || n.startsWith(".") || !n.matches("[^/\\\\:*?\"<>|\\x00-\\x1f]+")) throw new IOException("nombre"); return new File(dir(), n + ".m4a"); }

    static void cmd(final Main m, final String op, final String a) {
        m.runOnUiThread(new Runnable() { @Override public void run() {
            try {
                if (op.equals("empieza")) {
                    if (!Casa.puede(m, "fich")) { m.pidePerm("fich"); return; }
                    if (Build.VERSION.SDK_INT >= 23 && m.checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) { Main.vela(true); m.requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 9); return; }
                    calla(); Intent i = new Intent(m, Graba.class).putExtra("op", "empieza"); if (Build.VERSION.SDK_INT >= 26) m.startForegroundService(i); else m.startService(i);
                }
                else if (op.equals("para")) { if (me != null) me.para(); }
                else if (op.equals("pausa")) { if (me != null) me.pausa(); }
                else if (op.equals("calla")) { calla(); manda(new JSONObject().put("sue", JSONObject.NULL)); }
                else if (op.equals("oye")) oye(m, a);
                else if (op.equals("comparte")) { Uri u = Casa.Presta.de(m, de(a)); m.startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("audio/mp4").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Compartir")); }
                else Casa.ex.execute(new Runnable() { @Override public void run() { try { archivos(m, op, a); } catch (Exception e) { Casa.dice("nada", "No he podido"); } } });
            } catch (Exception e) { Casa.dice("nada", "No he podido"); }
        } });
    }
    static void archivos(Context c, String op, String a) throws Exception {
        Casa k = new Casa(c);
        if (op.equals("borra")) { File f = de(a); if (!f.delete()) Casa.dice("nada", "Android no deja borrarla"); k.mira(f); }
        else if (op.equals("nombre")) { JSONArray j = new JSONArray(a); File f = de(j.getString(0)), g = de(j.getString(1)); if (g.exists()) Casa.dice("nada", "Ya hay una con ese nombre"); else if (!f.renameTo(g)) Casa.dice("nada", "Android no deja cambiarlo"); else { k.mira(f); k.mira(g); } }
        lista(c);
    }
    static void lista(Context c) throws Exception {
        if (!Casa.puede(c, "fich")) { manda(new JSONObject().put("perm", false)); return; }
        File[] l = dir().listFiles(); List<File> v = new ArrayList<File>(); if (l != null) for (File f : l) if (f.isFile() && f.getName().endsWith(".m4a") && !f.getName().startsWith(".")) v.add(f);
        Collections.sort(v, new Comparator<File>() { @Override public int compare(File a, File b) { long x = a.lastModified(), y = b.lastModified(); return x < y ? 1 : x > y ? -1 : 0; } });
        JSONArray o = new JSONArray(); for (int i = 0; i < v.size() && i < 200; i++) { File f = v.get(i); String n = f.getName(); o.put(new JSONObject().put("n", n.substring(0, n.length() - 4)).put("f", f.lastModified()).put("d", i < 40 ? dura(f) : 0)); }
        manda(new JSONObject().put("l", o));
    }
    static long dura(File f) { MediaMetadataRetriever m = new MediaMetadataRetriever(); try { m.setDataSource(f.getPath()); return Long.parseLong(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)); } catch (RuntimeException e) { return 0; } finally { try { m.release(); } catch (Exception e) { } } }
    static void manda(JSONObject o) { Casa.manda("graba", o); }

    // ---- escuchar
    static void calla() { if (oye != null) { oye.release(); oye = null; } sue = null; }
    static void oye(Context c, String n) throws Exception {
        calla(); final MediaPlayer p = new MediaPlayer(); oye = p; sue = n;
        p.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        p.setOnCompletionListener(new MediaPlayer.OnCompletionListener() { @Override public void onCompletion(MediaPlayer x) { if (oye == p) { calla(); try { manda(new JSONObject().put("sue", JSONObject.NULL)); } catch (JSONException e) { } } } });
        try { p.setDataSource(de(n).getPath()); p.prepare(); p.start(); } catch (Exception e) { calla(); manda(new JSONObject().put("sue", JSONObject.NULL)); throw e; }
        manda(new JSONObject().put("sue", n));
    }

    // ---- grabar
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int f, int id) {
        String op = i == null ? "" : i.getStringExtra("op"); aviso();
        if ("empieza".equals(op) && r == null) empieza(); else if ("para".equals(op)) para(); else if (r == null) fuera();
        return START_NOT_STICKY;
    }
    void empieza() {
        try {
            File d = dir(); d.mkdirs(); if (!d.isDirectory()) throw new IOException(); tmp = new File(d, ".grabando"); r = new MediaRecorder();
            r.setAudioSource(MediaRecorder.AudioSource.MIC); r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4); r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC); r.setAudioSamplingRate(44100); r.setAudioEncodingBitRate(96000); r.setOutputFile(tmp.getPath());
            r.setOnErrorListener(new MediaRecorder.OnErrorListener() { @Override public void onError(MediaRecorder m, int a, int b) { para(); } });
            r.prepare(); r.start(); t0 = SystemClock.elapsedRealtime(); antes = 0; pausa = false; me = this; aviso(); manda(new JSONObject().put("on", true));
        } catch (Exception e) { if (r != null) { r.release(); r = null; } if (tmp != null) tmp.delete(); Casa.dice("nada", "No puedo usar el micrófono. ¿Lo tiene otra app?"); fuera(); }
    }
    void pausa() {
        if (r == null || Build.VERSION.SDK_INT < 24) return;
        try { if (pausa) { r.resume(); t0 = SystemClock.elapsedRealtime(); pausa = false; } else { r.pause(); antes = ms(); pausa = true; } } catch (IllegalStateException e) { }
        aviso();
    }
    void para() {
        if (r == null) { fuera(); return; } MediaRecorder x = r; r = null; boolean ok = true; try { x.stop(); } catch (RuntimeException e) { ok = false; } x.release(); // si dura menos de un segundo, Android no guarda nada
        try {
            if (ok) { String n = "Grabación " + new SimpleDateFormat("d-M-yyyy HH.mm.ss", Locale.US).format(new Date()); File g = de(n); if (tmp.renameTo(g)) { new Casa(this).mira(g); Casa.dice("nada", "Guardada"); } else ok = false; } else tmp.delete();
            if (!ok) Casa.dice("nada", "Ha sido muy corta");
        } catch (IOException e) { }
        final Context c = getApplicationContext(); fuera(); Casa.ex.execute(new Runnable() { @Override public void run() { try { lista(c); } catch (Exception e) { } } });
    }
    void fuera() { if (me == this) me = null; stopForeground(true); stopSelf(); }
    void aviso() {
        Notification.Builder b; if (Build.VERSION.SDK_INT >= 26) { NotificationChannel ch = new NotificationChannel("graba", "Grabadora", NotificationManager.IMPORTANCE_LOW); ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch); b = new Notification.Builder(this, "graba"); } else b = new Notification.Builder(this).setPriority(Notification.PRIORITY_LOW);
        PendingIntent p = PendingIntent.getService(this, 21, new Intent(this, Graba.class).putExtra("op", "para"), PendingIntent.FLAG_UPDATE_CURRENT);
        b.setSmallIcon(R.drawable.stat).setContentTitle(pausa ? "Grabación en pausa" : "Grabando").setContentText("El micrófono está abierto").setOngoing(true).setContentIntent(Timbre.open(this)).addAction(android.R.drawable.ic_media_pause, "Parar y guardar", p);
        if (!pausa && r != null) b.setUsesChronometer(true).setWhen(System.currentTimeMillis() - ms()); else b.setShowWhen(false);
        startForeground(4, b.build());
    }
    @Override public void onDestroy() { if (r != null) para(); if (me == this) me = null; super.onDestroy(); }
}
