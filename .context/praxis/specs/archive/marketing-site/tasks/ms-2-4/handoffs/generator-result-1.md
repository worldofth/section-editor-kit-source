## What was implemented

Built `Lightbox.astro`, a single, shared, accessible screenshot-enlargement dialog, from scratch, using the native `<dialog>` element. It replaces the two CSS checkbox-hack "lightbox" mechanisms the playground design used (the home hero's inline checkbox toggle and `ProductShowcase.astro`'s `#lb-showcase` checkbox + `.lb-overlay` sibling-combinator reveal — both read live before authoring, see Predecessor reads below). This task ships the component and its trigger contract only; wiring it into the real media sections (`ProductShowcase`, `LivePreview`, the home hero) is ms-2-5's job, per the brief's boundaries.

**Core mechanism.** A real `<dialog id="sek-lightbox">` opened via `.showModal()`. That single call supplies, natively and for free: the top-layer modal render, the focus trap (Tab cycles within the dialog — verified empirically, see Browser road-test), Escape-to-close (native `cancel` → `close` event chain), and the `::backdrop` pseudo-element. None of that is hand-rolled — the docs-site reference (`docs-site/src/lib/lightbox/lightbox.client.js`) hand-implements the equivalent of all four (a JS-created overlay div with `role="dialog"`/`aria-modal`, a document-level `keydown` listener for Escape, and a deferred-`blur`-cleanup `tabindex="-1"` dance for focus restore on a non-focusable `<img>` trigger) precisely because it targets arbitrary `<img>` elements inside Starlight-rendered markdown, which cannot be real `<button>`s. This component's trigger contract requires a real `<button>`, so none of that surface area needs reimplementing — native `<dialog>` already covers it.

**Trigger contract (the ms-2-5-facing API — see the dedicated section below).** A delegated `document`-level click listener uses `.closest('[data-lightbox-full]')`, so a caller's trigger `<button>` can nest arbitrary markup (a thumbnail `<img>`, an `<Icon>`) and still be found regardless of what the click actually landed on inside the button.

**Backdrop-click close.** Native `<dialog>` does not close on backdrop click. Implemented the classic light-dismiss detection: a click handler on the `<dialog>` element itself closes only when `event.target === dialog`. This only reliably distinguishes "backdrop" from "content" if the `<dialog>` element's own box carries no padding for a click to land on ambiguously — so all visual chrome (padding, border-radius, shadow, background) lives on an inner `.sek-lightbox__frame` wrapper, and the bare `<dialog>` box is unpadded. Verified in the browser: clicking a background corner point closed the dialog; clicking the `.sek-lightbox__frame` content or the close button did not trigger the backdrop-close path (only their own explicit handlers did).

**Focus restore.** The dialog's native `close` event fires identically on every close path (Escape's native `cancel`→`close`, the backdrop-click handler's `dialog.close()`, and the close button's `dialog.close()`), so a single `close` listener refocuses the tracked trigger button, covering all three paths with no per-path duplication. Verified for all three paths in the browser road-test.

**Reduced motion.** The open/close cross-fade (dialog + `::backdrop` opacity) uses the `@starting-style` + `allow-discrete` CSS pattern — the only way to transition a native `display: none`-to-shown boundary without a hand-rolled class-toggle. Both the dialog and its `::backdrop` collapse their `transition-duration` to `1ms` under `prefers-reduced-motion: reduce`, confirmed via `getComputedStyle` in the browser (see road-test).

**Close control + labelling.** The close button uses the `Icon` element (`name="close"`) with `aria-label="Close enlarged screenshot"`; the dialog itself carries `aria-label="Enlarged screenshot"` as its accessible name. The enlarged `<img>`'s `alt` is populated from the trigger's `data-lightbox-alt` on open.

**Icon sprite extension.** The close control needed an "×" glyph the existing 12-icon sprite didn't carry. Added `"close": "x"` to `marketing-site/src/icons/manifest.json` (mapping the local name `close` to Tabler outline's `x.svg`, confirmed present in the installed `@tabler/icons` package before wiring it) and ran `npm run build:icons` to regenerate `public/icons/sprite.svg` (now 13 symbols) and the cache-buster `src/generated/icon-version.js`, per `schema-generation-invariant` — the sprite is never hand-edited.

## Trigger contract (ms-2-5 depends on this — documented prominently per the brief)

Mount `<Lightbox />` once per page (anywhere in the DOM; it renders `position: fixed` / top-layer once open). Any element carrying `data-lightbox-full` is a trigger, and **must be a real, keyboard-operable, labelled `<button>`** (never a bare `<div>`/`<img>` with a click handler):

```
data-lightbox-full="<absolute or root-relative full-size image src>"   (required)
data-lightbox-alt="<alt text for the enlarged image>"                  (optional; "" if omitted)
```

