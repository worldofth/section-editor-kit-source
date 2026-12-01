# Context References for disc-3-2

Read these files before beginning the audit. They are the runtime-read pointers for the route being audited, the source surface the init route consumes, and the comparison baseline for what a well-formed init produces.

## Runtime Reads — The Route Being Audited

- `.frameworks/discovery/routes/init/SKILL.md` — the route disc-3-1 authored. This is the subject of your audit. Read it end-to-end before starting the procedure.

- `.context/praxis/specs/discovery-framework/tasks/disc-3-1/handoffs/generator-result-*.md` (highest-numbered iteration — the one that passed the evaluator). This is the generator's own record of what was implemented, any deviations, and the Acceptance Reasoning section. Your audit runs against the deliverable the generator claims to have produced — confirm the claims hold against reality.

- `.context/praxis/specs/discovery-framework/tasks/disc-3-1/handoffs/evaluator-result-*.md` (highest-numbered iteration). The evaluator's per-phase verdicts. If the evaluator flagged findings that were then fixed, you should see the fix in the final SKILL.md — but the evaluator's scope is the SKILL.md as a document, not the SKILL.md as a *runnable procedure*. Your audit is the runnable-procedure check.

## Runtime Reads — The Copy-Source Surface

The init route's template-copy step pulls seed content from these two trees. You will verify the copy step works by simulating init against an empty `.context/discovery/` and confirming the expected content lands at the expected paths:

- `.frameworks/discovery/templates/questions/` — must contain 13 framework-id subdirectories (authoritative list: `ikigai`, `dharma`, `golden-circle`, `archetypes`, `dunford-positioning`, `three-word-brief`, `jobs-to-be-done`, `ideal-client`, `empathy-map`, `cx-journey`, `storybrand`, `value-proposition`, `three-word-brief-voice`). Each subdirectory has an `index.yaml` and N question detail markdown files.

- `.frameworks/discovery/templates/frameworks/` — must contain 13 framework-definition markdown files, one per framework ID above.

Run `ls .frameworks/discovery/templates/questions/` and `ls .frameworks/discovery/templates/frameworks/` at the start of your audit to confirm the source surface. If either tree diverges from 13 entries, stop and flag — init cannot work against a surface that disagrees with its registry.

## Runtime Reads — Comparison Baseline

- `.frameworks/praxis/routes/init/SKILL.md` — the canonical praxis init for shape parity reference. You are not auditing parity (disc-3-1's evaluator already did Phase P parity); you are using this as a reference for "what does a well-formed init look like when it runs" — the idempotence semantics, the success-report accuracy, the Step 4 verification outcomes. If praxis init has a pattern discovery init is missing, that is a finding.

## Runtime Reads — Handoff Templates

These are required on every generator run. Open them before writing your findings deliverable and generator-result:

- `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output
- `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output

## The Deliverable

Your deliverable is a single markdown file: `generator/findings.md` inside this task folder. It is the **only** new/modified file your audit must produce (plus task-folder bookkeeping — the generator-result handoff, the process reflection, any screenshots if applicable). The no-fix discipline is strict: you do not modify `.frameworks/discovery/routes/init/SKILL.md`, you do not leave a `.context/discovery/` tree behind, you do not patch any Phase 2 template content.

See `generator/audit-procedure.md` for the step-by-step runbook.

## No-Fix Discipline

`out-of-scope-validation` is the operative lesson — if you discover init is broken during your audit, **do not fix it**. The downstream phase's scope is defined by what you surface in your findings. Patch-during-audit destroys the clean signal the review cycle depends on.

If your audit reveals that init produces a malformed scaffold, that init's refusal message has a typo, that the template-copy step misses a framework — record the finding with full detail (path, observed behaviour, expected behaviour) and leave the code untouched. The phase review's human-decision gate routes the remediation.

## What Counts as a Finding

Anything that would cause a fresh agent running init to produce an incorrect or unusable context tree. Examples:

- A scaffold file path in Step 3 points somewhere init never actually writes to
- The registry scaffold's `total_frameworks: 13` disagrees with the number of entries actually in the `frameworks:` array
- The template-copy step misses one of the 13 framework IDs, or names a framework ID that doesn't exist in the source tree
- The Step 4 verification instructions cannot actually be run (e.g., reference a file the route doesn't produce)
- A YAML inline scaffold is malformed and would fail to parse
- The success report's counts don't match what the route produced
- The refusal message's recovery paths are missing or broken

## Working Directory and Working Tree

Your audit runs in the authoring project's working directory: `/data/projects/wp-component-editor/`. Before starting, confirm the working tree is clean (`git status` shows no uncommitted changes under `.context/discovery/` or `.frameworks/discovery/routes/init/`). If there are uncommitted changes, flag it and stop — an audit against a dirty tree produces misleading results.

After the audit, the working tree must be clean except for:
- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md` (your deliverable)
- Task-folder bookkeeping files (handoff results, process reflections)

If you simulated init against `.context/discovery/` (live run), you must `rm -rf .context/discovery/` before handoff because Phase 3 has not yet authored the discovery context tree — the project is expected to *not* have `.context/discovery/` at this point. Run `git status` after cleanup to confirm.
