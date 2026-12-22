/** A tiny mesh builder: everything in the scene is generated from these primitives at load. */

export type Vec3 = [number, number, number];

/** Surface types; the fragment shader draws each one procedurally. Keep in step with shaders.ts. */
export const MAT = {
  siding: 0,
  trim: 1,
  shingle: 2,
  metal: 3,
  stone: 4,
  window: 5,
  archWindow: 6,
  roundWindow: 7,
  door: 8,
  garageDoor: 9,
  ground: 10,
  bark: 11,
  needles: 12,
  leafCard: 13,
  reeds: 14,
  lantern: 15,
  dark: 17,
  wood: 18,
  rock: 19,
  billboard: 20,
  snow: 21,
  twigs: 22,
} as const;

/** 3 floats position, 4 signed bytes normal, 2 floats uv, 4 bytes (material, a, b, seed). */
export const STRIDE = 28;

export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const normalize = (a: Vec3): Vec3 => {
  const length = Math.hypot(...a) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};

/** Deterministic random numbers, so the estate looks the same on every visit. */
export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Surface {
  mat: number;
  a?: number;
  b?: number;
  seed?: number;
}

export class Mesh {
  private bytes = new ArrayBuffer(1 << 16);
  private view = new DataView(this.bytes);
  private origin = { x: 0, y: 0, z: 0, sin: 0, cos: 1 };
  count = 0;

  /** Runs `build` in a frame moved to (x, y, z) and turned by `yaw` around the vertical. */
  at(x: number, y: number, z: number, yaw: number, build: () => void) {
    const parent = this.origin;
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    this.origin = {
      x: parent.x + x * parent.cos + z * parent.sin,
      y: parent.y + y,
      z: parent.z - x * parent.sin + z * parent.cos,
      sin: parent.sin * cos + parent.cos * sin,
      cos: parent.cos * cos - parent.sin * sin,
    };
    build();
    this.origin = parent;
  }

  vertex(p: Vec3, n: Vec3, u: number, v: number, { mat, a = 0, b = 0, seed = 0 }: Surface) {
    const offset = this.count * STRIDE;
    if (offset + STRIDE > this.bytes.byteLength) {
      const bigger = new ArrayBuffer(this.bytes.byteLength * 2);
      new Uint8Array(bigger).set(new Uint8Array(this.bytes));
      this.bytes = bigger;
      this.view = new DataView(bigger);
    }
    const { x, y, z, sin, cos } = this.origin;
    const { view } = this;
    view.setFloat32(offset, x + p[0] * cos + p[2] * sin, true);
    view.setFloat32(offset + 4, y + p[1], true);
    view.setFloat32(offset + 8, z - p[0] * sin + p[2] * cos, true);
    view.setInt8(offset + 12, (n[0] * cos + n[2] * sin) * 127);
    view.setInt8(offset + 13, n[1] * 127);
    view.setInt8(offset + 14, (n[2] * cos - n[0] * sin) * 127);
    view.setFloat32(offset + 16, u, true);
    view.setFloat32(offset + 20, v, true);
    view.setUint8(offset + 24, mat);
    view.setUint8(offset + 25, a);
    view.setUint8(offset + 26, b);
    view.setUint8(offset + 27, seed);
    this.count += 1;
  }

