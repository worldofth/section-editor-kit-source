# Human Decision: Phase 2 Review (sba-2-review)

This step pauses the pipeline for human review. The orchestrator runs it in the MAIN conversation thread (not a subagent), presents the review report's findings across three sequential decision points, and writes the handoff from the human's responses. Complete all three decisions before proceeding. Per standing feedback: present the findings and WAIT — do not pre-apply reviewer-suggested fixes, however minor, before the human decides.

The review report is at `.context/praxis/specs/sek-brand-application/reviews/phase-2-review.md`.

---

## Decision 1: Code Findings

Present the report's findings grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Phase 2 acceptance sub-gate (confirm before APPROVE)

Before offering APPROVE, present the report's Appendix A–D outcomes as a checklist and confirm each with the human — these are the spec's Phase 2 acceptance criteria and an APPROVE with any of them unresolved is a permanent audit-trail gap:

- Zero-grep closure: the reviewer's independent enumeration reconciled to zero unaccounted legacy tokens? [state the result]
- Ledger closed: every rename row `done`, Sweep Record finalised? [state the result]
- Atomic groups verified: handshake contract intact, three-layer env alignment proven, PHP↔JS spot-checks clean? [state the result]
- Both sites fresh under the new identity, full gate set green, CLI answering to `sek`? [state the result]
- Assumption rows A1/A5 advanced with substantive evidence? [state the result]

If any item is unresolved, APPROVE should not be offered as the default — the human may still choose it explicitly, but record the waived item and its rationale in the handoff verbatim.

### Options

**APPROVE** — no code issues need fixing; pipeline continues to documentation. Use when no critical/high findings exist, the sub-gate items are confirmed, and remaining findings can wait.

**REQUEST_CHANGES** — issues need fixing; pipeline continues to review-fix. Note: "fix all" means every severity including Low. The human may scope (e.g. "fix H1, H2 and all mediums").

**BLOCK** — critical issues; the most relevant task is marked failed; human intervention required. Use for broken-site-class defects (a structurally damaged handshake guard, data-loss shapes) or architectural problems undermining the spec.

### Response Format (Decision 1)

`APPROVE` (optional rationale) | `REQUEST_CHANGES` (optionally scoping findings) | `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges):

- [list each recommendation, or "None"]

For each: **Approve** / **Modify** (specify) / **Skip**.

### Response Format (Decision 2)

```
L-rec-1: Approve
L-rec-2: Modify — ...
```

If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations:

- [list each recommendation, or "None"]

For each: **Approve** / **Modify** (specify) / **Skip**.

### Response Format (Decision 3)

```
T-rec-1: Approve
T-rec-2: Skip
```

If none: `No template recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES → review-fix for code remediation (Decisions 2/3 Approve/Modify entries also feed review-fix's inline metadata edits); Decision 1 APPROVE/BLOCK → documentation (lesson/template approvals still applied — the orchestrator dispatches review-fix scoped to metadata-only in that case, or applies them via the review-fix step per the pipeline's conditional rule). Write the handoff artifact recording all three decisions, any waived sub-gate items, and the scoping detail verbatim.
