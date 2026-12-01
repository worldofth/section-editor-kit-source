# Full-Spec Review — live-preview-lifecycle (closure review)

You are conducting a holistic full-spec review of the `live-preview-lifecycle` spec. Spec path:
`.context/praxis/specs/live-preview-lifecycle/`. All five implementation phases are complete and each has
been individually phase-reviewed (`reviews/phase-1-review.md` through `reviews/phase-5-review.md` all
exist). This is the closure review: assess the spec as a coherent whole — end-to-end consistency,
cross-phase drift, spec fidelity, and whether the spec's central promises held — then produce a structured
review report as the handoff artifact. Save it to
`.context/praxis/specs/live-preview-lifecycle/reviews/full-spec-review.md`.

This prompt adapts `.context/praxis/templates/review/full-spec-review.md`. Read that template for the full
methodology, the nine holistic analysis dimensions, the severity definitions, and the exact Output Format
scaffold. Do not re-author the report shape from scratch and do not re-state what the base template already
prescribes (severity categories, finding numbering, recommendation values); this prompt adds only
live-preview-lifecycle's closure-specific focus areas.

## What this spec was — read this before analysing

`live-preview-lifecycle` enabled live preview in the free tier and redesigned the preview DOM contract for
fidelity and interactivity, in one arc across five phases:

- **Phase 1 (lpl-1-1)** — free-tier enablement: `live-preview: true` in `build-profiles/free.yaml`, the
  free-manifest assertion updated, and Yoast debounce-rider coverage (500ms when the flag is true). The
  phase review was a clean APPROVE; its two Low findings were accepted as-is (one refined the
  `config-enablement` lesson's resolvable-coordinate clause).
- **Phase 2 (lpl-2-1, lpl-2-2)** — server anchor contract inversion: `SectionRenderer::isPreviewContext()`
  predicate, `$sekAttr` threading at all four render entry points, wrapper-emission removal from
  `renderFragments` and `sek-section.blade.php`, per-id detection with legacy-wrapper fallback + console
  warning, `renderEnvelope`/`include_envelope` dead-code removal, and total migration of all six theme
  section blades plus both e2e fixture blades to `{!! $sekAttr !!}` (fixing kitchen-sink's latent
  double-emission). Live pages became byte-clean. A4, A5, and A9 confirmed; A2 refined. The phase review's
  human pulled its sole Low (a stale `include_envelope` prose comment) in-scope rather than deferring; the
  `protected-seam-for-untestable-global-helper` lesson was born here.
- **Phase 3 (lpl-3-1, lpl-3-2)** — client rewrite + lifecycle: `preview.ts` mutation paths rewritten as
  set-based operations (tracked-id-only removal, multi-root sections, position-preserving update, reorder
  without re-init) with the public lifecycle contract (`window.sekInit`/`sekDestroy`,
  `sek:init`/`sek:destroy` CustomEvents, temp-wrapper insert/destroy, batch ordering, jQuery `post-load`
  rider). lpl-3-1 carries the spec's single budget-counted deviation: an iteration-2 surface amendment
  authorising an id-keyed dirty-tracking fix in `usePreview.ts` (human-approved 2026-07-16). lpl-3-2
  exercised the global-wrapper fragment path (A8) and recorded **Outcome B (degraded)** — `renderFragments`
  silently skips a `__global_wrapper__` instance via the `empty($templatePath) → continue` guard — plus a
  separately-discovered, out-of-scope, severe editor-unmount crash (see the Deferred Follow-ups check
  below). The phase review's "fix all" produced spec.md's Deferred Follow-ups section (M1) and removed the
  `GlobalSectionField` Refresh affordance that content-equality dirty-tracking had silently neutered (M2;
  the `content-equality-dirty-tracking-neuters-force-refresh` lesson was born, and
  `three-outcome-diagnostic-framework` was promoted to weight 5).
- **Phase 4 (lpl-4-1)** — reference `sekInit`/`sekDestroy` implementation in Sage `app.js` plus an
  interactive measuring kitchen-sink widget, road-tested via agent-browser across all four mutation paths.
  A1, A3, A6, A7 confirmed (A3's measurements identical at-init vs settled; A7's unmark/restore
  byte-identical). The phase review was APPROVE; the human escalated its two Lows into recorded guide
  obligations (L1 post-load-rider framing, L2 cleanup-registry generalisation) binding on Phase 5 — both
  record-only fixes, no code change.
- **Phase 5 (lpl-5-1)** — the theme-author guide at
  `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`, the README live-preview
  section, both preview-diagram refreshes, the final AVL sweep, and the spec.md Closure Disposition note.
  The phase review rendered two named verdicts — guide-truthfulness TRUTHFUL and closure-readiness READY —
  and its sole finding (L1, a wrong `wp_enqueue_script()` claim in `initial-load-sequence.md`; the shipped
  mechanism is the `injectPreviewScripts` body-close splice) was fixed. The L1/L2 guide obligations from
  Phase 4 terminated here (both fulfilled in the guide).

## The spine and pre-spine headers are non-negotiable

Honour the base template's Output Format verbatim. The report opens with `## Executive Summary`,
`## Changes Overview`, and `## What's Good`, then the three equally prominent spine sections in order —
`## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and the holistic sub-analyses the base
template prescribes: End-to-End Data Flow, Cross-Phase Consistency, Completeness Check, Component Boundary
Analysis, Previous Review Integration, Spec Fidelity, Process Observations), `## Section 2: Lesson
Recommendations`, `## Section 3: Template Catalogue Recommendations` (with Task Design Assessment, Manifest
Summary, Cross-Phase Template Usage, Customisation Frequency, Composition Diagram Accuracy, Specific
Recommendations) — followed by `## Phase 999-Specific Analyses` and then the final `## Recommendation`.
Section 2 and Section 3 keep their headings even if a sub-section's content is "none recommended, with
rationale." Findings use the `C1/H1/M1/L1` severity-prefix numbering.

