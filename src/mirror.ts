/**
 * Mirrors: refraction where the backdrop can't be bent.
 *
 * Safari, every iPhone browser (all WebKit) and Firefox take no SVG filter in `backdrop-filter`,
 * so the glass there only frosts what is behind it. A mirrored pane redraws what lies under it
 * itself, lined up with the originals, in a canvas under its content: the text and the pictures
 * (canvas, img, video) a selector names, and the other panes of glass behind it (their tint, their
 * shape, their labels). Then it bends that with its lens in WebGL, at the screen's resolution, and
 * frosts, saturates and tints it the way Chromium does the backdrop.
 *
 * One WebGL context draws every pane (a page gets only a few), into each pane's own canvas.
 *
 * Why not an SVG filter on copies of those elements: WebKit draws nothing for a displacement
 * filter on HTML content, and on SVG content it computes the filter at one pixel per CSS pixel,
 * blocky on a phone's screen. A shader has neither problem.
 */

import { lensMap, type LensMap, type LensShape } from './lens';
import type { Optics } from './filters';

const GLASS = '.dg';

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

/** something that may lie under a pane: text, a picture, or a pane of glass and its labels */
interface Source {
  el: HTMLElement;
  words: Word[];
  media: CanvasImageSource | null;
  pane: { color: string; radius: string } | null;
  /** fixed or sticky: it stays over the page, not under it */
  fixed: boolean;
  /** the layer the page paints it in (see zOf) */
  z: number;
}

/** a layer of what is under a pane, unbent: its own canvas, anchored to the page or to the screen */
interface Layer {
  page: boolean;
  scene: HTMLCanvasElement;
  g: CanvasRenderingContext2D | null;
  /** the canvas in the GPU (kept while nothing in it moves) */
  tex: WebGLTexture | null;
  /** where it lies, CSS px: on the page (scroll included) or on the screen */
  area: { left: number; top: number; right: number; bottom: number } | null;
  /** its pixels per CSS px, and what the pane asked for before a cap */
  res: number;
  want: number;
  /** what it holds, and where */
  key: number[] | null;
}

const newLayer = (page: boolean): Layer => ({
  page,
  scene: document.createElement('canvas'),
  g: null,
  tex: null,
  area: null,
  res: 0,
  want: 0,
  key: null,
});

interface Mirror {
  /** clips to the pane's shape */
  layer: HTMLElement;
  /** what the pane shows: what is under it, bent */
  canvas: HTMLCanvasElement;
  out: CanvasRenderingContext2D | null;
  /** what is under it: fixed below the page, the page, fixed over it */
  layers: [Layer, Layer, Layer];
  sources: Source[];
  /** what it mirrors (`data-dg-mirror`, or what every pane does) */
  selector: string;
  shape: LensShape;
  optics: Optics;
  map: { key: string; map: LensMap };
  /** pixels per CSS px of the canvas */
  res: number;
  w: number;
  h: number;
  /** where things were when it was drawn last, how it looked, and when: nothing moved, nothing to draw */
  drawn: number[] | null;
  look: string;
  at: number;
}

const mirrors = new Map<HTMLElement, Mirror>();
const visible = new Set<HTMLElement>();
let frame = 0;
let later: ReturnType<typeof setTimeout> | undefined;
/** what every pane mirrors when it doesn't say (`deepGlass({ mirror })`) */
let everywhere = '';

export function mirrorAll(selector: string): void {
  everywhere = selector;
  sourceCache.clear();
}

/** the few lens maps in use, newest last */
const maps = new Map<string, LensMap>();
const MAPS = 24;
/** map pixels per CSS px, at most: the GPU smooths between them */
const MAP_RESOLUTION = 1;
const MAX_MAP = 512;
/** the widest a color fringe gets, px; and fringes only on clear glass (as in the filters) */
const MAX_FRINGE = 1.5;
const FRINGES_UP_TO_BLUR = 3;
/** a picture that changes on its own (a sky) is redrawn this often at most, ms: less under frost */
const MEDIA_EVERY = 45;
const MEDIA_EVERY_FROSTED = 120;
/** where text lies on the page is read again this often, ms; what is this far from a pane is skipped, px */
const SPOTS_EVERY = 1000;
const NEAR = 240;
const PANE_SPOTS_EVERY = 200;
/** room around a pane in its scene, as a share of its size (px at least, at most): it moves that far before it is drawn again */
const ROOM = 0.35;
const ROOM_MIN = 32;
const ROOM_MAX = 160;
/** the largest layer, px */
const MAX_SCENE = 2048;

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

// ---------- what lies under the panes ----------

