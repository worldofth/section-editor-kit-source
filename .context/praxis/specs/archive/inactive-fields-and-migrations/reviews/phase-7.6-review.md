# Code Review: inactive-fields-and-migrations — Phase 7.6: E2E migration shape coverage

## Summary

Phase 7.6 was carved out 2026-05-19 after the post-`ifm-final` audit surfaced five
asymmetric coverage gaps in the e2e migration test matrix. Five implementation
tasks + one mid-phase regression-fix task + this review closed all five matrix cells
and uncovered (and fixed) one shared latent architectural bug in both runners.

Net delivery:

- **All five matrix cells are now closed** with multi-layer assertions (Layer 1 +
  Layer 2 unconditional per `playwright-spec-multi-layer-assertion-shape`).
- **ifm-7.6-3 surfaced Outcome B** — both TS and PHP runners shared a latent
  flat-dotted-key lostValues lookup bug; FR-5 tabs-nested migration was a silent
  no-op. Fixed symmetrically in both runners with dual-strategy helpers; the two
  new fixture cases (13, 14) and the new spec are the regression net.
- **ifm-7.6-5 confirmed Outcome A** — PHP `SectionDescent::collectSectionInstances`
  already mirrors the TS-side intentional-skip pattern; only regression pins added
  (3 PHPUnit + 2 RestEndpoints + 1 Playwright `describe` block).
- **ifm-7.6-6 (mid-phase regression fix)** restored mass-migration preview popup
  layout parity by replacing the broken `wp_head()+fragment+wp_footer()` envelope
  with a full Sage template render path through a new `/popup` rewrite mode.

The phase closes cleanly. All gates green; live fixture (header-5.yaml +
posts 222/224) intact; cross-runner parity preserved byte-identically across all
18 fixture cases including the two new tabs-nested ones.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/lib/migrations/runner.ts` | +55/-11 | PASS — dual-strategy `getAtPathFromLostValues` / `deleteAtPathFromLostValues`; preserves existing 16-case behaviour; multi-segment short-circuit (`fromPath.length > 1`) prevents single-segment ambiguity |
| `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` | +77/-? | PASS — byte-symmetric mirror of TS via three private methods (`pathExistsInLostValues` + `getAtPathFromLostValues` + `deleteAtPathFromLostValues`); the PHP needs `pathExistsInLostValues` separately because the TS unified getter returns a tagged union, but the algorithmic shape is identical |
| `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` | +164 | PASS — added `popup` rewrite mode + `renderPopupPage()` + `patchSectionInRecord()` + `patchSectionRecursive()`; old `renderEnvelope()` retained for backward compatibility |
| `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` | +123/-? | PASS — switched to `/popup` endpoint, response as `res.text()`, direct iframe `srcdoc`; removed client-side envelope assembly |
| `tests/fixtures/migrations/parity-cases.json` | +66 | PASS — additive: cases 13 (flat-dotted-key from lostValues) + 14 (nested-shape values; asymmetric destination); both runners byte-identical |
| `src/lib/migrations/runner.test.ts` | +80 | PASS — 3 explicit-named source-missing tests added |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` | +128 | PASS — 3 explicit-named source-missing tests (PHP parity) |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/SectionDescentTest.php` | +239 | PASS — 3 orphan-skip tests including tabs-shape orphan |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` | +383 | PASS — 2 orphan-exclusion tests + 2 top-level content-type tests |
| `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` | +197 | PASS — 7 popup-mode tests + helper class |
| `tests/e2e/premium/migrations-content-type-tabs.spec.ts` | +438 | PASS — Tests A + B; Layer 2 unconditional after iter-2 fix |
| `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` | +318 | PASS — Layer 1 REST + Layer 2 WP-CLI readback; `parseHiddenInputWrapper` adapted for PHP `[]` empty-lostValues encoding |
| `tests/e2e/free/migrations-section-top-of-page.spec.ts` | +348 | PASS — single test IFM-TP1 with both layers |
| `tests/e2e/free/migrations-per-page.spec.ts` | +69 | PASS — IFM-M3 source-missing no-toast assertion |
| `tests/e2e/premium/mass-migration-admin.spec.ts` | +182 | PASS — orphan section instance robustness `describe` block |
| `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` | +7 | PASS — additive (massNewHandle field + rule, migrations-top-of-page-test handle ref) |
| `tests/e2e/fixtures/post-types/wce_e2e_test_tabs.yaml` | +36 | PASS — new post-type for ifm-7.6-3 |
| `tests/e2e/fixtures/sections/migrations-top-of-page-test.yaml` | +16 | PASS — new section for ifm-7.6-2 |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | +17 | PASS — `wce_e2e_test_tabs` post-type registration with `exclude_from_search: false` |
| `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` | +93/-? | PASS — all stubs migrated to `text/html` responses; new assertion that srcdoc receives full HTML directly |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | tsc -b --noEmit clean |
| Lint (`npm run lint`) | PASS | eslint . clean |
| Tests (`npm run test --`) | PASS | 1964/1964 Vitest tests across 123 files |
| Build:free (`npm run build:free`) | PASS | clean, 2.60s |
| Build:premium (`npm run build:premium`) | PASS | clean, 2.59s (main-Cq5bH1mp.js 507.78 kB) |
| Docker preflight (`make up && make isAccessible`) | PASS | https://wp-component-editor.dev.tom-hopkins.com → HTTP 200 |
| PHP tests (`make test`) | PASS | Free 413/413 (1345 assertions); Premium 235/235 (1260 assertions) |

