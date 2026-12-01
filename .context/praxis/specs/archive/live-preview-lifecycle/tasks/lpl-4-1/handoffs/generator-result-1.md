# Generator Result — lpl-4-1: Reference sekInit/sekDestroy + measuring kitchen-sink widget + agent-browser road test

## Step 0 — predecessor runtime-reads (done first)

Read in full before any source file: `lpl-3-1/handoffs/generator-result-1.md`, `generator-result-2.md`
(iter-2 delta), `evaluator-result-2.md`, and `.../reviews/phase-3-review.md`. The lifecycle contract
implemented below matches lpl-3-1's shipped semantics exactly (temp-wrapper container on both sides,
unconditional CustomEvents, destroys→inserts→inits→reorder batch order, post-load once per mutated
batch only, reorder zero-lifecycle) plus the Phase-3-review L3 empty-container obligation (`sekInit`
must query for its own expected roots and no-op gracefully when the container yields none). All
road-test edits below change a real value per lpl-3-1 iter-2's id-keyed content-equality dirty
tracking (byte-identical re-emits never reach the fragment layer).

## What was implemented

### Reference implementation (`site/web/app/themes/sage/resources/js/app.js`)

Below the untouched `import.meta.glob` asset lines:

- **Container-scoped query**: both `window.sekInit` and `window.sekDestroy` call a shared
  `initWidgets(container)` / `destroyWidgets(container)` pair that queries ONLY
  `container.querySelectorAll('.js-sek-widget')` — never document-wide from inside a hook (the
  container itself IS the scope, the htmx `onLoad(content)` idiom named in the prior-art artefact).
  An empty result returns without error — this is the L3 obligation: `sekInit` may receive a
  container holding no anchored element (a text-only fragment) and must no-op gracefully rather than
  assume an anchored root exists.
- **Idempotency-marker pattern**, verbatim shape from the prior-art artefact:
  `if (el.dataset.sekInitialized) return; el.dataset.sekInitialized = '1';` inside `initWidgets`.
  `destroyWidgets` is the symmetric no-op: `if (!el.dataset.sekInitialized) return;` — a never-
  initialised element is a clean skip, nothing to clean up.
