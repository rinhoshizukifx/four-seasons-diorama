import './styles.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import {
  createWalnutTextures,
  createFurnitureWoodTextures,
  createBarrelStaveTextures,
  createPorcelainPatternTexture,
  createBirdFeatherTextures,
  createLeafClusterTextures,
  createPineFrondTextures,
  createFernTexture,
  createSingleLeafTexture,
  createSoftGlowTexture,
  createSmokePuffTexture,
  createShingleTextures,
  createWoodPlankTextures,
  createRockTextures,
  createTerrainDetailTextures,
  createBrickTextures,
  createBarkTextures,
  createKnitScarfTextures,
  createSnowTextures,
  createCabinRugTexture,
  createTreeRingTexture,
  createBrassPlaqueTexture,
} from './utils/textures.js';
import { I18N } from './utils/i18n.js';
import { createSeasonState, evaluateSeasonState } from './utils/seasons.js';
import { createPlinthAndTerrain } from './scene/PlinthAndTerrain.js';
import { createPond } from './scene/Pond.js';
import { createCabin } from './scene/Cabin.js';
import { createHeroTree } from './scene/HeroTree.js';
import { createFloraAndPines } from './scene/FloraAndPines.js';
import { createSeasonalProps } from './scene/SeasonalProps.js';
import { createSkyAtmosphere } from './scene/SkyAtmosphere.js';
import { createParticles } from './scene/Particles.js';
import { AudioEngine } from './audio/AudioEngine.js';

// =============================================================================
// 1. Renderer, Scene, PBR Studio Environment & Camera
// =============================================================================
const container = document.getElementById('canvas-container');
const isMobileDevice = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;

// Enable gorgeous bloom glow on both desktop & modern phones, with smart DPR cap for 60fps mobile!
let highQuality = true;
const getTargetDPR = () => Math.min(window.devicePixelRatio, highQuality ? (isMobileDevice ? 1.5 : 2) : 1.15);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  alpha: true,
});
renderer.setPixelRatio(getTargetDPR());
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#110a07', 0.022);

// Subtle procedural PBR Studio Environment Map so brass, porcelain, wet rocks, bird eyes & steel gleam photorealistically!
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.24;
pmremGenerator.dispose();

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.15, 120);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = true;
controls.screenSpacePanning = true;
controls.panSpeed = 0.65;
controls.minDistance = 2.2; // Ultra close macro inspection for bird feathers, porcelain cups & knit scarf!
controls.maxDistance = 38;
controls.minPolarAngle = 0.18;
controls.maxPolarAngle = Math.PI * 0.482;
controls.rotateSpeed = isMobileDevice ? 0.72 : 0.65;
controls.zoomSpeed = 0.88;

function getDefaultCameraPose() {
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect < 0.75) {
    camera.fov = 44;
    camera.updateProjectionMatrix();
    const fitZ = Math.min(34, Math.max(24, 13.6 / Math.max(aspect, 0.42)));
    return { pos: new THREE.Vector3(0.4, 8.8, fitZ), target: new THREE.Vector3(0, 3.05, 0) };
  }
  camera.fov = 38;
  camera.updateProjectionMatrix();
  if (aspect < 1.1) {
    return { pos: new THREE.Vector3(0.4, 6.8, 19.2), target: new THREE.Vector3(0, 2.95, 0) };
  }
  return { pos: new THREE.Vector3(0.35, 6.15, 16.4), target: new THREE.Vector3(0, 2.85, 0) };
}

function resetCamera(instant = false) {
  const pose = getDefaultCameraPose();
  if (instant) {
    camera.position.copy(pose.pos);
    controls.target.copy(pose.target);
    controls.update();
    cameraAnim = null;
  } else {
    cameraAnim = {
      startPos: camera.position.clone(),
      endPos: pose.pos.clone(),
      startTarget: controls.target.clone(),
      endTarget: pose.target.clone(),
      progress: 0,
    };
  }
}

