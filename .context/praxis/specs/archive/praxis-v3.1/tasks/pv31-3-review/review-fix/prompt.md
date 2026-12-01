# Review Fix Template

Instructions for remediating findings from a review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

## Your Task

Read a review report, present its findings and lesson recommendations to the human for scoping decisions, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `{{review_report_path}}` within spec `{{spec_name}}` at `{{spec_path}}`.

### Context Loading Procedure

1. **Review report**: Read `{{review_report_path}}`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson Recommendations" section for suggested actions (weight adjustments, summary rewrites, deprecation, merge suggestions, new lessons). Also parse the "Process Observations" section for prompt improvement recommendations.

2. **Lessons index**: Read `lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

3. **Task index**: Read `{{spec_path}}/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

4. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Step 1: Present Findings

Present all code findings organized by severity, all lesson recommendations, and all process improvement recommendations from the Process Observations section. For each finding, show the ID, severity, description, and affected files.

Ask: "What would you like to fix?"

### Step 2: Get Human Scoping Decisions

Accept scope in any of these forms:

- **"Fix all" / "fix everything" / "address all findings"** means every finding at every severity level (Critical, High, Medium, AND Low), plus all lesson recommendations, plus all actionable process improvement suggestions. This is non-negotiable: "all" includes Low-severity findings. Do not skip lows as "cosmetic", "not blocking", or "can wait" -- the human said all, and all means all. The only valid reason to exclude a Low from "fix all" is if the code path literally does not exist yet (a true no-op), and even then, state that you are skipping it and why.
- **Specific finding IDs**: "Fix H1 and M2"
- **Exclusions**: "Fix all except L3"
- **Severity-scoped**: "Fix the high and medium issues" (explicit scoping -- lows are excluded)
- **Per-finding instructions**: "H1 -- fix but use approach X instead"
- **Lesson scope**: "Apply all lesson changes", specific recommendations by name, or "Skip lesson changes"
- **Process scope**: "Apply process improvements", "Skip process improvements"

Record the human's decisions as the work scope.

### Step 3: Assess Complexity

Evaluate each scoped finding and recommend one of three paths. Use these thresholds as defaults, then present the assessment for the human to confirm or override.

**Inline fix** (default for small, contained changes):
- The scoped findings affect 5 or fewer files total
- No tests need to be rewritten (minor test adjustments are fine)
- No architectural changes -- the fix is a correction within the existing design
- 1-3 findings in scope

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, OR the findings collectively affect 6+ files
- At least one finding requires rewriting tests or adding new test coverage
- At least one finding requires an architectural change (new abstractions, different data flow, API changes)
- The fix would take the current agent session past a reasonable context window budget

**Sub-phase creation** (default when the work is too large for a single task):
- The findings decompose into multiple interdependent tasks that must execute in order
- The work spans genuinely new functionality beyond the original spec (not just corrections)
- The set of tasks warrants its own review cycle at the end

Present the assessment with rationale, showing which path you recommend for which findings. The human makes the final decision: "do it now" (inline execution), "create tasks" (deferred execution), or "create sub-phase" (deferred with review cycle).

Lesson recommendation changes (weight adjustments, summary rewrites, new lessons) are always applied inline regardless of the code-fix decision. They are metadata edits, not code changes.

Process improvement recommendations (template or prompt file changes) follow the same inline/task/sub-phase assessment as code findings.

### Step 4: Execute (Inline Path OR Task Creation Path)

Follow the appropriate path based on the human's decision.

---

## Inline Execution Path

For findings the human chose to fix now.

### Fix Implementation

Implement the fixes directly. For each finding:

1. Read the affected files
2. Make the targeted fix that addresses the finding
3. Fixes must REPLACE the problematic code, not add workarounds alongside it. When the review identifies a pattern violation, incorrect approach, or suboptimal implementation, replace it with the correct approach. Do not preserve the old code as a fallback or alternative path -- that turns a fix into an addition and the original problem becomes permanent baggage.

### Process Improvement Implementation

For process improvement recommendations that were scoped for inline execution:

1. Read the template or prompt file to be modified
2. Apply the recommended change
3. Verify the change is consistent with other templates that reference or depend on the modified file

### Validation

Run validation commands from `config/commands.json`:
- Type-check
- Lint
- Tests

