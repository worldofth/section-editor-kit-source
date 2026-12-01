# Documentation — psl-4-review (Phase 4: Public source snapshot)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for the Phase 4 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched them or code they depict;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run state-changing git commands (`git add`, `git commit`, `git stash`). Read-only ones such as `git status` and `git diff` are expected. The orchestrator owns every commit. Read each file with the Read tool before editing it. Never read the root `.env` or `site/.env`.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/public-source-launch`. Task id: `psl-4-review`. Review type: `phase-review`. Phase number: `4`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **`current_phase` and `next_task`.**
  - If review-fix created a fractional phase 4.5, set `current_phase` to `4.5` and `next_task` to that phase's first task.
  - Otherwise, on pass, advance `current_phase` to `5` and recompute `next_task` with the template's priority order. Expect `psl-5-1`.
  - Never leave `next_task: psl-4-review`: work-next uses a non-null `next_task` directly, so it would re-run this passed review.
- **AVL.** A2, A5 and A6 should be terminal as Phase 4 left them or as review-fix reworded them (A5 expected `Refined`, naming the scan's limits). A1, A3, A4, A7 and A8 unchanged. Record a per-row disposition. If review-fix changed a row, quote the `git diff -- .context/praxis/specs/public-source-launch/spec.md` hunk.
- **Sign-off points.** Record the human's answers verbatim in the session for each Decision-1 sign-off point (A5's wording, the dangling links, the Docker proof's env-file limit, readiness for Phase 5), and any follow-up each created.
- **Lessons and templates.** Record which Decision 2 and Decision 3 items review-fix applied, with the file each changed.
- **Coordination notes.** Sweep `rg -n 'COORDINATION-NOTE' <the newest session file> .context/praxis/specs/public-source-launch/spec.md` (find the newest in `progress/index.yaml`; sweep older sessions only to resolve a citation, because a sweep over all of `progress/` is 50 KB or more), and record each note's disposition as found, without assuming a state.
  - A note the review resolved is flipped in its source location to `(closed: psl-4-review)` with its body unchanged, including any note addressed to `psl-4-review` by a Phase 4 task.
  - Re-carry every still-open note whose surface belongs to a later phase as one literal line-start `COORDINATION-NOTE (open):` token, with `original token at session-NNN.md:L`, citing each distinct note's newest token once. At authoring (2026-11-27) the register's open notes beyond Phase 4 were addressed to psl-5-1 (five) and psl-6-4 (three, follow-up.md); Phase 4 adds notes to psl-5-2 (the live source repo URL) and psl-6-5 (the closure re-export), if its tasks emitted them. Add any new note the review, the human decisions or review-fix created.
  - Do not number re-carried notes as a list: each token must begin its line.
  - Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count, which must equal the notes you carried.
- **Diagrams.** If review-fix edited a diagram, or touched code a Phase 4 diagram depicts (`architecture/release-pipeline.md`'s source-export branch), follow the documentation template's Step 5. For a minor change, invoke `/mermaid-diagram update {path} "{description}"`; for a major or uncertain change, `/mermaid-diagram update-status {path} outdated "Review-fix psl-4-review: {reason}"`. Do not run `mermaid-cli` here. Record the decision either way.
- **Commit message.** Use `[psl-4-review]: chore - Mark Phase 4 review <passed|failed>, record session-NNN`, per the review documentation template, with the literal `{orchestrator will substitute}` placeholder in `Co-Authored-By`.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
