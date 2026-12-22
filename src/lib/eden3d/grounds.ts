import {
  BEARINGS, POND_LEVEL, RINGS, TENNIS, driveEdge, lowerPond, openGround, pondOutlines, terrainHeight, upperPond,
  type Point,
} from "./landscape";
import { COURT } from "./house";
import { MAT, Mesh, cross, normalize, seededRandom, type Vec3 } from "./mesh";

/** Must match the layout drawn in the ground shader (see `ground()` in shaders.ts). */
const ISLAND = { x: 1, z: 26.5 };
const POOL = { x: -3, z: -31 };
const SPA = { x: -14, z: -28 };

/** Ground sheet: even rings around the house, then the surveyed rings out to the mountains. */
export function buildTerrain(m: Mesh, detail: number) {
  const sheet = (angles: number[], radii: number[]) => {
    const columns = angles.length;
    const points = radii.map((r) => angles.map((degrees): Vec3 => {
      const angle = (degrees * Math.PI) / 180;
      const x = Math.sin(angle) * r;
      const z = -Math.cos(angle) * r;
      return [x, terrainHeight(x, z), z];
    }));
    const normals = points.map((row, i) => row.map((_, j) => {
      const outer = points[Math.min(i + 1, points.length - 1)][j];
      const inner = points[Math.max(i - 1, 0)][j];
      // The first and last columns are the same bearing.
      const right = row[j === columns - 1 ? 1 : j + 1];
      const left = row[j === 0 ? columns - 2 : j - 1];
      const n = normalize(cross(
        [right[0] - left[0], right[1] - left[1], right[2] - left[2]],
        [outer[0] - inner[0], outer[1] - inner[1], outer[2] - inner[2]],
      ));
      return i === 0 && radii[0] === 0 ? ([0, 1, 0] as Vec3) : n[1] < 0 ? ([-n[0], -n[1], -n[2]] as Vec3) : n;
    }));
    for (let i = 0; i < radii.length - 1; i += 1) {
      for (let j = 0; j < columns - 1; j += 1) {
        for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) {
          m.vertex(points[a][b], normals[a][b], points[a][b][0], points[a][b][2], { mat: MAT.ground });
        }
      }
    }
  };
  const columns = Math.round(150 * detail);
  const step = 3.4 / detail;
  const close = Array.from({ length: Math.round(126 / step) }, (_, i) => i * step);
  sheet(
    Array.from({ length: columns + 1 }, (_, i) => (i / columns) * 360),
    [...close, 126, 134, 143, 153, 164, 176, 184],
  );
  sheet(BEARINGS, RINGS);
}