  /** A flat convex polygon facing roughly towards `toward`, textured in metres. */
  face(points: Vec3[], toward: Vec3, surface: Surface) {
    let n = normalize(cross(sub(points[1], points[0]), sub(points[2], points[0])));
    if (dot(n, toward) < 0) n = [-n[0], -n[1], -n[2]];
    const right = Math.abs(n[1]) > 0.999 ? ([1, 0, 0] as Vec3) : normalize(cross([0, 1, 0], n));
    const up = cross(n, right);
    for (let i = 1; i < points.length - 1; i += 1) {
      for (const p of [points[0], points[i], points[i + 1]]) {
        this.vertex(p, n, dot(p, right), dot(p, up), surface);
      }
    }
  }

  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: number) {
    const s = { mat };
    this.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], s);
    this.face([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1], s);
    this.face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], s);
    this.face([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0], s);
    this.face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], s);
    this.face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], s);
  }

  /** Settled snow on a sloping polygon: deep in the middle, rounding off towards every edge but the ridge. */
  snow(points: Vec3[], depth: number) {
    const top = Math.max(...points.map((p) => p[1]));
    let n = normalize(cross(sub(points[1], points[0]), sub(points[2], points[0])));
    if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
    const count = points.length;
    const isRidge = (i: number) => points[i][1] > top - 0.05 && points[(i + 1) % count][1] > top - 0.05;
    const middle = points.reduce<Vec3>((m, p) => [m[0] + p[0] / count, m[1] + p[1] / count, m[2] + p[2] / count], [0, 0, 0]);
    // For each edge, the direction in the roof plane that leads inwards from it.
    const inward = points.map((p, i) => {
      const side = normalize(cross(n, sub(points[(i + 1) % count], p)));
      return dot(side, sub(middle, p)) < 0 ? (side.map((v) => -v) as Vec3) : side;
    });
    const steps = [[0, 0.02], [0.03, 0.45], [0.12, 0.78], [0.30, 0.95], [0.62, 1]];
    const rings = steps.map(([inset, rise]) => points.map((p, i): Vec3 => {
      // Where this corner lands once both of its edges have moved in.
      const before = (i + count - 1) % count;
      const a = isRidge(before) ? 0 : inset;
      const b = isRidge(i) ? 0 : inset;
      const share = dot(inward[before], inward[i]);
      const k = 1 / Math.max(0.15, 1 - share * share);
      const u = (a - b * share) * k;
      const v = (b - a * share) * k;
      return [0, 1, 2].map((c) => p[c] + inward[before][c] * u + inward[i][c] * v + (c === 1 ? depth * rise : 0)) as Vec3;
    }));
    const surface = { mat: MAT.snow };
    for (let ring = 0; ring < rings.length - 1; ring += 1) {
      for (let i = 0; i < count; i += 1) {
        if (isRidge(i)) continue;
        const j = (i + 1) % count;
        const tilt = (level: number): Vec3 => {
          const lean = [1.6, 1.1, 0.5, 0.16, 0][level];
          return normalize([n[0] - inward[i][0] * lean, n[1] - inward[i][1] * lean, n[2] - inward[i][2] * lean]);
        };
        for (const [r, c] of [[ring, i], [ring, j], [ring + 1, j], [ring, i], [ring + 1, j], [ring + 1, i]]) {
          this.vertex(rings[r][c], tilt(r), 0, 0, surface);
        }
      }
    }
    const crown = rings[rings.length - 1];
    for (let i = 1; i < count - 1; i += 1) for (const p of [crown[0], crown[i], crown[i + 1]]) this.vertex(p, n, 0, 0, surface);
  }

  /** A soft cap of snow on something round. */
  snowCap(x: number, y: number, z: number, r: number, depth: number, sides = 14) {
    const rows = 4;
    const at = (row: number, side: number): [Vec3, Vec3] => {
      const polar = (row / rows) * Math.PI * 0.5;
      const angle = (side / sides) * Math.PI * 2;
      const [s, c] = [Math.sin(polar), Math.cos(polar)];
      return [
        [x + Math.cos(angle) * s * r, y + c * depth, z + Math.sin(angle) * s * r],
        normalize([Math.cos(angle) * s * depth, c * r, Math.sin(angle) * s * depth]),
      ];
    };
    for (let row = 0; row < rows; row += 1) {
      for (let side = 0; side < sides; side += 1) {
        for (const [a, b] of [[row, side], [row + 1, side], [row + 1, side + 1], [row, side], [row + 1, side + 1], [row, side + 1]]) {
          this.vertex(...at(a, b), 0, 0, { mat: MAT.snow });
        }
      }
    }
  }

  /** A rounded ridge of snow along the top of a curved wall. */
  snowRing(x: number, y: number, z: number, r: number, width: number, depth: number, start = 0, sweep = Math.PI * 2) {
    const sides = 40;
    const at = (side: number, step: number): [Vec3, Vec3] => {
      const angle = start + (side / sides) * sweep;
      const over = (step / 5) * Math.PI;
      const out = Math.cos(over);
      const radius = r + (out * width) / 2;
      return [
        [x + Math.cos(angle) * radius, y + Math.sin(over) * depth, z + Math.sin(angle) * radius],
        normalize([Math.cos(angle) * out, Math.sin(over) + 0.1, Math.sin(angle) * out]),
      ];
    };
    for (let side = 0; side < sides; side += 1) {
      for (let step = 0; step < 5; step += 1) {
        for (const [a, b] of [[side, step], [side + 1, step], [side + 1, step + 1], [side, step], [side + 1, step + 1], [side, step + 1]]) {
          this.vertex(...at(a, b), 0, 0, { mat: MAT.snow });
        }
      }
    }
  }

  /** A roof plane with white boards around its edges and underneath, under `snow` metres of snow. */
  slab(points: Vec3[], mat: number, thickness = 0.32, snow = mat === MAT.shingle ? 0.34 : 0) {
    if (snow) this.snow(points, snow);
    const lower = points.map(([x, y, z]): Vec3 => [x, y - thickness, z]);
    const middle = points
      .reduce<Vec3>((m, p) => [m[0] + p[0], m[1] + p[1], m[2] + p[2]], [0, 0, 0])
      .map((total) => total / points.length) as Vec3;
    this.face(points, [0, 1, 0], { mat });
    this.face(lower, [0, -1, 0], { mat: MAT.trim });
    points.forEach((p, i) => {
      const j = (i + 1) % points.length;
      const outward = sub([(p[0] + points[j][0]) / 2, p[1], (p[2] + points[j][2]) / 2], [middle[0], p[1], middle[2]]);
      this.face([p, points[j], lower[j], lower[i]], outward, { mat: MAT.trim });
    });
  }

  /** A round (or few-sided) wall or cone; `r1` = 0 gives a point. */
  frustum(
    x: number, z: number, r0: number, r1: number, y0: number, y1: number,
    mat: number, sides = 24, flat = false, start = 0, sweep = Math.PI * 2,
  ) {
    const slope = (r0 - r1) / (y1 - y0);
    const slant = Math.hypot(r0 - r1, y1 - y0);
    for (let i = 0; i < sides; i += 1) {
      const angles = [start + (i / sides) * sweep, start + ((i + 1) / sides) * sweep];
      const mid = (angles[0] + angles[1]) / 2;
      const corner = (side: number, top: number) => {
        const angle = angles[side];
        const facing = flat ? mid : angle;
        const r = top ? r1 : r0;
        this.vertex(
          [x + Math.cos(angle) * r, top ? y1 : y0, z + Math.sin(angle) * r],
          normalize([Math.cos(facing), slope, Math.sin(facing)]),
          angle * Math.max(r0, r1), top * slant, { mat },
        );
      };
      corner(0, 0); corner(1, 0); corner(1, 1);
      corner(0, 0); corner(1, 1); corner(0, 1);
    }
  }

  disc(x: number, y: number, z: number, r: number, mat: number, sides = 24) {
    const ring = Array.from({ length: sides }, (_, i): Vec3 => {
      const angle = (i / sides) * Math.PI * 2;
      return [x + Math.cos(angle) * r, y, z + Math.sin(angle) * r];
    });
    this.face(ring, [0, 1, 0], { mat });
  }

  data() {
    return new Uint8Array(this.bytes, 0, this.count * STRIDE);
  }
}
