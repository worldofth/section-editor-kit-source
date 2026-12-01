# Documentation — pds-3-review (Phase 3: Release pipeline)

You are the documentation step for the Phase 3 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched code;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/plugin-directory-submission`. **Task id**: `pds-3-review`. **Review type**: `phase-review`. **Phase number**: `3`.
- **`task_status_intent`**: honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: on pass, advance `current_phase` to `4`. Recompute `next_task` with the template's priority order rather than assuming. Expect `pds-4-1`, whose dependencies (pds-1-review, pds-2-review, pds-2.5-review) are already passed, unless review-fix created a fractional-phase task (3.5), which comes first. Do not start Phase 4 here.
- **AVL**: Phase 3 validates no assumption row. Confirm A1–A7 read as Phase 2 left them (A2 and A4 terminal; A1 `Confirmed (code-side); closed-with-deferral`; A3, A5, A6 and A7 `Pending`), and record a per-row "unchanged" disposition. Do not edit `spec.md` unless review-fix changed something that a row describes. If it did, quote the `git diff -- spec.md` hunk.
- **Sign-off points**: record the human's answers verbatim in the session for all four Decision-1 sign-off points (allowlist contents, the placeholder bypass, release wiring, Tier A freshness), with any follow-up each one created.
- **Coordination notes**: sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md`, and record each note's disposition as found, without assuming a state.
  - Record each Phase-3 note's state as you find it **across every copy**: the sources in `session-001.md`/`session-002.md`, the numbered copies in `session-005.md`/`session-007.md`, the line-start copy in `session-015.md`, and any Phase-3 session re-carries. Use `rg -n -F '[pds-1-1 → pds-3-1]'`, `'[pds-1-2 → pds-3-1]'` and `'[pds-1-2 → pds-3-2]'` over `progress/`. A stale `(open)` copy of a note that pds-3-1/pds-3-2 closed is a finding: flip it in place to the same `(closed: …)` value and record the flip. A note that legitimately stayed open (for example, one of the two `[pds-1-2 → pds-3-2]` notes) is re-carried, not flagged. If the review found a closure unsupported, record that it was reopened.
  - Re-carry every still-open note as a literal line-start `COORDINATION-NOTE (open):` token in this session. This covers the eight later-phase notes (to pds-4-2, pds-4-3, pds-5-2, pds-6-2 ×2, pds-6-3, pds-6-4, and the inbound `ms-6-2`), plus any Phase 3 emitted (for example `[pds-3-2 → pds-6-1]`).
  - Do not number the re-carried notes as a list: the token must begin the line.
  - Add any new note the review, human decisions or review-fix created.
  - Self-grep and record the count.
- **Diagrams**: Phase 3 produced `architecture/release-pipeline.md` (authored at pds-3-2). If review-fix changed either script or the release wiring, evaluate whether the diagram is now outdated, update its `updated` date and changelog if so, and record the decision either way.
- **Commit message**: `[pds-3-review]: chore - Mark Phase 3 review <passed|failed>, record session-NNN`, per the review documentation template (use your actual model name in `Co-Authored-By`).

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
