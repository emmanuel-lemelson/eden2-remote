import { MAT, Mesh, type Vec3 } from "./mesh";

/**
 * Eden, measured by eye from the estate's aerial photos. One unit is a metre;
 * +x is right and +z is towards you when you stand in the drive facing the front door.
 */

/** Centre of the circle that the drive and the curved gallery share. */
export const COURT = { x: 2, z: 24 };
const GALLERY_RADIUS = 17;

const EAVE = 0.55;
const BASE = 0.75;
/** Foundations run down past the slope, which falls away on the pond side. */
const FOOTING = -6;
let windowSeed = 0;

/** Window with a white surround, on a wall facing +z in the current frame. */
function windowAt(
  m: Mesh, x: number, y: number, z: number, w: number, h: number,
  cols = 2, rows = 3, mat: number = MAT.window,
) {
  windowSeed = (windowSeed * 73 + 41) % 251;
  const surface = { mat, a: cols, b: rows, seed: windowSeed };
  const t = 0.16;
  if (mat === MAT.window) {
    m.box(x - w / 2 - t, x + w / 2 + t, y - t, y + h + t * 1.3, z - 0.1, z + 0.09, MAT.trim);
  } else {
    // Curved heads: a thin ring of trim that follows the opening.
    const round = mat === MAT.roundWindow;
    const steps = 28;
    const outline = Array.from({ length: steps + 1 }, (_, i): [number, number] => {
      if (round) {
        const angle = (i / steps) * Math.PI * 2;
        return [Math.cos(angle), Math.sin(angle)];
      }
      const angle = (i / steps) * Math.PI;
      return [Math.cos(angle), Math.sin(angle)];
    });
    const rise = round ? h / 2 : Math.min(w / 2, h * 0.42);
    const cy = round ? y + h / 2 : y + h - rise;
    const border = round ? 0.42 : 0.22;
    const ring: Vec3[] = outline.map(([c, s]) => [
      x + c * (w / 2 + border), cy + s * (rise + border), z + 0.08,
    ]);
    if (!round) ring.push([x - w / 2 - border, y - t, z + 0.08], [x + w / 2 + border, y - t, z + 0.08]);
    m.face(ring, [0, 0, 1], { mat: MAT.trim });
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      m.face([p, q, [q[0], q[1], z - 0.05], [p[0], p[1], z - 0.05]], [p[0] - x, p[1] - cy, 0], { mat: MAT.trim });
    });
    m.box(x - 0.16, x + 0.16, cy + rise + border * 0.4, cy + rise + border + 0.24, z, z + 0.16, MAT.trim);
  }
  const front = z + 0.1;
  const corners: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
  for (const [u, v] of corners) {
    m.vertex([x - w / 2 + u * w, y + v * h, front], [0, 0, 1], u, v, surface);
  }
}

function windowRow(m: Mesh, x: number, y: number, z: number, count: number, w: number, h: number, gap = 0.22, cols = 2, rows = 3) {
  const pitch = w + gap;
  for (let i = 0; i < count; i += 1) {
    windowAt(m, x + (i - (count - 1) / 2) * pitch, y, z, w, h, cols, rows);
  }
}

/** Central arched window with a lower one on each side. */
function palladian(m: Mesh, x: number, y: number, z: number, scale = 1, sides = 1) {
  windowAt(m, x, y, z, 1.7 * scale, 2.6 * scale, 3, 4, MAT.archWindow);
  for (const side of [-1, 1]) {
    for (let i = 0; i < sides; i += 1) {
      windowAt(m, x + side * (1.75 + i * 1.12) * scale, y, z, 0.9 * scale, 1.6 * scale);
    }
  }
}

function wall(m: Mesh, a: [number, number], b: [number, number], top: number, toward: Vec3, stoneTo = BASE) {
  const strip = (y0: number, y1: number, mat: number) =>
    m.face([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], toward, { mat });
  if (stoneTo > 0) strip(FOOTING, stoneTo, MAT.stone);
  if (top > stoneTo) strip(stoneTo, top, MAT.siding);
}