The three sections are the structural contract the downstream `human-decision.md` is built around (three
sequential decision gates, one per section). Do not collapse them into a flat numbered list and do not
route the Phase 999-specific analyses into the spine as top-level peers — they live in the appendix after
Section 3.

## Context loading

Follow the base template's context-loading order over the whole spec: `spec.md` (including the nine-row
Assumption Validation Log, the Deferred Follow-ups section, and the Closure Disposition) and
`project-plan.md`; `tasks/index.yaml` (all 14 task entries — statuses, dependencies, `lessons` arrays,
`deviations`, and `meta.deviation_tracking`); every `tasks/{task-id}/handoffs/task-creation-result.md`;
`progress/index.yaml` and ALL session `.md` files (14 sessions at task-creation time); all five canonical
phase reviews under `reviews/`; every task's `manifest.yaml`; every `process-reflection-*.md` across all
task handoff directories; the spec-level deliverable `a8-global-wrapper-findings.md` (at the spec root);
the shipped theme-author guide `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`
and the README's live-preview section; the two refreshed diagrams
`.context/praxis/diagrams/preview/live-update-cycle.md` and
`.context/praxis/diagrams/preview/initial-load-sequence.md`; the four research artefacts under
`.context/praxis/research/live-preview-lifecycle/`; `.context/praxis/lessons/index.yaml` plus the detail
files for lessons prescribed across the phases AND the lessons this spec authored or materially sharpened
(`protected-seam-for-untestable-global-helper`, `content-equality-dirty-tracking-neuters-force-refresh`,
the `three-outcome-diagnostic-framework` weight-5 promotion, the theme-bundle extension recorded in
`bundle-rebuild-precondition-for-typescript-regressions`, and the `config-enablement` refinement);
`.context/praxis/config/commands.json`. Then `git log --oneline` to find the full spec commit range (the
first spec commit is the earliest `[lpl` -prefixed commit, mid-July 2026) and
`git diff [first-spec-commit]~1..HEAD --name-only` for the complete changed-file set. The diff is
moderate (one core TS module + suite, two PHP classes + suites, a Blade partial, eight migrated blades,
theme `app.js`, docs and diagrams) — read the changed runtime surfaces in full
(`src/preview/preview.ts`, `src/hooks/usePreview.ts`, `PreviewController.php`, `SectionRenderService.php`,
`SectionRenderer.php`, `sek-section.blade.php`, `site/web/app/themes/sage/resources/js/app.js`) and sample
the rest by risk, saying what you sampled.