let cameraAnim = null;
resetCamera(true);

// =============================================================================
// 2. Post-Processing (Subtle Cinematic Bloom)
// =============================================================================
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.44,
  0.56,
  0.78
);
composer.addPass(bloomPass);

const outputPass = new OutputPass();
composer.addPass(outputPass);

// =============================================================================
// 3. Dramatic Gallery Studio Lighting
// =============================================================================
const keyLight = new THREE.DirectionalLight('#ffc98a', 3.15);
keyLight.position.set(-4.5, 11.5, 3.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(highQuality ? 2048 : 1024, highQuality ? 2048 : 1024);
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 26;
keyLight.shadow.camera.left = -7.5;
keyLight.shadow.camera.right = 7.5;
keyLight.shadow.camera.top = 7.5;
keyLight.shadow.camera.bottom = -7.5;
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.03;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight('#7c523c', 0.52);
fillLight.position.set(7.5, 4.5, -5.5);
scene.add(fillLight);

const hemiLight = new THREE.HemisphereLight('#e0a675', '#26170d', 0.62);
scene.add(hemiLight);

const treeSpot = new THREE.SpotLight('#ffd294', 18, 16, Math.PI * 0.24, 0.72, 1.35);
treeSpot.position.set(-1.2, 8.2, 1.2);
treeSpot.target.position.set(1.5, 2.8, -0.3);
scene.add(treeSpot);
scene.add(treeSpot.target);

// =============================================================================
// 4. Build All Diorama Modules with High-Res Macro Texture Suite
// =============================================================================
// Auto-detect Simplified vs Traditional Chinese based on visitor's phone/browser language!
const navLang = (navigator.language || '').toLowerCase();
let currentLang = navLang.includes('cn') || navLang.includes('sg') || navLang.includes('hans')
  ? 'zh-Hans'
  : 'zh-Hant';
const t = () => I18N[currentLang];

const textures = {
  walnut: createWalnutTextures(),
  furnitureWood: createFurnitureWoodTextures(),
  barrelStave: createBarrelStaveTextures(),
  porcelain: createPorcelainPatternTexture(),
  birdFeather: createBirdFeatherTextures(),
  leafCluster: createLeafClusterTextures(),
  pineFrond: createPineFrondTextures(),
  fern: createFernTexture(),
  singleLeaf: createSingleLeafTexture(),
  softGlow: createSoftGlowTexture(),
  smokePuff: createSmokePuffTexture(),
  shingle: createShingleTextures(),
  woodPlank: createWoodPlankTextures(),
  rock: createRockTextures(),
  terrainDetail: createTerrainDetailTextures(),
  brick: createBrickTextures(),
  bark: createBarkTextures(),
  knitScarf: createKnitScarfTextures(),
  snow: createSnowTextures(),
  cabinRug: createCabinRugTexture(),
  treeRing: createTreeRingTexture(),
  brassPlaque: createBrassPlaqueTexture(I18N[currentLang].plaqueTitle),
};

const dioramaGroup = new THREE.Group();
scene.add(dioramaGroup);

const plinthTerrain = createPlinthAndTerrain(textures);
const pond = createPond(textures);
const cabin = createCabin(textures);
const heroTree = createHeroTree(textures);
const flora = createFloraAndPines(textures);
const seasonalProps = createSeasonalProps(textures);
const sky = createSkyAtmosphere();
const particles = createParticles(textures);

dioramaGroup.add(
  plinthTerrain.group,
  pond.group,
  cabin.group,
  heroTree.group,
  flora.group,
  seasonalProps.group,
  sky.group,
  particles.group
);

const audio = new AudioEngine();

// =============================================================================
// 5. Seasonal State, i18n (繁體 / 简体) & Interactive Controls
// =============================================================================
let targetSeason = 2.0;
let currentSeason = 2.0;
let targetDayNight = 0.28;
let currentDayNight = 0.28;
let autoCycle = false;

const seasonState = createSeasonState();

// UI Elements
const seasonButtons = document.querySelectorAll('.season-btn');
const sliderSeason = document.getElementById('slider-season');
const sliderTime = document.getElementById('slider-time');
const valSeason = document.getElementById('val-season');
const valTime = document.getElementById('val-time');
const brandTitleText = document.getElementById('brand-title-text');
const seasonPoem = document.getElementById('season-poem');
const seasonDot = document.getElementById('season-dot');
const hudBottom = document.getElementById('hud-bottom');
const btnDrawer = document.getElementById('btn-drawer');
const drawerLabel = document.getElementById('drawer-label');
const labelSeason = document.getElementById('label-season');
const labelTime = document.getElementById('label-time');
const btnLang = document.getElementById('btn-lang');
const langLabel = document.getElementById('lang-label');
const btnAudio = document.getElementById('btn-audio');
const btnAuto = document.getElementById('btn-auto');
const btnDayNight = document.getElementById('btn-daynight');
const btnReset = document.getElementById('btn-reset');
const btnHelp = document.getElementById('btn-help');
const btnCloseHelp = document.getElementById('btn-close-help');
const helpModal = document.getElementById('help-modal');
const helpTitle = document.getElementById('help-title');
const helpList = document.getElementById('help-list');
const qualityLabel = document.getElementById('quality-label');
const btnQuality = document.getElementById('btn-quality');
const toastEl = document.getElementById('interaction-toast');
const loadingVeil = document.getElementById('loading-veil');
const loadingText = document.getElementById('loading-text');

let toastTimer = null;
function showToast(msg, duration = 2800) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, duration);
}

