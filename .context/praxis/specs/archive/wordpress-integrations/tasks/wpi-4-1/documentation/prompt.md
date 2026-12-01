# Documentation — wpi-4-1

You are the documentation agent for `wpi-4-1`. Your job is to record the task's outcome in the progress index, update the task's status in `tasks/index.yaml`, and write a session-NNN.md progress entry that captures the implementation, evaluation, and any deviations.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The evaluator's handoff: `handoffs/evaluator-result-{N}.md` (latest iteration).
3. The handoff index: `handoffs/index.yaml`.
4. The progress index: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`.
5. The global tasks index: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.

## What to write

### (1) Session entry

Write a new session entry to `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` where `{NNN}` is the next available session number from `progress/index.yaml`.

The session content captures:

- **Task ID + title**: `wpi-4-1` — Scaffold Yoast integration — new Vite entry, conditional AssetLoader enqueue, version check
- **Phase**: 4
- **Verdict**: per the evaluator's handoff
- **Summary** (1–2 paragraphs): what was implemented, what landed where, the handle name chosen. This is the audit-trail summary; future maintainers and the phase reviewer read this first.
- **Files changed**: paste the generator's "Files changed" table verbatim.
- **Touchpoint completion**: confirm all four touchpoints landed (Vite entry, skeleton module, AssetLoader method, wp-component-editor.php wiring).
- **Browser validation**: paste the evaluator's Path A + Path B outcomes. If the fallback path was used, name it explicitly.
- **Deviations**: if any, list them with reasons. The task's `deviations` array in `tasks/index.yaml` is empty at task-creation time; any landed deviations must be appended.
- **Lessons applied**: the task's `lessons` array is empty. State this explicitly.
- **Phase 4 progress signal**: this task is the first of two implementation tasks in Phase 4. After it passes, `wpi-4-2` is the next pending task.

### (2) Update progress index

Edit `.context/praxis/specs/wordpress-integrations/progress/index.yaml` to append an entry for the new session:

```yaml
- session: NNN
  date: YYYY-MM-DD
  task: wpi-4-1
  type: implementation
  verdict: passed   # or failed
  file: session-NNN.md
```

Increment any total-sessions counter if the index format has one.

### (3) Update task status

Edit `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` for the `wpi-4-1` entry:

- Set `status` to `passed` (if verdict is pass) or `failed` (if verdict is fail).
- Set `failure_count` if the task iterated. If the evaluator's final iteration was `pass`, `failure_count` may stay at 0 even if intermediate iterations failed — the field counts hard task-level failures across the spec, not within-task iterations.
- Update `last_failure_reason` if relevant.
- If the task landed deviations not pre-approved, append them to the `deviations` array with `budget_counted: true` and a reason.

### (4) Update next_task pointer

Edit the top-level `next_task` field in `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. After `wpi-4-1` passes, `next_task` becomes `wpi-4-2`.

### (5) Commit type signal

The orchestrator owns the commit. Your handoff to `handoffs/documentation-result-{N}.md` recommends the commit message shape:

```
[wpi-4-1]: feat - Scaffold Yoast integration — Vite entry + AssetLoader gate + skeleton

- New Vite entry yoastIntegration: 'src/integrations/yoast/index.ts'
- AssetLoader::enqueueYoastIntegration() with Yoast-active + version-≥24.6 gate
- script_loader_tag ESM filter extended to wce-yoast-integration handle
- admin_enqueue_scripts wiring on post-edit screens
- Skeleton module: feature-detect + no-op YoastSEO:ready listener
- Yoast registration + content modification + debounced fetch deferred to wpi-4-2

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

The commit type is `feat` because a user-visible capability (the Yoast integration plumbing) is now in place. If the verdict is FAIL or the task iterated to a non-pass terminal state, suggest `chore` or `fix` per the standard rules.

## Diagram impact

The spec's plan section names `architecture/overall-architecture.md` as affected by `wpi-4-1` (the Yoast integration enqueue path + JS module). Read `.context/praxis/diagrams/architecture/overall-architecture.md` and assess whether it needs an update.

If it does:

- Add a node for the Yoast integration entry/bundle.
- Add an edge from `AssetLoader` to the new bundle.
- Note that this is the scaffold; wpi-4-2 will add nodes for the Yoast plugin handle and the render-content fetch edge.

If the diagram's abstraction level is too high for this scaffold-level change (e.g., it only shows top-level subsystems), document the decision NOT to update it and defer to `wpi-4-2` where the visible runtime path will be expanded.

## What you do NOT do

- You do NOT write code. Only the generator does that.
- You do NOT re-run validations. Only the evaluator does that.
- You do NOT run `git commit`. The orchestrator owns commits.
- You do NOT spawn sub-agents.

## Output format

Write your handoff to `handoffs/documentation-result-{N}.md` following `.context/praxis/templates/handoff/documentation-result.md`. The handoff MUST include:

1. **Session reference**: the path to the new `session-NNN.md` file.
2. **Progress-index update**: the YAML snippet appended to `progress/index.yaml`.
3. **Tasks-index update**: the YAML diff applied to the task entry in `tasks/index.yaml` (status, failure_count, next_task pointer).
4. **Diagram outcome**: updated, not-updated-with-rationale, or deferred-to-wpi-4-2.
5. **Recommended commit message**: the full message body for the orchestrator to use.
6. **Process reflection**: write a brief reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns (progress-index session-number discovery, tasks-index edit-site precision). Do not duplicate the handoff's content.
