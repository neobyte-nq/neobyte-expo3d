// Stratul 2 - MISCARE: camera la persoana intai. Privit in jur (tras), apropiere lina de obiecte, intoarcere.
export function creeazaCamera(THREE, { camera, canvas, config }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = new THREE.Vector3(...config.start.pos);
  let yaw = config.start.yaw || 0, pitch = 0, mod = 'liber';
  const pos = start.clone(), posT = start.clone();
  const dir = () => new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const look = start.clone().add(dir()), lookT = look.clone();

  let drag = null, aFostClick = false;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || mod !== 'liber') return;
    yaw -= (e.clientX - drag.x) * 0.005; pitch = THREE.MathUtils.clamp(pitch - (e.clientY - drag.y) * 0.004, -0.7, 0.7);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const sfarsit = e => { if (drag && e.pointerId === drag.id) { aFostClick = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6; drag = null; } };
  canvas.addEventListener('pointerup', sfarsit); canvas.addEventListener('pointercancel', sfarsit);
  addEventListener('keydown', e => { if (mod !== 'liber') return; if (e.key === 'ArrowLeft') yaw += 0.15; if (e.key === 'ArrowRight') yaw -= 0.15; });

  function inspecteaza(id) {
    const v = config.vederi[id]; if (!v) return;
    posT.set(...v.pos); lookT.set(...v.tinta); mod = 'inspect';
    if (reduce) { pos.copy(posT); look.copy(lookT); }
  }
  function inapoi() {
    const d = lookT.clone().sub(start); d.y = 0; d.normalize();
    yaw = Math.atan2(-d.x, -d.z); pitch = 0;
    posT.copy(start); mod = 'liber';
    if (reduce) pos.copy(posT);
  }
  function update(dt) {
    const k = Math.min(1, dt * 3.2);
    pos.lerp(posT, k);
    if (mod === 'liber') lookT.copy(pos).add(dir());
    look.lerp(lookT, mod === 'liber' ? Math.min(1, dt * 12) : k);
    camera.position.copy(pos); camera.lookAt(look);
  }
  return { update, inspecteaza, inapoi, get viteza() { return Math.min(0.1, pos.distanceTo(posT) * 0.05); }, get mod() { return mod; }, get aFostClick() { const v = aFostClick; aFostClick = false; return v; } };
}
