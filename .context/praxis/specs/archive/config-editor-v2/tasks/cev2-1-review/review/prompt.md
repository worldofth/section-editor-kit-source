# Phase Review: config-editor-v2 — Phase 1: Field-Type YAML Authoring

Instructions for conducting a single-phase code review. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 1 of the config-editor-v2 spec. This phase created ~28 field-type YAML definition files in `site/web/app/plugins/wp-component-editor/configs/field-types/`, added an npm lint script, and updated commands.json. Analyze every file for correctness, completeness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase `1` of spec `config-editor-v2`. The spec directory is at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml`. Identify all tasks belonging to phase 1 — note their IDs (cev2-1-1 through cev2-1-4), statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.claude/specs/config-editor-v2/progress/index.yaml`. Filter sessions for phase 1 task IDs. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each task, read `.claude/specs/config-editor-v2/tasks/{task-id}/handoffs/task-creation-result.md`. These explain the prompt design reasoning.

4. **Previous review check**: Glob `.claude/specs/config-editor-v2/reviews/phase-1-review.md` and `phase-1-re-review.md`. If a previous review exists, this is a re-review.

5. **Git history**: Run `git log --oneline` to find commits for Phase 1. Identify start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.

7. **Lessons**: Read `.claude/lessons/index.yaml` for summaries. Read detail files for any lessons prescribed to phase 1 tasks (none were prescribed).

8. **Config**: Read `.claude/config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions — Adapted for YAML-Only Phase

This phase produced YAML files and a trivial npm script — no application code, no React components, no PHP. Adapt the standard review dimensions accordingly:

- **Security**: Not applicable — YAML config files have no security surface.
- **Type safety**: Not directly applicable, but verify that YAML field types match what the TypeScript interfaces expect (e.g., number fields for numeric options, switch for boolean options, repeater for array options).
- **Logic correctness**: Verify structural correctness — do the YAML structures correctly model the TypeScript interfaces? Are intermediate representations (flattened defaultCenter, repeater-of-strings for link types) correctly applied?
- **Pattern consistency**: Is the common fields block identical across all ~28 files? Are handle naming conventions (direct handles for type-specific options) consistently applied? Do all files follow the SectionConfig shape?
- **Completeness**: Does every TypeScript option interface field have a corresponding YAML field? Walk each interface and check.
- **Test coverage**: Not applicable — YAML files have no test coverage. The lint-config validation is the only automated check.

### Phase-Specific Review Focus

This phase has four unique concerns to verify:

1. **Common block consistency**: Read `text.yaml` as the canonical reference. Then read every other field-type YAML and verify the common block (label, handle, description, showWhenField, showWhenValue, validation repeater, adornment tabs, triggersPreviewRefresh) is identical. Flag any drift.

2. **Handle naming convention**: Every type-specific option must use direct handles (`min`, `display`, `format`, `swatchesOnly`), not namespace-prefixed handles (`numberMin`, `selectDisplay`, `calendarFormat`, `colorSwatchesOnly`). Exception: common block fields retain their handles from the meta section.yaml (e.g., `adornmentPreIcon`, `minLengthValue`).

3. **TypeScript interface coverage**: For each field type, read the corresponding interface from `src/types/index.ts` and verify every property has a YAML field. Pay special attention to:
   - `IconFieldOptions.svgPath` is required — does icon.yaml have required validation on it?
   - `PostObjectFieldOptions.post_type` keeps its underscore — does post-object.yaml use `post_type` not `postType`?
   - `MapFieldOptions.defaultCenter` is `{lat, lng}` — is it modelled as two separate fields?
   - `LinkFieldOptions.types` is `string[]` — is it modelled as a repeater with a single value field?

4. **Tabs/repeater placeholder fields**: tabs.yaml and repeater.yaml should have a `fields` repeater as a placeholder for Phase 4's recursive picker. Verify it exists with label/handle/type/description sub-fields.

### Task Design Assessment

For each task that has a `task-creation-result.md` handoff, compare intentions against outcomes as described in the standard phase review template.

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory. Aggregate friction patterns.

### Template Evolution Analysis

Read manifests, compare plan vs execution, check for template-quality signals, analyze patterns, and generate recommendations as described in the standard phase review template.

### Severity Categories

- **Critical** (`C{n}`): Data loss risks, structures that would cause the transformer (Phase 5) to silently produce wrong output.
- **High** (`H{n}`): Missing TypeScript interface coverage, incorrect handle naming, common block inconsistency.
- **Medium** (`M{n}`): Minor structural differences, missing descriptions, suboptimal modelling choices.
- **Low** (`L{n}`): Style preferences, icon choices, description wording.

### Running Validation

Run the `lint-config-field-types` command from `config/commands.json`. Also run `npm run lint:config` (the existing theme-directory lint) to verify no regressions. Record results.

Do NOT run type-check, lint, test, or build — this phase did not modify TypeScript or PHP source files. Running them would only check pre-existing state.

### Recommendation Decision

After analysis, recommend one of:
- **APPROVE**: YAML files are correct and complete. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before proceeding to Phase 2.
- **BLOCK**: Critical structural issues that would cascade into Phase 5 transformer failures.

## Output Format

Save the report to `.claude/specs/config-editor-v2/reviews/phase-1-review.md`. If this is a re-review, save to `phase-1-re-review.md` instead.

Use the standard review report format with three sections: Code Findings, Lesson Recommendations, and Template Catalogue Recommendations, followed by the recommendation decision.
