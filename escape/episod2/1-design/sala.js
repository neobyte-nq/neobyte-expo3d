// Stratul 1 - DESIGN: sala masinilor (episodul 2), stil steampunk SF:
// pereti de cupru nituit, tevi, roti dintate, cazan cu focar, bobina Tesla, abur, becuri cu filament.
// Enigme: 3 vane cu manometre, dulap de abur, mecanism cu roata lipsa, focar, ecluza rotunda.
export function construiesteSala(THREE, scene, { slab }) {
  const clic = [];
  const marcheaza = (obj, id) => { obj.traverse(o => { if (o.isMesh) { o.userData.id = id; clic.push(o); } }); };
  const W = 7, D = 6, H = 5.5;
  scene.background = new THREE.Color(0x0d0805);
  scene.fog = new THREE.Fog(0x140b06, 13, 30);

  // ---------- materiale ----------
  const std = (color, metalness, roughness, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  const alama = std(0xc9963f, 0.92, 0.32), cupru = std(0xb5643a, 0.9, 0.38), fier = std(0x3b3a3c, 0.85, 0.5), negru = std(0x17120e, 0.7, 0.55), lemn = std(0x4a2c17, 0.1, 0.75);
  const peretiM = new THREE.MeshStandardMaterial({ map: texPanou(THREE), metalness: 0.65, roughness: 0.5 });
  const podeaM = new THREE.MeshStandardMaterial({ map: texPodea(THREE), metalness: 0.45, roughness: 0.6 });

  // ---------- coca ----------
  const podea = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, D * 2), podeaM); podea.rotation.x = -Math.PI / 2; scene.add(podea);
  const perete = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), peretiM.clone()); m.material.map = peretiM.map.clone(); m.material.map.repeat.set(w / 3, 1); m.material.map.needsUpdate = true; m.position.set(x, H / 2, z); m.rotation.y = ry; scene.add(m); };
  perete(W * 2, 0, -D, 0); perete(W * 2, 0, D, Math.PI); perete(D * 2, -W, 0, Math.PI / 2); perete(D * 2, W, 0, -Math.PI / 2);
  const tavan = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, D * 2), negru); tavan.rotation.x = Math.PI / 2; tavan.position.y = H; scene.add(tavan);
  for (let i = -2; i <= 2; i++) { const g = new THREE.Mesh(new THREE.BoxGeometry(W * 2, 0.26, 0.22), fier); g.position.set(0, H - 0.14, i * 2.6); scene.add(g); }
  for (const [w, x, z, ry] of [[W * 2, 0, -D + 0.05, 0], [W * 2, 0, D - 0.05, 0], [D * 2, -W + 0.05, 0, Math.PI / 2], [D * 2, W - 0.05, 0, Math.PI / 2]]) {
    for (const y of [0.22, H - 0.5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.08), alama); b.position.set(x, y, z); b.rotation.y = ry; scene.add(b); }
  }

  // ---------- lumini ----------
  scene.add(new THREE.HemisphereLight(0xffd9a8, 0x2a1408, 0.75));
  const lumSus = new THREE.PointLight(0xffc27a, 16, 18, 1.35); lumSus.position.set(0, H - 1.2, 0); scene.add(lumSus);
  const lumVest = new THREE.PointLight(0xffb060, 8, 11, 1.5); lumVest.position.set(-4.3, 3.2, -1); scene.add(lumVest);
  const lumEst = new THREE.PointLight(0xffb060, 8, 11, 1.5); lumEst.position.set(4.3, 3.2, 0.6); scene.add(lumEst);
  const lumFoc = new THREE.PointLight(0xff6a22, 7, 8, 1.6); lumFoc.position.set(0, 1, 2.3); scene.add(lumFoc);
  const lumTesla = new THREE.PointLight(0x65d8ff, 3.5, 6, 1.8); lumTesla.position.set(4.7, 2.9, -3.3); scene.add(lumTesla);

  // ---------- tevi ----------
  const teava = (pct, r = 0.09, mat = cupru) => {
    const v = pct.map(p => new THREE.Vector3(...p));
    for (let i = 0; i < v.length - 1; i++) {
      const a = v[i], b = v[i + 1], l = a.distanceTo(b);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 12), mat); c.position.copy(a).add(b).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); scene.add(c);
      const n = Math.max(1, Math.floor(l / 1.9));
      for (let k = 1; k <= n; k++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.07, 12), alama); f.position.lerpVectors(a, b, k / (n + 1)); f.quaternion.copy(c.quaternion); scene.add(f); }
    }
    for (let i = 1; i < v.length - 1; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(r * 1.4, 12, 10), alama); s.position.copy(v[i]); scene.add(s); }
  };
  teava([[-6.82, 4.5, -6], [-6.82, 4.5, 6]], 0.13); teava([[-6.65, 4.15, -6], [-6.65, 4.15, 6]], 0.08, alama);
  teava([[6.82, 4.55, -6], [6.82, 4.55, 6]], 0.13); teava([[6.65, 0.62, -6], [6.65, 0.62, -1.9], [6.65, 3.6, -1.9], [6.65, 3.6, 6]], 0.08, alama);
  teava([[-7, 4.85, -5.75], [7, 4.85, -5.75]], 0.16); teava([[-7, 4.5, -5.8], [-2.4, 4.5, -5.8], [-2.4, 3.6, -5.8], [2.4, 3.6, -5.8], [2.4, 4.5, -5.8], [7, 4.5, -5.8]], 0.08, alama);
  teava([[0, 3.65, 4.35], [0, 4.95, 4.35], [0, 4.95, -5.75]], 0.16); teava([[-1.05, 2.6, 4.2], [-3.5, 2.6, 4.2], [-3.5, 4.5, 4.2], [-6.65, 4.5, 4.2]], 0.1); teava([[1.05, 2.1, 4.2], [4.2, 2.1, 4.2], [4.2, 4.55, 4.2], [6.82, 4.55, 4.2]], 0.1, alama);
  teava([[-3, 0, 5.8], [-3, 1.2, 5.8], [-6.8, 1.2, 5.8]], 0.08, alama); teava([[3, 0, 5.8], [3, 1.4, 5.8], [6.8, 1.4, 5.8]], 0.09);

  // ---------- roti dintate decorative pe peretele de nord (se invart mereu) ----------
  const roti = [];
  const adaugaRoata = (r, dinti, x, y, z, viteza, mat = alama, parinte = scene) => { const m = new THREE.Mesh(geoRoata(THREE, r, dinti, 0.14, slab), mat); m.position.set(x, y, z); parinte.add(m); const ax = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.17, r * 0.17, 0.26, 16), fier); ax.rotation.x = Math.PI / 2; ax.position.copy(m.position); parinte.add(ax); if (viteza) roti.push({ m, viteza }); return m; };
  adaugaRoata(1.5, 30, -4.6, 2.9, -5.82, 0.22); adaugaRoata(0.8, 16, -3.0 + 0.62, 2.0 - 0.03, -5.8, -0.4125, cupru); adaugaRoata(0.6, 12, -6.1, 1.0, -5.8, -0.55, cupru);
  adaugaRoata(1.25, 25, 4.75, 2.65, -5.82, -0.26); adaugaRoata(0.7, 14, 3.05, 1.55, -5.8, 0.464, cupru); adaugaRoata(0.5, 10, 2.9, 3.0, -5.76, 0.65);

  // ---------- ecluza rotunda (nord) ----------
  const ramaE = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.2, 14, 64), alama); ramaE.position.set(0, 1.85, -5.84); scene.add(ramaE);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, n = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), fier); n.position.set(Math.cos(a) * 1.72, 1.85 + Math.sin(a) * 1.72, -5.65); scene.add(n); }
  const lumina = new THREE.Mesh(new THREE.CircleGeometry(1.62, 48), new THREE.MeshBasicMaterial({ map: texSpatiu(THREE) })); lumina.position.set(0, 1.85, -5.92); scene.add(lumina);
  const usaPivot = new THREE.Group(); usaPivot.position.set(-1.62, 1.85, -5.76); scene.add(usaPivot);
  const usa = new THREE.Group(); usa.position.x = 1.62; usaPivot.add(usa);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.16, 56), fier); disc.rotation.x = Math.PI / 2; usa.add(disc);
  const fataUsa = new THREE.Mesh(new THREE.CircleGeometry(1.42, 56), new THREE.MeshStandardMaterial({ map: texEcluza(THREE), metalness: 0.7, roughness: 0.4 })); fataUsa.position.z = 0.09; usa.add(fataUsa);
  const volan = new THREE.Group(); volan.position.z = 0.22; usa.add(volan);
  volan.add(new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.055, 12, 40), alama));
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.08), alama); b.rotation.z = k * Math.PI / 3; volan.add(b); }
  const butuc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 18), cupru); butuc.rotation.x = Math.PI / 2; volan.add(butuc);
  marcheaza(usa, 'usa');

  // ---------- ENIGMA 1: trei vane si manometre (vest) ----------
  const vane = {}, ace = {};
  const grupV = new THREE.Group(); grupV.position.set(-W + 0.1, 0, -0.6); grupV.rotation.y = Math.PI / 2; scene.add(grupV);
  const fond = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.1, 0.08), negru); fond.position.set(0, 2.05, 0); grupV.add(fond);
  const VANE = [['rosu', 0xd63a2f, 5, -1.7], ['albastru', 0x2f7fe0, 2, 0], ['verde', 0x2fb35a, 8, 1.7]];
  for (const [nume, col, val, x] of VANE) {
    const man = cadran(THREE, 0.5, val, col, alama, fier); man.grup.position.set(x, 2.85, 0.1); grupV.add(man.grup); ace[nume] = man.ac; man.ac.rotation.z = unghiAc(0); marcheaza(man.grup, 'man_' + nume);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.2, 12), cupru); t.position.set(x, 1.3, 0.16); grupV.add(t);
    const r = new THREE.Group(); r.position.set(x, 1.4, 0.38);
    const volanV = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 12, 36), new THREE.MeshStandardMaterial({ color: col, metalness: 0.55, roughness: 0.35, emissive: col, emissiveIntensity: 0.18 })); r.add(volanV);
    for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.06), alama); b.rotation.z = k * Math.PI / 2; r.add(b); }
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 14), alama); c.rotation.x = Math.PI / 2; r.add(c);
    const lov = new THREE.Mesh(new THREE.CircleGeometry(0.46, 20), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); lov.position.z = 0.08; r.add(lov);
    grupV.add(r); marcheaza(r, 'vana_' + nume); vane[nume] = { r, unghi: 0, tinta: 0, ac: man.ac, val: 0, valTinta: 0, valoare: val, deschisa: false };
  }

  // ---------- dulapul de abur (colt nord-vest) cu roata lipsa ----------
  const dulap = new THREE.Group(); dulap.position.set(-W + 0.42, 0, -4.1); scene.add(dulap);
  const corp = (sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), fier); m.position.set(x, y, z); dulap.add(m); };
  corp(0.06, 2.3, 1.5, -0.32, 1.15, 0); corp(0.68, 0.07, 1.5, 0, 2.3, 0); corp(0.68, 0.07, 1.5, 0, 0.02, 0); corp(0.68, 2.3, 0.06, 0, 1.15, -0.74); corp(0.68, 2.3, 0.06, 0, 1.15, 0.74); corp(0.62, 0.05, 1.4, 0, 1.15, 0);
  const lumD = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1), new THREE.MeshBasicMaterial({ color: 0x8a4d1e })); lumD.rotation.y = Math.PI / 2; lumD.position.set(-0.27, 1.7, 0); dulap.add(lumD);
  const pivD = new THREE.Group(); pivD.position.set(0.36, 0, -0.74); dulap.add(pivD);
  const usaD = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.3, 1.48), new THREE.MeshStandardMaterial({ map: texDulap(THREE), metalness: 0.75, roughness: 0.42 })); usaD.position.set(0, 1.15, 0.74); pivD.add(usaD);
  const manD = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 24), alama); manD.rotation.y = Math.PI / 2; manD.position.set(0.05, 1.2, 1.28); pivD.add(manD);
  marcheaza(pivD, 'dulap');
  const roata = new THREE.Mesh(geoRoata(THREE, 0.34, 11, 0.09, true), new THREE.MeshStandardMaterial({ color: 0xffc64d, metalness: 0.75, roughness: 0.25, emissive: 0x7a4b00, emissiveIntensity: 0.55 })); roata.position.set(0, 1.56, 0); roata.rotation.y = Math.PI / 2; roata.visible = false; dulap.add(roata); marcheaza(roata, 'roata');

  // ---------- bancul de lucru cu planul (sud-vest) ----------
  const banc = new THREE.Group(); banc.position.set(-5.95, 0, 2.3); scene.add(banc);
  const blat = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.1, 2.6), lemn); blat.position.y = 1; banc.add(blat);
  for (const [x, z] of [[-0.55, -1.15], [0.55, -1.15], [-0.55, 1.15], [0.55, 1.15]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.1), fier); p.position.set(x, 0.5, z); banc.add(p); }
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.3), new THREE.MeshStandardMaterial({ map: texPlan(THREE), roughness: 0.75, emissive: 0x1d5f96, emissiveIntensity: 0.25 })); plan.rotation.x = -Math.PI / 2; plan.rotation.z = Math.PI / 2 + 0.06; plan.position.set(0.08, 1.06, 0.15); banc.add(plan); marcheaza(plan, 'bilet');
  const lampa = new THREE.Group(); lampa.position.set(-0.42, 1.05, -0.92); banc.add(lampa);
  lampa.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 20), alama)); const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 10), alama); tl.position.y = 0.35; lampa.add(tl);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffd28a })); bl.position.y = 0.76; lampa.add(bl);
  const lumDulap = new THREE.PointLight(0xffc27a, 7, 6, 1.5); lumDulap.position.set(-4.9, 2.5, -3.5); scene.add(lumDulap);
  const lumB = new THREE.PointLight(0xffbf72, 3.5, 4.5, 1.7); lumB.position.set(-0.3, 1.9, -0.7); banc.add(lumB);
  const cheieF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.72), fier); cheieF.position.set(0.1, 1.08, -0.85); cheieF.rotation.y = 0.5; banc.add(cheieF);
  for (const [x, z, r] of [[0.28, 1.05, 0.13], [-0.1, 1.08, 0.09]]) { const g = new THREE.Mesh(geoRoata(THREE, r, 9, 0.04, true), alama); g.rotation.x = -Math.PI / 2; g.position.set(x, 1.08, z); banc.add(g); }

  // ---------- ENIGMA 2: mecanismul cu roata lipsa (est) ----------
  const mec = new THREE.Group(); mec.position.set(W - 0.12, 0, 0.2); mec.rotation.y = -Math.PI / 2; scene.add(mec);
  const placaFond = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.1, 0.1), negru); placaFond.position.set(0, 2.15, 0); mec.add(placaFond); marcheaza(placaFond, 'mecanism');
  for (const [x, y] of [[-2.2, 3.6], [2.2, 3.6], [-2.2, 0.7], [2.2, 0.7]]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), alama); n.position.set(x, y, 0.08); mec.add(n); }
  const rA = adaugaRoata(0.62, 15, -1.23, 2.45, 0.14, 0, alama, mec), rC = adaugaRoata(0.62, 15, 1.23, 2.45, 0.14, 0, alama, mec); marcheaza(rA, 'mecanism'); marcheaza(rC, 'mecanism');
  const axGol = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 16), cupru); axGol.rotation.x = Math.PI / 2; axGol.position.set(0, 2.45, 0.16); mec.add(axGol); marcheaza(axGol, 'mecanism');
  const inelGol = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.022, 8, 44), new THREE.MeshBasicMaterial({ color: 0xffb03a })); inelGol.position.set(0, 2.45, 0.1); mec.add(inelGol);
  const rB = new THREE.Mesh(geoRoata(THREE, 0.62, 15, 0.14, slab), new THREE.MeshStandardMaterial({ color: 0xffc64d, metalness: 0.8, roughness: 0.28, emissive: 0x5a3400, emissiveIntensity: 0.35 })); rB.position.set(0, 2.45, 0.14); rB.rotation.z = Math.PI / 15; rB.visible = false; mec.add(rB); marcheaza(rB, 'mecanism');
  const cilindru = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.05, 16), cupru); cilindru.rotation.z = Math.PI / 2; cilindru.position.set(-1.1, 1.1, 0.25); mec.add(cilindru);
  const tija = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 12), alama); tija.rotation.z = Math.PI / 2; tija.position.set(0.05, 1.1, 0.25); mec.add(tija);
  const capP = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.24), fier); capP.position.set(0.7, 1.1, 0.25); mec.add(capP);
  const placa1924 = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.5), new THREE.MeshStandardMaterial({ map: texPlaca(THREE), metalness: 0.75, roughness: 0.35, emissive: 0x5a3400, emissiveIntensity: 0.3 })); placa1924.position.set(1.45, 1.1, 0.07); mec.add(placa1924); marcheaza(placa1924, 'placa');

  // ---------- cazanul si focarul (sud) ----------
  const cazan = new THREE.Group(); cazan.position.set(0, 0, 4.35); scene.add(cazan);
  const corpC = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 3.2, 40), new THREE.MeshStandardMaterial({ map: texCazan(THREE), metalness: 0.82, roughness: 0.38 })); corpC.position.y = 1.9; cazan.add(corpC);
  const domC = new THREE.Mesh(new THREE.SphereGeometry(1.3, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), cupru); domC.position.y = 3.5; domC.scale.y = 0.42; cazan.add(domC);
  for (const y of [0.4, 1.75, 3.45]) { const b = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.055, 10, 56), alama); b.rotation.x = Math.PI / 2; b.position.y = y; cazan.add(b); }
  marcheaza(corpC, 'cazan');
  const FZ = -1.32;
  const ramaF = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.08, 12, 40), alama); ramaF.position.set(0, 1.0, FZ - 0.02); cazan.add(ramaF);
  const focM = new THREE.MeshBasicMaterial({ map: texFoc(THREE) });
  const foc = new THREE.Mesh(new THREE.CircleGeometry(0.5, 36), focM); foc.rotation.y = Math.PI; foc.position.set(0, 1.0, FZ + 0.02); cazan.add(foc);
  const pivF = new THREE.Group(); pivF.position.set(-0.52, 1.0, FZ - 0.08); cazan.add(pivF);
  const usaF = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 36), fier); usaF.rotation.x = Math.PI / 2; usaF.position.x = 0.52; pivF.add(usaF);
  const manF = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.07), alama); manF.position.set(0.52, 0, -0.08); pivF.add(manF);
  marcheaza(pivF, 'cazan');
  const cartela = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.025), new THREE.MeshStandardMaterial({ map: texCartela(THREE), emissive: 0xffc680, emissiveIntensity: 0.35, roughness: 0.6 })); cartela.rotation.y = Math.PI; cartela.position.set(0, 1.0, FZ - 0.14); cartela.visible = false; cazan.add(cartela); marcheaza(cartela, 'cartela');
  const manoM = cadran(THREE, 0.5, 3, 0xf0b552, alama, fier); manoM.grup.rotation.y = Math.PI; manoM.grup.position.set(0, 2.72, -1.33); cazan.add(manoM.grup); manoM.ac.rotation.z = unghiAc(3); marcheaza(manoM.grup, 'manometru');

  // ---------- bobina Tesla (nord-est) ----------
  const tesla = new THREE.Group(); tesla.position.set(5.25, 0, -4.15); scene.add(tesla);
  const bazaT = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.9, 0.5, 32), alama); bazaT.position.y = 0.25; tesla.add(bazaT);
  const miezT = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 2.7, 20), negru); miezT.position.y = 1.85; tesla.add(miezT);
  const inele = [];
  for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42 - k * 0.012, 0.042, 10, 36), new THREE.MeshBasicMaterial({ color: 0x8fe9ff })); m.rotation.x = Math.PI / 2; m.position.y = 0.72 + k * 0.32; tesla.add(m); inele.push(m); }
  const bila = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 20), new THREE.MeshStandardMaterial({ color: 0xe0f7ff, metalness: 0.95, roughness: 0.12, emissive: 0x2a93c2, emissiveIntensity: 0.65 })); bila.position.y = 3.4; tesla.add(bila);
  const lovT = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.8, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); lovT.position.y = 1.9; tesla.add(lovT);
  marcheaza(tesla, 'tesla');
  const ARC = slab ? 2 : 4, arce = [];
  for (let k = 0; k < ARC; k++) { const g = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 8 }, () => new THREE.Vector3())); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xbff4ff, transparent: true })); l.position.y = 3.4; tesla.add(l); arce.push(l); }

  // ---------- hublou spre stele (est, sus) si armila SF ----------
  const hublou = new THREE.Group(); hublou.position.set(W - 0.06, 3.95, -3.6); hublou.rotation.y = -Math.PI / 2; scene.add(hublou);
  hublou.add(new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.1, 12, 44), alama)); const sp = new THREE.Mesh(new THREE.CircleGeometry(0.68, 40), new THREE.MeshBasicMaterial({ map: texSpatiu(THREE) })); sp.position.z = -0.02; hublou.add(sp);
  const armila = new THREE.Group(); armila.position.set(0, 3.75, -0.6); scene.add(armila);
  const inA = [0.82, 0.62, 0.44].map((r, k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 52), k % 2 ? cupru : alama); armila.add(m); return m; });
  const nucleu = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ color: 0xffcf7a })); armila.add(nucleu);
  const lant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), fier); lant.position.y = 1.15; armila.add(lant);

  // ---------- becuri cu filament ----------
  for (const [x, z, h] of [[-3.8, -3.4, 1.15], [3.2, -2.8, 1.35], [-3.2, 2.1, 1.3], [3.5, 3.0, 1.1], [0, 2.0, 0.95], [-1.9, -3.1, 1.0]]) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h, 6), negru); f.position.set(x, H - h / 2, z); scene.add(f);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffc26e })); b.position.set(x, H - h - 0.08, z); scene.add(b);
  }

  // ---------- abur ----------
  const texAb = texAbur(THREE), aburi = [];
  const SURSE = [[-6.5, 0.8, 5.5], [6.4, 1.6, 4.6], [-2.4, 3.5, -5.65], [1.1, 3.7, 3.2], [6.3, 0.8, -1.9], [-6.1, 4.0, 4.0]];
  const NR = slab ? 16 : 34;
  for (let i = 0; i < NR; i++) { const m = new THREE.SpriteMaterial({ map: texAb, transparent: true, opacity: 0, depthWrite: false }); const s = new THREE.Sprite(m); const o = SURSE[i % SURSE.length]; s.userData = { o, faza: i / NR * 7.3 % 1, viteza: 0.09 + (i % 5) * 0.018 }; scene.add(s); aburi.push(s); }
  const jetAbur = { t: 0 };

  // ---------- stare si animatie ----------
  let mecPornit = false, unghiMec = 0, dulapT = 0, dulapU = 0, focT = 0, focU = 0, usaT = 0, usaU = 0;
  function update(t, dt) {
    const pulsFoc = 1 + Math.sin(t * 9) * 0.1 + Math.sin(t * 17) * 0.07;
    lumFoc.intensity = (focT ? 13 : 6) * pulsFoc; lumSus.intensity = 16 + Math.sin(t * 1.1) * 0.8;
    for (const r of roti) r.m.rotation.z += r.viteza * dt;
    if (mecPornit) { unghiMec += dt * 1.2; rA.rotation.z = unghiMec; rB.rotation.z = -unghiMec + Math.PI / 15; rC.rotation.z = unghiMec; const p = Math.sin(unghiMec * 2.2) * 0.26; tija.position.x = 0.05 + p; capP.position.x = 0.7 + p; }
    inelGol.material.opacity = 1; inelGol.scale.setScalar(1 + Math.sin(t * 3) * 0.035); inelGol.visible = !rB.visible;
    for (const v of Object.values(vane)) {
      v.unghi += (v.tinta - v.unghi) * Math.min(1, dt * 4); v.r.rotation.z = v.unghi;
      v.val += (v.valTinta - v.val) * Math.min(1, dt * 3); v.ac.rotation.z = unghiAc(v.val) + Math.sin(t * 13 + v.valoare) * 0.008;
    }
    dulapU += (dulapT - dulapU) * Math.min(1, dt * 2.6); pivD.rotation.y = dulapU;
    focU += (focT - focU) * Math.min(1, dt * 3); pivF.rotation.y = focU;
    usaU += (usaT - usaU) * Math.min(1, dt * 1.3); usaPivot.rotation.y = usaU; if (usaT) volan.rotation.z -= dt * 3;
    if (roata.visible) { roata.rotation.x = t * 1.3; roata.position.y = 1.56 + Math.sin(t * 2) * 0.03; }
    tesla.children.forEach(() => {}); inele.forEach((r, k) => { r.material.color.setHSL(0.53, 1, 0.68 + 0.2 * Math.sin(t * 5 - k * 0.9)); });
    arce.forEach((l, k) => {
      if (Math.floor(t * 12 + k * 3) % 3 === 0 || Math.random() < 0.3) {
        const a = l.geometry.attributes.position, un = k * 1.7 + t * 3, cap = new THREE.Vector3(Math.cos(un) * 1.05, -0.5 + Math.sin(t * 2 + k) * 0.5, Math.sin(un) * 1.05);
        for (let i = 0; i < 8; i++) { const f = i / 7, sar = i && i < 7 ? 0.11 : 0; a.setXYZ(i, cap.x * f + (Math.random() - 0.5) * sar, cap.y * f + (Math.random() - 0.5) * sar, cap.z * f + (Math.random() - 0.5) * sar); }
        a.needsUpdate = true; l.visible = true;
      } else l.visible = false;
    });
    lumTesla.intensity = 2.6 + Math.random() * 1.6;
    armila.rotation.y = t * 0.2; inA[0].rotation.x = t * 0.45; inA[1].rotation.y = t * 0.75; inA[2].rotation.x = -t * 0.95; nucleu.rotation.y = t;
    jetAbur.t = Math.max(0, jetAbur.t - dt);
    for (const s of aburi) { const u = s.userData, f = (t * u.viteza + u.faza) % 1; s.position.set(u.o[0] + Math.sin(f * 6 + u.faza * 9) * 0.28, u.o[1] + f * 1.8, u.o[2] + Math.cos(f * 5 + u.faza * 8) * 0.18); s.scale.setScalar(0.32 + f * 1.45); s.material.opacity = Math.sin(f * Math.PI) * (jetAbur.t > 0 ? 0.3 : 0.18); }
  }

  return {
    update, clic, vane,
    invarteVana(nume) { const v = vane[nume]; v.tinta += Math.PI * 1.5; v.valTinta = v.valoare; v.deschisa = true; },
    respinge(nume) { const v = vane[nume]; v.tinta += 0.45; setTimeout(() => { v.tinta -= 0.45; }, 260); },
    jet() { jetAbur.t = 3; },
    deschideDulap() { dulapT = -1.75; roata.visible = true; },
    iaRoata() { roata.visible = false; },
    monteazaRoata() { rB.visible = true; mecPornit = true; },
    deschideFocar() { focT = -1.9; cartela.visible = true; },
    iaCartela() { cartela.visible = false; },
    deschideUsa() { usaT = -1.65; },
    luminiFinal() { lumina.material.color.set(0xffffff); lumSus.color.set(0xfff0d0); },
  };
}

