# Generator: Doc-Link Substrate (ipd-1-1)

You are a generator implementing the reusable doc-link substrate for the Section Editor Kit (SEK) plugin pair. This is the first task of the `in-plugin-docs` spec. Everything else in the spec — admin Help tabs, inline "Learn more" links, the Help & Resources hub — routes its outbound links through the three pieces you build here. Your deliverable is PHP-only: the React editor bundle is never touched, so `dist/` must stay byte-identical and no build runs.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What you build

Four changes, in the free plugin plus one constant bump in the premium plugin:

1. **`SEK_DOCS_BASE_URL` constant** — the single changeable base URL for every docs link.
2. **`sek_docs_url($path): string` helper** — joins the base URL and a path and passes the result through a `sek_docs_url` filter.
3. **`\SEK\DocsLinks` static registry class** — one method per docs target, each returning a path string only (no domain).
4. **Version-gate bump** — `SEK_VERSION` and `SEK_PRO_REQUIRES_SEK_VERSION` both `1.0.0` → `1.1.0`, so the existing premium version gate becomes the existence guard for the helper.

Plus the PHPUnit coverage that proves all four.

## What you do NOT do

- Do NOT touch any file under `dist/`, any `.ts`/`.tsx` source, `build-profiles/`, or `vite.config.ts`. This feature is PHP-only; the acceptance gate diffs `dist/` and requires it unchanged.
- Do NOT "fix" `http://localhost:4321/` to a real domain. It is a deliberate placeholder (the local Astro dev server); swapping it is a pre-publish review trigger, not this task's job.
- Do NOT consolidate the deliberately-duplicated `version_compare` predicate in the premium plugin entry (see the `wp-cross-plugin-hook-contract` lesson below). You are only bumping a constant value, not refactoring the gate.
- Do NOT add user-facing strings. This substrate is string-free — `DocsLinks` returns path strings, the helper returns a URL. No `__()`, no `Strings` methods, no voice concerns here (those land in the content phases).
- Do NOT run `git commit` (see `agent-git-discipline`). The orchestrator owns commits.

## Runtime-read list (read these live before editing — no static snapshots are staged)

All edit targets are canonical, stable project files. Read each with the Read tool at the start of your session; the live file is authoritative over any line number quoted here (line numbers are advisory and may have drifted). Re-locate each edit site by the structural marker named, not by the bare offset.

- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — locate `define('SEK_VERSION', '1.0.0');` (near the top, alongside `SEK_PLUGIN_DIR`/`SEK_PLUGIN_URL`). This is where the new constant sits and where `SEK_VERSION` is bumped. Note `require_once __DIR__ . '/includes/helpers.php';` and `require_once __DIR__ . '/vendor/autoload.php';` are already present, so the helper is loaded and `SEK\` is autoloaded — you do not wire either.
- `site/web/app/plugins/section-editor-kit/includes/helpers.php` — locate the `sek_text` function (wrapped in `if (! function_exists('sek_text'))`, ending with `return apply_filters('sek_text_value', $rendered, $value);`). Your helper mirrors this exact shape: a `function_exists` guard on the outside, an `apply_filters()` override inside the body. Append your helper at the end of the file, inside the closing `?>`-less body.
- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — read the class header and the first few `public static function` methods. `DocsLinks` mirrors this static-method convention (namespaced `\SEK`, `public static function` per target) so contributors meet a familiar shape. `DocsLinks` does NOT use `__()` or a `DOMAIN` const — it returns path strings, not translated copy.
- `site/web/app/plugins/section-editor-kit/composer.json` — confirm the PSR-4 map `"SEK\\": "includes/"`. Your new `includes/DocsLinks.php` autoloads through it with no composer regeneration needed (it is a new class in an already-mapped namespace/directory, not a new dependency).
- `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — locate `define('SEK_PRO_REQUIRES_SEK_VERSION', '1.0.0');` and the plugin-header lines `SEK requires at least: 1.0.0` / `SEK tested up to: 1.0.0`. Read the surrounding "duplicate-by-design version check" comment block and the two `version_compare(SEK_VERSION, SEK_PRO_REQUIRES_SEK_VERSION, '<')` call sites (priority-10 autoload-safety and priority-20 deactivation) so you understand what the bump activates. You change only the constant value and the two header lines — nothing else in this file.
- `docs-site/astro.config.mjs` — the Starlight `sidebar` array. This is the ground-truth slug source you verify every `DocsLinks` path against (see "DocsLinks slug set" below). Read it live; do not trust the slug list in this prompt if the live file disagrees — the live file wins.
- `site/web/app/plugins/section-editor-kit/tests/` — read one existing test class (e.g. an existing helper or admin test) to match the suite's PHPUnit conventions (namespace `SEK\Tests`, base class, `setUp` shape) before authoring your test.

