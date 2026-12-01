# Current State — Files the SectionRenderService Extraction Touches

This static-context briefing names the verbatim API surface and current code shape of every file `wpi-2-1` will read, modify, or mirror. Read this file before opening any source. The plan's snapshot ("PreviewController.php:37-100") is stale; the file is 488 lines and has three distinct render paths. Pin reality from here.

All paths are relative to the project root `/data/projects/wp-component-editor/`.

## 1. `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`

The file you refactor. It is the only current consumer of inline section-rendering logic. The class lives in the `WCE\` namespace.

### `handleTemplateRedirect()` (lines 37-123) — auth + dispatch

Reads `wce_preview_post_id` and `wce_preview_mode` query vars; enforces `is_user_logged_in()` + `wp_verify_nonce($nonce, 'wp_rest')` + `current_user_can('edit_post', $postId)`; reads the JSON request body; dispatches to one of three render paths based on `$mode`:

- `mode === 'popup'` → `renderPopupPage($postId, $sectionId, $templatePath, $values)`
- `mode === 'fragments'` → `renderFragments($postId, $data['sections'], $includeEnvelope)`
- otherwise (`full`) → `renderFullPage($postId, $valuesRecord)`

This dispatcher stays. The auth + nonce + JSON-body logic is the controller's responsibility; the service does not duplicate it.

### `renderFullPage(int $postId, array $valuesRecord): void` (lines 125-149)

Loads `get_post($postId)`, sends `Content-Type: text/html`, calls `setupPostContext($post)`, sets `SectionRenderer::setOverride($postId, $valuesRecord)`, then calls `renderTemplate($post)` to produce the full Sage template HTML, then `injectPreviewScripts($html, $postId)`, then echoes. Finally clears the override.

This path renders the FULL Sage template (with `view($template)->render()` where `$template` is `'page'` or `'single'`). The service does NOT replace this; full-theme rendering needs WP's post context + the Sage layout + asset enqueuing, which all remain in PreviewController.

### `renderPopupPage(int $postId, string $sectionId, string $templatePath, array $values): void` (lines 181-220)

Same shape as `renderFullPage()` but with a single section patched into the stored record via `patchSectionInRecord` (lines 239-290) before the override+render. No `injectPreviewScripts` call (popup is static).

This path also renders the FULL Sage template. The service does NOT replace it; the patching logic + full-template render stays in PreviewController.

### `renderFragments(int $postId, array $sections, bool $includeEnvelope = false): void` (lines 369-421)

**This is the load-bearing path the service extracts from.** It iterates `$sections` (an array of `{id, templatePath, values}` triples from the React preview client) and for each entry:

1. Validates `$id` and `$templatePath` are present.
2. Calls `SectionRenderer::isAllowedPath($templatePath)` — if false, builds a `wce-preview-error` div for that id.
3. Otherwise calls `$this->renderFragmentView($templatePath, $values)` (line 423: `return view($templatePath, ['data' => $values])->render();`), wraps it in `<div data-section-id="...">`, and stores the result keyed by `$id`.
4. On `\Throwable` from the render, builds a `wce-preview-error` div.

After the loop, optionally appends an `envelope` (head/footer via `renderEnvelope`, lines 439-467) and JSON-encodes `{fragments: {...}, envelope?: {...}}`.

**The service must take over the per-section render-and-decorate primitive AND must offer a higher-level entry point that walks the post's config tree to find every section instance (no externally-supplied sections array). The new REST route in `wpi-2-2` consumes the higher-level entry point.**

### `renderFragmentView(string $templatePath, array $values): string` (lines 423-426)

A one-line helper: `return view($templatePath, ['data' => $values])->render();`. This is the unit primitive — it IS the work the service centralises. After the refactor, this method either calls into the service or is removed entirely and its call site in `renderFragments()` calls the service directly.

### `renderTemplate(\WP_Post $post): string` (lines 359-367)

Renders the FULL Sage page or single template (the theme wrap). Uses `view($template)->render()` where `$template` is `'page'` or `'single'`. Calls `view()->share('_wce_data', $renderer->getData($post->ID))` first so the Blade template can read the stored sections from a Blade variable. This path is NOT extracted — `renderFullPage` and `renderPopupPage` both depend on it for the theme-wrap render.

### What stays in PreviewController

- `handleTemplateRedirect` (dispatch + auth)
- `renderFullPage` (full theme wrap)
- `renderPopupPage` + `patchSectionInRecord` + `patchSectionRecursive` (popup full-theme-wrap path)
- `injectPreviewScripts` (preview-reload script injection)
- `renderTemplate` (the full Sage page/single render)
- `renderEnvelope` (wp_head/wp_footer capture for the optional envelope key)
- `setupPostContext`
- `sendHeader` / `readInput` / `terminate` / `getNonceHeader`
- `registerRewriteRule`, `registerQueryVars`, `onActivation`

### What changes in PreviewController

- `renderFragments` is rewritten to consume the service for the per-section render primitive (and keep its own per-id keying + error-wrapping decoration).
- `renderFragmentView` is REMOVED — its body moves into the service. Per lesson `refactors-replace`, do not leave it as a thin pass-through.

## 2. `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php`

The data-loader sibling class — `WCE\SectionRenderer`. Its public surface:

```php
namespace WCE;

class SectionRenderer
{
    public const ALLOWED_PREFIXES = ['blocks.', 'sections.'];

    public static function setOverride(int $postId, array $valuesRecord): void
    public static function clearOverride(?int $postId = null): void
    public static function isAllowedPath(string $templatePath): bool

