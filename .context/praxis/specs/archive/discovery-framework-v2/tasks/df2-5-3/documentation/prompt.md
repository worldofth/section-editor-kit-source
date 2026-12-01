# Documentation Prompt — df2-5-3

You are the documentation step for `df2-5-3` ("Rewrite routes.md catalogue to reflect six surviving routes"). Write the progress session, update the tasks index, advance `next_task` to the next pending task (the Phase 5 review), and produce the documentation handoff.

Working directory: `/data/projects/wp-component-editor/`.

## Inputs

Read these handoffs from `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-3/handoffs/`:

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
- **Changes**: two surgical Edits to `.frameworks/discovery/routes.md`. Edit 1 rewrote the Status paragraph from v1 framing (nine routes / five Workshop routes / four category-session skills) to v2 framing (six routes / two Workshop routes / unified discovery-framework SKILL). Edit 2 replaced the five v1 Workshop H3-style entries with two v2 entries (`[discovery]` orchestrator + `[discovery-framework]` unified per-framework SKILL). The Bootstrap, Evolution, Synthesis sections and the preamble are preserved byte-for-byte.
- **Verification**: six Phase S sub-checks (scope containment, six route-link bullets, six surviving routes named, zero deleted-SKILL-name residuals, Status paragraph v2 framing, preserved sections byte-for-byte) all passed. Three Phase P sub-checks (entry shape parity, description-paragraph length, trigger-phrase quoting) passed. Phase Q confirmed trigger-phrase coverage (union of v1 discovery + four category SKILLs) and the positional-args note in the discovery-framework entry.
- **Trigger-phrase migration outcomes**: cite the count before/after and any runtime-extracted additions from the generator handoff.
- **Deviations**: copy from the generator handoff's Deviations section. If empty, state none recorded.
- **Process notes**: any friction from process reflections.

## Step 2 — Diagram Evaluation

The task's `diagrams` array in `tasks/index.yaml` is `[]`. No diagrams to update. Spec's Diagram Impact section confirms no diagram is affected by Phase 5.

Record: "Diagram evaluation: skipped — no diagrams affected per spec Diagram Impact section."

## Step 3 — Update the Tasks Index

Edit `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`:

1. Set `tasks` entry for `df2-5-3`: `status: passed`. Leave `failure_count` at current value; set `last_failure_reason: ""`.

2. Set `current_phase: 5` (no change — Phase 5 closes at the review task, not here).

3. Set `next_task: df2-5-review` (the Phase 5 review task; its dependencies df2-5-1, df2-5-2, df2-5-3 are all now passed).

4. Update `deviation_tracking.current_count` if the generator recorded any budget-counted deviations.

## Step 4 — Update Progress Index

Append the new session entry to `.context/praxis/specs/discovery-framework-v2/progress/index.yaml`.

## Step 5 — Write Documentation Handoff

Write `handoffs/documentation-result-1.md` per `.context/praxis/templates/handoff/documentation-result.md`. Summarise the progress session, tasks/index updates, progress/index update, and the no-diagrams outcome.

## Step 6 — Commit Message Draft

```
[df2-5-3]: chore - Rewrite routes.md catalogue to reflect six surviving routes

Two surgical edits to .frameworks/discovery/routes.md: (1) Status paragraph
rewrite from v1 framing (nine routes / five Workshop routes / four category-
session skills) to v2 framing (six routes / two Workshop routes / unified
discovery-framework SKILL); (2) Workshop section collapse from five v1 H3
entries to two v2 entries (discovery + discovery-framework). Bootstrap,
Evolution, Synthesis sections preserved byte-for-byte. Trigger-phrase
migration: discovery orchestrator now carries the union of v1 discovery
plus the four category SKILLs' trigger surfaces. Zero residual references
to the four deleted SKILL names remain.

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

Adjust the Co-Authored-By line to match the documentation model (haiku).

## Boundaries — What You Do NOT Do

- You do not modify any file other than the tasks/index and progress/index plus your handoff/reflection files.
- You do not run validations.
- You do not run `git add`, `git commit`, or `git push`.
- You do not modify any A1-A7 row in the spec's Assumption Validation Log — A6 is validated at Phase 5 close in df2-5-review, not here.
- You do not spawn sub-agents.
