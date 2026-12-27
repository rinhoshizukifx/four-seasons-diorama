import * as THREE from 'three';

/**
 * The signature atmospheric centerpiece inspired by the reference image:
 * 1. Sculpted volumetric FBM floating cloud hovering high above the diorama
 * 2. Diagonal volumetric crepuscular god rays streaming down onto the cabin & hero tree
 * 3. Subtle twinkling starfield that emerges at night
 * 4. Interactive cloud tap -> gentle wind surge + sunlit ray shimmer!
 */
export function createSkyAtmosphere() {
  const group = new THREE.Group();
  group.name = 'SkyAtmosphere';

  // --- 1. Volumetric Floating Cloud Bank ---
  const cloudGroup = new THREE.Group();
  cloudGroup.position.set(-0.15, 7.65, -0.55);
  group.add(cloudGroup);

  const cloudUniforms = {
    uTime: { value: 0 },
    uTopColor: { value: new THREE.Color('#fff3db') },
    uMidColor: { value: new THREE.Color('#e8c399') },
    uUnderColor: { value: new THREE.Color('#d98d4e') },
    uSurge: { value: 0.0 },
  };

  // Multi-octave FBM wispy volumetric cloud puff shader
  const cloudVertexShader = /* glsl */ `
    varying vec2 vUv;
    varying float vSeed;
    varying float vLayer;
    attribute float aSeed;
    attribute float aLayer;

    void main() {
      vUv = uv;
      vSeed = aSeed;
      vLayer = aLayer;

      // Full spherical billboard facing camera while preserving scale from modelMatrix
      vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      vec2 scale = vec2(
        length(vec3(modelMatrix[0].xyz)),
        length(vec3(modelMatrix[1].xyz))
      );
      mvCenter.xy += position.xy * scale;
      gl_Position = projectionMatrix * mvCenter;
    }
  `;

  const cloudFragmentShader = /* glsl */ `
    uniform float uTime;
    uniform vec3 uTopColor;
    uniform vec3 uMidColor;
    uniform vec3 uUnderColor;
    uniform float uSurge;

    varying vec2 vUv;
    varying float vSeed;
    varying float vLayer;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.52;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.04 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      // Slightly wider cloud silhouette
      float dist = length(vec2(p.x * 0.92, p.y * 1.18));
      if (dist > 1.05) discard;

      vec2 drift = vec2(uTime * 0.042 * (1.0 + uSurge * 1.4), uTime * 0.012);
      float n1 = fbm(vUv * 3.8 + vec2(vSeed * 7.3, vSeed * 3.1) - drift);
      float n2 = fbm(vUv * 8.6 - vec2(vSeed * 4.1, -vSeed * 5.7) + drift * 1.4);
      float n3 = noise(vUv * 18.0 + vec2(vSeed * 2.1, -vSeed * 9.3) - drift * 2.0);

      // Photorealistic torn wispy cumulus cloud edge mask
      float radial = smoothstep(1.04, 0.14, dist + (n1 - 0.46) * 0.72 + (n2 - 0.5) * 0.32 + (n3 - 0.5) * 0.12);
      float density = smoothstep(0.06, 0.86, radial);
      if (density < 0.015) discard;

      // Dramatic internal dark crevices + bright warm golden-amber sunlit top/edges
      float topLit = clamp(vUv.y * 0.96 + n1 * 0.55 + n2 * 0.16 - 0.24, 0.0, 1.0);
      float crevice = smoothstep(0.24, 0.76, n1 * 0.65 + n2 * 0.35);

      vec3 col = mix(uUnderColor * 0.36, uMidColor * 0.95, crevice);
      col = mix(col, uTopColor * 1.08, smoothstep(0.32, 0.9, topLit));

      // Luminous golden edge silver-lining scattering
      float rim = pow(1.0 - density, 1.55) * smoothstep(0.04, 0.52, density) * 1.65;
      col += uTopColor * rim * (0.48 + uSurge * 0.35);

      col *= mix(0.54, 1.14, vLayer);

      float alpha = density * mix(0.64, 0.86, vLayer);
      gl_FragColor = vec4(col, alpha);
    }
  `;

  // Sculpt a wide, dramatic asymmetric floating cloud bank matching the top of the reference photo
  const puffSpecs = [
    // Left sweeping plume (slightly higher)
    { x: -4.2, y: 0.75, z: -0.2, sx: 3.1, sy: 1.9, layer: 0.85 },
    { x: -3.2, y: 0.45, z: 0.15, sx: 3.4, sy: 2.1, layer: 0.95 },
    { x: -2.4, y: 0.12, z: -0.35, sx: 2.9, sy: 1.85, layer: 0.55 },
    { x: -1.8, y: 0.62, z: 0.25, sx: 3.3, sy: 2.1, layer: 1.0 },
    // Center dense dramatic cloud body with bright crevices
    { x: -0.9, y: 0.28, z: -0.15, sx: 3.6, sy: 2.2, layer: 0.7 },
    { x: 0.0, y: 0.52, z: 0.32, sx: 3.8, sy: 2.35, layer: 1.0 },
    { x: 0.35, y: -0.05, z: -0.22, sx: 3.2, sy: 1.9, layer: 0.45 },
    { x: 1.15, y: 0.42, z: 0.18, sx: 3.5, sy: 2.15, layer: 0.92 },
    // Right trailing wispy wing
    { x: 2.15, y: 0.18, z: -0.1, sx: 3.4, sy: 2.0, layer: 0.78 },
    { x: 2.95, y: -0.18, z: 0.28, sx: 3.0, sy: 1.85, layer: 0.85 },
    { x: 3.85, y: -0.35, z: -0.18, sx: 2.8, sy: 1.75, layer: 0.68 },
    { x: 4.55, y: -0.42, z: 0.08, sx: 2.2, sy: 1.45, layer: 0.8 },
    // Lower darker cloud underbelly puffs for dramatic depth
    { x: -3.5, y: -0.22, z: 0.38, sx: 2.5, sy: 1.4, layer: 0.35 },
    { x: -1.1, y: -0.32, z: 0.42, sx: 2.8, sy: 1.5, layer: 0.3 },
    { x: 1.35, y: -0.34, z: 0.35, sx: 2.9, sy: 1.55, layer: 0.38 },
    { x: 3.35, y: -0.58, z: 0.12, sx: 2.2, sy: 1.3, layer: 0.42 },
    // Soft glowing upper billow accents
    { x: -2.6, y: 0.92, z: -0.05, sx: 2.6, sy: 1.55, layer: 1.0 },
    { x: -0.3, y: 0.96, z: 0.05, sx: 3.1, sy: 1.7, layer: 1.0 },
    { x: 1.8, y: 0.72, z: -0.08, sx: 2.7, sy: 1.55, layer: 0.95 },
  ];

  const puffMeshes = [];
  puffSpecs.forEach((p, i) => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const seedArr = new Float32Array(4).fill(i * 1.37 + 0.5);
    const layerArr = new Float32Array(4).fill(p.layer);
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seedArr, 1));
    geo.setAttribute('aLayer', new THREE.BufferAttribute(layerArr, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: cloudUniforms,
      vertexShader: cloudVertexShader,
      fragmentShader: cloudFragmentShader,
      transparent: true,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(p.x, p.y, p.z);
    mesh.scale.set(p.sx, p.sy, 1);
    mesh.renderOrder = 20 + Math.floor(p.layer * 10);
    cloudGroup.add(mesh);
    puffMeshes.push({ mesh, basePos: new THREE.Vector3(p.x, p.y, p.z), phase: i * 0.9 });
  });

  // Invisible interactive hit box for clicking/tapping the cloud
  const cloudHitGeo = new THREE.BoxGeometry(10.5, 2.4, 2.8);
  const cloudHitMat = new THREE.MeshBasicMaterial({ visible: false });
  const cloudHitBox = new THREE.Mesh(cloudHitGeo, cloudHitMat);
  cloudHitBox.userData.interactiveType = 'cloud';
  cloudGroup.add(cloudHitBox);

  // --- 2. Diagonal Volumetric God Rays (Crepuscular Light Shafts) ---
  const rayUniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#ffcf91') },
    uOpacity: { value: 0.21 },
    uSurge: { value: 0.0 },
  };

  const rayMat = new THREE.ShaderMaterial({
    uniforms: rayUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uSurge;

      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;

      void main() {
        // Ultra-smooth vertical fade: emerges organically from inside the cloud, dissolves softly above diorama
        float fadeTop = smoothstep(1.0, 0.48, vUv.y);
        float fadeBottom = smoothstep(0.0, 0.36, vUv.y);
        float vertical = fadeTop * fadeBottom;

        // Cylindrical Fresnel softness -> completely hides geometric edges from any camera angle!
        float facing = abs(dot(normalize(vNormalWorld), normalize(vViewDir)));
        float edgeSoft = pow(facing, 2.35);

        // Animated fine crepuscular ray streaks inside each cone
        float streak1 = 0.62 + 0.38 * sin(vUv.x * 18.84 + uTime * 0.35);
        float streak2 = 0.68 + 0.32 * cos(vUv.x * 31.4 - uTime * 0.22 + vUv.y * 2.5);
        float shimmer = streak1 * streak2;

        float alpha = vertical * edgeSoft * shimmer * uOpacity * (1.0 + uSurge * 0.5);
        if (alpha < 0.002) discard;

        vec3 col = uColor * (0.88 + 0.22 * vUv.y);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const raysGroup = new THREE.Group();
  group.add(raysGroup);

  // Diagonal shaft positions streaming down-right from cloud center toward cabin, pond, and hero tree
  const raySpecs = [
    { x: -2.4, z: -0.6, topR: 0.48, botR: 1.2, len: 9.2, tiltZ: 0.32, tiltX: 0.06, opMul: 0.78 },
    { x: -1.1, z: -0.35, topR: 0.62, botR: 1.5, len: 9.5, tiltZ: 0.30, tiltX: 0.05, opMul: 1.0 },
    { x: 0.35, z: -0.25, topR: 0.65, botR: 1.6, len: 9.6, tiltZ: 0.29, tiltX: 0.05, opMul: 1.05 },
    { x: 1.65, z: -0.4, topR: 0.56, botR: 1.38, len: 9.3, tiltZ: 0.28, tiltX: 0.06, opMul: 0.92 },
    { x: 2.85, z: -0.2, topR: 0.45, botR: 1.15, len: 9.0, tiltZ: 0.27, tiltX: 0.04, opMul: 0.68 },
  ];

  const rayMeshes = [];
  for (const r of raySpecs) {
    const cylGeo = new THREE.CylinderGeometry(r.topR, r.botR, r.len, 22, 1, true);
    const mesh = new THREE.Mesh(cylGeo, rayMat);
    mesh.position.set(r.x + 1.05, 4.55, r.z);
    mesh.rotation.z = r.tiltZ;
    mesh.rotation.x = r.tiltX;
    mesh.renderOrder = 15;
    raysGroup.add(mesh);
    rayMeshes.push({ mesh, baseX: r.x + 1.05, tiltZ: r.tiltZ });
  }

  // --- 3. Subtle Night Starfield ---
  const starCount = 160;
  const starPos = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.45;
    const rad = 22 + Math.random() * 14;
    starPos[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * rad;
    starPos[i * 3 + 1] = Math.cos(phi) * rad * 0.72 + 2.0;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
    starSizes[i] = 0.8 + Math.random() * 1.8;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));

  const starUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
  };
  const starMat = new THREE.ShaderMaterial({
    uniforms: starUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSize;
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vTwinkle = 0.55 + 0.45 * sin(uTime * 2.2 + position.x * 3.1 + position.z * 2.7);
        gl_PointSize = aSize * (120.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float glow = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vec3(0.86, 0.93, 1.0), glow * vTwinkle * uOpacity);
      }
    `,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  let weatherSurge = 0.0;

  function triggerCloudSurge() {
    weatherSurge = 1.0;
  }

  function update(time, dt, seasonState) {
    weatherSurge = Math.max(0, weatherSurge - dt * 0.28);

    cloudUniforms.uTime.value = time;
    cloudUniforms.uTopColor.value.copy(seasonState.cloudTop);
    cloudUniforms.uMidColor.value.copy(seasonState.cloudMid);
    cloudUniforms.uUnderColor.value.copy(seasonState.cloudUnder);
    cloudUniforms.uSurge.value = weatherSurge;

    // Gentle buoyant cloud breathing & lateral drift
    cloudGroup.position.x = -0.15 + Math.sin(time * 0.22) * 0.35;
    cloudGroup.position.y = 7.65 + Math.sin(time * 0.45) * 0.12 + weatherSurge * 0.18;

    for (const pm of puffMeshes) {
      pm.mesh.position.y = pm.basePos.y + Math.sin(time * 0.65 + pm.phase) * 0.07;
      pm.mesh.position.x = pm.basePos.x + Math.cos(time * 0.38 + pm.phase) * 0.09;
    }

    // God rays follow subtle cloud drift
    rayUniforms.uTime.value = time;
    rayUniforms.uColor.value.copy(seasonState.rayColor);
    rayUniforms.uOpacity.value = seasonState.rayOpacity;
    rayUniforms.uSurge.value = weatherSurge;

    for (let i = 0; i < rayMeshes.length; i++) {
      const rm = rayMeshes[i];
      rm.mesh.position.x = rm.baseX + Math.sin(time * 0.22) * 0.28;
      rm.mesh.rotation.z = rm.tiltZ + Math.sin(time * 0.3 + i) * 0.015;
    }

    // Starfield emerges gently during night
    const nightVis = THREE.MathUtils.smoothstep(seasonState.dayNight, 0.42, 0.92);
    starUniforms.uTime.value = time;
    starUniforms.uOpacity.value = nightVis * 0.72;
    stars.visible = nightVis > 0.01;
  }

  return {
    group,
    cloudHitBox,
    triggerCloudSurge,
    get weatherSurge() {
      return weatherSurge;
    },
    update,
  };
}
