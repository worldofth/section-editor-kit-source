# Full-Spec Review: live-preview-lifecycle

## Executive Summary

`live-preview-lifecycle` delivered its three-part promise coherently and honestly: free-tier live
preview via a compile-time flag flip, the inverted anchor contract that makes preview DOM
byte-faithful to live DOM (no wrapper divs, templates self-mark via `{!! $sekAttr !!}`), and a
public theme-JavaScript lifecycle (`sekInit`/`sekDestroy` + CustomEvents + jQuery `post-load`
rider) so interactive elements survive fragment swaps. All five phases closed with clean phase-review
APPROVEs, the two Deferred Follow-ups and all three Closure-Disposition arcs are durably and
accurately recorded in spec.md, the nine-row AVL is terminal across every row, and the full gate set
is green at HEAD (type-check, lint, Vitest 2073/2073, both builds, PHPUnit 261/261, config lint, four
sequential Playwright specs, both mermaid parses). No new code findings surfaced. Recommendation:
**APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `build-profiles/free.yaml` | `live-preview: true` | PASS |
| `src/integrations/yoast/index.ts` | 500ms debounce when flag true | PASS |
| `site/…/includes/SectionRenderer.php` | `isPreviewContext()` predicate | PASS |
| `site/…/includes/SectionRenderService.php` | `$sekAttr` threading, `callView()` seam | PASS |
| `site/…/includes/PreviewController.php` | wrapper removal, per-id detection+fallback, warnings channel | PASS |
| `site/…/partials/sek-section.blade.php` | `$sekAttr` gate + `''` global-child recursion | PASS |
| 8 section/fixture blades | migrated to `{!! $sekAttr !!}`; kitchen-sink double-emission fixed | PASS |
| `src/preview/preview.ts` | set-based mutations + lifecycle batches | PASS |
| `src/hooks/usePreview.ts` | id-keyed dirty tracking (iter-2 amendment) | PASS |
| `src/components/fields/GlobalSectionField.tsx` | dead Refresh affordance removed (M2) | PASS |
| `site/…/themes/sage/resources/js/app.js` | reference `sekInit`/`sekDestroy` + measuring widget | PASS |
| PHPUnit suites (`SectionRenderer/Service/PreviewController`) | threading, truth table, detection, envelope-removal | PASS |
| Vitest (`preview.test.ts`, `usePreview.test.ts`, `MassMigrationPreviewDialog`, `GlobalSectionField`) | set-based + lifecycle-order coverage | PASS |
| `docs/live-preview-theme-guide.md`, `README.md` | theme-author guide + README section | PASS |
| `diagrams/preview/{live-update-cycle,initial-load-sequence}.md` | refreshed, both parse clean | PASS |
| `a8-global-wrapper-findings.md`, `spec.md` (Deferred Follow-ups + Closure Disposition) | durable records | PASS |

## What's Good

- **The two-engine parity promise held to the end.** The fragment path (`renderFragments` →
  `SectionRenderService::renderSection`) and the Blade-partial path both emit the section template's
  raw root markup with the anchor attribute threaded in — never a plugin wrapper. At HEAD a live page
  curls byte-clean (zero `data-section-id`, zero preview scripts), and the recursion threads
  `$sekAttr = ''` into resolved global children at both callsites (`sek-section.blade.php:19`,
  `SectionRenderService::renderSectionInstance:179`).
- **Fidelity by construction.** The only preview↔live delta is the attribute itself plus injected
  scripts, exactly as the Architecture Overview promised. `isPreviewContext()` is a pure static
  predicate over `$overrides`, so the Blade partial can gate on it without extra plumbing.
- **A disciplined client rewrite.** `preview.ts`'s four-phase batch (destroys → inserts → inits →
  reorder), tracked-id-only removal, direct-child scoping (`:scope > [data-section-id]`), and
  reorder-without-re-init are internally consistent and match the guide and diagrams verbatim.
- **Honest diagnostics over convenient closure.** lpl-3-2 recorded Outcome B for the global-wrapper
  fragment path rather than papering it over, separated the unrelated editor-unmount crash from the
  A8 verdict to avoid misattributing causation, and both landed in spec.md's Deferred Follow-ups.
