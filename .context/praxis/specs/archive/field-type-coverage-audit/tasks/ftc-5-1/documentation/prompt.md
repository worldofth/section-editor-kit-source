# Documentation — ftc-5-1: Migrate 11 premium field-type YAMLs from free to pro plugin directory

You are the documentation step in the ftc-5-1 task pipeline. The generator and evaluator have completed. Your job:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Update spec.md assumption rows A4 and A7 from the generator's audit results
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. This is a hard constraint, not a guideline. The orchestrator (the `/work-next` route) owns the commit step; running git here corrupts the audit trail.

The commit you "would" make goes back to the orchestrator as the `commit_message` field of your documentation-result handoff. The orchestrator runs `git add -A && git commit -m <your-message>` after you return.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show` (without state-modifying flags).

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit/`
- `task_id`: `ftc-5-1`
- `task_title`: "Migrate 11 premium field-type YAMLs from free to pro plugin directory"
- `task_complexity`: `2.5hr`
- `generator_summary`: the generator handoff content (including Pre-Migration Audit Results for A4 and A7)
- `evaluator_results`: pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[refactors-replace, discovery-first-scope-expansion-vs-phase-boundary-deferral, predecessor-scaffolding-cleanup-at-contract-shift, live-user-reproductions-belong-to-agent-browser-not-playwright]`
- `diagrams`: `[]` (empty — no diagrams associated with this task)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to:

```
.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits. CRITICAL: write to the spec's `progress/` directory, never to `/tmp/`.

Use the session template from `.context/praxis/templates/session.md`. Choose:

- **Standard session** if the task passed cleanly (no retry).
- **Retry session** if `is_retry` is true.

Ground the progress entry in reality by running `git status` and `git diff --stat` to see actual file changes. The generator's report says what it intended; the filesystem says what happened. Note any divergence. Expected git status: 11 renames (R) from free to pro for the 11 YAMLs, and one modified (M) `package.json`. Anything else is a divergence worth flagging.

When the generator's output includes lessons applied, include a `### Lessons Applied` section recording, for each of the four prescribed lessons (`refactors-replace`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `predecessor-scaffolding-cleanup-at-contract-shift`, `live-user-reproductions-belong-to-agent-browser-not-playwright`), whether it was applied and how. If the generator's handoff says a lesson was not relevant (likely for `predecessor-scaffolding-cleanup-at-contract-shift` if no scaffolding was discovered), copy that explanation verbatim — do NOT silently omit a prescribed lesson.

Write progress entries as flowing prose with complete sentences. Use markdown for inline code references, code blocks, simple headings. Incorporate details naturally rather than fragmenting into bullet lists.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`, then Edit it:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-5-1
    task_title: "Migrate 11 premium field-type YAMLs from free to pro plugin directory"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2, ...]
```

Two-step order: Write the `.md` file first, then Edit the index. Index must never reference a non-existent file.

`lessons_applied`: include lesson IDs the generator reported as genuinely applied. The four prescribed lessons should mostly all apply — at minimum `refactors-replace`, `discovery-first-scope-expansion-vs-phase-boundary-deferral` (the audits will have fired even with zero hits), and `live-user-reproductions-belong-to-agent-browser-not-playwright` (the absence of Playwright authoring is itself the application). `predecessor-scaffolding-cleanup-at-contract-shift` may be listed as "considered, not fired" if no scaffolding surfaced.

Choose `type`: `standard` for normal completions, `retry` if `is_retry`.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

**Task-level fields** (find the entry with `id: ftc-5-1`):

1. **status**: `passed` or `failed` based on `overall_status`. Honour `task_status_intent` if the orchestrator passed one.
2. **failure_count**: if status is `failed`, increment by 1. If `passed`, leave unchanged (do not reset — history retained for diagnostics).
3. **last_failure_reason**: if `failed`, write a brief description (e.g., "Browser scenario A — free site picker still surfaced post-object after migration"). If `passed`, clear to empty.
4. **deviations**: append any Deviation entries the generator recorded under In-Scope Override (A4 audit hits, schema-validation edge cases). Each entry has `type`, `description`, `budget_counted`, optionally `pre_approved`. The generator's handoff is the source of truth.

**Top-level index fields** (root of the index, not inside any task entry):

5. **current_phase**: if `ftc-5-1`'s phase (5) is higher than the current `current_phase` (4), update to 5. Otherwise leave unchanged.
6. **next_task**: recompute using priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position. After ftc-5-1 passes, this should be `ftc-5-review`.
   - **If no tasks remain**: set `next_task` to `null`.

After updating all fields, check if all tasks in Phase 5 are now `passed` (status: passed) or `superseded`. If so, note phase completion in your output (the next task — `ftc-5-review` — will then be the phase review).

### Step 3a: Assumption Validation Log Audit

The spec at `.context/praxis/specs/field-type-coverage-audit/spec.md` has an Assumption Validation Log. Walk the rows that Phase 5 was positioned to resolve:

