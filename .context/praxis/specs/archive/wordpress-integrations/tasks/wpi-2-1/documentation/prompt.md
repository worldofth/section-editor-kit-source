# Documentation — wpi-2-1: SectionRenderService extraction

You are the documentation step in the wpi-2-1 task pipeline. The generator has authored a new `WCE\SectionRenderService` class, refactored `PreviewController` to consume it, and updated Bootstrap wiring. The evaluator has produced its verdict. Your job is to record what happened in the progress index, update the task status in the task index, evaluate the two diagrams listed in this task's `diagrams` array, audit the Assumption Validation Log row A1, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field goes into the documentation-result handoff; the orchestrator runs the actual commit after you return.

Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`, `git show`) ARE allowed and encouraged.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/wordpress-integrations`
- `task_id`: `wpi-2-1`
- `task_title`: "Extract SectionRenderService class from PreviewController inline render logic"
- `task_complexity`: `2hr`
- `generator_summary`: the generator's handoff content
- `evaluator_results`: pass/fail verdict and any feedback (Phase 1 mechanical checks + Phase 2 qualitative findings)
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator applied
- `prescribed_lessons`: `[refactors-replace, section-callsites-must-mirror-reconciliations-recursive-descent]`
- `diagrams`: `[preview/initial-load-sequence.md, preview/live-update-cycle.md]`

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the structural shape from `.context/praxis/templates/session.md`. Choose `standard` (normal completion) or `retry` (when `is_retry` is true).

Ground your progress entry in reality by running `git status` and `git diff --stat`. Specifically:

- `git diff site/web/app/plugins/wp-component-editor/includes/PreviewController.php` shows the refactor scope: new constructor, rewritten `renderFragments`, deleted `renderFragmentView`.
- `git status` shows the new files: `SectionRenderService.php` (under `includes/`) and `SectionRenderServiceTest.php` (under `tests/`).
- `git diff site/web/app/plugins/wp-component-editor/wp-component-editor.php` shows the Bootstrap wiring change.

Write the session as clear flowing prose with complete sentences. The session should mention:

- The new `WCE\SectionRenderService` class, its public surface (constructor + `render(int $postId, array $valuesRecord): string` + any additional methods the generator exposed), and the recursive-descent contract (config-driven walker mirroring `wp-component-editor-pro/includes/Migrations/SectionDescent.php`'s shape).
- The `PreviewController` refactor: constructor injection, `renderFragments` rewritten to consume the service, `renderFragmentView` deleted per `refactors-replace`.
- Bootstrap wiring (`wp-component-editor.php`): `SectionRenderService` instantiated and passed to `PreviewController`.
- The new `SectionRenderServiceTest.php` coverage (which descent shapes are exercised: top-level, tabs, children, orphan-skip, disallowed-template-path).
- Existing `PreviewControllerTest.php` parity confirmed (passes byte-identical, file not modified).
- Any deviations the generator declared (e.g., a `renderSection` primitive exposed, a different error-decoration shape, an empty-record handling semantic choice).

Include a `### Lessons Applied` subsection that enumerates the two prescribed lessons by id and the generator's description of how each influenced the implementation (the generator's handoff is authoritative for the "how"; reproduce its summary, do not re-paraphrase).

### Step 2: Update the Progress Index

Read `.context/praxis/specs/wordpress-integrations/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: wpi-2-1
    task_title: "Extract SectionRenderService class from PreviewController inline render logic"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [refactors-replace, section-callsites-must-mirror-reconciliations-recursive-descent]
```

Two-step order: write the `.md` file first, then Edit the index.

For `lessons_applied`, include only those the generator reported as genuinely applied (not "not applicable"). Both prescribed lessons apply to this task — if the generator skipped enumerating one, flag it and treat that as a finding for your handoff's "notes" block.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. You own:

