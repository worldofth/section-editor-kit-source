# Human Decision — pds-4-review (Phase 4: readme + directory assets)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 4 review report at `.context/praxis/specs/plugin-directory-submission/reviews/phase-4-review.md` (or `phase-4-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 4. Ask inline in the conversation (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, plus the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Appendix A (Readme and Assets Acceptance Closure)**: MET/UNMET for AC 5 clauses (a)–(c), with the provisional items (Contributors, docs links) stated

Options:

- **APPROVE**: no code issues need fixing now.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every severity, including Low.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a red gate or a Playwright regression on the new core;
- a FALSE readme claim about what the install writes, deletes or sends;
- an undisclosed external service;
- any premium mention in the readme;
- a version disagreement;
- B043 still present;
- a non-reproducible PNG or a gate that does not fire;
- amber in the artwork;
- a screenshot that does not show its caption;
- residue on the free site.

**Phase-4 sign-off points.** Present each one with the reviewer's read and record the human's answer:

- **Tags.** Show the tags with the generator's reasons. Options: approve as they are; or replace or reword specific tags (a review-fix item: `readme.txt` edit, then `package:free` and the readme checks).
- **Contributors.** Options:
  - keep `tomhopkins` with the `[pds-4-2 → pds-6-2]` note as the route to confirm it;
  - name the real username now (a review-fix item).
- **DoS FAQ correction.** Options:
  - accept the free readme as it is;
  - additionally record a coordination note for the pro plugin's documentation of `sek_migrations_sweep_chunk_size` (the documentation step emits it).
- **WordPress version currency** (only if the reviewer found a newer stable release than the pin). Options:
  - proceed to Phase 5 on the current pin;
  - re-run the bump first (a Task Creation Path item: a fractional-phase task 4.5 re-running pds-4-1's procedure and updating `Tested up to`, which is a review-fix item).
- **Alternative icon files** (`wporg-assets/source/icon-alternative.svg`, `icon-alternative-256.png`). Options: keep them as a record; delete them (a review-fix item).
- **Visual-approval gate shape.** Options:
  - record it as a catalogue note (handled under Decision 3 if Section 3 recommends it);
  - no catalogue change.

**Routing rule.** Any sign-off answer that changes a file (a tag edit, a real Contributors username, deleting the alternative icon files) or creates a task (a 4.5 bump re-run) makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Record it that way. Answers that need no change, or only a coordination note (which the documentation step emits), stay under `APPROVE`.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None".

Present only what the report's Section 2 contains. Do not add candidates of your own here; the review prompt already asked the reviewer to weigh the likely ones.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None".

Present only what the report's Section 3 contains. Do not add candidates of your own here.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
