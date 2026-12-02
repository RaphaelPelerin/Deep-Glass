/**
 * Mirrors: refraction where the backdrop can't be bent.
 *
 * Safari, every iPhone browser (all WebKit) and Firefox take no SVG filter in `backdrop-filter`,
 * so the glass there only frosts what is behind it. A pane with `data-dg-mirror="selector"` draws
 * the text of the elements the selector names into a canvas of its own, under its content, lined
 * up with the originals, and bends it with its lens in WebGL, at the screen's full resolution: the
 * text under it bends for real. The rest of the backdrop stays frosted.
 *
 * Why not an SVG filter on copies of those elements: WebKit draws nothing for a displacement
 * filter on HTML content, and on SVG content it computes the filter at one pixel per CSS pixel,
 * blocky on a phone's screen. A shader has neither problem.
 */

import { lensMap, type LensMap, type LensShape } from './lens';
import type { Optics } from './filters';

/** a word, where it sits in its element, and how it looks */
interface Word {
  text: string;
  /** from the element's top left corner, CSS px */
  x: number;
  y: number;
  w: number;
  h: number;
  font: string;
  color: string;
  spacing: string;
  /** its width as the canvas draws it, and the font's height above and below the baseline */
  drawn: number;
  ascent: number;
  descent: number;
  /** opacity between the element and the word */
  alpha: number;
}

interface Source {
  el: HTMLElement;
  words: Word[];
}

interface Gl {
  gl: WebGLRenderingContext;
  scene: WebGLTexture;
  map: WebGLTexture;
  size: WebGLUniformLocation | null;
  scale: WebGLUniformLocation | null;
  spread: WebGLUniformLocation | null;
}

interface Mirror {
  /** clips to the pane's shape */
  layer: HTMLElement;
  /** what the pane shows: the bent text */
  canvas: HTMLCanvasElement;
  /** the text as it lies under the pane, unbent */
  scene: HTMLCanvasElement;
  g: CanvasRenderingContext2D | null;
  gl: Gl | null;
  sources: Source[];
  shape: LensShape;
  optics: Optics;
  /** the lens map it bends with, and the one in its texture */
  map: { key: string; map: LensMap };
  loaded: string;
  /** the canvas's size, CSS px, and pixels per CSS px */
  w: number;
  h: number;
  dpr: number;
  /** what was drawn last: nothing moved, nothing to draw */
  drawn: string;
}

const mirrors = new Map<HTMLElement, Mirror>();
const visible = new Set<HTMLElement>();
let frame = 0;
let later: ReturnType<typeof setTimeout> | undefined;

/** the few lens maps in use, newest last */
const maps = new Map<string, LensMap>();
const MAPS = 8;
/** map pixels per CSS px: the GPU smooths between them */
const MAP_RESOLUTION = 1;
const MAX_MAP = 512;
/** the widest a color fringe gets, px (as in the filters) */
const MAX_FRINGE = 1.5;

function mapOf(shape: LensShape): { key: string; map: LensMap } {
  const key = JSON.stringify(shape);
  let map = maps.get(key);
  if (map) {
    maps.delete(key);
  } else {
    map = lensMap(shape, Math.min(MAP_RESOLUTION, MAX_MAP / Math.max(shape.width, shape.height, 1)));
    if (maps.size >= MAPS) maps.delete(maps.keys().next().value!);
  }
  maps.set(key, map);
  return { key, map };
}

// ---------- the text under a pane ----------

/** the elements a pane mirrors: never itself, nor what it holds, nor what holds it */
function sourcesOf(el: HTMLElement): HTMLElement[] {
  const selector = el.getAttribute('data-dg-mirror');
  if (!selector) return [];
  let found: HTMLElement[];
  try {
    found = [...document.querySelectorAll<HTMLElement>(selector)];
  } catch {
    return [];
  }
  return found.filter((s) => !s.contains(el) && !el.contains(s));
}

