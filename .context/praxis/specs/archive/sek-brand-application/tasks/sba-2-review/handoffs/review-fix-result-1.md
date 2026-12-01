# Review Fix: Phase 2 (sba-2-review)

step: review-fix
iteration: 1
date: 2026-07-10
review_report: ../../../reviews/phase-2-review.md
human_decision: human-decision-result-1.md
path: inline
progress_session: ../../../progress/session-008.md

## Scope (from human-decision-result-1.md)

APPROVE with fix-all: all code findings (M1, L1, L2, L3) as the report specifies, all lesson recommendations as written, all template recommendations as written. Inline execution path (metadata/config edits across 4 files + praxis lesson/template edits; no product source touched).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: phase-level `tasks_with_deviations` omits sba-2-1/sba-2-2 | Medium | Fixed | `tasks/index.yaml` roster → `[sba-2-1, sba-2-2, sba-2-3]`; `current_count: 1` unchanged (counts only `budget_counted: true`) |
| L1: sba-2-2 deviation[1] `pre_approved:false` yet `budget_counted:false` | Low | Fixed | Added `rationale:` note (annotate option) — verified-correct brief interpretation, no behavioural delta from intended end state, so budget-exempt |
| L2: duplicate Playwright projects (`kitchen-sink-*` vs `spot-check-*`) | Low | Fixed | Removed the redundant `kitchen-sink-free`/`kitchen-sink-premium` projects from `playwright.config.ts`; `spot-check-*` (no `testMatch`) already run every spec in those dirs → zero coverage lost |
| L3: dead `.vscode/settings.json` schema path | Low | Fixed | Removed the `schemastore.org/yamllint.json` → non-existent-path mapping + trailing comma; live schema mappings unchanged |

## Deferred Findings

None — all four findings fixed.

## L2 safety verification (coverage-preservation)

The removed `kitchen-sink-*` projects and the retained `spot-check-*` projects both pointed at `tests/e2e/{free,premium}` with NO `testMatch`, so each project ran the identical spec set. Removing the `kitchen-sink-*` pair drops no coverage: `spot-check-free`/`spot-check-premium` continue to run `kitchen-sink.spec.ts`, `migrations-*.spec.ts`, `inactive-fields.spec.ts`, `mass-migration-*.spec.ts`, and `spot-check-*.spec.ts`. Verified no live dependency on the removed project names — the only `--project=kitchen-sink-*` references are in immutable historical audit records under `tests/e2e/shared/*.md`; surviving `kitchen-sink-*` code references are fixture section handles (`kitchen-sink-premium.yaml`) and spec comments about those fixtures, unrelated to the project names. (`testMatch`-based separation was rejected: several specs — `migrations-*`, `inactive-fields`, `mass-migration-*` — belong to neither tier and would be orphaned, dropping coverage. The report diagnoses "pure duplication," and removal is the faithful cleanup.)

## Lesson Changes Applied

- `enumerate-then-reconcile-for-completeness-contracts`: weight 2 → 3 in `lessons/index.yaml`; detail-file **Validation** section rewritten to record the second same-spec application (Phase-2 closure zero-grep certification, reviewer-reproduced), promoting "repeated" → "established."

## Template Catalogue Changes Applied

- **Rec 1 (medium)** — `templates/generator/refactor.md`: new **Ledger-Authorised Rename Sub-Variant** section — `assigned_task`-column-as-authorisation contract + atomic-change-group discipline (handshake / three-layer env vars / PHP↔JS pairs / cross-language mirrors move in one commit) + mandatory pre-substitution token-vs-`assigned_task` cross-check (would have caught sba-2-1 iter-1's `WP_TESTS_LOAD_WPCE_PRO` cross-task bleed).
- **Rec 2 (high)** — `templates/evaluator/prompt.md`: two Search-Tool Discipline carve-outs — (a) in-container `docker exec` probes use `grep`/`grep -E` not `rg` (Alpine containers lack ripgrep — three sba-2-2 iterations rediscovered `rg: not found`); (b) completeness/closure sweeps over the project tree use the `git ls-files`-explicit-list form (or `--hidden`) so hidden dot-paths aren't silently skipped (sba-2-3 undercount). Reinforcing inline note added at the Phase-2b container env-var probe.
- **Rec 3 (low)** — `templates/generator/refactor.md`: new **Directory `git mv` Mechanics** subsection (empty-stub `rmdir` check + `.gitignore`-silently-drops-a-regenerated-file trap).
- **Composition diagram sync**: `templates/composition-diagram.md` `generator/refactor.md` subsection updated (What-it-contains prose + new "Suited for" bullet for total-rename phases + ledger-authorised-rename example) to reflect refactor.md's materially-extended applicability. The evaluator/prompt.md edits are internal search-tool discipline with no template-selection/applicability change — reviewed, no composition-diagram entry needed.

## Validation

- Type-check: PASS (`tsc -b --noEmit`, exit 0)
- Lint: PASS (`eslint .`, exit 0)
- JSON validity: `.vscode/settings.json` parses OK
- YAML validity: `tasks/index.yaml` + `lessons/index.yaml` parse OK
- `playwright.config.ts`: `@playwright/test` resolves; 4 projects declared (`setup-free`, `setup-premium`, `spot-check-free`, `spot-check-premium`)
- No `git commit` run — orchestrator owns commits.

## Files Changed

- `.context/praxis/specs/sek-brand-application/tasks/index.yaml` (M1 roster; L1 rationale)
- `.vscode/settings.json` (L3 dead mapping removed)
- `playwright.config.ts` (L2 duplicate projects removed)
- `.context/praxis/lessons/index.yaml` + `.context/praxis/lessons/enumerate-then-reconcile-for-completeness-contracts.md` (weight bump + validation rewrite)
- `.context/praxis/templates/generator/refactor.md` (Recs 1 + 3)
- `.context/praxis/templates/evaluator/prompt.md` (Rec 2)
- `.context/praxis/templates/composition-diagram.md` (refactor.md subsection sync)
- `.context/praxis/specs/sek-brand-application/progress/session-008.md` + `progress/index.yaml` (progress registration)

## Re-Review Recommendation

Re-review NOT required. All findings were non-blocking on an already-APPROVE phase — one Medium metadata edit and three Lows (two metadata, two pre-existing housekeeping) — and all fixes are mechanical config/metadata + praxis-infrastructure edits with no product-source runtime surface. Recommend the orchestrator present these findings + the APPROVE verdict to the human, then flip `sba-2-review` to `status: passed` (`requires_human_review: true`). Phase 3 (strings extraction) is then unblocked.

## Follow-on Suggestions (out of scope, not started)

None discovered beyond the remediated findings. L2's evaluator-template two-flavour design (kitchen-sink serial-chain vs spot-check independent, with distinct wall-clock budgets) is now moot on the project side since only the `spot-check-*` tier remains; if a future phase wants a genuine two-tier split it should add `testMatch` filters AND assign the currently-untiered specs (`migrations-*`, `inactive-fields`, `mass-migration-*`) to a tier — a design task, not a Phase-2 cleanup.
