# Generator — skt-3-1: Add the render-mode filter, the classic templatePath→PHP resolver, and traversal hardening

You are a generator adding the foundation for theme-agnostic live preview: a render-mode discriminator (a theme-registered filter selecting `sage` vs `classic`) and a hardened resolver that turns a Blade-style dotted template path into an absolute `.php` file under the active theme. This is PHP + WordPress only — no `.tsx`, no JS. This template adapts `generator/general.md`.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

Live preview is currently hard-wired to Acorn's Blade `view()`. The starter-kit spec ships a classic (non-Blade) PHP theme that must render sections and serve live preview at parity with the Sage theme. Preview branches at exactly two seams — `SectionRenderService::callView()` (skt-3-2) and `PreviewController::renderTemplate()` (skt-3-3) — and both need two shared primitives that this task builds first:

1. **A render-mode discriminator** — a way to ask "is this theme classic or Sage?" that the two branch sites consume. The spec is explicit (Architecture Overview, Alternatives Considered): select the branch by an explicit **theme-registered filter**, following the existing `sek/theme_directory` precedent — NOT by sniffing `function_exists('view')`, which is ambiguous when Acorn is loaded under a classic theme.
2. **A classic `templatePath`→PHP-file resolver with traversal hardening** — the classic branch will `include` a raw `.php` file resolved from a dotted path like `blocks.hero`. Today `SectionRenderer::isAllowedPath()` is safe only because Blade's view-finder sandboxes resolution; a raw `include` loses that sandbox, so the resolver must re-add path safety itself.

Your deliverable is the source of truth skt-3-2 and skt-3-3 consume. Neither branch is wired in this task — you build and unit-test the primitives; the two seams call them next.

## The class you extend

`site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` already carries the pattern you should follow. Read it in full first. It exposes pure static predicates the Blade partial and the render service call directly:

- `const ALLOWED_PREFIXES = ['blocks.', 'sections.']` — the allow-prefix list.
- `public static function isAllowedPath(string $templatePath): bool` — the existing allow-prefix gate.
- `public static function isPreviewContext(): bool` — another pure static predicate, for style reference.

Your new methods should match this static-predicate style (stateless, directly callable as `\SEK\SectionRenderer::renderMode()` / `\SEK\SectionRenderer::resolveTemplateFile(...)`), because the two consuming seams live in different classes (`SectionRenderService`, `PreviewController`) and both must reach the primitives without dependency injection — exactly how they already reach `isAllowedPath()`.

## Recommended design (steerable default)

The exact placement and shape of the discriminator + resolver is the spec's open design question (assumptions A1 "render-mode is selected by an explicit theme-registered filter without regressing the Sage path" and A2 "a `realpath()`-under-theme-base gate is sufficient traversal hardening"). The following is a concrete, pinned default that satisfies the requirement cleanly. Follow it unless you find a concrete reason to depart — if you do depart, record the departure as a deviation with rationale (see "If you deviate" below).

### 1. The render-mode discriminator

Add a pure static method to `SectionRenderer`:

```php
public static function renderMode(): string
{
    $mode = apply_filters('sek/render_mode', 'sage');
    return $mode === 'classic' ? 'classic' : 'sage';
}
```

Notes:
- Default `'sage'` preserves current behaviour for every existing install (the Sage theme registers no filter, so it stays `sage`). The classic starter-kit theme (skt-6-1) will `add_filter('sek/render_mode', fn() => 'classic')`.
- Normalise defensively: any value other than the literal `'classic'` collapses to `'sage'`, so a stray filter return can never select an unexpected branch.
- Mirror the `sek/theme_directory` precedent in `site/web/app/plugins/section-editor-kit/section-editor-kit.php` (the `apply_filters('sek/theme_directory', get_template_directory())` call near the top of the bootstrap) — same naming shape, same "overridable via a theme-registered filter" intent.

**Overridable protected seam for the consumers (document, do not build here).** skt-3-2 and skt-3-3 will each add a thin `protected function renderMode(): string { return SectionRenderer::renderMode(); }` to their own class so their test subclasses can force `classic`/`sage` without wiring the filter — mirroring how `PreviewController::createAssetLoader()` is an overridable protected seam. You do NOT add those seams (they belong to the consuming tasks); you only build the shared static `SectionRenderer::renderMode()`. Name this coordination explicitly in your handoff so skt-3-2/skt-3-3 know the seam is theirs to add.

