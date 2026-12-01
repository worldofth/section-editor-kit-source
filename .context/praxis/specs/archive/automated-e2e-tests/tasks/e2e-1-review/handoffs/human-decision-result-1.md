---
task_id: e2e-1-review
phase: 1
iteration: 1
timestamp: 2026-05-07T16:00:00Z
---

# Human Decision Result: e2e-1-review

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES**

Scope: **Fix all** — every severity, every finding.

In-scope items for review-fix:
- **M1** — Promote Assumption Validation Log entries A1 and A3 from "Pending" to "Confirmed" in `.context/praxis/specs/automated-e2e-tests/spec.md`, citing the Phase 1 evidence (A1: `~/.cache/ms-playwright/` shared cache verified; A3: `vite.config.ts` and `playwright.config.ts` both exclude `.claude/parallel-worktrees/**`).
- **M2** — Resolve the deviation-tracking trail for the `@playwright/test` vs bare `playwright` pre-approved divergence: either add a `deviations` entry to e2e-1-1 in `tasks/index.yaml`, or document the convention (pre-approved planner divergences don't count toward the deviation budget) in the rules section / spec template. Pick whichever path is more consistent with the existing convention; if neither convention exists yet, choose one and document it.
- **L1** — Add a top-level `use: {}` placeholder block (or equivalent forward-looking comment) to `playwright.config.ts` indicating where Phase 2's storageState wiring will land.
- **L2** — Refresh the Phase 2 forward-reference comment in `playwright.config.ts:3` so it reads as a clear maintenance reminder ("Phase 2 will add the setup-* projects + per-project storageState; remove this comment when those land").
- **L3** — Add a brief documentation note (in spec.md, project-plan.md, or a README in `tests/e2e/`) recording the cache-versioning observation: `@playwright/test 1.59.1` and `agent-browser`'s `playwright-core 1.57.0` coexist in `~/.cache/ms-playwright/` because the cache is keyed by versioned subdirectory, so no collision is possible.

## Decision 2: Lessons

No lesson recommendations — proceeding.

## Decision 3: Template Catalogue

**TR1: Approve** — Add a "Baseline-Failure Triage" block (stash-test pattern) to `.context/praxis/templates/evaluator/prompt.md` and `.context/praxis/templates/evaluator/php-evaluator.md`. Codify a `baseline: true` schema field on validation result entries so evaluators can mark a failure as baseline (pre-existing, unrelated to the diff) without needing to invent the stash-test pattern on the fly. Use the e2e-1-1 evaluator's stash-test as the canonical example.

**TR2: Approve** — Add an optional "Known peer-dependency conflicts" section to `.context/praxis/templates/generator/general.md` for tasks installing packages requiring `--legacy-peer-deps` (or other peer-dep workarounds). Cite the e2e-1-1 case (`@wordpress/e2e-test-utils-playwright@1.45.0` peers against `@types/node@^20` while this project uses `@types/node@^24`).

**TR3: Approve** — Document in `tasks/index.yaml` convention (or the spec template) whether pre-approved planner divergences (i.e., divergences explicitly noted in the project-plan as deliberate substitutions) count toward the per-task deviation budget. Recommend they do **not** count — they are pre-approved at plan time, not discovered at runtime.

## Review-Fix Scope Summary

The review-fix step runs and addresses ALL of the following:

**Code edits (Decision 1):**
- M1: Update `spec.md` Assumption Validation Log (A1, A3 → Confirmed with citations)
- M2: Add deviation entry to `tasks/index.yaml` for e2e-1-1 OR document the pre-approved-divergence convention
- L1: Add `use: {}` placeholder (or comment) to `playwright.config.ts`
- L2: Refresh Phase 2 forward-reference comment in `playwright.config.ts:3`
- L3: Add cache-versioning note to spec.md / project-plan.md / tests/e2e/README

**Template edits (Decision 3):**
- TR1: Add Baseline-Failure Triage block + `baseline: true` schema field to evaluator templates (`prompt.md`, `php-evaluator.md`)
- TR2: Add "Known peer-dependency conflicts" optional section to generator template `general.md`
- TR3: Document pre-approved-planner-divergence vs deviation-budget convention in tasks/index.yaml convention or spec template

**Lesson edits (Decision 2):**
- None.
