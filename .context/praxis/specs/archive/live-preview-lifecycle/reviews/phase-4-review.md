# Phase 4 Review — lpl-4-review: Reference implementation + live validation

## Summary

Phase 4 is a single task, `lpl-4-1`, and it delivers exactly what the phase promised: a faithful,
documentable reference implementation of the SEK live-preview lifecycle contract in the Sage
theme's `app.js`, an interactive measuring widget landed as a **second top-level root** in
`kitchen-sink.blade.php` (the repo's first multi-root section), and a ten-leg agent-browser road
test that is the spec's named reality check for A1 (multi-root sets), A3 (temp-wrapper measurement
sanity), A6 (double-invocation idempotency), and A7 (deliberate-unmark fallback).

The reference `app.js` is a clean, contract-faithful worked example: container-scoped queries, the
verbatim `data-sek-initialized` marker shape, the per-element `WeakMap` cleanup registry, the L3
empty-container tolerance the Phase 3 review made binding, the `sek:init` event-idiom demo that does
not duplicate the init path, and the `typeof jQuery`-guarded document-rescan rider. I read the
shipped file directly against the lpl-3-1 lifecycle contract and the prior-art recommendations and
found no scoping, marker, cleanup, or tolerance defect. I re-ran the entire validation gate
independently — all six checks green — and confirmed the theme bundle is fresh at the recorded hash.
I then ran an **independent agent-browser pass** against premium page 5 and reproduced all four
decisive legs exactly (insert one-init, both-roots-same-id, readout 442; update
destroy→init with fresh listeners; zero-lifecycle reorder with state survival; A6 marker-held
double-invocation), left the editor without saving, and confirmed `_sek_data` is byte-identical
(1889 bytes) with `cta-1.blade.php` restored and the marker sweep at 8.

**The spec Review Trigger did NOT fire.** No CHALLENGED verdict was recorded on A3 or A7 — both are
cleanly `validated` against the actual shipped contract, so there is no A3/A7 resolution for the
human to adjudicate at Decision 1. The A7 handling in particular (testing both the full-page
warn-only and fragment wrap+warn channels) is a faithful read of the shipped `PreviewController`
contract, not an engineered-around challenge — I verified the two-channel distinction in the PHP
source directly.

## Changes Overview

| File | Change | Assessment |
|---|---|---|
| `site/web/app/themes/sage/resources/js/app.js` | +178/−4: `window.sekInit`/`window.sekDestroy`, container-scoped `initWidgets`/`destroyWidgets`, `WeakMap` cleanup registry, `sek:init` event-idiom demo, `typeof jQuery`-guarded `post-load` rider, widget slide/measure behaviour | Clean, contract-faithful reference; the 4 `−` lines are the `import.meta.glob` stub re-emitted byte-identical below the new code |
| `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` | +10: second top-level `<aside class="ks-widget-root"{!! $sekAttr !!}>` root with `.js-sek-widget`, three slides, prev/next buttons, `data-sek-measure` readout | Pure addition after the existing root's `</div>`; original root untouched; leading-space `{!! $sekAttr !!}` convention matches every other marked template |
| `.context/.../spec.md` | AVL rows A1/A3/A6/A7 Pending→Confirmed with method + outcome | Accurate to the road-test evidence |
| `.context/.../progress/`, `tasks/index.yaml`, handoffs, screenshots | Bookkeeping | Consistent |

No `src/`, PHP, e2e, or `kitchen-sink.yaml` change — surface containment is exact. `cta-1.blade.php`
(the leg-8 deliberate-unmark target) is byte-identical at HEAD.

## Validation Results

Run independently from `config/commands.json`; exit codes captured to logfiles, not through a pipe.