## What's Good

- **Verification-first discipline honoured by ifm-7.6-3** — generator wrote the
  parity-case fixture against FR-5 BEFORE inspecting runner source, surfacing
  Outcome B (latent bug in both runners) on iter-1 rather than match-the-test-
  to-the-code on a clean run. The two new fixture cases remain green as the
  regression net.
- **Cross-source byte-symmetry preserved in ifm-7.6-3 fix** — the TS and PHP
  dual-strategy helpers are structurally parallel: same `fromPath.length > 1`
  short-circuit, same flat-key-then-nested fallback, same key-deletion shape.
  Verified line-by-line in `runner.ts` lines 74-86 / 109-120 and `Runner.php`
  lines 239-282. All 18 fixture cases pass on both runners byte-identically.
- **ifm-7.6-5 outcome categorisation honest** — generator confirmed Outcome A
  (PHP already mirrors TS) and resisted the tempting anti-pattern of authoring
  a "tighten-up" PHP fix anyway. The intentional-skip pattern in
  `SectionDescent.php` lines 157-159 is exactly the byte-symmetric mirror of
  `migrateSections.ts` line 82-90.
- **Mid-phase regression handling (ifm-7.6-6)** — when the user surfaced that
  c16c2634's review-fix landed without an evaluator step and the popup was still
  broken, the orchestrator authored a full generator+evaluator+documentation task
  rather than another review-fix. Agent-browser side-by-side parity verification
  was used as the browser-gate. The deliverable replaces the symptom-level
  envelope fix with a root-cause-level full Sage template render path.
- **`parseHiddenInputWrapper` divergence documented inline** — ifm-7.6-1 iter-3
  intentionally diverged the helper from the `migrations-recursive-descent.spec.ts`
  version because PHP `json_encode([])` yields `"[]"` (array) where reconciler-emitted
  state yields `{}` (object). The divergence is in a comment that cites both source
  files; no silent drift.
- **Source-missing closed-enum constant retained in PHP** — `Runner.php` declares
  `REASON_SOURCE_MISSING` even though the runner never emits it, documenting future-
  use intent and pinning the closed-enum invariant against accidental free-string
  literals. The ifm-7.6-4 explicit-named tests now scan-discover the silent-skip
  contract.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — `parseHiddenInputWrapper` divergence is real but the helper is duplicated
across four spec files**

`isWrapperShape` now appears with TWO subtly different definitions across four
specs:

- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — stricter (includes
  `!Array.isArray(parsedObj.lostValues)`)
- `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` — looser (no
  `lostValues` array constraint; PHP post-apply `[]`-shape compatible)
- `tests/e2e/free/migrations-per-page.spec.ts` — original (stricter)
- `tests/e2e/free/inactive-fields.spec.ts` — original (stricter)

ifm-7.6-3 generator process-reflection-generator.md explicitly flagged this as a
recurring divergence cost: "the parseHiddenInputWrapper helper has been
independently evolved in at least three spec files". The looser variant is the
canonical one for any spec that reads post-apply DB state (PHP `[]`-encoded
empty lostValues); the stricter variant is only correct for specs that read
live React state. The current naming (`isWrapperShape` in both) is misleading.

**Recommendation**: A `tests/e2e/utils/parseHiddenInputWrapper.ts` shared module
with two named exports (`parseHiddenInputWrapperLiveState` and
`parseHiddenInputWrapperDbState`) would eliminate the silent-drift hazard. ifm-7.6-3's
integration-sites.md initially decided against shared extraction; the post-phase
state argues for revisiting.

This is Medium because: (a) it has not caused a bug yet; (b) each spec's local
copy is verified by its own evaluator; (c) the divergence is documented in
ifm-7.6-1 iter-3's commit and ifm-7.6-3's parseHiddenInputWrapper additions; but
(d) a future maintainer modifying one helper without scanning all four is the
realistic failure mode.

