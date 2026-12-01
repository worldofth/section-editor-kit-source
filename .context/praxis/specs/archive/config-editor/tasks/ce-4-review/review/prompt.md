# Phase Review: Config Editor — Phase 4 (Content-type meta-config)

Instructions for conducting the Phase 4 code review. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 4 of the config-editor spec. Phase 4 contains a single implementation task (ce-4-1) that authors the content-type meta-config YAML and wires PHP glue for dynamic section population in the transfer-list field. Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase 4 of spec `config-editor`. The spec directory is at `.claude/specs/config-editor`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/config-editor/tasks/index.yaml`. Identify all tasks belonging to phase 4 — note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.claude/specs/config-editor/progress/index.yaml`. Filter for entries whose `task_id` matches phase 4 tasks. Read every matching session `.md` file.

3. **Task-creation handoffs**: Read `.claude/specs/config-editor/tasks/ce-4-1/handoffs/task-creation-result.md` to understand prompt design intent.

4. **Previous review check**: Glob `.claude/specs/config-editor/reviews/phase-4-review.md` and `phase-4-re-review.md`. If a previous report exists, this is a re-review.

5. **Git history**: Run `git log --oneline` to find commits for Phase 4. Identify phase start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.

7. **Lessons**: Read `lessons/index.yaml` for summaries. Read detail files for lessons prescribed to phase 4 tasks. Note: ce-4-1 has no prescribed lessons.

8. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: Input sanitization on section handle injection, capability checks on content-type pages
- **Type safety**: PHP array manipulation correctness, JSON encoding of populated options
- **Logic correctness**: Config type detection routing (section vs content-type), option injection targeting the correct field in the meta-config tree, showWhen value matching (string "true" not boolean)
- **Pattern consistency**: Meta-config follows conventions established by the section meta-config (handle naming, showWhen structure, field ordering), PHP follows patterns from Phase 1-3
- **Test coverage**: Option injection test coverage, edge cases (empty sections list, malformed meta-config)

### Phase 4-Specific Review Criteria

In addition to the standard analysis dimensions, verify these Phase 4-specific concerns:

1. **Content-type meta-config completeness**: The meta-config must describe both flat content-type configs (like `post.yaml` — a single sections field) and tabbed content-type configs (like `main.yaml` — tabs wrapping sections and settings fields). Cross-reference against the real configs in `site/web/app/themes/sage/config/post-types/`.

2. **Transfer-list option population**: PHP must inject discovered section handles into the meta-config's transfer-list field before passing it to the React editor. Verify the injection logic finds the correct field in the parsed meta-config array and populates `options.options` with `{label, value}` entries.

3. **Config type routing**: `AdminPages::renderEditPage()` must correctly detect whether it's rendering a section or content-type edit page and load the appropriate meta-config. Verify the detection mechanism is robust (not fragile string matching on URLs).

4. **showWhen correctness**: The `previewDebounce` field must use `showWhen: { field: preview, value: "true" }` with the string value. Switch fields store their values as strings in the editor state.

5. **Consistency with section meta-config**: Handle naming, YAML structure, showWhen patterns, and field ordering should follow the conventions established in `configs/meta/section.yaml`.

### Task Design Assessment

For ce-4-1's `task-creation-result.md`, compare the task author's intent against execution:

1. **Prompt effectiveness**: Did the generator produce what was intended?
2. **Prompt issues**: Were any struggles traceable to ambiguous instructions?
3. **Template catalogue usage**: Was the adapted `generator/general.md` appropriate?
4. **Validations accuracy**: Were `[php-test, browser]` the right checks?

### Process Observations

Read all `process-reflection-*.md` files from ce-4-1's `handoffs/` directory. Aggregate friction patterns and effective patterns.

### Template Evolution Analysis

Read `ce-4-1/manifest.yaml`. Compare plan (task folder index.yaml) against execution (handoff artifacts). Look for customisation candidates, context removal candidates, and handoff format issues.

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes
- **High** (`H{n}`): Type safety violations, logic errors, missing error handling
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases
- **Low** (`L{n}`): Style, minor optimizations

### Lesson Alignment Verification

ce-4-1 has no prescribed lessons. Check whether any non-prescribed lessons were clearly violated in the changes. Note any observations.

### Running Validation

Run validation commands from `config/commands.json` and record results: type-check, lint, tests, build.

### Recommendation Decision

After analysis, recommend APPROVE, REQUEST_CHANGES, or BLOCK.

## Output Format

Save the report to `.claude/specs/config-editor/reviews/phase-4-review.md`. Use the standard review report format from the phase-review template.