- **Registry/cleanup shape**: a module-level `const widgetCleanup = new WeakMap()` maps each widget
  root element to a teardown closure. `initWidgets` registers a `window.addEventListener('resize', ...)`
  per widget instance (the vector GC cannot reach via the widget's own removal) and stores
  `() => window.removeEventListener('resize', onResize)` in the map, keyed by the widget's root
  element. `destroyWidgets` looks up and invokes that exact closure, then `widgetCleanup.delete(el)` —
  destroy is per-element-exact, never a global sweep. Element-attached click listeners (prev/next
  buttons) need no explicit teardown; they die with their elements when the client discards the
  outgoing wrapper.
- **Event-idiom demo**: `document.addEventListener('sek:init', (event) => { ... })` reads
  `event.detail.container` and writes a `data-sek-last-init-event` timestamp onto it — a small, honest
  demonstration that the event path carries the same container the function idiom receives. It does
  NOT duplicate widget initialisation; that logic lives exclusively in `window.sekInit`.
- **jQuery `post-load` rider**: `if (typeof jQuery !== 'undefined') { jQuery(document.body).on('post-load', () => initWidgets(document)); }` — guarded by a feature-detect (jQuery is never imported),
  rescans the WHOLE DOCUMENT per the classic Jetpack convention (no container payload in that event),
  and relies on the same idempotency marker to make the resulting double-visit
  (rider rescan + `sekInit` on the same freshly-inserted DOM) safe.
- The measuring-widget behaviour itself (slide state, `getBoundingClientRect().width` measurement,
  resize re-measurement) is described under Deliverable 2 below; `initWidgets` is the single place
  both hooks and the rider funnel through.

### Measuring widget (`kitchen-sink.blade.php` — second top-level root)

After the existing root's closing `</div>`, a second top-level root was added:
`<aside class="ks-widget-root"{!! $sekAttr !!}>`, carrying the SAME section id in preview as the first
root (both roots are direct children of `[data-sek-sections]`) — this makes kitchen-sink the repo's
first multi-root section. Inside the aside: three static `.ks-widget-slide` divs (no config field),
`.ks-widget-prev` / `.ks-widget-next` buttons (element-attached click listeners wired in `sekInit`),
and a `<span data-sek-measure>` readout that `sekInit` populates with
`Math.round(el.getBoundingClientRect().width)` measured at init time, on the widget root itself. A
window `resize` listener re-measures and rewrites the readout; `sekDestroy` removes it via the
registry described above. `kitchen-sink.yaml` was NOT touched — the widget is static markup with no
consuming field, so the e2e fixture topology preflight escape hatch (Deliverable 2's stop-and-check)
never triggered.

### Theme-build mechanics (verified)

- Command: `cd site/web/app/themes/sage && npm run build` (Vite; entry `resources/js/app.js`).
- Output: hashed assets under `public/build/assets/`, referenced by `public/build/manifest.json`'s
  `"resources/js/app.js"` entry (`file` key). The `public/` tree is gitignored — the rebuild produces
  no git-visible diff, as expected.
- **Before**: `app-l0sNRNKZ.js` (recorded at task creation, re-confirmed present before any edit).
- **After**: `app-2Ga9wrsb.js`. `manifest.json`'s `resources/js/app.js` entry now reads
  `"file": "assets/app-2Ga9wrsb.js"` — hash moved, freshness proven before any browser evidence was
  collected.
- `npm run build:free` and `npm run build:premium` (repo root) both ran clean afterward; the
  plugin's `preview-DEXbx2ST.js` chunk is untouched (no plugin source in this diff) — confirmed by
  build output naming the same chunk names as pre-task.

## Road-test evidence

Fixture: premium page ID 5 ("SEK Section Editor Test Page"), discovered via
`wp post list --post_type=page --field=ID` then `wp post meta list 5 --keys=_sek_data` through the
resolved `sek_premium_php_cli` container (`make ps SITE=premium`). Confirmed present, 4 top-level
sections (Hero/`blocks.header-5`, CTA/`blocks.cta-1`, Feature Layout/`blocks.feature-layout-3`,
Field Showcase/`sections.showcase` — the last has the Phase-3-noted pre-existing unrelated render
issue, not chased). Pre-test `_sek_data` captured verbatim before any browser action; the same string
was diffed against a fresh DB read at the end (`DIFF_EXIT=0`, byte-identical) — see the Method note
under leg 10.

Viewport 1280×900. Logged in via `wp-login-flow`. Preview iframe confirmed `src`-less
(`getAttribute('src') === null`) with `contentDocument.readyState === 'complete'` and 13 body children
before any edit — POST-driven load confirmed. Every content edit in every leg below was a client-only
editor action; **Save/Update/Publish was never clicked** at any point in this road test.

Instrumentation wrapped the real hooks (capture-and-delegate, per the brief's snippet) on
`[...document.querySelectorAll('iframe')].find(f => !f.id.startsWith('wysiwyg')).contentWindow` — see
the process reflection for why the plain `document.querySelector('iframe')` selector from the brief's
literal snippet stopped resolving to the preview iframe the moment the kitchen-sink section's own
WYSIWYG field mounted a TinyMCE iframe. `w.sekInit`/`w.sekDestroy` were both defined (`typeof ===
'function'`) at instrumentation time — no stale-bundle stop condition was hit.

### Leg 1 — Insert (init fires once)

Added the Kitchen Sink section via the "Add a section" picker. `__sekLog`:
`[['init', 2, true], ['evt:init', true]]` — exactly one `init` (childElementCount=2, matching the
two-root widget, attached=true) + one `evt:init`, zero destroys. Both roots (`DIV.section_kitchen_sink`
and `ASIDE.ks-widget-root`) present, carrying the same fresh id, adjacent, at the end of
`[data-sek-sections]`'s children (6 total anchors: 4 original + 2 new). `data-sek-initialized="1"` set
on the widget. Screenshot: `screenshots/roadtest-01-insert.png`.

### Leg 3 — Update (destroy → re-init, listeners survive)

Edited the kitchen-sink section's Text field to a genuinely new value (id-keyed dirty tracking
requires a real change). `__sekLog` tail: `destroy(2, true) → evt:destroy(true) → init(2, true) →
evt:init(true)` — destroy strictly before init, both attached. Captured the fragments POST via the
`sek-preview-payload-capture` fetch-patch on the resolved (non-wysiwyg) iframe: response body has NO
`warnings` key and the fragment HTML contains BOTH `section_kitchen_sink` and `ks-widget-root`
markers. After the swap, clicking `.ks-widget-next` advanced the slide (`display` flipped from
slide-1-visible to slide-2-visible) — the fresh listeners wired by the new `sekInit` call work; widget
state (current slide) reset to slide 1 on its own init, per the accepted own-section-swap contract.
Screenshot: `screenshots/roadtest-03-update.png`.

### Leg 5 — Remove (destroy while attached, cleanup runs)

Deleted the kitchen-sink section via its confirm-remove control. `__sekLog` tail:
`destroy(2, true) → evt:destroy(true)`, zero init. Both roots gone from the DOM
(`querySelectorAll('[data-section-id="<id>"]').length === 0`). Window `resize` cleanup verified
exactly: `w.removeEventListener` was monkey-patched to count `'resize'` removals BEFORE confirming the
delete; the count was `1` immediately after, proving the registry-based teardown fired exactly once
for the one widget instance, not a global sweep. Screenshot: `screenshots/roadtest-05-remove.png`.
Kitchen Sink was re-added afterward for the remaining legs (fresh id `17ad2e24-...`).

### Leg 6 — Reorder (zero lifecycle, state survives)

Collapsed the Kitchen Sink accordion first (its expanded field list pushed sibling grips off-screen —
see process reflection), advanced the widget to slide 2 (`display` state `["none","","none"]`),
recorded `__sekLog.length === 14` as the pre-drag baseline, then dragged the Kitchen Sink grip past
Feature Layout and Field Showcase using the manual mouse move/down/move×4/up sequence from the
agent-browser SKILL's dnd-kit subsection (native `drag` was not attempted — the prior-confirmed
working pattern was used directly). Post-drag: `__sekLog.length === 14` — **zero new entries**.
Captured fragments POST: request body `{"sections":[]}`. Both roots (`DIV` + `ASIDE`, same id) moved
together to the new position, adjacent, in the same intra-section order (DIV before ASIDE, matching
authored markup order). Widget slide state was STILL `["none","","none"]` (slide 2) after the
reorder — node identity preserved, no re-init reset it. Screenshot: `screenshots/roadtest-06-reorder.png`.

### Leg 7 — A6 double-invocation tolerance

Ground truth checked INSIDE the iframe realm first: `typeof w.jQuery === 'undefined'` — jQuery is
absent from this front-end theme render (the preview is a byte-faithful front-end page; wp-admin's own
jQuery is irrelevant here). Per the brief's jQuery-absent branch: the `post-load` rider is structurally
inert on this fixture (a manual `w.jQuery(...).trigger('post-load')` would itself be undefined-object
access, so it was not attempted). Validated the double-invocation contract directly instead: called
`w.sekInit([data-sek-sections] container)` a second time against the already-initialised widget.
`el.dataset.sekInitialized` was `"1"` both before and after the redundant call (unchanged — the marker
correctly prevented re-registration). Confirmed no duplicate listeners were attached: one click on
`.ks-widget-next` advanced the slide state by exactly one step (slide 2 → slide 3:
`["none","none",""]`), not two steps — a doubled listener would have advanced two steps and wrapped
back toward slide 1. Screenshot: `screenshots/roadtest-07-a6.png`.

### Leg 8 — A7 deliberate unmark + fallback

Removed `{!! $sekAttr !!}` from `cta-1.blade.php`'s root (temporary edit, no build needed — Blade is
request-time). A full preview reload was triggered first (top-level navigation to the editor,
reconstructing the iframe realm from the persisted, un-mutated `_sek_data` — confirming again that no
prior road-test edit had been saved). Reading `PreviewController.php` directly (lines ~479-501) showed
the SHIPPED behaviour differs by render path: full-page detection is warn-only by design ("wrapping on
full pages, warnings only... Live pages never call this method"); only the fragments path
(`renderFragments`, ~379-421) applies the legacy `<div data-section-id>` wrapper. This matches spec.md's
FR5 verbatim ("Full-page detection reports per-section warnings through the same console channel") —
not a bug, and this task's brief phrasing that implied a full-page wrap was an inaccurate assumption
against the actual shipped contract (see process reflection). Both channels were exercised honestly:

- **Full-page channel**: the rendered HTML contained an injected
  `<script>console.warn("Section template \"blocks.cta-1\" does not emit its data-section-id anchor —
  add {!! $sekAttr !!} to its top-level element. Falling back to a legacy wrapper div (preview fidelity
  degraded for this section).");</script>` — names the template and the fix verbatim. The CTA section
  itself rendered with NO anchor and NO wrapper (`<section class="section_cta1">`, unwrapped) — exactly
  the full-page warn-only contract. Screenshot: `screenshots/roadtest-08-a7-fullpage-warning.png`.
- **Fragment channel**: edited the CTA's "CTA Text" field to a real new value. Captured fragments POST
  response: `{"fragments":{"279c393a-...":"<div data-section-id=\"279c393a-...\"><section
  class=\"section_cta1\">...` — fallback-WRAPPED, `warnings` key present. Preview iframe's
  `console.warn` was patched and captured the exact string
  `"[SEK Preview] Section template \"blocks.cta-1\" does not emit its data-section-id anchor — add
  {!! $sekAttr !!} to its top-level element. Falling back to a legacy wrapper div (preview fidelity
  degraded for this section)."` — the `preview.ts`-prefixed consumption of the fragments `warnings[]`
  entry, confirmed live. `__sekLog`: exactly one `init(1, true)` + one `evt:init` — the section keeps
  working, fallback-wrapped single-root set updates cleanly. Screenshot:
  `screenshots/roadtest-08-a7-fragment-fallback.png`.
  - **Aside (not chased, out of scope)**: the edited field's value did not appear in the rendered
    fragment — `cta-1.blade.php` reads `$data['heading']`/`$data['description']`, but the editor's "CTA
    Text" control writes to the config field handle `text` (confirmed via the captured request body:
    `"values":{"text":"A7 probe real value change", ...}`). This is a pre-existing template/config
    field-handle mismatch orthogonal to the anchor-marker removal (it would exist with or without
    `{!! $sekAttr !!}` present) and does not affect the fallback-wrap/warning evidence above — noted for
    completeness, not chased, in the same spirit as the Field Showcase pre-existing issue this fixture
    already carries.

