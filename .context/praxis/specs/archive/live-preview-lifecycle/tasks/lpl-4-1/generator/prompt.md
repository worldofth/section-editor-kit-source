# Generator — lpl-4-1: Reference sekInit/sekDestroy + measuring kitchen-sink widget + agent-browser road test

You are a generator delivering Phase 4 of the live-preview-lifecycle spec: the reference
theme-side implementation of the lifecycle contract that lpl-3-1 shipped, a real interactive
measuring widget in the kitchen-sink template, and the agent-browser road test that is the spec's
decisive reality check for four assumptions — A1 (multi-root sections), A3 (temp-wrapper
measurement sanity), A6 (double-invocation idempotency), A7 (unmarked-template fallback). This is
net-new vanilla theme JavaScript plus one Blade edit; there is no React, no refactor, and no
plugin-source change.

The road test is not decoration on the implementation — it IS the deliverable's other half. The
spec names Phase 4's road test as "the reality test for the temp-container, lifecycle-ordering,
and measurement assumptions", and the theme-author guide (lpl-5-1) documents whatever this task
proves. A cleanly-evidenced assumption CHALLENGE is a successful outcome of this task; an
engineered-around challenge is a failure.

The working directory is `/data/projects/wp-component-editor/`.

## Step 0 — runtime-read the Phase 3 handoffs (do this FIRST)

The lifecycle contract you are implementing against is what Phase 3 ACTUALLY shipped, not what
the spec predicted. Before reading any source file:

1. Read `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/generator-result-1.md`
   — its titled "Shipped lifecycle semantics" subsection is the ground truth for hook
   signatures, container meaning, batch ordering, and the `post-load` rule. THEN glob
   `generator-result-*.md` and read any higher-numbered file too: iter-2 is a delta-only
   handoff (the usePreview dirty-tracking fix) and carries no lifecycle subsection of its own,
   but its delta is part of the shipped state.
2. Same for `.../lpl-3-1/handoffs/evaluator-result-*.md` (highest-numbered) — the browser
   instrumentation evidence and the reorder-produces-zero-lifecycle confirmation.
3. Read `.context/praxis/specs/live-preview-lifecycle/reviews/phase-3-review.md` (or, if absent
   at that path, the latest `.../tasks/lpl-3-review/handoffs/review-result-*.md`) — it appended
   the L3 empty-container obligation this task's reference `sekInit` MUST honour.

Name lpl-3-1 and lpl-3-review in your process reflection's `predecessor_reads:` field.

## Runtime-read list (locate by identifier, never by line number)

- `site/web/app/themes/sage/resources/js/app.js` — the target. Currently a 4-line
  `import.meta.glob` asset stub; KEEP the glob lines and add the reference implementation below
  them.
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — the widget host.
  Its single root `<div class="section_kitchen_sink"{!! $sekAttr !!}>` already carries the
  marker (migrated in lpl-2-2). You will add a SECOND top-level root after it.
- `site/web/app/themes/sage/vite.config.js` + `site/web/app/themes/sage/package.json` — the
  theme's OWN build pipeline (Vite; entry `resources/js/app.js`; `npm run build` from the theme
  directory; hashed output under `public/build/assets/` + `manifest.json`). This is NOT the
  plugin's Vite build.
