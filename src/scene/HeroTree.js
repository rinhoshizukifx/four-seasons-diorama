import * as THREE from 'three';
import { HERO_TREE_POS, getTerrainHeight } from '../utils/terrainMath.js';

/**
 * Exquisite sculptural Hero Deciduous Tree (leaning gracefully left over the pond):
 * - Bump-mapped gnarled bark trunk, root flares, primary boughs, secondary branches & fine twigs
 * - Crisp snow/hoarfrost resting directly on top of branches in Winter (zero floating frost blobs!)
 * - ~760 fine, layered 5-lobed Japanese maple leaf-cluster sprigs with deep core shading
 *   and warm backlit subsurface glow
 * - Interactive tap-to-shake spring animation!
 */
export function createHeroTree(textures) {
  const root = new THREE.Group();
  root.name = 'InteractiveHeroTree';

  const baseY = getTerrainHeight(HERO_TREE_POS.x, HERO_TREE_POS.z);
  root.position.set(HERO_TREE_POS.x, baseY - 0.06, HERO_TREE_POS.z);

  const treePivot = new THREE.Group();
  root.add(treePivot);

  // --- 1. Sculptural Bump-Mapped Bark Trunk & Multi-Level Branches ---
  const barkUniforms = { uSnow: { value: 0.0 } };

  const barkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#5a3e2c'),
    map: textures.bark.map,
    bumpMap: textures.bark.bumpMap,
    bumpScale: 0.075,
    roughness: 0.92,
    metalness: 0.02,
  });

  barkMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, barkUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vBarkNormal;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvBarkNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uSnow;\nvarying vec3 vBarkNormal;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Realistic snow & frost resting cleanly on upward-facing branch tops!
        float frostTop = smoothstep(0.38, 0.85, vBarkNormal.y) * uSnow;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.96, 1.0), frostTop * 0.88);`
      );
  };

  function createTaperedBranch(points, rStart, rEnd, tubularSegs = 16, radialSegs = 8) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
    const pos = geo.attributes.position;
    const frames = curve.computeFrenetFrames(tubularSegs, false);

    for (let i = 0; i <= tubularSegs; i++) {
      const t = i / tubularSegs;
      const radius = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.78));
      const center = curve.getPointAt(t);
      const N = frames.normals[i];
      const B = frames.binormals[i];

      for (let j = 0; j <= radialSegs; j++) {
        const idx = i * (radialSegs + 1) + j;
        const v = (j / radialSegs) * Math.PI * 2;
        const sin = Math.sin(v);
        const cos = -Math.cos(v);
        const x = center.x + radius * (cos * N.x + sin * B.x);
        const y = center.y + radius * (cos * N.y + sin * B.y);
        const z = center.z + radius * (cos * N.z + sin * B.z);
        pos.setXYZ(idx, x, y, z);
      }
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, barkMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.interactiveType = 'tree';
    return mesh;
  }

  // Trunk + roots + primary limbs + fine sculptural winter twigs
  const branchSpecs = [
    // Main trunk (rooted -0.22 deep into the knoll so zero gap ever shows!)
    { pts: [[0, -0.22, 0], [0, 0.05, 0], [-0.12, 0.85, 0.08], [-0.45, 1.75, 0.16], [-0.62, 2.55, 0.08]], r0: 0.27, r1: 0.11 },
    // Gnarled root flares plunging deeply into hillside
    { pts: [[0.06, 0.24, 0.04], [0.34, 0.02, 0.24], [0.62, -0.22, 0.36]], r0: 0.11, r1: 0.025 },
    { pts: [[-0.08, 0.22, 0.06], [-0.38, 0.01, 0.30], [-0.64, -0.24, 0.45]], r0: 0.11, r1: 0.025 },
    { pts: [[0.02, 0.22, -0.06], [0.20, 0.01, -0.36], [0.38, -0.22, -0.58]], r0: 0.10, r1: 0.025 },
    { pts: [[-0.08, 0.20, -0.08], [-0.35, 0.0, -0.28], [-0.55, -0.22, -0.44]], r0: 0.09, r1: 0.022 },

    // Iconic lower-left leaning bough hovering over pond + twigs
    { pts: [[-0.28, 1.38, 0.12], [-1.05, 1.88, 0.32], [-1.85, 2.25, 0.42], [-2.48, 2.52, 0.46]], r0: 0.12, r1: 0.024 },
    { pts: [[-1.35, 2.02, 0.35], [-1.82, 2.55, 0.12], [-2.25, 2.92, -0.08]], r0: 0.062, r1: 0.014 },
    { pts: [[-1.55, 2.12, 0.38], [-1.95, 2.18, 0.86], [-2.32, 2.34, 1.18]], r0: 0.052, r1: 0.014 },
    { pts: [[-1.92, 2.30, 0.43], [-2.35, 2.75, 0.65], [-2.68, 2.95, 0.72]], r0: 0.036, r1: 0.011 },
    { pts: [[-1.12, 1.92, 0.32], [-1.35, 2.48, 0.65], [-1.55, 2.82, 0.82]], r0: 0.042, r1: 0.012 },

    // Upper-left spreading crown limb + fine twigs
    { pts: [[-0.55, 2.22, 0.10], [-1.02, 2.95, -0.08], [-1.48, 3.65, -0.18]], r0: 0.095, r1: 0.018 },
    { pts: [[-0.92, 2.82, -0.04], [-1.45, 3.16, 0.38], [-1.88, 3.45, 0.58]], r0: 0.052, r1: 0.013 },
    { pts: [[-1.15, 3.18, -0.10], [-1.52, 3.62, -0.52], [-1.76, 3.92, -0.74]], r0: 0.038, r1: 0.011 },
    { pts: [[-1.08, 3.12, -0.09], [-0.88, 3.72, -0.35], [-0.72, 4.18, -0.45]], r0: 0.042, r1: 0.012 },

    // Tall central-right crown limb + twigs
    { pts: [[-0.58, 2.38, 0.08], [-0.28, 3.25, -0.04], [0.18, 3.95, -0.14], [0.62, 4.42, -0.20]], r0: 0.10, r1: 0.018 },
    { pts: [[-0.36, 3.12, -0.02], [-0.62, 3.88, 0.18], [-0.84, 4.44, 0.30]], r0: 0.06, r1: 0.013 },
    { pts: [[-0.12, 3.48, -0.08], [0.46, 3.85, 0.34], [0.92, 4.12, 0.56]], r0: 0.052, r1: 0.012 },
    { pts: [[0.08, 3.82, -0.12], [-0.08, 4.35, -0.32], [-0.15, 4.68, -0.42]], r0: 0.038, r1: 0.011 },
    { pts: [[0.26, 4.04, -0.15], [0.68, 4.28, -0.55], [0.95, 4.48, -0.78]], r0: 0.034, r1: 0.010 },

    // Mid-right sweeping branch + twigs
    { pts: [[-0.42, 1.98, 0.12], [0.22, 2.48, 0.25], [0.88, 2.95, 0.22], [1.42, 3.32, 0.14]], r0: 0.088, r1: 0.016 },
    { pts: [[0.42, 2.62, 0.24], [0.78, 2.92, -0.35], [1.12, 3.28, -0.72]], r0: 0.05, r1: 0.012 },
    { pts: [[0.58, 2.75, 0.24], [1.05, 2.65, 0.72], [1.42, 2.76, 0.98]], r0: 0.046, r1: 0.012 },
    { pts: [[0.92, 2.98, 0.21], [1.18, 3.48, 0.44], [1.36, 3.78, 0.56]], r0: 0.034, r1: 0.010 },

    // Back depth branch
    { pts: [[-0.48, 2.15, 0.05], [-0.45, 2.85, -0.62], [-0.36, 3.55, -1.14]], r0: 0.072, r1: 0.015 },
    { pts: [[-0.44, 2.92, -0.68], [0.05, 3.32, -0.96], [0.42, 3.62, -1.16]], r0: 0.036, r1: 0.011 },
  ];

  for (const b of branchSpecs) {
    treePivot.add(createTaperedBranch(b.pts, b.r0, b.r1));
  }

  // --- 2. Fine, Crisp, Dense Layered Botanical Foliage Canopy (~760 Japanese Maple Sprigs!) ---
  const canopyLobes = [
    // Lower-left hovering bonsai cloud over pond
    { center: [-2.12, 2.54, 0.44], rx: 0.98, ry: 0.52, rz: 0.85, count: 118 },
    { center: [-1.58, 2.80, 0.18], rx: 0.78, ry: 0.48, rz: 0.72, count: 78 },
    // Main upper canopy dome (airy, sculpted multi-tier maple silhouette)
    { center: [-0.90, 3.56, 0.08], rx: 1.06, ry: 0.74, rz: 0.92, count: 135 },
    { center: [-0.14, 4.06, -0.06], rx: 1.22, ry: 0.80, rz: 0.98, count: 162 },
    { center: [0.68, 3.56, 0.12], rx: 0.98, ry: 0.68, rz: 0.92, count: 124 },
    // Right lower sweeping wing
    { center: [1.08, 2.96, 0.28], rx: 0.80, ry: 0.52, rz: 0.78, count: 76 },
    // Back depth fullness
    { center: [-0.30, 3.28, -0.82], rx: 0.96, ry: 0.66, rz: 0.68, count: 68 },
  ];

  const totalLeaves = canopyLobes.reduce((sum, l) => sum + l.count, 0);

  // Finer crossed-card sprig geometry (0.52 size -> crisp miniature leaves instead of big blobs!)
  const cardSize = 0.54;
  const planeA = new THREE.PlaneGeometry(cardSize, cardSize);
  const planeB = new THREE.PlaneGeometry(cardSize, cardSize);
  planeB.rotateY(Math.PI * 0.5);
  planeB.rotateX(0.32);

  const mergedGeo = new THREE.BufferGeometry();
  const posA = planeA.attributes.position.array;
  const posB = planeB.attributes.position.array;
  const normA = planeA.attributes.normal.array;
  const normB = planeB.attributes.normal.array;
  const uvA = planeA.attributes.uv.array;
  const uvB = planeB.attributes.uv.array;
  const idxA = planeA.index.array;
  const idxB = planeB.index.array;

  const positions = new Float32Array(posA.length + posB.length);
  positions.set(posA, 0);
  positions.set(posB, posA.length);
  const normals = new Float32Array(normA.length + normB.length);
  normals.set(normA, 0);
  normals.set(normB, normA.length);
  const uvs = new Float32Array(uvA.length + uvB.length);
  uvs.set(uvA, 0);
  uvs.set(uvB, uvA.length);
  const indices = new Uint16Array(idxA.length + idxB.length);
  indices.set(idxA, 0);
  const vertOffset = posA.length / 3;
  for (let i = 0; i < idxB.length; i++) indices[idxA.length + i] = idxB[i] + vertOffset;

  mergedGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  mergedGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  mergedGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  mergedGeo.setIndex(new THREE.BufferAttribute(indices, 1));

  const leafUniforms = {
    uTime: { value: 0 },
    uWindBoost: { value: 0 },
    uEmissiveGlow: { value: new THREE.Color('#6b2a08') },
    uEmissiveStrength: { value: 0.34 },
  };

  const leafMat = new THREE.MeshStandardMaterial({
    map: textures.leafCluster.map,
    bumpMap: textures.leafCluster.bumpMap,
    bumpScale: 0.032,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.56,
    metalness: 0.02,
  });

  leafMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, leafUniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWindBoost;
        varying float vCanopyHeight;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 instWorld = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float swayPhase = instWorld.x * 2.1 + instWorld.z * 1.7 + instWorld.y * 0.9;
        float gust = 1.0 + uWindBoost * 2.5;
        transformed.x += sin(uTime * 1.8 + swayPhase) * 0.04 * gust;
        transformed.y += cos(uTime * 1.35 + swayPhase * 1.2) * 0.024 * gust;
        vCanopyHeight = clamp((instWorld.y - 2.0) / 2.6, 0.0, 1.0);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uEmissiveGlow;
        uniform float uEmissiveStrength;
        varying float vCanopyHeight;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // Overhead sunlit subsurface translucency: shadowed core -> glowing amber/sakura rim!
        float sunGlow = mix(0.18, 1.24, pow(vCanopyHeight, 1.15));
        totalEmissiveRadiance += diffuseColor.rgb * uEmissiveStrength * sunGlow + uEmissiveGlow * 0.3 * sunGlow;`
      );
  };

  const canopyMesh = new THREE.InstancedMesh(mergedGeo, leafMat, totalLeaves);
  canopyMesh.castShadow = true;
  canopyMesh.receiveShadow = true;
  canopyMesh.userData.interactiveType = 'tree';

  const leafInstances = [];
  const dummy = new THREE.Object3D();

  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (const lobe of canopyLobes) {
    for (let i = 0; i < lobe.count; i++) {
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);
      const r = 0.25 + Math.pow(rand(), 0.58) * 0.75;

      const x = lobe.center[0] + Math.sin(v) * Math.cos(u) * lobe.rx * r;
      const y = lobe.center[1] + Math.cos(v) * lobe.ry * r;
      const z = lobe.center[2] + Math.sin(v) * Math.sin(u) * lobe.rz * r;

      const baseScale = 0.65 + rand() * 0.65;
      const rx = (rand() - 0.5) * Math.PI;
      const ry = rand() * Math.PI * 2;
      const rz = (rand() - 0.5) * Math.PI;
      const heightBias = THREE.MathUtils.clamp((y - 2.1) / 2.6, 0, 1);
      const shellAO = 0.68 + r * 0.42; // Darker inner canopy core -> richer 3D foliage depth!
      const colorSlot = Math.floor(rand() * 5);

      leafInstances.push({ x, y, z, baseScale, rx, ry, rz, colorSlot, heightBias, shellAO });
    }
  }
  treePivot.add(canopyMesh);

  let shakeAngle = 0;
  let shakeVel = 0;
  let windBoost = 0;

  function triggerShake(strength = 1.0) {
    shakeVel += (Math.random() > 0.5 ? 1 : -1) * 0.52 * strength;
    windBoost = Math.min(1.8, windBoost + 1.15 * strength);
  }

  function getCanopyBurstPoints() {
    const pts = [
      new THREE.Vector3(-2.0, 2.55, 0.4),
      new THREE.Vector3(-0.3, 3.85, 0.0),
      new THREE.Vector3(0.7, 3.35, 0.15),
    ];
    return pts.map((p) => p.applyMatrix4(treePivot.matrixWorld));
  }

  const _tempColor = new THREE.Color();

  function update(time, dt, seasonState, externalWind = 0) {
    const k = 42.0;
    const damp = 5.4;
    const acc = -k * shakeAngle - damp * shakeVel;
    shakeVel += acc * dt;
    shakeAngle += shakeVel * dt;
    windBoost = Math.max(0, windBoost - dt * 0.9);

    const idleSway = Math.sin(time * 0.85) * 0.012 * (1 + externalWind * 2.0);
    treePivot.rotation.z = shakeAngle + idleSway;
    treePivot.rotation.x = shakeAngle * 0.35 + Math.cos(time * 0.68) * 0.008;

    barkUniforms.uSnow.value = seasonState.snowFactor;
    leafUniforms.uTime.value = time;
    leafUniforms.uWindBoost.value = windBoost + externalWind;
    leafUniforms.uEmissiveGlow.value.copy(seasonState.heroEmissive);
    leafUniforms.uEmissiveStrength.value = seasonState.heroEmissiveStrength;

    // In deep Winter, shed leaves cleanly to reveal sculptural frost-dusted bare branches!
    const snow = seasonState.snowFactor;
    const leafPresence = 1.0 - THREE.MathUtils.smoothstep(snow, 0.25, 0.88);
    canopyMesh.visible = leafPresence > 0.02;

    if (canopyMesh.visible) {
      const seasonScale = seasonState.heroScale * leafPresence;
      for (let i = 0; i < leafInstances.length; i++) {
        const lf = leafInstances[i];
        const sc = lf.baseScale * seasonScale;
        dummy.position.set(lf.x, lf.y, lf.z);
        dummy.rotation.set(lf.rx, lf.ry, lf.rz);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        canopyMesh.setMatrixAt(i, dummy.matrix);

        _tempColor.copy(seasonState.heroColors[lf.colorSlot]);
        const lum = lf.shellAO * (0.78 + lf.heightBias * 0.34);
        _tempColor.multiplyScalar(lum);
        canopyMesh.setColorAt(i, _tempColor);
      }
      canopyMesh.instanceMatrix.needsUpdate = true;
      if (canopyMesh.instanceColor) canopyMesh.instanceColor.needsUpdate = true;
    }
  }

  return { group: root, triggerShake, getCanopyBurstPoints, update };
}
