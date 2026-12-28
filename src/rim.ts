/**
 * The rim: the crisp part of the light on the edge of a pane, drawn once per shape into a small
 * image and stretched over panes of any size (a 9-slice `border-image`). No mask, no extra render
 * surface: the browser paints it like any other picture, once.
 *
 * The straight edges of the image hold the light's falloff, so stretching them is what makes a
 * highlight long on a wide pane, and it never reads as an even border.
 */

export interface RimShape {
  radius: number;
  /** width of the bevel, px */
  bevel: number;
  /** where the light comes from, radians (screen axes, y down) */
  light: number;
  dark: boolean;
  /** pixel density */
  density: number;
  /** size, px: small panes get a picture of their own, larger ones share one that stretches */
  width: number;
  height: number;
}

export interface Rim {
  url: string;
  /** slice, image px */
  slice: number;
  /** its width on the page, px */
  width: number;
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** the last result of `edge`: reused, it is asked for every pixel */
export const at = { d: 0, x: 0, y: 0 };

/** signed distance to a rounded rectangle and its outward normal, left in `at` */
export function edge(x: number, y: number, hw: number, hh: number, r: number): void {
  const qx = Math.abs(x) - hw + r;
  const qy = Math.abs(y) - hh + r;
  if (qx > 0 && qy > 0) {
    const l = Math.sqrt(qx * qx + qy * qy) || 1e-6;
    at.d = l - r;
    at.x = (x < 0 ? -qx : qx) / l;
    at.y = (y < 0 ? -qy : qy) / l;
  } else if (qx > qy) {
    at.d = qx - r;
    at.x = x < 0 ? -1 : 1;
    at.y = 0;
  } else {
    at.d = qy - r;
    at.x = 0;
    at.y = y < 0 ? -1 : 1;
  }
}

const bump = (v: number, at: number, w: number) => Math.exp(-(((v - at) / w) ** 2));

/**
 * What the edge looks like at a depth, px: one hairline of light, on the corner that faces the light
 * and nearly as strong on the one across, fading to almost nothing between them, and a soft glow just
 * inside it. In order: facing the light, away from it, on the sides between.
 */
function profile(d: number, bevel: number, dark: boolean): [lit: number, far: number, side: number] {
  const k = dark ? 0.78 : 1;
  const line = bump(d, 0.62, 0.62);
  const glow = 0.2 * bump(d, 0, bevel * 0.62);
  return [k * (0.95 * line + glow), k * (0.8 * line + 0.8 * glow), k * ((dark ? 0.17 : 0.34) * line + 0.05 * bump(d, 0, bevel * 0.5))];
}

/** entries of a depth table, per px */
const FINE = 16;

/** the wide, soft light the edge gathers all round, more on the two lit corners: 0 to 1 */
export function relief(d: number, c: number, p: number, bevel: number): number {
  return clamp((0.12 + 0.3 * Math.abs(c) * smooth(0, 1, Math.abs(p))) * Math.pow(clamp(1.1 - d / bevel), 1.4));
}

/** the part of a sliced rim that stretches, px */
const MID = 48;
/** up to this many pixels a pane has a rim of its own size */
const OWN = 110000;

const sliced = (s: RimShape) => s.width * s.height * s.density * s.density > OWN;

export function rimPixels(s: RimShape): { w: number; h: number; slice: number; data: Uint8ClampedArray<ArrayBuffer> } {
  const cut = sliced(s);
  const slice = cut ? Math.ceil(Math.max(s.radius, s.bevel * 1.6 + 4) * s.density) : 0;
  const k = s.density;
  const w = cut ? slice * 2 + MID : Math.max(1, Math.round(s.width * k));
  const h = cut ? slice * 2 + MID : Math.max(1, Math.round(s.height * k));
  const hw = w / 2 / k;
  const hh = h / 2 / k;
  const lx = Math.cos(s.light);
  const ly = Math.sin(s.light);
  const reach = Math.abs(lx) + Math.abs(ly);
  const deep = s.bevel * 1.6 + 4;
  const rows = Math.ceil(deep * FINE) + 1;
  const table = new Float32Array(rows * 3);
  for (let i = 0; i < rows; i++) table.set(profile(i / FINE, s.bevel, s.dark), i * 3);
  const radius = Math.min(s.radius, hw, hh);
  const data = new Uint8ClampedArray(w * h * 4);
  const face = s.dark ? 0.03 : 0.06;
  for (let j = 0, o = 0; j < h; j++) {
    const y = (j + 0.5) / k - hh;
    for (let i = 0; i < w; i++, o += 4) {
      const x = (i + 0.5) / k - hw;
      edge(x, y, hw, hh, radius);
      const cover = clamp(-at.d * k + 0.5);
      if (!cover) continue;
      const d = Math.max(0, -at.d);
      const p = ((x / hw) * lx + (y / hh) * ly) / reach;
      // a sheen over the face, from the corner by the light
      let light = face * smooth(-0.1, 1, p);
      if (d < deep) {
        const c = at.x * lx + at.y * ly;
        const m = Math.abs(c);
        const facing = m * Math.sqrt(Math.sqrt(m)) * smooth(-0.15, 0.95, c < 0 ? -p : p);
        const t = Math.floor(d * FINE + 0.5) * 3;
        light = clamp(light + facing * table[t + (c < 0 ? 1 : 0)] + (1 - facing) * table[t + 2]);
      }
      if (light <= 0.001) continue;
      data[o] = data[o + 1] = data[o + 2] = 255;
      data[o + 3] = light * cover * 255;
    }
  }
  return { w, h, slice, data };
}

const rims = new Map<string, Rim | Promise<Rim>>();
/** the last pictures, kept decoded: a rim that turns never shows an empty frame */
const kept: HTMLImageElement[] = [];
const KEEP = 160;

/** the rim of this shape: at once when it was made before, or `ready` is called when it is */
export function rimFor(s: RimShape, ready: () => void): Rim | null {
  const key = [s.radius, s.bevel, s.light.toFixed(3), +s.dark, s.density, ...(sliced(s) ? [] : [Math.round(s.width * s.density), Math.round(s.height * s.density)])].join();
  const known = rims.get(key);
  if (known) {
    if (!(known instanceof Promise)) return known;
    known.then(ready);
    return null;
  }
  const px = rimPixels(s);
  const canvas = document.createElement('canvas');
  canvas.width = px.w;
  canvas.height = px.h;
  canvas.getContext('2d', { willReadFrequently: true })!.putImageData(new ImageData(px.data, px.w, px.h), 0, 0);
  const made = new Promise<Rim>((resolve) => {
    canvas.toBlob((blob) => {
      const url = blob ? URL.createObjectURL(blob) : canvas.toDataURL();
      const img = new Image();
      img.src = url;
      const rim = { url, slice: px.slice, width: px.slice / s.density };
      const done = () => {
        kept.push(img);
        if (kept.length > KEEP) kept.shift();
        rims.set(key, rim);
        resolve(rim);
      };
      img.decode().then(done, done);
    });
  });
  rims.set(key, made);
  made.then(ready);
  return null;
}