function getTimeLabel(val) {
  const tl = t().timeLabels;
  if (val < 0.16) return tl.morning;
  if (val < 0.42) return tl.golden;
  if (val < 0.72) return tl.dusk;
  return tl.night;
}

function getLocalizedSolarTerm(rawSeason) {
  const wrapped = ((rawSeason % 4) + 4) % 4;
  const terms = t().solarTerms;
  const idx = Math.floor((wrapped / 4) * terms.length) % terms.length;
  return terms[idx];
}

function applyLanguage(lang, updatePlaque = true) {
  currentLang = lang;
  const dict = I18N[lang];

  document.documentElement.lang = lang;
  document.title = dict.pageTitle;
  brandTitleText.textContent = dict.brandTitle;
  langLabel.textContent = dict.langBtnText;
  drawerLabel.textContent = dict.drawerLabel;
  labelSeason.textContent = dict.sliderSeason;
  labelTime.textContent = dict.sliderTime;
  helpTitle.textContent = dict.helpTitle;
  qualityLabel.textContent = dict.qualityLabel;
  loadingText.textContent = dict.loading;

  btnLang.title = dict.btnTitles.lang;
  btnAudio.title = dict.btnTitles.audio;
  btnAuto.title = dict.btnTitles.auto;
  btnDayNight.title = dict.btnTitles.daynight;
  btnReset.title = dict.btnTitles.reset;
  btnHelp.title = dict.btnTitles.help;

  btnQuality.textContent = highQuality ? dict.qualityHighBtn : dict.qualityFastBtn;

  seasonButtons.forEach((btn) => {
    const idx = Number(btn.dataset.season);
    const nameEl = btn.querySelector('.s-name');
    if (nameEl) nameEl.textContent = dict.seasonNames[idx];
  });

  // Rebuild Help Guide items cleanly
  helpList.innerHTML = dict.helpItems
    .map(([badge, desc]) => `<li><span class="help-badge">${badge}</span> ${desc}</li>`)
    .join('');

  // Refresh live HUD indicators
  seasonPoem.textContent = dict.poems[seasonState.nearestIndex];
  valSeason.textContent = getLocalizedSolarTerm(currentSeason);
  valTime.textContent = getTimeLabel(currentDayNight);

  // Dynamically re-engrave the 3D Brushed Brass Plinth Nameplate!
  if (updatePlaque) {
    plinthTerrain.setPlaqueTexture(createBrassPlaqueTexture(dict.plaqueTitle));
  }
}

