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

const SKYU = { sunDir: { value: new THREE.Vector3(0, 1, 0) }, moonDir: { value: new THREE.Vector3(0, -1, 0) }, night: { value: 0 }, time: { value: 0 }, cloud: { value: .5 }, ovc: { value: 0 }, flash: { value: 0 } };
const SKY_FRAG = `
uniform vec3 sunDir;uniform vec3 moonDir;uniform float night;uniform float time;uniform float cloud;uniform float ovc;uniform float flash;varying vec3 vD;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec3 d=normalize(vD);float sh=sunDir.y;
 float day=smoothstep(-.1,.22,sh);float dusk=exp(-pow(sh/.16,2.));
 vec3 top=mix(vec3(.003,.006,.02),vec3(.10,.27,.66),day);
 vec3 hor=mix(vec3(.018,.03,.065),vec3(.58,.71,.86),day);
 float sa=max(dot(normalize(d.xz+1e-4),normalize(sunDir.xz+1e-4)),0.);
 hor=mix(hor,vec3(1.,.42,.16),dusk*(.3+.7*pow(sa,3.)));
 top=mix(top,vec3(.25,.22,.45),dusk*.35);
 float y=max(d.y,0.);vec3 c=mix(hor,top,pow(y,.5));
 if(d.y<0.)c=mix(hor,hor*.45,min(1.,-d.y*3.));
 float s=max(dot(d,sunDir),0.);
 c+=vec3(1.,.86,.62)*(pow(s,1400.)*40.+pow(s,10.)*.28*(day+dusk*1.5))*step(-.06,sh)*(1.-ovc*.95);
 if(night>.01&&d.y>0.){vec3 q=d*260.;vec3 iq=floor(q);vec3 fq=fract(q)-.5;float st=fract(sin(dot(iq,vec3(12.9898,78.233,37.719)))*43758.5453);
  float tw=.55+.45*sin(time*2.7+st*80.);c+=vec3(.85,.92,1.)*step(.9966,st)*smoothstep(.45,.0,length(fq))*night*tw*smoothstep(0.,.25,d.y)*1.6;}
 float m=max(dot(d,moonDir),0.);
 c+=vec3(.95,.95,1.)*smoothstep(.99935,.9997,m)*night*2.+vec3(.25,.3,.45)*pow(m,40.)*night*.35;
 if(d.y>0.){vec2 uv=d.xz/(d.y+.1)*1.3+vec2(time*.0035,time*.0016);
  float cv=fbm(uv*1.1);float cl=smoothstep(.62-cloud*.25,.95,cv);
  vec3 cc=mix(vec3(.05,.06,.09),vec3(1.,.98,.96),day);cc=mix(cc,vec3(1.,.55,.35),dusk*.7);
  cc*=.75+.35*fbm(uv*2.3+3.);
  cc*=1.-ovc*.45;c=mix(c,cc,cl*(.85+ovc*.15)*smoothstep(0.,.12,d.y));}
 float lg=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(lg)*vec3(.92,.95,1.),ovc*.75);c*=1.-ovc*.35;c+=vec3(.6,.65,.8)*flash*(.3+.5*max(d.y,0.));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
const skyMat = new THREE.ShaderMaterial({
  uniforms: SKYU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: SKY_FRAG
});
const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), skyMat);
skyMesh.renderOrder = -10; skyMesh.frustumCulled = false;
scene.add(skyMesh);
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
  SKYU.time.value += dt;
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
  if (up) { sun.color.setRGB(1, .93 - SKY.dusk * .35, .84 - SKY.dusk * .5); sun.intensity = SKY.interior ? 0 : 2.4 * smooth(-.05, .2, sh) * (1 - wv.ovc * .8); }
  else { sun.color.setRGB(.55, .65, 1); sun.intensity = SKY.interior ? 0 : .22 * smooth(-.05, .3, SKY.moonD.y); }
  hemi.intensity = SKY.interior ? .5 : (.07 + .5 * SKY.day + .05 * SKY.dusk) * (1 - wv.ovc * .25) + wv.flash * 1.1;
  hemi.color.setRGB(.55 + .25 * SKY.day, .65 + .25 * SKY.day, .9 + .1 * SKY.day);
  hemi.groundColor.setRGB(.25 + .1 * SKY.day, .23 + .1 * SKY.day, .22 + .08 * SKY.day);
  ren.toneMappingExposure = SKY.interior ? 1 : 1.0 + SKY.night * .2;
  skyMesh.position.copy(cam.position);
  skyMesh.visible = !SKY.interior;
  scene.background = SKY.interior ? BLACKC : null;
  if (typeof NIGHTU !== 'undefined') NIGHTU.value = SKY.interior ? 0 : SKY.night;
}
