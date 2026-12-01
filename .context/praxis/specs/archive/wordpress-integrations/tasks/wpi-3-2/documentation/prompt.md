# Documentation — wpi-3-2: Sage block-template sweep + CF7 browser validation

You are the documentation step in the `wpi-3-2` pipeline. The generator authored a mechanical sweep across six Sage block templates (five rewritten, one — `mass-migration-test.blade.php` — left as a confounder) and ran an `agent-browser` CF7 paste-and-verify scenario on both free and premium docker sites. The evaluator ran the sweep-verification dimension plus independent browser re-verification.

Your job is to record what happened, update the task index, evaluate diagrams (none in this task's array), craft a commit message, and write a brief process reflection.

This step adapts `templates/documentation/standard.md` for the task's mechanical-sweep + browser-test shape.

## Working Directory

Read-only git commands run from:

```
/data/projects/wp-component-editor/
```

You do NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The orchestrator owns commits.

## DO NOT COMMIT — Hard Constraint

The commit you "would" make goes back to the orchestrator as the `commit_message` field of your documentation-result handoff. The orchestrator runs `git add -A && git commit -m <your-message>` after you return.

Read-only git commands ARE allowed and encouraged.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-3-2`
- `task_title`: "Sweep Sage block templates to use wce_text() for text/textarea/wysiwyg outputs; browser-test CF7"
- `task_complexity`: `2hr`
- `generator_summary`: what the generator reported (sweep table, browser verdicts, files changed, deviations, lessons applied)
- `evaluator_results`: pass/fail per check (lint-config, browser, Phase 3 dimensions), error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current `last_session` number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, sweep-table-in-handoff]`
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

Ground your entry in reality:

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

The generator's report tells you what it intended; the filesystem tells you what actually happened.

**Required content beyond the standard session shape:**

- **Sweep table reproduced verbatim**: copy the generator's "Sweep table" section from the handoff into the session prose. This is the load-bearing audit surface — future maintainers and the phase reviewer read the session to understand what was rewritten and why. Per the `sweep-table-in-handoff` lesson, the table is the structural audit. Do NOT paraphrase; quote the table.

- **Browser test verdicts**: capture all four checkpoints' outcomes (free-published, free-iframe, premium-published, premium-iframe). For each: site URL, page slug, CF7 form ID used, field type tested, render verification outcome, screenshot path. If the generator used the cURL / WP-CLI fallback path (per `browser-crash-fallback-via-analysis` lesson), capture the fallback evidence in the session.

- **Assumption A7 observation**: surface the generator's "Assumption A7 observation" verbatim. The spec's row A7 ("No theme's existing Blade calls `do_shortcode()` already") is validated here. Step 3a (below) updates the spec.md log row based on this observation.

- **Predecessor reality check**: did the generator confirm `wpi-3-1`'s helper signature matched the prospective contract? Quote the generator's runtime-read outcome verbatim. If a divergence was detected (e.g., the filter name landed differently), surface it explicitly.

- **Confounder dispositions**: list each confounder the generator surfaced (`mass-migration-test.blade.php`, URL fields in cta-1 and header-5, debug-display sites in kitchen-sink). Each is auditable evidence that the sweep applied the right discrimination.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/wordpress-integrations/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: wpi-3-2
    task_title: "Sweep Sage block templates to use wce_text() for text/textarea/wysiwyg outputs; browser-test CF7"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, sweep-table-in-handoff]