const transformed = (text: string, how: string) =>
  how === 'uppercase'
    ? text.toUpperCase()
    : how === 'lowercase'
      ? text.toLowerCase()
      : how === 'capitalize'
        ? text.replace(/(^|\s)(\S)/g, (_, a: string, b: string) => a + b.toUpperCase())
        : text;

const opacity = (el: Element) => parseFloat(getComputedStyle(el).opacity) || 0;

/** fixed or sticky, itself or what holds it */
function isFixed(el: Element): boolean {
  for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
    const p = getComputedStyle(n).position;
    if (p === 'fixed' || p === 'sticky') return true;
  }
  return false;
}

/**
 * The z-index of the outermost positioned element around it (0 if none): what is painted over what.
 * A wallpaper fixed at -1 lies under everything; a header fixed at 30, over the page's panes.
 */
function zOf(el: Element): number {
  let z = 0;
  for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (cs.position !== 'static' && cs.zIndex !== 'auto') z = parseInt(cs.zIndex, 10) || 0;
  }
  return z;
}

/**
 * The words of an element, where they are now, in their fonts and colors. A pane keeps only its
 * own: the panes inside it are sources of their own.
 */
function wordsOf(src: HTMLElement, g: CanvasRenderingContext2D, pane: boolean): Word[] {
  const words: Word[] = [];
  const origin = src.getBoundingClientRect();
  const walker = document.createTreeWalker(src, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const styles = new Map<Element, { cs: CSSStyleDeclaration; alpha: number } | null>();
  const styleOf = (el: Element) => {
    let s = styles.get(el);
    if (s === undefined) {
      if (pane && el.closest(GLASS) !== src) {
        s = null;
      } else {
        // and the opacity of what lies between the source and this element (the source's own is read live)
        let alpha = 1;
        for (let n: Element | null = el; n && n !== src; n = n.parentElement) alpha *= opacity(n);
        s = { cs: getComputedStyle(el), alpha };
      }
      styles.set(el, s);
    }
    return s;
  };
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    const text = node.nodeValue ?? '';
    if (!parent || !text.trim() || parent.closest('.dg-mirror')) continue;
    const style = styleOf(parent);
    if (!style) continue;
    const { cs, alpha } = style;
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

const isMedia = (el: HTMLElement): el is HTMLCanvasElement | HTMLImageElement | HTMLVideoElement =>
  el instanceof HTMLCanvasElement || el instanceof HTMLImageElement || el instanceof HTMLVideoElement;

/**
 * What a selector names, and every pane of glass, in the order the page paints them; read once for
 * all panes. `found`: the elements they came from, to see when the page adds or takes some away.
 */
const sourceCache = new Map<string, { list: Source[]; found: HTMLElement[] }>();
let measure: CanvasRenderingContext2D | null = null;

/** the elements a selector names, then the panes: what sources are made of */
function found(selector: string): { named: HTMLElement[]; panes: HTMLElement[] } {
  let named: HTMLElement[] = [];
  try {
    named = [...document.querySelectorAll<HTMLElement>(selector)];
  } catch {
    // not a selector: only the panes
  }
  return { named, panes: [...document.querySelectorAll<HTMLElement>(GLASS)] };
}

function sourcesFor(selector: string): Source[] {
  const cached = sourceCache.get(selector);
  if (cached) return cached.list;
  measure ||= document.createElement('canvas').getContext('2d');
  const g = measure;
  if (!g) return [];
  const { named, panes } = found(selector);
  const seen = new Set<HTMLElement>();
  const list: Source[] = [];
  for (const el of named) {
    if (seen.has(el) || el.closest('.dg-mirror')) continue;
    seen.add(el);
    if (isMedia(el)) {
      list.push({ el, words: [], media: el, pane: null, fixed: isFixed(el), z: zOf(el) });
    } else if (!el.closest(GLASS)) {
      // text in glass is drawn with its pane
      list.push({ el, words: wordsOf(el, g, false), media: null, pane: null, fixed: isFixed(el), z: zOf(el) });
    }
  }
  for (const el of panes) {
    if (seen.has(el)) continue;
    const cs = getComputedStyle(el);
    list.push({
      el,
      words: wordsOf(el, g, true),
      media: null,
      pane: { color: cs.backgroundColor, radius: cs.borderTopLeftRadius },
      fixed: isFixed(el),
      z: zOf(el),
    });
  }
  list.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  sourceCache.set(selector, { list, found: [...named, ...panes] });
  return list;
}

/**
 * What lies under a pane: never itself, nor what it holds, nor what holds it; what the page paints in
 * a lower layer (a wallpaper); in the same layer, panes of glass only from before it in the page
 * (after it, they are over it), and what stays fixed over the page only under what is fixed too.
 */
function sourcesUnder(el: HTMLElement, selector: string): Source[] {
  const fixed = isFixed(el);
  const z = zOf(el);
  return sourcesFor(selector).filter(
    (s) =>
      !s.el.contains(el) &&
      !el.contains(s.el) &&
      (s.z !== z
        ? s.z < z
        : (!s.fixed || fixed) && (!s.pane || !!(el.compareDocumentPosition(s.el) & Node.DOCUMENT_POSITION_PRECEDING))),
  );
}

/** a computed color as numbers 0–1 (cached) */
function rgba(value: string): [number, number, number, number] {
  let c = colors.get(value);
  if (c) return c;
  // any color the browser knows (rgb, color(), oklab from color-mix…): it paints one pixel of it
  pixel ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c = [0, 0, 0, 0];
  if (pixel) {
    pixel.canvas.width = pixel.canvas.height = 1;
    pixel.fillStyle = value;
    pixel.fillRect(0, 0, 1, 1);
    const d = pixel.getImageData(0, 0, 1, 1).data;
    c = [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
  }
  if (colors.size > 64) colors.clear();
  colors.set(value, c);
  return c;
}
const colors = new Map<string, [number, number, number, number]>();
let pixel: CanvasRenderingContext2D | null = null;

// ---------- read once per frame, for every pane ----------

let rects = new Map<Element, DOMRect>();
let alphas = new Map<Element, number>();

const rectOf = (el: Element) => {
  let r = rects.get(el);
  if (!r) {
    r = el.getBoundingClientRect();
    rects.set(el, r);
  }
  return r;
};

/**
 * Where text, pictures and panes lie on the page (screen for what is fixed), read about once a
 * second (panes, which move, a few times a second): what is far from every pane isn't measured on
 * each frame.
 */
let spots = new Map<Element, { left: number; top: number; right: number; bottom: number; at: number }>();
let spotsAt = 0;
let scroll = { x: 0, y: 0 };
let frameAt = 0;

function near(s: Source, a: { left: number; top: number; right: number; bottom: number }): boolean {
  const sx = s.fixed ? 0 : scroll.x;
  const sy = s.fixed ? 0 : scroll.y;
  let p = spots.get(s.el);
  if (!p || (s.pane && frameAt - p.at >= PANE_SPOTS_EVERY)) {
    const r = rectOf(s.el);
    p = { left: r.left + sx, top: r.top + sy, right: r.right + sx, bottom: r.bottom + sy, at: frameAt };
    spots.set(s.el, p);
  }
  return p.right - sx > a.left - NEAR && p.left - sx < a.right + NEAR && p.bottom - sy > a.top - NEAR && p.top - sy < a.bottom + NEAR;
}

/** the opacity an element is drawn with: its own and all its ancestors' */
function opacityOf(el: Element | null): number {
  if (!el || el === document.documentElement) return 1;
  let a = alphas.get(el);
  if (a === undefined) {
    const own = opacity(el);
    a = own > 0 ? own * opacityOf(el.parentElement) : 0;
    alphas.set(el, a);
  }
  return a;
}

// ---------- WebGL: one context for every pane ----------

const VERTEX = `attribute vec2 pos; varying vec2 v;
void main() { v = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5); gl_Position = vec4(pos, 0.0, 1.0); }`;

/**
 * As the filters do it: frosting (a small blur), then the displacement of feDisplacementMap (what
 * shows at p is what lies at p + scale × (map − ½)), red, green and blue a little apart on clear
 * glass, then saturation, brightness and the tone curve, then the pane's tint over it all.
 *
 * What lies under the pane comes in layers, from the back: a picture (a sky, shared by every pane and
 * sent to the GPU once per frame of its own), what stays fixed below the page, the page, what stays
 * fixed over it. Each comes with where a point of the pane lies in it; `on` turns them on (or fades).
 */
const FRAGMENT = `precision highp float;
uniform sampler2D layer0; uniform sampler2D layer1; uniform sampler2D layer2; uniform sampler2D back;
uniform sampler2D map;
uniform vec2 size; uniform float scale; uniform float spread; uniform vec2 blur;
uniform mat3 tone; uniform vec3 curve; uniform vec4 tint;
uniform mat3 to0; uniform mat3 to1; uniform mat3 to2; uniform mat3 toBack; uniform vec4 on;
varying vec2 v;
vec4 layerAt(sampler2D t, mat3 m, float a, vec2 p) {
  if (a <= 0.0) return vec4(0.0);
  vec2 q = (m * vec3(p, 1.0)).xy;
  return q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ? vec4(0.0) : texture2D(t, q) * a;
}
vec4 look(vec2 p) {
  vec4 c = layerAt(back, toBack, on.w, p);
  vec4 l = layerAt(layer0, to0, on.x, p);
  c = l + c * (1.0 - l.a);
  l = layerAt(layer1, to1, on.y, p);
  c = l + c * (1.0 - l.a);
  l = layerAt(layer2, to2, on.z, p);
  return l + c * (1.0 - l.a);
}
vec4 frosted(vec2 p) {
  if (blur.x <= 0.0) return look(p);
  vec4 c = look(p) * 4.0;
  c += (look(p + vec2(blur.x, 0.0)) + look(p - vec2(blur.x, 0.0))
      + look(p + vec2(0.0, blur.y)) + look(p - vec2(0.0, blur.y))) * 2.0;
  c += look(p + blur) + look(p - blur) + look(p + vec2(blur.x, -blur.y)) + look(p + vec2(-blur.x, blur.y));
  return c / 16.0;
}
void main() {
  vec2 off = scale * (texture2D(map, v).rg - 0.5) / size;
  vec4 c = frosted(v + off);
  if (spread > 0.0) {
    vec4 r = frosted(v + off * (1.0 - spread));
    vec4 b = frosted(v + off * (1.0 + spread));
    c = vec4(r.r, c.g, b.b, max(max(r.a, c.a), b.a));
  }
  c.rgb = clamp(tone * c.rgb, 0.0, c.a);
  // the curve of the filters: white held down to curve.x, its colors brought back, black up to curve.y
  if (curve.x < 1.0 && c.a > 0.0) {
    vec3 x = curve.x * (1.0 - exp(-c.rgb / (c.a * curve.x))) * c.a;
    c.rgb = clamp(mix(vec3(dot(x, vec3(0.213, 0.715, 0.072))), x, curve.z), 0.0, c.a);
  }
  c.rgb = mix(c.rgb, vec3(c.a), curve.y);
  gl_FragColor = vec4(mix(c.rgb, tint.rgb * c.a, tint.a), c.a);
}`;

interface Renderer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  /** a new texture, smooth and clamped */
  texture: () => WebGLTexture;
  /** the lens maps in the GPU, newest last */
  maps: Map<string, WebGLTexture>;
  /** the pictures at the back, and when (or which image) each was sent */
  backs: Map<CanvasImageSource, { tex: WebGLTexture; at: number; src: string }>;
  u: Record<'size' | 'scale' | 'spread' | 'blur' | 'tone' | 'curve' | 'tint' | 'on', WebGLUniformLocation | null> & {
    /** where the pane lies in each layer, then in the back picture */
    to: (WebGLUniformLocation | null)[];
  };
}

let renderer: Renderer | null = null;
/** WebGL can't be had: mirrors stay off, glass frosts */
let noGl = false;

function setup(): Renderer | null {
  if (renderer || noGl) return renderer;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) {
    noGl = true;
    return null;
  }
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
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    noGl = true;
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'pos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const texture = () => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  // texture units: 0–2 the layers, 3 the picture at the back, 4 the lens map
  ['layer0', 'layer1', 'layer2', 'back', 'map'].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(prog, name), unit));
  const u = (name: string) => gl.getUniformLocation(prog, name);
  renderer = {
    canvas,
    gl,
    texture,
    maps: new Map(),
    backs: new Map(),
    u: {
      size: u('size'),
      scale: u('scale'),
      spread: u('spread'),
      blur: u('blur'),
      tone: u('tone'),
      curve: u('curve'),
      tint: u('tint'),
      on: u('on'),
      to: ['to0', 'to1', 'to2', 'toBack'].map(u),
    },
  };
  // a lost context (the GPU reset, too many pages): made again on the next frame
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    renderer = null;
    for (const m of mirrors.values()) {
      m.drawn = null;
      for (const l of m.layers) l.tex = null;
    }
  });
  return renderer;
}

