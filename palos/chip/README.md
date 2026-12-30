# AP-1 mini, el primer chip de Armpal

Dibuja a Pal en una pantalla VGA sin procesador, memoria ni programa, y lleva los avisos del brazo: vibración, luz y sonido.
No es el procesador del Armpal: el móvil sigue necesitando uno comprado.

- **Dónde se fabrica:** Tiny Tapeout, tirada TTIHP27a (IHP, 130 nm). Cierra el 8 de marzo de 2027.
- **Tamaño:** una parcela, 202 × 155 µm. Ocupada al 83 %.
- **Comprobado en ordenador (30/12/2026):** reglas de fabricación, circuito igual al dibujo, tiempos en los tres extremos,
  y el examen de Tiny Tapeout 10 de 10. La imagen se ha probado también con las puertas reales.
- **Sin comprobar:** el chip no existe todavía. Nadie lo ha encendido ni lo ha probado en un monitor.

Pruebas: `cd test && make` (imagen, con cocotb) y `test/animo.sh` (comportamiento, con Verilator).

Para encargarlo, esta carpeta tiene que ser la raíz de un repositorio público de GitHub: ahí se ejecuta `gds` y su
resultado es lo que se envía en app.tinytapeout.com.