**M2 — `MigrationFailure.reason` spec.md vs runner divergence remains
documented-but-aspirational**

spec.md lists `'source-missing'` as a `MigrationFailure.reason` value. Neither
runner emits this reason; both silently skip (per ifm-7.6-4's explicit-named
tests). The PHP `Runner.php` declares `REASON_SOURCE_MISSING` as a public
constant with a future-use docblock; the TS side does not declare a parallel
symbol. The asymmetry is documented but not closed.

**Recommendation**: A small follow-up task (15-30min) to either (a) reconcile
spec.md's data-models section to remove `source-missing` from the runtime-
emitted reasons list, OR (b) add a parallel TS-side `'source-missing'` constant
in `src/lib/migrations/failures.ts` so the closed-enum membership is
cross-source byte-identical at the symbol level (not just the emission level).
The PHP-only declaration is currently load-bearing for `rg -F` scans but the
TS-side asymmetry is a small parity dent.

This is Medium because the contract is correct at runtime; the gap is in
documentation/symbol-level closure.

### Low (L)

**L1 — Index-state drift between `folder:` field and on-disk state recurred
across all six Phase 7.6 tasks**

Per ifm-7.6-1/2/3/5 task-creation-result.md "Concerns and risks" sections, the
`folder:` field was pre-populated by the lightweight create-tasks pass but
no on-disk folders existed for the implementation tasks. The SKILL's
"next task = first with empty folder" heuristic mis-detected each time. This is
a process observation, not a code finding, but worth flagging for the
create-next-task SKILL refinement.

**Recommendation**: SKILL refinement — detect "next phase to author" by checking
on-disk folder existence in addition to `folder:` field presence.

**L2 — `wce_e2e_test_tabs.yaml` adds a third `register_post_type` entry to
the e2e mu-plugin**

The mu-plugin `tests/e2e/mu-plugin/wce-e2e-fixtures.php` now registers three
post types: `wce_e2e_test`, `wce_descent_test`, `wce_e2e_test_tabs`. Each
addition is canonical (correct `exclude_from_search: false`, proper REST
exposure) but the surface area is growing. ifm-7.6-2 task-creation-result
flagged the same concern.

**Recommendation**: A consolidation helper (`registerE2EPostType(handle, config)`)
or a YAML-driven registration loop would reduce repetition. Not blocking — the
current shape is correct and works — but worth weighing for the next e2e
fixture extension.

### Process Observations

#### Common Friction Points

- **Playwright selector discovery is expensive** (ifm-7.6-3 generator iter-1
  through iter-3): three separate selector failures before reaching a passing
  spec. Each diagnosed from Playwright output without trace reads. The
  cumulative cost was high; a component inventory documenting which field
  types expose which ARIA roles/labels would substantially cut this.
- **`parseHiddenInputWrapper` shape drift surfaces only at runtime** (ifm-7.6-1
  iter-3, ifm-7.6-3 iter-1): the helper was authored against pre-apply state
  but applied to post-apply state in two different ways (PHP `[]`-encoded
  empty lostValues; `$wceWrapper: true` 3-key sentinel). Both required iterations
  to surface. See M1.
- **Bundle-freshness check is binding even on spec-only changes**: the
  evaluators dutifully ran `npm run build` precondition checks across all six
  tasks; no false positives, but the rebuild loop was sometimes redundant.
  Lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5)
  is correctly applied; no friction to address.

#### Effective Patterns

- **Verification-first discipline in ifm-7.6-3** — writing parity cases against
  FR-5 first surfaced the latent bug honestly. The three-outcome
  categorisation (A/B/C) in architectural-question.md prevented an iter-1 →
  iter-2 cycle where the generator would otherwise have read source and
  matched the test to the code.
- **Cross-source sha256 mount-integrity check ran for ifm-7.6-3** — the
  evaluator confirmed `parity-cases.json` host-vs-container byte-identical
  before dispatching PHPUnit. This pre-empts the ifm-5-2 mount drift
  failure mode.
- **Documentation-variant deferral** — ifm-7.6-3's documentation prompt
  delegated standard-vs-deviation choice to the doc agent based on the
  generator's actual outcome. Outcome B triggered the deviation variant
  cleanly; the load-bearing FR-5 contract observation was captured.
- **Source-missing PHP closed-enum constant declaration** — the
  `REASON_SOURCE_MISSING` public constant with future-use docblock anchors
  the closed-enum membership for `rg -F` scans even though the runtime never
  emits it. Good documentation discipline; see M2 for the residual TS-side
  asymmetry.

