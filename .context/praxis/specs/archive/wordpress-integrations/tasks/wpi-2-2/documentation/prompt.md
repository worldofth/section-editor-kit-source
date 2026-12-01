# Documentation — wpi-2-2: POST /wce/v1/render-content/{postId} REST route

You are the documentation step in the wpi-2-2 task pipeline. The generator has registered a new POST route in `WCE\RestController`, added a handler that delegates to `SectionRenderService`, extended the constructor signature, updated Bootstrap wiring, and authored a new PHPUnit test class. The evaluator has produced its verdict. Your job is to record what happened, update the task status, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step.

Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/wordpress-integrations`
- `task_id`: `wpi-2-2`
- `task_title`: "Add POST /wce/v1/render-content/{postId} REST route consuming SectionRenderService"
- `task_complexity`: `1hr`
- `generator_summary`: the generator's handoff content
- `evaluator_results`: pass/fail verdict and feedback
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator applied
- `prescribed_lessons`: `[]` (none for this task; `handoff-runtime-read` applied implicitly)
- `diagrams`: `[]` (none associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` (3-digit zero-padded).

CRITICAL: write to `progress/`, never `/tmp/`.

Use the structural shape from `.context/praxis/templates/session.md`. Choose `standard` or `retry`.

Ground the session in reality:

- `git diff site/web/app/plugins/wp-component-editor/includes/RestController.php` — shows the constructor signature change, the new `register_rest_route` call, and the new `handleRenderContent` method.
- `git status` — shows the new `tests/RenderContentRouteTest.php`.
- `git diff site/web/app/plugins/wp-component-editor/wp-component-editor.php` — shows the line 34 edit.

Write the session as flowing prose. Mention:

- The new POST `/wce/v1/render-content/{postId}` route with its body shape (`{values: object}`) and response shape (`{html: string}`).
- The per-post permission check (`current_user_can('edit_post', $postId)`).
- The constructor extension: `RestController` now takes both `ClipboardRepository` and `SectionRenderService`.
- The Bootstrap edit passing `$sectionRenderService` (the instance produced by `wpi-2-1`'s Bootstrap edit) to `RestController`.
- The new `RenderContentRouteTest` with its six test methods (auth-rejection unauthenticated, auth-rejection subscriber, happy path, missing values key, non-array values, empty-sections post).
- The predecessor reality check: confirm whether `wpi-2-1`'s landed `SectionRenderService` surface matched the prospective contract, citing the generator's "Predecessor reality check" handoff section.
- Any deviations.

Include a `### Lessons Applied` subsection only if the generator's handoff reports applied lessons. The prescribed array is empty; the generator's handoff should say so explicitly. If the handoff reports `handoff-runtime-read` as an implicit application (it should), record that under the same subsection as an implicit lesson.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/wordpress-integrations/progress/index.yaml`. Edit:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: wpi-2-2
    task_title: "Add POST /wce/v1/render-content/{postId} REST route consuming SectionRenderService"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Two-step order: `.md` first, then Edit the index.

`lessons_applied: []` is correct — the task's prescribed array is empty. Implicit applications (`handoff-runtime-read`) live in the session prose, not in the index entry.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Update:

**Task-level fields** (entry whose `id` is `wpi-2-2`):

1. **status**: `passed` or `failed` per `overall_status`.
2. **failure_count**: increment on `failed`, leave unchanged on `passed`.
3. **last_failure_reason**: brief reason on `failed`, empty on `passed`.

**Top-level index fields**:

4. **current_phase**: leave at 2 (Phase 2 is not yet complete; `wpi-2-review` is still pending).
5. **next_task**: compute. For a clean pass on `wpi-2-2`, the next task is `wpi-2-review` (its dependencies are `[wpi-2-1, wpi-2-2]`, both now passed).

### Step 3a: Assumption Validation Log Audit

Walk the Assumption Validation Log in `spec.md`. For `wpi-2-2`, NO row maps to this task — A1 (PreviewController as sole consumer) was validated by `wpi-2-1`; A2 (Blade emission) is Phase 3's; A3-A7 are downstream phases. Leave the entire log untouched.

Note in your handoff under "Assumption Log audit" notes: "No rows updated; this task's deliverable does not bear on any pending assumption."

### Step 3b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If this task's `deviations` array (recorded in the task entry post-execution) contains entries with `budget_counted: true`, increment `current_count` by that count and append `wpi-2-2` to `tasks_with_deviations`.

Likely deviation candidates for `wpi-2-2`:

- `wpi-2-1`'s landed `SectionRenderService` surface diverged from the prospective contract (e.g., different parameter order, different exception semantics), forcing the generator to adapt. This is `budget_counted: true` (the adaptation was unplanned).
- The generator chose a slightly different error code than `rest_render_content_render_failed` (e.g., `rest_render_failed`) — `budget_counted: false` if the difference is naming-only, `budget_counted: true` if the error code semantics changed.
- The generator added more than six test methods (e.g., a test for an edge case beyond the required set) — `budget_counted: false` (additive, helpful).

Record faithfully.

### Step 3c: Not-Git-Tracked Deliverable Addendum

Skip — this task's deliverable is git-tracked.

### Step 4: Evaluate Diagrams

Skip — `wpi-2-2`'s `diagrams` array is empty. The new REST route does not change the iframe preview flow that `preview/*.md` diagrams depict; downstream Phase 4 / Phase 6 work will trigger diagram updates when the route's consumers are wired in.

### Step 5: Craft the Commit Message

Commit type: `feat` — a new REST endpoint ships, exposing a new capability (other plugins / consumers can now request rendered section HTML for a post). This is user-visible (Phase 4 Yoast integration depends on it).

```
[wpi-2-2]: feat - Add POST /wce/v1/render-content/{postId} REST route

Register the new route inside WCE\RestController, consuming the
SectionRenderService instance wired up in wpi-2-1. The handler delegates
rendering to SectionRenderService::render($postId, $values) and returns
{html: string}. Auth is wp_rest nonce + per-post current_user_can('edit_post',
$postId). RestController's constructor is extended to take both
ClipboardRepository and SectionRenderService; wp-component-editor.php's
RestController instantiation is updated to pass both. New PHPUnit class
RenderContentRouteTest covers auth-rejection (unauthenticated + subscriber),
happy path (administrator), and three body-validation edge cases.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave `Co-Authored-By` as the literal placeholder. Keep the first line under 72 characters. On `failed`, switch to `fix`-shaped or `chore`-shaped and note the failure.

### Step 6: Write Process Reflection

Write `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-2/handoffs/process-reflection-documentation.md` per `handoff/process-reflection.md`. Focus on tool-call friction.

## Output Format

Return per `handoff/documentation-result.md`. Include:

- `commit_message`: from Step 5.
- `progress_session`: path to the session file.
- `task_status_update`: new `status`, `failure_count`, `last_failure_reason`, `current_phase`, `next_task`.
- `assumption_log_audit`: "No rows updated."
- `deviation_meta_counter`: increment (if any) plus recorded deviation entries.
- `diagram_evaluation`: "No diagrams associated."
- `notes`: any reviewer-relevant findings (e.g., the actual auth status code returned for the subscriber role — 401 vs 403 — was different from initial expectation; the predecessor's surface diverged in a noteworthy way).