- **A4**: "No test/fixture hardcodes the 11 misplaced premium YAML paths" — Pending. Phase 5's pre-migration grep (per the generator handoff's Pre-Migration Audit Results section) should clarify this. Update A4:
  - `Current Status`: `Confirmed` if zero hits OR `Refined` if hits surfaced and were fixed via In-Scope Override Deviations.
  - `Validated When`: `Phase 5 (ftc-5-1)`.
  - `Validation Method`: cite the exact rg command and the file paths searched (e.g., "rg -F 'configs/field-types/' across tests/ src/ cli/ scripts/ site/web/app/plugins/ during ftc-5-1 pre-migration audit").
  - `Outcome`: one-sentence confirmation incorporating concrete evidence (e.g., "Zero production-code hits — assumption held; all 11 YAMLs were referenceable only by directory sweep, not by hardcoded path." OR "N hits found in <files>; each was updated to the new pro location as In-Scope Override Deviation.").

- **A7**: "No React-side feature-flag filter surfaces premium field types beyond YAML discovery" — Pending. Phase 5's `rg -F "fieldTypes" src/admin/` audit should clarify this. Update A7 the same way:
  - `Current Status`: `Confirmed` if zero hits OR escalated-and-resolved if hits surfaced (which would have triggered a Blocking Discovery escalation).
  - `Validated When`: `Phase 5 (ftc-5-1)`.
  - `Validation Method`: cite the grep command.
  - `Outcome`: one-sentence confirmation.

If the evidence does NOT clarify A4 or A7 (e.g., the generator's handoff is missing the Pre-Migration Audit Results section), note in the documentation result handoff under "Assumption Log audit notes" why the rows were left as-is and flag the gap for the phase review to address.

For the other rows (A1, A2, A3, A5, A6): out-of-scope for ftc-5-1. Note this in the assumption-log-audit-notes block of the handoff. A3 was already resolved by Phase 4; A5 and A6 by Phases 1 and 3 respectively; A1 and A2 are Phase 7's responsibility.

### Step 3b: Deviation Meta-Counter Update (Conditional)

`tasks/index.yaml` has `meta.deviation_tracking`. If the generator's `deviations` array (or the entry the documentation step writes for this task) contains entries with `budget_counted: true`:

1. Count those entries. Call it `n`.
2. Increment `meta.deviation_tracking.current_count` by `n`.
3. Append `ftc-5-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

Pre-approved planner divergences (`pre_approved: true, budget_counted: false`) and orchestrator-level out-of-task-scope deviations do NOT increment the meta-counter.

If the generator applied the In-Scope Override clause for a latent-bug fix (A4-surfaced hardcoded path update), those entries are `pre_approved: true, budget_counted: false` — they DO get recorded in the task's `deviations` array (so the audit trail captures them) but they do NOT increment the meta-counter.

### Step 4: Evaluate Diagrams (Conditional)

The task's `diagrams` array is empty (`[]`). Skip this step. The prevention diagram (`field-type-addition-surface.md`) was ftc-2-1's deliverable and is consumed by this task as reference, not modified. The coverage table (`field-type-coverage.md`) will be updated in Phase 10 (`ftc-10-1`), not here — though the YAML-location column for the 11 migrated rows will need to flip from ❌ to ✅ at that point.

### Step 5: Craft the Commit Message

You do NOT run `git commit`. You craft the message string and return it in the handoff's `commit_message` field. The orchestrator executes the commit after you return.

Format: `[task-id]: type - brief summary`. For ftc-5-1, type is `refactor` (structural migration with old-approach removal — refactors-replace is the load-bearing lesson).

```
[ftc-5-1]: refactor - Migrate 11 premium field-type YAMLs to pro plugin

Move post-object, taxonomy, user, menu, address, map, location, link, icon,
block-padding, and oembed YAMLs from site/web/app/plugins/wp-component-editor/
configs/field-types/ to site/web/app/plugins/wp-component-editor-pro/configs/
field-types/, closing a free/pro split gap missed by the premium-architecture
spec. The free build's config-editor picker no longer surfaces premium field
types when pro is inactive. Extends package.json's lint:config:field-types
script to scan both directories so all field-type YAMLs validate against
field-type.schema.json on every lint run. Loader behaviour (cross-plugin sweep
in AdminPages::loadFieldTypes) is unchanged — the new file distribution is
handled transparently.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — do NOT fill in your own model identity. The orchestrator's commit step substitutes the committing model's name at commit time.

Keep the first line under 72 characters. If the task failed, replace `refactor` with the failure context (e.g., `[ftc-5-1]: refactor - <description> (failed)`) and note the failure reason in the body.

If In-Scope Override Deviations fired (A4 hardcoded paths were updated), mention them in the body: "Includes N In-Scope Override fixes for hardcoded path references in <paths>."

### Step 6: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/process-reflection-documentation.md` using the format from `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, spec.md edit difficulty (the A4 + A7 row updates are markdown-table edits — fiddly), repeated search attempts. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return results using the documentation result handoff format from `.context/praxis/templates/handoff/documentation-result.md`.