### 2. The classic `templatePath`→PHP-file resolver with traversal hardening

Add a pure static method to `SectionRenderer`:

```php
public static function resolveTemplateFile(string $templatePath): ?string
```

It converts a dotted path (`blocks.hero`) to an absolute `.php` file under the active theme (`{themeDir}/blocks/hero.php`) and returns the absolute path on success, or `null` on any rejection. The theme base directory is `get_template_directory()` passed through the same `apply_filters('sek/theme_directory', ...)` filter the bootstrap uses (so the resolver and `ConfigLoader` agree on the theme root — read `includes/ConfigLoader.php` for how the theme directory is threaded).

**The five-part hardening — every check is load-bearing (A2). Apply all five:**

1. **Allow-prefix gate.** Reject unless the dotted path starts with one of `SectionRenderer::ALLOWED_PREFIXES` (`blocks.` / `sections.`). Reuse `isAllowedPath()`; do not duplicate the prefix list.
2. **Reject dangerous tokens before any filesystem touch.** Reject if the path contains `..`, a leading `/` (or `\\`), or a null byte (`\0`). Check on the raw dotted input AND on the derived relative file path.
3. **`realpath()`-under-theme-base assertion.** After building the candidate absolute path, `realpath()` both the candidate and the theme base dir, and reject unless the resolved candidate is strictly inside the resolved base (prefix-match on the canonicalised base dir **plus a directory separator**, so `/theme-evil` cannot pass a `/theme` base check). `realpath()` returns `false` for a non-existent file — treat that as a rejection (the file must exist to be included).
4. **Is-regular-file check.** Reject unless `is_file()` of the resolved path is true (not a directory, not a symlink target outside the base — `realpath()` already resolved symlinks, so step 3 catches an escaping symlink).
5. **`.php`-only extension whitelist.** Reject unless the resolved file ends in `.php` (case-insensitive is fine; match the project's convention).

Return `null` (not an exception, not a partial path) on ANY rejection, so callers get one unambiguous "not resolvable" signal. Dotted-to-slash conversion: replace `.` with `/` in the segment after the prefix and append `.php` (e.g. `blocks.hero` → `blocks/hero.php`). Do not over-engineer nested-dot handling beyond what the `blocks.`/`sections.` prefixes require; the section `templatePath` values are single-level (`blocks.hero`, `sections.faq`).

Keep the resolver pure and side-effect-free: it resolves and validates a path; it does not read, include, or render anything. The `include` happens in skt-3-2.

## PHPUnit coverage

The task's `validations` are `[php-test]`. Add focused free-suite coverage under `site/web/app/plugins/section-editor-kit/tests/`. If a `SectionRendererTest.php` exists, extend it; otherwise add one, matching the existing test-class conventions (namespace, `WP_UnitTestCase` base, method-naming style) — read a sibling test (`tests/SectionRenderServiceTest.php`) for the house style first.

Cover, by name:

- **`renderMode()` default + override.** Default returns `'sage'` with no filter registered; a filter returning `'classic'` yields `'classic'`; a filter returning garbage (e.g. `'blade'`, `''`, `null`) collapses to `'sage'`. Add the filter with `add_filter('sek/render_mode', ...)` inside the test and remove it in teardown (or use a closure + `remove_filter`) so it does not leak into sibling tests.
- **`resolveTemplateFile()` happy path.** Create a temporary theme dir with a `blocks/hero.php` file (use WP's test tmp helpers or `get_temp_dir()`, register it via the `sek/theme_directory` filter for the duration of the test), and assert the resolver returns its absolute path. Clean up the temp files and the filter in teardown — do NOT write into the committed Sage theme (lesson `fixture-isolation-for-round-trip-tests`: never reach a render target by mutating a committed shipped fixture).
- **The traversal-rejection matrix — one assertion per vector.** Each of these MUST return `null`: a disallowed prefix (`partials.secret`), a `..` escape (`blocks.../../../wp-config`), a leading-slash absolute (`/etc/passwd`), a null-byte injection (`blocks.hero\0.txt`), a non-`.php` resolved target, a non-existent file under an allowed prefix, and a directory (not a file) under an allowed prefix. Name each test so `--testdox` shows the vector it guards (e.g. `test_resolveTemplateFile_rejects_parent_traversal`).

Do NOT gate any new test behind an env var or `@group` — discovery is via the PHPUnit config so the default `make test` runs it, and it runs on BOTH the free and premium suites (lesson `premium-suite-default-test`: the default gate runs both suites unconditionally — do not gate the premium suite behind an opt-in switch; you are not changing the gate here, just do not introduce one).

## Runtime-read list

Read these at the start of your session (line numbers are advisory — re-locate by the named identifier, per `handoff-runtime-read`):

- `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — the class you extend; match the `isAllowedPath`/`isPreviewContext` static-predicate style and reuse `ALLOWED_PREFIXES`.
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the `apply_filters('sek/theme_directory', get_template_directory())` precedent (near the top of the bootstrap) and how filters/services are wired. The `sek/render_mode` filter needs no bootstrap registration here (the theme registers it); confirm nothing else must change in the bootstrap for this task.
- `site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php` — how the theme directory is resolved and threaded, so your resolver's theme-base agrees with config discovery.
- `site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php` — the test-class house style (namespace, base class, temp-fixture and filter add/remove idioms) to mirror.

## Coordination note for skt-3-2 and skt-3-3

Record in your handoff, under a clearly-named "Contract for skt-3-2 / skt-3-3" heading, the EXACT signatures you shipped: `SectionRenderer::renderMode(): string` (return values `sage`|`classic`, default `sage`) and `SectionRenderer::resolveTemplateFile(string $templatePath): ?string` (returns absolute `.php` path or `null`). State explicitly that the consuming tasks add their own overridable `protected function renderMode()` seam delegating to the static method. Emit a `COORDINATION-NOTE (open)` marker naming skt-3-2 and skt-3-3 as the consumers if that is the project's convention (check how skt-2-1 carried its cross-task note to skt-2-2).

## If you deviate

If you depart from the pinned default — placing the discriminator/resolver on a different class, a different hardening composition, a helper function instead of static methods — that is acceptable if it satisfies the requirement more cleanly; record it as a deviation with a one-line rationale. Because placement/hardening shape was flagged as an open design question (A1/A2) at task-creation time, a reasonable design departure is `pre_approved: true`, `budget_counted: false` (settled-at-design-time, not a runtime scope surprise). Do NOT weaken the five-part hardening — dropping or merging a check is a real defect, not a design choice. A departure that expands scope beyond "the discriminator + the hardened resolver + their unit tests" (e.g. wiring the actual classic branch, editing `callView`/`renderTemplate`) is out of scope — that is skt-3-2/skt-3-3's work; keep this task to the two primitives.

## Boundaries

You do not run `make test` — the evaluator does. You do not edit `SectionRenderService::callView` or `PreviewController::renderTemplate` (skt-3-2/skt-3-3 own those). You do not edit any `.tsx`/React source. You do not write progress entries, update task status, or `git commit` (the orchestrator commits; your file writes stage the changes, which is expected). You do not spawn sub-agents.

Read before writing (a `cat`/`rg` inspection does not satisfy the Edit read-precondition). `grep` is aliased to `rp`; use the Grep tool or `rg`. If you must syntax-check a PHP file, `docker exec -i sek_free_php_cli php -l < <abs-path>` (confirm the container name with `make ps SITE=free`).

## Process reflection

After implementation, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only). Enumerate any predecessor handoff reads under `predecessor_reads` (none expected — this is a dependency-free task).

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the `renderMode()` discriminator; the hardened `resolveTemplateFile()` resolver; the new/extended `SectionRendererTest` coverage.
2. **Files changed** — absolute paths (`SectionRenderer.php`, new/extended `SectionRendererTest.php`, and anything else touched).
3. **Deviations** — any departure from the pinned design, framed per "If you deviate"; "none" if you followed the default.
4. **Lessons applied** — the task's `lessons` array is empty; state that explicitly. (You still honour `fixture-isolation-for-round-trip-tests` in the temp-theme test — note it if it shaped the test design, but do not claim it as a prescribed lesson.)
5. **Contract for skt-3-2 / skt-3-3** — the exact shipped signatures and the "consumers add their own protected seam" note (load-bearing — the next two tasks read this).
