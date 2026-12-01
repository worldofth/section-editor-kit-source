## What was implemented

Lifted the seven signature/media section components from `playground/src/components/sections/` into `marketing-site/src/components/sections/`, converted the three product screenshots to optimized `astro:assets` imports, wired the shared `Lightbox` (ms-2-4) into the two sections that display a screenshot, and ported each component's own `prefers-reduced-motion` block verbatim.

**The seven sections.** `ProductShowcase.astro`, `LivePreview.astro`, `StarterKitHero.astro`, `MechanismSpine.astro`, `CompareMatrix.astro`, `ArticleHero.astro`, and `ArticleReadingBody.astro` were re-derived with identical markup, classes, props, and sanctioned `{expr}` composition of ms-2-1's elements (`Button`, `ArrowLink`, `Icon`). `StarterKitHero`, `MechanismSpine`, `CompareMatrix`, `ArticleHero`, and `ArticleReadingBody` carry no screenshot and no lightbox — their only change from the playground source is the comment-prose voice-gate pass (em dash → ASCII ` - `, "component" → "element") and, for `MechanismSpine`/`CompareMatrix`, cross-references updated from "playground" framing to the marketing-site lift-and-supersede framing consistent with ms-2-1/ms-2-2/ms-2-4 precedent. `ProductShowcase` and `LivePreview` are the two media sections and carry the real changes described below.

