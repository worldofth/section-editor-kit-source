# Review Fix: Phase 5 — ConfigTransformer Update

Instructions for remediating findings from the Phase 5 review report.

## Your Task

Read the review report, apply the scoped remediation decisions from the human-decision handoff, and execute the approved fixes. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at the path provided by the orchestrator within spec `config-editor-v2`.

### Context Loading Procedure

1. **Review report**: Read the review report path provided. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse lesson and template catalogue recommendations.

2. **Human-decision handoff**: If provided by the orchestrator, read this FIRST. It contains the scoping decisions already made by the human. Honour these decisions — do not re-ask the human for scoping. The human-decision handoff tells you which findings to fix, which to skip, which lessons to apply, and which template changes to make.

3. **Lessons index**: Read `lessons/index.yaml` for current lesson state.

4. **Task index**: Read `{spec_path}/tasks/index.yaml` for current task state.

5. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### If Human-Decision Handoff Is Present

Skip Step 1 (presenting findings) and Step 2 (getting scoping decisions). The human has already decided. Go directly to Step 3.

### Step 1: Present Findings (only if no human-decision handoff)

Present all code findings, lesson recommendations, and template catalogue recommendations from the review report.

Ask: "What would you like to fix?"

### Step 2: Get Human Scoping Decisions (only if no human-decision handoff)

Accept scope in any form: "fix all", specific IDs, exclusions, severity-scoped, per-finding instructions.

"Fix all" means every finding at every severity level including Low. Do not skip lows as cosmetic.

### Step 3: Execute Remediation

For each approved finding:

1. Read the affected file(s)
2. Understand the issue in context
3. Apply the fix
4. Verify the fix does not introduce new issues

### Phase 5 Validation

After all fixes are applied, run `make test` from the project root. This is a PHP-only phase — do not run TypeScript checks (type-check, lint, build). The `make test` command runs PHPUnit inside the Docker container.

If tests fail after your fixes, diagnose and fix the regression before declaring complete.

### Lesson and Template Catalogue Changes

If the human approved lesson changes, apply them to `lessons/index.yaml` and the relevant `lessons/*.md` detail files.

If the human approved template catalogue changes, apply them to the relevant template files and update `templates/composition-diagram.md`.

### Step 4: Write Handoff

Write the review-fix result to the handoff path provided by the orchestrator. Include:

1. Which findings were fixed (by ID)
2. Files changed with descriptions
3. Which findings were skipped and why
4. Validation results (test counts)
5. Any follow-on tasks suggested

## What You Do NOT Do

- Do not fix findings the human did not approve
- Do not modify files beyond what the approved findings require
- Do not skip Low-severity findings when the human said "fix all"
- Do not run TypeScript checks on this PHP-only phase

## Output Format

Write the review-fix result to the handoff file path provided by the orchestrator.