| Check | Command | Result | Detail |
|---|---|---|---|
| type-check | `npm run type-check` | PASS (exit 0) | |
| lint | `npm run lint` | PASS (exit 0) | |
| test | `npm run test` | PASS (exit 0) | 131 files, 2073 tests |
| build:free | `npm run build:free` | PASS (exit 0) | |
| build:premium | `npm run build:premium` | PASS (exit 0) | |
| php-test | `make test` (after `make up SITE=free/premium`, `make isAccessible` → HTTP 200) | PASS (exit 0) | 261 tests, 1369 assertions; two pre-existing WP-core `strpos()/str_replace()` null-deprecation notices, no PHP touched by the diff, not a finding |
| theme freshness | `stat` `app-2Ga9wrsb.js` vs `app.js` + `manifest.json` | PASS | Bundle (built 09:53:58) newer than source (09:53:34); `manifest.json` `resources/js/app.js` → `assets/app-2Ga9wrsb.js`, matching both handoffs' recorded post-task hash. Tree unchanged since the road test |

Green gate throughout (`test-failures-never-out-of-scope` satisfied).

## What's Good

- **The reference `app.js` reads like the guide it will become.** Comments state contract facts (why
  the container is the scope, why the registry is per-element, why the rider is double-invocation
  safe) rather than narrating code. This is exactly the altitude lpl-5-1 needs to lift verbatim.
- **L3 empty-container tolerance is present and explicit** — `if (widgets.length === 0) return;`
  opens both `initWidgets` and `destroyWidgets`. The Phase 3 review created this obligation; it is
  honoured with a comment naming the text-only-fragment case.
- **Honest challenge-vs-defect discipline under pressure.** The A7 leg discovered the brief's
  full-page-wrap assumption didn't match the shipped warn-only-by-design full-page path, and instead
  of forcing a wrap the code was never meant to produce, the generator tested both channels and
  recorded both. That is the A8/Outcome-B honesty contract applied correctly.
- **The multi-root decision earned its cost.** Landing the widget as a second root made kitchen-sink
  the first in-repo multi-root section, giving A1 real evidence across all four mutation paths — at
  zero e2e-fixture risk because `kitchen-sink.yaml` was left untouched (static markup, no consuming
  field).
- **Evidence is layered and independently corroborated** — generator's ten legs, evaluator's
  independent spot-verification with its own instrumentation, and (this review) a third independent
  agent-browser pass, all concurring on the same numbers (readout `442`, log shapes, zero-lifecycle
  reorder).

---

# Section 1 — Code Findings

No Critical, High, or Medium findings. The reference implementation is a faithful worked example of
the lpl-3-1 lifecycle contract and the prior-art recommendations; every structural obligation the
prompt's focus area 1 enumerates is met (container-scoped query with the rider as the only
legitimate document-scoped path; L3 tolerance; marker checked-before-init and no-op destroy on
never-initialised elements; exact per-element `WeakMap` teardown that removes the window-level
resize vector; event demo that does not duplicate init; `typeof jQuery` guard; no jQuery import;
`import.meta.glob` asset lines survive).

Two Low items are recorded not as defects but as **documentation obligations that carry into
lpl-5-1's theme-author guide** (per the prompt: anything about the reference idioms gets documented
verbatim if deferred).

### L1 — Post-load rider sub-path was never exercised end-to-end (jQuery absent on the fixture)

