import { lensMap, lightMap, type LensShape } from './lens';

/** what happens to the backdrop besides the bending */
export interface Optics {
  /** frosting, px */
  blur: number;
  /** color fringes along the rim, 0–1 */
  dispersion: number;
  saturation: number;
  brightness: number;
  /** what white becomes behind the glass, 0–1: bright backdrops are toned down, dark ones are not */
  white: number;
  /** what black becomes */
  black: number;
  /** how much the light of the bevel shows, 0–1 */
  relief: number;
  /** four samples per pixel instead of one: smooth edges on clear glass that magnifies */
  smooth: boolean;
}

const NS = 'http://www.w3.org/2000/svg';
/**
 * Map pixels across the rim. The browser draws every map on every frame the glass moves or its
 * backdrop changes, at a cost that grows with its size; the field is smooth, and the GPU stretches
 * it with bilinear filtering, so a few pixels across the rim are all it needs.
 */
const MAP_PX_PER_RIM = 8;
/** and never more than this on a side */
const MAX_MAP = 256;
/** lenses no pane uses any more stay ready for a while (a thumb let go, a drop at rest…) */
const SPARE = 40;

interface Filter {
  id: string;
  node: SVGFilterElement;
  map: string;
  uses: number;
}

interface Map_ {
  /** one, or four rounded differently (see LensShape.fine) */
  urls: string[];
  light: string;
  scale: number;
  uses: number;
}

let host: SVGSVGElement | null = null;
let next = 0;
const filters = new Map<string, Filter>();
const maps = new Map<string, Map_>();
/** maps being made, and who waits for them */
const pending = new Map<string, Set<() => void>>();

function make<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
  parent?: Element,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent?.append(node);
  return node;
}

/** the <svg> that holds every filter: in the page (filters can't be referenced from elsewhere) */
function mount(): SVGSVGElement {
  if (host?.isConnected) return host;
  host = make('svg', { 'aria-hidden': 'true', focusable: 'false', 'data-deep-glass': '' });
  host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  for (const f of filters.values()) host.append(f.node);
  document.body.append(host);
  return host;
}

/**
 * Makes a lens's displacement map, then calls `ready`. The image is encoded off the main thread
 * (toBlob), so a page full of glass, or a setting dragged live, never stalls a frame.
 */
function makeMap(key: string, shape: LensShape, ready: () => void) {
  const waiting = pending.get(key);
  if (waiting) {
    waiting.add(ready);
    return;
  }
  const all = new Set([ready]);
  pending.set(key, all);
  const resolution = Math.min(1, MAP_PX_PER_RIM / Math.max(1, shape.bezel), MAX_MAP / Math.max(shape.width, shape.height));
  const all4 = (shape.fine ? [0.125, 0.375, 0.625, 0.875] : [0.5]).map((r) => lensMap(shape, resolution, r));
  Promise.all([encode(lightMap(shape, resolution, Math.atan2(-0.8, -0.6))), ...all4.map(encode)]).then(([light, ...urls]) => {
    maps.set(key, { urls, light, scale: all4[0].scale, uses: 0 });
    pending.delete(key);
    for (const f of all) f();
  });
}

/**
 * Pixels as a data URL, encoded off the main thread and already decoded, so the first frame of a lens
 * is never empty. Not a blob URL: Chrome loads those lazily in a filter, may drop them in a hidden tab,
 * and doesn't always repaint the glass when they come back.
 */
function encode(m: { width: number; height: number; data: Uint8ClampedArray<ArrayBuffer> }): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = m.width;
  canvas.height = m.height;
  canvas.getContext('2d', { willReadFrequently: true })!.putImageData(new ImageData(m.data, m.width, m.height), 0, 0);
  // in memory, not on the GPU: encoding a GPU canvas reads it back, and waits for the GPU, which can be
  // busy for seconds (a big shader being compiled by another script on the page)
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result);
        const img = new Image();
        img.src = url;
        img.decode().then(() => resolve(url), () => resolve(url));
      };
      reader.onerror = () => resolve(canvas.toDataURL());
      if (blob) reader.readAsDataURL(blob);
      else resolve(canvas.toDataURL());
    });
  });
}

function dropMap(key: string) {
  const map = maps.get(key);
  if (!map || --map.uses > 0) return;
  maps.delete(key);
}

