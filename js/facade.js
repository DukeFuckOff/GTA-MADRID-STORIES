// =====================================================================
//  facade.js — edificios rehechos desde cero (sin la textura de la v0.1)
//  · Shader de fachada procedural: ventanas con hueco real (parallax), jambas,
//    alféizar y dintel en sombra; detrás del cristal hay habitaciones de
//    verdad (interior mapping: suelo, techo, paredes, muebles, lámpara y tele)
//    que por la noche se encienden una a una. Reflejo del cielo con Fresnel.
//  · Persianas enrollables a media altura, cortinas, contraventanas, rejas en
//    la planta baja, portales de madera, escaparates con rótulo y cierres.
//  · Ladrillo, sillería, paneles de hormigón y revoco según el estilo.
//  · Las ventanas encajan en cada pared (sin ventanas cortadas en las esquinas)
//    y las plantas encajan en la altura del edificio.
//  · Relieve 3D de cerca (por celdas alrededor de la cámara): balcones con
//    barandilla de forja, alféizares, guardapolvos, impostas, cornisas,
//    pilastras, miradores, galerías de corrala, terrazas, aires
//    acondicionados, macetas, bajantes, chimeneas, antenas y casetones.
// =====================================================================
const FDU = { t: { value: 0 }, det: { value: 200 }, dbg: { value: 0 } };
const FD_CW = [3.4, 3.3, 3.2, 3.0, 1.6, 3.3, 3.6, 3.6, 3.8, 4.5, 3.0, 3.0];
// hueco de ventana por estilo: [x0, x1, y0, y1, profundidad (m)] en fracción de la celda
const FD_WIN = [[.3, .7, .1, .84, .32], [.3, .7, .24, .8, .3], [.3, .7, .2, .8, .26], [.04, .96, .28, .82, .18], [0, 1, 0, 1, .04], [.3, .7, .24, .8, .3],
  [.18, .82, .12, .86, .12], [.12, .88, .3, .78, .2], [.32, .68, .2, .8, .4], [.05, .95, .22, .86, .25], [.34, .66, .15, .78, .2], [.32, .68, .2, .82, .3]];
function fdCw(st) { return FD_CW[st] || 3.4; }
function fdWallN(L, st) { return L < 2.2 ? 0 : Math.max(1, Math.round(L / fdCw(st))); }
function fdFloors(b) {
  const fh0 = b.cls <= 2 ? 3.1 : b.cls === 5 || b.cls === 12 || b.cls === 13 ? 5.5 : b.cls === 10 ? 3 : 3.6, top = b.h > 7 ? .55 : .2;
  const nF = Math.max(1, Math.round((b.h - top) / fh0));
  const par = b.roof !== 1 && b.roof !== 2 && b.cls !== 11 && b.cls !== 10 && b.h > 5 && b.st !== 4 ? .9 : 0;
  return { nF, fh: Math.max(1, (b.h - top) / nF), par };
}
const FD_GLSL_WIN = (() => {
  let s = 'vec4 winR(float st){';
  FD_WIN.forEach((w, i) => { s += `if(st<${i}.5)return vec4(${w.slice(0, 4).map(v => v.toFixed(3)).join(',')});`; });
  s += 'return vec4(.3,.7,.24,.8);}float winD(float st){';
  FD_WIN.forEach((w, i) => { s += `if(st<${i}.5)return ${w[4].toFixed(3)};`; });
  return s + 'return .3;}';
})();

