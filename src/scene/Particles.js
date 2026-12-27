import * as THREE from 'three';
import { BASE_HALF_X, BASE_HALF_Z, getTerrainHeight, WATER_LEVEL } from '../utils/terrainMath.js';

/**
 * Three-layer seasonal particle choreography:
 * 1. Falling Leaves / Sakura Petals / Snowflakes (320 instanced tumbling 3D particles + interactive burst pool)
 * 2. Pulsing Summer & Twilight Fireflies hovering above the pond, grass & cabin
 * 3. Tiny Sunbeam Dust Motes drifting through the diagonal volumetric god rays
 */
export function createParticles(textures) {
  const group = new THREE.Group();
  group.name = 'Particles';

  // --- 1. Falling Seasonal Particles (Petals / Leaves / Snowflakes) ---
  const fallCount = 320;
  const burstSlots = 80; // Reserved slots for instant tap-tree bursts!
  const totalFall = fallCount + burstSlots;

  const pGeo = new THREE.PlaneGeometry(0.14, 0.14);
  const pMat = new THREE.MeshBasicMaterial({
    map: textures.singleLeaf,
    transparent: true,
    alphaTest: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const fallMesh = new THREE.InstancedMesh(pGeo, pMat, totalFall);
  fallMesh.frustumCulled = false;
  group.add(fallMesh);

  const particles = [];
  const dummy = new THREE.Object3D();

  function resetAmbientParticle(p, randomHeight = false, fromCloudBias = 0.4) {
    const fromCloud = Math.random() < fromCloudBias;
    if (fromCloud) {
      p.x = (Math.random() - 0.5) * 9.2;
      p.z = (Math.random() - 0.5) * 6.4;
      p.y = randomHeight ? 0.6 + Math.random() * 6.8 : 6.6 + Math.random() * 1.1;
    } else {
      // Spawn around the hero tree crown (x ~ 0.3..3.4, y ~ 2.4..5.2, z ~ -1.6..0.8)
      p.x = 1.65 + (Math.random() - 0.5) * 3.8;
      p.z = -0.35 + (Math.random() - 0.5) * 2.4;
      p.y = randomHeight ? 0.6 + Math.random() * 4.2 : 2.7 + Math.random() * 2.4;
    }
    p.vx = (Math.random() - 0.4) * 0.28;
    p.vy = -(0.35 + Math.random() * 0.45);
    p.vz = (Math.random() - 0.5) * 0.22;
    p.rx = Math.random() * Math.PI * 2;
    p.ry = Math.random() * Math.PI * 2;
    p.rz = Math.random() * Math.PI * 2;
    p.spinX = (Math.random() - 0.5) * 3.2;
    p.spinY = (Math.random() - 0.5) * 3.2;
    p.spinZ = (Math.random() - 0.5) * 2.4;
    p.phase = Math.random() * Math.PI * 2;
    p.scale = 0.55 + Math.random() * 0.85;
    p.colorSlot = Math.floor(Math.random() * 4);
    p.life = 1.0;
    p.active = true;
  }

  for (let i = 0; i < totalFall; i++) {
    const isBurst = i >= fallCount;
    const p = {
      isBurst,
      x: 0, y: -10, z: 0,
      vx: 0, vy: 0, vz: 0,
      rx: 0, ry: 0, rz: 0,
      spinX: 1, spinY: 1, spinZ: 1,
      phase: 0, scale: 1, colorSlot: i % 4,
      life: isBurst ? 0 : 1,
      active: !isBurst,
    };
    if (!isBurst) {
      resetAmbientParticle(p, true, 0.45);
    }
    particles.push(p);
  }

  let burstCursor = fallCount;

  /**
   * Emits a joyful cascade of seasonal particles (petals/leaves/snowflakes) from the tree crown!
   */
  function emitTreeBurst(originPoints, count = 48) {
    for (let i = 0; i < count; i++) {
      const p = particles[burstCursor];
      burstCursor++;
      if (burstCursor >= totalFall) burstCursor = fallCount;

      const orig = originPoints[i % originPoints.length];
      p.x = orig.x + (Math.random() - 0.5) * 1.4;
      p.y = orig.y + (Math.random() - 0.5) * 0.9;
      p.z = orig.z + (Math.random() - 0.5) * 1.3;

      const ang = Math.random() * Math.PI * 2;
      const spd = 0.45 + Math.random() * 1.15;
      p.vx = Math.cos(ang) * spd;
      p.vy = 0.25 + Math.random() * 0.85;
      p.vz = Math.sin(ang) * spd;

      p.rx = Math.random() * Math.PI * 2;
      p.ry = Math.random() * Math.PI * 2;
      p.rz = Math.random() * Math.PI * 2;
      p.spinX = (Math.random() - 0.5) * 5.0;
      p.spinY = (Math.random() - 0.5) * 5.0;
      p.spinZ = (Math.random() - 0.5) * 4.0;
      p.phase = Math.random() * Math.PI * 2;
      p.scale = 0.8 + Math.random() * 0.85;
      p.colorSlot = Math.floor(Math.random() * 4);
      p.life = 1.0;
      p.active = true;
    }
  }

  // --- 2. Glowing Fireflies (Summer & Night Magic!) ---
  const fireflyCount = 68;
  const ffPositions = new Float32Array(fireflyCount * 3);
  const ffPhases = new Float32Array(fireflyCount);
  const ffBases = [];

  for (let i = 0; i < fireflyCount; i++) {
    const x = (Math.random() * 2 - 1) * (BASE_HALF_X - 0.6);
    const z = (Math.random() * 2 - 1) * (BASE_HALF_Z - 0.5);
    const groundY = Math.max(WATER_LEVEL, getTerrainHeight(x, z));
    const y = groundY + 0.35 + Math.random() * 2.4;
    ffBases.push({
      x, y, z,
      rx: 0.3 + Math.random() * 0.65,
      ry: 0.18 + Math.random() * 0.35,
      rz: 0.3 + Math.random() * 0.65,
      spd: 0.45 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
    });
    ffPositions[i * 3] = x;
    ffPositions[i * 3 + 1] = y;
    ffPositions[i * 3 + 2] = z;
    ffPhases[i] = Math.random() * Math.PI * 2;
  }

  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  ffGeo.setAttribute('aPhase', new THREE.BufferAttribute(ffPhases, 1));

  const ffUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0.1 },
    uMap: { value: textures.softGlow },
  };

  const ffMat = new THREE.ShaderMaterial({
    uniforms: ffUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aPhase;
      uniform float uTime;
      varying float vPulse;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vPulse = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * 2.6 + aPhase * 3.0), 2.0);
        gl_PointSize = (18.0 + 16.0 * vPulse) * (12.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying float vPulse;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        vec3 col = mix(vec3(0.72, 1.0, 0.38), vec3(1.0, 0.9, 0.45), vPulse);
        gl_FragColor = vec4(col, tex.a * vPulse * uOpacity);
      }
    `,
  });

  const fireflies = new THREE.Points(ffGeo, ffMat);
  group.add(fireflies);

  // --- 3. Luminous Sunbeam Dust Motes ---
  const moteCount = 95;
  const motePos = new Float32Array(moteCount * 3);
  const motePhases = new Float32Array(moteCount);
  const moteBases = [];

  for (let i = 0; i < moteCount; i++) {
    const x = (Math.random() - 0.5) * 8.5;
    const y = 1.0 + Math.random() * 6.0;
    const z = (Math.random() - 0.5) * 5.2;
    moteBases.push({ x, y, z, phase: Math.random() * Math.PI * 2, spd: 0.25 + Math.random() * 0.35 });
    motePos[i * 3] = x;
    motePos[i * 3 + 1] = y;
    motePos[i * 3 + 2] = z;
    motePhases[i] = Math.random() * Math.PI * 2;
  }

  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('aPhase', new THREE.BufferAttribute(motePhases, 1));

  const moteUniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#ffda9e') },
    uMap: { value: textures.softGlow },
  };

  const moteMat = new THREE.ShaderMaterial({
    uniforms: moteUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aPhase;
      uniform float uTime;
      varying float vAlpha;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vAlpha = 0.25 + 0.75 * (0.5 + 0.5 * sin(uTime * 1.4 + aPhase));
        gl_PointSize = 11.0 * (10.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(uColor, tex.a * vAlpha * 0.42);
      }
    `,
  });

  const dustMotes = new THREE.Points(moteGeo, moteMat);
  group.add(dustMotes);

  // Use crisp glow dot texture in Winter so snowflakes look soft & crystalline, leaf texture otherwise!
  let usingSnowTex = false;

  function update(time, dt, seasonState, windSurge = 0) {
    const isWinter = seasonState.snowFactor > 0.55;
    if (isWinter !== usingSnowTex) {
      usingSnowTex = isWinter;
      pMat.map = isWinter ? textures.softGlow : textures.singleLeaf;
      pMat.alphaTest = isWinter ? 0.05 : 0.22;
      pMat.needsUpdate = true;
    }

    const grav = seasonState.particleGravity;
    const flutter = seasonState.particleFlutter;
    const sizeMul = seasonState.particleSize;
    // In winter, spawn nearly all flakes from the overhead cloud!
    const cloudBias = THREE.MathUtils.lerp(0.32, 0.92, seasonState.snowFactor);
    // In Summer, ambient falling leaves are gentler & sparser unless wind surges
    const activeAmbientFraction =
      seasonState.nearestIndex === 1 ? Math.min(1, 0.35 + windSurge * 0.65) : 1.0;
    const activeAmbientLimit = Math.floor(fallCount * activeAmbientFraction);

    const windX = 0.18 + windSurge * 1.35;

    for (let i = 0; i < totalFall; i++) {
      const p = particles[i];

      if (!p.isBurst) {
        if (i > activeAmbientLimit) {
          dummy.position.set(0, -50, 0);
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          fallMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
      } else if (!p.active) {
        dummy.position.set(0, -50, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        fallMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      // Physics integration
      const swirlX = Math.sin(time * 1.6 + p.phase + p.y * 0.8) * 0.38 * flutter;
      const swirlZ = Math.cos(time * 1.3 + p.phase * 1.3 + p.y * 0.7) * 0.32 * flutter;

      if (p.isBurst) {
        // Gentle air drag on initial burst velocity
        p.vx *= 1 - Math.min(0.9, dt * 1.6);
        p.vz *= 1 - Math.min(0.9, dt * 1.6);
        p.vy = THREE.MathUtils.lerp(p.vy, -grav * 1.15, Math.min(1, dt * 2.2));
        p.life -= dt * 0.24;
      } else {
        p.vy = -grav * (0.65 + (p.phase % 0.65));
      }

      p.x += (p.vx + swirlX + windX) * dt;
      p.y += p.vy * dt;
      p.z += (p.vz + swirlZ) * dt;

      p.rx += p.spinX * dt;
      p.ry += p.spinY * dt;
      p.rz += p.spinZ * dt;

      const floorY = Math.max(WATER_LEVEL, getTerrainHeight(
        THREE.MathUtils.clamp(p.x, -BASE_HALF_X, BASE_HALF_X),
        THREE.MathUtils.clamp(p.z, -BASE_HALF_Z, BASE_HALF_Z)
      ));

      const outBounds =
        p.y < floorY + 0.04 ||
        Math.abs(p.x) > BASE_HALF_X + 1.4 ||
        Math.abs(p.z) > BASE_HALF_Z + 1.4;

      if (p.isBurst) {
        if (outBounds || p.life <= 0) {
          p.active = false;
        }
      } else if (outBounds) {
        resetAmbientParticle(p, false, cloudBias);
      }

      // Soft fade near ground & at birth
      const groundFade = THREE.MathUtils.clamp((p.y - floorY) * 2.5, 0, 1);
      const lifeFade = p.isBurst ? THREE.MathUtils.clamp(p.life * 2.5, 0, 1) : 1.0;
      const sc = p.scale * sizeMul * groundFade * lifeFade;

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      fallMesh.setMatrixAt(i, dummy.matrix);
      fallMesh.setColorAt(i, seasonState.particleColors[p.colorSlot]);
    }
    fallMesh.instanceMatrix.needsUpdate = true;
    if (fallMesh.instanceColor) fallMesh.instanceColor.needsUpdate = true;

    // Update Fireflies
    ffUniforms.uTime.value = time;
    ffUniforms.uOpacity.value = seasonState.fireflyFactor * 0.95;
    fireflies.visible = seasonState.fireflyFactor > 0.03;

    if (fireflies.visible) {
      const arr = ffGeo.attributes.position.array;
      for (let i = 0; i < fireflyCount; i++) {
        const b = ffBases[i];
        arr[i * 3 + 0] = b.x + Math.sin(time * b.spd + b.phase) * b.rx;
        arr[i * 3 + 1] = b.y + Math.sin(time * b.spd * 1.4 + b.phase * 2.0) * b.ry;
        arr[i * 3 + 2] = b.z + Math.cos(time * b.spd * 0.9 + b.phase) * b.rz;
      }
      ffGeo.attributes.position.needsUpdate = true;
    }

    // Update Sunbeam Dust Motes
    moteUniforms.uTime.value = time;
    moteUniforms.uColor.value.copy(seasonState.rayColor);
    const mArr = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      const b = moteBases[i];
      mArr[i * 3 + 0] = b.x + Math.sin(time * b.spd + b.phase) * 0.4;
      mArr[i * 3 + 1] = b.y + Math.cos(time * b.spd * 0.8 + b.phase) * 0.25;
      mArr[i * 3 + 2] = b.z + Math.sin(time * b.spd * 0.7 - b.phase) * 0.35;
    }
    moteGeo.attributes.position.needsUpdate = true;
  }

  return { group, emitTreeBurst, update };
}
