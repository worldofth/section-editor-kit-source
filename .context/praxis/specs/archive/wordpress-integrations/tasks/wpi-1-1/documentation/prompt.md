# Documentation — wpi-1-1: Add CF7 + Yoast SEO to composer.json and activate via WP-CLI

You are the documentation step in the wpi-1-1 task pipeline. The generator has edited `site/composer.json` (and composer regenerated `site/composer.lock`), run `composer install`, and activated both plugins on the free and premium Docker WordPress sites. The evaluator has produced its verdict. Your job is to record what happened in the progress index, update the task status in the task index, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your `commit_message` field goes into the documentation-result handoff; the orchestrator runs the actual commit after you return.

Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/wordpress-integrations`
- `task_id`: `wpi-1-1`
- `task_title`: "Add CF7 + Yoast SEO to composer.json and activate via WP-CLI on both sites"
- `task_complexity`: `30min`
- `generator_summary`: the generator's handoff content
- `evaluator_results`: pass/fail verdict and any feedback
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator applied
- `prescribed_lessons`: `[]` (none for this task)
- `diagrams`: `[]` (none associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the structural shape from `.context/praxis/templates/session.md`. Choose `standard` (normal completion) or `retry` (when `is_retry` is true).

Ground your progress entry in reality by running `git status` and `git diff --stat`. The generator's report tells you what it intended; the filesystem tells you what actually landed. Specifically:

- `git diff site/composer.json` should show the two added `require` entries (`wpackagist-plugin/contact-form-7`, `wpackagist-plugin/wordpress-seo`).
- `git diff --stat site/composer.lock` should show a non-trivial composer.lock diff.

Write the session as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. The session should mention:

- The two added `require` entries with their version constraints (`^6.1` and `^27.6`).
- The fact that plugin payload files landed under `site/web/app/plugins/` and remain gitignored.
- The four WP-CLI invocations (two activations + two `plugin list` verifications).
- The captured `plugin list --status=active` output for each site (CF7 active, Yoast SEO active, alongside the existing wp-component-editor plugins).
- Any deviations the generator declared (e.g., a composer prompt about `allow-plugins`, a version resolution outside the expected range, an activation failure that needed retry).

### Step 2: Update the Progress Index

Read `.context/praxis/specs/wordpress-integrations/progress/index.yaml`. If the file does not yet exist (this may be the spec's first session), create it using the structural shape from `.context/praxis/templates/progress-index.yaml` if such a template exists, or initialise with `total_sessions: 0`, `last_session: 0`, `sessions: []` if not.

Edit the file to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: wpi-1-1
    task_title: "Add CF7 + Yoast SEO to composer.json and activate via WP-CLI on both sites"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Two-step order: write the `.md` file first, then Edit the index. The index must never reference a non-existent file.

`lessons_applied` is `[]` — Phase 1 prescribes no lessons for this task.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. You own the following fields:

**Task-level fields** (find the entry whose `id` is `wpi-1-1`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: Leave at `1` (this task is in Phase 1; no advance — wpi-1-2 and wpi-1-review still pending in Phase 1).
5. **next_task**: Compute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then position.
   - (b) Next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain, `null`.

   For a clean pass on wpi-1-1, `next_task` should advance to `wpi-1-2` (which depends on wpi-1-1 passing).

### Step 3a: Assumption Validation Log Audit

Read `.context/praxis/specs/wordpress-integrations/spec.md`'s Assumption Validation Log. For each row, check whether this task's evidence supports a status change.

For wpi-1-1 specifically, no row is directly validated by this task — A1 (`PreviewController` as the only consumer of section-render logic) is Phase 2's surface; A3 (Yoast `content` modification performance) is Phase 4's; A4 (premium feature-flag system) is Phase 6's; A5 (Heartbeat-based proactive refresh) is Phase 5's; A6 (freeform key/value attribute editor) is Phase 6's; A7 (no theme calls `do_shortcode()` already) is Phase 3's. A2 was already `Invalidated` at plan-time. Leave the entire log untouched.

If the composer install or activation surfaced an unexpected behaviour that bears on any assumption, note it in the documentation handoff under "Assumption Log audit" notes rather than editing the log.

### Step 3b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. It is present (`current_count: 0`, `expected_per_10_tasks: 3`, `tasks_with_deviations: []`).

If this task's `deviations` array (as recorded post-execution in the task index) contains entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count (NOT by 1 — the meta-counter tracks individual deviations, not tasks-with-deviations) and append `wpi-1-1` to `tasks_with_deviations` if not already present.

For a clean composer install + activation with no surprises, the deviations array stays empty and no meta-counter change occurs.

### Step 4: Evaluate Diagrams

Skip — `wpi-1-1`'s `diagrams` array is empty.

### Step 5: Craft the Commit Message

Use the format `[task-id]: type - message`. The deliverable installs and activates two upstream WordPress plugins; the commit type is `chore` (dependency addition + environment configuration).

```
[wpi-1-1]: chore - Install Contact Form 7 + Yoast SEO via composer; activate on both sites

Add wpackagist-plugin/contact-form-7:^6.1 and wpackagist-plugin/wordpress-seo:^27.6
to site/composer.json's require block. composer install regenerates composer.lock
and places plugin payloads under site/web/app/plugins/ (gitignored per Bedrock's
installer-paths block). Plugins activated on both free and premium Docker sites
via WP-CLI; plugin list --status=active confirms each.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder. Keep the first line under 72 characters. If the task failed, use a `fix`-shaped or `chore`-shaped type and note the failure reason in the body.

### Step 6: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-1/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (failed Read/Edit/Bash calls, retries, index files that were hard to locate). Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.
