/*
 * Draws the lake, off the main thread: the page never waits for its shaders. The slow light (aurora,
 * clouds) is redrawn 30 times a second in few pixels and gathered over time; the picture, on every
 * frame, at the screen's resolution. The ranges are drawn once.
 */
import * as S from './shaders';

export type LakeMessage =
  | { type: 'start'; canvas: OffscreenCanvas; width: number; height: number; density: number; day: boolean; still: boolean }
  | { type: 'size'; width: number; height: number; density: number }
  | { type: 'pointer'; x: number; y: number };

type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Target = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };

const scope = self as unknown as { onmessage: ((e: MessageEvent<LakeMessage>) => void) | null; postMessage(m: 'ready' | 'failed'): void };

/** the horizon, from the bottom */
const HORIZON = 0.25;
const AURORA = 5.4;
const EXPOSURE = 1.25;
/** the slow light's resolution */
const SOFT = 0.5;
const STARS = 26000;
const LAND = 4096;
/** time at the first frame: the sky is already moving */
const T0 = 40;
/** frames of slow light gathered before the picture is clean */
const SETTLED = 24;

let gl: WebGL2RenderingContext;
let canvas: OffscreenCanvas;
let programs: Record<'soft' | 'down' | 'up' | 'compose' | 'star' | 'bake', Program>;
let noise: WebGLTexture;
let land: WebGLTexture;
let quad: WebGLBuffer;
let stars: WebGLBuffer;
let day = false;
let still = false;
/** CSS px, and device pixels per CSS px */
let box = { w: 1, h: 1, density: 1 };
/** less than 1 on a GPU that can't keep up */
let detail = 1;
let W = 1;
let H = 1;
let dpr = 1;
let soft: Target;
let bloom: Target[] = [];
let ground: { t: WebGLTexture; f: WebGLFramebuffer } | null = null;
/** frames of slow light since the last change */
let frames = 0;
let softAt = -1;
let start = 0;
let resized = true;
const pointer = { x: 0.5, y: 0.6, on: 0 };

let seed = 0x9e3779b9;
const random = () => {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
};

function texture(w: number, h: number, inner: number, type: number, data: ArrayBufferView | null, filter: number, wrap: number) {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, gl.RGBA, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return t;
}

function target(w: number, h: number): Target {
  const t = texture(w, h, gl.RGBA16F, gl.HALF_FLOAT, null, gl.LINEAR, gl.CLAMP_TO_EDGE);
  const f = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, f, w, h };
}

/** every program at once, compiled in parallel where the browser can: waited for, never blocked on */
async function compile(): Promise<typeof programs> {
  const sources = {
    soft: [S.VERT, S.SOFT],
    down: [S.VERT, S.DOWN],
    up: [S.VERT, S.UP],
    compose: [S.VERT, S.COMPOSE],
    star: [S.STAR_V, S.STAR_F],
    bake: [S.VERT, S.BAKE],
  } as const;
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const linked = Object.entries(sources).map(([name, [vertex, fragment]]) => {
    const p = gl.createProgram()!;
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, name === 'star' ? 'aStar' : 'aPos');
    gl.linkProgram(p);
    return [name, p] as const;
  });
  while (parallel && !linked.every(([, p]) => gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))) {
    await new Promise((r) => setTimeout(r, 16));
  }
  return Object.fromEntries(
    linked.map(([name, p]) => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`lake: ${name}: ${gl.getProgramInfoLog(p)}`);
      const u: Program['u'] = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < n; i++) {
        const { name: key } = gl.getActiveUniform(p, i)!;
        u[key] = gl.getUniformLocation(p, key);
      }
      return [name, { p, u }];
    }),
  ) as typeof programs;
}

