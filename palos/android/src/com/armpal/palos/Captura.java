package com.armpal.palos;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.Image;
import android.media.ImageReader;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.util.DisplayMetrics;
import java.nio.ByteBuffer;
import org.json.JSONObject;

/** Captura de pantalla. Dentro de PalOS es directa; encima de otra app, Android pregunta cada vez y así debe ser. */
public class Captura extends Activity {
    static String espera; // la que aún no ha recogido la interfaz
    MediaProjection mp; VirtualDisplay vd; ImageReader ir; boolean ya;

    static void pide(final Context c) {
        final Main m = Main.me;
        if (!Main.front || m == null) { c.startActivity(new Intent(c, Captura.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION)); return; }
        final Bitmap b = Bitmap.createBitmap(Math.max(1, m.web.getWidth()), Math.max(1, m.web.getHeight()), Bitmap.Config.ARGB_8888);
        if (Build.VERSION.SDK_INT >= 26) Pixel.copia(m, b); else { m.web.draw(new Canvas(b)); da(b); }
    }
    static final class Pixel { static void copia(Main m, final Bitmap b) { android.view.PixelCopy.request(m.getWindow(), b, new android.view.PixelCopy.OnPixelCopyFinishedListener() { @Override public void onPixelCopyFinished(int r) { da(r == android.view.PixelCopy.SUCCESS ? b : null); } }, new Handler()); } }
    static void da(final Bitmap b) {
        Casa.ex.execute(new Runnable() { @Override public void run() { try { espera = new JSONObject().put(b == null ? "err" : "u", b == null ? "No he podido hacerla" : Casa.jpg(b, 92)).toString(); } catch (Exception e) { return; } new Handler(android.os.Looper.getMainLooper()).post(new Runnable() { @Override public void run() { entrega(); } }); } });
    }
    static void entrega() { if (espera == null || Main.me == null || !Main.front) return; String e = espera; espera = null; Main.me.js("casa('captura'," + e + ")"); }

    @Override protected void onCreate(Bundle b) { super.onCreate(b); try { startActivityForResult(((MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE)).createScreenCaptureIntent(), 1); } catch (RuntimeException e) { finish(); } }
    @Override protected void onActivityResult(int q, final int r, final Intent d) {
        if (r != RESULT_OK || d == null) { finish(); return; } moveTaskToBack(true);
        new Handler().postDelayed(new Runnable() { @Override public void run() { try { saca(r, d); } catch (RuntimeException e) { cierra(null); } } }, 500); // que se quite el diálogo
    }
    @SuppressWarnings("deprecation") void saca(int r, Intent d) {
        DisplayMetrics m = new DisplayMetrics(); getWindowManager().getDefaultDisplay().getRealMetrics(m); final int w = m.widthPixels, h = m.heightPixels; final Handler H = new Handler(); mp = ((MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE)).getMediaProjection(r, d);
        mp.registerCallback(new MediaProjection.Callback() { }, H); ir = ImageReader.newInstance(w, h, PixelFormat.RGBA_8888, 2);
        ir.setOnImageAvailableListener(new ImageReader.OnImageAvailableListener() { @Override public void onImageAvailable(ImageReader x) {
            Image i = ya ? null : x.acquireLatestImage(); if (i == null) return; ya = true; Bitmap b = null; try { Image.Plane p = i.getPlanes()[0]; ByteBuffer f = p.getBuffer(); int a = p.getRowStride() / p.getPixelStride(); Bitmap t = Bitmap.createBitmap(a, h, Bitmap.Config.ARGB_8888); t.copyPixelsFromBuffer(f); b = a == w ? t : Bitmap.createBitmap(t, 0, 0, w, h); } catch (RuntimeException e) { } finally { i.close(); } cierra(b);
        } }, H);
        vd = mp.createVirtualDisplay("PalOS", w, h, m.densityDpi, DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, ir.getSurface(), null, H);
        H.postDelayed(new Runnable() { @Override public void run() { if (!ya) { ya = true; cierra(null); } } }, 3000);
    }
    void cierra(Bitmap b) { if (vd != null) vd.release(); if (mp != null) mp.stop(); if (ir != null) ir.close(); da(b); startActivity(new Intent(this, Main.class).putExtra("app", "nada").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); }
}
