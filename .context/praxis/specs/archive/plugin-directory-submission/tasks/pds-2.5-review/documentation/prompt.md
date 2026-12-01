# Documentation — pds-2.5-review (Phase 2.5: Docs-site render default, template tag and first-run install pages)

You are the documentation step for the Phase 2.5 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, and update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched code;
- craft the commit message(s);
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code or docs pages, run tests, re-open findings, or run git commands. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/plugin-directory-submission`. **Task id**: `pds-2.5-review`. **Review type**: `phase-review`. **Phase number**: `2.5`.
- **`task_status_intent`**: honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: on pass, advance `current_phase` to `3`. Recompute `next_task` by the template's priority order rather than assuming one; expect `pds-3-1` (its dependencies include `pds-2.5-review`). Do not start Phase 3 here.
- **AVL**: no assumption validates in sub-phase 2.5. Leave every row unchanged unless the human's Decision 1 sign-off explicitly asked for a change, and record the per-row disposition.
- **Sign-off points**: record the human's answers verbatim in the session for both sign-off points (AVL; screenshots owner).
- **Coordination notes**: sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md` and record each note's disposition as found, without assuming a state. Confirm the four notes routed to pds-2.5-1 are `(closed: pds-2.5-1)` at every copy. Re-carry every still-open note as a literal line-start `COORDINATION-NOTE (open):` token in this session, and add any new note the review, human decisions or review-fix created. Then self-grep and record the count.
- **Diagrams**: none associated with sub-phase 2.5 (`diagrams: []`). Skip unless review-fix touched architecture.
- **Commit message**: `[pds-2.5-review]: chore - Mark Phase 2.5 review <passed|failed>, record session-NNN` for the monorepo, per the review documentation template; if review-fix edited docs-site pages, also give a docs-site commit message (`[pds-2.5-review]: docs - <what changed>`). Use your actual model name in `Co-Authored-By`.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
