# Documentation — ifm-1-2: Path utility (TS + PHP)

You are the documentation step for ifm-1-2. Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. This task-specific prompt names parameters and task-specific notes.

## Context the orchestrator hands you

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-1-2`
- `task_title`: "Path ↔ dotted-string utility (TS + PHP)"
- `task_complexity`: 30min
- `prescribed_lessons`: `[]`
- `diagrams`: `[]`

## Task-specific notes

1. **Cross-source parity surface**: This task is the first byte-identical TS↔PHP surface in the spec. The session prose should explicitly call out the parity table — the same canonical fixture cases drive both the Vitest `it.each` and the PHPUnit `@dataProvider`. Phase 5 (ifm-5-1, ifm-5-2) will codify this surface as the shared `parity-cases.json` fixture; reference that forward-link in the session so a future reader can follow the thread.

2. **Autoloader / phpunit subdirectory wiring**: If the generator had to touch `phpunit.xml.dist` (or composer.json, or the PSR-4 autoload mapping) to make subdirectory tests discoverable, that's a coordination note worth surfacing in the session. Future tasks in this spec (Phase 5 PHP runner) will land more files under `WCE\Migrations` and `WCE\Tests\Migrations`; the wiring established here makes that future work mechanical.

3. **Assumption Validation Log**: This task does not validate any of the seven A-rows directly. Skip Step 3a unless the generator's handoff names new evidence for an A-row — unlikely for this task. Note "no assumption-log changes" in the documentation result under "Assumption Log audit".

## Commit message

```
[ifm-1-2]: feat - Add Path ↔ dotted-string utility (TS + PHP)

Adds the path serialisation utility pair that the TS and PHP migration
runners (Phase 3 and Phase 5) will consume. Module pair:

- src/lib/migrations/path.ts (+ path.test.ts) — TS pure functions
- site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php
  (+ tests/Migrations/PathTest.php) — PHP mirror

The two implementations share a canonical fixture table covering eight
round-trip cases plus the leading-/trailing-dot throw cases. Both encode
the same number-detection regex (`/^(0|[1-9]\\d*)$/`) so a path segment
like `"2"` consistently parses to the number `2` across runtimes — the
precursor surface for the Phase 5 parity-cases.json fixture file.

Records session-NNN in the spec progress index.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

If the autoloader / phpunit wiring required a config edit, mention it briefly in the body so future readers can locate the precedent. If the task failed, switch to `[ifm-1-2]: chore - Mark failed: <one-line failure summary>`.

## Standard procedure

Follow `.context/praxis/templates/documentation/standard.md` end-to-end: write session, update progress index, update tasks index, run assumption-log audit (likely no changes), skip Step 3b unless the generator reported deviations, skip Step 4 (no diagrams), craft the commit message, write the documentation-result handoff, write the process reflection. Hard constraint: do NOT run any state-changing git command — the orchestrator owns commits.