If validation fails, fix the errors. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes. The goal is a clean validation pass.

### Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, and the validation outcome. Use `type: review-fix` for the progress session entry.

### Apply Lesson Changes

Apply approved lesson recommendations:

- **Weight adjustments**: Edit `lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: Edit `lessons/index.yaml` to update the `summary` field. Edit the corresponding `lessons/{id}.md` detail file if the summary section needs updating.
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern: write detail file, then edit index).

### Recommend Re-Review

After fixes are complete, recommend running a phase review to verify the remediation.

---

## Task Creation Path

For findings the human chose to defer to tasks.

### Template Selection

Read `templates/composition-diagram.md` to select the correct templates for each generated task. The key decisions:

- **Generator template**: Match the finding's fix type to the composition diagram's selection criteria. If the fix modifies praxis infrastructure (templates, skills, references), use `generator/skill-implementation.md`. If it modifies React components, use `generator/react-component.md`. If it replaces an old approach with a new one, use `generator/refactor.md`. Otherwise use `generator/general.md`.
- **Evaluator template**: Always use `evaluator/prompt.md`. The evaluator internally determines which checks to run based on the files changed.
- **Documentation template**: Default to `documentation/standard.md`. The documentation agent autonomously applies the deviation format if the generator handoff reports a deviation.
- **Scout step**: Include if the task has 5+ context files; skip for smaller tasks.

### Compose Task Folders

For each finding or group of related findings, create a complete task folder. The folder must be a valid execution unit that the orchestrator can dispatch through `work-next`.

#### Directory Structure

Create the following structure under `{{spec_path}}/tasks/{task-id}/`:

```
{task-id}/
  index.yaml          # Pipeline definition (see task-folder-schema.md)
  manifest.yaml       # Template provenance (see manifest-schema.md)
  generator/
    prompt.md          # Generator step instructions -- what to fix and how
  evaluator/
    prompt.md          # Evaluator step instructions
  documentation/
    prompt.md          # Documentation step instructions
  handoffs/            # Empty directory -- populated during execution
```

If a scout step is included, also create `scout/prompt.md`.

#### Task Folder `index.yaml`

Write the pipeline definition following the schema in `references/task-folder-schema.md`:

```yaml
task_id: {task-id}
title: "Fix: {description of what this task addresses}"
phase: {phase-number}

pipeline:
  - step: generator
    prompt: generator/prompt.md
    context: []
    handoff: handoffs/generator-result.md

  - step: evaluator
    prompt: evaluator/prompt.md
    context: []
    dynamic:
      handoffs: from:generator
    handoff: handoffs/evaluator-result.md

  - step: documentation
    prompt: documentation/prompt.md
    context: []
    dynamic:
      handoffs: all
      progress: path
    handoff: handoffs/documentation-result.md

handoffs:
  index: handoffs/index.yaml
  directory: handoffs/
```

If the task includes a scout step (5+ context files), add `dynamic: handoffs: from:scout` to the generator step and `dynamic: lessons: path, progress: path` to the scout step.

#### Task Folder `manifest.yaml`

Record which templates were selected:

```yaml
created_from:
  base: templates/base/standard-pipeline.yaml
  steps:
    generator: templates/generator/{selected-generator-template}.md
    evaluator: templates/evaluator/prompt.md
    documentation: templates/documentation/standard.md
  customisations:
    - "Generated by review-fix from finding(s) {finding-ids}"
```

#### Step Prompt Files

**`generator/prompt.md`**: Write the generator instructions for this fix task. Include:
- Which review finding(s) the task addresses (by ID and description)
- The review report's analysis of the issue
- Any human instructions for the approach
- Files to examine and patterns to follow
- The specific code changes needed

**`evaluator/prompt.md`**: Write evaluator instructions referencing `config/commands.json`. For runtime code fixes, include type-check, lint, test, and build. For YAML/markdown-only fixes, include only type-check and lint.

**`documentation/prompt.md`**: Write documentation instructions for recording a progress session and crafting a commit message.

#### Task Context File (`.md`)

Write a `tasks/{task-id}.md` file in the spec's tasks directory containing:
- Which review finding(s) it addresses (by ID and description)
- The review report's analysis of the issue
- Any human instructions for the approach
- Files to examine and patterns to follow

### Update Task Index

Edit `{{spec_path}}/tasks/index.yaml` to append each fix task:

```yaml
  - id: {task-id}
    title: "Fix: {description}"
    phase: {phase-number}
    folder: tasks/{task-id}/
    status: pending
    complexity: {estimated from assessment}
    dependencies: [{dependencies}]
    validations: [type-check, lint, test]
    requires_human_review: false
    failure_count: 0
    last_failure_reason:
    diagrams: []
    deviations: []
    lessons: []
