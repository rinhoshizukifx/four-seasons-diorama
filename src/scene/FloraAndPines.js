import * as THREE from 'three';
import {
  BASE_HALF_X,
  BASE_HALF_Z,
  getTerrainHeight,
  isInsidePond,
  getCabinPadWeight,
  isNearPath,
  getPondField,
} from '../utils/terrainMath.js';

/**
 * Photorealistic Miniature Woodland Botany:
 * 1. 9 Evergreen Spruce/Pine Trees built from gnarled bark trunks + ~520 instanced feathery
 *    alpha-cutout pine needle bough fronds (ZERO low-poly cones!) with snow resting naturally on top of needles!
 * 2. Front-left glowing accent maple/sakura bush with woody branching twigs
 * 3. ~110 instanced woodland fern fronds tucked around boulders, pond shore & cabin foundation
 * 4. ~2,100 gracefully curved 2-segment wind-swaying grass tufts & tall pond reeds
 * 5. ~320 scattered fallen ground leaves / sakura petals carpet + seasonal wildflowers
 */
export function createFloraAndPines(textures) {
  const group = new THREE.Group();
  group.name = 'FloraAndPines';

  // --- 1. Realistic Coniferous Spruce / Pine Trees (Feathery Instanced Needle Fronds!) ---
  const trunkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b2619'),
    map: textures.bark.map,
    bumpMap: textures.bark.bumpMap,
    bumpScale: 0.065,
    roughness: 0.94,
  });

  const pinePlacements = [
    // Left dense cluster behind cabin
    { x: -4.25, z: -1.42, s: 1.12 },
    { x: -3.55, z: -2.42, s: 1.42 },
    { x: -2.28, z: -2.65, s: 1.12 },
    { x: -1.35, z: -2.18, s: 0.94 },
    // Mid-back slender spruce framing the hero tree
    { x: 0.78, z: -2.35, s: 0.98 },
    // Right edge tall framing pines
    { x: 3.78, z: -1.85, s: 1.2 },
    { x: 4.35, z: -0.45, s: 1.34 },
    { x: 4.55, z: 0.85, s: 0.96 },
    { x: -4.58, z: -0.08, s: 0.84 },
  ];

  // Build trunks and gather all feathery drooping needle-frond transforms into ONE fast InstancedMesh!
  const frondSpecs = [];
  let pSeed = 5023;
  const pRand = () => {
    pSeed = (pSeed * 16807) % 2147483647;
    return (pSeed - 1) / 2147483646;
  };

  pinePlacements.forEach((p, treeIdx) => {
    const baseY = getTerrainHeight(p.x, p.z) - 0.05;
    const h = 3.15 * p.s;
    // Trunk rooted -0.25 deeper into hillside so it never hovers on steep terrain!
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028 * p.s, 0.12 * p.s, h + 0.28, 8),
      trunkMat
    );
    trunk.position.set(p.x, baseY + h * 0.47 - 0.14, p.z);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    // 10 dense spiral whorls of radiating drooping pine boughs per tree!
    const whorls = 10;
    for (let w = 0; w < whorls; w++) {
      const t = w / (whorls - 1); // 0 = bottom wide skirt, 1 = sharp tip
      const wy = baseY + (0.48 + t * 2.52) * p.s;
      const branchesInWhorl = w < 3 ? 7 : w < 7 ? 6 : 4;
      const boughLen = (0.95 - t * 0.72) * p.s;
      const boughWidth = (0.68 - t * 0.44) * p.s;

      for (let b = 0; b < branchesInWhorl; b++) {
        const yaw = (b / branchesInWhorl) * Math.PI * 2 + w * 0.68 + treeIdx * 1.1 + (pRand() - 0.5) * 0.35;
        // Lower boughs droop gracefully downward; top boughs angle slightly upward
        const pitch = THREE.MathUtils.lerp(1.18, 0.52, t) + (pRand() - 0.5) * 0.16;
        const radOut = boughLen * 0.38;
        frondSpecs.push({
          x: p.x + Math.cos(yaw) * radOut,
          y: wy + (pRand() - 0.5) * 0.06,
          z: p.z + Math.sin(yaw) * radOut,
          yaw,
          pitch,
          roll: (pRand() - 0.5) * 0.3,
          sx: boughWidth * (0.85 + pRand() * 0.3),
          sy: boughLen * (0.88 + pRand() * 0.25),
          heightFrac: t,
          phase: treeIdx * 1.3 + w * 0.5 + b,
        });
      }
    }
    // Spire tip tufts at crown apex
    for (let k = 0; k < 3; k++) {
      frondSpecs.push({
        x: p.x,
        y: baseY + 3.04 * p.s,
        z: p.z,
        yaw: (k / 3) * Math.PI * 2,
        pitch: 0.14,
        roll: 0,
        sx: 0.28 * p.s,
        sy: 0.42 * p.s,
        heightFrac: 1.0,
        phase: treeIdx + k,
      });
    }
  });

  // Gently arched curved bough card geometry (anchored at stem base y=0!)
  const frondGeo = new THREE.PlaneGeometry(1, 1, 2, 4);
  frondGeo.translate(0, 0.5, 0);
  const fPos = frondGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const vy = Math.max(0, fPos.getY(i));
    // Natural graceful downward arch along bough length
    fPos.setZ(i, -Math.pow(vy, 1.8) * 0.18);
  }
  frondGeo.computeVertexNormals();

  const pineUniforms = {
    uTime: { value: 0 },
    uWind: { value: 0 },
    uBaseColor: { value: new THREE.Color('#20311a') },
    uTipColor: { value: new THREE.Color('#3f572e') },
    uSnow: { value: 0.0 },
  };

  const pineFrondMat = new THREE.MeshStandardMaterial({
    map: textures.pineFrond.map,
    bumpMap: textures.pineFrond.bumpMap,
    bumpScale: 0.032,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
    roughness: 0.80,
    metalness: 0.02,
  });

  pineFrondMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, pineUniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWind;
        varying vec2 vFrondUv;
        varying vec3 vFrondWorldN;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vFrondUv = uv;
        vec4 wOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sway = sin(uTime * 1.35 + wOrigin.x * 1.1 + wOrigin.z * 0.9) * (0.03 + uWind * 0.09);
        transformed.x += sway * uv.y;
        transformed.z += sway * 0.5 * uv.y;
        vFrondWorldN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uBaseColor;
        uniform vec3 uTipColor;
        uniform float uSnow;
        varying vec2 vFrondUv;
        varying vec3 vFrondWorldN;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Rich inner-trunk AO darkening -> bright outer needle tips
        float tipGrad = smoothstep(0.08, 0.92, vFrondUv.y);
        vec3 needleTint = mix(uBaseColor * 0.58, uTipColor * 1.15, tipGrad);
        // Natural snow resting on the top outer needles of each spruce frond in Winter!
        float snowOnTop = uSnow * smoothstep(0.15, 0.85, tipGrad) * (0.65 + 0.35 * abs(vFrondWorldN.y));
        vec3 snowCol = vec3(0.92, 0.96, 1.0);
        diffuseColor.rgb *= mix(needleTint, snowCol, clamp(snowOnTop * 1.05, 0.0, 1.0));`
      );
  };

  const pineFrondsMesh = new THREE.InstancedMesh(frondGeo, pineFrondMat, frondSpecs.length);
  pineFrondsMesh.castShadow = true;
  pineFrondsMesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const qYaw = new THREE.Quaternion();
  const qPitch = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const rightAxis = new THREE.Vector3(1, 0, 0);
  const fwdAxis = new THREE.Vector3(0, 0, 1);
  const pTint = new THREE.Color();

  frondSpecs.forEach((f, idx) => {
    dummy.position.set(f.x, f.y, f.z);
    // Point frond radially outward along yaw, then pitch outward/downward
    qYaw.setFromAxisAngle(upAxis, -f.yaw + Math.PI / 2);
    qPitch.setFromAxisAngle(rightAxis, f.pitch);
    qRoll.setFromAxisAngle(fwdAxis, f.roll);
    dummy.quaternion.copy(qYaw).multiply(qPitch).multiply(qRoll);
    dummy.scale.set(f.sx, f.sy, 1);
    dummy.updateMatrix();
    pineFrondsMesh.setMatrixAt(idx, dummy.matrix);

    const lum = 0.78 + f.heightFrac * 0.32 + (pRand() - 0.5) * 0.14;
    pTint.setRGB(lum, lum, lum);
    pineFrondsMesh.setColorAt(idx, pTint);
  });
  pineFrondsMesh.instanceMatrix.needsUpdate = true;
  if (pineFrondsMesh.instanceColor) pineFrondsMesh.instanceColor.needsUpdate = true;
  group.add(pineFrondsMesh);

  // --- 2. Front-Left Accent Seasonal Bush ---
  const bushGroup = new THREE.Group();
  const bushPos = { x: -3.95, z: 1.28 };
  bushGroup.position.set(bushPos.x, getTerrainHeight(bushPos.x, bushPos.z), bushPos.z);

  for (let i = 0; i < 5; i++) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.042, 0.58, 6), trunkMat);
    stem.position.set((i - 2) * 0.075, 0.25, Math.sin(i * 2.1) * 0.08);
    stem.rotation.z = (i - 2) * 0.26;
    stem.rotation.x = Math.cos(i * 2.1) * 0.22;
    bushGroup.add(stem);
  }

  const bushCount = 64;
  const bushCardGeo = new THREE.PlaneGeometry(0.4, 0.4);
  const bushUniforms = { uEmissiveStrength: { value: 0.3 } };
  const bushMat = new THREE.MeshStandardMaterial({
    map: textures.leafCluster.map,
    bumpMap: textures.leafCluster.bumpMap,
    bumpScale: 0.028,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.58,
  });
  bushMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bushUniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uEmissiveStrength;`)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uEmissiveStrength;`
      );
  };

  const bushMesh = new THREE.InstancedMesh(bushCardGeo, bushMat, bushCount);
  bushMesh.castShadow = true;
  const bushData = [];

  let bSeed = 9182;
  const bRand = () => {
    bSeed = (bSeed * 16807) % 2147483647;
    return (bSeed - 1) / 2147483646;
  };
  for (let i = 0; i < bushCount; i++) {
    const a = bRand() * Math.PI * 2;
    const rad = Math.pow(bRand(), 0.62) * 0.64;
    bushData.push({
      x: Math.cos(a) * rad,
      y: 0.32 + bRand() * 0.72,
      z: Math.sin(a) * rad * 0.85,
      rx: (bRand() - 0.5) * 1.4,
      ry: bRand() * Math.PI * 2,
      rz: (bRand() - 0.5) * 1.4,
      scale: 0.58 + bRand() * 0.62,
      slot: i % 3,
    });
  }
  bushGroup.add(bushMesh);
  group.add(bushGroup);

  // --- 3. Woodland Ferns tucked around boulders, cabin & pond rim ---
  const fernGeo = new THREE.PlaneGeometry(0.32, 0.46, 1, 4);
  fernGeo.translate(0, 0.23, 0);
  const fePos = fernGeo.attributes.position;
  for (let i = 0; i < fePos.count; i++) {
    const vy = Math.max(0, fePos.getY(i) / 0.46);
    fePos.setZ(i, Math.pow(vy, 1.7) * 0.22); // Arching fern droop
  }
  fernGeo.computeVertexNormals();

  const fernUniforms = {
    uColor: { value: new THREE.Color('#5a431f') },
    uSnow: { value: 0.0 },
  };
  const fernMat = new THREE.MeshStandardMaterial({
    map: textures.fern,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
    roughness: 0.78,
  });
  fernMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, fernUniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 uColor;\nuniform float uSnow;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\ndiffuseColor.rgb *= mix(uColor, vec3(0.84, 0.9, 0.96), uSnow * 0.78);`
      );
  };

  // Place clusters of 4-5 radiating fern fronds in 24 natural woodland spots
  const fernClusterCenters = [
    [-3.6, 2.05], [-3.2, 0.65], [-2.1, 1.85], [-1.5, 2.35],
    [-0.95, 0.25], [0.45, -0.35], [1.45, 0.25], [2.4, 0.35],
    [3.35, 0.85], [3.65, 1.75], [2.45, 2.35], [1.65, 2.65],
    [-3.85, -0.55], [-2.8, -1.85], [1.6, -1.75], [3.2, -1.1],
    [-4.3, 1.85], [4.1, 1.4], [-0.4, 2.75], [0.55, 2.85],
    [-2.75, 2.45], [2.95, 2.25], [-1.75, -1.45], [0.1, -1.65],
  ];

  const fernTotal = fernClusterCenters.length * 5;
  const fernMesh = new THREE.InstancedMesh(fernGeo, fernMat, fernTotal);
  fernMesh.receiveShadow = true;

  let fi = 0;
  for (const [cx, cz] of fernClusterCenters) {
    const cy = getTerrainHeight(cx, cz);
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2 + pRand() * 0.5;
      const sc = 0.72 + pRand() * 0.55;
      dummy.position.set(cx + Math.cos(ang) * 0.05, cy - 0.02, cz + Math.sin(ang) * 0.05);
      dummy.rotation.set(0.35 + pRand() * 0.22, ang, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      fernMesh.setMatrixAt(fi++, dummy.matrix);
    }
  }
  fernMesh.instanceMatrix.needsUpdate = true;
  group.add(fernMesh);

  // --- 4. Gracefully Curved 2-Segment Wind-Swaying Grass Tufts & Pond Reeds ---
  function createCurvedGrassTuftGeometry() {
    const positions = [];
    const normals = [];
    const uvs = [];
    const bladeAngles = [0, 1.57, 3.14, 4.71];
    for (let b = 0; b < bladeAngles.length; b++) {
      const ang = bladeAngles[b] + b * 0.25;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const w0 = 0.02;
      const w1 = 0.011;
      const h1 = 0.14;
      const h2 = 0.27;
      const bend1 = 0.03;
      const bend2 = 0.11;
      const dirX = sa;
      const dirZ = -ca;

      // Lower quad (2 triangles)
      const bL = [-w0 * ca, 0, -w0 * sa];
      const bR = [w0 * ca, 0, w0 * sa];
      const mL = [-w1 * ca + dirX * bend1, h1, -w1 * sa + dirZ * bend1];
      const mR = [w1 * ca + dirX * bend1, h1, w1 * sa + dirZ * bend1];
      const tip = [dirX * bend2, h2, dirZ * bend2];

      positions.push(
        ...bL, ...bR, ...mR,
        ...bL, ...mR, ...mL,
        ...mL, ...mR, ...tip
      );
      for (let n = 0; n < 9; n++) normals.push(0, 1, 0);
      uvs.push(
        0, 0, 1, 0, 1, 0.52,
        0, 0, 1, 0.52, 0, 0.52,
        0, 0.52, 1, 0.52, 0.5, 1
      );
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    return geo;
  }

  const grassGeo = createCurvedGrassTuftGeometry();
  const grassUniforms = {
    uTime: { value: 0 },
    uWind: { value: 0 },
    uBaseColor: { value: new THREE.Color('#5a391b') },
    uTipColor: { value: new THREE.Color('#ba6d2a') },
    uSnow: { value: 0.0 },
  };

  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  grassMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, grassUniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWind;
        uniform float uSnow;
        varying float vBladeY;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBladeY = uv.y;
        vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        transformed.y *= (1.0 - uSnow * 0.48);
        float sway = sin(uTime * 1.85 + instPos.x * 1.3 + instPos.z * 1.05) * (0.055 + uWind * 0.13);
        transformed.x += sway * uv.y * uv.y;
        transformed.z += cos(uTime * 1.45 + instPos.z * 1.5) * (0.035 + uWind * 0.08) * uv.y * uv.y;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uBaseColor;
        uniform vec3 uTipColor;
        uniform float uSnow;
        varying float vBladeY;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 gCol = mix(uBaseColor, uTipColor, smoothstep(0.0, 0.92, vBladeY));
        gCol = mix(gCol, vec3(0.88, 0.94, 1.0), uSnow * (0.35 + vBladeY * 0.55));
        diffuseColor.rgb *= gCol;`
      );
  };

  const grassCount = 2150;
  const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  grassMesh.receiveShadow = true;

  let gSeed = 1337;
  const gRand = () => {
    gSeed = (gSeed * 16807) % 2147483647;
    return (gSeed - 1) / 2147483646;
  };

  let placedGrass = 0;
  let tries = 0;
  const gTint = new THREE.Color();

  while (placedGrass < grassCount && tries < 15000) {
    tries++;
    const x = (gRand() * 2 - 1) * (BASE_HALF_X - 0.16);
    const z = (gRand() * 2 - 1) * (BASE_HALF_Z - 0.16);
    if (isInsidePond(x, z, 0.02)) continue;
    if (getCabinPadWeight(x, z) > 0.22) continue;
    if (Math.hypot(x - (-1.75), z - 0.65) < 0.72) continue;
    if (isNearPath(x, z)) continue;

    const y = getTerrainHeight(x, z);
    const pf = getPondField(x, z);
    const nearShore = pf < 1.32 ? 1.42 : 0.88;
    const scY = (0.56 + gRand() * 0.92) * nearShore;
    const scW = 0.78 + gRand() * 0.58;

    dummy.position.set(x, y - 0.035, z);
    dummy.rotation.set(0, gRand() * Math.PI * 2, 0);
    dummy.scale.set(scW, scY, scW);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(placedGrass, dummy.matrix);

    const shade = 0.76 + gRand() * 0.42;
    gTint.setRGB(shade, shade * (0.95 + gRand() * 0.1), shade * 0.92);
    grassMesh.setColorAt(placedGrass, gTint);
    placedGrass++;
  }
  grassMesh.count = placedGrass;
  grassMesh.instanceMatrix.needsUpdate = true;
  if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
  group.add(grassMesh);

  // --- 5. Scattered Fallen Ground Leaves / Sakura Petals Carpet + Wildflowers ---
  const carpetCount = 340;
  const carpetGeo = new THREE.PlaneGeometry(0.14, 0.14);
  carpetGeo.rotateX(-Math.PI / 2);
  const carpetMat = new THREE.MeshStandardMaterial({
    map: textures.singleLeaf,
    alphaTest: 0.25,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const carpetMesh = new THREE.InstancedMesh(carpetGeo, carpetMat, carpetCount);
  carpetMesh.receiveShadow = true;
  const carpetData = [];

  let cPlaced = 0;
  let cTries = 0;
  while (cPlaced < carpetCount && cTries < 4000) {
    cTries++;
    const x = (gRand() * 2 - 1) * (BASE_HALF_X - 0.28);
    const z = (gRand() * 2 - 1) * (BASE_HALF_Z - 0.28);
    if (isInsidePond(x, z, 0.03)) continue;
    if (getCabinPadWeight(x, z) > 0.55) continue;

    // Slightly denser fallen leaf carpet beneath the hero tree & along stepping stones
    const distToTree = Math.hypot(x - 1.7, z + 0.2);
    if (distToTree > 3.6 && gRand() < 0.45) continue;

    const y = getTerrainHeight(x, z);
    // Estimate local ground tilt so each fallen leaf hugs the slope naturally!
    const eps = 0.12;
    const dx = getTerrainHeight(x + eps, z) - getTerrainHeight(x - eps, z);
    const dz = getTerrainHeight(x, z + eps) - getTerrainHeight(x, z - eps);
    carpetData.push({
      x, y: y + 0.025, z,
      rx: Math.atan2(dz, eps * 2),
      ry: gRand() * Math.PI * 2,
      rz: -Math.atan2(dx, eps * 2),
      scale: 0.55 + gRand() * 0.85,
      slot: cPlaced % 4,
    });
    cPlaced++;
  }
  group.add(carpetMesh);

  // Wildflowers
  const flowerCount = 190;
  const flowerGeo = new THREE.DodecahedronGeometry(0.042, 0);
  const flowerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.52,
    emissive: new THREE.Color('#221108'),
    emissiveIntensity: 0.35,
  });
  const flowerMesh = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const flowerData = [];

  let fPlaced = 0;
  let fTries = 0;
  while (fPlaced < flowerCount && fTries < 3000) {
    fTries++;
    const x = (gRand() * 2 - 1) * (BASE_HALF_X - 0.35);
    const z = (gRand() * 2 - 1) * (BASE_HALF_Z - 0.35);
    if (isInsidePond(x, z, 0.06)) continue;
    if (getCabinPadWeight(x, z) > 0.32) continue;

    const y = getTerrainHeight(x, z);
    flowerData.push({
      x, y: y + 0.065 + gRand() * 0.11, z,
      scale: 0.62 + gRand() * 0.85,
      slot: fPlaced % 4,
      phase: gRand() * Math.PI * 2,
    });
    fPlaced++;
  }
  group.add(flowerMesh);

  function update(time, seasonState, externalWind = 0) {
    pineUniforms.uTime.value = time;
    pineUniforms.uWind.value = externalWind;
    pineUniforms.uBaseColor.value.copy(seasonState.pineBase);
    pineUniforms.uTipColor.value.copy(seasonState.pineTip);
    pineUniforms.uSnow.value = seasonState.snowFactor;

    fernUniforms.uColor.value.copy(seasonState.grassTip).lerp(seasonState.pineTip, 0.45);
    fernUniforms.uSnow.value = seasonState.snowFactor;

    // Accent bush update
    bushUniforms.uEmissiveStrength.value = seasonState.heroEmissiveStrength * 0.92;
    const bushScale = THREE.MathUtils.lerp(1.0, 0.48, seasonState.snowFactor);
    for (let i = 0; i < bushData.length; i++) {
      const b = bushData[i];
      const s = b.scale * bushScale;
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(b.rx, b.ry + Math.sin(time * 1.4 + i) * 0.06, b.rz);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      bushMesh.setMatrixAt(i, dummy.matrix);
      bushMesh.setColorAt(i, seasonState.bushColors[b.slot]);
    }
    bushMesh.instanceMatrix.needsUpdate = true;
    if (bushMesh.instanceColor) bushMesh.instanceColor.needsUpdate = true;

    // Grass uniforms
    grassUniforms.uTime.value = time;
    grassUniforms.uWind.value = externalWind;
    grassUniforms.uBaseColor.value.copy(seasonState.grassBase);
    grassUniforms.uTipColor.value.copy(seasonState.grassTip);
    grassUniforms.uSnow.value = seasonState.snowFactor;

    // Fallen leaf/petal carpet: lush in Autumn (1.0) and Spring (0.85), subtle in Summer (0.2), buried under snow in Winter (0.0)
    const sv = seasonState.seasonValue;
    const autumnW = Math.max(0, 1 - Math.abs(sv - 2.0));
    const springW = Math.max(0, 1 - Math.min(sv, 4 - sv));
    const carpetVis = Math.max(autumnW, springW * 0.85, 0.12) * (1 - seasonState.snowFactor);
    carpetMesh.visible = carpetVis > 0.04;
    if (carpetMesh.visible) {
      for (let i = 0; i < carpetData.length; i++) {
        const c = carpetData[i];
        const s = c.scale * carpetVis;
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(c.rx, c.ry, c.rz);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        carpetMesh.setMatrixAt(i, dummy.matrix);
        carpetMesh.setColorAt(i, seasonState.particleColors[c.slot]);
      }
      carpetMesh.instanceMatrix.needsUpdate = true;
      if (carpetMesh.instanceColor) carpetMesh.instanceColor.needsUpdate = true;
    }

    // Wildflowers
    const fv = seasonState.flowerVisibility;
    flowerMesh.visible = fv > 0.02;
    if (flowerMesh.visible) {
      for (let i = 0; i < flowerData.length; i++) {
        const f = flowerData[i];
        const s = f.scale * fv;
        const bob = Math.sin(time * 1.8 + f.phase) * 0.01;
        dummy.position.set(f.x, f.y + bob, f.z);
        dummy.rotation.set(0, f.phase, 0);
        dummy.scale.set(s, s * 0.72, s);
        dummy.updateMatrix();
        flowerMesh.setMatrixAt(i, dummy.matrix);
        flowerMesh.setColorAt(i, seasonState.flowerColors[f.slot]);
      }
      flowerMesh.instanceMatrix.needsUpdate = true;
      if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
    }
  }

  return { group, update };
}
