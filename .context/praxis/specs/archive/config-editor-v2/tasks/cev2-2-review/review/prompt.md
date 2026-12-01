# Phase Review: Phase 2 — PHP Field-Type Discovery and Loading

Instructions for conducting a single-phase code review of Phase 2. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 2 of the config-editor-v2 spec. Phase 2 is a single-task phase (cev2-2-1) that adds PHP infrastructure to discover and load field-type YAML files from the plugin's bundled `configs/field-types/` directory and updates AdminPages to pass these configs to the React editor. Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase 2 of spec `config-editor-v2`. The spec directory is at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml`. Identify all tasks belonging to phase 2 — note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.claude/specs/config-editor-v2/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any task in the phase. Read every matching session `.md` file to get the full narrative.

3. **Task-creation handoffs**: Read `.claude/specs/config-editor-v2/tasks/cev2-2-1/handoffs/task-creation-result.md`. This contains the reasoning behind why the prompts were crafted the way they were.

4. **Previous review check**: Glob `.claude/specs/config-editor-v2/reviews/phase-2-review.md` and `phase-2-re-review.md`. If a previous review report exists, this is a re-review.

5. **Git history**: Run `git log --oneline` to find commits for the completed phase. Identify the phase's start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.

7. **Lessons**: Read `.claude/lessons/index.yaml` for lesson summaries. Read detail files for any lessons relevant to this phase.

8. **Config**: Read `.claude/config/commands.json` for validation commands.

## Phase-Specific Focus Areas

This is a PHP-only phase modifying `AdminPages.php` and its test file. Focus the review on:

**Field-type loader correctness**: The loader must read from the plugin directory (`configs/field-types/`), not the theme directory. Verify the path derivation is correct (`dirname(__DIR__)` or `plugin_dir_path()`, not `get_template_directory()`). The loader must return full parsed YAML arrays (not summaries like `listSections()` returns).

**PageTypeConfig data contract**: The section branch of `renderEditorPage()` must wrap field-type configs in a structure the React editor (ConfigContext) can parse. Verify the wrapper has a `fields` array containing a `sections`-type field whose `sections` array holds the field-type configs.

**Content-type branch isolation**: The content-type branch must remain unchanged. The `injectSectionOptions()` flow, the initial values loading via `configToEditor()`, and the content-type meta-config loading should be unmodified.

**PHP/WordPress security patterns**: Apply the standard PHP review dimensions — output escaping (`esc_html`, `esc_attr`, `esc_url`), JSON encoding flags (`JSON_HEX_TAG | JSON_HEX_AMP`), namespace conventions, error handling for file I/O. The field-type loader reads from the plugin directory (not user input), so path traversal is not a concern here — but verify the loader does not expose unparsed file content in error paths.

**Test coverage**: Verify tests cover the success path (field-types discovered correctly), failure paths (missing/empty directory), and the renderEditorPage output structure. Tests should use the existing patterns (TestableAdminPages, mocked ConfigFileManager, ob_start/ob_get_clean).

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: Output escaping, JSON encoding safety, no raw file content exposure
- **Logic correctness**: Loader handles edge cases (empty dir, bad YAML, missing dir), wrapper structure matches React expectations
- **Pattern consistency**: Follows ConfigFileManager::listSections() pattern for YAML discovery, follows existing AdminPages test patterns
- **Test coverage**: Missing tests for new functionality, untested edge cases

### Task Design Assessment

Compare the task-creation-result handoff against actual execution. Did the generator produce what was intended? Were there prompt issues?

### Process Observations

Read all `process-reflection-*.md` files from `cev2-2-1/handoffs/`. Since this is a single-task phase, patterns are limited, but note any tool friction or prompt misinterpretations.

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes
- **High** (`H{n}`): Type safety violations, missing error handling, logic errors
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases, suboptimal approaches
- **Low** (`L{n}`): Style preferences, minor optimizations

### Running Validation

Run the validation commands from `.claude/config/commands.json`:
- `make test` (PHP tests)
- `npm run type-check` (regression check — no TS files should have been modified)
- `npm run lint` (regression check)
- `npm run build` (regression check)

### Recommendation Decision

After analysis, recommend APPROVE, REQUEST_CHANGES, or BLOCK.

## Output Format

Save the report to `.claude/specs/config-editor-v2/reviews/phase-2-review.md`. If this is a re-review, save to `phase-2-re-review.md` instead.

Follow the report structure defined in `.claude/templates/review/phase-review.md` — three equally prominent sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) followed by the final decision.
