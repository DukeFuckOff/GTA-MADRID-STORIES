/*
 * AP-1 mini: el primer chip de Armpal.
 * Dibuja a Pal él solo por VGA (640x480) y lleva los avisos del brazo: vibración, luz y sonido.
 * Sin procesador, sin memoria y sin programa: todo es lógica.
 * SPDX-License-Identifier: Apache-2.0
 */
`default_nettype none

module tt_um_armpal_ap1 (
    input  wire [7:0] ui_in,    // 0 brazo arriba, 1 mira izq, 2 mira dcha, 4:3 tema, 5 aviso, 6 alarma, 7 toque
    output wire [7:0] uo_out,   // VGA (Pmod TinyVGA)
    input  wire [7:0] uio_in,
    output wire [7:0] uio_out,  // 0 vibra, 1 luz, 2 pantalla encendida, 3 dormido, 7 sonido
    output wire [7:0] uio_oe,
    input  wire       ena,
    input  wire       clk,      // 25,175 MHz (25 MHz también vale)
    input  wire       rst_n
);
  // el reinicio entra cuando quiera, pero se suelta en su sitio: así ningún biestable se despierta antes que otro
  reg [1:0] rs;
  always @(posedge clk or negedge rst_n)
    if (!rst_n) rs <= 0; else rs <= {rs[0], 1'b1};
  wire rn = rs[1];

  wire hs, vs, ve, cuadro;
  wire [9:0] x, y;
  vga_sinc sinc (.clk(clk), .rst_n(rn), .x(x), .y(y), .hs(hs), .vs(vs), .ve(ve), .cuadro(cuadro));

  // entradas: se miran una vez por cuadro, que quita rebotes, y pasan por dos biestables para no pillar cambios a medias
  reg [7:0] s, e;
  reg [1:0] ant;
  always @(posedge clk or negedge rn)
    if (!rn) begin s <= 0; e <= 0; ant <= 0; end
    else if (cuadro) begin s <= ui_in; e <= s; ant <= {e[7], e[5]}; end

  wire [8:0] cy;
  wire signed [5:0] mira;
  wire [5:0] parp;
  wire on, vibra, luz, dormido;
  wire [1:0] nota;
  wire [7:0] n;
  animo animo (.clk(clk), .rst_n(rn), .cuadro(cuadro), .brazo(e[0]), .izq(e[1]), .dcha(e[2]),
      .aviso(e[5] & ~ant[0]), .alarma(e[6]), .toque(e[7] & ~ant[1]),
      .cy(cy), .mira(mira), .parp(parp), .on(on), .vibra(vibra), .luz(luz), .dormido(dormido), .nota(nota), .n(n));

  wire [5:0] rgb;
  dibujo dibujo (.x(x), .y(y), .cy(cy), .mira(mira), .parp(parp), .tema(e[4:3]), .n(n), .rgb(rgb));

  // sonido: divide las líneas de VGA (31,5 kHz), que ya están ahí
  reg [5:0] ton; reg son;
  wire linea = (x == 10'd799);
  always @(posedge clk or negedge rn)
    if (!rn) begin ton <= 0; son <= 0; end
    else if (nota == 0) begin ton <= 0; son <= 0; end
    else if (linea) begin
      if (ton == 0) begin ton <= nota == 2'd1 ? 6'd23 : nota == 2'd2 ? 6'd17 : 6'd14; son <= ~son; end
      else ton <= ton - 6'd1;
    end

  // salida registrada: el color y los sincronismos salen a la vez y sin picos
  reg [7:0] o;
  wire [5:0] c = ve && on ? rgb : 6'd0;
  always @(posedge clk or negedge rn)
    if (!rn) o <= 8'b1000_1000;
    else o <= {hs, c[0], c[2], c[4], vs, c[1], c[3], c[5]};

  assign uo_out  = o;
  assign uio_out = {son, 3'b000, dormido, on, luz, vibra};
  assign uio_oe  = 8'b1000_1111;
  wire _nada = &{ena, uio_in, 1'b0};
endmodule

// ---------------------------------------------------------------- barrido de la pantalla
module vga_sinc (input wire clk, input wire rst_n, output reg [9:0] x, output reg [9:0] y, output wire hs, output wire vs, output wire ve, output wire cuadro);
  wire fx = (x == 10'd799), fy = (y == 10'd524);
  always @(posedge clk or negedge rst_n)
    if (!rst_n) begin x <= 0; y <= 0; end
    else begin
      x <= fx ? 10'd0 : x + 10'd1;
      if (fx) y <= fy ? 10'd0 : y + 10'd1;
    end
  assign hs = ~(x >= 10'd656 && x < 10'd752);
  assign vs = ~(y >= 10'd490 && y < 10'd492);
  assign ve = x < 10'd640 && y < 10'd480;
  assign cuadro = fx && y == 10'd480;   // una vez por imagen, ya fuera de lo que se ve
endmodule

// ---------------------------------------------------------------- el ánimo de Pal y los avisos. Todo va a paso de cuadro (60 por segundo)
module animo (
    input wire clk, input wire rst_n, input wire cuadro, input wire brazo, input wire izq, input wire dcha, input wire aviso, input wire alarma, input wire toque,
    output wire [8:0] cy, output reg signed [5:0] mira, output reg [5:0] parp,
    output wire on, output wire vibra, output wire luz, output wire dormido, output wire [1:0] nota, output wire [7:0] n);

  reg [7:0] t;          // cuadros
  reg [7:0] azar;       // para que no parpadee ni mire siempre igual
  reg [4:0] salto;      // 31..0 mientras salta
  reg [5:0] pulso;      // lo que queda de vibración y sonido
  reg [3:0] sin;        // cuartos de segundo con el brazo abajo
  reg       hecha;      // la alarma ya se ha parado con un toque
  reg       pend;       // hay un aviso sin mirar
  reg       guino;      // cerrando los ojos

  assign n = t;
  assign dormido = ~brazo;
  assign on = brazo | (sin != 4'd15) | suena;
  wire suena = alarma & ~hecha;

  // vibra dos veces por aviso. La alarma repite cada segundo, y nunca se queda pegada: el pulso siempre se acaba
  assign vibra = pulso[4] & (pulso[3] | pulso[2]);
  assign luz   = suena ? t[4] : pend & t[5];
  assign nota  = pulso == 0 ? 2'd0 : pulso[5] ? 2'd1 : pulso[4] ? 2'd2 : pulso[3] ? 2'd3 : 2'd0;

  // salto: una parábola, j*(31-j)/4
  wire [4:0] baja = 5'd31 - salto;
  wire [9:0] alto = salto * baja;
  // respira: sube y baja 7 puntos
  wire [3:0] resp = t[7] ? ~t[6:3] : t[6:3];
  assign cy = 9'd240 + {5'd0, resp} - {1'b0, alto[9:2]};

  wire signed [5:0] meta = izq ? -6'sd18 : dcha ? 6'sd18 : azar[7:6] == 2'b01 ? -6'sd10 : azar[7:6] == 2'b10 ? 6'sd10 : 6'sd0;
  wire [5:0] cierra = 6'd3;

  always @(posedge clk or negedge rst_n)
    if (!rst_n) begin
      t <= 0; azar <= 8'h5a; salto <= 0; pulso <= 0; sin <= 0; hecha <= 0; pend <= 0; guino <= 0; mira <= 0; parp <= 6'd3;
    end else if (cuadro) begin
      t <= t + 8'd1;
      if (t[5:0] == 0) azar <= {azar[6:0], azar[7] ^ azar[5] ^ azar[4] ^ azar[3]};
      if (brazo | suena) sin <= 0; else if (t[3:0] == 0 && sin != 4'd15) sin <= sin + 4'd1;

      if (!alarma) hecha <= 0; else if (toque) hecha <= 1;
      if (aviso) pend <= 1; else if (toque) pend <= 0;

      if (aviso | (suena & t[5:0] == 0 & ~toque)) pulso <= 6'd63;
      else if (toque) pulso <= 0;
      else if (pulso != 0) pulso <= pulso - 6'd1;

      if (salto != 0) salto <= salto - 5'd1;
      else if (aviso | toque | (suena & t[5:0] == 0)) salto <= 5'd31;

      // los ojos van hacia donde toca, sin saltos
      if (mira < meta) mira <= mira + 6'sd1; else if (mira > meta) mira <= mira - 6'sd1;

      // párpados: cerrados del todo quedan en una raya
      if (dormido & ~suena) begin guino <= 0; if (parp > cierra) parp <= parp - 6'd1; end
      else if (guino) begin if (parp <= 6'd8) guino <= 0; else parp <= parp - 6'd8; end
      else if (parp < 6'd44) parp <= parp + 6'd6 > 6'd44 ? 6'd44 : parp + 6'd6;
      else if ((t[5:0] == 6'd40 && azar[1:0] == 0) || toque) guino <= 1;
    end
endmodule

// ---------------------------------------------------------------- cada punto de la pantalla, de atrás hacia delante
module dibujo (input wire [9:0] x, input wire [9:0] y, input wire [8:0] cy, input wire signed [5:0] mira, input wire [5:0] parp, input wire [1:0] tema, input wire [7:0] n, output wire [5:0] rgb);
  // tramado de 4x4: con 2 bits por color es lo que hace los degradados
  wire [3:0] b = {x[0] ^ y[0], y[0], x[1] ^ y[1], y[1]};

  // cuerpo: una elipse de 296x256
  wire signed [10:0] dx = $signed({1'b0, x}) - 11'sd320, dy = $signed({1'b0, y}) - $signed({2'b0, cy});
  wire [9:0] ax = dx[10] ? ~dx[9:0] : dx[9:0], ay = dy[10] ? ~dy[9:0] : dy[9:0];
  wire [15:0] x2, y2;
  cuadrado qx (.a(ax[7:0]), .q(x2));
  cuadrado qy (.a(ay[7:0]), .q(y2));
  wire [16:0] r = {1'b0, x2} - {3'b0, x2[15:2]} + {1'b0, y2};
  wire cuerpo = ax[9:8] == 0 && ay[9:8] == 0 && r < 17'd16384;

  // sombra en el suelo: no salta con él
  wire [9:0] sy = y - 10'd392;
  wire [4:0] as = sy[9] ? ~sy[4:0] : sy[4:0];
  wire [15:0] s2;
  cuadrado qs (.a({3'b0, as}), .q(s2));
  wire cerca = (sy[9:4] == 0) || (sy[9:4] == 6'h3f && sy[3:0] != 0);
  wire sombra = cerca && ax[9:8] == 0 && ({1'b0, x2} + {s2[9:0], 7'b0} < 17'd14000);

  // ojos: uno y su espejo, pero la mirada los mueve juntos
  wire signed [10:0] ox = dx - {{5{mira[5]}}, mira};
  wire [9:0] aox = ox[10] ? ~ox[9:0] : ox[9:0];
  wire signed [10:0] ex = $signed({1'b0, aox}) - 11'sd50, ey = dy + 11'sd8;
  wire [9:0] aex = ex[10] ? ~ex[9:0] : ex[9:0], aey = ey[10] ? ~ey[9:0] : ey[9:0];
  wire [15:0] ex2, ey2;
  cuadrado qex (.a({3'b0, aex[4:0]}), .q(ex2));
  cuadrado qey (.a({2'b0, aey[5:0]}), .q(ey2));
  wire [12:0] er = {2'b0, ex2[9:0], 1'b0} + {4'b0, ex2[9:1]} + {1'b0, ey2[11:0]};
  wire ojo = aex[9:5] == 0 && aey[9:6] == 0 && er < 13'd1764 && aey[5:0] < parp;
  // brillo de arriba y reflejo celeste de abajo
  wire [4:0] bx = aex[4:0], by = ey[4:0] + 5'd20;
  wire brillo = aex[9:3] == 0 && ey < -11'sd12 && ey > -11'sd31 && parp > 6'd30 && (bx + (by[4] ? ~by[4:0] : by[4:0]) < 5'd13);
  wire refl = ~ey[10] && ey[5:0] > 6'd6 && parp > 6'd12 && {1'b0, ey[5:2]} + 5'd2 > {1'b0, b};

  // luz del cuerpo: blanco arriba a la izquierda, celeste abajo a la derecha. Baja en dos pasos tramados: 3, 2, 1
  wire signed [10:0] lz = dy + (dx >>> 1) + 11'sd72;
  wire [4:0] lu = lz[10] ? 5'd0 : lz[7:3];
  wire [5:0] lt = {1'b0, lu} + {2'b0, b};
  wire borde = r > 17'd14700;
  wire [1:0] cr = 2'd3 - lt[5:4];
  wire [5:0] cc = {borde ? 2'd1 : cr, borde & lt[5] ? 2'd2 : 2'd3, 2'd3};

  // fondos: un nivel de 0 a 31 en diagonal, o de arriba abajo, y el mismo tramado
  wire [9:0] dg = {1'b0, x[9:1]} + {1'b0, y[8:0]};
  wire [4:0] nv = tema[1] ^ tema[0] ? {1'b0, y[8:5]} + {2'b0, y[8:6]} + 5'd4 : dg[9:5];
  wire [5:0] nt = {1'b0, nv} + {2'b0, b};
  wire [1:0] h = nt[5:4];
  wire estrella = x[4:0] == {y[7:5] ^ x[7:5], 2'b01} && y[4:0] == {x[9:8] ^ y[6:5], x[7:5]} && (x[5] ^ y[5] ^ n[6] | x[6]);
  wire [5:0] f0 = {h == 0 ? 2'd1 : h == 1 ? 2'd2 : 2'd3, 4'b1111};     // Armpal: celeste a blanco
  wire [5:0] f1 = estrella ? 6'b111111 : {1'b0, h[1], 2'b00, h};       // Cosmos: del negro al azul y al morado
  wire [5:0] f2 = {2'b00, 2'd2 - h, 2'd3 - h};                         // Abismo: agua que se oscurece
  wire [5:0] f3 = {1'b0, h[1], 1'b0, h[1], 1'b0, h != 0};              // Onix: negro con un reflejo frio
  wire [5:0] f = tema == 0 ? f0 : tema == 1 ? f1 : tema == 2 ? f2 : f3;
  // la sombra baja un paso cada color, en puntos alternos
  wire q = sombra & (x[0] ^ y[0]);
  wire [5:0] fs = {f[5:4] - {1'b0, q & |f[5:4]}, f[3:2] - {1'b0, q & |f[3:2]}, f[1:0] - {1'b0, q & |f[1:0] & ~tema[0] & tema[1]}};

  assign rgb = cuerpo ? (ojo ? (brillo ? 6'b111111 : refl ? 6'b011111 : 6'b000000) : cc) : fs;
endmodule

// ---------------------------------------------------------------- a*a con la mitad de sumas que una multiplicación: cada pareja de bits se cuenta una vez y vale doble
module cuadrado (input wire [7:0] a, output wire [15:0] q);
  assign q = {1'b0, a[7], 1'b0, a[6], 1'b0, a[5], 1'b0, a[4], 1'b0, a[3], 1'b0, a[2], 1'b0, a[1], 1'b0, a[0]}
    + {13'b0, a[1] & a[0], 2'b0}
    + {11'b0, {2{a[2]}} & a[1:0], 3'b0}
    + {9'b0, {3{a[3]}} & a[2:0], 4'b0}
    + {7'b0, {4{a[4]}} & a[3:0], 5'b0}
    + {5'b0, {5{a[5]}} & a[4:0], 6'b0}
    + {3'b0, {6{a[6]}} & a[5:0], 7'b0}
    + {1'b0, {7{a[7]}} & a[6:0], 8'b0};
endmodule
