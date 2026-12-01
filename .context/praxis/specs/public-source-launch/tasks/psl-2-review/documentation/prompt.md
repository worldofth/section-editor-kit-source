# Documentation — psl-2-review (Phase 2: Prefix rename)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for the Phase 2 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched them or code they depict;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run state-changing git commands (`git add`, `git commit`, `git stash`). Read-only ones such as `git status` and `git diff` are expected. The orchestrator owns every commit. Read each file with the Read tool before editing it.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/public-source-launch`. Task id: `psl-2-review`. Review type: `phase-review`. Phase number: `2`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **`current_phase` and `next_task`.**
  - If review-fix created a fractional phase 2.5, set `current_phase` to `2.5` and `next_task` to that phase's first task.
  - Otherwise, on pass, advance `current_phase` to `3` and recompute `next_task` with the template's priority order. Expect `psl-3-1` (it depends only on `psl-2-review`).
  - Never leave `next_task: psl-2-review`. work-next uses a non-null `next_task` directly, so it would re-run this passed review.
- **AVL.** A3 and A8 should be terminal, as psl-2-7 left them or as review-fix reworded them. A7 stays `Pending` for Phase 3. A2 and A4 to A6 stay `Pending`. Record a per-row disposition. If review-fix changed a row, quote the `git diff -- .context/praxis/specs/public-source-launch/spec.md` hunk.
- **Sign-off points.** Record the human's answers verbatim in the session for each Decision-1 sign-off point (A3's status, the template residue if raised, readiness for Phase 3), and any follow-up each created.
- **Lessons and templates.** Record which Decision 2 and Decision 3 items review-fix applied, with the file each changed.
- **Coordination notes.** Sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/public-source-launch/progress/ .context/praxis/specs/public-source-launch/spec.md`, and record each note's disposition as found, without assuming a state.
  - A note the review resolved (for example a `[psl-2-6 → psl-2-review]` template-residue note, once the human decided it) is flipped in its source location to `(closed: psl-2-review)` with its body unchanged.
  - Re-carry every still-open note whose surface belongs to a later phase as one literal line-start `COORDINATION-NOTE (open):` token, with `original token at session-NNN.md:L`. At authoring there were three distinct open notes (five line-start tokens: three originals at session-006:111, session-006:116 and session-007:148, and two re-carries at session-007:144 and :146): `[psl-1-6 → psl-4-2]`, `[psl-1-6 → psl-4-1]` and `[psl-1-review → psl-5-1]`. Re-carry each distinct note once, citing its newest token; Phase 2 may have added notes to `psl-5-1`. Add any new note the review, the human decisions or review-fix created.
  - Do not number re-carried notes as a list: each token must begin its line.
  - Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count, which must equal the notes you carried.
- **Diagrams.** If review-fix edited a diagram, or touched code a Phase 2 diagram depicts (use the review-fix handoff's file list), follow the documentation template's Step 5. For a minor change, invoke `/mermaid-diagram update {path} "{description}"`; it validates the syntax and sets the `updated` date and a changelog entry itself, so do not add a second. For a major or uncertain change, invoke `/mermaid-diagram update-status {path} outdated "Review-fix psl-2-review: {reason}"`. Do not run `mermaid-cli` here. Record the decision either way.
- **Commit message.** Use `[psl-2-review]: chore - Mark Phase 2 review <passed|failed>, record session-NNN`, per the review documentation template, with the literal `{orchestrator will substitute}` placeholder in `Co-Authored-By`. If review-fix changed files in `docs-site` or `marketing-site`, give one message and one staging list per repo.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
