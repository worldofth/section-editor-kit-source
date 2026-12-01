# Phase Review: Config Editor v2 — Phase 4: Section Config Edit Experience

Instructions for conducting the Phase 4 code review. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 4 of the config-editor-v2 spec. Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase `4` of spec `config-editor-v2`. The spec directory is at the path provided by the orchestrator.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Identify all tasks belonging to phase 4 — these are `cev2-4-1` and `cev2-4-2`. Note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Filter for entries whose `task_id` matches `cev2-4-1` or `cev2-4-2`. Read every matching session `.md` file.

3. **Task-creation handoffs**: Read `{{spec_path}}/tasks/cev2-4-1/handoffs/task-creation-result.md` and `{{spec_path}}/tasks/cev2-4-2/handoffs/task-creation-result.md` if they exist.

4. **Previous review check**: Glob `{{spec_path}}/reviews/phase-4-review.md` and `{{spec_path}}/reviews/phase-4-re-review.md`. If a previous review exists, this is a re-review.

5. **Git history**: Run `git log --oneline` to find Phase 4 commits. Identify start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes. For re-reviews, scope to remediation commits.

7. **Lessons**: Read `lessons/index.yaml` for summaries. Read detail files for lessons prescribed in Phase 4 tasks: `acceptance-criteria` (cev2-4-1, cev2-4-review).

8. **Config**: Read `config/commands.json` for validation commands.

## Phase 4 Focus Areas

This phase is an **architectural validation checkpoint** as specified in the spec's review triggers. The review should focus on:

### Does the field-type-as-section approach work?

The core architectural bet of this spec is that field-type YAML configs can be treated as SectionConfigs and rendered through the same ComponentList → ComponentCard → FieldRenderer pipeline the content editor uses. Phase 4 validates this bet. Assess:

- Do field-type configs flow correctly from AdminPages PHP through to React rendering?
- Does the existing component pipeline handle field-type forms without modification (or with minimal, targeted modifications)?
- Are there signs that the approach is straining — excessive workarounds, brittle assumptions, or components that don't fit naturally?

### Recursive nesting correctness

Tabs and repeater field types support recursive nesting. Assess:

- Does the recursion follow the established ChildrenField → ComponentList → ComponentCard → FieldRenderer → ChildrenField pattern?
- Does each nesting level have independent DnD context?
- Are the field-type YAML modifications (tabs.yaml, repeater.yaml) correct?
- Can the nesting go at least 2 levels deep without issues?

### Data flow integrity

- Is the data flow from PHP (field-type YAMLs → AdminPages → JSON) to React (ConfigProvider → ComponentList → FieldRenderer) clean and traceable?
- Are there any data shape assumptions that will break when the ConfigTransformer is updated in Phase 5?

### IMPORTANT: Deliberate round-trip gap

**The missing save/load round-trip is NOT a finding.** Phase 4 explicitly does not update the ConfigTransformer. The UI renders and edits correctly, but saving to YAML and reloading will not produce correct results until Phase 5. This is documented in the spec, the project plan, and both task prompts. Do not raise this as a finding at any severity level. If the round-trip gap causes other issues (e.g., the editor crashes on save), those specific issues ARE findings — but "saving doesn't produce correct YAML" by itself is not.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorization, input sanitization
- **Type safety**: Violations or potential runtime errors from type mismatches
- **Logic correctness**: Logic errors, edge cases not handled, race conditions
- **Pattern consistency**: Adherence to patterns in the existing codebase
- **Performance**: Unnecessary re-renders, O(n^2) where O(n) would work
- **Test coverage**: Missing tests for new functionality, brittle test patterns

### Task Design Assessment

For each task with a `task-creation-result.md`, compare intent against execution:

1. **Prompt effectiveness**: Did the generator produce what was intended?
2. **Prompt issues**: Were struggles traceable to prompt problems?
3. **Template catalogue usage**: Did template selection match task shape?
4. **Validations accuracy**: Were evaluator validations correct and complete?

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory. Aggregate:

1. **Common friction points**: Issues multiple agents reported
2. **Effective patterns**: What consistently went well
3. **Prompt improvement recommendations**: Specific changes based on reflections

### Template Evolution Analysis

Follow the standard template evolution analysis (manifests, plan-vs-execution comparison, template-quality signals, pattern analysis, recommendations).

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss, crashes, auth bypass
- **High** (`H{n}`): Type safety violations, missing error handling, logic errors
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases, suboptimal approaches
- **Low** (`L{n}`): Style preferences, minor optimizations

### Lesson Alignment Verification

For `cev2-4-1` (prescribed: `acceptance-criteria`): verify the lesson was genuinely applied. Did the evaluator browser-test that field types actually appear in the modal and render their forms? Did the generator implement acceptance criteria beyond just "tests pass"?

### Running Validation

Run validation commands from `config/commands.json`:
- Type-check
- Lint
- Tests
- Build

## Output Format

Save the report to `{{spec_path}}/reviews/phase-4-review.md` (or `phase-4-re-review.md` for re-reviews).

Use the standard review report format with three equally prominent sections:

1. **Section 1: Code Findings** — findings by severity, process observations
2. **Section 2: Lesson Recommendations** — prescribed-vs-applied analysis, suggested actions
3. **Section 3: Template Catalogue Recommendations** — task design assessment, manifest summary, pattern observations, specific recommendations

Final recommendation: APPROVE | REQUEST_CHANGES | BLOCK
