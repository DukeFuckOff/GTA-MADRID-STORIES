package com.armpal.palos;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;

/** Cuando Android llama a su asistente (mantener el botón Inicio) sale la isla. Cualquier app puede abrir esto, así que no mira nada de lo que traiga. */
public class Asiste extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (!Aod.locked(this)) {
            boolean dentro = Main.me != null && (Main.front || android.os.SystemClock.elapsedRealtime() - Main.fue < 1200);
            if (dentro) Main.mini = true; // sale al volver PalOS, que es ahora mismo
            else if (Edge.me == null || !Edge.me.isla()) { Main.mini = true; startActivity(new Intent(this, Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
        }
        finish();
    }
}
