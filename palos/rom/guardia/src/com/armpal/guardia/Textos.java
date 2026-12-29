package com.armpal.guardia;

import android.content.Context;
import java.util.*;

/** De las claves del motor a lo que lee la persona. */
class Textos {
    static final Object[][] T = {{"doble", R.string.r_doble}, {"reves", R.string.r_reves}, {"disfraz", R.string.r_disfraz}, {"dentro", R.string.r_dentro}, {"apkraro", R.string.r_apkraro}, {"pc", R.string.r_pc}, {"pdf", R.string.r_pdf}, {"macro", R.string.r_macro}, {"roto", R.string.r_roto}, {"zipapk", R.string.r_zipapk}, {"llevaapk", R.string.r_llevaapk}, {"gordo", R.string.r_gordo},
        {"maestra", R.string.r_maestra}, {"sustituida", R.string.r_sustituida}, {"fuera", R.string.r_fuera}, {"acc", R.string.r_acc}, {"adm", R.string.r_adm}, {"av", R.string.r_av}, {"tec", R.string.r_tec}, {"encima", R.string.r_encima}, {"oculta", R.string.r_oculta}, {"suplanta", R.string.r_suplanta}, {"vieja", R.string.r_vieja}, {"pruebas", R.string.r_pruebas}, {"mezcla", R.string.r_mezcla}, {"manda", R.string.r_manda}};
    static final List<String> SERIAS = Arrays.asList("maestra", "sustituida", "suplanta", "mezcla", "vieja", "reves", "doble", "disfraz", "dentro", "manda");
    static String uno(Context c, String k) {
        int i = k.indexOf(':'); if (i > 0) { String q = k.substring(0, i), n = k.substring(i + 1); return n.equals("EICAR") ? c.getString(R.string.r_eicar) : c.getString(q.equals("espia") ? R.string.r_espia : q.equals("vigila") ? R.string.r_vigila : R.string.r_virus, n); }
        for (Object[] x : T) if (x[0].equals(k)) return c.getString((Integer) x[1]); return k;
    }
    /** El motivo que más pesa, para cuando solo cabe uno. */
    static String motivo(Context c, Collection<String> r) { for (String k : r) if (k.indexOf(':') > 0) return uno(c, k); for (String s : SERIAS) if (r.contains(s)) return uno(c, s); return r.isEmpty() ? "" : uno(c, r.iterator().next()); }
    static String motivo(Context c, Motor.Nota n) { return motivo(c, n.r); }
}