Run the validation gates at HEAD and record results — the closure review is the last gate before the spec
leaves `active.yaml`, so a red gate at HEAD is a finding
(`test-failures-never-out-of-scope`: baseline or not, red is red). From
`.context/praxis/config/commands.json`: `type-check`, `lint`, `test`, `build:free`, `build:premium`,
`lint-config`, and `php-test` (`make test` — runs both PHPUnit suites; Docker must be up, `make ps` /
`make isAccessible` first). For Playwright, dispatch the four value-asserting specs SEQUENTIALLY, never in
parallel (lesson `playwright-concurrent-dispatch-shared-docker-race`: `global-setup.ts` force-recreates the
php_fpm containers, so concurrent dispatches false-red), each with its own output dir under
`test-results/` (never a `test-results-*` sibling at repo root):

- `npx playwright test tests/e2e/free/kitchen-sink.spec.ts --project=spot-check-free --output test-results/lpl-review-full-free-ks`
- `npx playwright test tests/e2e/premium/kitchen-sink.spec.ts --project=spot-check-premium --output test-results/lpl-review-full-premium-ks`
- `npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --project=spot-check-premium --output test-results/lpl-review-full-mma`
- `npx playwright test tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts --project=spot-check-premium --output test-results/lpl-review-full-sclp`

If a dispatch is genuinely infeasible in your environment, verify from the most recent green record (the
lpl-4-1 evaluator's sequential re-runs; no spec-touched runtime source has changed since — see the
live-regression section below) and state explicitly that you verified from the record rather than ran it.
Additionally parse both refreshed diagrams with mermaid-cli (the Phase 5 gate; extract each mermaid fence
and confirm exit 0) — a parse regression is a finding.

When capturing a check's exit code, redirect output to a logfile and read `$?` directly off the command
(e.g., `npm run type-check > /tmp/type-check.log 2>&1; echo "exit=$?"`), not through a pipe.

## live-preview-lifecycle closure focus (layer these onto the spine — do not let them displace it)

Most closure signal for THIS spec lives in Spec Fidelity, Previous Review Integration, and the Phase
999-Specific Analyses appendix. Validate these specifically:

- **The two Deferred Follow-ups are honestly disposed, not silently resolved-by-omission.** spec.md's
  `## Deferred Follow-ups (post-spec backlog)` records (1) the `__global_wrapper__` section-add
  editor-unmount crash — out-of-scope, pre-existing, discovered by lpl-3-2, thrown from
  `addSectionWithPatches` (`src/lib/sectionsDataLayer.ts`), REMAINS OPEN at closure — and (2) the accepted
  A8 degradation (`renderFragments` returns `{"fragments":[]}` for a `__global_wrapper__` instance;
  Outcome B; the "broken" Review Trigger did not fire). Neither was fixed by any later task, and closure
  must not imply otherwise. Audit the disposition; do not relitigate the acceptance and do not report the
  recorded degradation itself as a new defect.
- **The two-engine parity promise held to the end.** The spec's architectural core is that the fragment
  path (`SectionRenderService::renderSection` via `renderFragments`) and the Blade-partial path emit
  identical root markup, differing from live output only by the anchor attribute and injected preview
  scripts (lesson `cross-source-schema-parity`). Spot-check at HEAD that no post-Phase-2 change re-diverged
  them, that live pages remain free of `data-section-id` and wrapper divs, and that resolved global-section
  children still receive `$sekAttr = ''` through the recursion.
