// Deterministic spatial math for the diorama terrain, pond basin, cabin pad, and stepping path.
// Plinth inner usable footprint: X in [-5.3, 5.3], Z in [-3.7, 3.7]

export const BASE_HALF_X = 5.35;
export const BASE_HALF_Z = 3.75;
export const WATER_LEVEL = 0.08;

// Pond center & organic shape helper
export const POND_CENTER_X = 0.55;
export const POND_CENTER_Z = 1.45;

// Cabin foundation center
export const CABIN_POS = { x: -2.55, z: -0.55, rotY: 0.42 };

// Hero deciduous tree trunk root
export const HERO_TREE_POS = { x: 2.35, z: -0.65 };

// Deterministic pseudo-noise for organic terrain sculpt
function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function smoothNoise(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uz = fz * fz * (3.0 - 2.0 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2(x, z) {
  let val = 0;
  let amp = 0.55;
  let freq = 1.0;
  for (let i = 0; i < 4; i++) {
    val += amp * (smoothNoise(x * freq, z * freq) - 0.5);
    freq *= 2.05;
    amp *= 0.48;
  }
  return val;
}

/**
 * Signed-like distance field for the organic front-center pond.
 * Returns < 1.0 inside the pond, ~1.0 at shoreline, > 1.0 outside.
 */
export function getPondField(x, z) {
  // Elongated natural kidney/teardrop basin slightly angled
  const dx = x - POND_CENTER_X;
  const dz = z - POND_CENTER_Z;
  const angle = -0.22;
  const rx = dx * Math.cos(angle) - dz * Math.sin(angle);
  const rz = dx * Math.sin(angle) + dz * Math.cos(angle);

  // Subtle organic lobe distortion
  const theta = Math.atan2(rz, rx);
  const lobe =
    1.0 +
    0.14 * Math.sin(theta * 2.0 + 0.6) +
    0.09 * Math.cos(theta * 3.0 - 1.1) +
    0.05 * Math.sin(theta * 5.0 + 2.0);

  const nx = rx / (2.05 * lobe);
  const nz = rz / (1.28 * lobe);
  return Math.sqrt(nx * nx + nz * nz);
}

export function isInsidePond(x, z, margin = 0.0) {
  return getPondField(x, z) < 1.0 + margin;
}

/**
 * Distance to cabin flat pad
 */
export function getCabinPadWeight(x, z) {
  const dx = x - CABIN_POS.x;
  const dz = z - CABIN_POS.z;
  const c = Math.cos(-CABIN_POS.rotY);
  const s = Math.sin(-CABIN_POS.rotY);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  const dist = Math.max(Math.abs(lx) / 1.45, Math.abs(lz) / 1.35);
  if (dist >= 1.55) return 0;
  if (dist <= 0.85) return 1;
  const t = (dist - 0.85) / 0.7;
  return 1 - t * t * (3 - 2 * t);
}

/**
 * Computes exact surface elevation Y at world (x, z) on the diorama.
 * Plinth top deck sits at y = 0.0.
 */
export function getTerrainHeight(x, z) {
  // Base gentle slope rising toward back-left (cabin) and back-right (hero tree knoll)
  let h = 0.38;

  // Back ridge lift
  const backSlope = Math.max(0, -z / BASE_HALF_Z);
  h += backSlope * 0.42;

  // Knoll beneath the hero tree (mid-right)
  const tdx = x - HERO_TREE_POS.x;
  const tdz = z - HERO_TREE_POS.z;
  const treeKnoll = Math.exp(-(tdx * tdx + tdz * tdz) / 6.2) * 0.48;
  h += treeKnoll;

  // Gentle rise behind cabin (back-left pines)
  const bdx = x + 3.6;
  const bdz = z + 2.1;
  h += Math.exp(-(bdx * bdx + bdz * bdz) / 7.5) * 0.36;

  // Small knoll on far front-left for accent bush
  const fdx = x + 3.9;
  const fdz = z - 1.5;
  h += Math.exp(-(fdx * fdx + fdz * fdz) / 4.0) * 0.18;

  // Organic micro-undulation
  h += fbm2(x * 0.48 + 3.1, z * 0.48 - 1.7) * 0.32;

  // Carve a richer, deeper pond basin smoothly below WATER_LEVEL (shallow edges -> deep abyssal center!)
  const pf = getPondField(x, z);
  if (pf < 1.38) {
    const t = Math.max(0, Math.min(1, (1.38 - pf) / 0.64));
    const smooth = t * t * (3 - 2 * t);
    const centerDrop = Math.pow(Math.max(0, 1.0 - pf), 1.35) * 0.44;
    const basinDepth = -0.32 - centerDrop;
    h = h * (1 - smooth) + basinDepth * smooth;
  }

  // Flatten cabin foundation pad nicely at y = 0.56
  const cabinW = getCabinPadWeight(x, z);
  if (cabinW > 0) {
    h = h * (1 - cabinW) + 0.56 * cabinW;
  }

  // Taper cleanly near plinth outer rim so soil sits flush inside the wooden border
  const edgeX = Math.max(0, Math.abs(x) - (BASE_HALF_X - 0.65)) / 0.65;
  const edgeZ = Math.max(0, Math.abs(z) - (BASE_HALF_Z - 0.65)) / 0.65;
  const edge = Math.min(1, Math.max(edgeX, edgeZ));
  if (edge > 0) {
    const et = edge * edge * (3 - 2 * edge);
    h = h * (1 - et * 0.62) + 0.12 * (et * 0.62);
  }

  return h;
}

// Stepping stone path points starting cleanly AFTER the bottom cabin porch step (zero stair overlap!)
export const STEPPING_STONES = [
  { x: -1.52, z: 1.08, r: 0.21 },
  { x: -1.28, z: 1.38, r: 0.23 },
  { x: -1.00, z: 1.56, r: 0.20 },
];

export function isNearPath(x, z) {
  for (const s of STEPPING_STONES) {
    const dx = x - s.x;
    const dz = z - s.z;
    if (dx * dx + dz * dz < (s.r + 0.28) * (s.r + 0.28)) return true;
  }
  return false;
}
