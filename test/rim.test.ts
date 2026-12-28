import { describe, expect, it } from 'vitest';
import { lightMap } from '../src/lens';
import { relief, rimPixels, type RimShape } from '../src/rim';

const KEY = Math.atan2(-0.8, -0.6);
const pane: RimShape = { radius: 20, bevel: 7, light: KEY, dark: false, density: 1, width: 120, height: 60 };
const alpha = (r: ReturnType<typeof rimPixels>, x: number, y: number) => r.data[(y * r.w + x) * 4 + 3];
/** the brightest point of the edge along a diagonal from a corner */
const corner = (r: ReturnType<typeof rimPixels>, sx: 1 | -1, sy: 1 | -1) =>
  Math.max(...Array.from({ length: 18 }, (_, i) => alpha(r, sx > 0 ? i : r.w - 1 - i, sy > 0 ? i : r.h - 1 - i)));

describe('rimPixels', () => {
  it('is bright on the corner by the light and on the one across, faint on the two others', () => {
    const r = rimPixels(pane);
    const faint = Math.max(corner(r, -1, 1), corner(r, 1, -1));
    expect(corner(r, 1, 1)).toBeGreaterThan(faint * 1.5);
    expect(corner(r, -1, -1)).toBeGreaterThan(faint * 1.3);
  });

  it('draws nothing outside the rounded corners, and leaves the middle clear', () => {
    const r = rimPixels(pane);
    expect(alpha(r, 0, 0)).toBe(0);
    expect(alpha(r, r.w - 1, r.h - 1)).toBe(0);
    expect(alpha(r, r.w / 2, r.h / 2)).toBeLessThan(12);
  });

  it('gives small panes their own picture, and large ones one that stretches', () => {
    expect(rimPixels(pane)).toMatchObject({ w: 120, h: 60, slice: 0 });
    const a = rimPixels({ ...pane, width: 800, height: 500 });
    const b = rimPixels({ ...pane, width: 1200, height: 700 });
    expect(a.slice).toBeGreaterThan(pane.radius - 1);
    expect([a.w, a.h]).toEqual([b.w, b.h]);
  });

  it('is softer on dark glass', () => {
    expect(corner(rimPixels({ ...pane, dark: true }), 1, 1)).toBeLessThan(corner(rimPixels(pane), 1, 1));
  });
});

describe('relief', () => {
  it('gathers light at the edge and fades to nothing inside', () => {
    expect(relief(0, 1, 1, 7)).toBeGreaterThan(relief(3, 1, 1, 7));
    expect(relief(0, 1, 1, 7)).toBeGreaterThan(relief(0, 0, 0, 7));
    expect(relief(9, 1, 1, 7)).toBe(0);
  });

  it('leaves the middle of a lens as it is', () => {
    const m = lightMap({ width: 200, height: 100, radius: 30, bezel: 20, thickness: 10, ior: 1.5, magnify: 1, polish: 7 }, 1, KEY);
    expect(m.data[(50 * m.width + 100) * 4]).toBe(128);
    expect(m.data[(50 * m.width + 0) * 4]).toBeGreaterThan(128);
  });
});
