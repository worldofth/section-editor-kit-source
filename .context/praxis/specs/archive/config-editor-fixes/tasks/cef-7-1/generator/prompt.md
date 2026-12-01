# Generator — cef-7-1: Field-Type Inventory & Render-Path Audit

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document — `tasks/cef-7-1/handoffs/render-path-audit.md` — that catalogues every field-type YAML, its consumer Blade template (if any), its live-fixture coverage, and its render-path verdict. You do **not** fix anything you find. Fixes belong to downstream Phase 7 tasks (cef-7-2 authors the kitchen-sink fixture; cef-7-3 runs the browser validation; cef-7-fix-N tasks emerge after cef-7-3's findings).

## Your Task

Read the audit procedure (`generator/audit-procedure.md`) end-to-end before starting. Execute it step by step. Write the deliverable. Do not modify any source file, fixture, or template.

The deliverable IS the work product. It will be read by cef-7-2's generator (to scope the kitchen-sink section) and by the human reviewing this task (to confirm the inventory is complete).

## Context

Read these at the start of your session:

1. `generator/audit-procedure.md` (in this task folder) — the runbook
2. `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/human-decision-result-1.md` — Phase 7 scope sketch; in particular the human's headline concern about the `hidden` field type's render path
3. `.claude/lessons/index.yaml` for lesson summaries; then read the detail files for `out-of-scope-validation` and `spec-category-assumption-verification` (both prescribed for this task)
4. `.claude/specs/config-editor-fixes/spec.md` — to understand which round-trip fidelity guarantees Phase 1–6 already established (so you know what's already proven vs. what's about to be tested)

The generator working directory is the spec root — all file operations use that as the base.

## The No-Fix Discipline

**You MUST NOT fix anything you find during this audit.**

Every temptation to silently rename a key, re-quote a value, patch a missing accessor, or "improve" a Blade template must be refused. The task's exit criterion is a categorised inventory document — nothing else. If you patch a problem during the audit, the downstream phase loses visibility on the problem and its siblings.

Apply the `out-of-scope-validation` lesson behaviourally. If you notice a bug or pre-existing gap that is not within the audit's primary scope, write it under "Out-of-scope observations" at the bottom of the deliverable and leave the code untouched. The evaluator will FAIL this task if any source file or fixture is modified or staged.

Files you may create or modify during this task:

- `tasks/cef-7-1/handoffs/render-path-audit.md` (the deliverable — new)
- `tasks/cef-7-1/handoffs/generator-result-*.md` (your result handoff)
- `tasks/cef-7-1/handoffs/process-reflection-generator.md` (your reflection)
- Optionally: throw-away `/tmp/` snapshots, NOT committed

Everything else must remain byte-identical to its pre-task state. There are NO browser scenarios in this task (read-only audit), so no fixture mutation should occur — but if for any reason a tracked file appears modified at audit end, STOP, surface to the human, and do not silently `git checkout` it.

## How to Work

**Default to action.** Begin executing the audit procedure immediately after reading context.

**Read the procedure end-to-end before starting.** Steps cannot be skipped or reordered. The cross-reference against showcase.yaml and content-22.yaml (Step 4) depends on Step 1's enumeration being complete; the hidden-field special-case (Step 3) depends on having read cef-4-3's generator-result handoff.

**Read source files defensively.** When citing transformer locations or Blade accessor patterns in your findings, read the cited file at runtime before writing the citation. The `handoff-runtime-read` lesson applies — line numbers in older artefacts may have shifted. Do not invent line numbers or function names.

**Use targeted reads for large source files.** `ConfigTransformer.php` is large; use `Read` with offset+limit to read targeted chunks rather than full-file reads.

**Batch independent operations.** When you need to read the 30+ field-type YAMLs, issue parallel Read calls in one message. Same for Blade files.

**Cite stable identifiers.** Prefer function names and structural markers (e.g., `case 'hidden':`) over raw line numbers when the underlying file is volatile.

**Apply prescribed lessons:**

- **`out-of-scope-validation`** governs the no-fix discipline above. The evaluator will check that no source file is in `git status`.
- **`spec-category-assumption-verification`** governs the inventory's category coverage. Every field-type YAML in `configs/field-types/` appears in the per-type table. Do NOT exclude `tab`, `tabs`, `sections`, `child-section`, or any other YAML on the basis that "they're structural" or "not user-facing" — list them with the verdict "container-only, no rendered value of its own" (or whatever the evidence supports). The lesson exists because such exclusions have been wrong in the past.

**Search-tool note.** `grep` is aliased to `rp` in this user's zsh config — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. For glob filtering use `rg -g '*.ext'` (NOT `--include=`). For literal-brace search use `rg -F`.

**On retry attempts:** If this is a retry, the previous attempt's deliverable is already on disk. Run `git diff` first. The most likely retry cause is incomplete coverage (missed a YAML or a Blade) or scope violation (modified a source file). Do not start from scratch — read the evaluator's feedback and patch the deliverable.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits. You may run `git diff`, `git status`, or `git log` to understand current state and verify scope containment.

You do not spawn sub-agents.

You do not modify any source file, fixture, template, or YAML other than the deliverable. The evaluator will fail this task if any other file appears in `git status`.

## Output Format

When you finish, return a summary following the generator result handoff format (`.claude/templates/handoff/generator-result.md`):

1. **What was implemented** — brief: deliverable produced; headline counts (e.g., "37 field-type YAMLs catalogued, N with verified render paths, M with no template consumer found"); hidden-field render-path verdict (one sentence)
2. **Files changed** — exactly the deliverable file (new) and any task-folder bookkeeping; confirm `git status` shows no source files modified and `git diff` against any source/fixture/template path is empty
3. **Deviations** — "None" if procedure followed exactly; otherwise describe (e.g., "Step 3 trace blocked because cef-4-3 handoff cited stale line numbers; located the hidden-field cases by structural marker `case 'hidden':` instead — recorded the stable marker in the deliverable")
4. **Lessons applied** — for `out-of-scope-validation`, name what you catalogued under "Out-of-scope observations" rather than fixing. For `spec-category-assumption-verification`, name which container-only field types you listed in the table that an aesthetic exclusion would have skipped.

Then write a process reflection to `handoffs/process-reflection-generator.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed Reads, missing-path discovery loops, repeated Greps), not on what you found.
