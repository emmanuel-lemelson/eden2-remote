import {
  buildBillboard, buildBoulder, buildConifer, buildDetails, buildHardwood, buildReeds, buildShrub, buildTerrain,
  lanternSpots, plantTrees, type Planting,
} from "./grounds";
import { buildHouse } from "./house";
import { POND_LEVEL, drawPlan, drawTrails, pondOutlines, terrainHeight } from "./landscape";
import { DISC, EXPOSURE, SUN } from "./light";
import { Mesh, STRIDE, cross, dot, normalize, sub, type Vec3 } from "./mesh";
import {
  ADD_FRAGMENT, DOWN_FRAGMENT, FINISH_FRAGMENT, OCCLUSION_FRAGMENT, SHAFT_FRAGMENT, SHOW_FRAGMENT, UP_FRAGMENT,
} from "./post";
import {
  BAKE_FRAGMENT, DEPTH_FRAGMENT, PARTICLE_FRAGMENT, PARTICLE_VERTEX, SCREEN_VERTEX, SKY_FRAGMENT, SKY_MAP_FRAGMENT,
  SOLID_FRAGMENT, SOLID_VERTEX,
} from "./shaders";
import { drawFoliage, makeNoise, makePuffs } from "./textures";

type Matrix = Float32Array;

function multiply(a: Matrix, b: Matrix): Matrix {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      for (let k = 0; k < 4; k += 1) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    }
  }
  return out;
}

function lookAt(eye: Vec3, target: Vec3, worldUp: Vec3 = [0, 1, 0]): Matrix {
  const z = normalize(sub(eye, target));
  const x = normalize(cross(worldUp, z));
  const y = cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1,
  ]);
}

const orthographic = (half: number, near: number, far: number): Matrix =>
  new Float32Array([1 / half, 0, 0, 0, 0, 1 / half, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1]);

const NEAR = 4;
const FAR = 24000;

/** Perspective that can slide the picture sideways, so the house clears the text laid over it. */
const perspective = (f: number, aspect: number, shiftX: number, shiftY: number): Matrix =>
  new Float32Array([
    f / aspect, 0, 0, 0, 0, f, 0, 0,
    -shiftX, -shiftY, -(FAR + NEAR) / (FAR - NEAR), -1, 0, 0, (-2 * FAR * NEAR) / (FAR - NEAR), 0,
  ]);

class Program {
  readonly handle: WebGLProgram;
  private readonly places = new Map<string, WebGLUniformLocation | null>();

  constructor(private readonly gl: WebGL2RenderingContext, vertex: string, fragment: string) {
    this.handle = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(this.handle, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(this.handle);
  }

  /** Checked late, so browsers can compile the programs in parallel. */
  check() {
    const { gl, handle } = this;
    if (gl.getProgramParameter(handle, gl.LINK_STATUS)) return;
    const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader));
    throw new Error(`Eden 3D shader failed: ${logs.join("\n")} ${gl.getProgramInfoLog(handle)}`);
  }

  at(name: string) {
    if (!this.places.has(name)) this.places.set(name, this.gl.getUniformLocation(this.handle, name));
    return this.places.get(name) ?? null;
  }
}

interface Batch {
  array: WebGLVertexArrayObject;
  vertices: number;
  instances: number;
  /** Which shadow maps it appears in: only the sharp one by the house, only the wide one, or both. */
  casts: "none" | "wide" | "both";
}

export interface EdenScene {
  /** Turns the view, in radians. */
  turn(across: number, up: number): void;
  /** Glides to one of the named viewpoints. */
  look(from: Viewpoint): void;
  setRunning(running: boolean): void;
  resize(): void;
  /** Where the lamps are in the picture, across and down from 0 to 1, then their size as a share of its height. */
  spots(): [number, number, number][];
  dispose(): void;
}

interface SceneOptions {
  /** Still pictures only: no gliding camera or falling snow. */
  still: boolean;
  /** For making the pictures shown on old phones: the viewpoint, and how many renders to blend. Leaves out what moves. */
  studio?: { from: Viewpoint; renders: number };
  onReady: () => void;
  onLost: () => void;
}

interface View {
  /** What the view circles, and how far above it the camera aims. */
  x: number;
  y: number;
  z: number;
  lift: number;
  across: number;
  up: number;
  distance: number;
  /** Height of the picture, in degrees. */
  angle: number;
  /** How much further back to stand on a narrow screen, so everything still fits. */
  retreat: number;
}

/** Matched to the aerial photographs: Mansfield behind the house, both ponds, and the terrace. */
const VIEWS = {
  front: { x: 0, y: 6, z: 7, lift: 11.5, across: 0.02, up: 0.255, distance: 84, angle: 38, retreat: 0.36 },
  ponds: { x: -31, y: -2, z: 70, lift: 22, across: -0.24, up: 0.40, distance: 140, angle: 48, retreat: 0 },
  terrace: { x: -5, y: 3, z: -11, lift: 6, across: -2.16, up: 0.33, distance: 63, angle: 40, retreat: 0.3 },
} satisfies Record<string, View>;

export type Viewpoint = keyof typeof VIEWS;

/** Texture units, fixed for the life of the scene. */
const UNITS = {
  uNoise: 0, uShadow: 1, uTop: 2, uFarShadow: 3, uSkyMap: 4, uFoliage: 5, uTrees: 6, uPlan: 7, uTrails: 8, uMirror: 9,
  uPuffs: 15, uSource: 10, uDepth: 11, uOcclusion: 12, uBloom: 13, uShafts: 14, uSkyShadow: 12, uOld: 11,
};
/** For creating and resizing textures without disturbing the ones above. */
const SPARE_UNIT = 15;

