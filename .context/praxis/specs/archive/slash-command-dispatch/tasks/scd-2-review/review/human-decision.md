# Human Decision Prompt — scd-2-review: Phase 2 review

This step pauses the pipeline for human review of Phase 2. The
orchestrator presents the review report's findings across three
sequential decision points. Complete all three before the
orchestrator proceeds.

The Phase 2 review report includes two appendices after Section 3:
Appendix A (Behavioural Re-Test Verification) and Appendix B (Three
Cross-Reference Audit). The human should read those appendices
before issuing Decision 1; Appendix A names the five invocations
whose post-Phase-2 outcomes are load-bearing for the APPROVE /
REQUEST_CHANGES / BLOCK call, and Appendix B records the audit
outcomes that confirm the protocol deletion is structurally
complete.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity.
Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Behavioural re-test (from Appendix A):**

Before issuing Decision 1, the human should re-run the five Phase 1
invocations the review report's Appendix A enumerated. Run each
from a FRESH Claude Code session in this project (open a new
session; do not run them inside the current review session, which
sees the orchestrator's context). For each, record what happened:

1. `/praxis create-spec` — did the create-spec route's Phase 1
   dialogue begin without inference-layer interference, AND
   without any newly-surfacing dependency on the deleted protocol
   prose?
2. `/discovery discovery wp-component-editor` — did the discovery
   orchestrator run against `wp-component-editor` without routing
   through praxis, with no protocol-deletion regression?
3. `/praxis` alone — was the route catalogue presented, AND did
   the rewritten `routes.md` opening paragraph read coherently as
   part of the catalogue listing?
4. `/discovery` alone — same as 3, with discovery's catalogue
   (and the surviving `## Status` H2 unchanged).
5. `/praxis fubar` — did dispatch fail fast with the catalogue?

The re-test outcomes inform whether assumptions A2 and A4
validate. Phase 1's invocations should still succeed exactly as
they did at end-of-Phase-1; regression in any one means a
load-bearing dependency was missed.

**Cross-reference audit (from Appendix B):**

Appendix B's narrow grep (the four edited files) and broader grep
(all of `.frameworks/` and `.claude/`) confirm structural
completeness. Zero hits across both is the expected outcome.
Any non-zero hit on the broader grep is an A4 invalidation and
likely a REQUEST_CHANGES or BLOCK trigger.

### Options

**APPROVE** — No code issues need fixing. All five re-test
invocations behaved as expected. Appendix B's audits returned
zero hits. The pipeline advances past review-fix to
documentation, which advances `current_phase` to 3 and updates
`next_task` to `scd-3-1`.

Use when:
- No critical or high-severity findings exist.
- All five re-test invocations passed (no regression from
  end-of-Phase-1).
- Appendix B's narrow + broader greps both returned zero hits.
- Cross-source parity for the two `routes.md` opening paragraphs
  is clean.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues
to the review-fix step for code remediation.

Use when:
- High-severity findings exist.
- Appendix B's broader grep surfaced surviving inference-layer
  vocabulary the narrow audit did not anticipate.
- A cross-source parity violation surfaced in scd-2-3.
- CLAUDE.md line-count is outside 19-23.
- A surviving section (Framework Registry, Framework and Context
  Convention, Project Pointers, Tools, or any `routes.md`
  catalogue body) drifted from its pre-edit form.

Note: "Fix all" means every severity level — high, medium, and
low.

**BLOCK** — Critical issues must be resolved immediately. The
most relevant task is marked as `status: failed`. Human
intervention is required before the pipeline can continue.

Use when:
- A2 or A4 was clearly invalidated by the re-test (a Phase 1
  invocation that previously worked now fails because of a
  Phase 2 edit).
- A load-bearing cross-reference to the deleted protocol still
  exists somewhere the audit reached.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale and the re-test
  outcomes ("re-test: all five invocations behaved as expected;
  Appendix B greps clean").
- `REQUEST_CHANGES` — optionally specifying which findings to
  address ("REQUEST_CHANGES: Appendix B broader grep surfaced
  `routing protocol` hit in
  `.frameworks/praxis/routes/work-next/SKILL.md:12`; remediate
  that file in review-fix").
- `BLOCK` — with a brief explanation of what must be resolved.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons
to add, weight adjustments to existing lessons, summary rewrites,
deprecations, or merges. Phase 2 prescribed two existing lessons
(`refactors-replace` and `cross-source-schema-parity`); the
review's Section 2 may suggest weight adjustments or new
companion lessons surfaced by Phase 2's experience.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by its identifier or short description
and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond:
`No lesson recommendations — proceeding.`

Note: the spec explicitly names
`deterministic-dispatch-vs-dynamic-execution` as a Phase 3
lesson-authoring deliverable (it is part of scd-3-2). Any Phase 2
review recommending the same lesson be authored now is
duplicating Phase 3's scope; deferring to Phase 3 is the right
call.

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations:
new patterns to add, modifications to existing patterns, or
deprecations. Phase 2's three tasks all used
`generator/skill-implementation.md` adapted to a delete-and-rewrite
shape; if the adaptation pattern recurs (Phase 3 is markdown sweep
work and may reach for the same shape), Section 3 may propose
codifying it as a catalogue variant.

**Present template catalogue recommendations from the review
report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 3)

List each recommendation by its identifier or short description
and your verdict:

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

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix
  step for code remediation.
- **Decision 1 APPROVE** → skips review-fix; advances to
  documentation.
- **Decision 2 Approve/Modify** entries → review-fix applies
  lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies
  template catalogue updates.

All three decisions feed into a single review-fix step. "Fix all"
in any decision means every item in that category, regardless of
severity or scope.

The documentation step runs regardless of the human-decision
path; it is the single writer of this task's status to
`tasks/index.yaml` and the progress session to
`progress/index.yaml`. On APPROVE, documentation advances
`current_phase` from 2 to 3 and sets `next_task` to `scd-3-1`.