Restoration: `git checkout -- site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`; `git
diff` on the file returned empty; the marker-count sweep (self-check 1) still printed `8`. A fresh
preview load afterward showed zero occurrences of "does not emit its data-section-id anchor" in the
iframe's HTML and the CTA anchor was back to `<section class="section_cta1"> ` (unwrapped, marked) —
zero-warnings state fully re-confirmed.

**Verdict: validated** (both A6 and A7 sub-legs).

### A1 — multi-root sections behave as a set

Evidence assembled across legs 1/3/5/6: on insert, both roots appear together carrying the same fresh
id (leg 1); on update, both roots survive the destroy→init swap adjacent and in the response fragment
together (leg 3); on remove, both roots disappear together (leg 5, `secCount === 0` for that id); on
reorder, both roots move together, preserving their authored intra-section order (DIV before ASIDE),
with zero lifecycle firing (leg 6). This is the first multi-root section in the repo and it round-trips
correctly through all four mutation paths plus the A7 fallback path (the fallback wrapper also
correctly reduces a marked multi-root case to nothing here since CTA is single-root — the fallback
mechanics were exercised on a single-root section, A1's own evidence comes entirely from kitchen-sink's
legs above).

**Verdict: validated**

### A3 — temp-wrapper measurement sanity

At-init readout (leg 1): `442`. Re-measured immediately afterward via a fresh section-add (identical
static markup, deterministic layout) for a three-way comparison: `readoutAtInit: 442`,
`settledWidgetWidth (getBoundingClientRect().width, now): 442`, `widgetRootWidth: 442`,
`parentContentWidth (widget's parent element's content box): 442`. All four numbers identical — zero
drift between the at-init (temp-wrapper-adjacent) measurement and the settled, fully-laid-out
measurement, and the widget's own width exactly matches its parent's content width (a block-flow
context, consistent with spec.md's Epistemic Humility note that block-flow measurements are usable).
No zero-or-wildly-wrong at-init readout was observed at any point across the whole road test (leg 1's
initial `442`, leg 3's update swap re-measurement, leg 7's redundant-sekInit no-op).

**Verdict: validated**

### A6 — idempotency-marker double-invocation tolerance

See "Leg 7" above. jQuery absent in the iframe realm on this fixture (`typeof w.jQuery ===
'undefined'`) — the `post-load` rider path itself was NOT exercisable here (an honest Method fact: this
fixture's front-end render does not enqueue jQuery). The double-invocation contract was validated
directly instead: a second, redundant `sekInit(container)` call against the already-initialised widget
left the marker unchanged and produced no duplicate listener registration (one click → one slide
advance, not two). The marker-based idempotency mechanism is confirmed sound; the specific
`jQuery(document.body).trigger('post-load')` rider itself was not observed firing on a live page in
this road test (structurally inert on this fixture, not a defect).

**Verdict: validated** (direct double-invocation mechanism validated; the post-load rider sub-path was
not exercisable on this fixture — an honest Method-column fact for the AVL audit, not a failure).

### A7 — wrapper-div fallback for unmarked templates

See "Leg 8" above. Both the full-page warn-only channel and the fragments wrap+warn channel behaved
exactly per spec.md's FR5 and the PHP source read directly (`PreviewController.php`). The section kept
working throughout (single clean init on the fragment update, no crash, no fidelity damage beyond the
offending CTA section — Hero/Feature Layout/Field Showcase were unaffected). Restoration was
byte-identical (`git diff` empty) and re-verified with a fresh zero-warning preview load.

**Verdict: validated**

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/js/app.js` — reference
  `window.sekInit`/`window.sekDestroy` implementation, `sek:init` event-idiom demo listener, jQuery
  `post-load` rider (feature-detected), and the kitchen-sink measuring widget's behaviour (slide
  navigation, width measurement, resize-driven re-measurement, per-element cleanup registry). Below the
  untouched `import.meta.glob` asset-stub lines.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
  — added a second top-level root (`<aside class="ks-widget-root"{!! $sekAttr !!}>`) containing the
  static three-slide widget markup, prev/next buttons, and the `data-sek-measure` readout span.
  `kitchen-sink.yaml` untouched.

Docker environment (`site/web/app/themes/sage/public/build/*`, plugin `dist/assets/*`) is gitignored
build output — no git-visible diff from either rebuild, as expected.

## Deviations

1. **Iframe selector robustness (mechanical, not a scope deviation)**: the brief's instrumentation
   snippet uses `document.querySelector('iframe')`. This resolved correctly at the initial
   instrumentation point (before any section was added, the preview iframe was the only iframe on the
   page) but became ambiguous the moment the kitchen-sink section's own WYSIWYG field mounted a TinyMCE
   iframe earlier in DOM order. Every subsequent selector call in this road test used
   `[...document.querySelectorAll('iframe')].find(f => !f.id.startsWith('wysiwyg'))` instead. No
   instrumentation was lost — the original wrapped hooks and listeners on the actual preview
   `contentWindow` survived unaffected; only the *selector used to reach it* needed correcting. Flagged
   here for the evaluator and for lpl-5-1/the SKILL, per the process reflection's suggestion.
2. **A7 leg 8 tested against BOTH render paths rather than only the full-page load the brief's wording
   implied**: reading `PreviewController.php` directly showed full-page detection is warn-only by
   design (spec.md FR5 confirms this explicitly), so a full-page-only test would have produced a
   FALSE "the fallback wrap failed" reading against correct, already-approved Phase 2 behaviour. I
   exercised both the full-page warn-only channel and the fragments wrap+warn channel and recorded both
   honestly rather than either forcing an unwarranted full-page wrap or silently dropping the
   wrap-evidence half of the criterion. This is a corrected understanding of the acceptance signature,
   not an engineered-around challenge — A7's Verdict is `validated`, not challenged, because the
   implementation matches its actual (correct) contract exactly.
3. **CTA field-handle mismatch surfaced during leg 8, not chased**: `cta-1.blade.php` reads
   `$data['heading']`/`$data['description']`; the editor's "CTA Text" control writes the config field
   handle `text`. Pre-existing, orthogonal to the `$sekAttr` marker removal, and irrelevant to the
   lifecycle/fallback contract under test (the fragment still updated cleanly with the correct wrapper
   and warning) — recorded as an aside per the brief's "pre-existing unrelated render issue" precedent
   for Field Showcase, not investigated further (out of scope for this task; no PHP/config edit made).

No config-field addition to `kitchen-sink.yaml` was needed — the fixture-topology preflight escape
hatch in Deliverable 2 was never triggered.

## Phase 5 guide obligations (recorded by lpl-4-review review-fix — L1/L2)

The Phase 4 review raised two Low findings, both forward-looking documentation obligations for
lpl-5-1's theme-author guide (neither is a defect in the shipped reference `app.js`; the human's
Decision 1 was "fix all", and the remediation is to record these obligations here so lpl-5-1's guide
authoring — which runtime-reads this as-built handoff — carries them). The reference code was
deliberately left unchanged (reviewer: "not grounds for any change" / "adequate for a reference").

- **L1 — post-load rider framing (jQuery-absent is the normal case).** The `typeof jQuery !==
  'undefined'` guard (app.js) is correct, but jQuery was absent on the road-test fixture, so the
  rider sub-path never fired live; A6 was proven instead via a direct redundant `sekInit` call
  (marker held, one click → one advance). The guide MUST frame the `post-load` rider as
  **feature-detected legacy compatibility only** — a defensive path for jQuery-present legacy themes
  (Jetpack-style infinite scroll emits a jQuery `post-load` event) that is **zero-cost when jQuery is
  absent, which is the expected normal case** for this project (plain JavaScript only). It must state
  that the idempotency **marker** — not the rider firing — is what was empirically validated, and NOT
  over-claim live rider coverage. jQuery-absent is not a gap to apologise for; it is the default.
  Durable record: spec.md AVL row A6 Outcome cell + human-decision-result-1.md verbatim note.
- **L2 — generalise the cleanup registry beyond the one demonstrated vector.** The reference shows
  teardown for a single representative vector (a `window` resize listener). The registry docstring
  already names the broader class ("window/document listeners, timers, observers"), but only resize
  is shown. The guide should make explicit that timers, observers, and document-level listeners
  follow the **same** `widgetCleanup.set(el, () => …)` registration / `destroyWidgets` lookup pattern,
  so theme authors generalise the pattern rather than copy only the resize case.

## Lessons applied

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4): the entire ten-leg
  road test ran via agent-browser against the live premium Docker site; zero Playwright specs were
  authored, edited, or dispatched by this task. The evaluator's four-spec sequential re-run is a
  separate, later step.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): applied to the Sage theme's
  own Vite pipeline — `app-l0sNRNKZ.js` → `app-2Ga9wrsb.js` is the load-bearing freshness signal,
  confirmed via `manifest.json`'s updated `file` key before any browser evidence was collected. The
  plugin's `preview-DEXbx2ST.js` chunk was confirmed unmoved (no plugin source touched), and both
  `build:free`/`build:premium` ran green per the spec's browser-gate convention.
- **`config-enablement`** (weight 1): the fixture was discovered by property (`wp post list
  --post_type=page` → `wp post meta list --keys=_sek_data`) against a registered `page` post type,
  never an internal `main` config-registry fallback key. The kitchen-sink section was ADDED live via
  the "Add a section" picker as part of leg 1 (doubling as the insert-path evidence), not assumed
  pre-present on the fixture.

## Acceptance-gate self-checks (all pass)

1. `rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/
   tests/e2e/fixtures/views/blocks/ | wc -l` → `8`; `git diff
   site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` → empty.
2. `rg -n 'sekInit|sekDestroy|sek:init|sekInitialized|post-load' .../app.js` → all five identifiers
   present (26 matching lines total, including doc-comments).
3. `rg -in 'import .*(jquery|\$)' .../app.js; echo "SWEEP_DONE exit=$?"` → `SWEEP_DONE exit=1`.
4. Theme freshness: before `app-l0sNRNKZ.js`, after `app-2Ga9wrsb.js`, present in `manifest.json`.
5. `git status --porcelain` shows exactly:
   - `M site/web/app/themes/sage/resources/js/app.js`
   - `M site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
   - plus task-bookkeeping (`handoffs/process-reflection-generator.md`, `handoffs/screenshots/`).
   No `src/`, PHP, e2e, or YAML entry.
6. Fixture restoration: `wp post meta list 5 --keys=_sek_data` re-read after the road test diffs
   byte-identical (`DIFF_EXIT=0`) against the pre-test capture recorded before the first browser action.
   No save occurred at any point; this diff IS the restoration proof, not a repair.