// ---------------- material de fachada (sustituye al de la versión 0.1) ----------------
function facadeMaterial(merged) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .88, metalness: 0, vertexColors: !!merged });
  m.customProgramCacheKey = () => merged ? 'fd2Merged' : 'fd2Inst';
  m.onBeforeCompile = s => {
    s.uniforms.uNight = NIGHTU; s.uniforms.uShut = SHUTU; s.uniforms.uTime = FDU.t; s.uniforms.uDet = FDU.det; s.uniforms.uDbg = FDU.dbg;
    const V = 'varying vec4 vI;varying vec2 vFu;varying float vRoof;varying float vTopD;varying float vH;varying float vWp;varying float vSd;varying vec3 vTV;';
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (merged ? 'attribute vec4 aInfo;attribute vec4 aB;' : 'attribute vec3 aInfo;') + V)
      .replace('#include <begin_vertex>', merged ? `#include <begin_vertex>
        vI=vec4(aInfo.x,aInfo.y,aInfo.z*.1,aB.w); vFu=aB.xy; vRoof=step(.5,normal.y); vTopD=aB.z; vH=aB.y*vI.z; vSd=aInfo.w/61.; vWp=aB.x*max(aB.w,1.)+vSd*13.;
        vec3 wpF=(modelMatrix*vec4(transformed,1.)).xyz; vec3 nW=normalize(normal); vec3 tW=normalize(vec3(-nW.z,0.,nW.x)+1e-5);
        vec3 vv=cameraPosition-wpF; vTV=vec3(dot(vv,tW),vv.y,dot(vv,nW));` : `#include <begin_vertex>
        vec3 isc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 lp=position*isc; float fw=aInfo.x<3.5&&aInfo.x>2.5?3.:(aInfo.x>3.5&&aInfo.x<4.5?1.6:(aInfo.x>8.5&&aInfo.x<9.5?4.5:3.4));
        bool zf=abs(normal.z)>.5; vFu=vec2((zf?lp.x:lp.z)/fw+4.,lp.y/aInfo.z); vRoof=step(.5,normal.y); vI=vec4(aInfo,fw); vTopD=isc.y-lp.y; vH=lp.y;
        vSd=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453); vSd=floor(vSd*61.+.5)/61.; vWp=(zf?lp.x:lp.z)+vSd*13.;
        vec3 wpF=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz; vec3 nW=normalize(mat3(instanceMatrix)*normal); vec3 tW=normalize(mat3(instanceMatrix)*(zf?vec3(1,0,0):vec3(0,0,1)));
        vec3 vv=cameraPosition-wpF; vTV=vec3(dot(vv,tW),vv.y,dot(vv,nW));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uNight;uniform float uShut;uniform float uTime;uniform float uDet;uniform float uDbg;${V}
float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);} // hash sin seno: estable en cualquier GPU
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float gPX=.01;
float sqK(float x,float k){float w=k*gPX;float a=clamp(w*3.5-.35,0.,1.);float e=max(w,1e-3)*.7;float s=smoothstep(.5-e,.5+e,fract(x))-smoothstep(1.-e,1.,fract(x));return mix(s,.5,a);}
float lnAA(float d,float hw){float w=gPX*.8+1e-4;return (1.-smoothstep(hw-w,hw+w,d))*clamp(hw/max(w,1e-4)*1.2,0.,1.)+ (1.-clamp(hw/max(w,1e-4)*1.2,0.,1.))*clamp(hw/max(w,1e-4),0.,1.)*.6;}
float fadeK(float k){return 1.-clamp(k*gPX*3.5-.35,0.,1.);}
${FD_GLSL_WIN}
vec3 pal(float r){return r<.2?vec3(.86,.82,.72):r<.38?vec3(.93,.92,.88):r<.52?vec3(.70,.78,.80):r<.64?vec3(.76,.80,.66):r<.76?vec3(.88,.72,.62):r<.88?vec3(.82,.76,.86):vec3(.95,.86,.62);}
// habitación detrás del cristal (interior mapping)
vec3 room(vec2 pg,vec2 cell,float sd,float cw,float fhc,vec3 tv,float shopK,float st,float lit,vec3 lc){
  vec3 rd=normalize(-tv); rd.z=min(rd.z,-.05); if(abs(rd.x)<1e-3)rd.x=rd.x<0.?-1e-3:1e-3; if(abs(rd.y)<1e-3)rd.y=rd.y<0.?-1e-3:1e-3;
  float D=shopK>.5?6.:(st>2.5&&st<4.5?7.:4.2); vec3 p0=vec3(pg.x*cw,pg.y*fhc,0.);
  vec3 tt=vec3(rd.x>0.?(cw-p0.x)/rd.x:-p0.x/rd.x, rd.y>0.?(fhc-p0.y)/rd.y:-p0.y/rd.y, D/(-rd.z));
  float t=max(min(tt.x,min(tt.y,tt.z)),0.); vec3 hp=p0+rd*t; float rmg=1.+t*.35;
  float rs=hh(cell*3.17+sd*7.); vec3 wc=pal(rs)*.8, rc;
  if(shopK>.5)wc=vec3(.9);
  if(t==tt.y){
    if(rd.y<0.){ // suelo: parqué, terrazo o baldosa
      float fk=fract(rs*13.); rc=fk<.5?vec3(.45,.28,.15)*(.8+.25*mix(.5,hh(vec2(floor(hp.z*4.),floor(hp.x*1.3+hp.z*4.))),fadeK(4.*rmg))):fk<.8?vec3(.62,.58,.52)*(.9+.1*mix(.5,hh(floor(hp.xz*3.)),fadeK(3.*rmg)*fadeK(3.*rmg))):vec3(.75,.72,.66)*(.85+.15*mix(.5,step(.5,fract(hp.x*1.5+.25*step(.5,fract(hp.z*1.5)))),fadeK(1.5*rmg)*fadeK(1.5*rmg)));
      if(shopK>.5)rc=vec3(.7,.7,.68);
    } else { rc=vec3(.92,.91,.88); // techo con su lámpara
      float dl=length(hp.xz-vec2(cw*.5,-D*.45)); rc+=lc*lit*1.6*smoothstep(.35,.1,dl); if(shopK>.5||st>2.5&&st<4.5){float fz=fadeK(.8*rmg)*fadeK(.5*rmg);float tube=pow(.5+.5*cos(hp.z*5.03),8.)*smoothstep(.1,.3,fract(hp.x*.5))*smoothstep(.9,.7,fract(hp.x*.5));rc+=lc*lit*mix(.1,.8*tube,fz);} }
  } else if(t==tt.x){ rc=wc*.82;
    if(fract(rs*29.)>.55&&hp.y<2.1&&hp.z<-1.&&hp.z>-1.9)rc=vec3(.42,.3,.2); // puerta
  } else { rc=wc; float fx=hp.x/cw;
    if(shopK>.5){ float sh=step(.2,fract(hp.y*2.2)); rc=mix(vec3(.25),pal(hh(vec2(floor(fx*9.),floor(hp.y*2.2))+cell)),sh)*(hp.y<2.2?1.:.9); }
    else {
      float fk=fract(rs*7.); if(hp.y<.85&&fx>.12&&fx<.7&&fk<.55)rc=fk<.25?vec3(.3,.22,.2):vec3(.5,.42,.35);    // sofá / cómoda
      if(fk>.55&&fk<.8&&hp.y<2.&&fx>.62&&fx<.92)rc=vec3(.38,.27,.18);                                       // armario
      if(fract(rs*3.)>.45&&hp.y>1.3&&hp.y<1.95&&abs(fx-.42)<.14)rc=pal(fract(rs*41.))*vec3(.6,.5,.4);       // cuadro
      if(st>2.5&&st<4.5){ rc=vec3(.8); if(hp.y<.78)rc=vec3(.35,.33,.3); if(hp.y<.78&&abs(fract(fx*2.)-.5)<.08)rc=vec3(.12);} // oficina: mesas
    }
  }
  float e=min(min(hp.x,cw-hp.x),min(hp.y,fhc-hp.y)); rc*=.55+.45*smoothstep(0.,.6,e)*smoothstep(-D,-D+.5,hp.z);
  float lf=1.3/(1.+.06*dot(hp-vec3(cw*.5,fhc-.3,-D*.45),hp-vec3(cw*.5,fhc-.3,-D*.45)));
  vec3 day=rc*.3*(1.-.06*t)*(1.-uNight*.9);
  vec3 ni=rc*lc*lf*1.05*lit*uNight;
  // tele encendida en los pisos a oscuras
  if(lit<.5&&rs>.82&&shopK<.5&&(st<2.5||st>4.5))ni+=vec3(.25,.35,.7)*(.55+.45*sin(uTime*6.+rs*40.)*sin(uTime*2.3+rs*9.))*.35*uNight*smoothstep(-D+.3,-D+3.,hp.z)*(.4+.6*step(-D+.05,-hp.z));
  return day+ni+rc*lit*.25*(1.-uNight)*step(2.5,st)*step(st,4.5);
}`)
      .replace('#include <map_fragment>', `
        float st=vI.x, shop=vI.y, fhc=max(vI.z,1.), cw=vI.w; vec2 cell=floor(vFu); vec2 f=fract(vFu); float sd=floor(vSd*61.+.5)/61.;
        float dist=length(vTV); bool near=dist<uDet-25.; gPX=max(max(fwidth(vWp),fwidth(vH)),1e-4);
        vec3 wall=diffuseColor.rgb*vColor; vec3 c; vec3 gEm=vec3(0.); float gl=0.;
        vec2 wm=vec2(vWp,vH); float n1=vn(wm*1.9),n2=vn(wm*8.),n3=vn(wm*.18);
        // ---- material de la pared
        if(st==2.||st==11.){ float row=floor(wm.y/.075),bx=(wm.x+mod(row,2.)*.12)/.24; float mort=max(step(fract(wm.y/.075),.15),step(fract(bx),.05));
          float bf=fadeK(13.3)*fadeK(4.17); c=wall*(.8+.32*mix(.5,hh(vec2(floor(bx),row)),bf))*(.9+.1*n2); c=mix(c,vec3(.62,.58,.52),mort*.7*bf); }
        else if(st==8.||st==6.){ float row=floor(wm.y/.45),bx=(wm.x+mod(row,2.)*.35)/.7; float j=max(step(fract(wm.y/.45),.04),step(fract(bx),.025));
          c=wall*(.9+.12*mix(.5,hh(vec2(floor(bx),row)),fadeK(2.22)*fadeK(1.43)))*(.93+.07*n2); c*=1.-j*.25*fadeK(2.22); }
        else if(st==3.||st==7.||st==9.||st==4.){ c=wall*(.92+.08*n2)*(.95+.05*n1); float pj=max(step(fract(wm.x/1.5),.012),step(fract(wm.y/1.05),.012)); c*=1.-pj*.12*fadeK(.667); }
        else c=wall*(.9+.1*n1+.06*n2)*mix(.88,1.05,n3);
        // churretes, suciedad de calle y variación por planta
        float stk=vn(vec2(vWp*3.1,vH*.22))*vn(vec2(vWp*11.,vH*.6)); c*=1.-.2*smoothstep(.3,.62,stk)*smoothstep(0.,6.,vTopD);
        c*=1.-.25*(1.-smoothstep(0.,2.4,vH)); c*=mix(.94,1.04,hh(vec2(cell.y,sd)));
        bool roofF=vRoof>.5;
        // impostas y cornisa pintadas (de cerca las pone la geometría)
        if(!near&&!roofF){ if((st<2.5||st==8.||st>9.5)&&vFu.y>1.){float fy=fract(vFu.y);if(fy<.04)c=wall*1.1;else if(fy<.075)c*=.75;}
          if(vTopD<.45)c=wall*1.12; else if(vTopD<.8)c*=.62; }
        if(vTopD<.1&&!roofF)c=wall*.7;
        vec3 cWall=c;
        // ---- huecos
        bool fl=vFu.y<1.; vec4 R=winR(st); float dep=winD(st), kind=0.;
        float kr=hh(vec2(cell.x*.73+3.,sd*17.));
        if(fl){ if(shop>.5&&kr<.14){R=vec4(.27,.73,0.,.8);dep=.32;kind=2.;} // portal de vecinos entre los locales
          else if(shop>.5){R=vec4(.05,.95,.0,.82);dep=.3;kind=kr<.36?4.:kr<.44?5.:kr<.5?6.:1.;} else if(hh(vec2(cell.x,sd*31.))<.22){R=vec4(.27,.73,0.,.8);dep=.32;kind=2.;} else {R.z=max(R.z,.32);kind=3.;} }
        vec2 cs=vec2(cw,fhc); bool hasW=cw>.1&&vTopD>.85&&!roofF&&fhc>1.6&&(st!=4.||!fl||shop>.5);
        vec2 fwv=fwidth(vFu); float lod=smoothstep(.018,.09,max(fwv.x,fwv.y)); // antes .06-.25: interiores con detalle de 1-2 px → ruido
        float inside=step(R.x,f.x)*step(f.x,R.y)*step(R.z,f.y)*step(f.y,R.w);
        float lr=hh(cell*1.37+sd*3.); bool offi=st>2.5&&st<4.5||st==9.; float litP=offi?.35-.17*uNight:.42-.1*uNight; float lit=step(lr,litP);
        vec3 lc=mix(vec3(1.,.74,.42),vec3(.85,.92,1.),step(.78,hh(cell+3.1))); if(offi)lc=mix(vec3(1.,.9,.74),vec3(.86,.9,.92),step(.5,hh(cell*.37+sd)))*.75;
        float rsd=hh(cell*1.71+sd*13.);
        // contraventanas (abiertas a los lados o cerradas)
        bool shtSt=(st<1.5||st==8.||st==10.)&&!fl; float sw=(R.y-R.x)*.5;
        if(hasW&&shtSt&&rsd>.18&&inside<.5&&f.y>R.z&&f.y<R.w&&(f.x>R.x-sw&&f.x<R.x||f.x>R.y&&f.x<R.y+sw)){ c=(sd>.5?vec3(.16,.27,.18):vec3(.36,.24,.15))*(.75+.25*sqK(f.y*fhc*9.,9.))*(.9+.1*n2); }
        if(hasW&&inside>.5){
          if(shtSt&&rsd<.1){ c=(sd>.5?vec3(.16,.27,.18):vec3(.36,.24,.15))*(.75+.25*sqK(f.y*fhc*9.,9.))*(1.-.4*step(abs(f.x-(R.x+R.y)*.5),.006)); }
          else if((kind==1.||kind>3.5)&&hh(cell*.91+sd)<uShut*(kind==4.?.2:.92)){ // cierre metálico de la tienda (con algún grafiti)
            float gr=vn(vec2(vWp*.7,vH*1.3)+sd*30.); vec3 gc=mix(vec3(.85,.2,.4),vec3(.2,.6,.9),hh(cell+sd)); c=vec3(.5,.51,.52)*(.8+.2*sqK(vH*14.,14.))*(.85+.2*n2); c=mix(c,gc*.7,smoothstep(.62,.7,gr)*.8); }
          else {
          vec3 tv=vTV; float tz=max(tv.z,.03); vec2 pg=f-(tv.xy/tz)*dep/cs; if(uDbg!=5.)pg=mix(pg,f,lod);
          float inG=step(R.x,pg.x)*step(pg.x,R.y)*step(R.z,pg.y)*step(pg.y,R.w);
          if(inG<.5){ // jambas, alféizar y dintel del hueco
            float tL=pg.x<R.x?(f.x-R.x)/max(f.x-pg.x,1e-4):9.,tR=pg.x>R.y?(R.y-f.x)/max(pg.x-f.x,1e-4):9.,tB=pg.y<R.z?(f.y-R.z)/max(f.y-pg.y,1e-4):9.,tT=pg.y>R.w?(R.w-f.y)/max(pg.y-f.y,1e-4):9.;
            float tm=min(min(tL,tR),min(tB,tT)); float shd=tm==tT?.38:tm==tB?1.05:tm==tL?.6:.72; c=cWall*shd*mix(1.,.72,clamp(tm,0.,1.)); if(uDbg==6.)c=vec3(0.,0.,1.);
          } else {
            vec2 gp=(pg-R.xz)/(R.yw-R.xz); vec2 wsz=(R.yw-R.xz)*cs; vec2 gm=gp*wsz;
            if(kind==2.){ // portal de madera con montante
              vec3 dc=sd<.3?vec3(.28,.17,.09):sd<.55?vec3(.12,.2,.14):sd<.8?vec3(.08,.08,.09):vec3(.35,.1,.08);
              c=dc*(.85+.15*vn(vec2(gm.x*30.,gm.y*2.)));
              vec2 pq=fract(vec2(gm.x/(wsz.x*.5),gm.y/(wsz.y*.4))); if(pq.x>.15&&pq.x<.85&&pq.y>.12&&pq.y<.88)c*=1.12; if(abs(pq.x-.15)<.02||abs(pq.y-.12)<.03)c*=.6;
              if(abs(gm.x-wsz.x*.5)<.015)c*=.4; if(gp.y>.8){c=vec3(.03);gl=1.;gEm=lc*.6*uNight;} if(gp.y>.79&&gp.y<.81)c=dc*.6;
              if(abs(gm.x-wsz.x*.5)<.06&&abs(gm.y-1.05)<.03)c=vec3(.7,.6,.3);
            } else {
              // carpintería
              float fwM=(kind==1.||kind>3.5)?.07:.055, fr=max(max(lnAA(gm.x,fwM),lnAA(wsz.x-gm.x,fwM)),max(lnAA(gm.y,fwM),lnAA(wsz.y-gm.y,fwM)));
              if(st!=4.&&kind!=1.)fr=max(fr,lnAA(abs(gm.x-wsz.x*.5),.03));
              if(st==6.)fr=max(fr,lnAA(abs(fract(gp.x*3.)-.5)*wsz.x/3.,.035)); if(st==3.)fr=max(fr,lnAA(abs(fract(gm.x/1.25+.5)-.5)*1.25,.025));
              if((st<1.5||st==8.||st==11.)&&kind==0.)fr=max(fr,lnAA(abs(gp.y-.74)*wsz.y,.025));
              if(st==4.)fr=max(fr,lnAA(abs(gp.y-.12)*wsz.y,.015)); if((kind==1.||kind>3.5))fr=max(fr,lnAA(abs(gm.x-wsz.x*.5),.04)*step(gp.y,.98));
              vec3 frc=kind==4.?vec3(.22,.12,.06):kind==5.?vec3(.9,.9,.88):st==10.?vec3(.32,.2,.11):(st==3.||st==4.||st==7.||st==9.||(kind==1.||kind>3.5))?vec3(.15,.16,.17):(sd>.7?vec3(.35,.22,.12):vec3(.86,.85,.82));
              // persiana enrollable y cortinas
              float lvl=rsd<.45?0.:(rsd-.45)/.55*.9; if((kind==1.||kind>3.5)||st==4.)lvl=0.;
              float cr=hh(cell+sd*5.); if(uDbg==4.){cr=0.;lvl=0.;} vec3 pcol=rsd>.88?vec3(.6,.5,.36):(sd>.66?vec3(.24,.36,.27):(sd>.33?vec3(.8,.76,.68):vec3(.45,.33,.22)));
              vec3 rm=room(pg,cell,sd,cw,fhc,tv,kind,st,lit,lc); if(uDbg==7.)rm=vec3(.1);
              rm=mix(rm,vec3(.06,.07,.08)*(1.-uNight)+lc*lit*uNight*.35,lod);
              if(gp.y>1.-lvl){ c=pcol*(.78+.22*sqK(gm.y*14.,14.))*(.85+.15*n1); gEm=lc*lit*uNight*.04*sqK(gm.y*14.,14.); if(gp.y<1.-lvl+.03)c*=.6; }
              else if(cr>.55&&kind!=1.&&st!=3.&&st!=4.&&(gp.x<.24||gp.x>.76)){ vec3 cc=pal(fract(cr*17.))*.9; c=cc*(.8+.2*sin(gm.x*40.)*fadeK(6.4)); gEm=cc*lc*lit*uNight*.35; }
              else { float cosT=tz/max(dist,.01), F=.06+.8*pow(1.-cosT,5.); c=vec3(.02); gl=1.; gEm=rm*(1.-F);
                vec3 skyH=vec3(.62,.7,.8); 
                #ifdef USE_FOG
                skyH=fogColor;
                #endif
                float ry=-tv.y/max(dist,.01); vec3 refl=ry>0.?mix(skyH,skyH*vec3(.55,.72,1.08),smoothstep(0.,.7,ry)):mix(skyH*.55,vec3(.06,.065,.07),smoothstep(0.,.25,-ry));
                gEm+=refl*F*(1.-.6*uNight)*(.85+.15*vn(gm*2.+cell));
                if(cr>.88&&kind!=1.)gEm=mix(gEm,vec3(.9,.88,.82)*(.22*(1.-uNight)+lc*lit*uNight*.6),.6); }  // visillo
              if(uDbg==6.)frc=vec3(1.,0.,0.);
              c=mix(c,frc,fr); gEm*=1.-fr; gl*=1.-fr;
              if((kind==1.||kind>3.5)&&gl>.5)gEm+=(kind==4.?vec3(1.,.72,.4)*.5:vec3(1.,.95,.85)*.35)*(1.-uShut*(kind==4.?.25:.9));
            }
          }
          // rejas de la planta baja
          if(kind==3.){ vec2 rp=f*cs; float bar=max(step(abs(fract(rp.x/.13)-.5),.09)*step(.5,fadeK(7.7)),max(step(abs(f.y-R.z-.04),.012),step(abs(R.w-f.y-.04),.012))); if(bar>.5){c=vec3(.07,.07,.075);gl=0.;gEm=vec3(0.);} }
          // barandilla pintada de lejos (de cerca va en 3D)
          if(!near&&st<.5&&!fl&&f.y<R.z+.3){ vec2 rp=f*cs; if(step(abs(fract(rp.x/.12)-.5),.12)*fadeK(8.33)>.5||abs(f.y-R.z-.29)<.01){c=vec3(.05);gl=0.;gEm=vec3(0.);} }
          }
        }
        // rótulo encima del escaparate
        if(hasW&&kind==4.&&f.y>.84&&f.y<.98&&f.x>.04&&f.x<.96){ // BAR: rótulo con letras de verdad
          float bv=hh(cell*1.3+sd); vec3 bg=bv<.33?vec3(.45,.06,.05):bv<.66?vec3(.05,.22,.12):vec3(.06,.06,.07); c=bg*(.9+.1*n2);
          vec2 tp=vec2((f.x-.5)*cw/(.057*fhc)+1.875,(f.y-.865)/.095); float gi=floor(tp.x/1.25);
          if(tp.y>0.&&tp.y<1.&&gi>=0.&&gi<3.){ vec2 q=vec2(fract(tp.x/1.25)*1.25,tp.y); if(q.x<1.){ float bx=floor(q.x*3.),by=floor(q.y*5.);
            float code=gi<.5?27566.:gi<1.5?23530.:23470.; float bit=mod(floor(code/exp2(14.-(by*3.+bx))),2.);
            if(bit>.5){c=vec3(.97,.95,.9);gEm=vec3(1.,.85,.6)*uNight*.8;} } } }
        else if(hasW&&kind==5.&&f.y>.84&&f.y<.98&&f.x>.04&&f.x<.96){ // farmacia: rótulo verde con cruz luminosa
          c=vec3(.06,.38,.16); vec2 cp=vec2((f.x-.5)*cw,(f.y-.91)*fhc); float cx=max(step(abs(cp.x),.17)*step(abs(cp.y),.055),step(abs(cp.x),.055)*step(abs(cp.y),.17));
          if(cx>.5){c=vec3(.2,1.,.35);gEm=vec3(.15,.9,.3)*(.6+.6*uNight);} }
        else if(hasW&&kind==6.&&f.y>.84&&f.y<.98&&f.x>.04&&f.x<.96){ c=vec3(.08,.14,.32); vec2 tp=vec2((f.x-.1)*cw*3.2,(f.y-.86)/.1); if(tp.y>.2&&tp.y<.8&&f.x>.15&&f.x<.85&&fract(tp.x)<.7&&hh(floor(vec2(tp.x,1.))+cell)>.25)c=vec3(.95,.8,.2); } // banco / estanco
        else if(hasW&&(kind==1.||kind>3.5)&&f.y>.84&&f.y<.98&&f.x>.04&&f.x<.96){ vec3 sc=pal(hh(cell+sd*3.)); sc=hh(cell*2.+sd)>.5?sc*.35:sc; c=sc;
          vec2 tp=vec2((f.x-.1)*cw*3.2,(f.y-.86)/.1); if(tp.y>.15&&tp.y<.85&&f.x>.1&&f.x<.9&&hh(floor(vec2(tp.x,0.))+cell)>.3&&fract(tp.x)<.75){c=vec3(.95);gEm=vec3(.9,.85,.7)*uNight*step(.4,hh(cell+sd*9.));} }
        // marco de piedra del portal
        if(hasW&&kind==2.&&inside<.5&&f.y<R.w+.06&&f.x>R.x-.05&&f.x<R.y+.05)c=wall*1.15*(.9+.1*n2);
        // zócalo de granito
        if(vH<.85&&!roofF&&!(inside>.5&&((kind==1.||kind>3.5)||kind==2.))){c=vec3(.36,.35,.33)*(.75+.35*n2)*(.85+.15*vn(wm*20.));gl=0.;gEm=vec3(0.);}
        // azoteas: grava, tela asfáltica o teja
        if(roofF){float rk=hh(vec2(vSd*17.3,vI.z));vec3 rc=rk<.42?vec3(.30,.12,.075):(rk<.8?vec3(.15,.145,.14):vec3(.27,.26,.245));c=rc*(.8+.2*hh(floor(vFu*3.)))*(.85+.25*n3)*(.9+.1*hh(floor(wm*12.)));gl=0.;gEm=vec3(0.);}
        if(uDbg==1.)gEm=vec3(0.);if(uDbg==2.)c=cWall;if(uDbg==3.){c=cWall;gEm=vec3(0.);gl=0.;}
        if(!(c.x==c.x&&c.y==c.y&&c.z==c.z))c=cWall; if(!(gEm.x==gEm.x&&gEm.y==gEm.y&&gEm.z==gEm.z)||gEm.x>1e4)gEm=vec3(0.); gEm=clamp(gEm,0.,40.); diffuseColor.rgb=clamp(c,0.,1.5); vec3 gW=vec3(gl);`)
      .replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,gW.x);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gEm;');
  };
  return m;
}

