# Changelog

## Unreleased

- **Mirrors: refraction on iPhone, Safari and Firefox.** These browsers can't bend the backdrop, so glass there only frosted it. A pane with `data-dg-mirror="selector"` now draws the text the selector names into a canvas and bends it with its lens in WebGL, sharp on a phone's screen: the text under it bends, its edge turns it over, the rest stays frosted. The text follows the pane while it moves, swells, stretches or turns. `refraction: 'mirror'` shows it in Chrome.
- The site: its lens bends the title on iPhone, and the note no longer sends iPhone users to Chrome (Chrome there is WebKit too).

## 0.3.0 (2026-12-02)

- **Quality by hand**: `quality: 'auto' | 'ultra' | 'high' | 'medium' | 'low'` (or 0 to 3) and `glass.setQuality()`. Auto adapts to the device as before; a level holds. `glass.qualityMode` tells which. The site has a switch for it in Optics, remembered between visits.
- **The rim turns the view over**: near the edge, a thick rounded pane shows what lies just inside it upside down, a mirrored copy of the text above its bottom edge, and shapes curl round its corners. `--dg-fold` (default `1`, up to `1.5`) sets how far it reaches; `0` brings back the old rim that never turns over. Thumbs and drops keep `0`: they magnify what is under them, without doubled tracks.
- A held slider thumb keeps its lens at every quality step, and its lens is made as the pointer comes near, so the first press shows it at once.
- **Faster under the pointer**: about 30% less time per frame when moving over buttons. The glare is moved by the GPU instead of painted, the bevel is fixed, and the light reaches the four nearest panes. `--dg-lx`, `--dg-ly`, `--dg-mx`, `--dg-my` and `--dg-near` are gone (`--dg-glare` sets the strength of the glare).
- **Adaptive quality** (`adaptive`, on by default): lighter effects on devices that can't keep up, `glass.quality` tells the step.
- Fixed: a drop sliding between items of different widths turned oval, then snapped back to its shape; and jumped when the pointer left its toolbar for a moment.
- Fixed: with no refraction (Safari, Firefox, or turned off), the drop of a segmented control or tab bar blurred the label it marks.
- Fixed: glass inside glass with no lens of its own took the lens of its parent.
- Cards stay calm: no glare over them, and tiles have a plain tint and a thin, fixed rim instead of light filling them.
- **Tables**: `dg-table` around a native `<table>`, with sorting, search, pages, selection, resizable columns, a fixed header and a phone layout; `dg-badge` and `dg-check`.
- The light has inertia: a rim no longer flips, nor a glare jumps, when the pointer leaves a button on one side and comes back on the other.

## 0.2.0 (2026-11-25)

- **Dropdowns**: a `dg-menu` with the `popover` attribute drops down from the button that points to it (`popovertarget`). It grows out of its button, stays inside the screen, and has keyboard support, checkable items, shortcuts, labels and a danger style.
- **Submenus**: a menu row with its own `popovertarget`. They open on hover, forgive a pointer that cuts across other rows to reach them, flip at the edge of the screen, and follow the left and right arrows.
- **Select**: `dg-select` around a native `<select>`, with groups and long lists that scroll inside the glass.

## 0.1.0 (2026-11-17)

First release.

- The material: real lens refraction (Chromium) from a physical model of a rounded rim, color fringes, frosting, saturation; frosted glass everywhere else and without JavaScript.
- Light: a specular rim and a bevel that face the pointer (or the tilt of a phone), and a glare that follows it.
- Touch: presses swell, glow at the touch point, stretch towards the pointer and spring back.
- Components: buttons (glass, tinted, solid, icon), chips, cards and tiles, text fields, switches and sliders whose thumbs turn into lenses, segmented controls and tab bars with draggable drops, toolbars and menus with gliding highlights, toasts, sheets.
- Every setting is a CSS custom property; `deepGlass()`, `toast()`, `canRefract()` and `lensMap()` in JavaScript; a `<script>` build.
- Dark glass: `data-dg-theme="dark"` on the page or any part of it (`auto` follows the system, `light` brings clear glass back), or `dg--dark` on one pane. Smoked tint, dimmer backdrop, softer highlights, deeper shadows; every component follows, and lenses are remade when the theme changes.
- Fast: tiny lens maps encoded off the main thread, fringes only where they show, light that only touches the panes near the pointer, no lens for hidden drops and resting thumbs nor for panes still far off screen, new lenses built a few per frame. Settings changed from code are applied to visible panes first.
- Accessible roles and keyboard support; `prefers-reduced-motion`, `prefers-reduced-transparency` and forced colors.
