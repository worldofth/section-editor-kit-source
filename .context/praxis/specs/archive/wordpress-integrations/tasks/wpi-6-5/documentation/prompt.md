# Documentation — wpi-6-5: useRegisteredShortcodes TanStack Query hook

Standard documentation flow per `.context/praxis/templates/documentation/standard.md`.

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-6-5`
- `task_title`: `useRegisteredShortcodes TanStack Query hook + Vitest`
- `task_complexity`: `1hr`
- `diagrams`: `[]`
- `prescribed_lessons`: `[mock-referential-stability]`

## Steps

### Step 1: Progress Session

Write `progress/session-{NNN}.md`. Ground in `git status` and `git diff --stat`. Two files expected (both new): `src/hooks/useRegisteredShortcodes.ts`, `src/hooks/useRegisteredShortcodes.test.ts`.

Narrative: the hook mirrors `usePostSearch.ts` adapted to a finite-list query (useQuery, not useInfiniteQuery), namespace `wce` instead of `wp`, no pagination, returns `{shortcodes, loading, error}` tuple. Vitest covers 5 named scenarios using vi.hoisted-mocked apiFetch and per-test QueryClient wrappers. No component consumes the hook yet — wpi-6-6 ships the first consumer.

Lessons Applied section: `mock-referential-stability` + universals (`vi-hoisted-for-vi-mock-factory`, `wp-apifetch-parse-false-rejects`, `handoff-runtime-read`).

### Step 2: Progress Index

`type: standard`. `lessons_applied: [mock-referential-stability, ...universals]`.

### Step 3: Task Index

- `wpi-6-5.status: passed`/`failed`
- `wpi-6-5.failure_count` and `last_failure_reason` per standard rules.
- `current_phase`: 6 (no change).
- `next_task`: `wpi-6-6` (deps `[wpi-6-1, wpi-6-4, wpi-6-5]` all now satisfied after wpi-6-5 closes).

### Step 3a: Assumption Validation Log

No assumption rows are validated by this task. Note in handoff: "No Assumption Log rows affected by wpi-6-5 — hook is internal infrastructure that doesn't exercise A4 (premium-field-flag gating) or A6 (shortcode v1 UX) until wpi-6-6 consumes it."

### Step 3b: Deviation Meta-Counter

If generator reported no deviations, no update needed.

### Step 4: Diagrams

Skip — empty.

### Step 5: Commit Message

Commit type: `feat` (new production capability — a new query hook ships, even if no consumer exists yet).

```
[wpi-6-5]: feat - Add useRegisteredShortcodes TanStack Query hook

Mirror usePostSearch's canonical TanStack Query pattern, adapted for
a finite-list query against the premium plugin's GET
/wce/v1/shortcodes/registered endpoint (wpi-6-2). Query key namespace
is 'wce' to distinguish our endpoints from WP-native ones.

Returns the {shortcodes, loading, error} ergonomic tuple that
ShortcodeField (wpi-6-6) will consume. Vitest covers five scenarios:
query key shape, successful response transformation, two error paths,
and loading state — using vi.hoisted-declared apiFetch mock per the
universal vi-hoisted-for-vi-mock-factory discipline.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the placeholder.

### Step 6: Process Reflection

`handoffs/process-reflection-documentation.md`.

## Output Format

Per `templates/handoff/documentation-result.md`.
