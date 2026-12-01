# Human Decision — pds-2-review (Phase 2: First-run install)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 2 review report at `.context/praxis/specs/plugin-directory-submission/reviews/phase-2-review.md` (or `phase-2-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 2. Ask inline in the conversation (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, plus the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Appendix A (First-Run Acceptance Closure)**: MET/UNMET for AC 3 clauses (a)–(e); AVL A1–A4 disposition check
- **Appendix B (renderPage ↔ theme-loop parity)**: rows with a divergence, or "full parity"

Options:

- **APPROVE**: no code issues need fixing now.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every severity, including Low.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

An UNMET in Appendix A, a Plugin Check finding beyond B004/B005/B043/B044, a theme write outside `WP_Filesystem`, or a path-containment gap is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low.

**Phase-2 sign-off points.** Present each one and record the human's answer:

- **A4 aesthetic.** Show the reviewer's screenshots of the two starter sections on `twentytwentyone`. Ask whether they are convincing enough to ship. If not, the answer becomes a review-fix item: restyle in the starter templates only (the scoped `sek-starter-` CSS).
- **A3 / the `page.php` path.** Options: keep the optional edit for submission (A3 is validated at the wp.org review, pds-6-3); or ship template-only now (remove the offer from `StarterInstaller::plan()`; the plan says no other rework is needed).
- **Child themes.** The install writes into the parent theme dir, matching the bootstrap `ConfigLoader`. Options: accept; add a `child-theme` blocker (a review-fix item in `StarterInstaller::plan()` plus a string); or defer with a note.
- **Docs-site notes.** The render-pipeline page still documents the old `sage` default, and `sek_render_sections()` has no docs page. Options: schedule a docs-site task now (a review-fix Task Creation Path item, run in the nested repo), or leave them as open coordination notes for a later docs pass.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None".

Likely candidates:

- A lesson on **delegate-target contract reading at planning time**. Three of five Phase-2 tasks needed a maker decision at task creation, because the plan prescribed delegating to a method (`render()`) or reusing a mechanism (`.sek.yml`, marker-key removal) whose real contract contradicted the plan's use. It could live as a create-plan verification step rather than a lesson.
- A sharpening of `section-callsites-must-mirror-reconciliations-recursive-descent`. A page renderer legitimately visits a **narrower** set than the content walker (stop at instance boundaries), the inverse of the importer's documented superset.
- A WordPress note: `wp_insert_post`'s `page_template` argument rejects a template the active theme does not list yet, so set `_wp_page_template` with `update_post_meta`.
- A sharpening of `mirror-canonical-persistence-write-not-post-coupled-saver`: cite the mirrored canonical write **by identifier**, not by line number. pds-2-4 replaced the importer's stale "`PostMeta::save()` line 47" citation, which had drifted to the real writes around L86 and L116.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None".

Likely candidates:

- A named evaluator snippet for a **frozen-tool-baseline carry check** ("Plugin Check Pass S must still be exactly the owned rows"), which every Phase 2 evaluator re-stated.
- A browser-matrix pattern for **state-bracketed live installs**: record the active theme, the DB counts by marker value and the file permissions; never touch committed themes; restore exactly. This is from pds-2-5.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The four sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