## The four edits, precisely

### 1. Constant + SEK_VERSION bump (`section-editor-kit.php`)

Beside `define('SEK_VERSION', '1.0.0');`:

- Change `SEK_VERSION` to `'1.1.0'`.
- Add `define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`.

Keep the trailing slash on the base URL — the helper relies on it.

### 2. `sek_docs_url()` helper (`includes/helpers.php`)

Append, mirroring the `sek_text` shape exactly:

```php
if (! function_exists('sek_docs_url')) {
    /**
     * Build an absolute docs-site URL from a registry-supplied path.
     *
     * Joins SEK_DOCS_BASE_URL and $path (leading slash trimmed so the base
     * URL's trailing slash is the single separator), then runs the result
     * through the `sek_docs_url` filter so a self-hosting or enterprise site
     * can repoint docs. Mirrors sek_text()'s function_exists + in-body-filter
     * shape.
     *
     * @param string $path A DocsLinks path string, e.g. 'defining-sections/sek-yml'.
     * @return string An absolute docs-site URL.
     */
    function sek_docs_url(string $path): string
    {
        $url = SEK_DOCS_BASE_URL . ltrim($path, '/');
        return apply_filters('sek_docs_url', $url, $path);
    }
}
```

`ltrim($path, '/')` is load-bearing: it prevents a double slash when a caller passes a leading-slash path, and the PHPUnit suite asserts exactly this.

### 3. `\SEK\DocsLinks` registry (new file `includes/DocsLinks.php`)

A namespaced static class. One `public static function` per docs target, each returning a path string only (no domain, no leading slash). Plus `fieldTypeAnchor(string $type): string` for schema-stable per-field-type anchors. Shape:

```php
<?php

namespace SEK;

/**
 * Registry of docs-site path strings. The single source of truth for which
 * docs page a given surface links to. Path strings only (no domain) — callers
 * build the absolute URL through sek_docs_url(). Mirrors the Strings.php
 * static-method convention so a post-rewrite slug rename is a one-method edit.
 */
class DocsLinks
{
    public static function sekYml(): string
    {
        return 'defining-sections/sek-yml';
    }

    // ... one method per slug in the set below ...

    public static function fieldTypeAnchor(string $type): string
    {
        return 'reference/field-types-catalogue/#' . $type;
    }
}
```

Name each method descriptively in camelCase, evoking its slug (e.g. `configEditor()` → `defining-sections/config-editor`, `massMigration()` → `schema-evolution/mass-migration`). Use your judgement on the exact method names; the slug each returns is what matters and is what the tests assert.

### 4. Premium version-gate bump (`section-editor-kit-pro.php`)

- `define('SEK_PRO_REQUIRES_SEK_VERSION', '1.1.0');` (was `'1.0.0'`).
- Plugin-header lines `SEK requires at least: 1.1.0` and `SEK tested up to: 1.1.0` (were `1.0.0`).

Change nothing else. The duplicate `version_compare` predicate stays exactly as-is.

## DocsLinks slug set (verify every one against `astro.config.mjs` at runtime)

These slugs were confirmed against `docs-site/astro.config.mjs`'s Starlight `sidebar` at task-creation time. **Re-verify each against the live `astro.config.mjs` before you author the method** — read the sidebar array, confirm each `slug:` exists exactly as written, and if the live file disagrees, the live file wins (record the correction as a deviation). This two-level verify-at-authoring-plus-live-recheck discipline is prescribed by the `spec-assumption-verification` and `verify-framework-specifics-against-installed-source` lessons below.

Author one method per slug:

- `defining-sections/sek-yml`
- `defining-sections/config-editor`
- `defining-sections/config-and-yaml`
- `defining-sections/field-types`
- `reference/field-types-catalogue`
- `reference/configuration`
- `editing/editing-values`
- `editing/history-and-clipboard`
- `editing/live-preview`
- `editing/lost-values`
- `editing/composing-pages`
- `schema-evolution/mass-migration`
- `core-concepts/global-sections`

Plus `fieldTypeAnchor($type)` returning `reference/field-types-catalogue/#{type}`.

Also author a method for `defining-sections/global-sections-authoring` (confirmed in `astro.config.mjs`): Phase 4's premium Global Sections Help tabs will link to it, so including it now means later phases consume the registry rather than extend it. This is the registry's design intent — it is the one place every docs target lives.

If, while verifying against `astro.config.mjs`, you find a target a content phase clearly needs that is not in this list, add a method for it and note the addition in your handoff; the registry is meant to hold every target the plugin links to.

### The `fieldTypeAnchor` anchor-scheme gotcha (likely deviation — record your disposition)

