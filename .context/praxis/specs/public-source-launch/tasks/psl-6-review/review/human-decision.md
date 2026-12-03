# Human Decision — psl-6-review (Phase 6: Launch)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 6 review report at `.context/praxis/specs/public-source-launch/reviews/phase-6-review.md` (or `phase-6-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 6. Ask inline in the conversation as plain text (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, the observations, and the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Observations (no action)**: [list, or "None"]
- **Appendix A (Phase 6 closure)**: the verdicts for (a) to (e), naming anything MET only provisionally and its owner, and the two open questions' answers.
- **Appendix B (the launched state)**: one line saying whether every live fact matched its record.

**A Critical privacy finding is presented first and alone**: a value on a live page, in the public source clone outside the accepted baseline, or in a committed record. Ask the maker to rotate or remove it before anything else; a live page is fixed by a site change and a deploy, and the public snapshot by a new snapshot commit (both task-creating), never by a direct edit on a host or a force-push.

State the default and the reviewer's load line ("review-fix: N items, ~size"). The default when any numbered finding exists is REQUEST_CHANGES with every numbered finding in scope; the human names opt-outs.

Options:

- **REQUEST_CHANGES** (the default when the numbered list is non-empty): review-fix changes every numbered finding, at every severity, minus explicit opt-outs ("REQUEST_CHANGES except L2: <reason>").
- **APPROVE**: the numbered list is empty, or every item is opted out by id with a reason.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low: a secret or personal value on a live page, in the public clone outside the accepted baseline, or in a committed record; a sitemap URL still sending noindex; a platform host not answering `301`; the second snapshot's tree differing from its rehearsal, or its records missing; an owed follow-up.md item missing or addressed to a task of this spec; an unapplied chapter correction from Phase 6's records; a non-terminal AVL row.

**A live-site or snapshot fix is task-creating.** A finding against a live page is a site change plus a `site-deploys.md` deploy; a finding against the public snapshot is a new snapshot commit through `publish-source.md`. Either is a fractional phase 6.5 with its own review, which psl-review-full then depends on.

**Phase 6 sign-off points.** Present each with the reviewer's read, and record the human's answer:

- **Search Console acceptance** (if pending in psl-6-2's record): read it now and record it, or leave it with follow-up.md (record-only).
- **The DMARC decision** as psl-6-3 recorded it: confirm (record-only).
- **The `release-pipeline.md` render** (`[psl-4-4 → maker (render owed)]`): run it now in the main thread and record its exit (the orchestrator runs `npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/release-pipeline.md -o <scratch>/release-pipeline.svg` on the maker's go; if the auto-mode classifier refuses it, the maker runs it and pastes the exit), or carry it to a named post-spec owner (a note).
- **Readiness for the full-spec review**: confirm psl-review-full may start, or hold for named work (task-creating: Decision 1 becomes REQUEST_CHANGES for it, and review-fix takes the Task Creation Path for a fractional phase 6.5 with its own review, which psl-review-full then depends on).

**Routing rule.** A sign-off answer that changes a file or creates a task makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Answers that change nothing, or only need a note the documentation step records, stay under `APPROVE`.

Reply `REQUEST_CHANGES` (with any opt-outs), `APPROVE` (with any opt-outs and reasons), or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None". Present only what the report contains; do not add candidates of your own. If the report does not weigh the seeded candidates (the sitemap-domain enumeration; the baseline file-set guard for an accepted exposure; a third-party acceptance that outlives the task), say so when presenting, so the human can ask for them.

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
- The sign-off answers (and the render's exit, if run at the gate) are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
