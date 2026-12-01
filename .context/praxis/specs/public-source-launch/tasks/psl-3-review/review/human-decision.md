# Human Decision — psl-3-review (Phase 3: Channel builds, updater, free 1.0.1)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 3 review report at `.context/praxis/specs/public-source-launch/reviews/phase-3-review.md` (or `phase-3-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 3. Ask inline in the conversation as plain text (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, the observations, and the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Observations (no action)**: [list, or "None"]
- **Appendix A (Phase 3 closure)**: the verdicts for (a) to (d), naming anything MET only provisionally and its owner.
- **Appendix B (the published release)**: one line saying whether every public fact matched its record.

State the default and the reviewer's load line ("review-fix: N items, ~size"). The default when any numbered finding exists is REQUEST_CHANGES with every numbered finding in scope; the human names opt-outs.

Options:

- **REQUEST_CHANGES** (the default when the numbered list is non-empty): review-fix changes every numbered finding, at every severity, minus explicit opt-outs ("REQUEST_CHANGES except L2: <reason>").
- **APPROVE**: the numbered list is empty, or every item is opted out by id with a reason.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low: a red gate or a rule that passes a planted violation it claims to catch; updater code, `Update URI` or `includes/Updater/` in the `wporg` build; a published asset whose bytes differ from the record, or an `update.json` whose `package` does not serve it; an installed 1.0.1 offering itself an update or failing "View details"; Pro deactivated or its release artefact changed by a free-only change; an unapplied chapter correction from psl-3-6's run; a non-terminal A4 or A7.

**A published 1.0.1 cannot be changed.** A finding against the published release itself is fixed by a 1.0.2 through `operations/release-free.md`: a task-creating answer (a fractional phase 3.5 with its own review, which psl-4-1 then depends on), never an edit to the release.

**Phase 3 sign-off points.** Present each with the reviewer's read, and record the human's answer:

- **A4's wording** and what `follow-up.md` should watch: agree (record-only), or change the row (a review-fix item: the `spec.md` row only).
- **`Tested up to`**: confirm the hand-off to the successor spec (record-only), or ask for a 1.0.2 once WordPress 7.2 is out (task-creating).
- **The Yoast plugin handle** `'WPComponentEditor'`: keep (record-only), or route a rename (a note to a later release's task).
- **Readiness for Phase 4**: confirm Phase 4 may start (psl-4-1), or hold for named work that must land first (task-creating: Decision 1 becomes REQUEST_CHANGES for it, and review-fix takes the Task Creation Path for a fractional phase 3.5 with its own review, which psl-4-1 then depends on).

**Routing rule.** A sign-off answer that changes a file or creates a task makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Answers that change nothing, or only need a note the documentation step records, stay under `APPROVE`.

Reply `REQUEST_CHANGES` (with any opt-outs), `APPROVE` (with any opt-outs and reasons), or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None". Present only what the report contains; do not add candidates of your own. If the report does not weigh the seeded candidates (a gate entry turned on by the creator's successor; a deterministic `last_updated` in a rehearsed asset; the inserted-task routing), say so when presenting, so the human can ask for them.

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
