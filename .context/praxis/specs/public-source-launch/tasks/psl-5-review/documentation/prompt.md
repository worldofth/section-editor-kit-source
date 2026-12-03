# Documentation — psl-5-review (Phase 5: Sites ready for launch)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for the Phase 5 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched them or code they depict;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run state-changing git commands (`git add`, `git commit`, `git stash`). Read-only ones such as `git status` and `git diff` are expected. The orchestrator owns every commit. Read each file with the Read tool before editing it. Never read any `.env` file.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/public-source-launch`. Task id: `psl-5-review`. Review type: `phase-review`. Phase number: `5`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **`current_phase` and `next_task`.**
  - If review-fix created a fractional phase 5.5, set `current_phase` to `5.5` and `next_task` to that phase's first task.
  - Otherwise, on pass, advance `current_phase` to `6` and recompute `next_task` with the template's priority order. Expect `psl-6-1`.
  - Never leave `next_task: psl-5-review`: work-next uses a non-null `next_task` directly, so it would re-run this passed review.
- **AVL.** No row was planned to flip in Phase 5. Record a per-row disposition (A1 to A8 unchanged, unless review-fix changed a row; then quote the `git diff -- .context/praxis/specs/public-source-launch/spec.md` hunk).
- **Spec open question.** Record the slug answer (Appendix A (e)) in the session with its evidence, and quote review-fix's `spec.md` hunk for the What We Don't Know bullet (`git diff -- .context/praxis/specs/public-source-launch/spec.md`). If review-fix did not run or did not edit it, emit a `COORDINATION-NOTE (open): [psl-5-review → psl-final]` naming the answer to record. You do not edit spec.md yourself.
- **Sign-off points.** Record the human's answers verbatim in the session for each Decision-1 sign-off point (the analytics breadth and privacy wording, screenshots, the purge workflow's first `@v5` run, readiness for Phase 6), and any follow-up each created.
- **Lessons and templates.** Record which Decision 2 and Decision 3 items review-fix applied, with the file each changed.
- **Coordination notes.** Sweep `rg -n 'COORDINATION-NOTE' <the newest session file> .context/praxis/specs/public-source-launch/spec.md` (find the newest in `progress/index.yaml`; sweep older sessions only to resolve a citation), and record each note's disposition as found, without assuming a state.
  - A note the review resolved is flipped in its source location to `(closed: psl-5-review)` with its body unchanged, including any note addressed to `psl-5-review` by a Phase 5 task.
  - Re-carry every still-open note whose surface belongs to a later phase as one literal line-start `COORDINATION-NOTE (open):` token, with `original token at session-NNN.md:L`, citing each distinct note's newest token once. At authoring (2026-12-01) the register's open notes beyond Phase 5 were addressed to psl-6-4 (follow-up.md), psl-6-5 and the maker (the `release-pipeline.md` render); Phase 5 may add notes to psl-6-1 (the Block B precondition, the purge workflow's run). Add any new note the review, the human decisions or review-fix created.
  - Do not number re-carried notes as a list: each token must begin its line.
  - Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count, which must equal the notes you carried.
- **Diagrams.** If review-fix edited a diagram, follow the documentation template's Step 5 (`/mermaid-diagram update` for a minor change, `update-status … outdated` for a major or uncertain one). Do not run `mermaid-cli` here. Record the decision either way.
- **Commit message.** Use `[psl-5-review]: chore - Mark Phase 5 review <passed|failed>, record session-NNN`, per the review documentation template, with the literal `{orchestrator will substitute}` placeholder in `Co-Authored-By`. If review-fix committed-ready edits in a site repo, give that repo's message and staging list too (prefix `[psl-5-review]`).

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
