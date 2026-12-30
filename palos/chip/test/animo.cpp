// Prueba larga del animo de Pal y de los avisos (Verilator). ./animo.sh
#include "Vtt_um_armpal_ap1.h"
#include "verilated.h"
#include <cstdio>
#include <cstdlib>
Vtt_um_armpal_ap1 t; int mal=0, vib, son, luces, vs0, hsn, vsn;
void ck(){t.clk=0;t.eval();t.clk=1;t.eval();}
void ok(const char*n,bool b){printf("  %s %s\n",b?"ok ":"MAL",n);mal+=!b;}
long suma; bool negro;
void cuadro(int ui,int n=1){t.ui_in=ui;for(int f=0;f<n;f++){int l=-1;suma=0;negro=true;hsn=vsn=0;
 for(int i=0;i<420000;i++){ck();int s=t.uio_out>>7;if(l>=0&&s!=l)son++;l=s;vib+=t.uio_out&1;luces+=(t.uio_out>>1)&1;
  int o=t.uo_out;if(o&0x77)negro=false;suma=suma*31+(o&0x77);hsn+=!(o>>7);vsn+=!((o>>3)&1);}}}
void cero(){vib=son=luces=0;}
int main(){t.ena=1;t.uio_in=0;t.ui_in=0;t.rst_n=0;for(int i=0;i<9;i++)ck();t.rst_n=1;
 cuadro(1,30);ok("sincronismos: 525 lineas de 96 y 2 lineas de 800",hsn==525*96&&vsn==1600);
 ok("despierto y con pantalla",(t.uio_out&0xc)==4);
 cero();cuadro(1,30);ok("sin avisos no vibra, ni suena, ni luce",!vib&&!son&&!luces);
 cero();cuadro(0x21,3);cuadro(1,70);ok("un aviso vibra, suena y luce",vib&&son&&luces);
 cuadro(0x21,70);cero();cuadro(0x21,30);ok("aviso pegado: no se queda vibrando",!vib&&!son);
 cuadro(0x81,3);cero();cuadro(1,70);ok("al tocar se apaga la luz",!luces);
 cero();cuadro(0x41,130);ok("la alarma insiste",vib>420000L*20&&son);
 ok("y nunca vibra mas de la mitad del tiempo",vib<420000L*65);
 cuadro(0xc1,3);cero();cuadro(0x41,130);ok("un toque la para aunque la alarma siga puesta",!vib&&!son&&!luces);
 cuadro(1,3);cero();cuadro(0x41,70);ok("la siguiente alarma vuelve a sonar",vib&&son);
 cuadro(1,70);cero();cuadro(0x41,64);cuadro(1,64);cero();cuadro(1,30);ok("al quitar la alarma se calla",!vib&&!son);
 cuadro(0,3);ok("brazo abajo: dormido",(t.uio_out&8));cuadro(0,260);ok("a los cuatro segundos, negro",!(t.uio_out&4)&&negro);
 cuadro(0x40,5);ok("la alarma despierta la pantalla",(t.uio_out&4)&&!negro);
 cuadro(1,20);ok("brazo arriba: vuelve",(t.uio_out&0xc)==4&&!negro);
 long a[4];for(int i=0;i<4;i++){t.rst_n=0;for(int k=0;k<9;k++)ck();t.rst_n=1;cuadro(1|i<<3,3);a[i]=suma;}
 ok("cuatro temas distintos",a[0]!=a[1]&&a[1]!=a[2]&&a[2]!=a[3]&&a[0]!=a[2]&&a[0]!=a[3]&&a[1]!=a[3]);
 srand(7);bool esta=true;for(int i=0;i<150;i++)cuadro(rand()&255);cuadro(1,3);cuadro(0x81,3);cero();cuadro(1,40);ok("tras 150 cuadros de entradas al azar se calla",!vib&&!son);
 puts(mal?"HAY FALLOS":"TODO BIEN");return mal!=0;}