```

Increment `meta.total_tasks` for each added task.

### Sub-Phase Creation

When the Step 3 assessment recommends a sub-phase (multiple interdependent tasks warranting their own review cycle), follow this procedure.

#### Choosing Fractional Phase Numbers

Sub-phases use fractional numbers relative to the current review phase:
- First sub-phase: `{current_phase}.5` (e.g., phase 2 review creates sub-phase 2.5)
- Second sub-phase from the same review: `{current_phase}.7`
- Third sub-phase (rare): `{current_phase}.9`

If the review is itself within a sub-phase (e.g., reviewing phase 2.5), increment the decimal: 2.5 creates 2.55, 2.57, 2.59.

#### Task ID Convention

Tasks in a sub-phase follow `{spec}-{fractional-phase}-{sequence}`:
- `sse-2.5-1`, `sse-2.5-2`, `sse-2.5-3` for three tasks in sub-phase 2.5
- The review task at the end: `sse-2.5-review`

#### Updating `meta.phases`

Add a new entry to the `meta.phases` array in `{{spec_path}}/tasks/index.yaml`:

```yaml
meta:
  phases:
    - phase: 1
      title: Data Layer
    - phase: 2
      title: Grid View Enhancement
    - phase: 2.5                        # <-- new sub-phase
      title: "Review Fix: {description of what this sub-phase addresses}"
```

Insert the sub-phase entry after the parent phase so the array remains in execution order.

#### Sub-Phase Task Dependencies

- Tasks within a sub-phase depend on each other in sequence: `{spec}-{phase}-2` depends on `{spec}-{phase}-1`.
- The sub-phase review task depends on all implementation tasks in the sub-phase.
- The first task in the sub-phase has no dependencies (it starts immediately after the parent review-fix step creates it).

#### Sub-Phase Review Task

Every sub-phase must end with a review task. Create the review task folder using the review pipeline:

```yaml
task_id: {spec}-{fractional-phase}-review
title: "Review: Sub-phase {fractional-phase}"
phase: {fractional-phase}

pipeline:
  - step: review
    prompt: review/prompt.md
    context: []
    dynamic:
      handoffs: all
      progress: path
    handoff: handoffs/review-result.md

  - step: human-decision
    prompt: review/human-decision.md
    dynamic:
      handoffs: from:review
    handoff: handoffs/human-decision-result.md

  - step: review-fix
    prompt: review-fix/prompt.md
    context: []
    dynamic:
      handoffs: from:review
    handoff: handoffs/review-fix-result.md

handoffs:
  index: handoffs/index.yaml
  directory: handoffs/
