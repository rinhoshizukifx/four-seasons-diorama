import * as THREE from 'three';

/**
 * Continuous 4-season visual & atmospheric palette definitions.
 * Season index wraps cyclically in [0, 4):
 *   0.0 = Spring (春 · 櫻落)
 *   1.0 = Summer (夏 · 螢光)
 *   2.0 = Autumn (秋 · 楓紅)  <-- Default opening scene matching reference
 *   3.0 = Winter (冬 · 初雪)
 */

const C = (hex) => new THREE.Color(hex);

export const SEASON_PRESETS = [
  // 0: SPRING (春 · 櫻落)
  {
    name: '春 · 櫻落',
    poem: '春分 · 櫻霧輕飛，晨露微光',
    dotColor: '#f7a8c4',
    bgCenter: C('#141115'),
    bgEdge: C('#050406'),
    fogColor: C('#120e12'),
    // Lighting
    keyColor: C('#ffe6d4'),
    keyIntensity: 2.85,
    fillColor: C('#8baad4'),
    fillIntensity: 0.65,
    hemiSky: C('#e8c8d8'),
    hemiGround: C('#232c1d'),
    hemiIntensity: 0.72,
    // Cloud & God Rays
    cloudTop: C('#fff4f0'),
    cloudMid: C('#f4d2d9'),
    cloudUnder: C('#ffd4b8'),
    rayColor: C('#ffdfcf'),
    rayOpacity: 0.11,
    // Hero Tree Foliage (sakura pink / blush / fresh tender green)
    heroColors: [C('#ffb7ce'), C('#ffdce8'), C('#f58eb2'), C('#fff2f6'), C('#b8d98b')],
    heroScale: 1.02,
    heroEmissive: C('#4a1c2a'),
    heroEmissiveStrength: 0.28,
    // Accent front-left bush
    bushColors: [C('#ffa8c6'), C('#ffd1e2'), C('#9bd178')],
    // Pines
    pineBase: C('#2b4a2b'),
    pineTip: C('#4d7740'),
    // Ground & Grass
    terrainLow: C('#2a3b1e'),
    terrainHigh: C('#4a632e'),
    terrainPath: C('#463a2f'),
    grassBase: C('#2f5222'),
    grassTip: C('#7da84b'),
    flowerColors: [C('#ffb7d5'), C('#fff4a3'), C('#ffffff'), C('#b8d8ff')],
    flowerVisibility: 1.0,
    // Pond
    waterDeep: C('#12242c'),
    waterShallow: C('#2c5560'),
    waterReflect: C('#f7b5c7'),
    iceFactor: 0.0,
    // Snow & Weather
    snowFactor: 0.0,
    fireflyFactor: 0.15,
    // Falling particles
    particleColors: [C('#ffc0d6'), C('#ffe2ec'), C('#ff9ec0'), C('#ffffff')],
    particleGravity: 0.42,
    particleFlutter: 1.25,
    particleSize: 1.0,
    // Bloom
    bloomStrength: 0.42,
  },

  // 1: SUMMER (夏 · 螢光)
  {
    name: '夏 · 螢光',
    poem: '夏至 · 濃蔭碧水，微風螢火',
    dotColor: '#69c97b',
    bgCenter: C('#0b1210'),
    bgEdge: C('#030505'),
    fogColor: C('#09100e'),
    keyColor: C('#fff1cf'),
    keyIntensity: 3.1,
    fillColor: C('#5f9dc9'),
    fillIntensity: 0.72,
    hemiSky: C('#b8e0d2'),
    hemiGround: C('#1a2b14'),
    hemiIntensity: 0.78,
    cloudTop: C('#ffffff'),
    cloudMid: C('#d8e8e6'),
    cloudUnder: C('#ffe6ba'),
    rayColor: C('#fff0c8'),
    rayOpacity: 0.11,
    heroColors: [C('#3f8a36'), C('#62ad3c'), C('#2b6b29'), C('#8bc246'), C('#4c993b')],
    heroScale: 1.12,
    heroEmissive: C('#193812'),
    heroEmissiveStrength: 0.2,
    bushColors: [C('#449438'), C('#7ec447'), C('#f2d04e')],
    pineBase: C('#1c3c22'),
    pineTip: C('#336634'),
    terrainLow: C('#1d3317'),
    terrainHigh: C('#355723'),
    terrainPath: C('#4a3c2d'),
    grassBase: C('#22471a'),
    grassTip: C('#5f9c37'),
    flowerColors: [C('#ffe46b'), C('#ff8866'), C('#ffffff'), C('#9be8ff')],
    flowerVisibility: 0.9,
    waterDeep: C('#0b242c'),
    waterShallow: C('#1e5c63'),
    waterReflect: C('#7bc47f'),
    iceFactor: 0.0,
    snowFactor: 0.0,
    fireflyFactor: 1.0,
    particleColors: [C('#d4ff8a'), C('#85cc5e'), C('#fff3a6'), C('#a3e072')],
    particleGravity: 0.25,
    particleFlutter: 0.9,
    particleSize: 0.72,
    bloomStrength: 0.46,
  },

  // 2: AUTUMN (秋 · 楓紅) — Signature Reference Match!
  {
    name: '秋 · 楓紅',
    poem: '秋分 · 楓落暖舍，斜光穿雲',
    dotColor: '#f28c38',
    bgCenter: C('#140d09'),
    bgEdge: C('#050302'),
    fogColor: C('#110a07'),
    keyColor: C('#ffc98a'),
    keyIntensity: 3.15,
    fillColor: C('#7c523c'),
    fillIntensity: 0.5,
    hemiSky: C('#e0a675'),
    hemiGround: C('#26170d'),
    hemiIntensity: 0.62,
    cloudTop: C('#fff3db'),
    cloudMid: C('#e8c399'),
    cloudUnder: C('#d98d4e'),
    rayColor: C('#ffcf91'),
    rayOpacity: 0.135,
    heroColors: [C('#f59a2d'), C('#ffbe47'), C('#d94b1e'), C('#ffd56b'), C('#b83414')],
    heroScale: 1.0,
    heroEmissive: C('#6b2a08'),
    heroEmissiveStrength: 0.32,
    bushColors: [C('#e8561e'), C('#ffaa38'), C('#c43012')],
    pineBase: C('#23331d'),
    pineTip: C('#3f542c'),
    terrainLow: C('#362313'),
    terrainHigh: C('#6b411c'),
    terrainPath: C('#423125'),
    grassBase: C('#5c391c'),
    grassTip: C('#b86826'),
    flowerColors: [C('#7b5cb8'), C('#e89a38'), C('#c94a22'), C('#ffd27d')],
    flowerVisibility: 0.65,
    waterDeep: C('#12171d'),
    waterShallow: C('#2b333b'),
    waterReflect: C('#f08a35'),
    iceFactor: 0.0,
    snowFactor: 0.0,
    fireflyFactor: 0.08,
    particleColors: [C('#ffbe42'), C('#f27922'), C('#d63d18'), C('#ffe07a')],
    particleGravity: 0.56,
    particleFlutter: 1.15,
    particleSize: 1.05,
    bloomStrength: 0.46,
  },

  // 3: WINTER (冬 · 初雪)
  {
    name: '冬 · 初雪',
    poem: '冬至 · 瑞雪覆瓦，爐火映冰',
    dotColor: '#a8d5ff',
    bgCenter: C('#0c1118'),
    bgEdge: C('#030508'),
    fogColor: C('#0a0f16'),
    keyColor: C('#c7dff5'),
    keyIntensity: 1.85,
    fillColor: C('#4f74a3'),
    fillIntensity: 0.52,
    hemiSky: C('#8fb3d9'),
    hemiGround: C('#1a2330'),
    hemiIntensity: 0.52,
    cloudTop: C('#d8e6f5'),
    cloudMid: C('#9db5cf'),
    cloudUnder: C('#6c88a8'),
    rayColor: C('#b8d8fc'),
    rayOpacity: 0.095,
    // Bare branches + delicate frost-crystal clusters
    heroColors: [C('#e8f3ff'), C('#cfe3f7'), C('#ffffff'), C('#b7d2eb'), C('#dcebfa')],
    heroScale: 0.24,
    heroEmissive: C('#1c334a'),
    heroEmissiveStrength: 0.25,
    bushColors: [C('#d4e6f5'), C('#eef6ff'), C('#9cb6cc')],
    pineBase: C('#1d332d'),
    pineTip: C('#7fa19c'),
    terrainLow: C('#8aa2b8'),
    terrainHigh: C('#e4eff8'),
    terrainPath: C('#56616e'),
    grassBase: C('#53636e'),
    grassTip: C('#cde0ee'),
    flowerColors: [C('#ffffff'), C('#d8ecff'), C('#ffffff'), C('#c0dcff')],
    flowerVisibility: 0.0,
    waterDeep: C('#2b4559'),
    waterShallow: C('#8eb4cf'),
    waterReflect: C('#cce6ff'),
    iceFactor: 1.0,
    snowFactor: 1.0,
    fireflyFactor: 0.05,
    particleColors: [C('#ffffff'), C('#e3f2ff'), C('#d1e9ff'), C('#ffffff')],
    particleGravity: 0.48,
    particleFlutter: 0.85,
    particleSize: 0.82,
    bloomStrength: 0.38,
  },
];

