# Documentation — wpi-3-1: wce_text() PHP helper

You are the documentation step in the `wpi-3-1` pipeline. The generator authored a new PHP helper (`wce_text`) and a paired PHPUnit test class; the evaluator ran the suite and the qualitative review. Your job is to record what happened, update the task index, craft a commit message, and write a brief process reflection.

This step adapts `templates/documentation/standard.md` for this specific task.

## Working Directory

Read-only git commands (e.g., `git status`, `git diff --stat`, `git log`) run from:

```
/data/projects/wp-component-editor/
```

You do NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The orchestrator owns commits.

## DO NOT COMMIT — Hard Constraint

The commit you "would" make goes back to the orchestrator as the `commit_message` field of your documentation-result handoff. The orchestrator runs `git add -A && git commit -m <your-message>` after you return. Your job ends with writing files and returning the handoff.

Read-only git commands ARE allowed and encouraged.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-3-1`
- `task_title`: "Add wce_text() PHP helper (do_shortcode + wp_kses_post + wpce_text_value filter)"
- `task_complexity`: `1hr`
- `generator_summary`: what the generator reported (changes, files, deviations)
- `evaluator_results`: pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current `last_session` number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator reported applying (empty array — see below)
- `prescribed_lessons`: the task's prescribed lessons list (empty for `wpi-3-1`)
- `diagrams`: empty array

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to:

```
.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits.

Use the session template from `.context/praxis/templates/session.md` as the structural starting point.

Ground your entry in reality by running:

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

The generator's report tells you what it intended; the filesystem tells you what actually happened.

**Required content beyond the standard session shape:**

- **Helper API documentation**: capture the helper's signature (`wce_text($value): string`), the three-layer pipeline (`do_shortcode → wp_kses_post → apply_filters('wpce_text_value', ...)`), and the filter hook's parameter shape. Future maintainers and the `wpi-3-2` author will read this session to understand the contract; do not paraphrase the generator's "Helper API surface" section — quote it.
- **Predecessor reality observation**: the generator's handoff confirms (or doesn't) that none of `wpi-2-1`'s and `wpi-2-2`'s surfaces were consumed. Note the observation in the session — useful for the phase reviewer's task-boundary audit.
- **`require_once` placement**: name the file:line in `wp-component-editor.php` where the helper file is loaded. Useful for Phase 4 (Yoast) which depends on the helper being loaded at bootstrap.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/wordpress-integrations/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: wpi-3-1
    task_title: "Add wce_text() PHP helper (do_shortcode + wp_kses_post + wpce_text_value filter)"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

The `lessons_applied` array MUST be empty (`[]`) — the task's `prescribed_lessons` is empty. Do NOT paraphrase Phase 3's prescribed lessons (which are on `wpi-3-2`) as if they were applied here. The empty array IS the correct record.

The two-step order matters: write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Update the following fields explicitly:

**Task-level fields** (find the entry whose `id: wpi-3-1`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason**: If failed, write a brief description. If passed, clear it to an empty string.
4. **lessons**: leave as `[]` (the prescribed array is empty; do NOT append).
5. **deviations**: append any deviation entries the generator reported, with `pre_approved` and `budget_counted` flags as classified by the generator/evaluator. If the generator reported "None.", leave the array empty.

**Top-level index fields**:

6. **current_phase**: if `wpi-3-1`'s `phase` (3) is higher than the current `current_phase` (was 2 after Phase 2 review), update to 3.
7. **next_task**: compute the next task using the priority order in the standard template. With `wpi-3-1` passed, the next pending task whose dependencies are satisfied is `wpi-3-2` (depends on `wpi-3-1` and `wpi-1-2`, both passed). Set `next_task: wpi-3-2`.

### Step 3a: Assumption Validation Log Audit (Conditional)

Walk the Assumption Validation Log in `.context/praxis/specs/wordpress-integrations/spec.md`. For this task specifically:

- **A7** ("No theme's existing Blade calls `do_shortcode()` already") — `wpi-3-2` is the right validation point (the theme sweep is where the double-do_shortcode concern surfaces). `wpi-3-1` only adds the helper; it does not call into any Blade template. Leave A7 status as-is.
- All other rows (A1 already Confirmed by Phase 2; A2 already Invalidated by plan exploration; A3–A6 are downstream phase concerns): no change.

Note the override decision in the documentation result handoff under a brief "Assumption Log audit" notes block: which rows were considered, why none were updated by this task.

### Step 3b: Deviation Meta-Counter Update (Conditional)

If the generator reported any deviation entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` and append the task ID to `tasks_with_deviations`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) do NOT increment the counter.

The expected case for `wpi-3-1` is no deviations (the helper authoring is well-bounded). If the generator reported a deviation, classify carefully — a deviation here would be unusual.

### Step 4: Evaluate Diagrams

Skip this step. The task's `diagrams` array is empty.

### Step 5: Craft the Commit Message

Use the format `[task-id]: type - message`. The commit type is `feat` (a new capability ships: the global `wce_text` helper is now available for any consumer to call).

For a passed task:

```
[wpi-3-1]: feat - Add wce_text() helper with do_shortcode + wp_kses_post + filter

Introduces a new global helper at site/web/app/plugins/wp-component-editor/includes/helpers.php
that runs do_shortcode on the input, sanitises through wp_kses_post, and exposes a
'wpce_text_value' filter for downstream overrides. The require_once is added at plugin
bootstrap (before any class instantiation) so future Phase 4 Yoast integration and Phase
6 premium shortcode field can rely on the helper being available at plugins_loaded:5.

PHPUnit coverage in tests/HelpersTest.php pins each pipeline layer (shortcode expansion,
kses sanitisation, filter override) plus non-string input handling and empty-string
short-circuit.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For a failed task, substitute the type with `fix` if a partial helper landed, or `chore` if nothing landed. Note the failure reason in the body.

Keep the first line under 72 characters.

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — the orchestrator's commit step substitutes the committing model's name at commit time.

### Step 6: Write Process Reflection

Write a brief process reflection to:

```
.context/praxis/specs/wordpress-integrations/tasks/wpi-3-1/handoffs/process-reflection-documentation.md
```

Format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: file location surprises, retries against the index Edit, repeated reads of the generator handoff. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status.
- Top-level index fields updated (`current_phase` set to 3, `next_task` set to `wpi-3-2`).
- The commit message.
- Whether any deviation was recorded (expected: none).
- Whether the Assumption Log was audited and any rows were updated (expected: no rows updated; A7 remains for `wpi-3-2`).