const transformed = (text: string, how: string) =>
  how === 'uppercase'
    ? text.toUpperCase()
    : how === 'lowercase'
      ? text.toLowerCase()
      : how === 'capitalize'
        ? text.replace(/(^|\s)(\S)/g, (_, a: string, b: string) => a + b.toUpperCase())
        : text;

const opacity = (el: Element) => parseFloat(getComputedStyle(el).opacity) || 0;

/** the words of an element, where they are now, in their fonts and colors */
function wordsOf(src: HTMLElement, g: CanvasRenderingContext2D): Word[] {
  const words: Word[] = [];
  const origin = src.getBoundingClientRect();
  const walker = document.createTreeWalker(src, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const styles = new Map<Element, { cs: CSSStyleDeclaration; alpha: number }>();
  const styleOf = (el: Element) => {
    let s = styles.get(el);
    if (!s) {
      // and the opacity of what lies between the source and this element (the source's own is read live)
      let alpha = 1;
      for (let n: Element | null = el; n && n !== src; n = n.parentElement) alpha *= opacity(n);
      s = { cs: getComputedStyle(el), alpha };
      styles.set(el, s);
    }
    return s;
  };
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    const text = node.nodeValue ?? '';
    if (!parent || !text.trim()) continue;
    const { cs, alpha } = styleOf(parent);
    if (cs.visibility !== 'visible' || !alpha) continue;
    const fill = cs.getPropertyValue('-webkit-text-fill-color') || cs.color;
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const spacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    const size = parseFloat(cs.fontSize) || 16;
    g.font = font;
    if ('letterSpacing' in g) g.letterSpacing = spacing;
    for (const m of text.matchAll(/\S+/g)) {
      range.setStart(node, m.index!);
      range.setEnd(node, m.index! + m[0].length);
      const r = range.getClientRects()[0];
      if (!r || r.width < 0.5) continue;
      const word = transformed(m[0], cs.textTransform);
      const t = g.measureText(word);
      words.push({
        text: word,
        x: r.left - origin.left,
        y: r.top - origin.top,
        w: r.width,
        h: r.height,
        font,
        color: fill,
        spacing,
        drawn: t.width,
        ascent: t.fontBoundingBoxAscent || size * 0.9,
        descent: t.fontBoundingBoxDescent || size * 0.25,
        alpha,
      });
    }
  }
  return words;
}

/** the opacity an element is drawn with: its own and all its ancestors' */
function opacityOf(el: HTMLElement): number {
  let a = 1;
  for (let n: Element | null = el; n && a > 0; n = n.parentElement) a *= opacity(n);
  return a;
}

// ---------- WebGL ----------

const VERTEX = `attribute vec2 pos; varying vec2 v;
void main() { v = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5); gl_Position = vec4(pos, 0.0, 1.0); }`;

/** as feDisplacementMap: what shows at p is what lies at p + scale × (map − ½); red, green and blue a little apart */
const FRAGMENT = `precision highp float;
uniform sampler2D scene; uniform sampler2D map;
uniform vec2 size; uniform float scale; uniform float spread;
varying vec2 v;
void main() {
  vec2 off = scale * (texture2D(map, v).rg - 0.5) / size;
  vec4 g = texture2D(scene, v + off);
  if (spread > 0.0) {
    vec4 r = texture2D(scene, v + off * (1.0 - spread));
    vec4 b = texture2D(scene, v + off * (1.0 + spread));
    gl_FragColor = vec4(r.r, g.g, b.b, max(max(r.a, g.a), b.a));
  } else {
    gl_FragColor = g;
  }
}`;

function setup(canvas: HTMLCanvasElement): Gl | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;
  const shader = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'pos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit: number, name: string) => {
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(prog, name), unit);
    return t;
  };
  const scene = texture(0, 'scene');
  const map = texture(1, 'map');
  return {
    gl,
    scene,
    map,
    size: gl.getUniformLocation(prog, 'size'),
    scale: gl.getUniformLocation(prog, 'scale'),
    spread: gl.getUniformLocation(prog, 'spread'),
  };
}

