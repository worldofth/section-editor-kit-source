# Documentation — ms-8-review (Phase 8: Repo extraction)

You are the documentation step for the Phase 8 review task. Follow `.context/praxis/templates/documentation/review.md` in full:

- read the prior handoffs (review, human-decision, and review-fix if it ran);
- write a review-flavoured progress session;
- update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched code;
- craft the commit message(s);
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands. The orchestrator owns every commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-8-review`. **Review type**: `phase-review`. **Phase number**: `8`.
- **`task_status_intent`**: honour what the orchestrator passes. That is `passed` for APPROVE or a successful REQUEST_CHANGES remediation, and `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: this is the last phase review. On pass, advance `current_phase` to `999` and set `next_task` to `ms-review-full`, whose dependencies (ms-1-review … ms-8-review) are then all passed. Recompute it via the template's priority order rather than assuming. Do not start the full-spec review here.
- **AVL, A4**: record A4's terminal state exactly as the human decided at Decision 1, either Confirmed with drift accepted as a known limitation, or Pending with the stated reason. Update Current Status, Validated When (Phase 8, ms-8-1/ms-8-2), Validation Method, and Outcome. Do not decide it yourself. A5 stays Pending (follow-up spec), unchanged. No other row moves.
- **Coordination notes**: sweep and record dispositions.
  - Sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/marketing-site/progress/` and record each note's current disposition as you find it, without assuming a state. Notes this phase touched include `[ms-6-1 → ms-8-2]`, `[ms-8-1 → ms-8-2]`, `[ms-8-2 → live-wiring follow-up spec]`, `[ms-7-1]`, `[ms-7-2]` and `[ms-6-2, re-carried]`.
  - Where the review or review-fix resolved a note, confirm its token was flipped in place to `(closed: phase-8-review)` in its source session file, with the body verbatim.
  - Re-carry every still-open note as a literal `COORDINATION-NOTE (open):` token line in this session, per the Step 3b token rule, and run the self-grep.
  - Record any new note the review or the human's tooling-visibility decision created.
- **Diagrams**: none associated with this phase (`diagrams: []`). If the human chose to author the nested-repo topology diagram and review-fix produced it, record it. Otherwise record that it was dropped or deferred, per the human's decision.
- **Commit messages**: the monorepo review commit uses the review-doc convention, `[ms-8-review]: chore - Mark Phase 8 review <passed|failed>, record session-NNN`, with your actual model name in the `Co-Authored-By` line, per the review-doc template. If review-fix changed files inside `docs-site/` or `marketing-site/`, those changes belong to the **nested** repos. Use review-fix's per-repo changed-files list to give the orchestrator one additional suggested commit message per affected nested repo (for example `fix: <summary> (ms-8-review)`), and state that the monorepo commit must not `git add` any path under those directories.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
