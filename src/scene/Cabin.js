import * as THREE from 'three';
import { CABIN_POS, getTerrainHeight } from '../utils/terrainMath.js';

/**
 * Photorealistic Museum-Grade Miniature Cabin:
 * - 1024px weathered timber clapboard walls (wood knots, nails, deep bump) & mossy cedar shingles
 * - Real peek-inside 3D room lit from PHYSICAL light sources:
 *     1) Hanging wrought-iron 4-globe Ceiling Chandelier (吊燈) directly over the dining table!
 *     2) Cast-iron Hearth Stove (爐灶) with glowing embers, dancing flames, stovepipe & simmering brass kettle!
 *     3) Glowing brass oil lamp on the wood-grain dining table!
 * - Hand-painted cobalt & gold floral Porcelain Teapot (with spout, handle & gentle rising steam!)
 *   + 2 handled Teacups on saucers over a woven cream table runner!
 * - Rich Honey-Oak Wood-Grain + Bump Furniture (table, slatted armchair w/ armrests, bookshelf, porch bench)
 * - Lathe-curved Bulging Oak Stave Barrel with deep stave seams, brass spigot & 3 riveted iron hoops!
 * - Split Firewood Logs (bark + split grain + concentric tree rings) sheltered in a timber woodshed rack!
 * - Flush Winter Snow Blanket (granular snow texture + bump), icicles, chimney & window-sill snow!
 */