- **The lifecycle contract is documented as shipped.** Phase 5's guide was verified TRUTHFUL against the
  code by two independent passes (evaluator Pass 2, then the phase review's own code read). Your job is
  not a third full re-verification — spot-check a handful of load-bearing claims (the `sekInit`/`sekDestroy`
  signatures, batch ordering, the idempotency-marker pattern, the L1 rider framing that the marker — not
  live rider firing — is what was empirically validated) and confirm no code changed under the guide since.
- **The recursive-descent named exception was respected.** No task deepened fragment addressing below
  top-level sections and none enumerated section locations
  (`section-callsites-must-mirror-reconciliations-recursive-descent`). Confirm the boundary held and that
  the spec's Review Trigger ("any future deepening → re-review both contracts together") is visible in the
  durable record.

## Phase 999-Specific Analyses (appendix after Section 3, before the Recommendation)

Render these under a single `## Phase 999-Specific Analyses` heading. Each is a closure-gate check specific
to this spec; none is a peer of the three spine sections.

1. **Deferred Follow-ups disposition.** Walk the trail for both backlog items: lpl-3-2's deliverable
   (`a8-global-wrapper-findings.md` §6 and §4), the lpl-3-review human decision that routed them, spec.md's
   Deferred Follow-ups section, and the Phase 5 closure record. Answer explicitly: (a) are both items
   durably recorded where a future session will find them (spec.md, not only task handoffs); (b) does any
   later deliverable contradict their recorded state (e.g., a change that actually fixed or worsened either
   path); (c) does the closure record state plainly that the spec closes with the editor-unmount crash OPEN
   and the A8 degradation ACCEPTED? A closure record that reads "all good" with no trace of either item is
   a **High** finding (silent drift over recorded decisions). An honest, recorded disposition is a PASS —
   neither item is a defect of this spec and neither must be reported as one.

2. **Closure Disposition faithfulness.** spec.md's Closure Disposition records three spec-trajectory
   decisions: the A8 Outcome-B acceptance (Review Trigger did not fire; recorded at lpl-3-review
   human-decision Decision 1), the Phase-4 Decision-1 arc that turned two review Lows into the L1/L2 guide
   obligations (recorded at lpl-4-review human-decision), and the A6 human context (jQuery-absent is the
   expected norm; plain-JS project; the rider is feature-detected legacy compatibility only). The Phase 5
   review already spot-checked these summaries against their source handoffs; re-affirm rather than
   re-derive — read the two human-decision handoffs (`tasks/lpl-3-review/handoffs/human-decision-result-1.md`,
   `tasks/lpl-4-review/handoffs/human-decision-result-1.md`) and confirm the spec.md summaries neither
   overstate nor omit. A misstated decision arc is a **High** finding
   (`spec-trajectory-decisions-in-spec-durable-records`).

3. **Dual-Write Retroactive Sweep.** Cross-reference `reviews/` against `tasks/index.yaml`'s `meta.phases`.
   For every non-`999` phase entry (1 through 5), confirm a canonical `reviews/phase-{N}-review.md` exists.
   At task-creation time all five were present, so the expected disposition is **OK** — but re-run the
   sweep yourself from the repo root
   (`for p in 1 2 3 4 5; do test -f .context/praxis/specs/live-preview-lifecycle/reviews/phase-${p}-review.md || echo "MISSING: phase-${p}-review.md"; done`),
   do not take it on trust. A canonical review doc absent while its per-task
   `handoffs/review-result-*.md` exists is a **High** finding. Report the sweep's result HERE, in this
   appendix item only; in Section 1's Previous Review Integration sub-analysis, reference this appendix
   item rather than duplicating the sweep or its result.

4. **Gate-set closure at HEAD.** Record the full gate results per the Running Validation section above
   (TS gates, both builds, both PHPUnit suites, config lint, the four sequential Playwright specs, the two
   mermaid parses). A red gate or a failed diagram parse is a **High** finding regardless of cause
   (`test-failures-never-out-of-scope`). Also re-run the two spot sweeps of record: the FR8 removal sweep
   (`rg -n 'renderEnvelope|include_envelope'` across the plugin and `src/` — the only sanctioned survivors
   are historical-prose mentions, if any, that the lpl-2-review fix reworded; a live code reference is a
   finding) and the marker-coverage count (`rg -Fl '{!! $sekAttr !!}'` across
   `site/web/app/themes/sage/resources/views/blocks/` and `tests/e2e/fixtures/views/` — 8 files expected).

5. **Deviation-tracking reconciliation.** `meta.deviation_tracking` reads `expected_per_10_tasks: 3`,
   `current_count: 1`, `tasks_with_deviations: [lpl-3-1]`. Reconcile: lpl-3-1 carries the single
   `budget_counted: true` entry (the iteration-2 surface amendment); lpl-3-2 carries three entries that are
   ALL `pre_approved: true, budget_counted: false` (the three-outcome framework's pre-approved recording
   contract — they are intentionally outside the budget and lpl-3-2 is intentionally absent from the
   roster). Confirm the counter and roster are internally consistent with those semantics; do not "correct"
   the pre-approved entries into the count. A genuine mismatch is a **Medium** bookkeeping finding.

6. **AVL closure re-affirmation.** Read spec.md's Assumption Validation Log. This spec's AVL has **nine**
   rows. Confirm every row reads a terminal, non-`Assumed` state grounded in the phase that validated it:
   A1 Confirmed (Phases 3+4), A2 **Refined** (Phase 2, with the lpl-5-1 completion note about the shipped
   upgrade-note callout), A3 Confirmed (Phase 4), A4 Confirmed (Phase 2), A5 Confirmed (Phases 2+3), A6
   Confirmed (Phase 4, carrying the human-context and L1 framing), A7 Confirmed (Phases 2+4), A8
   **Refined** (Phase 3, Outcome B), A9 Confirmed (Phases 2+3). A row still `Assumed`/`Challenged` at
   closure, or an outcome cell contradicting the validating phase's evidence, is a **Medium** finding.

7. **Acceptance-criteria closure re-walk.** Walk spec.md's Acceptance Criteria (and the plan's Success
   Criteria). For each, mark MET / PARTIALLY MET / UNMET with concrete evidence from the current tree
   (gate results, greps, file reads — not handoff assertions alone). The criteria do not name the
   global-wrapper path, so no criterion needs an A8 caveat — but the byte-clean criterion should be
   evidenced by an actual live-page check or the recorded curl evidence, and the documentation criterion by
   the shipped guide + refreshed diagrams. An UNMET or silently-dropped criterion is a **High** finding.