/** a lens map in the GPU: sent once, kept while in use */
function mapTexture(r: Renderer, key: string, lens: LensMap): void {
  const { gl } = r;
  gl.activeTexture(gl.TEXTURE4);
  let t = r.maps.get(key);
  if (t) {
    r.maps.delete(key);
    gl.bindTexture(gl.TEXTURE_2D, t);
  } else {
    t = r.texture();
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lens.width, lens.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(lens.data.buffer));
    if (r.maps.size >= MAPS) {
      const [old, tex] = r.maps.entries().next().value!;
      gl.deleteTexture(tex);
      r.maps.delete(old);
    }
  }
  r.maps.set(key, t);
}

/** a canvas or a video changes on its own; an image when its source does */
const isLive = (media: CanvasImageSource) => !(media instanceof HTMLImageElement);
/** pictures the GPU can't take (another origin): drawn in a layer instead */
const noTexture = new WeakSet<object>();

/**
 * The picture at the back, in the GPU: sent once per frame at most for all the panes, and only as
 * often as a pane needs it. False if it can't be.
 */
function backTexture(r: Renderer, media: CanvasImageSource, now: number, every: number): boolean {
  const { gl } = r;
  gl.activeTexture(gl.TEXTURE3);
  let b = r.backs.get(media);
  const src = media instanceof HTMLImageElement ? media.currentSrc + media.complete : '';
  if (b && (isLive(media) ? now - b.at < every : b.src === src)) {
    gl.bindTexture(gl.TEXTURE_2D, b.tex);
    return true;
  }
  if (!b) {
    b = { tex: r.texture(), at: 0, src: '' };
    r.backs.set(media, b);
  } else {
    gl.bindTexture(gl.TEXTURE_2D, b.tex);
  }
  try {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, media as TexImageSource);
  } catch {
    noTexture.add(media);
    gl.deleteTexture(b.tex);
    r.backs.delete(media);
    return false;
  }
  b.at = now;
  b.src = src;
  return true;
}