/** Low stone walls, lanterns, urns, terrace furniture. */
export function buildDetails(m: Mesh) {
  const ringWall = (x: number, z: number, r: number, h: number, thickness: number, start = 0, sweep = Math.PI * 2) => {
    m.frustum(x, z, r, r, -0.2, h, MAT.stone, 28, false, start, sweep);
    m.frustum(x, z, r - thickness, r - thickness, -0.2, h, MAT.stone, 28, false, start, sweep);
    for (let i = 0; i < 28; i += 1) {
      const a = start + (i / 28) * sweep;
      const b = start + ((i + 1) / 28) * sweep;
      const p = (angle: number, radius: number): Vec3 => [x + Math.cos(angle) * radius, h, z + Math.sin(angle) * radius];
      m.face([p(a, r), p(b, r), p(b, r - thickness), p(a, r - thickness)], [0, 1, 0], { mat: MAT.stone });
    }
    m.snowRing(x, h - 0.01, z, r - thickness / 2, thickness * 1.12, 0.24, start, sweep);
  };
  ringWall(ISLAND.x, ISLAND.z, 3.3, 0.55, 0.45);
  ringWall(SPA.x, SPA.z, 4.6, 0.8, 0.5, 2.2, 3.6);
  ringWall(5.5, -34.5, 4.4, 0.7, 0.5, -1, 3);
  // Snow heaped inside the island, over the closed spa, and on the pool cover.
  m.snowCap(ISLAND.x, 0.2, ISLAND.z, 2.95, 0.65, 32);
  m.snowCap(SPA.x, 0.02, SPA.z, 2.3, 0.42, 28);
  const edge = (w: number, d: number, y: number): Vec3[] => [[-w, y, -d], [w, y, -d], [w, y, d], [-w, y, d]].map(([x, h, z]) => [POOL.x + x, h, POOL.z + z]);
  m.slab(edge(4.1, 7.7, 0.5), MAT.stone, 0.6, 0);
  m.snow(edge(3.5, 7.1, 0.5), 0.14);

  for (const [x, z] of lanternSpots) {
    m.frustum(x, z, 0.24, 0.16, 0, 1.05, MAT.stone, 8);
    m.frustum(x, z, 0.17, 0.2, 1.05, 1.5, MAT.lantern, 6, true);
    m.frustum(x, z, 0.28, 0.02, 1.5, 1.75, MAT.dark, 6, true);
    m.snowCap(x, 1.6, z, 0.27, 0.26, 10);
  }

  // Tennis court fence posts and net.
  m.at(TENNIS.x, terrainHeight(TENNIS.x, TENNIS.z), TENNIS.z, -TENNIS.turn, () => {
    for (let i = 0; i <= 8; i += 1) {
      for (const x of [-9, 9]) m.box(x - 0.05, x + 0.05, 0, 3, i * 4.25 - 17.05, i * 4.25 - 16.95, MAT.dark);
      for (const z of [-17, 17]) m.box(i * 2.25 - 9.05, i * 2.25 - 8.95, 0, 3, z - 0.05, z + 0.05, MAT.dark);
    }
    for (const y of [1.5, 2.95]) {
      for (const x of [-9, 9]) m.box(x - 0.03, x + 0.03, y, y + 0.05, -17, 17, MAT.dark);
      for (const z of [-17, 17]) m.box(-9, 9, y, y + 0.05, z - 0.03, z + 0.03, MAT.dark);
    }
    // Stone seating corner on the house side.
    ringWall(13.4, 0, 4, 0.7, 0.5, -1.4, 2.8);
    m.disc(13, 0.74, 0, 0.75, MAT.wood, 14);
    m.snowCap(13, 0.75, 0, 0.74, 0.24);
  });

  // The timber dock on the lower pond.
  m.at(-37.6, POND_LEVEL.lower, 88.8, Math.atan2(-11.2, 5.7), () => {
    m.box(-0.8, 0.8, 0.35, 0.5, -6.6, 6.2, MAT.wood);
    m.snow([[-0.8, 0.5, -6.6], [0.8, 0.5, -6.6], [0.8, 0.5, 6.2], [-0.8, 0.5, 6.2]], 0.22);
    for (const z of [-5.6, -1.8, 2, 5.8]) {
      for (const x of [-0.75, 0.75]) m.frustum(x, z, 0.1, 0.1, -1, 0.75, MAT.wood, 6);
    }
  });

  // Broad stone steps down through the garden to the upper pond.
  for (let i = 0; i < 9; i += 1) {
    const x = -24.6 - i * 0.95;
    const y = terrainHeight(x, 3 + i * 0.25);
    m.box(x - 0.55, x + 0.55, y - 0.4, y + 0.12, 2 + i * 0.25, 4.4 + i * 0.25, MAT.stone);
  }
}

export const lanternSpots: [number, number][] = [
  [ISLAND.x - 3, ISLAND.z + 1.6], [ISLAND.x + 3, ISLAND.z + 1.6], [ISLAND.x, ISLAND.z - 3.3],
  [-12.8, 14.6], [-8.8, 14.6],
];

/* ---------------------------------------------------------------- trees */

