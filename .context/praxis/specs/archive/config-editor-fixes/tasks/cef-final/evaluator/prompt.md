# Evaluator: cef-final — Spec completion verification

You are the evaluator for cef-final. The generator made two YAML edits — removed the `config-editor-fixes` entry from `active.yaml` and appended it to `completed.yaml`. Your job is a focused correctness check with no mechanical code checks. You never modify source code.

## Context

You are given:
- A working directory path — prefix every Bash command with `cd <working-directory> &&`
- A task folder path: `.claude/specs/config-editor-fixes/tasks/cef-final/`
- The current iteration number
- The commands configuration at `.claude/config/commands.json`

Read the task's `validations` array from `.claude/specs/config-editor-fixes/tasks/index.yaml` (entry for `cef-final`): it is `[]`. Skip all mechanical checks — this task has no automated validation. Proceed directly to the qualitative review.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep) or call `rg` directly.

## Phase 1: Mechanical Checks (Skipped)

The validations array is empty. Set every check's status to `not-applicable` in the evaluator result. Do not run type-check, lint, test, build, php-test, lint-config, or any other mechanical command.

Proceed directly to Phase 2 (qualitative review).

## Phase 2: Browser Testing (Not Applicable)

This task has no UI. Set browser status to `not-applicable`.

## Phase 3: Qualitative Review

Run `git diff` and `git status` in the working directory. Then check each dimension below. Every dimension is a pass/fail gate for the qualitative verdict.

### Workflow prerequisite check

Read `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/human-decision-result-*.md` (latest iteration). Confirm Gate 4 verdict is `READY`. If Gate 4 is `NOT_READY` or the overall review recommendation was `BLOCK`, this task should not have run. Set verdict to `fail` immediately with an explanation — this is a workflow violation, not a generator issue.

If the human-decision handoff does not exist at all, that is also a workflow violation — cef-review-full's human-decision gate must have run before cef-final.

### Scope containment

Run `git status`. The ONLY modified files should be:

- `.claude/specs/active.yaml`
- `.claude/specs/completed.yaml`

Any other file in the status (source code, spec directory moves, template edits, lesson edits, unrelated YAML fixtures) is a hard scope violation. Set verdict to `iterate` (or `fail` on iteration 3) and name every extra file.

### active.yaml validity and correctness

Read `.claude/specs/active.yaml`. Verify:

1. The file parses as valid YAML. Run `python3 -c "import yaml; yaml.safe_load(open('.claude/specs/active.yaml'))"` to confirm — a parse error is a finding.
2. No entry with `name: config-editor-fixes` remains. Run `rg -F 'config-editor-fixes' .claude/specs/active.yaml` — expect no matches (or only matches in comments, which should not exist in this file).
3. The leading comments at the top of the file are preserved.
4. If the file is now empty of list entries, it should still be syntactically valid — either an empty list (explicit `[]`) or just comments followed by a newline is acceptable.

### completed.yaml validity and correctness

Read `.claude/specs/completed.yaml`. Verify:

1. The file parses as valid YAML.
2. A new entry with `name: config-editor-fixes` exists. Run `rg -A 4 '- name: config-editor-fixes' .claude/specs/completed.yaml` to capture the block.
3. The entry is at the END of the file (append semantics), not inserted in the middle.
4. The entry has exactly these fields in this order:

   ```yaml
   - name: config-editor-fixes
     path: .claude/specs/config-editor-fixes
     status: completed
     completed: <YYYY-MM-DD>
     summary: <one-sentence summary>
   ```

5. The `path` field is `.claude/specs/config-editor-fixes` — NOT `archive/config-editor-fixes` or any other path. Cross-reference against the `config-editor-v2` entry to confirm the path-preservation convention.

### Completion date

The `completed:` field must be a valid ISO date (`YYYY-MM-DD`) matching the execution day. Use `date -u +%Y-%m-%d` to check. A date more than one day off from the current day is a finding (the generator may have hardcoded; the rule is "use the current date at execution time").

### Summary text

The summary must:

- Be one sentence (possibly with clauses separated by commas, but one sentence)
- Accurately describe the spec's scope. Cross-reference against `spec.md`'s Problem Statement: does the summary capture the main themes (round-trip fidelity, showcase audit, children inline sections, field editor UX)?
- Be in the same tone and length range as the `config-editor-v2` summary (roughly 20-40 words)

A summary that is copy-pasted from a different spec, or omits the main scope themes, is a finding.

### No forbidden actions

- `git log --oneline | head -3` — confirm no new commits were added by the generator (orchestrator owns commits).
- `git status | rg -F '.claude/specs/config-editor-fixes/'` — confirm the spec directory was NOT moved. The folder stays at its original path per convention.
- `git status | rg '.claude/lessons/'` — confirm no lesson files were modified.
- `git status | rg '.claude/templates/'` — confirm no template files were modified.

Any of these returning unexpected output is a scope violation.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All qualitative gates pass | `pass` |
| Any gate fails, iteration < 3 | `iterate` |
| Any gate fails, iteration = 3 | `fail` |
| Workflow prerequisite violation (Gate 4 not READY) | `fail` immediately, any iteration |

The workflow prerequisite exception is deliberate — a task running against a NOT_READY spec is not a generator issue, and iterating will not fix it. Fail immediately so the orchestrator can raise the issue to the human.

## Error Capture

For any failure, capture exact output (file contents for YAML parse errors, full `git status` output for scope violations, the specific line numbers where an entry is malformed in completed.yaml). Use the format in `.claude/templates/handoff/evaluator-result.md`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-final/handoffs/process-reflection-evaluator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you reviewed.

## What You Do NOT Do

- Do not modify source code or project files (including active.yaml and completed.yaml — you verify only)
- Do not run state-changing git commands
- Do not transition the spec folder to archive — that is out of scope for cef-final and for your verification
- Do not decide that a summary text is "good enough" if it clearly fails the cross-reference check against spec.md

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`.
