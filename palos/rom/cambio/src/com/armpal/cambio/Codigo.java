package com.armpal.cambio;

import android.content.*;

/** Has marcado el código en el Teléfono. */
public class Codigo extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) { c.startActivity(new Intent(c, Cambio.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
}
