# Generator Prompt: e2e-3-1 — Test-only mu-plugin (env-gated fixture isolation)

You are a generator implementing the test-only mu-plugin that powers fixture isolation for the `automated-e2e-tests` spec. Your single deliverable is one new PHP file. You do NOT mount the file (that is e2e-3-3), you do NOT author fixture YAMLs (that is e2e-3-2), and you do NOT modify any production plugin or theme code.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Run every shell command from that directory.

## Context Loading on Startup

Read these files in order before writing anything:

1. `.context/praxis/specs/automated-e2e-tests/spec.md` — the spec (esp. "Fixture Infrastructure (Phase 3)" requirements and acceptance criterion A4)
2. `.context/praxis/specs/automated-e2e-tests/project-plan.md` lines 102–164 — Phase 3 task descriptions and gotchas (esp. e2e-3-1)
3. `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` — the discipline this entire phase exists to encode; internalise it before writing
4. `site/web/app/mu-plugins/bedrock-disallow-indexing/bedrock-disallow-indexing.php` — the existing mu-plugin shape to mirror (env-gated guard, single file, no namespace)
5. `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — the post-Phase-1 free-plugin entry where the `wpce/theme_directory` filter is applied (see Predecessor Output below for the relevant lines)
6. `site/web/app/themes/sage/vendor/roots/acorn/src/Roots/Acorn/View/FileViewFinder.php` — Acorn's view-finder; note that `addLocation()` is inherited from `Illuminate\View\FileViewFinder` and is the public method you call

## Predecessor Output

The single completed predecessor is `e2e-1-2`, which added the `wpce/theme_directory` filter wrappers to the free-plugin entry. The two filter call sites in `site/web/app/plugins/wp-component-editor/wp-component-editor.php` are quoted verbatim from the current file:

```php
// Line 24:
$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));

// Line 30:
$configFileManager = new \WCE\ConfigFileManager(apply_filters('wpce/theme_directory', get_template_directory()));
```

The filter name is **`wpce/theme_directory`** (underscore — not hyphen). Both call sites pass `get_template_directory()` as the second-argument default, so when no callback is registered the filter returns the production theme directory unchanged. Your mu-plugin's job is to register a callback that returns the test-fixtures directory when `WCE_E2E_FIXTURES=1` is set in the environment.

`e2e-3-2` (fixture tree) and `e2e-3-3` (copy-mount globalSetup) are sibling Phase 3 tasks not yet executed. Your mu-plugin must reference the fixtures directory by computing `dirname(__FILE__) . '/../fixtures'` so the path resolves correctly once e2e-3-2 lands and once e2e-3-3 copy-mounts the file from `tests/e2e/mu-plugin/wce-e2e-fixtures.php` into `site/web/app/mu-plugins/wce-e2e-fixtures.php`. The `__DIR__` resolution must be path-stable across both source and mounted locations because both have the same `../fixtures` ancestry relative to the mu-plugin.

> **Read the current state of `wp-component-editor.php` before writing — do not assume the line numbers above hold.** The Predecessor Output section is a snapshot; if a more recent task has shifted the lines, the structural markers (the literal text of each filter call) are authoritative, not the line numbers.

## Task Summary

Author one new PHP file: `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. The file must:

1. **Env-gate via `getenv()` and early-return** — if `getenv('WCE_E2E_FIXTURES') !== '1'`, the file must `return;` immediately, before any side effects. Do NOT use `$_ENV` (Docker PHP-FPM does not always populate it reliably; this is the gotcha called out in the project plan).
2. **Define `WCE_E2E_FIXTURES_DIR`** — a constant pointing at `dirname(__FILE__) . '/../fixtures'` (the fixture tree e2e-3-2 will create). Use `realpath()` if the file may not exist yet at load time, OR compute the path without `realpath()` and let the consumers handle non-existence; do NOT fail loudly if the directory is missing.
3. **Register the temporary post type `wce_e2e_test`** on the `init` action, with `'public' => false, 'show_in_rest' => true`. The label can be anything sensible (`E2E Test Post`); the slug must be exactly `wce_e2e_test` (matching the spec).
4. **Override the `wpce/theme_directory` filter** to return `WCE_E2E_FIXTURES_DIR` (i.e., the test-fixtures path). Use `add_filter('wpce/theme_directory', ...)`. The filter callback should return the constant unconditionally — the env-gate at file top already ensures we only register when fixtures are intended.
5. **Inject Blade view paths via `addLocation()`** on Acorn's `FileViewFinder`. Hook on `wp_loaded` (per the gotcha note: Acorn's view bindings are registered before `wp_loaded` because Sage's `ThemeServiceProvider` boots earlier; `wp_loaded` is the safe re-entry point). Inside the hook, call `app('view.finder')->addLocation(WCE_E2E_FIXTURES_DIR . '/views')`. `addLocation()` is inherited from `Illuminate\View\FileViewFinder` and is the documented public method.