/** Two triangles bent along the middle, carrying one picture from the foliage texture. */
function card(m: Mesh, root: Vec3, along: Vec3, side: Vec3, normal: Vec3, sag: number, surface: { mat: number; a?: number; seed: number }) {
  const at = (u: number, v: number): Vec3 => [
    root[0] + along[0] * v + side[0] * u, root[1] + along[1] * v + side[1] * u - sag * v * v, root[2] + along[2] * v + side[2] * u,
  ];
  for (const [v0, v1] of [[0, 0.5], [0.5, 1]]) {
    for (const [u, v] of [[-1, v0], [1, v0], [1, v1], [-1, v0], [1, v1], [-1, v1]]) {
      m.vertex(at(u, v), normal, u * 0.5 + 0.5, v, surface);
    }
  }
}

/**
 * Evergreen, one unit tall. Each bough droops under its snow and carries smaller ones to either side, so the tree
 * is built of clumps rather than shelves. `airy` opens it up like a white pine.
 */
export function buildConifer(m: Mesh, tiers: number, boughs: number, airy = 0) {
  const random = seededRandom(tiers * 31 + boughs);
  m.frustum(0, 0, 0.015, 0.002, 0, 0.95, MAT.bark, 6);
  const sprig = (root: Vec3, angle: number, length: number, lift: number, f: number) => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const width = Math.max(length * 0.34, 0.012);
    const roll = (random() - 0.5) * 1.3;
    card(
      m, root, [c * length, lift * length, s * length], [-s * width, roll * width, c * width],
      normalize([c * 0.85 - s * roll * 0.4, 0.60 + f * 0.2, s * 0.85 + c * roll * 0.4]),
      length * (0.42 - airy * 0.16), { mat: MAT.needles, seed: Math.floor(random() * 255) },
    );
  };
  const total = tiers * boughs;
  for (let b = 0; b < total; b += 1) {
    // Boughs climb the trunk in a loose spiral, crowded and short towards the top.
    const f = ((b + random()) / total) ** 1.12;
    const y = 0.06 + airy * 0.16 + (0.89 - airy * 0.16) * f;
    const clump = airy ? 0.72 + 0.4 * Math.sin(f * 34 + 1) : 1;
    const length = ((0.215 + airy * 0.03) * (1 - f) ** (0.82 - airy * 0.3) + 0.02) * (0.68 + random() * 0.5) * clump;
    const angle = b * 2.39996 + random() * 0.7;
    const lift = 0.05 + airy * 0.3 + f * 0.55 + (random() - 0.5) * 0.25;
    const root: Vec3 = [0, y, 0];
    sprig(root, angle, length, lift, f);
    if (length < 0.05) continue;
    for (const side of [-1, 1]) {
      const t = 0.32 + random() * 0.25;
      const at: Vec3 = [Math.cos(angle) * length * t, y + lift * length * t - length * (0.42 - airy * 0.16) * t * t, Math.sin(angle) * length * t];
      sprig(at, angle + side * (0.55 + random() * 0.4), length * (0.42 + random() * 0.2), lift - 0.12, f);
    }
  }
}

/** A bush, one unit tall: leafy cards over a dome. */
export function buildShrub(m: Mesh) {
  const random = seededRandom(9);
  for (let i = 0; i < 30; i += 1) {
    const height = 0.12 + 0.72 * (i / 29);
    const angle = i * 2.4;
    const r = 0.44 * Math.sqrt(1 - height * height * 0.95);
    const spot: Vec3 = [Math.cos(angle) * r, height, Math.sin(angle) * r];
    const n = normalize([spot[0], height * 0.9, spot[2]]);
    const seed = Math.floor(random() * 255);
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      m.vertex(spot, n, u, v, { mat: MAT.leafCard, a: 235, b: 90, seed });
    }
  }
}

