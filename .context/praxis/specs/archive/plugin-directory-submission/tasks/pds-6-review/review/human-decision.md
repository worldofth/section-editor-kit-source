# Human Decision — pds-6-review (Phase 6: Submission & SVN runbook)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 6 review report at `.context/praxis/specs/plugin-directory-submission/reviews/phase-6-review.md` (or `phase-6-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 6. Ask inline in the conversation (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, plus the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Appendix A (Submission and Release Acceptance Closure)**: MET/UNMET for (a)–(d), and (e) recorded as overridden by the maker's pds-5-review decision

Options:

- **APPROVE**: no code issues need fixing now.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every severity, including Low.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a broken docs link;
- a red gate;
- a released file that differs from the build without explanation;
- a runbook error still in `RELEASING-WPORG.md`;
- a sibling fix landed as a workaround;
- a non-terminal A1, A3, A5 or A7;
- a Phase-6 note closed without evidence, or an `[ms-6-2]` copy open in either register.

**Phase-6 sign-off points.** Present each with the reviewer's read and record the human's answer:

- **Runbook corrections.** Options:
  - confirm the corrections that landed;
  - name further corrections (a review-fix item: an edit to `RELEASING-WPORG.md`).
- **Screenshots on the public listing.** You accepted the visible Bedrock notice at pds-4-3's first visual-approval gate, and the screenshots are now public. Options:
  - re-confirm the acceptance;
  - replace them. This is a Task Creation Path item: a fractional 6.5 task retakes the screenshots under the pds-4-3 capture rules, and the maker commits the new `assets/` to SVN by hand.

  If the reviewer found the docs `sek` CLI fix regressed, the documentation step emits a coordination note to `docs-site`. That needs no decision here, because this spec does not edit docs-site.
- **Readiness for the full-spec review.** The reviewer also restates the recorded observation that `pds-review-full`'s dependencies lack `pds-2.5-review` and any `pds-6-3*` sibling; this is record-only, for that task's author. Options:
  - confirm;
  - hold for named work (a task-creating answer: review-fix creates a fractional 6.5 phase with its own review, which `pds-review-full` then depends on).

**Routing rule.** A sign-off answer that changes a file or creates a task makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Answers that need no change, or only a coordination note (which the documentation step emits), stay under `APPROVE`.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None". Present only what the report's Section 2 contains.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None". Present only what the report's Section 3 contains.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
