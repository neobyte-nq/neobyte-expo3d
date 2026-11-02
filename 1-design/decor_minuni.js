// Stratul 1 - DESIGN: decor "Tara Minunilor" (motive clasice din cartea lui Lewis Carroll, 1865 — domeniu public).
// Ciuperci uriase cu buline, podea in sah, carti de joc care plutesc, cesti si ceainic zburatoare,
// ceasuri de buzunar cu acele mergand inapoi, joben, usita cu gaura cheii, sticluta "BOIS-MOI".
// Nimic preluat din filme (fara personaje, fara designuri Disney).
export function decorMinuni(THREE, scene, { rnd, slab, A, B, texte }) {
  const N = (m, s) => (slab ? s : m);
  const anim = [];
  const T = texte.texte;

  // ---------- podea in sah pe insula de start ----------
  const sah = new THREE.Mesh(new THREE.CircleGeometry(7.5, 48), new THREE.MeshStandardMaterial({ map: texturaSah(THREE), roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }));
  sah.rotation.x = -Math.PI / 2; sah.position.set(A.position.x, A.position.y + 0.34, A.position.z + 1); scene.add(sah);

  // ---------- ciuperci uriase cu buline ----------
  const capTex = texturaBuline(THREE, '#d8262e'), capTex2 = texturaBuline(THREE, '#7b3fd1');
  function ciuperca(x, y, z, h, r, tex) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const picior = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.3, h, 14), new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: 0.8 }));
    picior.position.y = h / 2;
    const palarie = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
    palarie.position.y = h; palarie.scale.y = 0.6;
    const dedesubt = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshStandardMaterial({ color: 0xffe6c2, emissive: 0xff9a5a, emissiveIntensity: 0.25, side: THREE.DoubleSide }));
    dedesubt.rotation.x = Math.PI / 2; dedesubt.position.y = h - 0.01;
    g.add(picior, palarie, dedesubt); g.rotation.z = (rnd() - 0.5) * 0.15; scene.add(g); return g;
  }
  ciuperca(-6.5, 0, -3, 4.2, 2.6, capTex);
  ciuperca(7.2, 0, -6, 2.6, 1.6, capTex2);
  ciuperca(-9, 0, 3.5, 1.8, 1.1, capTex);
  ciuperca(9.8, 2, -61, 3.2, 2.0, capTex);
  ciuperca(-10.5, 2, -78, 5.5, 3.2, capTex2);

  // ---------- carti de joc care plutesc ----------
  const suite = [['♥', '#d0142c'], ['♠', '#111'], ['♦', '#d0142c'], ['♣', '#111']];
  const valori = ['R', 'D', 'V', 'A', '7', '10'];
  for (let i = 0; i < N(14, 7); i++) {
    const [s, c] = suite[i % 4], v = valori[(rnd() * valori.length) | 0];
    const carte = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2), new THREE.MeshStandardMaterial({ map: texturaCarte(THREE, s, c, v), side: THREE.DoubleSide, roughness: 0.5 }));
    const lat = (i % 2 ? 1 : -1) * (5 + rnd() * 7);
    carte.position.set(lat, 2 + rnd() * 7, -14 - rnd() * 40);
    const r = { x: rnd() * 6, y: rnd() * 6, vx: 0.2 + rnd() * 0.5, vy: 0.3 + rnd() * 0.6, y0: carte.position.y, f: rnd() * 6 };
    scene.add(carte);
    anim.push((t, dt) => { carte.rotation.x = r.x + t * r.vx; carte.rotation.y = r.y + t * r.vy; carte.position.y = r.y0 + Math.sin(t * 0.6 + r.f) * 0.6; });
  }

  // ---------- cesti si ceainic zburatoare ----------
  const portelan = [0xf7d7e6, 0xcfe8ff, 0xfff1c9, 0xd8f5dc];
  const aur = new THREE.MeshStandardMaterial({ color: 0xd9a93c, metalness: 0.9, roughness: 0.3 });
  function ceasca(culoare) {
    const g = new THREE.Group();
    const prof = [[0, 0], [0.32, 0], [0.36, 0.05], [0.48, 0.32], [0.6, 0.62], [0.64, 0.66]].map(([x, y]) => new THREE.Vector2(x, y));
    const m = new THREE.MeshStandardMaterial({ color: culoare, roughness: 0.35, side: THREE.DoubleSide });
    g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 24), m));
    const toarta = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.04, 8, 16, Math.PI * 1.3), m); toarta.position.set(0.6, 0.36, 0); toarta.rotation.z = -Math.PI * 0.65; g.add(toarta);
    const buza = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.025, 6, 32), aur); buza.rotation.x = Math.PI / 2; buza.position.y = 0.66; g.add(buza);
    const farfurie = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.06, 28), m); farfurie.position.y = -0.03; g.add(farfurie);
    return g;
  }
  function ceainic() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xf2f6ff, roughness: 0.3 });
    const prof = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI; prof.push(new THREE.Vector2(Math.cos(a) * 1.0 + 0.001, Math.sin(a) * 0.8 + 0.8)); }
    g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 28), m));
    const cioc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.85, 0.6, 0), new THREE.Vector3(1.4, 0.9, 0), new THREE.Vector3(1.7, 1.5, 0)]), 12, 0.12, 8), m); g.add(cioc);
    const toarta = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 8, 20, Math.PI * 1.2), m); toarta.position.set(-0.95, 0.85, 0); toarta.rotation.z = Math.PI * 0.4; g.add(toarta);
    const capac = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), aur); capac.position.y = 1.65; g.add(capac);
    const dunga = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.04, 6, 36), aur); dunga.rotation.x = Math.PI / 2; dunga.position.y = 0.8; g.add(dunga);
    return g;
  }
  const zburatoare = [];
  for (let i = 0; i < N(6, 3); i++) { const c = ceasca(portelan[i % 4]); c.position.set((i % 2 ? 1 : -1) * (4 + rnd() * 5), 4 + rnd() * 4, 2 - rnd() * 22); c.scale.setScalar(0.9 + rnd() * 0.8); zburatoare.push(c); }
  const pot = ceainic(); pot.position.set(-5.5, 7.5, -10); pot.scale.setScalar(1.2); zburatoare.push(pot);
  for (const o of zburatoare) {
    const y0 = o.position.y, f = rnd() * 6, v = 0.2 + rnd() * 0.4; scene.add(o);
    anim.push(t => { o.position.y = y0 + Math.sin(t * 0.8 + f) * 0.45; o.rotation.y = t * v; o.rotation.z = Math.sin(t * 0.5 + f) * 0.25; });
  }

  // ---------- ceasuri de buzunar (acele merg inapoi) ----------
  for (let i = 0; i < N(5, 3); i++) {
    const g = new THREE.Group();
    const corp = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.25, 36), aur); corp.rotation.x = Math.PI / 2; g.add(corp);
    const cadran = new THREE.Mesh(new THREE.CircleGeometry(0.88, 36), new THREE.MeshStandardMaterial({ map: texturaCadran(THREE), roughness: 0.4 })); cadran.position.z = 0.13; g.add(cadran);
    const ac = (l, w) => { const a = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.02), new THREE.MeshBasicMaterial({ color: 0x1a1a1a })); a.geometry.translate(0, l / 2, 0); a.position.z = 0.15; g.add(a); return a; };
    const ora = ac(0.45, 0.06), min = ac(0.7, 0.04);
    const inel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 14), aur); inel.position.y = 1.12; g.add(inel);
    g.position.set((i % 2 ? -1 : 1) * (6 + rnd() * 8), 8 + rnd() * 6, -6 - rnd() * 50); g.scale.setScalar(0.8 + rnd() * 0.9);
    const y0 = g.position.y, f = rnd() * 6; scene.add(g);
    anim.push(t => { min.rotation.z = t * 1.2; ora.rotation.z = t * 0.1; g.position.y = y0 + Math.sin(t * 0.5 + f) * 0.7; g.rotation.y = Math.sin(t * 0.3 + f) * 0.6; });
  }

  // ---------- joben pe o insulita + usita cu gaura cheii ----------
  const negru = new THREE.MeshStandardMaterial({ color: 0x1d1a24, roughness: 0.6 });
  const joben = new THREE.Group();
  const boruri = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.12, 32), negru);
  const calota = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.95, 1.9, 32), negru); calota.position.y = 1;
  const panglica = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.98, 0.32, 32), new THREE.MeshStandardMaterial({ color: 0x9b2a5a })); panglica.position.y = 0.3;
  const eticheta = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.38), new THREE.MeshBasicMaterial({ map: texturaText(THREE, '10/6', '#3a2a18', '#f3e6c4') })); eticheta.position.set(0, 0.62, 1.0); eticheta.rotation.x = -0.05;
  joben.add(boruri, calota, panglica, eticheta); joben.position.set(8.5, 0.05, 2.5); joben.rotation.set(0, -0.6, -0.12); scene.add(joben);

  const usa = new THREE.Group();
  const toc = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 0.2), new THREE.MeshStandardMaterial({ color: 0x5b3a8a, roughness: 0.7 })); toc.position.y = 1.3;
  const tablie = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.35), new THREE.MeshStandardMaterial({ map: texturaUsa(THREE), roughness: 0.6 })); tablie.position.set(0, 1.3, 0.11);
  usa.add(toc, tablie); usa.position.set(-4.2, 0.05, -11.2); usa.rotation.y = 0.35; scene.add(usa);

  const sticla = new THREE.Group();
  const corpS = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 12), new THREE.MeshPhysicalMaterial({ color: 0x8fd8ff, transmission: 0.6, roughness: 0.1, transparent: true, opacity: 0.75 })); corpS.position.y = 0.45;
  const gat = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 12), corpS.material); gat.position.y = 1.0;
  const dop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.15, 10), new THREE.MeshStandardMaterial({ color: 0x8b5a2b })); dop.position.y = 1.25;
  const etS = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({ map: texturaText(THREE, T.minuni_sticla || 'BOIS-MOI', '#3a2a18', '#f3e6c4') })); etS.position.set(0, 0.45, 0.46);
  sticla.add(corpS, gat, dop, etS); sticla.position.set(-2.9, 0.05, -10.6); sticla.rotation.y = 0.3; scene.add(sticla);

  return (t, dt) => { for (const f of anim) f(t, dt); };
}

