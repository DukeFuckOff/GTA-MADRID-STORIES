// =====================================================================
//  skins.js — personas 3D realistas generadas con MakeHuman (CC0).
//  Cuerpo base con 92 morphs (sexo, edad, peso, músculo, altura, cara),
//  6 peinados y 11 prendas, todos con el mismo esqueleto. Cada NPC es una
//  combinación distinta: complexión y cara (morphs horneados), tono de
//  piel, peinado, color de pelo y ojos, y ropa con su color.
//  Fuente de los recursos (CC0): github.com/kblood/CharacterCreator
//  (generados con MakeHuman/MPFB). Se animan con el sistema procedural
//  del juego por transferencia de pose. Sin conexión → procedurales.
// =====================================================================
const SKIN = { ok: false, base: null, joints: null, hair: {}, cloth: {}, catalog: null, presets: [] };
const SKIN_REV = 'kblood/CharacterCreator@852e48f316b90a0937234886630e4fb4cdfd1f78/output/';
// varios espejos: si uno falla o va lento se prueba el siguiente
const SKIN_URLS = ['https://cdn.jsdelivr.net/gh/' + SKIN_REV, 'https://fastly.jsdelivr.net/gh/' + SKIN_REV, 'https://raw.githubusercontent.com/' + SKIN_REV.replace('@', '/'), 'https://gcore.jsdelivr.net/gh/' + SKIN_REV];
const SKIN_HAIRS = ['short02', 'short04', 'bob02', 'long01', 'ponytail01', 'afro01'];
const SKIN_CLOTHES = ['tshirt', 'shirt', 'hoodie', 'jacket', 'trenchcoat', 'dress', 'jeans', 'shorts', 'skirt', 'shoes', 'boots'];
// hueso procedural → hueso del esqueleto MakeHuman "game_engine" (+ hijo que marca la dirección)
const SKIN_MAP = [
  // columna, cuello y cabeza conservan su curva natural (sin alinear)
  ['hips', 'pelvis', null, null], ['spine', 'spine_01', null, null], ['spine', 'spine_02', null, null], ['chest', 'spine_03', null, null],
  ['neck', 'neck_01', null, null], ['head', 'head', null, null],
  ['shL', 'upperarm_l', 'lowerarm_l', [0, -1, 0]], ['elL', 'lowerarm_l', 'hand_l', [0, -1, 0]], ['hL', 'hand_l', 'middle_01_l', [0, -1, 0]],
  ['shR', 'upperarm_r', 'lowerarm_r', [0, -1, 0]], ['elR', 'lowerarm_r', 'hand_r', [0, -1, 0]], ['hR', 'hand_r', 'middle_01_r', [0, -1, 0]],
  ['thL', 'thigh_l', 'calf_l', [0, -1, 0]], ['knL', 'calf_l', 'foot_l', [0, -1, 0]], ['ftL', 'foot_l', 'ball_l', [0, -.5, 1]],
  ['thR', 'thigh_r', 'calf_r', [0, -1, 0]], ['knR', 'calf_r', 'foot_r', [0, -1, 0]], ['ftR', 'foot_r', 'ball_r', [0, -.5, 1]],
];
// ---------------------------------------------------------------------
//  carga
// ---------------------------------------------------------------------
let SKIN_URL0 = 0; // primer espejo que ha funcionado (los siguientes archivos empiezan por él)
function skinFetch(file, json) {
  return new Promise(res => {
    let k = 0; const next = () => {
      if (k >= SKIN_URLS.length) return res(null); const i = (SKIN_URL0 + k++) % SKIN_URLS.length, u = SKIN_URLS[i] + file;
      const ok = v => { SKIN_URL0 = i; res(v); };
      // cada intento con su tiempo límite: un espejo colgado no bloquea la carga
      let done = false; const to = setTimeout(() => { if (!done) { done = true; next(); } }, json ? 12000 : 30000);
      const win = v => { if (!done) { done = true; clearTimeout(to); ok(v); } }, fail = () => { if (!done) { done = true; clearTimeout(to); next(); } };
      if (json) fetch(u).then(r => r.ok ? r.json() : Promise.reject()).then(win, fail);
      else fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(buf => new THREE.GLTFLoader().parse(buf, '', win, fail), fail);
    }; next();
  });
}
// si el CDN de los cargadores de three.js ha fallado, se cargan desde otro
function skinLoaders() {
  if (THREE.GLTFLoader && THREE.SkeletonUtils) return Promise.resolve(true);
  const add = src => new Promise(r => { const sc = document.createElement('script'); sc.src = src; sc.onload = () => r(true); sc.onerror = () => r(false); document.head.appendChild(sc); });
  const tryAll = async (file, ok) => { for (const h of ['https://fastly.jsdelivr.net/npm/three@0.147.0/', 'https://unpkg.com/three@0.147.0/', 'https://cdn.jsdelivr.net/npm/three@0.147.0/']) { if (ok()) return; await add(h + file); } };
  return Promise.all([tryAll('examples/js/loaders/GLTFLoader.js', () => THREE.GLTFLoader), tryAll('examples/js/utils/SkeletonUtils.js', () => THREE.SkeletonUtils)]).then(() => !!(THREE.GLTFLoader && THREE.SkeletonUtils));
}
function loadSkins() { return skinLoaders().then(ok => ok ? loadSkins2() : false); }
// GLTFLoader (r147) rellena los morphs "sparse" cuantizados con setX(), que vuelve a normalizar el entero
// y lo satura a ±1 m (por eso las complexiones salían rotas). Mientras se cargan los modelos se escribe el valor crudo.
let SKIN_RAWSET = 0;
(() => { const P = THREE.BufferAttribute.prototype; for (const [f, o] of [['setX', 0], ['setY', 1], ['setZ', 2], ['setW', 3]]) { const f0 = P[f];
  P[f] = function (i, v) { if (SKIN_RAWSET && this.normalized && !(this.array instanceof Float32Array)) { this.array[i * this.itemSize + o] = v; return this; } return f0.call(this, i, v); }; } })();
