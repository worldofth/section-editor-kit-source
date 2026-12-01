# Human Decision — psl-1-review (Phase 1: Source split)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 1 review report at `.context/praxis/specs/public-source-launch/reviews/phase-1-review.md` (or `phase-1-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 1. Ask inline in the conversation as plain text (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, the observations, and the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Observations (no action)**: [list, or "None"]
- **Appendix A (Source split closure)**: the verdicts for (a) to (d), naming anything MET only provisionally.
- **Appendix B (Phase-1 identifiers for the rename mapping)**: the count of identifiers listed, for psl-2-1's task creation (record-only).

State the default and the reviewer's load line ("review-fix: N items, ~size"). The default when any numbered finding exists is REQUEST_CHANGES with every numbered finding in scope; the human names opt-outs.

Options:

- **REQUEST_CHANGES** (the default when the numbered list is non-empty): review-fix changes every numbered finding, at every severity, minus explicit opt-outs ("REQUEST_CHANGES except L2: <reason>").
- **APPROVE**: the numbered list is empty, or every item is opted out by id with a reason.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a red gate, or a release gate with a `BYPASSED` line;
- the free-only scratch proof failing, or a Pro identifier in the scratch free dist;
- a global section lost, misplaced or altered in a browser round trip, or a missing orphan toast;
- the Global Sections tab visible on the config editor or Pro's global-section edit page, or missing on a premium page editor;
- free PHP reading a Pro constant, path or plugin-active check;
- a Pro listener registering after free fires, or a changed version-guard predicate;
- a `check:free-source` exclusion that hides real Pro residue;
- a non-terminal A1, or an A1 status its evidence does not support.

**Phase 1 sign-off points.** Present each with the reviewer's read, and record the human's answer:

- **A1's status** (`Confirmed` or `Refined`). Options:
  - agree (record-only);
  - change the status or wording (a review-fix item: the `spec.md` row only).
- **The free-only-stack e2e run**, only if psl-1-6 recorded it as unproven in Phase 1 (a note to psl-4-2). Options:
  - confirm psl-4-2 as the owner (record-only; the note stays as emitted; psl-4-2's task creation must add the run, which its plan has none of today);
  - name another owner (a review-fix item: re-address the note per `documentation/standard.md` Step 3d).
- **Readiness for Phase 2.** Options:
  - confirm Phase 2 may start (psl-2-1);
  - hold for named work that must land first. This is a task-creating answer: Decision 1 becomes REQUEST_CHANGES for it, and review-fix takes the Task Creation Path for a fractional phase 1.5 with its own review, which psl-2-1 then depends on.

**Routing rule.** A sign-off answer that changes a file or creates a task makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Answers that change nothing, or only need a note the documentation step records, stay under `APPROVE`.

Reply `REQUEST_CHANGES` (with any opt-outs), `APPROVE` (with any opt-outs and reasons), or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None". Present only what the report contains; do not add candidates of your own. The report is expected to carry the `wp-cross-plugin-hook-contract` amendment (4 / 5 / 10 / 20); if it does not, say so when presenting, so the human can ask for it.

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