/** A tuft of reeds or tall grass, one unit high. */
export function buildReeds(m: Mesh) {
  for (let i = 0; i < 3; i += 1) {
    const angle = (i / 3) * Math.PI + 0.3;
    card(m, [0, 0, 0], [0, 1, 0], [Math.cos(angle) * 0.5, 0, Math.sin(angle) * 0.5], [0, 1, 0], 0, { mat: MAT.reeds, seed: i * 80 });
  }
}

/** A field boulder, one unit across, half sunk in the ground. */
export function buildBoulder(m: Mesh) {
  const random = seededRandom(77);
  const sides = 9;
  const rows = 5;
  const grid = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: sides }, (_, s): Vec3 => {
    const polar = (r / rows) * Math.PI * 0.62;
    const angle = (s / sides) * Math.PI * 2;
    const bump = r === 0 ? 0.92 : 0.82 + random() * 0.32;
    return [Math.sin(polar) * Math.cos(angle) * 0.62 * bump, Math.cos(polar) * 0.46 * bump, Math.sin(polar) * Math.sin(angle) * 0.48 * bump];
  }));
  for (let r = 0; r < rows; r += 1) {
    for (let s = 0; s < sides; s += 1) {
      const next = (s + 1) % sides;
      for (const p of [grid[r][s], grid[r + 1][s], grid[r + 1][next], grid[r][s], grid[r + 1][next], grid[r][next]]) {
        m.vertex(p, normalize([p[0] * 1.4, p[1] + 0.12, p[2] * 1.6]), p[0] + p[1], p[2] - p[1], { mat: MAT.rock });
      }
    }
  }
}

/** A flat card that always faces you, showing a tree pictured at load; see `bakeTrees` in scene.ts. */
export function buildBillboard(m: Mesh, firstPicture: number) {
  for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
    m.vertex([u - 0.5, v, 0], [0, 1, 0], u, v, { mat: MAT.billboard, a: firstPicture });
  }
}

/**
 * A bare maple or birch, one unit tall: a leader with limbs that sweep up and out from it, each carrying
 * finer branches and, at the ends, sprays of twigs from the foliage texture. `spread` sets the crown's width.
 */
