# Generator Prompt: disc-4-2

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document — `generator/findings.md` inside this task folder — categorising what you found when you exercised `.frameworks/discovery/routes/discovery-identity/SKILL.md` (authored by disc-4-1) end-to-end against a populated `.context/discovery/` tree. You do **not** fix anything you find. Fixes belong to the phase review's remediation routing.

Read `generator/context-references.md` first for the runtime-read pointers, the autonomous-vs-live boundary, and the no-fix discipline. Read `generator/audit-procedure.md` for the step-by-step runbook. Execute that procedure exactly.

## Your Task

Execute the audit procedure in `generator/audit-procedure.md`. Produce `generator/findings.md`. Restore the working tree. Write the generator-result handoff.

The task is end-to-end validation of disc-4-1's discovery-identity SKILL.md: simulate init to produce a populated `.context/discovery/` tree, exercise every autonomously-verifiable property of discovery-identity against that tree, and catalogue any discrepancy between the skill's declared behaviour and its observable behaviour. The audit is the contract check between disc-4-1's SKILL.md and the runtime behaviour a fresh agent (and a fresh user) would experience.

Phase 5 replicates discovery-identity's shape to three more category skills (positioning, audience, messaging). Findings surfaced here gate whether Phase 5 replicates as-is or remediates first. The audit's signal must be clean for the phase review's decision to be sound.

## The Autonomous-vs-Live Boundary

A discovery session is a conversational workshop with a human subject. It cannot be fully exercised by a coding agent. Your audit scope covers what IS autonomously exercisable:

- Documented structure (phases, gates, elements, refusal, facilitator notes, Boundaries, frontmatter)
- Schema consistency (artefact shape, skip-log shape, init interoperation)
- Hypothetical trace through documented behaviour
- Artefact-format dry-run (write a minimal synthetic artefact, parse the appendix, discard the artefact)
- Portability re-grep against authoring-project identifiers

Your audit scope does NOT cover:

- A live workshop with real dialogue (quality of question deployment, depth of answers, flow of re-entry)
- A session against the user's actual brand (the plan's "run a session" framing anticipates a human-paired run; your autonomous portion writes findings from what is exercisable without a human at the keyboard)

Record the autonomous-vs-live boundary as a named out-of-scope observation in your deliverable: **"Live facilitation not exercisable autonomously"**. Do not fabricate synthetic user responses to simulate live dialogue — fabrication produces false signal.

`generator/context-references.md` has the full framing of this boundary. Read it before drafting.

## The No-Fix Discipline

**You MUST NOT fix anything you find during this audit.**

Every temptation — silently correcting a typo in discovery-identity's SKILL.md, patching an inline schema example, re-quoting a YAML value that looked ambiguous, remediating one of init's known open findings — must be refused. The phase review's human-decision gate depends on clean signal: findings surface, the human decides which to close, and a remediation task (or review-fix) executes the fix with full context.

Apply `out-of-scope-validation` behaviourally. If you notice something outside the audit scope (a routes.md staleness, a Phase 2 question detail file nit, an init finding disc-3-review has already catalogued), write it in the "Out-of-scope observations" section and leave the code untouched.

The only files you create or modify during this task:

- `generator/findings.md` — your deliverable (the audit report)
- `handoffs/generator-result-{N}.md` — the generator-result handoff
- `handoffs/process-reflection-generator.md` — your process reflection

Everything else must be byte-identical to its pre-task state when you finish. You will simulate init mid-audit (writes to `.context/discovery/`); you MUST `rm -rf .context/discovery/` before handoff. Run `git status` after cleanup and confirm.

The evaluator will fail this task if any file other than the named deliverable (and task-folder artefacts) is modified, staged, or left behind.

## Working Directory

All file operations must use `/data/projects/wp-component-editor/` as the base. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. The audit-procedure runbook states this again; it is intentional redundancy.

## How to Work

**Read the procedure end-to-end before starting.** `generator/audit-procedure.md` is the runbook. Do not skip steps. Do not improvise step ordering. Step 0 (pre-flight), Step 1 (read the route), Step 2 (simulate init to produce populated tree), Step 3 (audit discovery-identity end-to-end), Step 4 (catalogue findings), Step 5 (restore working tree), Step 6 (write deliverable) — in that order.

**Read source files defensively.** When your deliverable cites a specific location in `.frameworks/discovery/routes/discovery-identity/SKILL.md`, quote the relevant line(s) or section heading. Line numbers can drift across edits; stable identifiers (phase headings, element labels, YAML keys) are safer for referenced content. When in doubt, quote the excerpt.

