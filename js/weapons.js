// =====================================================================
//  weapons.js — armas (cuerpo a cuerpo, fuego, francotirador, granadas),
//  balística con raycast, impactos, sangre, casquillos, trazadoras,
//  partículas, explosiones y proyectiles
// =====================================================================
const WEAPONS = [
  { id: 'fists', n: 'Puños', slot: 1, melee: 1, dmg: 12, rate: .38, range: 1.5, icon: '👊' },
  { id: 'knife', n: 'Navaja', slot: 1, melee: 1, dmg: 38, rate: .42, range: 1.6, price: 120, icon: '🔪' },
  { id: 'bat', n: 'Bate de béisbol', slot: 1, melee: 1, dmg: 32, rate: .65, range: 2, price: 90, icon: '🏏' },
  { id: 'katana', n: 'Katana', slot: 1, melee: 1, dmg: 70, rate: .6, range: 2.3, price: 750, icon: '🗡️' },
  { id: 'pistol', n: 'Pistola 9mm', slot: 2, cls: 1, dmg: 24, rate: .2, mag: 15, rl: 1.3, rng: 130, spr: .012, pel: 1, price: 450, ammoP: 40, ammoN: 45, snd: 'pistol', icon: '🔫' },
  { id: 'deagle', n: 'Desert Eagle', slot: 2, cls: 1, dmg: 55, rate: .42, mag: 7, rl: 1.6, rng: 150, spr: .016, pel: 1, price: 1300, ammoP: 80, ammoN: 21, snd: 'deagle', icon: '🔫' },
  { id: 'shotgun', n: 'Escopeta', slot: 3, cls: 2, dmg: 13, rate: .85, mag: 8, rl: 2.8, rng: 50, spr: .06, pel: 9, price: 1600, ammoP: 90, ammoN: 24, snd: 'shotgun', pump: 1, icon: '💥' },
  { id: 'smg', n: 'Uzi', slot: 4, cls: 1, dmg: 15, rate: .065, mag: 32, rl: 1.8, rng: 90, spr: .032, pel: 1, auto: 1, price: 1900, ammoP: 100, ammoN: 96, snd: 'smg', icon: '🔫' },
  { id: 'ak', n: 'AK-47', slot: 5, cls: 2, dmg: 28, rate: .1, mag: 30, rl: 2.3, rng: 230, spr: .016, pel: 1, auto: 1, price: 3500, ammoP: 150, ammoN: 90, snd: 'ak', icon: '🔫' },
  { id: 'm4', n: 'Fusil M4', slot: 5, cls: 2, dmg: 25, rate: .085, mag: 30, rl: 2.1, rng: 250, spr: .012, pel: 1, auto: 1, price: 4200, ammoP: 160, ammoN: 90, snd: 'm4', icon: '🔫' },
  { id: 'sniper', n: 'Rifle de francotirador', slot: 8, cls: 2, dmg: 140, rate: 1.25, mag: 5, rl: 3.2, rng: 700, spr: .0008, pel: 1, scope: 1, price: 6500, ammoP: 220, ammoN: 15, snd: 'sniper', icon: '🎯' },
  { id: 'grenade', n: 'Granadas', slot: 9, thr: 1, dmg: 160, rate: 1, mag: 1, price: 350, ammoP: 350, ammoN: 3, icon: '💣' },
];
const WBYID = {}; WEAPONS.forEach(w => WBYID[w.id] = w);
const WGEO = {};
function weaponGeo(id) {
  if (WGEO[id]) return WGEO[id];
  const b = new GB(), bk = 0x1c1d1f, gr = 0x3a3c40, wd = 0x6a3f1f, mt = 0x9aa0a6;
  const ud = { muzzle: new THREE.Vector3(0, .02, .2), fore: null };
  switch (id) {
    case 'pistol': b.add(GEO.box, bk, 0, .045, .05, 0, 0, 0, .03, .035, .19); b.add(GEO.box, gr, 0, .015, .05, 0, 0, 0, .028, .02, .17); b.add(GEO.box, bk, 0, -.035, -.005, -.25, 0, 0, .028, .1, .045); b.add(GEO.box, bk, 0, .005, .04, 0, 0, 0, .008, .03, .04); ud.muzzle.set(0, .045, .15); break;
    case 'deagle': b.add(GEO.box, mt, 0, .05, .07, 0, 0, 0, .035, .045, .26); b.add(GEO.box, 0x6a6e74, 0, .02, .06, 0, 0, 0, .03, .02, .2); b.add(GEO.box, bk, 0, -.04, -.005, -.2, 0, 0, .032, .11, .05); ud.muzzle.set(0, .05, .2); break;
    case 'smg': b.add(GEO.box, bk, 0, .04, .06, 0, 0, 0, .045, .06, .26); b.add(GEO.box, bk, 0, -.045, .02, 0, 0, 0, .03, .14, .035); b.add(GEO.cylL, gr, 0, .045, .21, PI / 2, 0, 0, .012, .06, .012); b.add(GEO.box, bk, 0, -.02, -.06, -.3, 0, 0, .03, .08, .035); ud.muzzle.set(0, .045, .24); ud.fore = new THREE.Vector3(0, -.06, .06); break;
    case 'shotgun': b.add(GEO.cylL, bk, 0, .045, .36, PI / 2, 0, 0, .016, .62, .016); b.add(GEO.cylL, gr, 0, .018, .3, PI / 2, 0, 0, .016, .5, .016); b.add(GEO.box, wd, 0, .015, .34, 0, 0, 0, .045, .045, .2); b.add(GEO.box, bk, 0, .025, .03, 0, 0, 0, .045, .07, .16); b.add(GEO.box, wd, 0, -.02, -.2, .15, 0, 0, .04, .09, .32); ud.muzzle.set(0, .045, .68); ud.fore = new THREE.Vector3(0, -.01, .34); break;
    case 'ak': b.add(GEO.box, bk, 0, .03, .1, 0, 0, 0, .045, .07, .34); b.add(GEO.cylL, bk, 0, .045, .45, PI / 2, 0, 0, .011, .4, .011); b.add(GEO.box, wd, 0, .02, .33, 0, 0, 0, .05, .05, .18); b.add(GEO.box, bk, 0, -.06, .16, .35, 0, 0, .035, .16, .05); b.add(GEO.box, wd, 0, -.035, -.01, -.3, 0, 0, .035, .09, .04); b.add(GEO.box, wd, 0, 0, -.25, .12, 0, 0, .04, .08, .3); b.add(GEO.box, bk, 0, .085, .43, 0, 0, 0, .006, .03, .01); ud.muzzle.set(0, .045, .66); ud.fore = new THREE.Vector3(0, -.01, .33); break;
    case 'm4': b.add(GEO.box, 0x2a2b2d, 0, .035, .1, 0, 0, 0, .045, .075, .34); b.add(GEO.box, 0x2a2b2d, 0, .03, .36, 0, 0, 0, .05, .055, .2); b.add(GEO.cylL, bk, 0, .035, .52, PI / 2, 0, 0, .01, .14, .01); b.add(GEO.box, bk, 0, -.06, .14, .15, 0, 0, .03, .14, .05); b.add(GEO.box, bk, 0, -.035, -.01, -.3, 0, 0, .033, .09, .04); b.add(GEO.box, bk, 0, .02, -.24, 0, 0, 0, .04, .07, .26); b.add(GEO.box, bk, 0, .095, .1, 0, 0, 0, .02, .02, .2); ud.muzzle.set(0, .035, .6); ud.fore = new THREE.Vector3(0, -.01, .34); break;
    case 'sniper': b.add(GEO.box, 0x3a4a2a, 0, .025, .05, 0, 0, 0, .05, .07, .5); b.add(GEO.cylL, bk, 0, .04, .6, PI / 2, 0, 0, .013, .6, .013); b.add(GEO.cylL, bk, 0, .11, .1, PI / 2, 0, 0, .025, .3, .025); b.add(GEO.cylL, 0x1a3a6a, 0, .11, .26, PI / 2, 0, 0, .028, .02, .028); b.add(GEO.box, 0x3a4a2a, 0, -.01, -.3, .1, 0, 0, .045, .1, .34); b.add(GEO.box, bk, 0, -.045, 0, -.3, 0, 0, .03, .08, .04); ud.muzzle.set(0, .04, .9); ud.fore = new THREE.Vector3(0, -.01, .3); break;
    case 'knife': b.add(GEO.box, 0x2a1a10, 0, .04, 0, 0, 0, 0, .025, .1, .02); b.add(GEO.box, 0xd8dce0, 0, .15, .003, 0, 0, 0, .006, .13, .025); b.add(GEO.box, 0x888888, 0, .095, 0, 0, 0, 0, .03, .01, .03); break;
    case 'bat': b.add(GEO.cylL, 0xb08850, 0, .38, 0, 0, 0, 0, .033, .62, .033); b.add(new THREE.CylinderGeometry(.018, .022, .2, 8), 0x2a2a2a, 0, -.02, 0); b.add(GEO.sphL, 0xb08850, 0, .69, 0, 0, 0, 0, .034, .03, .034); break;
    case 'katana': b.add(GEO.box, 0x1a1a1a, 0, .07, 0, 0, 0, 0, .025, .24, .028); b.add(GEO.cyl, 0xb89a40, 0, .2, 0, 0, 0, 0, .045, .01, .045); b.add(GEO.box, 0xe8ecf0, 0, .58, 0, 0, 0, 0, .005, .76, .03); break;
    case 'grenade': b.add(GEO.sph, 0x3a4a2a, 0, .03, .02, 0, 0, 0, .035, .045, .035); b.add(GEO.box, 0x888888, 0, .08, .02, 0, 0, 0, .015, .02, .015); break;
    default: return null;
  }
  const g = b.build(); g.userData = ud; WGEO[id] = g; return g;
}
function weaponMesh(id) { const g = weaponGeo(id); if (!g) return null; const m = new THREE.Mesh(g, VCMAT_M); m.castShadow = true; m.userData = { muzzle: g.userData.muzzle.clone(), fore: g.userData.fore ? g.userData.fore.clone() : null, id }; return m; }