// Reusable blended state container to avoid per-frame allocations
export function createSeasonState() {
  return {
    seasonValue: 2.0,
    dayNight: 0.28, // 0 = bright golden day, 0.28 = studio golden mood, 1 = cozy midnight
    bgCenter: new THREE.Color(),
    bgEdge: new THREE.Color(),
    fogColor: new THREE.Color(),
    keyColor: new THREE.Color(),
    keyIntensity: 3.0,
    fillColor: new THREE.Color(),
    fillIntensity: 0.5,
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiIntensity: 0.6,
    cloudTop: new THREE.Color(),
    cloudMid: new THREE.Color(),
    cloudUnder: new THREE.Color(),
    rayColor: new THREE.Color(),
    rayOpacity: 0.2,
    heroColors: Array.from({ length: 5 }, () => new THREE.Color()),
    heroScale: 1.0,
    heroEmissive: new THREE.Color(),
    heroEmissiveStrength: 0.35,
    bushColors: Array.from({ length: 3 }, () => new THREE.Color()),
    pineBase: new THREE.Color(),
    pineTip: new THREE.Color(),
    terrainLow: new THREE.Color(),
    terrainHigh: new THREE.Color(),
    terrainPath: new THREE.Color(),
    grassBase: new THREE.Color(),
    grassTip: new THREE.Color(),
    flowerColors: Array.from({ length: 4 }, () => new THREE.Color()),
    flowerVisibility: 0.6,
    waterDeep: new THREE.Color(),
    waterShallow: new THREE.Color(),
    waterReflect: new THREE.Color(),
    iceFactor: 0.0,
    snowFactor: 0.0,
    fireflyFactor: 0.1,
    particleColors: Array.from({ length: 4 }, () => new THREE.Color()),
    particleGravity: 0.5,
    particleFlutter: 1.0,
    particleSize: 1.0,
    bloomStrength: 0.46,
    nearestIndex: 2,
    seasonLabel: '秋分 · 10月',
    poem: SEASON_PRESETS[2].poem,
    dotColor: SEASON_PRESETS[2].dotColor,
  };
}

