# Documentation — wpi-1-2: Document Bedrock plugin install + WP-CLI activation flow in `docker/README.md`

You are the documentation step in the wpi-1-2 task pipeline. The generator has added a new subsection to `docker/README.md` covering the composer require → composer install → WP-CLI plugin activate flow for CF7 and Yoast SEO. The evaluator has produced its verdict. Your job is to record what happened in the progress index, update the task status in the task index, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not make implementation decisions.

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
- `task_id`: `wpi-1-2`
- `task_title`: "Document Bedrock plugin install + WP-CLI activation flow in docker/README.md"
- `task_complexity`: `15min`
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

CRITICAL: The file MUST be written to the spec's `progress/` directory.

Use the structural shape from `.context/praxis/templates/session.md`. Choose `standard` (normal completion) or `retry` (when `is_retry` is true).

Ground your entry in reality by running `git diff docker/README.md` and `git diff --stat`. The generator's report tells you what it intended; the filesystem tells you what actually landed.

The session should mention:

- The anchor point the generator chose (Option A subsection inside "First-Time Database Bootstrap" OR Option B new H2 section after it) with the heading text.
- The six points the new subsection covers (composer declarations, fresh-clone install, per-site activation, plugin-list verification, volume-destruction caveat, version pin rationale).
- Cross-task continuity: this task documents what wpi-1-1 implemented; the two together complete Phase 1's plugin-install arc.
- Any deviations the generator declared.

Write as flowing prose with complete sentences. Markdown reserved for code blocks, headings, inline code.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/wordpress-integrations/progress/index.yaml` (created by wpi-1-1's documentation step if it ran cleanly; if not yet present, initialise per the wpi-1-1 documentation prompt's instructions).

Edit the file to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: wpi-1-2
    task_title: "Document Bedrock plugin install + WP-CLI activation flow in docker/README.md"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

Two-step order: write the `.md` file first, then Edit the index. The index must never reference a non-existent file.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. You own:

**Task-level fields** (find the entry whose `id` is `wpi-1-2`):

1. **status**: Set to `passed` or `failed` based on `overall_status`.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: Leave at `1` (wpi-1-review is still pending in Phase 1).
5. **next_task**: Compute per priority order. For a clean pass on wpi-1-2, `next_task` should advance to `wpi-1-review` (which depends on both wpi-1-1 and wpi-1-2 passing).

### Step 3a: Assumption Validation Log Audit

Read `.context/praxis/specs/wordpress-integrations/spec.md`'s Assumption Validation Log. As with wpi-1-1, no row is directly validated by this task — this is a docs-only addition. Leave the entire log untouched.

If the docs addition surfaced an unexpected gap (e.g., the generator discovered docker/README.md already covered some of these points elsewhere and had to disambiguate), note it in the documentation handoff rather than the assumption log.

### Step 3b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If this task's `deviations` array has entries with `budget_counted: true`, increment `current_count` by that count and append `wpi-1-2` to `tasks_with_deviations` if not already present. For a clean docs addition with no surprises, no meta-counter change occurs.

### Step 4: Evaluate Diagrams

Skip — `wpi-1-2`'s `diagrams` array is empty.

### Step 5: Craft the Commit Message

Use the format `[task-id]: type - message`. The deliverable is a documentation addition; the commit type is `docs`.

```
[wpi-1-2]: docs - Document composer plugin install + WP-CLI activation for CF7/Yoast

Add a new {Option A subsection / Option B section} to docker/README.md covering
the composer require → composer install → make wp plugin activate flow that
wpi-1-1 just landed. Documents the version pin rationale (CF7 ^6.1 avoids PHP
8.3+; Yoast ^27.6 matches Phase 4's expected minimum), the per-site activation
discipline, and the docker compose down -v caveat that requires re-running the
one-time bootstrap.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Substitute the actual heading text the generator chose (look at the new subsection's heading in the diff). Leave the `Co-Authored-By` line as the literal placeholder. Keep the first line under 72 characters.

### Step 6: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-2/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.