/** the outline of the ground: three ranges, and a line of firs on the shore */
function outline(): Float32Array {
  const out = new Float32Array(LAND * 4);
  const lattice = Array.from({ length: 4096 }, random);
  const smooth = (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const s = f * f * (3 - 2 * f);
    return lattice[i & 4095] * (1 - s) + lattice[(i + 1) & 4095] * s;
  };
  const ridge = (x: number, octaves: number) => {
    let v = 0;
    let a = 0.5;
    let g = 1;
    for (let i = 0; i < octaves; i++) {
      const n = 1 - Math.abs(2 * smooth(x + i * 57.3) - 1);
      v += a * n * g;
      g = Math.min(1, n * 1.3);
      x *= 2.13;
      a *= 0.5;
    }
    return v;
  };
  for (let i = 0; i < LAND; i++) {
    const x = i / LAND;
    const valley = 0.35 + 0.65 * Math.min(1, Math.abs(x - 0.47) * 2.3);
    out[i * 4] = 0.02 + 0.235 * ridge(x * 4.2 + 3.1, 8) ** 1.5 * (0.6 + 0.4 * valley);
    out[i * 4 + 1] = 0.21 * ridge(x * 3.1 + 21.7, 8) ** 1.6 * valley;
    out[i * 4 + 2] = 0.17 * ridge(x * 2.3 + 40.2, 7) ** 1.5 * valley ** 2.2;
    out[i * 4 + 3] = 0.004 + 0.006 * smooth(x * 30);
  }
  for (let k = 0; k < 420; k++) {
    const c = random();
    const edge = Math.abs(c - 0.47) * 2;
    const h = (0.012 + 0.05 * random() * random()) * (0.35 + 1.1 * edge * edge);
    const w = h * 0.17;
    for (let i = Math.max(0, Math.floor((c - w) * LAND)); i <= Math.min(LAND - 1, (c + w) * LAND); i++) {
      const tier = 1 - Math.abs(i / LAND - c) / w;
      const y = 0.006 + h * Math.max(0, tier - 0.1 * (0.5 + 0.5 * Math.sin(tier * 34)));
      out[i * 4 + 3] = Math.max(out[i * 4 + 3], y);
    }
  }
  return out;
}

function use(program: Program, w: number, h: number, time: number, inputs: Record<string, WebGLTexture> = {}, param?: [number, number, number, number]) {
  const { p, u } = program;
  gl.useProgram(p);
  gl.viewport(0, 0, w, h);
  gl.uniform4f(u.uRes ?? null, w, h, W / H, 0);
  gl.uniform4f(u.uTime ?? null, time, frames, HORIZON, dpr);
  gl.uniform1f(u.uSun ?? null, day ? 1 : 0);
  gl.uniform4f(u.uPtr ?? null, pointer.x, pointer.y, pointer.on, EXPOSURE);
  if (param) gl.uniform4f(u.uP ?? null, ...param);
  gl.uniform4f(u.uSoftPx ?? null, soft.w, soft.h, 1 / soft.w, 1 / soft.h);
  let unit = 0;
  for (const [name, t] of Object.entries({ uNoise: noise, ...inputs })) {
    if (!u[name]) continue;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(u[name], unit++);
  }
}

function fill() {
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function resize() {
  resized = false;
  dpr = Math.min(box.density, 2) * detail;
  W = canvas.width = Math.max(2, Math.round(box.w * dpr));
  H = canvas.height = Math.max(2, Math.round(box.h * dpr));
  for (const old of [soft, ...bloom, ground]) {
    if (!old) continue;
    gl.deleteTexture(old.t);
    gl.deleteFramebuffer(old.f);
  }
  soft = target(Math.max(2, Math.round(box.w * SOFT * detail)), Math.max(2, Math.round(box.h * SOFT * detail)));
  bloom = [];
  for (let i = 0, { w, h } = soft; i < 5; i++) {
    w = Math.max(2, w >> 1);
    h = Math.max(2, h >> 1);
    bloom.push(target(w, h));
  }
  frames = 0;
  // the ranges, once, with smaller copies for their reflection
  const h = Math.max(16, Math.round(H * 0.3));
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 5, gl.RGBA8, Math.max(16, W), h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const f = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  ground = { t, f };
  use(programs.bake, Math.max(16, W), h, T0, { uLand: land });
  fill();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.generateMipmap(gl.TEXTURE_2D);
}

function softLight(time: number) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, soft.f);
  use(programs.soft, soft.w, soft.h, time, {}, [AURORA, day ? 1 : 0, 0, 0]);
  if (frames > 0) {
    // each frame is a noisy sample: they are averaged, then follow the movement
    const k = Math.max(1 / (frames + 1), 0.12);
    gl.enable(gl.BLEND);
    gl.blendColor(k, k, k, k);
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
  }
  fill();
  gl.disable(gl.BLEND);
  let from = soft;
  for (const b of bloom) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
    use(programs.down, b.w, b.h, time, { uSrc: from.t }, [1 / from.w, 1 / from.h, 0, 0]);
    fill();
    from = b;
  }
  gl.enable(gl.BLEND);
  gl.blendColor(0.55, 0.55, 0.55, 1);
  gl.blendFunc(gl.CONSTANT_COLOR, gl.ONE_MINUS_CONSTANT_COLOR);
  for (let i = bloom.length - 1; i > 0; i--) {
    const a = bloom[i];
    const b = bloom[i - 1];
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
    use(programs.up, b.w, b.h, time, { uSrc: a.t }, [0.5 / a.w, 0.5 / a.h, 1, 0]);
    fill();
  }
  gl.disable(gl.BLEND);
  frames++;
}

