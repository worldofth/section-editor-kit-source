# Documentation — wpi-5-2

You are the documentation agent for `wpi-5-2`. The task is well-specified (hook shape, query key, field-component migration pattern all defined in spec.md's Phase 5 Requirements), so this documentation prompt uses the `standard.md` shape. Capture any unexpected deviation but expect none.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The evaluator's handoff: `handoffs/evaluator-result-{N}.md` (latest iteration).
3. The handoff index: `handoffs/index.yaml`.
4. The progress index: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`.
5. The global tasks index: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.

## What to write

### (1) Session entry

Write `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` (zero-padded 3-digit session number, one past the current `last_session`).

Session content:

- **Task ID + title**: `wpi-5-2` — Migrate PostObjectField and TaxonomyField to typed hooks (usePostSearch + useTermSearch)
- **Phase**: 5
- **Verdict**: per the evaluator's handoff
- **Summary** (2–3 paragraphs): what was implemented (two new hooks at `src/hooks/usePostSearch.ts` and `src/hooks/useTermSearch.ts`, two field-component migrations); the query key shape; the pagination semantics (parse: false + X-WP-TotalPages reading); the test-mock approach (module-level constants per `mock-referential-stability`).
- **Files changed**: paste the generator's "Files changed" table verbatim.
- **Deviations**: if any. Capture in `tasks/index.yaml` deviations array if present.
- **Lessons applied**: enumerate `mock-referential-stability` (weight 2) with the grounding artefact the generator named.
- **Coexistence audit result**: paste the `rg useContentSearch src/` output from the evaluator's audit. Confirms three field-component consumers + LinkField still call the legacy hook.
- **Phase 5 progress signal**: wpi-5-2 is the second of four implementation tasks in Phase 5. After it passes, `wpi-5-3` becomes the next pending task — migrates UserField, MenuField, and LinkField, then deletes `useContentSearch`.

### (2) Update progress index

Append to `.context/praxis/specs/wordpress-integrations/progress/index.yaml`:

```yaml
- session: NNN
  date: YYYY-MM-DD
  task: wpi-5-2
  type: implementation
  verdict: passed   # or failed
  file: session-NNN.md
```

### (3) Update task status

Edit `tasks/index.yaml` for the `wpi-5-2` entry:

- Set `status` to `passed` or `failed`.
- Update `failure_count` and `last_failure_reason` per the iterate cycle.
- Append any landed deviations to the `deviations` array.

### (4) Update next_task pointer

After `wpi-5-2` passes, `next_task` becomes `wpi-5-3`. Edit the top-level `next_task` field in `tasks/index.yaml`.

### (5) Diagram update assessment

No diagram is named in this task's `diagrams: []` array. No update required. If you notice a relevant diagram in `.context/praxis/diagrams/` that this migration touched (e.g., a field-rendering diagram showing the data-fetch path), document the observation but do not modify.

### (6) Commit type signal

Recommend a commit message body for the orchestrator:

```
[wpi-5-2]: refactor - Migrate PostObjectField + TaxonomyField to typed TanStack Query hooks

- New src/hooks/usePostSearch.ts: useInfiniteQuery wrapper for /wp/v2/search
- New src/hooks/useTermSearch.ts: useInfiniteQuery wrapper for /wp/v2/{taxonomy}
- Both hooks consume apiFetch with parse: false to read X-WP-TotalPages header
- PostObjectField and TaxonomyField bind SearchCombobox to the new hooks; UI shape unchanged
- Vitest coverage for new hooks: initial fetch, fetchNextPage, error path, mock stability
- useContentSearch remains live for UserField, MenuField, LinkField; deletion lands in wpi-5-3

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Commit type `refactor` because the user-visible behaviour is unchanged — the underlying data-fetch substrate moves, but the field rendering / selection contract is preserved. If the verdict is FAIL, use `chore` or `fix` per standard rules.

## Phase boundary signalling

After this task passes, the next pending task is `wpi-5-3`. Note this in the session:

> The PostObjectField + TaxonomyField migrations are in place. The next pending task is wpi-5-3, which migrates UserField, MenuField, and LinkField (the fifth useContentSearch consumer discovered during Phase 5 narration) and deletes the useContentSearch hook.

## What you do NOT do

- You do NOT write code.
- You do NOT re-run validations.
- You do NOT run `git commit`.
- You do NOT spawn sub-agents.

## Output format

Write your handoff to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:

1. **Session reference**: path to the new `session-NNN.md`.
2. **Progress-index update**: appended YAML snippet.
3. **Tasks-index update**: YAML diff (status, failure_count, deviations, next_task).
4. **Diagram outcome**: not-updated; rationale (no diagram in this task's array).
5. **Recommended commit message**: full body for the orchestrator.
6. **Process reflection**: brief reflection to `handoffs/process-reflection-documentation.md`.