`site/web/app/themes/sage/resources/js/app.js:170` — the `typeof jQuery !== 'undefined'` guard is
correct and present, but jQuery is not enqueued on this fixture's front-end render (`typeof
w.jQuery === 'undefined'` — I reconfirmed this independently in the iframe realm). So the specific
double-invocation combination A6 names (post-load rescan *and* `sekInit` on the same fresh DOM) was
never observed firing live; A6 was proven instead via a direct redundant `sekInit` call (marker
held, one click → one slide advance). This is honestly disclosed in the handoff, the session, and
the AVL note — **not a defect and not grounds for any change**. The obligation is on lpl-5-1: the
guide must present the `post-load` rider as a defensive path for jQuery-present themes and state that
the marker (not the rider firing) is what was empirically validated, so the guide does not
over-claim live rider coverage.

### L2 — Only one cleanup vector (window resize) is demonstrated

`site/web/app/themes/sage/resources/js/app.js:103-108` — the registry demonstrates teardown for a
single representative vector (a `window` resize listener). The docstring correctly names the broader
class ("window/document listeners, timers, observers"), but only resize is shown. Adequate for a
reference, but lpl-5-1 should make explicit that timers/observers/document-listeners follow the same
`widgetCleanup.set(el, () => …)` / `destroyWidgets` lookup pattern, so theme authors generalise
rather than copy only the resize case.

---

# Section 2 — Lesson Recommendations

### Prescribed vs Applied Analysis

The task's prescribed lesson array was
`[live-user-reproductions-belong-to-agent-browser-not-playwright,
bundle-rebuild-precondition-for-typescript-regressions, config-enablement]`. All three were applied,
and the evidence supports each:

| Lesson (weight) | Prescribed | Session reports | Evidence shows |
|---|---|---|---|
| `live-user-reproductions-belong-to-agent-browser-not-playwright` (4) | agent-browser is the browser-gate; no Playwright authored in-task | Ten-leg road test via agent-browser; four e2e specs are pre-existing committed specs re-run separately | **Confirmed.** No NEW Playwright spec exists in the diff (`git diff` touches only `app.js` + blade + bookkeeping). The structural-violation trip-wire (a Playwright spec authored inside this task) did not fire. |
| `bundle-rebuild-precondition-for-typescript-regressions` (5) | compiled bundle, not source, executes in the browser; confirm via hash transition | Sage Vite build `app-l0sNRNKZ.js` → `app-2Ga9wrsb.js`, manifest agreement before browser evidence | **Confirmed.** I independently re-`stat`'d the built asset (newer than source) and matched the manifest `file` key to the recorded post-task hash. Without this, every browser observation would be suspect. |
| `config-enablement` (1) | discover fixture by runtime handle, not a config-registry key | Fixture found via `wp post list --post_type=page` → `wp post meta list --keys=_sek_data`; section added live via the picker | **Confirmed.** Reproduced independently (page 5, `_sek_data` present). |

### Suggested Actions

1. **Summary-broaden `bundle-rebuild-precondition-for-typescript-regressions` (weight unchanged at
   5).** The lesson summary is written entirely around the *plugin's* Vite pipeline
   (`dist/assets/main-*.js`, admin-island chunks). lpl-4-1 is the first task to apply the same
   precondition to the **Sage theme's separate Vite pipeline** (`public/build/assets/app-*.js` via
   `manifest.json`). The principle transfers cleanly, but a one-clause summary addition ("the same
   precondition applies to the Sage theme's own `app-*.js` bundle; confirm on
   `public/build/manifest.json`'s `resources/js/app.js` file-key hash") would spare the next
   theme-side task from re-deriving that the theme bundle, not the plugin bundle, is the load-bearing
   freshness signal. Evidence: lpl-4-1, `app-l0sNRNKZ.js` → `app-2Ga9wrsb.js` transition.

2. **No new lesson recommended for the two agent-browser SKILL frictions** (WYSIWYG-iframe selector
   ambiguity; expanded-accordion grips off-screen for dnd-kit). Both process reflections surface
   these, and both are more naturally SKILL-doc additions than durable cross-task lessons — and they
   already have a home: lpl-5-1 is scoped to touch the theme guide/SKILL. Routed to Section 3 as
   catalogue/SKILL observations rather than the lessons corpus. (See Pattern Observations.)

No weight adjustments, deprecations, or merges recommended.

---

# Section 3 — Template Catalogue Recommendations

### Task Design Assessment

The manifest composed `generator/general.md` (adapted for vanilla theme JS + one Blade edit,
net-new reference code — no refactor, no React) with the road test framed as the deliverable's other
half. The fit was good: `general.md` carried the implementation half cleanly, and the deliberate
decision **not** to compose the full `three-outcome-categorisation-context.md` machinery — using
instead a lightweight per-row `Verdict:` convention in titled `### A{n}` handoff subsections — was
the right call. The four assumptions here are independent binary verdicts
(validated/CHALLENGED per AVL row), not one mutually-exclusive A/B/C outcome, so the full
three-outcome shape would have been over-machinery. The lightweight convention held up under load:
the documentation step reports the per-row audit was "mechanical and low-friction," and this review
found the four titled subsections directly auditable against independent observation. The
road-test half did stretch `general.md` (it is a reality-test, not standard generation), but the
strain was absorbed by pre-pinned road-test mechanics in the prompt rather than by template drift.

