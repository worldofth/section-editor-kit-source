# Human Decision — psl-2-review (Phase 2: Prefix rename)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 2 review report at `.context/praxis/specs/public-source-launch/reviews/phase-2-review.md` (or `phase-2-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 2. Ask inline in the conversation as plain text (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, the observations, and the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Observations (no action)**: [list, or "None"]
- **Appendix A (Prefix rename closure)**: the verdicts for (a) to (d), naming anything MET only provisionally (the docs-site clause, owned by psl-5-1, with its inventory count).

State the default and the reviewer's load line ("review-fix: N items, ~size"). The default when any numbered finding exists is REQUEST_CHANGES with every numbered finding in scope; the human names opt-outs.

Options:

- **REQUEST_CHANGES** (the default when the numbered list is non-empty): review-fix changes every numbered finding, at every severity, minus explicit opt-outs ("REQUEST_CHANGES except L2: <reason>").
- **APPROVE**: the numbered list is empty, or every item is opted out by id with a reason.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a red gate, or a release gate with a `BYPASSED` line;
- an old form outside the allowlist in source, a dist bundle, the release artifact or the kit ZIP;
- an allowlist rule that hides an in-scope identifier;
- an unreported planted control, or a prefix finding on the real artifact;
- free and Pro disagreeing on a renamed name;
- data lost in a browser round trip, or old keys left in a dev database;
- a non-terminal A3 or A8, or a status its evidence does not support.

**Phase 2 sign-off points.** Present each with the reviewer's read, and record the human's answer:

- **A3's status** (`Confirmed` or `Refined`). Options:
  - agree (record-only);
  - change the status or wording (a review-fix item: the `spec.md` row only).
- **Template and framework residue, and pre-brand diagram residue** (only if the report raises them). Options, per file group:
  - rewrite the examples to the new names (a review-fix item, applied through Decision 3's template path);
  - keep them as dated history (record-only).
- **Readiness for Phase 3.** Options:
  - confirm Phase 3 may start (psl-3-1);
  - hold for named work that must land first. This is a task-creating answer: Decision 1 becomes REQUEST_CHANGES for it, and review-fix takes the Task Creation Path for a fractional phase 2.5 with its own review, which psl-3-1 then depends on.

**Routing rule.** A sign-off answer that changes a file or creates a task makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Answers that change nothing, or only need a note the documentation step records, stay under `APPROVE`.

Reply `REQUEST_CHANGES` (with any opt-outs), `APPROVE` (with any opt-outs and reasons), or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None". Present only what the report contains; do not add candidates of your own. The prompt seeded a boundary facet for `enumerate-then-reconcile-for-completeness-contracts`. If the report does not carry it, say so when presenting, so the human can ask for it.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None". Present only what the report contains.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step (scope: every numbered finding minus the recorded opt-outs, plus any file-changing sign-off answer).
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, whatever the code-fix decision.
- The sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
