# ifm-7.6-4 — Documentation

Standard documentation flow per `.context/praxis/templates/documentation/standard.md`.

## Task-specific notes

- **Task ID**: `ifm-7.6-4`
- **Title**: "Missing-source-field silent-skip behaviour — Vitest + PHPUnit parity case + Playwright assertion"
- **Phase**: 7.6
- **Spec path**: `.context/praxis/specs/inactive-fields-and-migrations/`
- **Complexity estimate**: 1hr
- **Prescribed lessons**: `cross-source-schema-parity`, `test-failures-never-out-of-scope`

## Hard constraint — DO NOT COMMIT

Read-only git. Orchestrator commits.

## Progress session

Next session number from `progress/index.yaml`. Standard template unless the generator reports a deviation (e.g., a runner emitted spurious failures on source-missing and they had to fix it, OR they deferred the Playwright assertion with a proposed follow-up). In either deviation case, use the deviation flow + template.

## Task status update

Edit `tasks/index.yaml`:
- `status: passed` or `failed`
- Append deviations if any
- Advance `next_task` to `ifm-7.6-5` if passed

## Diagram evaluation

Empty `diagrams` — no updates expected. If the optional Playwright assertion was added and exercises a new user-facing flow, no diagram impact (the flow is "no flow"; nothing user-visible happens).

## Commit message

```
[ifm-7.6-4]: test - Pin silent-skip behaviour for source-missing migration rules across runners

<2-3 sentences: explicit-named tests added on TS + PHP sides; optional Playwright scenario yes/no + rationale; any deviation>.

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

## Output

`handoffs/documentation-result-{N}.md` per template, then `handoffs/process-reflection-documentation.md`.