// ---------- panes ----------

/** (re)builds a pane's mirror for this lens, and reads the text under it again */
export function mirrorOn(el: HTMLElement, shape: LensShape, optics: Optics): void {
  let m = mirrors.get(el);
  if (!m) {
    const layer = document.createElement('span');
    layer.className = 'dg-mirror';
    layer.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    canvas.className = 'dg-mirror__canvas';
    layer.append(canvas);
    const scene = document.createElement('canvas');
    m = { layer, canvas, scene, g: null, gl: null, sources: [], shape, optics, map: mapOf(shape), loaded: '', w: 0, h: 0, dpr: 0, drawn: '' };
    // a lost context (the GPU reset, too many pages): made again on the next frame
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      const it = mirrors.get(el);
      if (!it) return;
      it.gl = null;
      it.loaded = '';
      it.drawn = '';
    });
    mirrors.set(el, m);
    visibility?.observe(el);
    moves?.observe(el, { attributes: true, attributeFilter: ['style'] });
  }
  if (m.layer.parentElement !== el) el.prepend(m.layer);
  m.shape = shape;
  m.optics = optics;
  m.map = mapOf(shape);
  m.g ||= m.scene.getContext('2d');
  const g = m.g;
  m.sources = g ? sourcesOf(el).map((src) => ({ el: src, words: wordsOf(src, g) })) : [];
  m.drawn = '';
  el.dataset.dgMirrors = '';
  frame ||= requestAnimationFrame(sync);
  // the originals may be in the middle of a transition (a theme that changes their color): their
  // colors are read again once it is over
  clearTimeout(later);
  later = setTimeout(rebuild, 900);
}

function rebuild() {
  for (const [el, m] of mirrors) if (el.isConnected) mirrorOn(el, m.shape, m.optics);
}

export function mirrorOff(el: HTMLElement): void {
  const m = mirrors.get(el);
  if (!m) return;
  m.layer.remove();
  m.gl?.gl.getExtension('WEBGL_lose_context')?.loseContext();
  mirrors.delete(el);
  visible.delete(el);
  visibility?.unobserve(el);
  delete el.dataset.dgMirrors;
}

export const mirrored = (el: HTMLElement): boolean => mirrors.has(el);

/** where the pane's box would be without its transform (layout ignores transforms) */
function laidOut(el: HTMLElement): { x: number; y: number } {
  const parent = el.offsetParent as HTMLElement | null;
  // fixed: offsets are from the screen
  if (!parent) return { x: el.offsetLeft, y: el.offsetTop };
  const r = parent.getBoundingClientRect();
  return { x: r.left + parent.clientLeft + el.offsetLeft, y: r.top + parent.clientTop + el.offsetTop };
}

/**
 * Draws a pane's mirror, if anything moved. The pane's transform (and its origin) takes a point of
 * the pane to the screen; the text is drawn through its inverse, so on screen it lands exactly on
 * the original, wherever the pane moves, scrolls, swells, stretches or turns.
 */
