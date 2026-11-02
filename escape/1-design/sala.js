// Stratul 1 - DESIGN: interiorul navei (episodul 1), stil Art Deco retro-futurist:
// panouri metalice cu brauri aurii, motive "soare rasare", chevroane, coaste curbe de carena, neon, hublou spre stele.
// Obiectele enigmelor: arhiva cu cartuse colorate, capsula de marfa, cronometrul de bord, miezul reactorului, 3 ecrane holo, ecluza cu cifru.
export function construiesteSala(THREE, scene, { slab }) {
  const clic = [];
  const marcheaza = (obj, id) => { obj.traverse(o => { if (o.isMesh) { o.userData.id = id; clic.push(o); } }); };

  scene.background = new THREE.Color(0x05070d);
  scene.fog = new THREE.Fog(0x05070d, 14, 30);

  // ---------- materiale ----------
  const panou = new THREE.MeshStandardMaterial({ map: texPanouDeco(THREE), metalness: 0.55, roughness: 0.45 });
  const podeaM = new THREE.MeshStandardMaterial({ map: texPodeaDeco(THREE), metalness: 0.5, roughness: 0.4 });
  const aur = new THREE.MeshStandardMaterial({ color: 0xd9a93c, metalness: 0.95, roughness: 0.25 });
  const alama = new THREE.MeshStandardMaterial({ color: 0xb8893e, metalness: 0.9, roughness: 0.35 });
  const negruLac = new THREE.MeshStandardMaterial({ color: 0x14161f, metalness: 0.6, roughness: 0.3 });
  const crem = new THREE.MeshStandardMaterial({ color: 0xe9dfc8, metalness: 0.2, roughness: 0.5 });
  const neonCyan = new THREE.MeshBasicMaterial({ color: 0x5fe8ff });
  const neonAur = new THREE.MeshBasicMaterial({ color: 0xffc35a });

  // ---------- coca: 14 x 12, inalta 5 ----------
  const W = 7, D = 6, H = 5;
  const podea = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, D * 2), podeaM); podea.rotation.x = -Math.PI / 2; scene.add(podea);
  const perete = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), panou.clone()); m.material.map = panou.map.clone(); m.material.map.repeat.set(w / 2.5, 1); m.material.map.needsUpdate = true; m.position.set(x, H / 2, z); m.rotation.y = ry; scene.add(m); };
  perete(W * 2, 0, -D, 0); perete(W * 2, 0, D, Math.PI); perete(D * 2, -W, 0, Math.PI / 2); perete(D * 2, W, 0, -Math.PI / 2);
  const tavan = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, D * 2), negruLac); tavan.rotation.x = Math.PI / 2; tavan.position.y = H; scene.add(tavan);
  // coaste curbe de carena (arce aurii) + benzi de neon pe tavan
  for (let i = -2; i <= 2; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(W, 0.12, 8, 48, Math.PI), aur); arc.scale.y = 0.18; arc.position.set(0, H - 0.05, i * 2.5); scene.add(arc);
    const n = new THREE.Mesh(new THREE.BoxGeometry(W * 2 - 0.4, 0.04, 0.06), neonCyan); n.position.set(0, H - 0.08, i * 2.5 + 1.25); scene.add(n);
  }
  // brau de neon la baza peretilor
  for (const [w, x, z, ry] of [[W * 2, 0, -D + 0.03, 0], [W * 2, 0, D - 0.03, 0], [D * 2, -W + 0.03, 0, Math.PI / 2], [D * 2, W - 0.03, 0, Math.PI / 2]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.05), neonAur); b.position.set(x, 0.3, z); b.rotation.y = ry; scene.add(b);
  }
  // medalion Art Deco pe podea (soare rasare)
  const medalion = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), new THREE.MeshStandardMaterial({ map: texSoare(THREE), metalness: 0.7, roughness: 0.35 })); medalion.rotation.x = -Math.PI / 2; medalion.position.set(0, 0.01, 0.6); scene.add(medalion);

  // ---------- lumini ----------
  scene.add(new THREE.HemisphereLight(0x8fb4ff, 0x20140a, 0.45));
  const lumSus = new THREE.PointLight(0xbfe6ff, 10, 16, 1.4); lumSus.position.set(0, H - 0.6, 0); scene.add(lumSus);
  const lumAur = new THREE.PointLight(0xffc36a, 4, 10, 1.6); lumAur.position.set(0, 1.2, 4); scene.add(lumAur);

  // ---------- hublou spre stele (peretele sud, sus) ----------
  const hublou = new THREE.Group(); hublou.position.set(0, 3.5, D - 0.05); hublou.rotation.y = Math.PI;
  const ramaH = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 12, 48), aur); hublou.add(ramaH);
  const spatiu = new THREE.Mesh(new THREE.CircleGeometry(0.92, 48), new THREE.MeshBasicMaterial({ map: texSpatiu(THREE) })); spatiu.position.z = -0.02; hublou.add(spatiu);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.35, 0.05), aur); r.position.set(Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0); r.rotation.z = a + Math.PI / 2; hublou.add(r); }
  scene.add(hublou);

  // ---------- ENIGMA 1: arhiva cu cartuse de date (peretele vest) ----------
  const bib = new THREE.Group(); bib.position.set(-W + 0.45, 0, -0.6);
  const corp = new THREE.Group(); bib.add(corp);           // raft deschis in fata: spate + laterale + capac
  const spate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.4, 4.2), negruLac); spate.position.set(-0.36, 1.7, 0); corp.add(spate);
  for (const zz of [-2.08, 2.08]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.4, 0.08), negruLac); l.position.set(0, 1.7, zz); corp.add(l); }
  const capB = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 4.2), negruLac); capB.position.set(0, 3.4, 0); corp.add(capB);
  const fundal = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.2), new THREE.MeshBasicMaterial({ color: 0x0c2a3a })); fundal.rotation.y = Math.PI / 2; fundal.position.set(-0.31, 1.7, 0); corp.add(fundal);
  const fronton = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.7), new THREE.MeshStandardMaterial({ map: texChevron(THREE), metalness: 0.8, roughness: 0.3 })); fronton.rotation.y = Math.PI / 2; fronton.position.set(0.41, 3.15, 0); bib.add(fronton);
  for (const y of [0.75, 1.5, 2.25]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 4.0), alama); r.position.set(0.06, y, 0); bib.add(r); const n = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 3.9), neonCyan); n.position.set(0.42, y + 0.04, 0); bib.add(n); }
  const rnd = mulberry(11), carti = {};
  for (const y of [0.78, 2.28]) { let z = -1.9; while (z < 1.9) { const w = 0.14, h = 0.42; const c = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, w), new THREE.MeshStandardMaterial({ color: 0x2a2f3c, metalness: 0.6, roughness: 0.35 })); c.position.set(0.14, y + h / 2, z + w / 2); bib.add(c); const led = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.03, 0.05), rnd() > 0.5 ? neonCyan : neonAur); led.position.set(0.36, y + 0.34, z + w / 2); bib.add(led); z += w + 0.04; } }
  const speciale = [['vert', 0x2fd86a], ['rouge', 0xff3348], ['bleu', 0x3f7dff], ['jaune', 0xffd83a], ['orange', 0xff8a2a]];
  let z = -1.85;
  for (let i = 0; i < 12; i++) {
    const w = 0.17, h = 0.5; let mesh;
    if (i >= 3 && i < 8) {
      const [nume, col] = speciale[i - 3];
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, h, w), new THREE.MeshStandardMaterial({ color: col, metalness: 0.3, roughness: 0.25, emissive: col, emissiveIntensity: 0.45 }));
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, w + 0.01), aur); cap.position.set(0.23, 0.18, 0); mesh.add(cap);
      mesh.userData.x0 = 0.14; carti[nume] = mesh; marcheaza(mesh, 'carte_' + nume);
    } else mesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, h - 0.06, w), new THREE.MeshStandardMaterial({ color: 0x2a2f3c, metalness: 0.6, roughness: 0.35 }));
    mesh.position.set(0.14, 1.53 + h / 2, z + w / 2); bib.add(mesh); z += w + 0.03;
  }
  const sertar = new THREE.Group(); sertar.position.set(0.2, 0.38, 0);
  sertar.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 1.4), alama));
  const fataS = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.32), new THREE.MeshStandardMaterial({ map: texChevron(THREE), metalness: 0.8, roughness: 0.3 })); fataS.rotation.y = Math.PI / 2; fataS.position.x = 0.311; sertar.add(fataS);
  const cheie = cardAcces(THREE, aur); cheie.position.set(0.05, 0.18, 0); cheie.visible = false; sertar.add(cheie); marcheaza(cheie, 'cheie');
  bib.add(sertar); scene.add(bib); marcheaza(corp, 'biblioteca');
  const lumBib = new THREE.PointLight(0x9fe8ff, 5, 6, 1.6); lumBib.position.set(-W + 2.2, 2.2, -0.6); scene.add(lumBib);

  // consola cu mesajul (biletul)
  const masa = new THREE.Group(); masa.position.set(-W + 0.9, 0, 2.4);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.9, 6), aur); col.position.y = 0.45; masa.add(col);
  const blat = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.45, 0.06, 6), negruLac); blat.position.y = 0.92; masa.add(blat);
  const bilet = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.28), new THREE.MeshBasicMaterial({ map: texEcranMic(THREE) })); bilet.rotation.x = -Math.PI / 2 + 0.5; bilet.position.set(0, 1.02, 0); masa.add(bilet);
  scene.add(masa); marcheaza(bilet, 'bilet');

  // ---------- ENIGMA 2: capsula de marfa ----------
  const cufar = new THREE.Group(); cufar.position.set(-2.6, 0, -3.3); cufar.rotation.y = 0.35;
  const cBaza = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 0.8), crem); cBaza.position.y = 0.3; cufar.add(cBaza);
  for (const x of [-0.5, 0, 0.5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.82), aur); b.position.set(x, 0.31, 0); cufar.add(b); }
  const capacPivot = new THREE.Group(); capacPivot.position.set(0, 0.6, -0.4); cufar.add(capacPivot);
  const capac = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.3, 24, 1, false, 0, Math.PI), crem); capac.rotation.z = Math.PI / 2; capac.rotation.y = Math.PI / 2; capac.position.z = 0.4; capacPivot.add(capac);
  const lacat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.04), new THREE.MeshBasicMaterial({ color: 0xff3348 })); lacat.position.set(0, 0.48, 0.42); cufar.add(lacat);
  const pergament = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 16), new THREE.MeshBasicMaterial({ color: 0x5fe8ff })); pergament.rotation.z = Math.PI / 2; pergament.position.set(0, 0.72, 0); pergament.visible = false; cufar.add(pergament);
  scene.add(cufar); marcheaza(cufar, 'cufar'); marcheaza(pergament, 'pergament');

  // ---------- ENIGMA 3a: cronometrul de bord oprit la 7 (peretele est) ----------
  const ceas = new THREE.Group(); ceas.position.set(W - 0.3, 0, 3.0); ceas.rotation.y = -Math.PI / 2;
  const cc = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.9, 0.4), negruLac); cc.position.y = 1.45; ceas.add(cc);
  const coroana = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.55, 0.6, 3), aur); coroana.position.y = 3.2; coroana.rotation.y = Math.PI / 6; ceas.add(coroana);
  const cadran = new THREE.Mesh(new THREE.CircleGeometry(0.42, 48), new THREE.MeshStandardMaterial({ map: texCadranDeco(THREE, 7, 0), roughness: 0.4 })); cadran.position.set(0, 2.3, 0.21); ceas.add(cadran);
  const ramaC = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 8, 48), aur); ramaC.position.set(0, 2.3, 0.21); ceas.add(ramaC);
  for (let k = 0; k < 5; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.8 - k * 0.12, 0.04, 0.02), neonAur); d.position.set(0, 1.4 - k * 0.18, 0.21); ceas.add(d); }
  scene.add(ceas); marcheaza(ceas, 'ceas');

  // ---------- ENIGMA 3b: miezul reactorului cu placa 1865 (peretele est) ----------
  const sem = new THREE.Group(); sem.position.set(W - 0.35, 0, -2.0); sem.rotation.y = -Math.PI / 2;
  const cadru = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 0.5), negruLac); cadru.position.y = 1.5; sem.add(cadru);
  const fereastraR = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), new THREE.MeshBasicMaterial({ color: 0x0a1a2a })); fereastraR.position.set(0, 1.9, 0.26); sem.add(fereastraR);
  const ramaR = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.08, 10, 48), aur); ramaR.position.set(0, 1.9, 0.26); sem.add(ramaR);
  const miez = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), new THREE.MeshBasicMaterial({ color: 0x7ff6ff })); miez.position.set(0, 1.9, 0.12); sem.add(miez);
  const inele = [0, 1, 2].map(k => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.48 + k * 0.08, 0.015, 6, 40), neonAur); r.position.set(0, 1.9, 0.12); sem.add(r); return r; });
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), new THREE.MeshStandardMaterial({ map: texInscriptieDeco(THREE, '· 1865 ·'), metalness: 0.8, roughness: 0.3 })); placa.position.set(0, 0.75, 0.26); sem.add(placa);
  scene.add(sem); marcheaza(placa, 'semineu'); marcheaza(cadru, 'semineu');
  const lumMiez = new THREE.PointLight(0x7ff6ff, 6, 8, 1.6); lumMiez.position.set(W - 1.0, 1.9, -2.0); scene.add(lumMiez);

  // ---------- ENIGMA 3c: trei ecrane holo cu simboluri (peretele sud) ----------
  const tablouri = [[['♥'], '#3a0a14'], [['♠', '♣'], '#06251a'], [['♥', '♦', '♥', '♥'], '#0a1438']];
  tablouri.forEach(([simb, fond], i) => {
    const g = new THREE.Group(); g.position.set(-3.6 + i * 3.6, 2.0, D - 0.06); g.rotation.y = Math.PI;
    const rama = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.9, 0.08), aur); g.add(rama);
    const ecran = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), new THREE.MeshBasicMaterial({ map: texTablou(THREE, simb, fond) })); ecran.position.z = 0.05; g.add(ecran);
    const evantai = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24, 0, Math.PI), aur); evantai.position.set(0, 0.95, 0.03); g.add(evantai);
    scene.add(g); marcheaza(g, 'tablou' + (i + 1));
  });

  // ---------- ecluza cu cifru (peretele nord) ----------
  const usaPivot = new THREE.Group(); usaPivot.position.set(-0.8, 0, -D + 0.08);
  const usa = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.9, 0.12), new THREE.MeshStandardMaterial({ map: texEcluza(THREE), metalness: 0.7, roughness: 0.3 })); usa.position.set(0.8, 1.45, 0); usaPivot.add(usa);
  scene.add(usaPivot);
  const tocUsa = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.4, 0.1), aur); tocUsa.position.set(0, 1.7, -D + 0.02); scene.add(tocUsa);
  const arcDeco = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32, 0, Math.PI), new THREE.MeshStandardMaterial({ map: texSoare(THREE), metalness: 0.8, roughness: 0.3 })); arcDeco.position.set(0, 3.4, -D + 0.08); scene.add(arcDeco);
  const lumina = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.9), new THREE.MeshBasicMaterial({ color: 0x9fe8ff })); lumina.position.set(0, 1.45, -D + 0.04); lumina.visible = false; scene.add(lumina);
  const tastatura = new THREE.Group(); tastatura.position.set(1.45, 1.35, -D + 0.08);
  tastatura.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.06), negruLac));
  const ramaT = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 0.04), aur); ramaT.position.z = -0.02; tastatura.add(ramaT);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), neonCyan); b.rotation.x = Math.PI / 2; b.position.set(-0.11 + c * 0.11, 0.17 - r * 0.11, 0.04); tastatura.add(b); }
  scene.add(tastatura); marcheaza(tastatura, 'usa'); marcheaza(usa, 'usa');

  // ---------- sageti discrete de evacuare (verde, jos pe pereti), toate spre ecluza ----------
  const texSag = texSageata(THREE), texSas = texIndicator(THREE);
  const sageti = [];
  const sageata = (x, y, z, ry, oglinda, tex = texSag, w = 0.62, h = 0.24) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.85 }));
    m.position.set(x, y, z); m.rotation.y = ry; if (oglinda) m.scale.x = -1; scene.add(m); sageti.push(m); return m;
  };
  sageata(-W + 0.02, 0.62, 4.3, Math.PI / 2, false);      // perete vest: spre -z (ecluza)
  sageata(-W + 0.02, 0.62, -3.9, Math.PI / 2, false);
  sageata(W - 0.02, 0.62, 4.9, -Math.PI / 2, true);       // perete est: oglindit, tot spre -z
  sageata(W - 0.02, 0.62, 0.9, -Math.PI / 2, true);
  sageata(-1.75, 2.3, -D + 0.03, 0, false, texSas, 0.62, 0.3);   // langa usa: SAS / EXIT

  // ---------- animatie ----------
  let usaUnghi = 0, usaTinta = 0, sertarX = 0.2, sertarTinta = 0.2, capacUnghi = 0, capacTinta = 0;
  function update(t, dt) {
    lumSus.intensity = 10 + Math.sin(t * 0.8) * 0.8;
    miez.rotation.y = t * 0.9; miez.rotation.x = t * 0.5; miez.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
    inele.forEach((r, k) => { r.rotation.x = t * (0.6 + k * 0.3); r.rotation.y = t * (0.4 - k * 0.2); });
    lumMiez.intensity = 6 + Math.sin(t * 3) * 1.2;
    for (const c of Object.values(carti)) c.position.x += ((c.userData.apasata ? -0.05 : c.userData.x0) - c.position.x) * Math.min(1, dt * 8);
    sertarX += (sertarTinta - sertarX) * Math.min(1, dt * 3); sertar.position.x = sertarX;
    capacUnghi += (capacTinta - capacUnghi) * Math.min(1, dt * 3); capacPivot.rotation.x = -capacUnghi;
    usaUnghi += (usaTinta - usaUnghi) * Math.min(1, dt * 1.5); usaPivot.rotation.y = usaUnghi;
    if (pergament.visible) pergament.rotation.x = t * 1.5;
    sageti.forEach((m, i) => { m.material.opacity = 0.62 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2 - i * 0.7)); });
  }

  return {
    update, clic, carti,
    deschideSertar() { sertarTinta = 0.75; cheie.visible = true; },
    iaCheia() { cheie.visible = false; },
    deschideCufar() { capacTinta = 1.9; lacat.material.color.set(0x2fd86a); pergament.visible = true; },
    iaPergament() { pergament.visible = false; },
    deschideUsa() { usaTinta = -1.6; },
    luminiFinal() { lumina.visible = true; lumina.material.color.set(0xffffff); },
  };
}

