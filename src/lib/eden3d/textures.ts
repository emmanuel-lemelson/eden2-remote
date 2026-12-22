import { seededRandom } from "./mesh";

/** Tiling noise: two soft cloud patterns, a cellular one, and white noise, one per channel. */
export function makeNoise(size: number): Uint8Array {
  const random = seededRandom(42);
  const fractal = (start: number, octaves: number) => {
    const total = new Float32Array(size * size);
    let weight = 0.5;
    for (let octave = 0, cells = start; octave < octaves; octave += 1, cells *= 2, weight *= 0.5) {
      const lattice = Float32Array.from({ length: cells * cells }, random);
      const step = size / cells;
      for (let y = 0; y < size; y += 1) {
        const v = y / step;
        const y0 = Math.floor(v);
        const ty = v - y0;
        const sy = ty * ty * (3 - 2 * ty);
        const row0 = y0 * cells;
        const row1 = ((y0 + 1) % cells) * cells;
        for (let x = 0; x < size; x += 1) {
          const u = x / step;
          const x0 = Math.floor(u);
          const x1 = (x0 + 1) % cells;
          const tx = u - x0;
          const sx = tx * tx * (3 - 2 * tx);
          const top = lattice[row0 + x0] * (1 - sx) + lattice[row0 + x1] * sx;
          const bottom = lattice[row1 + x0] * (1 - sx) + lattice[row1 + x1] * sx;
          total[y * size + x] += (top * (1 - sy) + bottom * sy) * weight;
        }
      }
    }
    return stretch(total);
  };
  const cellular = (cells: number) => {
    const points = Float32Array.from({ length: cells * cells * 2 }, random);
    const result = new Float32Array(size * size);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const u = (x / size) * cells;
        const v = (y / size) * cells;
        let nearest = 9;
        for (let j = -1; j <= 1; j += 1) {
          for (let i = -1; i <= 1; i += 1) {
            const cx = Math.floor(u) + i;
            const cy = Math.floor(v) + j;
            const index = (((cy + cells) % cells) * cells + ((cx + cells) % cells)) * 2;
            const dx = cx + points[index] - u;
            const dy = cy + points[index + 1] - v;
            nearest = Math.min(nearest, dx * dx + dy * dy);
          }
        }
        result[y * size + x] = 1 - Math.sqrt(nearest);
      }
    }
    return stretch(result);
  };
  const channels = [fractal(4, 6), fractal(8, 5), cellular(16)];
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i += 1) {
    for (let c = 0; c < 3; c += 1) pixels[i * 4 + c] = channels[c][i] * 255;
    pixels[i * 4 + 3] = random() * 255;
  }
  return pixels;
}

function stretch(values: Float32Array): Float32Array {
  let low = Infinity;
  let high = -Infinity;
  for (const value of values) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  return values.map((value) => (value - low) / (high - low));
}

/** Tiling billows for the clouds: cellular noise at two sizes, in three dimensions. */
export function makePuffs(size: number): Uint8Array {
  const random = seededRandom(8);
  const layer = (cells: number) => {
    const points = Float32Array.from({ length: cells ** 3 * 3 }, random);
    const scale = cells / size;
    return (x: number, y: number, z: number) => {
      const [u, v, w] = [x * scale, y * scale, z * scale];
      const [cu, cv, cw] = [Math.floor(u), Math.floor(v), Math.floor(w)];
      let nearest = 4;
      for (let k = cw - 1; k <= cw + 1; k += 1) {
        for (let j = cv - 1; j <= cv + 1; j += 1) {
          for (let i = cu - 1; i <= cu + 1; i += 1) {
            const at = (((k + cells) % cells) * cells * cells + ((j + cells) % cells) * cells + ((i + cells) % cells)) * 3;
            const dx = i + points[at] - u;
            const dy = j + points[at + 1] - v;
            const dz = k + points[at + 2] - w;
            nearest = Math.min(nearest, dx * dx + dy * dy + dz * dz);
          }
        }
      }
      return Math.max(0, 1 - Math.sqrt(nearest));
    };
  };
  const large = layer(4);
  const small = layer(9);
  const values = new Uint8Array(size ** 3);
  for (let z = 0, o = 0; z < size; z += 1) {
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1, o += 1) values[o] = (large(x, y, z) * 0.66 + small(x, y, z) * 0.34) * 255;
    }
  }
  return values;
}

/** Pictures in the foliage texture, left to right. Keep in step with `foliage()` in shaders.ts. */
const CELLS = 4;