const SOLAR_TERMS = [
  '立春 · 2月', '春分 · 3月', '穀雨 · 4月',
  '立夏 · 5月', '夏至 · 6月', '大暑 · 7月',
  '立秋 · 8月', '秋分 · 10月', '霜降 · 11月',
  '立冬 · 12月', '冬至 · 1月', '大寒 · 1月',
];

const _nightTint = new THREE.Color('#2d4a7c');
const _nightBg = new THREE.Color('#05070d');
const _nightCloud = new THREE.Color('#3c4e6b');
const _nightRay = new THREE.Color('#8cb5e8');

function lerpNum(a, b, t) {
  return a + (b - a) * t;
}

export function evaluateSeasonState(out, rawSeason, dayNight) {
  const wrapped = ((rawSeason % 4) + 4) % 4;
  const idxA = Math.floor(wrapped) % 4;
  const idxB = (idxA + 1) % 4;
  const frac = wrapped - Math.floor(wrapped);
  // Smooth S-curve for natural seasonal transitions
  const t = frac * frac * (3 - 2 * frac);

  const A = SEASON_PRESETS[idxA];
  const B = SEASON_PRESETS[idxB];

  out.seasonValue = wrapped;
  out.dayNight = dayNight;
  out.nearestIndex = Math.round(wrapped) % 4;

  const termIdx = Math.floor((wrapped / 4) * SOLAR_TERMS.length) % SOLAR_TERMS.length;
  out.seasonLabel = SOLAR_TERMS[termIdx];
  out.poem = SEASON_PRESETS[out.nearestIndex].poem;
  out.dotColor = SEASON_PRESETS[out.nearestIndex].dotColor;

  out.bgCenter.copy(A.bgCenter).lerp(B.bgCenter, t);
  out.bgEdge.copy(A.bgEdge).lerp(B.bgEdge, t);
  out.fogColor.copy(A.fogColor).lerp(B.fogColor, t);

  out.keyColor.copy(A.keyColor).lerp(B.keyColor, t);
  out.keyIntensity = lerpNum(A.keyIntensity, B.keyIntensity, t);
  out.fillColor.copy(A.fillColor).lerp(B.fillColor, t);
  out.fillIntensity = lerpNum(A.fillIntensity, B.fillIntensity, t);
  out.hemiSky.copy(A.hemiSky).lerp(B.hemiSky, t);
  out.hemiGround.copy(A.hemiGround).lerp(B.hemiGround, t);
  out.hemiIntensity = lerpNum(A.hemiIntensity, B.hemiIntensity, t);

  out.cloudTop.copy(A.cloudTop).lerp(B.cloudTop, t);
  out.cloudMid.copy(A.cloudMid).lerp(B.cloudMid, t);
  out.cloudUnder.copy(A.cloudUnder).lerp(B.cloudUnder, t);
  out.rayColor.copy(A.rayColor).lerp(B.rayColor, t);
  out.rayOpacity = lerpNum(A.rayOpacity, B.rayOpacity, t);

  for (let i = 0; i < 5; i++) {
    out.heroColors[i].copy(A.heroColors[i]).lerp(B.heroColors[i], t);
  }
  out.heroScale = lerpNum(A.heroScale, B.heroScale, t);
  out.heroEmissive.copy(A.heroEmissive).lerp(B.heroEmissive, t);
  out.heroEmissiveStrength = lerpNum(A.heroEmissiveStrength, B.heroEmissiveStrength, t);

  for (let i = 0; i < 3; i++) {
    out.bushColors[i].copy(A.bushColors[i]).lerp(B.bushColors[i], t);
  }
  out.pineBase.copy(A.pineBase).lerp(B.pineBase, t);
  out.pineTip.copy(A.pineTip).lerp(B.pineTip, t);

  out.terrainLow.copy(A.terrainLow).lerp(B.terrainLow, t);
  out.terrainHigh.copy(A.terrainHigh).lerp(B.terrainHigh, t);
  out.terrainPath.copy(A.terrainPath).lerp(B.terrainPath, t);
  out.grassBase.copy(A.grassBase).lerp(B.grassBase, t);
  out.grassTip.copy(A.grassTip).lerp(B.grassTip, t);

  for (let i = 0; i < 4; i++) {
    out.flowerColors[i].copy(A.flowerColors[i]).lerp(B.flowerColors[i], t);
    out.particleColors[i].copy(A.particleColors[i]).lerp(B.particleColors[i], t);
  }
  out.flowerVisibility = lerpNum(A.flowerVisibility, B.flowerVisibility, t);

  out.waterDeep.copy(A.waterDeep).lerp(B.waterDeep, t);
  out.waterShallow.copy(A.waterShallow).lerp(B.waterShallow, t);
  out.waterReflect.copy(A.waterReflect).lerp(B.waterReflect, t);
  out.iceFactor = lerpNum(A.iceFactor, B.iceFactor, t);
  out.snowFactor = lerpNum(A.snowFactor, B.snowFactor, t);
  out.fireflyFactor = lerpNum(A.fireflyFactor, B.fireflyFactor, t);

  out.particleGravity = lerpNum(A.particleGravity, B.particleGravity, t);
  out.particleFlutter = lerpNum(A.particleFlutter, B.particleFlutter, t);
  out.particleSize = lerpNum(A.particleSize, B.particleSize, t);
  out.bloomStrength = lerpNum(A.bloomStrength, B.bloomStrength, t);

  // Apply Day/Night mood modulation:
  // dayNight = 0.0 -> brighter sunlit studio
  // dayNight = 0.28 -> signature dramatic gallery twilight/golden hour
  // dayNight = 1.0 -> deep starry moonlit night (cabin warm glow & fireflies pop!)
  const night = Math.max(0, (dayNight - 0.28) / 0.72);
  const brightBoost = Math.max(0, (0.28 - dayNight) / 0.28);

  if (brightBoost > 0) {
    out.keyIntensity *= 1 + brightBoost * 0.28;
    out.hemiIntensity *= 1 + brightBoost * 0.35;
    out.rayOpacity *= 1 + brightBoost * 0.15;
  }

  if (night > 0) {
    const ns = night * night * (3 - 2 * night);
    out.bgCenter.lerp(_nightBg, ns * 0.75);
    out.keyColor.lerp(_nightTint, ns * 0.85);
    out.keyIntensity *= 1 - ns * 0.62;
    out.fillColor.lerp(_nightTint, ns * 0.6);
    out.fillIntensity *= 1 - ns * 0.35;
    out.hemiSky.lerp(_nightTint, ns * 0.7);
    out.hemiIntensity *= 1 - ns * 0.55;
    out.cloudTop.lerp(_nightCloud, ns * 0.72);
    out.cloudMid.lerp(_nightCloud, ns * 0.75);
    out.cloudUnder.lerp(_nightRay, ns * 0.65);
    out.rayColor.lerp(_nightRay, ns * 0.85);
    out.rayOpacity *= 1 - ns * 0.28;
    out.heroEmissiveStrength *= 1 - ns * 0.45;
    // Night makes fireflies emerge slightly in spring/autumn too, and dramatically in summer!
    out.fireflyFactor = Math.min(1, out.fireflyFactor + ns * (1 - out.snowFactor) * 0.55);
    out.bloomStrength += ns * 0.16;
  }

  return out;
}