`fieldTypeAnchor('map')` is specified to return `reference/field-types-catalogue/#map`, i.e. a `#{type}` fragment anchor on the catalogue page. **The `#{type}` scheme is provisional.** The catalogue page (`docs-site/src/content/docs/reference/field-types-catalogue.mdx`) currently exposes *category* headings (`## Text & input`, `## Media (WordPress)`, …), not per-field-type `#{type}` anchors — whether a per-type anchor exists depends on how the embedded `_generated/*.mdx` field partials render their own heading ids.

Before finalising `fieldTypeAnchor`, verify the `#{type}` scheme against the *built* catalogue anchors or the `_generated` partial heading ids (read `field-types-catalogue.mdx` and any `_generated` partials it imports; if a build is cheap, build the docs-site and inspect the emitted anchor ids). Do NOT verify against the visible category headings — those are not per-type anchors.

- If per-type `#{type}` anchors exist (or the `type.const` values from `section.schema.json` map cleanly to them), keep the scheme and note the evidence.
- If they do not exist yet, keep the `#{type}` scheme anyway (it is schema-stable and the registry absorbs a correction in one method when the docs rewrite settles the anchors), but **record the disposition explicitly as a deviation** in your handoff: what the catalogue currently exposes, what `fieldTypeAnchor` returns, and that the review trigger will re-verify post-rewrite.

Either way this is exactly the review trigger the spec names ("re-verify every registry slug against `astro.config.mjs` after the docs-voice rewrite"). Your job is to author against the settled source now and record the anchor-scheme disposition, not to leave a TODO.

## Tests (PHPUnit — both suites via `make test`)

Add a test class under the free plugin's `tests/` (match the existing suite's namespace and base-class conventions — read a sibling test first). Assert:

- `sek_docs_url('foo')` returns `http://localhost:4321/foo`.
- A `sek_docs_url` filter override changes the result (add a filter with `add_filter`, assert the overridden value, remove it in teardown).
- A leading-slash path does not double-slash: `sek_docs_url('/foo')` returns `http://localhost:4321/foo`.
- Each `DocsLinks` method returns its expected slug (one assertion per method).
- `DocsLinks::fieldTypeAnchor('map')` returns `reference/field-types-catalogue/#map`.
- `SEK_VERSION === '1.1.0'` and `SEK_PRO_REQUIRES_SEK_VERSION === '1.1.0'`.

The version-constant assertions are load-bearing for an acceptance criterion: "new premium against pre-helper free self-deactivates with the existing version-guard notice" only holds if both constants moved to `1.1.0` in lockstep. If the `SEK_PRO_REQUIRES_SEK_VERSION` constant is only defined when the premium plugin/suite is loaded, place that assertion where the premium suite runs (or guard it with `defined()`), so `make test` exercises it across both suites without a fatal in the free-only context.

## Lessons to apply

Read these lesson detail files (paths under `.context/praxis/lessons/`) and internalise them; they are prescribed for this task.

- **`wp-cross-plugin-hook-contract`** — the `SEK_PRO_REQUIRES_SEK_VERSION` bump touches the deliberately-duplicated `version_compare` between the priority-10 (autoload-safety) and priority-20 (user-visible deactivation) hooks. That duplication is intentional; consolidating it re-introduces the autoload fatal. You change only the constant value, not the gate structure. The version-bump is the mechanism that makes the existing gate the existence guard for `sek_docs_url()` — no new premium guard code is written.
- **`verify-framework-specifics-against-installed-source`** — verify the docs slugs and the `fieldTypeAnchor` anchor scheme against ground truth (`astro.config.mjs`, the built catalogue anchors, the `_generated/*.mdx` partials), not memory or a prose docs page. Read the live source; do not trust a WebFetch summary or this prompt's frozen list.
- **`spec-assumption-verification`** (two-level sub-pattern) — the slugs and anchor scheme are spec-author assumptions; verify them at authoring time, AND note that the substrate is itself consumed by future agents/phases, so the plan embeds a runtime re-verification review trigger. The `DocsLinks` registry is the one place a post-rewrite rename lands.

Baseline disciplines that also apply: `premium-suite-default-test` (make test must run BOTH suites unconditionally), `test-failures-never-out-of-scope` (a red `make test` — even "baseline" — fails the task; fix it or escalate, never pass with caveats), `agent-git-discipline` (no `git commit`).

## Verifying `dist/` is untouched

Before you finish, confirm you changed no compiled asset: `git diff --stat -- '**/dist'` must be empty. If it shows anything, you touched something you shouldn't have — revert it.

## Output

Return a summary of what you implemented (files created/changed, the DocsLinks method set and the slug each returns, the `fieldTypeAnchor` disposition, the test assertions added, and confirmation `dist/` is unchanged). Record any divergence from this prompt — especially the `fieldTypeAnchor` anchor-scheme disposition and any slug corrected against the live `astro.config.mjs` — in the Deviations section of your handoff, using the format in `.context/praxis/templates/handoff/generator-result.md`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