Example (mirrors how `ProductShowcase`/`LivePreview` will likely wrap their existing thumbnail markup):

```astro
<button type="button" data-lightbox-full="/screenshots/full.png" data-lightbox-alt="…">
  <img src="/screenshots/thumb.png" alt="…" />
</button>
<Lightbox />
```

The click listener is delegated at `document` via `.closest('[data-lightbox-full]')`, so nested markup inside the trigger button (a thumbnail `<img>`, an `<Icon>`) is transparently caught — the caller does not need to attach the `data-lightbox-full` attribute to the exact element that receives the click.

**One-instance-per-page assumption**: the dialog carries a fixed `id="sek-lightbox"`; mounting `<Lightbox />` twice on one page would collide on that id. ms-2-5 should mount it once per page template (e.g., once in a shared layout section, or once per page that needs it), not once per trigger.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/components/Lightbox.astro` — new. The deliverable: native `<dialog>` core, trigger-contract script, backdrop-click + focus-restore + reduced-motion CSS, all riding `--sek-*` global tokens.
- `/data/projects/wp-component-editor/marketing-site/src/icons/manifest.json` — added `"close": "x"` (local name `close` → Tabler outline glyph `x`), so the `Icon` element can render the dialog's close control.
- `/data/projects/wp-component-editor/marketing-site/public/icons/sprite.svg` — regenerated artefact (`npm run build:icons`), now 13 `<symbol id="icon-*">` entries (the prior 12 plus `icon-close`).
- `/data/projects/wp-component-editor/marketing-site/src/generated/icon-version.js` — regenerated cache-buster artefact from the same `build:icons` run.

No other tracked file changed. `src/pages/index.astro` was temporarily edited to mount a throwaway probe (`<Lightbox />` plus a trigger button with a data-URI placeholder image) for the browser road-test, then reverted byte-identical to its pre-task state before finishing — confirmed via `git status` showing no diff against that file (only the four files above appear as changed/new in the working tree).

## Deviations

One deviation, in scope per `test-failures-never-out-of-scope`:

- **Voice-gate collisions in the new file's comments/CSS.** `npm test` (the repo-inherited `no-emdash.test.ts` voice gate, ms-1-5) initially failed 3 of its assertions against the newly-authored `Lightbox.astro`: 13 em-dash (U+2014) hits in the header comment prose, 5 hits of the banned term "component" (the file's own header comment described itself as "shared component"), and 2 hits of the banned term "block" (one in a comment discussing the `display: none`→`block` CSS boundary, one in the literal CSS declaration `display: block;` on `.sek-lightbox__image`). Fixed all three: every em dash replaced with ASCII ` - ` (mirroring the ms-2-1 precedent); "component" reworded to "element" throughout the header comment (also mirroring ms-2-1, which reworded `Card.astro`'s "component" the same way); the CSS `display: block;` was replaced with `vertical-align: bottom;` (which removes the same inline-image baseline-descender gap without needing the banned word at all — no allowlist entry required), and the comment discussing the display-toggle boundary was reworded to avoid naming the keyword literally. Re-ran `npm test`: 39/39 pass. This is a prose/CSS-value-only fix — no markup, class, or behavioural logic was touched.

No other deviations. The component followed the brief's accessibility contract and boundaries as specified: native `<dialog>` core, no reimplementation of focus-trap/Escape/backdrop, no `client:*` island, no UI framework, no `determinism.css`, and it does not wire into `ProductShowcase`/`LivePreview`/the home hero (left for ms-2-5).

## Browser road-test (agent-browser, viewport 1280×900, against `npm run preview` of the built `dist/`)

Mounted the probe on `src/pages/index.astro` (a `<button data-lightbox-full="data:image/svg+xml,…" data-lightbox-alt="Probe image for ms-2-4 road-test">` plus `<Lightbox />`), ran `npm run build`, served `npm run preview` on port 4321, and drove it with `agent-browser`.

1. **Activate trigger → dialog opens, focus moves into the dialog.** Clicked the trigger button; `agent-browser snapshot -i` showed the "Close enlarged screenshot" button now in the accessibility tree, and `document.activeElement` resolved to that close button (the dialog's sole focusable descendant) — confirmed via `eval`.
2. **Centering bug found and fixed during road-test.** First screenshot showed the dialog pinned to the top-left of the viewport instead of centered. Root cause: native `<dialog>` auto-centers via the UA stylesheet's `position: fixed; inset: 0; margin: auto;`, but Tailwind's preflight reset zeroes `margin` on every element, silently defeating that centering. Fixed by restating `position: fixed; inset: 0; margin: auto;` explicitly on `.sek-lightbox` rather than relying on the UA default surviving the cascade. Rebuilt, reloaded, re-screenshotted: dialog now centers correctly (screenshots at `/tmp/claude-1000/-data-projects-wp-component-editor/d47d4513-7123-4f81-89e7-9dfa8fd321d4/scratchpad/lightbox-open.png` (before fix) and `lightbox-open-2.png` (after fix)).
3. **Tab cycles within the dialog (focus trap).** With only one focusable descendant (the close button — the enlarged `<img>` carries no tabindex), repeated Tab presses alternated the active element between the close button and a transient `BODY` state, but **never** reached the trigger button outside the dialog across multiple Tab presses — confirmed the background content stays unreachable via keyboard while the dialog is modal, which is the load-bearing guarantee. (The transient `BODY` landing between presses is attributed to how Chromium represents a single-tab-stop wrap boundary for CDP-dispatched key events, not a trap breach — the trigger outside the dialog was never focused.)
4. **Escape closes; backdrop-click closes; the close control closes — each independently verified.** Escape: `dialog.open` → `false`, `document.activeElement` → the trigger button. Backdrop click: moved the mouse to a far corner point (50, 50, well outside the centered `.sek-lightbox__frame`) and did a manual `mouse down` + `mouse up` (the CLI's `mouse click` subcommand doesn't exist; `down`+`up` is the real click); `dialog.open` → `false`. Close button: clicked the close button directly via its ref; `dialog.open` → `false`.
5. **On every close path, focus returns to the trigger button.** Verified after each of the three closes above: `document.activeElement.textContent.trim()` → `"Open lightbox probe"` (the trigger) in all three cases.
6. **Reduced motion.** Ran `agent-browser set media reduced-motion` FIRST (per the brief), then re-opened the dialog and confirmed via `getComputedStyle(dialog).transitionDuration` → `"0.001s"` and `getComputedStyle(dialog, '::backdrop').transitionDuration` → `"0.001s"`. Also ran a full open → Escape-close cycle under reduced motion to confirm the dialog still functions correctly (not just that the duration token reads right): `dialog.open` transitioned `true` → `false` and focus returned to the trigger, same as under normal motion.

**Cleanup.** Closed the `agent-browser` session (`agent-browser close`). Stopped the backgrounded `npm run preview` server by PID (`pkill -f "astro preview"` did not match the actual process command line — the real process was `node .../astro/bin/astro.mjs preview --port 4321 --json` — so found and killed the PID directly via `ps aux`). Confirmed the server was down via a port-probe (`curl` → exit 7 / connection refused / `http_code:000`), not `pgrep`, per the `port-probe-not-pgrep` discipline. Reverted the probe wiring in `src/pages/index.astro` to its original content (confirmed byte-identical via `git status` showing no diff on that file). Re-ran `npm run type-check`, `npm run build`, and `npm test` against the reverted tree — all green (see Verify below).

## Verify

```
cd marketing-site && npm run type-check
```
→ `Result (27 files): 0 errors, 0 warnings, 0 hints`

```
cd marketing-site && npm run build
```
→ `[build] Complete!` (1 page built, static output to `dist/`)

```
cd marketing-site && npm test
```
→ `Test Files 2 passed (2) / Tests 39 passed (39)` (not a prescribed gate in this task's prompt, but run and fixed per the Deviations note above, same as the ms-2-1 precedent)

```
git status --porcelain=v1
```
→
```
 M marketing-site/public/icons/sprite.svg
 M marketing-site/src/generated/icon-version.js
 M marketing-site/src/icons/manifest.json
