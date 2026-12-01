# Phase Review: Content-Type Edit Experience (Phase 6)

Instructions for conducting the Phase 6 code review. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 6 of spec `config-editor-v2`. This phase replaced the content-type meta-config editor with a multi-select section picker using ComponentSelectorModal in multi-select mode, plus a removable card list with drag-and-drop reordering. Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase `6` of spec `config-editor-v2`. The spec directory is at `{{spec_path}}`.

### Phase 6 Focus Areas

In addition to the standard review dimensions, pay specific attention to:

1. **Content-type save round-trip fidelity**: The Phase 5 review flagged that the content-type transformer path had minimal test coverage (1 test, simple text only). Verify that cev2-6-1 addressed this gap with comprehensive round-trip tests covering multiple sections, preview/debounce settings, and edge cases. Run the round-trip: load a content-type YAML, transform to editor format, transform back, and verify the output matches.

2. **Multi-select modal integration**: Verify the content-type editor correctly uses `ComponentSelectorModal` in multi-select mode with proper `initialSelection` sync on reopen. Toggling a section in the modal and removing it from the card list must stay in sync.

3. **Section ordering preservation**: Section order matters in the YAML output. Verify that reordering via drag-and-drop in the card list (cev2-6-2) correctly propagates through save to produce a correctly ordered `sections` array in the YAML.

4. **ConfigTransformer content-type path**: The transformer was updated for the new data shape (flat section handles instead of nested form structure). Verify the editorToConfig and configToEditor methods handle content-type data correctly without breaking the section transformer path.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Identify all tasks belonging to phase 6 — note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any task in the phase. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each task in the phase, read `{{spec_path}}/tasks/{task-id}/handoffs/task-creation-result.md` if it exists.

4. **Previous review check**: Glob `{{spec_path}}/reviews/phase-6-review.md` and `{{spec_path}}/reviews/phase-6-re-review.md`. If a previous review report exists, this is a re-review.

5. **Git history**: Run `git log --oneline` to find commits for Phase 6. Identify the phase's start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.

7. **Lessons**: Read `lessons/index.yaml` for lesson summaries. Read all `lessons/*.md` detail files for full patterns to validate against.

8. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure
- **Type safety**: Violations or potential runtime errors from type mismatches
- **Logic correctness**: Logic errors, edge cases not handled, off-by-one errors, race conditions
- **Pattern consistency**: Adherence to patterns established in the existing codebase
- **Performance**: Inefficiencies, unnecessary re-renders, O(n^2) where O(n) would work
- **Test coverage**: Missing tests for new functionality, untested edge cases, brittle test patterns

### Phase 6 Specific Review Dimensions

Beyond the general dimensions, review these Phase 6 concerns:

- **Cross-boundary data consistency**: Does the PHP AdminPages pass section configs in a shape that the React editor can consume directly? Are there any implicit assumptions about data structure that could break?
- **Content-type transformer correctness**: Does the updated `editorToConfig` / `configToEditor` for content-type produce output matching the `main.yaml` format exactly? Verify field types are correct (booleans stay booleans, integers stay integers, section handles are strings).
- **Card list / modal sync**: When a section is removed from the card list, does reopening the modal show the correct selection state? When sections are toggled in the modal, does the card list update correctly?
- **dnd-kit integration**: Does the drag-and-drop in `SectionCardList` follow the same patterns as `ComponentList`? Are there edge cases with empty lists or single-item lists?

### Task Design Assessment

For each task that has a `task-creation-result.md` handoff, compare the task author's stated intentions against the actual execution outcomes.

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory within this phase. Aggregate friction points and effective patterns.

### Template Evolution Analysis

For each task in the phase, read `manifest.yaml` and compare plan vs execution. Identify template improvement opportunities.

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes. Must be resolved.
- **High** (`H{n}`): Type safety violations, missing error handling, logic errors. Should be fixed.
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases, suboptimal approaches. Worth addressing.
- **Low** (`L{n}`): Style preferences, minor optimizations. Nice to have.

### Re-Review Verification

When a previous review report exists, verify each previous finding as RESOLVED, PARTIALLY_RESOLVED, UNRESOLVED, or REGRESSED.

### Lesson Alignment Verification

For each task with a non-empty `lessons` field, perform three-step verification: what was prescribed, what was self-reported, what the code shows.

### Running Validation

Run the validation commands from `config/commands.json` and record results: type-check, lint, tests, build, php-test.

### Recommendation Decision

Recommend one of: APPROVE, REQUEST_CHANGES, BLOCK.

## Output Format

Save the report to `{{spec_path}}/reviews/phase-6-review.md` (or `phase-6-re-review.md` for re-reviews).

Follow the standard review report format with three equally prominent sections:

1. **Section 1: Code Findings** — issues categorized by severity (C/H/M/L), process observations
2. **Section 2: Lesson Recommendations** — prescribed vs applied analysis, suggested actions
3. **Section 3: Template Catalogue Recommendations** — task design assessment, manifest summary, pattern observations, specific recommendations

End with a recommendation: APPROVE, REQUEST_CHANGES, or BLOCK.
