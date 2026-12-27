import * as THREE from 'three';
import { POND_CENTER_X, POND_CENTER_Z, WATER_LEVEL, getPondField } from '../utils/terrainMath.js';

const MAX_RIPPLES = 6;

/**
 * Photorealistic interactive reflective miniature pond:
 * - Animated multi-octave water ripples & crisp specular sparkles
 * - Subtle sunlit Voronoi-style caustics dancing on shallow shoreline bed
 * - Rich warm reflections of the Hero Tree canopy, cozy Cabin hearth, and overhead Cloud
 * - Up to 6 simultaneous tap-triggered concentric ripples (or crystalline glints on frozen Winter ice)
 * - Smooth freeze transition into translucent cracked winter ice with snow-frosted shoreline
 * - Bobbing floating seasonal maple leaves / sakura petals on the surface
 */
export function createPond(textures) {
  const group = new THREE.Group();
  group.name = 'Pond';

  const waterGeo = new THREE.PlaneGeometry(5.6, 3.8, 84, 64);
  waterGeo.rotateX(-Math.PI / 2);

  const ripples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0));
  let rippleCursor = 0;

  const uniforms = {
    uTime: { value: 0 },
    uDeepColor: { value: new THREE.Color('#12171d') },
    uShallowColor: { value: new THREE.Color('#2b333b') },
    uReflectColor: { value: new THREE.Color('#f08a35') },
    uCabinGlow: { value: 1.0 },
    uIce: { value: 0.0 },
    uDayNight: { value: 0.28 },
    uRipples: { value: ripples },
  };

  const waterMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uIce;
      uniform vec4 uRipples[${MAX_RIPPLES}];
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);

        // Gentle animated flowing ripples + wind wavelets (visibly alive!)
        float liquid = 1.0 - uIce;
        float w1 = sin(worldPos.x * 5.2 + uTime * 2.15) * cos(worldPos.z * 4.4 - uTime * 1.65);
        float w2 = sin((worldPos.x - worldPos.z) * 7.8 - uTime * 2.8);
        float wave = (w1 * 0.011 + w2 * 0.007) * liquid;

        float rSum = 0.0;
        for (int i = 0; i < ${MAX_RIPPLES}; i++) {
          vec4 r = uRipples[i];
          float age = uTime - r.z;
          if (age > 0.0 && age < 3.6 && r.w > 0.0) {
            float d = distance(worldPos.xz, r.xy);
            float front = age * 1.35;
            float ring = exp(-pow((d - front) * 4.8, 2.0));
            float fade = (1.0 - age / 3.6) * r.w;
            rSum += sin((d - front) * 20.0) * ring * fade;
          }
        }

        worldPos.y += wave + rSum * 0.02 * liquid;
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uReflectColor;
      uniform float uCabinGlow;
      uniform float uIce;
      uniform float uDayNight;
      uniform vec4 uRipples[${MAX_RIPPLES}];

      varying vec3 vWorldPos;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      // Delicate animated sunlit caustics pattern for shallow water bed
      float caustics(vec2 p, float t) {
        float c1 = abs(noise(p * 3.4 + vec2(t * 0.32, -t * 0.24)) - 0.5);
        float c2 = abs(noise(p * 4.8 - vec2(t * 0.26, t * 0.30)) - 0.5);
        return pow(1.0 - clamp((c1 + c2) * 1.6, 0.0, 1.0), 3.0);
      }

      void main() {
        vec2 rel = vWorldPos.xz - vec2(${POND_CENTER_X.toFixed(2)}, ${POND_CENTER_Z.toFixed(2)});
        float ang = -0.22;
        vec2 rot = vec2(rel.x * cos(ang) - rel.y * sin(ang), rel.x * sin(ang) + rel.y * cos(ang));
        float th = atan(rot.y, rot.x);
        float lobe = 1.0 + 0.14 * sin(th * 2.0 + 0.6) + 0.09 * cos(th * 3.0 - 1.1) + 0.05 * sin(th * 5.0 + 2.0);
        float field = length(vec2(rot.x / (2.05 * lobe), rot.y / (1.28 * lobe)));

        if (field > 1.12) discard;

        // Water displacement cutout inside the moored wooden rowboat hull (-0.28, 1.88, rotY=0.52) so the boat NEVER floods!
        vec2 bRel = vWorldPos.xz - vec2(-0.28, 1.88);
        float bAng = 0.52;
        vec2 bLoc = vec2(bRel.x * cos(bAng) - bRel.y * sin(bAng), bRel.x * sin(bAng) + bRel.y * cos(bAng));
        if (length(vec2(bLoc.x / 0.40, bLoc.y / 0.165)) < 1.0) discard;

        float edgeFade = smoothstep(1.12, 0.88, field);
        float shoreBlend = smoothstep(0.32, 0.98, field);
        float liquid = 1.0 - uIce;

        vec2 uvFlow1 = vWorldPos.xz * 3.4 + vec2(uTime * 0.36, -uTime * 0.24);
        vec2 uvFlow2 = vWorldPos.xz * 6.8 + vec2(-uTime * 0.28, uTime * 0.34);
        float n1 = noise(uvFlow1);
        float n2 = noise(uvFlow2);
        float n3 = noise(vWorldPos.xz * 12.5 + vec2(uTime * 0.55, uTime * 0.42));
        float waveGrad = (n1 - 0.5) + (n2 - 0.5) * 0.7 + (n3 - 0.5) * 0.35;

        // Interactive tap ripples
        float rippleRing = 0.0;
        for (int i = 0; i < ${MAX_RIPPLES}; i++) {
          vec4 r = uRipples[i];
          float age = uTime - r.z;
          if (age > 0.0 && age < 3.6 && r.w > 0.0) {
            float d = distance(worldPos.xz, r.xy);
            float front = age * 1.35;
            float env = exp(-pow((d - front) * 4.5, 2.0)) * (1.0 - age / 3.6) * r.w;
            float crest = abs(sin((d - front) * 18.0));
            rippleRing += env * (0.45 + 0.55 * crest);
          }
        }

        // Realistic Beer-Lambert optical water depth: crystal-clear shallow bank -> deep rich dark abyssal center!
        float depthFactor = pow(clamp(1.0 - field, 0.0, 1.0), 0.72);
        vec3 abyssColor = uDeepColor * 0.42;
        vec3 baseWater = mix(uShallowColor, abyssColor, smoothstep(0.05, 0.72, depthFactor));

        // Sunlit caustics strongest in shallow shore zone, fading naturally into the deep dark center
        float caust = caustics(vWorldPos.xz, uTime * 1.45) * shoreBlend * (1.0 - depthFactor * 0.75) * (1.0 - uDayNight * 0.58) * liquid;
        baseWater += mix(uReflectColor, vec3(0.85, 0.96, 1.0), 0.35) * caust * 0.36;

        // Crisp water Fresnel grazing sheen & sparkling living wave crests
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vec3(waveGrad * 0.32 * liquid, 1.0, (n2 - 0.5) * 0.32 * liquid));
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

        // Organic shimmering reflections of Hero Tree & Cabin (smooth liquid noise instead of rigid stripes!)
        float refRipple = 0.62 + 0.38 * noise(vWorldPos.xz * vec2(4.2, 8.8) + vec2(uTime * 0.45, -uTime * 0.65) + n1 * 2.2);
        float treeRefDist = length((vWorldPos.xz - vec2(1.12, 1.15)) * vec2(0.72, 1.02));
        float treeReflectMask = exp(-treeRefDist * treeRefDist * 1.1) * refRipple;
        vec3 treeRef = uReflectColor * treeReflectMask * (0.48 - uDayNight * 0.14);

        // Warm golden shimmer from the Cabin windows & garden path lantern
        float cabinRipple = 0.60 + 0.40 * noise(vWorldPos.xz * vec2(5.5, 6.2) + vec2(-uTime * 0.55, uTime * 0.4) + n2 * 2.0);
        float cabinRefDist = length((vWorldPos.xz - vec2(-0.82, 1.25)) * vec2(0.92, 1.18));
        float cabinRefMask = exp(-cabinRefDist * cabinRefDist * 1.45) * cabinRipple;
        vec3 cabinRef = vec3(1.0, 0.62, 0.24) * cabinRefMask * 0.48 * uCabinGlow;

        // Dancing overhead sunlight/moonlight diamond glints on moving wavelets!
        float skySparkle = pow(max(0.0, n1 * n2 * (0.65 + 0.55 * n3)), 2.2) * (0.48 + fresnel * 1.15) * liquid;
        vec3 col = baseWater + treeRef + cabinRef + uReflectColor * fresnel * 0.30 + vec3(1.0, 0.96, 0.88) * skySparkle * 0.72;
        col += mix(vec3(0.95, 0.88, 0.78), vec3(0.80, 0.93, 1.0), uIce) * rippleRing * 0.76;

        // --- Translucent Cracked Frosted Winter Ice ---
        if (uIce > 0.005) {
          float frost1 = noise(vWorldPos.xz * 4.0);
          float frost2 = noise(vWorldPos.xz * 14.0);
          float crackLine = smoothstep(0.045, 0.008, abs(noise(vWorldPos.xz * 2.8 + frost1 * 0.5) - 0.5));
          vec3 iceBase = mix(vec3(0.24, 0.38, 0.52), vec3(0.68, 0.82, 0.93), frost1 * 0.62 + shoreBlend * 0.55);
          iceBase += cabinRef * 0.62;
          iceBase += vec3(0.88, 0.95, 1.0) * crackLine * 0.35;
          iceBase += vec3(0.88, 0.96, 1.0) * pow(frost2, 5.5) * 0.65;
          iceBase += vec3(0.85, 0.95, 1.0) * rippleRing * 0.88;
          col = mix(col, iceBase, uIce);
        }

        // Subtle shoreline meniscus / frost rim
        float rimFoam = smoothstep(0.87, 1.04, field) * (0.14 + uIce * 0.52);
        col = mix(col, mix(vec3(0.84, 0.84, 0.84), vec3(0.92, 0.97, 1.0), uIce), rimFoam);

        // Realistic Beer-Lambert optical opacity: clear shallow bank -> rich deep dark water center (Koi still shimmer just beneath!)
        float liquidAlpha = clamp(mix(0.52, 0.87, smoothstep(0.02, 0.62, depthFactor)) + fresnel * 0.14, 0.0, 0.95);
        float alpha = edgeFade * mix(liquidAlpha, 0.95, uIce);
        gl_FragColor = vec4(col, alpha);
      }
    `.replace('worldPos.xz', 'vWorldPos.xz'),
  });

  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(POND_CENTER_X, WATER_LEVEL, POND_CENTER_Z);
  waterMesh.name = 'InteractivePond';
  waterMesh.userData.interactiveType = 'pond';
  group.add(waterMesh);

  // --- Bobbing Floating Fallen Maple Leaves / Sakura Petals ---
  const floatCount = 34;
  const floatGeo = new THREE.PlaneGeometry(0.15, 0.15);
  floatGeo.rotateX(-Math.PI / 2);
  const floatMat = new THREE.MeshStandardMaterial({
    map: textures.singleLeaf,
    transparent: true,
    alphaTest: 0.28,
    roughness: 0.55,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const floatingLeaves = new THREE.InstancedMesh(floatGeo, floatMat, floatCount);
  const floatData = [];
  const dummy = new THREE.Object3D();

  let placed = 0;
  let attempts = 0;
  while (placed < floatCount && attempts < 450) {
    attempts++;
    const fx = POND_CENTER_X + (Math.random() - 0.5) * 3.6;
    const fz = POND_CENTER_Z + (Math.random() - 0.5) * 2.2;
    if (getPondField(fx, fz) < 0.86) {
      floatData.push({
        x: fx,
        z: fz,
        rot: Math.random() * Math.PI * 2,
        scale: 0.52 + Math.random() * 0.72,
        phase: Math.random() * Math.PI * 2,
        colorSlot: placed % 4,
      });
      placed++;
    }
  }
  group.add(floatingLeaves);

  function addRipple(worldX, worldZ, time, strength = 1.0) {
    ripples[rippleCursor].set(worldX, worldZ, time, strength);
    rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
  }

  let ambientRippleTimer = 1.6;

  function update(time, seasonState, cabinLitFactor) {
    uniforms.uTime.value = time;
    uniforms.uDeepColor.value.copy(seasonState.waterDeep);
    uniforms.uShallowColor.value.copy(seasonState.waterShallow);
    uniforms.uReflectColor.value.copy(seasonState.waterReflect);
    uniforms.uIce.value = seasonState.iceFactor;
    uniforms.uDayNight.value = seasonState.dayNight;
    uniforms.uCabinGlow.value = cabinLitFactor;

    // Periodic organic living water ripples (breeze/falling leaf touch) when liquid!
    if (seasonState.iceFactor < 0.35 && time > ambientRippleTimer) {
      ambientRippleTimer = time + 2.2 + Math.random() * 2.4;
      const rx = POND_CENTER_X + (Math.random() - 0.5) * 2.2;
      const rz = POND_CENTER_Z + (Math.random() - 0.5) * 1.2;
      if (getPondField(rx, rz) < 0.78) {
        addRipple(rx, rz, time, 0.42);
      }
    }

    const winterHide = 1 - seasonState.iceFactor;
    const summerDamp = seasonState.nearestIndex === 1 ? 0.3 : 1.0;
    const visScale = winterHide * summerDamp;

    for (let i = 0; i < floatData.length; i++) {
      const d = floatData[i];
      const bob = Math.sin(time * 1.4 + d.phase) * 0.008;
      const driftX = Math.sin(time * 0.3 + d.phase) * 0.06 * winterHide;
      const driftZ = Math.cos(time * 0.25 + d.phase) * 0.05 * winterHide;
      const s = d.scale * visScale;

      dummy.position.set(d.x + driftX, WATER_LEVEL + 0.014 + bob, d.z + driftZ);
      dummy.rotation.set(0, d.rot + Math.sin(time * 0.5 + d.phase) * 0.15, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      floatingLeaves.setMatrixAt(i, dummy.matrix);
      floatingLeaves.setColorAt(i, seasonState.particleColors[d.colorSlot]);
    }
    floatingLeaves.instanceMatrix.needsUpdate = true;
    if (floatingLeaves.instanceColor) floatingLeaves.instanceColor.needsUpdate = true;
    floatingLeaves.visible = visScale > 0.03;
  }

  return { group, waterMesh, addRipple, update };
}