/** a GPU that can't hold 45 frames a second gets fewer pixels, step by step */
let slowSince = 0;
let lastFrame = 0;
let pace = 16;
function watch(now: number) {
  const dt = now - lastFrame;
  lastFrame = now;
  if (dt > 250) return void (slowSince = now);
  pace += (dt - pace) * 0.05;
  if (pace < 22) slowSince = now;
  else if (now - slowSince > 1500 && detail > 0.5) {
    detail = Math.max(0.5, detail * 0.8);
    slowSince = now + 1500;
    pace = 16;
    resized = true;
  }
}

function draw(now: number) {
  if (resized) resize();
  start ||= now;
  if (!still) watch(now);
  const time = T0 + (still ? 0 : (now - start) / 1000);
  if (now - softAt > 32 || frames < SETTLED) {
    softAt = now;
    softLight(time);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  use(programs.compose, W, H, time, { uSoft: soft.t, uBloom: bloom[0].t, uLand: land, uWide: bloom[4].t, uBake: ground!.t });
  fill();
  if (!day) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    use(programs.star, W, H, time, { uSoft: soft.t, uLand: land });
    gl.bindBuffer(gl.ARRAY_BUFFER, stars);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.POINTS, 0, STARS);
    gl.disable(gl.BLEND);
  }
  if (frames === 4) scope.postMessage('ready');
  // a still sky is drawn until it is clean, then left alone
  if (still && frames >= SETTLED) return void (drawing = false);
  requestAnimationFrame(draw);
}

let drawing = false;
function wake() {
  if (drawing || !programs) return;
  drawing = true;
  requestAnimationFrame(draw);
}

async function begin(m: Extract<LakeMessage, { type: 'start' }>) {
  canvas = m.canvas;
  day = m.day;
  still = m.still;
  box = { w: m.width, h: m.height, density: m.density };
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!context) throw new Error('lake: no WebGL 2');
  gl = context;
  if (!gl.getExtension('EXT_color_buffer_float') || !gl.getExtension('OES_texture_float_linear')) throw new Error('lake: no float textures');
  canvas.addEventListener('webglcontextlost', () => scope.postMessage('failed'));
  const made = await compile();
  const dots = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < dots.length; i++) dots[i] = random() * 256;
  noise = texture(256, 256, gl.RGBA8, gl.UNSIGNED_BYTE, dots, gl.LINEAR, gl.REPEAT);
  land = texture(LAND, 1, gl.RGBA32F, gl.FLOAT, outline(), gl.LINEAR, gl.CLAMP_TO_EDGE);
  quad = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  stars = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, stars);
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: STARS * 4 }, random), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  programs = made;
  wake();
}

scope.onmessage = ({ data: m }) => {
  if (m.type === 'start') {
    begin(m).catch((e) => {
      console.warn(e);
      scope.postMessage('failed');
    });
  } else if (m.type === 'size') {
    if (m.width === box.w && m.height === box.h && m.density === box.density) return;
    box = { w: m.width, h: m.height, density: m.density };
    resized = true;
    wake();
  } else {
    pointer.x = m.x;
    pointer.y = m.y;
    pointer.on = 1;
  }
};