applyLanguage(currentLang, false);
toastEl.textContent = t().initialToast;
toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 6500);

btnLang.addEventListener('click', () => {
  const next = currentLang === 'zh-Hant' ? 'zh-Hans' : 'zh-Hant';
  applyLanguage(next, true);
  showToast(t().toasts.langSwitched, 1800);
});

function selectSeason(idx) {
  autoCycle = false;
  btnAuto.classList.remove('active');
  btnAuto.setAttribute('aria-pressed', 'false');

  const currMod = ((currentSeason % 4) + 4) % 4;
  let diff = idx - currMod;
  if (diff > 2) diff -= 4;
  if (diff < -2) diff += 4;
  targetSeason = currentSeason + diff;

  seasonButtons.forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.season) === idx);
  });
  showToast(t().seasonTips[idx], 2600);
}

seasonButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectSeason(Number(btn.dataset.season));
  });
});

sliderSeason.addEventListener('input', (e) => {
  autoCycle = false;
  btnAuto.classList.remove('active');
  const v = parseFloat(e.target.value);
  targetSeason = v;
  currentSeason = v;
});

sliderTime.addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  targetDayNight = v;
  currentDayNight = v;
  const isNight = v > 0.55;
  btnDayNight.classList.toggle('active', isNight);
  btnDayNight.setAttribute('aria-pressed', String(isNight));
  valTime.textContent = getTimeLabel(v);
});

btnDrawer.addEventListener('click', () => {
  const open = hudBottom.classList.toggle('expanded');
  btnDrawer.setAttribute('aria-expanded', String(open));
});

btnAudio.addEventListener('click', () => {
  const on = audio.toggle();
  btnAudio.classList.toggle('active', on);
  btnAudio.setAttribute('aria-pressed', String(on));
  showToast(on ? t().toasts.audioOn : t().toasts.audioOff, 1800);
});

btnAuto.addEventListener('click', () => {
  autoCycle = !autoCycle;
  btnAuto.classList.toggle('active', autoCycle);
  btnAuto.setAttribute('aria-pressed', String(autoCycle));
  showToast(autoCycle ? t().toasts.autoOn : t().toasts.autoOff, 1800);
});

btnDayNight.addEventListener('click', () => {
  const toNight = targetDayNight < 0.55;
  targetDayNight = toNight ? 0.92 : 0.28;
  btnDayNight.classList.toggle('active', toNight);
  btnDayNight.setAttribute('aria-pressed', String(toNight));
  showToast(toNight ? t().toasts.toNight : t().toasts.toDay, 2200);
});

btnReset.addEventListener('click', () => {
  resetCamera(false);
  showToast(t().toasts.resetCam, 1400);
});

btnHelp.addEventListener('click', () => {
  helpModal.classList.add('open');
  helpModal.setAttribute('aria-hidden', 'false');
  btnHelp.setAttribute('aria-expanded', 'true');
});

function closeHelp() {
  helpModal.classList.remove('open');
  helpModal.setAttribute('aria-hidden', 'true');
  btnHelp.setAttribute('aria-expanded', 'false');
}

btnCloseHelp.addEventListener('click', closeHelp);
helpModal.addEventListener('click', (e) => {
  if (e.target === helpModal) closeHelp();
});

btnQuality.addEventListener('click', () => {
  highQuality = !highQuality;
  btnQuality.textContent = highQuality ? t().qualityHighBtn : t().qualityFastBtn;
  renderer.setPixelRatio(getTargetDPR());
  composer.setPixelRatio(getTargetDPR());
  showToast(highQuality ? t().toasts.qualityHigh : t().toasts.qualityFast, 2000);
});

// =============================================================================
// 6. Direct 3D Scene Tap Interaction (Mobile & Desktop Safe)
// =============================================================================
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const activePointers = new Set();
let downInfo = null;

