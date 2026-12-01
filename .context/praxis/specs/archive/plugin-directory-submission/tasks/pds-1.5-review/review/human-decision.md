# Human Decision — pds-1.5-review (Phase 1.5: Bootstrap-globals prefixing)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the review report at `.context/praxis/specs/plugin-directory-submission/reviews/phase-1.5-review.md` (or `phase-1.5-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats. Ask inline in the conversation (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]

Options:

- **APPROVE**: no code issues need fixing now.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every severity, including Low.
- **BLOCK**: critical issues. pds-1.5-1 is marked `failed`.

A surviving old-name reader, a `sek()` that still fails under wp-cli on either site, or a dropped or re-prioritised hook registration is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low.

**Sign-off points.** Present each one and record the human's answer:

- **AVL.** No assumption validates in sub-phase 1.5. The reviewer confirms no row was flipped. Accept, or raise a change.
- **Theme-facing prefix.** The reviewer confirms `sek()` / `sek_text()` / `sek_docs_url()` were left untouched (routed to the wp.org review by the pds-1-review decision), and reports whether the prepared rationale is recorded where pds-6-2/pds-6-3 will find it. Accept the reviewer's placement recommendation, or redirect it.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
