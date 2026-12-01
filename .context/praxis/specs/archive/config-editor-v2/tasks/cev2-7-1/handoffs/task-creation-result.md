# Task Creation Result: cev2-7-1

## Task overview

Task `cev2-7-1` ("Interactive .wce.yml creation form") is the sole implementation task in Phase 7. It replaces the static empty-state warning in the WCE Config Editor with a functional HTML form that creates the `.wce.yml` configuration file directly from the WordPress admin UI. Currently, when no `.wce.yml` exists in the active theme, users see a notice telling them to manually create the file — this task turns that into a one-click setup experience. The form collects two directory paths (sections and post-types) with sensible defaults and writes the config file plus creates the directories on submission.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` for PHP form rendering and handler work. The general template's core patterns are preserved: read-before-write discipline, surgical edits, minimal changes, process reflection. The YAML authoring round-trip checklist from the general template is not applicable here (this is a form handler, not meta-config authoring) so it was omitted.

The evaluator prompt adapts `evaluator/php-evaluator.md` rather than the default `evaluator/prompt.md`. The PHP evaluator variant was chosen because this is a PHP-only task — TypeScript checks are irrelevant and would waste iteration time. The pre-filled PHP/WordPress review dimensions (nonce verification, capability checks, output escaping, file I/O safety, redirect handling) are directly applicable. The browser testing section was adapted with task-specific scenarios: `.wce.yml` backup/restore, form submission round-trip, and file content verification.

The documentation prompt is the standard variant (`documentation/standard.md`) — no deviation is expected from a well-specified form implementation task.

## Validations rationale

**php-test** — included because the task creates new PHP code (form handler method, possibly a new test class). The `make test` command runs PHPUnit inside the Docker `php-cli` container. Confirmed present in `config/commands.json`.

**browser** — included because the form renders in the WordPress admin and the round-trip (submit form → file created → page transitions to configured state) cannot be validated by unit tests alone. The Docker pre-check pattern from the evaluator template ensures containers are running before browser tests execute.

TypeScript checks (`type-check`, `lint`, `build`) are excluded — no TypeScript files are touched by this task.

## Prompt design choices

The generator prompt is optimised for a PHP developer who has never seen this codebase. Every integration point is specified with file paths and approximate line numbers: `renderEmptyState()` at line 407, `renderEditorPage()` at line 246, hook registration at line 43. The security checklist is explicit about the order of checks (nonce → capability → input processing → file creation → redirect) because misordering these is a common WordPress handler bug.

Symfony YAML usage is called out explicitly (`Yaml::dump()`, not manual string concatenation) because the plan flagged this as a gotcha — the `.wce.yml` format is simple enough that string concatenation would "work" but would be inconsistent with how ConfigFileManager handles YAML throughout the plugin.

The evaluator's browser scenarios include a backup/restore pattern for `.wce.yml` to avoid leaving the test environment in a dirty state. The round-trip scenario verifies both the visual result (success notice, page transition) and the file content on disk.

No static context files were created — the prompt includes sufficient references to source files that the generator can read at runtime. Creating context files that merely excerpt AdminPages.php would add noise without signal.

Post-review fixes applied: line number references verified against actual codebase (form pattern at line 274, not 246; renderEmptyState at line 407; renderSectionsPage page structure at line 109/125). Form lifecycle explicitly documented (isConfigured early-return at lines 117-119/180-182). Path validation scope expanded to cover null bytes, control characters, `.` and `~`. Nonce action string uniqueness explicitly called out. Error-path browser scenario added. Theme path parameterization noted in evaluator.

## Concerns and risks

**File permissions in Docker**: The form writes to the theme directory (`get_template_directory()`). In the Docker development environment this should work, but the generator needs to handle `file_put_contents()` returning `false` gracefully. The prompt includes this requirement and the evaluator now has an error-path browser scenario to validate it.

**Browser test fragility**: The `.wce.yml` backup/restore approach (rename → test → restore) could leave the file in a bad state if the browser test crashes mid-scenario. The evaluator template's "Test Data Restoration" section covers this, but it depends on the evaluator agent actually running the restore step even on failure.

**Single-task phase**: With only one implementation task, there's no opportunity for the review to catch cross-task integration issues. The review will focus on PHP security and correctness rather than architectural coherence.
