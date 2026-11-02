// Asamblare: uneste straturile episodului 2 din escape room si porneste randarea.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { construiesteSala } from './1-design/sala.js?v=s1';
import { creeazaCamera } from '../2-miscare/camera.js?v=e11';
import { creeazaSunet } from '../3-interactie/sunet.js?v=e13';
import { creeazaJoc } from './3-interactie/joc.js?v=s1';

const v = '?v=' + Date.now();
const [texte, config] = await Promise.all([
  fetch('3-interactie/texte.json' + v, { cache: 'no-store' }).then(r => r.json()),
  fetch('2-miscare/config.json' + v, { cache: 'no-store' }).then(r => r.json()),
]);

const canvas = document.getElementById('scena');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
catch (e) { document.body.classList.add('fara-webgl'); throw e; }
const slab = matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 4) <= 4;
renderer.setPixelRatio(Math.min(devicePixelRatio, slab ? 1 : 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, 0.05, 100);
const sala = construiesteSala(THREE, scene, { slab });
const cam = creeazaCamera(THREE, { camera, canvas, config });
const sunet = creeazaSunet('nava');
const joc = creeazaJoc({ texte, sala, cam, config, sunet });

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.45, 0.4, 0.85);
bloom.enabled = !slab; composer.addPass(bloom); composer.addPass(new OutputPass());

function marime() { renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 80 : 66; camera.updateProjectionMatrix(); }
addEventListener('resize', marime); marime();

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
canvas.addEventListener('pointerup', e => {
  if (!cam.aFostClick) return;
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(sala.clic.filter(o => o.visible && (!o.parent || o.parent.visible)), false)[0];
  if (hit) joc.clic(hit.object.userData.id);
});
// cursor de mana deasupra obiectelor
canvas.addEventListener('pointermove', e => {
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  canvas.style.cursor = ray.intersectObjects(sala.clic, false).length ? 'pointer' : 'grab';
});

const ceas = new THREE.Clock(); let primul = true;
renderer.setAnimationLoop(() => {
  const dt = Math.min(ceas.getDelta(), 0.05), t = ceas.elapsedTime;
  sala.update(t, dt); cam.update(dt); sunet.zumzet(cam.viteza);
  composer.render();
  if (primul) { primul = false; document.body.classList.add('gata'); }
});
window.__escape = { scene, camera, sala, cam, joc };

// compatibilitate: scena a pornit -> erorile ulterioare nu mai trimit vizitatorul la EXPO 2D
window.__neobyte3dOK = true;