export function createCabin(textures) {
  const group = new THREE.Group();
  group.name = 'InteractiveCabin';

  const baseY = getTerrainHeight(CABIN_POS.x, CABIN_POS.z);
  group.position.set(CABIN_POS.x, baseY, CABIN_POS.z);
  group.rotation.y = CABIN_POS.rotY;

  // --- Photorealistic PBR Materials ---
  const wallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9c7554'),
    map: textures.woodPlank.map,
    bumpMap: textures.woodPlank.bumpMap,
    bumpScale: 0.055,
    roughness: 0.85,
    metalness: 0.03,
  });

  const innerWallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dfc094'),
    map: textures.woodPlank.map,
    bumpMap: textures.woodPlank.bumpMap,
    bumpScale: 0.025,
    emissive: new THREE.Color('#ff9d42'),
    emissiveIntensity: 0.24,
    roughness: 0.86,
  });

  const innerFloorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#704c2e'),
    map: textures.walnut.map,
    bumpMap: textures.walnut.bumpMap,
    bumpScale: 0.025,
    roughness: 0.72,
  });

  const rugMat = new THREE.MeshStandardMaterial({
    map: textures.cabinRug,
    roughness: 0.94,
  });

  const timberMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2c1b12'),
    map: textures.walnut.map,
    bumpMap: textures.walnut.bumpMap,
    bumpScale: 0.03,
    roughness: 0.8,
    metalness: 0.06,
  });

  // Dedicated high-res Honey-Oak grain + bump for interior furniture (table, chair, shelf, bench!)
  const furnitureWoodMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b88352'),
    map: textures.furnitureWood.map,
    bumpMap: textures.furnitureWood.bumpMap,
    bumpScale: 0.035,
    roughness: 0.56,
    metalness: 0.04,
  });

  const barrelWoodMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#a67852'),
    map: textures.barrelStave.map,
    bumpMap: textures.barrelStave.bumpMap,
    bumpScale: 0.065,
    roughness: 0.82,
    metalness: 0.03,
  });

  const firewoodBarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#5a3d2a'),
    map: textures.bark.map,
    bumpMap: textures.bark.bumpMap,
    bumpScale: 0.06,
    roughness: 0.94,
  });

  const splitWoodMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d4ac7d'),
    map: textures.furnitureWood.map,
    bumpMap: textures.furnitureWood.bumpMap,
    bumpScale: 0.04,
    roughness: 0.88,
  });

  const logEndMat = new THREE.MeshStandardMaterial({
    map: textures.treeRing,
    roughness: 0.86,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#222429'),
    roughness: 0.38,
    metalness: 0.86,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e0b152'),
    roughness: 0.24,
    metalness: 0.9,
  });

  // Glazed Hand-Painted Cobalt & Gold Floral Porcelain Material!
  const porcelainMat = new THREE.MeshPhysicalMaterial({
    map: textures.porcelain,
    roughness: 0.14,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const porcelainPlainMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f7f0e2'),
    roughness: 0.14,
    clearcoat: 0.8,
  });

  const teaLiquidMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6b3312'),
    roughness: 0.12,
    metalness: 0.05,
  });

  const runnerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#efe4cf'),
    roughness: 0.94,
  });

  const curtainMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#a6372e'),
    roughness: 0.92,
    side: THREE.DoubleSide,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#746e68'),
    map: textures.rock.map,
    bumpMap: textures.rock.bumpMap,
    bumpScale: 0.05,
    roughness: 0.9,
    metalness: 0.04,
  });

  const brickMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9c543e'),
    map: textures.brick.map,
    bumpMap: textures.brick.bumpMap,
    bumpScale: 0.055,
    roughness: 0.88,
    metalness: 0.04,
  });

  const roofMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#66605b'),
    map: textures.shingle.map,
    bumpMap: textures.shingle.bumpMap,
    bumpScale: 0.065,
    roughness: 0.84,
    metalness: 0.06,
  });

  const snowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#edf4fb'),
    map: textures.snow.map,
    bumpMap: textures.snow.bumpMap,
    bumpScale: 0.036,
    roughness: 0.72,
    metalness: 0.02,
    transparent: true,
    opacity: 0.0,
  });

  const icicleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d4ecff'),
    emissive: new THREE.Color('#3a5c7a'),
    emissiveIntensity: 0.25,
    roughness: 0.1,
    metalness: 0.18,
    transparent: true,
    opacity: 0.0,
  });

  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fff4dc'),
    emissive: new THREE.Color('#ff9838'),
    emissiveIntensity: 0.3,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });

  const warmPaneMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffe0a3'),
    emissive: new THREE.Color('#ff8f28'),
    emissiveIntensity: 1.85,
    roughness: 0.18,
  });

  const chandelierBulbMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff5d6'),
    emissive: new THREE.Color('#ffbe5c'),
    emissiveIntensity: 3.4,
    roughness: 0.15,
  });

  const emberMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff5a14'),
    emissive: new THREE.Color('#ff4808'),
    emissiveIntensity: 3.6,
    roughness: 0.5,
  });

  const flameMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffcc55'),
    transparent: true,
    opacity: 0.92,
  });

  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffebbc'),
    emissive: new THREE.Color('#ffa838'),
    emissiveIntensity: 2.5,
    roughness: 0.12,
  });

  const markInteractive = (obj) => {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData.interactiveType = 'cabin';
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  };

  // --- Dimensions ---
  const cabinW = 1.64;
  const cabinD = 1.74;
  const wallH = 1.06;
  const floorY = 0.21;
  const wt = 0.075;

  // Helper: convert cabin-local (lx, lz) into exact world (wx, wz) so exterior props plant directly onto real terrain!
  const cosR = Math.cos(CABIN_POS.rotY);
  const sinR = Math.sin(CABIN_POS.rotY);
  const localGroundY = (lx, lz) => {
    const wx = CABIN_POS.x + lx * cosR + lz * sinR;
    const wz = CABIN_POS.z - lx * sinR + lz * cosR;
    return getTerrainHeight(wx, wz) - baseY;
  };

  // --- Stone Foundation (deep skirt extending -0.45 into hillside so NO downhill gap ever opens!) & Porch Deck ---
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(cabinW + 0.16, 0.66, cabinD + 0.46), stoneMat);
  foundation.position.set(0, -0.13, 0.14);
  group.add(foundation);

  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(cabinW + 0.1, 0.08, 0.5), timberMat);
  porchDeck.position.set(0, floorY, cabinD / 2 + 0.19);
  group.add(porchDeck);

  // Solid architectural porch stairs: each step has a full solid block/riser reaching deep into the hillside!
  const stairW = 0.68;
  const stairX = 0.24;
  for (let i = 0; i < 3; i++) {
    const stepTopY = 0.18 - i * 0.068;
    const stepZ = cabinD / 2 + 0.46 + i * 0.135;
    const groundHere = Math.min(localGroundY(stairX - 0.3, stepZ), localGroundY(stairX + 0.3, stepZ));
    const stepBottomY = Math.min(groundHere - 0.12, stepTopY - 0.14);
    const blockH = Math.max(0.08, stepTopY - stepBottomY);

    // Solid stone/timber riser block grounded deep into the earth
    const riser = new THREE.Mesh(new THREE.BoxGeometry(stairW - 0.04, blockH - 0.032, 0.135), stoneMat);
    riser.position.set(stairX, stepBottomY + (blockH - 0.032) / 2, stepZ);
    // Wooden overhanging stair tread plank on top
    const tread = new THREE.Mesh(new THREE.BoxGeometry(stairW, 0.038, 0.15), timberMat);
    tread.position.set(stairX, stepTopY - 0.019, stepZ + 0.008);
    group.add(riser, tread);
  }

  // =========================================================================
  // HOLLOW 3D CABIN SHELL WITH REAL WINDOW OPENINGS
  // =========================================================================
  function buildWallWithWindow(wallLen, height, thick, winCenterX, winCenterY, winW, winH) {
    const wg = new THREE.Group();
    const halfL = wallLen / 2;
    const wLeft = winCenterX - winW / 2;
    const wRight = winCenterX + winW / 2;
    const wBot = winCenterY - winH / 2;
    const wTop = winCenterY + winH / 2;

    const addSeg = (x0, x1, y0, y1) => {
      const sw = x1 - x0;
      const sh = y1 - y0;
      if (sw <= 0.005 || sh <= 0.005) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, thick), wallMat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
      wg.add(m);
    };

    addSeg(-halfL, wLeft, 0, height);
    addSeg(wRight, halfL, 0, height);
    addSeg(wLeft, wRight, 0, wBot);
    addSeg(wLeft, wRight, wTop, height);
    return wg;
  }

  const frontWall = buildWallWithWindow(cabinW, wallH, wt, -0.34, 0.53, 0.58, 0.45);
  frontWall.position.set(0, floorY, cabinD / 2 - wt / 2);
  group.add(frontWall);

  const rightWall = buildWallWithWindow(cabinD, wallH, wt, 0.06, 0.53, 0.52, 0.41);
  rightWall.rotation.y = Math.PI / 2;
  rightWall.position.set(cabinW / 2 - wt / 2, floorY, 0);
  group.add(rightWall);

  const leftWall = buildWallWithWindow(cabinD, wallH, wt, 0.05, 0.53, 0.42, 0.36);
  leftWall.rotation.y = -Math.PI / 2;
  leftWall.position.set(-cabinW / 2 + wt / 2, floorY, 0);
  group.add(leftWall);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(cabinW, wallH, wt), wallMat);
  backWall.position.set(0, floorY + wallH / 2, -cabinD / 2 + wt / 2);
  group.add(backWall);

  // Exposed wooden ceiling beams inside the room!
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(cabinW - 0.04, 0.04, cabinD - 0.04), innerWallMat);
  ceiling.position.set(0, floorY + wallH - 0.02, 0);
  group.add(ceiling);

  // =========================================================================
  // COZY 3D MINIATURE INTERIOR ROOM (Chandelier + Stove + Porcelain Tea Set!)
  // =========================================================================
  const interior = new THREE.Group();
  interior.position.set(0, floorY + 0.015, 0);
  group.add(interior);

  // Exposed interior ceiling rafters
  for (const bz of [-0.45, 0.0, 0.45]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(cabinW - 0.14, 0.045, 0.055), timberMat);
    beam.position.set(0, wallH - 0.055, bz);
    interior.add(beam);
  }

  const inFloor = new THREE.Mesh(new THREE.PlaneGeometry(cabinW - 0.14, cabinD - 0.14), innerFloorMat);
  inFloor.rotation.x = -Math.PI / 2;
  interior.add(inFloor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.74), rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.04, 0.008, 0.16);
  interior.add(rug);

  const inBack = new THREE.Mesh(new THREE.PlaneGeometry(cabinW - 0.15, wallH - 0.04), innerWallMat);
  inBack.position.set(0, wallH / 2, -cabinD / 2 + wt + 0.008);
  interior.add(inBack);

  const inLeftBack = new THREE.Mesh(new THREE.PlaneGeometry(0.62, wallH - 0.04), innerWallMat);
  inLeftBack.rotation.y = Math.PI / 2;
  inLeftBack.position.set(-cabinW / 2 + wt + 0.008, wallH / 2, -0.45);
  interior.add(inLeftBack);

  // --- 1. HANGING WROUGHT-IRON 4-GLOBE CEILING CHANDELIER (吊燈!) ---
  const chandelierGroup = new THREE.Group();
  // Positioned right above the dining table & visible directly through the front & side windows!
  chandelierGroup.position.set(-0.14, wallH - 0.05, 0.24);
  interior.add(chandelierGroup);

  // Ceiling medallion & wrought-iron hanging chain rod
  const canopyMount = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.025, 0.028, 10), ironMat);
  const chainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), ironMat);
  chainRod.position.y = -0.11;
  // Forged iron chandelier ring wheel
  const chandRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.011, 8, 20), ironMat);
  chandRing.rotation.x = Math.PI / 2;
  chandRing.position.y = -0.22;
  // Brass finial ornament at center
  const chandFinial = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), brassMat);
  chandFinial.position.y = -0.22;
  chandelierGroup.add(canopyMount, chainRod, chandRing, chandFinial);

  // 4 forged iron arms + brass candle cups + glowing frosted-glass lamp globes!
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.01), ironMat);
    arm.position.y = -0.22;
    arm.rotation.y = a;
    chandelierGroup.add(arm);

    const gx = Math.cos(a) * 0.115;
    const gz = Math.sin(a) * 0.115;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.018, 8), brassMat);
    cup.position.set(gx, -0.205, gz);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), chandelierBulbMat);
    globe.scale.set(0.9, 1.18, 0.9);
    globe.position.set(gx, -0.175, gz);
    chandelierGroup.add(cup, globe);
  }

  // --- 2. CAST-IRON HEARTH STOVE / FIREPLACE (爐灶 / 壁爐) ---
  const stoveGroup = new THREE.Group();
  stoveGroup.position.set(-0.46, 0, -0.26);
  interior.add(stoveGroup);

  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.44), stoneMat);
  hearthBase.position.y = 0.025;
  const brickBack = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.98, 0.42), brickMat);
  brickBack.position.set(-0.16, 0.5, 0);
  const stoveBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.30), ironMat);
  stoveBody.position.set(0.02, 0.24, 0);
  const stoveTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.34), ironMat);
  stoveTop.position.set(0.02, 0.42, 0);
  const stovePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.62, 10), ironMat);
  stovePipe.position.set(0.0, 0.72, -0.02);
  stoveGroup.add(hearthBase, brickBack, stoveBody, stoveTop, stovePipe);

  const emberBed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.18), emberMat);
  emberBed.position.set(0.11, 0.21, 0.02);
  const flame1 = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 6), flameMat);
  flame1.position.set(0.13, 0.25, 0.0);
  const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.10, 6), flameMat);
  flame2.position.set(0.14, 0.24, 0.05);
  stoveGroup.add(emberBed, flame1, flame2);

  // Simmering brass kettle on stove top
  const kettleBody = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), brassMat);
  kettleBody.scale.set(1, 0.78, 1);
  kettleBody.position.set(0.05, 0.47, 0.06);
  const kettleLid = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), ironMat);
  kettleLid.position.set(0.05, 0.515, 0.06);
  const kettleHandle = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.006, 6, 12, Math.PI), ironMat);
  kettleHandle.position.set(0.05, 0.49, 0.06);
  stoveGroup.add(kettleBody, kettleLid, kettleHandle);

  // --- 3. HONEY-OAK WOOD-GRAIN DINING TABLE + PAINTED PORCELAIN TEA SET! ---
  const tableGroup = new THREE.Group();
  tableGroup.position.set(-0.20, 0, 0.34);
  interior.add(tableGroup);

  // Beveled wood-grain tabletop + apron + 4 turned oak legs!
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.032, 0.32), furnitureWoodMat);
  tTop.position.y = 0.275;
  const tApron = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.24), furnitureWoodMat);
  tApron.position.y = 0.248;
  tableGroup.add(tTop, tApron);

  for (const [lx, lz] of [[-0.17, -0.11], [0.17, -0.11], [-0.17, 0.11], [0.17, 0.11]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.011, 0.26, 8), furnitureWoodMat);
    leg.position.set(lx, 0.13, lz);
    tableGroup.add(leg);
  }

  // Woven cream table runner cloth draped down center of tabletop
  const runner = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.006, 0.13), runnerMat);
  runner.position.y = 0.294;
  tableGroup.add(runner);

  // Hand-Painted Cobalt & Gold Porcelain Teapot (with curved spout, handle & lid finial!)
  const potGroup = new THREE.Group();
  potGroup.position.set(-0.10, 0.297, -0.02);
  potGroup.rotation.y = 0.45;
  const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 12), porcelainMat);
  potBody.scale.set(1, 0.86, 1);
  potBody.position.y = 0.038;
  const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.012, 12), porcelainPlainMat);
  potLid.position.y = 0.076;
  const potKnob = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), brassMat);
  potKnob.position.y = 0.088;
  // Curved teapot spout
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.038, 0.03, 0),
    new THREE.Vector3(0.062, 0.048, 0),
    new THREE.Vector3(0.072, 0.072, 0),
  ]);
  const potSpout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.007, 6, false), porcelainPlainMat);
  // Arched C-shaped teapot handle
  const potHandle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0055, 6, 14, Math.PI * 1.25), porcelainPlainMat);
  potHandle.position.set(-0.042, 0.044, 0);
  potHandle.rotation.z = Math.PI * 0.4;
  potGroup.add(potBody, potLid, potKnob, potSpout, potHandle);
  tableGroup.add(potGroup);

  // Two Painted Porcelain Teacups with Saucers, Handles & Hot Amber Tea Inside!
  function createPorcelainCup(x, z, rotY) {
    const cg = new THREE.Group();
    cg.position.set(x, 0.297, z);
    cg.rotation.y = rotY;
    // Gilded porcelain saucer
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.006, 14), porcelainPlainMat);
    saucer.position.y = 0.003;
    // Painted floral teacup body
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.017, 0.032, 16), porcelainMat);
    cup.position.y = 0.021;
    // Hot amber tea disc inside cup rim
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.020, 12), teaLiquidMat);
    tea.rotation.x = -Math.PI / 2;
    tea.position.y = 0.036;
    // Delicate C-shaped porcelain handle
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0032, 6, 10, Math.PI * 1.2), porcelainPlainMat);
    handle.position.set(0.022, 0.022, 0);
    handle.rotation.z = -Math.PI * 0.55;
    cg.add(saucer, cup, tea, handle);
    return cg;
  }
  tableGroup.add(createPorcelainCup(0.015, 0.055, -0.5));
  tableGroup.add(createPorcelainCup(-0.01, -0.075, 1.8));

  // Brass Table Oil Lamp beside the tea set
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.042, 12), brassMat);
  lampBase.position.set(0.135, 0.316, -0.01);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), lanternGlowMat);
  lampBulb.scale.set(0.85, 1.35, 0.85);
  lampBulb.position.set(0.135, 0.365, -0.01);
  tableGroup.add(lampBase, lampBulb);

  // Subtle rising steam wisps from the hot porcelain teapot!
  const teaSteamSprites = [];
  for (let i = 0; i < 4; i++) {
    const stMat = new THREE.SpriteMaterial({
      map: textures.smokePuff,
      color: '#fff6e8',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(stMat);
    potGroup.add(sp);
    teaSteamSprites.push({ sprite: sp, age: (i / 4) * 2.2, life: 2.2 });
  }

  // --- 4. WOOD-GRAIN SLATTED ARMCHAIR WITH ARMRESTS & CUSHION ---
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.28, 0, 0.14);
  chairGroup.rotation.y = -0.78;
  interior.add(chairGroup);

  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.034, 0.24), furnitureWoodMat);
  chairSeat.position.y = 0.17;
  const chairCushion = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.032, 0.20), curtainMat);
  chairCushion.position.y = 0.20;
  // Backrest posts + 3 vertical wooden slats + curved top rail
  for (const sx of [-0.105, 0.105]) {
    const bPost = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), furnitureWoodMat);
    bPost.position.set(sx, 0.32, -0.105);
    chairGroup.add(bPost);
    // Wooden armrests + front support spindles
    const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.018, 0.22), furnitureWoodMat);
    armRest.position.set(sx, 0.275, 0.0);
    const armSupport = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.10, 6), furnitureWoodMat);
    armSupport.position.set(sx, 0.22, 0.085);
    chairGroup.add(armRest, armSupport);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.026), furnitureWoodMat);
  topRail.position.set(0, 0.455, -0.105);
  chairGroup.add(topRail, chairSeat, chairCushion);
  for (let s = -1; s <= 1; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.25, 0.014), furnitureWoodMat);
    slat.position.set(s * 0.052, 0.315, -0.105);
    chairGroup.add(slat);
  }
  for (const [cx, cz] of [[-0.095, -0.095], [0.095, -0.095], [-0.095, 0.095], [0.095, 0.095]]) {
    const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.17, 7), furnitureWoodMat);
    cLeg.position.set(cx, 0.085, cz);
    chairGroup.add(cLeg);
  }

  // --- 5. WOOD-GRAIN BOOKSHELF WITH COLORFUL BOOKS ---
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(0.24, 0, -0.68);
  interior.add(shelfGroup);
  const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.14), furnitureWoodMat);
  shelfFrame.position.y = 0.34;
  shelfGroup.add(shelfFrame);

  const bookColors = ['#8c2b26', '#2b5239', '#2b446e', '#b5842e', '#69345c', '#c96228'];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 6; b++) {
      const bMat = new THREE.MeshStandardMaterial({
        color: bookColors[(row * 5 + b) % bookColors.length],
        roughness: 0.78,
      });
      const bh = 0.11 + ((b * 13 + row * 7) % 4) * 0.015;
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.052, bh, 0.11), bMat);
      book.position.set(-0.16 + b * 0.064, 0.14 + row * 0.2 + bh / 2 - 0.04, 0.025);
      shelfGroup.add(book);
    }
  }

  // Soft pleated window curtains
  for (const side of [-1, 1]) {
    const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.052, 0.48, 8), curtainMat);
    curtain.scale.set(1.2, 1, 0.45);
    curtain.position.set(-0.34 + side * 0.25, 0.53, cabinD / 2 - wt - 0.03);
    interior.add(curtain);
  }

  // --- Upper Triangular Gable Walls ---
  const gableH = 0.78;
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-cabinW / 2, 0);
  gableShape.lineTo(cabinW / 2, 0);
  gableShape.lineTo(0, gableH);
  gableShape.closePath();

  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: cabinD, bevelEnabled: false });
  gableGeo.translate(0, 0, -cabinD / 2);
  const gableMesh = new THREE.Mesh(gableGeo, wallMat);
  gableMesh.position.set(0, floorY + wallH, 0);
  group.add(gableMesh);

  // Corner timber posts & porch columns
  const postGeo = new THREE.BoxGeometry(0.085, wallH + 0.04, 0.085);
  const postPositions = [
    [-cabinW / 2, floorY + wallH / 2, -cabinD / 2],
    [cabinW / 2, floorY + wallH / 2, -cabinD / 2],
    [-cabinW / 2, floorY + wallH / 2, cabinD / 2],
    [cabinW / 2, floorY + wallH / 2, cabinD / 2],
    [-cabinW / 2 + 0.05, floorY + wallH / 2, cabinD / 2 + 0.38],
    [cabinW / 2 - 0.05, floorY + wallH / 2, cabinD / 2 + 0.38],
  ];
  for (const [px, py, pz] of postPositions) {
    const post = new THREE.Mesh(postGeo, timberMat);
    post.position.set(px, py, pz);
    group.add(post);
  }

  // Gable decorative alpine cross-beams
  const beamHorizontal = new THREE.Mesh(new THREE.BoxGeometry(cabinW + 0.1, 0.075, 0.08), timberMat);
  beamHorizontal.position.set(0, floorY + wallH, cabinD / 2 + 0.02);
  const gableKingPost = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.74, 0.065), timberMat);
  gableKingPost.position.set(0, floorY + wallH + 0.37, cabinD / 2 + 0.025);
  group.add(beamHorizontal, gableKingPost);

  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), timberMat);
    strut.position.set(side * 0.28, floorY + wallH + 0.22, cabinD / 2 + 0.025);
    strut.rotation.z = side * 0.52;
    group.add(strut);
  }

  // Porch railing & wood-grain bench
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.055), timberMat);
  railTop.position.set(-0.38, 0.56, cabinD / 2 + 0.38);
  group.add(railTop);
  for (let i = 0; i < 4; i++) {
    const baluster = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.32, 0.032), timberMat);
    baluster.position.set(-0.68 + i * 0.2, 0.4, cabinD / 2 + 0.38);
    group.add(baluster);
  }

  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.038, 0.18), furnitureWoodMat);
  benchSeat.position.set(-0.36, 0.36, cabinD / 2 + 0.14);
  const benchLegL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.15), timberMat);
  benchLegL.position.set(-0.54, 0.29, cabinD / 2 + 0.14);
  const benchLegR = benchLegL.clone();
  benchLegR.position.x = -0.18;
  group.add(benchSeat, benchLegL, benchLegR);

  // --- Pitched Shingled Roof & Flush Granular Winter Snow Blanket ---
  const roofSlopeLen = 1.28;
  const roofDepth = cabinD + 0.8;
  const roofThickness = 0.085;
  const roofAngle = Math.atan2(gableH, cabinW / 2);
  const roofPeakY = floorY + wallH + gableH + 0.02;

  const leftSlopeAnchor = new THREE.Group();
  leftSlopeAnchor.position.set(0, roofPeakY, 0.16);
  leftSlopeAnchor.rotation.z = roofAngle;
  group.add(leftSlopeAnchor);

  const leftSlope = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeLen, roofThickness, roofDepth), roofMat);
  leftSlope.position.set(-roofSlopeLen / 2 + 0.05, -roofThickness / 2, 0);
  leftSlopeAnchor.add(leftSlope);

  const rightSlopeAnchor = new THREE.Group();
  rightSlopeAnchor.position.set(0, roofPeakY, 0.16);
  rightSlopeAnchor.rotation.z = -roofAngle;
  group.add(rightSlopeAnchor);

  const rightSlope = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeLen, roofThickness, roofDepth), roofMat);
  rightSlope.position.set(roofSlopeLen / 2 - 0.05, -roofThickness / 2, 0);
  rightSlopeAnchor.add(rightSlope);

  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, roofDepth + 0.06), timberMat);
  ridgeCap.position.set(0, roofPeakY + 0.01, 0.16);
  group.add(ridgeCap);

  function createOrganicSnowSlab(w, maxH, d, seed = 1) {
    const geo = new THREE.BoxGeometry(w, maxH, d, 10, 2, 14);
    geo.translate(0, maxH / 2, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      if (vy > maxH * 0.45) {
        const edgeX = Math.abs(vx) / (w * 0.5);
        const edgeZ = Math.abs(vz) / (d * 0.5);
        const pillow = Math.max(0.32, 1.0 - Math.pow(Math.max(edgeX, edgeZ), 4) * 0.55);
        const drift = 0.85 + 0.25 * Math.sin(vz * 3.1 + vx * 2.4 + seed) * Math.cos(vx * 4.0 - seed);
        pos.setY(i, vy * pillow * drift);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }

  const snowLeftMesh = new THREE.Mesh(
    createOrganicSnowSlab(roofSlopeLen + 0.05, 0.11, roofDepth + 0.05, 1.4),
    snowMat
  );
  snowLeftMesh.position.set(-roofSlopeLen / 2 + 0.04, -0.004, 0);
  leftSlopeAnchor.add(snowLeftMesh);

  const snowRightMesh = new THREE.Mesh(
    createOrganicSnowSlab(roofSlopeLen + 0.05, 0.11, roofDepth + 0.05, 3.7),
    snowMat
  );
  snowRightMesh.position.set(roofSlopeLen / 2 - 0.04, -0.004, 0);
  rightSlopeAnchor.add(snowRightMesh);

  const snowRidgeGeo = new THREE.CylinderGeometry(0.085, 0.095, roofDepth + 0.07, 10);
  snowRidgeGeo.rotateX(Math.PI / 2);
  snowRidgeGeo.translate(0, 0.035, 0);
  const snowRidgeMesh = new THREE.Mesh(snowRidgeGeo, snowMat);
  snowRidgeMesh.position.set(0, roofPeakY + 0.035, 0.16);
  group.add(snowRidgeMesh);

  const snowRail = new THREE.Mesh(createOrganicSnowSlab(0.74, 0.045, 0.065, 5.1), snowMat);
  snowRail.position.set(-0.38, 0.585, cabinD / 2 + 0.38);
  group.add(snowRail);

  const icicleMeshes = [];
  const icicleGeo = new THREE.ConeGeometry(0.016, 0.16, 5);
  icicleGeo.rotateX(Math.PI);
  icicleGeo.translate(0, -0.08, 0);

  for (const side of [-1, 1]) {
    const eaveX = side * (Math.cos(roofAngle) * (roofSlopeLen - 0.07));
    const eaveY = roofPeakY - Math.sin(roofAngle) * (roofSlopeLen - 0.07) - 0.05;
    for (let k = 0; k < 10; k++) {
      const z = -roofDepth / 2 + 0.18 + (k / 9) * (roofDepth - 0.36);
      const icicle = new THREE.Mesh(icicleGeo, icicleMat);
      const lenScale = 0.65 + ((k * 37 + (side > 0 ? 11 : 0)) % 10) * 0.085;
      icicle.position.set(eaveX, eaveY, 0.16 + z);
      icicle.scale.set(1, lenScale, 1);
      group.add(icicle);
      icicleMeshes.push({ mesh: icicle, baseYScale: lenScale });
    }
  }

  // --- Window Frames, Clear Peek-Inside Glass, Muntins & Window Sills ---
  const snowSills = [];

  function createWindowFrame(w, h, x, y, z, rotY = 0, seeThrough = true) {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;

    const border = 0.052;
    const depth = 0.095;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + border * 2, border, depth), timberMat);
    topBar.position.set(0, h / 2 + border / 2, 0.0);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(w + border * 2, border, depth), timberMat);
    botBar.position.set(0, -h / 2 - border / 2, 0.0);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(border, h, depth), timberMat);
    leftBar.position.set(-w / 2 - border / 2, 0, 0.0);
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(border, h, depth), timberMat);
    rightBar.position.set(w / 2 + border / 2, 0, 0.0);
    wg.add(topBar, botBar, leftBar, rightBar);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), seeThrough ? clearGlassMat : warmPaneMat);
    glass.position.z = 0.015;
    wg.add(glass);

    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, h, 0.03), timberMat);
    vBar.position.z = 0.028;
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.024, 0.03), timberMat);
    hBar.position.z = 0.028;
    wg.add(vBar, hBar);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.045, 0.12), timberMat);
    sill.position.set(0, -h / 2 - 0.05, 0.04);
    wg.add(sill);

    const sillSnow = new THREE.Mesh(createOrganicSnowSlab(w + 0.14, 0.036, 0.09, x * 4 + y), snowMat);
    sillSnow.position.set(0, -h / 2 - 0.028, 0.045);
    wg.add(sillSnow);
    snowSills.push(sillSnow);

    return wg;
  }

  group.add(createWindowFrame(0.58, 0.45, -0.34, floorY + 0.53, cabinD / 2 - 0.015, 0, true));
  group.add(createWindowFrame(0.52, 0.41, cabinW / 2 - 0.015, floorY + 0.53, -0.06, Math.PI / 2, true));
  group.add(createWindowFrame(0.42, 0.36, -cabinW / 2 + 0.015, floorY + 0.53, 0.05, -Math.PI / 2, true));
  group.add(createWindowFrame(0.28, 0.24, 0, floorY + wallH + 0.34, cabinD / 2 + 0.01, 0, false));

  // Front wooden plank door
  const doorGroup = new THREE.Group();
  doorGroup.position.set(0.32, 0.62, cabinD / 2 + 0.012);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.82, 0.05), timberMat);
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.76, 0.058), wallMat);
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.2), warmPaneMat);
  doorGlass.position.set(0, 0.16, 0.032);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), brassMat);
  doorKnob.position.set(-0.14, -0.02, 0.045);
  doorGroup.add(doorFrame, doorSlab, doorGlass, doorKnob);
  group.add(doorGroup);

  // Hanging porch lantern on wrought-iron bracket
  const lanternBracket = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.12), ironMat);
  lanternBracket.position.set(0.62, 1.15, cabinD / 2 + 0.3);
  const lanternBody = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.11, 6), lanternGlowMat);
  lanternBody.position.set(0.62, 1.05, cabinD / 2 + 0.34);
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.05, 6), ironMat);
  lanternCap.position.set(0.62, 1.12, cabinD / 2 + 0.34);
  group.add(lanternBracket, lanternBody, lanternCap);

  // --- Brick & Stone Chimney WITH REAL HOLLOW SOOTY FLUE OPENING + Flush Snow Rim! ---
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.88, 0.27), brickMat);
  chimney.position.set(-0.46, roofPeakY + 0.02, -0.22);
  group.add(chimney);

  // Build 4 hollow stone collar walls framing a real deep dark soot-lined chimney opening!
  const flueCenterX = -0.46;
  const flueCenterY = roofPeakY + 0.465;
  const flueCenterZ = -0.22;
  const rimW = 0.34;
  const wallT = 0.07;
  const rimH = 0.09;

  const flueN = new THREE.Mesh(new THREE.BoxGeometry(rimW, rimH, wallT), stoneMat);
  flueN.position.set(flueCenterX, flueCenterY, flueCenterZ - (rimW - wallT) / 2);
  const flueS = flueN.clone();
  flueS.position.z = flueCenterZ + (rimW - wallT) / 2;
  const flueW = new THREE.Mesh(new THREE.BoxGeometry(wallT, rimH, rimW - wallT * 2), stoneMat);
  flueW.position.set(flueCenterX - (rimW - wallT) / 2, flueCenterY, flueCenterZ);
  const flueE = flueW.clone();
  flueE.position.x = flueCenterX + (rimW - wallT) / 2;

  // Pitch-black recessed soot throat inside the hollow chimney hole!
  const sootMat = new THREE.MeshStandardMaterial({
    color: '#070606',
    emissive: '#2e0e04',
    emissiveIntensity: 0.45,
    roughness: 1.0,
  });
  const flueHoleBottom = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.20), sootMat);
  flueHoleBottom.rotation.x = -Math.PI / 2;
  flueHoleBottom.position.set(flueCenterX, flueCenterY - 0.02, flueCenterZ);

  // Inner soot lining walls of the flue hole
  const flueInnerBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.195, 0.08, 0.195),
    new THREE.MeshBasicMaterial({ color: '#050404', side: THREE.BackSide })
  );
  flueInnerBox.position.set(flueCenterX, flueCenterY + 0.005, flueCenterZ);

  // Hollow perimeter snow ring sitting cleanly on the 4 stone walls (leaves chimney hole OPEN for smoke!)
  const chimneySnow = new THREE.Group();
  chimneySnow.position.set(flueCenterX, flueCenterY + rimH / 2 - 0.004, flueCenterZ);
  const csN = new THREE.Mesh(createOrganicSnowSlab(rimW, 0.036, wallT, 8.1), snowMat);
  csN.position.z = -(rimW - wallT) / 2;
  const csS = new THREE.Mesh(createOrganicSnowSlab(rimW, 0.036, wallT, 8.5), snowMat);
  csS.position.z = (rimW - wallT) / 2;
  const csW = new THREE.Mesh(createOrganicSnowSlab(wallT, 0.036, rimW - wallT * 2, 8.9), snowMat);
  csW.position.x = -(rimW - wallT) / 2;
  const csE = new THREE.Mesh(createOrganicSnowSlab(wallT, 0.036, rimW - wallT * 2, 9.3), snowMat);
  csE.position.x = (rimW - wallT) / 2;
  chimneySnow.add(csN, csS, csW, csE);

  group.add(flueN, flueS, flueW, flueE, flueHoleBottom, flueInnerBox, chimneySnow);

  // =========================================================================
  // SCULPTED BULGING OAK STAVE BARREL (Planted directly onto real terrain height!)
  // =========================================================================
  const barrelLX = -1.02;
  const barrelLZ = cabinD / 2 + 0.24;
  const barrelGY = localGroundY(barrelLX, barrelLZ);
  const barrelGroup = new THREE.Group();
  barrelGroup.position.set(barrelLX, barrelGY - 0.025, barrelLZ);
  barrelGroup.rotation.y = 0.55;

  // Lathe curved bulging oak barrel silhouette!
  const barrelProfile = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.128, 0.07),
    new THREE.Vector2(0.138, 0.16),
    new THREE.Vector2(0.128, 0.25),
    new THREE.Vector2(0.112, 0.32),
    new THREE.Vector2(0.104, 0.32),
    new THREE.Vector2(0.104, 0.295),
    new THREE.Vector2(0.001, 0.295),
  ];
  const barrelBody = new THREE.Mesh(new THREE.LatheGeometry(barrelProfile, 24), barrelWoodMat);
  barrelGroup.add(barrelBody);

  const hoopSpecs = [
    { y: 0.055, r: 0.126 },
    { y: 0.16, r: 0.140 },
    { y: 0.265, r: 0.126 },
  ];
  for (const hs of hoopSpecs) {
    const hoop = new THREE.Mesh(new THREE.CylinderGeometry(hs.r, hs.r, 0.024, 24, 1, true), ironMat);
    hoop.position.y = hs.y;
    barrelGroup.add(hoop);
  }

  const spigotTube = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.06, 8), brassMat);
  spigotTube.rotation.x = Math.PI / 2;
  spigotTube.position.set(0, 0.11, 0.155);
  const spigotNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.032, 8), brassMat);
  spigotNozzle.position.set(0, 0.095, 0.178);
  const spigotKey = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.01, 0.008), brassMat);
  spigotKey.position.set(0, 0.132, 0.165);
  barrelGroup.add(spigotTube, spigotNozzle, spigotKey);
  group.add(barrelGroup);

  // Tiny slate-blue enamel bucket planted solidly onto actual terrain height!
  const bucketLX = -0.62;
  const bucketLZ = cabinD / 2 + 0.56;
  const bucketGY = localGroundY(bucketLX, bucketLZ);
  const bucketMat = new THREE.MeshStandardMaterial({ color: '#456a7c', roughness: 0.42, metalness: 0.42 });
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.145, 14), bucketMat);
  bucket.position.set(bucketLX, bucketGY + 0.06, bucketLZ);
  group.add(bucket);

  // =========================================================================
  // REALISTIC SPLIT FIREWOOD STACK IN MINIATURE WOODSHED RACK (Planted deep into hillside!)
  // =========================================================================
  const rackLX = cabinW / 2 + 0.22;
  const rackLZ = -0.36;
  const rackGY = Math.min(localGroundY(rackLX, rackLZ - 0.25), localGroundY(rackLX, rackLZ + 0.25));
  const woodRackGroup = new THREE.Group();
  woodRackGroup.position.set(rackLX, rackGY, rackLZ);
  group.add(woodRackGroup);

  // Timber frame posts extending -0.18 deep below rack base into hillside + solid base deck
  for (const rz of [-0.28, 0.28]) {
    const rpF = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.56, 0.035), timberMat);
    rpF.position.set(0.16, 0.10, rz);
    const rpB = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.64, 0.035), timberMat);
    rpB.position.set(-0.14, 0.14, rz);
    woodRackGroup.add(rpF, rpB);
  }
  const rackFloor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.60), timberMat);
  rackFloor.position.set(0.01, 0.015, 0);
  const rackRoof = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.64), roofMat);
  rackRoof.position.set(0.01, 0.43, 0);
  rackRoof.rotation.z = -0.22;
  woodRackGroup.add(rackFloor, rackRoof);

  const wholeLogGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.34, 9);
  wholeLogGeo.rotateZ(Math.PI / 2);
  const wholeLogMats = [firewoodBarkMat, logEndMat, logEndMat];

  const splitLogGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.34, 8, 1, false, 0, Math.PI);
  splitLogGeo.rotateZ(Math.PI / 2);

  for (let row = 0; row < 4; row++) {
    const cols = 5 - Math.floor(row / 2);
    for (let col = 0; col < cols; col++) {
      const isSplit = (row + col) % 2 === 1;
      const log = new THREE.Mesh(
        isSplit ? splitLogGeo : wholeLogGeo,
        isSplit ? [splitWoodMat, logEndMat, logEndMat] : wholeLogMats
      );
      log.position.set(
        Math.sin(row * 5 + col) * 0.015,
        0.058 + row * 0.072,
        -0.2 + col * 0.096 + (row % 2) * 0.035
      );
      log.rotation.x = isSplit ? col * 1.1 : 0;
      woodRackGroup.add(log);
    }
  }

  // Garden path post-lantern PLANTED FIRMLY into exact terrain height + embedded stone base collar!
  const lanternLX = 0.88;
  const lanternLZ = cabinD / 2 + 0.82;
  const lanternGY = localGroundY(lanternLX, lanternLZ);
  const pathLanternGroup = new THREE.Group();
  pathLanternGroup.position.set(lanternLX, lanternGY, lanternLZ);

  // Embedded stone plinth collar grounding the lantern post naturally into the soil!
  const lanternBaseStone = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.14, 10), stoneMat);
  lanternBaseStone.position.y = -0.01;
  // Wooden post penetrates -0.15 deep into earth & rises 0.56 cleanly above ground!
  const postWood = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.72, 8), timberMat);
  postWood.position.y = 0.21;
  const armWood = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.024), timberMat);
  armWood.position.set(-0.06, 0.53, 0);
  const pLanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.085, 6), lanternGlowMat);
  pLanternGlass.position.set(-0.12, 0.46, 0);
  const pLanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.04, 6), ironMat);
  pLanternCap.position.set(-0.12, 0.515, 0);
  pathLanternGroup.add(lanternBaseStone, postWood, armWood, pLanternGlass, pLanternCap);
  group.add(pathLanternGroup);

  markInteractive(group);

  [snowLeftMesh, snowRightMesh, snowRidgeMesh, snowRail, ...snowSills].forEach((m) => {
    m.castShadow = false;
    m.receiveShadow = true;
  });
  chimneySnow.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = false;
      m.receiveShadow = true;
    }
  });
  icicleMeshes.forEach(({ mesh }) => {
    mesh.castShadow = false;
  });

  // =========================================================================
  // PHYSICALLY GROUNDED INTERIOR & EXTERIOR LIGHT SOURCES!
  // =========================================================================
  // 1) Warm golden light emanating directly from the hanging Ceiling Chandelier onto the dining table & porcelain!
  const chandelierLight = new THREE.PointLight('#ffbd68', 2.8, 3.2, 1.5);
  chandelierLight.position.set(-0.14, floorY + wallH - 0.24, 0.24);
  group.add(chandelierLight);

  // 2) Warm flickering fiery-orange light coming directly out of the Hearth Stove Firebox!
  const stoveFireLight = new THREE.PointLight('#ff6418', 2.2, 2.4, 1.6);
  stoveFireLight.position.set(-0.28, floorY + 0.28, -0.22);
  group.add(stoveFireLight);

  // 3) Warm golden porch spill & path lantern lights
  const cabinLight = new THREE.PointLight('#ff9438', 2.6, 6.2, 1.7);
  cabinLight.position.set(0.05, 0.85, cabinD / 2 + 0.52);
  group.add(cabinLight);

  const sideLight = new THREE.PointLight('#ff8b2b', 1.3, 4.0, 1.8);
  sideLight.position.set(cabinW / 2 + 0.35, 0.78, 0.0);
  group.add(sideLight);

  const pathLight = new THREE.PointLight('#ffa245', 1.25, 2.8, 1.9);
  pathLight.position.set(lanternLX - 0.12, lanternGY + 0.45, lanternLZ);
  group.add(pathLight);

  // --- Rising Chimney Smoke Puffs ---
  const smokeCount = 18;
  const smokeSprites = [];
  const smokeOriginLocal = new THREE.Vector3(-0.46, roofPeakY + 0.55, -0.22);

  for (let i = 0; i < smokeCount; i++) {
    const sMat = new THREE.SpriteMaterial({
      map: textures.smokePuff,
      color: new THREE.Color('#eae3dc'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(sMat);
    group.add(sprite);
    smokeSprites.push({
      sprite,
      age: (i / smokeCount) * 4.6,
      life: 4.6,
      driftX: (Math.random() - 0.35) * 0.28,
      driftZ: (Math.random() - 0.5) * 0.18,
    });
  }

  let isLit = true;
  let currentLit = 1.0;
  let smokeBoost = 0.0;

  function toggleLights() {
    isLit = !isLit;
    smokeBoost = isLit ? 1.4 : 0.3;
    return isLit;
  }

  function update(time, dt, seasonState) {
    const targetLit = isLit ? 1.0 : 0.06;
    currentLit += (targetLit - currentLit) * Math.min(1, dt * 5.0);
    smokeBoost = Math.max(0, smokeBoost - dt * 0.7);

    const flicker =
      0.92 +
      0.055 * Math.sin(time * 7.3) +
      0.03 * Math.sin(time * 13.7 + 1.1) +
      0.018 * Math.cos(time * 21.1);

    const moodBoost = 1.0 + seasonState.dayNight * 0.52 + seasonState.snowFactor * 0.22;
    const effGlow = currentLit * flicker;

    // Gentle sway on hanging chandelier & lively dancing flames inside stove!
    chandelierGroup.rotation.z = Math.sin(time * 1.1) * 0.015;
    flame1.visible = currentLit > 0.15;
    flame2.visible = currentLit > 0.15;
    flame1.scale.set(1, (0.75 + 0.42 * Math.sin(time * 14.5)) * currentLit, 1);
    flame2.scale.set(1, (0.72 + 0.46 * Math.cos(time * 17.2 + 1.4)) * currentLit, 1);
    emberMat.emissiveIntensity = 3.6 * effGlow;

    chandelierBulbMat.emissiveIntensity = 3.4 * currentLit;
    innerWallMat.emissiveIntensity = 0.25 * effGlow * (0.9 + seasonState.dayNight * 0.3);
    clearGlassMat.emissiveIntensity = 0.28 * effGlow * (0.9 + seasonState.dayNight * 0.35);
    warmPaneMat.emissiveIntensity = 1.85 * effGlow * (0.9 + seasonState.dayNight * 0.35);
    lanternGlowMat.emissiveIntensity = 2.4 * effGlow;

    chandelierLight.intensity = 2.8 * currentLit * moodBoost;
    stoveFireLight.intensity = 2.2 * effGlow * moodBoost;
    cabinLight.intensity = 2.6 * effGlow * moodBoost;
    sideLight.intensity = 1.3 * effGlow * moodBoost;
    pathLight.intensity = 1.25 * effGlow * moodBoost;

    // Soft rising steam wisps from the hot painted porcelain teapot!
    for (const st of teaSteamSprites) {
      st.age += dt * 0.65;
      if (st.age >= st.life) st.age -= st.life;
      const p = st.age / st.life;
      st.sprite.position.set(0.06 + Math.sin(p * 5 + time) * 0.012, 0.08 + p * 0.16, 0);
      const sc = 0.03 + p * 0.07;
      st.sprite.scale.set(sc, sc, 1);
      st.sprite.material.opacity = Math.sin(p * Math.PI) * 0.24 * currentLit;
    }

    // Flush Snow Blanket Growth
    const s = seasonState.snowFactor;
    const snowVis = s > 0.06;
    const snowOp = THREE.MathUtils.smoothstep(s, 0.08, 0.68);
    const thickScale = Math.max(0.05, THREE.MathUtils.smoothstep(s, 0.05, 0.95));

    snowMat.opacity = snowOp;
    snowLeftMesh.visible = snowVis;
    snowRightMesh.visible = snowVis;
    snowRidgeMesh.visible = snowVis;
    snowRail.visible = snowVis;
    chimneySnow.visible = snowVis;

    snowLeftMesh.scale.y = thickScale;
    snowRightMesh.scale.y = thickScale;
    snowRidgeMesh.scale.set(1, thickScale, 1);
    snowRail.scale.y = thickScale;
    chimneySnow.scale.y = thickScale;

    for (const ss of snowSills) {
      ss.visible = snowVis;
      ss.scale.y = thickScale;
    }

    const iceOp = THREE.MathUtils.smoothstep(s, 0.35, 0.92);
    icicleMat.opacity = iceOp * 0.78;
    for (const ic of icicleMeshes) {
      ic.mesh.visible = iceOp > 0.02;
      ic.mesh.scale.y = ic.baseYScale * Math.max(0.1, iceOp);
    }

    // Chimney Smoke
    const smokeIntensity = isLit
      ? 0.45 + seasonState.snowFactor * 0.42 + (seasonState.nearestIndex === 2 ? 0.26 : 0) + smokeBoost * 0.55
      : 0.0;

    for (const p of smokeSprites) {
      p.age += dt * (0.72 + smokeBoost * 0.45);
      if (p.age >= p.life) p.age -= p.life;
      const prog = p.age / p.life;
      const rise = prog * 2.55;
      const curlX = Math.sin(prog * 4.5 + time * 0.9) * 0.16 * prog + p.driftX * prog * 2.2;
      const curlZ = Math.cos(prog * 3.8 + time * 0.7) * 0.12 * prog + p.driftZ * prog * 2.0;

      p.sprite.position.set(
        smokeOriginLocal.x + curlX,
        smokeOriginLocal.y + rise,
        smokeOriginLocal.z + curlZ
      );
      const scale = 0.2 + prog * 1.12;
      p.sprite.scale.set(scale, scale, 1);

      const fadeIn = THREE.MathUtils.smoothstep(prog, 0.0, 0.15);
      const fadeOut = 1.0 - THREE.MathUtils.smoothstep(prog, 0.35, 1.0);
      p.sprite.material.opacity = fadeIn * fadeOut * 0.34 * smokeIntensity;
    }
  }

  return {
    group,
    toggleLights,
    get isLit() {
      return isLit;
    },
    get currentLit() {
      return currentLit;
    },
    update,
  };
}
