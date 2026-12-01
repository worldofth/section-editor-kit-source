# Documentation — psl-1-review (Phase 1: Source split)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for the Phase 1 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched them;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run state-changing git commands (`git add`, `git commit`, `git stash`); read-only ones such as `git status` and `git diff` are expected. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/public-source-launch`. Task id: `psl-1-review`. Review type: `phase-review`. Phase number: `1`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **`current_phase` and `next_task`.**
  - If review-fix created a fractional phase 1.5, set `current_phase` to `1.5` and `next_task` to that phase's first task.
  - Otherwise, on pass, advance `current_phase` to `2` and recompute `next_task` with the template's priority order. Expect `psl-2-1` (it depends only on `psl-1-review`).
  - Never leave `next_task: psl-1-review`: work-next uses a non-null `next_task` directly, so it would re-run this passed review.
- **Appendix B hand-off.** Copy the review's Appendix B list (Phase-1 identifiers for the rename mapping) into the session under its own heading, "Phase-1 identifiers for psl-2-1's mapping", so psl-2-1's task creation finds it in the progress record.
- **AVL.** A1 should be terminal as psl-1-6 left it, or as review-fix reworded it; A2 to A8 stay `Pending` for later phases. Record a per-row disposition. If review-fix changed a row, quote the `git diff -- .context/praxis/specs/public-source-launch/spec.md` hunk.
- **Sign-off points.** Record the human's answers verbatim in the session for each Decision-1 sign-off point (A1's status, the free-only-stack e2e owner if raised, readiness for Phase 2), and any follow-up each created.
- **Lessons and templates.** Record which Decision 2 and Decision 3 items review-fix applied (the `wp-cross-plugin-hook-contract` amendment is the expected one), with the file each changed.
- **Coordination notes.** Sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/public-source-launch/progress/ .context/praxis/specs/public-source-launch/spec.md`, and record each note's disposition as found, without assuming a state.
  - A note the review resolved is flipped in its source location to `(closed: psl-1-review)` with its body unchanged.
  - Re-carry every still-open note whose surface belongs to a later phase (for example a note to `psl-4-2`) as one literal line-start `COORDINATION-NOTE (open):` token, with `original token at session-NNN.md:L`, and add any new note the review, the human decisions or review-fix created.
  - Do not number re-carried notes as a list: each token must begin its line.
  - Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count, which must equal the notes you carried.
- **Diagrams.** If review-fix edited a diagram, follow the documentation template's Step 5. For a minor change, invoke `/mermaid-diagram update {path} "{description}"`; it validates the syntax and sets the `updated` date and a changelog entry itself, so do not add a second. For a major or uncertain change, invoke `/mermaid-diagram update-status {path} outdated "Review-fix psl-1-review: {reason}"`. Do not run `mermaid-cli` here. Record the decision either way.
- **Commit message.** Use `[psl-1-review]: chore - Mark Phase 1 review <passed|failed>, record session-NNN`, per the review documentation template, with the literal `{orchestrator will substitute}` placeholder in `Co-Authored-By`.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.

## Reviewer notes (Low)

From `handoffs/task-creation-review-4.md` (R4-L3), open at approval: run the diagram step whenever review-fix edited a diagram *or* touched code that a Phase 1 diagram depicts (use the review-fix handoff's file list), per `documentation/review.md` Step 5's own trigger.