export function buildHardwood(m: Mesh, seed: number, spread: number) {
  const random = seededRandom(seed);
  const along = (a: Vec3, d: Vec3, k: number): Vec3 => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k];
  const limb = (from: Vec3, to: Vec3, r0: number, r1: number, sides: number) => {
    const direction = normalize([to[0] - from[0], to[1] - from[1], to[2] - from[2]]);
    const side = normalize(cross(direction, Math.abs(direction[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]));
    const other = cross(direction, side);
    const rim = (i: number, base: Vec3, r: number): [Vec3, Vec3] => {
      const angle = (i / sides) * Math.PI * 2;
      const n = along(along([0, 0, 0], side, Math.cos(angle)), other, Math.sin(angle));
      return [along(base, n, r), n];
    };
    for (let i = 0; i < sides; i += 1) {
      const corners = [rim(i, from, r0), rim(i + 1, from, r0), rim(i + 1, to, r1), rim(i, to, r1)];
      for (const c of [0, 1, 2, 0, 2, 3]) m.vertex(corners[c][0], corners[c][1], i, corners[c][0][1], { mat: MAT.bark });
    }
  };
  const spray = (from: Vec3, direction: Vec3, length: number) => {
    const roll = random() * Math.PI;
    const side = normalize(cross(direction, [0.3, 1, 0.2]));
    const other = cross(direction, side);
    const across = along(along([0, 0, 0], side, Math.cos(roll)), other, Math.sin(roll));
    const width = length * 0.46;
    card(
      m, from, along([0, 0, 0], direction, length), along([0, 0, 0], across, width),
      normalize([direction[0] * 0.5, 0.75, direction[2] * 0.5]), 0, { mat: MAT.twigs, seed: Math.floor(random() * 255) },
    );
  };

  // The leader wanders a little on its way up.
  const spine: Vec3[] = [[0, 0, 0]];
  for (let i = 1; i <= 7; i += 1) spine.push([(random() - 0.5) * 0.022 * i ** 0.5, (i / 7) * 0.74, (random() - 0.5) * 0.022 * i ** 0.5]);
  const thick = (y: number) => 0.0165 * (1 - y) ** 0.85 + 0.0012;
  for (let i = 0; i < 7; i += 1) limb(spine[i], spine[i + 1], thick(spine[i][1]) * (i ? 1 : 1.35), thick(spine[i + 1][1]), 6);
  spray(spine[7], [0, 1, 0], 0.14);

  const limbs = 27;
  for (let i = 0; i < limbs; i += 1) {
    const f = i / (limbs - 1);
    const y = 0.15 + 0.55 * f ** 0.95;
    const at = (y / 0.74) * 7;
    const base = spine[Math.floor(at)];
    const next = spine[Math.min(7, Math.floor(at) + 1)];
    const t = at % 1;
    let from: Vec3 = [base[0] + (next[0] - base[0]) * t, y, base[2] + (next[2] - base[2]) * t];
    const angle = i * 2.39996 + random() * 0.5;
    const length = spread * Math.sin(Math.PI * (0.20 + 0.72 * f)) ** 0.8 * (0.8 + random() * 0.4);
    let rise = 0.55 + f * 0.55 + (random() - 0.5) * 0.2;
    let radius = thick(y) * 0.52;
    for (let part = 0; part < 4; part += 1) {
      rise += 0.09;
      const sway = angle + (random() - 0.5) * 0.45;
      const direction: Vec3 = [Math.cos(sway) * Math.cos(rise), Math.sin(rise), Math.sin(sway) * Math.cos(rise)];
      const to = along(from, direction, length / 4);
      const end = Math.max(0.0008, radius * 0.66);
      limb(from, to, radius, end, part < 2 ? 4 : 3);
      for (const turn of part ? [-1, 1] : [1]) {
        const off = sway + turn * (0.55 + random() * 0.5);
        const lift = rise + (random() - 0.35) * 0.6;
        const out: Vec3 = [Math.cos(off) * Math.cos(lift), Math.sin(lift), Math.sin(off) * Math.cos(lift)];
        const reach = length * (0.42 - part * 0.05);
        const start = along(from, direction, (length / 4) * (0.3 + random() * 0.6));
        const tip = along(start, out, reach * 0.5);
        limb(start, tip, end * 0.55, 0.0007, 3);
        spray(along(start, out, reach * 0.25), out, reach * 0.95);
      }
      from = to;
      radius = end;
      if (part === 3) spray(along(to, direction, -length * 0.06), direction, length * 0.46);
    }
  }
}

/* ------------------------------------------------------------- planting */

/**
 * x, y, z, height, turn, tint 0-1, width, kind. Kinds: 0 plain, 1 blue spruce, 2 birch, 3 red maple,
 * 4 evergreen shrub, 5 purple-leaved, 6 flowering shrub.
 */
export type Planting = number[];

export interface Plantings {
  conifers: Planting[];
  pines: Planting[];
  farConifers: Planting[];
  farHardwoods: Planting[];
  hardwoods: Planting[];
  shrubs: Planting[];
  reeds: Planting[];
  boulders: Planting[];
}