/** saturation then brightness, as one color matrix (columns, for WebGL) */
function tone(s: number, b: number): Float32Array {
  const rows = [
    [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s],
  ];
  return new Float32Array([0, 1, 2].flatMap((c) => rows.map((r) => r[c] * b)));
}

// ---------- panes ----------

/** a pane that hides its backdrop has nothing to bend */
const opaque = (el: HTMLElement) => rgba(getComputedStyle(el).backgroundColor)[3] >= 0.95;

/** (re)builds a pane's mirror for this lens, and reads what is under it again */
export function mirrorOn(el: HTMLElement, shape: LensShape, optics: Optics): void {
  attach(el, shape, optics);
  // the page may be in the middle of a transition (a theme that changes its colors): what is under
  // the panes is read again once it is over
  clearTimeout(later);
  later = setTimeout(rebuild, 900);
}

function attach(el: HTMLElement, shape: LensShape, optics: Optics) {
  if (noGl || opaque(el)) {
    mirrorOff(el);
    return;
  }
  let m = mirrors.get(el);
  if (!m) {
    const layer = document.createElement('span');
    layer.className = 'dg-mirror';
    layer.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    canvas.className = 'dg-mirror__canvas';
    layer.append(canvas);
    m = {
      layer,
      canvas,
      out: null,
      layers: [newLayer(false), newLayer(true), newLayer(false)],
      sources: [],
      selector: '',
      shape,
      optics,
      map: mapOf(shape),
      res: 0,
      w: 0,
      h: 0,
      drawn: null,
      look: '',
      at: 0,
    };
    mirrors.set(el, m);
    visibility?.observe(el);
    moves?.observe(el, { attributes: true, attributeFilter: ['style'] });
  }
  if (m.layer.parentElement !== el) el.prepend(m.layer);
  m.shape = shape;
  m.optics = optics;
  m.map = mapOf(shape);
  m.out ||= m.canvas.getContext('2d');
  m.selector = el.getAttribute('data-dg-mirror') || everywhere;
  m.sources = sourcesUnder(el, m.selector);
  forget(m);
  el.dataset.dgMirrors = '';
  frame ||= requestAnimationFrame(sync);
}

