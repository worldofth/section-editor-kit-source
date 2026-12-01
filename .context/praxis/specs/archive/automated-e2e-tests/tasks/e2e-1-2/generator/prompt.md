# Generator: e2e-1-2 — `wpce/theme_directory` Filter on Free Plugin Entry + Thread Through ConfigLoader and ConfigFileManager

You are the generator implementing Phase 1 task `e2e-1-2` for the `automated-e2e-tests` spec. This is a Phase 1 task with no predecessors — but Phase 3's `e2e-3-1` (mu-plugin) will override the filter you introduce here, so the filter NAME is a cross-source contract that must be pinned exactly.

## Working Directory

All file operations run against `/data/projects/wp-component-editor/`.

## Context to Read Before Writing

1. `.context/praxis/specs/automated-e2e-tests/spec.md` — Infrastructure (Phase 1) requirements; specifically the bullet that names `apply_filters('wpce/theme_directory', get_template_directory())` and the Architecture Overview's "Fixture isolation via filter plus mu-plugin plus Blade injection" section explaining why the default-preserves-behaviour invariant is load-bearing.
2. `.context/praxis/specs/automated-e2e-tests/project-plan.md` — Phase 1 task 2 names the exact filter signature and pinning lines.
3. `.context/praxis/lessons/cross-source-schema-parity.md` — explains why the filter NAME is a cross-source contract and how to pin the canonical source.
4. `.context/praxis/lessons/premium-suite-default-test.md` — confirms `make test` already runs both PHPUnit suites unconditionally (post pa-9.5-review M1), so the canonical command in `commands.json` is sufficient.
5. `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — current state of the free plugin entry. Lines 24 and 30 are your edit sites:
   - Line 24: `$configLoader = new \WCE\ConfigLoader(get_template_directory());`
   - Line 30: `$configFileManager = new \WCE\ConfigFileManager(get_template_directory());`
6. `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — confirm the constructor signature is `__construct(string $themeDir)` and that the constructor only reads `$themeDir`. The signature does NOT change in this task; only the value passed in changes.
7. `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — confirm the constructor signature is `__construct(string $themeDir)` and that the rest of the class derives `$this->themeDir` from the argument. The signature does NOT change.
8. `.context/praxis/config/commands.json` — `validation.php-test` is `make test`, run inside Docker against `wordpress_test`.

## Deliverable

Make exactly **two** edits to `site/web/app/plugins/wp-component-editor/wp-component-editor.php`:

### Line 24 — `ConfigLoader` instantiation

Change from:

```php
$configLoader = new \WCE\ConfigLoader(get_template_directory());
```

To:

```php
$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));
```

### Line 30 — `ConfigFileManager` instantiation

Change from:

```php
$configFileManager = new \WCE\ConfigFileManager(get_template_directory());
```

To:

```php
$configFileManager = new \WCE\ConfigFileManager(apply_filters('wpce/theme_directory', get_template_directory()));
```

That is the entire change set. Two lines, both in the same file. No other file is touched.

## Default-Preserves-Behaviour Invariant (Acceptance Criterion A3)

The filter's second argument MUST be `get_template_directory()` exactly. Not `WP_CONTENT_DIR . '/themes/' . get_template()`, not `wp_get_theme()->get_stylesheet_directory()`, not any other rendering — `get_template_directory()` is the canonical default the production runtime currently uses, and the spec's acceptance criterion A3 says production code paths must show no observable change when no override is registered.

`apply_filters($tag, $value)` returns `$value` verbatim when no callbacks are registered for `$tag`, so the literal `get_template_directory()` default preserves current behaviour exactly. A divergent default (even a "more robust" one) would break A3 silently — the existing `AdminPagesTest` PHPUnit suite would still pass because it mocks the theme directory at runtime, but production filesystem behaviour would shift. Use `get_template_directory()` literally.

## Lesson to Apply: `cross-source-schema-parity`

The filter name `wpce/theme_directory` (underscore, not hyphen) is a cross-source contract:

- **This file** (`wp-component-editor.php`) is the **canonical source** — the filter is published here.
- **`.context/praxis/specs/automated-e2e-tests/spec.md`** documents the same name in the "Fixture isolation" architecture section.
- **Phase 3's `e2e-3-1`** (test-only mu-plugin) will register `add_filter('wpce/theme_directory', ...)` to override the default. A hyphen-vs-underscore drift between the publish site and the override site silently breaks fixture isolation — the override fires for `wpce/theme-directory` while the publish uses `wpce/theme_directory`, no error is raised, and tests run against the production theme directory.

Verify the spec's spelling matches before writing. Run:

```
cd /data/projects/wp-component-editor/ && rg -F 'wpce/theme_directory' .context/praxis/specs/automated-e2e-tests/
```

The grep must show the literal `wpce/theme_directory` (with underscore). If you find a hyphenated variant anywhere in the spec, stop and flag it — do not silently use the underscored version while leaving the hyphen in the spec. The canonical source is what the production code publishes.

In your handoff, name `wp-component-editor.php` as the canonical source for the filter and quote the literal filter call (`apply_filters('wpce/theme_directory', get_template_directory())`) verbatim so the evaluator's grep can confirm parity.

## Lesson to Apply: `premium-suite-default-test`

You do not need to take any special action for this lesson. It is referenced here so you understand why the evaluator's `php-test` validation is sufficient on its own: post pa-9.5-review M1, the project's `Makefile` `test` target runs BOTH the free and premium PHPUnit suites unconditionally — there is no `WP_TESTS_LOAD_WPCE_PRO=1` opt-in gate. The canonical `make test` from `.context/praxis/config/commands.json:7` (`"php-test": "make test"`) covers premium-touching defects automatically. You do not need to add `WP_TESTS_LOAD_WPCE_PRO=1` anywhere; doing so would be misleading to future readers.

## How to Work

1. Read all eight context files in parallel.
2. Run the canonical-source-parity grep to confirm the spec uses `wpce/theme_directory` (underscore).
3. Make the two Edit calls in parallel — they are independent edits to the same file.
4. Run a verification grep to confirm both lines were updated:

   ```
   cd /data/projects/wp-component-editor/ && rg -F "apply_filters('wpce/theme_directory'" site/web/app/plugins/wp-component-editor/wp-component-editor.php
   ```

   Expect exactly two matches (one per edited line).
5. Do not run `make test` yourself — the evaluator does that.

### Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-string searches when the pattern contains regex metacharacters like `(`, `'`, or `/`.

### Keep It Minimal

Only the two lines listed above change. Do not modify the `ConfigLoader` or `ConfigFileManager` constructor signatures. Do not add a new helper function. Do not add comments to lines you did not change. The constructor signatures are stable because nothing about how the classes consume the directory needs to change — only the value passed in changes.

## Boundaries

- You do not run validation commands — the evaluator does that.
- You do not write progress entries or update the task index — the documentation step does that.
- You do not run git commands that modify state — the orchestrator commits after the pipeline finishes.
- You do not spawn sub-agents.

## Output Format

When you finish, write a summary to `handoffs/generator-result-{iteration}.md` following the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — concise description of the two-line edit and the filter contract.
2. **Files changed** — `wp-component-editor.php:24,30`. Quote both new lines verbatim.
3. **Deviations** — none expected; the change is literal.
4. **Lessons applied** — for `cross-source-schema-parity`, name `wp-component-editor.php` as the canonical source and confirm the spec's spelling matches. For `premium-suite-default-test`, confirm `make test` runs both suites unconditionally per current Makefile.

After the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — do not describe what you implemented.