// =====================================================================
//  Relieve 3D de cerca
// =====================================================================
const FDR = { cells: new Map(), grid: null, G: 80, t: 0, M: null, q: [] };
function fdMats() {
  if (FDR.M) return FDR.M;
  const rail = canvasTex(128, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 4, w, 4); g.fillRect(0, h - 15, w, 2);
    for (let x = 2; x < w; x += 7) g.fillRect(x, 0, 2.2, h); g.strokeStyle = '#fff'; g.lineWidth = 2; for (let x = 0; x < w; x += 21) { g.beginPath(); g.arc(x + 10.5, h - 26, 6, 0, TAU); g.stroke(); } }, null, true);
  const glass = canvasTex(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#6d8aa3'); gr.addColorStop(.5, '#2a3a4a'); gr.addColorStop(1, '#55708a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7); g.fillRect(0, 0, 7, h); g.fillRect(w - 7, 0, 7, h); for (const x of [42, 84]) g.fillRect(x - 3, 0, 6, h); g.fillRect(0, 34, w, 5); });
  const ac = canvasTex(64, 48, (g, w, h) => { g.fillStyle = '#d9d9d4'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a8a86'; g.beginPath(); g.arc(22, 24, 17, 0, TAU); g.fill(); g.strokeStyle = '#4a4a48'; g.lineWidth = 1.5; for (let r = 4; r < 17; r += 4) { g.beginPath(); g.arc(22, 24, r, 0, TAU); g.stroke(); } g.fillStyle = '#bbb'; for (let y = 6; y < 42; y += 5) g.fillRect(44, y, 16, 2); });
  FDR.M = {
    stone: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .82 }),
    rail: new THREE.MeshStandardMaterial({ color: 0x1a1a1c, map: rail, alphaTest: .5, side: THREE.DoubleSide, roughness: .5, metalness: .6 }),
    glass: new THREE.MeshStandardMaterial({ map: glass, roughness: .1, metalness: .45, envMapIntensity: 1.3 }),
    ac: new THREE.MeshStandardMaterial({ map: ac, roughness: .55, metalness: .2 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9 }),
  };
  FDR.Gm = { box: new THREE.BoxGeometry(1, 1, 1), plane: new THREE.PlaneGeometry(1, 1), leaf: new THREE.IcosahedronGeometry(.5, 0) };
  return FDR.M;
}
function fdGrid() {
  if (FDR.grid || !OSMB.list) return FDR.grid;
  FDR.grid = new Map();
  for (const b of OSMB.list) { const k = Math.floor(b.cx / FDR.G) * 100003 + Math.floor(b.cz / FDR.G); let a = FDR.grid.get(k); if (!a) FDR.grid.set(k, a = []); a.push(b); }
  return FDR.grid;
}
// construye el relieve de una celda: devuelve un Group con unas pocas InstancedMesh
function fdBuildCell(list, cx, cz) {
  const M = fdMats(), L = { stone: [], rail: [], glass: [], ac: [], leaf: [] }, col = new THREE.Color();
  const lin = hex => { col.setHex(hex).convertSRGBToLinear(); return [col.r, col.g, col.b]; };
  const put = (k, x, y, z, th, sx, sy, sz, c) => L[k].push(x, y, z, th, sx, sy, sz, c ? c[0] : 1, c ? c[1] : 1, c ? c[2] : 1);
  const IRON = [.12, .12, .12], ZINC = lin(0x8a8e90), TERRA = lin(0xa4502c), BRICK = lin(0x8e4a30), GREY = lin(0x9a9a96), WHITE = lin(0xeeeeea);
  for (const b of list) {
    if (b.cls === 11 || b.cls === 10 || b.h < 3) continue;
    let rs = (b.id * 2654435761) % 2147483647 || 7; const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    const FL = fdFloors(b), fh = FL.fh, base = b.base, yT = base + b.h, st = b.st, w0 = FD_WIN[st] || FD_WIN[1];
    col.setHex(osmColor(b)).convertSRGBToLinear(); const wc = [col.r, col.g, col.b], lite = [Math.min(1, wc[0] * 1.15 + .04), Math.min(1, wc[1] * 1.15 + .04), Math.min(1, wc[2] * 1.15 + .04)];
    const old = st < 2.5 || st === 8 || st > 9.5 || st === 5, balB = st === 0 ? .9 : st === 1 || st === 5 ? (R() < .45 ? .8 : 0) : st === 2 ? (R() < .25 ? .6 : 0) : 0;
    const terr = st === 9 || (st === 7 && R() < .55), gal = st === 10;
    b.rings.forEach((Rg, ri) => {
      const n = Rg.length / 2, H = b.hid[ri];
      for (let i = 0; i < n; i++) {
        const ax = Rg[i * 2], az = Rg[i * 2 + 1], bx = Rg[((i + 1) % n) * 2], bz = Rg[((i + 1) % n) * 2 + 1], WL = hyp(bx - ax, bz - az);
        if (WL < 1 || H[i] === 255) continue;
        const ux = (bx - ax) / WL, uz = (bz - az) / WL, nx = uz, nz = -ux, th = Math.atan2(-uz, ux), hv = H[i], yb = hv ? base + b.mh + hv * .5 : base + b.mh;
        const P = (u, out) => [ax + ux * u + nx * out, az + uz * u + nz * out];
        const mx = (ax + bx) / 2, mz = (az + bz) / 2;
        // cornisa (dos molduras) y albardilla del pretil
        if (b.h > 6 && st !== 4) { const [x, z] = P(WL / 2, .22); put('stone', x, yT - .12, z, th, WL + .3, .3, .44, lite); const [x2, z2] = P(WL / 2, .1); put('stone', x2, yT - .38, z2, th, WL + .1, .16, .2, wc);
          if (FL.par) { const [x3, z3] = P(WL / 2, 0); put('stone', x3, yT + FL.par + .04, z3, th, WL + .05, .08, .32, lite); } }
        if (ri > 0 && hv) continue; // patios: solo cornisa
        const nW = b.mon ? 0 : fdWallN(WL, st); if (!nW) continue; const cw = WL / nW;
        const ww = (w0[1] - w0[0]) * cw;
        // impostas
        if (old && WL > 3) for (let j = 1; j < FL.nF; j++) { const y = base + j * fh; if (y < yb + .5) continue; const [x, z] = P(WL / 2, .05); put('stone', x, y, z, th, WL, .15, .1, lite); }
        // pilastras de la sillería
        if (st === 8 && b.h > 8) for (let k = 0; k <= nW; k++) { const [x, z] = P(k * cw, .07); const h0 = Math.max(yb, base + fh); put('stone', x, (h0 + yT - .5) / 2, z, th, .42, yT - .5 - h0, .14, lite); }
        // bajante de zinc en un extremo
        if (old && WL > 5 && R() < .5) { const [x, z] = P(.25, .08); put('stone', x, (yb + yT) / 2, z, th, .09, yT - yb, .09, ZINC); }
        // terrazas / galerías corridas por planta
        if ((terr || gal) && b.h > 7) for (let j = 1; j < FL.nF; j++) { const y = base + j * fh; if (y < yb + 1) continue;
          const dp = gal ? 1.1 : .95, [x, z] = P(WL / 2, dp / 2); put('stone', x, y - .08, z, th, WL - .2, .16, dp, terr ? WHITE : lite);
          const [fx, fz] = P(WL / 2, dp - .03); if (gal) put('rail', fx, y + .5, fz, th, WL - .3, .95, 1); else put('stone', fx, y + .45, fz, th, WL - .2, .9, .06, st === 9 ? WHITE : wc);
          if (gal) for (let k = 1; k < nW; k++) { const [px, pz] = P(k * cw, dp - .1); put('stone', px, y + fh / 2, pz, th, .1, fh, .1, lin(0x6a4a30)); } }
        // ventana por ventana
        for (let j = 1; j < FL.nF; j++) {
          const y0 = base + j * fh, wy0 = y0 + w0[2] * fh, wy1 = y0 + w0[3] * fh; if (y0 < yb + .4 || wy1 > yT - .3) continue;
          for (let k = 0; k < nW; k++) {
            const uc = (k + .5) * cw, r = R();
            if (st === 6) { // mirador acristalado
              if (r < .75) { const [x, z] = P(uc, .35); put('glass', x, (wy0 + wy1) / 2 + .05, z, th, ww + .3, wy1 - wy0 + .3, .7); const [x2, z2] = P(uc, .38); put('stone', x2, wy0 - .12, z2, th, ww + .5, .14, .82, WHITE); put('stone', x2, wy1 + .25, z2, th, ww + .5, .14, .82, WHITE); continue; } }
            const bal = !terr && !gal && balB && (r < balB) && b.h > 7;
            if (bal) { // balcón con barandilla de forja
              const bw = ww + .5, [x, z] = P(uc, .3); put('stone', x, wy0 - .06, z, th, bw, .12, .6, lite);
              const [fx, fz] = P(uc, .58); put('rail', fx, wy0 + .5, fz, th, bw - .06, .95, 1);
              for (const s of [-1, 1]) { const [sx, sz] = P(uc + s * (bw / 2 - .03), .3); put('rail', sx, wy0 + .5, sz, th + PI / 2, .56, .95, 1); }
              const q = R(); if (q < .3) for (let p = 0; p < 2 + Math.floor(R() * 3); p++) { const [px, pz] = P(uc - bw / 2 + .3 + R() * (bw - .6), .45); put('stone', px, wy0 + .1, pz, th, .3, .22, .22, TERRA); put('leaf', px, wy0 + .35, pz, R() * 6, .35 + R() * .2, .3 + R() * .25, .35, lin([0x3a6a2a, 0x4a7a30, 0x6a3a6a, 0xb83a3a][Math.floor(R() * 4)])); }
            } else if (st !== 3 && st !== 4 && !terr && !gal) { const [x, z] = P(uc, .08); put('stone', x, wy0 - .04, z, th, ww + .18, .08, .18, lite); } // alféizar
            if ((st < 1.5 || st === 8 || st === 11 || st === 5) && !terr) { const [x, z] = P(uc, .06); put('stone', x, wy1 + .07, z, th, ww + .26, st === 8 ? .22 : .12, .12, lite);
              if (st === 8 || (st === 1 && R() < .5)) for (const s of [-1, 1]) { const [jx, jz] = P(uc + s * (ww / 2 + .06), .03); put('stone', jx, (wy0 + wy1) / 2, jz, th, .12, wy1 - wy0, .06, lite); } }
            // aire acondicionado junto a la ventana
            if (st !== 4 && R() < .11) { const s = R() < .5 ? -1 : 1, [x, z] = P(Math.max(.5, Math.min(WL - .5, uc + s * (ww / 2 + .55))), .17); put('ac', x, y0 + .45, z, th + PI, .85, .58, .32); }
          }
          if (st === 3 && WL > 3) { const [x, z] = P(WL / 2, .1); put('stone', x, y0 + w0[2] * fh - .05, z, th, WL, .1, .22, lite); }
          if (st === 4 && WL > 3) { const [x, z] = P(WL / 2, .07); put('stone', x, y0, z, th, WL, .06, .14, lin(0x6a737a)); }
        }
      }
    });
    // azotea: chimeneas, antenas, casetón y máquinas
    if (b.roof === 2 || b.roof === 1 || b.rings[0].length < 6) continue;
    const Rg = b.rings[0], inP = (x, z) => { let c = false; for (let i = 0, j = Rg.length / 2 - 1; i < Rg.length / 2; j = i++) { const xi = Rg[i * 2], zi = Rg[i * 2 + 1], xj = Rg[j * 2], zj = Rg[j * 2 + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    const spot = m => { for (let t = 0; t < 8; t++) { const x = b.x0 + m + R() * (b.x1 - b.x0 - 2 * m), z = b.z0 + m + R() * (b.z1 - b.z0 - 2 * m); if (inP(x, z) && inP(x + m, z) && inP(x - m, z) && inP(x, z + m) && inP(x, z - m)) return [x, z]; } return null; };
    const A = (b.x1 - b.x0) * (b.z1 - b.z0), th0 = R() * PI;
    if (old) for (let k = Math.min(7, 1 + Math.floor(A / 180)); k > 0; k--) { const p = spot(1); if (!p) continue; const hc = 1 + R() * .9; put('stone', p[0], yT + hc / 2, p[1], th0, .55, hc, .55, R() < .6 ? BRICK : wc); put('stone', p[0], yT + hc + .04, p[1], th0, .7, .08, .7, GREY); }
    for (let k = Math.min(4, 1 + Math.floor(A / 400)); k > 0; k--) { if (R() < .3) continue; const p = spot(1.2); if (!p) continue; const ha = 2 + R() * 2.5; put('stone', p[0], yT + ha / 2, p[1], 0, .05, ha, .05, IRON); for (let q = 0; q < 3; q++) put('stone', p[0], yT + ha * (.55 + q * .15), p[1], th0 + R() * .5, 1.3 - q * .25, .03, .03, IRON); }
    if (b.h > 15 && FL.par) { const p = spot(2.5); if (p) put('stone', p[0], yT + 1.3, p[1], th0, 3, 2.6, 3.2, wc); }
    if (!old) for (let k = Math.min(5, Math.floor(A / 250)); k > 0; k--) { const p = spot(2); if (!p) continue; const s = 1 + R() * 1.6; put('stone', p[0], yT + s * .35, p[1], th0, s * 1.4, s * .7, s, GREY); }
  }
  const grp = new THREE.Group(), m4 = new Float32Array(16);
  for (const k in L) {
    const A = L[k], cnt = A.length / 10; if (!cnt) continue;
    const geo = (k === 'rail' ? FDR.Gm.plane : k === 'leaf' ? FDR.Gm.leaf : FDR.Gm.box).clone();
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, 30, cz), FDR.G * 1.2 + 60);
    const im = new THREE.InstancedMesh(geo, M[k], cnt), arr = im.instanceMatrix.array, ca = k === 'stone' || k === 'leaf' ? new Float32Array(cnt * 3) : null;
    for (let i = 0; i < cnt; i++) {
      const o = i * 10, c = Math.cos(A[o + 3]), s = Math.sin(A[o + 3]), sx = A[o + 4], sy = A[o + 5], sz = A[o + 6], p = i * 16;
      arr[p] = c * sx; arr[p + 1] = 0; arr[p + 2] = -s * sx; arr[p + 3] = 0; arr[p + 4] = 0; arr[p + 5] = sy; arr[p + 6] = 0; arr[p + 7] = 0;
      arr[p + 8] = s * sz; arr[p + 9] = 0; arr[p + 10] = c * sz; arr[p + 11] = 0; arr[p + 12] = A[o]; arr[p + 13] = A[o + 1]; arr[p + 14] = A[o + 2]; arr[p + 15] = 1;
      if (ca) { ca[i * 3] = A[o + 7]; ca[i * 3 + 1] = A[o + 8]; ca[i * 3 + 2] = A[o + 9]; }
    }
    if (ca) im.instanceColor = new THREE.InstancedBufferAttribute(ca, 3);
    im.castShadow = k !== 'rail' && k !== 'leaf'; im.receiveShadow = true;
    grp.add(im);
  }
  scene.add(grp);
  return grp;
}
function fdDispose(g) { scene.remove(g); g.children.forEach(m => { m.geometry.dispose(); m.dispose && m.dispose(); }); }
function fdUpdate(dt) {
  FDU.t.value += dt;
  FDR.t -= dt; if (FDR.t > 0) return; FDR.t = .25;
  const grid = fdGrid(); if (!grid) return;
  const Rd = CFG.cb ? 130 : CFG.quality >= 2 ? 260 : CFG.quality >= 1 ? 200 : 140; FDU.det.value = Rd;
  const px = cam.position.x, pz = cam.position.z, Gs = FDR.G, hide = !!G.inside || cam.position.y > 400;
  // quitar las lejanas
  for (const [k, c] of FDR.cells) { const d = hyp(c.x - px, c.z - pz); if (d > Rd + Gs * 1.2) { if (c.g) fdDispose(c.g); FDR.cells.delete(k); } else if (c.g) c.g.visible = !hide; }
  if (hide) return;
  // construir las cercanas (las más próximas primero, con presupuesto de tiempo)
  const need = [], i0 = Math.floor((px - Rd) / Gs), i1 = Math.floor((px + Rd) / Gs), j0 = Math.floor((pz - Rd) / Gs), j1 = Math.floor((pz + Rd) / Gs);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * 100003 + j; if (FDR.cells.has(k)) continue; const cx = (i + .5) * Gs, cz = (j + .5) * Gs, d = hyp(cx - px, cz - pz); if (d < Rd + Gs * .5) need.push([d, k, i, j, cx, cz]); }
  need.sort((a, b) => a[0] - b[0]);
  const t0 = performance.now();
  for (const [, k, i, j, cx, cz] of need) {
    const list = grid.get(k); FDR.cells.set(k, { x: cx, z: cz, g: list ? fdBuildCell(list, cx, cz) : null });
    if (performance.now() - t0 > 7) break;
  }
}
{ const _ru = realUpdate; realUpdate = function (dt) { _ru(dt); try { fdUpdate(dt); } catch (e) { if (!FDR.err) { FDR.err = 1; console.warn('relieve', e); } } }; }
