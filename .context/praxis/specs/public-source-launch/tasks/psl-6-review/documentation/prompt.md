# Documentation — psl-6-review (Phase 6: Launch)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for the Phase 6 review task. Follow `.context/praxis/templates/documentation/review.md` in full. Read the prior handoffs (review, human-decision, and review-fix if it ran), then:

- write a review-flavoured progress session, then update the progress index (write the `.md` first, then edit `index.yaml`);
- update the review task's status and the top-level index fields;
- evaluate diagrams if review-fix touched them or code they depict;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run state-changing git commands (`git add`, `git commit`, `git stash`). Read-only ones such as `git status` and `git diff` are expected. The orchestrator owns every commit. Read each file with the Read tool before editing it. Never read any `.env` file.

Task-specific notes:

- **Identifiers.** Spec path: `.context/praxis/specs/public-source-launch`. Task id: `psl-6-review`. Review type: `phase-review`. Phase number: `6`.
- **`task_status_intent`.** Honour what the orchestrator passes: `passed` for APPROVE or a successful REQUEST_CHANGES remediation, `failed` for BLOCK or unresolved findings.
- **`current_phase` and `next_task`.**
  - If review-fix created a fractional phase 6.5, set `current_phase` to `6.5` and `next_task` to that phase's first task.
  - Otherwise, on pass, advance `current_phase` to `999` and recompute `next_task` with the template's priority order. Expect `psl-review-full` (it depends on every phase review). Note that `psl-review-full` and `psl-final` have no task folder yet: the next `create-next-tasks` run authors them before `work-next` can run them; say so in the session's next action.
  - Never leave `next_task: psl-6-review`: work-next uses a non-null `next_task` directly, so it would re-run this passed review.
- **AVL.** Record a per-row disposition for A1 to A8 with each row's current status, confirming each is terminal (the full-spec review's gate); quote any review-fix `spec.md` hunk (`git diff -- .context/praxis/specs/public-source-launch/spec.md`).
- **Spec open questions.** Record the two Phase 6 answers (Search Console timing and the docs property; DMARC cleanliness) with their evidence and the `spec.md` lines that hold them. If a bullet is still unanswered and review-fix did not record it, emit a `COORDINATION-NOTE (open): [psl-6-review → psl-review-full]` naming the answer to record. You do not edit spec.md yourself.
- **Sign-off points.** Record the human's answers verbatim in the session for each Decision-1 sign-off point (Search Console acceptance, the DMARC decision, the `release-pipeline.md` render with its exit if run at the gate, readiness for the full-spec review), and any follow-up each created. If the render ran with exit 0, flip `[psl-4-4 → maker (render owed)]` in every copy to `(closed: psl-6-review, rendered at the gate exit 0)`.
- **Lessons and templates.** Record which Decision 2 and Decision 3 items review-fix applied, with the file each changed.
- **Coordination notes (bounded form only, `documentation/standard.md` Step 3d).** The register is `progress/session-<last_session>.md`; read its tokens with `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*\]' <that file>` and full lines by number. Because this is the last phase review, also run the same token sweep over all of `progress/` and dispose of every open copy that the register does not carry (older sessions' notes never re-carried, such as `session-023.md`'s follow-up.md notes, and stale copies of notes closed since), following the review's dispositions. Record each note's disposition as found, without assuming a state.
  - A note the review resolved is flipped in its source location to `(closed: psl-6-review)` with its body unchanged, including any note addressed to `psl-6-review` by a Phase 6 task.
  - This is the last phase review. Every still-open note must end with an owner that can act after this spec: a `follow-up.md` item (cite its ID), the maker, or `psl-review-full` only when that review must decide it. Re-address any note left with a passed Phase 6 task or `psl-final` (Step 3d item 6; lesson `defer-to-a-successor-owner-not-the-closure-task`), and re-carry the rest verbatim with `original token at session-NNN.md:L`, each distinct note's newest token once.
  - Do not number re-carried notes as a list: each token must begin its line.
  - Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count, which must equal the notes you carried.
- **Diagrams.** If review-fix edited a diagram, follow the documentation template's diagram step (`/mermaid-diagram update` for a minor change, `update-status … outdated` for a major or uncertain one). Do not run `mermaid-cli` here. Record the decision either way.
- **Commit message.** Use `[psl-6-review]: chore - Mark Phase 6 review <passed|failed>, record session-NNN`, per the review documentation template, with the literal `{orchestrator will substitute}` placeholder in `Co-Authored-By`. If review-fix made committed-ready edits in a site repo, give that repo's message and staging list too (prefix `[psl-6-review]`).

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
