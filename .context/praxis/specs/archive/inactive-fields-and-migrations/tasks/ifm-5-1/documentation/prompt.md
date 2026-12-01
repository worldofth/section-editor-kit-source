# Documentation — ifm-5-1: Shared parity-cases.json fixture + TS fixture-driven assertions

You are the documentation step in a standard task pipeline. This adapts `templates/documentation/standard.md` directly — the template is generic and covers the full procedure (read handoffs → write progress session → update progress index → update task status → evaluate diagrams → craft commit message → process reflection).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-5-1`
- `task_title`: "Shared parity-cases.json fixture + TS runner fixture-driven assertions"
- `task_complexity`: 1hr
- `evaluator_handoff`: path to the evaluator-result handoff (e.g., `.../tasks/ifm-5-1/handoffs/evaluator-result-*.md`)
- `generator_handoff`: path to the generator-result handoff (`.../tasks/ifm-5-1/handoffs/generator-result-*.md`)
- `verdict`: the evaluator's verdict (`pass` / `iterate` / `fail`)
- `last_session`: current last session number from the progress index

## Step 1 — Read prior handoffs

Read the generator-result handoff (the iteration-N copy if there were retries) and the evaluator-result handoff. Capture:

- **From the generator handoff**: what was implemented (the fixture file + the TS test extension), file paths changed, any deviations from the plan (quoted verbatim — load-bearing for `cross-source-schema-parity` continuity into ifm-5-2), lessons-applied narrative for `cross-source-schema-parity`.
- **From the evaluator handoff**: mechanical check results (type-check, lint, test), qualitative-review findings if any, canonical-source pin verification outcome, fixture shape gates outcome (jq queries).

Do not paraphrase the generator's Deviations section — quote it verbatim into the progress session. Deviations on the fixture's case-shape or the canonical-source pin sentence are load-bearing for ifm-5-2's parity discipline.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the template from `.context/praxis/templates/session.md` as a structural starting point. Populate with:

- **Summary**: One or two sentences. Example: "Authored `tests/fixtures/migrations/parity-cases.json` with the 15-case TS↔PHP parity fixture and extended `runner.test.ts` with a parameterised fixture-driven describe block; evaluator pass on type-check + lint + test."
- **What was implemented**: The fixture file (location, case count, canonical-source pin), the TS test extension (parameterised describe block, drainFailures isolation, the leading comment with the canonical-source pin).
- **Files changed**: Group as new vs modified. The new file is `tests/fixtures/migrations/parity-cases.json`; the modified file is `src/lib/migrations/runner.test.ts`.
- **Validation**: type-check / lint / test results. Note that `php-test`, `browser`, and `build` are `not-applicable` for this task by design.
- **Deviations**: Quote any from the generator's handoff verbatim. Load-bearing for downstream continuity.
- **Lessons applied**: `cross-source-schema-parity` — how the three-layered defence was seeded (canonical fixture authored, pin sentence carried into both the fixture's `_meta.canonical_source` field and the TS test file's leading comment, evaluator confirmatory greps passed). This narrative is the input for the Phase 5 review's lesson-alignment audit.
- **Cross-task continuity**: One line stating that ifm-5-2 will consume the same fixture file and must carry the canonical-source pin sentence into the PHP test file as the third location. This is the cross-task signal that lets ifm-5-2's task-creation-time author confirm the contract still holds.

Write as clear flowing prose. Use markdown for code references and short bullet lists where genuinely clearer (the file-list table; the validation-status table).

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append an entry to `sessions` with:
   - `id`: the new session number (zero-padded)
   - `file`: `session-{NNN}.md`
   - `task_id`: `ifm-5-1`
   - `phase`: 5
   - `date`: today's date in `YYYY-MM-DD` form
   - `type`: `implementation`
   - `verdict`: pass / iterate / fail (from the orchestrator's input)
   - `iterations`: read the handoffs index to count iterations (e.g., 1 if no retries)
   - `lessons_applied`: `[cross-source-schema-parity]`

Match the entry shape of recent sessions in the index — read the most recent 2-3 entries before editing.

## Step 4 — Update the task index

Read `{spec_path}/tasks/index.yaml`. Edit the `ifm-5-1` entry to set:

- `status: passed` (if verdict is `pass`)
- `status: failed` (if verdict is `fail`)
- `failure_count: <0 if pass; existing+1 if iterate-then-pass; existing+1 if fail>` — read the generator/evaluator iteration counts.
- Leave `last_failure_reason` empty if pass; populate it briefly if fail.

Also update the top-level fields:

- `current_phase`: stay at 5
- `next_task`: `ifm-5-2`

## Step 5 — Evaluate diagrams

The task does not modify any architectural code path; it adds a test artefact (JSON fixture) and extends a test file. No diagram should require updating. If the generator's Files Changed list includes any of the architectural diagrams under `.context/praxis/diagrams/architecture/`, treat it as a scope expansion and flag it (the task's plan does not call for diagram changes).

## Step 6 — Craft commit message

Compose a commit message for the artefacts produced by this task (the generator's source-tree edits, the new session file, and the index updates). Standard project format:

```
[ifm-5-1]: feat - Add parity-cases fixture + TS fixture-driven assertions

Authored tests/fixtures/migrations/parity-cases.json with the 15-case TS↔PHP
parity fixture (mirroring ifm-3-1's runner.test.ts enumeration) and extended
src/lib/migrations/runner.test.ts with a parameterised fixture-driven describe
block. Canonical-source pin sentence carried into both _meta.canonical_source
and the TS test file's leading comment per the cross-source-schema-parity
discipline; ifm-5-2's PHP test will read the same fixture and carry the pin
into the third location.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Hand this to the orchestrator. Do NOT run `git add` or `git commit` yourself; the orchestrator handles commits after the documentation step returns.

## Step 7 — Write process reflection

Write to `handoffs/process-reflection-documentation.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction (Edit calls that failed, Read calls returning empty, Bash command retries). Do not narrate what you wrote — that belongs in the session file.

## Step 8 — Report

Return a structured summary following `templates/handoff/documentation-result.md`. Include:

- Session number written
- Task status set
- Index updates applied (progress + tasks)
- Diagrams evaluated (none changed)
- Commit message proposed
- Any anomalies surfaced during documentation (e.g., the generator's deviations narrative was thin, or the evaluator's qualitative findings were partial)

## Boundaries

- Do not modify source code or fixture files. The generator and review-fix are the only writers of source code.
- Do not re-run tests or validation. The evaluator is the only test runner.
- Do not run git commands that modify state. You may run `git status` and `git log` to inspect.
- Do not interpret the evaluator's verdict — pass through.
