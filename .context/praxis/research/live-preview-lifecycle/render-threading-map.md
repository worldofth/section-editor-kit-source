# Render Entry-Point Map & `$sekAttr` Threading Research

Research artefact for spec `live-preview-lifecycle`, Phase 2 (create-spec research). Produced 2026-07-15 by a codebase-exploration agent. Line references are as of commit c2febb3b.

## 1. Definitive map of section-template render entry points

There are **exactly three PHP code sites that invoke `view($templatePath, ['data' => …])`** on a section template, plus **one Blade `@include($templatePath, …)`**. Everything else funnels into these. All paths currently attach `data-section-id` via an outer wrapper `<div>`, never on the template's own root.

### The threading points (where `'sekAttr' => $attr` must be added)

| # | Entry point | File:line | Current id mechanism | Context |
|---|---|---|---|---|
| A | `SectionRenderService::renderSection()` | `section-editor-kit/includes/SectionRenderService.php:63` | none — raw inner HTML; caller (`renderFragments`) wraps it | **Fragments** (live preview incremental) |
| B | `SectionRenderService::renderSectionInstance()` | `section-editor-kit/includes/SectionRenderService.php:165` | none — raw HTML concatenated, `sek-preview-error` div on failure (no id) | **REST `render-content`** (non-preview: Yoast etc.) — `$sekAttr = ''` always |
| C | `partials/sek-section.blade.php` `@include($section['templatePath'], …)` | `sage/resources/views/partials/sek-section.blade.php:14` | wrapper `<div data-section-id="{{…}}">` at line 13 | **Full-page preview, popup, AND live pages** (shared partial) |

`SectionRenderer::imageTag`/`imageUrl` are media helpers, not section renders.

### Caller chains

- **`renderFullPage`** (`PreviewController.php:129`) → `renderTemplate` (`:363`) → `view($template)->render()` (`:370`, `$template` = `page`|`single`) → `content-page.blade.php:9` / `content-single.blade.php:18` → `partials/sek-sections.blade.php:3` → **point C**.
- **`renderPopupPage`** (`PreviewController.php:185`, mass-migration static single-section preview) → identical `renderTemplate` path → **point C**. Uses `patchSectionInRecord` (`:243`) to splice one section into the stored record; does **not** call `injectPreviewScripts`.
- **`renderFragments`** (`PreviewController.php:373`) → `renderFragmentView` (`:445`) → **point A**. Wraps result in `<div data-section-id="…">` at `:398`; disallowed-path/exception produce `sek-preview-error` divs that already carry `data-section-id` (`:389`, `:402`).
- **REST `POST /sek/v1/render-content/{postId}`** → `RestController::handleRenderContent` (`section-editor-kit/includes/RestController.php:260`, route registered `:107`) → `SectionRenderService::render()` (`:272`) → recursive `descendFields` (`:198`) → **point B** per instance. No theme wrap, no id wrapper.
- **Live front-end pages**: WP renders `page`/`single` → `content-page`/`content-single` → `sek-sections` → **point C**. `$_sek_data` is **not** shared on live pages, so the partials fall back to `sek()->getData(get_the_ID())` (post meta). `sek()` helper = `section-editor-kit.php:38`, returns `\SEK\SectionRenderer`.

### The recursive re-entry: global sections (premium)

`partials/sek-section.blade.php:1-11` — when `$section['handle'] === '__global_wrapper__'`, fires `do_action_ref_array('sek/render_global_section', [&$resolvedSections, $uniqueId])`. Handler: **`section-editor-kit-pro/includes/Bootstrap.php:116-127`** — `GlobalSectionsRepository::find($uniqueId)`, deep-clones `section_data`, assigns into `$resolvedSections` by reference. The partial then `@foreach … @include('partials.sek-section', …)` (`:9-11`) — **recursively re-enters point C**. `$sekAttr` threading in the partial automatically covers global-section children. Orphan (row gone) → `$resolvedSections` stays `[]` → silently skipped.

Spec decision: resolved global children receive `$sekAttr = ''` even in preview (only the tracked `__global_wrapper__` instance carries an anchor).

### Paths ruled out (not section renders)

- **`renderEnvelope`** (`PreviewController.php:468`) — emits `wp_head()`/`wp_footer()` only; **superseded by popup mode (ifm-7.6-6)**; client no longer sends `include_envelope`. Dead code — spec removes it.
- Pro `handleMigrationsPreview` (`section-editor-kit-pro/includes/RestController.php:1631`) and `SectionDescent` — data-only (pending-change diffs), no Blade render.
- oembed (`ConfigTransformer.php:664,1176`) — a field type, not a section template.
- No WP_CLI section render; no `the_content` filter injecting sections.

## 2. Granularity answer: TOP-LEVEL sections only

The fragment/id system addresses top-level section instances only. Nested sections (children / repeater-of-sections / tabs-within-a-section) do NOT get their own fragment entries or `data-section-id`; they render inside their parent's fragment. Evidence:

