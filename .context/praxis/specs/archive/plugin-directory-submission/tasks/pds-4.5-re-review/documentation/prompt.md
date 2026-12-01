# Documentation — pds-4.5-re-review (Phase 4.5 re-review: field-level unknown keys preserved on save)

You are the documentation step for the Phase 4.5 re-review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, and update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched code;
- craft the commit message(s);
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code or docs pages, run tests, re-open findings, or run git commands. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/plugin-directory-submission`. **Task id**: `pds-4.5-re-review`. **Review type**: `phase-review` (re-review). **Phase number**: `4.5`.
- **`task_status_intent`**: honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: the review-fix created two tasks in sub-phase 4.5 (`pds-4.5-3`, then `pds-4.5-re-review-2`; `handoffs/review-fix-result-1.md`), so on pass `current_phase` **stays `4.5`**. Recompute `next_task` by the template's priority order rather than assuming one. Expect `pds-4.5-3`, whose only dependency is `pds-4.5-re-review`. `pds-5-1` now also depends on `pds-4.5-re-review-2`, so Phase 5 does not start yet.
- **AVL**: no assumption validates in sub-phase 4.5. Leave every row unchanged unless the human's Decision 1 sign-off explicitly asked for a change, and record the per-row disposition.
- **Sign-off points**: record the human's answers verbatim in the session for the sign-off points (AVL; field-level orphans in the UI; D1). The maker confirmed pds-4.5-2's D1 (shortcode `placeholder` and section-picker `sections` carried both ways) as approved: update the D1 entry under `pds-4.5-2`'s `deviations` in `tasks/index.yaml` so its `description`/`notes` say it was maker-confirmed at pds-4.5-re-review, keeping `pre_approved: false` and `budget_counted: true` unchanged (the deviation counters do not change).
- **Coordination notes**:
  - Sweep with `rg -n 'COORDINATION-NOTE' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md`, and record each note's disposition as found, without assuming a state.
  - Confirm that `[pds-4.5-1 → pds-4.5-2]` is `(closed: pds-4.5-2)` at every copy.
  - The review-fix re-addressed two session-026 notes in place from `pds-review-full` to `pds-4.5-3` (children handle-reference sections; form-less field types), still open, with the re-review's probe evidence. Re-carry them as `[pds-4.5-2 → pds-4.5-3]`; pds-4.5-3's documentation step closes them.
  - Re-carry every still-open note as a literal line-start `COORDINATION-NOTE (open):` token in this session, and add any new note the review, human decisions or review-fix created. An owner is always a not-yet-run task or this spec's closure task (`deviation.md` § Step 3b owner rule).
  - Self-grep and record the count.
- **Nested-repo edit**: the review-fix edited `docs-site/src/content/docs/defining-sections/config-editor.mdx` (L1). Record it as "(nested repo, committed by the orchestrator as `[pds-4.5-re-review]: docs - <subject>`)", never as uncommitted (`documentation/standard.md` Step 1, pds-4.5-re-review Rec 2).
- **Diagrams**: none associated with sub-phase 4.5 (`diagrams: []`). Skip unless review-fix touched architecture.
- **Commit message**:
  - Monorepo: `[pds-4.5-re-review]: chore - Mark Phase 4.5 re-review <passed|failed>, record session-NNN`, per the review documentation template.
  - docs-site: if review-fix edited docs-site pages, also give a docs-site commit message with the same `[pds-4.5-re-review]` prefix.
  - Use your actual model name in `Co-Authored-By`.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