interface GableOptions {
  width: number;
  front: number;
  back: number;
  eave: number;
  ridge: number;
  /** How far the ridge stops short of the back wall, for a sloped (hipped) end. */
  backHip?: number;
  frontStone?: number;
}

/** A wing whose ridge runs along z, with its gable facing +z. */
function gableWing(m: Mesh, { width, front, back, eave, ridge, backHip = 0, frontStone = BASE }: GableOptions) {
  const h = width / 2;
  wall(m, [-h, front], [h, front], eave, [0, 0, 1], frontStone);
  wall(m, [-h, back], [h, back], eave, [0, 0, -1]);
  wall(m, [-h, front], [-h, back], eave, [-1, 0, 0]);
  wall(m, [h, front], [h, back], eave, [1, 0, 0]);
  m.face([[-h, eave, front], [h, eave, front], [0, ridge, front]], [0, 0, 1], { mat: MAT.siding });
  if (!backHip) m.face([[-h, eave, back], [h, eave, back], [0, ridge, back]], [0, 0, -1], { mat: MAT.siding });

  const pitch = (ridge - eave) / h;
  const low = eave - pitch * EAVE;
  const lift = 0.3;
  const zf = front + EAVE;
  const zb = back - EAVE;
  const zr = backHip ? back + backHip : zb;
  for (const side of [-1, 1]) {
    const x = side * (h + EAVE);
    m.slab([[x, low + lift, zf], [0, ridge + lift, zf], [0, ridge + lift, zr], [x, low + lift, zb]], MAT.shingle);
    // Broad white rake boards are the house's signature, so they get real depth.
    m.face(
      [[x, low + lift, zf + 0.02], [0, ridge + lift, zf + 0.02], [0, ridge - 0.32, zf + 0.02], [x - side * 0.1, low - 0.24, zf + 0.02]],
      [0, 0, 1], { mat: MAT.trim },
    );
    m.box(side * h - 0.09, side * h + 0.09, 0, eave, front - 0.09, front + 0.09, MAT.trim);
  }
  if (backHip) {
    m.slab([[-h - EAVE, low + lift, zb], [h + EAVE, low + lift, zb], [0, ridge + lift, zr]], MAT.shingle);
  }
}

/** White band across a gable, below its upper window. */
const belt = (m: Mesh, half: number, y: number, z: number) =>
  m.box(-half, half, y, y + 0.32, z - 0.05, z + 0.1, MAT.trim);

function column(m: Mesh, x: number, z: number, top: number) {
  m.box(x - 0.3, x + 0.3, 0, 0.3, z - 0.3, z + 0.3, MAT.trim);
  m.frustum(x, z, 0.23, 0.19, 0.3, top - 0.25, MAT.trim, 12);
  m.box(x - 0.28, x + 0.28, top - 0.25, top, z - 0.28, z + 0.28, MAT.trim);
}

function chimney(m: Mesh, x: number, z: number, top: number, w = 0.85, d = 0.65) {
  m.box(x - w, x + w, 0, top, z - d, z + d, MAT.stone);
  m.box(x - w - 0.12, x + w + 0.12, top, top + 0.2, z - d - 0.12, z + d + 0.12, MAT.trim);
  m.box(x - w * 0.7, x + w * 0.7, top + 0.2, top + 0.6, z - d * 0.7, z + d * 0.7, MAT.dark);
  m.box(x - w - 0.05, x + w + 0.05, top + 0.6, top + 0.74, z - d - 0.05, z + d + 0.05, MAT.trim);
  m.snowCap(x, top + 0.72, z, w + 0.1, 0.3, 20);
}

