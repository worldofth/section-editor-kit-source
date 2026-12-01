## What was implemented

Every docs image is now clickable-to-enlarge: click a screenshot embedded via
the existing plain Markdown `![alt](path)` syntax and a full-viewport,
scrollable popup opens showing the image at up to the popup's full width
(genuinely larger than the inline embed, not just re-centered at the same
size); Escape or a click anywhere in the popup (backdrop or the image
itself) dismisses it and returns focus to the image that opened it. No MDX
page was hand-edited — the affordance is wired once, in `astro.config.mjs`,
via a small local Astro integration plus global CSS, mirroring the existing
`fieldReferenceIntegration()` precedent already in this file.

**Mechanism chosen: Astro core `injectScript('page', …)`, not a Starlight
component override, not a rehype plugin.**

The task prompt framed the choice as two routes — Starlight component
override vs. a rehype `img`-node wrapper — and asked me to verify whichever
route I picked against the installed source rather than WebFetch/memory. I
verified both named routes against the installed source and found a third,
better-fitting mechanism that neither route provides on its own; the
verbatim evidence for all three is below.

**1. Starlight component-override route — verified, rejected.**
`docs-site/node_modules/@astrojs/starlight/dist/utils/user-config.d.ts:109`
confirms the override config key: `components?: ComponentUserConfig;` (the
real `components:` shape the recon asked me to confirm). The component list
at `docs-site/node_modules/@astrojs/starlight/dist/components/` does include
an overridable component that wraps rendered markdown —
`MarkdownContent.astro`. Its full source (verified, not summarized):

```astro
---
import '../style/markdown.css';
---

<div class="sl-markdown-content"><slot /></div>
```

This is the fixed wrapper Starlight puts around every page's rendered
markdown body — confirming the recon's "no custom image/figure component"
framing was accurate as of Phase-1-through-9.5, and that overriding
`components.MarkdownContent` in `astro.config.mjs`'s `starlight({...})` call
IS a real, supported override point in this version. But it wraps the
**entire** content block, not individual `<img>` nodes — there is no
per-image slot to hook. Overriding it would still require exactly the same
client-side `img` click-delegation script this task ends up shipping (the
override buys nothing beyond a `<div class="sl-markdown-content">`, which
already exists in the unmodified render output and needs no override to
select against). Rejected as a mechanism because it adds an override +
wrapper component for zero behavioural benefit over selecting
`.sl-markdown-content img` directly.

**2. Rehype image-wrapper route — verified present, rejected as
unnecessary.**
`docs-site/node_modules/astro/dist/types/public/config.d.ts:2438` confirms
`markdown.rehypePlugins?: RehypePlugins;` exists in the installed
astro@7.3.2 config surface — the route is real and available. But a rehype
plugin only lets me mark up `img` nodes at build time (e.g., wrap each in a
`<figure>`/`<button>` or stamp a `data-*` attribute); the actual
click-to-open/Escape/click-outside/focus-return behaviour still requires
the identical client-side script this task ships either way, and
`.sl-markdown-content img` already selects every docs image without any
AST-level marking. Rejected as an unnecessary build step for the same
end behaviour.

**3. `injectScript('page', …)` — chosen.**
`docs-site/node_modules/astro/dist/types/public/integrations.d.ts:305,324`:

```ts
export type InjectedScriptStage = 'before-hydration' | 'head-inline' | 'page' | 'page-ssr';
...
injectScript: (stage: InjectedScriptStage, content: string) => void;
```

exposed on the `astro:config:setup` hook parameters — this is Astro core's
own integrations API (not Starlight-specific), the same hook shape already
used by the repo's `fieldReferenceIntegration()`
(`docs-site/src/lib/field-reference/integration.mjs`). I traced the `page`
stage through the build pipeline to confirm it is a real, wired mechanism
rather than an unused type:
`docs-site/node_modules/astro/dist/vite-plugin-scripts/index.js` defines
`PAGE_SCRIPT_ID = 'astro:scripts/page.js'` and its Vite `load` hook returns
the concatenated content of every integration's `page`-stage
`injectScript` call. That virtual module is then referenced on **every**
page:
`docs-site/node_modules/astro/dist/vite-plugin-app/environment.js:135` —
`props: { type: "module", src: /@id/${PAGE_SCRIPT_ID} }` (dev/SSR) — and
`docs-site/node_modules/astro/dist/core/build/static-build.js:295` plus
`docs-site/node_modules/astro/dist/core/build/plugins/plugin-manifest.js`
(static build, hashed asset). I confirmed this empirically after building:
`dist/editing/editing-values/index.html` contains
`<script type="module" src="/_astro/page.B-qhVa67.js">`, and
`dist/_astro/page.B-qhVa67.js` contains the lightbox script's content
(`rg -o "sek-lightbox-overlay" dist/_astro/page.B-qhVa67.js` matched). This
is the mechanism: it ships one hand-written script on every rendered page
with zero per-page authoring, needs no Starlight override, and needs no
rehype AST step — the cleanest fit the installed source actually supports
for an "every image, every page" click handler.