- **Documentation matches shipped code.** The theme-author guide's load-bearing claims
  (`sekInit`/`sekDestroy` signatures, batch ordering, idempotency marker, container-is-temp-wrapper,
  the L1 rider framing, the two-channel fallback) all verify against `app.js` and `preview.ts` at
  HEAD; the L1 diagram splice-vs-enqueue correction is in place.

---

## Section 1: Code Findings

No Critical, High, Medium, or Low code findings surfaced in this closure review. The runtime surfaces
were read in full (`preview.ts`, `usePreview.ts`, `PreviewController.php`, `SectionRenderService.php`,
`SectionRenderer.php`, `sek-section.blade.php`, `app.js`); the eight migrated blades, the PHPUnit and
Vitest suites, the guide, the README section, and both diagrams were sampled by risk. Every phase was
individually phase-reviewed (all five APPROVE) and every review-fix obligation was discharged before
this gate. The two recorded defects on the global-wrapper path are honestly dispositioned Deferred
Follow-ups, not new findings (see Phase 999-Specific Analyses item 1) and are explicitly out of scope
per this task's standing exclusion.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

None.

### End-to-End Data Flow Analysis

The primary flow — editor edit → `usePreview` dirty diff → `sek:update` postMessage → `preview.ts`
fetch → `renderFragments` → fragment set-mutation + lifecycle — is consistent end to end. Every
produced datum is consumed and every consumed datum is produced:

- `$sekAttr` (Phase 2 producer) is consumed by all eight migrated templates (Phase 2) and threaded
  through the recursion to global children as `''`; the fragments path builds the marker and the
  detection needle from the **same** `esc_attr($id)` expression (`PreviewController.php:403-405`), so
  a spurious fallback can never fire on an escaped id.
- The `{ fragments, warnings? }` payload shape (Phase 2 producer) is consumed exactly by `preview.ts`
  (Phase 3): `FragmentsResponse` interface, `warnings ?? []` iteration, `Object.keys(data.fragments)`
  partition into update/insert.
- `allSectionIds` (usePreview producer) drives topology in `preview.ts` — removal candidates,
  insertion anchors, reorder order — and the tracked-id Set is seeded from the container's direct
  children at init then grown, never shrunk. Removal only ever targets tracked ids (the A5 removal
  hazard is structurally impossible).
- The lifecycle container (`preview.ts` producer) is consumed by the theme's `sekInit`/`sekDestroy`
  and by the `sek:init`/`sek:destroy` CustomEvent listeners (Phase 4 reference), always the temp
  wrapper. No break or dead end observed.

### Cross-Phase Consistency

Naming, shapes, and conventions are stable across phases. The `data-section-id` anchor, the
`[data-sek-sections]` container attribute, the `sek:*` message/event prefixes, and the
`sek-preview-error` cross-layer contract are used identically in PHP, TS, Blade, the reference
`app.js`, the guide, and both diagrams. The one intentional cross-phase evolution — Phase 3's switch
from index-based to id-keyed content-equality dirty tracking — was correctly propagated: it neutered
`GlobalSectionField`'s Refresh affordance, that follow-on was caught at lpl-3-review (M2), and the
dead control + stale comment were removed. No drift where a later phase silently diverges from an
earlier convention.

### Completeness Check

Every planned capability shipped; no capability was silently dropped. FR1–FR8 are all satisfiable
against the tree (see Phase 999 item 7 for the criterion-by-criterion walk). The named unplanned
additions are the two research-surfaced defect fixes promised in the spec (kitchen-sink
double-emission fix; A5 global-child removal hazard) plus the iter-2 `usePreview` id-keyed
dirty-tracking amendment (human-approved, budget-counted). The `{!! $sekAttr !!}` marker appears in
exactly the 8 files the spec enumerates (6 Sage blocks + 2 e2e fixtures); no template that should
carry it is missing it. `renderEnvelope`/`include_envelope` and their test references are entirely
gone (sweep clean across plugin and `src/`).

### Component Boundary Analysis

The server↔client boundary is clean: `renderFragments` owns detection/fallback/warnings; `preview.ts`
consumes them and owns DOM mutation + lifecycle; the theme owns idempotent init/teardown. No
overlapping responsibility (the plugin never re-implements theme init; the theme never parses
fragments). No gap (the container attribute, marker, and hooks together cover the full contract). No
stale reference (the popup path correctly still emits anchors via `isPreviewContext()` truth with no
reload script; REST `render-content` correctly stays id-free with `$sekAttr = ''`). The
recursive-descent named exception was respected — no task deepened fragment addressing below top-level
sections, and the spec's Review Trigger for any future deepening is durably recorded in the
Architecture Overview's "Recursive descent contract note".

