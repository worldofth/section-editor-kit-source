# Phase 3 preview refactor — the classic-branch contract your theme codes against

This is the plugin-side API surface the classic theme must satisfy. It was landed by
Phase 3 (skt-3-1/3-2/3-3) and this task is its first live conformance test. Line numbers
are current as of task creation but treat them as advisory — read the current source
before relying on any one line (`handoff-runtime-read`). Namespace is `SEK` for all three
classes. Files:

- `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php`
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php`
- `site/web/app/plugins/section-editor-kit/includes/PreviewController.php`
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php`

## 1. Render-mode filter — the flip your theme owns

`SectionRenderer::renderMode()` (`SectionRenderer.php` ~line 75) reads:

```php
$mode = apply_filters('sek/render_mode', 'sage');
return $mode === 'classic' ? 'classic' : 'sage';
```

Default is `'sage'`. ONLY the literal string `'classic'` selects the classic path; any
other return collapses to `'sage'`. Your theme registers the flip in `functions.php`,
mirroring the `sek/theme_directory` precedent (`section-editor-kit.php` ~lines 25, 32):

```php
add_filter('sek/render_mode', function () { return 'classic'; });
```

The plugin does NOT register `sek/render_mode` anywhere — the classic theme is the sole
registrant. Both consumers expose a protected `renderMode()` seam
(`SectionRenderService.php` ~line 197, `PreviewController.php` ~line 374) that delegates to
the static primitive; tests override the seam, production reads the filter.

## 2. Classic per-section render — `callView` branch

`SectionRenderService::callView()` (~line 224) branches:

```php
if ($this->renderMode() === 'classic') {
    return $this->includeClassicTemplate($templatePath, $viewData);
}
return view($templatePath, $viewData)->render();
```

`includeClassicTemplate()` (~line 256):

1. `$file = SectionRenderer::resolveTemplateFile($templatePath);` — throws `\RuntimeException`
   on `null` (the try/catch in `renderSectionInstance()` decorates it as the same
   `sek-preview-error` / `Template render failed:` div the Sage path produces — no second
   error shape).
2. Extracts `$data = $viewData['data'] ?? []` and `$sekAttr = $viewData['sekAttr'] ?? ''`.
3. `ob_start()`, then `include $__file` **inside a static closure whose only parameters are
   `(string $__file, array $data, string $sekAttr)`** — there is no `extract()` of the whole
   array, and the included file cannot see `$this`, `$templatePath`, or any service
   internals. Returns `(string) ob_get_clean()`.

**Contract for your block templates:** exactly `$data` (array of section field values) and
`$sekAttr` (`''`, or ` data-section-id="{escaped-id}"` with a leading space) are in scope,
plus global WP functions and your theme helpers. Nothing else. **Your theme's own front-end
render loop must include block files the same way — passing only `$data` and `$sekAttr`** — so
the identical `blocks/<name>.php` renders whether reached via the theme loop or the plugin's
preview branch.

**templatePath → file mapping:** `blocks.hero` → `str_replace('.', '/', …) . '.php'` →
`<theme>/blocks/hero.php`. Single-level only. Base dir is
`apply_filters('sek/theme_directory', get_template_directory())`. Only the `blocks.` and
`sections.` prefixes are allowed (see §4).

## 3. Classic full-page render — `renderTemplate` branch

`PreviewController::renderTemplate()` (~line 379) branches to `renderClassicTemplate($post)`
(~line 429), which:

- Builds candidates `['page.php','singular.php','index.php']` for pages, or
  `['single.php','singular.php','index.php']` for everything else.
- Resolves via `locateClassicTemplateFile()` (~line 458), a thin one-line wrapper over
  `locate_template($templates)` (a skt-3-3 testability seam mirroring `createAssetLoader()`).
- If it resolves to `''`, returns `''` (no fatal). Otherwise:
  `ob_start(); load_template($file, false); return (string) ob_get_clean();`
  (`load_template(..., false)` not `require_once`, so repeat previews in one request re-render.)

**CRITICAL difference from Sage:** the classic branch does **NOT**
`view()->share('_sek_data', …)`. There is no share-equivalent for raw `load_template()`.
Your classic `page.php`/`single.php`/`index.php` must fetch its own section data by calling
the plugin primitive directly — `sek()->getData(get_the_ID())` — which transparently reads
whichever `SectionRenderer::setOverride()` value the preview lifecycle has set. The preview
callers (`renderFullPage()` ~line 128, `renderPopupPage()` ~line 186) call `setOverride()`
before `renderTemplate()` and `setupPostContext($post)` first (priming the loop / `$wp_query`
globals), then `clearOverride()` in a `finally`.

**Envelope obligations (load-bearing):** your `page.php`/`index.php` must emit a full HTML
document with `wp_head()` and `wp_footer()`, and must contain a **literal `</body>`**.
`injectDetectionWarnings()` and `injectPreviewScripts()` both anchor on
`str_replace('</body>', …)` (~line 323). If the classic output lacks a literal `</body>`
(or omits `wp_footer()`), both injectors silently no-op — you lose the unmigrated-section
detection warning AND the live-reload preview script, with no error. `renderPopupPage()`
deliberately does not inject the preview script (static popup); that asymmetry is caller-side
and identical in both modes.

## 4. Traversal hardening — `resolveTemplateFile`

`SectionRenderer::resolveTemplateFile(string $templatePath): ?string` (~line 98) returns an
absolute `.php` path or `null` (pure, no include). Five-part gate, in order, every check
load-bearing:

1. **Allow-prefix** — must start with `blocks.` or `sections.` (`ALLOWED_PREFIXES`,
   `SectionRenderer.php` line 7), else `null`.
2. **Dangerous-token rejection** — rejects `..`, a leading `/`, a leading `\`, or a null
   byte `\0`. Checked before any filesystem call, and re-checked on the derived path.
3. **realpath-under-base** — both `$themeDir` (`sek/theme_directory` filter, rtrim'd) and the
   candidate are `realpath()`'d; a non-existent path → `null`; the resolved candidate must
   `str_starts_with($resolvedBase . DIRECTORY_SEPARATOR)` (so `/theme-evil` cannot pass a
   `/theme` base). realpath resolves symlinks before this check.
4. **is_file** — rejects directories.
5. **.php-only** — case-insensitive extension check; anything but `php` → `null` (catches a
   symlink resolving to a non-`.php` target).

Your theme's front-end loop should reuse the plugin's gate — call
`\SEK\SectionRenderer::isAllowedPath($templatePath)` and resolve through
`resolveTemplateFile()` (or `is_file()` on the resolved path) rather than hand-rolling a
second, weaker check. A raw `include` of an unvalidated `templatePath` re-opens the traversal
hole the gate closes.

Note the full-page path (§3) uses WP-native `locate_template()`/`load_template()` against the
real active theme and does **not** route through `resolveTemplateFile()` or honour
`sek/theme_directory` — the per-section branch (§2) is the one that uses the gate.

## 5. Bootstrap accessor

`sek()` (`section-editor-kit.php` ~line 39) returns the `\SEK\SectionRenderer` accessor with
`getData($postId)` (~line 169), `imageTag()` (~line 199), `imageUrl()` (~line 208),
`setOverride()` (line 13), `clearOverride()` (line 18). These are plain WP-core-callable
from a classic theme — no Acorn/Blade dependency.
