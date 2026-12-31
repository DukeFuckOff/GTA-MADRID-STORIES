package com.armpal.palos;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;

/** Una petición https suelta: sin cookies, sin seguir redirecciones y sin decir qué móvil eres. */
class Red {
    int code; String body = "";

    /** cab: cabeceras de más, por parejas (nombre, valor), o null. */
    static Red pide(String url, String[] cab, String json, int espera, int max) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setConnectTimeout(8000); h.setReadTimeout(espera); h.setInstanceFollowRedirects(false); h.setUseCaches(false);
            h.setRequestProperty("User-Agent", "PersonalMobileBrowser/1.0"); h.setRequestProperty("Accept", "application/json");
            for (int i = 0; cab != null && i + 1 < cab.length; i += 2) h.setRequestProperty(cab[i], cab[i + 1]);
            if (json != null) {
                byte[] b = json.getBytes("UTF-8"); h.setDoOutput(true); h.setRequestMethod("POST"); h.setRequestProperty("Content-Type", "application/json; charset=utf-8"); h.setFixedLengthStreamingMode(b.length);
                OutputStream o = h.getOutputStream(); o.write(b); o.close();
            }
            Red r = new Red(); r.code = h.getResponseCode();
            InputStream i = r.code >= 400 ? h.getErrorStream() : h.getInputStream();
            if (i != null) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; while ((n = i.read(b)) > 0) { o.write(b, 0, n); if (o.size() > max) throw new IOException("respuesta demasiado grande"); } r.body = o.toString("UTF-8"); }
            return r;
        } finally { h.disconnect(); }
    }
    static boolean sinRed(Throwable e) { return e instanceof java.net.UnknownHostException || e instanceof java.net.SocketException || e instanceof java.net.SocketTimeoutException; }
    /** U+2028 y U+2029 valen en JSON pero parten una cadena de JavaScript antiguo. */
    static String js(String fn, Object o) { return fn + "(" + o.toString().replace("\u2028", " ").replace("\u2029", " ") + ")"; }
}