### Previous Review Integration

All five phase reviews recommended APPROVE. Their carry-forward obligations were all discharged before
closure: Phase 2's stale `include_envelope` comment (pulled in-scope, verified zero hits at HEAD);
Phase 3's M1 (crash → Deferred Follow-up), M2 (dead Refresh removed), L1/L2/L3 (documented/toleranced
in code and guide); Phase 4's L1/L2 (→ the guide's rider and teardown-registry sections); Phase 5's L1
(diagram splice-vs-enqueue correction, verified in `initial-load-sequence.md`). Nothing was marked
"address later" and left unaddressed. The dual-write retroactive sweep is reported in Phase 999 item 3
(result: all five canonical `reviews/phase-{N}-review.md` present — OK).

### Spec Fidelity

Implementation matches specification with no silent drift. The single budget-counted deviation
(lpl-3-1 iter-2 id-keyed dirty-tracking in `usePreview.ts`) is recorded as an intentional,
human-approved surface amendment. lpl-3-2's three deviation entries are the three-outcome framework's
pre-approved, budget-exempt recording contract. The A8 assumption was honestly Refined to Outcome B
rather than forced to "Confirmed", and the Review Trigger correctly did not fire (Outcome B, not C).
Every AVL row reads a terminal state grounded in its validating phase (Phase 999 item 6).

### Process Observations

#### Systemic Friction Points

Aggregated from 36 `process-reflection-*.md` files, tool-friction was low across the arc. The one
recurring shape worth naming: **generator runtime-context reads of large un-editable client files**
(e.g. lpl-3-1 reading `sectionsDataLayer.ts` and adjacent modules it could not edit) and the
**mermaid-parse gap** — lpl-5-1 iteration 1 failed the Phase-0 mermaid gate on four punctuation
defects (HTML-entity-escaped angle brackets, literal semicolons in Note text) that no prose read or
markdown linter catches. This was already codified into a standing self-check (a template-catalogue
change from lpl-5-review) and is not a residual gap.

#### Phase-over-Phase Improvement

Reflections improve across the arc: the bundle-freshness island-chunk discriminator learned in Phase
1/3 was pre-applied in later phases; the sequential-Playwright discipline was applied without
re-discovery from Phase 2 onward; the mermaid gap was converted from a per-task evaluator catch into a
standing self-check at Phase 5. No friction persisted unaddressed across phases.

#### Step-Specific Patterns

Generator reflections centred on runtime-read breadth (large read set, small edit set); evaluator
reflections centred on gate mechanics (bundle-chunk targeting, sequential dispatch). These are
step-appropriate, not symptoms of prompt defects.

#### Prompt Improvement Recommendations

No new cross-phase prompt change is warranted — the two candidate signals (mermaid self-check;
sequential Playwright) already became template/lesson changes within the spec. See Section 3 for the
one standing-note recommendation.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

The spec prescribed and applied its lessons faithfully. `config-enablement` (lpl-1-1, lpl-4-1) drove
the free-flag flip and its resolvable-coordinate refinement; code confirms the flag and the Yoast
rider. `refactors-replace` (Phases 2/3) — old outerHTML/wrapper models are gone, not kept alongside;
confirmed by the clean `renderEnvelope`/`include_envelope` sweep and the set-based `preview.ts`.
`cross-source-schema-parity` (lpl-2-1) — the two engines emit identical root markup; confirmed at
HEAD. `section-callsites-must-mirror-reconciliations-recursive-descent` — the descent is
discriminator-driven with no hardcoded paths (`SectionRenderService::descendFields`,
`PreviewController::collectTopLevelSectionIds`); confirmed. `three-outcome-diagnostic-framework`
(lpl-3-2) applied verbatim with the dual-recording contract. `handoff-runtime-read`,
`live-user-reproductions-belong-to-agent-browser-not-playwright`,
`playwright-concurrent-dispatch-shared-docker-race`, and `test-failures-never-out-of-scope` were all
observed. No lesson was prescribed and contradicted by the code.

