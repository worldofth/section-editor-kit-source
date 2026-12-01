## Session 2 - 2026-06-30T00:00:00Z

### Task: ar-1-review - Phase 1 review — subprocess hygiene
**Status**: passed
**Complexity**: 1hr

### What was done

The Phase 1 review evaluated the single implementation task `ar-1-1` (uniform `execSync → execFileSync` conversion across the two premium e2e specs, container-name decoupling to shared config, and lesson fold) and produced an APPROVE recommendation with two out-of-scope Low findings. The human reviewed the findings and verdicts and chose REQUEST_CHANGES, scoped to fix both Low findings (L1 and L2) in two sibling premium specs and to apply two template catalogue recommendations (T1 and T2). The review-fix step executed the human's decisions inline: L1/L2 fixes were applied to both sibling specs (imports added, local consts deleted, references repointed, stale comments corrected); T1/T2 template recommendations were applied to `templates/evaluator/prompt.md` and `templates/generator/general.md` with composition-diagram kept in sync. Validations (type-check, lint, residue sweeps) all passed clean. With both Low findings remediated and template recommendations applied, the review verdict after remediation is a clean pass, completing Phase 1.

### Decisions Made

- **Decision 1: Code Findings (REQUEST_CHANGES)** — The human approved fixing both Low findings L1 and L2 in the two sibling premium specs (`migrations-content-type-tabs.spec.ts` and `mass-migration-content-type-scope.spec.ts`). These files had not been included in `ar-1-1`'s original scope (they already use `execFileSync` with no injection surface) but were identified as needing the container-name decoupling lesson applied suite-wide. This choice extends the `docker-exec-container-name-hardcoding-coupling` lesson across the entire premium e2e spec suite. The review-fix step executed the scope fully: imported `DOCKER_CLI_CONTAINER_PREMIUM` in both files, deleted the hardcoded local `DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` literals, repointed all `execFileSync` sites to the shared import, and corrected stale comments that had previously framed the hardcoded container as the convention. Post-fix validations (type-check, lint, zero-residue sweep) confirmed the changes landed cleanly.

- **Decision 2: Lessons (No-op)** — The human reviewed the review's Section 2 lesson recommendations and approved holding the lesson state as-is: `subprocess-injection-via-args-array` at weight 3 (just promoted by `ar-1-1`), `test-docker-exec-discipline` at weight 1 (newly authored by `ar-1-1`), no merges or deprecations. No further lesson changes required.

- **Decision 3: Template Catalogue (Approve T1 and T2)** — The human approved both template recommendations. T1 targets `templates/evaluator/prompt.md`: for `;`-chained negative (must-be-zero) `rg` sweeps, append a visible completion marker (`; echo SWEEP_DONE`) or capture `$?` so zero-match success is distinguishable from silent errors. T2 targets `templates/generator/general.md`: for mechanical conversions across large multi-block files, include a structured block/test-body inventory with line ranges in the runtime-read list so the generator targets each Edit confidently. Both were applied inline by review-fix; composition-diagram.md was kept in sync with new Template Reference entries and updated rolling-summary descriptions.

This matters because the REQUEST_CHANGES route extends the scope to achieve full suite-wide consistency on the container-name decoupling, validates that the remediation held its quality gates, and inches the template catalogue closer to the lived reality of large-file conversions and evaluator verification patterns.

### Validations

- **Type-check**: PASS (exit 0, clean)
- **Lint**: PASS (exit 0, clean)
- **Residue sweeps**: PASS (zero matches for `execSync(`, `DOCKER_PREMIUM_CLI`, `wce_premium_php_cli` in the fixed files)
- **Shared import check**: PASS (both fixed files import `DOCKER_CLI_CONTAINER_PREMIUM` from shared config)

### Issues encountered and fixed

None. The review-fix step executed the human's scope verbatim with no ambiguities or validation failures. Both spec files accepted the edits cleanly; the template files were modified and composition-diagram.md was kept in sync as required. Post-remediation validation confirms zero residue and all changes landed.

### Learnings

- **REQUEST_CHANGES on out-of-scope findings can be the right call when the scope boundary itself is a design choice.** The original `ar-1-1` was scoped to the two injection-vulnerable specs; the human's choice to extend the container-name decoupling lesson to the sibling specs (which have no injection surface but carry the same hardcoded literal) treats consistency as a higher-order goal than strict scope isolation. The fact that this required no new safety work — only decoupling — made it a clean leverage point.

- **Template recommendations flow naturally from single-task phases.** With only `ar-1-1` to evaluate, the template feedback (zero-match sweep signalling, block inventories for large-file conversions) emerged as robust, lived concerns rather than abstract guidance. The composition-diagram update keeps the recommendations anchored to specific tasks and dates.

### Lessons Applied

- `subprocess-injection-via-args-array` — Approved at weight 3 (unchanged); the lesson remains the core driver for uniform `execFileSync` discipline. No changes to the fold.
- `docker-exec-container-name-hardcoding-coupling` — Now applied suite-wide across all four premium e2e specs (the original two plus the two siblings fixed by review-fix). The lesson is now complete across the intended scope.
- `premium-suite-default-test` — Reconfirmed: the premium e2e suite remains unreachable in the deterministic gates (type-check, lint, sweeps), with no false claims of a run. Honest reporting preserved.
- `test-failures-never-out-of-scope` — Vacuously satisfied: no baseline failures surfaced; both type-check and lint clean on first run.
- `sweep-table-in-handoff` — The original sweep table stands; no new table needed for the review-fix fixes (L1/L2 were straightforward edits, not converted sites).

### Next action

Phase 1 is now complete. The next task is `ar-2-1` (Phase 2: Error-surfacing consistency), which has no Phase 1 dependencies and can proceed immediately.

---
