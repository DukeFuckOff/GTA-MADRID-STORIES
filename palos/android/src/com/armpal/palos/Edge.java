package com.armpal.palos;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.IBinder;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.VelocityTracker;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Pestaña en el borde + panel, dibujados por encima de cualquier app. */
public class Edge extends Service implements SensorEventListener {
    final Twist twist = new Twist(); final Brazo brazo = new Brazo(); boolean sensing, conGiro, conBrazo;
    android.os.PowerManager.WakeLock vela; long mirado;
    static Edge me;
    WindowManager wm;
    FrameLayout grip, panel;
    WebView web;
    boolean gripOn, panelOn, left, islaOn; Oido oido;
    float dens;
    Trastos.Calor calor; Aod.Off off; final Brazal.Guardia guardia = new Brazal.Guardia();

    /** Otra pantalla nuestra delante (Rumbo, la cámara, una alarma…): llevan sus propios botones. */
    boolean propia; Botones bot;
    final android.app.Application.ActivityLifecycleCallbacks pantallas = new android.app.Application.ActivityLifecycleCallbacks() {
        @Override public void onActivityResumed(android.app.Activity a) { if (a instanceof Main) return; propia = true; bot.mira(); }
        @Override public void onActivityPaused(android.app.Activity a) { if (a instanceof Main) return; propia = false; bot.mira(); }
        @Override public void onActivityCreated(android.app.Activity a, android.os.Bundle b) { } @Override public void onActivityStarted(android.app.Activity a) { }
        @Override public void onActivityStopped(android.app.Activity a) { } @Override public void onActivityDestroyed(android.app.Activity a) { }
        @Override public void onActivitySaveInstanceState(android.app.Activity a, android.os.Bundle b) { }
    };

