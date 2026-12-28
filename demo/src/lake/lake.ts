import type { LakeMessage } from './lake.worker';

/** a lake by night under an aurora, or at dawn: a wallpaper of this site, drawn in a worker */
export interface Lake {
  show(day: boolean): void;
  hide(): void;
}

/**
 * A big screen, a mouse, and glass that bends the real backdrop: elsewhere the wallpapers are deep-sky
 * alone (lighter, and mirrors can read it).
 */
export const canLake = (): boolean =>
  typeof Worker !== 'undefined' &&
  'transferControlToOffscreen' in HTMLCanvasElement.prototype &&
  matchMedia('(pointer: fine) and (min-width: 900px)').matches;

export function createLake(place: HTMLElement, failed: () => void): Lake {
  let current: { worker: Worker; canvas: HTMLCanvasElement; day: boolean } | null = null;
  const send = (m: LakeMessage) => current?.worker.postMessage(m);
  const drop = (view: NonNullable<typeof current>) => {
    view.worker.terminate();
    view.canvas.remove();
  };
  const size = () => ({ width: innerWidth, height: innerHeight, density: devicePixelRatio });
  addEventListener('resize', () => send({ type: 'size', ...size() }), { passive: true });
  addEventListener('pointermove', (e) => send({ type: 'pointer', x: e.clientX / innerWidth, y: 1 - e.clientY / innerHeight }), { passive: true });

  return {
    show(day) {
      if (current?.day === day) return;
      const old = current;
      const canvas = document.createElement('canvas');
      const worker = new Worker(new URL('./lake.worker.ts', import.meta.url), { type: 'module' });
      const view = { worker, canvas, day };
      current = view;
      place.append(canvas);
      worker.onmessage = ({ data }: MessageEvent<'ready' | 'failed'>) => {
        if (data === 'failed') {
          drop(view);
          if (old) drop(old);
          if (current !== view) return;
          current = null;
          return failed();
        }
        // it fades in over the last one, which then goes
        canvas.dataset.on = '';
        if (old) setTimeout(() => drop(old), 800);
      };
      const offscreen = canvas.transferControlToOffscreen();
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      worker.postMessage({ type: 'start', canvas: offscreen, day, still, ...size() } satisfies LakeMessage, [offscreen]);
    },
    hide() {
      if (!current) return;
      const old = current;
      current = null;
      delete old.canvas.dataset.on;
      setTimeout(() => drop(old), 800);
    },
  };
}