## Files changed

- `docs-site/astro.config.mjs` — added `import lightboxIntegration from
  './src/lib/lightbox/integration.mjs'`, registered `lightboxIntegration()`
  in the `integrations` array (next to `fieldReferenceIntegration()`), and
  added `'./src/styles/lightbox.css'` to Starlight's `customCss` array
  (alongside the existing `skin.css`).
- `docs-site/src/lib/lightbox/integration.mjs` (new) — the Astro
  integration: reads `lightbox.client.js` from disk and calls
  `injectScript('page', content)` inside `astro:config:setup`. Header
  comment documents the mechanism decision and the verbatim source
  evidence above so a future reader doesn't have to re-derive it.
- `docs-site/src/lib/lightbox/lightbox.client.js` (new) — the
  dependency-free vanilla-JS client script (no imports, no bundler
  assumptions beyond being loaded as an ES module):
  - A single `document`-level `click` delegate matches
    `.sl-markdown-content img` (Starlight's fixed markdown wrapper class,
    confirmed above) and opens the popup.
  - The popup overlay is a single reused `<div role="dialog"
    aria-modal="true">` node lazily created and appended to `<body>`,
    containing one `<img>` whose `src`/`alt` are set from the clicked
    image on each open.
  - Dismiss: `Escape` (a `keydown` listener added only while open) or any
    `click` inside the overlay (backdrop or the enlarged image itself —
    a deliberate simplification; there is no separate close button,
    consistent with "a lightbox, not a gallery/carousel").
  - Focus: on open, focus moves to the overlay (`tabIndex = -1`,
    `.focus()`). On close, focus returns to the triggering `<img>`. Images
    aren't natively focusable, so the script temporarily sets
    `tabindex="-1"` on the trigger before calling `.focus()`. Removing that
    attribute *synchronously* right after `.focus()` turned out to
    un-focus the element again in the browser I road-tested against
    (Chromium via agent-browser/CDP) — see Deviations — so cleanup is
    deferred to the trigger's own next native `blur` event instead
    (`{ once: true }` listener), verified to fire correctly once real
    focus moves elsewhere.
- `docs-site/src/styles/lightbox.css` (new) — overlay/backdrop/image
  styles, registered via `customCss`:
  - `.sl-markdown-content img { cursor: zoom-in; }` — affordance hint on
    every docs image, zero per-page markup.
  - `.sek-lightbox-overlay`: `position: fixed; inset: 0;` full-viewport
    backdrop, deliberately **not** flex/grid-centered — see the sizing
    note below — instead a plain `overflow-y: auto` scroll container so
    images taller than the viewport (common: full-page WP-admin
    screenshots) are fully reachable by scroll rather than clipped or
    shrunk to fit.
  - `.sek-lightbox-overlay__image`: `max-width: 100%; height: auto; margin:
    0 auto;` — width-first sizing with no `max-height` cap, so the image
    renders at up to the popup's full padded width (its natural size if
    narrower). This is what makes the popup genuinely larger/more readable
    than the inline embed rather than just re-showing it at roughly the
    same size (see the sizing bug found and fixed under Deviations).
  - Backdrop colour: `rgb(0 0 0 / 0.85)` fallback, progressively enhanced
    under `@supports (color: color-mix(in oklab, red, red))` to
    `color-mix(in oklab, var(--sek-color-on-surface) 85%, transparent)` —
    same two-layer fallback/`@supports` idiom already used in this repo's
    `src/admin/mass-migration/mass-migration.css` (verified by reading
    that file for precedent).
  - Reduced motion: the `opacity`/`visibility` open/close transition (with
    `transition-behavior: allow-discrete` so `visibility` participates in
    the fade instead of snapping instantly) exists **only** inside
    `@media (prefers-reduced-motion: no-preference)`. Under reduced
    motion, the `.is-open` class toggle still shows/hides the popup, just
    with no transition property applied at all — confirmed live (see
    Browser road-test evidence).

## Deviations

