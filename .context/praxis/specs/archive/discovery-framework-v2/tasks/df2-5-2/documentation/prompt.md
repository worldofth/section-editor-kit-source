# Documentation Prompt — df2-5-2

You are the documentation step for `df2-5-2` ("Delete four category SKILL directories"). Write the progress session, update the tasks index, advance `next_task` to the next pending task, and produce the documentation handoff.

Working directory: `/data/projects/wp-component-editor/`.

## Inputs

Read these handoffs from `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-2/handoffs/`:

- `generator-result-{N}.md` (latest iteration)
- `evaluator-result-{N}.md` (latest iteration; verdict `pass`)
- `process-reflection-generator.md` (optional)
- `process-reflection-evaluator.md` (optional)

Also read:

- `.context/praxis/templates/documentation/standard.md` — your standard variant template
- `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` — the global tasks index
- `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` — the progress sessions index

## Step 1 — Write the Progress Session

Write the next progress session file at `.context/praxis/specs/discovery-framework-v2/progress/session-NNN.md` (use the next sequential number after the latest session in `progress/index.yaml`).

The session should narrate:

- **Outcome**: passed.
- **Changes**: four `git rm -r` invocations removed the v1 category SKILL directories (`.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`). The discovery framework's routes/ tree now contains exactly six route directories plus the `routes.md` catalogue file. Approximately 870 lines of code were removed across the four deleted SKILL.md files. Cross-grep sweep verified zero residual references OUTSIDE `routes.md` (which Phase 5 task df2-5-3 owns the rewrite for) and historical commit messages (explicitly out of sweep scope).
- **Verification**: Phase S sub-checks S1 (git status — four `D ` entries) through S6 (four ripgrep sweeps — only-in-routes.md hits) all passed. Phase P documented N/A by design. Phase Q confirmed lesson application and scope containment.
- **Lesson applied**: `refactors-replace` (weight 4) — the Deletion-List-as-Authorisation-Contract framing was the load-bearing discipline.
- **Deviations**: copy any deviations from the generator handoff. If empty, state none recorded.
- **Process notes**: any friction from process reflections (sandbox denials on `git rm -r`, etc.).

## Step 2 — Diagram Evaluation

The task's `diagrams` array in `tasks/index.yaml` is `[]`. No diagrams to update. The spec's Diagram Impact section confirms no diagram is affected by Phase 5.

Record in the progress session: "Diagram evaluation: skipped — no diagrams affected per spec Diagram Impact section."

## Step 3 — Update the Tasks Index

Edit `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`:

1. Set `tasks` entry for `df2-5-2`: `status: passed`. Leave `failure_count` at current value; set `last_failure_reason: ""` (or null).

2. Set `current_phase: 5` (no change).

3. Set `next_task: df2-5-3` (the next Phase 5 implementation task; its dependency df2-5-2 is now passed).

4. Update `deviation_tracking.current_count` if the generator recorded any budget-counted deviations.

## Step 4 — Update Progress Index

Append the new session entry to `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`. Follow the existing entries' shape.

## Step 5 — Write Documentation Handoff

Write `handoffs/documentation-result-1.md` per `.context/praxis/templates/handoff/documentation-result.md`. Summarise the progress session, tasks/index updates, progress/index update, and the no-diagrams outcome.

## Step 6 — Commit Message Draft

Draft the commit message:

```
[df2-5-2]: chore - Delete four v1 category SKILL directories

Removed .frameworks/discovery/routes/discovery-{identity,positioning,
audience,messaging}/ via git rm -r. The discovery framework's routes/
tree now contains exactly six route directories: init, discovery,
discovery-framework, category-retrospective, review-questions,
synthesise-foundation. Approximately 870 lines of v1 category-SKILL
code removed; cross-grep verifies zero residual references outside
.frameworks/discovery/routes.md (which df2-5-3 owns the rewrite for).

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

Adjust the Co-Authored-By line to match the documentation model (haiku per the task folder index).

## Boundaries — What You Do NOT Do

- You do not modify any file under `.frameworks/discovery/` (the surviving routes and the routes.md catalogue are untouched until df2-5-3 lands).
- You do not run validations — the evaluator already did.
- You do not run `git add`, `git commit`, or `git push` — the orchestrator handles commits.
- You do not modify any A1-A7 row in the spec's Assumption Validation Log — Phase 5 does not validate any A-row in this task (A6 is validated at Phase 5 close in df2-5-review, not here).
- You do not spawn sub-agents.