// ---------------------------------------------------------------------
//  PARTÍCULAS (dos sistemas: normal y aditivo)
// ---------------------------------------------------------------------
class Particles {
  constructor(n, additive) {
    this.n = n; this.i = 0;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.siz = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.siz, 1).setUsage(THREE.DynamicDrawUsage));
    this.g = g;
    this.P = Array.from({ length: n }, () => ({ l: 0 }));
    const m = new THREE.ShaderMaterial({
      uniforms: { tex: { value: GLOWTEX }, sc: { value: innerHeight * .5 } }, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute float size;attribute vec4 color;varying vec4 vC;uniform float sc;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*sc/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform sampler2D tex;varying vec4 vC;void main(){vec4 t=texture2D(tex,gl_PointCoord);gl_FragColor=vec4(vC.rgb,vC.a*t.a*t.r);}',
    });
    this.mesh = new THREE.Points(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; scene.add(this.mesh); this.mat = m;
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a = 1, grav = 0, drag = 0) {
    const p = this.P[this.i]; this.i = (this.i + 1) % this.n;
    Object.assign(p, { x, y, z, vx, vy, vz, l: life, L: life, s0, s1, r, g, b, a, grav, drag, gy: grav > 0 ? GY(x, z) : 0 });
  }
  update(dt) {
    this.mat.uniforms.sc.value = innerHeight * .5 * (cam.projectionMatrix.elements[5]);
    for (let i = 0; i < this.n; i++) {
      const p = this.P[i], k3 = i * 3, k4 = i * 4;
      if (p.l <= 0) { this.siz[i] = 0; this.col[k4 + 3] = 0; continue; }
      p.l -= dt; const f = 1 - p.l / p.L;
      p.vy -= p.grav * dt; const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy *= dr; p.vz *= dr;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.grav > 0 && p.y < p.gy + .02) { p.y = p.gy + .02; p.vy *= -.3; p.vx *= .6; p.vz *= .6; }
      this.pos[k3] = p.x; this.pos[k3 + 1] = p.y; this.pos[k3 + 2] = p.z;
      this.siz[i] = lerp(p.s0, p.s1, f); this.col[k4] = p.r; this.col[k4 + 1] = p.g; this.col[k4 + 2] = p.b; this.col[k4 + 3] = p.a * (1 - f * f);
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.color.needsUpdate = true; this.g.attributes.size.needsUpdate = true;
  }
}
let PFX, PFXA;
const FX = {
  tracers: [], decals: [], flashes: [], di: 0, ti: 0, fi: 0, shake: 0, lights: [],
  init() {
    PFX = new Particles(1600, false); PFXA = new Particles(1200, true);
    const tm = new THREE.MeshBasicMaterial({ color: 0xffe8a0, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(GEO.box, tm.clone()); m.visible = false; scene.add(m); this.tracers.push({ m, t: 0 }); }
    const dt = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(.35, 'rgba(20,20,20,.8)'); gr.addColorStop(1, 'rgba(40,40,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }, null, false);
    const dm = new THREE.MeshBasicMaterial({ map: dt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(GEO.plane, dm); m.visible = false; scene.add(m); this.decals.push(m); }
    const bm = new THREE.MeshBasicMaterial({ map: GLOWTEX, color: 0x6a0000, transparent: true, depthWrite: false, opacity: .85, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    this.bloodMat = bm; this.pools = [];
    for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), bm); m.visible = false; scene.add(m); this.pools.push({ m, t: 0, s: 0 }); }
    this.pi = 0;
    const fm = new THREE.SpriteMaterial({ map: GLOWTEX, color: 0xffc860, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(fm.clone()); s.visible = false; scene.add(s); this.flashes.push({ s, t: 0 }); }
    for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xffb060, 0, 18, 2); scene.add(l); this.lights.push(l); }
  },
  tracer(a, b) { const T = this.tracers[this.ti = (this.ti + 1) % this.tracers.length], L = a.distanceTo(b); if (L < .5) return; T.m.position.copy(a).add(b).multiplyScalar(.5); T.m.lookAt(b); T.m.scale.set(.025, .025, L); T.m.visible = true; T.t = .06; T.m.material.opacity = .85; },
  decal(x, y, z, nx, ny, nz) { const m = this.decals[this.di = (this.di + 1) % this.decals.length]; m.position.set(x + nx * .02, y + ny * .02, z + nz * .02); m.lookAt(x + nx, y + ny, z + nz); const s = rnd(.08, .14); m.scale.set(s, s, 1); m.visible = true; },
  flash(p, big) { const F = this.flashes[this.fi = (this.fi + 1) % this.flashes.length]; F.s.position.copy(p); F.s.scale.setScalar(big ? 1.1 : .6); F.s.material.rotation = rnd(0, TAU); F.s.visible = true; F.t = .05; const l = this.lights[this.fi % 2]; l.position.copy(p); l.intensity = big ? 4 : 2.5; },
  blood(x, y, z, n = 10, dx = 0, dz = 0) { for (let i = 0; i < n; i++) PFX.emit(x, y, z, dx * 2 + rnd(-1.5, 1.5), rnd(0, 2.5), dz * 2 + rnd(-1.5, 1.5), rnd(.4, .8), .06, .12, .45, 0, 0, .95, 9.8, 1); },
  pool(x, z) { const P = this.pools[this.pi = (this.pi + 1) % this.pools.length]; P.m.position.set(x, .08 + (G.inside ? 0 : hAt(x, z)), z); P.m.scale.setScalar(.1); P.m.visible = true; P.t = 0; P.s = rnd(1.4, 2.2); },
  sparks(x, y, z, nx = 0, ny = 1, nz = 0, n = 6) { for (let i = 0; i < n; i++) PFXA.emit(x, y, z, nx * 3 + rnd(-2, 2), ny * 3 + rnd(-1, 3), nz * 3 + rnd(-2, 2), rnd(.15, .35), .08, .02, 1, .8, .4, 1, 9.8, 1); PFX.emit(x, y, z, nx, ny + .5, nz, .6, .15, .5, .5, .48, .45, .5, -.2, 2); },
  dust(x, y, z, n = 4) { for (let i = 0; i < n; i++) PFX.emit(x, y, z, rnd(-1, 1), rnd(.3, 1.2), rnd(-1, 1), rnd(.5, 1), .25, .9, .6, .56, .5, .4, 0, 1.5); },
  smoke(x, y, z, dark = .3, s = 1) { PFX.emit(x + rnd(-.3, .3), y, z + rnd(-.3, .3), rnd(-.3, .3), rnd(1, 2), rnd(-.3, .3), rnd(1.5, 2.6), .6 * s, 2.6 * s, dark, dark, dark, .55, -.3, .6); },
  fire(x, y, z, s = 1) { PFXA.emit(x + rnd(-.4, .4) * s, y, z + rnd(-.4, .4) * s, rnd(-.3, .3), rnd(1.5, 3), rnd(-.3, .3), rnd(.3, .6), .8 * s, .2 * s, 1, rnd(.35, .6), .1, .9, -1, 1); },
  tire(x, z) { PFX.emit(x, .2 + GY(x, z), z, rnd(-.5, .5), rnd(.5, 1), rnd(-.5, .5), rnd(.8, 1.4), .4, 1.8, .82, .82, .82, .35, -.1, 1); },
  splash(x, z) { for (let i = 0; i < 12; i++) PFX.emit(x, .2, z, rnd(-2, 2), rnd(2, 5), rnd(-2, 2), .8, .2, .1, .8, .9, 1, .8, 9.8, .5); },
  update(dt) {
    PFX.update(dt); PFXA.update(dt);
    for (const T of this.tracers) if (T.t > 0) { T.t -= dt; T.m.material.opacity = T.t / .06 * .85; if (T.t <= 0) T.m.visible = false; }
    for (const F of this.flashes) if (F.t > 0) { F.t -= dt; if (F.t <= 0) F.s.visible = false; }
    for (const l of this.lights) l.intensity *= Math.exp(-dt * 30);
    for (const P of this.pools) if (P.m.visible && P.t < 6) { P.t += dt; P.m.scale.setScalar(Math.min(P.s, .1 + P.t * .5)); }
    this.shake *= Math.exp(-dt * 6);
  }
};

// ---------------------------------------------------------------------
//  RAYCAST contra todo el mundo
// ---------------------------------------------------------------------
const HIT = { t: 0, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, kind: null, obj: null, head: false };
function rayHuman(ent, ox, oy, oz, dx, dy, dz, maxT) {
  if (ent.dead || !ent.H) return Infinity;
  const hs = ent.H.hs || 1;
  let cx = ent.x, cz = ent.z, by = (ent.y || 0) + (ent.inside ? 0 : GY(cx, cz));
  if (ent.seated) { const hp = ent.H.b.head.getWorldPosition(_iv[7]); return raySphere(ox, oy, oz, dx, dy, dz, hp.x, hp.y + .1, hp.z, .22, maxT, 1); }
  const hd = raySphere(ox, oy, oz, dx, dy, dz, cx, by + 1.62 * hs, cz, .13, maxT, 1);
  // cilindro vertical
  const fx = ox - cx, fz = oz - cz, a = dx * dx + dz * dz, b = 2 * (fx * dx + fz * dz), r = .25, c = fx * fx + fz * fz - r * r;
  let tb = Infinity;
  if (a > 1e-8) { const disc = b * b - 4 * a * c; if (disc >= 0) { const t0 = (-b - Math.sqrt(disc)) / (2 * a); if (t0 > 0 && t0 < maxT) { const y = oy + dy * t0; if (y > by && y < by + (ent.crouch ? 1.05 : 1.5) * hs) tb = t0; } } }
  if (hd < tb) { HIT.head = true; return hd; }
  HIT.head = false; return tb;
}
function raySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, r, maxT) {
  const fx = ox - cx, fy = oy - cy, fz = oz - cz, b = fx * dx + fy * dy + fz * dz, c = fx * fx + fy * fy + fz * fz - r * r, d = b * b - c;
  if (d < 0) return Infinity; const t = -b - Math.sqrt(d); return t > 0 && t < maxT ? t : Infinity;
}
function rayOBB(ox, oy, oz, dx, dy, dz, cx, cy, cz, hw, hh, hd, h, maxT) {
  const c = Math.cos(h), s = Math.sin(h), rx = ox - cx, rz = oz - cz;
  const lox = rx * c - rz * s, loz = rx * s + rz * c, ldx = dx * c - dz * s, ldz = dx * s + dz * c, loy = oy - cy;
  let t0 = 0, t1 = maxT;
  for (const [o, d, e] of [[lox, ldx, hw], [loy, dy, hh], [loz, ldz, hd]]) {
    if (Math.abs(d) < 1e-9) { if (o < -e || o > e) return Infinity; continue; }
    let a = (-e - o) / d, b = (e - o) / d; if (a > b) { const q = a; a = b; b = q; }
    t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return Infinity;
  }
  return t0 > 0 ? t0 : Infinity;
}
function castRay(ox, oy, oz, dx, dy, dz, maxT, ignore) {
  HIT.t = maxT; HIT.kind = null; HIT.obj = null; let head = false;
  // suelo
  if (G.inside) { if (dy < 0) { const t = -oy / dy; if (t < HIT.t) { HIT.t = t; HIT.kind = 'ground'; HIT.nx = 0; HIT.ny = 1; HIT.nz = 0; } } }
  else { // suelo con relieve: avance por pasos y refinado
    const lim = Math.min(HIT.t, 400); let prev = 0;
    for (let t = 2; t <= lim + 2; t += 3) { const tt = Math.min(t, lim), y = oy + dy * tt; if (y < hAt(ox + dx * tt, oz + dz * tt)) { let a = prev, b = tt; for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (oy + dy * m < hAt(ox + dx * m, oz + dz * m)) b = m; else a = m; } if (b < HIT.t) { HIT.t = b; HIT.kind = 'ground'; HIT.nx = 0; HIT.ny = 1; HIT.nz = 0; } break; } prev = tt; if (tt >= lim) break; }
  }
  if (G.inside) {
    const I = G.inside.I;
    for (const b of I.boxes) { const t = rayOBB(ox, oy, oz, dx, dy, dz, b.x, (b.y0 + b.y1) / 2, b.z, b.hw, (b.y1 - b.y0) / 2, b.hd, 0, HIT.t); if (t < HIT.t) { HIT.t = t; HIT.kind = b.reg && G.inside.shop && !G.inside.shop.regBroken && !G.inside.shop.house ? 'register' : 'wall'; HIT.obj = G.inside.shop; HIT.nx = -dx; HIT.ny = 0; HIT.nz = -dz; } }
    if (oy + dy * HIT.t > I.H) { const t = (I.H - oy) / dy; if (t > 0 && t < HIT.t) { HIT.t = t; HIT.kind = 'wall'; HIT.ny = -1; HIT.nx = HIT.nz = 0; } }
    if (I.register && !G.inside.shop.regBroken) { const r = I.register, t = rayOBB(ox, oy, oz, dx, dy, dz, r.x, r.y, r.z, r.hw, r.hh, r.hd, 0, HIT.t); if (t < HIT.t) { HIT.t = t; HIT.kind = 'register'; HIT.obj = G.inside.shop; } }
  } else {
    const br = bRay(ox, oy, oz, dx, dy, dz, HIT.t);
    if (br.t < HIT.t) { HIT.t = br.t; HIT.kind = 'bld'; HIT.nx = br.nx; HIT.ny = br.ny; HIT.nz = br.nz; }
    for (const T of TARGETS) { if (Math.abs(T.x - ox) > HIT.t + 3 || Math.abs(T.z - oz) > HIT.t + 3) continue; const t = rayOBB(ox, oy, oz, dx, dy, dz, T.x, T.y, T.z, T.hw, T.hh, T.hd, T.atm ? T.atm.rot : 0, HIT.t); if (t < HIT.t) { HIT.t = t; HIT.kind = 'target'; HIT.obj = T; HIT.nx = -dx; HIT.ny = 0; HIT.nz = -dz; } }
    for (const v of VEHS) {
      if (v === ignore || (ignore && ignore.veh === v)) continue;
      if (Math.abs(v.x - ox) > HIT.t + 20 || Math.abs(v.z - oz) > HIT.t + 20) continue;
      const D = v.d; let t;
      if (D.cls === 'heli' || D.cls === 'plane') t = raySphere(ox, oy, oz, dx, dy, dz, v.x, v.y + 1.5 + GY(v.x, v.z), v.z, D.cls === 'heli' ? 3 : D.L * .3, HIT.t);
      else t = rayOBB(ox, oy, oz, dx, dy, dz, v.x, v.y + D.H / 2 + GY(v.x, v.z), v.z, D.W / 2, D.H / 2, D.L / 2, v.h, HIT.t);
      if (t < HIT.t) {
        // ¿conductor visible por la ventanilla?
        let hitDrv = false;
        if (v.driver && v.driver !== ignore && v.driver !== player && v.driver.H && D.cls !== 'heli' && D.cls !== 'plane') { const t2 = rayHuman(v.driver, ox, oy, oz, dx, dy, dz, t + D.W); if (t2 < Infinity) { HIT.t = t2; HIT.kind = 'human'; HIT.obj = v.driver; hitDrv = true; head = true; } }
        if (!hitDrv) { HIT.t = t; HIT.kind = 'veh'; HIT.obj = v; HIT.nx = -dx; HIT.ny = 0; HIT.nz = -dz; }
      }
    }
  }
  for (const n of PEDS) { if (n === ignore || n.seated || n.dead) continue; if (n.inside !== (G.inside ? G.inside.shop : null)) continue; if (Math.abs(n.x - ox) > HIT.t + 2 || Math.abs(n.z - oz) > HIT.t + 2) continue; const t = rayHuman(n, ox, oy, oz, dx, dy, dz, HIT.t); if (t < HIT.t) { HIT.t = t; HIT.kind = 'human'; HIT.obj = n; head = HIT.head; } }
  if (ignore !== player && !player.dead && !player.veh) { const t = rayHuman(player, ox, oy, oz, dx, dy, dz, HIT.t); if (t < HIT.t) { HIT.t = t; HIT.kind = 'player'; HIT.obj = player; head = HIT.head; } }
  HIT.head = head;
  HIT.x = ox + dx * HIT.t; HIT.y = oy + dy * HIT.t; HIT.z = oz + dz * HIT.t;
  return HIT;
}
// línea de visión libre (edificios)
function los(ax, ay, az, bx, by, bz) { ay += GY(ax, az); by += GY(bx, bz); const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < 1) return true; const r = bRay(ax, ay, az, dx / L, dy / L, dz / L, L); return r.t >= L; }