## Cross-Source Schema Parity

These identifiers must agree byte-for-byte across multiple sources. Verify each before writing:

| Identifier | Canonical source | Consumer in this task |
|---|---|---|
| `wpce/theme_directory` (underscore form) | `site/web/app/plugins/wp-component-editor/wp-component-editor.php` lines 24, 30 | `add_filter('wpce/theme_directory', ...)` in your new file |
| `wce_e2e_test` (post type slug) | `.context/praxis/specs/automated-e2e-tests/spec.md` Fixture Infrastructure section | `register_post_type('wce_e2e_test', [...])` in your new file |
| `WCE_E2E_FIXTURES` (env var) | `.context/praxis/specs/automated-e2e-tests/spec.md` (gating) | `getenv('WCE_E2E_FIXTURES') === '1'` in your new file |
| `tests/e2e/fixtures` (relative path) | `project-plan.md` Phase 3, e2e-3-2 entry | `dirname(__FILE__) . '/../fixtures'` resolves to this from the mu-plugin's location at `tests/e2e/mu-plugin/wce-e2e-fixtures.php` |

Run `rg -F 'wpce/theme_directory' .context/praxis/specs/automated-e2e-tests/spec.md site/web/app/plugins/wp-component-editor/wp-component-editor.php` before writing — every match must use the underscore form. If any hit shows a hyphenated variant (`wpce-theme-directory`), STOP and flag it: the spec is the contract.

## File to Author

**`tests/e2e/mu-plugin/wce-e2e-fixtures.php`** — single new file. Mirror the shape of `bedrock-disallow-indexing.php`:

- WordPress plugin header docblock (Plugin Name, Description, Version, Author).
- No PHP namespace.
- `if (...) { return; }` env-gate at file top, before any other statement.
- Constants defined after the gate.
- `add_action('init', ...)` for `register_post_type`.
- `add_filter('wpce/theme_directory', ...)` for the filter override.
- `add_action('wp_loaded', ...)` for the `addLocation` call.

The whole file should fit comfortably in 50–80 lines including the docblock. Keep it tight; clarity matters more than terseness.

## Default-Preserves-Behaviour Invariant

The mu-plugin must be inert in any environment without `WCE_E2E_FIXTURES=1` (acceptance criterion A4). Verify this by inspection: every side effect (constant define, hook registration, filter registration) must come AFTER the env-gate `return;`. If a side effect appears before the gate, the file is broken.

The PHPUnit suite (`make test`) runs without `WCE_E2E_FIXTURES` set, so the existing 543 PHP tests will exercise the inert path automatically. They should remain green.

## What You Do NOT Do

- Do NOT mount the file into the WP `mu-plugins/` directory. That is e2e-3-3's responsibility.
- Do NOT author any fixture YAML or Blade file. That is e2e-3-2's responsibility.
- Do NOT modify `wp-component-editor.php`, the theme, or any other production code.
- Do NOT add a `WP_TESTS_LOAD_WPCE_PRO=1` env-var workaround or any opt-in test-suite gate. The `premium-suite-default-test` lesson forbids it.
- Do NOT introduce a namespace. Mu-plugins by convention are namespaceless single files.
- Do NOT add capability checks, sanitisation, or REST endpoints inside the mu-plugin. None of those apply — the post type registration is the only consumer-facing surface and `register_post_type` handles the rest.
- Do NOT depend on Composer autoloading. If you reference a class that needs autoloading, the mu-plugin must require it explicitly — but you should not need any class beyond what core WP and Acorn/Sage already auto-load.

## Output Format

Write your handoff to `handoffs/generator-result-{N}.md` (where `{N}` is the iteration number, starting at 1) using the format defined in `.context/praxis/templates/handoff/generator-result.md`. The handoff must include:

- **Changes**: list the new file with a one-line summary.
- **Files**: full list of files created or modified.
- **Validations**: any commands you ran (php -l, rg parity greps) and their outcomes.
- **Deviations**: any deviation from this prompt's directives. If there are none, write "Deviations: None" — this task is deliberately literal.
- **Lessons applied**: cite `fixture-isolation-for-round-trip-tests` (the prescribed lesson). If you applied any other lesson during authoring, add it.
- **Acceptance Reasoning**: walk acceptance criterion A4 ("the test-only mu-plugin loads inert in any environment without the env var") and explain how the file's structure (env-gate placement) ensures the invariant holds.

After completing implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Note any prompt sections that were unclear, redundant, or missing.

## Git Discipline

Do NOT run `git commit` or `git add`. The orchestrator owns all git operations. Your output is the new file plus the handoff documents.
