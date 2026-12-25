package com.armpal.palos;

import java.io.*;
import java.net.*;
import java.util.*;
import javax.net.ssl.*;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.*;

/** WebDAV mínimo. HttpURLConnection no admite PROPFIND ni MKCOL, así que va sobre socket TLS. */
class Dav {
    static boolean plain; // solo para las pruebas con un servidor local
    static class Item { String name; long size; boolean dir; }
    static class Resp implements Closeable { int code; long len = -1; boolean chunked; InputStream in; Socket s; @Override public void close() throws IOException { s.close(); } }
    static class Err extends IOException { final int code; Err(int c) { super("HTTP " + c); code = c; } }

    final URI base; final String auth;
    long used = -1, free = -1;

    /** @param b64 "usuario:contraseña" en base64 */
    Dav(String url, String b64) throws IOException {
        try { base = new URI(url.endsWith("/") ? url : url + "/"); } catch (URISyntaxException e) { throw new IOException("url"); }
        if (base.getHost() == null || base.getUserInfo() != null || !("https".equals(base.getScheme()) || plain && "http".equals(base.getScheme()))) throw new IOException("url");
        auth = b64;
    }
    static String enc(String n) throws IOException { return URLEncoder.encode(n, "UTF-8").replace("+", "%20"); }
    String path(String rel) { return base.getRawPath() + rel; }