/** drawn again from scratch on the next frame */
function forget(m: Mirror) {
  m.drawn = null;
  for (const l of m.layers) {
    l.area = null;
    l.key = null;
  }
}

function rebuild() {
  sourceCache.clear();
  spotsAt = 0;
  for (const [el, m] of mirrors) if (el.isConnected) attach(el, m.shape, m.optics);
}

/**
 * Something the page added or took away (a picture that shows up late, a pane that opens): the
 * sources of the selectors it changes are read again. Checked about once a second.
 */
function recheck() {
  const changed = new Set<string>();
  for (const [selector, { found: before }] of sourceCache) {
    const { named, panes } = found(selector);
    const now = [...named, ...panes];
    if (now.length !== before.length || now.some((el, i) => el !== before[i])) changed.add(selector);
  }
  if (!changed.size) return;
  for (const selector of changed) sourceCache.delete(selector);
  for (const [el, m] of mirrors) {
    if (!changed.has(m.selector) || !el.isConnected) continue;
    m.sources = sourcesUnder(el, m.selector);
    forget(m);
  }
}

export function mirrorOff(el: HTMLElement): void {
  const m = mirrors.get(el);
  if (!m) return;
  m.layer.remove();
  for (const l of m.layers) if (l.tex) renderer?.gl.deleteTexture(l.tex);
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
  const r = rectOf(parent);
  return { x: r.left + parent.clientLeft + el.offsetLeft, y: r.top + parent.clientTop + el.offsetTop };
}

/** a source under a pane, where it is now and how opaque */
type Shown = { s: Source; r: DOMRect; alpha: number };