/** Angular bay or room with windows on the sides that show. */
function octagon(m: Mesh, x: number, z: number, r: number, eave: number, apex: number, roof: number, from: number, sides: number) {
  const step = Math.PI / 4;
  const start = from - step / 2;
  m.frustum(x, z, r, r, FOOTING, BASE, MAT.stone, 8, true, start);
  m.frustum(x, z, r, r, BASE, eave, MAT.siding, 8, true, start);
  m.frustum(x, z, r + 0.12, r + 0.12, eave - 0.35, eave, MAT.trim, 8, true, start);
  m.frustum(x, z, r + 0.5, r + 0.5, eave, eave + 0.22, MAT.trim, 8, true, start);
  m.frustum(x, z, r + 0.5, 0, eave + 0.22, apex, roof, 8, true, start);
  const inner = r * Math.cos(step / 2);
  const width = 2 * r * Math.sin(step / 2);
  for (let i = 0; i < sides; i += 1) {
    m.at(x, 0, z, Math.PI / 2 - (from + i * step), () => {
      if (r > 2.5) windowRow(m, 0, BASE + 0.35, inner, 2, width * 0.36, eave - BASE - 1.1);
      else windowAt(m, 0, BASE + 0.3, inner, width * 0.62, eave - BASE - 0.95);
    });
  }
}

export function buildHouse(m: Mesh) {
  windowSeed = 7;

  // Main body: ridge along x, two storeys.
  m.at(-0.5, 0, -0.3, Math.PI / 2, () => {
    gableWing(m, { width: 11.4, front: 13.5, back: -13.5, eave: 6.1, ridge: 10.7 });
  });

  // Entrance gable with the great round window.
  m.at(-13.2, 0, 0, 0, () => {
    gableWing(m, { width: 11.2, front: 9, back: -7, eave: 4.3, ridge: 10.6, backHip: 3.5, frontStone: 3.3 });
    windowAt(m, 0, 4.85, 9, 2.9, 2.9, 4, 4, MAT.roundWindow);
    belt(m, 5, 4.2, 9);
  });

  // Low sunroom gable at the far left.
  m.at(-18.4, 0, 0, 0, () => {
    gableWing(m, { width: 8.4, front: 13, back: 2, eave: 3.45, ridge: 7.5 });
    belt(m, 4.2, 3.25, 13);
    windowRow(m, 0, 0.95, 13, 5, 1.12, 2, 0.34, 2, 3);
    m.at(0, 0, 0, -Math.PI / 2, () => windowRow(m, 8, 0.95, 4.2, 4, 1.1, 2, 0.4));
    m.at(0, 0, 0, Math.PI / 2, () => windowRow(m, -11.9, 0.95, 4.2, 1, 1.1, 2));
  });

  // Covered entrance: shed roof, paired columns, green double door.
  m.slab([[-14.6, 3.45, 12.9], [-7, 3.45, 12.9], [-7, 4.75, 8.9], [-14.6, 4.75, 8.9]], MAT.shingle, 0.26);
  m.box(-14.2, -7.2, 2.95, 3.25, 12.1, 12.5, MAT.trim);
  for (const x of [-13.5, -12.8, -8.9, -8.2]) column(m, x, 12.3, 2.95);
  m.box(-14, -7.2, -0.3, 0.12, 9, 13, MAT.stone);
  m.box(-12.4, -9.2, -0.3, 0.02, 13, 13.7, MAT.stone);
  m.box(-12.15, -9.45, 0.1, 2.85, 9, 9.12, MAT.trim);
  for (const x of [-11.3, -10.3]) {
    m.face([[x - 0.47, 0.12, 9.15], [x + 0.47, 0.12, 9.15], [x + 0.47, 2.6, 9.15], [x - 0.47, 2.6, 9.15]], [0, 0, 1], { mat: MAT.door });
  }
  windowAt(m, -13.1, 0.9, 9, 0.75, 1.7);
  windowAt(m, -8.5, 0.9, 9, 0.75, 1.7);

  // Stair turret under its standing-seam cone.
  const turret = { x: -4.6, z: 6.1, r: 3.45 };
  m.frustum(turret.x, turret.z, turret.r, turret.r, -0.4, 1.1, MAT.stone, 32);
  m.frustum(turret.x, turret.z, turret.r, turret.r, 1.1, 6.5, MAT.siding, 32);
  m.frustum(turret.x, turret.z, turret.r + 0.08, turret.r + 0.08, 4.65, 4.85, MAT.trim, 32);
  m.frustum(turret.x, turret.z, turret.r + 0.08, turret.r + 0.08, 5.95, 6.5, MAT.trim, 32);
  m.frustum(turret.x, turret.z, turret.r + 0.55, turret.r + 0.55, 6.5, 6.72, MAT.trim, 32);
  m.frustum(turret.x, turret.z, turret.r + 0.55, 0, 6.72, 11.5, MAT.metal, 40);
  for (let i = 0; i < 9; i += 1) {
    m.at(turret.x, 0, turret.z, -1.3 + i * 0.325, () => {
      windowAt(m, 0, 5.02, turret.r - 0.02, 0.78, 0.78, 2, 2);
      if (i > 0 && i < 8) windowAt(m, 0, 2.6, turret.r - 0.02, 0.78, 1.45, 2, 3);
    });
  }

  // Upper-floor windows between the turret and the library gable.
  windowRow(m, 1.6, 4.75, 5.4, 3, 1.05, 1.2, 0.2, 2, 2);

  // Library gable with its broad arched window.
  m.at(9.2, 0, 0, 0, () => {
    gableWing(m, { width: 11, front: 6.7, back: -8, eave: 5.9, ridge: 10.7 });
    belt(m, 5.4, 5.75, 6.7);
    windowAt(m, 0, 5.0, 6.7, 5, 2.35, 6, 3, MAT.archWindow);
  });

  buildGallery(m);
  buildGarage(m);
  buildRear(m);

  octagon(m, -20.4, -2.2, 3.1, 3.7, 6.3, MAT.metal, Math.PI - Math.PI / 4, 3);

  // The lower level opens towards the upper pond.
  for (let i = 0; i < 3; i += 1) {
    m.at(-20.4, 0, -2.2, Math.PI / 2 - (Math.PI * 0.75 + (i * Math.PI) / 4), () => windowAt(m, 0, -1.55, 2.87, 1.5, 0.95, 2, 2));
  }
  m.at(-18.4, 0, 0, -Math.PI / 2, () => windowRow(m, 7.6, -1.9, 4.22, 4, 1.1, 1.35, 0.4, 2, 2));

  // Skylights in the slope above it.
  const slope = 6.3 / 5.6;
  const onRoof = (x: number, z: number, up: number): Vec3 => [-13.2 + x, 10.6 + x * slope + 0.32 + up, z];
  for (const z of [-2.6, -1.4]) {
    m.slab([onRoof(-4, z, 0.4), onRoof(-4, z + 0.95, 0.4), onRoof(-2.9, z + 0.95, 0.4), onRoof(-2.9, z, 0.4)], MAT.trim, 0.42);
    m.face([onRoof(-3.9, z + 0.1, 0.43), onRoof(-3.9, z + 0.85, 0.43), onRoof(-3, z + 0.85, 0.43), onRoof(-3, z + 0.1, 0.43)], [-1, 1, 0], { mat: MAT.metal });
  }
  chimney(m, -18.6, 0.8, 12.6);
  chimney(m, 1.8, -0.8, 13.2);
}

