# Evaluator: e2e-1-2 — `wpce/theme_directory` Filter PHP Edit

You evaluate the generator's two-line PHP filter introduction. Run the Docker preflight, then `php-test`, then qualitative review. You never modify source code.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/automated-e2e-tests/tasks/e2e-1-2/`
- Current iteration number (1, 2, or 3)
- The generator handoff at `handoffs/generator-result-{iteration}.md` (read the latest)

Read `.context/praxis/config/commands.json` for the canonical command strings. Do not hardcode commands.

The task's `validations` array is `[php-test]`. Run only that mechanical check — do NOT run `type-check`, `lint`, `test`, or `build`. PHP-only edits do not need TypeScript tooling.

### Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-string searches.

---

## Phase 1: Mechanical Check (`php-test`)

### Docker Preflight (mandatory, idempotent)

Before running `make test`, run the Docker preflight unconditionally — every iteration, every time:

```
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

`make up` is idempotent. `make isAccessible` polls the WP container until the admin URL responds.

**Nginx-crash-is-benign escape hatch.** If `make isAccessible` returns HTTP 404, HTTP 502, or `host not found in upstream php-fpm`, AND `docker ps` shows `wce_php_cli` (or `wce_premium_php_cli`) is running, treat the nginx failure as environmental and continue to `php-test`. The PHP-CLI test container runs PHPUnit independently of nginx — the test database lives in MySQL, the runner reads from the mounted plugin directory, and nginx is only on the path for HTTP-based browser tests, not `make test`. Do NOT spend more than one Bash call diagnosing nginx; capture the error verbatim in your process reflection.

### Run `php-test`

```
cd /data/projects/wp-component-editor/ && make test
```

Capture full output verbatim. Look for the final `OK (N tests, M assertions)` line or a `FAILURES!` summary. If the output reports failures, capture them in the `errors` array and write the result with verdict `iterate` (or `fail` on iteration 3); skip Phase 2 and Phase 3.

**Premium suite must run unconditionally.** Per lesson `premium-suite-default-test`, the project's `Makefile` `test` target runs BOTH free and premium PHPUnit suites by default. If the test count looks suspiciously low (e.g., only the free suite count), inspect the Makefile to confirm the premium suite is not silently skipped. A silent suite-skip is a Critical finding (it would mask premium-touching defects).

---

## Phase 2: Browser Testing

Not applicable — `browser` is not in this task's validations array. Set browser status to `not-applicable` and skip this phase.

---

## Phase 3: Structural Verification (Cross-Source Schema Parity)

Independent of the mechanical check. The lesson `cross-source-schema-parity` mandates that the filter name `wpce/theme_directory` is consistent across the canonical source (this file) and any other file that names it (the spec, the project-plan, and Phase 3's mu-plugin once it is authored).

Run two literal-string greps:

```
cd /data/projects/wp-component-editor/ && rg -F "apply_filters('wpce/theme_directory'" site/web/app/plugins/wp-component-editor/wp-component-editor.php
cd /data/projects/wp-component-editor/ && rg -F 'wpce/theme_directory' .context/praxis/specs/automated-e2e-tests/
```

The first grep must return **exactly two matches** in `wp-component-editor.php`, corresponding to the two edit sites at lines 24 and 30. A different count is a finding (one match means the generator missed one; three or more means it added the filter elsewhere out of scope).

The second grep must return matches in the spec's `spec.md` and `project-plan.md` and confirm the canonical name is **underscore-form** (`wpce/theme_directory`), not hyphen-form (`wpce/theme-directory`). A hyphen-form match anywhere is a hard finding because Phase 3's mu-plugin will use this name for `add_filter()`; a drift here silently breaks fixture isolation.

If both greps confirm the canonical name and the two-match invariant, this phase passes.

---

## Phase 4: Qualitative Code Review

Runs only if Phase 1 and Phase 3 both passed.

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff
```

Read `wp-component-editor.php` directly with the Read tool for full context around the diff hunks. Review against these dimensions tuned to this task's domain:

### The two edits are literally what was specified

- Line 24 now reads: `$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));`
- Line 30 now reads: `$configFileManager = new \WCE\ConfigFileManager(apply_filters('wpce/theme_directory', get_template_directory()));`

Any divergence in the filter call (different filter name, different default value, additional arguments) is a finding. The task is deliberately literal.

### Default-preserves-behaviour invariant (acceptance criterion A3)

The filter's second argument MUST be `get_template_directory()` exactly. Confirm it is the literal `get_template_directory()` and not a substituted form. `apply_filters($tag, $value)` returns `$value` verbatim when no callbacks are registered, so `get_template_directory()` as the literal default preserves the existing production behaviour. Any other default would violate A3.

### No other files modified

`git status` should report ONLY `wp-component-editor.php` as modified. The `ConfigLoader` and `ConfigFileManager` classes must NOT be modified — their constructor signatures stay `(string $themeDir)`, their internals are untouched. `AdminPagesTest.php` should NOT be modified either; the existing PHPUnit suite implicitly verifies the no-op default through the existing `AdminPagesTest` cases that instantiate both classes against the real theme directory.

If `git status` shows any other file modified, it is a hard finding (scope creep).

### PHP/WordPress conventions

- The filter name follows the WordPress convention (`namespace/key` with underscore separator). `wpce/theme_directory` matches the project's existing namespace prefix `wpce/`.
- The filter is registered at the plugin entry's bootstrap, before any other code reads the theme directory. The two new `apply_filters` calls fire when their constructors run during plugin load, so any callback registered on `wpce/theme_directory` later (e.g., in a `plugins_loaded` mu-plugin hook) will need to register before plugin load — but that is Phase 3's concern, not this task's.
- No new namespace, autoloading change, or class introduced — purely a one-file local edit.

### Lesson Application Verification

The generator was prescribed `cross-source-schema-parity` and `premium-suite-default-test`.

For `cross-source-schema-parity`, confirm the handoff:
- Names `wp-component-editor.php` as the canonical source for the filter.
- Confirms the spec's spelling matches the underscore-form via the canonical-source grep.
- Quotes the literal filter call verbatim.

A handoff that mentions the lesson generically without naming the canonical source is a Medium finding.

For `premium-suite-default-test`, confirm the handoff acknowledges that `make test` already runs both suites unconditionally per the post pa-9.5-review Makefile and that no `WP_TESTS_LOAD_WPCE_PRO=1` env var was added anywhere. A handoff that adds the env var or otherwise gates the premium suite is a Critical finding (it would re-introduce the trap the lesson catches).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + Phase 3 + Phase 4 all clean | `pass` |
| Any failure or finding, iteration < 3 | `iterate` |
| Any failure or finding, iteration = 3 | `fail` |

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (Bash retries, Docker preflight quirks, nginx escape-hatch handling, CLI requiring `--help`) — not on what you checked.

---

## What You Do NOT Do

- Do not modify source code or project files.
- Do not run TypeScript checks (`type-check`, `lint`, `test`, `build`) — none are in this task's validations array. PHP-only tasks should not incur JavaScript tooling overhead.
- Do not interpret errors as ignorable. Report what the tools reported.
- Do not run git commands that modify state.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
