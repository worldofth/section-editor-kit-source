# Review Fix: Phase 6 — Content-Type Edit Experience

Instructions for remediating findings from the Phase 6 review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

## Your Task

Read the review report, then execute the approved remediation based on the human-decision handoff. The human has already scoped what to fix — follow their decisions rather than re-asking.

## Context

The review report is at `{{review_report_path}}` within spec `config-editor-v2` at `{{spec_path}}`.

The human-decision handoff is at `{{human_decision_handoff_path}}`. This contains the scoping decisions already made — which findings to fix, which lessons to apply, and which template changes to make. Follow these decisions directly.

### Context Loading Procedure

1. **Review report**: Read `{{review_report_path}}`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson Recommendations" and "Template Catalogue Recommendations" sections.

2. **Human-decision handoff**: Read the human-decision handoff. This tells you exactly what was approved for fixing. Do not re-present findings or re-ask for scoping — the human has already decided.

3. **Lessons index**: Read `lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

4. **Task index**: Read `{{spec_path}}/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Step 1: Parse Approved Scope

Read the human-decision handoff and identify:

- Which code findings are approved for inline fix
- Which code findings should be deferred (new tasks)
- Which lesson recommendations to apply
- Which template catalogue changes to make

### Step 2: Execute Inline Fixes

For each finding approved for inline fix:

1. Read the affected file(s)
2. Make the targeted change described in the finding
3. Verify the fix addresses the concern without introducing regressions

After all inline fixes, run validation commands from `config/commands.json`:
- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build`
- `make test`

Fix any validation failures caused by the fixes.

### Step 3: Apply Lesson Recommendations

For each approved lesson recommendation:

- **New lesson**: Write `lessons/{id}.md` following the template at `templates/lesson-detail.md`, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons`
- **Weight adjustment**: Edit `lessons/index.yaml` to update the weight
- **Summary rewrite**: Edit `lessons/index.yaml` to update the summary
- **Deprecation**: Remove the entry from `lessons/index.yaml` and delete the `.md` file
- **Merge**: Combine the content of both lessons into one, update the index, delete the redundant file

### Step 4: Apply Template Catalogue Changes

For each approved template recommendation:

- **Template modification**: Edit the template file directly
- **New template pattern**: Create the template file and update `templates/composition-diagram.md`
- **Context file changes**: Update the relevant template or task folder defaults

### Step 5: Create Deferred Tasks (if any)

For findings that should be deferred to new tasks:

1. Determine the appropriate phase (use fractional phase like 6.5 if between phases)
2. Add a new entry to `{{spec_path}}/tasks/index.yaml`
3. Set `folder:` to empty (the task folder will be authored by `create-next-task` later)

### Step 6: Write Handoff

Write the review-fix result to the handoff file path provided by the orchestrator. Include:

- What was fixed inline (finding IDs, files changed)
- What was deferred (finding IDs, new task IDs)
- Lesson changes applied
- Template changes applied
- Validation results after fixes

## Boundaries

You do not re-scope findings. The human-decision handoff contains the definitive scope.

You do not write progress entries or update task status. The documentation step handles that.

You do not commit changes. The orchestrator handles commits.

## Output Format

Write the review-fix result to the handoff file path provided by the orchestrator.
