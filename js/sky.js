// =====================================================================
//  sky.js — cielo procedural (nubes, estrellas, luna), sol, ciclo día/noche
//  y mapa de entorno PBR para reflejos de coches y cristales
// =====================================================================
const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x5a5448, .55);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -.00025; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
{ const s = sun.shadow.camera; s.left = s.bottom = -95; s.right = s.top = 95; s.near = 1; s.far = 900; }
scene.add(sun, sun.target);

const SKYU = { sunDir: { value: new THREE.Vector3(0, 1, 0) }, moonDir: { value: new THREE.Vector3(0, -1, 0) }, night: { value: 0 }, time: { value: 0 }, cloud: { value: .5 }, ovc: { value: 0 }, flash: { value: 0 }, cq: { value: 10 } };
const SKY_FRAG = `
uniform vec3 sunDir;uniform vec3 moonDir;uniform float night;uniform float time;uniform float cloud;uniform float ovc;uniform float flash;uniform float cq;varying vec3 vD;
#define PI 3.141592653589793
const vec3 UP=vec3(0.,1.,0.);
const vec3 TR=vec3(5.804542996261093E-6,1.3562911419845635E-5,3.0265902468824876E-5);
const vec3 MC=vec3(1.8399918514433978E14,2.7798023919660528E14,4.0790479543861094E14);
float sunInt(float zc){return 1000.*max(0.,1.-exp(-((1.6110731556870734-acos(clamp(zc,-1.,1.)))/1.5)));}
// dispersión atmosférica (Rayleigh + Mie, modelo de Preetham como el Sky de three.js)
vec3 atmos(vec3 d,vec3 sd,out vec3 sunT){
 float turb=2.+ovc*9.,ray=2.6-ovc*1.5,mieC=.005+ovc*.012;
 float sunE=sunInt(sd.y),fade=min(1.,exp(sd.y));
 vec3 bR=TR*max(.05,ray-(1.-fade)),bM=.434*(.2*turb*1E-17)*MC*mieC;
 float za=acos(max(0.,d.y)),inv=1./(cos(za)+.15*pow(max(93.885-za*57.29578,1e-3),-1.253));
 vec3 Fex=exp(-(bR*8.4E3+bM*1.25E3)*inv);
 float ct=dot(d,sd),rP=.0596831*(1.+pow(ct*.5+.5,2.)),g2=.64,mP=.0795775*((1.-g2)/pow(1.-1.6*ct+g2,1.5));
 vec3 sc=(bR*rP+bM*mP)/(bR+bM);
 vec3 Lin=pow(sunE*sc*(1.-Fex),vec3(1.5));
 Lin*=mix(vec3(1.),pow(sunE*sc*Fex,vec3(.5)),clamp(pow(1.-sd.y,5.),0.,1.));
 float zs=acos(max(0.,sd.y)),invs=1./(cos(zs)+.15*pow(max(93.885-zs*57.29578,1e-3),-1.253));
 sunT=exp(-(bR*8.4E3+bM*1.25E3)*invs)*sunE*smoothstep(-.06,.02,sd.y);
 vec3 tex=Lin*.04+vec3(0.,.0003,.00075);
 vec3 r=pow(tex,vec3(1./(1.2+1.2*fade)))*.4;float l=dot(r,vec3(.3,.55,.15));
 return max(mix(vec3(l),r,mix(1.3,1.8,smoothstep(.02,.3,sd.y))-ovc*.75),0.);
}
// ruido 3D para las nubes
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p,int o){float v=0.,a=.5;for(int i=0;i<5;i++){if(i>=o)break;v+=a*n3(p);p=p*2.03+vec3(13.1,7.7,3.3);a*=.5;}return v;}
// densidad de nube (p en km): cúmulos de base plana entre 1,4 y 3,2 km, agrupados en
// bancos (cobertura a gran escala), con bordes de coliflor (ruido «billowy» que erosiona)
float cden(vec3 p,int o){
 float hg=(p.y-1.4)/1.8;if(hg<0.||hg>1.)return 0.;
 vec3 w=p+vec3(time*.012,0.,time*.005);
 // bancos de nubes: zonas despejadas y zonas nubladas, como el cielo de verdad
 float big=n3(w*vec3(.06,0.,.06)+vec3(3.1,0.,7.7));
 float cov=mix(.72,.22,cloud)-(big-.5)*.5;
 // perfil vertical: base plana, cuerpo ancho y cima redondeada (más alta con más nubes)
 float top=.45+cloud*.55;
 float prof=smoothstep(0.,.07,hg)*smoothstep(top,top*.55,hg);
 vec3 q=w*vec3(.36,.5,.36);
 q.xz+=vec2(n3(q*.7+vec3(5.2,1.3,0.)),n3(q*.7+vec3(1.7,9.2,0.)))*.8; // deformación: formas menos «de ruido»
 float b=fbm3(q,o);
 b=b*prof;
 if(o>3){float e=n3(q*4.1+vec3(0.,-time*.03,0.));e=1.-abs(2.*e-1.);b-=.13*e*(1.-b)*(1.-hg*.5);}
 return clamp((b-cov*prof*.6-cov*.42)*6.,0.,1.);
}
// cirros: capa fina de hielo a ~8 km, en vetas alargadas por el viento
float cirrus(vec3 d){
 if(d.y<.02)return 0.;
 vec2 uv=d.xz/d.y*8.+vec2(time*.03,time*.01);
 vec2 st=vec2(uv.x*.18+uv.y*.05,uv.y*.9-uv.x*.12);
 float c=fbm3(vec3(st*.6,1.7),4);
 c+=.35*fbm3(vec3(st.x*.3,st.y*3.,4.2),3);
 return smoothstep(.62-cloud*.12,.95,c)*smoothstep(.02,.2,d.y)*(1.-ovc*.7);
}
float hg(float c,float g){float g2=g*g;return (1.-g2)/(4.*PI*pow(1.+g2-2.*g*c,1.5));}
void main(){
 vec3 d=normalize(vD);
 vec3 sunT;vec3 col=atmos(d,sunDir,sunT);
 vec3 dummy;vec3 amb=atmos(UP,sunDir,dummy)*.9+vec3(.0015,.002,.004)*night;
 // noche: fondo, luna y estrellas
 col+=vec3(.0024,.004,.0095)*night*(1.-.5*max(d.y,0.));
 if(night>.01&&d.y>0.){vec3 q=d*260.;vec3 iq=floor(q);vec3 fq=fract(q)-.5;float st=fract(sin(dot(iq,vec3(12.9898,78.233,37.719)))*43758.5453);
  float tw=.55+.45*sin(time*2.7+st*80.);col+=vec3(.85,.92,1.)*step(.9966,st)*smoothstep(.45,0.,length(fq))*night*tw*smoothstep(0.,.25,d.y)*(1.-ovc)*.08;}
 float m=max(dot(d,moonDir),0.);
 col+=(vec3(.9,.92,1.)*smoothstep(.99935,.9997,m)*.25+vec3(.02,.025,.04)*pow(m,60.)*.6)*night*(1.-ovc*.9);
 // disco solar
 float ct=dot(d,sunDir);col+=sunT*smoothstep(.99994,.99997,ct)*.02*(1.-ovc);
 // resplandor de la ciudad en el horizonte por la noche (contaminación lumínica de Madrid)
 col+=vec3(.016,.01,.005)*night*pow(1.-clamp(d.y,0.,1.),4.)*(1.+ovc*1.5);
 // cirros iluminados por el sol (o la luna)
 {float ci=cirrus(d);vec3 lcC=sunDir.y>-.08?sunT*.0012+vec3(.8,.35,.25)*exp(-pow(sunDir.y/.14,2.))*.12:vec3(.008,.01,.016)+vec3(.006,.004,.002);
  col=mix(col,lcC*(1.2+hg(dot(d,sunDir),.6)*3.)+amb*.6,ci*.55);}
 // nubes volumétricas
 if(d.y>.005&&cq>0.){
  vec3 ld=sunDir.y>-.08?sunDir:moonDir;
  float dk=exp(-pow(sunDir.y/.14,2.));
  vec3 lc=sunDir.y>-.08?sunT*.0011*(1.+dk*7.)+vec3(.9,.42,.25)*dk*.1*smoothstep(-.12,.0,sunDir.y):vec3(.012,.016,.028);
  float t0=1.4/d.y,t1=min(3.2/d.y,t0+30.);
  int N=int(cq);float dt=(t1-t0)/cq;
  float t=t0+dt*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  float T=1.;vec3 acc=vec3(0.);float tw=0.,ws=0.;
  float cth=dot(d,ld);
  float ph=mix(hg(cth,.7),hg(cth,-.25),.4)*4.*PI;
  vec3 city=vec3(.05,.03,.016)*night; // las nubes reflejan el naranja de las farolas por abajo
  for(int i=0;i<16;i++){
   if(i>=N||T<.03)break;
   vec3 p=d*t;float dn=cden(p,4);
   if(dn>.004){
    float lt=0.;for(int j=1;j<=3;j++)lt+=cden(p+ld*(.12*float(j*j)),3)*(.12*float(2*j-1));
    // Beer + «powder» + dispersión múltiple aproximada (bordes plateados y núcleos no negros)
    float beer=exp(-lt*2.2)+.35*exp(-lt*.6)+.12*exp(-lt*.2);
    float powder=1.-exp(-dn*6.)*.7;
    float hgt=clamp((p.y-1.4)/1.8,0.,1.);
    vec3 c=lc*beer*powder*ph*2.4+amb*(.32+.62*hgt)*(1.-.25*dn)+city*(1.-hgt)*1.6;
    c*=1.-ovc*.55;
    float dT=exp(-dn*dt*2.6);
    acc+=T*(1.-dT)*c;tw+=T*(1.-dT)*t;ws+=T*(1.-dT);T*=dT;
   }
   t+=dt;
  }
  // perspectiva aérea: las nubes lejanas se funden con el color del cielo
  float dist=ws>0.?tw/ws:t1;float air=exp(-dist*.035);
  acc=mix(col*(1.-T),acc,air);
  float hz=smoothstep(.005,.12,d.y);
  col=mix(col,col*T+acc,hz);
 }
 // capa de cielo cubierto en mal tiempo
 col=mix(col,amb*vec3(.85,.88,.92)*(1.2-.4*d.y),ovc*.55*smoothstep(-.05,.2,d.y));
 if(d.y<0.)col=mix(col,amb*.6,min(1.,-d.y*4.));
 col+=vec3(.6,.65,.8)*flash*(.15+.25*max(d.y,0.));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
const skyMat = new THREE.ShaderMaterial({
  uniforms: SKYU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: SKY_FRAG
});
const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), skyMat);
skyMesh.frustumCulled = false;
// el cielo (nubes volumétricas incluidas) se pinta en un cubemap HDR que se
// refresca una cara por fotograma: el coste por píxel en pantalla es casi cero
const skyScene = new THREE.Scene(); skyScene.add(skyMesh);
const skyCubeRT = new THREE.WebGLCubeRenderTarget(CFG.cb ? 384 : CFG.quality >= 2 ? 1024 : 640, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter });
const skyCubeCam = new THREE.CubeCamera(1, 2000, skyCubeRT); skyScene.add(skyCubeCam);
let skyFace = 0;
function skyCubeUpdate(all) {
  const cams = skyCubeCam.children, prev = ren.getRenderTarget(), tm = ren.toneMapping; ren.toneMapping = THREE.NoToneMapping;
  for (let k = 0; k < (all ? 6 : 1); k++) { const f = all ? k : skyFace; skyFace = (skyFace + 1) % 6; if (!all && (f === 3)) continue; ren.setRenderTarget(skyCubeRT, f); ren.render(skyScene, cams[f]); }
  ren.setRenderTarget(prev); ren.toneMapping = tm;
}
// escena para generar el envmap
const envScene = new THREE.Scene();
const envSky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({ uniforms: SKYU, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY_FRAG.replace('#include <tonemapping_fragment>', '').replace('#include <encodings_fragment>', '') }));
envScene.add(envSky);
const envGround = new THREE.Mesh(new THREE.CircleGeometry(90, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x4a4844 }));
envGround.position.y = -8; envScene.add(envGround);
const pmrem = new THREE.PMREMGenerator(ren);
let envRT = null, envHour = -99;
function updateEnv(force) {
  const ov = typeof WX !== 'undefined' ? WX.ovc : 0;
  if (!force && Math.abs(G.hour - envHour) < .35 && Math.abs(ov - (updateEnv.ov || 0)) < .12) return;
  envHour = G.hour; updateEnv.ov = ov;
  const nt = pmrem.fromScene(envScene, 0, .1, 200);
  if (envRT) envRT.dispose();
  envRT = nt; scene.environment = envRT.texture;
}

const BLACKC = new THREE.Color(0);
const SKY = { day: 1, night: 0, dusk: 0, sunD: new THREE.Vector3(), moonD: new THREE.Vector3(), fogC: new THREE.Color(), interior: false };
const _hc = new THREE.Color(), _tc = new THREE.Color();
function skyUpdate(dt) {
  SKYU.time.value += dt; SKYU.cq.value = CFG.cb ? 6 : [5, 8, 11, 14][CFG.quality] || 10;
  const h = G.hour;
  // amanecer ~7:45, atardecer ~20:15 (Madrid)
  const a = (h - 7.75) / 12.5 * PI;
  const el = Math.sin(a), az = Math.cos(a);
  SKY.sunD.set(az * .85, el * .9, .45 + Math.max(0, el) * .1).normalize();
  SKY.moonD.set(-az * .8, -el * .8 + .15, -.4).normalize();
  SKYU.sunDir.value.copy(SKY.sunD); SKYU.moonDir.value.copy(SKY.moonD);
  const sh = SKY.sunD.y;
  SKY.day = smooth(-.1, .22, sh); SKY.dusk = Math.exp(-((sh / .16) ** 2)); SKY.night = 1 - smooth(-.18, .05, sh);
  SKYU.night.value = SKY.night;
  // niebla = color horizonte
  _hc.setRGB(.018, .03, .065).lerp(_tc.setRGB(.58, .71, .86), SKY.day);
  _hc.lerp(_tc.setRGB(.95, .5, .3), SKY.dusk * .45);
  const wv = typeof WX !== 'undefined' ? WX : { ovc: 0, fog: 0, rain: 0, flash: 0 };
  { const l = _hc.r * .3 + _hc.g * .5 + _hc.b * .2; _hc.lerp(_tc.setRGB(l * .95, l * .98, l * 1.03), wv.ovc * .8).multiplyScalar(1 - wv.ovc * .3 + wv.flash * .35); }
  if (SKY.interior) { scene.fog.color.setRGB(0, 0, 0); scene.fog.density = 0; }
  else { scene.fog.color.copy(_hc); scene.fog.density = (1.6 + SKY.night * .5 + SKY.dusk * .4 + wv.fog * 7 + wv.rain * 2) / CFG.draw; }
  // luces
  const P = typeof player !== 'undefined' ? player : { x: 0, z: 0 };
  const up = sh > -.05;
  const ld = up ? SKY.sunD : SKY.moonD;
  const PY = typeof hAt === 'function' && !G.inside ? hAt(P.x, P.z) : 0;
  sun.position.set(P.x + ld.x * 400, Math.max(40, ld.y * 400) + PY, P.z + ld.z * 400);
  sun.target.position.set(P.x, PY, P.z); sun.target.updateMatrixWorld();
  if (up) { sun.color.setRGB(1, .93 - SKY.dusk * .35, .84 - SKY.dusk * .5); sun.intensity = SKY.interior ? 0 : 2.9 * smooth(-.05, .2, sh) * (1 - wv.ovc * .8); }
  else { sun.color.setRGB(.55, .65, 1); sun.intensity = SKY.interior ? 0 : .13 * smooth(-.05, .3, SKY.moonD.y); } // en la ciudad la luna apenas marca sombras: manda el alumbrado
  hemi.intensity = SKY.interior ? .32 : (.08 + .68 * SKY.day + .1 * SKY.dusk + .42 * SKY.night) * (1 - wv.ovc * .25) + wv.flash * 1.1; // de noche: resplandor naranja de la ciudad
  hemi.color.setRGB(.7 + .2 * SKY.day, .72 + .2 * SKY.day, .8 + .14 * SKY.day);
  hemi.groundColor.setRGB(.36 + .16 * SKY.day + .3 * SKY.night, .33 + .15 * SKY.day + .12 * SKY.night, .3 + .12 * SKY.day - .08 * SKY.night);
  ren.toneMappingExposure = SKY.interior ? 1 : .64 + SKY.night * .52 + SKY.dusk * .08;
  if (!SKY.interior) { if (!skyCubeUpdate.init || Math.abs(G.hour - (skyCubeUpdate.h || 0)) > .5 || WX.flash > .3) { skyCubeUpdate(true); skyCubeUpdate.init = 1; skyCubeUpdate.h = G.hour; } else if ((skyCubeUpdate.k = (skyCubeUpdate.k || 0) + 1) % (CFG.cb ? 6 : 2) === 0) skyCubeUpdate(false); }
  scene.background = SKY.interior ? BLACKC : skyCubeRT.texture;
  if (typeof NIGHTU !== 'undefined') NIGHTU.value = SKY.interior ? 0 : SKY.night;
}
