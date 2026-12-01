// =====================================================================
//  skins.js — personajes 3D reales (modelos con esqueleto Mixamo).
//  Se cargan de internet (repositorio de ejemplos de three.js) y se
//  animan con el MISMO sistema procedural del juego: cada fotograma la
//  pose del esqueleto interno (andar, correr, conducir, apuntar, morir…)
//  se transfiere hueso a hueso al esqueleto del modelo real.
//  Si no hay conexión, el juego usa los personajes procedurales.
// =====================================================================
const SKIN = { ok: false, models: {} };
const SKIN_SRC = { man: 'readyplayer.me.glb', woman: 'Michelle.glb' };
const SKIN_BASES = ['https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/', 'https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/models/gltf/'];
// hueso procedural → hueso Mixamo (y hueso hijo que marca su dirección)
const SKIN_MAP = [
  ['hips', 'Hips', 'Spine', [0, 1, 0]], ['spine', 'Spine', 'Spine1', [0, 1, 0]], ['spine', 'Spine1', 'Spine2', [0, 1, 0]], ['chest', 'Spine2', 'Neck', [0, 1, 0]],
  ['neck', 'Neck', 'Head', [0, 1, 0]], ['head', 'Head', 'HeadTop_End', [0, 1, 0]],
  ['shL', 'LeftArm', 'LeftForeArm', [0, -1, 0]], ['elL', 'LeftForeArm', 'LeftHand', [0, -1, 0]], ['hL', 'LeftHand', 'LeftHandMiddle1', [0, -1, 0]],
  ['shR', 'RightArm', 'RightForeArm', [0, -1, 0]], ['elR', 'RightForeArm', 'RightHand', [0, -1, 0]], ['hR', 'RightHand', 'RightHandMiddle1', [0, -1, 0]],
  ['thL', 'LeftUpLeg', 'LeftLeg', [0, -1, 0]], ['knL', 'LeftLeg', 'LeftFoot', [0, -1, 0]], ['ftL', 'LeftFoot', 'LeftToeBase', [0, -.55, 1]],
  ['thR', 'RightUpLeg', 'RightLeg', [0, -1, 0]], ['knR', 'RightLeg', 'RightFoot', [0, -1, 0]], ['ftR', 'RightFoot', 'RightToeBase', [0, -.55, 1]],
];
const skinBone = (root, n) => { let f = null; root.traverse(o => { if (!f && o.isBone && (o.name === n || o.name.replace(/^mixamorig:?/, '') === n)) f = o; }); return f; };
function loadSkins() {
  if (!THREE.GLTFLoader || !THREE.SkeletonUtils) return Promise.resolve(false);
  const ld = new THREE.GLTFLoader();
  const one = k => new Promise(res => { let i = 0; const next = () => { if (i >= SKIN_BASES.length) return res(null); ld.load(SKIN_BASES[i++] + SKIN_SRC[k], g => res(g), undefined, () => next()); }; next(); });
  return Promise.all(Object.keys(SKIN_SRC).map(k => one(k).then(g => { if (g) try { SKIN.models[k] = prepSkin(k, g); } catch (e) { console.warn('skin', k, e); } })))
    .then(() => (SKIN.ok = !!(SKIN.models.man && SKIN.models.woman)));
}
// calibración: orienta el modelo hacia +z, pone sus extremidades en la pose de
// reposo del esqueleto procedural (brazos y piernas hacia abajo) y lo escala
function prepSkin(k, gltf) {
  const fix = new THREE.Group(), sc = gltf.scene; fix.add(sc);
  sc.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; if (o.material) { o.material.envMapIntensity = .7; if (o.material.metalness > .5) o.material.metalness = .2; } } });
  // la cabeza/sombrero de vaquero del avatar no pega en Madrid
  sc.traverse(o => { if (/Headwear/i.test(o.name)) o.visible = false; });
  fix.updateMatrixWorld(true);
  const B = {}; for (const [, m, c] of SKIN_MAP) { B[m] = skinBone(sc, m); B[c] = B[c] || skinBone(sc, c); }
  if (!B.Hips || !B.LeftUpLeg || !B.RightUpLeg) throw new Error('esqueleto no compatible');
  const wp = (o, v = new THREE.Vector3()) => o.getWorldPosition(v);
  // mirar hacia +z (izquierda del personaje = +x)
  const lr = wp(B.LeftUpLeg).sub(wp(B.RightUpLeg)); fix.rotation.y = Math.atan2(lr.z, lr.x); fix.updateMatrixWorld(true);
  // alinear cada hueso con la dirección de reposo procedural
  const q = new THREE.Quaternion(), pq = new THREE.Quaternion(), wq = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3();
  for (const [, m, c, dir] of SKIN_MAP) {
    const bone = B[m], ch = B[c]; if (!bone || !ch) continue;
    fix.updateMatrixWorld(true);
    wp(bone, a); wp(ch, b); b.sub(a).normalize(); t.set(...dir).normalize();
    q.setFromUnitVectors(b, t); bone.getWorldQuaternion(wq); wq.premultiply(q);
    bone.parent.getWorldQuaternion(pq); bone.quaternion.copy(pq.invert().multiply(wq));
  }
  fix.updateMatrixWorld(true);
  // escala: altura de cadera = 0,94 m (la del esqueleto procedural)
  let ground = Infinity; for (const n of ['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot']) { const bn = skinBone(sc, n); if (bn) ground = Math.min(ground, wp(bn).y); }
  const hipY = wp(B.Hips).y, s = .94 / Math.max(.2, hipY - ground + .06);
  fix.scale.setScalar(s); fix.updateMatrixWorld(true);
  // desplazamiento para que la cadera quede en (0, .94, 0)
  const hp = wp(B.Hips); fix.position.set(-hp.x, .94 - hp.y, -hp.z); fix.updateMatrixWorld(true);
  // offsets de rotación (pose de reposo procedural = identidad)
  const off = {}; for (const [, m] of SKIN_MAP) if (B[m]) off[m] = B[m].getWorldQuaternion(new THREE.Quaternion());
  // cabeza del modelo (para colocar el pelo/gorras del juego encima)
  let head = null; sc.traverse(o => { if (o.isMesh && /Wolf3D_Head/.test(o.name)) head = o; });
  let hm = null;
  if (head) { const bb = new THREE.Box3().setFromObject(head), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()); hm = { c, h: sz.y, w: sz.x }; }
  return { k, tpl: fix, off, head: hm };
}
// materiales por variante (tinte de ropa y de piel), compartidos entre clones
const SKIN_MATS = {};
function skinTint(mat, col, key) {
  const kk = mat.uuid + '|' + key; if (SKIN_MATS[kk]) return SKIN_MATS[kk];
  const m = mat.clone(); m.color.copy(col); return SKIN_MATS[kk] = m;
}
const _skc = new THREE.Color(), SKIN_BASE_TONE = new THREE.Color(0xf0c8a8);
function attachSkin(H, L) {
  const cop = L.top === 'police', kind = L.sex && !cop ? 'woman' : 'man', M = SKIN.models[kind]; if (!M) return false;
  const root = THREE.SkeletonUtils.clone(M.tpl); H.body.add(root);
  const bones = {}; root.traverse(o => { if (o.isBone) bones[o.name.replace(/^mixamorig:?/, '')] = o; });
  const order = []; for (const [p, m] of SKIN_MAP) if (bones[m] && H.b[p]) order.push({ P: H.b[p], M: bones[m], off: M.off[m], hips: m === 'Hips' });
  // variación: color de ropa y tono de piel
  const tone = new THREE.Color(L.skin); const r = (c, b) => cl(c / b, .25, 1.08);
  const skinCol = new THREE.Color(r(tone.r, SKIN_BASE_TONE.r), r(tone.g, SKIN_BASE_TONE.g), r(tone.b, SKIN_BASE_TONE.b));
  const light = c => { _skc.set(c); const l = _skc.r * .3 + _skc.g * .55 + _skc.b * .15; return _skc.clone().lerp(new THREE.Color(l, l, l), .35).lerp(new THREE.Color(1, 1, 1), cop ? .08 : .3); };
  H.skinHead = [];
  root.traverse(o => {
    if (!o.isMesh) return; o.frustumCulled = false;
    const n = o.name + ' ' + (o.material && o.material.name || '');
    if (kind === 'man') {
      if (/Skin|Body/i.test(n)) o.material = skinTint(o.material, skinCol, 'sk' + L.skin);
      else if (/Outfit_Top/i.test(n)) o.material = skinTint(o.material, light(L.topC), 'top' + L.topC);
      else if (/Outfit_Bottom/i.test(n)) o.material = skinTint(o.material, light(L.legC), 'leg' + L.legC);
      else if (/Footwear/i.test(n)) o.material = skinTint(o.material, light(L.shoeC), 'sh' + L.shoeC);
      else if (/Beard/i.test(n)) { o.visible = L.beard !== 'none'; if (o.visible) o.material = skinTint(o.material, light(L.hairC), 'hb' + L.hairC); }
      else if (/^Mesh/i.test(o.name) || /hair/i.test(n)) o.material = skinTint(o.material, light(L.hairC), 'h' + L.hairC);
      if (/Head|Eye|Teeth|Beard|Headwear|^Mesh/i.test(o.name)) H.skinHead.push(o);
    } else if (kind === 'woman') {
      const v = .82 + hash2(L.topC & 255, L.legC & 255) * .3; o.material = skinTint(o.material, new THREE.Color(v, v * (.94 + (L.topC & 7) * .015), v * (.9 + (L.legC & 7) * .02)), 'w' + v.toFixed(2));
      H.skinHead.push(o);
    }
  });
  for (const o of H.skinHead) o.userData.hv = o.visible;
  for (const m of H.meshes) m.visible = false; if (H.faceMesh) H.faceMesh.visible = false;
  H.skin = { root, order, kind };
  return true;
}
// transferencia de pose: esqueleto procedural → esqueleto real
const _sq1 = new THREE.Quaternion(), _sq2 = new THREE.Quaternion(), _sv = new THREE.Vector3();
function skinSync(H) {
  const S = H.skin; if (!S) return;
  H.root.updateMatrixWorld(true);
  for (const e of S.order) {
    e.P.getWorldQuaternion(_sq1).multiply(e.off);
    e.M.parent.getWorldQuaternion(_sq2);
    e.M.quaternion.copy(_sq2.invert().multiply(_sq1));
    if (e.hips) { e.P.getWorldPosition(_sv); e.M.parent.worldToLocal(_sv); e.M.position.copy(_sv); }
    e.M.updateMatrixWorld(true);
  }
}