```

The `lessons_applied` array MUST list all three lessons the task prescribed AND the generator reported as applied. If the generator reported any lesson as "not applicable" (unlikely — all three apply here), omit it from the array AND note the omission in the session prose.

The two-step order matters: write the `.md` file first, then Edit the index.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Update the following fields explicitly:

**Task-level fields** (find the entry whose `id: wpi-3-2`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If failed, increment by 1. If passed, leave unchanged.
3. **last_failure_reason**: If failed, write a brief description. If passed, clear it to an empty string.
4. **lessons**: leave as the prescribed three-entry array (do NOT modify; the array is set at task-creation time and is the source of truth).
5. **deviations**: append any deviation entries the generator reported, with `pre_approved` and `budget_counted` flags as classified.

**Top-level index fields**:

6. **current_phase**: leave as 3 (the phase was advanced when `wpi-3-1` passed).
7. **next_task**: with `wpi-3-2` passed, the next pending task whose dependencies are satisfied is `wpi-3-review` (depends on `wpi-3-1` and `wpi-3-2`, both passed). Set `next_task: wpi-3-review`.

After updating, check if all Phase 3 implementation tasks (`wpi-3-1` and `wpi-3-2`) are passed. If so, note this as phase-implementation-complete in your output (the review task is next; the phase is not fully closed until the review passes).

### Step 3a: Assumption Validation Log Audit (Conditional)

Walk the Assumption Validation Log in `.context/praxis/specs/wordpress-integrations/spec.md`. For this task:

- **A2** ("Current Blade emits text-typed values via `{!! $value !!}` (raw) not `{{ $value }}` (escaped)") — already INVALIDATED at plan time (per the assumption-log row). No update needed; the sweep operated under the invalidated assumption (the rewrite changes `{{ $value }}` to `{!! wce_text($value) !!}`, NOT `{!! $value !!}` — the helper is the right level for the trust model).

- **A7** ("No theme's existing Blade calls `do_shortcode()` already (idempotent but worth confirming)") — VALIDATION POINT IS HERE. Update the row based on the generator's "Assumption A7 observation":
  - If the generator reported zero hits for `rg -Fn "do_shortcode" site/web/app/themes/sage/`: set `Current Status` to `Confirmed`, `Validated When` to `Phase 3 (wpi-3-2)`, `Validation Method` to "Codebase grep for `do_shortcode` calls in the Sage theme; only the plugin's `wce_text()` helper calls it.", `Outcome` to "Confirmed — no theme file directly calls `do_shortcode`. The shortcode-expansion path runs exclusively through `wce_text()` in the plugin; idempotence concern moot."
  - If the generator reported hits: set `Current Status` to `Refined`, `Validated When` to `Phase 3 (wpi-3-2)`, `Validation Method` to "Codebase grep surfaced N pre-existing `do_shortcode` call(s) at <file:line>.", `Outcome` to a sentence-level explanation of the disposition (per WordPress's `do_shortcode` idempotence — calling it twice on the same input returns the same expanded HTML, since the shortcode tag is replaced on first expansion and the resulting HTML contains no further shortcode-shape tokens).

- **A1**: already Confirmed by Phase 2 (`wpi-2-1`). No update.

- **A3, A4, A5, A6**: downstream-phase concerns (Phase 4 Yoast, Phase 5 TanStack, Phase 6 premium shortcode field). No update from this task.

Note the override decision in the documentation result handoff under "Assumption Log audit": which rows were considered, A7 was updated, others were not.

### Step 3b: Deviation Meta-Counter Update (Conditional)

If the generator reported any deviation entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` and append the task ID to `tasks_with_deviations`. Pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`) do NOT increment the counter.

Expected case: no budget-counted deviations (the sweep is mechanical; the confounder handling is pre-authorised in the prompt). A predecessor-reality-drift deviation (e.g., `wpi-3-1` landed a different filter name and `wpi-3-2` adapted) would be pre-approved and not budget-counted.

### Step 4: Evaluate Diagrams

Skip this step. The task's `diagrams` array is empty.

(Rationale: the sweep modifies Blade output sites, not the render pipeline's structural shape. The `preview/initial-load-sequence.md` and `preview/live-update-cycle.md` diagrams updated by `wpi-2-1` still depict the correct flow — the helper is invoked inside `view()->render()`, which the diagrams already mark as the section render boundary. No update warranted.)

### Step 5: Craft the Commit Message

Use the format `[task-id]: type - message`. The commit type is `feat` (user-visible capability: shortcode pass-through in text-typed fields is now live on both docker sites).

For a passed task:

```
[wpi-3-2]: feat - Sweep Sage block templates to wce_text() + CF7 browser-test

Rewrites every text/textarea/wysiwyg field emission in five Sage block templates
(cta-1, header-5, feature-layout-3, content-22, kitchen-sink) from {{ $data['x'] ?? '' }}
to {!! wce_text($data['x'] ?? '') !!}, routing shortcodes through the wpi-3-1 helper.
The content-22 and kitchen-sink wysiwyg sites consolidate from direct wp_kses_post()
calls into wce_text() (which internally calls wp_kses_post after do_shortcode). The
mass-migration-test Blade is preserved as a confounder (no paired YAML; synthetic
test fixture).

Browser-validated on both free and premium docker sites: [contact-form-7 id=N] pasted
into text, textarea, and wysiwyg fields renders the CF7 <form> element on the
published frontend AND inside the live-preview iframe (4 checkpoint screenshots in
handoffs/screenshots/).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For a failed task, substitute `feat` with `fix` if a partial sweep landed but browser verification failed, or `chore` if the sweep itself is incomplete. Note the failure reason in the body.

Keep the first line under 72 characters.

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`.

### Step 6: Write Process Reflection

Write a brief process reflection to:

```
.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/process-reflection-documentation.md
```

Format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: assumption-log Edit retries (the spec.md table format can be finicky), generator handoff parsing for the sweep-table verbatim copy, screenshot-path validation. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status.
- Top-level index fields updated (`next_task` set to `wpi-3-review`).
- The commit message.
- Whether any deviation was recorded (expected: none, or a pre-approved predecessor-reality-drift entry).
- Whether the Assumption Log was audited and any rows were updated (expected: A7 updated to `Confirmed` or `Refined` based on the generator's observation).
- Whether the phase-implementation is complete (expected: yes — both `wpi-3-1` and `wpi-3-2` passed; `wpi-3-review` is next).
