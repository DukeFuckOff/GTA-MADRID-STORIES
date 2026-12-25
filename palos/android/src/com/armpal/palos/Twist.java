package com.armpal.palos;

/** Detecta dos giros rápidos de muñeca: la gravedad pasa de un lado al otro cuatro veces. */
class Twist {
    static final float SIDE = 4.5f; static final long MAX = 2000, REST = 2500;
    int last, n; long first, fired = -REST;
    boolean feed(float x, long ms) {
        int s = x > SIDE ? 1 : x < -SIDE ? -1 : 0;
        if (s == 0 || s == last) return false;
        last = s;
        if (n == 0 || ms - first > MAX) { n = 1; first = ms; return false; }
        if (++n < 4) return false;
        n = 0;
        if (ms - fired < REST) return false;
        fired = ms;
        return true;
    }
}
