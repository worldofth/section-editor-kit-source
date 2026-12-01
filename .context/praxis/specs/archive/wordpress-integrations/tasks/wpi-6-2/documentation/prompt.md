# Documentation — wpi-6-2: Premium plugin GET /wce/v1/shortcodes/registered REST route

You are the documentation step. The generator and evaluator have completed. Your job is to record progress, update indexes, craft a commit message, and write a process reflection. You do not modify source code, run tests, or run git state-changing commands.

Follow the standard documentation flow in `.context/praxis/templates/documentation/standard.md` for the full procedure. This prompt names task-specific anchors only.

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-6-2`
- `task_title`: `Premium plugin — add GET /wce/v1/shortcodes/registered REST route`
- `task_complexity`: `2hr`
- `diagrams`: `[]`
- `prescribed_lessons`: `[wp-cross-plugin-hook-contract]`

## Steps

### Step 1: Write Progress Session

Write `progress/session-{NNN}.md` per the standard template. Ground in `git status` and `git diff --stat` — the diff should contain two files:

- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (route registration + handler additions)
- `site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` (new test class)

The session's narrative should record:

- The new route shape (`GET /wce/v1/shortcodes/registered`) and what it returns (`{shortcodes: [{tag: string}]}`, sorted ASC).
- The permission floor decision (`edit_posts`) and rationale (editors need it for the tag-picker workflow; not `manage_options`).
- The test coverage shape (auth-rejection 401 + 403, happy path 200, sort discipline).
- What was deliberately deferred to later Phase 6 tasks: cross-plugin field-type discovery infrastructure (wpi-6-3), wce_text() render-time fix + shortcode.yaml field-type config (wpi-6-4), `useRegisteredShortcodes` TanStack Query hook (wpi-6-5), ShortcodeField React component (wpi-6-6), CF7 browser test (wpi-6-7).

Include a `### Lessons Applied` section per `documentation/standard.md` Step 1 — list `wp-cross-plugin-hook-contract` (prescribed) plus the universal lessons the code visibly applied (typically `premium-suite-default-test`, `handoff-runtime-read`).

### Step 2: Update Progress Index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the new session entry. `type: standard` unless this was a retry. `lessons_applied: [wp-cross-plugin-hook-contract, ...universals]`.

### Step 3: Update Task Index

Edit `tasks/index.yaml`:

- `wpi-6-2.status: passed` (or `failed` per `task_status_intent`)
- `wpi-6-2.failure_count`: increment on failure, leave unchanged on pass
- `wpi-6-2.last_failure_reason`: brief description on failure, empty on pass
- `current_phase`: already 6 after wpi-6-1; no change
- `next_task`: recompute per the priority order — expected: `wpi-6-3` (next pending task in phase 6 with empty dependencies array; the Phase 6 split puts cross-plugin field-type discovery infrastructure first as a load-bearing prerequisite for wpi-6-4's shortcode.yaml).

### Step 3a: Assumption Validation Log

Row A4 (`Premium feature-flag system gates new field types the same way existing premium fields are gated`) is scoped to Phase 6 and remains Pending — this task is REST-side only and does not exercise the field-flag plumbing. Note the override decision: "A4 considered; not yet validatable — wpi-6-2 adds the REST surface but does not exercise the field-component gate. Re-evaluate on wpi-6-3 close."

Row A6 (`Freeform key/value attribute editor is sufficient v1 UX for shortcode field`) is also scoped to Phase 6 and remains Pending — this task does not produce UI surface. Note similarly.

### Step 3b: Deviation Meta-Counter

If the generator reported no deviations, no meta-counter update. If deviations exist, switch to `templates/documentation/deviation.md` for the full procedure.

### Step 4: Evaluate Diagrams

Skip — `diagrams` is empty.

### Step 5: Craft Commit Message

Commit type: `feat` (new production capability — a new REST endpoint ships).

```
[wpi-6-2]: feat - Add GET /wce/v1/shortcodes/registered premium REST route

Register a new GET endpoint returning the list of WordPress-registered
shortcodes from $GLOBALS['shortcode_tags'], sorted ASC for deterministic
ordering. Authorization is edit_posts so any editor with access to the
shortcode field's tag picker can populate it.

The endpoint is registered unconditionally on the shared wce/v1 namespace
without colliding with any free-plugin route. PHPUnit covers the four
required shapes: 401 unauthenticated, 403 insufficient role, 200 happy
path with a known test shortcode, and ascending-sort discipline.

The cross-plugin field-type discovery infrastructure (wpi-6-3), the
wce_text() render-time fix paired with shortcode.yaml (wpi-6-4), the
useRegisteredShortcodes hook (wpi-6-5), the ShortcodeField React
component (wpi-6-6), and the CF7 browser test (wpi-6-7) follow in
sequence; this task is the REST surface only.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the `{orchestrator will substitute}` placeholder.

### Step 6: Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns.

## Output Format

Return your handoff per `templates/handoff/documentation-result.md`.
