# Documentation: far-8-1 — End-to-End Validation

You are the documentation step in the far-8-1 task pipeline. The generator and evaluator steps have completed. Your job is to write the progress session, update the task index, craft a commit message, and write a process reflection.

You do not modify source code. You do not run tests. You do not re-verify the evaluator's findings. You do not run git commands (the orchestrator handles commits after you return).

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-8-1`
- `task_title`: "End-to-end validation — bootstrap cycle, routing exercise, grep sweep, slash-command decay audit"
- `task_complexity`: 2hr
- `generator_summary`: what the generator reported (remediation details or no-op handoff)
- `evaluator_results`: verdict per sub-phase plus findings
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress index
- `is_retry`: whether this was a retry, and the attempt count
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[out-of-scope-validation, handoff-runtime-read]`
- `diagrams`: empty array (this task has no associated diagrams)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `{spec_path}/progress/session-{NNN}.md` where `{NNN}` is zero-padded to 3 digits.

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/`.

Use `.claude/templates/session.md` as a structural starting point. Populate it with Phase 8-specific content:

**Required sections for far-8-1 sessions:**

- **Summary**: one or two sentences capturing the outcome. Name whether the bootstrap cycle, grep sweep, routing traversal, and decay audit all passed on iteration 1 (clean end-to-end pass) or required remediation. If remediation ran, name the finding categories addressed.
- **Sub-phase results**: for each of the four sub-phases (bootstrap cycle, grep sweep, routing exercise, slash-command decay audit), record pass/fail and a one-sentence description of what was observed. For the grep sweep, record the hit count. For the decay audit, record the hit count and the rewrite/decay/n/a breakdown.
- **Remediation applied (if any)**: what the generator changed, grouped by finding. Cite specific file paths. Quote the generator's Deviations section if it flagged out-of-scope observations that were left unaddressed.
- **Routing traversal notes**: summarise the evidence-based trace captured in Phase 1c — which files were read in what order, whether the four-case protocol disambiguated the traversal prompt, any friction points.
- **Slash-command decay audit outcome**: summarise the classification table — how many hits, how many were rewrite/decay/n/a, any MEMORY.md hits specifically (since MEMORY.md is user-scoped and high-impact).
- **Lessons applied**: which prescribed lessons (`out-of-scope-validation`, `handoff-runtime-read`) the generator reported applying and how. If the generator returned a no-op handoff, record that both lessons were relevant as boundary enforcers (neither was actively applied because there was no remediation scope to contain).
- **Acceptance criteria check**: explicitly map the sub-phase outcomes to the spec's Phase 8 acceptance criteria — bootstrap idempotence, zero-hit sweep (modulo documented preserves), four-case routing protocol traversable end-to-end, decay audit complete with classifications.

Ground your session entry in reality by running `git status` and `git diff --stat` to see actual file changes. The generator's handoff tells you what it intended; the filesystem tells you what happened. For a clean no-op iteration, both should be empty.

Write as clear flowing prose. Use tables for the sub-phase summary and the decay audit classification if they aid scanning, but incorporate most content into complete sentences rather than fragmenting into bullets.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-8-1
    task_title: "End-to-end validation — bootstrap cycle, routing exercise, grep sweep, slash-command decay audit"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [out-of-scope-validation, handoff-runtime-read]
```

Include lesson IDs only if the generator reported them as genuinely applied. For a clean no-op iteration, record them with a brief note in the session narrative rather than the index array.

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

**Task-level fields** (find the far-8-1 entry):

1. `status`: `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: brief description if failed; empty string if passed.

**Top-level fields**:

4. `current_phase`: if far-8-1's phase (8) is higher than the existing value, update it to 8.
5. `next_task`: recompute. With far-8-1 passed, the next pending task with satisfied dependencies should be `far-8-review`. Write `far-8-review` to the top-level `next_task` field.

### Step 4: Evaluate Diagrams

Not applicable — far-8-1 has an empty `diagrams` array. Skip this step.

### Step 5: Craft the Commit Message

Use the `[task-id]: type - message` format:

```
[far-8-1]: chore - Record Phase 8 end-to-end validation, session-NNN

Document the bootstrap-cycle, grep-sweep, routing-exercise, and
slash-command decay-audit outcomes for the frameworks-and-routes
migration. {One sentence naming clean pass or remediation applied.}
Update the task index to status=passed, advance next_task to
far-8-review, and register the session-NNN progress entry.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For a failed status, adapt the message to name the failure reason concisely.

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

### Step 6: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/far-8-1/handoffs/process-reflection-documentation.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns in reading the generator and evaluator handoffs and updating the indexes. Do not describe what you documented.

## Output Format

Return results using the documentation-result handoff format at `.claude/templates/handoff/documentation-result.md`.
