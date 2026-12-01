# Human Decision — mf-2-review: Phase 2 Review (Categories 1–2 Definitions & Corpora)

This step runs in the ORCHESTRATOR'S MAIN CONVERSATION THREAD, not in a subagent — it requires live dialogue with the human. Adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact. The orchestrator reads the review report at `.context/praxis/specs/marketing-framework/reviews/phase-2-review.md` (via the review handoff), fills in the placeholders below, presents the three decisions sequentially, and writes the human's responses to the handoff artifact.

Phase-2 note for the presenter: Appendix A (Schema-Parity Audit) and Appendix B (Lens-Reconciliation Audit) findings are folded into Section 1's severity lists — surface them in Decision 1 with their appendix provenance noted. Phase 3 runtime-reads this phase's output as its schema anchor, so parity and lens findings deferred here propagate by design; flag that inheritance cost when presenting any option to ride a finding forward.

---

## Decision 1: Code Findings

Present the review report's findings grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing; the pipeline skips review-fix for code. Use when no Critical/High findings exist and remaining findings can ride into future work.

**REQUEST_CHANGES** — Issues need fixing; the pipeline continues to review-fix. Use when High-severity findings exist, when schema-parity or lens-contract drift would propagate into Phase 3's predecessor reads, or when answer-shaped corpus content would rot. "Fix all" means every severity level including Low unless the human explicitly scopes.

**BLOCK** — Critical issues; the most relevant task is marked `status: failed`. Use for findings that undermine the phase's structure (e.g., a corpus authored against a schema other than File 5, or definitions that misstate the capacity/consumption contracts at their core).

### Response Format (Decision 1)

`APPROVE` (optional rationale) | `REQUEST_CHANGES` (optionally scoped, e.g., "fix H1 and all mediums") | `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations:

- [list each recommendation with its identifier (L1, L2, …), or "None"]

For each: **Approve** (apply as written) | **Modify** (specify the change) | **Skip**.

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — <change>
L3: Skip
```

If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations:

- [list each recommendation with its identifier (T1, T2, …), or "None"]

For each: **Approve** | **Modify** (specify) | **Skip**.

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — <scope>
T3: Skip
```

If none: `No template recommendations — proceeding.`

---

## After All Three Decisions

Record all three decisions in the human-decision handoff artifact. Routing:

- Decision 1 `REQUEST_CHANGES` or `BLOCK` → review-fix runs for code remediation (`BLOCK` additionally marks the most relevant task failed via the documentation step's `task_status_intent`).
- Decision 2 Approve/Modify entries → review-fix applies the lesson index edits.
- Decision 3 Approve/Modify entries → review-fix applies the template catalogue updates.
- Decision 1 `APPROVE` with no approved Decision 2/3 items → review-fix is skipped entirely; documentation records the clean pass.

All approved items across the three decisions feed ONE review-fix dispatch. The orchestrator passes this handoff to review-fix alongside the review handoff so the scoping is already decided — review-fix must not re-ask.

(The base template's Closure-Phase Sidebar does not apply: this is a phase review, not a full-spec review, and this spec contains no live-site reproduction work.)
