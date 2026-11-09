// Stratul 1 - DESIGN: lumea "Voyage FABRIKQ" (insule plutitoare bioluminescente + fabrica steampunk).
// Totul e generat din cod (fara modele externe), ca sa ramana usor si offline.
import { decorMinuni, texturaCarte, texturaSpateCarte } from './decor_minuni.js?v=r19';
export function construiesteLumea(THREE, scene, { slab, texte }) {
  const T = texte.texte;
  const actualizari = [];
  const setari = { plante: 1, roti: 1 };
  const rnd = mulberry(7);
  const N = (mare, mic) => (slab ? mic : mare);

  // ---------- cer, ceata, stele, planeta ----------
  scene.fog = new THREE.FogExp2(0x0f2a40, 0.0045);
  const cer = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {},
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vP; void main(){
        float h = vP.y;
        vec3 jos = vec3(0.05,0.22,0.30), orizont = vec3(0.16,0.45,0.55), sus = vec3(0.03,0.02,0.12), mov = vec3(0.35,0.12,0.45);
        vec3 c = mix(orizont, sus, smoothstep(0.0, 0.65, h));
        c = mix(c, mov, smoothstep(0.05, 0.35, h) * (1.0 - smoothstep(0.35, 0.7, h)) * 0.45);
        c = mix(c, jos, smoothstep(0.0, -0.4, h));
        gl_FragColor = vec4(c, 1.0); }`
    }));
  scene.add(cer);

  const tex = texturaPunct(THREE);
  const stele = particule(THREE, N(1400, 600), tex, THREE.AdditiveBlending, 0xffffff);
  for (let i = 0; i < stele.n; i++) {
    const u = rnd(), v = rnd() * 0.85 + 0.15, a = u * Math.PI * 2, r = 520;
    stele.pune(i, Math.cos(a) * r * Math.sqrt(1 - v * v), v * r, Math.sin(a) * r * Math.sqrt(1 - v * v), 1.2 + rnd() * 2.2, 0.4 + rnd() * 0.6);
  }
  stele.points.material.fog = false; scene.add(stele.points);

  const planeta = new THREE.Mesh(new THREE.CircleGeometry(42, 64), new THREE.MeshBasicMaterial({ map: texturaPlaneta(THREE), transparent: true, opacity: 0.8, fog: false, depthWrite: false }));
  planeta.position.set(-190, 150, -430); planeta.lookAt(0, 0, 0); scene.add(planeta);

  // Atmosfera bioluminescenta: roiuri de lumini organice (geometrie 3D reala).
  // Fara personaje noi si fara resurse externe.
  const fireflyCount = N(280, 85);
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const fireflyOrigin = new Float32Array(fireflyCount * 3);
  const fireflyPhase = new Float32Array(fireflyCount);
  for (let i = 0; i < fireflyCount; i++) {
    const zone = i % 3, a = rnd() * Math.PI * 2, radius = (zone === 2 ? 15 : 6) + rnd() * (zone === 2 ? 25 : 16);
    const x = Math.cos(a) * radius, y = (zone === 2 ? 7 : 2) + rnd() * 16, z = (zone === 1 ? -70 : 0) + Math.sin(a) * radius;
    fireflyOrigin.set([x,y,z], i*3); fireflyPos.set([x,y,z], i*3); fireflyPhase[i] = rnd() * 6.283;
  }
  const fireflyGeometry = new THREE.BufferGeometry();
  fireflyGeometry.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflies = new THREE.Points(fireflyGeometry, new THREE.PointsMaterial({ color:0x8fffe7, size:0.45, transparent:true, opacity:0.8, blending:THREE.AdditiveBlending, depthWrite:false, sizeAttenuation:true }));
  scene.add(fireflies);
  actualizari.push((t) => {
    for(let i=0;i<fireflyCount;i++){
      const j=i*3, phase=fireflyPhase[i];
      fireflyPos[j]=fireflyOrigin[j]+Math.sin(t*0.37+phase)*0.7;
      fireflyPos[j+1]=fireflyOrigin[j+1]+Math.sin(t*0.75+phase)*0.9;
      fireflyPos[j+2]=fireflyOrigin[j+2]+Math.cos(t*0.43+phase)*0.7;
    }
    fireflyGeometry.attributes.position.needsUpdate=true;
  });

  // ---------- lumini ----------
  scene.add(new THREE.HemisphereLight(0x7fd4ff, 0x2a1236, 0.55));
  const luna = new THREE.DirectionalLight(0xffe2b8, 1.1); luna.position.set(-40, 60, 30); scene.add(luna);
  const luminaPoarta = new THREE.PointLight(0x5fe8ff, 40, 40, 1.6); luminaPoarta.position.set(0, 7, -60); scene.add(luminaPoarta);

  // ---------- materiale ----------
  const alama = new THREE.MeshStandardMaterial({ color: 0xc08a3e, metalness: 0.85, roughness: 0.35 });
  const cupru = new THREE.MeshStandardMaterial({ color: 0xb8653a, metalness: 0.8, roughness: 0.4 });
  const metalInchis = new THREE.MeshStandardMaterial({ color: 0x2b2633, metalness: 0.6, roughness: 0.55 });
  // cromatica zonei cu ciuperci (Tara Minunilor): rosu si violet cu buline crem, picior crem
  const fabricaRosu = new THREE.MeshStandardMaterial({ map: texturaBuline(THREE, '#d8262e', 3, 1), roughness: 0.5, metalness: 0.15 });
  const fabricaViolet = new THREE.MeshStandardMaterial({ map: texturaBuline(THREE, '#7b3fd1', 2, 1), roughness: 0.5, metalness: 0.15 });
  const crem = new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: 0.6, emissive: 0xff9a5a, emissiveIntensity: 0.06 });
  const lemn = new THREE.MeshStandardMaterial({ color: 0x5b3a24, roughness: 0.9 });
  const lampa = new THREE.MeshBasicMaterial({ color: 0xffb54a });

  // ---------- insule ----------
  const culori = [new THREE.Color(0x3ff3ff), new THREE.Color(0xff4fd8), new THREE.Color(0x9dff5a), new THREE.Color(0x7d6bff)];
  const plante = [];
  const insule = [];
  function adaugaInsula(x, y, z, R, H, seed, plante, plutire = 0) {
    const m = new THREE.Mesh(geomInsula(THREE, R, H, seed), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }));
    m.position.set(x, y, z); scene.add(m);
    insule.push({ m, y0: y, faza: rnd() * 6, amp: plutire });
    if (plante) plantePe(m, R * 0.85, plante);
    return m;
  }
  const A = adaugaInsula(0, 0, 0, 13, 18, 1.3, N(40, 20));
  const B = adaugaInsula(0, 2, -70, 16, 22, 4.1, N(36, 18));
  for (let i = 0; i < N(14, 7); i++) {               // insule mici in jur
    const a = rnd() * Math.PI * 2, d = 35 + rnd() * 90;
    const R = 2.5 + rnd() * 5.5;
    adaugaInsula(Math.cos(a) * d, -12 + rnd() * 45, -35 + Math.sin(a) * d, R, R * 1.6, rnd() * 9, N(6, 3), 0.6 + rnd());
  }
  for (let i = 0; i < N(10, 5); i++) {               // insule departe, in ceata
    const a = rnd() * Math.PI * 2, d = 150 + rnd() * 140, R = 14 + rnd() * 20;
    adaugaInsula(Math.cos(a) * d, -30 + rnd() * 70, -60 + Math.sin(a) * d, R, R * 1.4, rnd() * 9, 0, 0.3);
  }

  // ---------- plante bioluminescente (instanced) ----------
  function plantePe(insula, raza, n) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * raza;
      if (Math.abs(Math.cos(a) * r) < 2.4) continue; // poteca libera pe axa podului
      plante.push({ insula, x: Math.cos(a) * r, z: Math.sin(a) * r, h: 0.8 + rnd() * 2.6, c: culori[(rnd() * culori.length) | 0], faza: rnd() * 6.3, vit: 0.6 + rnd() * 1.4 });
    }
  }
  const tulpini = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.09, 1, 5), new THREE.MeshStandardMaterial({ color: 0x1e5a4c, roughness: 0.8 }), plante.length);
  const bulbi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), plante.length);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color();
  scene.updateMatrixWorld(true);
  plante.forEach((p, i) => {
    p.y0 = p.insula.position.y;
    M.compose(P.set(p.insula.position.x + p.x, p.y0 + p.h / 2, p.insula.position.z + p.z), Q.identity(), S.set(1, p.h, 1)); tulpini.setMatrixAt(i, M);
    const s = 0.7 + p.h * 0.25;
    M.compose(P.set(p.insula.position.x + p.x, p.y0 + p.h, p.insula.position.z + p.z), Q, S.set(s, s, s)); bulbi.setMatrixAt(i, M);
    bulbi.setColorAt(i, p.c);
  });
  scene.add(tulpini, bulbi);

  // copaci-ciuperca luminosi
  for (let i = 0; i < N(7, 4); i++) {
    const ins = i % 2 ? B : A, a = rnd() * Math.PI * 2, r = 6 + rnd() * 5;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 4) continue;
    const g = new THREE.Group(); g.position.set(ins.position.x + x, ins.position.y, ins.position.z + z);
    const h = 4 + rnd() * 4;
    const trunchi = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.5, h, 7), new THREE.MeshStandardMaterial({ color: 0x3a2a4a, roughness: 0.9 }));
    trunchi.position.y = h / 2;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(2 + rnd() * 1.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x24364a, emissive: 0x18b7c7, emissiveIntensity: 0.55, roughness: 0.6, side: THREE.DoubleSide }));
    cap.position.y = h; cap.scale.y = 0.45;
    g.add(trunchi, cap); scene.add(g);
  }

  // ---------- cascade ----------
  const cascade = [];
  function cascada(insula, unghi, R) {
    const n = N(380, 160), c = particule(THREE, n, tex, THREE.AdditiveBlending, 0xbff6ff);
    const ex = insula.position.x + Math.cos(unghi) * R, ez = insula.position.z + Math.sin(unghi) * R;
    const d = { c, ex, ez, y0: insula.position.y, ox: Math.cos(unghi), oz: Math.sin(unghi), v: new Float32Array(n), off: new Float32Array(n) };
    for (let i = 0; i < n; i++) { d.v[i] = rnd() * 40; d.off[i] = (rnd() - 0.5) * 2.4; }
    scene.add(c.points); cascade.push(d);
  }
  cascada(A, 0.6, 12.6); cascada(A, 2.5, 12.4); cascada(B, -0.5, 15.5); cascada(B, 3.6, 15.4);

  // ---------- spori ----------
  const spori = particule(THREE, N(900, 350), tex, THREE.AdditiveBlending, 0x9dfff0);
  const sp = [];
  for (let i = 0; i < spori.n; i++) sp.push({ x: (rnd() - 0.5) * 90, y: -8 + rnd() * 30, z: 15 - rnd() * 100, f: rnd() * 6, s: 0.6 + rnd() * 1.4 });
  scene.add(spori.points);

  // ---------- podul felinarelor ----------
  const pod = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.15, -12.5), new THREE.Vector3(0, -0.9, -24), new THREE.Vector3(0, -1.2, -33), new THREE.Vector3(0, -0.4, -44), new THREE.Vector3(0, 2.15, -54.5)]);
  const scanduri = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 0.18, 0.8), lemn, 50);
  for (let i = 0; i < 50; i++) {
    const t = i / 49, p = pod.getPointAt(t), tg = pod.getTangentAt(t);
    M.compose(p, Q.setFromUnitVectors(new THREE.Vector3(0, 0, -1), tg.clone().normalize()), S.set(1, 1, 1)); scanduri.setMatrixAt(i, M);
  }
  scene.add(scanduri);
  for (const sx of [-1.75, 1.75]) {
    const bal = new THREE.CatmullRomCurve3(pod.points.map(p => p.clone().add(new THREE.Vector3(sx, 1.1, 0))));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(bal, 60, 0.07, 6), alama));
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, p = pod.getPointAt(t);
      const stalp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.6, 6), alama); stalp.position.set(sx, p.y + 0.8, p.z); scene.add(stalp);
      if (i % 2 === 0) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), lampa); f.position.set(sx, p.y + 1.75, p.z); scene.add(f); }
    }
  }
  const luminaPod = new THREE.PointLight(0xffa64a, 18, 26, 1.8); luminaPod.position.set(0, 2.5, -33); scene.add(luminaPod);

  // ---------- FABRIKQ steampunk pe insula B ----------
  const yB = B.position.y, zP = -62;
  const arc = new THREE.Mesh(new THREE.TorusGeometry(8, 0.75, 14, 64, Math.PI), alama); arc.position.set(0, yB, zP); scene.add(arc);
  // beculete colorate pe arcada: dulie de alama + bec de sticla colorat, lumini care alearga pe arc
  const NB = 31, paleta = [0xff3b4e, 0xffb238, 0xfff05a, 0x5cff8a, 0x39e6ff, 0x5b7bff, 0xd66bff].map(c => new THREE.Color(c));
  const dulii = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.17, 0.26, 10), alama, NB);
  const becuri = new THREE.InstancedMesh(new THREE.SphereGeometry(0.21, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), NB);
  const sticla = new THREE.InstancedMesh(new THREE.SphereGeometry(0.25, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.08, transparent: true, opacity: 0.28, clearcoat: 1, depthWrite: false }), NB);
  const becInfo = [];
  for (let i = 0; i < NB; i++) {
    const a = (i / (NB - 1)) * Math.PI, nx = Math.cos(a), ny = Math.sin(a);
    Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1));
    M.compose(P.set(nx * 8, yB + ny * 8, zP + 0.78), Q, S.set(1, 1, 1)); dulii.setMatrixAt(i, M);
    M.compose(P.set(nx * 8, yB + ny * 8, zP + 1.02), Q.identity(), S.set(1, 1, 1)); becuri.setMatrixAt(i, M); sticla.setMatrixAt(i, M);
    becInfo.push(paleta[i % paleta.length]); becuri.setColorAt(i, becInfo[i]);
  }
  scene.add(dulii, becuri, sticla);
  const portal = new THREE.Mesh(new THREE.CircleGeometry(7.3, 64, 0, Math.PI), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uK: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uT; uniform float uK; varying vec2 vUv; void main(){ vec2 p = vUv*2.-1.; float r = length(p); float a = atan(p.y,p.x);
      float sw = sin(a*7.+uT*1.8-r*12.)*.5+.5; float g = smoothstep(1.0, 0.0, r);
      vec3 c = mix(vec3(.08,.45,1.), vec3(.65,1.,1.), sw) * (g*1.25 + .15);
      gl_FragColor = vec4(c * uK, g*.9*uK); }`
  }));
  portal.position.set(0, yB, zP - 0.1); scene.add(portal);

  // corpul fabricii
  const corp = new THREE.Mesh(new THREE.BoxGeometry(26, 11, 9), metalInchis); corp.position.set(0, yB + 5.5, -72); scene.add(corp);
  for (let i = 0; i < 7; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.1), lampa); w.position.set(-10.5 + i * 3.5, yB + 8.2, -67.45); scene.add(w); }
  const turnuri = [];
  // turnuri construite din carti de joc (castel de carti): inele de carti in picioare, etaje de carti culcate, varf in piramida
  const geoCarte = new THREE.PlaneGeometry(1.55, 2.2);
  const suiteT = [['♥', '#d0142c'], ['♠', '#111'], ['♦', '#d0142c'], ['♣', '#111']], valT = ['R', 'D', 'V', 'A', '10', '7', '9', '8'];
  const matCarti = [];
  for (let k = 0; k < 8; k++) { const [su, co] = suiteT[k % 4]; matCarti.push(new THREE.MeshStandardMaterial({ map: texturaCarte(THREE, su, co, valT[k]), roughness: 0.45, side: THREE.DoubleSide })); }
  const matSpate = new THREE.MeshStandardMaterial({ map: texturaSpateCarte(THREE), roughness: 0.45, side: THREE.DoubleSide });
  for (const sx of [-12, 12]) {
    const tw = new THREE.Group(); tw.position.set(sx, yB, -70);
    const niv = 7, per = 10, hN = 2.25;
    for (let n = 0; n < niv; n++) {
      const r = 2.55 - n * 0.1;
      for (let k = 0; k < per; k++) {
        const a = k / per * Math.PI * 2 + (n % 2) * Math.PI / per;
        const c = new THREE.Mesh(geoCarte, (n + k) % 3 === 0 ? matSpate : matCarti[(n * per + k) % matCarti.length]);
        c.position.set(Math.cos(a) * r, 1.12 + n * hN, Math.sin(a) * r);
        c.rotation.y = Math.PI / 2 - a; c.rotation.z = (rnd() - 0.5) * 0.07;
        tw.add(c);
      }
      const etaj = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.25, r + 0.25, 0.06, per), matSpate);
      etaj.position.y = (n + 1) * hN; tw.add(etaj);
    }
    for (let k = 0; k < 4; k++) {   // varful: 4 carti sprijinite una de alta
      const a = k / 4 * Math.PI * 2, c = new THREE.Mesh(geoCarte, matCarti[(k * 3) % matCarti.length]);
      c.position.set(Math.cos(a) * 0.62, niv * hN + 1.0, Math.sin(a) * 0.62);
      c.rotation.set(0, Math.PI / 2 - a, 0); c.rotateX(-0.42);
      tw.add(c);
    }
    tw.rotation.y = sx > 0 ? 0.2 : -0.2;
    scene.add(tw);
    turnuri.push(new THREE.Vector3(sx, yB + 12, -70));
  }
  const cosuri = [];
  for (const sx of [-6, 6]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 9, 12), cupru); c.position.set(sx, yB + 15, -74); scene.add(c);
    cosuri.push(new THREE.Vector3(sx, yB + 19.7, -74));
  }
  // tevi
  const tevi = [
    [[-12, yB + 6, -67.5], [-9, yB + 3, -62], [-8.4, yB + 1, -61]],
    [[12, yB + 6, -67.5], [9, yB + 3, -62], [8.4, yB + 1, -61]],
    [[-12, yB + 14, -70], [-6, yB + 16, -71], [-6, yB + 12, -74]],
    [[12, yB + 14, -70], [6, yB + 16, -71], [6, yB + 12, -74]],
  ];
  for (const t of tevi) {
    const cv = new THREE.CatmullRomCurve3(t.map(p => new THREE.Vector3(...p)));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 30, 0.35, 8), cupru));
  }
  // roti dintate
  const roti = [];
  const defRoti = [[-11.5, 3.6, 3.1, 14, 0.5], [-14.6, 7.2, 1.9, 9, -0.82], [-10.2, 9.2, 1.4, 7, 1.0], [11.5, 3.6, 3.1, 14, -0.5], [14.6, 7.2, 1.9, 9, 0.82], [10.2, 9.2, 1.4, 7, -1.0]];
  const culoriRoti = [0xd8262e, 0x7b3fd1, 0xffc76a, 0xff5fa2, 0x8a4dff, 0xf3ead6].map(c => new THREE.MeshStandardMaterial({ color: c, metalness: 0.55, roughness: 0.32, emissive: c, emissiveIntensity: 0.08 }));
  let ir = 0;
  for (const [x, y, R, d, v] of defRoti) {
    const g = new THREE.Mesh(geomRoata(THREE, R, d), culoriRoti[ir++ % culoriRoti.length]); g.position.set(x, yB + y, -66.6); scene.add(g); roti.push({ g, v });
  }
  // firma FABRIKQ
  const firma = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshBasicMaterial({ map: texturaText(THREE, T.firma, '#ffcf5a', '#ff9a1f', 1024, 205, 150), transparent: true, depthWrite: false }));
  firma.position.set(0, yB + 11.6, -67.3); scene.add(firma);

  // abur
  const abur = cosuri.map(pz => {
    const n = N(70, 35), c = particule(THREE, n, tex, THREE.NormalBlending, 0xdfe6ee);
    const st = []; for (let i = 0; i < n; i++) st.push({ v: rnd(), dx: (rnd() - 0.5) * 0.6, dz: (rnd() - 0.5) * 0.6 });
    scene.add(c.points); return { c, st, pz };
  });

  // ---------- holograme (continutul vine din stratul 3) ----------
  const holograme = [];
  const defHolo = [['creatie', -5.6, '#ffcf4d', 0.45], ['educatie', 0, '#5cc8ff', 0], ['inovatie', 5.6, '#6bff91', -0.45]];
  for (const [k, x, col, rot] of defHolo) {
    const mat = new THREE.MeshBasicMaterial({ map: texturaHolo(THREE, T['holo_' + k], T['holo_' + k + '_sub'], col), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const h = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.9), mat);
    h.position.set(x, yB + 3.4, -56.6); h.rotation.y = rot; h.userData = { cheie: k, nume: T['holo_' + k], y0: yB + 3.4, faza: rnd() * 6 };
    const baza = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.35, 20), alama); baza.position.set(x, yB + 0.2, -56.6); scene.add(baza);
    const raza = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.9, 1.6, 16, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    raza.position.set(x, yB + 1.2, -56.6); scene.add(raza);
    h.userData.raza = raza; scene.add(h); holograme.push(h);
  }
  let holoTinta = 0, holoVal = 0;

  // ---------- decor Tara Minunilor ----------
  const minuni = decorMinuni(THREE, scene, { rnd, slab, A, B, texte });

  // ---------- animatie ----------
  function update(t, dt) {
    minuni(t, dt);
    for (const i of insule) if (i.amp) i.m.position.y = i.y0 + Math.sin(t * 0.35 + i.faza) * i.amp;
    plante.forEach((p, i) => { const k = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * p.vit + p.faza)); bulbi.setColorAt(i, C.copy(p.c).multiplyScalar(k * 1.15 * setari.plante)); });
    bulbi.instanceColor.needsUpdate = true;
    for (const d of cascade) {
      for (let i = 0; i < d.c.n; i++) {
        d.v[i] += dt * (6 + d.v[i] * 0.6); if (d.v[i] > 45) d.v[i] = 0;
        const fall = d.v[i] * d.v[i] * 0.02, ies = Math.min(1.2, d.v[i] * 0.15);
        d.c.pune(i, d.ex + d.ox * ies + -d.oz * d.off[i], d.y0 + 0.1 - fall, d.ez + d.oz * ies + d.ox * d.off[i], 1.6 + d.v[i] * 0.04, Math.max(0, 0.75 - d.v[i] / 60));
      }
      d.c.gata();
    }
    sp.forEach((s, i) => { s.y += dt * 0.35 * s.s; if (s.y > 24) s.y = -8; spori.pune(i, s.x + Math.sin(t * 0.4 + s.f) * 1.2, s.y, s.z + Math.cos(t * 0.3 + s.f) * 1.2, 1.1 * s.s, 0.35 + 0.35 * Math.sin(t * 1.5 + s.f)); });
    spori.gata();
    for (const r of roti) r.g.rotation.z += r.v * dt * 0.6 * setari.roti;
    for (let i = 0; i < NB; i++) { const val = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3 - i * 0.55)); becuri.setColorAt(i, C.copy(becInfo[i]).multiplyScalar(0.45 + val * 0.75)); }
    becuri.instanceColor.needsUpdate = true;
    portal.material.uniforms.uT.value = t; portal.material.uniforms.uK.value = 1 - holoVal * 0.65;
    luminaPoarta.intensity = (34 + Math.sin(t * 2.2) * 8) * (1 - holoVal * 0.6);
    for (const a of abur) {
      a.st.forEach((s, i) => { s.v += dt * 0.12; if (s.v > 1) s.v -= 1; const k = s.v; a.c.pune(i, a.pz.x + s.dx * k * 8, a.pz.y + k * 9, a.pz.z + s.dz * k * 8 - k * 2, 4 + k * 14, (1 - k) * 0.32); });
      a.c.gata();
    }
    holoVal += (holoTinta - holoVal) * Math.min(1, dt * 2.2);
    for (const h of holograme) {
      const flick = holoVal > 0.05 && holoVal < 0.95 ? (Math.sin(t * 40 + h.userData.faza) > 0 ? 1 : 0.4) : 1;
      const sel = h.userData.ales ? 1 : 0.9;
      h.material.opacity = holoVal * flick * sel; h.userData.raza.material.opacity = holoVal * 0.35;
      h.position.y = h.userData.y0 + Math.sin(t * 1.2 + h.userData.faza) * 0.12;
    }
  }

  return {
    update, holograme, texPunct: tex, setari,
    intrare: [arc, portal, firma],
    aratHolograme(v) { holoTinta = v ? 1 : 0; },
    poartaCentru: new THREE.Vector3(0, yB + 4.5, zP),
  };
}