function loadSkins2() {
  SKIN_RAWSET++;
  const firstMesh = g => { let m = null; g && g.scene.traverse(o => { if (!m && o.isSkinnedMesh) m = o; }); return m; };
  const jobs = [
    skinFetch('base_body.glb').then(g => { SKIN.base = g; }),
    skinFetch('base_body.joints.json', true).then(j => { SKIN.joints = j; }),
    skinFetch('clothing.json', true).then(j => { SKIN.catalog = j; }),
    ...SKIN_HAIRS.map(h => skinFetch('hair_' + h + '.glb').then(g => { const m = firstMesh(g); if (m) SKIN.hair[h] = m; })),
    ...SKIN_CLOTHES.map(c => skinFetch('clothing_' + c + '.glb').then(g => { const m = firstMesh(g); if (m) SKIN.cloth[c] = m; })),
  ];
  return Promise.all(jobs).then(() => {
    if (!SKIN.base || !SKIN.joints || !SKIN.catalog || !SKIN.cloth.tshirt || !SKIN.cloth.jeans) return false;
    skinPresets(); SKIN.ok = true; return true;
  }).catch(e => { console.warn('skins', e); return false; }).finally(() => { SKIN_RAWSET--; });
}
// ---------------------------------------------------------------------
//  complexiones: valores de los deslizadores de MakeHuman
// ---------------------------------------------------------------------
const SKIN_FACE = ['nose_width', 'nose_length', 'nose_height', 'jaw_width', 'chin', 'cheekbones', 'eye_size', 'eye_spacing', 'eye_tilt', 'lips', 'mouth_width', 'ear_size', 'forehead'];
function skinPresets() {
  // 22 complexiones por sexo, repartidas por edad (de ~20 a ~85 años) y con rasgos de cara muy distintos
  const R = mulberry(777), r = (a, b) => a + R() * (b - a), N = 22;
  for (const sex of [1, -1]) for (let i = 0; i < N; i++) {
    const age = -.15 + 1.07 * i / (N - 1) + r(-.03, .03), old = Math.max(0, age - .45);
    const v = { gender: sex * r(.85, 1), age, weight: cl(r(-.45, .55) + old * .3, -.5, .7), muscle: r(-.35, .45) - old * .4, height: r(-.4, .4) - old * .3, proportions: r(0, .7),
      breastSize: sex < 0 ? r(.1, .65) : 0, breastFirmness: r(.2, .7) - old * .5 };
    for (const f of SKIN_FACE) v[f] = r(-.75, .75);
    SKIN.presets.push({ sex: sex > 0 ? 0 : 1, v, inf: skinInfluences(v), geo: {} });
  }
}
function skinInfluences(v) {
  const out = {}, put = (neg, pos, x, sc = 1) => { x = cl(x || 0, -1, 1); out[neg] = x < 0 ? -x * sc : 0; out[pos] = x > 0 ? x * sc : 0; };
  put('gender_female', 'gender_male', v.gender); put('age_child', 'age_old', v.age); put('height_short', 'height_tall', v.height, v.height > 0 ? .45 : 1);
  put('weight_min', 'weight_max', v.weight); put('muscle_min', 'muscle_max', v.muscle); put('proportions_uncommon', 'proportions_ideal', v.proportions);
  for (const f of SKIN_FACE) put('face_' + f + '_decr', 'face_' + f + '_incr', v[f], f === 'eye_size' ? .7 : f === 'forehead' ? .6 : 1);
  const gate = Math.max(0, -v.gender) * cl(1 + v.age, 0, 1);
  put('breast_cup_min', 'breast_cup_max', (v.breastSize || 0) * gate); put('breast_firm_min', 'breast_firm_max', (v.breastFirmness || 0) * gate);
  const ax = [['gender_female', 'gender_male', 'age_child', 'age_old'], ['weight_min', 'weight_max', 'muscle_min', 'muscle_max'], ['gender_female', 'gender_male', 'muscle_min', 'muscle_max'], ['gender_female', 'gender_male', 'weight_min', 'weight_max'], ['breast_cup_min', 'breast_cup_max', 'breast_firm_min', 'breast_firm_max'], ['breast_cup_min', 'breast_cup_max', 'age_child', 'age_old'], ['breast_cup_min', 'breast_cup_max', 'muscle_min', 'muscle_max'], ['breast_firm_min', 'breast_firm_max', 'age_child', 'age_old']];
  for (const [a0, a1, b0, b1] of ax) for (const a of [a0, a1]) for (const b of [b0, b1]) out['corr_' + a + '__' + b] = (out[a] || 0) * (out[b] || 0);
  return out;
}
const SKIN_LIVE = ['blink_left', 'blink_right', 'look_left', 'look_right', 'look_up', 'look_down'], _snz = new WeakMap();
const SKIN_LIVE_BAD = a => { let m = 0; for (let i = 0; i < a.count; i += 7) m = Math.max(m, Math.abs(a.getX(i)), Math.abs(a.getY(i)), Math.abs(a.getZ(i))); return m > .2; };
function skinNZ(a) { if (!a) return false; if (_snz.has(a)) return _snz.get(a); let nz = false; const r = a.array; for (let i = 0; i < r.length; i++) if (r[i] !== 0) { nz = true; break; } _snz.set(a, nz); return nz; }
// hornea los morphs en una geometría nueva (sin morphs → mucho más ligera en GPU)
function skinBake(src, inf, dict0) {
  const g = new THREE.BufferGeometry(), P = src.attributes.position, N = src.attributes.normal, n = P.count;
  const pos = new Float32Array(n * 3), nor = N ? new Float32Array(n * 3) : null;
  for (let i = 0; i < n; i++) { pos[i * 3] = P.getX(i); pos[i * 3 + 1] = P.getY(i); pos[i * 3 + 2] = P.getZ(i); if (nor) { nor[i * 3] = N.getX(i); nor[i * 3 + 1] = N.getY(i); nor[i * 3 + 2] = N.getZ(i); } }
  const MA = src.morphAttributes || {}, dict = dict0 || src.morphTargetDictionary || (src.userData.targetNames ? Object.fromEntries(src.userData.targetNames.map((n, i) => [n, i])) : {}), rel = src.morphTargetsRelative !== false;
  if (MA.position) for (const name in dict) {
    const w = inf[name]; if (!w) continue; const k = dict[name], MP = MA.position[k], MN = MA.normal && MA.normal[k];
    for (let i = 0; i < n; i++) {
      if (rel) { pos[i * 3] += MP.getX(i) * w; pos[i * 3 + 1] += MP.getY(i) * w; pos[i * 3 + 2] += MP.getZ(i) * w; }
      else { pos[i * 3] += (MP.getX(i) - P.getX(i)) * w; pos[i * 3 + 1] += (MP.getY(i) - P.getY(i)) * w; pos[i * 3 + 2] += (MP.getZ(i) - P.getZ(i)) * w; }
      if (nor && MN && rel) { nor[i * 3] += MN.getX(i) * w; nor[i * 3 + 1] += MN.getY(i) * w; nor[i * 3 + 2] += MN.getZ(i) * w; }
    }
  }
  if (nor) for (let i = 0; i < n; i++) { const x = nor[i * 3], y = nor[i * 3 + 1], z = nor[i * 3 + 2], l = Math.hypot(x, y, z) || 1; nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  for (const k in src.attributes) if (k !== 'position' && k !== 'normal') g.setAttribute(k, src.attributes[k]);
  if (src.index) g.setIndex(src.index); for (const gr of src.groups) g.addGroup(gr.start, gr.count, gr.materialIndex);
  // se conservan vivos los morphs de la cara: parpadeo y mirada (el resto va horneado)
  if (MA.position) { const mp = [], mn = []; for (const nm of SKIN_LIVE) { const k = dict[nm]; if (k == null || !skinNZ(MA.position[k]) || SKIN_LIVE_BAD(MA.position[k])) continue; MA.position[k].name = nm; mp.push(MA.position[k]); if (MA.normal && MA.normal[k]) { MA.normal[k].name = nm; mn.push(MA.normal[k]); } }
    if (mp.length) { g.morphAttributes.position = mp; if (mn.length === mp.length) g.morphAttributes.normal = mn; g.morphTargetsRelative = rel; } }
  g.computeBoundingSphere(); return g;
}
// piel oculta bajo la ropa (atributo de zonas del cuerpo)
function skinZoneGeo(geo, mask) {
  if (!mask || !geo.index) return geo; const C = geo.userData.zc || (geo.userData.zc = {}); if (C[mask]) return C[mask];
  const z = geo.attributes._cczone; if (!z) return geo;
  const idx = geo.index.array, out = [];
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], c = idx[i + 2]; if ((z.getX(a) & mask) && (z.getX(b) & mask) && (z.getX(c) & mask)) continue; out.push(a, b, c); }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(out); g.boundingSphere = geo.boundingSphere;
  g.morphAttributes = geo.morphAttributes; g.morphTargetsRelative = geo.morphTargetsRelative;
  for (const gr of geo.groups) g.addGroup(0, out.length, gr.materialIndex);
  return C[mask] = g;
}
// ---------------------------------------------------------------------
//  materiales teñidos (color = tinte lineal × ganancia, como en el original)
// ---------------------------------------------------------------------
const SKIN_MATS = {};
function skinMat(m, hex, key) {
  const kk = m.uuid + '|' + key; if (SKIN_MATS[kk]) return SKIN_MATS[kk];
  const gain = +(m.userData && m.userData.tint && m.userData.tint.gain) || 1;
  // material físico: piel con brillo aterciopelado rojizo (imita la luz que atraviesa la piel),
  // ojos húmedos con barniz, tela con pelusa y pelo con reflejo
  const c = new THREE.MeshPhysicalMaterial();
  THREE.MeshStandardMaterial.prototype.copy.call(c, m); c.defines = { STANDARD: '', PHYSICAL: '' }; c.name = m.name; c.userData = m.userData;
  if (hex != null) { c.color.set(hex); c.color.multiplyScalar(gain); }
  c.envMapIntensity = .55;
  const n = (m.name || '') + ' ' + key;
  if (/Skin/i.test(m.name)) { c.roughness = .63; c.metalness = 0; c.specularIntensity = .45; c.sheen = .55; c.sheenRoughness = .6; c.sheenColor = new THREE.Color(0xc24a32); c.envMapIntensity = .32; skinSkinShader(c); }
  else if (/Iris|Cornea|Eye(?!brow|lash)/i.test(m.name)) { c.roughness = .15; c.clearcoat = 1; c.clearcoatRoughness = .05; c.envMapIntensity = .9; }
  else if (/Teeth/i.test(m.name)) { c.roughness = .3; c.clearcoat = .4; }
  else if (/^h_|Eyebrow|Eyelash/.test(key) || /^h/.test(key)) { c.roughness = .6; c.specularIntensity = .3; c.envMapIntensity = .25; c.sheen = .3; c.sheenRoughness = .5; c.sheenColor = c.color.clone().multiplyScalar(.8); if (/^h_/.test(key)) c.color.multiplyScalar(.82); }
  else if (/^c_/.test(key)) { const leather = /shoes|boots/.test(key), denim = /jeans/.test(key); c.roughness = leather ? .45 : .88; c.metalness = 0; if (!leather) { c.sheen = denim ? .35 : .6; c.sheenRoughness = .8; c.sheenColor = c.color.clone().lerp(new THREE.Color(0xffffff), .25); } else c.clearcoat = .3; }
  return SKIN_MATS[kk] = c;
}
// piel: luz que atraviesa (terminador rojizo y suave) y micro-variación de poros → nada de plástico
function skinSkinShader(c) {
  // rasgos de cada persona (la cara en la textura de MakeHuman está girada: u hacia la barbilla, v a los lados, centro v=.515)
  const U = c.userData.face = { fA: { value: new THREE.Vector4(0, 0, 0, 0) }, fB: { value: new THREE.Vector4(0, 0, 0, 0) }, fC: { value: new THREE.Vector4(0, 0, 0, 0) },
    beardC: { value: new THREE.Color(0x221810) }, lipC: { value: new THREE.Color(0x9a3040) }, shadC: { value: new THREE.Color(0x6a5060) } };
  c.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform vec4 fA, fB, fC; uniform vec3 beardC, lipC, shadC;\nfloat fh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nfloat fe(vec2 d) { return 1. - smoothstep(0., 1., length(d)); }\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
  {
    vec3 col = diffuseColor.rgb; float lum = dot(col, vec3(.3, .59, .11));
    // tono propio: más rojizo, más oliva o más pálido
    col *= vec3(1. + fC.x * .06, 1. + fC.y * .05, 1. - fC.x * .03 - fC.y * .05);
    float a = vUv.x, b = abs(vUv.y - .515);
    if (a > .76 && a < 1. && b < .2) {
      float n1 = fh(floor(vUv * 1500.)), n2 = fh(floor(vUv * 700.) + 3.1);
      // barba: bigote, mentón y mandíbula hasta las patillas (sin los labios)
      float top = .874 - 1.15 * b * b, lip = fe(vec2((a - .914) / .009, b / .026));
      float bm = smoothstep(top - .003, top + .006, a) * fe(vec2((a - .936) / .082, b / .145)) * (1. - lip);
      if (fB.w > .5 && fB.w < 1.5) bm *= fe(vec2((a - .925) / .07, b / .035)) * 1.4;           // perilla
      if (fB.w > 1.5) bm *= fe(vec2((a - .896) / .014, b / .045)) * 1.4;                        // bigote
      bm = clamp(bm, 0., 1.);
      vec3 bh = beardC / max(dot(beardC, vec3(.3, .59, .11)), .04); col = mix(col, col * (.42 + .38 * n1) * (bh * .2 + .8), clamp(bm * fA.x, 0., 1.));                                                 // sombra de afeitado / barba de 3 días
      col = mix(col, beardC * (.22 + .85 * n2), clamp(bm * fA.y * (.55 + .5 * n2), 0., 1.));    // barba poblada
      // labios: más color, y pintalabios a veces
      col *= mix(vec3(1.), vec3(1.05, .9, .92), lip * .8);
      col = mix(col, lipC * (.75 + .5 * lum), lip * fB.x);
      // colorete natural en las mejillas
      float ch = fe(vec2((a - .866) / .024, (b - .068) / .032));
      col *= mix(vec3(1.), vec3(1.07, .91, .9), ch * fA.z);
      // ojeras (más con la edad) y sombra de ojos
      float ue = fe(vec2((a - .851) / .0075, (b - .037) / .018));
      col *= 1. - ue * (.07 + .16 * fB.z) * vec3(.85, 1., .95);
      float es = fe(vec2((a - .831) / .0085, (b - .037) / .021));
      col = mix(col, shadC * col * 1.6, es * fB.y);
      // pecas en nariz y mejillas
      float fr = step(.9, fh(floor(vUv * 900.))) * fe(vec2((a - .862) / .03, b / .1));
      col = mix(col, col * vec3(.72, .55, .45), fr * fA.w);
      // arrugas y piel más apagada con los años
      float wr = fh(floor(vec2(vUv.x * 2600., vUv.y * 260.)));
      col *= 1. - fB.z * .1 * wr * (fe(vec2((a - .84) / .02, (b - .06) / .03)) + fe(vec2((a - .78) / .03, b / .1)) + fe(vec2((a - .885) / .02, (b - .045) / .02)));
    }
    col = mix(col, vec3(dot(col, vec3(.3, .59, .11))), fB.z * .12);
    diffuseColor.rgb = col;
  }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  { vec2 q = vUv * 1400.; float n = fract(sin(dot(floor(q), vec2(12.9898, 78.233))) * 43758.5453); roughnessFactor = clamp(roughnessFactor * (.86 + .28 * n) + fB.z * .08, .3, 1.); }')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n  reflectedLight.directDiffuse *= vec3(1.07, .965, .93); reflectedLight.indirectDiffuse += diffuseColor.rgb * reflectedLight.indirectDiffuse * vec3(.35, .06, .02);');
  };
  c.customProgramCacheKey = () => 'skinSSS2';
}
// pelo: raíces más oscuras, puntas más claras y mechones con tonos distintos
function skinHairShader(m, hmax) {
  m.userData.hu = { value: new THREE.Vector3() }; // desplazamiento de las puntas (físicas del pelo, solo Ultra)
  m.onBeforeCompile = sh => {
    sh.uniforms.hMax = { value: m.userData.hmax || .05 }; sh.uniforms.hOff = m.userData.hu;
    sh.vertexShader = 'attribute float _cchair;\nvarying float vHairD;\nuniform vec3 hOff;\nuniform float hMax;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHairD = _cchair;')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n  { float hw = clamp(_cchair / hMax, 0., 1.); transformed += hOff * hw * hw; }');
    sh.fragmentShader = 'uniform float hMax;\nvarying float vHairD;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { float hd = clamp(vHairD / hMax, 0., 1.); float st = fract(sin(floor(vUv.x * 90.) * 91.7 + floor(vUv.y * 6.) * 7.3) * 4375.85);
    diffuseColor.rgb *= mix(.8, 1.1, smoothstep(0., .5, hd)) * (.88 + .24 * st); }`);
  };
  m.customProgramCacheKey = () => 'hair';
}
const SKIN_TONES = ['#f1c7a8', '#e3b08c', '#d29b76', '#c08a64', '#a5714f', '#8a5c3e', '#6e4630'];
const SKIN_EYES = ['#4a2f19', '#3a2414', '#5a4020', '#4a6a8a', '#3d6a4a', '#6a7a6a'];
const hexOf = c => '#' + new THREE.Color(c).getHexString();
// ---------------------------------------------------------------------
//  montar un personaje
// ---------------------------------------------------------------------
function skinOutfit(L) {
  const cop = L.top === 'police', fem = !!L.sex, o = [];
  const top = { tee: 'tshirt', tank: 'tshirt', polo: 'tshirt', shirt: 'shirt', hoodie: 'hoodie', jacket: 'tshirt', suit: 'shirt', coat: 'shirt', police: 'shirt' }[L.top] || 'tshirt';
  const dress = fem && L.legs === 'skirt' && ((L.topC | 0) & 3) === 0 && SKIN.cloth.dress;
  if (dress) o.push(['dress', L.topC]); else {
    o.push([top, cop ? 0x1a2440 : L.top === 'suit' || L.top === 'coat' ? 0xe8e8e8 : L.topC]);
    const leg = L.legs === 'shorts' ? 'shorts' : L.legs === 'skirt' ? 'skirt' : 'jeans'; o.push([leg, cop ? 0x141b2e : L.legC]);
  }
  if (L.top === 'jacket' || L.top === 'suit' || cop) o.push(['jacket', cop ? 0x101830 : L.top === 'suit' ? L.topC : L.top2]);
  else if (L.top === 'coat' && !dress) o.push(['trenchcoat', L.topC]);
  o.push([L.shoe === 'boot' || cop ? 'boots' : 'shoes', cop ? 0x111111 : L.shoeC]);
  return o.filter(([id]) => SKIN.cloth[id]);
}
function skinHair(L) {
  const h = { short: 'short02', buzz: 'short04', side: 'short02', mohawk: 'short04', long: 'long01', pony: 'ponytail01', bun: 'ponytail01', bob: 'bob02', curly: 'afro01', afro: 'afro01', bald: null }[L.hair];
  return h === undefined ? (L.sex ? 'long01' : 'short02') : h;
}
let SKIN_PALM = 1; // signo de la normal de la palma (calibrado visualmente)
const _bone = (root, n) => { let f = null; root.traverse(o => { if (!f && o.isBone && o.name === n) f = o; }); return f; };
// tono de piel continuo a partir del color elegido (no solo 7 tonos), con matiz propio de cada persona
const _lum = c => { const k = new THREE.Color(c); return k.r * .3 + k.g * .59 + k.b * .11; };
function skinFaceParams(L, PR) {
  const seed = (L.fseed = L.fseed ?? ((hash2((L.skin | 0) ^ (L.hairC | 0), (L.topC | 0) + (L.preset | 0) * 7) * 1e6) | 0)), R = mulberry(seed), r = (a, b) => a + R() * (b - a);
  const ls = SKINS.map(_lum), l = _lum(L.skin); let t = 0;
  for (let i = 0; i < ls.length - 1; i++) { const a = ls[i], b = ls[i + 1]; if (l <= a && l >= b) { t = i + (a - l) / (a - b); break; } if (l < b) t = i + 1; }
  const i0 = Math.min(5, t | 0), f = t - i0, c = new THREE.Color(SKIN_TONES[i0]).lerp(new THREE.Color(SKIN_TONES[i0 + 1]), f);
  c.multiplyScalar(r(.95, 1.05)); const q = 24, qh = x => Math.round(x * q) / q; c.setRGB(qh(c.r), qh(c.g), qh(c.b));
  const age = PR.v.age, fem = !!L.sex, light = t < 2.2, br = L.beard || 'none';
  const shave = fem ? 0 : br === 'stubble' ? r(.6, .85) : br === 'full' ? .6 : br === 'goatee' || br === 'stache' ? .3 : r(.12, .35) * (_lum(L.hairC) < .25 ? 1 : .45);
  return { tone: '#' + c.getHexString(), t,
    fA: [shave, fem ? 0 : br === 'full' ? r(.75, .95) : br === 'goatee' || br === 'stache' ? r(.7, .9) : 0, fem ? r(.45, .9) : r(.15, .45), light && R() < .2 ? r(.4, .9) : 0],
    fB: [fem && R() < .4 ? r(.3, .6) : 0, fem && R() < .3 ? r(.15, .35) : 0, cl((age - .1) / .8, 0, 1), br === 'goatee' ? 1 : br === 'stache' ? 2 : 0],
    fC: [r(-1, 1), r(-1, 1), 0, 0],
    beardC: new THREE.Color(L.hairC).multiplyScalar(_lum(L.hairC) > .45 ? .5 : .75), lipC: new THREE.Color([0x9a2030, 0xb0405a, 0x8a4a48, 0xc05060, 0x6a2030][(R() * 5) | 0]), shadC: new THREE.Color([0x6a5060, 0x5a4a40, 0x6a6a7a, 0x7a5040][(R() * 4) | 0]) };
}
function skinFaceMat(base, FP) {
  const m = base.clone(); m.userData = {}; skinSkinShader(m); const U = m.userData.face;
  U.fA.value.set(...FP.fA); U.fB.value.set(...FP.fB); U.fC.value.set(...FP.fC); U.beardC.value.copy(FP.beardC); U.lipC.value.copy(FP.lipC); U.shadC.value.copy(FP.shadC);
  return m;
}
function attachSkin(H, L) {
  if (!SKIN.ok) return false;
  const fem = L.sex ? 1 : 0, list = SKIN.presets.filter(p => p.sex === fem);
  if (L.preset == null || !list[L.preset]) { const hh = hash2((L.topC | 0) + (L.legC | 0) * 3, (L.skin | 0) + (L.hairC | 0));
    if (L.age != null) { const near = list.map((p, i) => [Math.abs(p.v.age - L.age), i]).sort((x, y) => x[0] - y[0]).slice(0, 3); L.preset = near[(hh * 3) | 0][1]; }
    else L.preset = (hh * list.length) | 0; }
  const PR = list[L.preset % list.length];
  // --- clonar el cuerpo y hornear su complexión ---
  const root = THREE.SkeletonUtils.clone(SKIN.base.scene), fix = new THREE.Group(); fix.add(root);
  const outfit = skinOutfit(L), cat = SKIN.catalog; let mask = 0;
  for (const [id] of outfit) { const it = cat.items.find(i => i.id === id); for (const z of (it && it.hidesBodyZones) || []) mask |= cat.bodyZones[z] || 0; }
  const FP = skinFaceParams(L, PR), toneHex = FP.tone, hairHex = hexOf(L.hairC), eyeHex = L.eye ? hexOf(L.eye) : SKIN_EYES[(hash2(L.skin | 0, L.topC | 0) * (FP.t > 2.3 ? 3 : SKIN_EYES.length)) | 0];
  let body = null; const skinned = [];
  root.traverse(o => {
    if (!o.isSkinnedMesh) return; skinned.push(o);
    const key = o.name; PR.geo[key] = PR.geo[key] || skinBake(o.geometry, PR.inf, o.morphTargetDictionary);
    o.geometry = o.name === 'Body' ? skinZoneGeo(PR.geo[key], mask) : PR.geo[key];
    o.morphTargetInfluences = undefined; o.morphTargetDictionary = undefined; o.updateMorphTargets();
    const tint = m => /Skin/.test(m.name) ? skinFaceMat(skinMat(m, toneHex, 'sk' + toneHex), FP) : /Eyebrow|Eyelash/.test(m.name) ? skinMat(m, hairHex, 'h' + hairHex) : /Iris/.test(m.name) ? skinMat(m, eyeHex, 'e' + eyeHex) : skinMat(m, null, 'n');
    o.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material);
    o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
    if (o.name === 'Body') body = o;
  });
  if (!body) return false;
  // cada malla con su propia copia de las matrices inversas (se van a reajustar)
  for (const o of skinned) o.skeleton = new THREE.Skeleton(o.skeleton.bones, o.skeleton.boneInverses.map(m => m.clone()));
  for (const o of skinned) o.bind(o.skeleton, o.bindMatrix);
  // --- prendas y pelo, atados al mismo esqueleto ---
  const add = (tpl, key, hex) => {
    PR.geo[key] = PR.geo[key] || skinBake(tpl.geometry, PR.inf, tpl.morphTargetDictionary);
    const m = new THREE.SkinnedMesh(PR.geo[key], skinMat(tpl.material, hex, key + hex));
    m.name = key; m.position.copy(tpl.position); m.quaternion.copy(tpl.quaternion); m.scale.copy(tpl.scale);
    body.parent.add(m); m.bind(new THREE.Skeleton(body.skeleton.bones, tpl.skeleton.boneInverses.map(x => x.clone())), tpl.bindMatrix);
    m.castShadow = true; m.frustumCulled = false; skinned.push(m); return m;
  };
  for (const [id, col] of outfit) add(SKIN.cloth[id], 'c_' + id, hexOf(col));
  const hid = skinHair(L); let hairMesh = null; if (hid && SKIN.hair[hid]) hairMesh = add(SKIN.hair[hid], 'h_' + hid, hairHex);
  if (hairMesh) { const hm = hairMesh.material; if (!hm.userData.fixed) { hm.side = THREE.DoubleSide; hm.alphaTest = .22; hm.alphaToCoverage = true; hm.transparent = false; hm.depthWrite = true; hm.userData.fixed = 1; const a = hairMesh.geometry.attributes._cchair; if (a) { let mx = 0; for (let i = 0; i < a.count; i++) mx = Math.max(mx, a.getX(i)); hm.userData.hmax = Math.max(.01, mx); skinHairShader(hm); } } }
  // --- esqueleto ajustado a la complexión (sidecar de articulaciones) ---
  skinFitSkeleton(root, skinned, PR);
  // --- calibración: orientación, pose de reposo procedural y escala ---
  fix.updateMatrixWorld(true);
  const B = {}; for (const [, m, c] of SKIN_MAP) { B[m] = B[m] || _bone(root, m); if (c) B[c] = B[c] || _bone(root, c); }
  for (const n of ['ball_l', 'ball_r']) B[n] = B[n] || _bone(root, n);
  const wp = (o, v = new THREE.Vector3()) => o.getWorldPosition(v);
  const lr = wp(B.thigh_l).sub(wp(B.thigh_r)); fix.rotation.y = Math.atan2(lr.z, lr.x); fix.updateMatrixWorld(true);
  const q = new THREE.Quaternion(), pq = new THREE.Quaternion(), wq = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3();
  for (const [, m, c, dir] of SKIN_MAP) { const bone = B[m], ch = c && B[c]; if (!bone || !ch || !dir) continue; fix.updateMatrixWorld(true);
    wp(bone, a); wp(ch, b); b.sub(a).normalize(); t.set(...dir).normalize(); q.setFromUnitVectors(b, t); bone.getWorldQuaternion(wq); wq.premultiply(q); bone.parent.getWorldQuaternion(pq); bone.quaternion.copy(pq.invert().multiply(wq)); }
  // dedos algo cerrados (mano relajada)
  fix.updateMatrixWorld(true);
  let ground = Infinity; for (const n of ['ball_l', 'ball_r', 'foot_l', 'foot_r']) if (B[n]) ground = Math.min(ground, wp(B[n]).y);
  const s = .94 / Math.max(.2, wp(B.pelvis).y - ground + .045); fix.scale.setScalar(s); fix.updateMatrixWorld(true);
  const hp = wp(B.pelvis); fix.position.set(-hp.x, .94 - hp.y, -hp.z); fix.updateMatrixWorld(true);
  // el esqueleto de animación adopta las medidas exactas del modelo (las armas quedan en su mano real)
  { const P = n => wp(B[n] || _bone(root, n)), set = (pk, c, p) => { const g = H.b[pk]; if (g && (B[c] || _bone(root, c)) && (B[p] || _bone(root, p))) g.position.copy(P(c).sub(P(p))); };
    H.b.hips.position.copy(P('pelvis'));
    set('spine', 'spine_01', 'pelvis'); set('chest', 'spine_03', 'spine_01'); set('neck', 'neck_01', 'spine_03'); set('head', 'head', 'neck_01');
    for (const [s2, k] of [['L', 'l'], ['R', 'r']]) { set('sh' + s2, 'upperarm_' + k, 'spine_03'); set('el' + s2, 'lowerarm_' + k, 'upperarm_' + k); set('h' + s2, 'hand_' + k, 'lowerarm_' + k);
      set('th' + s2, 'thigh_' + k, 'pelvis'); set('kn' + s2, 'calf_' + k, 'thigh_' + k); set('ft' + s2, 'foot_' + k, 'calf_' + k); }
    // empuñadura en el centro de la palma real
    const hl = P('middle_01_r').sub(P('hand_r')).length(); if (H.grip) H.grip.position.set(0, -hl * .8, .012); if (H.lgrip) H.lgrip.position.set(0, -hl * .8, .012); }
  // dedos: eje de flexión de cada falange (hacia la palma) en su marco local
  const fingers = { l: [], r: [] };
  const palm = {}; for (const k of ['l', 'r']) { const h = wp(_bone(root, 'hand_' + k)), ix = wp(_bone(root, 'index_01_' + k)).sub(h), pk = wp(_bone(root, 'pinky_01_' + k)).sub(h), md = wp(_bone(root, 'middle_02_' + k)).sub(wp(_bone(root, 'middle_01_' + k))).normalize();
    const n = (k === 'r' ? ix.clone().cross(pk) : pk.clone().cross(ix)).normalize().multiplyScalar(SKIN_PALM); palm[k] = { axis: md.clone().cross(n).normalize(), md }; }
  root.traverse(o => { if (!o.isBone) return; const m = /^(thumb|index|middle|ring|pinky)_0([123])_([lr])$/.exec(o.name); if (!m) return;
    const side = m[3], thumb = m[1] === 'thumb', wa = palm[side].axis.clone();
    if (thumb) wa.copy(palm[side].md).multiplyScalar(-1);
    const la = wa.applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()).invert());
    fingers[side].push({ b: o, rest: o.quaternion.clone(), axis: la, k: thumb ? .55 : m[2] === '1' ? 1 : 1.15 }); });
  // offsets de rotación respecto a la pose de reposo procedural (identidad)
  const off = {}; for (const [, m] of SKIN_MAP) if (B[m]) off[m] = B[m].getWorldQuaternion(new THREE.Quaternion());
  H.body.add(fix);
  const order = []; for (const [p, m] of SKIN_MAP) if (B[m] && H.b[p] && !order.find(e => e.M === B[m])) order.push({ P: H.b[p], M: B[m], off: off[m], hips: m === 'pelvis' });
  for (const mm of H.meshes) mm.visible = false; if (H.faceMesh) H.faceMesh.visible = false;
  H.skinHead = []; root.traverse(o => { if (o.isSkinnedMesh && /Eye|Teeth|Tongue|Eyebrow|Eyelash|^h_/.test(o.name)) { H.skinHead.push(o); o.userData.hv = true; } });
  // recorte por frustum con una esfera holgada (la pose cambia) y lista para LOD/sombras
  for (const o of skinned) { o.frustumCulled = true; const g = o.geometry; if (!g.userData.bsBig) { if (!g.boundingSphere) g.computeBoundingSphere(); g.boundingSphere = g.boundingSphere.clone(); g.boundingSphere.radius *= 1.7; g.userData.bsBig = 1; } }
  H.skinMeshes = skinned;
  H.face = skinned.filter(o => o.morphTargetDictionary && o.morphTargetInfluences && o.morphTargetInfluences.length).map(m => ({ m, d: m.morphTargetDictionary }));
  H.skin = { root: fix, order, kind: fem ? 'woman' : 'man', fingers, curl: { l: -1, r: -1 } };
  return true;
}
// ajuste del esqueleto a los morphs (misma idea que applySkeleton del proyecto original)
function skinFitSkeleton(root, meshes, PR) {
  const J = SKIN.joints; if (!J || !J.morphs) return;
  const bones = meshes[0].skeleton.bones, delta = bones.map(() => new THREE.Vector3());
  for (const name in PR.inf) { const w = PR.inf[name], offs = w && J.morphs[name]; if (!offs) continue; bones.forEach((b, i) => { const d = offs[b.name]; if (d) { delta[i].x += w * d[0]; delta[i].y += w * d[1]; delta[i].z += w * d[2]; } }); }
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const world = bones.map(b => new THREE.Matrix4().multiplyMatrices(rootInv, b.matrixWorld)), worldInv = world.map(m => m.clone().invert());
  const toParent = bones.map(b => { if (!b.parent) return new THREE.Matrix4(); const r = new THREE.Matrix4().multiplyMatrices(rootInv, b.parent.matrixWorld); r.setPosition(0, 0, 0); return r.invert(); });
  const idx = new Map(bones.map((b, i) => [b, i])), tmp = new THREE.Vector3();
  bones.forEach((b, i) => { const pi = idx.get(b.parent); tmp.copy(delta[i]); if (pi !== undefined) tmp.sub(delta[pi]); tmp.applyMatrix4(toParent[i]); b.position.add(tmp); });
  root.updateMatrixWorld(true);
  const m = new THREE.Matrix4(), tr = new THREE.Matrix4();
  for (const mesh of meshes) { const sk = mesh.skeleton, inv0 = sk.boneInverses.map(x => x.clone());
    sk.bones.forEach((b, j) => { const i = idx.get(b); if (i === undefined) return; const d = delta[i]; tr.makeTranslation(-d.x, -d.y, -d.z); m.copy(worldInv[i]).multiply(tr).multiply(world[i]).multiply(inv0[j]); sk.boneInverses[j].copy(m); }); }
}
// transferencia de pose: esqueleto procedural → esqueleto real (cada fotograma)
const _sq1 = new THREE.Quaternion(), _sq2 = new THREE.Quaternion(), _sv = new THREE.Vector3();
function skinSync(H) {
  const S = H.skin; if (!S) return;
  // LOD: sombras solo cerca; lejos se anima uno de cada tres fotogramas
  const d = H.root.parent ? cam.position.distanceTo(H.root.getWorldPosition(_sv)) : 0, sh = d < (CFG.quality >= 2 ? 40 : CFG.cb ? 12 : 22);
  if (H.skinMeshes && H.shOn !== sh) { H.shOn = sh; for (const o of H.skinMeshes) o.castShadow = sh; }
  if (d > 70) { H.lodK = ((H.lodK || 0) + 1) % 3; if (H.lodK) return; }
  H.root.updateMatrixWorld(true);
  for (const e of S.order) {
    e.P.getWorldQuaternion(_sq1).multiply(e.off);
    e.M.parent.getWorldQuaternion(_sq2);
    e.M.quaternion.copy(_sq2.invert().multiply(_sq1));
    if (e.hips) { e.P.getWorldPosition(_sv); e.M.parent.worldToLocal(_sv); e.M.position.copy(_sv); }
    e.M.updateMatrixWorld(true);
  }
  // cierre de los dedos: puño al empuñar o golpear, mano izquierda en el guardamanos, relajada si no
  const st = H.st || {}, gun = st.wclass === 1 || st.wclass === 2, hold = !!H.held;
  const cr = hold || st.punch > 0 || (st.wclass === 0 && st.aim) ? (gun ? 1.05 : 1.3) : .28;
  const cl2 = (st.wclass === 2 || (H.held && H.held.userData.fore)) && st.mode !== 'seat' ? .95 : st.punch > 0 || (st.wclass === 0 && st.aim) ? 1.3 : st.wheel ? 1 : .28;
  for (const [side, c] of [['r', st.wheel && !hold ? 1 : cr], ['l', cl2]]) {
    if (Math.abs(S.curl[side] - c) < .01) continue; S.curl[side] = c;
    for (const f of S.fingers[side]) { _sq1.setFromAxisAngle(f.axis, c * f.k * .55); f.b.quaternion.copy(f.rest).multiply(_sq1); }
  }
}
// los personajes 3D han llegado tarde (red lenta): se cambian en caliente el jugador y la gente de la calle
function skinsArrived() {
  try { if (player && player.H) rebuildPlayerLook(); } catch (e) { console.warn('skins jugador', e); }
  for (const n of PEDS) {
    if (n.dead || n.rag || !n.H || !n.H.root.parent) continue;
    try {
      const H0 = n.H, par = H0.root.parent, H = makeHuman(H0.look);
      par.add(H.root); H.root.position.copy(H0.root.position); H.root.rotation.copy(H0.root.rotation);
      if (n.wid) H.setWeapon(n.wid);
      n.H = H; disposeHuman(H0);
    } catch (e) { console.warn('skins npc', e); }
  }
}