/** Specimen trees, placed from the aerial photograph: x, z, height, kind. */
const LAWN_HARDWOODS = [
  [-82.4, 19.5, 9, 0], [-88.9, 66.1, 8.5, 0], [-27.5, 18.5, 12, 2], [-24.5, 24.5, 11, 2], [-28.5, 24, 10, 2],
  [-15.5, 17.8, 7, 0], [-29, -14, 12, 0], [-24.5, -21, 9.5, 5], [81.8, 150, 9, 0], [22, 47, 9, 3], [-33.7, -33, 8, 3],
  [15.5, -22, 9.5, 0], [-6.5, 50, 9.5, 0], [6.5, 62, 9, 3], [-4.6, 17, 6.5, 0], [35, 6, 9, 0],
  [21, -14.5, 11, 0], [-61, -13, 6, 3], [30, 34, 8, 3], [-17, 40, 8.5, 0], [-57.5, 33.5, 5, 0],
];
const LAWN_CONIFERS = [
  [-64.4, -0.3, 13, 0], [-71.4, -24.3, 12, 0], [-71.3, -16.4, 15, 0], [-29.3, 37.6, 5, 1], [41.7, 11.9, 11, 1],
  [35.5, 20.3, 9.5, 1], [43.4, 30.8, 10, 1], [34.5, 43, 8.5, 1], [41.6, 47.1, 9, 0], [56.1, 33.5, 12, 0],
  [68.1, 133.3, 12, 0], [-22.4, 15.8, 4.6, 1], [-47.8, -24.5, 6.5, 0], [48, 22, 12, 1], [-37, -44, 9, 0], [-20.5, -46, 10, 0],
];