const overlaps = (a: { left: number; top: number; right: number; bottom: number }, b: DOMRect) =>
  b.right > a.left && b.left < a.right && b.bottom > a.top && b.top < a.bottom;

/** a corner radius in px, from a computed `border-radius` (px or %) */
function radiusPx(value: string, w: number, h: number): number {
  const v = parseFloat(value) || 0;
  return Math.min(value.endsWith('%') ? (v / 100) * Math.min(w, h) : v, w / 2, h / 2);
}

function drawWords(g: CanvasRenderingContext2D, view: DOMMatrix, box: DOMRect, words: Word[], alpha: number) {
  for (const word of words) {
    const a = alpha * word.alpha;
    if (a <= 0) continue;
    // the word fills its box: the letter spacing where the canvas can't do it, a scaled original
    const t = view
      .translate(box.left + word.x, box.top + word.y)
      .scale(word.w / Math.max(0.5, word.drawn), word.h / Math.max(0.5, word.ascent + word.descent));
    g.setTransform(t.a, t.b, t.c, t.d, t.e, t.f);
    g.globalAlpha = a;
    g.font = word.font;
    if ('letterSpacing' in g) g.letterSpacing = word.spacing;
    g.fillStyle = word.color;
    g.fillText(word.text, 0, word.ascent);
  }
}

/** the same numbers, near enough (positions to a hundredth of a pixel) */
const same = (a: number[] | null, b: number[]) => !!a && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 0.01);

/**
 * Which layer a source is drawn in: what stays fixed below the page (a wallpaper's words), what
 * scrolls with the page, what stays fixed over it (a header).
 */
const layerOf = (s: Source) => (!s.fixed ? 1 : s.z < 0 ? 0 : 2);

/**
 * Draws a pane's mirror, if anything moved. The pane's transform (and its origin) takes a point of
 * the pane to the screen. What is under it is drawn in layers a little larger than the pane, each
 * anchored where its content stays (the page, or the screen); the shader takes each point of the
 * pane to every layer, so it lands exactly on the originals wherever the pane moves, scrolls,
 * swells, stretches or turns. A layer is drawn again only when the pane leaves it or something in
 * it moves; a page that scrolls under a fixed bar only moves the layers.
 */
