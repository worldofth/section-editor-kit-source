# Documentation — far-final: Spec completion

You are the documentation step for the closure task (`far-final`). The generator removed the `frameworks-and-routes` entry from `context/praxis/specs/active.yaml` and appended a completed-shape entry to `context/praxis/specs/completed.yaml`. The evaluator verified the edits. Your job is to record the closing session, mark the task passed, update the top-level index fields to reflect spec completion, and craft the final commit message.

Follow the standard documentation flow from `frameworks/praxis/templates/documentation/standard.md`. The closure specifics are captured below; the structural shape (session file write, index update, task-status update, commit message) is unchanged.

## Closure context

This is the final task of the `frameworks-and-routes` spec. After this task passes, the spec has zero pending tasks, zero active entries, and a completed-shape entry in `completed.yaml`. `current_phase` advances to 999 (the spec-closure phase number) if it is not already there, and `next_task` becomes `null`.

The session narrative is the last entry in this spec's `progress/index.yaml`. Future specs and reviewers reading the spec's history will see this session as the formal close. Capture the closure facts:

- The two YAML edits that landed (active.yaml entry removed; completed.yaml entry appended with the distilled summary).
- The completion date used in the new entry.
- The final state of the spec (all 21 tasks passed, 2 final closure tasks completing the sequence).
- A terminal statement: the spec is closed.

No expected deviation — the generator's scope is deterministic, and the evaluator's PASS verdict means no remediation is pending.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes`
- `task_id`: `far-final`
- `task_title`: "Spec completion — remove from active, add to completed"
- `task_complexity`: `15min`
- `generator_handoff`: Path to the generator step's handoff artifact
- `evaluator_handoff`: Path to the evaluator step's handoff artifact
- `task_status_intent`: The orchestrator's intended task status (`passed` for evaluator PASS; `failed` for evaluator FAIL beyond retry budget)
- `last_session`: The current last session number from the progress index

## How to work

### Step 1: Read prior handoffs

Read the generator handoff and the evaluator handoff. Extract:

- **Generator**: files changed (should be exactly `context/praxis/specs/active.yaml` and `context/praxis/specs/completed.yaml`), the summary text authored for the new completed.yaml entry, any deviations, any halt.
- **Evaluator**: verdict, mechanical check results, any qualitative findings. For a clean pass, these are the positive signals the session narrative records.

If the generator halted on the sequencing pre-check (far-review-full not passed), the task cannot close the spec and the documentation step records the halt rather than closure. Use `task_status_intent` to distinguish: `passed` means the evaluator approved closure; `failed` means it did not.

### Step 2: Write the progress session file

Determine the next session number: `last_session + 1`. Write the session `.md` file to:

```
.claude/specs/frameworks-and-routes/progress/session-{NNN}.md
```

(zero-padded to 3 digits). CRITICAL: file MUST be in the spec's `progress/` directory — never `/tmp/` or elsewhere.

Use the session template from `context/praxis/templates/session.md` as structural starting point, populated with closure-specific content:

- **Summary**: two sentences. First: "Spec closed — the `frameworks-and-routes` entry was moved from `context/praxis/specs/active.yaml` to `context/praxis/specs/completed.yaml` on {completion date}." Second: a one-sentence characterisation of what the spec accomplished, drawn from the completed.yaml summary text the generator authored.
- **Bookkeeping applied**: cite the two edits (entry removed from active.yaml; entry appended to completed.yaml) with the completion date, and the verbatim summary text the generator wrote. This gives future readers a snapshot of exactly what landed at closure without having to diff the YAML files.
- **Final state**: the count of completed tasks (21) and the terminal values of `current_phase` (999) and `next_task` (null).
- **Related artifacts**: reference the full-spec review report at `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md` (the APPROVE verdict authorising closure) and the closing review session entry in `progress/` (the session far-review-full's documentation step wrote).
- **Lessons applied**: empty (none prescribed for this task).
- **Validation**: cite the evaluator's PASS verdict and the verbatim output of the mechanical checks (YAML parsing clean, zero `.claude/specs/frameworks-and-routes` residuals, zero active.yaml hits for the spec name, scope-containment confirmed).

Write as flowing prose with complete sentences. This session is the historical record — keep it tight but complete enough that a reader coming back in six months understands what closure meant.

### Step 3: Update the progress index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`, then Edit:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-final
    task_title: "Spec completion — remove from active, add to completed"
    status: passed | failed
    type: implementation
    file: session-{NNN}.md
    lessons_applied: []
```

Write the `.md` file first, then Edit the index — this ensures the index never references a file that does not exist.

### Step 4: Update task status and index fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Update the `far-final` entry per `task_status_intent`:

1. **status**: per orchestrator intent (`passed` for evaluator PASS; `failed` for unresolved evaluator FAIL).
2. **failure_count**: increment if `failed`; leave if `passed`.
3. **last_failure_reason**: write reason if `failed`; clear if `passed`.

**Top-level fields**:

4. **current_phase**: far-final's phase is 999; if current_phase is < 999, update to 999.
5. **next_task**: for a clean pass, set to `null` (the spec has no more pending tasks). Per priority order — no retry candidates (no failed tasks with failure_count < 3), no pending tasks with satisfied deps. The resulting value is `null`.

If all 21 tasks in the spec now show `status: passed`, note this as "Spec closed — all phases complete" in your output.

### Step 5: Evaluate diagrams (conditional)

**Skip this step.** The far-final task's `diagrams` array is empty. The edits touched only two YAML index files with no architectural significance.

### Step 6: Craft the commit message

The commit covers the generator's YAML edits plus the documentation artifacts (session file, progress/index.yaml update, tasks/index.yaml update, handoff files).

Format:

```
[far-final]: chore - Close frameworks-and-routes spec

Move the frameworks-and-routes entry from
context/praxis/specs/active.yaml to context/praxis/specs/completed.yaml
with the distilled closure summary. Mark far-final as status=passed,
advance current_phase to 999 and next_task to null, and register a
session-NNN progress entry capturing the final state of the spec.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use the actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

For a halted closure (far-review-full not passed; task_status_intent is failed), use:

```
[far-final]: chore - Halt closure — far-review-full verdict unresolved
```

with a brief narrative explaining the blocker.

### Step 7: Write the process reflection

Write a brief process reflection to `.claude/specs/frameworks-and-routes/tasks/far-final/handoffs/process-reflection-documentation.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns encountered during the closure bookkeeping. Do not narrate what you documented — that belongs in the documentation result handoff.

## Output format

Return results using the documentation result handoff format defined in `frameworks/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (`passed` for clean closure)
- Top-level index fields updated (current_phase advanced to 999, next_task set to null)
- The commit message
- A terminal statement confirming spec closure (for a clean pass)

## Boundaries

- You do not modify source code. The generator and evaluator have already landed the YAML edits.
- You do not run tests. The evaluator's mechanical checks are authoritative.
- You do not run git commands that modify state (stage, commit, push). The orchestrator handles commits after the documentation step returns.
- You do not modify `active.yaml` or `completed.yaml`. The generator owned those edits.
- You do not spawn sub-agents.