/** Trees photographed for the woods: three evergreens and two bare hardwoods. */
const TREE_PICTURES = 5;

/** Renders blended into the finished picture, and how many it takes before it is worth showing. */
const RENDERS = { most: 24, first: 6 };
/** Directions of skylight in use at once. Each render replaces some and reuses the rest. */
const SKY_RAYS = 4;
const NEW_RAYS = 2;

const FLUES: Vec3[] = [[-18.6, 13.4, 0.8], [1.8, 14, -0.8]];
/** Lamps that spill light on nearby walls and ground: x, y, z, strength. */
const LAMPS = [
  -10.8, 2.6, 11, 1.5, -18.4, 2, 15.5, 1.0, 8, 2, 9.5, 1.1, 15, 2.2, 18, 1.2,
  1, 2.2, 29, 0.9, -4.4, 2.6, -12.5, 1.7, 9.6, 2.6, -18.5, 1.3, -23.5, 2, 3, 1.0,
];

/** Soft glows around the lanterns and the front door: x, y, z, size. */
const glows = [...lanternSpots.map(([x, z]) => [x, 1.3, z, 1.9]), [-10.8, 2.5, 11.5, 3.4], [17.5, 2.5, 21, 3]];

/** Lets the page scroll and respond between two pieces of work. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

/** Builds the scene in small steps. Gives null where the device cannot show it. */
export async function createEdenScene(
  canvas: HTMLCanvasElement,
  { still, studio, onReady, onLost }: SceneOptions,
): Promise<EdenScene | null> {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const compact = gl.getExtension("EXT_color_buffer_float") ? gl.R11F_G11F_B10F : 0;
  if (!compact && !gl.getExtension("EXT_color_buffer_half_float")) return null;
  /** Colour with more range than a screen can show, so highlights and shadows survive to the finish. */
  const LIGHT = compact || gl.RGBA16F;
  const samples = Math.min(4, Math.max(0, ...(gl.getInternalformatParameter(gl.RENDERBUFFER, LIGHT, gl.SAMPLES) as Int32Array)));

  const most = studio?.renders ?? RENDERS.most;
  const first = studio?.renders ?? RENDERS.first;
  const small = window.innerWidth < 700 || window.matchMedia("(pointer: coarse)").matches;
  const solid = new Program(gl, SOLID_VERTEX, SOLID_FRAGMENT);
  const depth = new Program(gl, SOLID_VERTEX, DEPTH_FRAGMENT);
  const bake = new Program(gl, SOLID_VERTEX, BAKE_FRAGMENT);
  const skyPaint = new Program(gl, SCREEN_VERTEX, SKY_MAP_FRAGMENT);
  const sky = new Program(gl, SCREEN_VERTEX, SKY_FRAGMENT);
  const particles = new Program(gl, PARTICLE_VERTEX, PARTICLE_FRAGMENT);
  const occlusion = new Program(gl, SCREEN_VERTEX, OCCLUSION_FRAGMENT);
  const down = new Program(gl, SCREEN_VERTEX, DOWN_FRAGMENT);
  const upward = new Program(gl, SCREEN_VERTEX, UP_FRAGMENT);
  const shafts = new Program(gl, SCREEN_VERTEX, SHAFT_FRAGMENT);
  const add = new Program(gl, SCREEN_VERTEX, ADD_FRAGMENT);
  const finish = new Program(gl, SCREEN_VERTEX, FINISH_FRAGMENT);
  const show = new Program(gl, SCREEN_VERTEX, SHOW_FRAGMENT);
  const programs = [solid, depth, bake, skyPaint, sky, particles, occlusion, down, upward, shafts, add, finish, show];

  await breathe();

  /* ------------------------------------------------------------ geometry */

  const batches: Batch[] = [];
  const upload = (mesh: Mesh, plantings: Planting[] | null, casts: Batch["casts"]): Batch => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh.data(), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE, 0);
    gl.vertexAttribPointer(1, 3, gl.BYTE, true, STRIDE, 12);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, STRIDE, 16);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, STRIDE, 24);
    for (let i = 0; i < 4; i += 1) gl.enableVertexAttribArray(i);
    if (plantings) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(plantings.flat()), gl.STATIC_DRAW);
      for (const i of [4, 5]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 4) * 16);
        gl.vertexAttribDivisor(i, 1);
      }
    }
    return { array, vertices: mesh.count, instances: plantings?.length ?? 0, casts };
  };
  const addBatch = (mesh: Mesh, plantings: Planting[] | null, casts: Batch["casts"]) => {
    if (plantings?.length !== 0) batches.push(upload(mesh, plantings, casts));
  };
  const build = (make: (mesh: Mesh) => void) => {
    const mesh = new Mesh();
    make(mesh);
    return mesh;
  };

  addBatch(build((m) => { buildHouse(m); buildDetails(m); }), null, "both");
  const trees = plantTrees(small ? 0.5 : 1, small ? 80 : 100);
  const spruce = build((m) => buildConifer(m, small ? 16 : 22, 9));
  const pine = build((m) => buildConifer(m, small ? 12 : 15, 9, 1));
  const maple = build((m) => buildHardwood(m, 5, 0.36));
  addBatch(spruce, trees.conifers, "both");
  addBatch(pine, trees.pines, "both");
  addBatch(maple, trees.hardwoods, "both");
  addBatch(build(buildShrub), trees.shrubs, "both");
  addBatch(build(buildBoulder), trees.boulders, "both");
  addBatch(build(buildReeds), trees.reeds, "none");
  addBatch(build((m) => buildBillboard(m, 0)), trees.farConifers, "wide");
  addBatch(build((m) => buildBillboard(m, 3)), trees.farHardwoods, "wide");
  addBatch(build((m) => buildTerrain(m, small ? 0.8 : 1.15)), null, "none");
  gl.bindVertexArray(null);
  await breathe();
  const empty = gl.createVertexArray();

  /* ------------------------------------------------------------ textures */

  const newTexture = (unit: number, filter: number, wrap: number = gl.CLAMP_TO_EDGE) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap === gl.REPEAT ? wrap : gl.CLAMP_TO_EDGE);
    return texture;
  };
  const sharpen = gl.getExtension("EXT_texture_filter_anisotropic");
  const steady = () => {
    gl.generateMipmap(gl.TEXTURE_2D);
    if (sharpen) gl.texParameterf(gl.TEXTURE_2D, sharpen.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  };

  newTexture(UNITS.uNoise, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, makeNoise(256));
  steady();
  await breathe();
  gl.activeTexture(gl.TEXTURE0 + UNITS.uPuffs);
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 48, 48, 48, 0, gl.RED, gl.UNSIGNED_BYTE, makePuffs(48));
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  await breathe();
  newTexture(UNITS.uFoliage, gl.LINEAR_MIPMAP_LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, drawFoliage(256));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  steady();
  const plan = new Uint8Array(192 * 192 * 4);
  for (let row = 0; row < 192; row += 16) {
    await breathe();
    drawPlan(192, plan, row, row + 16);
  }
  newTexture(UNITS.uPlan, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 192, 192, 0, gl.RGBA, gl.UNSIGNED_BYTE, plan);
  await breathe();
  newTexture(UNITS.uTrails, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 192, 192, 0, gl.RED, gl.UNSIGNED_BYTE, drawTrails(192));

  interface DepthMap { frame: WebGLFramebuffer; size: number; unit: number }
  const storeDepthMap = ({ unit }: DepthMap, size: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT16, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_SHORT, null);
  };
  const makeDepthMap = (unit: number, size: number) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const map = { frame: gl.createFramebuffer(), size, unit, texture };
    storeDepthMap(map, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, map.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
    gl.drawBuffers([gl.NONE]);
    return map;
  };
  const shadowMap = makeDepthMap(UNITS.uShadow, small ? 1536 : 2560);
  const topMap = makeDepthMap(UNITS.uTop, 1024);
  const farShadowMap = makeDepthMap(UNITS.uFarShadow, small ? 1024 : 2048);
  // Four in one, a corner for each direction of skylight.
  const skyShadowMap = makeDepthMap(UNITS.uSkyShadow, small ? 1536 : 2560);
  const depthMaps = [shadowMap, topMap, farShadowMap, skyShadowMap];

  // The sky is painted here once, all round, then looked up by the background, the water and the windows.
  const skySize = small ? { width: 2560, height: 384 } : { width: 4096, height: 576 };
  const skyFrame = gl.createFramebuffer();
  const skyTexture = newTexture(UNITS.uSkyMap, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, skySize.width, skySize.height);
  gl.bindFramebuffer(gl.FRAMEBUFFER, skyFrame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, skyTexture, 0);

  const pictureSize = small ? 320 : 512;
  const treesFrame = gl.createFramebuffer();
  const treesTexture = newTexture(UNITS.uTrees, gl.LINEAR_MIPMAP_LINEAR);
  gl.texStorage2D(gl.TEXTURE_2D, 8, gl.RGBA8, pictureSize * TREE_PICTURES, pictureSize);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  interface Target { frame: WebGLFramebuffer; texture: WebGLTexture; width: number; height: number; divide: number; format: number }
  const makeTarget = (unit: number, format: number, divide = 1): Target => {
    const texture = newTexture(unit, gl.LINEAR);
    return { frame: gl.createFramebuffer(), texture, width: 0, height: 0, divide, format };
  };
  // Remade at a lower resolution while the view is moving.
  const picture = makeTarget(SPARE_UNIT, LIGHT);
  const contact = makeTarget(SPARE_UNIT, gl.RGBA8, 2);
  const shaftTarget = makeTarget(UNITS.uShafts, LIGHT, 4);
  const mirror = makeTarget(UNITS.uMirror, LIGHT, 2);
  const blooms = [2, 4, 8, 16, 32, 64].map((divide, i) => makeTarget(i ? SPARE_UNIT : UNITS.uBloom, LIGHT, divide));
  const working = [picture, contact, shaftTarget, mirror, ...blooms];
  // Always at full resolution: the running total of renders, and two developed pictures to fade between.
  const total = makeTarget(SPARE_UNIT, gl.RGBA16F);
  const plates = [makeTarget(SPARE_UNIT, gl.RGBA8), makeTarget(SPARE_UNIT, gl.RGBA8)];
  const depthTexture = newTexture(UNITS.uDepth, gl.NEAREST);
  /** A smaller copy of the depth, all the falling snow needs once the picture is finished. */
  const restDepth = newTexture(SPARE_UNIT, gl.NEAREST);
  const restFrame = gl.createFramebuffer();
  const lens = { frame: gl.createFramebuffer(), color: gl.createRenderbuffer(), depth: gl.createRenderbuffer() };
  const mirrorDepth = gl.createRenderbuffer();
  const topView = lookAt([0, 90, 0], [0, 0, 0], [0, 0, -1]);
  const topProjection = orthographic(66, 10, 112);
  const topMatrix = multiply(topProjection, topView);
  let shadowMatrix = topMatrix;
  let farShadowMatrix = topMatrix;
  const skyMatrices = new Float32Array(16 * SKY_RAYS);
  const skyRays = new Float32Array(4 * SKY_RAYS);

  /* --------------------------------------------------------------- state */

  /** Direction of the sunlight in the current render. */
  let light = SUN;
  /** Whether the shadow maps hold the sun's middle, as moving pictures need. */
  let shadowsCentred = false;
  let running = false;
  let disposed = false;
  let ready = false;
  let request = 0;
  let last = 0;
  let clock = 40;
  /** Resolution while moving, compared with the finished picture. */
  let moving = small ? 0.72 : 0.66;
  let slowFrames = 0;
  let settling = 0;
  /** Whether the picture is finished and the memory used to make it has been handed back. */
  let resting = false;
  let gliding = false;
  /** How many renders the total holds. */
  let renders = 0;
  let rest = 0;
  let scrolledAt = 0;
  /** Which plate is newest, and how far the picture has faded over to it. */
  let front = 0;
  let fade = 1;
  const view: View = { ...VIEWS[studio?.from ?? "front"] };
  const wanted: View = { ...view };

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  // Defaults for batches that are not instanced.
  gl.vertexAttrib4f(4, 0, 0, 0, 1);
  gl.vertexAttrib4f(5, 0, 0, 1, 0);

  const sizeTarget = (target: Target, fullWidth: number, fullHeight: number) => {
    target.width = Math.max(1, Math.ceil(fullWidth / target.divide));
    target.height = Math.max(1, Math.ceil(fullHeight / target.divide));
    gl.activeTexture(gl.TEXTURE0 + SPARE_UNIT);
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    const [layout, type] = target.format === gl.RGBA8 ? [gl.RGBA, gl.UNSIGNED_BYTE]
      : target.format === gl.RGBA16F ? [gl.RGBA, gl.HALF_FLOAT] : [gl.RGB, gl.HALF_FLOAT];
    gl.texImage2D(gl.TEXTURE_2D, 0, target.format, target.width, target.height, 0, layout, type, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
  };

  /** Prepares to draw at `scale` of full resolution; `smooth` adds the multisampling that moving pictures need. */
  let prepared = "";
  const prepare = (scale: number, smooth: boolean) => {
    const width = Math.max(1, Math.round(canvas.width * scale));
    const height = Math.max(1, Math.round(canvas.height * scale));
    const key = `${width} ${height} ${smooth}`;
    if (key === prepared) return;
    prepared = key;
    for (const target of working) sizeTarget(target, width, height);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0 + UNITS.uDepth);
    gl.bindTexture(gl.TEXTURE_2D, depthTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, width, height, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, picture.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTexture, 0);

    const store = (buffer: WebGLRenderbuffer, count: number, format: number, w: number, h: number) => {
      gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, count, format, w, h);
    };
    // One pixel is enough when it is not in use; it only frees the memory.
    store(lens.color, samples, LIGHT, smooth ? width : 1, smooth ? height : 1);
    store(lens.depth, samples, gl.DEPTH_COMPONENT24, smooth ? width : 1, smooth ? height : 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, lens.frame);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, lens.color);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, lens.depth);
    store(mirrorDepth, 0, gl.DEPTH_COMPONENT24, mirror.width, mirror.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.frame);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, mirrorDepth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const storeRestDepth = (width: number, height: number) => {
    gl.activeTexture(gl.TEXTURE0 + SPARE_UNIT);
    gl.bindTexture(gl.TEXTURE_2D, restDepth);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, width, height, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  };

  /** Hands back the memory that only making pictures needs: shadow maps, working copies and the running total. */
  const relax = () => {
    const width = Math.ceil(canvas.width / 2);
    const height = Math.ceil(canvas.height / 2);
    storeRestDepth(width, height);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, picture.frame);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, restFrame);
    gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, restDepth, 0);
    gl.blitFramebuffer(0, 0, picture.width, picture.height, 0, 0, width, height, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    prepare(0, false);
    for (const target of [total, plates[1 - front]]) sizeTarget(target, 1, 1);
    for (const map of depthMaps) storeDepthMap(map, 1);
    resting = true;
  };

  /** Takes the memory again, before anything new is drawn. */
  const wake = () => {
    if (!resting) return;
    resting = false;
    storeRestDepth(1, 1);
    for (const target of [total, plates[1 - front]]) sizeTarget(target, canvas.width, canvas.height);
    for (const map of depthMaps) storeDepthMap(map, map.size);
    drawTop();
    shadowsCentred = false;
  };

  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    const budget = Math.sqrt((small ? 1.5e6 : 3.4e6) / Math.max(1, clientWidth * clientHeight));
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5, Math.max(1, budget));
    const width = Math.max(1, Math.round(clientWidth * ratio));
    const height = Math.max(1, Math.round(clientHeight * ratio));
    if (canvas.width === width && canvas.height === height && total.width) return;
    wake();
    canvas.width = width;
    canvas.height = height;
    for (const target of [total, ...plates]) sizeTarget(target, width, height);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    renders = 0;
    // The plates are now blank, so draw something to look at straight away.
    if (ready) drawMoving();
  };

  const setShared = (p: Program, camera: Vec3) => {
    gl.useProgram(p.handle);
    gl.uniform3fv(p.at("uCam"), camera);
    gl.uniform3fv(p.at("uLight"), light);
  };

  const drawBatches = (chosen: (batch: Batch) => boolean = () => true) => {
    for (const batch of batches) {
      if (!chosen(batch)) continue;
      gl.bindVertexArray(batch.array);
      if (batch.instances) gl.drawArraysInstanced(gl.TRIANGLES, 0, batch.vertices, batch.instances);
      else gl.drawArrays(gl.TRIANGLES, 0, batch.vertices);
    }
  };

  /** Fills a depth map, or with `corner` just one quarter of it. */
  const drawDepth = (map: DepthMap, eye: Matrix, projection: Matrix, toward: Vec3, wide: boolean, corner = -1) => {
    const size = corner < 0 ? map.size : map.size / 2;
    const at = corner < 0 ? [0, 0] : [(corner & 1) * size, (corner >> 1) * size];
    gl.bindFramebuffer(gl.FRAMEBUFFER, map.frame);
    gl.viewport(at[0], at[1], size, size);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(at[0], at[1], size, size);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    // Trees lowered out of the way must not leave their shadows behind.
    const place = aim().place;
    const { line, slope } = sightFrom(place);
    setShared(depth, place);
    gl.uniform4fv(depth.at("uSight"), line);
    gl.uniform1f(depth.at("uSlope"), slope);
    gl.uniformMatrix4fv(depth.at("uView"), false, eye);
    gl.uniformMatrix4fv(depth.at("uProjection"), false, projection);
    gl.uniform4f(depth.at("uFace"), toward[0], toward[1], toward[2], 1);
    drawBatches((batch) => batch.casts === "both" || (wide && batch.casts === "wide"));
    gl.disable(gl.SCISSOR_TEST);
  };
  const drawTop = () => drawDepth(topMap, topView, topProjection, [0, 0, 1], false);

  /** Photographs the detailed trees once, so thousands more can stand in the woods as flat cards. */
  const bakeTrees = () => {
    const frame = treesFrame;
    const buffer = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, pictureSize * TREE_PICTURES, pictureSize);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, treesTexture, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, buffer);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const full = build((m) => buildConifer(m, 26, 11));
    const slim = build((m) => buildConifer(m, 21, 9));
    const open = build((m) => buildConifer(m, 17, 10, 1));
    const other = build((m) => buildHardwood(m, 23, 0.42));
    setShared(bake, [0, 0.5, 40]);
    gl.uniformMatrix4fv(bake.at("uView"), false, lookAt([0, 0.62, 2], [0, 0.5, 0]));
    gl.uniformMatrix4fv(bake.at("uProjection"), false, orthographic(0.5, 0.5, 4));
    [full, slim, open, maple, other].forEach((mesh, i) => {
      gl.viewport(i * pictureSize, 0, pictureSize, pictureSize);
      const { array, vertices } = upload(mesh, null, "none");
      gl.drawArrays(gl.TRIANGLES, 0, vertices);
      gl.deleteVertexArray(array);
    });
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteRenderbuffer(buffer);
    gl.activeTexture(gl.TEXTURE0 + UNITS.uTrees);
    steady();
  };

  /** Paints the sky in strips, so that no single one keeps the graphics chip busy for long. */
  const paintSky = async () => {
    const strips = 24;
    for (let i = 0; i < strips && !disposed; i += 1) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, skyFrame);
      gl.viewport(0, 0, skySize.width, skySize.height);
      gl.bindVertexArray(empty);
      setShared(skyPaint, [0, 0, 0]);
      gl.enable(gl.SCISSOR_TEST);
      const from = Math.floor((i * skySize.width) / strips);
      gl.scissor(from, 0, Math.ceil(((i + 1) * skySize.width) / strips) - from, skySize.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
      gl.flush();
      await breathe();
    }
  };

  /** Fills a target using one of the finishing programs. */
  const screen = (program: Program, target: Target | null, source: WebGLTexture | null, settle?: () => void) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.frame ?? null);
    gl.viewport(0, 0, target?.width ?? canvas.width, target?.height ?? canvas.height);
    gl.useProgram(program.handle);
    if (source) {
      gl.activeTexture(gl.TEXTURE0 + UNITS.uSource);
      gl.bindTexture(gl.TEXTURE_2D, source);
    }
    settle?.();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const drawParticles = (kind: number, count: number) => {
    gl.uniform1i(particles.at("uKind"), kind);
    gl.drawArrays(gl.TRIANGLES, 0, count * 6);
  };

  const drawSolids = (camera: Vec3, eye: Matrix, projection: Matrix, sight: number[], slope: number, water: number[], clip: number) => {
    setShared(solid, camera);
    gl.uniformMatrix4fv(solid.at("uView"), false, eye);
    gl.uniformMatrix4fv(solid.at("uProjection"), false, projection);
    gl.uniformMatrix4fv(solid.at("uShadowMatrix"), false, shadowMatrix);
    gl.uniformMatrix4fv(solid.at("uFarShadowMatrix"), false, farShadowMatrix);
    gl.uniformMatrix4fv(solid.at("uTopMatrix"), false, topMatrix);
    gl.uniformMatrix4fv(solid.at("uSkyMatrix"), false, skyMatrices);
    gl.uniform4fv(solid.at("uSkyRay"), skyRays);
    gl.uniform1f(solid.at("uGrain"), renders);
    gl.uniform4fv(solid.at("uLamps"), LAMPS);
    gl.uniform4f(solid.at("uFace"), camera[0], camera[1], camera[2], 0);
    gl.uniform4fv(solid.at("uSight"), sight);
    gl.uniform1f(solid.at("uSlope"), slope);
    gl.uniform4fv(solid.at("uMirrorInfo"), water);
    gl.uniform1f(solid.at("uClip"), clip);
    drawBatches();
  };

  const drawSky = (camera: Vec3, both: Matrix) => {
    gl.bindVertexArray(empty);
    setShared(sky, camera);
    gl.uniformMatrix4fv(sky.at("uInverse"), false, invert(both));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const castShadow = (map: DepthMap, from: Vec3, half: number, reach: number, wide: boolean, corner = -1) => {
    const eye = lookAt([from[0] * reach, from[1] * reach, from[2] * reach], [0, 0, 0]);
    const projection = orthographic(half, reach * 0.12, reach * 1.9);
    drawDepth(map, eye, projection, from, wide, corner);
    return multiply(projection, eye);
  };
  const castSun = () => {
    shadowMatrix = castShadow(shadowMap, light, 60, 150, false);
    farShadowMatrix = castShadow(farShadowMap, light, 215, 420, true);
  };

  interface Camera { place: Vec3; eye: Matrix; projection: Matrix; both: Matrix; f: number; aspect: number; shift: number[] }
  /** The camera for the current view, nudged by a fraction of a pixel in each still render. */
  const aim = (nudge = [0, 0]): Camera => {
    const aspect = canvas.width / canvas.height;
    const wide = Math.min(1, Math.max(0, (aspect - 0.9) / 0.9));
    const distance = view.distance * (1 + (1 - wide) * view.retreat);
    const f = 1 / Math.tan(((view.angle + (1 - wide) * 15) * Math.PI) / 360);
    const place: Vec3 = [
      view.x + Math.sin(view.across) * Math.cos(view.up) * distance,
      view.y + Math.sin(view.up) * distance,
      view.z + Math.cos(view.across) * Math.cos(view.up) * distance,
    ];
    place[1] = Math.max(place[1], terrainHeight(place[0], place[2]) + 7);
    const eye = lookAt(place, [view.x, view.y + view.lift * (1 + (1 - wide) * 0.3), view.z]);
    const shift = [0.17 * wide + (nudge[0] * 2) / canvas.width, 0.10 * (1 - wide) + (nudge[1] * 2) / canvas.height];
    const projection = perspective(f, aspect, shift[0], shift[1]);
    return { place, eye, projection, both: multiply(projection, eye), f, aspect, shift };
  };

  /** The line from the camera to the house, which trees are kept clear of. */
  const sightFrom = ([x, y, z]: Vec3) => {
    const flat = Math.hypot(view.x - x, view.z - z) || 1;
    return { line: [(view.x - x) / flat, (view.z - z) / flat, 0, flat], slope: (y - view.y + 2) / flat };
  };

  /** Draws the estate, into the multisampled lens or straight into the picture. */
  const expose = ({ place: camera, eye, projection, both }: Camera, frame: WebGLFramebuffer, withMirror: boolean) => {
    const { line, slope } = sightFrom(camera);

    // The nearest pond in view gets a true reflection; the other reflects the sky.
    const partInView = (outline: [number, number][], y: number) => {
      const box = [1, 1, -1, -1];
      for (const [x, z] of outline) {
        const w = both[3] * x + both[7] * y + both[11] * z + both[15];
        if (w <= 0) continue;
        const px = (both[0] * x + both[4] * y + both[8] * z + both[12]) / w;
        const py = (both[1] * x + both[5] * y + both[9] * z + both[13]) / w;
        box[0] = Math.min(box[0], px);
        box[1] = Math.min(box[1], py);
        box[2] = Math.max(box[2], px);
        box[3] = Math.max(box[3], py);
      }
      const edges = box.map((edge, i) => Math.min(1, Math.max(-1, edge + (i < 2 ? -0.03 : 0.03))));
      return edges[2] - edges[0] > 0.02 && edges[3] - edges[1] > 0.02 ? edges : null;
    };
    const upper = partInView(pondOutlines.upper, POND_LEVEL.upper);
    const part = upper ?? partInView(pondOutlines.lower, POND_LEVEL.lower);
    const level = part && (upper ? POND_LEVEL.upper : POND_LEVEL.lower);
    if (part && level !== null && withMirror) {
      const flip = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * level, 0, 1]);
      const below = multiply(eye, flip);
      const under: Vec3 = [camera[0], 2 * level - camera[1], camera[2]];
      // A texture cannot be read while it is being drawn to, so unhook it first.
      gl.activeTexture(gl.TEXTURE0 + UNITS.uMirror);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.frame);
      gl.viewport(0, 0, mirror.width, mirror.height);
      // Only the part of the picture that has water in it needs a reflection.
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(
        Math.floor((part[0] * 0.5 + 0.5) * mirror.width), Math.floor((part[1] * 0.5 + 0.5) * mirror.height),
        Math.ceil((part[2] - part[0]) * 0.5 * mirror.width), Math.ceil((part[3] - part[1]) * 0.5 * mirror.height),
      );
      gl.clear(gl.DEPTH_BUFFER_BIT);
      drawSolids(under, below, projection, [0, 0, 0, 0], 0, [0, 0, 1, 1], level + 0.05);
      drawSky(under, multiply(projection, below));
      gl.disable(gl.SCISSOR_TEST);
      gl.activeTexture(gl.TEXTURE0 + UNITS.uMirror);
      gl.bindTexture(gl.TEXTURE_2D, mirror.texture);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, picture.width, picture.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (frame === lens.frame) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    drawSolids(
      camera, eye, projection, line, slope,
      [level ?? 0, level === null ? 0 : 1, 1 / picture.width, 1 / picture.height], -1000,
    );
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    drawSky(camera, both);
    gl.bindVertexArray(empty);
  };

  const bindTexture = (unit: number, texture: WebGLTexture | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  };

  /** Bloom, sun shafts and film colour: light in, a finished plate out. */
  const develop = (source: Target, { both }: Camera, contactShadows: number) => {
    blooms.forEach((target, i) => screen(down, target, i ? blooms[i - 1].texture : source.texture, () =>
      gl.uniform1f(down.at("uThreshold"), i ? 0 : 1.25)));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = blooms.length - 1; i > 0; i -= 1) screen(upward, blooms[i - 1], blooms[i].texture);
    gl.disable(gl.BLEND);

    const [dx, dy, dz] = DISC;
    const depthOfSun = both[3] * dx + both[7] * dy + both[11] * dz;
    const sun = [
      ((both[0] * dx + both[4] * dy + both[8] * dz) / depthOfSun) * 0.5 + 0.5,
      ((both[1] * dx + both[5] * dy + both[9] * dz) / depthOfSun) * 0.5 + 0.5,
    ];
    const offScreen = Math.max(Math.abs(sun[0] - 0.5), Math.abs(sun[1] - 0.5));
    const rays = depthOfSun <= 0 ? 0 : Math.max(0, 1 - Math.max(0, offScreen - 0.5) * 2);
    screen(shafts, shaftTarget, source.texture, () => gl.uniform2f(shafts.at("uSun"), rays ? sun[0] : 0.5, rays ? sun[1] : 0.5));
    bindTexture(UNITS.uOcclusion, contact.texture);
    screen(finish, plates[front], source.texture, () => {
      // With the sun behind you everything is lit, so open the lens a little less.
      const towardSun = (Math.sin(view.across) * -dx + Math.cos(view.across) * -dz) * 0.5 + 0.5;
      gl.uniform1f(finish.at("uExposure"), EXPOSURE * (0.78 + 0.22 * towardSun));
      gl.uniform1f(finish.at("uShaft"), 0.085 * rays);
      gl.uniform1f(finish.at("uContact"), contactShadows);
    });
    // The two share a texture unit.
    bindTexture(UNITS.uSkyShadow, skyShadowMap.texture);
  };

  /** One quick picture of a moving view, lit by estimates. */
  const drawMoving = () => {
    renders = 0;
    wake();
    prepare(moving, true);
    light = SUN;
    skyRays.fill(0);
    if (!shadowsCentred) castSun();
    shadowsCentred = true;
    const camera = aim();
    expose(camera, lens.frame, true);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, lens.frame);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, picture.frame);
    const { width, height } = picture;
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    screen(occlusion, contact, null, () => {
      gl.uniform4f(occlusion.at("uLens"), camera.aspect / camera.f, 1 / camera.f, NEAR, FAR);
      gl.uniform2f(occlusion.at("uShift"), camera.shift[0], camera.shift[1]);
    });
    develop(picture, camera, 1);
    fade = 1;
    gl.enable(gl.DEPTH_TEST);
  };

  /**
   * Adds one more full-resolution render to the total. Each has the sun at a different point of its disc, skylight
   * from four directions (two of them new), and the camera a fraction of a pixel away, so together they have true soft
   * shadows, light that fades naturally into corners, and perfectly smooth edges.
   */
  const refine = () => {
    wake();
    prepare(1, false);
    const i = renders;
    renders += 1;
    const part = (step: number, n = i) => (0.5 + n * step) % 1;
    const r = 0.026 * Math.sqrt(part(0.6180339887));
    const angle = i * 2.39996;
    light = normalize([SUN[0] + r * Math.cos(angle) * -SUN[2], SUN[1] + r * Math.sin(angle), SUN[2] + r * Math.cos(angle) * SUN[0]]);
    castSun();
    shadowsCentred = false;
    for (let n = i ? SKY_RAYS + (i - 1) * NEW_RAYS : 0; n < SKY_RAYS + i * NEW_RAYS; n += 1) {
      const height = 0.03 + 0.97 * part(0.7548776662, n);
      const turn = part(0.5698402910, n) * Math.PI * 2;
      const flat = Math.sqrt(1 - height * height);
      const ray: Vec3 = [Math.cos(turn) * flat, height, Math.sin(turn) * flat];
      const corner = n % SKY_RAYS;
      skyMatrices.set(castShadow(skyShadowMap, ray, 72, 150, true, corner), corner * 16);
      skyRays.set([...ray, 1], corner * 4);
    }

    const camera = aim([part(0.8191725134) - 0.5, part(0.6710436067) - 0.5]);
    expose(camera, picture.frame, i % 3 === 0);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    gl.blendColor(0, 0, 0, 1 / renders);
    screen(add, total, picture.texture);
    gl.disable(gl.BLEND);
    if (renders === first) {
      front = 1 - front;
      fade = ready && !still ? 0 : 1;
    }
    if (renders >= first && (renders % 6 === 0 || renders === most)) develop(total, camera, 0);
    gl.enable(gl.DEPTH_TEST);
  };

  /** Puts the plate on screen with snow, smoke and lamplight moving over it. */
  const present = () => {
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(empty);
    bindTexture(UNITS.uOld, plates[1 - front].texture);
    screen(show, null, plates[front].texture, () => gl.uniform1f(show.at("uFade"), fade * fade * (3 - 2 * fade)));
    bindTexture(UNITS.uDepth, resting ? restDepth : depthTexture);
    const { place, eye, projection, f } = aim();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    setShared(particles, place);
    gl.uniformMatrix4fv(particles.at("uView"), false, eye);
    gl.uniformMatrix4fv(particles.at("uProjection"), false, projection);
    gl.uniform1f(particles.at("uTime"), clock);
    gl.uniform1f(particles.at("uPixels"), (f * canvas.height) / 2);
    gl.uniform2f(particles.at("uRange"), NEAR, FAR);
    gl.uniform2f(particles.at("uScreen"), 1 / canvas.width, 1 / canvas.height);
    gl.uniform4fv(particles.at("uSpots"), FLUES.flatMap((p) => [...p, 1]));
    drawParticles(1, 90);
    if (!studio) {
      gl.uniform4fv(particles.at("uSpots"), glows.flat());
      drawParticles(2, glows.length);
    }
    if (!studio) drawParticles(0, small ? 2600 : 4600);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
  };

  /** Lowers the resolution of moving pictures, never of the finished one, on slower devices. */
  const adapt = (elapsed: number) => {
    // The first few frames after a change of size are always slow.
    if (settling > 0) {
      settling -= 1;
      return;
    }
    slowFrames = Math.max(0, slowFrames + (elapsed > 30 && elapsed < 500 ? 1 : -0.5));
    if (slowFrames > 5 && moving > 0.35) {
      moving *= 0.8;
      slowFrames = 0;
      settling = 3;
    }
  };

  const frame = (time: number) => {
    request = 0;
    if (disposed || !running) return;
    const elapsed = last ? time - last : 16;
    const keys = Object.keys(view) as (keyof View)[];
    const isMoving = keys.some((key) => Math.abs(wanted[key] - view[key]) > (key === "across" || key === "up" ? 0.0006 : 0.03));
    // Slow snow needs no more than 30 pictures a second, which spares batteries.
    if (resting && !isMoving && elapsed < 30) {
      schedule();
      return;
    }
    last = time;
    const step = Math.min(elapsed, 60) / 1000;
    if (!still) clock += step;

    if (isMoving && !still) {
      const ease = 1 - Math.exp(-step * (gliding ? 2.6 : 9));
      for (const key of keys) view[key] += (wanted[key] - view[key]) * ease;
      if (renders) settling = 3;
      adapt(elapsed);
      drawMoving();
    } else if (isMoving) {
      Object.assign(view, wanted);
      renders = 0;
    } else if (renders < most) {
      // Give way to scrolling, and on slow devices leave gaps between renders for the page and the snow.
      if (rest > 0) rest -= 1;
      else if (time - scrolledAt > 140) {
        refine();
        rest = Math.min(3, Math.floor(elapsed / 45));
      }
    }
    fade = Math.min(1, fade + step / 0.7);

    if (renders === most && fade === 1 && !resting) relax();
    if (ready || renders >= first) present();
    if (!ready && renders >= first) {
      ready = true;
      onReady();
    }
    if (!still || renders < most) schedule();
  };

  const schedule = () => {
    if (!request && running && !disposed) request = requestAnimationFrame(frame);
  };

  const onScroll = () => {
    scrolledAt = performance.now();
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const lost = (event: Event) => {
    event.preventDefault();
    running = false;
    disposed = true;
    window.removeEventListener("scroll", onScroll);
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  // Give the browser time to compile in the background before asking for the results.
  const patient = gl.getExtension("KHR_parallel_shader_compile");
  if (patient) {
    const patience = performance.now() + 8000;
    const busy = () => programs.some((program) => !gl.getProgramParameter(program.handle, patient.COMPLETION_STATUS_KHR));
    while (busy() && performance.now() < patience) await new Promise((resolve) => setTimeout(resolve, 20));
  }

  try {
    for (const program of programs) {
      program.check();
      gl.useProgram(program.handle);
      for (const [name, unit] of Object.entries(UNITS)) {
        const place = program.at(name);
        if (place) gl.uniform1i(place, unit);
      }
    }
    bakeTrees();
    await paintSky();
    drawTop();
  } catch (error) {
    console.error(error);
    canvas.removeEventListener("webglcontextlost", lost);
    window.removeEventListener("scroll", onScroll);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
  resize();

  return {
    turn(across, up) {
      wanted.across += across;
      wanted.up = Math.min(0.75, Math.max(0.12, wanted.up + up));
      gliding = false;
      schedule();
    },
    look(from) {
      const next = VIEWS[from];
      // Go round the shorter way.
      const turns = Math.round((view.across - next.across) / (Math.PI * 2));
      Object.assign(wanted, next, { across: next.across + turns * Math.PI * 2 });
      gliding = true;
      schedule();
    },
    setRunning(next) {
      running = next;
      last = 0;
      schedule();
    },
    resize() {
      resize();
      schedule();
    },
    spots() {
      const { place, both, f } = aim();
      return glows.map(([x, y, z, size]) => {
        const w = both[3] * x + both[7] * y + both[11] * z + both[15];
        return [
          0.5 + (both[0] * x + both[4] * y + both[8] * z + both[12]) / w / 2,
          0.5 - (both[1] * x + both[5] * y + both[9] * z + both[13]) / w / 2,
          (size * f) / Math.hypot(x - place[0], y - place[1], z - place[2]) / 2,
        ];
      });
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(request);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

function invert(m: Matrix): Matrix {
  const out = new Float32Array(16);
  const rows = Array.from({ length: 4 }, (_, r) => [m[r], m[4 + r], m[8 + r], m[12 + r], ...[0, 1, 2, 3].map((c) => +(c === r))]);
  for (let c = 0; c < 4; c += 1) {
    let pivot = c;
    for (let r = c + 1; r < 4; r += 1) if (Math.abs(rows[r][c]) > Math.abs(rows[pivot][c])) pivot = r;
    [rows[c], rows[pivot]] = [rows[pivot], rows[c]];
    const divisor = rows[c][c];
    rows[c] = rows[c].map((v) => v / divisor);
    for (let r = 0; r < 4; r += 1) {
      if (r === c) continue;
      const factor = rows[r][c];
      rows[r] = rows[r].map((v, i) => v - factor * rows[c][i]);
    }
  }
  for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) out[c * 4 + r] = rows[r][4 + c];
  return out;
}
