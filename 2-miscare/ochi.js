// NeoBee 3D: ochi vii (urmaresc cursorul, clipesc) + butonul 💬 cu balonul „Cu ce te pot ajuta?”.
// Imaginile cu fata (front, fata) vin fara ochi (_ochi.png); ochii sunt doua sprite-uri desenate deasupra.
// Clicul pe NeoBee isi pastreaza rolul (porneste voiajul).
export function creeazaOchi(THREE, { scene, camera, miscare, limba }) {
  const bee = miscare.bee;
  // pozitia ochilor in procente din imagine (aceleasi ca pe EXPO 2D)
  const OCHI = {
    front: [{ cx: 44.37, cy: 36.29, w: 8.44, h: 7.84 }, { cx: 69.57, cy: 36.29, w: 10.23, h: 8.18 }],
    fata: [{ cx: 29.05, cy: 36.92, w: 8.38, h: 7.83 }, { cx: 55.06, cy: 37.83, w: 11.27, h: 8.0 }]
  };
  const TEXT = {
    fr: { intrebare: 'Comment puis-je vous aider ?', loc: 'Écrivez ici et appuyez sur Entrée', curand: 'Mon cerveau IA arrive bientôt ! En attendant, voyagez avec moi.', buton: 'Parler à NeoBee' },
    en: { intrebare: 'How can I help you?', loc: 'Type here and press Enter', curand: 'My AI brain is coming soon! Meanwhile, travel with me.', buton: 'Talk to NeoBee' },
    ro: { intrebare: 'Cu ce te pot ajuta?', loc: 'Scrie aici și apasă Enter', curand: 'Creierul meu AI vine în curând! Până atunci, călătorește cu mine.', buton: 'Vorbește cu NeoBee' }
  };
  const T = TEXT[limba] || TEXT.fr;

  // textura unui ochi: oval luminos
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#f0ffff'); gr.addColorStop(.38, '#5ee9ff'); gr.addColorStop(.66, '#14b8ff'); gr.addColorStop(.74, 'rgba(20,140,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const texOchi = new THREE.CanvasTexture(c); texOchi.colorSpace = THREE.SRGBColorSpace;
  const ochi = [0, 1].map(() => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texOchi, transparent: true, depthWrite: false, toneMapped: false }));
    s.renderOrder = (bee.renderOrder || 0) + 1; s.visible = false; scene.add(s); return s;
  });

  let mx = innerWidth / 2, my = innerHeight / 2, clipire = 1;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  setInterval(() => { clipire = .12; setTimeout(() => (clipire = 1), 140); }, 4500);

  // butonul 💬 si balonul
  const st = document.createElement('style');
  st.textContent = `.nbo-buton{position:fixed;left:0;top:0;z-index:50;width:34px;height:34px;border-radius:50%;border:2px solid #f5a623;background:#fff;font-size:17px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.45);display:none;padding:0}
.nbo-balon{position:fixed;z-index:51;width:min(280px,calc(100vw - 32px));background:#fff;color:#123;border-radius:16px;padding:12px 14px;box-shadow:0 10px 32px rgba(0,0,0,.5);display:none;font:15px/1.4 system-ui,sans-serif}
.nbo-balon b{color:#d98200}.nbo-balon input{width:100%;box-sizing:border-box;margin-top:8px;padding:8px 10px;border:2px solid #f5a623;border-radius:10px;font-size:15px}
.nbo-raspuns{margin-top:8px;color:#345}.nbo-inchide{position:absolute;right:8px;top:4px;border:0;background:none;font-size:18px;cursor:pointer;color:#678}`;
  document.head.appendChild(st);
  const buton = document.createElement('button'); buton.className = 'nbo-buton'; buton.type = 'button'; buton.textContent = '💬';
  buton.title = T.buton; buton.setAttribute('aria-label', T.buton);
  const balon = document.createElement('div'); balon.className = 'nbo-balon'; balon.setAttribute('role', 'dialog');
  balon.innerHTML = `<button class="nbo-inchide" type="button" aria-label="×">×</button><b>NeoBee :</b> ${T.intrebare} 🐝
    <input type="text" placeholder="${T.loc}" aria-label="${T.intrebare}"><div class="nbo-raspuns" aria-live="polite"></div>`;
  document.body.append(buton, balon);
  let deschis = false;
  const intrare = balon.querySelector('input'), raspuns = balon.querySelector('.nbo-raspuns');
  const inchide = () => { deschis = false; balon.style.display = 'none'; };
  buton.onclick = e => { e.stopPropagation(); deschis = !deschis; balon.style.display = deschis ? 'block' : 'none'; if (deschis) intrare.focus(); };
  balon.querySelector('.nbo-inchide').onclick = inchide;
  // Aici se va lega AI-ul de pe stup (releul mv.neobyte.fr). Pana atunci, raspuns scris dinainte.
  intrare.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && intrare.value.trim()) { raspuns.textContent = T.curand; intrare.value = ''; } if (e.key === 'Escape') inchide(); };

  const DR = new THREE.Vector3(), SUS = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Vector3();
  const ecran = v => { Q.copy(v).project(camera); return { x: (Q.x + 1) / 2 * innerWidth, y: (1 - Q.y) / 2 * innerHeight, fata: Q.z < 1 }; };

  function update() {
    const src = (bee.material.map && bee.material.map.image && bee.material.map.image.src) || '';
    const cheie = /neobee_front/.test(src) ? 'front' : /neobee_fata/.test(src) ? 'fata' : null;
    DR.set(1, 0, 0).applyQuaternion(camera.quaternion); SUS.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const sx = Math.abs(bee.scale.x), sy = bee.scale.y, og = bee.scale.x < 0, rot = bee.material.rotation || 0;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const centru = ecran(bee.position);
    const vizibil = bee.visible && centru.fata && centru.x > -50 && centru.x < innerWidth + 50 && centru.y > -50 && centru.y < innerHeight + 50;

    ochi.forEach((s, i) => {
      if (!cheie || !vizibil) { s.visible = false; return; }
      const o = OCHI[cheie][i];
      let ox = ((og ? 100 - o.cx : o.cx) / 100 - .5) * sx, oy = (.5 - o.cy / 100) * sy;
      [ox, oy] = [ox * cr - oy * sr, ox * sr + oy * cr];              // urmeaza leganarea lui NeoBee
      P.copy(bee.position).addScaledVector(DR, ox).addScaledVector(SUS, oy);
      const e = ecran(P); let dx = mx - e.x, dy = my - e.y; const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(d / 160, 1) * sx * .035;
      P.addScaledVector(DR, dx / d * k).addScaledVector(SUS, -dy / d * k);
      s.position.copy(P); s.material.rotation = rot;
      s.scale.set(o.w * 1.2 / 100 * sx, o.h * 1.2 / 100 * sy * clipire, 1); s.visible = true;
    });

    if (vizibil) {
      P.copy(bee.position).addScaledVector(DR, sx * .45).addScaledVector(SUS, sy * .4);
      const b = ecran(P);
      buton.style.display = deschis ? 'none' : 'block';
      buton.style.transform = `translate(${Math.min(b.x, innerWidth - 42)}px,${Math.max(b.y, 6)}px)`;
      if (deschis) {
        const bw = balon.offsetWidth, x = b.x + 12 + bw < innerWidth ? b.x + 12 : b.x - bw - sx * 60;
        balon.style.left = Math.max(16, x) + 'px';
        balon.style.top = Math.min(Math.max(b.y, 12), innerHeight - balon.offsetHeight - 12) + 'px';
      }
    } else { buton.style.display = 'none'; if (deschis) inchide(); }
  }
  return { update };
}
