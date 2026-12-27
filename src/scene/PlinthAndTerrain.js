import * as THREE from 'three';
import {
  BASE_HALF_X,
  BASE_HALF_Z,
  WATER_LEVEL,
  STEPPING_STONES,
  getTerrainHeight,
  getPondField,
  getCabinPadWeight,
  fbm2,
} from '../utils/terrainMath.js';

/**
 * Photorealistic diorama plinth, deeply grounded damp forest soil & embedded boulders:
 * 1. Radial-faded dark walnut gallery tabletop (zero horizon seam)
 * 2. Double-bevelled dark walnut display plinth + live-updatable engraved Brushed Brass Plaque
 * 3. High-detail sculpted terrain with deep organic soil/humus micro-relief, crevice AO & damp shoreline
 * 4. Smooth river-worn boulders DEEPLY EMBEDDED into the soil with damp earthy base collars,
 *    ~180 scattered 3D dirt clods & wedged gravel pebbles around every boulder/root/step seam!
 * 5. Embedded weathered stepping stones (cleanly past cabin stairs!) + mossy wooden pond jetty
 */
export function createPlinthAndTerrain(textures) {
  const group = new THREE.Group();
  group.name = 'PlinthAndTerrain';

  // --- 1. Gallery Tabletop Plane (smooth radial fade into obsidian void) ---
  const tableMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1a110c'),
    map: textures.walnut.map,
    bumpMap: textures.walnut.bumpMap,
    bumpScale: 0.025,
    roughness: 0.84,
    metalness: 0.05,
    transparent: true,
  });
  tableMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vTableWorld;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvTableWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vTableWorld;`)
      .replace(
        '#include <dithering_fragment>',
        `float tDist = length(vTableWorld.xz);
        gl_FragColor.a *= smoothstep(16.5, 6.2, tDist);
        #include <dithering_fragment>`
      );
  };
  const table = new THREE.Mesh(new THREE.CircleGeometry(17, 48), tableMat);
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.99;
  table.receiveShadow = true;
  group.add(table);

  // --- 2. Double-Bevelled Dark Walnut Plinth (HOLLOW INTERIOR so deep pond basin & Koi are 100% unobstructed!) ---
  const walnutMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#70452d'),
    map: textures.walnut.map,
    bumpMap: textures.walnut.bumpMap,
    bumpScale: 0.036,
    roughness: 0.40,
    metalness: 0.1,
  });

  const walnutDarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b2215'),
    map: textures.walnut.map,
    roughness: 0.56,
    metalness: 0.06,
  });

  const outerW = BASE_HALF_X * 2 + 0.92;
  const outerD = BASE_HALF_Z * 2 + 0.92;

  // Solid base slab sits cleanly BELOW the deepest pond basin (top face at y = -0.78 < pond floor -0.76!)
  const lowerSlab = new THREE.Mesh(new THREE.BoxGeometry(outerW, 0.22, outerD), walnutMat);
  lowerSlab.position.y = -0.89;
  lowerSlab.castShadow = true;
  lowerSlab.receiveShadow = true;
  group.add(lowerSlab);

  // Mid recessed shadow groove (hollow perimeter box frame!)
  const upperW = BASE_HALF_X * 2 + 0.48;
  const upperD = BASE_HALF_Z * 2 + 0.48;

  function addHollowFrame(w, d, h, wallThick, yCenter, mat) {
    const north = new THREE.Mesh(new THREE.BoxGeometry(w, h, wallThick), mat);
    north.position.set(0, yCenter, -d / 2 + wallThick / 2);
    north.castShadow = true;
    north.receiveShadow = true;

    const south = north.clone();
    south.position.z = d / 2 - wallThick / 2;

    const west = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, d - wallThick * 2), mat);
    west.position.set(-w / 2 + wallThick / 2, yCenter, 0);
    west.castShadow = true;
    west.receiveShadow = true;

    const east = west.clone();
    east.position.x = w / 2 - wallThick / 2;

    group.add(north, south, west, east);
  }

  // Stepped bevelled hollow walnut skirt walls framing the diorama soil & deep pond cleanly!
  addHollowFrame(outerW - 0.18, outerD - 0.18, 0.18, 0.42, -0.69, walnutDarkMat);
  addHollowFrame(upperW, upperD, 0.72, 0.34, -0.24, walnutMat);
  addHollowFrame(upperW, upperD, 0.18, 0.22, 0.14, walnutMat);

  const plaqueMat = new THREE.MeshStandardMaterial({
    map: textures.brassPlaque,
    roughness: 0.30,
    metalness: 0.88,
  });
  const plaqueMesh = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.30, 0.025), plaqueMat);
  plaqueMesh.position.set(0, -0.22, upperD / 2 + 0.01);
  plaqueMesh.receiveShadow = true;

  group.add(plaqueMesh);

  // --- 3. Sculpted Organic Forest-Floor Terrain with Deep Soil Granularity & Contact AO ---
  const heroBoulders = [
    { x: 0.92, z: 0.18, r: 0.62, sy: 0.64, rot: 0.4, tint: '#bdb7ae' },
    { x: 0.22, z: -0.02, r: 0.32, sy: 0.60, rot: 1.2, tint: '#9e978e' },
    { x: 2.85, z: 0.55, r: 0.68, sy: 0.58, rot: 2.1, tint: '#7d766d' },
    { x: -4.18, z: 2.35, r: 0.58, sy: 0.62, rot: 0.8, tint: '#b5aea5' },
    { x: 3.92, z: 2.08, r: 0.48, sy: 0.60, rot: 1.9, tint: '#bab4ab' },
    { x: -1.78, z: 2.15, r: 0.42, sy: 0.54, rot: 0.3, tint: '#8d867e' },
    { x: -2.55, z: 2.38, r: 0.36, sy: 0.55, rot: 2.5, tint: '#847e77' },
    { x: 2.05, z: 2.48, r: 0.38, sy: 0.52, rot: 1.1, tint: '#8a847d' },
  ];

  const segX = 144;
  const segZ = 108;
  const terrainGeo = new THREE.PlaneGeometry(BASE_HALF_X * 2, BASE_HALF_Z * 2, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  // aZone: x = heightFactor, y = path/rocky dirt weight, z = underwater mask, w = contact AO + organic soil variation
  const zoneArray = new Float32Array(posAttr.count * 4);
  const aoArray = new Float32Array(posAttr.count);

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    let y = getTerrainHeight(x, z);

    // Subtle natural soil swell & dark contact socket directly around each boulder & stepping stone!
    let contactAO = 1.0;
    for (const b of heroBoulders) {
      const d = Math.hypot(x - b.x, z - b.z);
      if (d < b.r * 1.45) {
        const t = 1.0 - d / (b.r * 1.45);
        y += t * t * 0.045; // Soil mounded gently against stone sides!
        contactAO = Math.min(contactAO, 0.52 + 0.48 * (1.0 - t * t));
      }
    }
    for (const s of STEPPING_STONES) {
      const d = Math.hypot(x - s.x, z - s.z);
      if (d < s.r * 1.6) {
        const t = 1.0 - d / (s.r * 1.6);
        contactAO = Math.min(contactAO, 0.58 + 0.42 * (1.0 - t * t));
      }
    }

    // Fine tactile micro-undulation so ground never looks like a smooth plastic sheet
    y += Math.sin(x * 7.5 + z * 6.2) * Math.cos(z * 8.1 - x * 4.5) * 0.012;
    posAttr.setY(i, y);

    const pf = getPondField(x, z);
    const heightF = THREE.MathUtils.clamp((y - 0.1) / 0.95, 0, 1);
    const shoreDirt = THREE.MathUtils.clamp(1.0 - Math.abs(pf - 1.05) / 0.36, 0, 1);
    const cabinDirt = getCabinPadWeight(x, z) * 0.82;
    const underwater = pf < 1.04 ? THREE.MathUtils.clamp((1.04 - pf) / 0.28, 0, 1) : 0;
    const micro = fbm2(x * 1.65 + 11.2, z * 1.65 - 6.8) + 0.5;

    zoneArray[i * 4 + 0] = heightF;
    zoneArray[i * 4 + 1] = Math.min(1, Math.max(shoreDirt * 0.9, cabinDirt));
    zoneArray[i * 4 + 2] = underwater;
    zoneArray[i * 4 + 3] = THREE.MathUtils.clamp(micro, 0, 1);
    aoArray[i] = contactAO;
  }
  terrainGeo.setAttribute('aZone', new THREE.BufferAttribute(zoneArray, 4));
  terrainGeo.setAttribute('aContactAO', new THREE.BufferAttribute(aoArray, 1));
  terrainGeo.computeVertexNormals();

  const terrainUniforms = {
    uColorLow: { value: new THREE.Color('#362313') },
    uColorHigh: { value: new THREE.Color('#6b411c') },
    uColorPath: { value: new THREE.Color('#423125') },
    uSnow: { value: 0.0 },
  };

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.terrainDetail.map,
    bumpMap: textures.terrainDetail.bumpMap,
    bumpScale: 0.105, // Deep tactile humus & soil grain relief!
    roughness: 0.96,
    metalness: 0.01,
  });

  terrainMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, terrainUniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec4 aZone;
        attribute float aContactAO;
        varying vec4 vZone;
        varying float vContactAO;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vZone = aZone;
        vContactAO = aContactAO;
        vec4 wp = modelMatrix * vec4(transformed, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uColorLow;
        uniform vec3 uColorHigh;
        uniform vec3 uColorPath;
        uniform float uSnow;
        varying vec4 vZone;
        varying float vContactAO;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        float soilHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float micro = vZone.w;
        // High-frequency real earthy humus & gritty dark soil clumps so ground feels organic up close!
        float fineGrit = soilHash(floor(vWorldPos.xz * 42.0));
        float clumpNoise = sin(vWorldPos.x * 11.0 + vWorldPos.z * 9.0) * 0.5 + 0.5;
        vec3 darkLoam = vec3(0.11, 0.075, 0.048) * (0.7 + 0.55 * fineGrit);

        vec3 baseCol = mix(uColorLow, uColorHigh, clamp(vZone.x * 0.65 + micro * 0.45, 0.0, 1.0));
        // Blend rich damp forest soil & humus crumbs into troughs & crevices
        baseCol = mix(baseCol, darkLoam, clamp((1.0 - vWorldNormal.y) * 1.4 + (1.0 - clumpNoise) * 0.36, 0.0, 0.72));
        baseCol = mix(baseCol, uColorPath * (0.72 + 0.42 * fineGrit), vZone.y * 0.82);

        // Dark glistening wet mud/pebble shore near waterline
        float wetBand = smoothstep(0.24, 0.05, vWorldPos.y) * (1.0 - uSnow * 0.85);
        baseCol *= (1.0 - wetBand * 0.48);

        // Deep submerged pond bed: pebbles visible near shallow rim -> fades into rich dark abyssal depth at center!
        float deepMask = smoothstep(-0.08, -0.52, vWorldPos.y);
        vec3 shallowBed = mix(vec3(0.07, 0.075, 0.08), vec3(0.18, 0.15, 0.12), fineGrit * 0.55);
        vec3 pondBed = mix(shallowBed, vec3(0.015, 0.022, 0.03), deepMask);
        baseCol = mix(baseCol, pondBed, vZone.z);

        // Natural snow accumulation with organic snowdrifts & subtle icy sparkle
        float snowSlope = smoothstep(0.38, 0.82, vWorldNormal.y);
        float snowNoise = smoothstep(0.16, 0.72, micro + clumpNoise * 0.18 + uSnow * 0.42);
        float snowMask = uSnow * snowSlope * snowNoise * (1.0 - vZone.z * 0.92);
        vec3 snowCol = mix(vec3(0.75, 0.85, 0.96), vec3(0.96, 0.98, 1.0), clamp(vWorldNormal.y, 0.0, 1.0));
        snowCol += vec3(0.18) * step(0.985, fineGrit) * uSnow; // Tiny snow-crystal micro-glints!

        diffuseColor.rgb *= mix(baseCol, snowCol, clamp(snowMask * 1.15, 0.0, 1.0)) * mix(vContactAO, 1.0, snowMask * 0.45);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float wetShine = smoothstep(0.22, 0.05, vWorldPos.y) * (1.0 - uSnow);
        roughnessFactor = mix(roughnessFactor, 0.24, wetShine * 0.72);
        roughnessFactor = mix(roughnessFactor, 0.66, uSnow * 0.55);`
      );
  };

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // --- 4. Deeply Embedded Granite Mossy Boulders with Damp Earthy Base Collars ---
  const rockUniforms = {
    uSnow: { value: 0.0 },
    uMossColor: { value: new THREE.Color('#5c4824') },
  };

  const rockMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9e9890'),
    map: textures.rock.map,
    bumpMap: textures.rock.bumpMap,
    bumpScale: 0.075,
    roughness: 0.86,
    metalness: 0.04,
  });

  rockMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, rockUniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vRockNormal;
        varying vec3 vRockWorld;
        varying float vRockLocalY;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vRockNormal = normalize(mat3(modelMatrix) * objectNormal);
        vRockWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vRockLocalY = position.y;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uSnow;
        uniform vec3 uMossColor;
        varying vec3 vRockNormal;
        varying vec3 vRockWorld;
        varying float vRockLocalY;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float up = smoothstep(0.40, 0.88, vRockNormal.y);
        float wetRim = smoothstep(0.24, 0.06, vRockWorld.y) * (1.0 - uSnow * 0.8);
        // Dark damp soil staining & AO around the lower buried skirt so stones look ROOTED in the earth!
        float soilCollar = smoothstep(-0.18, 0.14, vRockLocalY);
        vec3 stoneCol = diffuseColor.rgb * (0.82 + 0.22 * sin(vRockWorld.x * 5.2 + vRockWorld.z * 4.4));
        stoneCol = mix(vec3(0.14, 0.10, 0.07), stoneCol, 0.42 + 0.58 * soilCollar);
        stoneCol *= (1.0 - wetRim * 0.48);
        stoneCol = mix(stoneCol, uMossColor * 0.92, up * 0.50 * (1.0 - uSnow));
        vec3 snowCap = vec3(0.92, 0.96, 1.0);
        diffuseColor.rgb = mix(stoneCol, snowCap, clamp(up * uSnow * 1.15, 0.0, 1.0));`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float wetR = smoothstep(0.22, 0.06, vRockWorld.y) * (1.0 - uSnow);
        roughnessFactor = mix(roughnessFactor, 0.22, wetR * 0.78);`
      );
  };

  function makeOrganicBoulder(radius, squashY = 0.68, seed = 1) {
    const geo = new THREE.SphereGeometry(radius, 24, 18);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      const n =
        1.0 +
        0.13 * Math.sin(vx * 3.1 + seed * 4.1) * Math.cos(vz * 2.8 - seed * 2.3) +
        0.08 * Math.cos(vy * 4.2 + vx * 2.0 + seed) +
        0.04 * Math.sin((vx + vz) * 6.5 + seed);
      p.setXYZ(i, vx * n, vy * n * squashY, vz * n);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Place boulders DEEPLY EMBEDDED into the soil so even on steep slopes 100% of base perimeter sits underground!
  heroBoulders.forEach((b, idx) => {
    const geo = makeOrganicBoulder(b.r, b.sy, idx + 1.7);
    const mat = rockMat.clone();
    mat.color = new THREE.Color(b.tint);
    mat.onBeforeCompile = rockMat.onBeforeCompile;
    const mesh = new THREE.Mesh(geo, mat);
    const y = getTerrainHeight(b.x, b.z);
    mesh.position.set(b.x, y + b.r * b.sy * 0.04, b.z);
    mesh.rotation.y = b.rot;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  // Helper: keep cabin footprint & porch stairs 100% clear of scattered pebbles/clods!
  const isNearCabinOrStairs = (px, pz) => {
    if (getCabinPadWeight(px, pz) > 0.06) return true;
    // Porch stairs world footprint sits around (-1.95..-1.40, 0.35..0.95)
    if (Math.hypot(px - (-1.75), pz - 0.65) < 0.72) return true;
    return false;
  };

  // --- 5. Wedged Soil Clods, Small Gravel & River Pebbles (Grounds every boulder & underwater bed!) ---
  const pebbleGeo = makeOrganicBoulder(0.11, 0.58, 9.2);
  const pebbleEntries = [];

  // (a) 68 shoreline pebbles ringing pond edge (skipping cabin stairs!)
  for (let i = 0; i < 68; i++) {
    const angle = (i / 68) * Math.PI * 2 + Math.sin(i * 3.7) * 0.08;
    let rad = 1.15;
    for (let step = 0; step < 24; step++) {
      const tx = 0.55 + Math.cos(angle) * rad;
      const tz = 1.45 + Math.sin(angle) * rad;
      if (getPondField(tx, tz) >= 1.02) break;
      rad += 0.1;
    }
    const jitter = (Math.sin(i * 17.3) * 0.5 + 0.5) * 0.42;
    const px = 0.55 + Math.cos(angle) * (rad + jitter - 0.18);
    const pz = 1.45 + Math.sin(angle) * (rad + jitter - 0.18);
    if (isNearCabinOrStairs(px, pz)) continue;
    const py = getTerrainHeight(px, pz);
    const sc = 0.52 + (Math.sin(i * 23.1) * 0.5 + 0.5) * 1.05;
    pebbleEntries.push({ x: px, y: py - 0.026, z: pz, sc, shade: 0.48 + ((i * 37) % 100) / 220 });
  }

  // (b) 42 submerged colorful wet river stones on the pond floor (visible under clear water!)
  let sSeed = 7711;
  const sRand = () => {
    sSeed = (sSeed * 16807) % 2147483647;
    return (sSeed - 1) / 2147483646;
  };
  for (let i = 0; i < 42; i++) {
    const a = sRand() * Math.PI * 2;
    const r = Math.sqrt(sRand()) * 0.85;
    const px = 0.55 + Math.cos(a) * r * 1.8;
    const pz = 1.45 + Math.sin(a) * r * 1.1;
    const py = getTerrainHeight(px, pz);
    pebbleEntries.push({ x: px, y: py - 0.015, z: pz, sc: 0.45 + sRand() * 0.9, shade: 0.42 + sRand() * 0.35 });
  }

  // (c) ~96 small embedded dirt clods & gravel wedged right around every hero boulder & stepping stone!
  for (const b of heroBoulders) {
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + sRand() * 0.45;
      const dist = b.r * (0.86 + sRand() * 0.32);
      const px = b.x + Math.cos(a) * dist;
      const pz = b.z + Math.sin(a) * dist;
      if (isNearCabinOrStairs(px, pz)) continue;
      const py = getTerrainHeight(px, pz);
      pebbleEntries.push({ x: px, y: py - 0.025, z: pz, sc: 0.32 + sRand() * 0.5, shade: 0.36 + sRand() * 0.35 });
    }
  }
  for (const s of STEPPING_STONES) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + sRand() * 0.5;
      const dist = s.r * (0.98 + sRand() * 0.32);
      const px = s.x + Math.cos(a) * dist;
      const pz = s.z + Math.sin(a) * dist;
      if (isNearCabinOrStairs(px, pz)) continue;
      const py = getTerrainHeight(px, pz);
      pebbleEntries.push({ x: px, y: py - 0.024, z: pz, sc: 0.22 + sRand() * 0.32, shade: 0.38 + sRand() * 0.3 });
    }
  }

  const pebbles = new THREE.InstancedMesh(pebbleGeo, rockMat, pebbleEntries.length);
  pebbles.castShadow = true;
  pebbles.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const pColor = new THREE.Color();

  pebbleEntries.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(Math.sin(i) * 0.25, i * 1.17, Math.cos(i) * 0.22);
    dummy.scale.set(p.sc * 1.12, p.sc * 0.72, p.sc * 0.96);
    dummy.updateMatrix();
    pebbles.setMatrixAt(i, dummy.matrix);
    pColor.setRGB(p.shade * 1.05, p.shade, p.shade * 0.94);
    pebbles.setColorAt(i, pColor);
  });
  pebbles.instanceMatrix.needsUpdate = true;
  if (pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
  group.add(pebbles);

  // Level, deep-rooted natural garden flagstones (flat horizontal top to walk on, deep 0.34 stone sides buried into slope!)
  STEPPING_STONES.forEach((s, idx) => {
    const stoneH = 0.34;
    const geo = new THREE.CylinderGeometry(s.r * 0.96, s.r * 1.12, stoneH, 14);
    const mesh = new THREE.Mesh(geo, rockMat);
    const yC = getTerrainHeight(s.x, s.z);
    // Keep stepping stone level & horizontal like real terraced garden steps, buried -0.32 deep so NO gap ever shows!
    mesh.position.set(s.x, yC - stoneH / 2 + 0.025, s.z);
    mesh.rotation.set(0, idx * 0.9, 0);
    mesh.scale.set(1.14, 1, 0.88);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
  });

  // --- 6. Miniature Weathered Wooden Pond Jetty (deep pilings anchored into the pond bed!) ---
  const jettyGroup = new THREE.Group();
  jettyGroup.position.set(-0.78, WATER_LEVEL + 0.06, 1.58);
  jettyGroup.rotation.y = 0.28;

  const jettyWoodMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6b4933'),
    map: textures.woodPlank.map,
    bumpMap: textures.woodPlank.bumpMap,
    bumpScale: 0.04,
    roughness: 0.86,
  });

  const pilingPositions = [
    [-0.24, -0.34, -0.22],
    [0.24, -0.34, -0.22],
    [-0.24, -0.34, 0.22],
    [0.24, -0.34, 0.22],
  ];
  for (const [px, py, pz] of pilingPositions) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.76, 8), jettyWoodMat);
    post.position.set(px, py, pz);
    post.castShadow = true;
    post.receiveShadow = true;
    jettyGroup.add(post);
  }
  for (let i = 0; i < 5; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.028, 0.56), jettyWoodMat);
    plank.position.set(-0.26 + i * 0.132, 0.035, (i % 2 - 0.5) * 0.014);
    plank.rotation.y = Math.sin(i * 3.1) * 0.03;
    plank.castShadow = true;
    plank.receiveShadow = true;
    jettyGroup.add(plank);
  }
  group.add(jettyGroup);

  function setPlaqueTexture(newTex) {
    if (plaqueMat.map) plaqueMat.map.dispose();
    plaqueMat.map = newTex;
    plaqueMat.needsUpdate = true;
  }

  function update(seasonState) {
    terrainUniforms.uColorLow.value.copy(seasonState.terrainLow);
    terrainUniforms.uColorHigh.value.copy(seasonState.terrainHigh);
    terrainUniforms.uColorPath.value.copy(seasonState.terrainPath);
    terrainUniforms.uSnow.value = seasonState.snowFactor;

    rockUniforms.uSnow.value = seasonState.snowFactor;
    rockUniforms.uMossColor.value.copy(seasonState.terrainHigh);
  }

  return { group, update, setPlaqueTexture, terrainMesh };
}