### Suggested Actions

- **No new lessons recommended.** The two lessons this spec authored
  (`protected-seam-for-untestable-global-helper` w2; `content-equality-dirty-tracking-neuters-force-refresh`
  w2) already capture its net-new transferable patterns, and the `three-outcome-diagnostic-framework`
  weight-5 promotion and the `bundle-rebuild-precondition-for-typescript-regressions` summary-broaden
  (to cover the Sage `app-*.js` bundle) already landed via the phase reviews.
- **No weight adjustments recommended.** Both spec-authored lessons are correctly marked
  "Emerging"/repo-specific at weight 2; promote only on a second independent instance. The weight-5
  promotion of `three-outcome-diagnostic-framework` is well-supported by this spec's clean fourth
  application (lpl-3-2) and needs no further change.
- **No summary rewrites, deprecations, or merges recommended.** The two spec-authored lessons cover
  distinct ground (PHP test-seam vs React dirty-tracking) with no overlap.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis

Across the seven implementation tasks, the generator produced what each task-creation-result intended
with no template-driven deviation. Prompt effectiveness was high: lpl-1-1's config-file-edit + targeted
Vitest-mock guidance produced exactly the flag flip + Yoast rider test; lpl-2-1/lpl-2-2's refactor
prompts drove the wrapper-removal-and-replace cleanly (old approach removed, not kept); lpl-3-1's
refactor prompt with pre-pinned tracked-id/direct-child/element-only decisions produced the set-based
rewrite, and the sole struggle (reorder-lifecycle misfire) was correctly root-caused to upstream
`usePreview` index-based dirty tracking and remediated via a human-approved surface amendment — a
prompt-scoping success, not a prompt defect; lpl-3-2's audit prompt with the three-outcome framing
produced a disciplined Outcome-B diagnostic that also surfaced (and correctly quarantined) the
editor-unmount crash; lpl-4-1's general prompt produced the road-tested reference; lpl-5-1's
documentation prompt produced a TRUTHFUL guide (its one iteration-1 miss was the mermaid gap, now a
standing self-check). Validations arrays were accurate — the full-gate-set choice for lpl-1-1 (flag
un-tree-shakes editor code) and the preview-chunk bundle-freshness discriminator for lpl-3-1 both
prevented false-passes.

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution**: consistently high from Phase 1; the "self-contained prompt with
  annotated runtime-read list + risk-based sampling" convention was applied uniformly, so there was no
  low-to-high ramp to observe — it started high.