1. **Mechanism decision (pre_approved: true, budget_counted: false).**
   The task named two candidate mechanisms (Starlight component override,
   rehype image-wrapper) and asked me to pick whichever the installed
   source supports. I verified both exist in this version (see "What was
   implemented" above for verbatim source citations) but neither is
   actually the right lever: the override component
   (`MarkdownContent.astro`) has no per-image slot, and the rehype route
   only affects the AST, not runtime behaviour — both would still require
   the same client-side script this task ships. I used Astro core's
   `injectScript('page', …)` integration hook instead (verified against
   `docs-site/node_modules/astro/dist/types/public/integrations.d.ts:305,324`
   and traced through the build pipeline to confirm it is real and wired —
   see citations above). This is a finding-corrects-assumption: the task's
   two-route framing, built from the Phase-10 recon, did not name the
   mechanism that turned out to be the actual best fit; I verified all
   three against installed source before choosing, per
   `verify-framework-specifics-against-installed-source`.

2. **Focus-restoration tabindex cleanup deferred to `blur` (pre_approved:
   true, budget_counted: false).**
   My first implementation set `tabindex="-1"` on the trigger `<img>`,
   called `.focus()`, then immediately removed the `tabindex` attribute in
   the same synchronous block. Road-testing in Chromium (via
   agent-browser/CDP) showed this actually un-focuses the element again —
   `document.activeElement` ended up back on `<body>` instead of the
   image. I isolated the bug with `HTMLElement.prototype.focus`
   instrumentation (confirmed both `.focus()` calls fired, in the right
   order, but the *final* active element was still `BODY`), then confirmed
   the fix by testing the identical `tabindex`+`.focus()` pair **without**
   the synchronous removal, which stuck correctly. The shipped fix defers
   attribute cleanup to the trigger's own next `blur` event
   (`{ once: true }`), verified live: after click-outside dismiss,
   `document.activeElement` is the triggering `<img>` with `tabindex="-1"`
   still present; after that element is subsequently blurred,
   `tabindex` is confirmed removed.

3. **Popup image sizing changed from centered-and-height-capped to
   width-first-and-scrollable (pre_approved: true, budget_counted: false).**
   My first CSS pass centered the overlay with `display: flex;
   align-items: center; justify-content: center;` and capped the image at
   `max-height: 100%`. Road-testing against a real full-page WP-admin
   screenshot (`editor-section-expanded-fields.png`, natural size 1920×2844,
   a tall portrait capture) showed the popup rendered the image **narrower**
   than its inline embed (~447px vs. ~630px), because a tall image
   height-constrained to the viewport ends up width-squeezed below its
   inline column width — the opposite of "genuinely more readable." I
   removed the height cap and the flex-centering, switched the overlay to
   a plain `overflow-y: auto` scroll container, and let the image size to
   `max-width: 100%; height: auto` (width-first). Re-tested: the same
   image now renders at ~1063px wide (vs. ~630px inline) with the overlay
   confirmed scrollable (`scrollHeight: 1802` vs. `clientHeight: 720`) —
   see Browser road-test evidence.

None of these required a route outside `docs-site/`; no plugin/source
files outside `docs-site/` were touched.

## Coordination notes

None. This task touches no sibling task's deliverable and has no
dependencies (`dependencies: []` in `tasks/index.yaml`).

## No external assets confirmation

- No CDN `<script>`/`<link>`, no remote font, no runtime `fetch()`. The
  lightbox is one hand-written local file
  (`docs-site/src/lib/lightbox/lightbox.client.js`) bundled by Astro's own
  `injectScript` mechanism into the existing per-page asset pipeline, and
  one local CSS file loaded via the existing `customCss` mechanism (the
  same mechanism `ds-1-2` already established for `skin.css`).
- `docs-site/package.json` is unchanged — zero new dependencies (`git
  diff docs-site/package.json` — no diff).
- Verified: `rg -n "cdn\.|http://|https://" docs-site/src/lib/lightbox/
  docs-site/src/styles/lightbox.css` returns no matches.

## docs-build result

```
cd docs-site && npm run build
```

Green. `33 page(s) built in 1.22s` / `Complete!`, exit code 0. Two
pre-existing baseline `[WARN]` lines are unrelated to this change and
present regardless of it (`@astrojs/sitemap` requiring a `site` config
option; a stale `docs → 404` content-collection reference) — neither is a
build failure, and neither is touched by this task's diff (`astro.config.mjs`'s
only change is the `integrations` array entry + one `customCss` path).

Confirmed via `git status --porcelain=v1`: only the three declared files
are modified/added (`docs-site/astro.config.mjs` modified;
`docs-site/src/lib/lightbox/` and `docs-site/src/styles/lightbox.css` new).
`docs-site/dist/` is gitignored and not part of the diff.

