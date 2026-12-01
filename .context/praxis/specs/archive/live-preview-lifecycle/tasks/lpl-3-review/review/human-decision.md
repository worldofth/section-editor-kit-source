# Human Decision — lpl-3-review: Phase 3, Client rewrite + lifecycle

This step pauses the pipeline for human review. The orchestrator runs it in the MAIN conversation
thread (not a subagent), reads the review report at `{spec_path}/reviews/phase-3-review.md`, and
presents the findings across three sequential decision points. Complete all three before the
orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md` — the
three-gate structure is intact; Decision 1 additionally surfaces the two appendix verdicts and,
conditionally, the A8 scope decision.

---

## Decision 1: Code Findings

Present the findings from the review report, grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high findings, or "None"]
- **Medium** — [list medium findings, or "None"]
- **Low** — [list low findings, or "None"]

Also surface, inline at this gate (from the `## Phase 3-Specific Analyses` appendix):

- **Reality-test verdict** — the independent agent-browser pass's outcome: lifecycle
  instrumentation log summary (destroy-attached → init-attached ordering observed or not),
  in-place update / reorder-no-reinit observations, and the per-criterion MET/UNMET calls.
- **A8 outcome** — the letter lpl-3-2 recorded (A / B / C), one sentence of what was observed,
  and whether the review confirmed the evidence supports it.

### A8 scope decision (ONLY when the outcome is C)

If lpl-3-2 recorded **Outcome C — broken**, the spec's Review Trigger fires at this gate: *"A8
resolves to broken → human scope decision on the global-wrapper fragment path."* Present the
evidence summary from `a8-global-wrapper-findings.md` and ask the human to choose a resolution
shape alongside their Decision 1 verdict:

- **Fix now** — authorise a fix: a new task (or tasks) gets created for the global-wrapper
  fragment path before Phase 4 proceeds. State whether it lands as a phase-3.5 insertion or a
  Phase 4 prerequisite. (This is the one path under which review-fix or a successor task may
  touch the global-wrapper rendering code.)
- **Defer, document** — accept the breakage as a known limitation for this spec: lpl-5-1's
  theme-author guide and the release notes document it; a follow-up spec candidate is recorded.
  The spec's durable record (spec.md — AVL row A8 Outcome cell and/or a Review Triggers
  disposition note) must carry the decision per
  `spec-trajectory-decisions-in-spec-durable-records`.
- **Descope** — global sections are declared out of the live-preview contract for now; same
  durable-record requirement, stronger wording in the guide.

Record the chosen shape verbatim in the Decision 1 response — the documentation step writes it
into the session and the spec's durable record, and Phase 4/5 task authoring reads it.

If the outcome is A or B, state that the Review Trigger did not fire (Outcome B's degradation
shape flows to lpl-5-1's documented-limitations list via the deliverable's Recommendations
section — confirm the review found that wiring intact).

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past review-fix to
documentation. Use when there are no Critical/High findings and the overall quality meets your
standards.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to review-fix. Use when
High-severity findings exist, or when anything in the lifecycle contract (hook timing, container
semantics, batch ordering, tracked-id scoping) is wrong — those compound into Phase 4's reference
implementation and Phase 5's guide if deferred. Note: "fix all" means every severity including
low (`review-fix-all-scope`).

**BLOCK** — Critical issues must be resolved immediately; the most relevant task is marked
`status: failed`. Use for an unscoped removal path, a broken preview surface, or a data-loss
class finding.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale (and the A8 scope shape if Outcome C)
- `REQUEST_CHANGES` — optionally specifying which findings (e.g., "REQUEST_CHANGES: H1 plus all
  mediums") (and the A8 scope shape if Outcome C)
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
- **A8 "Fix now"** → the fix lands as new task creation (create-next-tasks / the recorded
  insertion shape), NOT as an improvised review-fix edit, unless the human's recorded decision
  explicitly says review-fix should carry it.

Write the handoff artifact (`handoffs/human-decision-result.md`) recording all three verdicts,
any scoping, and — when applicable — the A8 scope decision verbatim.
