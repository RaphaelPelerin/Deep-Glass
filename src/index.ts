import { installControls } from './controls';
import { qualityLevel, qualityMode, refracting, refresh, refreshAll, setQualityMode, start, stop } from './runtime';

/** the quality of the glass: 'auto' adapts to the device, a name holds a level */
export type GlassQuality = 'auto' | 'ultra' | 'high' | 'medium' | 'low';

/** the level of each name: 0 every effect, 3 the lightest */
export const qualityLevels: Record<Exclude<GlassQuality, 'auto'>, number> = { ultra: 0, high: 1, medium: 2, low: 3 };

const levelOf = (q: GlassQuality | number): 'auto' | number =>
  q === 'auto' ? 'auto' : typeof q === 'number' ? q : (qualityLevels[q] ?? 0);

export interface DeepGlassOptions {
  /** where to look for glass (default: the whole document) */
  root?: ParentNode;
  /**
   * true (default): real refraction of the backdrop where the browser can (Chromium); elsewhere
   * (Safari, every iPhone browser, Firefox) mirrored panes bend what is under them (see `mirror`),
   * the others frost. 'mirror': mirrors everywhere, to see what Safari gets. false: frosted glass
   * everywhere
   */
  refraction?: boolean | 'mirror';
  /**
   * Where the backdrop can't be bent, what every pane redraws and bends instead: a selector of the
   * text and pictures (canvas, img, video) that lie behind the glass, e.g. a background canvas and
   * the page's headings. A pane's own `data-dg-mirror` names its own. Off by default: only panes
   * with `data-dg-mirror` bend
   */
  mirror?: string;
  /** highlights face the pointer and glare follows it (default true) */
  light?: boolean;
  /** lighter effects when the page drops under 45 frames a second, back when it can (default true) */
  adaptive?: boolean;
  /**
   * 'auto' (default): lighter effects when the device can't keep up, back when it can. Or a level
   * that holds: 'ultra' every effect, 'high' no color fringes, 'medium' light on one pane at a time,
   * 'low' no refraction on small panes (or 0 to 3)
   */
  quality?: GlassQuality | number;
}

export interface DeepGlassInstance {
  /** whether glass really refracts here (false: the frosted fallback) */
  readonly refraction: boolean;
  /** the level in use: 0 every effect, 1 no color fringes, 2 light on one pane at a time, 3 no refraction on small panes */
  readonly quality: number;
  /** 'auto', or the level picked */
  readonly qualityMode: 'auto' | number;
  /** 'auto' to adapt to the device, or a level that holds ('ultra', 'high', 'medium', 'low', or 0 to 3) */
  setQuality(quality: GlassQuality | number): void;
  /** re-reads every pane's size and `--dg-*` settings (after changing them from code) */
  refresh(el?: HTMLElement): void;
  /** removes the filters and listeners; the CSS fallback stays */
  destroy(): void;
}

/**
 * Turns every `.dg` element into deep glass, and brings the components to life (switches,
 * sliders, segmented controls, tab bars, toolbars, menus, selects, tables). Elements added later are picked up.
 *
 * ```js
 * import { deepGlass } from 'deep-glass';
 * import 'deep-glass/style.css';
 *
 * deepGlass();
 * ```
 */
export function deepGlass(options: DeepGlassOptions = {}): DeepGlassInstance {
  installControls();
  start(options.root ?? document, {
    refraction: options.refraction ?? true,
    light: options.light ?? true,
    adaptive: options.adaptive ?? true,
    mirror: options.mirror ?? '',
  });
  if (options.quality !== undefined) setQualityMode(levelOf(options.quality));
  return {
    get refraction() {
      return refracting();
    },
    get quality() {
      return qualityLevel();
    },
    get qualityMode() {
      return qualityMode();
    },
    setQuality: (q) => setQualityMode(levelOf(q)),
    refresh: (el) => (el ? refresh(el) : refreshAll()),
    destroy: stop,
  };
}

export { canRefract } from './support';
export { lensMap, bend, surface, type LensShape, type LensMap } from './lens';
export { toast, type ToastOptions } from './toast';
export { Droplet } from './controls';
