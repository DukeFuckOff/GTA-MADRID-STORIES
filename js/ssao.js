// =====================================================================
//  ssao.js — oclusión ambiental en pantalla (SSAO):
//  sombras de contacto en esquinas, bajos de los coches, pies de pared,
//  bordillos, gente sobre el suelo… Se calcula a media resolución desde
//  el buffer de profundidad y se aplica antes del tonemapping.
//  Solo en calidad Alta/Ultra (y nunca en modo Chromebook).
// =====================================================================
(function () {
  const P = POST, FS = 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  P.aoU = { tD: { value: null }, px: { value: new THREE.Vector2() }, near: { value: .1 }, far: { value: 5000 }, tanH: { value: .7 }, asp: { value: 1 }, rad: { value: 1.3 }, str: { value: 1.7 } };
  P.mAO = new THREE.ShaderMaterial({ uniforms: P.aoU, vertexShader: FS, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: `
uniform sampler2D tD;uniform vec2 px;uniform float near,far,tanH,asp,rad,str;varying vec2 vU;
float lin(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
vec3 vp(vec2 uv,float z){return vec3((uv*2.-1.)*vec2(asp*tanH,tanH)*z,-z);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 float d=texture2D(tD,vU).r; if(d>=.99999){gl_FragColor=vec4(1.);return;}
 float z=lin(d); vec3 P=vp(vU,z);
 vec2 ox=vec2(px.x,0.),oy=vec2(0.,px.y);
 vec3 Pr=vp(vU+ox,lin(texture2D(tD,vU+ox).r)),Pl=vp(vU-ox,lin(texture2D(tD,vU-ox).r)),Pu=vp(vU+oy,lin(texture2D(tD,vU+oy).r)),Pd=vp(vU-oy,lin(texture2D(tD,vU-oy).r));
 vec3 dx=abs(Pr.z-P.z)<abs(P.z-Pl.z)?Pr-P:P-Pl, dy=abs(Pu.z-P.z)<abs(P.z-Pd.z)?Pu-P:P-Pd;
 vec3 N=normalize(cross(dx,dy)); if(dot(N,P)>0.)N=-N;
 float r=clamp(rad/(z*tanH*2.),.0015,.12), a0=hs(gl_FragCoord.xy)*6.2832, ao=0.;
 for(int i=0;i<14;i++){float t=(float(i)+.5)/14.;float an=a0+float(i)*2.39996;vec2 uv=vU+vec2(cos(an),sin(an))*r*sqrt(t)*vec2(1./asp,1.);
  if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)continue; vec3 S=vp(uv,lin(texture2D(tD,uv).r)); vec3 v=S-P; float L=length(v)+1e-4;
  ao+=max(0.,dot(N,v/L)-.08)*(1.-smoothstep(rad*.6,rad*2.2,L));}
 ao=1.-ao/14.*str; ao=mix(ao,1.,smoothstep(70.,160.,z)); gl_FragColor=vec4(vec3(clamp(ao,.18,1.)),1.);
}` });
  P.mAOblur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, tD: { value: null }, dir: { value: new THREE.Vector2() }, near: P.aoU.near, far: P.aoU.far }, vertexShader: FS, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: `
uniform sampler2D t,tD;uniform vec2 dir;uniform float near,far;varying vec2 vU;
float lin(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
void main(){float z0=lin(texture2D(tD,vU).r),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 uv=vU+dir*float(i)*1.5;float zi=lin(texture2D(tD,uv).r);float k=exp(-float(i*i)*.18)*(1./(1.+abs(zi-z0)*6./max(z0*.05,.2)));s+=texture2D(t,uv).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}` });
  // la composición multiplica la luz por la oclusión antes del bloom y del tonemapping
  P.U.tAO = { value: null }; P.U.aoK = { value: 0 };
  P.mComp.fragmentShader = P.mComp.fragmentShader.replace('uniform sampler2D t,b1,b2;', 'uniform sampler2D t,b1,b2,tAO;uniform float aoK;')
    .replace('c+=(texture2D(b1,vU)', 'c*=mix(1.,texture2D(tAO,vU).r,aoK);\n c+=(texture2D(b1,vU)');
  P.mComp.needsUpdate = true;
  P.aoOn = () => P.on && !CFG.cb && CFG.ssao !== 0 && CFG.quality >= 2;
  const _resize = P.resize.bind(P);
  P.resize = function () { const old = this.rt; _resize(); if (this.rt && this.rt !== old) { const dt = new THREE.DepthTexture(this.w, this.h); dt.type = THREE.UnsignedIntType; this.rt.depthTexture = dt; this.rt.depthBuffer = true;
    for (const k of ['ao', 'aoB']) if (this[k]) this[k].dispose(); const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }; this.ao = new THREE.WebGLRenderTarget(this.w >> 1, this.h >> 1, o); this.aoB = new THREE.WebGLRenderTarget(this.w >> 1, this.h >> 1, o); } };
  const _pass = P.pass.bind(P);
  P.pass = function (mat, target) {
    if (mat === this.mComp) { if (this.aoOn() && this.rt.depthTexture && this.ao) {
        const U = this.aoU; U.tD.value = this.rt.depthTexture; U.px.value.set(1 / this.w * 1.5, 1 / this.h * 1.5); U.near.value = cam.near; U.far.value = cam.far; U.tanH.value = Math.tan(cam.fov * PI / 360); U.asp.value = cam.aspect;
        U.rad.value = player && player.veh ? 1.6 : 1.2; _pass(this.mAO, this.ao);
        const B = this.mAOblur.uniforms; B.tD.value = this.rt.depthTexture; B.t.value = this.ao.texture; B.dir.value.set(2 / this.w, 0); _pass(this.mAOblur, this.aoB); B.t.value = this.aoB.texture; B.dir.value.set(0, 2 / this.h); _pass(this.mAOblur, this.ao);
        this.U.tAO.value = this.ao.texture; this.U.aoK.value = SKY.interior ? .7 : .85; }
      else { this.U.aoK.value = 0; this.U.tAO.value = this.U.tAO.value || this.bA.texture; } }
    _pass(mat, target);
  };
})();
POST.w = -1; // fuerza a recrear los buffers con textura de profundidad
