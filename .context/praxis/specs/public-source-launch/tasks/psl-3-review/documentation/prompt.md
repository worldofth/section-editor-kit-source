# Documentation — psl-3-review (Phase 3: Channel builds, updater, free 1.0.1)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for the Phase 3 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched them or code they depict;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run state-changing git commands (`git add`, `git commit`, `git stash`). Read-only ones such as `git status` and `git diff` are expected. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/public-source-launch`. Task id: `psl-3-review`. Review type: `phase-review`. Phase number: `3`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **`current_phase` and `next_task`.**
  - If review-fix created a fractional phase 3.5, set `current_phase` to `3.5` and `next_task` to that phase's first task.
  - Otherwise, on pass, advance `current_phase` to `4` and recompute `next_task` with the template's priority order. Expect `psl-4-1` (it depends only on `psl-3-review`).
  - Never leave `next_task: psl-3-review`: work-next uses a non-null `next_task` directly, so it would re-run this passed review.
- **AVL.** A4 should be `Refined; closed-with-deferral (… → follow-up.md)` and A7 `Confirmed`, as psl-3-6 left them or as review-fix reworded them. A3 stays `Refined`; A8 `Confirmed`; A1 `Refined`. A2, A5 and A6 stay `Pending` for Phase 4. Record a per-row disposition. If review-fix changed a row, quote the `git diff -- .context/praxis/specs/public-source-launch/spec.md` hunk.
- **Sign-off points.** Record the human's answers verbatim in the session for each Decision-1 sign-off point (A4's wording, `Tested up to`, the Yoast handle, readiness for Phase 4), and any follow-up each created.
- **Lessons and templates.** Record which Decision 2 and Decision 3 items review-fix applied, with the file each changed.
- **Coordination notes.** Sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/public-source-launch/progress/ .context/praxis/specs/public-source-launch/spec.md`, and record each note's disposition as found, without assuming a state.
  - A note the review resolved is flipped in its source location to `(closed: psl-3-review)` with its body unchanged. Expect notes addressed to `psl-3-review` itself (template lines from psl-3-1, the stale `specs/go-live/` chapter paths from psl-3-4, psl-3-6's carry-forwards): each is closed here once the review dispositioned it, or re-addressed to the owner the human decision named.
  - Re-carry every still-open note whose surface belongs to a later phase as one literal line-start `COORDINATION-NOTE (open):` token, with `original token at session-NNN.md:L`, citing each distinct note's newest token once. At authoring (2026-11-26) the register's open notes were addressed to psl-4-1, psl-4-2, psl-5-1 and psl-6-4 (and the Yoast note to Phase 3 task creation, which psl-3-4a was created to close); Phase 3 adds notes to psl-4-2 (the release the reproducibility gate compares against), psl-5-1 (the docs-site download page's update claim) and psl-6-4 (A4 and `Tested up to`), if its tasks emitted them. Add any new note the review, the human decisions or review-fix created.
  - Do not number re-carried notes as a list: each token must begin its line.
  - Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count, which must equal the notes you carried.
- **Diagrams.** If review-fix edited a diagram, or touched code a Phase 3 diagram depicts (`architecture/release-pipeline.md`, `architecture/wordpress-integration-bridge.md`), follow the documentation template's Step 5. For a minor change, invoke `/mermaid-diagram update {path} "{description}"`; it validates the syntax and sets the `updated` date and a changelog entry itself. For a major or uncertain change, invoke `/mermaid-diagram update-status {path} outdated "Review-fix psl-3-review: {reason}"`. Do not run `mermaid-cli` here. Record the decision either way.
- **Commit message.** Use `[psl-3-review]: chore - Mark Phase 3 review <passed|failed>, record session-NNN`, per the review documentation template, with the literal `{orchestrator will substitute}` placeholder in `Co-Authored-By`. If review-fix changed files in `docs-site`, give one message and one staging list per repo.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
