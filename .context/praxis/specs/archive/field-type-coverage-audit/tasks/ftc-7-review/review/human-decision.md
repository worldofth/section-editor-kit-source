# Human Decision: Phase 7 Review

This step pauses the pipeline for human review of the Phase 7 review report. The orchestrator presents the findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The orchestrator reads the review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-7-review.md` and populates the placeholders below with the actual findings before presenting to the human.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. The orchestrator surfaces them below.

**Findings from the review report:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### The Canonical BLOCK Candidate for Phase 7

If the review's Appendix A.2 (Test Inversion Verification) surfaced a Critical finding around silent test deletion, that is the canonical BLOCK case for Phase 7. A silent deletion means the four "empty-search gate" tests were removed instead of inverted, evaporating the unit-level regression-net for the fix. The fix still works in the browser, but a future revert would not be caught by Vitest. The remediation is to restore the inverted tests (not the original buggy assertions) — review-fix can do this in scope.

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- A.2 verification passed cleanly (the four tests were inverted, not deleted)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- A.1 / A.3 / A.4 / A.5 / A.6 surfaced verification failures
- A.2 surfaced an inversion direction error (assertion not flipped) but not a silent deletion

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless explicitly scoped which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (`ftc-7-1`) is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- A.2 surfaced a silent-deletion finding (the regression-net is gone)
- The `enabled: false` test was deleted (load-bearing test removed)
- Validation gates are failing on the post-fix code (type-check, lint, test, build — none should fail at this point)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M2")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations.

**Lesson recommendations from the review report:**

- [list each recommendation, or "None"]

### Expected Section 2 Patterns for Phase 7

Two observations the reviewer may surface in Section 2:

1. **Controlled-promise pattern for loading-state assertions** — the new loading-state tests (`exposes loading=true during in-flight empty-search fetch`) use a controlled-promise pattern (`let resolveFetch; const promise = new Promise(r => resolveFetch = r); mockReturnValueOnce(promise)`) to keep the fetch in flight while asserting `loading=true`. If this pattern is novel relative to existing tests in the codebase, it may warrant a small lesson or a one-line addition to `mock-referential-stability.md`'s applicability examples. Candidate for **Approve** if the reviewer surfaces it.

2. **`discovery-first-scope-expansion-vs-phase-boundary-deferral` weight observation** — if Assumption A1 surfaced a real SearchCombobox gap and the generator fixed it in scope, this is the lesson's third or fourth successful application across the spec. May warrant a weight increment (currently 3, could go to 4). If A1 was already satisfied (the expected case), the lesson's application is a no-op and no weight change is warranted. Candidate for **Skip** in the no-op case.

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

The review report's Section 3 may contain template catalogue recommendations.

**Template catalogue recommendations from the review report:**

- [list each recommendation, or "None"]

### Expected Section 3 Patterns for Phase 7

One observation the reviewer may surface in Section 3:

1. **Test-inversion contract pattern** — ftc-7-1's prompt's Test Inversion Contract section (explicit before-and-after assertion examples, "INVERTED not deleted" boundary, naming the four exact line ranges to flip) is reusable for any future bug-fix task whose deliverable inverts existing tests that codified the bug. Candidate addition to `templates/generator/react-component.md`'s "non-JSX edge cases" section, or as a new dedicated `templates/generator/bug-fix-with-test-inversion.md` template. If the reviewer surfaces it as a Section 3 recommendation, the resolution paths are: (a) Approve as an addition to the existing react-component.md, (b) Approve as a new dedicated template, or (c) Skip if the reviewer believes the pattern is too specific to recur. Candidate for **Approve** as react-component.md addition (lower-cost path).

2. **Bundle Freshness Check inside evaluator's browser phase** — ftc-7-1's evaluator prompt embeds a Bundle Freshness Check (`stat -c` timestamps) inside Phase 2 before the agent-browser scenarios run. If the reviewer surfaces this as reusable for future hook-fix tasks with browser validation, it may warrant codifying as a named subsection of `templates/evaluator/prompt.md`'s "Pre-Dispatch Environmental Checks" block. The existing weight-5 lesson already prescribes the discipline; the evaluator-template codification would make it easier to discover. Candidate for **Approve**.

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

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 1 APPROVE with empty Decision 2 + Decision 3** → review-fix is skipped (no work for it to do); documentation step runs directly
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The closure-phase sidebar is NOT applicable here — this is a phase review, not a full-spec review. (The closure-phase sidebar applies only to `ftc-review-full` at the end of the spec.)
