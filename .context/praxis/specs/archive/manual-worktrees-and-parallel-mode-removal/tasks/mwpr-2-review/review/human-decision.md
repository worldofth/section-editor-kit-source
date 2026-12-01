# Human Decision — Phase 2 Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report is at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-2-review.md`. Phase 2 has one substantive implementation task (`mwpr-2-1`); the review's three-section spine plus the Phase 2-specific appendix sections (shell-script discipline, docker-layout grounding, refactor completeness, reshape pin-point parity, acceptance-criteria partial coverage, assumption-log audit) feed these three gates.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity (Section 1, plus the Phase 2-Specific Analyses appendix). Review them below.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Phase 2-specific appendix findings to consider** (these often map to severities above — list them here for visibility):

- **Shell-Script Discipline Audit** — [findings if any]
- **Docker-Layout Grounding Audit** — [findings if any]
- **Refactor-Completeness Audit** — [findings if any; orphan-reference sweep results]
- **Reshape Pin-Point Parity Audit** — [spot-check verdicts]
- **Acceptance-Criteria Partial-Coverage Audit** — [#3 / #6 / #7 / #13 status; deferred-to-runtime items]
- **Assumption Validation Log Audit (A1–A4)** — [row updates needed]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix for code and proceeds to documentation.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work or post-merge by the human smoke-test
- The overall structural quality of the shell-script reshape meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline runs review-fix for code remediation.

Use when:
- High-severity findings exist
- Refactor-completeness audit surfaced orphan references that need cleanup
- Shell-script discipline violations need correction before the human smoke-test
- Reshape pin-point divergences from the matrix need reconciliation
- Acceptance-criteria coverage gaps need addressing in code (rather than deferring to post-merge smoke-test)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The `mwpr-2-1` task is marked as `status: failed`. Human intervention is required before the pipeline can continue.

Use when:
- The existing `wt-discovery` worktree was modified (violates acceptance criterion #13)
- The refactor preserved old scripts alongside the new (violates the `refactors-replace` discipline at its core)
- Validation gates (type-check / lint / test / build) are red at review time
- Architectural problems undermine the spec's goals

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons to add, weight adjustments, summary rewrites, deprecations, merges. For Phase 2, the prescribed lesson was `refactors-replace`; the generator likely voluntarily applied `sweep-table-in-handoff`. The reviewer may have surfaced patterns worth promoting to lessons (e.g., shell-script-discipline-as-prompt-checklist, reality-grounding-via-static-context-for-aging-plans).

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. For Phase 2, the task author adapted `templates/generator/refactor.md`, `templates/evaluator/prompt.md`, and `templates/documentation/deviation.md` with five customisations recorded in `manifest.yaml`. The reviewer may have surfaced candidates such as: a `generator/shell-script.md` variant for shell-script reshape work, an evaluator pattern for shell-script structural-verification phases, or template-catalogue updates pointing future tasks toward the patterns Phase 2 demonstrated.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once you have responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify entries** → review-fix applies lesson index edits inline
- **Decision 3 Approve/Modify entries** → review-fix applies template catalogue updates inline

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

**Decision 1 APPROVE** → review-fix is SKIPPED for code (but still runs if Decision 2 or 3 has approved entries to apply). The pipeline proceeds to documentation in either case.

The orchestrator passes the human-decision handoff to the review-fix subagent at dispatch time so it knows the scoping is already decided. The review-fix subagent must honour the recorded decisions rather than re-asking the human for scope.