```

The review task's manifest uses `templates/base/review-pipeline.yaml` as its base.

### Apply Lesson Changes

Even when code fixes are deferred to tasks, lesson recommendation changes are still applied inline using the same process described in the Inline Execution Path. These are metadata edits that should not wait for a task cycle.

### Narrate

Report what tasks were created, their IDs and descriptions, and which phase they belong to.

---

## Worked Examples

### Example 1: Single Follow-Up Task from a High-Severity Finding

**Scenario**: Phase 2 review of spec `sse` identifies finding H1: "FieldRenderer switch statement has no default case, causing silent failures for unknown field types." The human says "fix all" and the assessment recommends task creation because the fix requires adding error boundary logic and new test coverage across 7 files.

**Task creation**:

1. Choose task ID: `sse-2-fix-1` (fix task appended to phase 2).

2. Select templates via composition diagram:
   - Generator: `generator/react-component.md` (fix modifies a React component)
   - Evaluator: `evaluator/prompt.md`
   - Documentation: `documentation/standard.md` (default)
   - Scout: skip (3 context files, all relevant)

3. Create folder `{{spec_path}}/tasks/sse-2-fix-1/`:

   ```
   sse-2-fix-1/
     index.yaml
     manifest.yaml
     generator/prompt.md    # Instructions to add default case + error boundary
     evaluator/prompt.md    # Run type-check, lint, test, build
     documentation/prompt.md # Record progress session
     handoffs/
   ```

4. Write `tasks/sse-2-fix-1.md` with the finding context.

5. Update `{{spec_path}}/tasks/index.yaml`:
   ```yaml
     - id: sse-2-fix-1
       title: "Fix: Add default case and error boundary to FieldRenderer"
       phase: 2
       folder: tasks/sse-2-fix-1/
       status: pending
       complexity: 1hr
       dependencies: []
       validations: [type-check, lint, test]
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []
   ```
   Increment `meta.total_tasks` by 1.

### Example 2: Sub-Phase from Related Findings

**Scenario**: Phase 3 review of spec `sse` identifies H1 ("state management leaks between sections"), M1 ("missing cleanup in useEffect"), and M2 ("section ordering not persisted on save"). These three findings are interdependent: the state leak (H1) must be fixed before the cleanup (M1) makes sense, and the persistence fix (M2) depends on the corrected state model. The human says "fix all" and the assessment recommends a sub-phase.

**Sub-phase creation**:

1. Choose sub-phase number: `3.5` (first sub-phase from phase 3 review).

2. Plan three implementation tasks + one review task:
   - `sse-3.5-1`: Fix state management isolation between sections (H1)
   - `sse-3.5-2`: Add useEffect cleanup for section lifecycle (M1, depends on 3.5-1)
   - `sse-3.5-3`: Persist section ordering on save (M2, depends on 3.5-2)
   - `sse-3.5-review`: Review sub-phase 3.5 (depends on all three)

3. Update `meta.phases` in `{{spec_path}}/tasks/index.yaml`:
   ```yaml
   meta:
     phases:
       - phase: 1
         title: Data Layer
       - phase: 2
         title: Grid View Enhancement
       - phase: 3
         title: List View and Toggle
       - phase: 3.5
         title: "Review Fix: State management and persistence corrections"
       - phase: 4
         title: Integration Testing and Polish
   ```

4. Create task folders for all four tasks, each with full directory structure, `index.yaml`, `manifest.yaml`, step prompt files, and empty `handoffs/` directory.

5. Append all four task entries to `tasks` array in `{{spec_path}}/tasks/index.yaml`:
   ```yaml
     - id: sse-3.5-1
       title: "Fix: State management isolation between sections"
       phase: 3.5
       folder: tasks/sse-3.5-1/
       status: pending
       complexity: 2hr
       dependencies: []
       validations: [type-check, lint, test]
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []

     - id: sse-3.5-2
       title: "Fix: Add useEffect cleanup for section lifecycle"
       phase: 3.5
       folder: tasks/sse-3.5-2/
       status: pending
       complexity: 1hr
       dependencies: [sse-3.5-1]
       validations: [type-check, lint, test]
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []

     - id: sse-3.5-3
       title: "Fix: Persist section ordering on save"
       phase: 3.5
       folder: tasks/sse-3.5-3/
       status: pending
       complexity: 1hr
       dependencies: [sse-3.5-2]
       validations: [type-check, lint, test]
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []

     - id: sse-3.5-review
       title: "Review: Sub-phase 3.5"
       phase: 3.5
       folder: tasks/sse-3.5-review/
       status: pending
       complexity: 1hr
       dependencies: [sse-3.5-1, sse-3.5-2, sse-3.5-3]
       validations: []
       requires_human_review: true
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []
   ```
   Increment `meta.total_tasks` by 4.

## Output Format

### Inline Execution Output

The handoff artifact is the set of code changes plus a progress session file at `{{spec_path}}/progress/session-{NNN}.md`:

```markdown
# Review Fix: Phase {{phase_number}}

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made]

## Process Improvements Applied
- [list of prompt/template changes made based on process observations]

## Validation
[type-check, lint, test results]
```

### Task Creation Output

The handoff artifact is the set of new task files and the updated task index. Report:
- Number of tasks created
- Task IDs and titles
- Phase assignment
- Whether sub-phases were created
- Lesson changes applied (these happen inline even in this path)
- Process improvements applied (if any were done inline)

Report your context window usage statistics at the end of your work using the `context_stats` format:

```yaml
context_stats:
  tokens_used: <approximate number>
```
