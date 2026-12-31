package com.armpal.palos;

import android.app.PendingIntent;
import android.content.*;
import android.content.pm.PackageManager;
import android.hardware.usb.*;
import java.io.*;
import java.nio.ByteBuffer;

/** El otro móvil, por cable. Aquí el que manda es el Armpal (USB OTG): busca en el otro la puerta de la depuración USB y habla por ella.
 *  Con un cable directo de micro-USB a USB-C manda siempre el otro, y eso lo decide el enchufe, no el programa: solo se puede avisar. */
class Cable implements Closeable {
    static UsbManager usb(Context c) { return (UsbManager) c.getSystemService(Context.USB_SERVICE); }
    static boolean puede(Context c) { return c.getPackageManager().hasSystemFeature(PackageManager.FEATURE_USB_HOST) && usb(c) != null; }
    static UsbInterface puerta(UsbDevice d) { for (int i = 0; i < d.getInterfaceCount(); i++) { UsbInterface f = d.getInterface(i); if (f.getInterfaceClass() == 255 && f.getInterfaceSubclass() == 66 && f.getInterfaceProtocol() == 1 && f.getEndpointCount() >= 2) return f; } return null; }
    /** Un ratón, un pincho o unos cascos no son un móvil sin depuración. */
    static boolean movil(UsbDevice d) { if (d.getDeviceClass() == 9) return false; for (int i = 0; i < d.getInterfaceCount(); i++) { int c = d.getInterface(i).getInterfaceClass(); if (c != 1 && c != 3 && c != 7 && c != 8 && c != 9 && c != 11 && c != 14) return true; } return false; }
    static UsbDevice busca(Context c, boolean conPuerta) { try { for (UsbDevice d : usb(c).getDeviceList().values()) if (conPuerta ? puerta(d) != null : movil(d)) return d; } catch (RuntimeException e) { } return null; }
    /** Hay cable con datos, pero el que manda es el otro lado. */
    static boolean reves(Context c) { Intent i = c.registerReceiver(null, new IntentFilter("android.hardware.usb.action.USB_STATE")); return i != null && i.getBooleanExtra("connected", false) && !i.getBooleanExtra("host_connected", false); }
    static void pregunta(Context c, UsbDevice d) { usb(c).requestPermission(d, PendingIntent.getBroadcast(c, 77, new Intent("com.armpal.palos.CABLE").setPackage(c.getPackageName()), 0)); }

    final UsbDeviceConnection u; final UsbInterface f; UsbEndpoint de, a; final UsbRequest pide = new UsbRequest(); volatile boolean fuera; final ByteBuffer b = ByteBuffer.allocateDirect(16384);
    Cable(Context c, UsbDevice d) throws IOException {
        f = puerta(d); if (f == null) throw new Adb.Malo("canal"); u = usb(c).openDevice(d); if (u == null) throw new IOException("usb: no abre");
        for (int i = 0; i < f.getEndpointCount(); i++) { UsbEndpoint e = f.getEndpoint(i); if (e.getType() == UsbConstants.USB_ENDPOINT_XFER_BULK) { if (e.getDirection() == UsbConstants.USB_DIR_IN) de = e; else a = e; } }
        if (de == null || a == null || !u.claimInterface(f, true) || !pide.initialize(u, de)) { u.close(); throw new IOException("usb: ocupado"); }
    }
    /** Lee de verdad esperando: con un límite de tiempo, Android puede tirar lo que ya había llegado. Para soltarlo se cancela. */
    final InputStream entra = new InputStream() {
        int n, i; final byte[] uno = new byte[1];
        @Override public int read() throws IOException { return read(uno, 0, 1) < 0 ? -1 : uno[0] & 255; }
        @Override public int read(byte[] q, int o, int k) throws IOException { if (k == 0) return 0; while (i == n) { if (fuera) return -1; b.clear(); if (!pide.queue(b, b.capacity())) throw new IOException("usb: cortado"); if (u.requestWait() == null || fuera) throw new IOException("usb: cortado"); n = b.position(); i = 0; } k = Math.min(k, n - i); b.position(i); b.get(q, o, k); i += k; return k; }
    };
    /** Cada escritura es un envío. Si acaba justo en un paquete entero hay que mandar otro vacío, o el otro lado se queda esperando más. */
    final OutputStream sale = new OutputStream() {
        @Override public void write(int x) throws IOException { write(new byte[]{(byte) x}, 0, 1); }
        @Override public void write(byte[] q, int o, int k) throws IOException { if (k == 0) return; int t = k; while (k > 0) { if (fuera) throw new IOException("usb: cortado"); byte[] z = java.util.Arrays.copyOfRange(q, o, o + Math.min(k, 16384)); int r = u.bulkTransfer(a, z, z.length, 5000); if (r <= 0) throw new IOException("usb: no sale"); o += r; k -= r; } if (t % a.getMaxPacketSize() == 0) u.bulkTransfer(a, new byte[1], 0, 1000); }
    };
    @Override public synchronized void close() { if (fuera) return; fuera = true; try { pide.cancel(); } catch (RuntimeException e) { } new Thread() { @Override public void run() { try { Thread.sleep(400); } catch (InterruptedException e) { } try { u.releaseInterface(f); } catch (RuntimeException e) { } pide.close(); u.close(); } }.start(); }
}