function draw(el: HTMLElement, m: Mirror, now: number) {
  const w = el.clientWidth;
  const h = el.clientHeight;
  if (w < 2 || h < 2 || !m.out) return;
  const blur = m.optics.blur;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  // frosted glass shows no detail: fewer pixels for it, the GPU smooths them
  const res = blur >= 1 ? Math.min(dpr, 2) : dpr;
  const sceneRes = blur >= 1 ? Math.min(res, Math.max(0.3, 1.5 / blur)) : res;
  if (w !== m.w || h !== m.h || res !== m.res) {
    m.w = w;
    m.h = h;
    m.res = res;
    m.canvas.width = Math.round(w * res);
    m.canvas.height = Math.round(h * res);
    for (const l of m.layers) l.area = null;
  }
  const cs = getComputedStyle(el);
  const [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
  const at = laidOut(el);
  const toScreen = new DOMMatrix()
    .translate(at.x + ox, at.y + oy)
    .multiply(new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform))
    .translate(-ox + el.clientLeft, -oy + el.clientTop);
  // the pane on screen, a little wider: the rim shows what lies just past it
  const corners = [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
  ].map(([x, y]) => toScreen.transformPoint({ x, y }));
  const pad = m.map.map.scale / 2 + blur * 3;
  const pane = {
    left: Math.min(...corners.map((p) => p.x)) - pad,
    right: Math.max(...corners.map((p) => p.x)) + pad,
    top: Math.min(...corners.map((p) => p.y)) - pad,
    bottom: Math.max(...corners.map((p) => p.y)) + pad,
  };
  // each layer: the pane and room around it to move in, where the layer is anchored
  const room = Math.min(ROOM_MAX, Math.max(ROOM_MIN, ROOM * Math.max(w, h)));
  const onScreen = m.layers.map((l) => {
    const fx = l.page ? scroll.x : 0;
    const fy = l.page ? scroll.y : 0;
    let a = l.area;
    if (!a || l.want !== sceneRes || pane.left + fx < a.left || pane.top + fy < a.top || pane.right + fx > a.right || pane.bottom + fy > a.bottom) {
      const sw = pane.right - pane.left + 2 * room;
      const sh = pane.bottom - pane.top + 2 * room;
      // a pane as big as the screen: fewer pixels rather than a canvas too big for the GPU
      l.want = sceneRes;
      l.res = Math.min(sceneRes, MAX_SCENE / Math.max(sw, sh));
      const left = pane.left + fx - room;
      const top = pane.top + fy - room;
      a = { left, top, right: left + Math.ceil(sw * l.res) / l.res, bottom: top + Math.ceil(sh * l.res) / l.res };
      l.area = a;
      l.key = null;
    }
    return { left: a.left - fx, right: a.right - fx, top: a.top - fy, bottom: a.bottom - fy };
  });
  const reach = {
    left: Math.min(...onScreen.map((a) => a.left)),
    right: Math.max(...onScreen.map((a) => a.right)),
    top: Math.min(...onScreen.map((a) => a.top)),
    bottom: Math.max(...onScreen.map((a) => a.bottom)),
  };
  // what lies there, in the order the page paints it; a picture under all the rest (a sky) is the
  // back layer, sent to the GPU as it is and shared by every pane
  const layers: Shown[][] = [[], [], []];
  let backdrop: Shown | null = null;
  let any = false;
  for (const s of m.sources) {
    if (!near(s, reach)) continue;
    const r = rectOf(s.el);
    const li = layerOf(s);
    const first = !any;
    if (!overlaps(first && s.media ? reach : onScreen[li], r)) continue;
    const alpha = opacityOf(s.el);
    if (alpha <= 0) continue;
    any = true;
    if (first && s.media && !noTexture.has(s.media)) backdrop = { s, r, alpha };
    else layers[li].push({ s, r, alpha });
  }
  const out = m.out;
  if (!any) {
    if (m.drawn) out.clearRect(0, 0, m.canvas.width, m.canvas.height);
    m.drawn = null;
    for (const l of m.layers) l.key = null;
    return;
  }
  const live = (p: Shown) => !!p.s.media && isLive(p.s.media);
  const every = blur >= 1 ? MEDIA_EVERY_FROSTED : MEDIA_EVERY;
  // where each source sits in its layer: what scrolls with the layer changes nothing in it
  const fresh = m.layers.map((l, i) => {
    const fx = l.page ? scroll.x : 0;
    const fy = l.page ? scroll.y : 0;
    const key = layers[i].flatMap((p) => [p.r.left + fx, p.r.top + fy, p.r.width, p.r.height, p.alpha]);
    const changed = !same(l.key, key) || (key.length > 0 && !l.tex) || layers[i].some(live);
    l.key = key;
    return changed;
  });
  const look = cs.backgroundColor + m.map.key;
  const b = backdrop?.r;
  const key = [toScreen.a, toScreen.b, toScreen.c, toScreen.d, toScreen.e, toScreen.f];
  if (layers[1].length) key.push(scroll.x, scroll.y);
  if (backdrop && b) key.push(b.left, b.top, b.width, b.height, backdrop.alpha);
  // a picture may change on every frame (a sky): drawn again, a little less often
  const due = !!backdrop && live(backdrop) && now - m.at >= every;
  if (!fresh.some(Boolean) && same(m.drawn, key) && look === m.look && !due) return;
  const r = setup();
  if (!r) return;
  const { gl, u, canvas } = r;
  m.drawn = key;
  m.look = look;
  m.at = now;

  // where a point of the pane (0–1) lies in a layer (0–1) that is at (x, y), lw × lh on screen
  const t = toScreen;
  const into = (x: number, y: number, lw: number, lh: number) => [
    (t.a * w) / lw,
    (t.b * w) / lh,
    0,
    (t.c * h) / lw,
    (t.d * h) / lh,
    0,
    (t.e - x) / lw,
    (t.f - y) / lh,
    1,
  ];
  const on = [0, 0, 0, 0];
  m.layers.forEach((l, i) => {
    if (!layers[i].length) return;
    gl.activeTexture(gl.TEXTURE0 + i);
    if (!l.tex) l.tex = r.texture();
    else gl.bindTexture(gl.TEXTURE_2D, l.tex);
    const a = l.area!;
    const fx = l.page ? scroll.x : 0;
    const fy = l.page ? scroll.y : 0;
    if (fresh[i]) {
      l.g ||= l.scene.getContext('2d');
      if (!l.g) return;
      const sw = Math.round((a.right - a.left) * l.res);
      const sh = Math.round((a.bottom - a.top) * l.res);
      if (l.scene.width !== sw || l.scene.height !== sh) {
        l.scene.width = sw;
        l.scene.height = sh;
      }
      drawScene(l, new DOMMatrix().scale(l.res).translate(fx - a.left, fy - a.top), layers[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.scene);
    }
    gl.uniformMatrix3fv(u.to[i], false, into(a.left - fx, a.top - fy, a.right - a.left, a.bottom - a.top));
    on[i] = 1;
  });
  if (backdrop && b && backTexture(r, backdrop.s.media!, now, every)) {
    gl.uniformMatrix3fv(u.to[3], false, into(b.left, b.top, b.width, b.height));
    on[3] = backdrop.alpha;
  } else if (backdrop) {
    // it couldn't go to the GPU: in a layer from now on
    m.drawn = null;
  }
  gl.uniform4fv(u.on, on);

  // bent by the lens, frosted, toned, tinted
  const cw = m.canvas.width;
  const ch = m.canvas.height;
  if (canvas.width < cw || canvas.height < ch) {
    canvas.width = Math.max(canvas.width, cw);
    canvas.height = Math.max(canvas.height, ch);
  }
  gl.viewport(0, 0, cw, ch);
  const lens = m.map.map;
  mapTexture(r, m.map.key, lens);
  // offsets are in the lens's CSS px; the map is stretched over the pane if it is a hair bigger
  gl.uniform2f(u.size, m.shape.width, m.shape.height);
  gl.uniform1f(u.scale, lens.scale);
  const s = blur < FRINGES_UP_TO_BLUR ? Math.min(1, m.optics.dispersion) * 0.14 : 0;
  gl.uniform1f(u.spread, (lens.scale / 2) * s >= 1 ? Math.min(s, MAX_FRINGE / (lens.scale / 2)) : 0);
  gl.uniform2f(u.blur, blur > 0 ? (blur * 1.2) / w : 0, (blur * 1.2) / h);
  gl.uniformMatrix3fv(u.tone, false, tone(m.optics.saturation, m.optics.brightness));
  gl.uniform3f(u.curve, m.optics.white, m.optics.black, 1 + (1 - m.optics.white) * 2.2);
  gl.uniform4fv(u.tint, rgba(cs.backgroundColor));
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  out.globalCompositeOperation = 'copy';
  out.drawImage(canvas, 0, canvas.height - ch, cw, ch, 0, 0, cw, ch);
}

/** a layer of what is under the pane, unbent, in the order the page paints it; `view` takes the screen to the layer */
function drawScene(l: Layer, view: DOMMatrix, shown: Shown[]) {
  const g = l.g!;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.clearRect(0, 0, l.scene.width, l.scene.height);
  for (const { s, r: box, alpha } of shown) {
    g.setTransform(view.a, view.b, view.c, view.d, view.e, view.f);
    g.globalAlpha = alpha;
    if (s.media) {
      try {
        g.drawImage(s.media, box.left, box.top, box.width, box.height);
      } catch {
        // not ready, or from another origin
      }
      continue;
    }
    if (s.pane) {
      // a pane of glass: its tint over what is under it, a light edge, then its labels
      const radius = radiusPx(s.pane.radius, box.width, box.height);
      g.beginPath();
      if (g.roundRect) g.roundRect(box.left, box.top, box.width, box.height, radius);
      else g.rect(box.left, box.top, box.width, box.height);
      g.fillStyle = s.pane.color;
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = 'rgb(255 255 255 / 0.28)';
      g.stroke();
    }
    drawWords(g, view, box, s.words, alpha);
  }
}

function drawAll(only?: HTMLElement) {
  rects = new Map();
  alphas = new Map();
  const now = performance.now();
  if (now - spotsAt >= SPOTS_EVERY) {
    spots = new Map();
    spotsAt = now;
    recheck();
  }
  scroll = { x: window.scrollX, y: window.scrollY };
  frameAt = now;
  for (const el of only ? [only] : visible) {
    const m = mirrors.get(el);
    if (m && el.isConnected) draw(el, m, now);
  }
}

function sync() {
  frame = 0;
  drawAll();
  if (visible.size) frame = requestAnimationFrame(sync);
}

/** a pane moved by its own script (a lens being dragged): its mirror follows in the same frame */
const moves =
  typeof MutationObserver === 'undefined'
    ? null
    : new MutationObserver((records) => {
        for (const r of records) {
          const el = r.target as HTMLElement;
          if (mirrors.has(el) && visible.has(el)) drawAll(el);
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

// what reflows (a resized window, a web font that arrives) is read again
if (typeof window !== 'undefined') {
  let resized: ReturnType<typeof setTimeout> | undefined;
  window.addEventListener('resize', () => {
    clearTimeout(resized);
    resized = setTimeout(rebuild, 150);
  });
  // a box that scrolls inside the page moves what it holds: its places are read again
  document.addEventListener(
    'scroll',
    (e) => {
      if (e.target !== document) spots = new Map();
    },
    { capture: true, passive: true },
  );
  document.fonts?.ready.then(() => {
    if (mirrors.size) rebuild();
  });
}

export function mirrorsOff(): void {
  for (const el of [...mirrors.keys()]) mirrorOff(el);
  sourceCache.clear();
  clearTimeout(later);
}