function draw(el: HTMLElement, m: Mirror) {
  const w = el.clientWidth;
  const h = el.clientHeight;
  if (w < 2 || h < 2 || !m.g) return;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  if (w !== m.w || h !== m.h || dpr !== m.dpr) {
    m.w = w;
    m.h = h;
    m.dpr = dpr;
    m.canvas.width = m.scene.width = Math.round(w * dpr);
    m.canvas.height = m.scene.height = Math.round(h * dpr);
    m.drawn = '';
  }
  if (!m.gl) {
    m.gl = setup(m.canvas);
    if (!m.gl) return;
  }
  const cs = getComputedStyle(el);
  const [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
  const at = laidOut(el);
  const toScreen = new DOMMatrix()
    .translate(at.x + ox, at.y + oy)
    .multiply(new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform))
    .translate(-ox + el.clientLeft, -oy + el.clientTop);
  const back = toScreen.inverse();
  const places = m.sources.map((s) => {
    const r = s.el.getBoundingClientRect();
    return { x: r.left, y: r.top, alpha: opacityOf(s.el) };
  });
  const key = [back.a, back.b, back.c, back.d, back.e, back.f, ...places.flatMap((p) => [p.x, p.y, p.alpha])]
    .map((v) => v.toFixed(2))
    .join();
  if (key === m.drawn && m.map.key === m.loaded) return;
  m.drawn = key;

  // the text, unbent, as it lies under the pane
  const g = m.g;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, m.scene.width, m.scene.height);
  const blur = m.optics.blur;
  if ('filter' in g) g.filter = blur > 0 ? `blur(${blur * dpr}px)` : 'none';
  const view = new DOMMatrix().scale(dpr).multiply(back);
  m.sources.forEach((s, i) => {
    const p = places[i];
    if (p.alpha <= 0) return;
    for (const word of s.words) {
      const a = p.alpha * word.alpha;
      if (a <= 0) continue;
      // the word fills its box: the letter spacing where the canvas can't do it, a scaled original
      const t = view
        .translate(p.x + word.x, p.y + word.y)
        .scale(word.w / Math.max(0.5, word.drawn), word.h / Math.max(0.5, word.ascent + word.descent));
      g.setTransform(t.a, t.b, t.c, t.d, t.e, t.f);
      g.globalAlpha = a;
      g.font = word.font;
      if ('letterSpacing' in g) g.letterSpacing = word.spacing;
      g.fillStyle = word.color;
      g.fillText(word.text, 0, word.ascent);
    }
  });
  g.globalAlpha = 1;

  // bent by the lens
  const { gl, scene, map, size, scale, spread } = m.gl;
  gl.viewport(0, 0, m.canvas.width, m.canvas.height);
  const lens = m.map.map;
  if (m.map.key !== m.loaded) {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lens.width, lens.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(lens.data.buffer));
    m.loaded = m.map.key;
  }
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, scene);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m.scene);
  // offsets are in the lens's CSS px; the map is stretched over the pane if it is a hair bigger
  gl.uniform2f(size, m.shape.width, m.shape.height);
  gl.uniform1f(scale, lens.scale);
  const s = Math.min(1, m.optics.dispersion) * 0.14;
  gl.uniform1f(spread, (lens.scale / 2) * s >= 1 ? Math.min(s, MAX_FRINGE / (lens.scale / 2)) : 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

function sync() {
  frame = 0;
  for (const el of visible) {
    const m = mirrors.get(el);
    if (m && el.isConnected) draw(el, m);
  }
  if (visible.size) frame = requestAnimationFrame(sync);
}

/** a pane moved by its own script (a lens being dragged): its mirror follows in the same frame */
const moves =
  typeof MutationObserver === 'undefined'
    ? null
    : new MutationObserver((records) => {
        for (const r of records) {
          const el = r.target as HTMLElement;
          const m = mirrors.get(el);
          if (m && visible.has(el)) draw(el, m);
        }
      });

const visibility =
  typeof IntersectionObserver === 'undefined'
    ? null
    : new IntersectionObserver((entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting && mirrors.has(el)) visible.add(el);
          else visible.delete(el);
        }
        if (visible.size) frame ||= requestAnimationFrame(sync);
      });

// text that reflows (a resized window, a web font that arrives) is read again
if (typeof window !== 'undefined') {
  let resized: ReturnType<typeof setTimeout> | undefined;
  window.addEventListener('resize', () => {
    clearTimeout(resized);
    resized = setTimeout(rebuild, 150);
  });
  document.fonts?.ready.then(() => {
    if (mirrors.size) rebuild();
  });
}

export function mirrorsOff(): void {
  for (const el of [...mirrors.keys()]) mirrorOff(el);
  clearTimeout(later);
}