/** The single-storey gallery that curves around the drive towards the garage. */
function buildGallery(m: Mesh) {
  const { x: cx, z: cz } = COURT;
  const from = -1.76;
  const to = -0.42;
  const steps = 26;
  const at = (angle: number, r: number, y: number): Vec3 => [cx + Math.cos(angle) * r, y, cz + Math.sin(angle) * r];
  const r = GALLERY_RADIUS;
  // Radius and height of the roof's front eave, ridge and back eave.
  const profile: [number, number][] = [[r - 0.6, 3.5], [r + 4.7, 6], [r + 9.6, 3.5]];

  for (let i = 0; i < steps; i += 1) {
    const a = from + ((to - from) * i) / steps;
    const b = from + ((to - from) * (i + 1)) / steps;
    const patch = (r0: number, y0: number, r1: number, y1: number, n: (angle: number) => Vec3, mat: number) => {
      const slant = Math.hypot(r1 - r0, y1 - y0);
      const corner = (angle: number, top: boolean) =>
        m.vertex(at(angle, top ? r1 : r0, top ? y1 : y0), n(angle), angle * r, top ? slant : 0, { mat });
      corner(a, false); corner(b, false); corner(b, true);
      corner(a, false); corner(b, true); corner(a, true);
    };
    const inward = (angle: number): Vec3 => [-Math.cos(angle), 0, -Math.sin(angle)];
    const outward = (angle: number): Vec3 => [Math.cos(angle), 0, Math.sin(angle)];
    patch(r, -0.4, r, 0.95, inward, MAT.stone);
    patch(r, 0.95, r, 3.4, inward, MAT.siding);
    patch(r - 0.06, 2.95, r - 0.06, 3.35, inward, MAT.trim);
    patch(r + 9, -0.4, r + 9, 3.4, outward, MAT.siding);
    patch(profile[0][0], 3.22, profile[0][0], 3.5, inward, MAT.trim);
    patch(profile[0][0], 3.22, r + 0.1, 3.3, () => [0, -1, 0], MAT.trim);
    const tilt = 0.9;
    patch(...profile[0], ...profile[1], (angle) => [-Math.cos(angle) * 0.43, tilt, -Math.sin(angle) * 0.43], MAT.metal);
    patch(...profile[1], ...profile[2], (angle) => [Math.cos(angle) * 0.45, tilt, Math.sin(angle) * 0.45], MAT.metal);
  }

  // Paired windows follow the curve; the small bay sits near the house end.
  for (const angle of [-1.25, -1.02, -0.79, -0.58]) {
    m.at(cx, 0, cz, 0, () => {
      const p = at(angle, r, 0);
      m.at(p[0] - cx, 0, p[2] - cz, Math.atan2(-Math.cos(angle), -Math.sin(angle)), () =>
        windowRow(m, 0, 1.05, 0.03, 2, 1.12, 1.7, 0.2));
    });
  }
  const bay = at(-1.5, r + 0.5, 0);
  octagon(m, bay[0], bay[2], 2.15, 3.5, 5, MAT.shingle, Math.PI / 4, 3);
}