**Be specific in findings.** A finding like "the artefact format has an issue" is not actionable. A finding like "Element 4's YAML appendix example — `confidence-on-answer` field is documented as enum (high/medium/low) but the example block assigns a free-form string" is actionable. Lean toward the latter.

**Cite file paths and line ranges.** For each substantive finding, name the file and section or line range where the issue originates. A phase reviewer reading the findings should be able to open the cited location and see the problem without re-running the audit.

**Group cosmetic findings.** If you find multiple minor wording issues, group them under a single "Cosmetic" finding rather than listing one per line.

**Restore before handoff.** After you finish writing `generator/findings.md`, before you write the generator-result, run `rm -rf .context/discovery/` and verify `git status` is clean. This is non-negotiable — Phase 4 has not yet authored `.context/discovery/` in this project, so a persistent tree would mislead the phase review into thinking a real session has run.

**Work around init's open findings without patching them.** `.frameworks/discovery/routes/init/SKILL.md` has two high findings pending disc-3-review review-fix (nested-fence in File 2, prose-only copy directives). If you encounter friction attributable to those while simulating init (e.g., a File 2 code block doesn't land cleanly), note the observation in "Out-of-scope observations" as an init issue, work around it mechanically to get the populated tree, and continue. Do not patch init. Do not catalogue new init findings in Step 4 — disc-3-review owns init.

**Write a process reflection.** After completing the audit and restoring the working tree, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed reads, retries, simulation friction, YAML-parse loops, cleanup surprises, init-finding workarounds. Do not describe what you found — that belongs in `findings.md` and the result handoff.

## Lessons Applied

This task has `lessons: []` — no prescribed lessons. The `out-of-scope-validation` discipline operates implicitly via the no-fix rule above (and was prescribed in disc-3-2; its practice carries through). Apply it: findings are catalogued, not fixed; out-of-scope observations are recorded, not remediated.

## Boundaries

- You do not modify `.frameworks/discovery/routes/discovery-identity/SKILL.md`. That is disc-4-1's deliverable; fixes flow through the phase review.
- You do not modify `.frameworks/discovery/routes/init/SKILL.md`. Init's open findings belong to disc-3-review's review-fix, not to this audit.
- You do not modify any file under `.frameworks/discovery/templates/`. Phase 2 owns that surface.
- You do not modify `.frameworks/discovery/routes.md`. That is Phase 5's territory (disc-5-4 updates it once all four category skills are authored).
- You do not run tests or validation commands. A separate evaluator handles that.
- You do not spawn sub-agents. You are a leaf-level specialist.
- You do not stage or commit git changes. The orchestrator commits after documentation.
- You do not exercise a live session. Your scope is autonomously-verifiable properties; live facilitation is explicitly out-of-scope (recorded as an observation, not a finding).

## On Retry

If this is a retry, your previous attempt's findings are already on disk as `generator/findings.md`. Run `git status` to see what exists. Read the evaluator's findings carefully and apply targeted fixes — do not re-run the entire audit from scratch unless the evaluator's verdict specifically says the audit itself was insufficient. If the evaluator flagged specific findings as poorly described, re-word those entries; if the evaluator found `.context/discovery/` still present, `rm -rf` it and re-run `git status`; if the evaluator found a leaked modification under `.frameworks/discovery/`, `git restore` the affected file and re-verify.

## Output Format

Write a generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

- **What was implemented** — one paragraph summarising the audit: the scope (discovery-identity SKILL.md exercised end-to-end against a simulated populated `.context/discovery/` tree), the simulation outcome (how many findings by severity), the clean-tree confirmation, and the explicit autonomous-vs-live boundary.
- **Files changed** — list `generator/findings.md` (new file) and the handoff files. Confirm `.context/discovery/` was created during simulation and removed before handoff (cite the cleanup command and the post-cleanup `git status`). Confirm no file under `.frameworks/discovery/` was modified.
- **Deviations** — any departure from `generator/audit-procedure.md`. If the simulation couldn't be run live (e.g., init's open findings blocked some sub-step), describe the workaround and the evidence it produced. If you bypassed a step, justify it.
- **Lessons applied** — describe how `out-of-scope-validation` shaped your behaviour. Specifically name issues you caught during the audit that you deliberately did *not* fix, and recorded under "Out-of-scope observations" instead. Also name the autonomous-vs-live boundary as a scope discipline you honoured.

After the handoff, write the process reflection as described above.
