package com.armpal.palos;

import android.content.Context;
import android.media.AudioManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;

/** La voz de Pal: el lector de texto del propio móvil, en el idioma que toque. */
class Voz extends UtteranceProgressListener implements TextToSpeech.OnInitListener {
    static Voz me;
    final Context c; final Handler ui = new Handler(Looper.getMainLooper());
    TextToSpeech t; Main main; String espera, esperaL, puesta = ""; int lista; // 0 arrancando, 1 lista, -1 no hay

    static Voz get(Context c) { if (me == null) me = new Voz(c.getApplicationContext()); return me; }
    Voz(Context c) { this.c = c; t = new TextToSpeech(c, this); }

    @Override public void onInit(int s) {
        lista = -1;
        if (s == TextToSpeech.SUCCESS) {
            lista = 1; t.setPitch(1.18f); t.setSpeechRate(1.05f); t.setOnUtteranceProgressListener(this);
        }
        String e = espera; espera = null;
        if (e != null) di(e, esperaL, main);
    }
    boolean pon(String l) {
        if (l == null || !l.matches("[a-z]{2,3}(-[A-Z]{2})?")) l = "es-ES";
        if (l.equals(puesta)) return true;
        int r = t.setLanguage(Locale.forLanguageTag(l)); if (r < TextToSpeech.LANG_AVAILABLE) r = t.setLanguage(new Locale(l.split("-")[0]));
        puesta = r < TextToSpeech.LANG_AVAILABLE ? "" : l; return r >= TextToSpeech.LANG_AVAILABLE;
    }
    void di(String s, String l, Main m) {
        main = m;
        if (lista == 0) { espera = s; esperaL = l; return; }
        if (lista < 0) { fin("Este móvil no tiene voz. Se baja en Ajustes, Idioma, Síntesis de voz"); me = null; t.shutdown(); return; }
        if (!pon(l)) { fin("Este móvil no tiene voz en ese idioma. Se baja en Ajustes, Idioma, Síntesis de voz"); return; }
        audio().requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK); // baja la música mientras habla
        if (t.speak(s.substring(0, Math.min(s.length(), 1500)), TextToSpeech.QUEUE_FLUSH, new Bundle(), "pal") != TextToSpeech.SUCCESS) fin("No me sale la voz");
    }
    void calla() { espera = null; if (lista == 1 && t.isSpeaking()) { t.stop(); fin(""); } }
    AudioManager audio() { return (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); }
    void fin(final String mal) {
        audio().abandonAudioFocus(null);
        ui.post(new Runnable() { @Override public void run() { if (main != null && Main.me == main) main.js("finDi(" + org.json.JSONObject.quote(mal) + ")"); } });
    }
    @Override public void onStart(String id) { }
    @Override public void onDone(String id) { fin(""); }
    @Override public void onError(String id) { fin(""); }
}