const interactiveTargets = [
  seasonalProps.snowmanAnchor,
  seasonalProps.birdGroup,
  pond.waterMesh,
  cabin.group,
  heroTree.group,
  sky.cloudHitBox,
];

renderer.domElement.addEventListener('pointerdown', (e) => {
  activePointers.add(e.pointerId);
  if (activePointers.size === 1) {
    downInfo = { x: e.clientX, y: e.clientY, time: performance.now(), id: e.pointerId };
  } else {
    downInfo = null;
  }
  cameraAnim = null;
});

renderer.domElement.addEventListener('pointercancel', (e) => {
  activePointers.delete(e.pointerId);
  downInfo = null;
});

renderer.domElement.addEventListener('pointerup', (e) => {
  activePointers.delete(e.pointerId);
  if (!downInfo || downInfo.id !== e.pointerId) return;

  const dist = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y);
  const elapsed = performance.now() - downInfo.time;
  downInfo = null;

  if (dist > 10 || elapsed > 340) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(interactiveTargets, true);
  if (!hits.length) return;

  const hit = hits[0];
  let obj = hit.object;
  let type = obj.userData?.interactiveType;
  while (!type && obj.parent) {
    obj = obj.parent;
    type = obj.userData?.interactiveType;
  }

  const nowSec = clock.getElapsedTime();
  const ts = t().toasts;

  if (type === 'snowman') {
    seasonalProps.triggerSnowmanBounce();
    audio.playPondRipple(true);
    showToast(ts.snowman, 2000);
  } else if (type === 'bird') {
    seasonalProps.triggerBirdFlutter();
    audio.playTreeRustle();
    showToast(ts.bird, 2100);
  } else if (type === 'pond') {
    pond.addRipple(hit.point.x, hit.point.z, nowSec, 1.05);
    seasonalProps.startleKoi();
    const frozen = seasonState.iceFactor > 0.55;
    audio.playPondRipple(frozen);
    showToast(frozen ? ts.pondFrozen : ts.pondLiquid, 1900);
  } else if (type === 'tree') {
    heroTree.triggerShake(1.1);
    particles.emitTreeBurst(heroTree.getCanopyBurstPoints(), 52);
    audio.playTreeRustle();
    showToast(ts.tree[seasonState.nearestIndex], 1900);
  } else if (type === 'cabin') {
    const lit = cabin.toggleLights();
    audio.playCabinToggle(lit);
    showToast(lit ? ts.cabinOn : ts.cabinOff, 1900);
  } else if (type === 'cloud') {
    sky.triggerCloudSurge();
    heroTree.triggerShake(0.65);
    particles.emitTreeBurst(heroTree.getCanopyBurstPoints(), 30);
    audio.playCloudWind();
    showToast(ts.cloud[seasonState.nearestIndex], 2000);
  }
});

if (!isMobileDevice) {
  let hoverCheckThrottle = 0;
  renderer.domElement.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - hoverCheckThrottle < 60) return;
    hoverCheckThrottle = now;

    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(interactiveTargets, true);
    container.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  });
}

// =============================================================================
// 7. Resize Handling
// =============================================================================
function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
}
window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    handleResize();
    resetCamera(false);
  }, 150);
});

// =============================================================================
// 8. Main Animation Loop
// =============================================================================
const clock = new THREE.Clock();
let lastUiSeasonIdx = -1;
let lastUiLabel = '';

function updateBackgroundStyle(st) {
  const c1 = '#' + st.bgCenter.getHexString();
  const c2 = '#' + st.bgEdge.getHexString();
  container.style.background = `radial-gradient(circle at 50% 42%, ${c1} 0%, ${c2} 66%, #020202 100%)`;
}