The generator genuinely runtime-read its predecessors: `process-reflection-generator.md`'s
`predecessor_reads` lists lpl-3-1 `generator-result-1` (the "Shipped lifecycle semantics"
contract source), `generator-result-2` (the iter-2 dirty-tracking delta), `evaluator-result-2`, and
the Phase 3 review (L3 obligation) — all four load-bearing and correctly cited.

### Manifest Summary

| Step | Template | Provenance / customisation |
|---|---|---|
| base | `templates/base/standard-pipeline.yaml` | standard four-step pipeline |
| generator | `templates/generator/general.md` | adapted: vanilla theme JS + one Blade edit; road test as deliverable's other half; challenge-vs-defect discipline mirroring lpl-3-2's A8/Outcome-B honesty rules |
| evaluator | `templates/evaluator/prompt.md` | full-suite + browser with the Playwright-Dispatch Variant; A7 audited as evidence-only (evaluator never unmarks); challenge-nuance verdict row |
| documentation | `templates/documentation/deviation.md` | mechanical per-row AVL rules; challenges are AVL evidence, not deviations |

### Pattern Observations

- **The titled-subsection + `Verdict:` handoff convention is reusable.** Both the documentation and
  review steps consumed the `### A1`/`### A3`/`### A6`/`### A7` + `**Verdict:**` structure by title,
  with zero ambiguity mapping legs to verdicts. The documentation reflection explicitly recommends
  this become a canonical requirement for any generator step touching assumption validation.
- **agent-browser SKILL gaps rediscovered, not documented.** Two frictions cost real cycles: (a)
  `document.querySelector('iframe')` becomes ambiguous the moment a WYSIWYG field mounts a TinyMCE
  iframe (the `!f.id.startsWith('wysiwyg')` exclusion is the fix — I hit and confirmed the same
  hazard); (b) an expanded field-heavy accordion pushes sibling dnd-kit grips off the viewport, so
  the dragged section must be collapsed first. Both belong in the SKILL, not each task's rediscovery.

### Specific Recommendations

1. **Add a lightweight "assumption-validation road-test" convention to the generator catalogue.**
   Path: `templates/generator/general.md` (or a thin addendum template). Proposed change: codify the
   per-assumption `### A{n}` titled subsection + explicit `**Verdict:** validated | CHALLENGED` line
   as the required handoff shape whenever a generator step carries AVL rows, including the
   challenge-is-pass-eligible framing. Evidence: lpl-4-1 — the convention made both the documentation
   AVL audit and this phase review mechanical; the task-creation-result argued the full three-outcome
   template was correctly *not* composed for independent binary verdicts. Priority: medium.

2. **Fold the two agent-browser SKILL frictions into `.claude/skills/agent-browser/SKILL.md`.**
   Proposed change: (a) in the iframe/instrumentation guidance, name the WYSIWYG-iframe exclusion
   selector; (b) in the dnd-kit subsection, note that an expanded accordion item pushes sibling grips
   off-screen and to collapse the dragged item first. Evidence: lpl-4-1 generator + evaluator process
   reflections (independently hit by this review). Priority: low — lpl-5-1 is already scoped near the
   theme guide/SKILL and can absorb these.

---

## Phase 4-Specific Analyses

