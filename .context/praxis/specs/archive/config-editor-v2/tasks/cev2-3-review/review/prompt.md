# Phase Review: config-editor-v2 — Phase 3: Multi-Select Modal Variant

Instructions for conducting the Phase 3 code review. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 3 of the config-editor-v2 spec. Phase 3 is a single-task phase (cev2-3-1: add multi-select toggle mode to ComponentSelectorModal). Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase `3` of spec `config-editor-v2`. The spec directory is at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml`. Identify all tasks belonging to phase 3 — note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.claude/specs/config-editor-v2/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any task in the phase. Read every matching session `.md` file.

3. **Task-creation handoffs**: Read `.claude/specs/config-editor-v2/tasks/cev2-3-1/handoffs/task-creation-result.md`. This contains the reasoning behind prompt design — intended approach, template selections, and expected generator behaviour.

4. **Previous review check**: Glob `.claude/specs/config-editor-v2/reviews/phase-3-review.md` and `phase-3-re-review.md`. If a previous report exists, this is a re-review.

5. **Git history**: Run `git log --oneline` to find commits for Phase 3. Identify the phase's start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.
   - Re-review scoping: if a previous report exists, scope the diff to remediation commits only.

7. **Lessons**: Read `lessons/index.yaml` for summaries. Read `lessons/mock-referential-stability.md` (prescribed for cev2-3-1).

8. **Config**: Read `config/commands.json` for validation commands.

## Phase-Specific Focus Areas

Phase 3 adds multi-select toggle mode to an existing, well-tested component. The key risks are:

**Backwards compatibility**: The single-select mode is used by the content editor and will be used for field-type picking in Phase 4. Any regression in single-select behaviour is a high-severity finding. Verify that the existing `onSelect` callback path is unchanged when `mode` is absent or `'single-select'`.

**Prop interface design**: The `mode` prop creates a discriminated union pattern. Verify that `onDone` is only meaningful in multi-select mode and that TypeScript enforces this correctly (or at minimum that the runtime handles it gracefully). Check that `initialSelection` is only consumed in multi-select mode.

**State management**: The `selectedHandles` Set state must be correctly initialised from `initialSelection`, toggle correctly on click, and reset on Done/close. The filter-reset gotcha is the highest-probability implementation error — verify that search/category do NOT reset on toggle in multi-select mode but DO reset in single-select mode.

**Test coverage**: Both modes must be tested. The mock-referential-stability lesson must be applied — check that any new mocks use module-level constants, not inline object literals.

**Done button layout**: The button must appear only in multi-select mode, below the scrollable area, showing the correct count. Verify it does not break the dialog's existing layout.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: Input handling, event handler safety
- **Type safety**: Prop interface correctness, discriminated union handling, potential runtime errors from type mismatches
- **Logic correctness**: Toggle state, filter reset behaviour, initialSelection handling, edge cases (empty selection, all selected, reopen)
- **Pattern consistency**: Adherence to existing component patterns in the codebase (imports, styling, prop naming, test structure)
- **Performance**: Unnecessary re-renders from Set recreation, useMemo/useCallback patterns
- **Test coverage**: Both modes tested, toggle mechanics, Done callback, initialSelection, filter-reset-on-toggle

### Task Design Assessment

For cev2-3-1's `task-creation-result.md`, compare the task author's stated intentions against actual execution:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous or conflicting instructions?
3. **Template catalogue usage**: Was `react-component.md` the right choice? Were adaptations appropriate?
4. **Validations accuracy**: Were the evaluator validations correct and complete?

### Process Observations

Read all `process-reflection-*.md` files from `tasks/cev2-3-1/handoffs/`. Note friction points and effective patterns.

### Template Evolution Analysis

Read `tasks/cev2-3-1/manifest.yaml`. Compare plan vs execution. Check for template-quality signals.

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss, crashes. Must be resolved.
- **High** (`H{n}`): Type safety violations, logic errors, potential bugs. Should be fixed.
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases, suboptimal approaches. Worth addressing.
- **Low** (`L{n}`): Style preferences, minor optimizations. Nice to have.

### Lesson Alignment Verification

For cev2-3-1 with prescribed lesson `mock-referential-stability`:

1. What was prescribed: mock hook return values must use module-level constants
2. What was self-reported: check the progress session's lessons_applied narrative
3. What the code evidence shows: check the actual test mocks in the diff

Flag discrepancies where the lesson was claimed as applied but the code contradicts it.

### Running Validation

Run validation commands from `config/commands.json`:
- Type-check
- Lint
- Tests
- Build

### Recommendation Decision

After analysis, recommend one of:
- **APPROVE**: Changes are sound
- **REQUEST_CHANGES**: Issues need fixing
- **BLOCK**: Critical issues must be resolved immediately

## Output Format

Save the report to `.claude/specs/config-editor-v2/reviews/phase-3-review.md` (or `phase-3-re-review.md` if this is a re-review).

Follow the report structure defined in `templates/review/phase-review.md`: Summary, Re-Review Status (if applicable), Changes Overview, Validation Results, What's Good, Section 1 Code Findings, Section 2 Lesson Recommendations, Section 3 Template Catalogue Recommendations, and final Recommendation.
