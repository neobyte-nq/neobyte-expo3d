// Stratul 2 - MISCARE: traseul camerei, privitul in jur si NeoBee (sprite care se intoarce dupa unghi).
export function creeazaMiscare(THREE, { scene, camera, canvas, lume, config }) {
  const C = config;
  const traseu = new THREE.CatmullRomCurve3(C.traseu.map(p => new THREE.Vector3(...p)));
  const statii = C.statii;                       // [{id, t}]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- NeoBee ----------
  const loader = new THREE.TextureLoader();
  const tex = {};
  for (const [k, f] of Object.entries(C.sprite)) { tex[k] = loader.load(f); tex[k].colorSpace = THREE.SRGBColorSpace; }
  const bee = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.front, transparent: true, depthWrite: false, toneMapped: false, color: 0xd8d8d8 }));
  bee.scale.set(0.95, 1.45, 1); scene.add(bee);
  const jet = new THREE.Sprite(new THREE.SpriteMaterial({ map: lume.texPunct || null, color: 0x6fe8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  jet.scale.set(0.9, 0.9, 1); scene.add(jet);
  let beeUnghi = 0;                               // directia in care priveste NeoBee (rad, in plan XZ)

  // ---------- stare ----------
  let prog = 0, tinta = 0, viteza = 0, mergand = false, statieCurenta = statii[0].id;
  let yaw = 0, pitch = 0, ultimaAtingere = -99;
  const asc = { onStatie: () => {} };

  // ---------- privit in jur (tras cu mouse/deget) ----------
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    yaw -= (e.clientX - drag.x) * 0.0045; pitch -= (e.clientY - drag.y) * 0.0035;
    yaw = THREE.MathUtils.clamp(yaw, -1.2, 1.2); pitch = THREE.MathUtils.clamp(pitch, -0.55, 0.6);
    drag.x = e.clientX; drag.y = e.clientY; ultimaAtingere = performance.now() / 1000;
  });
  const sfarsit = e => { if (drag && e.pointerId === drag.id) { asc.aFostClick = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6; drag = null; } };
  canvas.addEventListener('pointerup', sfarsit); canvas.addEventListener('pointercancel', sfarsit);
  canvas.addEventListener('wheel', e => { e.preventDefault(); mergand = false; tinta = THREE.MathUtils.clamp(tinta + e.deltaY * 0.00045, 0, 1); }, { passive: false });

  function mergiLa(id) {
    const s = statii.find(s => s.id === id); if (!s) return;
    tinta = s.t; mergand = true; viteza = 0;
    if (reduce) prog = tinta;
  }
  function urmatoarea() {
    const i = statii.findIndex(s => s.t > prog + 0.001);
    mergiLa((i < 0 ? statii[0] : statii[i]).id);
  }

  const V = new THREE.Vector3(), L = new THREE.Vector3(), baseQ = new THREE.Quaternion(), offQ = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), M4 = new THREE.Matrix4();
  const UP = new THREE.Vector3(0, 1, 0);

  function update(t, dt) {
    // progres: miscare lina spre tinta
    const d = tinta - prog;
    if (Math.abs(d) > 0.0004) {
      viteza = THREE.MathUtils.lerp(viteza, Math.sign(d) * Math.min(Math.abs(d) * 1.4, C.vitezaMax), Math.min(1, dt * 1.6));
      prog += viteza * dt; if (Math.sign(tinta - prog) !== Math.sign(d)) prog = tinta;
    } else { prog = tinta; viteza = 0; }
    const inMers = Math.abs(viteza) > 0.004;
    const st = statii.reduce((a, s) => Math.abs(s.t - prog) < Math.abs(a.t - prog) ? s : a);
    if (!inMers && Math.abs(st.t - prog) < 0.002 && st.id !== statieCurenta) { statieCurenta = st.id; asc.onStatie(st.id); }
    if (inMers && statieCurenta !== null && Math.abs(st.t - prog) > 0.01) { statieCurenta = null; asc.onStatie(null); }

    // camera
    traseu.getPointAt(prog, V);
    V.y += inMers ? Math.sin(t * 5) * 0.035 : 0;
    camera.position.copy(V);
    const fin = THREE.MathUtils.smoothstep(prog, 0.82, 1);
    traseu.getPointAt(Math.min(1, prog + 0.06), L); L.y += 0.4;
    L.lerp(lume.poartaCentru, fin);
    M4.lookAt(V, L, UP); baseQ.setFromRotationMatrix(M4);
    if (performance.now() / 1000 - ultimaAtingere > 2.5 && !drag) { yaw *= 1 - Math.min(1, dt * 1.2); pitch *= 1 - Math.min(1, dt * 1.2); }
    E.set(pitch, yaw, 0); offQ.setFromEuler(E);
    camera.quaternion.copy(baseQ).multiply(offQ);

    // NeoBee: zboara inainte pe traseu; la statie se intoarce spre vizitator
    const tb = Math.min(1, prog + C.neobee.inainte);
    traseu.getPointAt(tb, V);
    const lat = C.neobee.lateral * Math.min(1, camera.aspect / 1.35);   // pe ecran vertical NeoBee vine mai spre centru
    const tg = traseu.getTangentAt(tb);
    V.x += -tg.z * lat; V.z += tg.x * lat;
    V.y += C.neobee.inaltime + Math.sin(t * 1.6) * 0.32 + Math.sin(t * 0.7) * 0.1;   // levitatie: plutire lenta in doua ritmuri
    if (prog > 0.97) V.lerp(new THREE.Vector3(...C.neobee.final), THREE.MathUtils.smoothstep(prog, 0.97, 1));
    bee.position.lerp(V, Math.min(1, dt * 3));
    const spreCam = Math.atan2(camera.position.x - bee.position.x, camera.position.z - bee.position.z);
    const directie = Math.atan2(tg.x, tg.z);
    const tintaUnghi = inMers ? directie : spreCam;
    let du = tintaUnghi - beeUnghi; du = Math.atan2(Math.sin(du), Math.cos(du));
    beeUnghi += du * Math.min(1, dt * (inMers ? 4 : 2.2));
    let rel = spreCam - beeUnghi; rel = Math.atan2(Math.sin(rel), Math.cos(rel));   // 0 = ne priveste
    const a = Math.abs(rel);
    let cheie = a < 0.8 ? (inMers ? 'fata' : 'front') : a < 2.3 ? 'profil' : (inMers ? 'zbor_spate' : 'back');
    bee.material.map = tex[cheie];
    const oglinda = cheie === 'profil' && rel < 0 ? -1 : 1;    // poza de profil priveste spre stanga
    const mz = C.neobee.marime || 1; bee.scale.set(0.95 * oglinda * mz, 1.45 * mz, 1);
    bee.material.rotation = Math.sin(t * 1.3) * 0.07;                                   // leganare usoara in levitatie
    jet.position.copy(bee.position).add(new THREE.Vector3(0, -1.1, 0));
    jet.material.opacity = THREE.MathUtils.lerp(jet.material.opacity, inMers ? 0.85 : 0.25, Math.min(1, dt * 4));
    jet.scale.setScalar(0.7 + Math.sin(t * 30) * 0.08);
  }

  function priveste(y, p) { yaw = y; pitch = p; ultimaAtingere = performance.now() / 1000; }

  return { update, mergiLa, urmatoarea, priveste, bee, get viteza() { return Math.abs(viteza); }, get progres() { return prog; }, get statie() { return statieCurenta; }, asc, get aFostClick() { const v = asc.aFostClick; asc.aFostClick = false; return v; } };
}
