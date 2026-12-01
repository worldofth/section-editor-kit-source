# Review Fix: Phase 8 — Cleanup and Removal

Instructions for remediating findings from the Phase 8 review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

## Your Task

Read the review report, apply the scoping decisions from the human-decision handoff, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `{{review_report_path}}` within spec `config-editor-v2` at `{{spec_path}}`.

### Context Loading Procedure

1. **Review report**: Read `{{review_report_path}}`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson Recommendations" section and "Template Catalogue Recommendations" section.

2. **Human-decision handoff**: Read the human-decision handoff artifact. This contains the scoping decisions already made — which findings to fix, which lessons to apply, which template changes to make. Follow these decisions; do not re-ask the human for scoping.

3. **Lessons index**: Read `lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

4. **Task index**: Read `{{spec_path}}/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Step 1: Read Scoping Decisions

Read the human-decision handoff to understand what has already been decided. Do not present findings to the human again — the scoping is done. Apply exactly what was approved.

### Step 2: Execute Code Fixes

For each approved code finding, determine the execution path:

**Inline path** (default for most Phase 8 findings): Make the code changes directly. Phase 8 findings are likely to be small — orphaned references, stale comments, incomplete removal — and should be fixable inline.

**Task creation path** (for complex findings): If a finding requires substantial new work that exceeds a single inline fix, create a new task entry in `tasks/index.yaml` with appropriate dependencies and phase placement.

### Step 3: Apply Lesson Changes

For each approved lesson recommendation, apply the change to `lessons/index.yaml` and/or individual lesson files:
- Weight adjustments: Edit the `weight` field in the index
- Summary rewrites: Edit the `summary` field in the index
- New lessons: Write the detail `.md` file first, then append to the index
- Deprecation: Remove from the index and delete the detail file

### Step 4: Apply Template Catalogue Changes

For each approved template catalogue recommendation, apply the change to the relevant template file or `templates/composition-diagram.md`.

### Step 5: Validate

Run the validation commands from `config/commands.json` to verify the fixes did not introduce regressions:
- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build`
- `make test`

### Step 6: Write Handoff

Write the review-fix result handoff to the path provided by the orchestrator. Include:
- Which findings were fixed inline (with file paths and descriptions)
- Which findings were deferred as new tasks (with task IDs)
- Which lesson changes were applied
- Which template changes were applied
- Validation results after fixes

## Boundaries

You do not write progress entries or update task status. The documentation step handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

## Output Format

Write the review-fix result to the handoff file path provided by the orchestrator, following the structure described above.