    Resp send(String method, String rel, String[] head, InputStream body, long len) throws IOException {
        boolean tls = "https".equals(base.getScheme());
        int port = base.getPort() > 0 ? base.getPort() : tls ? 443 : 80;
        Socket s = new Socket();
        try {
            s.connect(new InetSocketAddress(base.getHost(), port), 15000);
            s.setSoTimeout(60000);
            if (tls) {
                SSLSocket t = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(s, base.getHost(), port, true);
                s = t;
                t.startHandshake();
                if (!HttpsURLConnection.getDefaultHostnameVerifier().verify(base.getHost(), t.getSession())) throw new SSLPeerUnverifiedException(base.getHost());
            }
            StringBuilder h = new StringBuilder(method + " " + path(rel) + " HTTP/1.1\r\nHost: " + base.getHost() + (base.getPort() > 0 ? ":" + port : "") + "\r\nAuthorization: Basic " + auth + "\r\nUser-Agent: PalOS\r\nConnection: close\r\nContent-Length: " + len + "\r\n");
            for (String x : head) h.append(x).append("\r\n");
            OutputStream o = new BufferedOutputStream(s.getOutputStream(), 65536);
            o.write(h.append("\r\n").toString().getBytes("UTF-8"));
            if (body != null) {
                byte[] b = new byte[65536]; long left = len; int n;
                while (left > 0 && (n = body.read(b, 0, (int) Math.min(b.length, left))) > 0) { o.write(b, 0, n); left -= n; }
                if (left > 0 || body.read() >= 0) throw new IOException("el archivo ha cambiado de tamaño");
            }
            o.flush();
            Resp r = new Resp(); r.s = s;
            InputStream in = new BufferedInputStream(s.getInputStream(), 65536);
            do {
                String[] st = line(in).split(" ");
                if (st.length < 2) throw new IOException("respuesta rara");
                r.code = Integer.parseInt(st[1]);
                for (String l; !(l = line(in)).isEmpty();) {
                    String k = l.toLowerCase(Locale.US);
                    if (k.startsWith("content-length:")) r.len = Long.parseLong(k.substring(15).trim());
                    if (k.startsWith("transfer-encoding:") && k.contains("chunked")) r.chunked = true;
                }
            } while (r.code / 100 == 1);
            r.in = r.chunked ? new Chunks(in) : r.len >= 0 ? new Exact(in, r.len) : in;
            return r;
        } catch (IOException e) { s.close(); throw e; } catch (RuntimeException e) { s.close(); throw new IOException("respuesta rara"); }
    }
    static String line(InputStream in) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream(); int c;
        while ((c = in.read()) >= 0 && c != '\n') { if (c != '\r') b.write(c); if (b.size() > 16384) throw new IOException("cabecera enorme"); }
        if (c < 0 && b.size() == 0) throw new EOFException();
        return b.toString("UTF-8");
    }
    /** Corta justo en Content-Length y se queja si la conexión muere antes. */
    static class Exact extends InputStream {
        final InputStream in; long left;
        Exact(InputStream in, long n) { this.in = in; left = n; }
        @Override public int read() throws IOException { byte[] b = new byte[1]; return read(b, 0, 1) < 0 ? -1 : b[0] & 255; }
        @Override public int read(byte[] b, int o, int l) throws IOException { if (left <= 0) return -1; int n = in.read(b, o, (int) Math.min(l, left)); if (n < 0) throw new EOFException(); left -= n; return n; }
    }
    static class Chunks extends InputStream {
        final InputStream in; long left; boolean end, first = true;
        Chunks(InputStream in) { this.in = in; }
        @Override public int read() throws IOException { byte[] b = new byte[1]; return read(b, 0, 1) < 0 ? -1 : b[0] & 255; }
        @Override public int read(byte[] b, int o, int l) throws IOException {
            if (end) return -1;
            if (left == 0) { if (!first) line(in); first = false; left = Long.parseLong(line(in).split(";")[0].trim(), 16); if (left == 0) { end = true; return -1; } }
            int n = in.read(b, o, (int) Math.min(l, left)); if (n < 0) throw new EOFException(); left -= n; return n;
        }
    }
    void simple(String m, String rel, int... ok) throws IOException {
        Resp r = send(m, rel, new String[0], null, 0);
        try { for (int c : ok) if (r.code == c) return; throw new Err(r.code); } finally { r.close(); }
    }

    List<Item> list(String rel, int depth) throws IOException {
        byte[] q = "<?xml version=\"1.0\"?><d:propfind xmlns:d=\"DAV:\"><d:prop><d:getcontentlength/><d:resourcetype/><d:quota-available-bytes/><d:quota-used-bytes/></d:prop></d:propfind>".getBytes("UTF-8");
        Resp r = send("PROPFIND", rel, new String[]{"Depth: " + depth, "Content-Type: application/xml; charset=utf-8"}, new ByteArrayInputStream(q), q.length);
        try {
            if (r.code != 207) throw new Err(r.code);
            DocumentBuilderFactory f = DocumentBuilderFactory.newInstance(); f.setNamespaceAware(true); f.setExpandEntityReferences(false);
            NodeList l = f.newDocumentBuilder().parse(r.in).getElementsByTagNameNS("DAV:", "response");
            List<Item> out = new ArrayList<Item>();
            String self = URLDecoder.decode(path(rel).replace("+", "%2B"), "UTF-8").replaceAll("/+$", "");
            for (int i = 0; i < l.getLength(); i++) {
                Element e = (Element) l.item(i);
                String h = text(e, "href"); if (h.startsWith("http")) h = h.replaceFirst("^https?://[^/]+", "");
                h = URLDecoder.decode(h.replace("+", "%2B"), "UTF-8").replaceAll("/+$", "");
                if (h.equals(self)) { long a = num(text(e, "quota-available-bytes")), u = num(text(e, "quota-used-bytes")); if (a >= 0 && u >= 0) { free = a; used = u; } if (depth > 0) continue; }
                Item it = new Item(); it.name = h.substring(h.lastIndexOf('/') + 1); it.size = num(text(e, "getcontentlength")); it.dir = e.getElementsByTagNameNS("DAV:", "collection").getLength() > 0;
                out.add(it);
            }
            return out;
        } catch (IOException e) { throw e; } catch (Exception e) { throw new IOException("respuesta rara"); } finally { r.close(); }
    }
    static String text(Element e, String t) { NodeList l = e.getElementsByTagNameNS("DAV:", t); return l.getLength() == 0 ? "" : l.item(0).getTextContent().trim(); }
    static long num(String s) { try { return Long.parseLong(s); } catch (NumberFormatException e) { return -1; } }

    /** Sube y no da el visto bueno hasta que el servidor dice que tiene el tamaño exacto. */
    void put(String rel, InputStream in, long len) throws IOException {
        Resp r = send("PUT", rel, new String[]{"Content-Type: application/octet-stream"}, in, len);
        try { if (r.code / 100 != 2) throw new Err(r.code); } finally { r.close(); }
        List<Item> l = list(rel, 0);
        if (l.size() != 1 || l.get(0).size != len) throw new IOException("la copia no cuadra");
    }
    void get(String rel, OutputStream out) throws IOException {
        Resp r = send("GET", rel, new String[0], null, 0);
        try { if (r.code != 200) throw new Err(r.code); byte[] b = new byte[65536]; int n; while ((n = r.in.read(b)) > 0) out.write(b, 0, n); } finally { r.close(); }
    }
    static String unique(String n, Set<String> taken) {
        n = n.replaceAll("[/\\\\\\x00-\\x1f]", "_").trim(); if (n.isEmpty() || n.equals(".") || n.equals("..")) n = "archivo";
        int d = n.lastIndexOf('.'); String a = d > 0 ? n.substring(0, d) : n, b = d > 0 ? n.substring(d) : ""; String r = n;
        for (int i = 2; taken.contains(r); i++) r = a + " (" + i + ")" + b;
        return r;
    }
}
