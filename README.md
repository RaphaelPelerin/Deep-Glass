# deep-glass

**Deep glass for the web.** UI components that refract what is behind them through a curved rim, split it into colors at the edges, catch the light where your pointer is, and stretch like a drop when you press them.

[![npm](https://img.shields.io/npm/v/deep-glass?color=8ab4ff)](https://www.npmjs.com/package/deep-glass)
[![gzip](https://img.shields.io/badge/gzip-27%20kB%20js%20%2B%207%20kB%20css-8ab4ff)](#size)
[![license](https://img.shields.io/badge/license-MIT-8ab4ff)](LICENSE)

**[Live demo →](https://deep-glass.vercel.app)** Drag the loupe, press the buttons, switch to dark glass.

| ![A glass card](.github/assets/card.webp) | ![The same card in dark glass](.github/assets/card-dark.webp) | ![A loupe over a title](.github/assets/loupe.webp) |
| :--: | :--: | :--: |
| A card: clear glass, and a hairline of light | The same card in [dark glass](#dark-glass) | A loupe: a rim that bends and a magnified middle |

![Every component on a wallpaper](.github/assets/components.webp)

Not a blur. Each pane is a slab of glass: each pixel of its rim is traced through it with Snell's law, so the backdrop bends around the edges like a shop window, with red, green and blue each bending their own way.

- **Clear, bright glass**: the backdrop shows through, alive and softly out of focus, and bends near the edge, where a hairline of light runs, strong on two opposite corners.
- **Real refraction**, from a physical model of the rim, with no seams at the corners.
- **Color fringes** along the rim, where the glass is steepest.
- **Light that follows you**: the rim lights up on the side facing the pointer (or with the tilt of the phone, where the browser allows it), and a soft glare follows it.
- **Springy touch**: buttons swell, glow where you touch them, stretch towards your finger and spring back. Selections are glass drops that slide, stretch with their speed, and turn into a magnifying lens when you grab them.
- **Everything an interface needs**: buttons, icon buttons, chips, cards, tiles, text fields, switches, sliders, segmented controls, tab bars, toolbars, menus, toasts and sheets.
- **Plain HTML and CSS classes**: works with any framework, or none. Accessible roles, keyboard support, `prefers-reduced-motion`, `prefers-reduced-transparency` and forced colors.
- **Graceful**: without the script, or in browsers that can't refract, it is frosted glass with the same rim, light and shadows.

## Install

```sh
npm i deep-glass
```

```js
import { deepGlass } from 'deep-glass';
import 'deep-glass/style.css';

deepGlass();
```

Or with a `<script>` tag, which starts on its own:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/deep-glass/dist/deep-glass.css" />
<script src="https://cdn.jsdelivr.net/npm/deep-glass/dist/deep-glass.iife.js"></script>
```

## Components

`.dg` is the material; `.dg-*` classes shape it. Glass needs something to bend: put it over a photo, a gradient, text, a video, a canvas.

```html
<!-- buttons -->
<button class="dg dg-button">Save</button>
<button class="dg dg-button dg-button--tinted">Share</button>
<button class="dg dg-button dg-button--solid">Done</button>
<button class="dg dg-icon" aria-label="Play">…svg…</button>
<button class="dg dg-chip" aria-pressed="true">Photos</button>

<!-- a card, with etched tiles inside -->
<article class="dg dg-card">
  <div class="dg-tile"><span class="dg-stat">148</span><span class="dg-label">Projects</span></div>
</article>

<!-- a text field -->
<label class="dg dg-field">…svg… <input type="search" placeholder="Search" /></label>

<!-- a segmented control: click, arrow keys, or drag the drop -->
<div class="dg dg-segmented" role="radiogroup" aria-label="Range">
  <button role="radio" aria-checked="true">Day</button>
  <button role="radio" aria-checked="false">Week</button>
</div>

<!-- a tab bar -->
<nav class="dg dg-tabbar" role="tablist">
  <button role="tab" aria-selected="true">…svg… Home</button>
  <button role="tab" aria-selected="false">…svg… Search</button>
</nav>

<!-- a toolbar and a menu: a drop glides under the hovered item -->
<div class="dg dg-toolbar" role="toolbar"><button aria-label="Edit">…</button><hr /><button aria-label="Delete">…</button></div>
<div class="dg dg-menu" role="menu"><button role="menuitem">Copy</button><hr /><button role="menuitem">Delete</button></div>

<!-- a dropdown: a menu with `popover`, and a button that points to it -->
<button class="dg dg-button" popovertarget="actions">Actions <span class="dg-chevron"></span></button>
<div class="dg dg-menu" popover role="menu" id="actions">
  <button role="menuitem">Rename<kbd>F2</kbd></button>
  <button role="menuitemcheckbox" aria-checked="true">Sidebar</button>
  <hr />
  <button role="menuitem" data-danger>Delete</button>
</div>

<!-- a select: the native one keeps the value -->
<div class="dg dg-select"><select aria-label="City"><option>Paris</option><option>Tokyo</option></select></div>

<!-- a table: sortable headers, a checkbox per row, pages, a search field anywhere on the page -->
<input type="search" data-dg-search="people" />
<div class="dg dg-table dg-table--stack" id="people" data-select data-page-size="10">
  <div class="dg-table__scroll">
    <table>
      <thead><tr><th data-sort>Name</th><th data-sort="number">Budget</th><th data-sort="date">Joined</th></tr></thead>
      <tbody><tr><td>Nova</td><td>€4,820</td><td><time datetime="2026-11-18">18 Nov</time></td></tr></tbody>
    </table>
  </div>
</div>

<!-- a switch and a slider: their thumbs turn into lenses while you hold them -->
<label class="dg-switch"><input type="checkbox" /> Wi-Fi</label>
<div class="dg-slider"><input type="range" aria-label="Volume" /></div>

<!-- a sheet, on a native dialog -->
<dialog class="dg dg-sheet">…</dialog>
```

Dropdowns use the browser's popovers: they close on Escape or a click outside, and lie above everything. The script places them by their button (`data-align="start"`, `center` or `end`; above it when there is no room), handles the keyboard, and ticks `menuitemcheckbox` and `menuitemradio` items, with a `dg:change` event (`detail: { value, checked }`). `data-dg-keep` on an item or the menu keeps it open after a click. Wrap a long list of items in `<div class="dg-menu__scroll">`. A row with its own `popovertarget` opens a submenu, as deep as you like: on hover, on click or with the right arrow, beside its parent (over it when the screen is too narrow). Picking an item closes the whole chain.

A `dg-select` needs no code of its own: its `<select>` fires `input` and `change` as usual, and stays native where popovers are missing.

A `dg-table` enhances the `<table>` you write, every part is optional:

| On | Attribute | |
| --- | --- | --- |
| `th` | `data-sort`, `="number"`, `="date"` | Sorts by this column: up, down, then the original order. `aria-sort="ascending"` sorts from the start |
| `td` | `data-value` | What to sort by, when it isn't what the cell shows |
| `.dg-table` | `data-select` | A checkbox per row (Shift for a range); selected rows have `data-selected` |
| `.dg-table` | `data-page-size` | Rows per page |
| `.dg-table` | `data-resize` | An edge to drag on each column. `="remember"` keeps the widths between visits (needs an `id`) |
| `th` | `data-resize="none"` | Leaves this column as it is. The narrowest a column gets is its `min-width`, 80px without one |
| any `input` | `data-dg-search="id"` | Filters the rows of that table, whatever the case and the accents |
| `.dg-table` | `dg-table--stack` | Under 560px wide, each row becomes a block |
| `.dg-table` | `dg-table--scroll` | The rows scroll under the header (`--dg-table-height`) |
| `.dg-table` | `data-label-empty`, `-selected`, `-all`, `-row`, `-resize`, `-prev`, `-next` | Its texts, to translate |

It fires `dg:sort` (`{ column, direction }`; `preventDefault()` to sort the data yourself, with a framework or a server), `dg:select` (`{ rows }`), `dg:resize` (`{ column, widths }`) and `dg:page` (`{ page }`, from 0). Rows added, removed or edited later are picked up.

Resizing a column keeps the table as wide as its place: the next columns make room, down to their minimum, then the table grows and scrolls. A double click on an edge fits the column to what it holds; with the keyboard, the arrows move a focused edge (Shift for more), Enter fits, Home makes the column as narrow as it gets, and Escape drops a drag. Cells stay on one line (`--dg-table-wrap: normal` to let them wrap).

`dg-badge` (`--success`, `--warning`, `--danger`), `dg-check` and `dg-table__action` are there for its cells.

Segmented controls and tab bars fire a `dg:change` event (`detail: { index, value }`, `value` from `data-value` or the label). Switches and sliders are real inputs: forms, `change` events and the keyboard work as usual.

```js
import { toast } from 'deep-glass';

toast('Saved'); // a glass pill drops in from the top
```

Tints: `dg--clear`, `dg--frosted`, `dg--dark`, `dg--light`, `dg--tinted`. Sizes: `dg-button--sm`, `--lg`, `--block`.

## Dark glass

Smoked glass for dark interfaces: a darker tint, white text, softer highlights, deeper shadows; bright backdrops are toned down behind it, dark ones are not. Clear glass carries dark text and suits bright or mixed backdrops: over a dark one, take the dark glass. Every component follows: tiles, drops, switch and slider tracks, separators, the scrim behind sheets.

```html
<html data-dg-theme="dark">      <!-- the whole page -->
<html data-dg-theme="auto">      <!-- follows the system's light or dark mode -->
<section data-dg-theme="dark">   <!-- one part of the page -->
<div data-dg-theme="light">      <!-- clear glass again, inside a dark part -->
<button class="dg dg-button dg--dark">Save</button>   <!-- a single pane (or dg--light) -->
```

Switching the attribute is enough: the script sees it, or the system's change in `auto`, and remakes every lens with the dark optics. Panes switched with the `dg--dark` or `dg--light` class need `refresh()`.

Each tone is a set of custom properties you can override: `--dg-tint`, `--dg-text`, `--dg-shadow`, `--dg-saturation`, `--dg-brightness`, `--dg-whites`, `--dg-blacks`, `--dg-danger`, and `--dg-tone-frosted`, `--dg-tone-bar` (bars, menus, toasts), `--dg-tone-strong` (drops), `--dg-tone-tile`, `--dg-tone-track`, `--dg-tone-rail`, `--dg-tone-line`, `--dg-tone-rim` (highlight strength), `--dg-tone-glare`, `--dg-tone-scrim`.

## Tuning the glass

Every setting is a CSS custom property: set it on `:root` for the page, on a section, or on one element. The script reads them.

| Property | Default | |
| --- | --- | --- |
| `--dg-refraction` | `1` | How strongly the rim bends, `0` for flat glass |
| `--dg-bezel` | per component | Width of the rounded rim, px (unitless) |
| `--dg-thickness` | `bezel × 0.5` | How far bent rays land, px |
| `--dg-ior` | `1.5` | Index of refraction |
| `--dg-dispersion` | `0.35` | Color fringes, `0` to `1` |
| `--dg-blur` | per component | Frosting, px |
| `--dg-frost` | `0` | Extra frosting for every pane, px |
| `--dg-saturation` | `1.55` (dark: `1.5`) | |
| `--dg-brightness` | `1.06` (dark: `1.05`) | |
| `--dg-whites` | `1` (dark: `0.72`) | What white becomes behind the glass: under `1`, bright backdrops are toned down and dark ones stay |
| `--dg-blacks` | `0.07` (dark: `0.115`) | What black becomes |
| `--dg-polish` | `7` | Width of the edge that gathers light, px (unitless) |
| `--dg-relief` | `0.5` | How much light the edge gathers, `0` to `1` |
| `--dg-smooth` | `0` | `1` reads the backdrop four times per pixel: smooth letters under clear glass that magnifies. Held thumbs and drops use it |
| `--dg-magnify` | `1` | Magnifies the whole pane: a loupe |
| `--dg-fold` | `0.7` | Near the edge, the rim turns the view over: a mirrored copy of what is just inside, and shapes that curl round the corners. `0` keeps the view from ever turning over, up to `1.5` reaches deeper |
| `--dg-tint` | translucent white (dark: smoke) | The glass color |
| `--dg-veil` | milky white (dark: smoke) | Added to the tint where the backdrop doesn't bend, so that text reads |
| `--dg-accent` | `#0a6cff` | Tinted buttons, sliders, focus rings |
| `--dg-on` | `#30c454` | Switches when on |
| `--dg-shadow` | soft | The shadow under each pane |
| `--dg-spring` | a bouncy spring | Easing of touch (a CSS `linear()` curve) |

After changing them from JavaScript, call `refresh()`.

## API

```ts
const glass = deepGlass({
  root: document,   // where to look for glass; elements added later are picked up
  refraction: true, // false: frosted glass everywhere; 'mirror': what Safari and iPhone get
  mirror: '',       // where the backdrop can't be bent: what every pane redraws and bends (see Mirrors)
  light: true,      // highlights face the pointer
  adaptive: true,   // lighter effects when the page drops under 45 frames a second
  quality: 'auto',  // or 'ultra', 'high', 'medium', 'low': a level that holds
});

glass.refraction;   // whether this browser really refracts
glass.refresh(el?); // re-read sizes and --dg-* settings
glass.destroy();

toast(message, { duration, icon }); // returns a function that dismisses it
canRefract();                       // can this browser refract?
lensMap(shape);                     // the displacement map itself, for your own SVG filters or WebGL
```

## How it works

1. **The lens.** For each pane, a displacement map is computed on a canvas: the distance of every pixel to the rounded edge gives its place on the rim, a squircle-like profile gives the slope of the glass there, and Snell's law gives how far a ray bends over the glass thickness. `--dg-fold` sets how far the view may turn over at the very edge, and the bending turns gradually around corners.
2. **The filter.** The map feeds an SVG filter used as `backdrop-filter: url(#…)`: frosting, one `feDisplacementMap`, then saturation, a tone curve and the light the edge gathers. Clear glass that magnifies takes four displaced readings a fraction of a pixel apart, each leaning from red to blue: smooth letters, and the color fringes. Panes of the same size and settings share one filter.
3. **The light.** The light on the edge is a picture, drawn once per shape and shown as a `border-image`: no mask, no extra layer for the GPU. The script tracks the pointer, turns that light towards it, and moves the glare.
4. **The touch.** Presses, pulls and drags are springs: CSS `linear()` easings for releases, a small physics step for the sliding drops, which stretch with their speed.

## Browser support

Real refraction of the backdrop needs SVG filters in `backdrop-filter`, which only Chromium renders: Chrome, Edge, Opera, Brave, Arc, Samsung Internet. Safari, Firefox and every browser on iPhone (they all run WebKit, Chrome included) get frosted glass (blur and saturation) with the same rim, light, shadows and interactions. Without JavaScript, everything is styled and usable; the switches and sliders are native inputs.

### Mirrors: refraction on iPhone, Safari and Firefox

These browsers can't bend what is behind an element. Tell deep-glass what lies under your glass, and there every pane redraws it itself, lined up with the original, and bends it with its lens in WebGL, at the screen's full resolution: the text under it really bends, its edge shows it upside down, and it is frosted, saturated and tinted the way Chromium does the backdrop.

```js
deepGlass({ mirror: 'main h1, main p, main li, .wallpaper canvas' });
```

```html
<!-- or one pane, with its own list -->
<div class="dg lens" data-dg-mirror=".title, .wallpaper-words">…</div>
```

What a pane redraws:

- **Text** the selector names, each word in its font, color and opacity.
- **Pictures** it names: `canvas`, `img` and `video` (same origin). A picture under everything else, such as a wallpaper, goes to the GPU once per frame of its own and every pane shares it.
- **The other panes** behind it, with their tint, shape and labels, in the order the page paints them. Fixed bars cover the page, and a fixed wallpaper lies under it.

Everything follows the pane while it moves, scrolls, swells, stretches or turns, and fades with its original. Places and looks are read when the pane gets its lens, again after a theme change, a resize, a web font, or when the page adds or removes something the selector names. Text that changes on its own (a counter) shows the old words until then. Backgrounds of plain elements, borders and shadows aren't drawn: a pane over a photo needs the photo named.

A pane that is nearly opaque, or that sits inside another pane, keeps its frost. Chromium bends the real backdrop and ignores all this. `deepGlass({ refraction: 'mirror' })` shows in Chrome what Safari gets.

A sky made with [deep-sky](https://github.com/RaphaelPelerin/deep-sky) can be mirrored too: its own canvases can't be read in every browser, so create it with `snapshot: true` and name `[data-deep-sky-snapshot]`, the small copy of each frame it keeps for the page.

Glass inside glass doesn't refract the page (a browser rule for nested backdrop filters): that's what `dg-tile` is for inside cards. The drops of segmented controls and tab bars do bend what is under them: the labels.

## Performance

Glass is drawn by the GPU on every frame where it or what's behind it moves, so deep-glass keeps that work small:

- **Tiny lens maps.** The browser redraws each displacement map on every frame, at a cost that grows with its size. The bending is smooth, so maps hold only about 8 pixels across the rim and the GPU stretches them: a button's map is about 1,600 pixels, and a 420×530 card's is 12,000 instead of 117,000. Across the demo page that's 6 times fewer pixels to redraw on every frame.
- **Fringes only where they show.** Color fringes take four passes instead of one, so only clear glass that magnifies has them: the thumbs and drops you hold, a loupe.
- **A rim that costs nothing.** The light on the edge is an ordinary picture. The mask it replaces took a GPU layer per pane on every frame, the largest cost of a page that scrolls.
- **Light only where you are.** The pointer lights at most four panes, the nearest, and turns the rim of two. The glare is drawn once, then only moved and faded by the GPU, and a page that scrolls under a still pointer turns no rim. Every box is read before anything is written.
- **Lighter where it has to be.** When the page stays under 45 frames a second while the light moves, effects go one step at a time: color fringes, then the four readings and the light of the neighbors, then the refraction of small panes. They come back when there is room again. `quality` picks it by hand: `'auto'` (default) adapts, `'ultra'`, `'high'`, `'medium'` or `'low'` (or `0` to `3`) holds that level. `glass.setQuality()` changes it later, `glass.quality` tells the level in use and `glass.qualityMode` the mode.
- **Nothing for what you can't see.** A pane gets its lens only when it comes within a screen of the viewport: a long page starts with the few lenses at the top. Resting switch and slider thumbs are opaque, so they get no lens until you hold them, and hidden drops aren't drawn. Maps are encoded off the main thread, and new lenses are built a few per frame.

- **Mirrors redraw only what moved.** One WebGL context draws every pane. What lies under a pane is drawn in three layers (fixed under the page, the page, fixed over it), each anchored where its content stays and a little larger than the pane: scrolling or dragging a pane only moves the layers, and a layer is drawn again when the pane leaves it or something in it moves. A moving picture (a sky) is redrawn about 22 times a second under clear glass, 8 under frosted glass. On the demo page in Chrome with `?mirror`, the mirrors cost about 60 ms of script a second at rest over a live sky, and 90 while scrolling.

On an Intel HD 630, the demo page scrolls with the wheel at 59 frames a second (1536×864 at 125%, `'ultra'`), where the masked rim it replaces held 38 to 54.

## Size

About 27 kB of JavaScript and 7 kB of CSS, gzipped. No dependencies.

## Pairs well with

[deep-sky](https://github.com/RaphaelPelerin/deep-sky) ([demo](https://deep-sky-omega.vercel.app)), a living sky for the web: nebulae, sunsets over the sea, gradient meshes. Glass panes over it bend it, and most wallpapers of the [Deep Glass site](https://deep-glass.vercel.app) are deep-sky presets (the lake is drawn for the site, in `demo/src/lake`).

## Development

```sh
npm install
npm run dev        # the demo, with live reload
npm test           # the lens and rim math
npm run build      # dist/
node scripts/capture.mjs   # README images, from the built demo (npm run build:demo)
```

## License

MIT © 2026 Raphael Pelerin