// ---------- utilitare si texturi ----------
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tx(THREE, c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

function cardAcces(THREE, aur) {
  const g = new THREE.Group();
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.19), aur); g.add(card);
  const cip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.05), new THREE.MeshBasicMaterial({ color: 0x5fe8ff })); cip.position.set(-0.07, 0.002, 0.03); g.add(cip);
  return g;
}
function texPanouDeco(THREE) {
  return tx(THREE, cv(512, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#1a1f2c'); g.addColorStop(0.5, '#252b3b'); g.addColorStop(1, '#1a1f2c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d9a93c'; x.lineWidth = 6; x.strokeRect(24, 120, w - 48, h - 300);
    x.lineWidth = 3; x.strokeRect(44, 140, w - 88, h - 340);
    x.beginPath(); for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI; x.moveTo(w / 2, 300); x.lineTo(w / 2 + Math.cos(a) * 170, 300 + Math.sin(a) * 140); } x.stroke();
    x.beginPath(); x.arc(w / 2, 300, 60, Math.PI, 0); x.stroke();
    x.fillStyle = '#d9a93c'; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(w / 2 - 80 + k * 10, h - 260 + k * 26); x.lineTo(w / 2, h - 230 + k * 26); x.lineTo(w / 2 + 80 - k * 10, h - 260 + k * 26); x.lineTo(w / 2 + 80 - k * 10, h - 252 + k * 26); x.lineTo(w / 2, h - 222 + k * 26); x.lineTo(w / 2 - 80 + k * 10, h - 252 + k * 26); x.fill(); }
    x.fillStyle = '#11141c'; x.fillRect(0, 0, w, 90); x.fillRect(0, h - 120, w, 120);
    x.fillStyle = '#b8893e'; x.fillRect(0, 88, w, 6); x.fillRect(0, h - 122, w, 6);
  }), true);
}
function texPodeaDeco(THREE) {
  const t = tx(THREE, cv(512, 512, (x, w, h) => {
    x.fillStyle = '#121520'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#8a6a2e'; x.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * 128 + 64, cy = j * 128 + 64; x.beginPath(); x.moveTo(cx, cy - 40); x.lineTo(cx + 40, cy); x.lineTo(cx, cy + 40); x.lineTo(cx - 40, cy); x.closePath(); x.stroke(); }
  }), true); t.repeat.set(4, 3.5); return t;
}
function texSoare(THREE) {
  return tx(THREE, cv(512, 512, (x, w, h) => {
    x.fillStyle = '#141826'; x.beginPath(); x.arc(256, 256, 256, 0, Math.PI * 2); x.fill();
    for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; x.fillStyle = k % 2 ? '#d9a93c' : '#7a5a24'; x.beginPath(); x.moveTo(256, 256); x.arc(256, 256, 250, a, a + Math.PI / 32); x.closePath(); x.fill(); }
    x.fillStyle = '#141826'; x.beginPath(); x.arc(256, 256, 120, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#ffd77a'; x.lineWidth = 8; for (const r of [120, 90, 250]) { x.beginPath(); x.arc(256, 256, r, 0, Math.PI * 2); x.stroke(); }
    x.fillStyle = '#ffd77a'; x.font = 'bold 70px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✦', 256, 262);
  }));
}
function texChevron(THREE) {
  return tx(THREE, cv(512, 96, (x, w, h) => {
    x.fillStyle = '#1a1f2c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9a93c'; x.lineWidth = 5;
    for (let i = -1; i < 12; i++) { x.beginPath(); x.moveTo(i * 48, h - 10); x.lineTo(i * 48 + 24, 12); x.lineTo(i * 48 + 48, h - 10); x.stroke(); }
    x.fillStyle = '#b8893e'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
  }));
}
function texSpatiu(THREE) {
  return tx(THREE, cv(256, 256, (x) => {
    x.fillStyle = '#02030a'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + (i % 7) / 10})`; x.fillRect((i * 97) % 256, (i * 61) % 256, 1 + (i % 3 === 0), 1 + (i % 3 === 0)); }
    const g = x.createRadialGradient(170, 90, 5, 170, 90, 60); g.addColorStop(0, '#9be8ff'); g.addColorStop(0.5, '#2a6aa8'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(170, 90, 60, 0, Math.PI * 2); x.fill();
  }));
}
function texEcranMic(THREE) {
  return tx(THREE, cv(256, 176, (x, w, h) => {
    x.fillStyle = '#04141f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5fe8ff'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12);
    const cul = ['#ff3348', '#ff8a2a', '#ffd83a', '#2fd86a', '#3f7dff']; cul.forEach((c, i) => { x.fillStyle = c; x.fillRect(30 + i * 40, 60, 30, 60); });
    x.fillStyle = '#5fe8ff'; x.fillRect(30, 140, 190, 6);
  }));
}
function texCadranDeco(THREE, ora, minut) {
  return tx(THREE, cv(256, 256, (x) => {
    x.fillStyle = '#efe4c8'; x.beginPath(); x.arc(128, 128, 126, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#1a1a22'; x.beginPath(); x.arc(128, 128, 110, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffd77a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 24px Georgia';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.fillText(String(i), 128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88); }
    const ac = (a, l, w) => { x.save(); x.translate(128, 128); x.rotate(a); x.fillStyle = '#ffd77a'; x.beginPath(); x.moveTo(-w, 0); x.lineTo(0, -l); x.lineTo(w, 0); x.closePath(); x.fill(); x.restore(); };
    ac((ora % 12) / 12 * Math.PI * 2 + minut / 60 * Math.PI / 6, 52, 7); ac(minut / 60 * Math.PI * 2, 78, 4);
    x.beginPath(); x.arc(128, 128, 7, 0, Math.PI * 2); x.fill();
  }));
}
function texInscriptieDeco(THREE, text) {
  return tx(THREE, cv(512, 132, (x, w, h) => {
    x.fillStyle = '#b8893e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffe0a0'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20);
    x.font = 'bold 74px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#4a3410'; x.fillText(text, w / 2 + 2, h / 2 + 4); x.fillStyle = '#ffe9b8'; x.fillText(text, w / 2, h / 2 + 2);
  }));
}
function texTablou(THREE, simboluri, fond) {
  return tx(THREE, cv(320, 360, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 240); g.addColorStop(0, fond); g.addColorStop(1, '#020308'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.globalAlpha = 0.12; x.fillStyle = '#5fe8ff'; for (let y = 0; y < h; y += 6) x.fillRect(0, y, w, 2); x.globalAlpha = 1;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const n = simboluri.length, s = n === 1 ? 170 : n === 2 ? 120 : 90;
    simboluri.forEach((c, i) => {
      const cols = n === 4 ? 2 : 1, rows = Math.ceil(n / cols), cx = cols === 1 ? w / 2 : (i % 2 ? w * 0.7 : w * 0.3), cy = h * ((Math.floor(i / cols) + 0.5) / rows);
      x.shadowColor = '#5fe8ff'; x.shadowBlur = 16; x.fillStyle = c === '♥' || c === '♦' ? '#ff4058' : '#dff6ff'; x.font = `${s}px Georgia`; x.fillText(c, cx, cy + 6);
    });
  }));
}
function texEcluza(THREE) {
  return tx(THREE, cv(256, 464, (x, w, h) => {
    x.fillStyle = '#2a2f3c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d9a93c'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28);
    x.beginPath(); x.moveTo(w / 2, 14); x.lineTo(w / 2, h - 14); x.stroke();
    for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(30, 80 + k * 60); x.lineTo(w / 2, 50 + k * 60); x.lineTo(w - 30, 80 + k * 60); x.stroke(); }
    x.fillStyle = '#5fe8ff'; x.fillRect(w / 2 - 50, h / 2 - 6, 100, 12);
  }));
}

function texSageata(THREE) {
  return tx(THREE, cv(256, 96, (x, w, h) => {
    x.fillStyle = 'rgba(4,20,12,.85)'; x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, 14); x.fill();
    x.strokeStyle = '#2fff8a'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#2fff8a'; x.shadowColor = '#2fff8a'; x.shadowBlur = 10;
    for (let k = 0; k < 3; k++) { const ox = 40 + k * 62; x.beginPath(); x.moveTo(ox, 22); x.lineTo(ox + 34, 48); x.lineTo(ox, 74); x.lineTo(ox + 14, 74); x.lineTo(ox + 48, 48); x.lineTo(ox + 14, 22); x.closePath(); x.fill(); }
  }));
}
function texIndicator(THREE) {
  return tx(THREE, cv(256, 124, (x, w, h) => {
    x.fillStyle = 'rgba(4,20,12,.9)'; x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, 14); x.fill();
    x.strokeStyle = '#2fff8a'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#2fff8a'; x.shadowColor = '#2fff8a'; x.shadowBlur = 8; x.textBaseline = 'middle';
    x.font = 'bold 34px system-ui, sans-serif'; x.fillText('SAS', 22, 42); x.font = 'bold 24px system-ui, sans-serif'; x.fillText('EXIT', 24, 86);
    x.beginPath(); x.moveTo(150, 34); x.lineTo(200, 62); x.lineTo(150, 90); x.lineTo(166, 90); x.lineTo(216, 62); x.lineTo(166, 34); x.closePath(); x.fill();
  }));
}
