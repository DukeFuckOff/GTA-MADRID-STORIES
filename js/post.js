// =====================================================================
//  post.js — postprocesado HDR: MSAA, bloom en dos niveles, tonemapping
//  ACES, corrección de color según la hora, viñeta, aberración cromática
//  suave, grano de película y salida sRGB
// =====================================================================
const POST = {
  on: false, scale: 1, msWant: 4, ft: 1 / 60, adjT: 0, rt: null, bA: null, bB: null, cA: null, cB: null, w: 0, h: 0,
  init() {
    const FS = 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.cam = new THREE.Camera(); this.scn = new THREE.Scene();
    this.quad = new THREE.Mesh(tri, null); this.quad.frustumCulled = false; this.scn.add(this.quad);
    const mk = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: FS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
    // umbral de brillo (con reducción 4 muestras)
    this.mBright = mk({ t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 1 } },
      'uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 vU;void main(){vec3 c=texture2D(t,vU+px*vec2(-.5,-.5)).rgb+texture2D(t,vU+px*vec2(.5,-.5)).rgb+texture2D(t,vU+px*vec2(-.5,.5)).rgb+texture2D(t,vU+px*vec2(.5,.5)).rgb;c*=.25;c=min(c,vec3(40.));float l=dot(c,vec3(.2126,.7152,.0722));gl_FragColor=vec4(c*smoothstep(th,th*2.2,l),1.);}');
    // desenfoque gaussiano separable (9 muestras con filtrado lineal)
    this.mBlur = mk({ t: { value: null }, dir: { value: new THREE.Vector2() } },
      'uniform sampler2D t;uniform vec2 dir;varying vec2 vU;void main(){vec3 c=texture2D(t,vU).rgb*.2270270270;c+=(texture2D(t,vU+dir*1.3846153846).rgb+texture2D(t,vU-dir*1.3846153846).rgb)*.3162162162;c+=(texture2D(t,vU+dir*3.2307692308).rgb+texture2D(t,vU-dir*3.2307692308).rgb)*.0702702703;gl_FragColor=vec4(c,1.);}');
    // FXAA + enfoque suave (sobre la imagen ya tonemapeada) → bordes limpios sin pixelado
    this.mFxaa = mk({ t: { value: null }, rs: { value: new THREE.Vector2() }, sh: { value: .25 } }, `uniform sampler2D t;uniform vec2 rs;uniform float sh;varying vec2 vU;
void main(){vec3 L=vec3(.299,.587,.114);vec3 nw=texture2D(t,vU+vec2(-1.,-1.)*rs).rgb,ne=texture2D(t,vU+vec2(1.,-1.)*rs).rgb,sw=texture2D(t,vU+vec2(-1.,1.)*rs).rgb,se=texture2D(t,vU+vec2(1.,1.)*rs).rgb,m=texture2D(t,vU).rgb;
float a=dot(nw,L),b=dot(ne,L),c=dot(sw,L),d=dot(se,L),e=dot(m,L),mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));
vec2 dir=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float dr=max((a+b+c+d)*.03125,1./128.);float rc=1./(min(abs(dir.x),abs(dir.y))+dr);dir=clamp(dir*rc,-8.,8.)*rs;
vec3 A=.5*(texture2D(t,vU+dir*(1./3.-.5)).rgb+texture2D(t,vU+dir*(2./3.-.5)).rgb);vec3 B=A*.5+.25*(texture2D(t,vU-dir*.5).rgb+texture2D(t,vU+dir*.5).rgb);
float lb=dot(B,L);vec3 col=(lb<mn||lb>mx)?A:B;if(mx-mn<.04)col=m;
vec3 bl=(nw+ne+sw+se)*.25;col+=(m-bl)*sh;gl_FragColor=vec4(clamp(col,0.,1.),1.);}`);
    this.mCopy = mk({ t: { value: null } }, 'uniform sampler2D t;varying vec2 vU;void main(){gl_FragColor=texture2D(t,vU);}');
    // composición final
    this.U = { t: { value: null }, b1: { value: null }, b2: { value: null }, expo: { value: 1 }, bloom: { value: .5 }, time: { value: 0 }, sat: { value: 1.08 }, con: { value: 1.06 },
      tint: { value: new THREE.Vector3(1, 1, 1) }, shad: { value: new THREE.Vector3(1, 1, 1) }, vig: { value: .2 }, ca: { value: .0015 }, grain: { value: .025 }, hurt: { value: 0 }, px: { value: new THREE.Vector2() } };
    this.mComp = mk(this.U, `
uniform sampler2D t,b1,b2;uniform float expo,bloom,time,sat,con,vig,ca,grain,hurt;uniform vec3 tint,shad;uniform vec2 px;varying vec2 vU;
vec3 RRTODT(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=expo/.6;c=I*c;c=RRTODT(c);c=O*c;return clamp(c,0.,1.);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+time)*43758.5453);}
void main(){
 vec2 d=vU-.5;float r2=dot(d,d);
 vec2 o=d*ca*(1.+hurt*4.);
 vec3 c=vec3(texture2D(t,vU-o).r,texture2D(t,vU).g,texture2D(t,vU+o).b);
 c+=(texture2D(b1,vU).rgb*.6+texture2D(b2,vU).rgb*.9)*bloom;
 c*=tint;
 float l0=dot(c,vec3(.2126,.7152,.0722));c*=mix(shad,vec3(1.),smoothstep(0.,.25,l0));
 c=aces(c);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
 c=clamp((c-.5)*con+.5,0.,1.);
 c*=1.-vig*smoothstep(.12,.55,r2);
 c=mix(c,c*vec3(1.,.35,.3),hurt*smoothstep(.05,.4,r2));
 c=srgb(c);
 c+=(h(vU*1000.)-.5)*grain;
 gl_FragColor=vec4(c,1.);
}`);
    this.resize();
    addEventListener('resize', () => this.resize());
  },
  mkRT(w, h, ms) {
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: !!ms };
    const r = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), o);
    if (ms && ren.capabilities.isWebGL2 && this.msWant) r.samples = this.msWant;
    return r;
  },
  resize() {
    if (!this.mComp) return;
    const pr = ren.getPixelRatio() * this.scale, w = Math.floor(innerWidth * pr), h = Math.floor(innerHeight * pr);
    if (w === this.w && h === this.h && this.rt && this.ms === this.msWant) return;
    this.w = w; this.h = h; this.ms = this.msWant;
    for (const k of ['rt', 'bA', 'bB', 'cA', 'cB', 'ldr']) if (this[k]) this[k].dispose();
    this.ldr = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    this.rt = this.mkRT(w, h, true);
    this.bA = this.mkRT(w >> 2, h >> 2); this.bB = this.mkRT(w >> 2, h >> 2);
    this.cA = this.mkRT(w >> 4, h >> 4); this.cB = this.mkRT(w >> 4, h >> 4);
  },
  pass(mat, target) { this.quad.material = mat; ren.setRenderTarget(target); ren.render(this.scn, this.cam); },
  blur(a, b) {
    const W = a.width, H = a.height;
    this.mBlur.uniforms.t.value = a.texture; this.mBlur.uniforms.dir.value.set(1 / W, 0); this.pass(this.mBlur, b);
    this.mBlur.uniforms.t.value = b.texture; this.mBlur.uniforms.dir.value.set(0, 1 / H); this.pass(this.mBlur, a);
  },
  // gradación de color según hora del día
  grade() {
    this.U.vig.value = .2;
    const U = this.U, dy = SKY.day, du = SKY.dusk, ni = SKY.night;
    if (SKY.interior) { U.tint.value.set(1.02, 1, .96); U.shad.value.set(1, 1, 1); U.sat.value = 1.08; U.expo.value = .74; U.bloom.value = .22; this.mBright.uniforms.th.value = 1.6; return; }
    U.tint.value.set(1.02 + du * .1 - ni * .05, 1 - du * .02 - ni * .02, .97 - du * .12 + ni * .08);
    U.shad.value.set(.97, .985, 1.03); // sombras ligeramente frías
    U.sat.value = 1 + du * .08 - ni * .1;
    U.con.value = 1.06 + dy * .05;
    U.expo.value = ren.toneMappingExposure * (1 - dy * .1) * (1 + ni * .25) * (1 + WX.flash * .45);
    U.sat.value -= WX.ovc * .2;
    U.bloom.value = .22 + ni * .5 + du * .2;
    this.mBright.uniforms.th.value = 1.4 - ni * .8;
    if (typeof LIFE !== 'undefined' && LIFE.photo) { const f = PHOTO_F[LIFE.pf]; U.sat.value = f[1]; U.tint.value.set(...f[2]); }
  },
  render(dt) {
    // resolución dinámica: baja la resolución interna si no se llega a ~50 fps y la sube si sobra
    const fdt = cl(dt || .016, .004, .2); this.ft = lerp(this.ft, fdt, .05); this.adjT -= fdt;
    if (CFG.dynres && this.adjT <= 0) { this.adjT = 1; const prev = this.scale;
      if (this.ft > 1 / 48) this.scale = Math.max(.85, this.scale - .05); else if (this.ft < 1 / 58) this.scale = Math.min(1, this.scale + .04);
      if (Math.abs(prev - this.scale) < .01) this.scale = prev; }
    if (CFG.cb && this.adjT <= 0) { this.adjT = .8; // modo Chromebook: resolución interna adaptativa para ir a ~40 fps
      if (this.ft > 1 / 36) this.scale = Math.max(.6, this.scale - .05); else if (this.ft < 1 / 52) this.scale = Math.min(.92, this.scale + .03); }
    if (!CFG.dynres && !CFG.cb) this.scale = 1; if (CFG.cb && this.scale > .92) this.scale = .8;
    this.msWant = CFG.cb ? 0 : CFG.quality >= 3 ? 8 : CFG.quality >= 2 ? 4 : 0;
    this.on = CFG.post && CFG.quality >= 1;
    this.resize(); this.grade();
    if (!this.on) { const U = this.U; U.bloom.value = 0; U.vig.value = 0; U.ca.value = 0; U.grain.value = 0; U.sat.value = 1; U.con.value = 1; U.tint.value.set(1, 1, 1); U.shad.value.set(1, 1, 1); ren.setRenderTarget(this.rt); ren.render(scene, cam); U.t.value = this.rt.texture; U.b1.value = this.bA.texture; U.b2.value = this.cA.texture; this.pass(this.mComp, this.ldr); this.fxaa(); return; }
    const U = this.U; U.time.value = (U.time.value + (dt || .016)) % 100;
    U.hurt.value = typeof player !== 'undefined' && !player.dead ? cl((45 - player.hp) / 45, 0, 1) * .8 : 0;
    U.ca.value = .0012 + (typeof FX !== 'undefined' ? FX.shake * .004 : 0);
    U.grain.value = CFG.quality >= 2 ? .022 : 0;
    ren.setRenderTarget(this.rt); ren.render(scene, cam);
    this.mBright.uniforms.t.value = this.rt.texture; this.mBright.uniforms.px.value.set(2 / this.w, 2 / this.h);
    this.pass(this.mBright, this.bA); this.blur(this.bA, this.bB); if (!CFG.cb) this.blur(this.bA, this.bB);
    this.mCopy.uniforms.t.value = this.bA.texture; this.pass(this.mCopy, this.cA); this.blur(this.cA, this.cB); if (!CFG.cb) this.blur(this.cA, this.cB);
    U.t.value = this.rt.texture; U.b1.value = this.bA.texture; U.b2.value = this.cA.texture;
    this.pass(this.mComp, this.ldr); this.fxaa();
  },
  fxaa() { this.mFxaa.uniforms.t.value = this.ldr.texture; this.mFxaa.uniforms.rs.value.set(1 / this.w, 1 / this.h); this.mFxaa.uniforms.sh.value = this.scale < .95 ? .42 : CFG.quality >= 2 ? .3 : .2; this.pass(this.mFxaa, null); }
};
POST.init();
