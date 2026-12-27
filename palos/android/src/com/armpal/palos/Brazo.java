package com.armpal.palos;

/** Modo brazo: con el acelerómetro sabe si levantas el antebrazo para mirarlo y si vas andando. Solo cuentas, sin Android. */
class Brazo {
    static final int NADA = 0, SUBE = 1, BAJA = 2, MARCHA = 3, PARA = 4;
    static final long MIRA = 12000;              // lo que aguanta encendido sin tocarlo
    static final float[] Z = {7.5f, 6f, 4.5f};   // cuánto tiene que mirar al cielo la pantalla: poco, normal o muy sensible
    int fino = 1;
    boolean marcha;
    private float gy, gz, base = 9.8f;
    private long antes = -1, pose = -1, desde, paso = -100000;
    private boolean arriba = true, luz, bajo = true; // empieza «arriba»: encima de una mesa no se enciende hasta que se baja una vez
    private int pasos, quiere;

    void toca(long ms) { if (luz) desde = ms; }

    int feed(float x, float y, float z, long ms) {
        if (antes < 0 || ms - antes > 1000 || ms < antes) { gy = y; gz = z; antes = ms; pose = -1; quiere = 0; return NADA; }
        float dt = ms - antes; antes = ms;
        float a = dt / (150 + dt), b = dt / (800 + dt);
        gy += (y - gy) * a; gz += (z - gz) * a;
        int r = anda((float) Math.sqrt(x * x + y * y + z * z), b, ms);
        if (r != NADA) return r;
        // el lado largo va a lo largo del antebrazo: con el brazo caído toda la gravedad cae en Y
        int q = gz > Z[fino] && Math.abs(gy) < 5 ? 1 : Math.abs(gy) > 7 || gz < 2 ? -1 : 0;
        if (q != quiere) { quiere = q; pose = ms; }
        if (q == 1 && !arriba && ms - pose >= 250) { arriba = luz = true; desde = ms; return SUBE; }
        if (q == -1 && arriba && ms - pose >= 500) { arriba = false; if (luz) { luz = false; return BAJA; } }
        if (luz && ms - desde > MIRA) { luz = false; return BAJA; }
        return NADA;
    }

    /** Ocho pasos seguidos a ritmo de persona son «en marcha»; cuatro segundos sin pasos, parado. */
    private int anda(float m, float b, long ms) {
        float d = m - base; base += d * b;
        if (d < .3f) bajo = true;
        if (d > 1.3f && bajo) {
            long i = ms - paso;
            if (i >= 220) { bajo = false; pasos = i <= 1100 ? pasos + 1 : 1; paso = ms; if (!marcha && pasos >= 8) { marcha = true; return MARCHA; } }
        }
        if (marcha && ms - paso > 4000) { marcha = false; pasos = 0; return PARA; }
        return NADA;
    }
}