## Live-regression closure — evidence status

This spec's decisive validation layer was agent-browser against the live docker sites (lesson
`live-user-reproductions-belong-to-agent-browser-not-playwright`); the last full live pass is lpl-4-1's
road test across all four mutation paths (A1/A3/A6/A7). Since that pass, the expected changes are
record-only and documentation-only: lpl-4-review's review-fix touched spec.md and a handoff, lpl-5-1
touched the guide, README, and the two diagrams, and lpl-5-review's review-fix touched one diagram. Verify
that claim yourself: `git log --name-only` over the commits since lpl-4-1's road-test commit, confirming no
runtime source changed (`src/`, plugin `includes/`, `resources/views/`, `resources/js/`,
`build-profiles/`). If the claim holds, record it in the report as the closure evidence — the road test
still covers HEAD's runtime behaviour, and no fresh live pass is required (the human-decision sidebar then
confirms/waives on that basis). If it does NOT hold — any runtime source changed after the road test —
flag it as a deferred live-verification item for the human-decision step's Closure-Phase Sidebar to
resolve (targeted agent-browser spot-check of the affected surface / waive with rationale / block); do not
silently pass it.

## Output

Save the report to `.context/praxis/specs/live-preview-lifecycle/reviews/full-spec-review.md` (a separate
file from the phase reviews; do not overwrite them). End with
`## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and its rationale — APPROVE if the spec is coherent,
both Deferred Follow-ups and all three Closure Disposition arcs are honestly recorded, the AVL is terminal
across all nine rows, the sweeps are clean, and the gates are green at HEAD; REQUEST_CHANGES if the
appendix checks surface fixable gaps; BLOCK only for a fundamental problem undermining the spec's goals
(e.g., a closure record that misrepresents a recorded human decision, or live pages emitting preview
markup). After writing the report, write a brief process reflection to
`handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md` —
tool-call friction only, not review content.