    public function getData(int $postId): array               // reads override OR _wce_data meta
    public function imageTag(string|int|null $attachmentId, string $size = 'full', array $attr = []): string
    public function imageUrl(string|int|null $attachmentId, string $size = 'full'): string
}
```

`SectionRenderer` is NOT a renderer — it is the post-meta loader and override registry plus an asset-helper bag. Its `getData($postId)` reads the override registry first (set by PreviewController) and falls back to `get_post_meta($postId, '_wce_data', true)` (JSON-decoded). The override registry is how `renderFullPage` / `renderPopupPage` inject the React-side proposed values into the Blade `_wce_data` Variable without touching post meta.

The new `SectionRenderService`:

- Reuses `SectionRenderer::isAllowedPath()` as the path gate (static method, no instance dependency).
- Reuses `SectionRenderer::getData()` to load the post's values record when no `$valuesRecord` is passed in by the caller, OR accepts the values record from the caller (the REST route's body in `wpi-2-2`).
- Does NOT depend on the override registry — that registry exists for the full-page Blade-rendering path which the service does not replace.

## 3. `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`

The config-tree source. Public methods relevant to the recursive descent:

```php
namespace WCE;

class ConfigLoader
{
    public function __construct(string $themeDir)
    public function getSection(string $handle): ?array
    public function getPostTypeConfig(string $postType): ?array
    public function getPostTypeHandles(): array
    public function getConfigForPostType(string $postType): ?array        // ← the entry point
    public function getGlobalContentTypeConfig(): ?array
}
```

`getConfigForPostType($postType)` returns the assembled (resolved) post-type config, with `fields` as the top-level field list. Each field entry has a `type` discriminator (`sections`, `children`, `tabs`, `text`, etc.) plus per-type per-field structure. The recursive descent looks at `type` at every level to decide whether to recurse and how.

Bootstrap injects a single `\WCE\ConfigLoader` instance at `wp-component-editor.php:24`:

```php
$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));
```

The new `SectionRenderService` is constructor-injected with the `ConfigLoader` instance so it can resolve a post's config at render time. Bootstrap instantiates `SectionRenderService` after `ConfigLoader` is in scope (analogous to how `RestController` is instantiated with `ClipboardRepository` at line 34, and `MetaBox` is instantiated with `ConfigLoader` at line 26).

## 4. Recursive descent — premium plugin's canonical pattern (DO NOT IMPORT, MIRROR)

The premium plugin already implements a recursive config-tree descent for section-scoped migrations at:

```
site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php
```

Its shape is the canonical reference. Quoted excerpt:

```php
namespace WCEPro\Migrations;

final class SectionDescent
{
    public static function collectSectionInstances(
        array $data,
        array $configFields,
        string $targetHandle
    ): array {
        $results = [];
        self::descendFields($configFields, $data, $targetHandle, [], $results);
        return $results;
    }
    // ... private descendFields / descendField etc. recursive helpers, driven by
    //     $field['type'] at every level: 'sections', 'children', 'tabs', etc.
}
```

**You MUST NOT import from `WCEPro\` into the free plugin.** Cross-plugin imports must go free→premium, not the other way (lesson `wp-cross-plugin-hook-contract`). Instead, the new `SectionRenderService` carries its own private descent helpers that mirror `SectionDescent`'s shape. The walkers don't share code — parity is on visited-set behaviour, not on implementation.

If you find yourself wanting to factor the descent into a shared module so the free plugin's `SectionRenderService` and the premium plugin's `SectionDescent` use one walker, **STOP** — that is a larger architectural change outside this task's scope. Record it as a deviation candidate for the phase review to consider. For now: two independent walkers, symmetric in visited-set behaviour, each in its owning plugin.

When the new walker visits a field whose `type === 'sections'`, it iterates that field's section instances from the values tree at the corresponding path. At each section instance, it renders the section via `view($templatePath, ['data' => $values])->render()` (the unit primitive moved from PreviewController) and appends the rendered HTML to the accumulator. Section instances may themselves contain nested wrappers (`children`, `tabs`) — descend into those too, the same way `SectionDescent` does.

The walker does NOT enumerate "places sections can live" (e.g., hardcoded `page_tabs.content_tab.content[]` paths). It is purely config-driven.

## 5. Existing tests — `site/web/app/plugins/wp-component-editor/tests/`

- `PreviewControllerTest.php` — the existing PHPUnit suite covering `handleTemplateRedirect`, the three modes, and the per-section render logic of `renderFragments`. Per the spec's acceptance criterion ("Existing PHPUnit preview-controller suite continues to pass without modification"), this file MUST pass byte-identical after your refactor. Do not modify it. If a test breaks, the refactor has a behaviour regression — fix the production code, not the test.
- `SectionRendererTest.php` — covers the data loader.
- New file you author: `SectionRenderServiceTest.php` — covers the new service in isolation. See the prompt's Testing section for the required test methods.

The PHPUnit bootstrap is at `tests/bootstrap.php`. Tests run via `make test` against the `wordpress_test` MySQL database inside the `wce_free_php_cli` Docker container. The php-evaluator template's mandatory Docker preflight (`make up && make isAccessible`) covers the bring-up.

## 6. Bootstrap (`wp-component-editor.php`) — instantiation site

Current state (relevant lines):

```php
$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));
// ...
$sectionRenderer = new \WCE\SectionRenderer();
$previewController = new \WCE\PreviewController();
// ...
```

After your refactor:

```php
$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));
// ...
$sectionRenderer = new \WCE\SectionRenderer();
$sectionRenderService = new \WCE\SectionRenderService($configLoader, $sectionRenderer);
$previewController = new \WCE\PreviewController($sectionRenderService);
// ...
```

`PreviewController`'s constructor accepts the service as its single dependency (currently the class has no constructor — add one). `wpi-2-2` will extend `RestController` similarly to consume the same service instance. The Bootstrap-level instantiation is the only mutation point in `wp-component-editor.php`.