### Focus 3 — Independent road-test reality check (agent-browser)

I ran a third, independent agent-browser pass (viewport 1280×900, premium site, `wp-login-flow`,
page 5 discovered by property, wrap-and-delegate instrumentation on the non-wysiwyg preview iframe,
`sek:init`/`sek:destroy` document listeners). Preview iframe confirmed src-less, `readyState`
complete, 13 body children, `typeof w.sekInit === 'function'` — the preview realm executes the theme
hooks (this is also the Focus 7 proof: the wrap found real functions, so the bundle is genuinely
live). I added the kitchen-sink section CLIENT-ONLY and left without saving. Screenshots:
`tasks/lpl-4-review/handoffs/screenshots/review-01-insert.png`, `review-02-reorder-a6.png`.

| Acceptance criterion | Independent observation | Disposition |
|---|---|---|
| Add logs exactly one `init`, no destroy | `__sekLog: [['init',2,true],['evt:init',true]]` | MET |
| Both roots render, same id, widget initialises | `DIV.section_kitchen_sink` + `ASIDE.ks-widget-root`, same id `84826b8e…`, marker `1`, readout `442` | MET |
| Real-value edit → destroy-attached → init-attached, listeners work after swap | tail `destroy(2,true)→evt:destroy→init(2,true)→evt:init`; post-swap `.ks-widget-next` click advanced slide 1→2 | MET |
| A3 readout sane vs settled width | readout `442`, `.ks-widget-root` `442`, `.js-sek-widget` `442`, parent `442` — zero drift | MET |
| dnd-kit reorder → ZERO log entries, both roots move together, state survives | `newLogEntries: 0`; both roots adjacent (idx 1,2), same id; slide-3 state survived | MET |
| A6 double-invocation tolerance | jQuery `undefined`; redundant `sekInit`: marker `1`→`1`; one click = one advance (slide 3→1 wrap, not two) | MET |
| Leave without saving | Navigated to dashboard; no Save/Update/Publish clicked | MET |

Every criterion MET; every number matches the generator's and evaluator's recorded evidence exactly.
I did not unmark any template (A7 is audited via evidence, Focus 4).

### Focus 4 — A1/A3/A6/A7 evidence audit + Review-Trigger disposition

| Row | Handoff verdict | Evidence quality | Review concurrence |
|---|---|---|---|
| A1 | validated | High — both-roots-same-id on insert, both survive update in-fragment, both gone on remove, both move together on reorder preserving DIV-before-ASIDE order | Concur — independently reproduced insert/update/reorder (same-id, adjacency, order) |
| A3 | validated | High — four-way `442` comparison (at-init readout, settled root, widget, parent), block-flow rationale | Concur — reproduced all four at `442`, zero drift |
| A6 | validated | High for the marker mechanism (redundant `sekInit`, marker held, one-click-one-advance); explicit honest note that the jQuery post-load rider sub-path was inert (jQuery absent) | Concur — reproduced marker-held + one-advance; independently confirmed `typeof jQuery === 'undefined'` (see L1) |
| A7 | validated | High — verbatim full-page console.warn naming `cta-1` + `{!! $sekAttr !!}` fix; fragment `<div data-section-id=…>` wrap + verbatim `[SEK Preview]` warning; restoration proof | Concur — verified the two-channel distinction in `PreviewController.php` (fragment path wraps+warns L411-421; full-page warn-only by design, L482 comment) |

**Review Trigger disposition: DID NOT FIRE.** No CHALLENGED verdict on A3 or A7. Both are clean
`validated` dispositions against the actual shipped contract. There is no A3/A7 resolution to place
before the human at Decision 1. The A7 two-channel handling is a faithful contract read, **not** an
engineered-around challenge (no deferral hack, no re-measure workaround, no convenient pass) — I
confirmed the warn-only/wrap-and-warn split is genuine shipped behaviour in the PHP source, so the
generator's Deviation #2 corrected a brief inaccuracy rather than dodging a failure.

