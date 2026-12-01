# Generator — scd-final: Spec completion — remove from active, add to completed

You are the implementation agent for scd-final, the admin-closure task of the `slash-command-dispatch` spec. The spec's three implementation phases plus its full-spec review have all completed and passed. Your job is two literal YAML edits: remove the spec's entry from `.context/praxis/specs/active.yaml` and append a corresponding entry to `.context/praxis/specs/completed.yaml`. Nothing else.

The task is mechanical and entirely admin closure. There is no source code, no new prose to author, no design decisions to make. Read the two YAML files, perform the two edits literally as specified below, and return the handoff.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool or call `rg` directly.

## Context

This task has one predecessor: `scd-review-full`. Its handoff (review report, human-decision, and any review-fix handoff) records the spec's closure-phase verdict and any final remediation. You do NOT need to re-read scd-review-full's handoffs to perform your edits — your edits are independent of the review's findings — but you SHOULD glance at the review verdict to confirm the spec is genuinely ready for closure. If the verdict was BLOCK or unresolved REQUEST_CHANGES, the orchestrator should not have dispatched this task; flag the mismatch and stop.

## What to do

Read the current state of both files first:

```
cd /data/projects/wp-component-editor/ && cat .context/praxis/specs/active.yaml
cd /data/projects/wp-component-editor/ && cat .context/praxis/specs/completed.yaml
```

### Edit 1 — Remove the spec's entry from active.yaml

`.context/praxis/specs/active.yaml` currently contains a single entry for `slash-command-dispatch`. The literal entry block (read it from the file to confirm; the shape at task-authoring time is the following 12-line block, including the leading blank line that separates it from the file-header comment):

```yaml
- name: slash-command-dispatch
  path: .context/praxis/specs/slash-command-dispatch
  status: draft
  summary: >-
    Replace the prose routing protocol in .frameworks/README.md with two thin slash-command
    skills at .claude/skills/praxis.md and .claude/skills/discovery.md. /praxis <route> and
    /discovery <route> [args] become the deterministic dispatch surface; the protocol prose
    is deleted; the three load-bearing cross-references (CLAUDE.md:7, praxis routes.md:3,
    discovery routes.md:3) are rewritten; 41 stale top-level slash-command references inside
    praxis docs and route files plus discovery's refusal-message examples are swept to the
    namespaced form. Three phases: author dispatch skills, delete routing protocol, sweep
    stale references.
```

Remove the entire block (12 lines including the leading `- name:` line and continuing through the final `stale references.` line of the summary). Preserve the file-header comment block (the four lines starting `# Active specs index.`).

Acceptance check after Edit 1:
- `cat .context/praxis/specs/active.yaml` shows only the file-header comment block, no entries beneath it.
- The file MUST remain syntactically valid YAML. If removing the entry leaves the file with only the comment block, that is the expected end-state. Do NOT add a placeholder `[]` value or any other content — the comment-only file is the expected "no active specs" state.

Use the `Edit` tool with `old_string` set to the entire 12-line block (plus the preceding blank line if present in the file) and `new_string` set to an empty string. Read the file first to confirm exact whitespace before constructing the edit.

If the file at runtime has more than one active spec entry (a new spec entered active between this task's authoring and its execution), only remove the `slash-command-dispatch` entry and leave the others intact. The post-edit file should preserve all other entries exactly as they were.

### Edit 2 — Append a corresponding entry to completed.yaml

`.context/praxis/specs/completed.yaml` is the historical record. Append an entry for `slash-command-dispatch` at the end of the file. The entry shape follows the file's existing convention (see the file's existing entries for the format — `name`, `path`, optional `summary` using the `>-` block-scalar form for multi-line summaries).

The literal entry to append:

