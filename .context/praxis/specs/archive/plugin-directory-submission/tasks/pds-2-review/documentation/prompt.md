# Documentation — pds-2-review (Phase 2: First-run install)

You are the documentation step for the Phase 2 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched code;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/plugin-directory-submission`. **Task id**: `pds-2-review`. **Review type**: `phase-review`. **Phase number**: `2`.
- **`task_status_intent`**: honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: on pass, advance `current_phase` to `3`. Recompute `next_task` with the template's priority order rather than assuming. Expect `pds-3-1`, whose dependencies (pds-1-review, pds-1.5-review, pds-2-review) are then all passed, unless review-fix created a fractional-phase task (2.5), which comes first. Do not start Phase 3 here.
- **AVL**: Phase 2 is the validating phase for A2 and A4, and the code-side phase for A1. Confirm the rows read as pds-2-5's documentation step left them, or as the review-fix changed them:
  - A2 and A4 terminal;
  - A1 `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`;
  - A3 `Pending`, with its pds-6-3 deferral.

  Record a per-row disposition. If the human's A3 sign-off chose template-only, A3 becomes a terminal `Revised` (the `page.php` path was removed before review): edit the row and quote the `git diff -- spec.md` hunk. Do not narrate a `spec.md` edit you did not make.
- **Sign-off points**: record the human's answers verbatim in the session for all four Decision-1 sign-off points (A4 aesthetic, A3 `page.php` path, child themes, docs-site notes), with any follow-up each one created.
- **Coordination notes**: sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md` and record each note's disposition as found, without assuming a state. Where the review or review-fix resolved a note, confirm its token was flipped in place at its source to `(closed: phase-2-review)`. Re-carry every still-open note, Phase 1's and Phase 2's alike, as a literal line-start `COORDINATION-NOTE (open):` token in this session. Do not number them as a list: the token must begin the line. Add any new note the review, human decisions or review-fix created. Then self-grep and record the count.
- **Diagrams**: Phase 2 produced `architecture/first-run-install-flow.md` (authored at pds-2-5). If review-fix changed the installer, the render path or the admin flow, evaluate whether the diagram is now outdated, update its `updated` date and changelog if so, and record the decision either way.
- **Commit message**: `[pds-2-review]: chore - Mark Phase 2 review <passed|failed>, record session-NNN`, per the review documentation template (use your actual model name in `Co-Authored-By`).

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
