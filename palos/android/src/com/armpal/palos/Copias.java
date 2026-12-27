package com.armpal.palos;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.os.Build;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/** Lo copiado. En memoria y una hora como mucho; solo lo que fijas se guarda. Las contraseñas que otras apps marcan como tal, nunca. */
class Copias {
    static final long HORA = 3600000L;
    static class C { long i; String t; boolean f; }
    static List<C> l; static long num; static ClipboardManager m; static String ult;
    static final ClipboardManager.OnPrimaryClipChangedListener oye = new ClipboardManager.OnPrimaryClipChangedListener() { @Override public void onPrimaryClipChanged() { lee(); } };

    static synchronized void abre(Context c) {
        if (l != null) return; l = new ArrayList<C>(); c = c.getApplicationContext(); m = (ClipboardManager) c.getSystemService(Context.CLIPBOARD_SERVICE);
        try { JSONArray a = new JSONArray(c.getSharedPreferences("copias", 0).getString("f", "[]")); for (int k = 0; k < a.length(); k++) { C x = new C(); x.i = 1 + k; x.t = a.getString(k); x.f = true; l.add(x); } } catch (Exception e) { }
        m.addPrimaryClipChangedListener(oye);
    }
    /** Android 10 y siguientes solo dejan leer con PalOS delante o con nuestro teclado puesto. */
    static void lee() {
        try {
            ClipData d = m.getPrimaryClip(); if (d == null || d.getItemCount() == 0) return; CharSequence s = d.getItemAt(0).getText(); String t = s == null ? "" : s.toString(); if (t.trim().isEmpty() || t.length() > 5000 || t.equals(ult)) return; ult = t;
            if (Build.VERSION.SDK_INT >= 24 && d.getDescription().getExtras() != null && d.getDescription().getExtras().getBoolean("android.content.extra.IS_SENSITIVE")) return; mete(t);
        } catch (RuntimeException e) { }
    }
    static synchronized void mete(String t) {
        C n = null; for (Iterator<C> i = l.iterator(); i.hasNext();) { C x = i.next(); if (x.t.equals(t)) { n = x; i.remove(); } } if (n == null) n = new C(); if (!n.f) n.i = num = Math.max(num + 1, System.currentTimeMillis()); n.t = t; l.add(0, n);
        int s = 0; for (Iterator<C> i = l.iterator(); i.hasNext();) if (!i.next().f && ++s > 12) i.remove();
    }
    static synchronized JSONArray lista() { JSONArray a = new JSONArray(); long h = System.currentTimeMillis(); try { for (Iterator<C> i = l.iterator(); i.hasNext();) { C x = i.next(); if (!x.f && h - x.i > HORA) { i.remove(); continue; } a.put(new JSONObject().put("i", x.i).put("t", x.t).put("f", x.f)); } } catch (Exception e) { } return a; }
    static synchronized String texto(long i) { for (C x : l) if (x.i == i) return x.t; return null; }
    static synchronized void cambia(Context c, long i, boolean borra) {
        JSONArray a = new JSONArray(); for (Iterator<C> k = l.iterator(); k.hasNext();) { C x = k.next(); if (x.i == i) { if (borra) { k.remove(); continue; } x.f = !x.f; } if (x.f) a.put(x.t); } c.getSharedPreferences("copias", 0).edit().putString("f", a.toString()).apply();
    }
    /** Se llama desde el hilo principal. */
    static void cmd(Context c, String op, String a) {
        abre(c); if (op.equals("cpon")) { ult = null; m.setPrimaryClip(ClipData.newPlainText("PalOS", a)); mete(a); ult = a; } else if (op.equals("cfija") || op.equals("cborra")) cambia(c, Long.parseLong(a), op.equals("cborra")); else lee();
        try { Casa.manda("copia", new JSONObject().put("l", lista())); } catch (Exception e) { }
    }
}