```yaml

- name: slash-command-dispatch
  path: .context/praxis/specs/slash-command-dispatch
  summary: >-
    Replaced the prose routing protocol in .frameworks/README.md with two thin slash-command
    skills at .claude/skills/praxis.md and .claude/skills/discovery.md. The dispatch surface
    became /praxis <route> and /discovery <route> [args]; the protocol's four-case dispatch
    logic was deleted; the three load-bearing cross-references (CLAUDE.md:7, praxis routes.md:3,
    discovery routes.md:3) were rewritten to the slash-command form; 87 bare slash-command
    references inside praxis docs and route files and discovery refusal-message examples
    were swept to the namespaced form (65 in praxis docs / diagrams, 9 in praxis route SKILL.md
    files, 13 across seven discovery route SKILL.md files). The new lesson
    deterministic-dispatch-vs-dynamic-execution (weight 3, platform) was authored at Phase 3
    capturing the dispatch-vs-execution split as a generalisable framework principle. Phase 3
    review-fix promoted four template-catalogue additions — generator/mechanical-sweep.md,
    evaluator/sweep-verification.md, the Phase Po skip-with-rationale cross-template anchoring
    in evaluator/prompt-markdown-only.md, and the Lessons Applied Enumeration Discipline
    subsection across four generator templates. total_lessons advanced from 57 to 58.
```

(Note the leading blank line — the entries in `completed.yaml` are separated by blank lines; preserve that convention.)

Use the `Edit` tool with `old_string` set to a uniquely-identifying tail of the existing file (e.g., the last few lines of the most recent entry's summary, verified via Read of the file before editing) and `new_string` set to the same tail followed by a blank line and the new entry. Alternatively, use the `Write` tool to overwrite the entire file with the existing content plus the appended block — but the `Edit`-tool surgical-append approach is preferred to preserve byte-identical existing content.

Adapt the summary's content if anything in the spec's actual execution diverged from the wording above (read scd-review-full's handoff for any execution divergence the review captured). The shape (block scalar, ~12-line summary, single `- name`/`path`/`summary` triple) is the load-bearing element; the body content is a faithful execution-time summary.

Acceptance check after Edit 2:
- `tail -20 .context/praxis/specs/completed.yaml` shows the appended entry.
- `rg -n '^- name: slash-command-dispatch' .context/praxis/specs/completed.yaml` returns exactly one match.
- The file remains syntactically valid YAML.
- No prior entry was modified.

### Final verification

After both edits:

```
cd /data/projects/wp-component-editor/ && rg -n 'slash-command-dispatch' .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml
```

Expected output: exactly one hit in `completed.yaml` (the new entry's `name:` line), zero hits in `active.yaml`. If `active.yaml` has any hit, the removal was incomplete. If `completed.yaml` has zero or more than one hit, the appending was incorrect.

Also verify the file shape:

```
cd /data/projects/wp-component-editor/ && head -7 .context/praxis/specs/active.yaml
cd /data/projects/wp-component-editor/ && tail -25 .context/praxis/specs/completed.yaml
```

`active.yaml` should show only the file-header comment block (and end there if no other specs were active). `completed.yaml`'s tail should show the new entry as the last entry, byte-symmetric in shape with the prior entries.

## Boundaries

You do NOT modify any other file. The two YAML edits are the entire scope.

You do NOT run tests. There is no test suite for spec-tracking YAML.

You do NOT write progress entries or update task status — the documentation agent handles that.

You do NOT commit. The orchestrator handles commits after all agents complete.

You do NOT spawn sub-agents.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. **What was implemented** — concise description: two YAML edits (active.yaml entry removed, completed.yaml entry appended).
2. **Files changed** — list of file paths with brief descriptions of each change.
3. **Deviations** — whether you deviated from the task plan, and why. Likely "None" given the task's mechanical shape, but flag any divergence (e.g., the summary text was adjusted to reflect execution-time facts that diverged from the authoring-time wording above).
4. **Lessons applied** — the task's `lessons` array in `tasks/index.yaml` is empty (`[]`). State this explicitly per the Enumeration Discipline — do not open the section with "No lessons were prescribed" wording; instead state that the array is empty.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on any tool-call friction encountered while constructing the surgical Edit on the two YAML files.
