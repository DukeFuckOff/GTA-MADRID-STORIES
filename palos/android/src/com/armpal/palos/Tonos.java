package com.armpal.palos;

import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import java.io.*;

/** Los sonidos del tema, que calcula la interfaz, guardados para cuando no hay interfaz: alarma, desbloqueo y tonos. */
class Tonos {
    static final String OK = "alarma|aviso|abre|cierra|carga|tono";
    static File de(Context c, String k) { return new File(new File(c.getFilesDir(), "son"), k + ".wav"); }

    static void cmd(final Context c, final String k, final String b) {
        Casa.ex.execute(new Runnable() { @Override public void run() {
            try {
                if (k.equals("quita")) { for (String x : OK.split("\\|")) de(c, x).delete(); }
                else if (k.equals("tonos")) pon(c, !"callado".equals(b));
                else if (k.matches(OK)) { File f = de(c, k), t = new File(f.getPath() + ".n"); f.getParentFile().mkdirs(); byte[] d = Base64.decode(b, 0); if (d.length < 100 || d.length > 2000000) return; copia(new ByteArrayInputStream(d), t); t.renameTo(f); }
            } catch (Exception e) { if (k.equals("tonos")) Casa.dice("nada", "Android no deja cambiar los tonos"); }
        } });
    }
    static void copia(InputStream i, File f) throws IOException { OutputStream o = new FileOutputStream(f); try { Cloud.copy(i, o); } finally { o.close(); i.close(); } }

    static void pon(Context c, boolean avisa) throws IOException {
        if (!avisa && !(Casa.puede(c, "fich") && Cielo.puede(c, false))) return;
        if (Build.VERSION.SDK_INT >= 23 && !Settings.System.canWrite(c)) { Casa.dice("nada", "Deja a PalOS cambiar los ajustes y vuelve a tocar"); c.startActivity(new Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS, Uri.parse("package:" + c.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; }
        if (!Casa.puede(c, "fich")) { Casa.dice("nada", "Falta el permiso de archivos"); return; }
        String[][] L = {{"tono", Environment.DIRECTORY_RINGTONES, "PalOS, llamada"}, {"aviso", Environment.DIRECTORY_NOTIFICATIONS, "PalOS, aviso"}, {"alarma", Environment.DIRECTORY_ALARMS, "PalOS, alarma"}}; int[] T = {RingtoneManager.TYPE_RINGTONE, RingtoneManager.TYPE_NOTIFICATION, RingtoneManager.TYPE_ALARM};
        for (int k = 0; k < 3; k++) {
            File f = de(c, L[k][0]); if (!f.exists()) throw new IOException(); File d = Environment.getExternalStoragePublicDirectory(L[k][1]); d.mkdirs(); File g = new File(d, "PalOS_" + L[k][0] + ".wav"); copia(new FileInputStream(f), g);
            Uri t = MediaStore.Audio.Media.getContentUriForPath(g.getPath()); c.getContentResolver().delete(t, MediaStore.MediaColumns.DATA + "=?", new String[]{g.getPath()});
            ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DATA, g.getPath()); v.put(MediaStore.MediaColumns.TITLE, L[k][2]); v.put(MediaStore.MediaColumns.MIME_TYPE, "audio/x-wav"); v.put(MediaStore.MediaColumns.SIZE, g.length()); v.put(MediaStore.Audio.Media.IS_RINGTONE, k == 0); v.put(MediaStore.Audio.Media.IS_NOTIFICATION, k == 1); v.put(MediaStore.Audio.Media.IS_ALARM, k == 2); v.put(MediaStore.Audio.Media.IS_MUSIC, false);
            Uri u = c.getContentResolver().insert(t, v); if (u == null) throw new IOException(); RingtoneManager.setActualDefaultRingtoneUri(c, T[k], u);
        }
        if (avisa) Casa.dice("nada", "Tonos puestos");
    }
    /** Un toque corto. En silencio o vibración no suena. */
    static void toca(Context c, String k) {
        File f = de(c, k); if (!f.exists() || ((AudioManager) c.getSystemService(Context.AUDIO_SERVICE)).getRingerMode() != AudioManager.RINGER_MODE_NORMAL) return;
        final MediaPlayer p = new MediaPlayer();
        try { p.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION).build()); p.setDataSource(f.getPath()); p.setVolume(.5f, .5f); p.setOnCompletionListener(new MediaPlayer.OnCompletionListener() { @Override public void onCompletion(MediaPlayer m) { m.release(); } }); p.prepare(); p.start(); } catch (Exception e) { p.release(); }
    }
}
