# Generator: cef-final — Spec completion

You are a generator performing the spec-closure bookkeeping for `config-editor-fixes`. Your entire job is two YAML edits: remove the spec from `active.yaml` and append it to `completed.yaml`. No source code changes, no folder moves, no archive operations.

This task runs after `cef-review-full` passed with Gate 4 = READY. The full-spec review has already verified the spec is ready for closure; your job is to record that closure in the spec-tracking files.

## Read These First (Runtime)

Before editing anything, read these files in this order:

1. **`.claude/specs/cef-review-full/handoffs/human-decision-result-*.md`** (latest iteration) — confirm Gate 4 verdict is `READY`. If Gate 4 is `NOT_READY` or the review recommendation was `BLOCK`, STOP and report this in your handoff as a workflow violation — the task should not have been scheduled. (The orchestrator's `next_task` logic should prevent this, but an explicit check is defensive.)

   The correct path for this file is `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/human-decision-result-*.md` — read whatever iteration completed last.

2. **`.claude/specs/active.yaml`** — confirm the `config-editor-fixes` block is present. It currently looks like:

   ```yaml
   - name: config-editor-fixes
     path: .claude/specs/config-editor-fixes
     status: draft
     summary: Stabilise config-editor-v2 round-trip fidelity (fix post_type/taxonomy 500, audit showcase.yaml drift, fix children inline-section preservation), add UI for editing inline nested sections in children fields, and split field editor into Content/Options tabs
   ```

3. **`.claude/specs/completed.yaml`** — read the most recent entries (`config-editor-v2`, `praxis-v3.1`, etc.) to understand the entry shape. The current convention is:

   ```yaml
   - name: <spec-name>
     path: .claude/specs/<spec-name>            # NOT an archive path
     status: completed
     completed: <YYYY-MM-DD>
     summary: <one sentence summary>
   ```

4. **`.claude/specs/config-editor-fixes/spec.md`** — source the summary text from the Problem Statement paragraphs and acceptance criteria. Keep it one sentence in the style of the `config-editor-v2` summary.

## Your Work

### Part A — Remove from active.yaml

Edit `.claude/specs/active.yaml` to delete the entire `config-editor-fixes` block (the dash-prefixed list item plus its four indented keys). If this was the only block in the file, the result should still be a valid YAML file with the leading comments preserved — likely an empty list or just the comments.

After the edit, the file should be valid YAML. Run `rg -F '- name: config-editor-fixes' .claude/specs/active.yaml` to confirm the entry is gone (expect no matches).

### Part B — Append to completed.yaml

Edit `.claude/specs/completed.yaml` to append a new entry at the end of the file, matching the shape of the most recent entries:

```yaml
- name: config-editor-fixes
  path: .claude/specs/config-editor-fixes
  status: completed
  completed: <today's date in YYYY-MM-DD>
  summary: <one sentence summary of the spec's scope>
```

Replace the placeholders:

- **`<today's date>`** — use the current date at execution time. Run `date -u +%Y-%m-%d` from Bash to get it. Do not hardcode a date; take what the shell reports.
- **`<one sentence summary>`** — write from spec.md's Problem Statement + acceptance criteria. Aim for the same tone and length as `config-editor-v2`'s summary. A reasonable shape:

  > "Stabilise config-editor-v2 round-trip fidelity (post_type/taxonomy, showcase drift audit, children.sections inline preservation), add UI for editing inline nested sections in children fields, and split the field editor into Content/Options tabs."

  Adjust phrasing if you find the spec's Problem Statement makes a different emphasis cleaner.

The path must be `.claude/specs/config-editor-fixes` — do NOT archive the folder. Precedent: `config-editor-v2`'s entry uses `.claude/specs/config-editor-v2` (not `archive/config-editor-v2`). The archive move is a separate, deliberate cleanup step that happens much later, not part of spec closure.

### Part C — Nothing else

- Do NOT move the `.claude/specs/config-editor-fixes/` directory to `archive/`.
- Do NOT modify any source code, React component, PHP file, YAML fixture, or template.
- Do NOT modify `tasks/index.yaml` or any task's internal files. (The documentation step will mark this task as `passed` and set `next_task` to `null`.)
- Do NOT touch any `lessons/` entry — if the review-fix step from cef-review-full produced lesson edits, those are already committed.
- Do NOT edit `CLAUDE.md` or any other root-level file.

## Validation Expectations

The evaluator will verify:

- `git status` shows ONLY `active.yaml` and `completed.yaml` modified. Any other file in the diff is a scope violation.
- `active.yaml` parses as valid YAML and no longer contains a `config-editor-fixes` entry.
- `completed.yaml` parses as valid YAML and contains a new `config-editor-fixes` entry at the end with the five expected fields (name, path, status, completed, summary).
- The `completed` date is the current execution day.
- The summary reasonably describes the spec's scope (not a copy-paste of an unrelated spec).

## Output Format

Follow the generator result handoff format (`.claude/templates/handoff/generator-result.md`). Deviations section should confirm:

- Which date value was used for `completed:`
- The summary text written, and where in spec.md it was sourced from
- Whether any edge case was encountered (e.g., active.yaml had become empty, or the entry shape had drifted from the precedent pattern)

After completing the edits, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.
