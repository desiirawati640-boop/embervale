// EMBERVALE terrain: biomes, scattered nature, colliders and pickups.
// Deterministic (seeded) so the map always matches the world.

import { WORLD, LAKE, LANDMARKS, HOUSES, VILLAGE } from "./config.js";

// Small seeded RNG so every visit grows the same vale.
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Smooth value-noise for terrain patches.
function hash2(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const dist = (x, y, p) => Math.hypot(x - p.x, y - p.y);

// Which biome a point belongs to — the map and the ground share this.
export function biomeAt(x, y) {
  const lakeD = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2;
  if (lakeD < 1) return "water";
  if (lakeD < 1.35) return "shore";
  if (y > 3420 - noise(x * 0.002, 7) * 160) return x < 2100 ? "sea" : "shore";
  if (x < 1500 && y < 1250) return "snow";
  if (x > 3700 && y > 1250 && y < 2500) return "desert";
  if (x > 3300 && y >= 2350) return "marsh";
  if (x > 3750 && y < 1250) return "hills";
  if (x < 1850 && y < 2100) return "forest";
  if (x < 1500 && y >= 2900) return "coast";
  return "meadow";
}

export const BIOME_COLORS = {
  meadow: ["#69b44c", "#5da544", "#77c257"],
  forest: ["#3e7d3a", "#356e32", "#478a40"],
  snow: ["#eef4f8", "#e2ecf3", "#f7fbfd"],
  desert: ["#e8c87a", "#deb968", "#f2d68e"],
  hills: ["#9aa05c", "#8b9152", "#a8ae6c"],
  marsh: ["#5d8a5e", "#517c54", "#6b986a"],
  coast: ["#ecd9a0", "#e3cd8d", "#f4e4b4"],
  shore: ["#e8d49a", "#ddc88c", "#f0dda8"],
  water: ["#3d8bc2", "#3580b4", "#4696cc"],
  sea: ["#2e7ab8", "#28709f", "#3790c8"],
};

export function isWater(x, y) {
  const b = biomeAt(x, y);
  return b === "water" || b === "sea";
}

// Build all static scenery + colliders + pickups once at load.
export function buildWorld() {
  const rng = makeRng(20261224);
  const trees = [], rocks = [], flowers = [], tufts = [], cacti = [], crystals = [], reeds = [];
  const colliders = []; // {x, y, r}

  const clearOf = (x, y, r) => {
    if (dist(x, y, VILLAGE) < 430) return false;
    for (const lm of LANDMARKS) if (Math.hypot(x - lm.x, y - lm.y) < r + 150) return false;
    return true;
  };

  for (let i = 0; i < 1500; i++) {
    const x = 90 + rng() * (WORLD.w - 180), y = 90 + rng() * (WORLD.h - 180);
    const b = biomeAt(x, y);
    if (b === "water" || b === "sea") continue;
    const roll = rng();
    if ((b === "forest" && roll < 0.85) || (b === "meadow" && roll < 0.30) ||
        (b === "snow" && roll < 0.45) || (b === "marsh" && roll < 0.35) ||
        (b === "hills" && roll < 0.22)) {
      if (!clearOf(x, y, 26)) continue;
      const pine = b === "forest" || b === "snow";
      trees.push({ x, y, s: 0.8 + rng() * 0.7, pine, snow: b === "snow", sway: rng() * 6.28 });
      colliders.push({ x, y: y + 6, r: 17 });
    } else if (b === "desert" && roll < 0.4) {
      if (!clearOf(x, y, 20)) continue;
      cacti.push({ x, y, s: 0.7 + rng() * 0.8 });
      colliders.push({ x, y, r: 15 });
    } else if (roll < 0.52) {
      if (!clearOf(x, y, 18)) continue;
      rocks.push({ x, y, s: 0.6 + rng() * 1.1, rot: rng() * 6.28, grey: b === "snow" || b === "hills" });
      colliders.push({ x, y, r: 20 });
    } else if (b === "marsh" || b === "shore") {
      reeds.push({ x, y, s: 0.8 + rng() * 0.7, sway: rng() * 6.28 });
    } else if (roll < 0.78) {
      flowers.push({ x, y, c: ["#ff6b9d", "#ffd93d", "#ffffff", "#c084fc", "#ff8c42"][Math.floor(rng() * 5)] });
    } else {
      tufts.push({ x, y, s: 0.7 + rng() * 0.8, dry: b === "desert" || b === "hills" });
    }
  }

  // Crystal clusters around the mine, glowing a little.
  for (let i = 0; i < 26; i++) {
    const a = rng() * 6.28, d = 120 + rng() * 320;
    const x = 4350 + Math.cos(a) * d, y = 820 + Math.sin(a) * d * 0.8;
    crystals.push({ x, y, s: 0.6 + rng() * 1.2, hue: rng() < 0.5 ? "#7dd3fc" : "#c084fc" });
    colliders.push({ x, y, r: 16 });
  }

  // Village houses, well, stalls and lamps are solid.
  for (const [hx, hy, , hw, hh] of HOUSES) colliders.push({ x: hx, y: hy + 10, r: Math.max(hw, hh) * 0.42 });
  colliders.push({ x: VILLAGE.x, y: VILLAGE.y + 60, r: 42 }); // the well
  for (const lm of LANDMARKS) {
    if (lm.kind === "lake" || lm.kind === "oasis") continue;
    colliders.push({ x: lm.x, y: lm.y, r: lm.kind === "ruins" ? 60 : 52 });
  }

  // Pickups: coins along roads and in odd corners, moonpetals for Sana.
  const pickups = [];
  const coinSpots = [
    [2150, 1750], [1700, 1350], [3050, 1500], [3450, 1050], [3300, 1950],
    [3950, 1900], [3050, 2450], [3500, 2620], [2050, 2450], [2600, 1400],
    [2600, 900], [4450, 1700], [4400, 1980], [720, 800], [1420, 1120],
    [4350, 1020], [3850, 2920], [880, 2980], [1650, 2380], [2600, 2050],
  ];
  for (const [x, y] of coinSpots) pickups.push({ kind: "coin", x, y, taken: false, bob: rng() * 6.28 });
  const petalSpots = [[2250, 2550], [1950, 2250], [3000, 2550], [3350, 1750], [2400, 1550], [2900, 1200], [1750, 1950], [3200, 2950]];
  for (const [x, y] of petalSpots) pickups.push({ kind: "petal", x, y, taken: false, bob: rng() * 6.28 });

  return { trees, rocks, flowers, tufts, cacti, crystals, reeds, colliders, pickups };
}

// Push a circle out of colliders, water and the world edge (mountains).
export function collide(world, p, r) {
  p.x = Math.max(70, Math.min(WORLD.w - 70, p.x));
  p.y = Math.max(80, Math.min(WORLD.h - 60, p.y));
  for (const c of world.colliders) {
    const dx = p.x - c.x, dy = p.y - c.y;
    const d2 = dx * dx + dy * dy, min = r + c.r;
    if (d2 < min * min && d2 > 0.01) {
      const d = Math.sqrt(d2);
      p.x = c.x + (dx / d) * min;
      p.y = c.y + (dy / d) * min;
    }
  }
  if (isWater(p.x, p.y)) {
    // Slide back toward the nearest dry step.
    for (let t = 1; t <= 8; t++) {
      const nx = p.x - p.vx * 0.016 * t, ny = p.y - p.vy * 0.016 * t;
      if (!isWater(nx, ny)) { p.x = nx; p.y = ny; break; }
    }
  }
}