// ---------- utilitare ----------
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function geomInsula(THREE, R, H, seed) {
  const g = new THREE.CylinderGeometry(R, R * 0.16, H, 30, 9, false); g.translate(0, -H / 2, 0);
  const p = g.attributes.position, v = new THREE.Vector3(), cols = [];
  const muschi = new THREE.Color(0x2f9a72), stanca = new THREE.Color(0x6a4561), adanc = new THREE.Color(0x1a1226), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ang = Math.atan2(v.z, v.x);
    if (v.y > -0.01) {
      const r = Math.hypot(v.x, v.z);
      v.y = Math.sin(v.x * 0.35 + seed) * Math.cos(v.z * 0.3 + seed) * 0.3 * (r / R);
      c.copy(muschi);
    } else {
      const nn = Math.sin(ang * 3 + seed) * 0.5 + Math.sin(ang * 7 + seed * 1.7) * 0.25 + Math.sin(v.y * 0.7 + seed) * 0.3;
      const k = 1 + nn * 0.2; v.x *= k; v.z *= k; v.y += nn * 0.9;
      const tt = THREE.MathUtils.clamp(1 + v.y / H, 0, 1);
      c.copy(adanc).lerp(stanca, tt);
      if (v.y > -1.2) c.lerp(muschi, 0.6);
    }
    p.setXYZ(i, v.x, v.y, v.z); cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals(); return g;
}

