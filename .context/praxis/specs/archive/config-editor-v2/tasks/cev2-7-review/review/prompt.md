# Phase Review: Phase 7 — .wce.yml Onboarding

Instructions for conducting a single-phase code review of Phase 7 of the config-editor-v2 spec.

## Your Task

Review all changes made during Phase 7. This is a single-task phase (`cev2-7-1`: Interactive .wce.yml creation form). Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase `7` of spec `config-editor-v2`. The spec directory is at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml`. Identify all tasks belonging to phase 7 — note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.claude/specs/config-editor-v2/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches `cev2-7-1`. Read every matching session `.md` file.

3. **Task-creation handoffs**: Read `.claude/specs/config-editor-v2/tasks/cev2-7-1/handoffs/task-creation-result.md` for the reasoning behind prompt construction.

4. **Previous review check**: Glob `.claude/specs/config-editor-v2/reviews/phase-7-review.md` and `phase-7-re-review.md`. If a previous report exists, this is a re-review.

5. **Git history**: Run `git log --oneline` to find commits for Phase 7. Identify the phase's start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes. For re-reviews, scope to remediation commits only.

7. **Lessons**: Read `lessons/index.yaml` for summaries, then detail files for relevant lessons.

8. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure
- **Type safety**: PHP type hints, return type declarations, null safety
- **Logic correctness**: Logic errors, edge cases not handled, path validation completeness
- **Pattern consistency**: Adherence to patterns in existing AdminPages, ConfigFormHandler, ConfigFileManager
- **Performance**: No concerns expected for this task scope
- **Test coverage**: Missing tests for new functionality, untested edge cases, brittle test patterns

### Phase 7 Focus Areas

This phase is PHP-only and touches file system operations. Prioritise these dimensions:

**PHP Security (highest priority)**:
- Nonce verification uses a unique action string, not shared with `wce_config_nonce`
- Capability check uses `manage_options`, NOT `edit_themes`
- All `$_POST` reads use `wp_unslash()` + `sanitize_text_field()`
- Path inputs validated for traversal attacks (`..` segments, absolute paths)
- Output escaping at every echo boundary (`esc_html()`, `esc_attr()`, `esc_url()`)
- Redirect uses `wp_safe_redirect()` + `exit`, not `wp_redirect()`

**File I/O Safety**:
- `.wce.yml` written via `Yaml::dump()`, not manual string concatenation
- `file_put_contents()` return value checked for failure
- `mkdir()` called with `0755` permissions and `true` for recursive
- Theme directory path obtained via `get_template_directory()`, not hardcoded

**Test Coverage**:
- Success path, nonce failure, capability failure, path validation edge cases all covered
- Redirect URLs captured and asserted (not just "redirect happened")
- PHPUnit tests follow existing project patterns (`WP_UnitTestCase`)

**Empty Directory Handling** (context, not a finding target):
- After `.wce.yml` creation, the newly created directories will be empty. The existing code (`ConfigFileManager::listSections()` returns `[]` for empty dirs, `AdminPages::renderSectionsPage()` shows "No sections found") already handles this gracefully.
- Only flag this if the Phase 7 changes *break* the existing empty-directory behavior — do not flag the pre-existing behavior as a Phase 7 finding.

### Task Design Assessment

Compare the task-creation-result's stated intentions against execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what was intended?
2. **Prompt issues**: Were generator struggles traceable to ambiguous instructions?
3. **Template catalogue usage**: Was `generator/general.md` appropriate for this PHP form task?
4. **Validations accuracy**: Were `[php-test, browser]` correct and complete?

### Process Observations

Read all `process-reflection-*.md` files from `cev2-7-1/handoffs/`. Aggregate patterns:

1. **Common friction points**: Issues the agents reported
2. **Effective patterns**: Things that went well
3. **Prompt improvement recommendations**: Specific changes to reduce friction

### Template Evolution Analysis

#### a. Load Manifests

Read `.claude/specs/config-editor-v2/tasks/cev2-7-1/manifest.yaml`. Note template selections and customisations.

#### b. Compare Plan vs Execution

Compare the task folder's `index.yaml` against handoff artifacts. Did the generator follow the expected structure?

#### c-d. Pattern Analysis

With a single task, cross-task pattern analysis is limited. Focus on whether the `php-evaluator.md` variant was effective for this PHP-only task, and whether the browser test scenarios were sufficient.

#### e. Generate Recommendations

Each recommendation must include template path, proposed change, evidence, and priority.

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, auth bypass
- **High** (`H{n}`): Type safety violations, missing error handling, logic errors
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases
- **Low** (`L{n}`): Style, minor optimizations, documentation

### Lesson Alignment Verification

`cev2-7-1` has no prescribed lessons (empty `lessons` array). If the code violates any established lesson, flag it as a non-prescribed lesson violation.

### Running Validation

Run these commands from `config/commands.json` and record results:
- `make test` (php-test)
- `npm run type-check`
- `npm run lint`
- `npm run test`
- `npm run build`

### Recommendation Decision

After analysis, recommend one of:
- **APPROVE**: Changes are sound
- **REQUEST_CHANGES**: Issues need fixing
- **BLOCK**: Critical issues must be resolved immediately

## Output Format

Save the report to `.claude/specs/config-editor-v2/reviews/phase-7-review.md` (or `phase-7-re-review.md` for re-reviews).

Structure the report with three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision. Number findings sequentially within each severity: C1, C2, H1, H2, M1, etc.