let bgUpdateCooldown = 0;

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.getElapsedTime();

  if (autoCycle) {
    targetSeason += dt * 0.14;
    currentSeason = targetSeason;
  } else {
    currentSeason += (targetSeason - currentSeason) * Math.min(1, dt * 3.8);
  }
  currentDayNight += (targetDayNight - currentDayNight) * Math.min(1, dt * 3.5);

  evaluateSeasonState(seasonState, currentSeason, currentDayNight);

  scene.fog.color.copy(seasonState.fogColor);
  keyLight.color.copy(seasonState.keyColor);
  keyLight.intensity = seasonState.keyIntensity;
  fillLight.color.copy(seasonState.fillColor);
  fillLight.intensity = seasonState.fillIntensity;
  hemiLight.color.copy(seasonState.hemiSky);
  hemiLight.groundColor.copy(seasonState.hemiGround);
  hemiLight.intensity = seasonState.hemiIntensity;
  // Slightly dial down studio reflection env at midnight for rich moody shadows
  scene.environmentIntensity = 0.28 * (1 - seasonState.dayNight * 0.48);

  treeSpot.color.copy(seasonState.rayColor);
  treeSpot.intensity = 16 * (1 - seasonState.dayNight * 0.45) * (1 + sky.weatherSurge * 0.35);

  bloomPass.strength = seasonState.bloomStrength;

  bgUpdateCooldown -= dt;
  if (bgUpdateCooldown <= 0) {
    bgUpdateCooldown = 0.08;
    updateBackgroundStyle(seasonState);
  }

  const wrappedSeason = ((currentSeason % 4) + 4) % 4;
  if (document.activeElement !== sliderSeason) {
    sliderSeason.value = wrappedSeason.toFixed(3);
  }
  if (document.activeElement !== sliderTime) {
    sliderTime.value = currentDayNight.toFixed(3);
    valTime.textContent = getTimeLabel(currentDayNight);
  }
  const termText = getLocalizedSolarTerm(currentSeason);
  if (termText !== lastUiLabel) {
    lastUiLabel = termText;
    valSeason.textContent = termText;
  }
  if (seasonState.nearestIndex !== lastUiSeasonIdx) {
    lastUiSeasonIdx = seasonState.nearestIndex;
    seasonPoem.textContent = t().poems[lastUiSeasonIdx];
    seasonDot.style.backgroundColor = seasonState.dotColor;
    seasonDot.style.boxShadow = `0 0 12px ${seasonState.dotColor}`;
    seasonButtons.forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.season) === lastUiSeasonIdx);
    });
  }

  if (cameraAnim) {
    cameraAnim.progress = Math.min(1, cameraAnim.progress + dt * 2.2);
    const k = 1 - Math.pow(1 - cameraAnim.progress, 3);
    camera.position.lerpVectors(cameraAnim.startPos, cameraAnim.endPos, k);
    controls.target.lerpVectors(cameraAnim.startTarget, cameraAnim.endTarget, k);
    if (cameraAnim.progress >= 1) cameraAnim = null;
  }

  controls.update();
  controls.target.x = THREE.MathUtils.clamp(controls.target.x, -4.6, 4.6);
  controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.35, 6.4);
  controls.target.z = THREE.MathUtils.clamp(controls.target.z, -3.4, 3.4);

  const windSurge = sky.weatherSurge;
  plinthTerrain.update(seasonState);
  cabin.update(time, dt, seasonState);
  pond.update(time, seasonState, cabin.currentLit);
  heroTree.update(time, dt, seasonState, windSurge);
  flora.update(time, seasonState, windSurge);
  seasonalProps.update(time, dt, seasonState, windSurge, (rx, rz, str) => {
    pond.addRipple(rx, rz, time, str);
  });
  sky.update(time, dt, seasonState);
  particles.update(time, dt, seasonState, windSurge);
  audio.update(dt, seasonState, windSurge);

  if (highQuality) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

evaluateSeasonState(seasonState, currentSeason, currentDayNight);
updateBackgroundStyle(seasonState);
animate();

requestAnimationFrame(() => {
  setTimeout(() => {
    loadingVeil.classList.add('done');
  }, 260);
});
