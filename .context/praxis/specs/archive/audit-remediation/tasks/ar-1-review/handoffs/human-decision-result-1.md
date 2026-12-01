---
decision_1_code_findings: REQUEST_CHANGES
decision_1_scope: "Fix both Low findings (L1 and L2)"
decision_2_lessons: "No additional lesson recommendations — approved as-is (no-op; the ar-1-1 lesson fold stands)"
decision_3_template: "Approve T1 and T2"
route: review-fix
---

# Human Decision — Phase 1 review (audit-remediation)

## Decision 1: Code Findings — REQUEST_CHANGES (fix all Lows)

The human reviewed the Phase 1 review report (`reviews/phase-1-review.md`, recommendation APPROVE)
and chose **REQUEST_CHANGES**, scoped to fix **both Low findings**:

- **L1** — Import the shared `DOCKER_CLI_CONTAINER_PREMIUM` from `tests/e2e/shared/docker-config.ts`
  in the two sibling premium specs and delete their local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';`:
  - `tests/e2e/premium/migrations-content-type-tabs.spec.ts` (local const ~line 76)
  - `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` (local const ~line 64)
  Repoint every `execFileSync` site in those files from the local const to the shared import.
- **L2** — Update the now-stale convention comment in
  `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` (~lines 60-64) to name the
  shared-config source instead of framing the hardcoded const as the intentional convention.

No injection surface exists in these files (they already use `execFileSync` with args arrays);
this is the `docker-exec-container-name-hardcoding-coupling` lesson applied suite-wide.
Validations after the fix: type-check, lint (the spec-file surface; no app-source change).

## Decision 2: Lessons — No additional recommendations

The review's Section 2 recommended no further lesson changes beyond the fold already delivered in
ar-1-1 (hold `subprocess-injection-via-args-array` at weight 3, `test-docker-exec-discipline` at
weight 1). Human approved — nothing to apply.

## Decision 3: Template Catalogue — Approve T1 and T2

- **T1 (Approve)** — `templates/evaluator/prompt.md`: when prescribing a `;`-chained negative
  (must-be-zero) `rg` sweep, instruct the evaluator to append a visible completion marker
  (`; echo SWEEP_DONE`) or capture `$?` per invocation, so a zero-match success is distinguishable
  from a silently-errored command.
- **T2 (Approve)** — `templates/generator/general.md`: for mechanical conversions across large
  multi-block files, suggest the task author include a structured inventory (block/test-body names
  + approximate line ranges) in the runtime-read list so the generator targets each Edit confidently.

Both T1 and T2 are to be applied inline by the review-fix step.
