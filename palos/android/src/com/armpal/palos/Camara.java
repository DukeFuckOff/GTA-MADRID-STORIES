package com.armpal.palos;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.hardware.Camera;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.view.*;
import android.webkit.WebView;
import android.widget.FrameLayout;
import java.io.File;
import java.io.FileOutputStream;
import java.util.List;

/** La cámara: la imagen debajo y los botones de PalOS encima. Usa la API antigua porque va igual en todos los móviles desde Android 5. */
@SuppressWarnings("deprecation")
public class Camara extends Activity implements SurfaceHolder.Callback {
    static Camara me; WebView web; SurfaceView v; Camera cam; int cual; String flash = "auto"; boolean lista, ocupada, pedido;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); me = this; getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        FrameLayout f = new FrameLayout(this); f.setBackgroundColor(Color.BLACK); v = new SurfaceView(this); v.getHolder().addCallback(this); f.addView(v, new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER));
        web = Bridge.webView(this, new Bridge(this, null, null), "#cam"); web.setBackgroundColor(Color.TRANSPARENT); f.addView(web); setContentView(f);
    }
    @Override protected void onResume() {
        super.onResume(); web.onResume(); if (Casa.tiene(this, Manifest.permission.CAMERA)) abre(); else if (Build.VERSION.SDK_INT >= 23 && !pedido) { pedido = true; requestPermissions(new String[]{Manifest.permission.CAMERA, Manifest.permission.READ_EXTERNAL_STORAGE, Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1); }
    }
    @Override public void onRequestPermissionsResult(int q, String[] p, int[] g) { if (g.length == 0 || g[0] != 0) { android.widget.Toast.makeText(this, "Sin permiso no hay cámara", android.widget.Toast.LENGTH_SHORT).show(); finish(); } }
    @Override protected void onPause() { super.onPause(); web.onPause(); cierra(); }
    @Override protected void onDestroy() { if (me == this) me = null; web.destroy(); super.onDestroy(); }
    @Override public void surfaceCreated(SurfaceHolder h) { lista = true; if (cam == null && Casa.tiene(this, Manifest.permission.CAMERA)) abre(); }
    @Override public void surfaceChanged(SurfaceHolder h, int f, int w, int a) { }
    @Override public void surfaceDestroyed(SurfaceHolder h) { lista = false; cierra(); }
    @Override public boolean onKeyDown(int k, KeyEvent e) { if (k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN || k == KeyEvent.KEYCODE_CAMERA) { if (e.getRepeatCount() == 0) js("foto()"); return true; } return super.onKeyDown(k, e); }

    void js(String s) { web.evaluateJavascript("window.PalUI&&PalUI." + s, null); }
    void cierra() { ocupada = false; if (cam != null) { cam.stopPreview(); cam.release(); cam = null; } }
    /** Grados que hay que girar la imagen para que salga derecha. */
    static int giro(int sensor, int pantalla, boolean delante) { return delante ? (360 - (sensor + pantalla) % 360) % 360 : (sensor - pantalla + 360) % 360; }
    static int giroFoto(int sensor, int pantalla, boolean delante) { return delante ? (sensor + pantalla) % 360 : (sensor - pantalla + 360) % 360; }
    void abre() {
        if (!lista || cam != null) return;
        try {
            if (Camera.getNumberOfCameras() == 0) throw new RuntimeException(); cual = Math.min(cual, Camera.getNumberOfCameras() - 1); cam = Camera.open(cual); Camera.CameraInfo in = new Camera.CameraInfo(); Camera.getCameraInfo(cual, in); int r = getWindowManager().getDefaultDisplay().getRotation() * 90; boolean d = in.facing == Camera.CameraInfo.CAMERA_FACING_FRONT;
            Camera.Parameters p = cam.getParameters(); Camera.Size f = mejor(p.getSupportedPictureSizes(), 0), s = mejor(p.getSupportedPreviewSizes(), (double) f.width / f.height); p.setPictureSize(f.width, f.height); p.setPreviewSize(s.width, s.height); p.setJpegQuality(94); p.setRotation(giroFoto(in.orientation, r, d));
            List<String> m = p.getSupportedFocusModes(); if (m != null && m.contains(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE)) p.setFocusMode(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE); cam.setParameters(p); flash(); cam.setDisplayOrientation(giro(in.orientation, r, d)); cam.setPreviewDisplay(v.getHolder());
            View t = (View) v.getParent(); double k = (double) s.width / s.height; int H = t.getHeight(), W = t.getWidth(); if (H > 0) { if (H * k <= W) W = (int) (H * k); else H = (int) (W / k); v.setLayoutParams(new FrameLayout.LayoutParams(W, H, Gravity.CENTER)); } cam.startPreview();
        } catch (Exception e) { if (cam != null) { cam.release(); cam = null; } android.widget.Toast.makeText(this, "La cámara está ocupada", android.widget.Toast.LENGTH_SHORT).show(); }
    }
    static Camera.Size mejor(List<Camera.Size> l, double k) { Camera.Size b = null; for (Camera.Size s : l) { if (k > 0 && (Math.abs((double) s.width / s.height - k) > .06 || s.width > 1920)) continue; if (b == null || s.width * s.height > b.width * b.height) b = s; } return b == null ? l.get(0) : b; }
    void flash() { if (cam == null) return; Camera.Parameters p = cam.getParameters(); String m = flash.equals("si") ? Camera.Parameters.FLASH_MODE_ON : flash.equals("no") ? Camera.Parameters.FLASH_MODE_OFF : Camera.Parameters.FLASH_MODE_AUTO; if (p.getSupportedFlashModes() != null && p.getSupportedFlashModes().contains(m)) { p.setFlashMode(m); cam.setParameters(p); } }

    void cmd(String o) {
        if (o.equals("x")) finish(); else if (o.equals("gal")) { startActivity(new Intent(this, Main.class).putExtra("app", "gal").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); } // con el móvil bloqueado, Android pide antes el PIN
        else if (o.equals("gira")) { if (Camera.getNumberOfCameras() > 1) { cierra(); cual = (cual + 1) % Camera.getNumberOfCameras(); abre(); } } else if (o.startsWith("flash:")) { flash = o.substring(6); flash(); } else if (o.equals("foto")) foto();
    }
    void foto() {
        if (cam == null || ocupada) return; ocupada = true;
        try { cam.takePicture(null, null, new Camera.PictureCallback() { @Override public void onPictureTaken(final byte[] d, Camera c) {
            ocupada = false; try { c.startPreview(); } catch (RuntimeException e) { }
            Casa.ex.execute(new Runnable() { @Override public void run() { String t = null; try { File f = Casa.nueva(Environment.DIRECTORY_DCIM, "IMG"); FileOutputStream o = new FileOutputStream(f); try { o.write(d); } finally { o.close(); } new Casa(getApplicationContext()).mira(f); } catch (Exception e) { t = "No he podido guardarla: falta permiso o espacio"; }
                final String m = t; if (m != null) runOnUiThread(new Runnable() { @Override public void run() { android.widget.Toast.makeText(Camara.this, m, android.widget.Toast.LENGTH_LONG).show(); } }); } });
        } }); } catch (RuntimeException e) { ocupada = false; }
    }
}
