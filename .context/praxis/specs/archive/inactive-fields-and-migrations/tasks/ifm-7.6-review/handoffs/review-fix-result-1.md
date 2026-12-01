# Review Fix Result — ifm-7.6-review (iteration 1)

## Scope Contract

This review-fix iteration honoured the scope contract defined in
`handoffs/human-decision-result-1.md`:

- **Code fixes**: M1 (parseHiddenInputWrapper extraction) + M2 (MigrationFailure.reason TS/PHP parity, option B). L1 (folder field drift) and L2 (third register_post_type) explicitly SKIPPED per the human decision.
- **Lessons**: L-rec-1 (author new lesson), L-rec-2 (acknowledge Phase 7.6 evidence), L-rec-3 (summary rewrite + detail file broadening).
- **Templates**: T-rec-1 through T-rec-4 (all four approved).
- **Out-of-scope (Phase 7.7)**: Bug A (mass-migration content-type dropdown), Bug B (path search "no migrations found for main"), Bug C (InactiveFieldsPanel `last:border-b-0` regression) — NOT touched.

## Per-Finding Remediation Status

| Finding | Status | Resolution |
|---------|--------|------------|
| M1 — parseHiddenInputWrapper extraction | **Resolved** | Created `tests/e2e/utils/parseHiddenInputWrapper.ts` with the most-comprehensive variant (sentinel-aware + relaxed lostValues constraint) as the canonical definition. Updated all four call sites to import. Reconciled the two subtly different variants — the relaxed-lostValues form wins because it works against BOTH live React state AND PHP post-apply state; the strict-`!Array.isArray(lostValues)` form was correct only for live React state and would falsely reject the wrapper after PHP `json_encode([])` emitted `[]`. The shared module's docblock documents which variant wins and why. The three-shape handling (sentinel `$wceWrapper: true` / legacy two-key / flat values) was promoted from `migrations-content-type-tabs.spec.ts` as the most defensive shape. |
| M2 — MigrationFailure.reason TS/PHP parity (option B) | **Resolved** | Added exported constants `REASON_TARGET_MISSING`, `REASON_TARGET_IS_ARRAY`, `REASON_SOURCE_MISSING` to `src/lib/migrations/failures.ts`, mirroring the PHP-side `Runner::REASON_*` public constants. The TS-side runtime behaviour is unchanged (source-missing remains silent-skip per spec.md and ifm-7.6-4's contract); only the symbol-level closed-enum membership now matches PHP byte-for-byte. The TS type union was refactored to derive from the new constants (`FailureReason` type alias) so future additions stay anchored. The runner's emission sites in `src/lib/migrations/runner.ts` were updated to use the named constants. `src/hooks/useMigrationFailureDrain.ts` was updated to use the named constants and the source-missing fall-through comment now references the PHP-side constant location for cross-source grep parity. |
| L1 — Folder field drift | **Skipped per human decision** | No action taken. |
| L2 — Third register_post_type entry | **Skipped per human decision** | No action taken. |

## Per-Lesson Edit Summary

| Lesson | Action | Detail |
|--------|--------|--------|
| L-rec-1 — `cross-spec-test-helper-duplication-silent-drift` | **Authored** | New detail file at `.context/praxis/lessons/cross-spec-test-helper-duplication-silent-drift.md` (weight 4, category `testing`). Body covers the producer-shape-variance condition, the threshold rule ("non-trivial helper consumed by 2+ specs where the producer shape can vary"), the three-step authoring/evaluator/phase-review discipline, four counter-examples, and validation against the ifm-7.6-review M1 origin. Index entry appended; `total_lessons` incremented from 54 to 55. |
| L-rec-2 — `section-callsites-must-mirror-reconciliations-recursive-descent` | **Evidence appended** | Added a "Phase 7.6 evidence" section to the detail file enumerating three distinct Phase 7.6 applications (ifm-7.6-2 walker-respecting Layer-2 assertions; ifm-7.6-3 byte-symmetric dual-strategy helpers in both runners; ifm-7.6-5 outcome-A orphan-skip symmetry confirmed). Index entry unchanged (weight 5 reinforcement does not require a summary rewrite — the evidence section in the detail file is the canonical surfacing). |
| L-rec-3 — `cross-source-schema-parity` | **Summary rewritten + detail broadened** | Index summary rewritten from runners-only framing to "any cross-language algorithmic mirror" — runners, descent walkers, dual-strategy lookups, orphan-skip patterns, schema definitions. Detail file body opens with a broadened "What we learned" statement plus a new "Scope" section enumerating six concrete cross-language axes: schema parity (original scope), runner parity, descent walker parity, dual-strategy lookup parity, orphan-skip parity, symbol-level closed-enum parity. Each axis is cross-referenced to the spec/task that established it. |

## Per-Template Edit Summary

| Template Recommendation | Action | Detail |
|------|--------|--------|
| T-rec-1 — Three-outcome-categorisation composition template | **New template authored** | Created `.context/praxis/templates/generator/three-outcome-categorisation-context.md`. Reusable shape for per-task static context files that gate task acceptance on verifying a contract via three pre-approved outcomes (A/B/C with empirical signature + interpretation + action per outcome). Documents the canonical naming convention (`architectural-question.md` for cross-source contract verification; `robustness-target.md` for runtime-robustness verification). Composition diagram entry added in the `generator/` subsection (right after `architectural-decision-context.md`) plus a one-line entry in the Template Reference list. |
| T-rec-2 — Cross-spec helper divergence audit | **Added to evaluator/prompt.md Phase 3** | New "Cross-Spec Helper Divergence Audit (E2E Spec Tasks)" subsection inserted before the "Subprocess-Injection Audit" subsection. Codifies the inline-helper enumeration + cross-tree grep + divergence comparison procedure with three categorisation buckets (byte-identical / subtly different / intentionally divergent). Worked example references the ifm-7.6-review M1 origin. |
| T-rec-3 — Playwright selector-discovery pre-flight guidance | **Added to generator/general.md** | New "Playwright selector-discovery pre-flight (e2e spec authoring)" subsection inserted before the "Compound-path coverage in enumerated test cases" subsection. Codifies three pre-flight checks in increasing-cost order (`page.locator(...).count()` / `locator.evaluate(...)` / Playwright trace viewer) plus two named selector traps (regex `.first()` substring matches; `getByRole('button')` against wrapper-roled elements). References the dnd-kit accessible-name-scope-hazard lesson and the ifm-7.6-3 selector-discovery cost (T-rec-3 in ifm-7.6-review). |
| T-rec-4 — Commit-type selector guidance | **Added to documentation/standard.md** | New "Commit type selector — map deliverable shape to type" subsection inserted within the Step 5 "Craft the Commit Message" section. Codifies six commit-type definitions (feat / fix / refactor / review / chore / test / docs — extended from the original five) keyed to deliverable shape, plus three common selector errors with worked examples. References ifm-7.6-6's `test` → `fix` override as the codified worked example. |

## Files Changed Total (with one-line purpose each)

### Code changes (production + tests)

| File | Purpose |
|------|---------|
| `tests/e2e/utils/parseHiddenInputWrapper.ts` (NEW) | Shared wrapper-shape discriminator extracted from four spec files. Most-comprehensive variant (sentinel/legacy/flat shapes; relaxed lostValues constraint). |
| `tests/e2e/premium/migrations-recursive-descent.spec.ts` | Replace inline `parseHiddenInputWrapper` with shared-module import. |
| `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` | Replace inline `parseHiddenInputWrapper` with shared-module import. |
| `tests/e2e/premium/migrations-content-type-tabs.spec.ts` | Replace inline `parseHiddenInputWrapper` with shared-module import. |
| `tests/e2e/free/migrations-section-top-of-page.spec.ts` | Replace inline `parseHiddenInputWrapper` with shared-module import. |
| `src/lib/migrations/failures.ts` | Add exported `REASON_TARGET_MISSING` / `REASON_TARGET_IS_ARRAY` / `REASON_SOURCE_MISSING` constants + `FailureReason` type alias mirroring PHP. |
| `src/lib/migrations/runner.ts` | Use named constants in `appendFailure` emission sites. |
| `src/hooks/useMigrationFailureDrain.ts` | Use named constants in `formatFailure` branch discriminators; updated comment references PHP-side constant location. |

### Lesson changes

| File | Purpose |
|------|---------|
| `.context/praxis/lessons/cross-spec-test-helper-duplication-silent-drift.md` (NEW) | L-rec-1 new weight-4 lesson detail file. |
| `.context/praxis/lessons/index.yaml` | L-rec-1 entry append; L-rec-3 summary rewrite for `cross-source-schema-parity`; `total_lessons` 54 → 55. |
| `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md` | L-rec-2 Phase 7.6 evidence section appended. |
| `.context/praxis/lessons/cross-source-schema-parity.md` | L-rec-3 broadened "What we learned" + new "Scope" enumeration covering six cross-language axes. |

### Template changes

| File | Purpose |
|------|---------|
| `.context/praxis/templates/generator/three-outcome-categorisation-context.md` (NEW) | T-rec-1 new composition template (three-outcome-categorisation pattern). |
| `.context/praxis/templates/composition-diagram.md` | T-rec-1 entry added in `generator/` subsection + Template Reference list. |
| `.context/praxis/templates/evaluator/prompt.md` | T-rec-2 cross-spec helper divergence audit added to Phase 3. |
| `.context/praxis/templates/generator/general.md` | T-rec-3 Playwright selector-discovery pre-flight guidance added. |
| `.context/praxis/templates/documentation/standard.md` | T-rec-4 commit-type selector guidance added to Step 5. |

**Total files changed**: 16 (3 new + 13 modified).

## Cross-Source Parity Re-Verification

| Check | Result |
|-------|--------|
| `sha256sum tests/fixtures/migrations/parity-cases.json` (host) | `3fac109963eae811e18bb6efd6234fe96c9218275cdfc8e8e00c11dada6fccf3` |
| `docker exec wce_premium_php_cli sha256sum /var/www/tests-fixtures/migrations/parity-cases.json` | `3fac109963eae811e18bb6efd6234fe96c9218275cdfc8e8e00c11dada6fccf3` |
| Byte-identical host vs container? | **YES** — bind-mount integrity intact, identical hash on both sides |
| Vitest verdict on parity fixtures | **PASS** — `npm run test -- --run` → 1964/1964 across 123 files (no regressions; runner refactor to named constants is symbol-level only, behaviour unchanged) |
| PHPUnit verdict on parity fixtures | **PASS** — `make test` → free 413/413 (1345 assertions); premium 235/235 (1260 assertions) |
| Byte-identical TS vs PHP output across all 18 fixture cases (16 prior + cases 13 & 14)? | **YES** — both runners pass; no production-runner edits in this review-fix; the M2 fix is symbol-level only |

The M2 change (TS-side named-constant export) is symbol-level only and does not affect the runner's output. The runner's emission of `'target-missing'` / `'target-is-array'` is now spelled `REASON_TARGET_MISSING` / `REASON_TARGET_IS_ARRAY` (same string values via `as const`), so all behaviour-level assertions remain green and the fixture parity is preserved byte-for-byte.

## Live Regression Fixture Re-Verification

No live-fixture work was required in this review-fix iteration (the review verdict for Appendix C was INTACT — `header-5.yaml` + posts 222 / 224 + pending-migrations baseline preserved throughout Phase 7.6). Spot-confirmed unchanged: the `header-5.yaml` file is not in this review-fix's git diff; posts 222 / 224 are not touched by any test in this scope.

## Validation Results (all gates)

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | **PASS** | tsc -b --noEmit clean |
| `npm run lint` | **PASS** | eslint . clean |
| `npm run test --` | **PASS** | 1964/1964 Vitest tests across 123 files |
| `npm run build:free` | **PASS** | clean, 2.54s |
| `npm run build:premium` | **PASS** | clean, 2.59s (main-BnvEEwi4.js 507.89 kB) |
| `make up && make isAccessible` | **PASS** | https://wp-component-editor.dev.tom-hopkins.com → HTTP 200 |
| `make test` | **PASS** | free 413/413 (1345 assertions); premium 235/235 (1260 assertions) |

All gates green.

## New Findings Surfaced During Fix (Not in Original Review)

None. The review-fix scope was constrained to M1 + M2 + the three lesson recommendations + the four template recommendations. No new code findings emerged during the remediation work. The Phase 7.7 carve-outs (Bug A / Bug B / Bug C) were intentionally NOT triaged in this scope per the human-decision contract.

## Notes for Orchestrator

- **Pre-existing untracked changes**: `praxis-future-plans.md`, `site/web/app/themes/sage/config/post-types/main.yaml`, and the `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.6-review/handoffs/index.yaml` already had pending modifications before this review-fix began. These were NOT touched by the review-fix and remain as the orchestrator left them.
- **Phase 7.7 carve-out**: the human-decision-result-1.md flagged three new bugs (Bug A mass-migration content-type dropdown; Bug B path search "no migrations found for main"; Bug C InactiveFieldsPanel `last:border-b-0` regression) to be authored as Phase 7.7 tasks (ifm-7.7-1, ifm-7.7-2, ifm-7.7-3) via lightweight create-tasks once ifm-7.6 review-fix + documentation complete. None of these were touched in this review-fix scope.
- **No git commits run** by this review-fix subagent per the standing lesson `agent-git-discipline` (weight 3) — orchestrator owns commits at phase-review close.

## Recommendation

Phase 7.6 review-fix is **complete**. All M1 + M2 remediation landed cleanly; all three lesson updates applied; all four template recommendations codified. Validation gates green across the board. Cross-source parity preserved byte-identically. Live regression fixture intact.

Proceed to the next step in the review-pipeline (documentation step) to record the progress session and finalise the phase's status. After documentation closes, the spec can proceed to `ifm-final-2` (active.yaml → completed.yaml move) per the original review's recommendation, with Phase 7.7's three carved bugs authored after the closure.
