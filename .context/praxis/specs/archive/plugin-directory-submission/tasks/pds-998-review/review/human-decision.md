# Human Decision — pds-998-review (Phase 998: Closure fix)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 998 review report at `.context/praxis/specs/plugin-directory-submission/reviews/phase-998-review.md` (or `phase-998-re-review.md`).
2. **Before Decision 1**, if the report marks Appendix B (browser spot-check) `PENDING-MAIN-THREAD`, run the blocks in `tasks/pds-998-review/handoffs/browser-runbook-1.md` yourself with agent-browser in this thread. Keep it load-only (no saves); use `snapshot -i` then `click @ref`, and absolute screenshot paths. Judge each screen by its own criterion in the review prompt's Appendix B. The starter screen loads only `assets/admin-chrome.css` and is checked for that, a Bitter title and no console errors; it never loads `main-*.css`. The config editor loads `main-*.css` and is checked for Tailwind utilities applying inside `.sek-editor` (there is no `.sek-admin` on the free build). Record each block's outcome verbatim in the human-decision handoff, and present the result as part of Decision 1. A screen that fails its criterion is a finding the human decides on like any other.
3. Present the report's three sections to the human across the three sequential decision gates below.
4. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 998. Ask inline in the conversation (do not use a question-picker tool), and wait for each answer before moving to the next gate. The template's Closure-Phase Sidebar does not apply: this is a phase review, and the live check is Appendix B itself.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, plus the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Appendix A (closure re-proof)**: the per-step verdicts, the new free ZIP sha256 and the HEAD it was taken at, and whether it equals pds-998-1's S0 (the determinism proof at HEAD)
- **Appendix B (browser spot-check)**: each screen against its own criterion (starter: `admin-chrome.css` and Bitter title; config editor: `main-*.css` and Tailwind utilities inside `.sek-editor`), with console-error counts
- **Appendix C (register and closure hand-off)**: the open-note set found versus the expected 6, and whether pds-final's prompts carry the every-row phases-table rule. A numbered Medium here is **expected and planned**: pds-final was authored before that rule. Tell the human the remediation is a two-prompt `.context` edit by review-fix that needs no re-review, so REQUEST_CHANGES is the planned route even when every other item is clean.

Options:

- **APPROVE**: the numbered list is empty; documentation records the clean pass.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every numbered item, including Low.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a lost used class;
- a sha that moved with an empty product diff;
- a tracked build input missing from the snapshot;
- a release build that still reads `.env*`;
- a red closure gate;
- a screen that fails its own Appendix B criterion (missing stylesheet, utilities not applied on the config editor, console errors);
- a closure token without evidence.

**Phase-998 sign-off points.** Present each one with the reviewer's read and record the human's answer verbatim:

- **Closing release baseline.** Accept the new sha256 (at the stated HEAD) as the baseline go-live inherits, or not. If the answer is no, record why. That is REQUEST_CHANGES for whatever must change first.
- **Readiness for spec closure.** Confirm `pds-final` may run next, or name the **work** that must land first. Named work is a task-creating answer: Decision 1 becomes `REQUEST_CHANGES`, and review-fix takes the Task Creation Path (phase 998 tasks after pds-998-1, plus a re-review), with `pds-final` depending on that re-review.

**Routing rule.** A sign-off answer that changes a file or creates a task makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None". Present only what the report contains; do not add candidates of your own.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None". Present only what the report contains.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff, including any main-thread browser-runbook outcomes. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