/**
 * Makes the browser draw every lens again (its maps re-read): for when the page comes back from
 * a hidden tab, where Chrome may have thrown the decoded images away.
 */
export function repaint(): void {
  for (const f of filters.values()) {
    const map = maps.get(f.map);
    if (!map) continue;
    const images = f.node.querySelectorAll('feImage');
    const hrefs = images.length > map.urls.length ? [map.light, ...map.urls] : map.urls;
    images.forEach((n, i) => n.setAttribute('href', hrefs[i]));
  }
}

/** the map as it is where it's there (alpha 1), a still gray where it's missing (alpha 0), shifted */
const still = (x = 0, y = 0) => `1 0 0 -0.5 ${(0.5 + x).toFixed(5)}  0 1 0 -0.5 ${(0.5 + y).toFixed(5)}  0 0 1 0 0  0 0 0 0 1`;

/** saturation then brightness, as one color matrix */
function tone(s: number, b: number): string {
  const rows = [
    [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s],
  ];
  return [...rows.map((r) => [...r.map((v) => +(v * b).toFixed(4)), 0, 0]), [0, 0, 0, 1, 0]].flat().join(' ');
}

/** a curve that leaves dark backdrops alone and brings white down to `white` */
function curve(black: number, white: number): string {
  // as steep as the backdrop where it is dark, then flatter and flatter
  const held = (x: number) => (white < 1 ? white * (1 - Math.exp(-x / white)) : x);
  return Array.from({ length: 33 }, (_, i) => (black + (1 - black) * held(i / 32)).toFixed(4)).join(' ');
}

/** four samples of each pixel, in a rotated square, px */
const TAPS = [
  [-0.1, -0.3],
  [0.3, -0.1],
  [0.1, 0.3],
  [-0.3, 0.1],
];
/** what each sample gives to red, green and blue: a small spectrum, the same total for each */
const SPECTRUM = [
  [1, 0.536, 0.25],
  [0.75, 0.714, 0.5],
  [0.5, 0.714, 0.75],
  [0.25, 0.536, 1],
];

function build(id: string, shape: LensShape, map: Map_, optics: Optics): SVGFilterElement {
  const { width: w, height: h } = shape;
  const f = make('filter', {
    id,
    x: 0,
    y: 0,
    width: w,
    height: h,
    filterUnits: 'userSpaceOnUse',
    primitiveUnits: 'userSpaceOnUse',
    // the map holds numbers, not colors: no gamma conversion
    'color-interpolation-filters': 'sRGB',
  });
  const matrix = (i: string, values: string, result: string) => make('feColorMatrix', { in: i, type: 'matrix', values, result }, f);
  const image = (href: string, result: string) =>
    make('feImage', { href, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result }, f);
  const shift = (i: string, map: string, scale: number, result: string) =>
    make('feDisplacementMap', { in: i, in2: map, scale, xChannelSelector: 'R', yChannelSelector: 'G', result }, f);

  let src = 'SourceGraphic';
  if (optics.blur > 0) {
    make('feGaussianBlur', { in: src, stdDeviation: optics.blur, edgeMode: 'duplicate', result: 'soft' }, f);
    src = 'soft';
  }
  // if Chrome ever draws the lens without its image (it does while its own tab previews are shown),
  // every pixel would read 0, the largest offset there is, and the whole backdrop would jump with a
  // band along the top. The maps are opaque: where one is missing (alpha 0) `still` makes it a still
  // gray, and the lens just doesn't bend for a moment. A color matrix costs nothing (Chrome applies it
  // as it reads the map), where a gray layer under the map cost two passes per frame
  if (optics.relief > 0) image(map.light, 'light');
  map.urls.forEach((url, i) => image(url, `map${i}`));
  let gain = 1;
  if (optics.smooth) {
    // the browser reads the backdrop at whole pixels: letters that are bent or magnified come out in
    // steps. Four readings a fraction of a pixel apart, averaged, make them smooth; each bends a
    // little more than the last and leans from red to blue, which is where the fringes come from
    const spread = Math.min(1, optics.dispersion) * 0.09;
    const s = Math.min(spread, 1.6 / (map.scale / 2));
    gain = s ? 1.6 : 1;
    TAPS.forEach(([x, y], i) => {
      matrix(`map${i % map.urls.length}`, still(x / map.scale, y / map.scale), `at${i}`);
      shift(src, `at${i}`, map.scale * (1 + s * ((i * 2) / 3 - 1)), `tap${i}`);
      const [r, g, b] = s ? SPECTRUM[i] : [1, 1, 1];
      matrix(`tap${i}`, `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 ${(1 / (i + 1)).toFixed(5)} 0`, `part${i}`);
    });
    // opacities of 1, 1/2, 1/3, 1/4: laid over each other, the four count the same, in one pass
    const merge = make('feMerge', { result: 'bent' }, f);
    TAPS.forEach((_, i) => make('feMergeNode', { in: `part${i}` }, merge));
  } else {
    matrix('map0', still(), 'lens');
    shift(src, 'lens', map.scale, 'bent');
  }
  const toned = (i: string, gain: number): string => {
    // all free: the browser folds colors into the next pass
    if (optics.saturation !== 1 || optics.brightness * gain !== 1) {
      matrix(i, tone(optics.saturation, optics.brightness * gain), 'toned');
      i = 'toned';
    }
    if (optics.white < 1 || optics.black > 0) {
      const table = curve(optics.black, optics.white);
      const t = make('feComponentTransfer', { in: i, result: 'held' }, f);
      for (const c of ['feFuncR', 'feFuncG', 'feFuncB'] as const) make(c, { type: 'table', tableValues: table }, t);
      // the curve washes colors out a little: they are brought back
      matrix('held', tone(1 + (1 - optics.white) * 2.2, 1), 'rich');
      i = 'rich';
    }
    return i;
  };
  const out = toned('bent', gain);
  if (optics.relief > 0) {
    // the light of the bevel multiplies the backdrop (a glow has its color), and adds a little white
    const a = 0.95 * optics.relief;
    const add = 0.1 * optics.relief;
    matrix('light', '1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1', 'lit');
    make('feComposite', { in: out, in2: 'lit', operator: 'arithmetic', k1: 2 * a, k2: 1 - a, k3: 2 * add, k4: -add }, f);
  }
  return f;
}

