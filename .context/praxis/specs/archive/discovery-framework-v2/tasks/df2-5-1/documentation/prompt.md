# Documentation Prompt — df2-5-1

You are the documentation step for `df2-5-1` ("Update init SKILL to seed categories and skip question-ledger"). Your job is to write the task's progress session, update the task's status in the global tasks index, advance `next_task` to the next pending task in priority order, and produce the documentation handoff.

Working directory: `/data/projects/wp-component-editor/`.

## Inputs

Read these handoffs from `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-1/handoffs/`:

- `generator-result-{N}.md` (latest iteration — the one whose verdict the evaluator passed)
- `evaluator-result-{N}.md` (latest iteration; verdict `pass`)
- `process-reflection-generator.md` (optional context for the progress session's process notes)
- `process-reflection-evaluator.md` (optional)

Also read:

- `.context/praxis/templates/documentation/standard.md` — your standard variant template
- `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` — the global tasks index you will update
- `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` — the progress sessions index you will append to

## Step 1 — Write the Progress Session

Write the next progress session file at `.context/praxis/specs/discovery-framework-v2/progress/session-NNN.md` (use the next sequential number after the latest session in `progress/index.yaml`).

Follow the prose conventions in `templates/documentation/standard.md`. The session should narrate:

- **Outcome**: passed (assuming evaluator verdict is `pass`).
- **Changes**: four surgical Edits to `.frameworks/discovery/routes/init/SKILL.md` that add the per-category guidance scaffolding (Step 2 directory list, Step 3 third copy operation, Step 4b verification table row, Step 5 success report). The init SKILL now scaffolds `.context/discovery/categories/` at bootstrap time with four per-category guidance files (identity, positioning, audience, messaging).
- **Verification**: the seven Phase S sub-checks plus three Phase P checks all passed. No regression on the surfaces df2-4-1's sweep cleaned (zero hits on the four category-SKILL names, zero hits on `question-ledger`, eight File-N-of-M headings reading "of 8" preserved).
- **Deviations**: copy any deviations from the generator handoff's Deviations section. If empty, state none recorded.
- **Process notes**: any friction or recovery patterns surfaced in the process reflections (anchor drift recoveries, sandbox denials, etc.).

## Step 2 — Diagram Evaluation

Read the task's `diagrams` array in `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. For df2-5-1, the array is `[]` (empty). No diagrams to update. The spec's Diagram Impact section confirms no diagram is affected by Phase 5.

Record in the progress session: "Diagram evaluation: skipped — no diagrams affected per spec Diagram Impact section."

## Step 3 — Update the Tasks Index

Edit `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`:

1. Set `tasks` entry for `df2-5-1`: `status: passed`. Leave `failure_count` at its current value, set `last_failure_reason: ""` (or null).

2. Set `current_phase: 5` (no change — Phase 5 review closes Phase 5, not this implementation task).

3. Set `next_task: df2-5-2` (the next Phase 5 implementation task in priority order; its dependencies df2-1-1, df2-2-1, df2-4-1 are all already passed).

4. Update `deviation_tracking.current_count` if the generator recorded any budget-counted deviations; append the task id to `deviation_tracking.tasks_with_deviations` if applicable.

## Step 4 — Update Progress Index

Edit `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` to append the new session entry. Follow the existing entries' shape (read the file to confirm format).

## Step 5 — Write Documentation Handoff

Write `handoffs/documentation-result-1.md` per `.context/praxis/templates/handoff/documentation-result.md` (read the handoff schema). Summarise:

- The progress session number and file path you wrote.
- The tasks/index.yaml updates applied (status, next_task, current_phase, deviation tracking).
- The progress/index.yaml entry appended.
- The diagram evaluation outcome (skipped — no diagrams).

## Step 6 — Commit Message Draft

Draft the commit message the orchestrator will use. Format:

```
[df2-5-1]: chore - Update init SKILL to seed categories and skip question-ledger

Four surgical edits to .frameworks/discovery/routes/init/SKILL.md adding
the per-category guidance scaffolding: Step 2 directory list, Step 3 third
recursive copy operation, Step 4b verification table row, Step 5 success
report. The init route now scaffolds .context/discovery/categories/ at
bootstrap time with four per-category guidance files (identity.md,
positioning.md, audience.md, messaging.md). No regression on df2-4-1's
sweep-cleaned surfaces; File-N-of-M headings preserved at 8.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

Adjust the Co-Authored-By line to match the model you are executing as (haiku per the task folder index).

## Boundaries — What You Do NOT Do

- You do not modify the deliverable file (`.frameworks/discovery/routes/init/SKILL.md`) — the generator owns that.
- You do not run validations — the evaluator already did.
- You do not run `git add`, `git commit`, or `git push` — the orchestrator handles commits.
- You do not modify any A1-A7 row in the spec's Assumption Validation Log — Phase 5 does not validate any A-row in this implementation task (A6 is validated at Phase 5 close, in the review task df2-5-review, not here). Leave the Assumption Validation Log untouched.
- You do not spawn sub-agents.