function buildGarage(m: Mesh) {
  m.at(23, 0, 18, -0.2, () => {
    const half = 5.7;
    gableWing(m, { width: half * 2, front: 8.4, back: -8.4, eave: 3.4, ridge: 9.1, frontStone: 0.5 });
    belt(m, half, 3.1, 8.4);
    palladian(m, 0, 3.75, 8.4, 1.05);
    m.box(-half - 0.5, -half + 0.6, -0.4, 3.1, 7.7, 8.9, MAT.stone);

    // Three carriage doors open onto the drive.
    m.at(0, 0, 0, -Math.PI / 2, () => {
      for (const x of [-1.2, 2.3, 5.8]) {
        m.box(x - 1.5, x + 1.5, 0, 2.95, half, half + 0.08, MAT.trim);
        m.face(
          [[x - 1.28, 0, half + 0.1], [x + 1.28, 0, half + 0.1], [x + 1.28, 2.7, half + 0.1], [x - 1.28, 2.7, half + 0.1]],
          [0, 0, 1], { mat: MAT.garageDoor },
        );
      }
    });

    // Shed dormer with a standing-seam roof on the far slope.
    m.slab([[6.1, 5.6, 4.4], [6.1, 5.6, -4.8], [1.1, 8.7, -4.8], [1.1, 8.7, 4.4]], MAT.metal, 0.24);
    m.face([[5.6, 3, 4], [5.6, 3, -4.4], [5.6, 5.7, -4.4], [5.6, 5.7, 4]], [1, 0, 0], { mat: MAT.siding });
    for (const z of [4, -4.4]) {
      m.face([[5.6, 3.2, z], [5.6, 5.7, z], [1.4, 8.3, z], [1.4, 7.5, z]], [0, 0, z], { mat: MAT.siding });
    }
    m.at(0, 0, 0, Math.PI / 2, () => windowRow(m, 0.2, 4, 5.6, 4, 1.1, 1.2, 0.5, 2, 2));
    m.at(0, 0, 0, Math.PI, () => windowAt(m, 0, 5.6, 8.4, 1.1, 1.1, 4, 4, MAT.roundWindow));
  });
}

