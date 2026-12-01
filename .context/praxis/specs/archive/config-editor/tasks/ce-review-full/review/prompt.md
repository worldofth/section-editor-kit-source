# Full-Spec Review: Config Editor

Instructions for conducting a cross-phase holistic review of the entire config-editor spec. Produces a review report as the handoff artifact.

## Your Task

Review the entire config-editor spec holistically — not just individual phase changes, but how all phases fit together as a coherent whole. Analyze end-to-end data flow, cross-phase consistency, architectural coherence, accumulated technical debt, and spec fidelity. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing the complete spec `config-editor`. The spec directory is at the path provided by the orchestrator.

### Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `{spec_path}/spec.md` and `{spec_path}/project-plan.md`.

2. **Task index**: Read `{spec_path}/tasks/index.yaml`. Get all task definitions, statuses, dependencies, lessons, and phase groupings.

3. **Task-creation handoffs**: For each task across all phases, read `{spec_path}/tasks/{task-id}/handoffs/task-creation-result.md` if it exists.

4. **All progress sessions**: Read `{spec_path}/progress/index.yaml`. Read ALL session `.md` files to understand the full implementation arc.

5. **Previous phase reviews**: Glob `{spec_path}/reviews/phase-*-review.md` and `{spec_path}/reviews/phase-*-re-review.md`. Read all existing phase review reports.

6. **All changed files**: Use `git log --oneline` to identify the full range of commits, then `git diff [first-spec-commit]~1..HEAD --name-only` to get all changed files.

7. **Lessons**: Read `.claude/lessons/index.yaml` for summaries, then read all `lessons/*.md` detail files.

8. **Config**: Read `.claude/config/commands.json` for validation commands.

### Config Editor-Specific Review Focus

This spec builds a meta-editor — the WCE field system editing its own configuration. The five implementation phases are:

1. **Phase 1**: PHP admin infrastructure — `ConfigFileManager` (scoped file I/O), `AdminPages` (menu, data tables), `ConfigFormHandler` (form submission)
2. **Phase 2**: Mount integration — React editor mounts on config editor admin pages via same DOM contract
3. **Phase 3**: Section meta-config — the large YAML artifact describing how to edit section configs, with showWhen cascading for 32+ field types
4. **Phase 4**: Content-type meta-config — simpler meta-config with transfer-list for section handles, PHP option injection
5. **Phase 5**: JSON↔YAML transformation — bidirectional mapping between editor JSON and YAML config format, round-trip tests

Key cross-phase concerns to evaluate:

- **End-to-end data flow**: YAML file → `ConfigFileManager::readFile()` → `configToEditor()` transformation → JSON in script tag → React editor renders with meta-config → user edits → hidden input JSON → form POST → `ConfigFormHandler` → `editorToConfig()` transformation → `ConfigFileManager::writeFile()` → YAML file. Every link must work.
- **Meta-config ↔ transformation alignment**: The section meta-config (Phase 3) defines the editor's field handles. The transformation (Phase 5) maps between those handles and the YAML config structure. If the meta-config organizes fields differently than the transformation expects, the round-trip breaks.
- **DOM contract consistency**: Phase 2 replicates the MetaBox DOM contract for config editor pages. The React app must mount identically in both contexts.
- **Security consistency**: `edit_themes` capability checks and nonce verification must be applied consistently across `AdminPages`, `ConfigFormHandler`, and all action links.
- **File discovery consistency**: `ConfigFileManager` must discover files using the same glob patterns as `ConfigLoader`, so the data tables show the same configs the content editor finds.
- **Assumption validation**: The spec listed 5 assumptions (A1-A5). Check whether each was validated or falsified during implementation, and whether any falsified assumptions led to deviations that weren't properly recorded.

## Analysis Dimensions

Follow the full-spec-review template for all analysis dimensions:

1. End-to-end data flow
2. Cross-phase consistency
3. Completeness (spec/plan vs what was built)
4. Component boundary analysis
5. Previous review integration
6. Spec fidelity
7. Process observations
8. Task design assessment (per-task and cross-phase)
9. Template evolution analysis

Plus standard dimensions: security, type safety, logic correctness, pattern consistency, performance, test coverage.

## Running Validation

Run all validation commands from `.claude/config/commands.json`:
- `make test` (PHP tests)
- `npm run type-check`
- `npm run lint`
- `npm run build`

Record all results in the report.

## Output Format

Save the report to `{spec_path}/reviews/full-spec-review.md`.

Follow the full report structure from the full-spec-review template: Executive Summary, Changes Overview, What's Good, Section 1 (Code Findings with all subsections), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations), and final Recommendation.