#### Prompt Improvement Recommendations

- **`templates/generator/general.md` could surface "selector discovery is
  expensive" guidance** — based on ifm-7.6-3's three-iteration selector cost,
  a "verify locators against the rendered DOM via Playwright's trace viewer
  or a one-off page.locator(...).count() call before writing assertions"
  guideline would cut friction. Cite ifm-7.6-3 process-reflection-generator.md
  iter-1 through iter-3.
- **`templates/evaluator/prompt.md` Phase 3 audits could include "cross-spec
  helper divergence detection"** — when a new spec inline-copies
  `parseHiddenInputWrapper`, the evaluator should grep for the helper across
  the e2e test tree and flag divergent definitions. This would have caught
  M1 at evaluator time rather than at phase-review time.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **ifm-7.6-1** prescribed `[playwright-spec-multi-layer-assertion-shape,
  wp-cross-plugin-hook-contract, bundle-rebuild-precondition-for-typescript-regressions]`.
  All three applied verifiably (Layer 1 REST + Layer 2 WP-CLI readback; `use WCE\`
  direction grep clean; `npm run build:premium` ran before dispatch).
- **ifm-7.6-2** prescribed `[playwright-spec-multi-layer-assertion-shape,
  section-callsites-must-mirror-reconciliations-recursive-descent,
  bundle-rebuild-precondition-for-typescript-regressions]`. All three applied.
  Notably, `section-callsites-...` was applied as "trust the walker; do not
  bypass it in assertion logic" — the spec asserts on the walker's RESULT
  rather than the walker's traversal internals.
- **ifm-7.6-3** prescribed `[section-callsites-must-mirror-reconciliations-recursive-descent,
  playwright-spec-multi-layer-assertion-shape, cross-source-schema-parity,
  bundle-rebuild-precondition-for-typescript-regressions]`. All four applied;
  `cross-source-schema-parity` (weight 5) was the load-bearing constraint that
  produced byte-identical helpers in TS and PHP.
- **ifm-7.6-4** prescribed `[cross-source-schema-parity, test-failures-never-out-of-scope]`.
  Both applied; PHP uses `assertSame([], $result['failures'])` mirroring the TS
  `peekFailures()` empty-array contract.
- **ifm-7.6-5** prescribed `[wp-cross-plugin-hook-contract,
  playwright-spec-multi-layer-assertion-shape, host-vs-container-path-discipline]`.
  All three applied; `host-vs-container-path-discipline` was sidestepped by
  using in-memory stubs in PHPUnit (no container path needed) and `docker exec`
  WP-CLI for Playwright seeding.
- **ifm-7.6-6** prescribed `[playwright-spec-multi-layer-assertion-shape,
  live-user-reproductions-belong-to-agent-browser-not-playwright,
  bundle-rebuild-precondition-for-typescript-regressions, portal-container-radix]`.
  All four applied; agent-browser side-by-side parity verification was the
  load-bearing browser-gate (no Playwright spec for the popup itself).

No discrepancies between prescription, self-report, and code evidence.

### Suggested Actions

**New lesson candidate (weight 4): "cross-spec test helper duplication produces
silent drift when producer shapes diverge"**

Body: When the same parser/discriminator helper is inline-copied across multiple
spec files (e.g., `parseHiddenInputWrapper` across four specs), an upstream
producer-shape change forces each copy to be updated independently. Detection
mechanisms — evaluator scope is usually one spec; reviewers see one diff —
miss the divergence until the helper actually fails. Prefer a shared utility
module (`tests/e2e/utils/`) with named exports when (a) the helper is non-
trivial (more than a one-line predicate) AND (b) it's consumed by more than two
specs AND (c) the producer shape can vary by call site.

Anti-rule: shared extraction is NOT mandatory for trivial one-liners or
single-use helpers. The threshold is "non-trivial helper consumed by 2+ specs
where the producer shape can vary" — at that point, the divergence-cost
exceeds the indirection-cost.

Evidence: ifm-7.6-1 iter-3 (PHP `[]`-encoded empty lostValues required helper
divergence); ifm-7.6-3 iter-1 (`$wceWrapper: true` 3-key sentinel required
helper extension); ifm-7.6-3 process-reflection-generator.md suggestion #2
("a shared test utility module would prevent this class of divergence").

**Weight reinforcement: `section-callsites-must-mirror-reconciliations-recursive-descent`
(currently weight 5) genuinely held through Phase 7.6.**

ifm-7.6-2 applied it as "trust the walker; do not bypass it in assertion logic" —
the spec asserts on `parsed.values.content[0].values.title_text` directly,
relying on the walker's traversal rather than re-implementing it. ifm-7.6-5
applied it at the orphan-handling level (PHP `SectionDescent` and TS
`migrateSections` both skip orphans symmetrically). The lesson generalises
beyond its origin (section callsites mirror reconciliation recursion) to a
broader symmetry-preservation discipline.

**No deprecations or merges recommended.** All lessons applied in Phase 7.6
remain load-bearing.

**Sub-discipline refinement suggested: `cross-source-schema-parity` (weight 5)
extends from runners → descent walkers → orphan-skip helpers in Phase 7.6.**

The lesson summary currently focuses on runner symmetry. Phase 7.6 demonstrates
it covers ANY cross-language algorithmic mirror: descent walkers (ifm-7.5-2),
dual-strategy lookups (ifm-7.6-3), orphan-skip patterns (ifm-7.6-5). A summary
rewrite emphasising "any cross-language code path that the parity fixture or
contract asserts must be byte-symmetric" would broaden the lesson's
applicability without weakening it.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ifm-7.6-1**: task-creation-result.md correctly identified the multi-layer
assertion requirement, the additive-only fixture-edit discipline, and the
content-type-branch "no descent" guidance. Generator delivered Layer 1 + Layer 2
on iter-1; two iterations were spent on (a) a destination-name conflict
(`newHandle` collision with an existing rule) and (b) the PHP `[]`-encoded empty
lostValues edge case. Both surfaced runtime constraints not visible at task-
creation time — the prompt correctly named "anticipated edge cases" but
couldn't enumerate the PHP-side encoding asymmetry.

**ifm-7.6-2**: task-creation-result.md framed Option A vs Option B with stated
trade-offs and let the generator choose. Generator chose Option B (new section
yaml) cleanly on iter-1 with sound rationale. Zero iterations; no friction.
Template selection effective.

**ifm-7.6-3**: task-creation-result.md is the most heavily customised prompt of
the phase. The verification-first discipline (write fixture cases first; observe
outcome; then act) and three-outcome categorisation (A/B/C with explicit action
paths) prevented an iter-1 → iter-2 cycle that the generator would otherwise
have spent on source-driven test authoring. Outcome B was reached on iter-1
with the fix landing alongside the failing assertions. The single iteration
needed was for a Layer 2 conditional guard (`if (isHiddenPresent)`) caught by
the evaluator's multi-layer audit; spec-only fix on iter-2.

**ifm-7.6-4**: task-creation-result.md correctly framed source-missing as a
positive contract (silent skip) and pre-empted the "tightening up" anti-pattern.
Generator delivered all three layers (Vitest + PHPUnit + optional Playwright)
on iter-1 with no friction.

**ifm-7.6-5**: task-creation-result.md anticipated all three outcomes (A/B/C)
with explicit action paths. Generator confirmed Outcome A (PHP already
matches TS) on iter-1, resisted the "tighten up anyway" temptation, and shipped
regression-pin tests only. Zero deviations.

**ifm-7.6-6**: task-creation-result.md (authored inline by orchestrator
mid-phase) correctly used a standard three-step pipeline because review-fix
lacks an evaluator step. Generator's root-cause analysis (Sage Vite runtime
emits inline `<style>` inside `wp_footer()`, causing cascade divergence) was
deeper than the user's symptom-level hypothesis. agent-browser side-by-side
parity verification on the premium docker site closed the load-bearing
acceptance gap.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-7.6-1 | templates/base/standard-pipeline.yaml | Playwright-Dispatch Variant + 7 Phase 3 audits | none structural |
| ifm-7.6-2 | templates/base/standard-pipeline.yaml | Playwright-Dispatch Variant + 7 Phase 3 audits | none structural |
| ifm-7.6-3 | templates/base/standard-pipeline.yaml | + architectural-question.md context; + cross-source sha256 mount check; + outcome-B/C verdict handling; deviation doc-variant pre-selected | structural: added a 4th context file beyond the standard 3 (architectural-question.md) |
| ifm-7.6-4 | templates/base/standard-pipeline.yaml | Phase 2 skipped entirely (no Playwright dispatch); Phase 1 stripped to type-check/lint/test/php-test | structural: 4-gate validation vs standard 6-gate |
| ifm-7.6-5 | templates/base/standard-pipeline.yaml | + robustness-target.md context with three-outcome categorisation; cross-source byte-symmetry audit foregrounded | structural: 3 context files, all task-specific |
| ifm-7.6-6 | templates/base/standard-pipeline.yaml | Phase 2 is **agent-browser side-by-side**, not Playwright dispatch; doc commit type is `fix` not `test` | structural: agent-browser as browser-gate; first phase task to use this pipeline |

### Pattern Observations

- **Customisation candidates**: The `architectural-question.md` context file used in ifm-7.6-3 and the `robustness-target.md` context file used in ifm-7.6-5 share the three-outcome-categorisation pattern. Both worked well; the pattern could be promoted to a shared composition template for any task with verification-first / outcome-categorised shape.
- **Context removal candidates**: None observed in Phase 7.6. Every context file was used by its generator.
- **Optional step candidates**: ifm-7.6-4's `browser` gate exclusion (Phase 2 skipped) worked cleanly because the optional Playwright assertion rolled into adjacent tasks' regression suites. The pattern of "rolls into adjacent task" is worth codifying as a phase-level optimisation when explicit-named tests run in test, php-test, and adjacent specs cover the user-facing UX.
- **Handoff format candidates**: ifm-7.6-6's documentation prompt selecting commit type `fix` rather than the standard `test` was effective. The standard documentation template could surface a "commit type selector" guidance section linking commit semantics (`fix` / `feat` / `test` / `chore`) to the task's deliverable shape.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/composition/architectural-question-context.md` (new)
- **Change**: Promote the `architectural-question.md` / `robustness-target.md` pattern (three-outcome categorisation + verification-first discipline + explicit action paths) to a shared composition template. Tasks selecting this template gain the four-context-file structure (predecessor-output / coverage-target / architectural-question / integration-sites) and a pre-wired evaluator that handles the iterate-with-escalation branch for Outcome C.
- **Evidence**: ifm-7.6-3 and ifm-7.6-5 both used this shape; both reached their respective outcomes (B and A) cleanly on iter-1.
- **Rationale**: Any future task whose acceptance depends on "verify a contract that may or may not hold at runtime" benefits from the three-outcome shape. Currently each such task re-invents it.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` Phase 3 audits
- **Change**: Add a "cross-spec helper divergence detection" audit step: when the spec under review inline-copies a non-trivial helper function (more than ~5 lines), the evaluator should `rg` for that helper's signature across the e2e test tree and flag any divergent definitions.
- **Evidence**: M1 in this review — `parseHiddenInputWrapper` now has two subtly different definitions across four spec files. Each evaluator's scope is one spec; no evaluator caught the cross-spec divergence.
- **Rationale**: Silent helper drift is a known anti-pattern (ifm-7.6-3 process-reflection-generator.md flagged it). An evaluator-level scan would catch it before phase-review.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/general.md`
- **Change**: Add a "Playwright selector discovery is expensive — verify before assertions" guideline: before writing Layer 1 selector-based assertions, run `page.locator(<candidate selector>).count()` or use Playwright trace viewer to confirm the selector resolves uniquely. Specifically warn against (a) regex `.first()` patterns that match substrings (e.g., `getByLabel(/description/i)` matches "Meta Description") and (b) data attributes that may not exist in source.
- **Evidence**: ifm-7.6-3 process-reflection-generator.md tool_friction count: 3 (three selector failures before reaching a passing spec).
- **Rationale**: Selector discovery is the highest-friction cost in Playwright spec authoring across Phase 7.6. A pre-flight check pattern would cut iteration cost.

**Recommendation 4** (priority: low)
- **Template**: `templates/documentation/standard.md`
- **Change**: Surface a "commit type selector" guidance section linking commit semantics (`fix` / `feat` / `test` / `chore`) to the task's deliverable shape. Pure test-additions are `test`; production code changes are `feat` or `fix`; regression repairs are `fix` (not `test`).
- **Evidence**: ifm-7.6-6's documentation prompt explicitly overrode the standard `test` default to `fix`; the orchestrator's authoring rationale documented this.
- **Rationale**: Commit-type semantics impact downstream changelog/release-note tooling. The current default (`test`) is correct for most pure-test tasks but wrong for review-fix-like regression repairs that happen to also add tests.

---

## Phase 7.6-Specific Analyses

### Appendix A: Cross-Source Parity Audit

Per-case verdict matrix for ifm-7.6-3's added fixture cases:

| Case | Description | TS verdict | PHP verdict | Byte-identical | Notes |
|------|-------------|-----------|-------------|----------------|-------|
| 13 | Flat-dotted-key in lostValues: `{"tabs.seo.meta_desc": "flat-key orphan"}` rule `tabs.seo.meta_desc → tabs.seo.description` | PASS | PASS | YES | Vitest 1964/1964; PHPUnit 235/235 |
| 14 | Asymmetric cross-tab: nested values `{tabs: {seo: {meta_desc: "..."}}}`, rule `tabs.seo.meta_desc → summary` (top-level destination) | PASS | PASS | YES | Both runners produce `values.summary = "seo-content"`, empty `tabs.seo.meta_desc` |

All 16 prior cases unchanged; the dual-strategy `getAtPathFromLostValues`/`pathExistsInLostValues` helpers preserve backward compatibility through the `fromPath.length > 1` short-circuit.

ifm-7.6-4 did NOT add fixture cases (existing case 5 covers source-missing); the new explicit-named tests reuse case-5 logic in named-test form. No new parity matrix rows.

**Verdict**: Cross-source parity preserved byte-identically across all 18 cases (16 prior + 2 new).

### Appendix B: Architectural-Finding Integrity Audit

**ifm-7.6-3 — Outcome B (both runners shared latent bug; fix landed)**

| Element | Status |
|---------|--------|
| Outcome categorisation honoured | YES (verification-first discipline produced fixture-case-fails-first; source read AFTER) |
| Fix narrow to path-traversal helpers only | YES (3 new TS helpers + 3 new PHP helpers; no scope creep into runner's main loop) |
| Cross-source parity hole closed | YES (TS and PHP both apply `fromPath.length > 1` + flat-key-first dual strategy; byte-identical against cases 13/14 + 16 priors) |
| Failing assertion remains as regression net | YES (cases 13 and 14 in parity-cases.json; Test A + Test B in `migrations-content-type-tabs.spec.ts`) |
| TS-to-PHP byte-symmetry verified | YES (per direct read of `runner.ts:74-86, 109-120` and `Runner.php:239-282`) |

**Verdict**: Clean — fix-landed-with-symmetry.

**ifm-7.6-5 — Outcome A (PHP already matches TS; no fix needed)**

| Element | Status |
|---------|--------|
| Outcome categorisation honoured | YES (PHPUnit test written first; observed `SectionDescent::collectSectionInstances` silently skips orphans; no fix needed) |
| Byte-symmetry with TS-side intentional-skip pattern | YES (`SectionDescent.php:157-159` `if ($sectionConfig === null) { continue; }` ≡ `migrateSections.ts:82-90` `if (!matchingConfig) return sectionInstance`) |
| No new orphan-reporting surface introduced | YES (anti-feature-creep audit passed; ifm-2-1's InactiveFieldsPanel remains the sole orphan-visibility surface) |
| Regression pins added at appropriate layers | YES (SectionDescentTest +3, RestEndpointsTest +2, mass-migration-admin.spec.ts +1 describe block) |

**Verdict**: Clean — outcome A confirmed; regression-net additive.

### Appendix C: Live Regression Fixture Intactness

| Element | Status | Verification |
|---------|--------|--------------|
| `header-5.yaml` has both field renames | INTACT | `header` (target of `heading → header`) + `primary_button_text_2` (rename) present at lines 7-11, 20-23 |
| `header-5.yaml` retains migrations block | INTACT | Lines 44-48: `heading → header` move + `primary_button_text` delete |
| Post 222 ("usage 1") exists | INTACT | `wp post get 222 --field=post_title` → "usage 1" |
| Post 224 ("usage 2") exists | INTACT | `wp post get 224 --field=post_title` → "usage 2" |
| Post 222 `_wce_data` carries pre-migration source values | INTACT | `_wce_data.page_tabs.content_tab.content[0].values.heading = "usage 1"`, `primary_button_text = "label"` (i.e., the Phase 7.5 documented baseline — migrations pending) |
| Mass Migration page would return PendingChanges for handle `header-5` | INTACT (inferred) | REST endpoint requires auth — could not curl directly — but the post-meta state confirms migrations are pending |

**Verdict**: INTACT — Phase 7.5's load-bearing live regression fixture survived Phase 7.6 without revert or pollution. None of the six implementation tasks touched `header-5.yaml` or posts 222/224 (each used its own seed-and-cleanup pattern with fresh throwaway posts).

### Appendix D: Deviation Budget Reconciliation

Pre-Phase-7.6 count: 24 (per `tasks/index.yaml:39` at Phase-7.6-creation time)
Post-Phase-7.6 count: 25 (current `tasks/index.yaml:39`)

Per-task budget-counted contribution:

| Task | Budget-counted deviations | Notes |
|------|---------------------------|-------|
| ifm-7.6-1 | 0 | iter-2 destination conflict + iter-3 PHP `[]` encoding noted in `last_failure_reason` but not counted as budget deviations (iteration cost, not scope-creep) |
| ifm-7.6-2 | 0 | clean iter-1 |
| ifm-7.6-3 | 1 | Outcome B fix to both runners with dual-strategy helpers (pre-approved as legitimate outcome B branch; budget_counted: true) |
| ifm-7.6-4 | 0 | clean iter-1 |
| ifm-7.6-5 | 0 | Outcome A confirmed; no production code changes |
| ifm-7.6-6 | 0 | clean iter-1; mid-phase regression-fix shape pre-anticipated |

**Total Phase 7.6 budget-counted deviations: 1**

Expected at 3 per 10 tasks: 6 tasks × 3/10 = **~2 deviations expected**.

Observed: 1 deviation.

**Verdict**: Rate UNDER expected. Positive process observation — Phase 7.6's
verification-first discipline + pre-approved outcome branches produced cleaner
runs than the baseline. ifm-7.6-3's iteration count (2) was at the lower end
of the phase's iteration distribution; ifm-7.6-5's Outcome A was reached
without any production change. The single budget deviation (ifm-7.6-3's dual-
strategy fix) was a pre-approved outcome branch named in
architectural-question.md.

### Appendix E: Coverage Matrix Completeness Verification

| Matrix Cell | Closed by | Assertion location | Layer count | Verdict |
|-------------|-----------|--------------------|-------------|---------|
| Top-level post-type field × mass-migration REST | ifm-7.6-1 | `tests/e2e/premium/mass-migration-content-type-scope.spec.ts:184` (Playwright) + `RestEndpointsTest.php` test_preview_content_type_scope_enumerates_top_level_field_migration / test_apply_content_type_scope_persists_top_level_field_migration | Layer 1 + Layer 2 | MET |
| Section-level field × React reconcile (top-of-page, no tabs) | ifm-7.6-2 | `tests/e2e/free/migrations-section-top-of-page.spec.ts` IFM-TP1 | Layer 1 (UI render + no InactiveFieldsPanel + no toast) + Layer 2 (hidden-input JSON readback at `parsed.values.content[0].values.title_text`) | MET |
| Content-type field inside a tab × both runners | ifm-7.6-3 | `parity-cases.json` cases 13+14 (Vitest + PHPUnit fixture-driven) + `tests/e2e/premium/migrations-content-type-tabs.spec.ts` Tests A + B | Layer 1 + Layer 2 (Layer 2 unconditional after iter-2 fix) | MET |
| Missing-source-field silent-skip × both runners | ifm-7.6-4 | `runner.test.ts` (3 explicit-named Vitest tests) + `RunnerTest.php` (3 explicit-named PHPUnit tests) + `migrations-per-page.spec.ts` IFM-M3 (Playwright no-toast assertion) | Layer 1 (no toast) + Layer 2 (hidden-input readback) | MET |
| Orphaned section instance × mass-migration preview enumeration | ifm-7.6-5 | `SectionDescentTest.php` (3 tests) + `RestEndpointsTest.php` (2 tests) + `mass-migration-admin.spec.ts` orphan-robustness describe block | Layer 1 (HTTP 200) + Layer 2 (response-body orphan absence) | MET |

**Verdict**: All five matrix cells MET with Layer 1 + Layer 2 unconditional. No asymmetric gaps remain.

---

## Recommendation: APPROVE

Phase 7.6 closes all five matrix-cell coverage gaps with multi-layer assertions
honouring `playwright-spec-multi-layer-assertion-shape` (weight 4). The
canonical FR-5 architectural gap (ifm-7.6-3, Outcome B) was surfaced and fixed
symmetrically in both runners with byte-identical helpers; the new fixture
cases 13 and 14 plus the new Playwright spec are the regression net. The
mid-phase regression-fix task (ifm-7.6-6) successfully restored mass-migration
preview popup layout parity through a full Sage template render path,
correctly carved out of the failed review-fix shape.

All gates pass:

- type-check, lint, test, build:free, build:premium clean.
- Docker preflight (`make up && make isAccessible`) → HTTP 200.
- `make test` → free 413/413 (1345 assertions); premium 235/235 (1260 assertions).

Live regression fixture (header-5.yaml + posts 222/224) intact and verified.
Cross-source parity preserved byte-identically across all 18 fixture cases.
Deviation budget came in UNDER the expected rate (1 vs ~2 expected).

The two Medium findings (M1 parseHiddenInputWrapper cross-spec divergence; M2
spec.md vs runner `source-missing` reason divergence) are documented-but-not-
load-bearing for Phase 7.6 closure. Both are appropriate as follow-up tasks
(M1 → shared test utility extraction; M2 → small documentation reconciliation
OR TS-side parallel constant). Neither blocks Phase 7.6 closure or
ifm-final-2's active.yaml → completed.yaml move.

Section 3's four template-evolution recommendations (priority: medium ×2 +
low ×2) are appropriate for the post-phase template-update cycle, not for
phase-7.6 review-fix.

**Phase 7.6 is ready to close. Proceed to ifm-final-2.**
