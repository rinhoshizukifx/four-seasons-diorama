import * as THREE from 'three';
import { getTerrainHeight, WATER_LEVEL, POND_CENTER_X, POND_CENTER_Z } from '../utils/terrainMath.js';

/**
 * Rich close-up macro storytelling props for zooming in and exploring:
 * 1. Interactive Winter Snowman with woven knitted Tartan plaid scarf (+ tassels!), top hat w/ holly,
 *    carrot nose, coal smile/buttons & twig broom
 * 2. Miniature Wooden Rowboat moored to the pond jetty with tiny crossed wooden oars (bobs on waves!)
 * 3. 3 Animated Swimming Koi Fish gliding smoothly beneath the pond surface
 * 4. Woodcutting Tree Stump with concentric growth rings, woodchips & embedded forged steel Axe
 * 5. Fallen Mossy Hollow Log with red-spotted woodland toadstool mushrooms & shelf fungi
 * 6. Rustic Wooden Birdhouse on Post with a perched miniature robin songbird
 */
export function createSeasonalProps(textures) {
  const group = new THREE.Group();
  group.name = 'SeasonalProps';

  const woodMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6f492e'),
    map: textures.woodPlank.map,
    bumpMap: textures.woodPlank.bumpMap,
    bumpScale: 0.03,
    roughness: 0.85,
  });

  const barkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a3122'),
    map: textures.bark.map,
    bumpMap: textures.bark.bumpMap,
    bumpScale: 0.04,
    roughness: 0.94,
  });

  const ringMat = new THREE.MeshStandardMaterial({
    map: textures.treeRing,
    roughness: 0.84,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b8c0c8'),
    roughness: 0.28,
    metalness: 0.88,
  });

  const snowBodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f2f7fc'),
    map: textures.snow.map,
    bumpMap: textures.snow.bumpMap,
    bumpScale: 0.036,
    roughness: 0.72,
    metalness: 0.02,
  });

  // =========================================================================
  // 1. INTERACTIVE WINTER SNOWMAN WITH WOVEN KNITTED PLAID SCARF!
  // =========================================================================
  const snowmanAnchor = new THREE.Group();
  // Placed solidly on the high, dry snowy meadow clearing between the cabin & hero tree (sunk firmly into snow!)
  const smX = -0.55;
  const smZ = -0.82;
  const smY = getTerrainHeight(smX, smZ);
  snowmanAnchor.position.set(smX, smY - 0.055, smZ);
  snowmanAnchor.rotation.y = 0.22;
  group.add(snowmanAnchor);

  const snowmanPivot = new THREE.Group();
  snowmanAnchor.add(snowmanPivot);

  function makeBumpySnowball(r, seed) {
    const geo = new THREE.SphereGeometry(r, 20, 16);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      const n = 1.0 + 0.045 * Math.sin(vx * 16 + seed) * Math.cos(vz * 15 - seed) + 0.03 * Math.cos(vy * 18);
      p.setXYZ(i, vx * n, vy * n * 0.94, vz * n);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Lower, middle & head snowballs
  const smBase = new THREE.Mesh(makeBumpySnowball(0.24, 1.1), snowBodyMat);
  smBase.position.y = 0.20;
  const smMid = new THREE.Mesh(makeBumpySnowball(0.175, 2.7), snowBodyMat);
  smMid.position.y = 0.49;
  const smHead = new THREE.Mesh(makeBumpySnowball(0.125, 4.3), snowBodyMat);
  smHead.position.y = 0.72;
  snowmanPivot.add(smBase, smMid, smHead);

  // --- Knitted Tartan Plaid Scarf with Stitch Bump & Wool Fringe Tassels! ---
  const scarfMat = new THREE.MeshStandardMaterial({
    map: textures.knitScarf.map,
    bumpMap: textures.knitScarf.bumpMap,
    bumpScale: 0.025,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // Snug knitted neck wrap collar
  const scarfNeck = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.034, 12, 24), scarfMat);
  scarfNeck.rotation.x = Math.PI / 2;
  scarfNeck.position.y = 0.615;
  snowmanPivot.add(scarfNeck);

  // Sculpted gently fluttering knitted scarf tail draping down the front-left chest!
  const scarfTailGeo = new THREE.PlaneGeometry(0.085, 0.28, 4, 10);
  scarfTailGeo.translate(0, -0.14, 0);
  const stPos = scarfTailGeo.attributes.position;
  for (let i = 0; i < stPos.count; i++) {
    const vy = Math.max(0, -stPos.getY(i));
    stPos.setZ(i, Math.sin(vy * 11.0) * 0.024 + vy * 0.16);
    stPos.setX(i, stPos.getX(i) + Math.sin(vy * 8.0) * 0.025);
  }
  scarfTailGeo.computeVertexNormals();

  const scarfTailPivot = new THREE.Group();
  scarfTailPivot.position.set(0.085, 0.61, 0.095);
  scarfTailPivot.rotation.y = 0.42;
  const scarfTail = new THREE.Mesh(scarfTailGeo, scarfMat);
  scarfTailPivot.add(scarfTail);

  // Tiny wool yarn tassels hanging from the scarf tail tip!
  const tasselMat = new THREE.MeshStandardMaterial({ color: '#e6cfa3', roughness: 0.95 });
  for (let t = 0; t < 6; t++) {
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.038, 5), tasselMat);
    const tx = -0.034 + (t / 5) * 0.068;
    tassel.position.set(tx + Math.sin(0.28 * 8.0) * 0.025, -0.295, Math.sin(0.28 * 11.0) * 0.024 + 0.28 * 0.16);
    scarfTailPivot.add(tassel);
  }
  snowmanPivot.add(scarfTailPivot);

  // Coal eyes, smiling mouth pebbles & 3 belly buttons
  const coalMat = new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: 0.65 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.015, 0), coalMat);
    eye.position.set(side * 0.044, 0.748, 0.112);
    snowmanPivot.add(eye);
  }
  for (let m = 0; m < 5; m++) {
    const ang = -0.55 + (m / 4) * 1.1;
    const dot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.009, 0), coalMat);
    dot.position.set(Math.sin(ang) * 0.058, 0.692 - Math.cos(ang) * 0.018, 0.114 - Math.abs(ang) * 0.016);
    snowmanPivot.add(dot);
  }
  for (let b = 0; b < 3; b++) {
    const btn = new THREE.Mesh(new THREE.DodecahedronGeometry(0.016, 0), coalMat);
    btn.position.set(0, 0.54 - b * 0.075, 0.168 + (b === 1 ? 0.006 : -0.004));
    snowmanPivot.add(btn);
  }

  // Tapered carrot nose
  const carrotMat = new THREE.MeshStandardMaterial({ color: '#f06e1e', roughness: 0.72 });
  const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.105, 8), carrotMat);
  carrot.rotation.x = Math.PI / 2 + 0.06;
  carrot.position.set(0, 0.722, 0.16);
  snowmanPivot.add(carrot);

  // Jaunty dark felt top hat + crimson band + holly sprig!
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.825, 0);
  hatGroup.rotation.set(-0.08, 0, -0.14);
  const feltMat = new THREE.MeshStandardMaterial({ color: '#202024', roughness: 0.92 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: '#b02424', roughness: 0.75 });
  const hollyLeafMat = new THREE.MeshStandardMaterial({ color: '#22592c', roughness: 0.65 });

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.016, 18), feltMat);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.092, 0.155, 16), feltMat);
  hatCrown.position.y = 0.082;
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.097, 0.095, 0.032, 16), ribbonMat);
  hatBand.position.y = 0.024;
  // Tiny holly berry & leaves on hatband
  const hollyL1 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, 0.008), hollyLeafMat);
  hollyL1.position.set(0.078, 0.032, 0.065);
  hollyL1.rotation.set(0, 0.7, 0.35);
  const hollyBerry = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), ribbonMat);
  hollyBerry.position.set(0.085, 0.032, 0.072);
  hatGroup.add(hatBrim, hatCrown, hatBand, hollyL1, hollyBerry);
  snowmanPivot.add(hatGroup);

  // Twisty twig arms + miniature wooden broom
  const twigL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.28, 6), barkMat);
  twigL.position.set(-0.22, 0.54, 0.02);
  twigL.rotation.z = 0.95;
  const twigR = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.28, 6), barkMat);
  twigR.position.set(0.22, 0.52, 0.03);
  twigR.rotation.z = -1.05;
  snowmanPivot.add(twigL, twigR);

  // Miniature straw broom held in right twig arm
  const broomGroup = new THREE.Group();
  broomGroup.position.set(0.30, 0.44, 0.05);
  broomGroup.rotation.z = -0.18;
  const broomHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.68, 6), woodMat);
  const strawMat = new THREE.MeshStandardMaterial({ color: '#c49d52', roughness: 0.94 });
  const broomBristles = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.17, 10), strawMat);
  broomBristles.position.y = -0.34;
  broomGroup.add(broomHandle, broomBristles);
  snowmanPivot.add(broomGroup);

  snowmanAnchor.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
      c.userData.interactiveType = 'snowman';
    }
  });

  // =========================================================================
  // 2. MINIATURE WOODEN ROWBOAT MOORED TO THE POND JETTY!
  // =========================================================================
  const boatPivot = new THREE.Group();
  boatPivot.position.set(-0.28, WATER_LEVEL + 0.015, 1.88);
  boatPivot.rotation.y = 0.52;
  group.add(boatPivot);

  const boatHullMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#7c4c2c'),
    map: textures.woodPlank.map,
    bumpMap: textures.woodPlank.bumpMap,
    bumpScale: 0.025,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const boatTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b2214'),
    roughness: 0.8,
  });

  // Sculpted curved wooden rowboat hull (open top hollow shell!) + dry wooden floorboards inside
  const hullGeo = new THREE.SphereGeometry(0.36, 20, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52);
  hullGeo.scale(1.25, 0.44, 0.54);
  const hullMesh = new THREE.Mesh(hullGeo, boatHullMat);
  hullMesh.position.y = 0.11;
  boatPivot.add(hullMesh);

  // Dry slatted wooden floorboards inside the hull bottom
  const floorBoard = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.014, 16), woodMat);
  floorBoard.scale.set(2.1, 1, 0.85);
  floorBoard.position.y = 0.035;
  boatPivot.add(floorBoard);

  // Gunwale rim ring
  const rimCurvePts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    rimCurvePts.push(new THREE.Vector3(Math.cos(a) * 0.45, 0.13, Math.sin(a) * 0.195));
  }
  const rimCurve = new THREE.CatmullRomCurve3(rimCurvePts, true);
  const gunwale = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 32, 0.014, 6, true), boatTrimMat);
  boatPivot.add(gunwale);

  // Two wooden seats & tiny crossed oars resting inside
  const seat1 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.015, 0.34), woodMat);
  seat1.position.set(0.06, 0.105, 0);
  const seat2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.28), woodMat);
  seat2.position.set(-0.18, 0.105, 0);
  boatPivot.add(seat1, seat2);

  function makeOar() {
    const og = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.48, 6), woodMat);
    shaft.rotation.z = Math.PI / 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.042), woodMat);
    blade.position.x = 0.26;
    og.add(shaft, blade);
    return og;
  }
  const oar1 = makeOar();
  oar1.position.set(-0.02, 0.125, 0.06);
  oar1.rotation.y = 0.22;
  const oar2 = makeOar();
  oar2.position.set(-0.02, 0.135, -0.05);
  oar2.rotation.y = -0.18;
  boatPivot.add(oar1, oar2);

  // Mooring rope connecting bow to the jetty post
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.44, 0.11, 0),
    new THREE.Vector3(-0.56, 0.05, -0.1),
    new THREE.Vector3(-0.68, 0.08, -0.18),
  ]);
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#b59a72', roughness: 0.95 });
  const mooringRope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 12, 0.006, 5, false), ropeMat);
  boatPivot.add(mooringRope);

  boatPivot.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
      c.userData.interactiveType = 'pond';
    }
  });

  // =========================================================================
  // 3. THREE LIVING S-CURVE ARTICULATED KOI FISH (Multi-segment spine + pectoral fins + surface ripples!)
  // =========================================================================
  const koiGroup = new THREE.Group();
  group.add(koiGroup);

  const koiSpecs = [
    { bodyColor: '#f5561e', accent: '#ffffff', radX: 0.92, radZ: 0.48, spd: 0.42, phase: 0.0, scale: 1.15 },
    { bodyColor: '#f7b928', accent: '#fff6d8', radX: 0.72, radZ: 0.58, spd: -0.35, phase: 2.1, scale: 1.02 },
    { bodyColor: '#ffffff', accent: '#e33b18', radX: 1.12, radZ: 0.40, spd: 0.31, phase: 4.3, scale: 1.08 },
  ];

  const koiActors = [];
  for (const k of koiSpecs) {
    const fg = new THREE.Group();
    const kBodyMat = new THREE.MeshPhysicalMaterial({
      color: k.bodyColor,
      emissive: k.bodyColor,
      emissiveIntensity: 0.22,
      roughness: 0.16,
      clearcoat: 0.9,
    });
    const kAccentMat = new THREE.MeshPhysicalMaterial({
      color: k.accent,
      emissive: k.accent,
      emissiveIntensity: 0.18,
      roughness: 0.18,
      clearcoat: 0.85,
    });
    const finMat = new THREE.MeshStandardMaterial({
      color: k.accent,
      transparent: true,
      opacity: 0.78,
      roughness: 0.3,
      side: THREE.DoubleSide,
    });
    const kEyeMat = new THREE.MeshBasicMaterial({ color: '#09090b' });

    // Segment 1: Sculpted streamlined head & front torso
    const headBody = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), kBodyMat);
    headBody.scale.set(0.74, 0.72, 1.55);
    const dorsalPatch = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), kAccentMat);
    dorsalPatch.scale.set(0.8, 0.7, 1.2);
    dorsalPatch.position.set(0, 0.012, 0.012);
    // Tiny dark glossy fish eyes
    for (const side of [-1, 1]) {
      const fEye = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 6, 6), kEyeMat);
      fEye.position.set(side * 0.019, 0.008, 0.036);
      fg.add(fEye);
    }
    // Delicate dorsal fin ridge
    const dorsalFin = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.022), finMat);
    dorsalFin.rotation.y = Math.PI / 2;
    dorsalFin.position.set(0, 0.028, -0.012);
    fg.add(headBody, dorsalPatch, dorsalFin);

    // Fluttering Left & Right Pectoral Fins!
    const pecL = new THREE.Mesh(new THREE.CircleGeometry(0.026, 8, 0, Math.PI), finMat);
    pecL.rotation.x = -Math.PI / 2;
    pecL.position.set(-0.022, -0.006, 0.012);
    const pecR = pecL.clone();
    pecR.position.x = 0.022;
    pecR.rotation.z = Math.PI;
    fg.add(pecL, pecR);

    // Segment 2: Articulated Mid-Body Pivot (bends into true S-curve!)
    const midPivot = new THREE.Group();
    midPivot.position.set(0, 0, -0.044);
    const midSeg = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.075, 10), kBodyMat);
    midSeg.rotation.x = -Math.PI / 2;
    midSeg.scale.set(0.68, 1, 0.72);
    midSeg.position.z = -0.034;
    midPivot.add(midSeg);
    fg.add(midPivot);

    // Segment 3: Sweeping Translucent Forked Tail Fin Pivot (lags mid-body phase for realistic swimming!)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.068);
    const tailTop = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.034), finMat);
    tailTop.rotation.y = Math.PI / 2;
    tailTop.position.set(0, 0.006, -0.03);
    tailTop.rotation.x = 0.22;
    const tailBot = new THREE.Mesh(new THREE.PlaneGeometry(0.056, 0.028), finMat);
    tailBot.rotation.y = Math.PI / 2;
    tailBot.position.set(0, -0.008, -0.028);
    tailBot.rotation.x = -0.22;
    tailPivot.add(tailTop, tailBot);
    midPivot.add(tailPivot);

    fg.scale.setScalar(k.scale);
    koiGroup.add(fg);
    koiActors.push({
      mesh: fg,
      midPivot,
      tailPivot,
      pecL,
      pecR,
      progress: k.phase,
      rippleCooldown: 2.5 + k.phase,
      dartBoost: 0,
      ...k,
    });
  }

  // =========================================================================
  // 4. WOODCUTTING CHOPPING STUMP WITH EMBEDDED STEEL AXE & GROUND-HUGGING WOODCHIPS!
  // =========================================================================
  const stumpGroup = new THREE.Group();
  const stX = -1.62;
  const stZ = -1.48;
  const stY = getTerrainHeight(stX, stZ);
  stumpGroup.position.set(stX, stY, stZ);
  stumpGroup.rotation.y = 0.6;
  group.add(stumpGroup);

  // Tall stump rooted -0.14 deep below ground so zero downhill gap ever shows!
  const stumpMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.44, 12),
    [barkMat, ringMat, barkMat]
  );
  stumpMesh.position.y = 0.08;
  stumpGroup.add(stumpMesh);

  const axeGroup = new THREE.Group();
  axeGroup.position.set(0.02, 0.295, 0.0);
  axeGroup.rotation.z = -0.48;
  axeGroup.rotation.y = 0.3;
  const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.022), steelMat);
  axeHead.position.set(0.02, 0.04, 0);
  const axeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.36, 7), woodMat);
  axeHandle.position.set(0.01, 0.18, 0);
  axeGroup.add(axeHead, axeHandle);
  stumpGroup.add(axeGroup);

  // Scattered woodchips each individually placed at exact world getTerrainHeight!
  const chipMat = new THREE.MeshStandardMaterial({ color: '#d4b183', roughness: 0.9 });
  for (let c = 0; c < 10; c++) {
    const a = (c / 10) * Math.PI * 2 + 0.3;
    const rad = 0.24 + (c % 3) * 0.07;
    const wx = stX + Math.cos(a) * rad;
    const wz = stZ + Math.sin(a) * rad;
    const wy = getTerrainHeight(wx, wz);
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.022), chipMat);
    chip.position.set(wx, wy + 0.004, wz);
    chip.rotation.y = a * 2.1;
    chip.castShadow = true;
    chip.receiveShadow = true;
    group.add(chip);
  }

  stumpGroup.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  // =========================================================================
  // 5. FALLEN MOSSY HOLLOW LOG ALIGNED TO EXACT HILLSIDE SLOPE + TOADSTOOLS!
  // =========================================================================
  const logGroup = new THREE.Group();
  const lgX = 2.65;
  const lgZ = 1.48;
  const logYaw = -0.58;
  // Sample terrain elevation at BOTH ends of the 1.15-long log so it lies naturally flush on the slope!
  const halfLen = 0.55;
  const yEndA = getTerrainHeight(lgX - Math.cos(logYaw) * halfLen, lgZ + Math.sin(logYaw) * halfLen);
  const yEndB = getTerrainHeight(lgX + Math.cos(logYaw) * halfLen, lgZ - Math.sin(logYaw) * halfLen);
  const logMidY = Math.min(getTerrainHeight(lgX, lgZ), (yEndA + yEndB) * 0.5) + 0.085;
  const logSlopeZ = Math.atan2(yEndB - yEndA, halfLen * 2);

  logGroup.position.set(lgX, logMidY, lgZ);
  logGroup.rotation.set(0, logYaw, logSlopeZ);
  group.add(logGroup);

  const fallenLog = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.155, 1.15, 12),
    [barkMat, ringMat, ringMat]
  );
  fallenLog.rotation.z = Math.PI / 2;
  logGroup.add(fallenLog);

  const mossMat = new THREE.MeshStandardMaterial({ color: '#426b2a', roughness: 0.96 });
  const mossPatch = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), mossMat);
  mossPatch.scale.set(2.8, 0.24, 0.72);
  mossPatch.position.set(-0.08, 0.125, 0.0);
  logGroup.add(mossPatch);

  const stemMat = new THREE.MeshStandardMaterial({ color: '#f0e6d2', roughness: 0.75 });
  const capRedMat = new THREE.MeshStandardMaterial({ color: '#c42b23', roughness: 0.55 });
  const capWarmMat = new THREE.MeshStandardMaterial({ color: '#d48435', roughness: 0.62 });
  const spotMat = new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.6 });

  const mushroomContainer = new THREE.Group();
  logGroup.add(mushroomContainer);

  // Mushrooms on top of the log itself
  const logMushSpecs = [
    { x: -0.22, y: 0.12, z: 0.02, s: 1.05, red: true },
    { x: -0.14, y: 0.12, z: 0.07, s: 0.72, red: true },
    { x: -0.28, y: 0.11, z: -0.04, s: 0.58, red: true },
    { x: 0.24, y: 0.11, z: -0.02, s: 0.82, red: false },
    { x: 0.30, y: 0.10, z: 0.05, s: 0.55, red: false },
  ];

  function buildMushroom(s, isRed) {
    const mg = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.095, 7), stemMat);
    stem.position.y = 0.032;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      isRed ? capRedMat : capWarmMat
    );
    cap.position.y = 0.072;
    mg.add(stem, cap);
    if (isRed) {
      for (let sp = 0; sp < 5; sp++) {
        const a = (sp / 5) * Math.PI * 2;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 6, 5), spotMat);
        dot.position.set(Math.cos(a) * 0.024, 0.095 + (sp % 2) * 0.008, Math.sin(a) * 0.024);
        mg.add(dot);
      }
    }
    mg.scale.setScalar(s);
    return mg;
  }

  for (const ms of logMushSpecs) {
    const mg = buildMushroom(ms.s, ms.red);
    mg.position.set(ms.x, ms.y, ms.z);
    mushroomContainer.add(mg);
  }

  // Ground mushrooms planted individually at exact world getTerrainHeight!
  const groundMushContainer = new THREE.Group();
  group.add(groundMushContainer);
  const groundMushSpots = [
    { x: 2.38, z: 1.88, s: 0.95, red: true },
    { x: 2.48, z: 1.96, s: 0.65, red: true },
    { x: 3.05, z: 1.48, s: 0.80, red: false },
  ];
  for (const gm of groundMushSpots) {
    const mg = buildMushroom(gm.s, gm.red);
    mg.position.set(gm.x, getTerrainHeight(gm.x, gm.z) - 0.012, gm.z);
    groundMushContainer.add(mg);
  }
  groundMushContainer.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  logGroup.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  // =========================================================================
  // 6. RUSTIC WOODEN BIRDHOUSE ON POST WITH ANATOMICAL FEATHERED FLAPPING ROBIN!
  // =========================================================================
  const birdGroup = new THREE.Group();
  const bhX = -2.28;
  const bhZ = 1.62;
  birdGroup.position.set(bhX, getTerrainHeight(bhX, bhZ) - 0.02, bhZ);
  birdGroup.rotation.y = 0.72;
  group.add(birdGroup);

  // Birdhouse post extends -0.22 deep underground so it is firmly rooted in the earth!
  const bhPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.034, 0.98, 8), barkMat);
  bhPost.position.y = 0.27;
  const bhBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.19, 0.16), woodMat);
  bhBox.position.y = 0.84;
  const bhRoofL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.21), barkMat);
  bhRoofL.position.set(-0.055, 0.96, 0);
  bhRoofL.rotation.z = 0.65;
  const bhRoofR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.21), barkMat);
  bhRoofR.position.set(0.055, 0.96, 0);
  bhRoofR.rotation.z = -0.65;
  const bhHole = new THREE.Mesh(new THREE.CircleGeometry(0.032, 12), coalMat);
  bhHole.position.set(0, 0.86, 0.082);
  const bhPerch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), woodMat);
  bhPerch.rotation.x = Math.PI / 2;
  bhPerch.position.set(0, 0.80, 0.11);
  birdGroup.add(bhPost, bhBox, bhRoofL, bhRoofR, bhHole, bhPerch);

  // --- Lifelike Sculpted European Robin Songbird (Layered Feathers, Eyes w/ Catchlights, Flapping Wings!) ---
  const robinAnchor = new THREE.Group();
  robinAnchor.position.set(0.0, 1.01, 0.02);
  birdGroup.add(robinAnchor);

  const robinBodyGroup = new THREE.Group();
  robinAnchor.add(robinBodyGroup);

  const featherDorsalMat = new THREE.MeshStandardMaterial({
    map: textures.birdFeather.map,
    bumpMap: textures.birdFeather.bumpMap,
    bumpScale: 0.022,
    roughness: 0.78,
  });
  const featherBreastMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e2642a'),
    map: textures.birdFeather.map,
    bumpMap: textures.birdFeather.bumpMap,
    bumpScale: 0.018,
    roughness: 0.82,
  });
  const featherBellyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#efe7d8'),
    roughness: 0.85,
  });
  const featherWingDarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b2f24'),
    map: textures.birdFeather.map,
    bumpMap: textures.birdFeather.bumpMap,
    bumpScale: 0.026,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const birdEyeMat = new THREE.MeshPhysicalMaterial({
    color: '#08080a',
    roughness: 0.04,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const eyeHighlightMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#2b241d', roughness: 0.35, metalness: 0.15 });
  const legMat = new THREE.MeshStandardMaterial({ color: '#5c4636', roughness: 0.8 });

  // Sculpted plump anatomical torso (rounded chest + tapered back & rump!)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), featherDorsalMat);
  torso.scale.set(0.92, 0.94, 1.48);
  torso.position.set(0, 0.042, 0);
  robinBodyGroup.add(torso);

  // Soft russet-orange robin chest plumage & cream lower belly
  const chestPlume = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), featherBreastMat);
  chestPlume.scale.set(0.96, 0.96, 1.05);
  chestPlume.position.set(0, 0.044, 0.028);
  const bellyPlume = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), featherBellyMat);
  bellyPlume.scale.set(0.9, 0.72, 1.15);
  bellyPlume.position.set(0, 0.022, 0.005);
  robinBodyGroup.add(chestPlume, bellyPlume);

  // Articulated Head Pivot (turns & tilts curiously!)
  const robinHeadPivot = new THREE.Group();
  robinHeadPivot.position.set(0, 0.072, 0.042);
  robinBodyGroup.add(robinHeadPivot);

  const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.030, 14, 12), featherDorsalMat);
  rHead.scale.set(0.96, 0.95, 1.08);
  const rFaceBreast = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), featherBreastMat);
  rFaceBreast.position.set(0, -0.006, 0.014);
  robinHeadPivot.add(rHead, rFaceBreast);

  // Two glossy black eyes with pale feather eye-rings & bright specular catchlights!
  for (const side of [-1, 1]) {
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.0072, 0.0016, 6, 12), featherBellyMat);
    eyeRing.position.set(side * 0.024, 0.006, 0.016);
    eyeRing.rotation.y = side * 1.15;
    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 10, 8), birdEyeMat);
    eyeBall.position.set(side * 0.0245, 0.006, 0.0165);
    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.0018, 6, 6), eyeHighlightMat);
    catchlight.position.set(side * 0.0295, 0.0085, 0.019);
    robinHeadPivot.add(eyeRing, eyeBall, catchlight);
  }

  // Sculpted upper & lower beak mandibles
  const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.0075, 0.032, 6), beakMat);
  upperBeak.rotation.x = Math.PI / 2 + 0.08;
  upperBeak.scale.set(0.85, 1, 0.72);
  upperBeak.position.set(0, 0.001, 0.042);
  const lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.024, 6), beakMat);
  lowerBeak.rotation.x = Math.PI / 2 - 0.04;
  lowerBeak.scale.set(0.8, 1, 0.65);
  lowerBeak.position.set(0, -0.005, 0.038);
  robinHeadPivot.add(upperBeak, lowerBeak);

  // Two Articulated Multi-Feather Flapping Wings (Left & Right Pivots!)
  function buildFeatheredWing(side) {
    const wp = new THREE.Group();
    wp.position.set(side * 0.036, 0.052, 0.012);

    // Sculpted upper wing shoulder covert
    const covert = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), featherDorsalMat);
    covert.scale.set(0.32, 0.78, 1.55);
    covert.position.set(side * 0.004, -0.004, -0.022);
    wp.add(covert);

    // 5 fanned layered primary flight feathers extending smoothly backward & outward!
    for (let f = 0; f < 5; f++) {
      const t = f / 4;
      const fLen = 0.072 - t * 0.018;
      const fW = 0.018 - t * 0.003;
      const fGeo = new THREE.PlaneGeometry(fW, fLen);
      fGeo.rotateX(Math.PI / 2);
      const feather = new THREE.Mesh(fGeo, featherWingDarkMat);
      feather.position.set(side * (0.007 + t * 0.006), -0.002 - t * 0.006, -0.038 - t * 0.014);
      feather.rotation.set(-0.08 - t * 0.06, side * (0.14 + t * 0.14), side * 0.25);
      wp.add(feather);
    }
    return wp;
  }

  const wingLeftPivot = buildFeatheredWing(-1);
  const wingRightPivot = buildFeatheredWing(1);
  robinBodyGroup.add(wingLeftPivot, wingRightPivot);

  // Articulated Fanned 5-Feather Tail Pivot!
  const robinTailPivot = new THREE.Group();
  robinTailPivot.position.set(0, 0.038, -0.056);
  robinBodyGroup.add(robinTailPivot);
  for (let tf = -2; tf <= 2; tf++) {
    const tailFeather = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.003, 0.068), featherWingDarkMat);
    tailFeather.position.set(tf * 0.006, 0.005, -0.032);
    tailFeather.rotation.set(0.24, tf * -0.14, 0);
    robinTailPivot.add(tailFeather);
  }

  // Slender dark bird legs & clawed toes gripping birdhouse roof!
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0024, 0.034, 5), legMat);
    leg.position.set(side * 0.015, 0.008, 0.005);
    leg.rotation.x = -0.18;
    robinAnchor.add(leg);
    for (const toeAng of [-0.45, 0, 0.45]) {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0012, 0.018, 4), legMat);
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = toeAng;
      toe.position.set(side * 0.015 + Math.sin(toeAng) * 0.007, -0.007, 0.014);
      robinAnchor.add(toe);
    }
  }

  birdGroup.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
      c.userData.interactiveType = 'bird';
    }
  });

  // Interactive snowman & robin animation states
  let smBounceAngle = 0;
  let smBounceVel = 0;
  let birdExcitedTimer = 0;

  function triggerSnowmanBounce() {
    smBounceVel = 2.6;
  }

  function triggerBirdFlutter() {
    birdExcitedTimer = 1.65;
  }

  function startleKoi() {
    for (const k of koiActors) {
      k.dartBoost = 2.4;
    }
  }

  function update(time, dt, seasonState, externalWind = 0, onKoiRipple = null) {
    const snow = seasonState.snowFactor;
    const ice = seasonState.iceFactor;

    // --- 1. Snowman smooth Winter appearance, scarf flutter & cheerful tap bounce ---
    const smScale = THREE.MathUtils.smoothstep(snow, 0.22, 0.82);
    snowmanAnchor.visible = smScale > 0.02;
    if (snowmanAnchor.visible) {
      const k = 38.0;
      const damp = 5.5;
      smBounceVel += (-k * smBounceAngle - damp * smBounceVel) * dt;
      smBounceAngle += smBounceVel * dt;

      snowmanAnchor.scale.setScalar(smScale);
      snowmanPivot.rotation.z = smBounceAngle * 0.14;
      snowmanPivot.scale.y = 1.0 + Math.abs(smBounceAngle) * 0.08;

      scarfTailPivot.rotation.x = -0.08 - (0.08 + externalWind * 0.22) * (0.5 + 0.5 * Math.sin(time * 2.6));
      scarfTailPivot.rotation.z = Math.sin(time * 2.1) * (0.06 + externalWind * 0.18);
    }

    // --- 2. Rowboat buoyant floating on liquid pond (dry interior!), frozen still in Winter ---
    const liquid = 1 - ice;
    boatPivot.position.y = WATER_LEVEL + 0.032 + Math.sin(time * 1.65) * 0.012 * liquid;
    boatPivot.rotation.z = Math.sin(time * 1.35 + 0.8) * 0.042 * liquid;
    boatPivot.rotation.x = Math.cos(time * 1.1) * 0.028 * liquid;

    // --- 3. Living S-Curve Koi Fish with Burst-Glide Rhythm, Fin Flutter & Surface Kiss Ripples! ---
    koiGroup.visible = ice < 0.72;
    if (koiGroup.visible) {
      for (const k of koiActors) {
        k.dartBoost = Math.max(0, k.dartBoost - dt * 1.3);
        // Natural burst-and-glide speed rhythm (quick swim stroke -> graceful glide!)
        const burst = 0.65 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(time * 1.15 + k.phase * 2.0), 2.0) + k.dartBoost;
        k.progress += dt * k.spd * burst;

        const ang = k.progress;
        const nextAng = ang + Math.sign(k.spd) * 0.05;
        const x = POND_CENTER_X + 0.22 + Math.cos(ang) * k.radX;
        const z = POND_CENTER_Z - 0.05 + Math.sin(ang * 2.0) * k.radZ * 0.55;
        const nx = POND_CENTER_X + 0.22 + Math.cos(nextAng) * k.radX;
        const nz = POND_CENTER_Z - 0.05 + Math.sin(nextAng * 2.0) * k.radZ * 0.55;

        // Gentle diving & periodic surfacing near upper water layer so Koi shine vividly over the deep abyss!
        const surfaceCycle = Math.sin(time * 0.75 + k.phase * 1.7);
        const depth = WATER_LEVEL - 0.052 + Math.max(0, surfaceCycle) * 0.036;

        k.rippleCooldown -= dt;
        if (surfaceCycle > 0.92 && k.rippleCooldown <= 0 && onKoiRipple) {
          k.rippleCooldown = 5.5 + Math.random() * 4.0;
          onKoiRipple(x, z, 0.52);
        }

        k.mesh.position.set(x, depth, z);
        k.mesh.rotation.y = Math.atan2(nx - x, nz - z);
        k.mesh.rotation.x = -Math.cos(time * 0.75 + k.phase * 1.7) * 0.08;

        // True S-curve sinusoidal spine undulation (head yaw -> mid-body lag -> sweeping tail!)
        const swimFreq = 8.5 + burst * 5.2;
        const spineWave = time * swimFreq + k.phase * 3.0;
        const amp = 0.22 + Math.min(0.28, burst * 0.14);
        k.midPivot.rotation.y = Math.sin(spineWave) * amp;
        k.tailPivot.rotation.y = Math.sin(spineWave - 1.15) * (amp * 1.65);

        // Graceful pectoral side-fin feathering!
        const finWave = Math.sin(time * 6.5 + k.phase) * 0.35;
        k.pecL.rotation.y = finWave;
        k.pecR.rotation.y = -finWave;
      }
    }

    // --- 4. Woodland moss & toadstools respond to snow ---
    mossMat.color.copy(seasonState.terrainHigh).lerp(new THREE.Color('#dceaf7'), snow * 0.85);
    const mushScale = Math.max(0.01, 1.0 - snow * 0.88);
    mushroomContainer.scale.setScalar(mushScale);
    mushroomContainer.visible = mushScale > 0.05;
    groundMushContainer.scale.setScalar(mushScale);
    groundMushContainer.visible = mushScale > 0.05;

    // --- 5. Living Feathered Robin Animation (Periodic Wing Flaps, Breathing, Curious Head Tilts & Tail Flick!) ---
    birdExcitedTimer = Math.max(0, birdExcitedTimer - dt);
    // Natural periodic 1.1s wing-flutter burst every ~4.5 seconds (or immediately when tapped!)
    const cycleMod = time % 4.6;
    const autoFlapEnv = cycleMod < 1.05 ? Math.sin((cycleMod / 1.05) * Math.PI) : 0.0;
    const flapEnv = Math.max(autoFlapEnv, Math.min(1, birdExcitedTimer));

    // Rapid lively wing flapping + tiny playful hop lift during flap burst!
    const flapWave = Math.sin(time * 26.0) * 0.5 + 0.5;
    const wingLift = flapEnv * (0.35 + flapWave * 0.92);
    const wingSpread = flapEnv * 0.42;

    wingLeftPivot.rotation.z = -wingLift;
    wingLeftPivot.rotation.y = -wingSpread;
    wingRightPivot.rotation.z = wingLift;
    wingRightPivot.rotation.y = wingSpread;

    // Gentle living chest breathing + playful flutter hop
    const breath = 1.0 + Math.sin(time * 4.2) * 0.025;
    robinBodyGroup.scale.set(breath, 1.0 + Math.sin(time * 4.2) * 0.018, 1);
    robinBodyGroup.position.y = flapEnv * Math.abs(Math.sin(time * 13.0)) * 0.045;

    // Curious bird head looking left/right & cocking playfully
    robinHeadPivot.rotation.y = Math.sin(time * 1.15) * 0.52 + Math.sin(time * 3.1) * 0.14;
    robinHeadPivot.rotation.z = Math.sin(time * 1.7 + 0.6) * 0.18;
    robinHeadPivot.rotation.x = Math.sin(time * 2.2) * 0.12 - flapEnv * 0.18;

    // Expressive tail flicks
    robinTailPivot.rotation.x = Math.sin(time * 3.8) * 0.12 + flapEnv * Math.sin(time * 22.0) * 0.25;
  }

  return {
    group,
    snowmanAnchor,
    birdGroup,
    triggerSnowmanBounce,
    triggerBirdFlutter,
    startleKoi,
    update,
  };
}