- **Task-creation handoff usefulness**: earlier handoffs materially informed later ones (Phase 2's
  fragment-payload ground truth was baked into lpl-3-1's prompt; Phase 3's crash disposition informed
  Phase 5's guide-limitation wording).
- **create-next-tasks review loop effectiveness**: the loop caught real gaps (the dual-write sweep
  command was fully qualified to the spec path at iteration 2, heading off a false-positive MISSING
  report for every phase; the documentation session-number hedge was tightened) — see the task-creation
  handoff.
- **Systemic patterns**: none suggesting a catalogue defect — no template was misselected, no
  validation was consistently incomplete.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| lpl-1-1 | 1 | standard-pipeline.yaml | 4 (config-file-edit + Vitest-mock guidance; full gate set) | none structural |
| lpl-2-1 | 2 | standard-pipeline.yaml | refactor.md removal discipline + protected-seam | none structural |
| lpl-2-2 | 2 | standard-pipeline.yaml | refactor.md + e2e fixture migration | none structural |
| lpl-3-1 | 3 | standard-pipeline.yaml | 7 (refactor.md; pre-pinned client decisions; preview-chunk gate; deviation-variant docs) | none structural |
| lpl-3-2 | 3 | standard-pipeline.yaml | audit.md + three-outcome framework | none structural |
| lpl-4-1 | 4 | standard-pipeline.yaml | general.md + agent-browser road-test procedure | none structural |
| lpl-5-1 | 5 | standard-pipeline.yaml | general.md + documentation + mermaid gate | none structural |

(Review tasks lpl-{1..5}-review used the review/phase-review pipeline; lpl-review-full/lpl-final use
the review and general pipelines respectively.)

### Cross-Phase Template Usage

**Template: `templates/generator/refactor.md`** (used in lpl-2-1, lpl-2-2, lpl-3-1 across Phases 2–3)
- lpl-2-1/lpl-2-2 — followed structure; removal-discipline clause applied to wrapper emission.
- lpl-3-1 — followed structure; removal-discipline applied to the outerHTML model, `react-component.md`
  deliberately NOT combined (no JSX/hooks in `preview.ts`).
- Evolution assessment: well-evolved — the "remove old approach wholesale, don't keep alongside"
  discipline was applied identically across all three; no drift.

**Template: `templates/review/phase-review.md`** (all five phase reviews)
- Applied consistently; the format-drift risk flagged in project memory was avoided (each review
  verified against the canonical template, all APPROVE).

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Self-contained prompt: annotated runtime-read list + risk-based sampling (empty context arrays) | 7 | all impl tasks | already the de-facto convention; keep as customisation (spec-shaped, not universal) |
| Preview/island bundle-freshness chunk discriminator | 2 | lpl-1-1, lpl-3-1 | already captured by `bundle-rebuild-precondition-for-typescript-regressions`; no template change |
| Sequential Playwright with per-run `--output` dir | 3 | lpl-2-2, lpl-3-1, lpl-4-1 | already codified in the evaluator Playwright-Dispatch Variant |

No customisation appeared in 3+ tasks in a way that contradicts the base template or argues for a new
variant.

### Composition Diagram Accuracy

Template selections were correct in every case — config-file-edit for the flag flip, refactor for the
replace-old-with-new work, audit for the diagnostic, general for the reference implementation and the
docs. No systematic misselection.

### Specific Recommendations

**Recommendation 1** (priority: low, scope: single-template)
- **Template**: `templates/generator/general.md` (documentation-shaped uses) / the documentation
  evaluator variant.
- **Change**: none required — the mermaid-parse self-check that lpl-5-1's iteration-1 miss motivated
  was already added as a standing gate via lpl-5-review's template-catalogue changes. Recorded here
  only to confirm the loop closed; no further edit is needed.

---

## Phase 999-Specific Analyses

### 1. Deferred Follow-ups disposition

Both backlog items are durably and honestly recorded, and neither was silently resolved-by-omission.

- **(a) Durably recorded where a future session will find them?** Yes. Both live in spec.md's
  `## Deferred Follow-ups (post-spec backlog)` section (not only in task handoffs): the
  `__global_wrapper__` section-add editor-unmount crash (out-of-scope, pre-existing, thrown from
  `addSectionWithPatches` in `src/lib/sectionsDataLayer.ts`, "REMAINS OPEN at closure") and the A8
  `renderFragments` → `{"fragments":[]}` degradation (Outcome B; the "broken" Review Trigger did not
  fire). The trail is complete: `a8-global-wrapper-findings.md` §6 (crash) and §4/§2 (degradation) →
  lpl-3-review human-decision Decision 1 (M1 routes the crash; A8 "not applicable — Outcome B") →
  spec.md Deferred Follow-ups → the Closure Disposition #1 cross-reference.
- **(b) Any later deliverable contradict their recorded state?** No. The post-lpl-4-1 git history
  changed only docs/diagrams/spec/handoffs/templates/lessons; `src/lib/sectionsDataLayer.ts` is not in
  the spec's changed-file set at all, so the crash is genuinely still OPEN, and no later change fixed
  or worsened the A8 path.
- **(c) Does the closure record state both plainly?** Yes — spec.md records the crash as OPEN and the
  A8 degradation as ACCEPTED, with the Review-Trigger-did-not-fire rationale.

Disposition: **PASS.** Neither item is a defect of this spec and neither is reported as one.

### 2. Closure Disposition faithfulness

Re-affirmed against the two human-decision handoffs; the spec.md summaries neither overstate nor omit.

- **A8 Outcome-B acceptance** — spec.md #1 quotes `lpl-3-review/handoffs/human-decision-result-1.md`
  Decision 1 verbatim ("A8 scope decision: not applicable — Outcome B, Review Trigger did not fire")
  and correctly distinguishes the A8 degradation from the "fix all"-routed editor crash. Faithful.
- **Phase-4 Decision-1 arc (L1/L2 guide obligations)** — spec.md #2 correctly records the reviewer's
  clean APPROVE escalated by the human to REQUEST_CHANGES "fix all" on two documentation-only Lows,
  now fulfilled by the guide's rider section (L1) and teardown-registry section (L2). Matches
  `lpl-4-review/handoffs/human-decision-result-1.md`. Faithful.
- **A6 human context (jQuery-absent is the norm)** — spec.md #3 matches the handoff's verbatim "Human
  context note" (plain-JS project; rider is feature-detected legacy compatibility only; unexercised
  status is expected, not a deficiency). Faithful.

