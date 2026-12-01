# Human Decision — pds-1-review (Phase 1: Compliance cleanup)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 1 review report at `.context/praxis/specs/plugin-directory-submission/reviews/phase-1-review.md` (or `phase-1-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 1. Ask inline in the conversation (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, plus the Appendix A verdicts, since they gate the phase's acceptance-criterion slice:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Appendix A (Plugin Check before/after)**: counts table summary; MET/UNMET for "no upsell in the free build", "no remote-CDN font load", "no production `error_log`"

Options:

- **APPROVE**: no code issues need fixing now.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every severity, including Low.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

An UNMET in Appendix A is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low. That covers a user-facing Pro teaser in the free JS, a CDN font request, a production `error_log`, an unowned `plugin_repo` ERROR, or a false `phpcs:ignore` reason.

**Phase-1 sign-off points.** Present each one and record the human's answer:

- **AVL.** No assumption validates in Phase 1. The reviewer confirms no row was flipped early and notes the dev-tree A6 evidence for pds-5-2. Accept, or raise a change.
- **Prefixing.** Plugin Check's reported severity for the short `sek` prefix (and any theme-facing function finding). Options: accept for now and let the human review decide; plan a dedicated rename task (it would become a review-fix task-creation item); or raise it with the wp.org review team at submission.
- **Map residue.** Already approved at task creation: the free `.map` files' premium source text is stripped at packaging (pds-3-1) and guarded by `check:package` (pds-3-2). Present this only as an informational line, unless the reviewer reports that the evidence changed. In that case, ask whether the enforcement point should move.
- **Escalated findings.** If the report lists any `escalate:human` / `escalated` rows (for example theme-facing function prefixing as a `plugin_repo` ERROR), present each one and record the human's choice: plan a rename task (a review-fix Task Creation Path item), defer to the wp.org review with a note, or accept the risk.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None".

Likely candidates:

- A lesson on Makefile pass-through targets that cannot carry flags (`make composer`/`make wp` forward `MAKECMDGOALS`, so `--dev`/`-a` are parsed by make itself), if the generators hit it despite the prompt correction.
- A sharpening of `bundle-rebuild-precondition-for-typescript-regressions` or a new lesson: source maps embed `sourcesContent`, so a token grep over `dist/` that includes `.map` files measures source text, not shipped code.
- `rg -L` is follow-symlinks, not files-without-match (`--files-without-match`). This could be a commands.json note or a search-tool discipline line rather than a lesson.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None".

Likely candidates:

- A named "tool-baseline-then-sweep" shape (a frozen external-tool inventory with a closed disposition set, consumed row by row by a later sweep task), if pds-1-1 → pds-1-4 worked well.
- Browser font-load proof (`document.fonts` + resource timing instead of `getComputedStyle`) as a reusable evaluator snippet.
- The php-evaluator template's baseline-pass exception conflicts with `test-failures-never-out-of-scope` (every Phase 1 evaluator prompt had to override it). A template fix is a strong candidate.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The three sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