### Focus 5 — Restore-discipline verification

Independently confirmed: `git diff site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`
is empty at HEAD; the marker-count sweep prints **8**
(`kitchen-sink-premium`, `kitchen-sink-free`, `header-5`, `content-22`, `mass-migration-test`,
`cta-1`, `kitchen-sink`, `feature-layout-3` — note `-Fl` counts files, so kitchen-sink's now-two
`{!! $sekAttr !!}` occurrences still count once); my independent preview pass showed zero fallback
warnings live; and the fixture page's `_sek_data` re-read (via the resolved `php-cli` container's
native `wp post meta get`, avoiding the `wp db query` TLS failure) is **1889 bytes**, matching the
recorded pre-test capture. `git diff --stat site/web/app/themes/` is clean beyond the two committed
files. No dirty fixture, no unrestored template.

### Focus 6 — E2E dispatch-evidence audit

The evaluator dispatched all four value-asserting specs sequentially, one at a time, each with its
own project, wall-clock recorded, all passing **unedited**: `free/kitchen-sink.spec.ts`
(spot-check-free, 25.78s), `premium/kitchen-sink.spec.ts` (spot-check-premium, 27.40s),
`premium/mass-migration-admin.spec.ts` (spot-check-premium, 40.90s),
`premium/spot-check-live-preview-fragment-update.spec.ts` (spot-check-premium, 9.68s). Project names
match `playwright.config.ts` (`spot-check-free`, `spot-check-premium`; `setup-*` are the deps). The
changed-value substring sweep was run with the explicit empty-input reasoning recorded (both hunks
are pure additions / byte-identical re-emits). Post-run cleanup verified (mu-plugins clean, theme
diff-stat identical to pre-test). All four specs render their own committed **single-root** e2e
fixture sections — leakage detection against the final contract, **not** a load test of the two-root
theme fragment. Both handoffs and the session explicitly disclaim any "Playwright exercised the
multi-root shape" claim — no mischaracterisation. The four-unedited-pass fact keeps A9 Confirmed
(no spec required editing → no Refined disposition owed). Evidence is complete, not thin; I did not
re-dispatch (tree unchanged since the recorded run; freshness reconfirmed).

### Focus 7 — Theme-build freshness evidence

Both handoffs carry the `app-l0sNRNKZ.js` → `app-2Ga9wrsb.js` transition and `manifest.json`
agreement; the generator additionally proved the preview iframe executes the theme hooks (the
wrap-instrumentation found real functions). I independently confirmed all three: `stat` shows the
built asset newer than source, `manifest.json` points at `app-2Ga9wrsb.js`, and my own instrumentation
found `typeof w.sekInit === 'function'` in the live preview realm. Freshness is real, not asserted.

---

## Recommendation: APPROVE

The reference implementation is a faithful, documentable worked example of the lpl-3-1 lifecycle
contract: container-scoped queries, the verbatim idempotency marker, the exact per-element cleanup
registry, the binding L3 empty-container tolerance, the non-duplicating event demo, and the guarded
post-load rider are all correct. The road-test evidence is complete and independently corroborated
three ways (generator, evaluator, this review), the full validation gate is green, the theme bundle
is fresh, and restore discipline is clean (fixture byte-identical, `cta-1` restored, marker sweep 8).
The three prescribed lessons were applied faithfully. There are no Critical, High, or Medium
findings; the two Low items are forward-looking documentation obligations for lpl-5-1, not defects.

The spec Review Trigger did **not** fire — A3 and A7 are clean `validated` dispositions, so there is
no A3/A7 decision to route to the human at Decision 1, and APPROVE is unconditional here rather than
approve-with-a-pending-decision. Phase 5 (lpl-5-1's theme-author guide) may proceed to document this
worked example, folding in the L1/L2 guide obligations and the Section 3 SKILL/convention
recommendations.

lpl-4-1 remains `passed`.
