# Code Review: wordpress-integration - Phases 3-6 (Sage Theme + Plugin Skeleton + Config Resolution + Data Persistence)

## Summary

Phases 3 through 6 take the Docker/Bedrock infrastructure from phases 1-2 and build the complete WordPress plugin on top of it. Phase 3 scaffolded a Sage theme (no customization, just installation and activation). Phase 4 created the plugin skeleton with asset enqueuing via Vite manifest, classic editor forcing, and the meta box DOM structure. Phase 5 built the config resolution system using symfony/yaml to load component YAML files referenced from post-type composition files, with a `main.yaml` fallback chain. Phase 6 added data persistence via `_cf_sections` post meta with nonce verification, capability checks, and JSON validation.

Two deviations were recorded. Session 20 (wi-5-3a) fixed Tailwind utility classes leaking into WordPress admin layout by scoping utilities under `.cf-section-editor` and adding `@source not` exclusions. Session 21 addressed runtime issues with Radix portal scoping, background color inheritance, and CSS cascade conflicts between WordPress admin stylesheets and Tailwind layers.

The React-side changes are concentrated in the CSS isolation strategy (scoped preflight, scoped utilities, WordPress overrides file) and a new `PortalContainerContext` that ensures Radix portals render inside the scoped container rather than `document.body`. All 832 JavaScript tests continue passing, and the browser-verified round-trip confirms data persistence works end-to-end.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor/wp-component-editor.php` | +61 new | WARN |
| `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` | +89 new | PASS |
| `site/web/app/plugins/wp-component-editor/includes/MetaBox.php` | +56 new | WARN |
| `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` | +56 new | PASS |
| `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` | +54 new | PASS |
| `site/web/app/plugins/wp-component-editor/composer.json` | +15 new | PASS |
| `site/web/app/plugins/wp-component-editor/composer.lock` | +247 new | PASS |
| `site/web/app/plugins/wp-component-editor/configs/components/*.yaml` | +651 new | PASS |
| `site/web/app/plugins/wp-component-editor/configs/post-types/main.yaml` | +4 new | PASS |
| `src/App.tsx` | +21/-12 | PASS |
| `src/contexts/PortalContainerContext.tsx` | +29 new | PASS |
| `src/css/preflight.css` | +230 new | PASS |
| `src/css/wp-overrides.css` | +25 new | PASS |
| `src/index.css` | +34/-25 | PASS |
| `src/components/ui/dialog.tsx` | +5/-1 | PASS |
| `src/components/ui/popover.tsx` | +4/-1 | PASS |
| `src/components/ui/select.tsx` | +4/-1 | PASS |
| `vite.config.ts` | +7 | PASS |
| `eslint.config.js` | +1/-1 | PASS |
| `package.json` | +1 | PASS |
| `site/web/app/themes/sage/*` (scaffolded) | ~9800 new | PASS |

## Issues by Severity

### Critical

No critical issues found.

### High

**H1: MetaBox renders hidden input with single-quoted `value` attribute containing `esc_attr()` output**

In `MetaBox.php` line 42, the hidden input uses single-quoted attribute syntax:

```php
echo '<input name="' . esc_attr($fieldId) . '" type="hidden" value=\'' . $savedValue . '\'>';
```

The `$savedValue` is passed through `esc_attr()` at line 38, which converts `"`, `&`, `<`, `>` to HTML entities. However, `esc_attr()` does not escape single quotes into `&#039;` by default in all WordPress configurations. If the JSON data ever contains a literal single quote (which is valid JSON string content), the attribute would break. While `json_encode` itself converts single quotes to `\u0027` in string values, the round-trip path is: saved JSON from `$_POST` -> `wp_unslash` -> `update_post_meta` -> `get_post_meta` -> `esc_attr` -> HTML output. The `wp_unslash` step means the stored value is raw JSON, and any single quotes in JSON string values would pass through `esc_attr()` unescaped for the single-quoted attribute context.

WordPress's `esc_attr()` actually does encode single quotes as `&#039;` since WordPress 2.8, so this is safe in practice. However, using double-quoted attributes with `esc_attr()` is the idiomatic WordPress pattern and would be more defensive:

```php
echo '<input name="' . esc_attr($fieldId) . '" type="hidden" value="' . $savedValue . '">';
```

This is marked High rather than Critical because `esc_attr()` does handle single quotes in modern WordPress, but the non-idiomatic quoting pattern could mislead future maintainers into thinking `esc_attr()` isn't needed for single-quoted attributes.

### Medium

**M1: Multiple MetaBox instantiations per request in `wp-component-editor.php`**

The main plugin file creates a new `MetaBox` instance in three separate hook callbacks (lines 36, 41, 54). Each `add_meta_boxes` call, each `edit_form_after_title` call, and each `admin_enqueue_scripts` call creates its own `new \WCE\MetaBox($configLoader, $postMeta)`. While `MetaBox` is lightweight, the `hasConfig()` check in the `admin_enqueue_scripts` callback (line 55) triggers `ConfigLoader::loadForPostType()`, which reads and parses YAML files from disk. This means YAML files are parsed twice per post edit screen: once for the enqueue check and once for the `edit_form_after_title` render.

This is a minor performance concern since YAML parsing with symfony/yaml is fast and the files are small, but the pattern could be improved by either caching the config result in `ConfigLoader` or instantiating `MetaBox` once at the top level.

**M2: ConfigLoader has no path traversal protection on component handles**

In `ConfigLoader::loadComponent()` (line 52), the `$handle` is interpolated directly into a file path:

```php
$path = $this->baseDir . '/configs/components/' . $handle . '.yaml';
```

The `$handle` values come from the `sections` array in post-type YAML files, which are files on disk written by the developer. This is not user-controlled input in normal operation, so the risk is low. However, if a post-type YAML file contained `handle: ../../wp-config` as a section reference, the loader would attempt to read `configs/components/../../wp-config.yaml`, which resolves outside the configs directory. Since the file must have a `.yaml` extension and `file_exists` would need to find it, exploitation would require a maliciously crafted YAML config file already present on disk. This is defense-in-depth territory rather than a practical vulnerability.

**M3: `edit_form_after_title` renders even when no config exists (empty state message)**

The `edit_form_after_title` hook at line 40-43 calls `$metaBox->render($post)` unconditionally for every post type. When no config exists, it outputs the empty-state message div. Meanwhile, the `admin_enqueue_scripts` hook at line 45-57 has a `hasConfig()` guard that skips asset enqueuing when no config is available. This means the empty-state message appears on every post type's edit screen, including any custom post types that have nothing to do with the component editor. The nonce field (`wp_nonce_field`) is also rendered on every post edit screen regardless of whether the editor is relevant.

The spec does say "When no config exists, show empty-state message," but in practice this should probably be gated by post types that the component editor is configured for, or at minimum only shown when a `main.yaml` fallback exists.

**M4: Naming mismatch between file reference and component handle for tabs**

In `main.yaml`, the tabs component is referenced as `tabs`, which maps to `configs/components/tabs.yaml`. However, inside `tabs.yaml`, the component handle is `tabs_container`. The ConfigLoader design uses the file name (from `main.yaml` sections list) to locate the YAML file, then the internal handle is passed to the React app. This works correctly, but the indirection between the reference name (`tabs`) and the runtime handle (`tabs_container`) could confuse maintainers. A developer looking at the React editor and seeing `tabs_container` would need to know to search for `tabs.yaml`, not `tabs_container.yaml`.

This is a design trade-off rather than a bug. The original dev harness YAML files probably used `tabs_container` as the handle, and the file was named `tabs.yaml` for brevity. Consistency between file names and handles would be clearer but is a naming preference.

### Low

**L1: `showcase.yaml` copied but not referenced in `main.yaml`**

The `showcase.yaml` component file (559 lines, the full field showcase from the dev harness) is present in `configs/components/` but not listed in `main.yaml`. This means it's deployed to the plugin but never loaded in WordPress. This is harmless since it's a development/testing component, but it adds unnecessary bulk to the plugin. It could be useful for testing new post-type configs, so keeping it is reasonable.

**L2: Build output warning for chunk size**

The production build produces a 637 KB JavaScript bundle (195 KB gzipped), which triggers Vite's chunk size warning. This isn't a phases 3-6 regression; the bundle size is inherent to the React app's full field system. For a WordPress admin screen that loads once per page edit, this is acceptable. Code splitting could be a future optimization if the plugin grows.

**L3: `WCE_VERSION` is hardcoded to `1.0.0` in the plugin file**

The version constant `WCE_VERSION` at `wp-component-editor.php` line 22 is used as the cache-busting parameter for enqueued assets. Since the plugin uses Vite's manifest with hashed filenames, the version string is less important for cache invalidation. However, having a static version means CSS/JS registered with `wp_enqueue_script`/`wp_enqueue_style` will use `?ver=1.0.0` permanently. This is cosmetic since the actual file URLs contain content hashes.

**L4: No `deactivation_hook` or `uninstall.php` in plugin**

The plugin registers hooks on activation (classic editor, meta boxes, post meta) but has no deactivation or uninstall cleanup. For a custom-built plugin that won't be distributed, this is fine. If the plugin is ever shared, it should clean up registered meta and options on uninstall.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` succeeds |
| Lint | PASS | `npm run lint` succeeds |
| Tests | PASS | 832/832 passing |
| Build | PASS | Assets output to plugin dist/ (77 KB CSS, 637 KB JS) |
| Browser verification | PASS | Sessions 19-24 confirmed rendering and round-trip |

## What's Good

The CSS isolation strategy is well-engineered. The three-layer approach (scoped preflight in `preflight.css`, scoped utilities via `.cf-section-editor { @tailwind utilities; }`, and surgical WordPress overrides in `wp-overrides.css`) demonstrates a mature understanding of CSS cascade mechanics. The `@source not` directives reduced the CSS bundle from 271 KB to 77 KB, which is a meaningful improvement. The documentation in `wp-overrides.css` explaining the cascade conflict and the approach is excellent and will help future maintainers understand why these overrides exist.

The `PortalContainerContext` is a clean solution to a real WordPress embedding problem. Radix portals rendering to `document.body` would be invisible in a scoped CSS environment, and the context-based approach means any future Radix components with portals just need to call `usePortalContainer()`. The three affected components (dialog, popover, select) were all updated consistently.

The PHP classes follow a clean separation of concerns. `ConfigLoader` handles YAML parsing and resolution, `MetaBox` handles DOM rendering, `PostMeta` handles WordPress meta API, and `AssetLoader` handles Vite manifest reading and wp_enqueue calls. Dependency injection (ConfigLoader and PostMeta into MetaBox) makes the code testable, which will pay off in Phase 7.

The PostMeta save flow implements all the standard WordPress security checks: nonce verification, autosave/revision guards, capability check, and JSON validation before persisting. The decision to use `wp_unslash` without `sanitize_text_field` (which would destroy JSON) shows good understanding of WordPress data handling.

The deviation sessions (20 and 21) are well-documented and represent genuine discoveries that couldn't have been predicted before testing in WordPress. The Tailwind-in-WordPress isolation problem is a known challenge, and the final approach (keep Tailwind standard, fix conflicts surgically) is pragmatic and maintainable.

## Recommendations

The H1 issue (single-quoted attribute for the hidden input value) should be addressed by switching to double-quoted attributes. This is a one-line change in `MetaBox.php` line 42 and aligns with idiomatic WordPress output patterns.

The M1 concern (multiple MetaBox instantiations) is worth addressing in Phase 7 when the plugin is being tested. Adding a simple cache to `ConfigLoader::loadForPostType()` (e.g., a `private array $cache = []` keyed by post type) would eliminate redundant YAML parsing.

The M3 issue (empty-state message on all post types) may need reconsidering. The current behavior shows a "no config found" box on every post type including ones that have nothing to do with the component editor. This could confuse users editing WooCommerce products or other custom post types. A simple fix would be to only render the empty state when the `configs/post-types/` directory has at least one YAML file, or to add a `supportedPostTypes()` method.

The M4 naming mismatch (file name `tabs` vs handle `tabs_container`) is worth normalizing for consistency, though it's cosmetic.

All other issues are low severity and can be addressed opportunistically.

## Recommendation: APPROVE

The implementation is solid across all four phases. The PHP plugin follows WordPress conventions with proper security practices (nonce verification, capability checks, escaping). The CSS isolation strategy is well-thought-out and battle-tested through browser verification. The config resolution system works as specified with proper fallback chain and error handling. Data persistence was verified end-to-end with both simple and nested data structures.

The one High-severity issue (H1) is a coding style concern rather than a functional bug, since `esc_attr()` does handle single quotes correctly. The Medium issues are all improvement opportunities rather than defects. The implementation is ready to proceed to Phase 7 (PHP Testing), which will add automated test coverage for the PHP code written in these phases.