## Browser road-test evidence

Served the production build (`npm run preview -- --port 4322`) and drove
it with agent-browser on the main thread, reduced-motion set first
(`agent-browser set media reduced-motion`, confirmed live via
`matchMedia('(prefers-reduced-motion: reduce)').matches === true`).
Target page: `/editing/editing-values/` (contains a plain `![]()` screenshot
embed, unedited).

All screenshots at absolute paths under
`/tmp/claude-1000/-data-projects-wp-component-editor/f5d66297-3fd1-43d0-9728-7f7e8983fb4c/scratchpad/lightbox-shots/`:

1. **Open state** (`11-open.png`, and the earlier sizing-bug-fixed
   confirmation `03-open-fixed.png`): clicked `.sl-markdown-content img` →
   popup opens showing the WP-admin edit-page screenshot at ~1063px wide
   (vs. ~630px inline in `10-before.png`) — legibly larger, WP admin UI
   text readable that was blurry/small inline. `is-open` class confirmed
   present via `agent-browser eval`.
2. **Scrollability for tall images** (`04-scrolled.png` /
   `04b-scrolled-via-eval.png`): `agent-browser eval` confirmed
   `scrollHeight: 1802` vs. `clientHeight: 720` (`overflowY: "auto"`) on
   the overlay — the 1920×2844 source image is taller than the viewport
   even at full popup width, and scrolling the overlay (`scrollTop = 1000`)
   reveals further content lower in the screenshot, confirmed in the
   screenshot.
3. **Dismiss via Escape** (`12-closed-escape.png`): `agent-browser press
   Escape` while open → `is-open` false, popup closed, and
   `document.activeElement` confirmed to be the triggering `<img>`
   (matching `alt` text) — focus returned correctly.
4. **Dismiss via click-outside** (`13-closed-click-outside.png`):
   `document.elementFromPoint(10, 10)` confirmed to resolve to the overlay
   backdrop itself (`className: "sek-lightbox-overlay is-open"`, not the
   image), a real `click` dispatched on it → `is-open` false, popup
   closed, focus again confirmed returned to the triggering `<img>`
   (`activeTag: "IMG"`, matching `alt`). Deferred `tabindex` cleanup then
   confirmed to fire on the element's next `blur`.
5. **Readability comparison baseline** (`10-before.png` / `01-before-click.png`):
   the inline embed at normal page scroll, for side-by-side comparison
   against the open-state screenshots above.

Preview server confirmed stopped afterward by probing the port directly
(`kill <pid>` then re-`curl` — not via `pgrep` matching the probe's own
command line, per this project's determinism-check convention).

## Lessons applied

- **`verify-framework-specifics-against-installed-source` (weight 3,
  load-bearing).** Applied throughout, not as a single check: read
  `MarkdownContent.astro`'s actual source (not a docs page) to learn it
  wraps the whole content block rather than individual images; read
  `user-config.d.ts` for the real `components:` key type; read
  `config.d.ts` for the real `markdown.rehypePlugins` type; read
  `integrations.d.ts` for the real `injectScript` signature and stage
  enum; then traced `injectScript`'s `page` stage through
  `vite-plugin-scripts/index.js`, `vite-plugin-app/environment.js`, and
  `core/build/static-build.js` to confirm it's a live, wired mechanism
  rather than an unused type — and finally confirmed empirically by
  grepping the actual built `dist/_astro/page.*.js` output for the
  lightbox's own source strings. Every identifier and API shape cited in
  this handoff traces to a specific installed file, not to prose docs or
  memory.
- **`spec-assumption-verification`.** The task's own framing ("Starlight
  component-override route" vs. "rehype image-wrapper route") was itself
  an assumption worth checking rather than a closed choice — I verified
  both routes exist as described, then verified neither is actually
  sufficient on its own (the override has no per-image slot; the rehype
  route doesn't remove the need for the same client script), before
  picking the mechanism the installed source actually supports most
  directly. This mirrors the lesson's guidance not to bake an author's
  assumed-exhaustive option set into the implementation without checking.
- **`test-failures-never-out-of-scope`.** The `docs-build` gate is green
  (exit 0). Two pre-existing baseline `[WARN]` lines are unrelated and
  unchanged by this diff, documented above rather than silently passed
  through. The sizing bug found during the browser road-test (popup
  narrower than inline embed for tall images) was a real defect in my own
  first-pass implementation, not a pre-existing baseline issue — fixed in
  scope before reporting this handoff, not deferred or caveated.