- `.context/praxis/research/live-preview-lifecycle/lifecycle-prior-art.md` — read in full
  (50 lines). §3 recommendation 4 is the idempotency-marker pattern you demonstrate; §2's
  container-scoped-query rule (htmx's `onLoad(content)` model) is the query idiom.
- `.context/praxis/config/commands.json` — `wordpress.premium.*` URLs and credentials,
  `browser-testing.wp-login-flow`, `browser-testing.sek-preview-payload-capture` (iframe-realm
  fetch patching), and the `docker-db-query` section (wp-cli `wp db query` fails with a TLS
  error on this stack — use the two documented fallbacks, never re-derive them).
- `.claude/skills/agent-browser/SKILL.md` — the `### Drag-and-Drop (dnd-kit sortable)`
  subsection under Common Patterns. Native `agent-browser drag` FAILS against the editor's
  dnd-kit sortable; the manual mouse move/down/step/up sequence documented there is the working
  reorder pattern.
- `.context/praxis/specs/live-preview-lifecycle/spec.md` — FR7 (lifecycle contract), the
  Assumption Validation Log rows A1/A3/A6/A7, Review Triggers ("A3 or A7 challenged in the
  Phase 4 road test → revisit init-container mechanics / fallback decision before Phase 5"),
  and the Architecture Overview's accepted-limitations paragraph.

## Predecessor output — the lifecycle contract as shipped (lpl-3-1, verified at task creation)

Your Step-0 read re-confirms all of this; the handoffs win over this summary on any conflict.

- **Hook signatures**: `window.sekInit?.(container: HTMLElement)` and
  `window.sekDestroy?.(container: HTMLElement)`. Both optional — the client optional-chains the
  call; absence is a silent no-op.
- **The `container` argument is ALWAYS a temporary wrapper `<div>`, never the outer
  `[data-sek-sections]` container.** Insert side: fresh div inserted at position →
  `innerHTML = html` → hooks fire on the wrapper while attached → unwrap via
  `replaceWith(...childNodes)`. Destroy side: fresh div inserted before the outgoing group,
  outgoing elements MOVED into it (still attached), hooks fire, wrapper removed.
- **CustomEvents dispatch UNCONDITIONALLY** (hook presence irrelevant):
  `new CustomEvent('sek:init' | 'sek:destroy', { detail: { container }, bubbles: true })` on the
  wrapper. `detail.container` is the temp wrapper; bubbling reaches `document`.
- **Batch ordering**: one `sek:update` = one batch: ALL destroys (attached) → ALL
  inserts/replacements (no hooks) → ALL inits + unwraps → reorder (NO hooks). Reorder never
  re-inits and preserves DOM node identity.
- **jQuery `post-load`**: fired ONCE per batch, after everything, ONLY when the batch actually
  mutated (a reorder-only batch fires nothing), guarded by `typeof jQuery !== 'undefined'`.
- **L3 obligation (added by the Phase 3 review — binding on this task)**: `sekInit(container)`
  may be called with a container holding NO element carrying the section id (text-only fragment;
  accepted top-level-text-node limitation). The reference `sekInit` MUST query for expected
  roots and no-op gracefully when the container yields none — never assume an anchored root.
- **Dirty-tracking consequence (lpl-3-1 iter-2)**: `usePreview.ts` compares section values by
  content per id — re-emitting an IDENTICAL value produces NO fragment update. Every road-test
  "edit" must change a real value (append a character, don't re-save).

## Deliverable 1 — reference implementation in `app.js`

Keep the existing `import.meta.glob` lines. Below them, add the reference implementation in
plain vanilla JS (no imports, no jQuery import — jQuery is only ever feature-detected). This
code is the worked example lpl-5-1's theme-author guide will document, so favour clarity and
the canonical idioms over cleverness:

- **`window.sekInit = (container) => { ... }`**:
  - Container-scoped query ONLY: `container.querySelectorAll('.js-sek-widget')` — never a
    document-wide query inside `sekInit` (the container IS the scope; htmx's `onLoad(content)`
    model).
  - Empty result → return without error (the L3 obligation).
  - Idempotency-marker pattern, verbatim shape from the prior-art artefact:
    `if (el.dataset.sekInitialized) return; el.dataset.sekInitialized = '1';`
  - Initialise the widget (Deliverable 2's behaviour): measure, wire listeners, register the
    window-level cleanup vector.
- **`window.sekDestroy = (container) => { ... }`**:
  - Same container-scoped query; must be a clean no-op for never-initialised elements (marker
    absent → skip).
  - Clean up the GC-unreachable vectors the widget registered: the window `resize` listener
    (and any timer/observer you added). Element-attached listeners die with their elements —
    `sekDestroy` exists precisely for the document/window-level vectors. Use a per-element
    registry (e.g. a module-level `WeakMap<Element, () => void>` mapping widget root →
    teardown closure) so destroy is exact, not global.
- **`sek:init` CustomEvent listener** demonstrating the event idiom alongside the function
  idiom: `document.addEventListener('sek:init', (e) => { ... })` that reads
  `e.detail.container` and (for the demo) marks or logs it — one small, honest example that
  the event path carries the same container. Do not duplicate the full init through the event
  path; the demo shows the idiom, `window.sekInit` does the work.
- **jQuery `post-load` rider listener** (this is what makes A6 testable): when jQuery is
  present, register `jQuery(document.body).on('post-load', () => { ... })` whose handler
  re-scans the DOCUMENT for uninitialised widgets and inits them — the classic Jetpack-era
  re-init convention. Guard the whole registration with `typeof jQuery !== 'undefined'`. The
  client fires `post-load` after every mutating batch, so this handler and `sekInit` WILL both
  visit the same freshly-inserted widget — the idempotency marker is what makes that
  double-invocation safe, and the road test proves it (A6).

## Deliverable 2 — measuring widget as a SECOND top-level root in kitchen-sink

Edit `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`: after the
existing root `</div>`, add a second top-level root element carrying the marker — e.g.
`<aside class="ks-widget-root"{!! $sekAttr !!}> ... </aside>`. This deliberately makes
kitchen-sink the repo's first MULTI-ROOT section (both roots carry the same section id in
preview), so one template exercises the widget, A3, and A1 simultaneously. Maker-approved at
task creation (2026-07-17).

Inside the aside, static markup for a small vanilla slider/carousel with the class
`js-sek-widget`:

- Two or three static slides (plain divs; no config field — see boundary below).
- Prev/next buttons (element-attached click listeners wired in `sekInit` — the
  listener-survival evidence for the update path).
- A visible measurement readout, e.g. `<span data-sek-measure></span>`, which `sekInit`
  populates with the measured width: read `el.getBoundingClientRect().width` (or
  `offsetWidth`) of the widget root AT INIT TIME and write it into the readout. This makes A3's
  evidence visible in the DOM: the value was measured while the widget sat inside the temp
  wrapper, so a zero or wildly-wrong readout is a challenge signature you can screenshot.
- The window-level cleanup vector: `sekInit` registers a window `resize` listener that
  re-measures and updates the readout; `sekDestroy` removes it via the registry. (This is the
  documented reason `sekDestroy` exists.)

Do NOT touch `kitchen-sink.yaml`. The widget is static markup driven by no config field — this
keeps the e2e fixture topology untouched (the kitchen-sink YAML participates in the
value-asserting e2e specs; per lesson `regression-net-chain-pair-and-reachability`'s
fixture-topology preflight, a field addition would need a consuming-fixture compatibility sweep
and buys nothing here). If during implementation you conclude a config field is genuinely
unavoidable, STOP, run that preflight (grep every fixture consuming the kitchen-sink section),
and record the addition as a deviation with its rationale — do not add one silently.

## Deliverable 3 — theme rebuild + freshness proof

Theme `app.js` is built by the Sage theme's OWN Vite pipeline, not the plugin's build (the same
discipline as lesson `bundle-rebuild-precondition-for-typescript-regressions`, different build):

1. Record the current built asset name: `ls site/web/app/themes/sage/public/build/assets/`
   (at task creation: `app-l0sNRNKZ.js`).
2. After editing `app.js`: `cd site/web/app/themes/sage && npm run build`.
3. Confirm the `app-*.js` hash MOVED and `public/build/manifest.json` references the new file.
   Record before/after names in your handoff — a browser result against an unmoved hash is
   uninterpretable and the road test must not start before this proof.
4. Blade edits need no build (PHP reads templates at request time). The theme's `public/` tree
   is gitignored — the rebuild produces no git-visible diff, which is expected.

Also run `npm run build:free && npm run build:premium` from the repo root before the road test:
your diff touches no plugin source, so these should be no-op-fresh, but the browser gate
convention on this spec is that both plugin bundles are proven fresh before any browser
evidence is collected.

## Deliverable 4 — the agent-browser road test

agent-browser is the browser-gate for this task (lesson
`live-user-reproductions-belong-to-agent-browser-not-playwright`) — do NOT author any Playwright
spec here; the four existing e2e specs are re-run by the evaluator, and any NEW regression spec
is a separate downstream task outside this spec.

**Pre-flight**: `make up SITE=premium && make isAccessible SITE=premium`. Resolve the CLI
container via `make ps SITE=premium` (expected shape `sek_premium_php_cli`; never guess).
`agent-browser close` before any relaunch; `agent-browser set viewport 1280 900`; screenshots go
to `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-4-1/handoffs/screenshots/` with
`roadtest-NN-description.png` names (absolute paths; never `/tmp/`). If `agent-browser
screenshot <path>` does not honour an arbitrary absolute path in your environment, it writes to
`/run/user/1000/agent-browser/tmp/screenshots/` — copy each capture from there into the task's
screenshots directory immediately, before the rolling buffer ages it out.

**No-save discipline (governs the whole road test)**: every road-test edit — adding the
kitchen-sink section, field edits, deletes, reorders — is a CLIENT-ONLY editor action. The
preview is driven by live editor state (the full-page and fragments POSTs carry the current
values), so nothing requires persisting. NEVER click Save/Update/Publish on the fixture page.
This keeps the page's `_sek_data` byte-untouched, which is what makes leg 10's restoration a
verification rather than a repair. If a save happens accidentally, say so in the handoff and
restore from the pre-test capture.

**Fixture**: discover a section-bearing `post_type=page` by property — `wp post list
--post_type=page --field=ID` then `wp post meta list <id> --keys=_sek_data` via the resolved
container (`main` is a ConfigLoader fallback key, NOT a registered post type; per lesson
`config-enablement` the navigation target must be a registered slug/existing id). The known
candidate from Phase 3 is premium page 5 ("SEK Section Editor Test Page", 4 top-level sections:
Hero, CTA, Feature Layout, Field Showcase — the last has a pre-existing unrelated render issue;
not a regression, do not chase it). Verify it still exists; otherwise discover an alternative.
Record the pre-test state (section order, the values you will edit — read `_sek_data` via the
`docker-db-query` fallbacks) so restoration is verifiable.

**Setup**: log in (`wp-login-flow` + `wordpress.premium.credentials`), open the page in the
editor, confirm the preview iframe loaded — the iframe has NO `src`; verify via the network log
(`POST /sek-preview/{id}/full`) plus a `contentDocument` check (`readyState === 'complete'`,
non-empty body). Add the kitchen-sink section to the page via the editor's "Add a section"
picker — this addition IS the insert-path leg (leg 1 below), so instrument BEFORE adding it.

**Instrumentation — WRAP the real hooks, never replace them.** Unlike Phase 3 (where the hooks
were undefined and the evaluator stubbed them), `app.js` now DEFINES `sekInit`/`sekDestroy`
inside the preview iframe realm (the preview is a byte-faithful page render, so theme JS runs in
it). The client looks the hooks up at fire time, so wrapping works — capture and delegate:

```js
const w = document.querySelector('iframe').contentWindow;
w.__sekLog = [];
const _init = w.sekInit, _destroy = w.sekDestroy;
w.sekInit = (c) => { w.__sekLog.push(['init', c.childElementCount, w.document.contains(c)]); _init(c); };
w.sekDestroy = (c) => { w.__sekLog.push(['destroy', c.childElementCount, w.document.contains(c)]); _destroy(c); };
w.document.addEventListener('sek:init', (e) => w.__sekLog.push(['evt:init', !!e.detail.container]));
w.document.addEventListener('sek:destroy', (e) => w.__sekLog.push(['evt:destroy', !!e.detail.container]));
```

If `w.sekInit` is undefined at instrumentation time, STOP — the theme bundle is stale or not
enqueued into the preview; fix that before any leg runs (Deliverable 3's proof should have
caught it). Re-instrument after any full preview reload (the realm is rebuilt).

**The legs.** Each leg's evidence: the `__sekLog` delta, the relevant DOM state, and a
screenshot. Log excerpts go in the handoff verbatim.

1. **Insert (init fires once)**: add the kitchen-sink section. Expect exactly one `init`
   (attached: true) + one `evt:init`, zero destroys; the widget initialises — readout populated,
   `data-sek-initialized` present on the widget.
2. **A3 — measurement sanity**: compare the readout value against the live width of the widget
   root after settling (`getBoundingClientRect().width` now) and against its parent container's
   content width. Sane = at-init measurement within ~1px of the settled width. A zero or
   grossly-wrong at-init readout with a correct settled width is exactly the A3 challenge
   signature: record it verbatim (both numbers, the DOM context), screenshot it, and do NOT
   engineer around it (no rAF deferral, no lazy re-measure hack) — the challenge routes to the
   phase review per the spec's Review Trigger.
3. **Update (destroy → re-init, listeners survive)**: edit a text field of the kitchen-sink
   section with a REAL value change. Expect `destroy` (attached: true) before `init` (attached:
   true), both events; after the swap, click the widget's next/prev buttons — the fresh
   listeners work. Widget state reset on own-section swap is the ACCEPTED contract, not a
   defect. Also capture one fragments POST via the `sek-preview-payload-capture` snippet:
   response is `{ fragments: ... }` with NO `warnings` key, and the kitchen-sink fragment html
   contains BOTH roots carrying the same id.
4. **A1 — multi-root behaves as a set**: from leg 3's evidence plus DOM inspection — both roots
   present and adjacent after update; then covered again by legs 5–6 (both roots removed
   together, both roots move together preserving intra-section order).
5. **Remove (destroy while attached, cleanup runs)**: delete the kitchen-sink section. Expect
   one `destroy` with attached: true; both roots gone; the window `resize` listener actually
   removed — assert via the registry or a counter (e.g. dispatch `window.resize` in the iframe
   and confirm the readout callback no longer fires / a `__sekLog`-visible marker does not
   appear). Re-add the section afterwards for the remaining legs.
6. **Reorder (zero lifecycle, state survives)**: drag the kitchen-sink section above a sibling
   using the manual mouse sequence from the agent-browser SKILL's dnd-kit subsection (native
   `drag` fails on this surface). Expect `__sekLog` to gain ZERO entries, the fragments POST (if
   any) to carry `{"sections":[]}`, both roots moved together in order, and widget state
   (e.g. current slide) SURVIVING — node identity is preserved on reorder.
7. **A6 — double-invocation tolerance**: first establish the ground truth INSIDE THE IFRAME
   REALM — run `typeof w.jQuery` (the preview is a front-end theme render; whether IT loads
   jQuery is independent of wp-admin's jQuery, which is irrelevant here). Two branches, record
   which one you exercised honestly:
   - **jQuery present in the iframe**: the client fires `post-load` after every mutating batch
     and the theme's rider rescans the document — so leg 3's update already produced the
     double-visit (rider rescan + `sekInit` on the fresh wrapper). Verify the marker prevented
     re-init on that visit; optionally re-trigger explicitly via
     `w.jQuery(w.document.body).trigger('post-load')` for a clean isolated observation.
   - **jQuery absent in the iframe**: the rider is structurally inert on this page (the manual
     trigger above would be a no-op — `w.jQuery` is undefined; do not attempt it). Validate the
     double-invocation contract directly: call `w.sekInit(<the section root's parent or a
     wrapper-equivalent>)` a second time against the already-initialised DOM and confirm the
     marker makes it a no-op. Record that the rider path itself was not exercisable on this
     fixture — an honest Method fact the documentation step carries into the AVL row.
   The pass signature either way: the repeat visit finds the already-initialised widget and the
   marker prevents re-init — listeners not doubled (one click → one slide advance), readout not
   re-written, no duplicate registry entries.
8. **A7 — deliberate unmark + fallback**: temporarily Edit
   `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` removing `{!! $sekAttr !!}`
   from its root (blade is request-time; no build). Trigger a fresh full preview load of a page
   carrying the CTA section (page 5 has one). Expect: the CTA arrives fallback-WRAPPED in the
   legacy `<div data-section-id>` and a console warning in the preview iframe NAMES the template
   and the fix; the section keeps working (edit a CTA field — the fallback-wrapped single-root
   set updates cleanly). Capture the warning text verbatim and a screenshot. Then RESTORE the
   file byte-identical (`git checkout -- site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`),
   re-verify with `git diff` (empty) and the marker count sweep (self-check 1), and confirm a
   fresh preview load shows zero warnings again. A missing warning, a broken fallback render, or
   fidelity damage beyond the offending section = A7 challenged: record, don't improvise a
   redesign.
9. **Sibling-selector CSS fidelity**: inject a runtime-only test rule into BOTH the live page
   and the preview iframe (no file changes — create a `<style>` node via the browser):
   `.section_cta1 + .section_kitchen_sink { margin-top: 50px }` (adjust selectors to the actual
   adjacent pair on the fixture page). Compare `getComputedStyle(...).marginTop` of the second
   section in both contexts — identical values prove the anchor-only DOM difference does not
   break relational CSS. Also curl the live page and confirm zero `data-section-id` occurrences
   (byte-clean live output).
10. **Restore fixture state**: under the no-save discipline nothing was persisted — leave the
    editor WITHOUT saving (discard the client-side state), then re-read the page's `_sek_data`
    via the `docker-db-query` fallback and confirm it is byte-identical to the pre-test
    capture. That comparison IS the restoration proof. Only if a save accidentally occurred do
    you repair: restore the original field values/section set/order from the pre-test capture,
    save once, and re-verify the DB read matches. `git status` must show only your two
    deliverable files.

## Challenge vs defect — the discipline that governs legs 2, 7, 8

- **Implementation defect** (your code is wrong: hooks mis-wired, marker missing, cleanup
  leaking, widget broken in a way correct code would not be): fix it and re-run the leg. These
  are ordinary iteration matter.
- **Assumption challenge** (the implementation is faithful to the contract, and reality still
  contradicts the assumption — e.g. the temp-wrapper measurement is genuinely wrong for this
  layout context): record the challenge with verbatim evidence, both numbers/states, and a
  one-paragraph analysis of the mechanism. Do NOT redesign the init-container mechanics or the
  fallback — the spec reserves that decision for the human at the Phase 4 review ("A3 or A7
  challenged → revisit before Phase 5"). A challenged row with clean evidence and an otherwise
  working implementation is a PASS-eligible outcome of this task (mirror of the A8 Outcome-B
  discipline in lpl-3-2); honesty is load-bearing per lesson
  `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict`'s spirit.

## Boundaries — what this task does NOT do

- **No client/plugin-source edits.** `src/preview/preview.ts`, `src/hooks/usePreview.ts`, and
  everything else under `src/` are frozen review-approved Phase 3 work. If the road test
  exposes what you believe is a CLIENT bug, STOP and surface it as a blocker with evidence
  (lesson `out-of-scope-validation`) — do not absorb a cross-phase fix.
- **No Playwright authoring.** No new specs, no edits to existing specs. The evaluator re-runs
  the four value-asserting specs; a needed spec edit is the evaluator's finding, not your move.
- **No PHP/server edits.** The Phase 2 contract is committed; the A7 unmark is a TEMPORARY
  probe restored byte-identical before handoff, not a change.
- **No `kitchen-sink.yaml` change** (see Deliverable 2's stop-and-preflight escape hatch).
- **No new dependencies; no jQuery import** — feature-detection only.

## Acceptance-gate self-checks

Run before declaring done; include outcomes in the handoff (self-signalling markers;
single-quote patterns carrying braces):

1. Marker inventory intact (A7 restore proof):
   `rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/ | wc -l`
   must print `8`, and `git diff site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`
   must be empty.
2. Reference-implementation identifiers present:
   `rg -n 'sekInit|sekDestroy|sek:init|sekInitialized|post-load' site/web/app/themes/sage/resources/js/app.js`
   — all five surface.
3. No import added: `rg -in 'import .*(jquery|\$)' site/web/app/themes/sage/resources/js/app.js; echo "SWEEP_DONE exit=$?"`
   prints `SWEEP_DONE exit=1` (the `import.meta.glob` asset lines are the only imports).
4. Theme freshness: before/after `app-*.js` filenames recorded, after-name present in
   `public/build/manifest.json`.
5. Surface containment: `git status` shows exactly
   `site/web/app/themes/sage/resources/js/app.js` and
   `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`, plus
   task-bookkeeping artifacts. Any `src/`, PHP, e2e, or YAML entry is a containment failure
   (the theme `public/` build output is gitignored and correctly absent).
6. Fixture restoration: the `docker-db-query` re-read of the fixture page's `_sek_data` matches
   the pre-test capture (or documents exactly the intended residual state, which should be
   none).

## Lessons applied

Three lessons are prescribed; record in your handoff how each shaped the work (enumerate each id
verbatim; if one turned out not to bite, say so and why):

- `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4): agent-browser is
  this task's only browser-gate; you author zero Playwright; the four existing specs are the
  evaluator's sequential re-run.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): applied to the THEME's
  own Vite build — the `app-*.js` hash transition is the load-bearing freshness signal (the
  plugin `main-*`/`preview-*` chunks are expected NOT to move); both plugin builds still run
  before browser evidence per the spec's convention.
- `config-enablement` (weight 1): the fixture is discovered by property against registered
  `page` entries (never `post_type=main`); the kitchen-sink section is ADDED via the editor as
  part of the road test (which doubles as the insert leg) rather than assumed present.

## Process reflection

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` (relative to the task folder,
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-4-1/`) using the format in
`.context/praxis/templates/handoff/process-reflection.md`. Include a `predecessor_reads:` field
naming lpl-3-1 and lpl-3-review. Focus on tool-call friction (dnd-kit drag mechanics, iframe
realm re-instrumentation after reloads, theme-build discovery) — not what you implemented.

## Output format

Return a summary following the generator result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the reference implementation as-built, as a titled subsection
   (query scoping, marker pattern, registry/cleanup shape, event-idiom demo, post-load rider):
   lpl-5-1's theme-author guide documents THIS handoff's description via runtime read. Include
   the theme-build mechanics you verified (command, output path, manifest behaviour) — lpl-5-1
   needs them too.
2. **Road-test evidence** — one titled subsection PER assumption row (`### A1`, `### A3`,
   `### A6`, `### A7`), each closing with an explicit verdict line
   (`Verdict: validated` or `Verdict: CHALLENGED`) and carrying the verbatim log/DOM/console
   evidence; plus the leg-by-leg `__sekLog` excerpts and the restoration confirmations (file
   byte-identical, fixture state reverted). The phase review and the documentation step's AVL
   audit consume these subsections BY TITLE.
3. **Files changed** — each path with a brief description.
4. **Deviations** — any departure from this brief, and why.
5. **Lessons applied** — the three prescribed lessons, each by verbatim id, each with the
   concrete artefact that fired it.

You do not run git commands that modify state (the A7 restore via `git checkout -- <one file>`
is the single sanctioned exception, and it must appear in the handoff with its verification).
You do not write progress entries or update task status. You do not spawn sub-agents.
