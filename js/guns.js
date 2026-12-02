// =====================================================================
//  guns.js — modelos de armas detallados con materiales PBR
//  (pavonado, polímero, madera con veta, acero pulido, cristal de mira).
//  Origen = empuñadura, cañón hacia +z, arriba +y (igual que weapons.js).
// =====================================================================
const GUNMAT = (() => {
  const wood = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#7a4a26'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${40 + ri(40)},${20 + ri(20)},10,${rnd(.15, .45)})`; g.lineWidth = rnd(.5, 2); g.beginPath(); const y = rnd(0, h); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .05 + i) * rnd(1, 4)); g.stroke(); } }, [1, 1]);
  const grain = canvasTex(64, 64, (g, w, h) => noiseFill(g, w, h, '#808080', .25, 1800, 1), [4, 4], false);
  return {
    metal: new THREE.MeshStandardMaterial({ color: 0x24262a, metalness: .85, roughness: .38, roughnessMap: grain }),
    poly: new THREE.MeshStandardMaterial({ color: 0x18191b, metalness: .05, roughness: .7, roughnessMap: grain }),
    wood: new THREE.MeshStandardMaterial({ color: 0xffffff, map: wood, metalness: 0, roughness: .5 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xb8bcc2, metalness: 1, roughness: .22 }),
    olive: new THREE.MeshStandardMaterial({ color: 0x4a4f36, metalness: .1, roughness: .7, roughnessMap: grain }),
    tan: new THREE.MeshStandardMaterial({ color: 0x8a7a5a, metalness: .1, roughness: .65 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1a3a5a, metalness: .9, roughness: .05, emissive: 0x061020 }),
    red: new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff2010, emissiveIntensity: 2 }),
  };
})();
const GUNS = {};
function gunParts(id) {
  const K = {}, k = n => K[n] || (K[n] = new GB());
  const box = (m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => k(m).add(GEO.box, null, x, y, z, rx, ry, rz, w, h, d);
  const cyl = (m, x, y, z, r, len, rx = PI / 2, ry = 0, rz = 0) => k(m).add(GEO.cyl, null, x, y, z, rx, ry, rz, r, len, r);
  const cone = (m, x, y, z, r1, r2, len) => k(m).add(new THREE.CylinderGeometry(r2, r1, len, 16), null, x, y, z, PI / 2, 0, 0);
  const rail = (m, y, z0, z1, w = .022) => { box(m, 0, y, (z0 + z1) / 2, w, .006, z1 - z0); for (let z = z0 + .006; z < z1; z += .01) box(m, 0, y + .005, z, w + .002, .004, .005); };
  const guard = (m, z, y, len = .045) => { box(m, 0, y - .004, z, .006, .004, len); box(m, 0, y + .006, z + len / 2 - .002, .006, .022, .004); };
  const trig = (z, y) => box('steel', 0, y, z, .004, .016, .004, .25);
  // perfil curvo (puntos z,y) extruido en x
  const prof = (m, pts, t, x = 0) => { const key = 'P' + m + JSON.stringify(pts) + t; const geo = GUNS[key] || (GUNS[key] = (() => { const sh = new THREE.Shape(); pts.forEach(([z, y], i) => i ? sh.lineTo(z, y) : sh.moveTo(z, y)); const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: true, bevelThickness: .0015, bevelSize: .0015, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -t / 2); g.rotateY(-PI / 2); return g; })()); k(m).add(geo, null, x, 0, 0); };
  const ud = { muzzle: new THREE.Vector3(0, .05, .2), fore: null };
  switch (id) {
    case 'pistol': // estilo Glock
      box('metal', 0, .05, .055, .028, .03, .19); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) box('poly', s * .0142, .05, -.03 + i * .006, .002, .022, .0025);
      box('poly', 0, .026, .06, .026, .02, .17); box('poly', 0, .013, .118, .022, .008, .055); cyl('steel', 0, .055, .148, .0055, .008);
      box('poly', 0, -.035, -.012, .028, .105, .046, -.28); for (let i = 0; i < 5; i++) box('poly', 0, -.01 - i * .018, .008 - i * .005, .029, .003, .002, -.28);
      box('poly', 0, -.087, -.03, .03, .01, .05, -.28); guard('poly', .045, .008); trig(.042, .01);
      box('poly', 0, .068, .138, .004, .007, .007); box('poly', 0, .068, -.028, .022, .007, .007); box('steel', 0, .072, .138, .002, .002, .002);
      ud.muzzle.set(0, .052, .152); break;
    case 'deagle':
      box('steel', 0, .058, .07, .034, .04, .26); box('steel', 0, .082, .07, .012, .008, .24); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) box('metal', s * .0172, .058, -.04 + i * .007, .002, .03, .003);
      box('steel', 0, .028, .07, .03, .024, .22); cyl('metal', 0, .055, .2, .009, .01);
      box('poly', 0, -.038, -.012, .033, .115, .052, -.22); box('wood', 0, -.035, -.012, .035, .095, .044, -.22);
      guard('steel', .045, .01); trig(.045, .012); box('metal', 0, .09, .19, .004, .008, .01); box('metal', 0, .088, -.045, .02, .008, .008);
      ud.muzzle.set(0, .058, .205); break;
    case 'revolver':
      cyl('steel', 0, .05, .13, .008, .16); box('steel', 0, .06, .13, .006, .006, .16); box('steel', 0, .036, .09, .008, .01, .1);
      k('steel').add(new THREE.CylinderGeometry(.021, .021, .042, 6), null, 0, .044, .028, PI / 2, 0, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cyl('metal', Math.cos(a) * .013, .044 + Math.sin(a) * .013, .028, .0045, .044); }
      box('steel', 0, .05, -.005, .02, .045, .03); box('steel', 0, .072, -.012, .006, .012, .014, -.5);
      box('wood', 0, -.03, -.03, .028, .1, .042, -.4); box('steel', 0, -.078, -.052, .03, .008, .046, -.4); guard('steel', .02, .01, .04); trig(.02, .012);
      ud.muzzle.set(0, .05, .212); break;
    case 'smg': // Uzi
      box('metal', 0, .045, .06, .046, .055, .26); box('metal', 0, .075, .06, .02, .008, .22); cyl('steel', 0, .045, .205, .011, .035); cyl('metal', 0, .045, .192, .017, .012);
      box('poly', 0, -.03, .02, .034, .12, .042); box('metal', 0, -.1, .02, .032, .03, .034); guard('metal', .055, .006, .05); trig(.055, .008);
      for (const s of [-1, 1]) { cyl('steel', s * .02, .03, -.12, .004, .18); } box('steel', 0, .03, -.21, .048, .03, .006);
      box('metal', 0, .088, .14, .006, .012, .008); box('metal', 0, .088, -.03, .012, .012, .008);
      ud.muzzle.set(0, .045, .225); ud.fore = new THREE.Vector3(0, -.04, .12); break;
    case 'mp5':
      box('metal', 0, .045, .07, .042, .05, .3); cyl('metal', 0, .055, .08, .02, .28); box('poly', 0, .028, .2, .044, .045, .12); box('poly', 0, .008, .2, .038, .02, .11);
      cyl('steel', 0, .05, .29, .009, .06); for (let i = 0; i < 3; i++) cyl('steel', 0, .05, .3 + i * .006, .012, .003);
      box('metal', 0, -.04, .11, .03, .1, .036, .25); box('metal', 0, -.085, .125, .03, .04, .034, .45);
      box('poly', 0, -.035, -.025, .032, .09, .042, -.3); guard('metal', .03, .01); trig(.03, .012);
      cyl('metal', 0, .09, .26, .006, .012, 0); box('metal', 0, .082, .26, .004, .02, .012); cyl('metal', 0, .088, -.04, .012, .01, 0, 0, PI / 2);
      box('poly', 0, .03, -.17, .03, .06, .18); box('poly', 0, .0, -.27, .035, .11, .025);
      ud.muzzle.set(0, .05, .33); ud.fore = new THREE.Vector3(0, .01, .2); break;
    case 'ak': case 'akg':
      box('metal', 0, .04, .09, .044, .065, .3); cyl('metal', 0, .075, .1, .021, .26); box('metal', 0, .055, .1, .042, .03, .26);
      box('wood', 0, .028, .32, .052, .05, .2); box('wood', 0, .072, .3, .04, .026, .14); cyl('metal', 0, .08, .4, .009, .12);
      cyl('steel', 0, .05, .48, .0095, .38); box('metal', 0, .08, .5, .016, .03, .016); box('metal', 0, .1, .5, .003, .02, .003); cyl('metal', 0, .05, .66, .014, .06); for (const s of [-1, 1]) box('poly', s * .012, .05, .67, .003, .008, .02);
      prof('metal', [[.135, .01], [.19, .01], [.205, -.05], [.232, -.11], [.272, -.165], [.31, -.205], [.262, -.228], [.225, -.18], [.19, -.125], [.163, -.068], [.145, -.02]], .028); for (let i = 0; i < 4; i++) box('metal', 0, -.04 - i * .045, .175 + i * .028 + i * i * .004, .03, .004, .045, .3 + i * .1);
      box('wood', 0, -.035, -.012, .032, .09, .042, -.32); guard('metal', .055, .006, .06); trig(.055, .008);
      box('metal', 0, .1, .2, .028, .012, .04); box('metal', 0, .088, -.05, .012, .01, .02, -.2);
      box('wood', 0, .01, -.2, .042, .09, .26, .08); box('wood', 0, -.03, -.32, .042, .14, .04, .08); box('steel', 0, -.03, -.341, .044, .145, .005, .08);
      ud.muzzle.set(0, .05, .69); ud.fore = new THREE.Vector3(0, .01, .32); break;
    case 'm4':
      box('metal', 0, .055, .1, .046, .05, .3); box('metal', 0, .022, .07, .044, .035, .22); rail('metal', .086, -.03, .5);
      box('metal', 0, .055, .38, .05, .055, .26); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) box('metal', s * .026, .055, .27 + i * .03, .003, .018, .012);
      cyl('steel', 0, .055, .58, .0085, .16); box('metal', 0, .092, .51, .014, .05, .012); cyl('metal', 0, .055, .67, .012, .04); for (let i = 0; i < 4; i++) cyl('poly', 0, .055, .69, .013, .002, PI / 2, 0, i * PI / 4);
      prof('metal', [[.12, .0], [.19, .0], [.2, -.06], [.21, -.13], [.14, -.14], [.13, -.07]], .026); box('metal', 0, -.142, .175, .03, .012, .075, .1);
      box('poly', 0, -.035, -.01, .032, .09, .04, -.32); guard('metal', .055, .004, .06); trig(.055, .006);
      cyl('metal', 0, .1, .13, .022, .06); cyl('glass', 0, .1, .161, .019, .003); cyl('red', 0, .1, .14, .0015, .002); box('metal', 0, .088, .13, .03, .008, .05);
      cyl('metal', 0, .05, -.15, .016, .2); box('poly', 0, .035, -.25, .04, .08, .1); box('poly', 0, .005, -.29, .042, .05, .03);
      box('steel', 0, .085, -.02, .02, .008, .012);
      ud.muzzle.set(0, .055, .7); ud.fore = new THREE.Vector3(0, .02, .38); break;
    case 'shotgun':
      box('metal', 0, .04, .07, .04, .06, .22); cyl('steel', 0, .06, .45, .0105, .6); cyl('metal', 0, .032, .37, .0115, .44); cyl('steel', 0, .072, .74, .003, .006, 0);
      box('poly', 0, .028, .34, .05, .046, .19); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) box('poly', s * .026, .028, .26 + i * .018, .002, .04, .006);
      box('wood', 0, -.03, -.02, .034, .08, .05, -.45); box('wood', 0, .005, -.2, .042, .085, .28, .14); box('poly', 0, -.03, -.335, .044, .13, .02, .14);
      guard('metal', .03, .006, .05); trig(.03, .008); box('steel', 0, .04, .1, .002, .02, .04);
      ud.muzzle.set(0, .06, .76); ud.fore = new THREE.Vector3(0, .005, .34); break;
    case 'spas':
      box('metal', 0, .045, .07, .044, .065, .24); cyl('steel', 0, .065, .4, .011, .52); cyl('metal', 0, .036, .34, .012, .42);
      box('metal', 0, .068, .44, .03, .028, .3); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) box('poly', s * .0152, .07, .32 + i * .045, .001, .012, .02);
      box('poly', 0, .03, .3, .054, .05, .2); for (let i = 0; i < 8; i++) box('poly', 0, .005, .22 + i * .022, .056, .004, .008);
      box('poly', 0, -.035, -.01, .034, .09, .046, -.3); guard('metal', .04, .006, .05); trig(.04, .008);
      for (const s of [-1, 1]) box('steel', s * .02, .04, -.17, .006, .012, .28); box('steel', 0, .02, -.31, .048, .08, .008); box('steel', 0, .085, -.05, .02, .01, .02);
      ud.muzzle.set(0, .065, .66); ud.fore = new THREE.Vector3(0, .005, .3); break;
    case 'sawnoff':
      for (const s of [-1, 1]) { cyl('steel', s * .0105, .05, .2, .01, .28); cyl('poly', s * .0105, .05, .341, .006, .004); } box('steel', 0, .062, .2, .006, .006, .26);
      box('metal', 0, .04, .05, .04, .05, .1); box('wood', 0, .028, .16, .042, .03, .12); box('wood', 0, -.03, -.03, .034, .11, .05, -.45); box('steel', 0, -.075, -.055, .036, .01, .05, -.45);
      guard('metal', .03, .01, .05); trig(.03, .012); box('steel', 0, .072, .02, .008, .02, .012, -.6);
      ud.muzzle.set(0, .05, .35); ud.fore = new THREE.Vector3(0, .012, .16); break;
    case 'sniper':
      box('olive', 0, .02, .1, .05, .05, .42); box('olive', 0, .03, -.2, .045, .09, .26); box('olive', 0, .06, -.15, .03, .03, .18); box('poly', 0, -.02, -.335, .047, .14, .02);
      box('olive', 0, -.035, -.02, .034, .09, .046, -.4); guard('metal', .03, .0, .05); trig(.03, .002);
      box('metal', 0, .055, .05, .036, .03, .2); cyl('steel', 0, .055, .56, .011, .62); cyl('metal', 0, .055, .88, .015, .05);
      cyl('metal', 0, .06, -.02, .007, .05, 0, 0, PI / 2); k('steel').add(GEO.sph, null, .035, .06, -.02, 0, 0, 0, .009, .009, .009);
      cyl('metal', 0, .12, .1, .016, .26); cone('metal', 0, .12, .25, .016, .026, .05); cyl('metal', 0, .12, .285, .026, .03); cyl('glass', 0, .12, .301, .023, .003); cone('metal', 0, .12, -.05, .016, .022, .04); cyl('glass', 0, .12, -.071, .019, .003);
      cyl('metal', 0, .14, .1, .008, .02, 0); cyl('metal', .02, .12, .1, .008, .02, 0, 0, PI / 2); for (const zz of [.04, .16]) box('metal', 0, .088, zz, .02, .04, .015);
      box('metal', 0, -.01, .17, .02, .05, .03, .1); for (const s of [-1, 1]) cyl('metal', s * .02, -.03, .34, .004, .1, .3, 0, s * .2);
      ud.muzzle.set(0, .055, .91); ud.fore = new THREE.Vector3(0, .0, .3); break;
    case 'heavysniper':
      box('metal', 0, .035, .05, .06, .09, .6); rail('metal', .086, -.15, .3, .028); box('metal', 0, .02, -.36, .05, .12, .14); box('poly', 0, -.03, -.44, .05, .16, .03); box('metal', 0, .08, -.3, .03, .03, .12);
      cyl('steel', 0, .045, .75, .019, .66); box('metal', 0, .045, 1.09, .07, .045, .09); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) box('poly', s * .036, .045, 1.07 + i * .04, .004, .03, .018);
      box('poly', 0, -.035, -.06, .036, .1, .05, -.3); guard('metal', -.01, .0, .05); trig(-.01, .002); box('metal', 0, -.03, .1, .04, .1, .1);
      cyl('metal', 0, .14, .07, .021, .32); cone('metal', 0, .14, .25, .021, .032, .05); cyl('glass', 0, .14, .278, .029, .003); cyl('glass', 0, .14, -.091, .02, .003); for (const zz of [-.02, .16]) box('metal', 0, .108, zz, .03, .04, .02);
      for (const s of [-1, 1]) cyl('metal', s * .03, -.04, .5, .006, .2, .4, 0, s * .25);
      ud.muzzle.set(0, .045, 1.14); ud.fore = new THREE.Vector3(0, -.01, .32); break;
    case 'lmg':
      box('metal', 0, .04, .1, .07, .1, .4); box('metal', 0, .1, .05, .066, .02, .26); rail('metal', .113, -.05, .16, .026);
      cyl('steel', 0, .05, .55, .014, .46); for (let i = 0; i < 10; i++) cyl('metal', 0, .05, .36 + i * .015, .017, .006); cyl('metal', 0, .05, .79, .018, .04);
      box('metal', 0, .09, .4, .012, .05, .012); box('metal', 0, .11, .3, .012, .012, .14);
      box('olive', -.005, -.06, .12, .08, .1, .13); box('olive', -.005, -.11, .12, .085, .012, .14);
      box('poly', 0, -.04, -.04, .036, .09, .046, -.3); guard('metal', .0, -.004, .05); trig(.0, -.002);
      box('poly', 0, .04, -.25, .05, .1, .24); box('poly', 0, .03, -.38, .054, .13, .02);
      for (const s of [-1, 1]) cyl('metal', s * .03, -.03, .68, .005, .24, .35, 0, s * .22);
      ud.muzzle.set(0, .05, .82); ud.fore = new THREE.Vector3(0, -.02, .32); break;
    case 'rpg':
      cyl('olive', 0, .07, .1, .042, 1); cyl('metal', 0, .07, .62, .046, .04); cyl('metal', 0, .07, -.42, .046, .04);
      box('wood', 0, .07, .2, .095, .1, .16); box('poly', 0, -.03, -.02, .034, .1, .044, -.25); box('poly', 0, -.03, .24, .034, .1, .044, -.15); guard('metal', .03, .015, .05); trig(.03, .018);
      box('metal', -.05, .13, .12, .012, .05, .05); cyl('glass', -.05, .13, .1, .012, .05);
      cone('olive', 0, .07, .79, .045, .02, .22); cone('metal', 0, .07, .68, .03, .045, .1); cyl('steel', 0, .07, .91, .008, .04);
      ud.muzzle.set(0, .07, .92); ud.fore = new THREE.Vector3(0, -.03, .24); break;
    case 'glock18': box('metal', 0, .05, .055, .028, .03, .19); box('poly', 0, .026, .06, .026, .02, .17); box('poly', 0, -.035, -.012, .028, .105, .046, -.28); box('poly', 0, -.13, -.04, .024, .12, .04, -.28); guard('poly', .045, .008); trig(.042, .01); cyl('steel', 0, .052, .15, .006, .012); box('steel', 0, .068, -.02, .01, .006, .02); ud.muzzle.set(0, .052, .156); break;
    case 'aa12': box('poly', 0, .045, .1, .05, .075, .36); cyl('steel', 0, .06, .4, .012, .3); box('poly', 0, .035, .33, .05, .05, .16); cyl('poly', 0, -.06, .14, .085, .07, 0, 0, PI / 2); box('poly', 0, -.035, -.02, .032, .09, .042, -.3); guard('poly', .05, .005, .05); trig(.05, .007); box('poly', 0, .03, -.22, .045, .1, .24); box('metal', 0, .1, .1, .012, .012, .3); ud.muzzle.set(0, .06, .56); ud.fore = new THREE.Vector3(0, .0, .33); break;
    case 'bullpup': box('poly', 0, .04, .02, .05, .09, .42); box('tan', 0, .03, .02, .052, .06, .3); cyl('steel', 0, .05, .26, .009, .08); box('poly', 0, .1, .0, .04, .015, .34); box('poly', 0, -.03, .12, .032, .09, .04, -.25); guard('poly', .12, -.005, .05); trig(.12, -.003); ud.muzzle.set(0, .05, .31); ud.fore = new THREE.Vector3(0, -.02, .2); break;
    case 'g36': box('poly', 0, .05, .1, .046, .07, .34); box('poly', 0, .045, .36, .05, .06, .2); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) box('poly', s * .026, .045, .29 + i * .03, .003, .03, .012); cyl('steel', 0, .05, .55, .009, .2); cyl('poly', 0, .05, .66, .012, .05);
      box('poly', 0, .115, .1, .02, .05, .26); box('poly', 0, .14, .1, .03, .02, .3); cyl('glass', 0, .14, .24, .014, .01); box('poly', 0, -.05, .16, .03, .12, .06, .18); box('poly', 0, -.035, -.01, .032, .09, .04, -.3); guard('poly', .055, .005, .06); trig(.055, .007); box('poly', 0, .04, -.2, .036, .09, .26); box('poly', 0, .0, -.32, .04, .12, .03); ud.muzzle.set(0, .05, .69); ud.fore = new THREE.Vector3(0, .01, .36); break;
    case 'gl': box('olive', 0, .04, .05, .05, .07, .26); cyl('olive', 0, .06, .1, .055, .14, 0, 0, PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cyl('metal', Math.cos(a) * .035, .06 + Math.sin(a) * .035, .1, .014, .145); } cyl('metal', 0, .06, .36, .024, .3); box('poly', 0, -.035, -.02, .034, .1, .044, -.3); guard('metal', .03, .005, .05); trig(.03, .007); box('poly', 0, .03, -.22, .03, .06, .26); box('poly', 0, -.03, .24, .03, .09, .04); ud.muzzle.set(0, .06, .52); ud.fore = new THREE.Vector3(0, -.03, .24); break;
    case 'minigun': for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cyl('steel', Math.cos(a) * .035, .02 + Math.sin(a) * .035, .4, .009, .7); } cyl('metal', 0, .02, .1, .07, .14); cyl('metal', 0, .02, .72, .06, .02); cyl('metal', 0, .02, .5, .055, .02); box('metal', 0, .02, -.1, .12, .14, .2); box('olive', -.11, -.04, -.08, .1, .16, .18); box('poly', 0, .12, -.05, .03, .06, .2); box('poly', 0, -.08, -.05, .03, .09, .04, -.3); ud.muzzle.set(0, .02, .78); ud.fore = new THREE.Vector3(0, .12, -.05); break;
    case 'axe': cyl('wood', 0, .3, 0, .016, .7, 0); box('steel', .0, .62, .05, .012, .12, .14); box('steel', 0, .62, -.03, .012, .05, .04); break;
    default: return null;
  }
  return { K, ud };
}
// reemplaza los modelos simples por los detallados cuando existen
const _weaponMeshSimple = weaponMesh;
weaponMesh = function (id) {
  const P = GUNS[id] !== undefined ? GUNS[id] : (GUNS[id] = gunParts(id) ? (() => { const r = gunParts(id), geos = {}; for (const m in r.K) if (!r.K[m].empty) geos[m] = r.K[m].build(); return { geos, ud: r.ud }; })() : null);
  if (!P) return _weaponMeshSimple(id);
  const g = new THREE.Group();
  for (const m in P.geos) { const me = new THREE.Mesh(P.geos[m], GUNMAT[m]); me.castShadow = true; g.add(me); }
  g.userData = { muzzle: P.ud.muzzle.clone(), fore: P.ud.fore ? P.ud.fore.clone() : null, id };
  return g;
};
