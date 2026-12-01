# Generator Result — skt-3-1

## What was implemented

Two pure static predicates were added to `SEK\SectionRenderer`, following the exact style of the existing `isAllowedPath()`/`isPreviewContext()` predicates on that class, plus PHPUnit coverage for both.

**`SectionRenderer::renderMode(): string`** — the render-mode discriminator. It reads `apply_filters('sek/render_mode', 'sage')` and normalises defensively: only the literal string `'classic'` selects the classic branch; any other return value (a stray string, `''`, `null`) collapses to `'sage'`. No install registers this filter yet, so every existing Sage-theme install keeps current behaviour unchanged. The method mirrors the `sek/theme_directory` precedent in `section-editor-kit.php`'s bootstrap (same "theme-registered filter, not `function_exists()` sniffing" shape) and needed no bootstrap wiring of its own — the classic starter-kit theme (a later task, skt-6-1) is the filter's registrant, not the free plugin.

**`SectionRenderer::resolveTemplateFile(string $templatePath): ?string`** — the classic `templatePath`→PHP-file resolver with the full five-part traversal hardening from the task brief, applied in order and every check load-bearing:

1. Allow-prefix gate — delegates to the existing `isAllowedPath()` (no prefix-list duplication).
2. Dangerous-token rejection (`..`, leading `/` or `\`, null byte `\0`) — checked on both the raw dotted `templatePath` and the derived relative file path, before any filesystem call, via a new private helper `containsDangerousToken()`.
3. `realpath()`-under-theme-base assertion — both the candidate and the theme base (`apply_filters('sek/theme_directory', get_template_directory())`, same filter `ConfigLoader`/the bootstrap use) are `realpath()`'d; a non-existent path (`realpath()` returns `false`) is a rejection; the resolved candidate must start with the resolved base **plus `DIRECTORY_SEPARATOR`**, so a sibling directory like `/theme-evil` cannot pass a `/theme` base check.
4. `is_file()` check — rejects directories; an escaping symlink is already caught by step 3 since `realpath()` resolves symlinks before the prefix check runs.
5. `.php`-extension whitelist (case-insensitive via `strtolower(pathinfo(..., PATHINFO_EXTENSION))`) — catches a symlink that resolves to a non-`.php` target even after passing step 3.

Dotted-to-slash conversion is a single `str_replace('.', '/', $templatePath) . '.php'`, matching the task's explicit "do not over-engineer nested-dot handling" guidance since `templatePath` values are single-level (`blocks.hero`, `sections.faq`). The resolver returns `null` (never a partial path, never an exception) on any rejection, and is otherwise pure/side-effect-free — no read/include/render.

PHPUnit coverage was added to the existing `tests/SectionRendererTest.php` (it already existed, matching the task prompt's fallback branch): 4 tests for `renderMode()` (default, classic-override, garbage-collapses-to-sage, null-collapses-to-sage) and 9 tests for `resolveTemplateFile()` — two happy-path tests (`blocks.` and `sections.` prefixes) plus one test per traversal-rejection vector named in the brief (disallowed prefix, parent traversal, leading-slash absolute, null-byte injection, non-`.php` resolved target via a symlink, non-existent file under an allowed prefix, and a directory masquerading as the file).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — added `renderMode()`, `resolveTemplateFile()`, and the private `containsDangerousToken()` helper. No other method touched.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php` — extended with the `renderMode()` and `resolveTemplateFile()` test sections described above, plus a small temp-theme-dir fixture helper (`useTempThemeDir()` / `removeTempThemeDir()` / `tearDownResolveTemplateFileFixture()`) wired into the class's existing `tearDown()`.

## Deviations

None. The implementation follows the pinned default design in full: same method names/signatures, same normalisation rule for `renderMode()`, and all five hardening checks applied in the prescribed order with none dropped or merged.

One implementation-detail note (not a deviation from the design, a note on the *test* code): the initial test draft called the temp-fixture cleanup helper as the last statement inside each `resolveTemplateFile()` test body. That is fragile — an `assertNull()`/`assertSame()` failure mid-test throws and skips a trailing statement, which would leak the temp theme dir and the `sek/theme_directory` filter registration into later tests. Caught this before finishing and moved the cleanup into the class's real `tearDown()` (called unconditionally regardless of test outcome), so every `resolveTemplateFile()` test's fixture is torn down even on failure.

## Validation

- `docker exec -i sek_free_php_cli php -l` (after `make up SITE=free`, since no containers were running at session start; `make down SITE=free` afterward to restore prior state) returned "No syntax errors detected" for both `SectionRenderer.php` and `SectionRendererTest.php`.
- The WordPress PHPUnit test-suite fixture (`/tmp/wordpress-tests-lib`) was not installed in the container and installing it plus running the suite is `make test`, which this task's Boundaries section explicitly reserves for the evaluator — no PHPUnit run was attempted. Correctness of the new tests and the resolver was instead verified by manual trace of every one of the 9 `resolveTemplateFile()` scenarios plus the 4 `renderMode()` scenarios against the implementation, confirming each hits the intended branch (see the five-part hardening description above for the traversal-matrix trace).

## Lessons applied

The task's `lessons` array is empty — no prescribed lessons to apply. `fixture-isolation-for-round-trip-tests` (weight 5, carried in `starterkit-themes` session history) is not a prescribed lesson for this task, but it shaped the `resolveTemplateFile()` happy-path test design: the temp theme dir lives under `sys_get_temp_dir()` (a fresh `uniqid()`-suffixed directory per test, torn down in `tearDown()`), never the committed Sage theme directory, so no shipped fixture is ever mutated.

## Contract for skt-3-2 / skt-3-3

Exact shipped signatures, both on `SEK\SectionRenderer` (namespace `SEK`), both pure static predicates callable directly as `\SEK\SectionRenderer::renderMode()` / `\SEK\SectionRenderer::resolveTemplateFile(...)` without dependency injection — same reachability model as the existing `isAllowedPath()`:

- **`SectionRenderer::renderMode(): string`** — returns `'sage'` or `'classic'`. Default (no filter registered) is `'sage'`. Selected via `apply_filters('sek/render_mode', 'sage')`; any filter return other than the literal string `'classic'` collapses to `'sage'`.
- **`SectionRenderer::resolveTemplateFile(string $templatePath): ?string`** — converts a dotted path (e.g. `blocks.hero`) to an absolute `.php` file path under the active theme (resolved via the same `apply_filters('sek/theme_directory', get_template_directory())` filter `ConfigLoader` uses) and returns that absolute path on success, or `null` on any rejection (disallowed prefix, dangerous token, outside-base escape, non-existent, non-file, or non-`.php` target). It is pure and side-effect-free — it does not read, include, or render the file; the `include` is skt-3-2's responsibility.

**COORDINATION-NOTE (open) — for skt-3-2 and skt-3-3.** Both consuming tasks add their own overridable protected seam delegating to the static method — e.g. `protected function renderMode(): string { return SectionRenderer::renderMode(); }` on `SectionRenderService` (skt-3-2) and on `PreviewController` (skt-3-3) — mirroring how `PreviewController::createAssetLoader()` is already an overridable protected seam, so each class's own test subclasses can force `classic`/`sage` without wiring the WordPress filter. This task deliberately does NOT add those seams (out of scope per the task brief); it ships only the shared static primitives on `SectionRenderer`. No sibling-task files were touched — this task's diff is scoped entirely to `SectionRenderer.php` and `SectionRendererTest.php`, so there is nothing here for skt-3-2/skt-3-3 to reconcile beyond consuming the two static methods above.