**Task-level fields** (find the entry whose `id` is `wpi-2-1`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason (e.g., "php-test failed: SectionRenderServiceTest::test_render_recurses_into_tabs_wrapper assertion mismatch"). If `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: Compare with this task's `phase: 2`. If `current_phase` is less than 2 (it should be 2 by the time wpi-2-1 runs, since wpi-1-review's documentation step advanced it on Phase 1 approval), leave it; do not advance until wpi-2-review approves Phase 2.
5. **next_task**: Compute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then position.
   - (b) Next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain, `null`.
   
   For a clean pass on wpi-2-1, `next_task` should advance to `wpi-2-2` (which depends on `wpi-2-1` passing).

### Step 3a: Assumption Validation Log Audit

Read `.context/praxis/specs/wordpress-integrations/spec.md`'s Assumption Validation Log. Walk each row as a mechanical checklist:

| ID | Assumption | Touched by this task? |
|---|---|---|
| A1 | `PreviewController` is the only consumer of section-render logic | **YES — this task validates it.** |
| A2 | Blade emits text-typed values via `{!! $value !!}` (raw) | No (already `Invalidated` at plan time) |
| A3 | Yoast `content` modification accepts large rendered HTML | No (Phase 4 surface) |
| A4 | Premium feature-flag system gates new field types like existing | No (Phase 6 surface) |
| A5 | Heartbeat-based proactive nonce refresh handles common case | No (Phase 5 surface) |
| A6 | Freeform key/value attribute editor sufficient v1 UX | No (Phase 6 surface) |
| A7 | No theme's Blade calls `do_shortcode()` already | No (Phase 3 surface) |

**For A1**: read the generator's handoff for the "Assumption A1 observation" section. The generator was instructed to grep the codebase for any other consumer of `view($templatePath, ['data' => ...])->render()` against `blocks.*` / `sections.*` paths outside `PreviewController.php`. Based on the generator's finding:

- If the grep returned ONLY hits in `PreviewController.php` (and now its successor `SectionRenderService.php`): the assumption is **Confirmed**. Edit A1's row:
  - `Current Status`: `Confirmed`
  - `Validated When`: `Phase 2 (wpi-2-1)`
  - `Validation Method`: `Codebase grep for view($templatePath, [data => ...])->render() against blocks.* / sections.* paths outside PreviewController; only the new SectionRenderService consumes that primitive after extraction.`
  - `Outcome`: `Confirmed — PreviewController was the sole consumer of section-render logic; the extraction to SectionRenderService is a behaviour-preserving refactor as planned.`
- If the grep surfaced other consumers (e.g., in mu-plugins, in theme code, in any other plugin file): the assumption is **Invalidated** or **Refined** depending on the scope of the divergence. Edit accordingly and note in your handoff that the discovery may affect downstream phase scoping.

Leave the other six rows untouched.

If the generator's handoff does NOT include the Assumption A1 observation section (a prompt-adherence gap), note this as a finding in your handoff's "Assumption Log audit" notes block and leave A1 as `Pending` — do not invent a verdict on the generator's behalf.

### Step 3b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. Currently `current_count: 0`, `expected_per_10_tasks: 3`, `tasks_with_deviations: []`.

If this task's `deviations` array (recorded post-execution in the task entry) contains entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count and append `wpi-2-1` to `tasks_with_deviations` if not already present.

Likely deviation candidates for this task (per the generator prompt's Deviations expectations):

- The generator exposed a `renderSection` per-section primitive in addition to the prescribed `render(...)` surface. This is a design-latitude choice the prompt explicitly allowed — record it as a deviation entry with `budget_counted: false` (it was pre-approved by the prompt) but `pre_approved: true` is appropriate.
- The generator chose a different error-decoration shape than `PreviewController::renderFragments` currently emits. If the change is structural (e.g., the per-section error div lost its inline style block), it is a `budget_counted: true` deviation; if cosmetic (same shape, slightly different colour), `budget_counted: false`.
- The generator surfaced an unexpected consumer of section-render outside `PreviewController` during the A1 grep, requiring scope expansion. This is `budget_counted: true`.

Record the entries faithfully in the task index's `deviations` field with `pre_approved` and `budget_counted` flags. Pre-approved planner divergences do NOT increment the meta-counter.

### Step 3c: Not-Git-Tracked Deliverable Addendum

Skip — this task's deliverable is git-tracked (new PHP files + edits to existing PHP files + Bootstrap edit).

### Step 4: Evaluate Diagrams

This task's `diagrams` array contains:

- `.context/praxis/diagrams/preview/initial-load-sequence.md`
- `.context/praxis/diagrams/preview/live-update-cycle.md`

Read each diagram file. Both depict the iframe preview flow that this task refactors — specifically, the `PreviewController::renderFragments` path now delegates to `SectionRenderService` for the per-section render work.

Assess each diagram:

- **`preview/initial-load-sequence.md`**: the iframe's initial render is typically the `renderFullPage` path (full Sage template). The full-page path is UNCHANGED by this task (it still calls `renderTemplate` → `view('page')->render()`). The diagram may not need changes — verify by checking whether the diagram depicts `renderFragments` or only the full-template-render path. If it depicts only `renderFullPage` / `renderTemplate`, the impact is **No impact**.
- **`preview/live-update-cycle.md`**: the live-update path is the fragment-render path. The diagram likely depicts `renderFragments` as the entry point, then per-section `view($templatePath)->render()` inline. After this task, the per-section render goes via `SectionRenderService`. The impact is **Minor update needed** — the diagram should show `renderFragments` delegating to `SectionRenderService::renderSection` (or whatever the per-section primitive is named) for the per-section work. Invoke `/mermaid-diagram update {path} "{description}"`:
  - `description` example: `wpi-2-1 — renderFragments now delegates per-section view rendering to the new SectionRenderService. The control flow is renderFragments → SectionRenderService::renderSection (per id, with isAllowedPath gate + view($templatePath)->render()). Update the diagram to insert SectionRenderService as a new participant between PreviewController and the Sage Blade renderer.`

If you cannot confidently determine the impact (e.g., the diagram's structure differs from your expectation), flag for review via `/mermaid-diagram update-status {path} outdated "Code changed in task wpi-2-1: SectionRenderService extracted from PreviewController; verify diagram still matches"`.

**Failure-path fallback**: if the `/mermaid-diagram update` invocation fails (the slash command is not available, the diagram file is locked, the command returns a non-success status, or the update appears to corrupt the existing mermaid syntax), do NOT silently drop the update. Fall back to `/mermaid-diagram update-status {path} outdated "Code changed in task wpi-2-1: SectionRenderService extracted; auto-update via /mermaid-diagram update failed — manual review required"`. If even the `update-status` fallback fails, record the failure explicitly in the documentation-result handoff's `diagram_evaluation` field with the verbatim error output and the diagram path, so the phase review (wpi-2-review) can catch the stale diagram as a Medium finding. A silent skip on diagram-update failure is the failure mode the spec's diagram-currency invariant catches downstream; surface the failure mechanically rather than absorbing it.

When in doubt, flag for review.

### Step 5: Craft the Commit Message

The deliverable is a behaviour-preserving PHP refactor — a service is extracted from a controller. The commit type is `refactor` (production code restructured without changing user-visible behaviour; tests pass against both pre- and post-refactor code).

```
[wpi-2-1]: refactor - Extract SectionRenderService from PreviewController inline render

Move per-section view rendering out of PreviewController::renderFragments into a
new WCE\SectionRenderService class with a render(int $postId, array $valuesRecord): string
entry point and a config-driven recursive descent over the post's resolved
post-type config tree. PreviewController consumes the service via constructor
injection; renderFragmentView is removed per refactors-replace. Adds isolated
PHPUnit coverage at SectionRenderServiceTest covering top-level / tabs /
children / orphan-skip / disallowed-path descent shapes. Existing
PreviewControllerTest passes byte-identical.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder. Keep the first line under 72 characters. If the task failed, switch to `fix`-shaped (if the failure is mid-refactor and partial work landed) or `chore`-shaped (if the work didn't land) and note the failure reason in the body.

### Step 6: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (`/mermaid-diagram` invocation outcomes, index files that were hard to locate, repeated Read attempts). Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.

Include in the result:

- `commit_message`: the message string crafted in Step 5.
- `progress_session`: path to the session file you wrote.
- `task_status_update`: the new `status`, `failure_count`, `last_failure_reason`, `current_phase`, `next_task` values.
- `assumption_log_audit`: which rows were considered, which (if any) were updated, with the new values for A1.
- `deviation_meta_counter`: the increment applied (if any), the deviation entries recorded.
- `diagram_evaluation`: per-diagram impact assessment + the action taken (`/mermaid-diagram` invocation + result, or "no impact / no action").
- `notes`: any anomalies or findings worth surfacing to the phase reviewer.
