# Human Decision — psl-5-review (Phase 5: Sites ready for launch)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 5 review report at `.context/praxis/specs/public-source-launch/reviews/phase-5-review.md` (or `phase-5-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 5. Ask inline in the conversation as plain text (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, the observations, and the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Observations (no action)**: [list, or "None"]
- **Appendix A (Phase 5 closure)**: the verdicts for (a) to (e), naming anything MET only provisionally and its owner, and the slug answer.
- **Appendix B (the live sites)**: one line saying whether every live fact matched its record.

**A Critical privacy finding is presented first and alone**: a value on a live page or in a committed record. Ask the maker to rotate or remove it before anything else; a live page is fixed by a site change and a deploy (task-creating), never by a direct edit on a host.

State the default and the reviewer's load line ("review-fix: N items, ~size"). The default when any numbered finding exists is REQUEST_CHANGES with every numbered finding in scope; the human names opt-outs.

Options:

- **REQUEST_CHANGES** (the default when the numbered list is non-empty): review-fix changes every numbered finding, at every severity, minus explicit opt-outs ("REQUEST_CHANGES except L2: <reason>").
- **APPROVE**: the numbered list is empty, or every item is opted out by id with a reason.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low: a secret or personal value on a live page or in a committed record; a docs page naming an identifier its plugin does not define; a changed slug without a working redirect; `launch.md` Block B's precondition not passing; a live page whose text differs from its committed build without explanation; an unapplied chapter correction from psl-5-3's run.

**A live-site fix is a change plus a deploy.** A finding against a live page is fixed by a site change and a `site-deploys.md` deploy: a task-creating answer (a fractional phase 5.5 with its own review, which psl-6-1 then depends on).

**Phase 5 sign-off points.** Present each with the reviewer's read, and record the human's answer:

- **The analytics breadth and the privacy wording**: accept (record-only), or route an analytics or privacy-copy change (task-creating, with a copy gate).
- **Screenshots showing pre-rename names**: accept (record-only), or route a reshoot (task-creating).
- **The purge workflow's first `@v5` run**: read now, or carry it as a note to psl-6-1 or psl-6-4 (follow-up.md).
- **Readiness for Phase 6**: confirm Phase 6 may start (psl-6-1), or hold for named work (task-creating: Decision 1 becomes REQUEST_CHANGES for it, and review-fix takes the Task Creation Path for a fractional phase 5.5 with its own review, which psl-6-1 then depends on).

**Routing rule.** A sign-off answer that changes a file or creates a task makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Answers that change nothing, or only need a note the documentation step records, stay under `APPROVE`.

Reply `REQUEST_CHANGES` (with any opt-outs), `APPROVE` (with any opt-outs and reasons), or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None". Present only what the report contains; do not add candidates of your own. If the report does not weigh the seeded candidates (a regenerated artefact's removed output breaking its consumers; a deploy runbook for changes already committed; an analytics host match outgrowing its event name), say so when presenting, so the human can ask for them.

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