function geomRoata(THREE, R, dinti) {
  const s = new THREE.Shape(), rIn = R * 0.8, pas = Math.PI * 2 / dinti;
  for (let i = 0; i < dinti; i++) {
    const a = i * pas;
    [[rIn, a], [R, a + pas * 0.15], [R, a + pas * 0.45], [rIn, a + pas * 0.6]].forEach(([r, an], k) => {
      const x = Math.cos(an) * r, y = Math.sin(an) * r; (i === 0 && k === 0) ? s.moveTo(x, y) : s.lineTo(x, y);
    });
  }
  s.closePath();
  const ax = new THREE.Path(); ax.absarc(0, 0, R * 0.22, 0, Math.PI * 2, true); s.holes.push(ax);
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5, h = new THREE.Path(); h.absarc(Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52, R * 0.13, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1, curveSegments: 10 });
  g.center(); return g;
}

function texturaPunct(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}

function texturaPlaneta(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.save(); x.beginPath(); x.arc(256, 256, 250, 0, Math.PI * 2); x.clip();
  for (let i = 0; i < 26; i++) { x.fillStyle = `hsl(${190 + Math.sin(i * 1.3) * 25},${45 + (i % 3) * 10}%,${30 + Math.sin(i * 0.7) * 12}%)`; x.fillRect(0, i * 20, 512, 22); }
  const sh = x.createRadialGradient(170, 170, 40, 256, 256, 260); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,20,.75)');
  x.fillStyle = sh; x.fillRect(0, 0, 512, 512); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function texturaText(THREE, text, culoare, glow, w, h, px) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.font = `900 ${px}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = glow; x.shadowBlur = 30; x.fillStyle = culoare; x.fillText(text, w / 2, h / 2 + 6);
  x.shadowBlur = 0; x.fillText(text, w / 2, h / 2 + 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function texturaHolo(THREE, titlu, sub, col) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const x = c.getContext('2d');
  x.fillStyle = 'rgba(3,14,30,0.82)'; x.beginPath(); x.roundRect(20, 20, 984, 600, 60); x.fill();
  const g = x.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, col + '30'); g.addColorStop(1, col + '08');
  x.fillStyle = g; x.fill();
  x.lineWidth = 8; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 18; x.stroke(); x.shadowBlur = 0;
  x.globalAlpha = 0.08; x.fillStyle = col; for (let y = 40; y < 610; y += 10) x.fillRect(30, y, 964, 2); x.globalAlpha = 1;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 118px system-ui, sans-serif'; x.shadowColor = col; x.shadowBlur = 10; x.fillStyle = '#ffffff'; x.fillText(titlu, 512, 268);
  x.shadowBlur = 0; x.font = '700 48px system-ui, sans-serif'; x.fillStyle = '#e8f6ff'; x.fillText(sub, 512, 430);
  x.fillStyle = col; x.fillRect(312, 352, 400, 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// particule cu marime si transparenta pe fiecare punct
function particule(THREE, n, tex, blending, culoare) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), sz = new Float32Array(n), al = new Float32Array(n);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aAlpha', new THREE.BufferAttribute(al, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending, uniforms: { uTex: { value: tex }, uCol: { value: new THREE.Color(culoare) } },
    vertexShader: 'attribute float aSize; attribute float aAlpha; varying float vA; void main(){ vA = aAlpha; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = aSize*(260./-mv.z); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform sampler2D uTex; uniform vec3 uCol; varying float vA; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(uCol, t.a*vA); }'
  });
  const points = new THREE.Points(g, m); points.frustumCulled = false;
  return {
    n, points,
    pune(i, x, y, z, s, a) { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; sz[i] = s; al[i] = a; },
    gata() { g.attributes.position.needsUpdate = true; g.attributes.aSize.needsUpdate = true; g.attributes.aAlpha.needsUpdate = true; }
  };
}

function texturaBuline(THREE, fond, rx, ry) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = fond; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff6ea';
  for (let i = 0; i < 26; i++) { const px = (i * 97) % 512, py = 20 + ((i * 53) % 196), r = 10 + (i * 7) % 16; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