// ---------- texturi ----------
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tx(THREE, c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

function texturaSah(THREE) {
  return tx(THREE, cv(512, 512, (x) => { const n = 10, s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#141018' : '#f1ece2'; x.fillRect(i * s, j * s, s, s); } }));
}
function texturaBuline(THREE, fond) {
  return tx(THREE, cv(512, 256, (x, w, h) => {
    x.fillStyle = fond; x.fillRect(0, 0, w, h); x.fillStyle = '#fff6ea';
    for (let i = 0; i < 26; i++) { const px = (i * 97) % w, py = 20 + ((i * 53) % (h - 60)), r = 10 + (i * 7) % 16; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill(); }
  }));
}
export function texturaCarte(THREE, s, c, v) {
  return tx(THREE, cv(280, 400, (x, w, h) => {
    x.fillStyle = '#fbf8f1'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 22); x.fill();
    x.strokeStyle = '#c9b98f'; x.lineWidth = 4; x.stroke();
    x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = 'bold 44px Georgia, serif'; x.fillText(v, 34, 40); x.fillText(s, 34, 84);
    x.save(); x.translate(w - 34, h - 40); x.rotate(Math.PI); x.fillText(v, 0, 0); x.fillText(s, 0, -44); x.restore();
    x.font = '170px Georgia, serif'; x.fillText(s, w / 2, h / 2 + 8);
  }));
}
function texturaCadran(THREE) {
  return tx(THREE, cv(256, 256, (x) => {
    x.fillStyle = '#fbf3df'; x.beginPath(); x.arc(128, 128, 126, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#2a2014'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 26px Georgia, serif';
    const rom = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    rom.forEach((r, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.fillText(r, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); });
  }));
}
function texturaUsa(THREE) {
  return tx(THREE, cv(200, 376, (x, w, h) => {
    x.fillStyle = '#7d55b8'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d9a93c'; x.lineWidth = 6; x.strokeRect(18, 18, w - 36, h / 2 - 30); x.strokeRect(18, h / 2 + 12, w - 36, h / 2 - 30);
    x.fillStyle = '#d9a93c'; x.beginPath(); x.arc(150, h / 2, 12, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#0d0b10'; x.beginPath(); x.arc(150, h / 2 + 34, 7, 0, Math.PI * 2); x.fill(); x.fillRect(146, h / 2 + 36, 8, 18);
  }));
}
function texturaText(THREE, text, culoare, fond) {
  return tx(THREE, cv(256, 128, (x, w, h) => {
    x.fillStyle = fond; x.fillRect(0, 0, w, h); x.strokeStyle = culoare; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = culoare; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 44px Georgia, serif'; x.fillText(text, w / 2, h / 2 + 3);
  }));
}

export function texturaSpateCarte(THREE) {
  return tx(THREE, cv(280, 400, (x, w, h) => {
    x.fillStyle = '#fbf8f1'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 22); x.fill();
    x.fillStyle = '#b3172b'; x.beginPath(); x.roundRect(20, 20, w - 40, h - 40, 14); x.fill();
    x.strokeStyle = '#f6d48a'; x.lineWidth = 3;
    for (let i = -h; i < w + h; i += 22) { x.beginPath(); x.moveTo(i, 20); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i, h - 20); x.lineTo(i + h, 0); x.stroke(); }
    x.strokeStyle = '#fbf8f1'; x.lineWidth = 10; x.strokeRect(20, 20, w - 40, h - 40);
  }));
}
