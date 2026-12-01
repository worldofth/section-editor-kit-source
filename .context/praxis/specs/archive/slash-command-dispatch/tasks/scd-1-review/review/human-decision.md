# Human Decision Prompt — scd-1-review: Phase 1 review

This step pauses the pipeline for human review of Phase 1. The
orchestrator presents the review report's findings across three
sequential decision points. Complete all three before the orchestrator
proceeds.

The Phase 1 review report includes two appendices after Section 3:
Appendix A (Behavioural Smoke Test Verification) and Appendix B
(Cross-Source Parity Re-Audit). The human should read those appendices
before issuing Decision 1; Appendix A names five live invocations
whose outcomes are load-bearing for the APPROVE / REQUEST_CHANGES /
BLOCK call.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review
them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Behavioural smoke test (from Appendix A):**

Before issuing Decision 1, the human should run the five invocations
the review report's Appendix A enumerated. Run each from a FRESH
Claude Code session in this project (open a new session; do not run
them inside the current review session, which sees the orchestrator's
context). For each, record what happened:

1. `/praxis create-spec` — did the create-spec route's Phase 1
   dialogue begin without inference-layer interference?
2. `/discovery discovery wp-component-editor` — did the discovery
   orchestrator run against `wp-component-editor` without routing
   through praxis?
3. `/praxis` alone — was the route catalogue presented?
4. `/discovery` alone — was the route catalogue presented?
5. `/praxis fubar` — did dispatch fail fast with the catalogue?

The smoke-test outcomes inform whether assumptions A1, A3, A5
validate. If any invocation exhibits the predicted-failure mode, the
right call is REQUEST_CHANGES or BLOCK, not APPROVE.

### Options

**APPROVE** — No code issues need fixing. All five smoke-test
invocations behaved as expected. The pipeline advances past
review-fix to documentation, which advances `current_phase` to 2.

Use when:
- No critical or high-severity findings exist.
- All five smoke-test invocations passed.
- Cross-source parity (Appendix B) is clean.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the
review-fix step for code remediation.

Use when:
- High-severity findings exist.
- One or more smoke-test invocations exhibited inference-layer
  interference, mis-routing, empty-arg guessing, or unknown-route
  autocomplete.
- Cross-source parity violations were found in Appendix B.

Note: "Fix all" means every severity level — high, medium, and low.

**BLOCK** — Critical issues must be resolved immediately. The most
relevant task is marked as `status: failed`. Human intervention is
required before the pipeline can continue.

Use when:
- A1, A3, or A5 was clearly invalidated by the smoke test (the
  in-prompt directive exists but the harness still inserts inference,
  or mis-routes, or autocompletes).
- A path-traversal or command-injection vector exists in either
  dispatch skill body.
- A cross-source parity violation affects dispatch correctness.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale and the smoke-test
  outcomes ("smoke test: all five invocations behaved as expected").
- `REQUEST_CHANGES` — optionally specifying which findings to address
  ("REQUEST_CHANGES: smoke-test invocation 5 autocompleted instead of
  failing fast; fix the unknown-route branch in praxis.md").
- `BLOCK` — with a brief explanation of what must be resolved.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to
add, weight adjustments to existing lessons, summary rewrites,
deprecations, or merges. Phase 1 prescribed two existing lessons
(`conversational-vs-autonomous` and `handoff-runtime-read`); the
review's Section 2 may suggest a new lesson capturing the
deterministic-dispatch-vs-dynamic-execution split (the spec's
Lesson Recommendations section names this candidate but defers
authoring to Phase 3).

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and
your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond:
`No lesson recommendations — proceeding.`

Note: the spec explicitly names `deterministic-dispatch-vs-dynamic-execution`
as a Phase-3 lesson-authoring deliverable (it is part of scd-3-2). Any
Phase 1 review recommending the same lesson be authored now is
duplicating Phase 3's scope; deferring to Phase 3 is the right call.

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new
patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report
here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 3)

List each recommendation by its identifier or short description and
your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond:
`No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the
orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step
  for code remediation.
- **Decision 1 APPROVE** → skips review-fix; advances to documentation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson
  index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template
  catalogue updates.

All three decisions feed into a single review-fix step. "Fix all" in
any decision means every item in that category, regardless of
severity or scope.

The documentation step runs regardless of the human-decision path; it
is the single writer of this task's status to `tasks/index.yaml` and
the progress session to `progress/index.yaml`.