Disposition: **PASS** — no misstated decision arc.

### 3. Dual-Write Retroactive Sweep

Re-run from the repo root against `meta.phases` 1–5:

```
OK: phase-1-review.md   OK: phase-2-review.md   OK: phase-3-review.md
OK: phase-4-review.md   OK: phase-5-review.md
```

All five canonical `reviews/phase-{N}-review.md` files exist. Disposition: **OK** (expected). No High
finding. (Section 1's Previous Review Integration references this item rather than duplicating it.)

### 4. Gate-set closure at HEAD

All gates green at HEAD; the two spot sweeps clean.

| Gate | Result |
|------|--------|
| `npm run type-check` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run test` (Vitest) | exit 0 — 131 files, 2073 passed |
| `npm run build:free` | exit 0 |
| `npm run build:premium` | exit 0 |
| `npm run lint:config` | exit 0 |
| `make test` (both PHPUnit suites) | exit 0 — 261 tests, 1369 assertions OK |
| Playwright free kitchen-sink (`spot-check-free`) | exit 0 — 11 passed, 2 skipped |
| Playwright premium kitchen-sink (`spot-check-premium`) | exit 0 — 13 passed |
| Playwright mass-migration-admin (`spot-check-premium`) | exit 0 — 12 passed |
| Playwright spot-check-live-preview-fragment-update (`spot-check-premium`) | exit 0 — 2 passed |
| mermaid parse `live-update-cycle.md` | exit 0 |
| mermaid parse `initial-load-sequence.md` | exit 0 |

The four Playwright specs were dispatched **sequentially** (never in parallel), each with its own
`test-results/lpl-review-full-*` output dir, per `playwright-concurrent-dispatch-shared-docker-race`.
Docker was brought up (premium + free) before the PHPUnit and Playwright runs. The PHPUnit run emits
WordPress-core `strpos()/str_replace()` null-deprecation notices (PHP-version noise from `wp-includes`,
not the plugin) — the suite still reports OK with exit 0.

Spot sweeps:
- **FR8 removal** — `rg -n 'renderEnvelope|include_envelope'` across the plugin and `src/`: **zero
  matches** (clean; no live code reference survives).
- **Marker coverage** — `rg -Fl '{!! $sekAttr !!}'` across `views/blocks/` + `tests/e2e/fixtures/views/`:
  **exactly 8 files** (6 Sage blocks: content-22, cta-1, feature-layout-3, header-5, kitchen-sink,
  mass-migration-test; 2 e2e fixtures: kitchen-sink-free, kitchen-sink-premium).

Disposition: **PASS** — no red gate, no failed parse.

### 5. Deviation-tracking reconciliation

`meta.deviation_tracking` reads `expected_per_10_tasks: 3`, `current_count: 1`,
`tasks_with_deviations: [lpl-3-1]`. Reconciled:
- lpl-3-1 carries the single `budget_counted: true` entry (the iter-2 `usePreview` id-keyed
  dirty-tracking surface amendment) → count 1, in roster. Consistent.
- lpl-3-2 carries three entries, all `pre_approved: true, budget_counted: false` (the three-outcome
  framework's pre-approved, budget-exempt recording contract) → correctly absent from both the count
  and the roster. Consistent.

The counter and roster are internally consistent with those semantics. Disposition: **PASS** — no
bookkeeping finding.

### 6. AVL closure re-affirmation

spec.md's AVL has **nine** rows, every one terminal (non-`Assumed`, non-`Challenged`) and grounded in
its validating phase:

| Row | State | Validating phase |
|-----|-------|------------------|
| A1 | Confirmed | Phase 3 + Phase 4 |
| A2 | Refined | Phase 2 (+ lpl-5-1 upgrade-note completion) |
| A3 | Confirmed | Phase 4 (442px identical at-init vs settled) |
| A4 | Confirmed | Phase 2 (popup truth table) |
| A5 | Confirmed | Phase 2 + Phase 3 |
| A6 | Confirmed | Phase 4 (+ human context + L1 framing) |
| A7 | Confirmed | Phase 2 + Phase 4 |
| A8 | Refined | Phase 3 (Outcome B) |
| A9 | Confirmed | Phase 2 + Phase 3 |

No row still `Assumed`/`Challenged`; no outcome cell contradicts its validating phase's evidence.
Disposition: **PASS**.

### 7. Acceptance-criteria closure re-walk

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Free build renders preview for `preview: true`; full gate set green | **MET** | `build-profiles/free.yaml:28 live-preview: true`; Yoast rider 500/1000 at `yoast/index.ts:77`; free build exit 0; full gate set green (item 4) |
| Live output byte-identical (no `data-section-id`, no wrapper divs); preview differs only by anchor + scripts | **MET** | HEAD curl of `/sek-section-editor-test-page/`: 0 `data-section-id`, 0 preview scripts, `[data-sek-sections]` container present; `sek-section.blade.php` gates on `isPreviewContext()` |
| Every Sage block + e2e fixture blade carries `{!! $sekAttr !!}`; sibling-selector CSS identical | **MET** | 8-file marker sweep (item 4); sibling-selector fidelity road-tested in lpl-4-1 (roadtest-09-css-fidelity) |
| All four mutation paths work multi/single-root; listeners survive; hooks fire in order; unknown anchors never removed | **MET** | lpl-4-1 road test A1/A3/A6/A7 (record, no runtime change since); `preview.ts` four-phase batch + tracked-id-only removal; Playwright fragment-update spec green |
| Unmarked template → working fallback + console warning | **MET** | A7 Confirmed (lpl-2-1 PHPUnit + lpl-4-1 deliberate-unmark leg); `PreviewController::renderFragments` fallback + `injectDetectionWarnings` warn-only |
| `renderEnvelope`/`include_envelope` gone; `sek-preview-error` consumers unbroken | **MET** | FR8 sweep zero matches; mass-migration-admin Playwright spec green |
| Theme-author docs exist; diagrams reflect new sequence | **MET** | guide + README section shipped; both diagrams refreshed and parse clean |

The criteria do not name the global-wrapper path, so no A8 caveat is required. No criterion is UNMET
or silently dropped. Disposition: **PASS**.

---

## Live-regression closure — evidence status

The decisive validation layer for this spec was agent-browser against the live Docker sites; the last
full live pass is lpl-4-1's road test across all four mutation paths (A1/A3/A6/A7). I verified the
no-runtime-change claim myself via `git log --name-only 5e67da47..HEAD`: since lpl-4-1's road-test
commit, the changed files are exclusively docs (`README.md`, the theme guide), diagrams, `spec.md`,
task handoffs/index, progress sessions, phase-5 review, templates, and lessons — **no `src/`, plugin
`includes/`, `resources/views/`, `resources/js/`, or `build-profiles/` source changed.** The claim
**holds**. The lpl-4-1 road test therefore still covers HEAD's runtime behaviour, and this closure
review additionally ran all four value-asserting Playwright specs green at HEAD and curled a live page
byte-clean. **No fresh live agent-browser pass is required**; the human-decision Closure-Phase Sidebar
can confirm/waive on this basis.

---

## Recommendation: APPROVE

The spec is coherent as a whole and delivered its central promises: free-tier enablement via the
compile-time flag (verified in `free.yaml` + green free build), the inverted anchor contract with
byte-clean live pages and two-engine parity (verified by fresh curl + code read), the set-based client
rewrite with the public theme-JS lifecycle (verified against `preview.ts`/`app.js`), the road-tested
reference implementation (lpl-4-1, still valid at HEAD), and truthful documentation (guide + README +
refreshed diagrams). Both Deferred Follow-ups are honestly recorded (crash OPEN, A8 degradation
ACCEPTED) and all three Closure-Disposition arcs faithfully summarise their source human decisions.
The nine-row AVL is terminal, the deviation counter reconciles, the dual-write sweep is complete, the
FR8 and marker sweeps are clean, and the full gate set is green at HEAD (TS gates, both builds, both
PHPUnit suites, config lint, four sequential Playwright specs, both mermaid parses). No code, lesson,
or template-catalogue finding requires action before closure.
