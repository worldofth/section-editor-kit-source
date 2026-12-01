# Generator: disc-final — Move Spec from Active to Completed

You are implementing the discovery-framework spec's terminal bookkeeping task: move the spec's registration from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml`. This is mechanical YAML registry work — small, bounded, and not creative. With this task complete, the spec is closed and the framework is shipped.

The working directory for this task is `/data/projects/wp-component-editor/`.

## Scope and Boundaries

**In scope:**
- Edit `.context/praxis/specs/active.yaml` to remove the discovery-framework entry.
- Edit `.context/praxis/specs/completed.yaml` to append the discovery-framework entry, preserving `name`, `path`, and `summary` verbatim from the source row, and adding completion metadata per the file's existing convention.

**Out of scope** — do NOT modify any of these:
- `.context/praxis/specs/discovery-framework/spec.md` or any other file under `.context/praxis/specs/discovery-framework/`. The spec's content is closed; this task only updates the registry.
- Any file under `.frameworks/discovery/` or `.context/discovery/`. The framework's portable content and project-local state are both already in their final state.
- Any other spec registry, index, lesson, template, or composition diagram file. This is a one-spec move; do not touch other specs' entries.
- Any task index, progress index, or task folder content. The documentation step handles task-index status update for `disc-final` itself.

## Read These First

1. `.context/praxis/specs/active.yaml` — the source registry. Find the `discovery-framework` entry and capture its `name`, `path`, and `summary` fields verbatim. The entry currently looks like (lines 5–8 at task-creation time, but verify at runtime):

   ```yaml
   - name: discovery-framework
     path: .context/praxis/specs/discovery-framework
     status: draft
     summary: <full summary text>
   ```

2. `.context/praxis/specs/completed.yaml` — the destination registry. Read every existing entry to discover the shape. At task-creation time, recent entries follow this shape:

   ```yaml
   - name: <spec-name>
     path: <spec-path>
     status: completed
     completed: <ISO date YYYY-MM-DD>
     summary: <summary text>
   ```

   Older entries (pre-2026) may have only `name` and `path` — those are historical and not the parity target. Match the recent entries' shape (the most recent ~5 entries are the parity reference).

3. `.context/praxis/specs/discovery-framework/spec.md` — read only to confirm the spec exists at the path the registry claims. Do NOT edit it.

## How to Work

### Step 1 — Verify Pre-State

Run `git status` and confirm the working tree is clean (no uncommitted changes). If there are uncommitted changes, halt and report — the orchestrator will resolve before re-dispatching.

### Step 2 — Capture the Active Entry

Read `.context/praxis/specs/active.yaml`. Locate the `discovery-framework` entry. Copy its `name`, `path`, and `summary` fields verbatim. Note the `status` field (currently `draft`) — this is the field that changes to `completed` in the destination. Note the original entry's line range so you can remove it cleanly in Step 4.

### Step 3 — Determine the Completion Date

Today's date is `2026-04-27`. Use this as the `completed` field value (ISO format `YYYY-MM-DD`). If the orchestrator dispatches this task on a later date, use the actual current date — read the system date if uncertain (the recent entries in completed.yaml are dated 2026-04-15, 2026-04-21, 2026-04-23, so the convention is clear).

### Step 4 — Append to completed.yaml

Append a new entry to `.context/praxis/specs/completed.yaml` at the end of the file (after the last existing entry). The new entry's shape:

```yaml
- name: discovery-framework
  path: .context/praxis/specs/discovery-framework
  status: completed
  completed: 2026-04-27
  summary: <verbatim summary from active.yaml>
```

Preserve the spec's `summary` exactly as it appears in active.yaml — do not paraphrase, truncate, or rewrite. The summary is the spec's one-line elevator pitch and must survive the move intact.

If completed.yaml ends without a trailing newline, add one before the new entry. Match the existing entries' indentation (two spaces for nested fields).

### Step 5 — Remove from active.yaml

Edit `.context/praxis/specs/active.yaml` to remove the four (or however many at runtime) lines comprising the discovery-framework entry. Remove the leading `- name: discovery-framework` line and all its subsequent indented fields. Do not leave an orphan blank line where there were not orphan blank lines before — match the file's prior whitespace convention.

If the discovery-framework entry was the only entry in active.yaml, the file should end up with the file-level comment block plus a trailing newline. Do not delete the comment block.

### Step 6 — Verify Post-State

After both edits:

1. Run `cat .context/praxis/specs/active.yaml` and confirm the discovery-framework entry is absent.
2. Run `cat .context/praxis/specs/completed.yaml` and confirm the discovery-framework entry is present at the end with the correct shape.
3. Verify both files parse as valid YAML. A simple parse check: `python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/active.yaml')); yaml.safe_load(open('.context/praxis/specs/completed.yaml'))"` — exit code 0 means both parse.
4. Run `git diff` and confirm only those two files are modified, the diff shows the entry move (removal from active.yaml, addition to completed.yaml), and no other text was incidentally changed.

If any verification fails, halt and report rather than improvising a fix.

## What You Do NOT Do

You do not modify any file outside `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. You do not run validation commands (validations is empty for this task). You do not run git commands beyond `git status` and `git diff` for verification — the orchestrator handles all commits after the documentation step returns. You do not update the task index — the documentation step handles that. You do not write progress sessions — the documentation step handles that.

## Process Reflection

After completing the edits, write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Capture: clarity of the task scope, any ambiguity in the completed.yaml entry shape (especially if the recent entries differed from the older ones), and any observations about the YAML registry move pattern that future spec-completion tasks should know.

## Output Handoff

After completing the edits and the process reflection, write your output handoff to `.context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include: the two files modified, the entry that moved (with summary preserved verbatim), the completion date used, and any deviations (if the runtime completed.yaml shape differed from the task-creation-time expectation, that is a deviation worth recording).
