# Documentation — pds-6-review (Phase 6: Submission & SVN runbook)

You are the documentation step for the Phase 6 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched the runbook, the packaging pipeline or the release stages;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/plugin-directory-submission`. Task id: `pds-6-review`. Review type: `phase-review`. Phase number: `6`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **`current_phase` / `next_task`.**
  - If review-fix created a fractional phase 6.5 (a screenshot retake or a hold for named work), set `current_phase` to `6.5` and `next_task` to that phase's first task.
  - Otherwise, on pass, set `current_phase` to `999` and recompute `next_task` with the template's priority order; expect `pds-review-full`.
  - Never leave `next_task: pds-6-review`.
- **AVL.** Record a per-row disposition. A1, A3, A5 and A7 should be terminal from Phase 6 (A5 from pds-6-1; A1, A3 and A7 from pds-6-3); A2, A4 and A6 unchanged. If review-fix changed a row, quote the `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` hunk.
- **Sign-off points.** Record the human's answers verbatim in the session for every Decision-1 sign-off point (runbook corrections, the listing screenshots, readiness for the full-spec review), and any follow-up each created. Record the `pds-review-full` dependency observation (no `pds-2.5-review`, no `pds-6-3*` sibling) under its own heading, for that task's author. If the reviewer found that the docs `sek` CLI fix had regressed, emit `COORDINATION-NOTE (open): [pds-6-review → docs-site] …`, naming the page.
- **Coordination notes.** Sweep with `rg -n 'COORDINATION-NOTE' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md`, and record each note's disposition as found, without assuming a state.
  - **Phase-6 notes.** Record the state of each one across every copy. At authoring time these were open: `[pds-4-2 → pds-6-1]`, `[pds-4-2 → pds-6-2]`, `[pds-3-2 → pds-6-1]`, `[pds-2-2 → pds-6-4]`, `[pds-2-2 → pds-6-2]`, `[pds-2-5 → pds-6-3]`, `[ms-6-2, re-carried → plugin-directory-submission]`, `[pds-1-review → pds-6-2]`, `[pds-3-review → pds-6-1]`, `[pds-3-review → pds-6-2]` and `[pds-5-2 → pds-6-3]`, plus whatever Phase 6 emitted (for example `[pds-6-2 → pds-6-3]`). A stale `(open)` copy of a note a Phase 6 task closed is a finding: flip it in place to the same `(closed: …)` value and record the flip. Check the `[ms-6-2]` copies outside this register too: `rg -n 'COORDINATION-NOTE \(open\): \[ms-6-2' .context/praxis/specs/marketing-site/progress/ .context/praxis/specs/plugin-directory-submission/spec.md` must return nothing after pds-6-4.
  - **Still-open notes.** Re-carry every one as a literal line-start `COORDINATION-NOTE (open):` token in this session, as the live ledger for `pds-review-full`. At authoring time there were seven for the full-spec review: two `[pds-4.5-2 → pds-review-full]`, `[pds-4-review → pds-review-full]`, two `[pds-4.5-3 → pds-review-full]` and two `[pds-5-2 → pds-review-full]`. Add any new note the review, the human decisions or review-fix created.
  - **Line format.** Do not number the re-carried notes as a list: the token must begin the line.
  - **Count.** Self-grep and record the count.
- **Diagrams.** If review-fix changed the runbook's release stages or the packaging pipeline, check whether `.context/praxis/diagrams/architecture/release-pipeline.md` is now outdated. If it is, update its `updated` date and changelog. Record the decision either way.
- **Commit message.** Use `[pds-6-review]: chore - Mark Phase 6 review <passed|failed>, record session-NNN`, per the review documentation template, with your actual model name in `Co-Authored-By`. If review-fix edited the nested marketing-site repo, give a second, labelled message for that repo with the same prefix.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
