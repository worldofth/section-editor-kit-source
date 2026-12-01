# Human Decision — mf-3-review: Phase 3 Review (Categories 3–6 Definitions & Corpora)

This step runs in the ORCHESTRATOR'S MAIN CONVERSATION THREAD, not in a subagent — it requires live dialogue with the human. Adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact. The orchestrator reads the review report at `.context/praxis/specs/marketing-framework/reviews/phase-3-review.md` (via the review handoff), fills in the placeholders below, presents the three decisions sequentially, and writes the human's responses to the handoff artifact.

Phase-3 note for the presenter: Appendix A (Schema-Parity), Appendix B (Lens-Reconciliation + Instance-Neutrality), and Appendix C (A2 Re-Check) findings are folded into Section 1's severity lists — surface them in Decision 1 with their appendix provenance noted. Two things deserve explicit framing when presenting: (1) Phase 4 builds the orchestrator and runner directly on this phase's output (the repeatable flags drive the instance-argument contract; the coverage maps drive the question-deployment loop), so any finding deferred here propagates into machinery — flag that inheritance cost when presenting any option to ride a finding forward; (2) Appendix C ends in an explicit A2 disposition recommendation (Confirmed / Challenged / Refined) — present it verbatim within Decision 1 and ask the human to ratify or override it; the ratified disposition is what the documentation step writes into spec.md's AVL, and a restructuring recommendation (merge/split/re-home workshops) must be decided HERE, before Phase 4 assumes the 17-count.

---

## Decision 1: Code Findings

Present the review report's findings grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Then present Appendix C's A2 disposition recommendation verbatim:

- **A2 recommendation** — [Confirmed | Challenged | Refined — evidence summary; proposed AVL qualification wording if Refined]

### Options

**APPROVE** — No code issues need fixing; the pipeline skips review-fix for code. Use when no Critical/High findings exist and remaining findings can ride into future work. State the A2 ratification (or override) explicitly as part of the response — approval of findings does not implicitly ratify the disposition.

**REQUEST_CHANGES** — Issues need fixing; the pipeline continues to review-fix. Use when High-severity findings exist, when schema-parity or lens-contract drift would propagate into Phase 4's machinery, when an instance-premised question would rot the shared corpus, or when Appendix C recommends restructuring that the human accepts (the restructure executes as review-fix scope NOW, not as Phase 4 rework). "Fix all" means every severity level including Low unless the human explicitly scopes.

**BLOCK** — Critical issues; the most relevant task is marked `status: failed`. Use for findings that undermine the phase's structure (e.g., a corpus authored against a schema other than File 5, repeatable flags drifted in the registry, or definitions that misstate the Tactics boundaries at their core).

### Response Format (Decision 1)

`APPROVE` + `A2: ratify` or `A2: override — {disposition}` (optional rationale) | `REQUEST_CHANGES` (optionally scoped, e.g., "fix H1 and all mediums") + the A2 ratification | `BLOCK` (with what must be resolved).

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

Record all three decisions — including the A2 ratification/override — in the human-decision handoff artifact. Routing:

- Decision 1 `REQUEST_CHANGES` or `BLOCK` → review-fix runs for code remediation (`BLOCK` additionally marks the most relevant task failed via the documentation step's `task_status_intent`).
- Decision 2 Approve/Modify entries → review-fix applies the lesson index edits.
- Decision 3 Approve/Modify entries → review-fix applies the template catalogue updates.
- Decision 1 `APPROVE` with no approved Decision 2/3 items → review-fix is skipped entirely; documentation records the clean pass.
- The ratified A2 disposition routes to the DOCUMENTATION step (which edits spec.md's AVL row A2) regardless of the review-fix path — it is a bookkeeping write, not a remediation.

All approved items across the three decisions feed ONE review-fix dispatch. The orchestrator passes this handoff to review-fix alongside the review handoff so the scoping is already decided — review-fix must not re-ask.

(The base template's Closure-Phase Sidebar does not apply: this is a phase review, not a full-spec review, and this spec contains no live-site reproduction work.)