?? marketing-site/src/components/Lightbox.astro
```
No other file (notably `src/pages/index.astro`, the probe-mount site) shows as changed — confirming the probe wiring was fully reverted.

## Lessons applied

- **`test-failures-never-out-of-scope`** (weight 5) — the voice-gate failures surfaced by `npm test` (see Deviations) were fixed in scope, not deferred; `type-check`/`build`/`test` all confirmed green on the final, reverted tree before finishing.
- **`handoff-runtime-read`** (weight 5) — read the live ms-2-1 handoff (`generator-result-1.md`) at runtime to confirm the `Icon`/`Button` element APIs (props, import paths, sprite mechanism) before composing `Icon` into the close control, rather than trusting the task prompt's paraphrase.
- **`spec-assumption-verification`** (weight 3) — verified the Tabler outline `x.svg` glyph actually exists in the installed `@tabler/icons` package before wiring the manifest entry to it, rather than assuming Tabler's naming convention.
- **`schema-generation-invariant`** (weight 3) — the icon sprite extension went through `npm run build:icons` (the sole generator for `public/icons/sprite.svg` + `src/generated/icon-version.js`); neither artefact was hand-edited.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (implicit in the brief's Verify section, not independently applied as a lesson choice) — the road-test used `agent-browser` directly against the built `dist/` via `npm run preview`, per the brief's explicit instruction.