/** Paints a needled bough, a spray of leaves, bare twigs and a reed tuft. Red is brightness. */
export function drawFoliage(cell: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = cell * CELLS;
  canvas.height = cell;
  const pen = canvas.getContext("2d")!;
  const random = seededRandom(5);
  const unit = cell / 256;
  pen.lineCap = "round";
  const line = (x0: number, y0: number, x1: number, y1: number, width: number, shade: number) => {
    const v = Math.round(Math.min(1, Math.max(0, shade)) * 255);
    pen.strokeStyle = `rgb(${v},${v},${v})`;
    pen.lineWidth = width * unit;
    pen.beginPath();
    pen.moveTo(x0 * unit, y0 * unit);
    pen.lineTo(x1 * unit, y1 * unit);
    pen.stroke();
  };
  const inCell = (index: number, draw: () => void) => {
    pen.save();
    pen.beginPath();
    pen.rect(index * cell + 1, 0, cell - 2, cell);
    pen.clip();
    pen.translate(index * cell, 0);
    draw();
    pen.restore();
  };

  // Bough: root at the bottom, tip at the top.
  inCell(0, () => {
    const needles = (x0: number, y0: number, x1: number, y1: number, length: number) => {
      const reach = Math.hypot(x1 - x0, y1 - y0);
      const along = Math.atan2(y1 - y0, x1 - x0);
      for (let d = 0; d < reach; d += 3.1) {
        for (const side of [-1, 1]) {
          const angle = along + side * (0.62 + random() * 0.45);
          const size = length * (0.7 + random() * 0.5);
          const x = x0 + ((x1 - x0) * d) / reach;
          const y = y0 + ((y1 - y0) * d) / reach;
          line(x, y, x + Math.cos(angle) * size, y + Math.sin(angle) * size, 1.5, 0.32 + 0.34 * random() + 0.34 * (d / reach));
        }
      }
    };
    for (let i = 0; i < 11; i += 1) {
      const y = 244 - i * 21;
      const reach = 112 * Math.sin(Math.PI * Math.min(1, 0.3 + 0.7 * (i / 11))) ** 0.75 * (0.8 + random() * 0.3);
      for (const side of [-1, 1]) {
        const tipX = 128 + side * reach;
        const tipY = y - reach * (0.5 + random() * 0.2);
        line(128, y, tipX, tipY, 2.4, 0.25);
        needles(128, y, tipX, tipY, 10);
        const midX = 128 + side * reach * 0.5;
        const midY = y + (tipY - y) * 0.5;
        needles(midX, midY, midX + side * reach * 0.22, midY - reach * 0.42, 8);
      }
    }
    line(128, 256, 128, 14, 4, 0.22);
    needles(128, 90, 128, 8, 13);
  });

  // Leaves, darkest behind.
  inCell(1, () => {
    for (let i = 0; i < 118; i += 1) {
      const angle = random() * Math.PI * 2;
      const r = 112 * random() ** 0.62 * (0.8 + 0.2 * Math.sin(angle * 5));
      const v = Math.round((0.25 + 0.5 * (i / 118) + 0.25 * random()) * 255);
      pen.save();
      pen.translate((128 + Math.cos(angle) * r) * unit, (128 + Math.sin(angle) * r) * unit);
      pen.rotate(random() * 6.3);
      pen.scale(unit * (0.6 + random() * 0.45), unit * (0.6 + random() * 0.45));
      pen.fillStyle = `rgb(${v},${v},${v})`;
      pen.beginPath();
      pen.moveTo(0, -15);
      pen.quadraticCurveTo(4, -7, 12, -7);
      pen.quadraticCurveTo(8, 1, 9, 9);
      pen.quadraticCurveTo(3, 7, 0, 13);
      pen.quadraticCurveTo(-3, 7, -9, 9);
      pen.quadraticCurveTo(-8, 1, -12, -7);
      pen.quadraticCurveTo(-4, -7, 0, -15);
      pen.fill();
      pen.restore();
    }
  });

  // A spray of bare twigs: root at the bottom, dividing towards the top.
  inCell(2, () => {
    const twig = (x: number, y: number, angle: number, length: number, width: number, level: number) => {
      const steps = 4;
      for (let i = 0; i < steps; i += 1) {
        const x1 = x + Math.cos(angle) * (length / steps);
        const y1 = y + Math.sin(angle) * (length / steps);
        line(x, y, x1, y1, width * (1 - i * 0.12), 0.45 + level * 0.12);
        x = x1;
        y = y1;
        angle += (random() - 0.5) * 0.22 - (angle + Math.PI / 2) * 0.05;
        if (level < 3 && i < steps - 1) {
          for (const side of [-1, 1]) {
            if (random() < 0.72) twig(x, y, angle + side * (0.42 + random() * 0.38), length * (0.50 + random() * 0.14), width * 0.62, level + 1);
          }
        }
      }
    };
    twig(128, 256, -Math.PI / 2, 226, 3.6, 0);
  });

  // Reeds, with a few plumes.
  inCell(3, () => {
    for (let i = 0; i < 62; i += 1) {
      const x = 40 + random() * 176;
      const lean = (random() - 0.5) * 70;
      const top = 20 + random() * 110;
      const shade = 0.35 + random() * 0.55;
      pen.beginPath();
      const v = Math.round(shade * 255);
      pen.strokeStyle = `rgb(${v},${v},${v})`;
      pen.lineWidth = (2.2 + random() * 2.2) * unit;
      pen.moveTo(x * unit, cell);
      pen.quadraticCurveTo(x * unit, 130 * unit, (x + lean) * unit, top * unit);
      pen.stroke();
      if (i % 4 === 0) line(x + lean, top, x + lean * 1.12, top - 18, 6, 0.95);
    }
  });
  return canvas;
}
