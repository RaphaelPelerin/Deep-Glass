/**
 * Mirrors: refraction where the backdrop can't be bent.
 *
 * Safari, every iPhone browser (all WebKit) and Firefox take no SVG filter in `backdrop-filter`,
 * so the glass there only frosts what is behind it. They do take one in `filter`, which bends an
 * element's own content. A pane with `data-dg-mirror="selector"` holds live copies of the elements
 * the selector names, under its own content, lined up with the originals, and bends them with its
 * lens: the text under it bends for real. The rest of the backdrop stays frosted.
 */

interface Item {
  src: HTMLElement;
  copy: HTMLElement;
  /** the transform and opacity last written */
  at: string;
  opacity: string;
}

interface Mirror {
  /** clips to the pane's shape */
  layer: HTMLElement;
  /** inside it, bent: a filter draws past the clip of its own element, not of its parent */
  bent: HTMLElement;
  items: Item[];
  /** the filter it bends with */
  id: string;
}

const mirrors = new Map<HTMLElement, Mirror>();
const visible = new Set<HTMLElement>();
let frame = 0;
let later: ReturnType<typeof setTimeout> | undefined;

/** these come from the copy's place, not from the original */
const OWN = ['position', 'inset', 'top', 'right', 'bottom', 'left', 'margin', 'transform', 'translate', 'scale', 'rotate', 'transition', 'animation'];

/** a copy of an element and what it holds, frozen in its computed styles (no classes, no ids) */
function copyOf(src: HTMLElement): HTMLElement {
  const copy = src.cloneNode(true) as HTMLElement;
  const from = [src, ...src.querySelectorAll<Element>('*')];
  const to = [copy, ...copy.querySelectorAll<Element>('*')];
  for (let i = 0; i < from.length; i++) {
    const cs = getComputedStyle(from[i]);
    let style = '';
    for (let j = 0; j < cs.length; j++) style += `${cs[j]}:${cs.getPropertyValue(cs[j])};`;
    const el = to[i];
    el.setAttribute('style', style);
    // no ids twice in the page, and nothing the script or the page's styles would pick up again
    el.removeAttribute('id');
    if (el instanceof HTMLElement) el.removeAttribute('class');
    for (const a of ['tabindex', 'href', 'for', 'name', 'popover', 'popovertarget']) el.removeAttribute(a);
  }
  const s = copy.style;
  for (const p of OWN) s.removeProperty(p);
  s.position = 'absolute';
  s.left = s.top = '0';
  s.margin = '0';
  // its exact size: a hair narrower, and a line of text would break somewhere else
  const box = src.getBoundingClientRect();
  s.width = `${box.width}px`;
  s.height = `${box.height}px`;
  s.boxSizing = 'border-box';
  s.transformOrigin = '0 0';
  s.transition = s.animation = 'none';
  s.pointerEvents = 'none';
  return copy;
}

/** the elements a pane mirrors: never itself, nor what it holds, nor what holds it */
function sources(el: HTMLElement): HTMLElement[] {
  const selector = el.getAttribute('data-dg-mirror');
  if (!selector) return [];
  let found: HTMLElement[];
  try {
    found = [...document.querySelectorAll<HTMLElement>(selector)];
  } catch {
    return [];
  }
  return found.filter((s) => !s.contains(el) && !el.contains(s) && !s.closest('.dg-mirror'));
}

/** (re)builds a pane's copies, and bends them with the filter `id` */
export function mirrorOn(el: HTMLElement, id: string): void {
  let m = mirrors.get(el);
  if (!m) {
    const layer = document.createElement('span');
    layer.className = 'dg-mirror';
    layer.setAttribute('aria-hidden', 'true');
    const bent = document.createElement('span');
    bent.className = 'dg-mirror__bent';
    layer.append(bent);
    m = { layer, bent, items: [], id: '' };
    mirrors.set(el, m);
    visibility?.observe(el);
    moves?.observe(el, { attributes: true, attributeFilter: ['style'] });
  }
  if (m.layer.parentElement !== el) el.prepend(m.layer);
  m.bent.style.filter = `url(#${id})`;
  m.id = id;
  m.bent.replaceChildren();
  m.items = sources(el).map((src) => {
    const copy = copyOf(src);
    m.bent.append(copy);
    return { src, copy, at: '', opacity: '' };
  });
  el.dataset.dgMirrors = '';
  frame ||= requestAnimationFrame(sync);
  // the originals may be in the middle of a transition (a theme that changes their color): their
  // colors are taken again once it is over
  clearTimeout(later);
  later = setTimeout(rebuild, 900);
}

function rebuild() {
  for (const [el, m] of mirrors) if (el.isConnected && m.id) mirrorOn(el, m.id);
}

export function mirrorOff(el: HTMLElement): void {
  const m = mirrors.get(el);
  if (!m) return;
  m.layer.remove();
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
 * Keeps the copies on their originals while the pane moves, scrolls, swells, stretches or turns.
 * The pane's transform (and its origin) takes a point of the mirror to the screen; each copy is
 * placed with its inverse, so on screen it lands exactly on its original, at its size.
 */
function syncPane(el: HTMLElement, m: Mirror) {
  const cs = getComputedStyle(el);
  const [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
  const at = laidOut(el);
  const toScreen = new DOMMatrix()
    .translate(at.x + ox, at.y + oy)
    .multiply(new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform))
    .translate(-ox + el.clientLeft, -oy + el.clientTop);
  const back = toScreen.inverse();
  for (const it of m.items) {
    const r = it.src.getBoundingClientRect();
    const t = back.translate(r.left, r.top);
    const round = (v: number) => Math.round(v * 100) / 100;
    const value = `matrix(${round(t.a)}, ${round(t.b)}, ${round(t.c)}, ${round(t.d)}, ${round(t.e)}, ${round(t.f)})`;
    if (value !== it.at) {
      it.at = value;
      it.copy.style.transform = value;
    }
    // a wallpaper that fades in or out: its copy too
    const opacity = getComputedStyle(it.src).opacity;
    if (opacity !== it.opacity) {
      it.opacity = opacity;
      it.copy.style.opacity = opacity;
    }
  }
}

function sync() {
  frame = 0;
  for (const el of visible) {
    const m = mirrors.get(el);
    if (m && el.isConnected) syncPane(el, m);
  }
  if (visible.size) frame = requestAnimationFrame(sync);
}

/** a pane moved by its own script (a lens being dragged): its copies follow in the same frame */
const moves =
  typeof MutationObserver === 'undefined'
    ? null
    : new MutationObserver((records) => {
        for (const r of records) {
          const el = r.target as HTMLElement;
          const m = mirrors.get(el);
          if (m && visible.has(el)) syncPane(el, m);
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

export function mirrorsOff(): void {
  for (const el of [...mirrors.keys()]) mirrorOff(el);
  clearTimeout(later);
}
