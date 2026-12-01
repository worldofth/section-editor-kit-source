# Human Decision — lpl-4-review: Phase 4, Reference implementation + live validation

This step pauses the pipeline for human review. The orchestrator runs it in the MAIN conversation
thread (not a subagent), reads the review report at `{spec_path}/reviews/phase-4-review.md`, and
presents the findings across three sequential decision points. Complete all three before the
orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md` — the
three-gate structure is intact; Decision 1 additionally surfaces the two appendix verdicts and,
conditionally, the A3/A7 Review-Trigger resolution.

---

## Decision 1: Code Findings

Present the findings from the review report, grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high findings, or "None"]
- **Medium** — [list medium findings, or "None"]
- **Low** — [list low findings, or "None"]

Also surface, inline at this gate (from the `## Phase 4-Specific Analyses` appendix):

- **Road-test reality verdict** — the review's independent agent-browser pass: contract
  fidelity of the reference implementation observed live (destroy-attached → init-attached,
  reorder zero-lifecycle with state survival, multi-root set behaviour), the theme-bundle
  freshness confirmation, and the per-criterion MET/UNMET calls.
- **Per-assumption verdict table** — A1 / A3 / A6 / A7, each with the handoff verdict, the
  review's evidence-quality assessment, and concurrence.

### A3/A7 Review-Trigger resolution (ONLY when a challenge is recorded)

If lpl-4-1's evidence records **A3 CHALLENGED** (temp-wrapper measurements unusable) and/or
**A7 CHALLENGED** (the fallback is not an acceptable degraded mode), the spec's Review Trigger
fires at this gate: *"A3 or A7 challenged in the Phase 4 road test → revisit init-container
mechanics / fallback decision before Phase 5."* Present the challenge evidence summary (the
numbers for A3; the failure signature for A7) and ask the human to choose a resolution shape
alongside their Decision 1 verdict, PER challenged row:

- **Revisit now** — authorise a redesign task: a new task (or tasks) gets created for the
  init-container mechanics (A3) or the fallback decision (A7) before Phase 5 proceeds. State
  whether it lands as a phase-4.5 insertion or a Phase 5 prerequisite. (This is the one path
  under which the client's temp-wrapper mechanics or the server's fallback behaviour become
  editable again — via the new task, not via review-fix improvisation.)
- **Accept, document** — accept the challenged behaviour as a documented limitation for this
  spec: lpl-5-1's theme-author guide carries it prominently (e.g. "defer measurements to a
  resize/rAF tick" guidance for A3, or a stronger unmarked-template warning for A7); a
  follow-up spec candidate is recorded. The spec's durable record (spec.md — the AVL row's
  Outcome cell and/or a Review Triggers disposition note) must carry the decision per
  `spec-trajectory-decisions-in-spec-durable-records`.
- **Descope** — the challenged surface is declared out of the contract for now (e.g.
  measuring-at-init declared unsupported; unmarked templates declared unsupported-in-preview);
  same durable-record requirement, strongest wording in the guide.

Record the chosen shape verbatim, per row, in the Decision 1 response — the documentation step
writes it into the session and verifies it reaches spec.md's durable record, and Phase 5's task
authoring reads it.

If neither row is challenged, state that the Review Trigger did not fire and Phase 5 may proceed
on the validated contract.

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past review-fix to
documentation. Use when there are no Critical/High findings and the overall quality meets your
standards. APPROVE is compatible with a fired Review Trigger — the trigger's resolution shape
(above) is recorded alongside the verdict; a cleanly-evidenced challenge is the task succeeding.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to review-fix. Use when
High-severity findings exist, or when anything in the reference implementation's idioms
(container scoping, marker, cleanup registry, L3 empty-container tolerance) is wrong — those get
documented verbatim into Phase 5's theme-author guide if deferred. Note: "fix all" means every
severity including low (`review-fix-all-scope`).

**BLOCK** — Critical issues must be resolved immediately; the most relevant task is marked
`status: failed`. Use for an unrestored shipped template, a corrupted fixture, or a broken
preview surface.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale (and the per-row resolution shapes if the
  Review Trigger fired)
- `REQUEST_CHANGES` — optionally specifying which findings (e.g., "REQUEST_CHANGES: H1 plus all
  mediums") (and the per-row resolution shapes if the Review Trigger fired)
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

Present each Section 2 recommendation (new lessons, weight adjustments, summary rewrites,
deprecations, merges) — or "None".

For each: **Approve** / **Modify** (specify) / **Skip**.

### Response Format (Decision 2)

```
L-rec-1: Approve
L-rec-2: Modify — change summary to "..."
L-rec-3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present each Section 3 recommendation (template additions, modifications, selection-guidance
updates) — or "None".

For each: **Approve** / **Modify** (specify) / **Skip**.

### Response Format (Decision 3)

```
T-rec-1: Approve
T-rec-2: Modify — scope it to X only
T-rec-3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations —
proceeding.`

---

## After All Three Decisions

The orchestrator routes accordingly:

- **Decision 1 APPROVE** (and no approved Decision 2/3 items) → skip review-fix; documentation
  records the clean pass.
- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs for code remediation (BLOCK
  additionally marks the named task failed via the documentation step).
- **Decision 2/3 Approve/Modify entries** → review-fix applies the lesson index and template
  catalogue edits (review-fix runs for these even when Decision 1 was APPROVE).
- **A3/A7 "Revisit now"** → the redesign lands as new task creation (create-next-tasks / the
  recorded insertion shape), NOT as an improvised review-fix edit, unless the human's recorded
  decision explicitly says review-fix should carry it. "Accept, document" and "Descope" route
  the durable-record edit through review-fix (or the documentation step's verification catches
  it missing) and the guide obligation to lpl-5-1's authoring.

Write the handoff artifact (`handoffs/human-decision-result.md`) recording all three verdicts,
any scoping, and — when applicable — the per-row A3/A7 resolution shapes verbatim.