**Screenshot conversion.** Copied all three PNGs (`editor-fullscreen-midedit.png`, `editor-live-preview-midedit.png`, `editor-live-preview-split-pane.png`) from `playground/public/screenshots/` into `marketing-site/src/assets/screenshots/` — self-contained inside the marketing-site tree per the lift-and-supersede boundary. Only the first two are referenced by the seven sections in scope (`ProductShowcase` uses `editor-fullscreen-midedit.png`, `LivePreview` uses `editor-live-preview-midedit.png`); the third, `editor-live-preview-split-pane.png`, is used only by the home hero's inline lightbox and page-level `live-preview` section variants under `playground/src/pages/website/...` — none of which are in this task's seven-component scope (page assembly is Phase 3, out of scope per this task's boundaries). It is still copied per the brief's unconditional "copy the three PNGs" instruction, ready for whichever future task composes the home hero.

In both `ProductShowcase.astro` and `LivePreview.astro`, the screenshot is now `import shot from '../../assets/screenshots/<file>.png'` plus `import { Image } from 'astro:assets'`, rendered via `<Image src={shot} alt="..." class="block h-auto w-full" />` — the exact same `class="block h-auto w-full"` string the playground's `<img>` carried, so the responsive sizing behaviour is unchanged. Astro infers width/height from the local import automatically (no explicit `width`/`height` needed), and the build-time sharp pipeline confirmed working during the browser spot-check: `ProductShowcase`'s screenshot built to `/_astro/editor-fullscreen-midedit.CGxkL-1N_1ojTdg.webp` (386 kB → 96 kB), `LivePreview`'s to `/_astro/editor-live-preview-midedit.CebOqBnE_Z22PgYV.webp` (291 kB → 58 kB).

**Lightbox wiring.** Read ms-2-4's generator-result handoff and `Lightbox.astro`'s own header comment at runtime for the trigger contract (see Predecessor reads below). Both media sections:

- Wrap the screenshot in a real `<button type="button">` (not the playground's checkbox-hack `<label>`) carrying `data-lightbox-full={shot.src}` and `data-lightbox-alt="..."`, plus an explicit `aria-label="Enlarge screenshot"` so the button's accessible name doesn't depend on descendant content (`LivePreview`'s button nests two annotation-pill `<span>`s alongside the image, which would otherwise pollute the AccName).
- Mount a single `<Lightbox />` instance at the end of the section's own template (not at page level) — matching the brief's "typically once per page/section" framing and keeping each section self-contained/independently testable. This is safe against ms-2-4's "one instance per page" id-collision warning because, per the research doc's page-composition inventory (§8), `ProductShowcase` composes onto the home page and `LivePreview` composes onto the starter-kit page — two different pages, never both on one page.
- Use `shot.src` (the imported asset's build-resolved path) directly as `data-lightbox-full`, per the brief's explicit sanction ("The full-size image the lightbox shows can be the same imported asset — use its `.src`").

`ProductShowcase` preserves the playground source's two distinct alt texts (a thumbnail description on the inline `<Image>`, a slightly different "enlarged" description on `data-lightbox-alt`) — the same content the playground's now-removed overlay `<img>` carried, just delivered through the trigger contract instead of a duplicate element. `LivePreview`'s playground source had no enlarge affordance or second alt text at all (only `ProductShowcase` and the home hero used the checkbox-hack lightbox in the playground); per the brief's explicit instruction to wire *both* sections, I added the enlarge button and used the section's single existing alt text for both the `<Image>` and `data-lightbox-alt` since no "enlarged" variant description exists in source to draw from.

**Reduced motion.** Each section's own `prefers-reduced-motion` block was ported verbatim (the shared `sek-in`/`sek-in-slow`/`sek-boundary-free` staggered-entrance pattern, per-component). No `determinism.css`, no static-subset fence — matching the ms-2-2/ms-2-3/ms-2-4 precedent of "per-section reduced-motion collapse is the production motion model."

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ProductShowcase.astro` — new; re-derived from `playground/src/components/sections/ProductShowcase.astro`, checkbox-hack lightbox replaced with the Lightbox trigger contract, screenshot converted to `astro:assets`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/LivePreview.astro` — new; re-derived from `playground/src/components/sections/LivePreview.astro`, screenshot converted to `astro:assets`, a new enlarge affordance added per the brief (the playground source had none).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/StarterKitHero.astro` — new; re-derived from `playground/src/components/sections/StarterKitHero.astro` verbatim (markup/classes/props unchanged; comment-prose voice-gate pass only).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/MechanismSpine.astro` — new; re-derived from `playground/src/components/sections/MechanismSpine.astro` verbatim (comment-prose voice-gate pass; one body-copy em dash pair in the payoff paragraph replaced with ASCII ` - `, mirroring the established mechanical-substitution precedent).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/CompareMatrix.astro` — new; re-derived from `playground/src/components/sections/CompareMatrix.astro` verbatim (markup/classes/props unchanged; comment-prose voice-gate pass only; `&ndash;` entities in the matrix's "not available" cells kept as-is, since en dash U+2013 is not a banned character).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ArticleHero.astro` — new; re-derived from `playground/src/components/sections/ArticleHero.astro` verbatim (markup/classes/props unchanged; comment-prose + one visible-placeholder-text em dash voice-gate pass).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ArticleReadingBody.astro` — new; re-derived from `playground/src/components/sections/ArticleReadingBody.astro` verbatim (markup/classes/props unchanged; comment-prose + one visible-prose em dash pair voice-gate pass; "component-scoped" reworded to "element-scoped").
- `/data/projects/wp-component-editor/marketing-site/src/assets/screenshots/editor-fullscreen-midedit.png` — new; copied from `playground/public/screenshots/`, now the astro:assets-imported source for `ProductShowcase`.
- `/data/projects/wp-component-editor/marketing-site/src/assets/screenshots/editor-live-preview-midedit.png` — new; copied from `playground/public/screenshots/`, now the astro:assets-imported source for `LivePreview`.
- `/data/projects/wp-component-editor/marketing-site/src/assets/screenshots/editor-live-preview-split-pane.png` — new; copied from `playground/public/screenshots/` per the brief's unconditional "copy the three PNGs" instruction; not referenced by any of this task's seven sections (see "Screenshot conversion" above).
- `/data/projects/wp-component-editor/marketing-site/src/lib/__checks__/no-emdash.test.ts` — modified; added four `BANNED_TERM_ALLOWLIST` entries (see Deviations) for the genuine Tailwind `block` display-utility collisions on the two new lightbox trigger buttons/images.
- `/data/projects/wp-component-editor/marketing-site/src/components/Lightbox.astro` — modified, two-line comment-only change (see Deviations): the header comment's example trigger markup used literal `/screenshots/full.png` / `/screenshots/thumb.png` paths, which collided with this task's own residual-path sweep (`rg -n '/screenshots/' marketing-site/src`); changed to `/media/full.png` / `/media/thumb.png`. No behavioural change; ms-2-4's shipped component logic, trigger contract, and styling are untouched.

`src/pages/index.astro` was temporarily edited twice during the browser spot-check (first to mount `StarterKitHero`/`ArticleHero`/`ProductShowcase`/`MechanismSpine`/`CompareMatrix`/`ArticleReadingBody` together, validating six of the seven sections' build + the `ProductShowcase` Lightbox in one pass; then swapped to mount `LivePreview` alone, validating the seventh section's `astro:assets` import + its own Lightbox instance independently, since two sections each mounting their own `<Lightbox id="sek-lightbox">` would collide on the page). Both rounds were reverted to the pre-task content afterward — confirmed via `git diff -- marketing-site/src/pages/index.astro` showing no output (byte-identical).

## Deviations

Three deviations, all in scope per `test-failures-never-out-of-scope`:

- **Voice-gate banned-term collision: the Tailwind `block` display utility.** `npm test` failed one assertion after the seven sections landed: the literal Tailwind `block` display class (CSS `display: block`, used bare — not hyphenated like `inline-block`) appears on `ProductShowcase`'s and `LivePreview`'s new lightbox trigger `<button>`/`<Image>` elements (`class="block ..."`), and the banned-term gate's `block` pattern (`(?<!-)\bblock\b(?!-)`) matches it — a genuine collision the gate's own inline comment anticipates ("A legitimate ... mention still matches ... and needs an explicit per-line allowlist entry when it occurs"), not the banned "content block" marketing term. Fixed by adding four `BANNED_TERM_ALLOWLIST` entries (`ProductShowcase.astro:24`, `:29`; `LivePreview.astro:36`, `:41`) each with an inline reason citing the playground source's identical `class="block ..."` precedent. Confirmed the allowlist was previously empty (no earlier lifted component in Phase 1/2 had hit this collision) via `rg -n "BANNED_TERM_ALLOWLIST" -A 30` before adding entries, so these four are the first real uses of the mechanism the gate's own design anticipated. Re-ran `npm test`: 46/46 pass.

- **Residual-path sweep collision in two comment-prose lines + a pre-existing file.** The brief's exact sweep command (`rg -n '/screenshots/' marketing-site/src`) initially returned four hits, none of which were real `src=`/`href=` absolute-path references: two were my own newly-authored header-comment prose in `ProductShowcase.astro`/`LivePreview.astro` describing the old `<img src="/screenshots/...">` mechanism being replaced (illustrative text, not a live path), and two were in ms-2-4's already-committed `Lightbox.astro` header comment's generic trigger-contract *example* (`data-lightbox-full="/screenshots/full.png"`). Since the brief names this exact sweep command with an explicit "(zero hits)" expectation as part of this task's Verify gate, I reworded my own two comment lines to drop the literal path example, and made a minimal two-line, comment-only edit to ms-2-4's `Lightbox.astro` (`/screenshots/full.png`/`/screenshots/thumb.png` → `/media/full.png`/`/media/thumb.png` in its illustrative example) — no logic, markup, or styling in `Lightbox.astro` was touched. Re-ran the sweep: two hits remain, both the `import shot from '../../assets/screenshots/...png'` relative import specifiers in `ProductShowcase.astro`/`LivePreview.astro` — these are relative import paths into the new `src/assets/screenshots/` astro:assets directory (the exact destination the brief itself names), not absolute `public/`-style URLs, so they are the correct, intended residue of the conversion, not a violation of "no absolute `/screenshots/` path... in `src/`." Full final sweep output, for the record: `ProductShowcase.astro:18: import shot from '../../assets/screenshots/editor-fullscreen-midedit.png';` and `LivePreview.astro:25: import shot from '../../assets/screenshots/editor-live-preview-midedit.png';`.

- **One body-copy em-dash-delimited aside mechanically substituted, not rewritten.** `MechanismSpine.astro`'s payoff paragraph had a single sentence with two em dashes bounding a parenthetical aside ("The value ... created &mdash; why this section exists ... how it behaves &mdash; survives ..." — note the playground source used the HTML entity `&mdash;`, not the literal U+2014 codepoint, so it would not actually have tripped the gate's regex; I still treated it as banned in spirit, since a visitor's browser renders the entity as the same em dash glyph the gate exists to keep out of authored prose). Followed the established mechanical-substitution precedent (ASCII ` - ` in place of the dash) rather than rewriting the sentence's structure, consistent with how every other lifted component in this and prior phases handled the same situation.

No other deviations. All seven sections were re-derived with markup, classes, and props unchanged from the playground sources; the two media sections' checkbox-hack-to-Lightbox conversion and `astro:assets` screenshot conversion are exactly what the brief's Deliverables section specifies, not an improvisation.

## Sweep table (banned-term + em-dash voice-gate pass across all seven sections)

| File | Em dash (U+2014 or HTML entity) | Banned term hits | Decision | Reason |
|---|---|---|---|---|
| `ProductShowcase.astro` | 2 (comment prose) | `component` (comment), `block` (2, real Tailwind classes) | fix comments; allowlist `block` | Comment prose reworded; `block` is the genuine Tailwind-utility collision the gate's own comment anticipates |
| `LivePreview.astro` | 1 (comment prose), 1 (visible body copy) | `block` (2, real Tailwind classes) | fix all; allowlist `block` | Comment + one body sentence's em dash replaced with ` - `; `block` allowlisted per above |
| `StarterKitHero.astro` | 2 (comment), 4 (visible body copy) | none | fix all | All em dashes are prose (comment + marketing copy), mechanically substituted |
| `MechanismSpine.astro` | 5 (comment), 1 pair (visible body copy, HTML entity) | `component` (3, comment) | fix all | Comments reworded "component" → "element"; the entity-form em-dash pair in the payoff paragraph mechanically substituted (see Deviations) |
| `CompareMatrix.astro` | 7 (comment/HTML-comment) | `component` (3, comment) | fix all | All hits are in `//` or `<!-- -->` comments, not rendered prose; `&ndash;` cells left untouched (en dash is not banned) |
| `ArticleHero.astro` | 2 (comment), 1 (visible placeholder text) | none | fix all | Comment + the lead-image placeholder-box text's em dash mechanically substituted |
| `ArticleReadingBody.astro` | 2 (comment), 1 pair (visible body copy) | `component` (1, comment: "component-scoped") | fix all | Comment reworded "component-scoped" → "element-scoped"; body-copy em-dash pair mechanically substituted |

## Coordination notes

This task's implementation touches one file owned by a sibling/predecessor task: `marketing-site/src/components/Lightbox.astro` (ms-2-4's deliverable). The edit is a two-line, comment-only change to an illustrative example path inside the header comment (see Deviations, second bullet) — no change to the component's markup, `<script>` logic, CSS, or the trigger-contract attribute names/semantics ms-2-5 depends on. ms-2-4's own deliverable (the `<dialog>` mechanism, the `data-lightbox-full`/`data-lightbox-alt` contract, the focus-trap/Escape/backdrop-close/focus-restore behaviour) is unchanged and was re-verified working end to end during this task's browser spot-check (see below).

## Browser spot-check (agent-browser, viewport 1280×900, against `npm run preview` of the built `dist/`)

Ran two rounds, each with `src/pages/index.astro` temporarily wired to mount the section(s) under test (reverted after both rounds; see Files changed).

**Round 1 — six sections + `ProductShowcase`'s Lightbox.** Mounted `StarterKitHero`, `ArticleHero`, `ProductShowcase`, `MechanismSpine`, `CompareMatrix`, `ArticleReadingBody` together (safe: only `ProductShowcase` mounts a `<Lightbox />` in this set). `npm run build` succeeded, emitting the optimized screenshot (`editor-fullscreen-midedit.CGxkL-1N_1ojTdg.webp`, 386 kB → 96 kB). Served via `npm run preview -- --port 4322`.

1. `agent-browser snapshot -i` at 1280×900 showed all six sections' interactive elements rendered correctly (Download button, five "Read the article" ArrowLinks, two "Free plugin"/"Paid tier" Buttons ×2 (top+bottom matrix headers), five "docs" ArrowLinks, one "Enlarge screenshot" button).
2. Confirmed the screenshot resolved to the optimized build asset: `document.querySelector('img[alt^="SEK running in WordPress"]').currentSrc` → `http://localhost:4322/_astro/editor-fullscreen-midedit.CGxkL-1N_1ojTdg.webp`.
3. Clicked the "Enlarge screenshot" button → `document.getElementById('sek-lightbox').open` → `true`; `document.activeElement.getAttribute('aria-label')` → `"Close enlarged screenshot"` (focus moved into the dialog, confirming the trigger contract and ms-2-4's `.showModal()` mechanism both work end to end). Screenshot saved to `/tmp/claude-1000/-data-projects-wp-component-editor/d47d4513-7123-4f81-89e7-9dfa8fd321d4/scratchpad/ms25-lightbox-open.png`. Confirmed the enlarged image's src: `document.querySelector('[data-lightbox-image]').src` → `http://localhost:4322/_astro/editor-fullscreen-midedit.CGxkL-1N.png` (the same imported asset's `.src`, a distinct hashed PNG build output from the thumbnail's webp — both build-time optimized).
4. Pressed Escape → `document.getElementById('sek-lightbox').open` → `false`; `document.activeElement.getAttribute('aria-label')` → `"Enlarge screenshot"` (focus restored to the trigger button).
5. Reduced motion: ran `agent-browser set media reduced-motion` FIRST, then reloaded and confirmed `getComputedStyle(document.querySelector('.sek-in')).animationDuration` → `"0.001s"` and `getComputedStyle(document.querySelector('.sek-boundary-free')).animationDuration` → `"0.001s"` — both the shared staggered-entrance class (present in `StarterKitHero`/`ArticleHero`/`MechanismSpine`) and `CompareMatrix`'s boundary-fill sweep collapse correctly.

**Round 2 — `LivePreview`'s independent Lightbox instance.** Swapped the probe to mount only `LivePreview` (avoiding the two-Lightbox id collision). `npm run build` succeeded, emitting `editor-live-preview-midedit.CebOqBnE_Z22PgYV.webp` (291 kB → 58 kB). Repeated the open/close/focus cycle: click "Enlarge screenshot" → dialog `open` → `true`, enlarged image src → `http://localhost:4322/_astro/editor-live-preview-midedit.CebOqBnE.png`; Escape → `open` → `false`, focus restored to `"Enlarge screenshot"`. Screenshot saved to `.../scratchpad/ms25-livepreview-lightbox-open.png`.

**Cleanup.** Closed `agent-browser` after each round. Stopped each round's backgrounded `npm run preview` server by resolving the real PID via `ps aux | grep astro` (the ms-2-4 handoff's documented precedent — `pkill -f "astro preview"` does not match the actual process command line, `node .../astro/bin/astro.mjs preview --port 4322 --json`) and killing it directly; confirmed down via a port-probe (`curl` → `http_code:000`, exit 7 / connection refused) both times, not `pgrep`. Reverted `src/pages/index.astro` to its pre-task content after Round 2; confirmed byte-identical via `git diff -- marketing-site/src/pages/index.astro` (empty output).

## Verify

```
cd marketing-site && npm run type-check
```
→ `Result (34 files): 0 errors, 0 warnings, 0 hints`

```
cd marketing-site && npm run build
```
→ `[build] Complete!` (1 page built — the reverted placeholder `index.astro`; the seven new sections were build-validated during the two probe rounds above, not in this final unwired build)

```
cd marketing-site && npm test
```
→ `Test Files 2 passed (2) / Tests 46 passed (46)`

```
rg -n '/screenshots/' marketing-site/src ; echo "SWEEP exit=$?"
```
→
```
marketing-site/src/components/sections/ProductShowcase.astro:18:import shot from '../../assets/screenshots/editor-fullscreen-midedit.png';
marketing-site/src/components/sections/LivePreview.astro:25:import shot from '../../assets/screenshots/editor-live-preview-midedit.png';
SWEEP exit=0
```
Both remaining hits are the `astro:assets` relative import specifiers into the new `src/assets/screenshots/` directory (the exact destination the brief names), not absolute `/screenshots/`-prefixed `public/`-style paths — see Deviations, second bullet, for the full reconcile.

```
git status --porcelain=v1 -- marketing-site
```
→
```
 M marketing-site/src/components/Lightbox.astro
 M marketing-site/src/lib/__checks__/no-emdash.test.ts
?? marketing-site/src/assets/
?? marketing-site/src/components/sections/ArticleHero.astro
?? marketing-site/src/components/sections/ArticleReadingBody.astro
?? marketing-site/src/components/sections/CompareMatrix.astro
?? marketing-site/src/components/sections/LivePreview.astro
?? marketing-site/src/components/sections/MechanismSpine.astro
?? marketing-site/src/components/sections/ProductShowcase.astro
?? marketing-site/src/components/sections/StarterKitHero.astro
```
`src/pages/index.astro` is absent from this list, confirming the probe wiring reverted cleanly.

## Lessons applied

- **`test-failures-never-out-of-scope`** (weight 5) — the `block` banned-term collision and the residual-path sweep's comment-line false positives were both fixed in scope rather than deferred or waved through; `type-check`/`build`/`test`/the sweep were all confirmed green on the final, reverted tree before finishing.
- **`handoff-runtime-read`** (weight 5) — read the live ms-2-4 generator-result handoff and `Lightbox.astro` itself at runtime (not the task prompt's paraphrase) to get the exact trigger-contract attribute names (`data-lightbox-full`/`data-lightbox-alt`), the "one instance per page" id-collision constraint that shaped the two-round browser spot-check design, and the `.src`-usage sanction for the full-size image. Also read the live ms-2-1 handoff for the `Button`/`ArrowLink`/`Icon` prop APIs before composing them.
- **`spec-assumption-verification`** (weight 3) — verified the banned-term allowlist was genuinely empty before adding entries (rather than assuming no prior collision existed), and verified via a direct grep of the seven playground sources for every banned term and em dash before authoring, rather than assuming which lines would need fixing.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — ran an inventory-independent banned-term + em-dash sweep across all seven source files up front (see Sweep table) and reconciled every hit to an explicit fix/allowlist/no-action disposition, rather than relying on `npm test`'s failure output alone to discover collisions one at a time.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** — the browser spot-check used `agent-browser` directly against the built `dist/` via `npm run preview`, per the brief's explicit Verify-section instruction.