/** `reach` is how far from the house the trees at the edge of the woods are real ones. */
export function plantTrees(density: number, reach: number): Plantings {
  const random = seededRandom(1987);
  const p: Plantings = {
    conifers: [], pines: [], farConifers: [], farHardwoods: [], hardwoods: [], shrubs: [], reeds: [], boulders: [],
  };
  const add = (list: Planting[], x: number, z: number, height: number, kind = 0, width = 1, sink = 0.05) =>
    list.push([x, terrainHeight(x, z) - sink, z, height, random() * 6.283, random(), width * (0.9 + random() * 0.2), kind]);

  // The maple in the island, and the specimen trees on the lawns.
  add(p.hardwoods, ISLAND.x, ISLAND.z, 9, 3);
  for (const [x, z, h, kind] of LAWN_HARDWOODS) add(p.hardwoods, x, z, h, kind);
  for (const [x, z, h, kind] of LAWN_CONIFERS) add(p.conifers, x, z, h, kind, 1.12);

  // Foundation planting along the front, the gallery and the terrace.
  const flowering = () => (random() < 0.3 ? 6 : random() < 0.25 ? 5 : 4);
  for (let i = 0; i < 30; i += 1) {
    const angle = -1.36 + (i / 29) * 0.95;
    const r = 15.7 - (i % 2) * 0.9;
    add(p.shrubs, COURT.x + Math.cos(angle) * r, COURT.z + Math.sin(angle) * r, 0.8 + random() * 0.55, flowering(), 1.35);
  }
  for (let i = 0; i < 18; i += 1) add(p.shrubs, -23.5 + i * 0.6, 14.4 + (i % 3) * 0.8, 0.8 + random() * 0.7, flowering(), 1.3);
  for (let i = 0; i < 14; i += 1) add(p.shrubs, 19.5 + i * 0.75, 28.8 - i * 0.12 + (i % 2) * 0.9, 0.8 + random() * 0.7, flowering(), 1.3);
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    add(p.shrubs, ISLAND.x + Math.cos(angle) * 1.9, ISLAND.z + Math.sin(angle) * 1.9, 0.8, i % 3 ? 4 : 5, 1.4);
  }
  for (let i = 0; i < 26; i += 1) {
    const angle = 0.5 + i * 0.106 + Math.PI;
    add(p.shrubs, POOL.x + Math.cos(angle) * 13.5, POOL.z - 1 + Math.sin(angle) * 14.5, 0.9 + random() * 0.7, flowering(), 1.4);
  }
  // The rock garden that falls from the house to the upper pond.
  for (let i = 0; i < 46; i += 1) {
    const x = -24.5 - random() * 9;
    const z = -9 + random() * 27;
    if (upperPond(x, z) < 2.2 || Math.abs(z - 3.5) < 1.9) continue;
    if (random() < 0.62) add(p.shrubs, x, z, 0.9 + random() * 1.3, flowering(), 1.35);
    else add(p.boulders, x, z, 1.1 + random() * 1.5, 0, 1, 0.1);
  }
  // The planted crescent beyond the pool.
  for (let i = 0; i < 16; i += 1) {
    const angle = 3.9 + i * 0.11;
    const x = POOL.x + Math.cos(angle) * 23;
    const z = POOL.z + 1 + Math.sin(angle) * 22;
    if (i % 2) add(p.shrubs, x, z, 0.7 + random() * 0.4, flowering(), 1.4);
    else add(p.boulders, x, z, 1 + random() * 0.6, 0, 1.2);
  }

  // Pond margins: field stones and a few reeds above, a thick belt of reeds below.
  const bank = (outline: Point[], out: number, each: (x: number, z: number, index: number) => void) => {
    let index = 0;
    outline.forEach(([ax, az], i) => {
      const [bx, bz] = outline[(i + 1) % outline.length];
      const length = Math.hypot(bx - ax, bz - az);
      for (let d = 0; d < length; d += 1.05) {
        const spread = out * (random() - 0.35);
        each(ax + ((bx - ax) * d) / length + ((bz - az) / length) * spread, az + ((bz - az) * d) / length - ((bx - ax) / length) * spread, index);
        index += 1;
      }
    });
  };
  bank(pondOutlines.upper, 1.6, (x, z, i) => {
    const rocky = Math.sin(i * 0.16 + 1.2) > 0.1;
    if (rocky && random() < 0.75) add(p.boulders, x, z, 0.9 + random() * 1.5, 0, 1, 0.12);
    else if (!rocky && random() < 0.5) add(p.reeds, x, z, 1.1 + random() * 0.9, 0, 1.2);
  });
  bank(pondOutlines.lower, 3.4, (x, z) => {
    if (random() < 0.8) add(p.reeds, x + random() * 1.6 - 0.8, z + random() * 1.6 - 0.8, 0.8 + random() * 1.1, 1, 1.1);
  });

  // The woods. Real trees along the edges you see up close, pictures of them everywhere else.
  const count = Math.round(13500 * density);
  for (let i = 0; i < count; i += 1) {
    // Two thirds stand towards Mansfield, where most people will be looking.
    const angle = i % 3 ? (random() - 0.5) * 2.5 + 0.05 : random() * Math.PI * 2;
    const r = 30 + (i % 3 ? 1150 : 520) * random() ** 1.7;
    const x = Math.sin(angle) * r;
    const z = -Math.cos(angle) * r;
    if (r < 250) {
      const open = openGround(x, z);
      if (open > -1 || driveEdge(x, z) < 3 || upperPond(x, z) < 3 || lowerPond(x, z) < 13) continue;
      // Fewer trunks deep in the woods, where nobody can see them.
      if (open < -14 && random() < 0.35) continue;
      const edge = open > -9 && r < reach && random() < 0.5 * density;
      const evergreen = random() < (z < -20 ? 0.72 : 0.5);
      const height = (evergreen ? 11 : 11) + 10 * random() ** 1.4;
      if (evergreen) add(edge ? (random() < 0.35 ? p.pines : p.conifers) : p.farConifers, x, z, height, 0, 0.95 + random() * 0.4);
      else add(edge ? p.hardwoods : p.farHardwoods, x, z, height, random() < 0.25 ? 2 : 0);
    } else if (random() < 0.55) add(p.farConifers, x, z, 10 + 15 * random() ** 1.5, 0, 1 + random() * 0.45);
    else add(p.farHardwoods, x, z, 12 + random() * 8, 0, 1.25);
  }
  // Nearest first, so the graphics chip can skip whatever they hide.
  for (const list of [p.farConifers, p.farHardwoods]) list.sort((a, b) => Math.hypot(a[0], a[2]) - Math.hypot(b[0], b[2]));
  return p;
}
