# Review Fix: Phase 1

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1 | Medium | Fixed | Updated `spec.md` Assumption Validation Log entries A1 and A3 from "Pending" to "Confirmed" with Phase 1 evidence citations. A1 cites Playwright 1.59.1 + shared `~/.cache/ms-playwright/` cache with both `chromium-1217` (current) and `chromium-1208` (prior agent-browser); A3 cites `wp-component-editor.php:24,30` literal `apply_filters('wpce/theme_directory', get_template_directory())` + 543 green PHP tests across both suites. |
| M2 | Medium | Fixed | Resolved deviation-tracking trail by aligning with TR3. Added a `deviations` entry to e2e-1-1 in `tasks/index.yaml` with `description`, `pre_approved: true`, `rationale`, and `budget_counted: false`. Documented the convention in the rules section + a new `convention_note` field on `deviation_tracking`. |
| L1 | Low | Fixed | Added a top-level `use:{}` placeholder comment block to `playwright.config.ts` indicating Phase 2 will leave the top-level `use:` as-is and add per-project `storageState` paths under each project's own `use:` block (since `storageState` must vary per environment). |
| L2 | Low | Fixed | Refreshed Phase 2 forward-reference comment at `playwright.config.ts:3` as a clear `MAINTENANCE REMINDER` calling out exactly what Phase 2 (e2e-2-1) will add and instructing future maintainers to remove the comment when those land. |
| L3 | Low | Fixed | Added a "Cache-versioning observation (A1 supplement, Phase 1 e2e-1-review)" paragraph to `spec.md` immediately under the Assumption Validation Log block, recording the `@playwright/test 1.59.1` vs agent-browser `playwright-core 1.57.0` coexistence in `~/.cache/ms-playwright/` (versioned subdirectories prevent collision). |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| (none) | — | Decision 1's verdict was REQUEST_CHANGES with "fix all" scope; every M and L finding was in scope and is now fixed. |

## Lesson Changes Applied

- None. Decision 2 from human-decision-result-1.md said "No lesson recommendations — proceeding."

## Template Catalogue Changes Applied

- **TR1** — Added a "Baseline-Failure Triage (Stash-Test Pattern)" section to both `.context/praxis/templates/evaluator/prompt.md` and `.context/praxis/templates/evaluator/php-evaluator.md`. The section codifies the five-step stash-test (`git stash` → re-run → compare → `git stash pop` → set `baseline: true`) plus when-to-run / when-to-skip guidance.
- **TR1 (schema)** — Added a `baseline` (optional, default `false`) field to the `errors` schema in `.context/praxis/templates/handoff/evaluator-result.md`, with a sibling-of-`output` placement. Documented the field in the "Errors" subsection and updated the "overall" status field's exception clause to reflect the baseline-failure verdict semantics.
- **TR1 (verdict rules)** — Updated the Verdict Rules table in both evaluator templates to add a "Failed checks all classified `baseline: true`, no qualitative issues → `pass` (with baseline acknowledgement)" row plus an explicit Baseline-failure exception note covering mixed cases.
- **TR2** — Added an optional "Known peer-dependency conflicts (npm install)" section to `.context/praxis/templates/generator/general.md`. The section pre-populates a placeholder block for task authors who know the conflict at task-creation time, plus a runtime fallback for when the prompt did not pre-flag (read error → identify peer → retry with `--legacy-peer-deps` → document in handoff Deviations). Cites the canonical e2e-1-1 case (`@wordpress/e2e-test-utils-playwright@1.45.0` peering against `@types/node@^20` while project uses `@types/node@^24`).
- **TR3** — Documented the pre-approved-planner-divergence-vs-deviation-budget convention in `tasks/index.yaml` for this spec: added a new rule to `meta.rules` and a `convention_note` field under `deviation_tracking`. The convention: pre-approved planner divergences appear in per-task `deviations` arrays with `pre_approved: true` for audit-trail clarity, but do NOT increment `deviation_tracking.current_count` because they are settled at plan time, not discovered at runtime. M2's resolution (the `e2e-1-1.deviations` entry) is aligned with this convention.

### Composition Diagram Sync

Updated `.context/praxis/templates/composition-diagram.md` in three places:

- `evaluator/prompt.md` subsection — added a bullet noting the new Baseline-Failure Triage block, the `baseline: true` schema field, and the symmetry with `out-of-scope-validation`.
- `evaluator/php-evaluator.md` subsection — added a parallel bullet noting the same triage block applies to `php-test`-driven failures.
- `generator/general.md` subsection — added a sentence noting the optional Known peer-dependency conflicts section with a one-line cite of the e2e-1-1 case.

The sync was needed because TR1/TR2 added new pattern blocks to existing templates that future `create-next-task` runs should be aware of when composing prompts. No new template files were created; no template files were renamed or removed; no template's purpose changed. The Template Reference list and per-category subsections still agree.

## Validation

| Check | Status | Notes |
|-------|--------|-------|
| type-check | FAIL (baseline) | Same `@testing-library/dom` peer-dep gap as commit `37cf861d`; ~199 errors confined to `src/**/*.test.tsx`. None of my edits touched `src/`, `tsconfig.json`, or `package.json` — failure set unchanged from review-confirmed baseline. |
| lint | PASS | `eslint .` clean. |
| test | (not re-run) | Identical baseline as type-check; same root cause (Vitest fails to import `@testing-library/dom` at module load). My edits do not affect TypeScript compilation or Vitest discovery. |
| build | FAIL (baseline) | `tsc -b` step fails with the same TS2305/TS7006 errors as type-check; vite build never runs. Identical to review-confirmed baseline. |
| php-test | PASS | Free 377 tests / 1278 assertions OK + Premium 166 tests / 612 assertions OK = 543 / 1890 total. Identical to review-confirmed result. |

The four TS-side failures are the pre-existing baseline reported in `phase-1-review.md` (Validation Results table). My edits in this review-fix pass touched only:
- `spec.md` (markdown, A1/A3 rows + cache-versioning observation paragraph)
- `tasks/index.yaml` (YAML, rules + deviation_tracking + e2e-1-1 deviations)
- `playwright.config.ts` (comment-only edits, no runtime behaviour change)
- `.context/praxis/templates/evaluator/prompt.md`, `php-evaluator.md`, `handoff/evaluator-result.md`, `generator/general.md`, `composition-diagram.md` (template content, no project source code)

None of these can affect the TypeScript baseline. The baseline classification holds; the diff did not introduce new failures.

## Recommend Re-Review

Recommend the orchestrator run `phase-1-re-review.md` to verify the M1/M2/L1/L2/L3 remediation lands cleanly and to confirm TR1/TR2/TR3 template edits read as intended. The original findings were all Medium / Low severity (zero Critical, zero High), so re-review is light-touch — primarily a structural read-through of the five edited files (`spec.md`, `tasks/index.yaml`, `playwright.config.ts`, the two evaluator templates) plus a confirmation that the composition diagram still satisfies the sync invariants.