function unghiAc(v) { return 1.1 * Math.PI / 2 - (v / 10) * 1.1 * Math.PI; }
function cadran(THREE, r, val, col, alama, fier) {
  const grup = new THREE.Group();
  const corp = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 40), fier); corp.rotation.x = Math.PI / 2; grup.add(corp);
  const rama = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 10, 44), alama); rama.position.z = 0.06; grup.add(rama);
  const fata = new THREE.Mesh(new THREE.CircleGeometry(r - 0.02, 40), new THREE.MeshStandardMaterial({ map: texCadran(THREE, val, col), roughness: 0.55, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0.06 })); fata.position.z = 0.065; grup.add(fata);
  const ac = new THREE.Group(); ac.position.z = 0.085; grup.add(ac);
  const lama = new THREE.Mesh(new THREE.BoxGeometry(0.028, r * 0.76, 0.012), new THREE.MeshBasicMaterial({ color: 0xc61f1f })); lama.position.y = r * 0.34; ac.add(lama);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), alama); c.rotation.x = Math.PI / 2; ac.add(c);
  return { grup, ac };
}
function geoRoata(THREE, r, dinti, gros, simplu) {
  const s = new THREE.Shape(), rD = r * 0.86, n = dinti;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, p = Math.PI * 2 / n, pts = [[rD, a - p * 0.25], [r, a - p * 0.13], [r, a + p * 0.13], [rD, a + p * 0.25]];
    pts.forEach(([q, u], k) => { const x = Math.cos(u) * q, y = Math.sin(u) * q; if (!i && !k) s.moveTo(x, y); else s.lineTo(x, y); });
  }
  s.closePath();
  const gaura = (x, y, q) => { const h = new THREE.Path(); h.absarc(x, y, q, 0, Math.PI * 2, true); s.holes.push(h); };
  gaura(0, 0, r * 0.11);
  if (r > 0.3) { const k = simplu ? 4 : 6; for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2; gaura(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.16); } }
  const g = new THREE.ExtrudeGeometry(s, { depth: gros, bevelEnabled: false, curveSegments: simplu ? 8 : 14 }); g.translate(0, 0, -gros / 2); return g;
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tx(THREE, c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function nituri(g, x0, y0, x1, y1, pas, r = 5) { for (let x = x0; x <= x1 + 1; x += pas) for (let y = y0; y <= y1 + 1; y += pas) { if (x !== x0 && x < x1 && y !== y0 && y < y1) continue; const u = g.createRadialGradient(x - 1, y - 1, 1, x, y, r); u.addColorStop(0, '#e8bd7a'); u.addColorStop(1, '#3a2010'); g.fillStyle = u; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
function texPanou(THREE) {
  return tx(THREE, cv(512, 512, (g, w, h) => {
    const r = mulberry(5);
    for (const [x, y, ww, hh] of [[0, 0, 256, 256], [256, 0, 256, 256], [0, 256, 256, 256], [256, 256, 256, 256]]) {
      const u = g.createLinearGradient(x, y, x + ww, y + hh), b = 90 + r() * 26; u.addColorStop(0, `rgb(${b + 58},${b - 26},${b - 56})`); u.addColorStop(1, `rgb(${b + 20},${b - 42},${b - 62})`); g.fillStyle = u; g.fillRect(x, y, ww, hh);
      for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '40,160,130' : '25,12,6'},${r() * 0.1})`; g.beginPath(); g.ellipse(x + r() * ww, y + r() * hh, 4 + r() * 26, 3 + r() * 13, r() * 3, 0, 7); g.fill(); }
      g.strokeStyle = '#2a170c'; g.lineWidth = 5; g.strokeRect(x + 3, y + 3, ww - 6, hh - 6); nituri(g, x + 18, y + 18, x + ww - 18, y + hh - 18, 44);
    }
  }), true);
}
function texPodea(THREE) {
  const t = tx(THREE, cv(512, 512, (g, w, h) => {
    const r = mulberry(8);
    for (let i = 0; i < 6; i++) { const b = 44 + r() * 26; g.fillStyle = `rgb(${b + 26},${b + 4},${b - 12})`; g.fillRect(0, i * 85, w, 83); g.strokeStyle = 'rgba(15,8,4,.55)'; for (let k = 0; k < 12; k++) { const y = i * 85 + r() * 80; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + r() * 9 - 4, 340, y + r() * 9 - 4, w, y); g.stroke(); } }
    g.fillStyle = '#272220'; g.fillRect(0, 170, w, 85); g.strokeStyle = '#0d0b0a'; g.lineWidth = 7; for (let x = -85; x < w; x += 38) { g.beginPath(); g.moveTo(x, 170); g.lineTo(x + 85, 255); g.moveTo(x + 85, 170); g.lineTo(x, 255); g.stroke(); }
    g.fillStyle = '#c9963f'; g.fillRect(0, 164, w, 7); g.fillRect(0, 254, w, 7);
  }), true); t.repeat.set(3, 3); return t;
}
function texSpatiu(THREE) { return tx(THREE, cv(512, 512, (g, w, h) => { const u = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.62); u.addColorStop(0, '#fff5d6'); u.addColorStop(0.2, '#ffc56d'); u.addColorStop(0.5, '#5a3580'); u.addColorStop(1, '#0a0b28'); g.fillStyle = u; g.fillRect(0, 0, w, h); const r = mulberry(3); for (let i = 0; i < 170; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 2.1, 0, 7); g.fill(); } })); }
function texEcluza(THREE) { return tx(THREE, cv(512, 512, (g, w, h) => { g.fillStyle = '#5b4c3e'; g.fillRect(0, 0, w, h); const c = w / 2; for (let k = 0; k < 12; k++) { g.save(); g.translate(c, c); g.rotate(k / 12 * Math.PI * 2); g.fillStyle = k % 2 ? '#a7743a' : '#6e4a2a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-54, -255); g.lineTo(54, -255); g.closePath(); g.fill(); g.restore(); } g.strokeStyle = '#e0ad56'; g.lineWidth = 12; g.beginPath(); g.arc(c, c, 235, 0, 7); g.stroke(); g.beginPath(); g.arc(c, c, 150, 0, 7); g.stroke(); g.fillStyle = '#ffd98b'; g.font = '900 34px Georgia,serif'; g.textAlign = 'center'; g.fillText('PASSERELLE', c, 70); g.fillText('N · 2', c, 465); })); }
function texDulap(THREE) { return tx(THREE, cv(256, 512, (g, w, h) => { g.fillStyle = '#6d4427'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a170c'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); nituri(g, 30, 30, w - 30, h - 30, 48); g.fillStyle = '#e8c17c'; g.fillRect(58, 100, 140, 72); g.fillStyle = '#29190e'; g.font = '900 30px Georgia,serif'; g.textAlign = 'center'; g.fillText('♨ 2·5·8', w / 2, 146); })); }
function texPlan(THREE) { return tx(THREE, cv(420, 580, (g, w, h) => { g.fillStyle = '#1b4f86'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8d6ff'; g.lineWidth = 2; for (let x = 0; x < w; x += 30) { g.globalAlpha = 0.18; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.globalAlpha = 1; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#eaf6ff'; g.font = '900 34px Georgia,serif'; g.textAlign = 'center'; g.fillText('2 → 5 → 8', w / 2, 76); g.lineWidth = 4; for (const [x, y, r] of [[120, 250, 74], [250, 250, 56], [190, 390, 88]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.2, 0, 7); g.stroke(); for (let k = 0; k < 14; k++) { const a = k / 14 * 7; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9)); g.stroke(); } } })); }
function texPlaca(THREE) { return tx(THREE, cv(420, 200, (g, w, h) => { g.fillStyle = '#b98b3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2410'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#24160a'; g.textAlign = 'center'; g.font = '700 30px Georgia,serif'; g.fillText('MACHINE FABRIKQ', w / 2, 72); g.font = '900 76px Georgia,serif'; g.fillText('1924', w / 2, 160); })); }
function texCazan(THREE) { const t = tx(THREE, cv(1024, 512, (g, w, h) => { const r = mulberry(4); for (let i = 0; i < 8; i++) { const b = 112 + r() * 34; g.fillStyle = `rgb(${b + 44},${b - 40},${b - 72})`; g.fillRect(i * 128, 0, 128, h); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(i * 128, 0, 5, h); for (let y = 16; y < h; y += 39) { g.fillStyle = '#e4b576'; g.beginPath(); g.arc(i * 128 + 18, y, 5, 0, 7); g.fill(); } } })); return t; }
function texFoc(THREE) { return tx(THREE, cv(256, 256, (g, w, h) => { const u = g.createRadialGradient(w / 2, h * 0.65, 8, w / 2, h / 2, 130); u.addColorStop(0, '#fff2a8'); u.addColorStop(0.4, '#ff9a26'); u.addColorStop(1, '#651002'); g.fillStyle = u; g.fillRect(0, 0, w, h); })); }
function texCartela(THREE) { return tx(THREE, cv(320, 210, (g, w, h) => { g.fillStyle = '#e6d3a4'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a2a10'; g.font = '900 26px Georgia,serif'; g.fillText('CODE ⚙', 16, 38); const r = mulberry(4); for (let y = 58; y < h - 10; y += 26) for (let x = 18; x < w - 12; x += 24) if (r() > 0.55) g.fillRect(x, y, 12, 17); })); }
function texAbur(THREE) { const t = new THREE.CanvasTexture(cv(128, 128, (g, w, h) => { const u = g.createRadialGradient(64, 64, 2, 64, 64, 62); u.addColorStop(0, 'rgba(255,245,230,.82)'); u.addColorStop(0.5, 'rgba(235,225,212,.26)'); u.addColorStop(1, 'rgba(230,220,210,0)'); g.fillStyle = u; g.fillRect(0, 0, w, h); })); return t; }
function texCadran(THREE, val, col) {
  return tx(THREE, cv(320, 320, (g, w, h) => {
    const c = w / 2, hex = '#' + col.toString(16).padStart(6, '0'); g.fillStyle = '#f0e3c6'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    g.lineWidth = 16; g.strokeStyle = hex; g.beginPath(); g.arc(c, c, 142, 0, 7); g.stroke();
    g.strokeStyle = '#25180c'; g.fillStyle = '#25180c'; g.font = '800 25px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 - 1.1 * Math.PI / 2 + (k / 10) * 1.1 * Math.PI, x = Math.cos(a), y = Math.sin(a); g.lineWidth = k % 5 ? 3 : 6; g.beginPath(); g.moveTo(c + x * 124, c + y * 124); g.lineTo(c + x * 106, c + y * 106); g.stroke(); if (k % 2 === 0 || k === 5) g.fillText(String(k), c + x * 86, c + y * 86); }
    g.font = '900 56px Georgia,serif'; g.fillStyle = '#7a2013'; g.fillText(String(val), c, c + 86);
  }));
}
