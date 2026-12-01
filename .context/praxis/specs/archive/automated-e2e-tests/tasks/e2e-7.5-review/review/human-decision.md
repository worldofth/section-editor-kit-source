# Human Decision Prompt — e2e-7.5-review

This step pauses the pipeline for human review. The orchestrator presents the Phase 7.5 review report's findings across three sequential decision points (per `templates/review/human-decision.md`). The three decision gates correspond to the report's three-section spine plus a fourth implicit consideration unique to Phase 7.5: the A10 validation outcome (which feeds into Decision 1's overall framing).

---

## Decision 1: Code Findings

The Phase 7.5 review report contains code findings organised by severity. Review them below, then respond with one of three options.

**Present findings from the review report's Section 1 and the Phase 7.5-Specific Analyses appendix here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
  - Note: a MISSED A10 verdict from e2e-7.5-6 is a Critical finding by Phase 7.5's discriminator
  - Note: any UNRESOLVED Phase 7 finding (C1 / C2) is a Critical finding
- **High** — [list high-severity findings, or "None"]
  - Note: a PARTIALLY CAUGHT A10 verdict surfaces here as a High finding
- **Medium** — [list medium-severity findings, or "None"]
  - Note: closure-task quality issues, asymmetries, or moderate residual gaps surface here
- **Low** — [list low-severity findings, or "None"]

### A10 Validation Outcome (Phase 7.5-specific framing)

The Phase 7.5-Specific Analyses appendix's "A10 Validation Outcome" section is the load-bearing data for this decision. Cite the catch verdict from `regression-test-evidence-rerun.md`:

- **CAUGHT** verdict: APPROVE is the natural choice — the spec's central thesis is empirically confirmed.
- **PARTIALLY CAUGHT** verdict: REQUEST_CHANGES with route to Phase 8 follow-up — the closure is functional but asymmetric.
- **MISSED** verdict: BLOCK is the natural choice — Phase 7.5's structural-gap closures didn't reach the regression's failure path; the spec's central thesis is unvalidated despite the effort.

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- A10 verdict is CAUGHT
- All five Phase 7 findings (C1, C2, H1, H2, M2) closed cleanly
- No critical or high-severity findings introduced in Phase 7.5
- All cross-task dependency assumptions held

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- A10 verdict is PARTIALLY CAUGHT (asymmetry between environments)
- High-severity findings exist that should be addressed before phase closure
- Phase 7 findings closed weakly (e.g., M2 small-fix path was taken with quality concerns)
- Specific code-findings would compound in Phase 8 if left

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately.

Use when:
- A10 verdict is MISSED (the spec's central thesis is unvalidated; route to Phase 7.6 closure)
- A Phase 7 Critical finding regressed during Phase 7.5 work
- Critical security / data-loss / authentication-bypass issues introduced
- The cumulative Phase 7.5 closure work has introduced architecturally unsound patterns

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Phase 7.5-specific lesson candidates that may emerge:

- New lesson candidate: "deliberate-regression-audit-rerun-after-closure" — the pattern of re-running an audit after closure tasks land to validate the closure was empirically achieved. Could become a process lesson if applicable beyond this spec.
- New lesson candidate: "factory-vs-singleton-binding-distinguisher" — the pattern of empirically distinguishing factory and singleton bindings via `spl_object_hash` probes. Could become an architecture lesson.
- Weight adjustment candidates: lessons heavily applied during Phase 7.5 (data-layer-context-flow, fixture-isolation-for-round-trip-tests, out-of-scope-validation, acceptance-criteria) may merit weight increases if the phase's experience reinforces their importance.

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

The review report's Section 3 may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Phase 7.5-specific template candidates that may emerge:

- `generator/playwright-deliberate-regression-audit-rerun.md` — a sibling to `playwright-deliberate-regression-audit.md` for re-running an existing audit after closure tasks land. The procedure differs (mandated candidate, mandated revert mechanism, expected verdict flip).
- `generator/static-context-design-for-phase-closure.md` — a meta-pattern for static context files that capture finding-text + closure-runbook + comparison-matrix for closure tasks.
- Updates to existing templates based on Phase 7.5's experience.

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

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 1 APPROVE** → skips review-fix; documentation step closes the phase
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates
- **Decision 1 BLOCK** → most relevant task is marked `status: failed`; Phase 7.5 closure is blocked pending human-defined remediation (likely a Phase 7.6 sub-phase)

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step always runs and is the single writer of the review task's status to `tasks/index.yaml` plus the progress session in `progress/index.yaml`. Per `documentation/review.md`, the `task_status_intent` value is:

- APPROVE → status: passed, failure_count unchanged
- REQUEST_CHANGES after successful review-fix → status: passed
- REQUEST_CHANGES with unresolved findings → status: failed
- BLOCK → status: failed
