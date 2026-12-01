# Documentation — pds-4-review (Phase 4: readme + directory assets)

You are the documentation step for the Phase 4 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched code or the asset pipeline;
- craft the commit message (and a second one for `docs-site/` if review-fix changed it);
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/plugin-directory-submission`. **Task id**: `pds-4-review`. **Review type**: `phase-review`. **Phase number**: `4`.
- **`task_status_intent`**: honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: on pass, advance `current_phase` to `5`. Recompute `next_task` with the template's priority order rather than assuming. Expect `pds-5-1`, whose dependencies (pds-3-review, pds-4-review) are then both passed, unless review-fix created a fractional-phase task (4.5), which comes first. Do not start Phase 5 here.
- **AVL**: Phase 4 validates no assumption row. Confirm A1–A7 read as Phase 3 left them (A2 and A4 terminal; A1 `Confirmed (code-side); closed-with-deferral`; A3, A5, A6 and A7 `Pending`), and record a per-row "unchanged" disposition. Do not edit `spec.md` unless review-fix changed something a row describes. If it did, quote the `git diff -- spec.md` hunk.
- **Review-fix follow-ups**: if the review-fix result has a `## For the maker` heading (changed artwork), record the maker's answer the orchestrator obtained after review-fix, verbatim. If the maker rejected the changed artwork, set `task_status_intent` to `failed` with the maker's reason unless the orchestrator passed a resolution. If `handoffs/review-fix-capture-runbook.md` exists, confirm its `## Main-thread output` shows the re-capture and a `STATE-IDENTICAL` line, view the re-captured PNG against its caption, and record both. A runbook with no main-thread output means the item is unresolved: record it as such, not as fixed.
- **Sign-off points**: record the human's answers verbatim in the session for every Decision-1 sign-off point (tags, Contributors, the DoS FAQ correction, WordPress version currency if raised, the gate shape, the alternative icon files), with any follow-up each one created.
- **Coordination notes**: sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md`, and record each note's disposition as found, without assuming a state.
  - Record each Phase-4 note's state **across every copy**. Use `rg -n -F '[pds-1-1 → pds-4-2]'` and `rg -n -F '[pds-2.5-1 → pds-4-3]'` over `progress/`. A stale `(open)` copy of a note that pds-4-2 or pds-4-3 closed is a finding: flip it in place to the same `(closed: …)` value and record the flip. If the review found a closure unsupported, record that it was reopened.
  - Re-carry every still-open note as a literal line-start `COORDINATION-NOTE (open):` token in this session. This covers the eleven later-phase notes at authoring time (`[pds-3-1 → pds-5-2]`, `[pds-3-2 → pds-6-1]`, `[pds-1-4 → pds-5-2 / A6]`, `[pds-2-2 → pds-6-4]`, `[pds-2-2 → pds-6-2]`, `[pds-2-5 → pds-6-3]`, `[ms-6-2]`, `[pds-1-review → pds-6-2]`, `[pds-3-review → pds-5-2]`, `[pds-3-review → pds-6-1]`, `[pds-3-review → pds-6-2]`), plus whatever Phase 4 emitted (for example `[pds-4-2 → pds-6-1]` and `[pds-4-2 → pds-6-2]`).
  - Do not number the re-carried notes as a list: the token must begin the line.
  - Add any new note the review, the human decisions or review-fix created (for example a pro-docs note for `sek_migrations_sweep_chunk_size`, if the human chose it).
  - Self-grep and record the count.
- **Diagrams**: Phase 4 may have touched `.context/praxis/diagrams/architecture/release-pipeline.md` (pds-4-3's documentation step names `wporg-assets/` as the SVN-assets source if the diagram has that node). If review-fix changed the release or asset pipeline, evaluate whether the diagram is now outdated, update its `updated` date and changelog if so, and record the decision either way.
- **Commit message**: `[pds-4-review]: chore - Mark Phase 4 review <passed|failed>, record session-NNN`, per the review documentation template (use your actual model name in `Co-Authored-By`). If review-fix changed `docs-site/`, also give a docs-site commit message.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
