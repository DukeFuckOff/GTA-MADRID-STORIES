// =====================================================================
//  realism.js — detalles de realismo del mundo
//  · Pasarelas peatonales sobre el Manzanares (Madrid Río), con arco blanco
//  · Plano cercano de la cámara dinámico: menos z-fighting en suelos y fachadas
// =====================================================================

// ---------- pasarelas de Madrid Río ----------
function riverFootbridges() {
  const RV = WORLD.river; if (!RV || RV.length < 2) return;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .35 });
  let acc = 250, n = 0;
  for (let i = 0; i < RV.length - 1; i++) {
    const a = RV[i], b = RV[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]); if (L < 1) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux;
    for (let t = 0; t < L; t += 10) {
      acc += 10; if (acc < 520) continue;
      const x = a[0] + ux * t, z = a[1] + uz * t;
      if (hAt(x, z) > 5) continue; // solo el tramo encauzado de Madrid Río (fondo del valle)
      const ne = nearestEdge(x, z); if (ne && ne.d < 90) continue; // ya hay un puente de calle al lado
      acc = 0; n++;
      const g = new GB(), W = 4.2, SPAN = 46, SEG = 12, white = 0xeeeeea, deckC = 0x8a7a66, rail = 0x9aa0a6;
      const yAt = s => .45 + 1.9 * (1 - (2 * s / SPAN) ** 2); // tablero ligeramente arqueado
      for (let k = 0; k < SEG; k++) {
        const s0 = -SPAN / 2 + k * SPAN / SEG, s1 = s0 + SPAN / SEG, sm = (s0 + s1) / 2, y0 = yAt(s0), y1 = yAt(s1), ang = Math.atan2(y1 - y0, s1 - s0), len = Math.hypot(s1 - s0, y1 - y0) + .05;
        g.add(GEO.box, deckC, sm, (y0 + y1) / 2, 0, 0, 0, ang, len, .3, W);                       // tablero de madera
        g.add(GEO.box, white, sm, (y0 + y1) / 2 - .3, 0, 0, 0, ang, len, .35, W * .7);            // viga cajón
        for (const sd of [-1, 1]) {
          g.add(GEO.box, rail, sm, (y0 + y1) / 2 + 1.05, sd * (W / 2 - .05), 0, 0, ang, len, .06, .06); // pasamanos
          g.add(GEO.box, rail, sm, (y0 + y1) / 2 + .55, sd * (W / 2 - .05), 0, 0, ang, len, .03, .03);
          g.add(GEO.box, rail, s0, y0 + .55, sd * (W / 2 - .05), 0, 0, 0, .05, 1.1, .05);         // balaustres
        }
        // arco blanco y tirantes
        const A = s => 2.4 + 7.5 * (1 - (2 * s / SPAN) ** 2), a0 = A(s0), a1 = A(s1), aa = Math.atan2(a1 - a0, s1 - s0);
        for (const sd of [-1, 1]) {
          g.add(GEO.box, white, sm, (a0 + a1) / 2, sd * (W / 2 + .15), 0, 0, aa, Math.hypot(s1 - s0, a1 - a0) + .1, .35, .3);
          if (k > 0) g.add(GEO.box, 0xcfd2d4, s0, (a0 + y0) / 2, sd * (W / 2 + .1), 0, 0, 0, .04, a0 - y0, .04);
        }
      }
      for (const sd of [-1, 1]) g.add(GEO.box, 0xd8d2c4, sd * (SPAN / 2 + 1.5), .2, 0, 0, 0, 0, 3.4, .5, W + 1); // estribos
      const m = new THREE.Mesh(g.build(), mat); m.castShadow = true; m.receiveShadow = true;
      m.position.set(x, hAt(x, z), z); m.rotation.y = Math.atan2(-nz, nx); m.userData.abs = 1; scene.add(m);
      CHUNKS.push({ m, x, z, r: 40 });
      // se puede cruzar andando (losas finas: por debajo sigue habiendo río)
      for (let k = 0; k < SEG; k++) { const sm = -SPAN / 2 + (k + .5) * SPAN / SEG, top = yAt(sm) + .15; bAdd(x + nx * sm, z + nz * sm, SPAN / SEG + .2, W, Math.atan2(-nz, nx), .3, top + .1, { virt: 1, bridge: 1 }); }
    }
  }
  console.log('Pasarelas de Madrid Río:', n);
}

// ---------- plano cercano dinámico ----------
// con near = 0.08 y far = 5000 la precisión del z-buffer a 50-300 m es pésima → parpadeo entre
// aceras, calzada, fachadas y tejados. A pie en tercera persona no hace falta ver nada a 8 cm.
{
  const _uc = updateCamera;
  updateCamera = function (dt) {
    _uc(dt);
    const v = player.veh, fp = player.camMode === 1;
    let nr = fp ? (v ? .12 : .08) : G.inside ? .1 : v ? (v.d.air ? 1.2 : .5) : player.boat ? .3 : .3;
    if (!fp && !G.inside && cam.position.y - hAt(cam.position.x, cam.position.z) > 60) nr = 1.5;
    if (Math.abs(cam.near - nr) > .001) { cam.near = nr; cam.updateProjectionMatrix(); }
  };
}