/** Everything on the terrace side, built facing +z in a frame turned to face the pool. */
function buildRear(m: Mesh) {
  // Swept-roof octagonal room between the house and the garage.
  octagon(m, 18.4, -1.6, 4.6, 3.6, 7.6, MAT.shingle, -Math.PI / 2, 3);

  m.at(0, 0, 0, Math.PI, () => {
    // Great room gable: Palladian window above, conservatory below.
    m.at(4.4, 0, 0, 0, () => {
      gableWing(m, { width: 11.6, front: 9.6, back: 0, eave: 5.3, ridge: 10.6 });
      belt(m, 5.7, 5, 9.6);
      palladian(m, 0, 5.4, 9.6, 1.05, 2);
      m.slab([[-7.4, 3.45, 12.6], [7.4, 3.45, 12.6], [7.4, 4.7, 9.4], [-7.4, 4.7, 9.4]], MAT.shingle, 0.24);
      windowRow(m, 0, 0.95, 9.65, 6, 1.15, 2, 0.24);
      for (const x of [-7, -4.4, 4.4, 7]) column(m, x, 12.2, 3.2);
      m.box(-7.3, 7.3, 3, 3.24, 12, 12.4, MAT.trim);
    });

    // Bedroom wing with its arched balcony over the porch.
    m.at(-9.6, 0, 0, 0, () => {
      gableWing(m, { width: 9.4, front: 16.4, back: 6, eave: 3.7, ridge: 8.8 });
      belt(m, 4.7, 3.45, 16.4);
      windowAt(m, 0, 4.2, 16.4, 3.6, 2.3, 4, 3, MAT.archWindow);
      m.box(-2.2, 2.2, 3.7, 3.85, 16.4, 17.5, MAT.trim);
      m.box(-2.2, 2.2, 4.65, 4.76, 17.4, 17.5, MAT.trim);
      for (let i = 0; i <= 14; i += 1) {
        const x = -2.15 + i * 0.307;
        m.box(x - 0.03, x + 0.03, 3.85, 4.65, 17.42, 17.48, MAT.trim);
      }
      windowRow(m, 0, 1, 16.45, 3, 1.15, 1.9, 0.22);
      for (const x of [-4.4, -2.6, 2.6, 4.4]) column(m, x, 17.2, 3.6);
      m.at(0, 0, 0, Math.PI / 2, () => {
        windowRow(m, -11.5, 1, 4.72, 3, 1.1, 1.8, 0.25);
        // Dormer with an arched "eyebrow" roof, over the terrace.
        m.box(-12.75, -10.25, 4, 6.05, 0.8, 3.7, MAT.siding);
        windowRow(m, -11.5, 4.65, 3.72, 2, 0.85, 1.25, 0.14, 2, 2);
        const arch = (i: number, z: number): Vec3 => {
          const angle = Math.PI * (0.18 + 0.64 * (i / 8));
          return [-11.5 + Math.cos(angle) * 1.95, 5.15 + Math.sin(angle) * 1.65, z];
        };
        for (let i = 0; i < 8; i += 1) m.slab([arch(i, 4.05), arch(i + 1, 4.05), arch(i + 1, 0.4), arch(i, 0.4)], MAT.shingle, 0.2, 0);
        m.face([...Array.from({ length: 9 }, (_, i) => arch(i, 3.72)), [-12.75, 5.8, 3.72], [-10.25, 5.8, 3.72]], [0, 0, 1], { mat: MAT.trim });
      });
    });

    windowRow(m, -2.9, 4.6, 6.05, 2, 1.05, 1.2, 0.2, 2, 2);
    windowRow(m, 13.2, 1.2, 7.05, 3, 1.1, 1.75);
    m.at(13.2, 0, 0, 0, () => {
      // Oculus dormer on the entrance wing's rear hip.
      m.face([[-1.9, 6.6, 6.4], [1.9, 6.6, 6.4], [0, 8.6, 6.4]], [0, 0, 1], { mat: MAT.siding });
      for (const side of [-1, 1]) {
        m.slab([[side * 2.3, 6.45, 6.8], [0, 8.9, 6.8], [0, 8.9, 1.5], [side * 2.3, 6.45, 3.5]], MAT.shingle, 0.24);
      }
      windowAt(m, 0, 6.85, 6.42, 0.85, 0.85, 2, 2, MAT.roundWindow);
    });
  });
}