- `usePreview.ts:143-176` builds `allSections` / `dirtySectionIndices` / `msg.sections` / `allSectionIds` exclusively from `walkSectionArrays(values, …)`.
- `walkSectionArrays` (`src/lib/valuesRecord.ts:29-46`): iterates `Object.entries(obj)`; on a **section array** (`isSectionArray`) it calls the visitor and **stops** — it does not descend into the section elements' `.values`. It only recurses into plain objects (tabs/compound wrappers). Consequence: sections reachable through plain-object containers (`page_tabs.content_tab.content[]`) count as top-level; sections stored inside another section instance's `values` are absent from `msg.sections` and `allSectionIds`.
- `PreviewSectionData` (`src/preview/types.ts:1-12`) = `{id, templatePath, handle, values}`; `values` is the whole nested subtree, so a parent fragment carries its children's data inside it.
- PHP mirror: `SectionRenderService::descendFields` (`:257-265`) renders the parent instance then recurses into nested fields, concatenating child HTML — but only the top-level iteration emits an id wrapper today.

**Implication:** `$sekAttr` threading and the `sekInit` lifecycle apply per top-level section only.

## 3. Preview-context detection — recommendation

| Signal | Where set | full? | popup? | fragments? | live? |
|---|---|---|---|---|---|
| `SectionRenderer::$overrides` (static) | `setOverride` at `PreviewController.php:143` (full) & `:214` (popup) | ✅ | ✅ | ❌ | ❌ |
| `$_sek_data` view-shared | `renderTemplate` `:368` | ✅ | ✅ | ❌ | ❌ |
| `get_query_var('sek_preview_mode')` | rewrite `sek-preview/(\d+)/(full\|fragments\|popup)` (`:7-8,36-37,85`) | `'full'` | `'popup'` | `'fragments'` | `''` |

**Recommendation (adopted by spec):**
- **Point C (Blade partial):** gate on a new static predicate `SectionRenderer::isPreviewContext()` returning `!empty(self::$overrides)`. Set precisely around `renderTemplate` for both full-page and popup, cleared in `finally` blocks (`:150`, `:221`); pure static call, Blade-readable (the partial already calls `\SEK\SectionRenderer::isAllowedPath(...)` at line 12); no routing dependency; existing unit-test coverage of the override mechanics.
- **Point A (fragments):** no predicate needed — `renderFragments` owns the id; thread `$sekAttr = ' data-section-id="' . esc_attr($id) . '"'` directly.
- **Point B (REST render-content):** always `$sekAttr = ''` (Yoast/live consumer, must stay id-free).
- **Popup counts as preview context** (calls `setOverride`); id emission there is harmless (no reload script injected).
- **Envelope:** N/A — dead code, remove.

## 4. Detection-seam locations

- **(a) Fragments:** inside `PreviewController::renderFragments` (`:396-407`), immediately after `renderFragmentView` — `str_contains($html, 'data-section-id="'.$id.'"')`; on miss, apply the legacy wrapper fallback + warning. The loop already owns `$id`.
- **(b) Full-page:** finest seam is the Blade partial branch (`sek-section.blade.php:12-15`), or one level up in `renderFullPage` after `renderTemplate` returns (`PreviewController.php:146`, before `injectPreviewScripts` at `:147`) by scanning for every expected id from the values record.

## Surprises the spec accounts for

1. **Two independent render engines**: fragment path (point A) and full-page path (point C) build the wrapper in different places (PHP concat vs Blade div). Both must migrate in lockstep or DOM diverges between initial render and incremental updates.
2. **A third, non-preview engine exists**: `SectionRenderService::render()`/`renderSectionInstance()` (point B) is a separate recursive-descent walker feeding Yoast. `$sekAttr=''` there. Three parallel tree-walkers exist overall (`descendFields`, pro `SectionDescent::collectSectionInstances`, the Blade `@foreach`).
3. **Global-section children removal hazard**: resolved global children currently get `data-section-id` wrappers but are NOT in `allSectionIds`, so `preview.ts`'s "remove sections not in allSectionIds" (`:114-121`) can delete them on any fragment update — likely a live premium bug today. Fixed structurally by `$sekAttr=''` for children + tracked-id-only removal in the client.
4. **`renderPopupPage` synthesises data via `patchSectionInRecord`** (`:243-294`) — a fourth recursive walker patching by id+templatePath; popup follows the point-C decision.
5. **Live pages currently DO emit `data-section-id`** (partial line 13 unconditional) and `[data-sek-sections]` (sek-sections.blade.php:1). Removing the id on live is a behaviour change; any live-site CSS/JS keyed on it would break (spec assumption A2).
6. **`renderEnvelope` + `include_envelope` are dead code** (superseded by popup per ifm-7.6-6) but still present at `PreviewController.php:373,417,468` and referenced in tests — spec removes them.