const round = (v: number, step: number) => Math.round(v / step) * step;

/** drops the oldest unused lenses beyond the spare ones */
function prune() {
  let spare = 0;
  for (const [key, f] of [...filters].reverse()) {
    if (f.uses > 0 || ++spare <= SPARE) continue;
    f.node.remove();
    filters.delete(key);
    dropMap(f.map);
  }
}

/**
 * A filter for this lens, shared by every pane of the same shape and optics. Null while its map is
 * being made: `ready` is called once it can be asked again (the pane keeps its previous look).
 */
export function acquire(shape: LensShape, optics: Optics, ready: () => void): { key: string; id: string } | null {
  const lens: LensShape = {
    width: Math.max(1, Math.round(shape.width)),
    height: Math.max(1, Math.round(shape.height)),
    radius: round(shape.radius, 0.5),
    bezel: round(shape.bezel, 0.5),
    thickness: round(shape.thickness, 0.5),
    ior: round(shape.ior, 0.01),
    magnify: round(shape.magnify, 0.01),
    fold: round(shape.fold ?? 0, 0.05),
    polish: round(shape.polish ?? shape.bezel, 0.5),
    fine: optics.smooth,
  };
  const o: Optics = {
    blur: round(optics.blur, 0.1),
    dispersion: round(optics.dispersion, 0.01),
    saturation: round(optics.saturation, 0.01),
    brightness: round(optics.brightness, 0.01),
    white: round(optics.white, 0.01),
    black: round(optics.black, 0.01),
    relief: round(optics.relief, 0.05),
    smooth: optics.smooth,
  };
  const key = JSON.stringify([lens, o]);
  let f = filters.get(key);
  if (f) {
    // most recently used last
    filters.delete(key);
    filters.set(key, f);
  } else {
    const mapKey = JSON.stringify(lens);
    const map = maps.get(mapKey);
    if (!map) {
      makeMap(mapKey, lens, ready);
      return null;
    }
    map.uses++;
    const id = `dg-${++next}`;
    f = { id, node: build(id, lens, map, o), map: mapKey, uses: 0 };
    filters.set(key, f);
    mount().append(f.node);
  }
  f.uses++;
  return { key, id: f.id };
}

export function release(key: string): void {
  const f = filters.get(key);
  if (!f) return;
  f.uses = Math.max(0, f.uses - 1);
  if (f.uses === 0) prune();
}

/** how many filters exist (for tests and stats) */
export const filterCount = (): number => filters.size;
