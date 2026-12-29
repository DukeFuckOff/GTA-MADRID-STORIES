package com.armpal.palos;

import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.SpeechRecognizer;
import java.util.ArrayList;

/** Escucha mientras mantienes pulsado. El micro solo se abre con el dedo puesto o al tocar el micrófono. */
class Oido implements RecognitionListener {
    final android.content.Context c; final Ia.Sale m; SpeechRecognizer r; boolean on; long ult;
    Oido(android.content.Context c, Ia.Sale m) { this.c = c; this.m = m; }

    void oye(boolean q) {
        if (!q) { if (on && r != null) r.stopListening(); return; }
        cierra();
        r = SpeechRecognizer.createSpeechRecognizer(c);
        r.setRecognitionListener(this);
        on = true;
        r.startListening(Main.dictado().putExtra(android.speech.RecognizerIntent.EXTRA_PARTIAL_RESULTS, true));
    }
    void cierra() { on = false; if (r != null) { r.destroy(); r = null; } }
    static String uno(Bundle b) { ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); return l == null || l.isEmpty() ? "" : l.get(0); }
    void manda(String f, String t) { m.js(f + "(" + org.json.JSONObject.quote(t) + ")"); }

    @Override public void onPartialResults(Bundle b) { if (on && !uno(b).isEmpty()) manda("oyendo", uno(b)); }
    @Override public void onResults(Bundle b) { if (!on) return; cierra(); manda("dicho", uno(b)); }
    @Override public void onError(int e) {
        if (!on) return;
        cierra();
        manda("sordo", e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? "Sin internet no te entiendo" : e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "Me falta permiso para el micrófono" : e == SpeechRecognizer.ERROR_AUDIO ? "El micrófono está ocupado" : "No te he pillado");
    }
    @Override public void onReadyForSpeech(Bundle b) { }
    @Override public void onBeginningOfSpeech() { }
    @Override public void onRmsChanged(float v) { long t = android.os.SystemClock.elapsedRealtime(); if (on && t - ult > 80) { ult = t; m.js("oyeN(" + Math.max(0, Math.min(100, Math.round((v + 2) * 8.3f))) / 100f + ")"); } }
    @Override public void onBufferReceived(byte[] b) { }
    @Override public void onEndOfSpeech() { }
    @Override public void onEvent(int t, Bundle b) { }
}
