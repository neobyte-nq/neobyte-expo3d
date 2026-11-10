// Asamblare: uneste cele 3 straturi si porneste randarea.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { creeazaPodSpatial } from './1-design/pod_spatial.js';
import { construiesteLumea } from './1-design/lume.js?v=r19';
import { creeazaMiscare } from './2-miscare/miscare.js?v=r19';
import { creeazaSunet } from './3-interactie/sunet.js?v=r21';
import { creeazaOchi } from './2-miscare/ochi.js?v=r23';
import { creeazaInteractie } from './3-interactie/interactie.js?v=r19';

// limba implicita fara geolocalizare externa: romana pentru browser in romana sau fus orar Romania/Moldova,
// franceza pentru fus orar Franta, engleza in rest. Alegerea manuala (buton / ?lang=) are prioritate.
function limbaAuto(limbi) {
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  const nav = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
  let l = 'en';
  if (nav.startsWith('ro') || tz === 'Europe/Bucharest' || tz === 'Europe/Chisinau') l = 'ro';
  else if (tz === 'Europe/Paris') l = 'fr';
  return limbi.includes(l) ? l : limbi[0];
}

const v = '?v=' + Date.now();
const [toate, config] = await Promise.all([
  fetch('3-interactie/texte.json' + v, { cache: 'no-store' }).then(r => r.json()),
  fetch('2-miscare/miscari.json' + v, { cache: 'no-store' }).then(r => r.json()),
]);
// limba: ?lang=… > ultima aleasa manual (comuna cu escape) > automat (RO / FR / EN)
let L = new URLSearchParams(location.search).get('lang');
if (L && toate.limbi.includes(L)) { try { localStorage.setItem('escape-limba', L); } catch (e) {} }   // alegere manuala: se tine minte
else { try { L = localStorage.getItem('escape-limba'); } catch (e) { L = null; } }
if (!toate.limbi.includes(L)) L = limbaAuto(toate.limbi);
const texte = { limba: L, limbi: toate.limbi, texte: toate[L] };

const canvas = document.getElementById('scena');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.body.classList.add('fara-webgl'); for (const el of document.querySelectorAll('[data-t]')) el.innerHTML = texte.texte[el.dataset.t]; throw e; }

const slab = matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 4) <= 4;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1200);

const lume = construiesteLumea(THREE, scene, { slab, texte });
const podSpatial = creeazaPodSpatial(THREE, scene, {slab});
const miscare = creeazaMiscare(THREE, { scene, camera, canvas, lume, config });

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.35, 0.82);
composer.addPass(bloom); composer.addPass(new OutputPass());

let calitateMare = !slab;
// Mod cinematic optional; foloseste exclusiv geometria si sprite-urile originale.
let cinematic = false;
const cinemaBtn = document.getElementById('cinema');
cinemaBtn?.addEventListener('click', () => {
  cinematic = !cinematic;
  document.body.classList.toggle('cinematic', cinematic);
  cinemaBtn.setAttribute('aria-pressed', String(cinematic));
  cinemaBtn.textContent = cinematic ? '✦ Mode cinéma : ON' : '✦ Mode cinéma';
  renderer.toneMappingExposure = cinematic ? 1.18 : 0.9;
  bloom.strength = cinematic && calitateMare ? 0.82 : 0.55;
});
function aplicaCalitate(mare) {
  calitateMare = mare;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mare ? 1.75 : 1));
  bloom.enabled = mare; bloom.strength = cinematic && mare ? 0.82 : 0.55; marime();
}
const ochi = creeazaOchi(THREE, { scene, camera, miscare, limba: texte.limba });
const sunet = creeazaSunet('insule');
const ui = creeazaInteractie({ texte, miscare, lume, laCalitate: aplicaCalitate, sunet });
aplicaCalitate(calitateMare); ui.setCalitate(calitateMare);

function marime() { renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 78 : 62; camera.updateProjectionMatrix(); }
addEventListener('resize', marime); marime();

// click pe holograme
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
canvas.addEventListener('pointerup', e => {
  if (!miscare.aFostClick) return;
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  if (miscare.statie !== 'porte') {               // clic pe NeoBee sau pe poarta -> porneste voiajul
    if (ray.intersectObjects([miscare.bee, ...lume.intrare], false).length) ui.porneste();
    return;
  }
  const hit = ray.intersectObjects(lume.holograme)[0];
  if (hit) ui.alege(hit.object);
});

// bucla + scadere automata a calitatii daca merge greu
// Turul podului: camera poate fi explorata fara a schimba traseul original.
const bridgeButton=document.getElementById('bridge-tour');
const bridgePanel=document.getElementById('bridge-panel');
const bridgeSlider=document.getElementById('bridge-progress');
let bridgeTour=false;
bridgeButton?.addEventListener('click',()=>{bridgeTour=!bridgeTour;bridgePanel.hidden=!bridgeTour;bridgeButton.setAttribute('aria-pressed',String(bridgeTour));bridgeButton.textContent=bridgeTour?'↩ Înapoi la Voyage':'✧ Pod către AURORA';});
const ceas = new THREE.Clock(); let cadre = 0, tFps = 0, primul = true;
renderer.setAnimationLoop(() => {
  const dt = Math.min(ceas.getDelta(), 0.05), t = ceas.elapsedTime;
  lume.update(t, dt); miscare.update(t, dt); ochi.update(); podSpatial.update(t);
  if(bridgeTour){
    const u=Number(bridgeSlider.value)/100;
    const p=podSpatial.curve.getPointAt(u);
    camera.position.copy(p).add(new THREE.Vector3(0,3.5,8.5));
    camera.lookAt(u>.75?new THREE.Vector3(52,10,-73):podSpatial.curve.getPointAt(Math.min(1,u+.18)).add(new THREE.Vector3(0,2,0)));
  }
  sunet.zumzet(miscare.viteza);
  composer.render();
  if (primul) { primul = false; document.body.classList.add('gata'); }
  cadre++; tFps += dt;
  if (tFps > 4) { const fps = cadre / tFps; if (calitateMare && fps < 28) { aplicaCalitate(false); ui.setCalitate(false); } cadre = 0; tFps = 0; }
});
window.__voyage = { THREE, scene, camera, miscare, lume };

// cursor de mana deasupra lui NeoBee / portii / hologramelor
canvas.addEventListener('pointermove', e => {
  if (e.buttons) return;
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const tinte = miscare.statie === 'porte' ? lume.holograme : [miscare.bee, ...lume.intrare];
  canvas.style.cursor = ray.intersectObjects(tinte, false).length ? 'pointer' : '';
});

// compatibilitate: scena a pornit -> erorile ulterioare nu mai trimit vizitatorul la EXPO 2D
window.__neobyte3dOK = true;