    static void refresh() { if (me != null) me.layout(); }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int f, int id) { return START_STICKY; }

    @Override public void onCreate() {
        super.onCreate();
        foreground();
        if (!Main.overOk(this)) { stopSelf(); return; }
        me = this;
        wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        dens = getResources().getDisplayMetrics().density;

        web = Bridge.webView(this, new Bridge(this, null, this), "#panel");
        web.setBackgroundColor(Color.TRANSPARENT);
        panel = new Tapa(this, web) {
            @Override public boolean dispatchKeyEvent(KeyEvent e) {
                if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) { if (e.getAction() == KeyEvent.ACTION_UP) js("close()"); return true; }
                return super.dispatchKeyEvent(e);
            }
        };
        oido = new Oido(this, new Ia.Sale() { public void js(String x) { if (islaOn) Edge.this.js(x); } });

        grip = new FrameLayout(this);
        View line = new View(this);
        line.setBackgroundResource(R.drawable.grip);
        grip.addView(line);
        grip.setOnTouchListener(new Pull());
        bot = new Botones(this); getApplication().registerActivityLifecycleCallbacks(pantallas);
        layout();
        calor = new Trastos.Calor(this); calor.mira();
        off = new Aod.Off();
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF);
        f.addAction(Intent.ACTION_SCREEN_ON);
        f.addAction(Intent.ACTION_USER_PRESENT);
        registerReceiver(off, f);
        IntentFilter g = new IntentFilter(Intent.ACTION_PACKAGE_ADDED); g.addDataScheme("package"); registerReceiver(guardia, g);
        IntentFilter x = new IntentFilter(Intent.ACTION_CLOSE_SYSTEM_DIALOGS); x.addAction(Intent.ACTION_SCREEN_OFF); registerReceiver(aparta, x);
    }

    void foreground() {
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("edge", "Panel lateral", NotificationManager.IMPORTANCE_MIN);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
            b = new Notification.Builder(this, "edge");
        } else b = new Notification.Builder(this).setPriority(Notification.PRIORITY_MIN);
        int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
        b.setSmallIcon(R.drawable.stat).setContentTitle("PalOS").setContentText("Panel lateral activo")
            .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, Main.class), fl));
        startForeground(1, b.build());
    }

    WindowManager.LayoutParams params(int w, int h, int flags) {
        int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
        WindowManager.LayoutParams p = new WindowManager.LayoutParams(w, h, type, flags, PixelFormat.TRANSLUCENT);
        // una ventana nuestra pidiendo horizontal gira también la app que haya debajo
        if (getSharedPreferences("edge", 0).getBoolean("turn", true)) p.screenOrientation = android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
        return p;
    }
    int dp(float v) { return Math.round(v * dens); }

    /** Coloca la pestaña, o la quita si PalOS está delante (ya pinta la suya). */
    void layout() {
        SharedPreferences s = getSharedPreferences("edge", 0);
        conGiro = !"no".equals(s.getString("wrist", "no"));
        conBrazo = s.getBoolean("brazo", false);
        brazo.fino = Math.max(0, Math.min(2, s.getInt("fino", 1)));
        if (!conBrazo) { vela(false); if (brazo.marcha) { brazo.marcha = false; marcha(); } }
        sense(conGiro || conBrazo);
        left = s.getBoolean("left", false);
        bot.mira();
        boolean want = !Main.front && !panelOn && Aod.me == null;
        if (!want) { if (gripOn) { wm.removeView(grip); gripOn = false; } return; }
        WindowManager.LayoutParams p = params(dp(22), dp(150), WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL);
        p.gravity = Gravity.TOP | (left ? Gravity.LEFT : Gravity.RIGHT);
        p.y = getResources().getDisplayMetrics().heightPixels * s.getInt("y", 22) / 100;
        FrameLayout.LayoutParams l = new FrameLayout.LayoutParams(dp(6), dp(90), Gravity.CENTER_VERTICAL | (left ? Gravity.LEFT : Gravity.RIGHT));
        l.leftMargin = l.rightMargin = dp(3);
        grip.getChildAt(0).setLayoutParams(l);
        try { if (gripOn) wm.updateViewLayout(grip, p); else { wm.addView(grip, p); gripOn = true; } }
        catch (RuntimeException e) { gripOn = false; stopSelf(); } // han quitado el permiso
    }

    void sense(boolean on) {
        if (on == sensing) return;
        SensorManager m = (SensorManager) getSystemService(SENSOR_SERVICE);
        if (on) { Sensor a = m.getDefaultSensor(Sensor.TYPE_ACCELEROMETER); if (a == null) return; m.registerListener(this, a, SensorManager.SENSOR_DELAY_UI); } else m.unregisterListener(this);
        sensing = on;
    }
    @Override public void onAccuracyChanged(Sensor s, int a) { }
    @Override public void onSensorChanged(SensorEvent e) { siente(e.values[0], e.values[1], e.values[2], e.timestamp / 1000000); }
    void siente(float x, float y, float z, long ms) {
        if (conGiro && twist.feed(x, ms)) wrist();
        if (!conBrazo) return;
        if (vela != null && vela.isHeld() && ms - mirado > 60000) { mirado = ms; if (Aod.low(this)) { vela(false); return; } }
        int q = brazo.feed(x, y, z, ms);
        if (q == Brazo.SUBE) { if (Aod.me != null) Aod.me.sube(brazo.marcha); else if (Main.front && Main.me != null) Main.me.js("brazo('mira')"); }
        else if (q == Brazo.BAJA) { if (Aod.me != null) Aod.me.baja(); }
        else if (q != Brazo.NADA) marcha();
    }
    void marcha() {
        String k = "brazo('" + (brazo.marcha ? "marcha" : "para") + "')";
        if (Aod.me != null) Aod.me.js(k); else if (Main.front && Main.me != null) Main.me.js(k);
    }
    void toca() { brazo.toca(android.os.SystemClock.elapsedRealtime()); }
    /** Con la pantalla apagada Android duerme también el sensor: para notar el brazo hay que tenerlo despierto. */
    void vela(boolean on) {
        if (on && vela == null) { vela = ((android.os.PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(android.os.PowerManager.PARTIAL_WAKE_LOCK, "palos:brazo"); vela.setReferenceCounted(false); }
        if (vela == null || vela.isHeld() == on) return;
        if (on) vela.acquire(); else vela.release();
    }
    void wrist() {
        String a = getSharedPreferences("edge", 0).getString("wrist", "no");
        Bridge b = new Bridge(this, null, this);
        ((android.os.Vibrator) getSystemService(VIBRATOR_SERVICE)).vibrate(40);
        if (a.equals("torch")) b.torch(!Bridge.torch);
        else if (a.equals("web")) b.launch("web");
        else if (a.equals("panel")) { if (Main.front && Main.me != null) Main.me.js("open()"); else { if (gripOn) { wm.removeView(grip); gripOn = false; } showPanel(); js("open()"); } }
    }

    /** Al irte a Inicio o apagar la pantalla, la isla se quita sola. */
    final android.content.BroadcastReceiver aparta = new android.content.BroadcastReceiver() { @Override public void onReceive(android.content.Context c, Intent i) { String r = i.getStringExtra("reason"); if (Intent.ACTION_CLOSE_SYSTEM_DIALOGS.equals(i.getAction())) Energia.sale(Edge.this, r); if (Intent.ACTION_SCREEN_OFF.equals(i.getAction())) bot.quita(); if (islaOn && (Intent.ACTION_SCREEN_OFF.equals(i.getAction()) || "homekey".equals(r) || "recentapps".equals(r))) hidePanel(); } };
    /** La mini isla de Pal, encima de la app que haya. Nunca con el móvil bloqueado ni en una llamada. */
    boolean isla() { return abre("mini()"); }
    boolean abre(String q) {
        if (((android.media.AudioManager) getSystemService(AUDIO_SERVICE)).getMode() != android.media.AudioManager.MODE_NORMAL) return false;
        if (islaOn) { js(q); return true; } if (panelOn || Main.front || Aod.me != null || Aod.locked(this)) return false;
        WindowManager.LayoutParams p = params(-1, -1, 0); p.softInputMode = WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE;
        try { wm.addView(panel, p); } catch (RuntimeException e) { stopSelf(); return false; }
        panelOn = islaOn = true; bot.quita(); web.onResume(); web.requestFocus(); js(q); return true;
    }
    int oye(final boolean on) {
        if (!android.speech.SpeechRecognizer.isRecognitionAvailable(this)) return -1; if (on && !Casa.tiene(this, android.Manifest.permission.RECORD_AUDIO)) return -2;
        panel.post(new Runnable() { @Override public void run() { if (islaOn || !on) oido.oye(on); } }); return 1;
    }

    void showPanel() {
        if (panelOn || Aod.me != null || Aod.locked(this)) return;
        WindowManager.LayoutParams p = params(-1, -1, 0);
        p.softInputMode = WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_HIDDEN;
        try { wm.addView(panel, p); } catch (RuntimeException e) { stopSelf(); return; }
        panelOn = true; bot.quita();
        web.onResume();
        js("start()");
    }
    void hidePanel() {
        if (!panelOn) return;
        panelOn = false; if (islaOn) { islaOn = false; oido.cierra(); if (Voz.me != null) Voz.me.calla(); js("miniX()"); }
        web.onPause();
        wm.removeView(panel);
        layout();
    }
    void js(String c) { web.evaluateJavascript("window.PalUI&&PalUI." + c, null); }

    /** El dedo manda: el panel lo sigue desde el primer milímetro. */
    class Pull implements View.OnTouchListener {
        float x0, y0; boolean live, larga; VelocityTracker vt;
        final Runnable tira = new Runnable() { @Override public void run() { larga = isla(); } };
        @Override public boolean onTouch(View v, MotionEvent e) {
            float d = (left ? e.getRawX() - x0 : x0 - e.getRawX()) / dens;
            // el rastreador mide en coordenadas de pantalla, no de la pestaña
            MotionEvent raw = MotionEvent.obtain(e);
            raw.setLocation(e.getRawX(), e.getRawY());
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    x0 = e.getRawX(); y0 = e.getRawY(); live = larga = false; grip.removeCallbacks(tira); if ("tab".equals(getSharedPreferences("edge", 0).getString("isla", "home"))) grip.postDelayed(tira, 450); vt = VelocityTracker.obtain(); vt.addMovement(raw); break;
                case MotionEvent.ACTION_MOVE:
                    if (vt != null) vt.addMovement(raw);
                    if (Math.abs(d) > 6 || Math.abs(e.getRawY() - y0) > dp(10)) grip.removeCallbacks(tira);
                    if (!live && !larga && d > 6) { live = true; showPanel(); }
                    if (live) js("drag(" + d + ")");
                    break;
                case MotionEvent.ACTION_UP: case MotionEvent.ACTION_CANCEL:
                    grip.removeCallbacks(tira);
                    if (live) {
                        vt.addMovement(raw);
                        vt.computeCurrentVelocity(1);
                        js("drop(" + d + "," + (left ? 1 : -1) * vt.getXVelocity() / dens + ")");
                        live = false;
                    }
                    if (vt != null) { vt.recycle(); vt = null; }
                    if (panelOn) layout();
            }
            raw.recycle();
            return true;
        }
    }

    @Override public void onConfigurationChanged(android.content.res.Configuration c) { super.onConfigurationChanged(c); if (wm != null) layout(); }

    @Override public void onDestroy() {
        me = null; if (bot != null) { bot.quita(); getApplication().unregisterActivityLifecycleCallbacks(pantallas); }
        if (off != null) { unregisterReceiver(off); unregisterReceiver(guardia); unregisterReceiver(aparta); } if (oido != null) oido.cierra();
        if (calor != null) calor.quita();
        sense(false);
        vela(false);
        if (gripOn) wm.removeView(grip);
        if (panelOn) wm.removeView(panel);
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
