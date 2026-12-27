import * as THREE from 'three';

// Ultra-detailed photographic procedural Canvas2D texture suite (512px–1024px)
// with matching albedo + tactile bump/relief maps for macro close-up realism.

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, options = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (options.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeat[0], options.repeat[1]);
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Rich dark walnut wood texture (color + bump) for the chamfered plinth & tabletop
 */
export function createWalnutTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpCanvas, ctx: bctx } = createCanvas(512, 512);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#3e2416');
  grad.addColorStop(0.5, '#2a160c');
  grad.addColorStop(1, '#392013');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 340; i++) {
    const y = Math.random() * 512;
    const thickness = 0.8 + Math.random() * 3.0;
    const dark = Math.random() > 0.42;
    ctx.strokeStyle = dark
      ? `rgba(14, 7, 4, ${0.2 + Math.random() * 0.28})`
      : `rgba(116, 70, 42, ${0.14 + Math.random() * 0.18})`;
    ctx.lineWidth = thickness;
    bctx.strokeStyle = dark ? 'rgba(32,32,32,0.36)' : 'rgba(225,225,225,0.26)';
    bctx.lineWidth = thickness;

    ctx.beginPath();
    bctx.beginPath();
    const amp = 1.5 + Math.random() * 5.5;
    const freq = 0.008 + Math.random() * 0.015;
    const phase = Math.random() * Math.PI * 2;
    for (let x = 0; x <= 512; x += 12) {
      const py = y + Math.sin(x * freq + phase) * amp;
      if (x === 0) {
        ctx.moveTo(x, py);
        bctx.moveTo(x, py);
      } else {
        ctx.lineTo(x, py);
        bctx.lineTo(x, py);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  return {
    map: finalizeTexture(canvas, { repeat: [2, 2] }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false, repeat: [2, 2] }),
  };
}

/**
 * 512x512 Warm Honey-Oak Fine Furniture Wood Grain + Bump (for cabin table, chair, shelf & bench)
 */
export function createFurnitureWoodTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpC, ctx: bctx } = createCanvas(512, 512);

  ctx.fillStyle = '#9b6b3f';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Flowing cathedral oak grain rings & fine wood pores
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * 512;
    const dark = Math.random() > 0.45;
    const lw = 0.7 + Math.random() * 2.4;
    ctx.strokeStyle = dark
      ? `rgba(58, 32, 14, ${0.16 + Math.random() * 0.28})`
      : `rgba(218, 172, 118, ${0.14 + Math.random() * 0.22})`;
    ctx.lineWidth = lw;
    bctx.strokeStyle = dark ? 'rgba(38,38,38,0.38)' : 'rgba(215,215,215,0.28)';
    bctx.lineWidth = lw;

    const amp = 2 + Math.random() * 10;
    const freq = 0.006 + Math.random() * 0.012;
    const phase = Math.random() * Math.PI * 2;
    ctx.beginPath();
    bctx.beginPath();
    for (let x = 0; x <= 512; x += 10) {
      const py = y + Math.sin(x * freq + phase) * amp;
      if (x === 0) {
        ctx.moveTo(x, py);
        bctx.moveTo(x, py);
      } else {
        ctx.lineTo(x, py);
        bctx.lineTo(x, py);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Subtle wood knots
  for (let k = 0; k < 4; k++) {
    const kx = 80 + Math.random() * 352;
    const ky = 80 + Math.random() * 352;
    for (let r = 24; r >= 4; r -= 4) {
      ctx.strokeStyle = `rgba(48, 26, 10, ${0.35 - r * 0.01})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(kx, ky, r * 1.6, r * 0.55, 0.05, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  return {
    map: finalizeTexture(canvas, { repeat: [1, 1] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [1, 1] }),
  };
}

/**
 * 512x512 Vertical Oak Barrel Stave Planks + Deep Seam Bump + Wood Grain Texture
 */
export function createBarrelStaveTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpC, ctx: bctx } = createCanvas(512, 512);

  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, 512, 512);

  const staves = 14;
  const sw = 512 / staves;

  for (let i = 0; i < staves; i++) {
    const x = i * sw;
    const shade = 74 + Math.floor(Math.random() * 36);
    const g = ctx.createLinearGradient(x, 0, x + sw, 0);
    g.addColorStop(0, `rgb(${shade - 12}, ${shade - 32}, ${shade - 44})`);
    g.addColorStop(0.5, `rgb(${shade + 22}, ${shade - 4}, ${shade - 22})`);
    g.addColorStop(1, `rgb(${shade - 16}, ${shade - 34}, ${shade - 46})`);
    ctx.fillStyle = g;
    ctx.fillRect(x + 1.5, 0, sw - 3, 512);

    // Vertical wood grain streaks per stave
    for (let s = 0; s < 16; s++) {
      const gx = x + 3 + Math.random() * (sw - 6);
      ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(22,10,4,0.28)' : 'rgba(165,118,75,0.18)';
      ctx.lineWidth = 0.8 + Math.random() * 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx + (Math.random() - 0.5) * 4, 512);
      ctx.stroke();

      bctx.strokeStyle = Math.random() > 0.5 ? 'rgba(50,50,50,0.35)' : 'rgba(210,210,210,0.28)';
      bctx.lineWidth = 1.2;
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      bctx.lineTo(gx, 512);
      bctx.stroke();
    }

    // Deep recessed stave seam groove
    ctx.fillStyle = 'rgba(14, 7, 3, 0.88)';
    ctx.fillRect(x, 0, 3, 512);

    // Rounded stave bump profile
    const bg = bctx.createLinearGradient(x, 0, x + sw, 0);
    bg.addColorStop(0, '#141414');
    bg.addColorStop(0.18, '#b8b8b8');
    bg.addColorStop(0.5, '#ededed');
    bg.addColorStop(0.82, '#b8b8b8');
    bg.addColorStop(1, '#141414');
    bctx.fillStyle = bg;
    bctx.fillRect(x, 0, sw, 512);
  }

  return {
    map: finalizeTexture(canvas, { repeat: [1, 1] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [1, 1] }),
  };
}

/**
 * 512x512 Hand-Painted Cobalt & Gold Botanical Porcelain Pattern (for cabin teapot & teacups!)
 */
export function createPorcelainPatternTexture() {
  const { canvas, ctx } = createCanvas(512, 256);

  // Warm creamy bone-china glaze
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#faf6ee');
  grad.addColorStop(0.5, '#f2eadc');
  grad.addColorStop(1, '#e6dcc8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Delicate hand-gilded gold rim band & cobalt porcelain pinstripes
  ctx.fillStyle = '#c89b3c';
  ctx.fillRect(0, 8, 512, 10);
  ctx.fillStyle = '#2b4c7e';
  ctx.fillRect(0, 24, 512, 4);
  ctx.fillRect(0, 224, 512, 5);
  ctx.fillStyle = '#c89b3c';
  ctx.fillRect(0, 234, 512, 8);

  // Repeating cobalt blue floral vine & blossoms around the cup/teapot
  const repeats = 6;
  const step = 512 / repeats;
  for (let i = 0; i < repeats; i++) {
    const cx = i * step + step * 0.5;
    const cy = 124;

    // Vine stem swirl
    ctx.strokeStyle = '#335a94';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - step * 0.45, cy + 28);
    ctx.bezierCurveTo(cx - 18, cy + 42, cx + 18, cy - 36, cx + step * 0.45, cy + 28);
    ctx.stroke();

    // 5-petal cobalt blossom
    ctx.fillStyle = '#284c82';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 10, 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    // Gold blossom center
    ctx.fillStyle = '#d9a844';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Small cobalt porcelain leaves flanking flower
    ctx.fillStyle = '#3c67a6';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * 26, cy + 16, 12, 5, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(canvas);
}

/**
 * 512x512 Detailed Layered Bird Plumage & Wing Feather Texture + Bump (for our living Robin!)
 */
export function createBirdFeatherTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpC, ctx: bctx } = createCanvas(512, 512);

  // Warm olive-brown European robin dorsal plumage base
  ctx.fillStyle = '#624f3c';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, 512, 512);

  // Overlapping scalloped feather barbs in rows
  const rows = 24;
  const cols = 16;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const fx = c * cw + off;
      const fy = r * rh;
      const v = 78 + Math.floor(Math.random() * 28);

      // Individual scalloped feather silhouette
      const g = ctx.createRadialGradient(fx + cw * 0.5, fy + rh * 0.4, 2, fx + cw * 0.5, fy + rh * 0.5, cw * 0.72);
      g.addColorStop(0, `rgb(${v + 38}, ${v + 24}, ${v + 8})`);
      g.addColorStop(0.75, `rgb(${v + 12}, ${v + 2}, ${v - 10})`);
      g.addColorStop(1, `rgb(${v - 22}, ${v - 26}, ${v - 30})`);

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx + cw * 0.5, fy + rh * 0.45, cw * 0.58, 0, Math.PI);
      ctx.lineTo(fx + cw * 0.5, fy - rh * 0.3);
      ctx.closePath();
      ctx.fill();

      // Fine central feather shaft (rachis) & angled barb lines
      ctx.strokeStyle = 'rgba(235, 215, 190, 0.25)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(fx + cw * 0.5, fy - rh * 0.1);
      ctx.lineTo(fx + cw * 0.5, fy + rh * 0.92);
      ctx.stroke();

      // Raised scalloped feather bump
      bctx.fillStyle = '#cfcfcf';
      bctx.beginPath();
      bctx.arc(fx + cw * 0.5, fy + rh * 0.45, cw * 0.52, 0, Math.PI);
      bctx.fill();
      bctx.strokeStyle = '#242424';
      bctx.lineWidth = 2;
      bctx.stroke();
    }
  }

  return {
    map: finalizeTexture(canvas),
    bumpMap: finalizeTexture(bumpC, { srgb: false }),
  };
}

/**
 * Helper to draw a hyper-detailed 5-lobed Japanese maple leaf with serrated margins,
 * raised central midrib, branching secondary veins & cellular texture on both Albedo & Bump!
 */
function drawDetailedMapleLeaf(ctx, bctx, x, y, size, rot, shade) {
  const drawOn = (c, isBump) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);

    const lobes = [
      { ang: -Math.PI * 0.5, len: size * 1.08, w: size * 0.29 },
      { ang: -Math.PI * 0.2, len: size * 0.90, w: size * 0.25 },
      { ang: -Math.PI * 0.8, len: size * 0.90, w: size * 0.25 },
      { ang: Math.PI * 0.12, len: size * 0.60, w: size * 0.19 },
      { ang: Math.PI * 0.88, len: size * 0.60, w: size * 0.19 },
    ];

    if (isBump) {
      c.fillStyle = '#9e9e9e';
    } else {
      const g = c.createRadialGradient(0, -size * 0.08, size * 0.06, 0, 0, size * 1.18);
      const hi = Math.min(255, shade + 30);
      const mid = shade;
      const lo = Math.max(85, shade - 58);
      g.addColorStop(0, `rgb(${hi}, ${Math.min(255, hi - 3)}, ${Math.min(255, hi - 8)})`);
      g.addColorStop(0.58, `rgb(${mid}, ${mid - 6}, ${mid - 12})`);
      g.addColorStop(1, `rgb(${lo}, ${lo - 8}, ${lo - 15})`);
      c.fillStyle = g;
    }

    // Crisp serrated 5-lobe leaf silhouette
    c.beginPath();
    c.moveTo(0, size * 0.24);
    for (const lb of lobes) {
      const tx = Math.cos(lb.ang) * lb.len;
      const ty = Math.sin(lb.ang) * lb.len;
      const px = -Math.sin(lb.ang) * lb.w;
      const py = Math.cos(lb.ang) * lb.w;
      // Add subtle serration steps along lobe edges
      c.lineTo(tx * 0.36 + px * 0.85, ty * 0.36 + py * 0.85);
      c.lineTo(tx * 0.48 + px * 0.65, ty * 0.48 + py * 0.65);
      c.lineTo(tx * 0.72 + px * 0.52, ty * 0.72 + py * 0.52);
      c.lineTo(tx, ty);
      c.lineTo(tx * 0.72 - px * 0.52, ty * 0.72 - py * 0.52);
      c.lineTo(tx * 0.48 - px * 0.65, ty * 0.48 - py * 0.65);
      c.lineTo(tx * 0.36 - px * 0.85, ty * 0.36 - py * 0.85);
      c.lineTo(0, size * 0.14);
    }
    c.closePath();
    c.fill();

    // Subtle dark leaf outline edge
    if (!isBump) {
      c.strokeStyle = 'rgba(42, 24, 12, 0.26)';
      c.lineWidth = Math.max(0.8, size * 0.025);
      c.stroke();
    }

    // Petiole stem
    c.strokeStyle = isBump ? '#d4d4d4' : 'rgba(95, 70, 48, 0.78)';
    c.lineWidth = Math.max(1.2, size * 0.045);
    c.beginPath();
    c.moveTo(0, size * 0.16);
    c.lineTo(0, size * 0.52);
    c.stroke();

    // Detailed primary midribs + branching secondary pinnate veins!
    c.strokeStyle = isBump ? '#f5f5f5' : 'rgba(255, 248, 232, 0.42)';
    c.lineCap = 'round';
    for (const lb of lobes) {
      const vx = Math.cos(lb.ang) * lb.len * 0.86;
      const vy = Math.sin(lb.ang) * lb.len * 0.86;
      c.lineWidth = Math.max(1.0, size * 0.036);
      c.beginPath();
      c.moveTo(0, size * 0.12);
      c.lineTo(vx, vy);
      c.stroke();

      // Secondary lateral veins branching off each lobe midrib!
      c.lineWidth = Math.max(0.65, size * 0.02);
      const px = -Math.sin(lb.ang);
      const py = Math.cos(lb.ang);
      for (const f of [0.35, 0.56, 0.74]) {
        const bx = vx * f;
        const by = vy * f;
        const vLen = lb.w * (1.0 - f * 0.55) * 0.72;
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(bx, by);
          c.lineTo(
            bx + (Math.cos(lb.ang) * 0.55 + px * side * 0.85) * vLen,
            by + (Math.sin(lb.ang) * 0.55 + py * side * 0.85) * vLen
          );
          c.stroke();
        }
      }
    }

    c.restore();
  };

  drawOn(ctx, false);
  if (bctx) drawOn(bctx, true);
}

/**
 * 1024x1024 Photorealistic Veined Japanese Maple Foliage Cluster (Albedo + Bump!)
 */
export function createLeafClusterTextures() {
  const { canvas, ctx } = createCanvas(1024, 1024);
  const { canvas: bumpC, ctx: bctx } = createCanvas(1024, 1024);
  ctx.clearRect(0, 0, 1024, 1024);
  bctx.fillStyle = '#000000';
  bctx.fillRect(0, 0, 1024, 1024);

  // Fine dark woody branchlets holding the leaves
  const drawTwigs = (c, col, wMul) => {
    c.strokeStyle = col;
    c.lineCap = 'round';
    c.lineWidth = 8 * wMul;
    c.beginPath();
    c.moveTo(512, 936);
    c.quadraticCurveTo(504, 620, 512, 260);
    c.stroke();

    c.lineWidth = 4.8 * wMul;
    const twigs = [
      [512, 720, 290, 500],
      [512, 680, 736, 480],
      [512, 520, 270, 330],
      [512, 500, 750, 320],
      [512, 370, 390, 210],
      [512, 370, 640, 210],
    ];
    for (const [x0, y0, x1, y1] of twigs) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 32, x1, y1);
      c.stroke();
    }
  };
  drawTwigs(ctx, 'rgba(66, 48, 36, 0.85)', 1.0);
  drawTwigs(bctx, '#dcdcdc', 1.0);

  let s = 3091;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 66; i++) {
    const ang = rnd() * Math.PI * 2;
    const rad = Math.pow(rnd(), 0.64) * 375;
    const lx = 512 + Math.cos(ang) * rad;
    const ly = 496 + Math.sin(ang) * rad * 0.92;
    const size = 48 + rnd() * 52;
    const rot = ang + (rnd() - 0.5) * 1.4;
    const outerBoost = (rad / 380) * 32 + (1 - ly / 1024) * 28;
    const shade = Math.min(252, Math.floor(164 + outerBoost + rnd() * 44));
    drawDetailedMapleLeaf(ctx, bctx, lx, ly, size, rot, shade);
  }

  return {
    map: finalizeTexture(canvas),
    bumpMap: finalizeTexture(bumpC, { srgb: false }),
  };
}

/**
 * 512x512 Photorealistic Evergreen Spruce / Pine Needle Frond (Albedo + Bump!)
 */
export function createPineFrondTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpC, ctx: bctx } = createCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  bctx.fillStyle = '#000000';
  bctx.fillRect(0, 0, 512, 512);

  const branches = [
    { y0: 430, x1: 76, y1: 290 },
    { y0: 430, x1: 436, y1: 290 },
    { y0: 340, x1: 56, y1: 192 },
    { y0: 340, x1: 456, y1: 192 },
    { y0: 244, x1: 104, y1: 112 },
    { y0: 244, x1: 408, y1: 112 },
    { y0: 156, x1: 164, y1: 64 },
    { y0: 156, x1: 348, y1: 64 },
  ];

  function drawNeedles(x0, y0, x1, y1, count, needleLen) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const baseAng = Math.atan2(dy, dx);

    // Woody twig spine
    ctx.strokeStyle = '#523b2a';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    bctx.strokeStyle = '#d8d8d8';
    bctx.lineWidth = 6.5;
    bctx.beginPath();
    bctx.moveTo(x0, y0);
    bctx.lineTo(x1, y1);
    bctx.stroke();

    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const bx = x0 + dx * t;
      const by = y0 + dy * t;
      const len = needleLen * (1.0 - t * 0.42);

      for (const side of [-1, 1]) {
        const spread = side * (0.44 + ((i * 19) % 10) * 0.036);
        const ang = baseAng + spread;
        const tipX = bx + Math.cos(ang) * len;
        const tipY = by + Math.sin(ang) * len;

        const bright = Math.floor(150 + t * 72 + (side > 0 ? 18 : -12));
        ctx.strokeStyle = `rgb(${bright - 18}, ${Math.min(255, bright + 14)}, ${bright - 24})`;
        ctx.lineWidth = 3.8 - t * 1.1;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        bctx.strokeStyle = side > 0 ? '#f0f0f0' : '#a8a8a8';
        bctx.lineWidth = 3.2;
        bctx.beginPath();
        bctx.moveTo(bx, by);
        bctx.lineTo(tipX, tipY);
        bctx.stroke();
      }
    }
  }

  drawNeedles(256, 480, 256, 40, 56, 62);
  for (const b of branches) {
    drawNeedles(256, b.y0, b.x1, b.y1, 32, 48);
  }

  return {
    map: finalizeTexture(canvas),
    bumpMap: finalizeTexture(bumpC, { srgb: false }),
  };
}

/**
 * 256x256 woodland fern frond texture (alpha-cutout)
 */
export function createFernTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  ctx.strokeStyle = '#b8c4a0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 250);
  ctx.quadraticCurveTo(132, 130, 128, 14);
  ctx.stroke();

  const pairs = 15;
  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1);
    const y = 232 - t * 204;
    const envelope = Math.sin(t * Math.PI * 0.92 + 0.14);
    const len = 18 + envelope * 82;
    const w = 6 + envelope * 8;
    const shade = Math.floor(165 + t * 70);

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(128, y);
      ctx.rotate(side * (0.28 + t * 0.18));
      ctx.fillStyle = `rgb(${shade}, ${Math.min(255, shade + 12)}, ${shade - 10})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * len * 0.5, -w, side * len, -w * 0.25);
      ctx.quadraticCurveTo(side * len * 0.5, w * 0.8, 0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  return finalizeTexture(canvas);
}

/**
 * 256x256 Crisp Veined Single Maple Leaf for tumbling, floating & ground carpet leaves
 */
export function createSingleLeafTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  drawDetailedMapleLeaf(ctx, null, 128, 132, 92, 0, 232);
  return finalizeTexture(canvas);
}

/**
 * Soft glowing particle / firefly / dust mote / snowflake radial sprite
 */
export function createSoftGlowTexture() {
  const { canvas, ctx } = createCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.24, 'rgba(255,252,245,0.88)');
  g.addColorStop(0.55, 'rgba(255,240,215,0.22)');
  g.addColorStop(1, 'rgba(255,220,180,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(canvas);
}

/**
 * Soft chimney smoke & warm tea steam wisp puff
 */
export function createSmokePuffTexture() {
  const { canvas, ctx } = createCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const x = 64 + Math.cos(a) * (8 + Math.random() * 14);
    const y = 64 + Math.sin(a) * (8 + Math.random() * 14);
    const r = 22 + Math.random() * 20;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.26)');
    g.addColorStop(0.58, 'rgba(235,230,225,0.11)');
    g.addColorStop(1, 'rgba(220,215,210,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

/**
 * 1024x1024 Hand-Split Weathered Cedar/Slate Shingles + Moss Seams + Deep Bump Map
 */
export function createShingleTextures() {
  const { canvas, ctx } = createCanvas(1024, 1024);
  const { canvas: bumpC, ctx: bctx } = createCanvas(1024, 1024);

  ctx.fillStyle = '#2d2a29';
  ctx.fillRect(0, 0, 1024, 1024);
  bctx.fillStyle = '#484848';
  bctx.fillRect(0, 0, 1024, 1024);

  const rows = 18;
  const cols = 14;
  const rh = 1024 / rows;
  const cw = 1024 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 44 + Math.floor(Math.random() * 38);
      const warm = Math.floor(Math.random() * 16);
      const x = c * cw + offset;
      const y = r * rh;

      const g = ctx.createLinearGradient(0, y, 0, y + rh);
      g.addColorStop(0, `rgb(${shade + warm - 8}, ${shade + warm * 0.4 - 8}, ${shade - 6})`);
      g.addColorStop(1, `rgb(${shade + warm + 14}, ${shade + warm * 0.6 + 10}, ${shade + 10})`);
      ctx.fillStyle = g;
      ctx.fillRect(x + 2.5, y + 2, cw - 5, rh - 4);

      // Fine vertical cedar splits & weathering grain
      for (let k = 0; k < 6; k++) {
        const gx = x + 6 + Math.random() * (cw - 12);
        ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.22)' : 'rgba(200,190,175,0.08)';
        ctx.lineWidth = 1.2 + Math.random();
        ctx.beginPath();
        ctx.moveTo(gx, y + 3);
        ctx.lineTo(gx + (Math.random() - 0.5) * 3, y + rh - 3);
        ctx.stroke();

        bctx.strokeStyle = 'rgba(25,25,25,0.35)';
        bctx.lineWidth = 1.4;
        bctx.beginPath();
        bctx.moveTo(gx, y + 3);
        bctx.lineTo(gx, y + rh - 3);
        bctx.stroke();
      }

      // Occasional tiny lichen/moss patch tucked in shingle overlap
      if (Math.random() < 0.18) {
        ctx.fillStyle = 'rgba(72, 94, 48, 0.35)';
        ctx.beginPath();
        ctx.ellipse(x + cw * 0.5, y + rh - 6, cw * 0.25, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(8,6,5,0.75)';
      ctx.fillRect(x, y + rh - 4, cw, 4);

      const bg = bctx.createLinearGradient(0, y, 0, y + rh);
      bg.addColorStop(0, '#505050');
      bg.addColorStop(0.88, '#e8e8e8');
      bg.addColorStop(1, '#141414');
      bctx.fillStyle = bg;
      bctx.fillRect(x + 2.5, y + 2, cw - 5, rh - 2);
    }
  }
  return {
    map: finalizeTexture(canvas, { repeat: [2, 2] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [2, 2] }),
  };
}

/**
 * 1024x1024 Weathered Timber Clapboard Siding + Wood Knots, Iron Nails & Deep Bump
 */
export function createWoodPlankTextures() {
  const { canvas, ctx } = createCanvas(1024, 1024);
  const { canvas: bumpC, ctx: bctx } = createCanvas(1024, 1024);

  ctx.fillStyle = '#473021';
  ctx.fillRect(0, 0, 1024, 1024);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, 1024, 1024);

  const planks = 12;
  const ph = 1024 / planks;
  for (let i = 0; i < planks; i++) {
    const v = 54 + Math.floor(Math.random() * 32);
    const y = i * ph;

    const pg = ctx.createLinearGradient(0, y, 0, y + ph);
    pg.addColorStop(0, `rgb(${v + 34}, ${v + 12}, ${v - 10})`);
    pg.addColorStop(0.85, `rgb(${v + 22}, ${v + 2}, ${v - 16})`);
    pg.addColorStop(1, `rgb(${v - 6}, ${v - 16}, ${v - 24})`);
    ctx.fillStyle = pg;
    ctx.fillRect(0, y, 1024, ph - 5);

    // Rich fibrous timber grain
    for (let s = 0; s < 32; s++) {
      const sy = y + Math.random() * (ph - 6);
      const dark = Math.random() > 0.45;
      ctx.strokeStyle = dark ? 'rgba(18,9,4,0.26)' : 'rgba(155,108,68,0.16)';
      ctx.lineWidth = 1.2 + Math.random() * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.bezierCurveTo(340, sy + (Math.random() - 0.5) * 8, 680, sy + (Math.random() - 0.5) * 8, 1024, sy);
      ctx.stroke();

      bctx.strokeStyle = dark ? 'rgba(30,30,30,0.34)' : 'rgba(218,218,218,0.24)';
      bctx.lineWidth = 1.6;
      bctx.beginPath();
      bctx.moveTo(0, sy);
      bctx.lineTo(1024, sy);
      bctx.stroke();
    }

    // Occasional dark timber knot
    if (Math.random() < 0.55) {
      const kx = 120 + Math.random() * 780;
      const ky = y + ph * 0.48;
      ctx.fillStyle = 'rgba(28, 14, 6, 0.65)';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 16, 7, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 28, 12, 0.08, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle vertical board butt-joint + tiny dark iron nail heads!
    const jointX = ((i * 317 + 190) % 720) + 140;
    ctx.fillStyle = 'rgba(14, 7, 3, 0.72)';
    ctx.fillRect(jointX, y, 3, ph - 4);
    for (const nx of [jointX - 14, jointX + 16]) {
      for (const ny of [y + ph * 0.28, y + ph * 0.72]) {
        ctx.fillStyle = 'rgba(18, 16, 15, 0.85)';
        ctx.beginPath();
        ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Deep bevel seam shadow between planks
    ctx.fillStyle = 'rgba(10, 5, 2, 0.84)';
    ctx.fillRect(0, y + ph - 5, 1024, 5);

    const bg = bctx.createLinearGradient(0, y, 0, y + ph);
    bg.addColorStop(0, '#9a9a9a');
    bg.addColorStop(0.86, '#e2e2e2');
    bg.addColorStop(1, '#141414');
    bctx.fillStyle = bg;
    bctx.fillRect(0, y, 1024, ph);
  }
  return {
    map: finalizeTexture(canvas, { repeat: [1, 1] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [1, 1] }),
  };
}

/**
 * 512x512 organic granite / mossy rock detail bump & albedo texture
 */
export function createRockTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpC, ctx: bctx } = createCanvas(512, 512);

  ctx.fillStyle = '#c4bfb8';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 7;
    const bright = Math.random() > 0.48;
    ctx.fillStyle = bright
      ? `rgba(245, 240, 232, ${0.07 + Math.random() * 0.14})`
      : `rgba(50, 46, 42, ${0.09 + Math.random() * 0.18})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = bright ? 'rgba(225,225,225,0.18)' : 'rgba(25,25,25,0.24)';
    bctx.beginPath();
    bctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    bctx.fill();
  }

  for (let i = 0; i < 28; i++) {
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.strokeStyle = 'rgba(35, 32, 28, 0.28)';
    bctx.strokeStyle = 'rgba(16, 16, 16, 0.46)';
    ctx.lineWidth = 1.2;
    bctx.lineWidth = 1.6;
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(x, y);
    bctx.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += (Math.random() - 0.5) * 38;
      y += (Math.random() - 0.5) * 38;
      ctx.lineTo(x, y);
      bctx.lineTo(x, y);
    }
    ctx.stroke();
    bctx.stroke();
  }

  return {
    map: finalizeTexture(canvas, { repeat: [2, 2] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [2, 2] }),
  };
}

/**
 * 1024x1024 high-detail forest floor soil, moss, tiny twigs & pebble grit albedo + bump texture
 */
export function createTerrainDetailTextures() {
  const { canvas, ctx } = createCanvas(1024, 1024);
  const { canvas: bumpC, ctx: bctx } = createCanvas(1024, 1024);

  ctx.fillStyle = '#cbc6bf';
  ctx.fillRect(0, 0, 1024, 1024);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 18 + Math.random() * 56;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const v = Math.random() > 0.5 ? 235 : 155;
    g.addColorStop(0, `rgba(${v}, ${v - 2}, ${v - 8}, 0.16)`);
    g.addColorStop(1, `rgba(${v}, ${v - 2}, ${v - 8}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 11000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 0.8 + Math.random() * 4.2;
    const v = Math.random() > 0.46 ? 242 : 76;
    ctx.fillStyle = `rgba(${v}, ${v - 5}, ${v - 12}, ${0.09 + Math.random() * 0.16})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = v > 150 ? 'rgba(225,225,225,0.26)' : 'rgba(26,26,26,0.3)';
    bctx.beginPath();
    bctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    bctx.fill();
  }

  ctx.lineCap = 'round';
  bctx.lineCap = 'round';
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const len = 8 + Math.random() * 24;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = `rgba(92, 74, 58, ${0.18 + Math.random() * 0.22})`;
    ctx.lineWidth = 1.2 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();

    bctx.strokeStyle = 'rgba(210,210,210,0.32)';
    bctx.lineWidth = 1.8;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    bctx.stroke();
  }

  return {
    map: finalizeTexture(canvas, { repeat: [6, 5] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [6, 5] }),
  };
}

/**
 * 512x512 weathered brick chimney masonry texture + mortar bump
 */
export function createBrickTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpC, ctx: bctx } = createCanvas(512, 512);

  ctx.fillStyle = '#4e4844';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 14;
  const cols = 7;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 86 + Math.floor(Math.random() * 52);
      ctx.fillStyle = `rgb(${shade + 44}, ${shade - 10}, ${shade - 26})`;
      ctx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
      bctx.fillStyle = '#d4d4d4';
      bctx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }

  return {
    map: finalizeTexture(canvas, { repeat: [1, 2] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [1, 2] }),
  };
}

/**
 * 1024x1024 Deep Gnarled Fissured Tree Bark + Lichen + Deep Relief Bump Map!
 */
export function createBarkTextures() {
  const { canvas, ctx } = createCanvas(1024, 1024);
  const { canvas: bumpC, ctx: bctx } = createCanvas(1024, 1024);

  ctx.fillStyle = '#3b281c';
  ctx.fillRect(0, 0, 1024, 1024);
  bctx.fillStyle = '#787878';
  bctx.fillRect(0, 0, 1024, 1024);

  // Deep undulating bark ridges & dark fissures
  for (let i = 0; i < 480; i++) {
    const x = Math.random() * 1024;
    const w = 2 + Math.random() * 9;
    const dark = Math.random() > 0.45;
    ctx.strokeStyle = dark
      ? `rgba(14, 8, 4, ${0.42 + Math.random() * 0.35})`
      : `rgba(116, 86, 62, ${0.26 + Math.random() * 0.25})`;
    ctx.lineWidth = w;

    bctx.strokeStyle = dark ? 'rgba(16,16,16,0.65)' : 'rgba(235,235,235,0.45)';
    bctx.lineWidth = w;

    ctx.beginPath();
    bctx.beginPath();
    let cx = x;
    ctx.moveTo(cx, 0);
    bctx.moveTo(cx, 0);
    for (let y = 64; y <= 1024; y += 64) {
      cx += (Math.random() - 0.5) * 14;
      ctx.lineTo(cx, y);
      bctx.lineTo(cx, y);
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Subtle natural pale grey-green bark lichen flecks
  for (let i = 0; i < 55; i++) {
    const lx = Math.random() * 1024;
    const ly = Math.random() * 1024;
    ctx.fillStyle = 'rgba(132, 146, 118, 0.16)';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 8 + Math.random() * 16, 5 + Math.random() * 10, Math.random(), 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    map: finalizeTexture(canvas, { repeat: [2, 4] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [2, 4] }),
  };
}

/**
 * 512x512 cozy knitted tartan plaid wool scarf texture + stitch bump map
 */
export function createKnitScarfTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpC, ctx: bctx } = createCanvas(512, 512);

  ctx.fillStyle = '#9e1f22';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#606060';
  bctx.fillRect(0, 0, 512, 512);

  const bands = [
    { pos: 48, w: 46, color: 'rgba(25, 68, 42, 0.72)' },
    { pos: 164, w: 18, color: 'rgba(244, 226, 188, 0.82)' },
    { pos: 204, w: 12, color: 'rgba(220, 165, 52, 0.75)' },
    { pos: 292, w: 54, color: 'rgba(22, 58, 38, 0.72)' },
    { pos: 416, w: 20, color: 'rgba(244, 226, 188, 0.82)' },
    { pos: 454, w: 10, color: 'rgba(220, 165, 52, 0.75)' },
  ];

  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.fillRect(0, b.pos, 512, b.w);
    ctx.fillRect(b.pos, 0, b.w, 512);
  }

  const cols = 32;
  const rows = 40;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * rh;

      ctx.strokeStyle = 'rgba(255, 245, 232, 0.18)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + cw * 0.5, y + rh - 2);
      ctx.lineTo(x + cw - 2, y + 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(20, 6, 6, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + rh * 0.5);
      ctx.lineTo(x + cw * 0.5, y + rh);
      ctx.lineTo(x + cw - 1, y + rh * 0.5);
      ctx.stroke();

      bctx.strokeStyle = '#e5e5e5';
      bctx.lineWidth = 3.4;
      bctx.beginPath();
      bctx.moveTo(x + 2, y + 2);
      bctx.lineTo(x + cw * 0.5, y + rh - 2);
      bctx.lineTo(x + cw - 2, y + 2);
      bctx.stroke();

      bctx.strokeStyle = '#1f1f1f';
      bctx.lineWidth = 1.5;
      bctx.beginPath();
      bctx.moveTo(x + cw * 0.5, y);
      bctx.lineTo(x + cw * 0.5, y + rh);
      bctx.stroke();
    }
  }

  return {
    map: finalizeTexture(canvas, { repeat: [3, 1] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [3, 1] }),
  };
}

/**
 * 512x512 crisp granular snow surface texture & icy sparkle bump map
 */
export function createSnowTextures() {
  const { canvas, ctx } = createCanvas(512, 512);
  const { canvas: bumpC, ctx: bctx } = createCanvas(512, 512);

  ctx.fillStyle = '#eff5fc';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 380; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 6 + Math.random() * 24;
    const g = bctx.createRadialGradient(x, y, 1, x, y, r);
    const bright = Math.random() > 0.5;
    g.addColorStop(0, bright ? 'rgba(210,210,210,0.28)' : 'rgba(55,55,55,0.22)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    bctx.fillStyle = g;
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 0.7 + Math.random() * 1.8;
    const sparkle = Math.random() > 0.85;
    ctx.fillStyle = sparkle ? 'rgba(255,255,255,0.85)' : 'rgba(202, 218, 236, 0.28)';
    ctx.fillRect(x, y, r, r);
    bctx.fillStyle = sparkle ? 'rgba(250,250,250,0.65)' : 'rgba(60,60,60,0.25)';
    bctx.fillRect(x, y, r, r);
  }

  return {
    map: finalizeTexture(canvas, { repeat: [2, 2] }),
    bumpMap: finalizeTexture(bumpC, { srgb: false, repeat: [2, 2] }),
  };
}

/**
 * Cozy woven cabin rug texture for inside the miniature cabin room
 */
export function createCabinRugTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = '#7d2820';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#e8cba0';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 220, 220);
  ctx.strokeStyle = '#c88c38';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, 184, 184);

  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(128, 62);
  ctx.lineTo(186, 128);
  ctx.lineTo(128, 194);
  ctx.lineTo(70, 128);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2d4c3b';
  ctx.beginPath();
  ctx.moveTo(128, 86);
  ctx.lineTo(162, 128);
  ctx.lineTo(128, 170);
  ctx.lineTo(94, 128);
  ctx.closePath();
  ctx.fill();

  return finalizeTexture(canvas);
}

/**
 * Cut-wood concentric tree growth rings texture for tree stump & firewood ends
 */
export function createTreeRingTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = '#caa274';
  ctx.fillRect(0, 0, 256, 256);

  for (let r = 122; r >= 6; r -= 7) {
    ctx.strokeStyle = r % 14 === 0 ? 'rgba(112, 68, 34, 0.55)' : 'rgba(150, 98, 52, 0.35)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.25) {
      const wobble = 1 + 0.04 * Math.sin(a * 4 + r * 0.2);
      const px = 128 + Math.cos(a) * r * wobble;
      const py = 128 + Math.sin(a) * r * wobble;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(64, 38, 18, 0.58)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const a = i * 1.6 + 0.4;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110);
    ctx.stroke();
  }
  return finalizeTexture(canvas);
}

/**
 * Engraved brushed brass museum showcase nameplate for front of the walnut plinth
 * Supports dynamic Traditional ('四 季 微 觀') & Simplified ('四 季 微 观') text!
 */
export function createBrassPlaqueTexture(titleText = '四 季 微 觀') {
  const { canvas, ctx } = createCanvas(512, 128);

  const grad = ctx.createLinearGradient(0, 0, 512, 128);
  grad.addColorStop(0, '#a68246');
  grad.addColorStop(0.35, '#dfbe78');
  grad.addColorStop(0.55, '#c29c56');
  grad.addColorStop(0.85, '#e8ca86');
  grad.addColorStop(1, '#8c6932');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  for (let i = 0; i < 240; i++) {
    const y = Math.random() * 128;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,248,225,0.08)' : 'rgba(55,36,12,0.08)';
    ctx.fillRect(0, y, 512, 1);
  }

  ctx.strokeStyle = 'rgba(42, 26, 8, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 492, 108);

  const rivets = [[24, 24], [488, 24], [24, 104], [488, 104]];
  for (const [rx, ry] of rivets) {
    ctx.fillStyle = '#4a3210';
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2da9d';
    ctx.beginPath();
    ctx.arc(rx - 1.5, ry - 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#2d1c08';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 38px "Noto Serif TC", Georgia, serif';
  ctx.fillText(titleText, 256, 52);
  ctx.font = '600 17px Georgia, serif';
  ctx.fillStyle = 'rgba(45, 28, 8, 0.82)';
  ctx.fillText('FOUR SEASONS DIORAMA · MMXXVI', 256, 92);

  return finalizeTexture(canvas);
}