// ---------------------------------------------------------------------
//  DISPARO
// ---------------------------------------------------------------------
const _mz = new THREE.Vector3(), _hp = new THREE.Vector3();
function fireBullets(shooter, w, ox, oy, oz, dx, dy, dz, spread, muzzleW) {
  AU.shot(shooter === player ? w.snd : 'cop', shooter === player ? null : ox, shooter === player ? null : oz);
  if (muzzleW) { FX.flash(muzzleW, w.pel > 1 || w.id === 'sniper'); PFX.emit(muzzleW.x, muzzleW.y, muzzleW.z, 0, .5, 0, .5, .1, .5, .7, .7, .7, .3, -.3, 1); }
  let anyHit = null;
  for (let i = 0; i < (w.pel || 1); i++) {
    let ddx = dx + rnd(-spread, spread), ddy = dy + rnd(-spread, spread) * .7, ddz = dz + rnd(-spread, spread); const l = Math.hypot(ddx, ddy, ddz); ddx /= l; ddy /= l; ddz /= l;
    const h = castRay(ox, oy, oz, ddx, ddy, ddz, w.rng || 120, shooter);
    const end = _hp.set(h.x, h.y, h.z);
    if (muzzleW && (i < 3)) FX.tracer(muzzleW, end);
    if (!h.kind) continue;
    const dmg = w.dmg * (h.head ? 2.6 : 1) * (shooter === player ? 1 : .6);
    if (h.kind === 'human') { hurtNPC(h.obj, dmg, shooter, ddx, ddz, h.head); FX.blood(h.x, h.y, h.z, 8, ddx, ddz); anyHit = 'h'; }
    else if (h.kind === 'player') { hurtPlayer(dmg * .5, shooter); FX.blood(h.x, h.y, h.z, 6, ddx, ddz); }
    else if (h.kind === 'veh') { vehDamage(h.obj, dmg * .55 * (h.obj.armored ? .1 : 1), shooter); if (h.obj.driver === player && shooter !== player && !h.obj.armored && Math.random() < .3) hurtPlayer(dmg * .45, shooter); FX.sparks(h.x, h.y, h.z, h.nx, .2, h.nz, 5); AU.hit(); anyHit = 'v'; if (shooter === player) { if (h.obj.police) crime(.4); else if (Math.random() < .2) crime(.05); } }
    else if (h.kind === 'register') { robRegister(h.obj, dmg); FX.sparks(h.x, h.y, h.z, -ddx, .3, -ddz, 8); }
    else if (h.kind === 'target') { hitTarget(h.obj, dmg, shooter); FX.sparks(h.x, h.y, h.z, -ddx, .3, -ddz, 8); }
    else { FX.sparks(h.x, h.y, h.z, h.nx, h.ny, h.nz, 4); if (h.kind !== 'ground' || Math.random() < .5) FX.decal(h.x, h.y, h.z, h.nx, h.ny, h.nz); FX.dust(h.x, h.y, h.z, 2); if (Math.random() < .25) AU.ric(); }
  }
  // asustar peatones
  const sx = shooter.x, sz = shooter.z;
  for (const n of PEDS) if (n.role === 'civ' && !n.dead && Math.abs(n.x - sx) < 60 && Math.abs(n.z - sz) < 60) panicNPC(n, sx, sz);
  if (shooter === player) crime(.02, true);
  return anyHit;
}
function meleeAttack(att, w) {
  const f = fw(att.h), reach = w.range;
  let best = null, bd = reach + .4;
  const tryHit = (e) => { if (!e || e.dead || e === att) return; const dx = e.x - att.x, dz = e.z - att.z, d = hyp(dx, dz); if (d < bd && (dx * f[0] + dz * f[1]) > d * .45 && Math.abs((e.y || 0) - (att.y || 0)) < 1.2) { bd = d; best = e; } };
  for (const n of PEDS) if (!n.seated && n.inside === att.inside) tryHit(n);
  if (att !== player && !player.veh) tryHit(player);
  if (best) {
    if (best === player) hurtPlayer(w.dmg * .6, att); else hurtNPC(best, w.dmg, att, f[0], f[1], false, true);
    AU.punch(); if (w.id !== 'fists') FX.blood(best.x, 1.3 + GY(best.x, best.z), best.z, 6, f[0], f[1]);
    if (att === player) FX.shake = .15;
    return true;
  }
  // cajero o caja registradora
  if (att === player) {
    if (G.inside && G.inside.I.register) { const r = G.inside.I.register; if (hyp(r.x - att.x, r.z - att.z) < 2.2) { robRegister(G.inside.shop, w.dmg); AU.punch(); return true; } }
    for (const T of TARGETS) if (hyp(T.x - att.x, T.z - att.z) < 1.8) { hitTarget(T, w.dmg, att); AU.punch(); FX.sparks(T.x, T.y, T.z); return true; }
  }
  AU.swing(); return false;
}
function hitTarget(T, dmg, shooter) {
  if (T.kind === 'atm') {
    const a = T.atm; if (a.broken) return;
    a.hp -= dmg;
    if (a.hp <= 0) { a.broken = 1; a.resetT = G.T + 300; AU.glass(); const n = 4 + ri(5); for (let i = 0; i < n; i++) spawnPickup(a.x + rnd(-1, 1), a.z + rnd(-1, 1), 'cash', 60 + ri(180)); notify('¡Cajero reventado! Recoge el dinero.'); if (shooter === player) crime(2.2); FX.smoke(a.ax, 1.2 + GY(a.ax, a.az), a.az, .4); a.ms.scr.material.emissive.setHex(0x330000); }
  }
}
// ---------------------------------------------------------------------
//  PROYECTILES (granadas) Y EXPLOSIONES
// ---------------------------------------------------------------------
const PROJ = [];
const GREN_MESH_G = () => weaponGeo('grenade');
function throwGrenade(from, x, y, z, dx, dy, dz, pw = 16) {
  const m = new THREE.Mesh(GREN_MESH_G(), VCMAT_M); m.position.set(x, y, z); scene.add(m); y -= G.inside ? 0 : hAt(x, z);
  PROJ.push({ m, x, y, z, vx: dx * pw, vy: dy * pw + 4, vz: dz * pw, t: 2.6, from });
}
function updateProjectiles(dt) {
  for (let i = PROJ.length - 1; i >= 0; i--) {
    const p = PROJ[i]; p.t -= dt; p.vy -= 9.8 * dt;
    const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt, nz = p.z + p.vz * dt;
    if (ny < .08) { p.y = .08; p.vy *= -.35; p.vx *= .6; p.vz *= .6; } else p.y = ny;
    if (bAt(nx, nz, .05, p.y) >= 0) { p.vx *= -.4; p.vz *= -.4; } else { p.x = nx; p.z = nz; }
    p.m.position.set(p.x, p.y + (G.inside ? 0 : hAt(p.x, p.z)), p.z); p.m.rotation.x += dt * 8;
    if (p.t <= 0) { scene.remove(p.m); PROJ.splice(i, 1); explode(p.x, p.y, p.z, 1, p.from); }
  }
}
function explode(x, y, z, pw = 1, by = null) {
  y += G.inside ? 0 : hAt(x, z); // y relativo → absoluto
  AU.boom(x, z); FX.shake = Math.max(FX.shake, cl(1.6 - hyp(x - player.x, z - player.z) / 60, 0, 1.4));
  const l = FX.lights[0]; l.position.set(x, y + 2, z); l.intensity = 12; l.distance = 50;
  for (let i = 0; i < 40 * pw; i++) PFXA.emit(x, y + .5, z, rnd(-7, 7), rnd(1, 9), rnd(-7, 7), rnd(.4, .9), 2.2 * pw, .5, 1, rnd(.4, .75), .12, 1, 2, 1.5);
  for (let i = 0; i < 26 * pw; i++) PFX.emit(x, y + 1, z, rnd(-3, 3), rnd(1, 5), rnd(-3, 3), rnd(2, 4), 1.4, 6 * pw, .16, .15, .14, .75, -.2, .7);
  for (let i = 0; i < 18; i++) PFX.emit(x, y + .5, z, rnd(-10, 10), rnd(4, 12), rnd(-10, 10), rnd(1, 2), .14, .14, .1, .1, .1, 1, 9.8, .1);
  FX.decal(x, y + .05 - (y - (G.inside ? 0 : hAt(x, z))), z, 0, 1, 0);
  const R = 9 * pw;
  for (const n of PEDS) { if (n.dead) continue; const d = hyp(n.x - x, n.z - z); if (d < R) { hurtNPC(n, 220 * (1 - d / R) + 20, by, (n.x - x) / (d + .1), (n.z - z) / (d + .1), false, false, 1); } else if (d < 50 && n.role === 'civ') panicNPC(n, x, z); }
  for (const v of VEHS) { const d = hyp(v.x - x, v.z - z); if (d < R + 2) { vehDamage(v, 300 * (1 - d / (R + 2)) + 30, by); if (!v.d.air) { v.vx += (v.x - x) / (d + .1) * 8; v.vz += (v.z - z) / (d + .1) * 8; v.vy = (v.vy || 0) + 4 * (1 - d / (R + 2)); } } }
  const dp = hyp(player.x - x, player.z - z); if (dp < R && !player.dead) hurtPlayer(160 * (1 - dp / R), by, true);
  for (const T of TARGETS) if (hyp(T.x - x, T.z - z) < R) hitTarget(T, 200, by);
  if (by === player) crime(1.5);
}
