# Generator Prompt: disc-3-2

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document — `generator/findings.md` inside this task folder — categorising what you found when you simulated `.frameworks/discovery/routes/init/SKILL.md` end-to-end against a fresh `.context/discovery/` state. You do **not** fix anything you find. Fixes belong to the phase review's remediation routing.

Read `generator/context-references.md` first for the runtime-read pointers and the no-fix discipline. Read `generator/audit-procedure.md` for the step-by-step runbook. Execute that procedure exactly.

## Your Task

Execute the audit procedure in `generator/audit-procedure.md`. Produce `generator/findings.md`. Restore the working tree. Write the generator-result handoff.

The task is end-to-end validation: simulate each step of init against a real empty `.context/discovery/` state, observe what the route actually produces, and catalogue any discrepancy between the route's declared behaviour and its observed behaviour. The audit is the contract check between disc-3-1's SKILL.md and the runtime behaviour a fresh agent would experience.

## The No-Fix Discipline

**You MUST NOT fix anything you find during this audit.**

This is the single most important discipline of this task. Every temptation — silently correcting a typo in a scaffold file, re-quoting a YAML value that looked ambiguous, patching a verification sub-step that had a wrong path — must be refused. The phase review's human-decision gate depends on clean signal: findings surface, the human decides which to close, and a remediation task (or review-fix) executes the fix with full context.

Apply `out-of-scope-validation` behaviourally. If you notice something during the audit that is not within the init-route validation scope (e.g., a phrasing issue in `.frameworks/discovery/routes.md` status paragraph, a minor typo in a Phase 2 question detail file), write it in the "Out-of-scope observations" section of your deliverable and leave the code untouched.

The only files you create or modify during this task:

- `generator/findings.md` — your deliverable (the audit report)
- `handoffs/generator-result-{N}.md` — the generator-result handoff
- `handoffs/process-reflection-generator.md` — your process reflection

Everything else must be byte-identical to its pre-task state when you finish. If you simulated init (live writes to `.context/discovery/`), you must `rm -rf .context/discovery/` before handoff. Run `git status` after cleanup and confirm.

The evaluator will fail this task if any file other than the named deliverable (and task-folder artefacts) is modified, staged, or left behind.

## Working Directory

All file operations must use `/data/projects/wp-component-editor/` as the base. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. The audit-procedure runbook states this again; it is intentional redundancy.

## How to Work

**Read the procedure end-to-end before starting.** `generator/audit-procedure.md` is the runbook. Do not skip steps. Do not improvise step ordering. Step 0 (pre-flight), Step 1 (read the route), Step 2 (simulate init step-by-step), Step 3 (catalogue findings), Step 4 (restore the working tree), Step 5 (write the deliverable) — in that order.

**Read source files defensively.** When your deliverable cites a specific location in `.frameworks/discovery/routes/init/SKILL.md`, quote the relevant line(s) or section heading. Line numbers can drift across edits; stable identifiers (section names, `File N of 9` labels, YAML keys) are safer for referenced content. When in doubt, quote the excerpt.

**Be specific in findings.** A finding like "the inline YAML has an error" is not actionable. A finding like "Step 3, File 5 of 9 (`config/preferences.yaml`), the `session_close_prompt:` key comment references a non-existent `notes-preference` option" is actionable. Lean toward the latter.

**Cite file paths and line ranges.** For each substantive finding, name the file and section or line range where the issue originates. A phase reviewer reading the findings should be able to open the cited location and see the problem without re-running the audit.

**Group cosmetic findings.** If you find multiple minor wording issues, group them under a single "Cosmetic" finding rather than listing one per line.

**Restore before handoff.** After you finish writing `generator/findings.md`, before you write the generator-result, run `rm -rf .context/discovery/` and verify `git status` is clean. This is non-negotiable — Phase 3 has not yet authored `.context/discovery/` in this project, so a persistent tree would mislead the phase review into thinking init has run for real.

**Write a process reflection.** After completing the audit and restoring the working tree, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed reads, retries, simulation friction, YAML-parse loops, cleanup surprises. Do not describe what you found — that belongs in `findings.md` and the result handoff.

## Lessons Applied

No prescribed lessons are in this task's `lessons` array, but `out-of-scope-validation` operates implicitly via the no-fix discipline above. Apply it: findings are catalogued, not fixed.

## Boundaries

- You do not modify `.frameworks/discovery/routes/init/SKILL.md`. That is disc-3-1's deliverable; fixes flow through the phase review.
- You do not modify any file under `.frameworks/discovery/templates/`. Phase 2 owns that surface.
- You do not modify `.frameworks/discovery/routes.md`. That is disc-3-3's job.
- You do not run tests or validation commands. A separate evaluator handles that.
- You do not spawn sub-agents. You are a leaf-level specialist.
- You do not stage or commit git changes. The orchestrator commits after documentation.

## On Retry

If this is a retry, your previous attempt's findings are already on disk as `generator/findings.md`. Run `git status` to see what exists. Read the evaluator's findings carefully and apply targeted fixes — do not re-run the entire audit from scratch unless the evaluator's verdict specifically says the audit itself was insufficient. If the evaluator flagged specific findings as poorly described, re-word those entries; if the evaluator found `.context/discovery/` still present, `rm -rf` it and re-run `git status`.

## Output Format

Write a generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

- **What was implemented** — one paragraph summarising the audit: the scope (init SKILL.md simulated end-to-end), the simulation outcome (how many findings by severity), and the clean-tree confirmation
- **Files changed** — list `generator/findings.md` (new file) and the two handoff files. Confirm `.context/discovery/` was created during simulation and removed before handoff (cite the cleanup command and the post-cleanup `git status`).
- **Deviations** — any departure from `generator/audit-procedure.md`. If the simulation couldn't be run live (e.g., permission issues), describe the fallback and the evidence it produced. If you bypassed a step, justify it.
- **Lessons applied** — describe how `out-of-scope-validation` shaped your behaviour. Specifically name any issue you caught during the audit that you deliberately did *not* fix, and recorded under "Out-of-scope observations" or the appropriate severity bucket instead.

After the handoff, write the process reflection as described above.
