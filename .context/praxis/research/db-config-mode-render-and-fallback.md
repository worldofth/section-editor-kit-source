---
title: db-config-mode-render-and-fallback
spec: database-config-mode
created: 2026-11-24
source: create-spec Phase 2 research agent (codebase, read-only)
---

> Stored value shapes per field type and fallback detection rules, the templatePath lifecycle, every render-time config read, template resolution, and the tests that pin config-driven render. Maker rulings supersede its suggestions: only sections carry template paths and children are unchanged (D7); no save-time template-path guard (D7); hidden and password values print (D9).

# SEK "render from saved data only" + fallback renderer: research report

Nothing was edited. All paths are absolute. Short forms used below:
- `PLUG` = /data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit
- `PRO` = /data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro
- `ROOT` = /data/projects/wp-component-editor

## Findings that change the plan

1. **Children items can carry a `templatePath`.** It is not true that they never do. `reconcileSection()` writes `templatePath: sectionConfig.templatePath` (ROOT/src/lib/sectionsDataLayer.ts:232-237), and the `children` branch calls it (sectionsDataLayer.ts:312-316).
   - Shipped themes define children sections inline with no `templatePath`, so the key ends up `undefined` and is dropped by JSON. The data-layer tests expect `templatePath: undefined` on children (sectionsDataLayer.test.ts:248, 300, 306).
   - But a children field may reference a named section (`sections: [hero]`). ConfigLoader then resolves it to the full config, `templatePath` included (PLUG/includes/ConfigLoader.php:275-289, 317-334), and every reconcile writes that path onto the child items.
   - So the renderer cannot use "has a templatePath" to mean "is a section". The walk has to tell sections apart by position: stop at the first instance array you reach and never descend into an instance's `values`.
2. **Stored `_sek_data` can be wrapped, and the free plugin never unwraps it.** When there are top-level lostValues, the editor saves `{ "$sekWrapper": true, values, lostValues }` (ROOT/src/components/HiddenInput.tsx:172-175). The editor unwraps it on load (ROOT/src/main.tsx:126-143), and so does Pro (PRO/includes/RestController.php:1507-1545). The free plugin does not:
   - `SectionRenderer::getData()` returns it as-is (PLUG/includes/SectionRenderer.php:185-213).
   - `PostMeta::save()` passes the wrapper to `SectionDataSanitizer::sanitize($decoded, $fields)` (PLUG/includes/PostMeta.php:100-105). No config handle matches at the top level, so **nothing under `values` is sanitized**.
   - Today the config-driven walker never finds that content, so it never renders. A config-free walker that recurses into plain objects (like `walkSectionArrays`) **would** find and render it. That is a stored-XSS path for users without `unfiltered_html`. The new walker must explicitly unwrap and render `values` only, and the sanitizer should unwrap too.
3. **Making the stored `templatePath` authoritative makes it attacker-controlled.** It is an instance key, not a field, so nothing ever sanitizes or validates it (SectionDataSanitizer only touches `values`; PostMeta.php:85-88 stores admin input verbatim).
   - Today `descendPageFields` uses the config path first (SectionRenderService.php:581) and skips orphans (:577), so a stored path is effectively ignored for configured handles.
   - Under the new rule, any `edit_post` user picks the template. Today that is bounded by the `blocks.`/`sections.` allowlist. The spec's "relative to the theme root" removes that bound, so `functions.php`, `header.php`, `page.php`, or a template that itself calls `sek_render_sections()` could be included.
   - Those cause fatal redeclare errors (E_COMPILE_ERROR, which cannot be caught) or infinite recursion.
4. **Orphans and unknown keys reach the page unsanitized.**
   - The sanitizer skips orphan instances (SectionDataSanitizer.php:172-176; pinned by SectionDataSanitizerTest.php:392).
   - It also only visits keys that are config fields, so extra keys inside `values` are left untouched (SectionDataSanitizer.php:129-144).
   - Bundled templates print `sek_text()` output raw and rely on save-time sanitizing (e.g. PLUG/starter/sections/sek-hero.php:17-22; themes/starterkit-classic/blocks/callout.php:9-10).
   - Once orphans render and the stored templatePath is chosen freely, an Author can pair unsanitized keys with any template that reads them.
   - The fallback renderer prints every key, so it must escape everything itself and never trust storage.
5. **The fallback will print hidden or secret values.** Shape alone cannot tell a `password` string or a `hidden` config value (e.g. `sectionId: "hero"`) from text. A fallback that prints every string would print stored passwords. An escape hatch is needed (see Risks).

---

## A. Stored value shapes by field type

Sources:
- Field components: ROOT/src/components/fields/*.
- Dispatch: FieldRenderer.tsx:212-404.
- Defaults and reconcile: sectionsDataLayer.ts:16-41, 391-417, 493-538.
- Sanitizer: PLUG/includes/SectionDataSanitizer.php.
- Real data:
  - PLUG/demo-content/fixtures/starterkit-showcase.json and starter-demo.json.
  - The value-shape comments at the top of each template in themes/starterkit-classic/blocks/*.php.
  - The e2e seed data in ROOT/tests/e2e/premium/kitchen-sink.spec.ts:598-626 (writes non-canonical shapes straight to the database).

| Type | Stored JSON (canonical) | Evidence | Other shapes seen | Detectable by shape? |
|---|---|---|---|---|
| text, email, password, url, textarea | string | TextField:42, EmailField:42, PasswordField:41, UrlField:42, TextareaField:40 | — | No: all plain strings. Email and URL have regex patterns, password has none |
| wysiwyg | HTML string | sanitized with wp_kses_post (SectionDataSanitizer.php:320) | — | Only if the string contains tags |
| number | **string** (`e.target.value`) | NumberField:47 | JSON int in fixture (`"price": 2400`, `"price": ""`) | No: looks like any numeric text or a bare ID |
| range | `"5"` single; `"40000,55000"` dual | RangeField:82, :48 | — | Dual only by a `n,n` pattern |
| select, radio, button-group (single) | string option value | SelectField:111/136, RadioField:39, ButtonGroupField:98 | — | No |
| checkbox, select/button-group `multiple` | string[] | isMultiValueField sectionsDataLayer.ts:36-41; reconcile splits legacy comma strings (:395-405) | legacy `"a,b"` | List of strings only |
| switch | `'true'` / `'false'` strings | SwitchField:30 | JSON bool in fixture (`"popular": false`) | Weak: literal "true"/"false" or a bool |
| hidden | string seeded from config `value` | sectionsDataLayer.ts:406-414, 529-531 | — | **No** (e.g. `sectionId: "hero"`) |
| color | hex string | ColorField:26,32; sanitize_hex_color | — | `#rgb` / `#rrggbb` pattern |
| calendar | `YYYY-MM-DD` (UTC via toISOString) | CalendarField:26 | — | Date regex |
| datetime | `YYYY-MM-DDTHH:MM:SS` | DatetimeField:19-27 | fixture `"2026-09-12 18:00"` | Date-time regex (accept space or T, optional seconds) |
| time | `HH:MM` | TimeField:28 | — | Regex |
| date-range | `YYYY-MM-DD,YYYY-MM-DD` | DateRangeField:38 | — | Regex |
| icon | symbol name string | IconField:33 | — | No |
| auto-uuid | UUID v4 string | AutoUuidField:29 | — | UUID regex |
| oembed | URL string | OEmbedField:64 | e2e `{url}` | Looks like any URL |
| link | `{label,type:'url'\|'page'\|'anchor',url,page(string id),pageTitle,anchor,target}` | LinkField:23-41, 105-135 | fixture uses `null` for page/pageTitle/anchor | **Yes** (`type` in that set, plus `label`/`target`) |
| image | `{id,url,alt,thumbnail}` or null | ImageField:10-15, 61-76; DemoImporter.php:911-924 | **legacy bare attachment id** (StarterSourceRenderTest.php:139-142; sek-hero.php:43-49; theme `sek_resolve_attachment_id` themes/starterkit-classic/inc/helpers.php:30-37) | Object form: yes. Bare id: no |
| gallery | `[{id,url,alt,thumbnail}]`, `[]`, or `null` (GalleryField:114) | GalleryField:15-37 | fixture tokens become objects | Yes (list of image objects) |
| file | `{id,url,filename,mime,filesize,icon}` or null | FileField:10-17, 63-70 | importer `{id,url,filename,mime}` (DemoImporter.php:936-941) | Yes (`filename`/`mime`) |
| address | `{formatted,lat,lng,placeId}` or null | AddressField:15-20, 175-182 | e2e `{street,city,state,zip,country}` | Yes, but identical to location |
| location | `{formatted,lat,lng,placeId?}` | LocationField:16-21 | e2e `{lat,lng,place_name}` | Same as address |
| map | `{lat,lng,address?}` | MapField:12-16 | e2e adds `zoom` | Yes (numeric lat/lng with no `formatted`) |
| post-object | `{id,title,type,url}` or null | PostObjectField:14-19, 97-103 | **e2e bare int** | Object form: yes |
| taxonomy | single `{id,name,slug,taxonomy}` or null; multiple `[{...}]` or `[]` | TaxonomyField:14-19, 136-170 | e2e bare int | Yes (`taxonomy` key) |
| user | `{id,name,avatar}` or null | UserField:15-19, 91-96 | e2e bare int | Yes (`avatar` key) |
| menu | `{id,name,slug,locations[]}` or null | MenuField:19-24, 68-73 | e2e bare int | Yes (`locations` key) |
| block-padding | `[{breakpoint,start,end}]` | types/index.ts:607-614; BlockPaddingField:35 | — | Yes. It is layout data, not content |
| repeater | `[{subHandle: value, ...}]`, rows flat | RepeaterField:21-33; fixture features/plans/articles | — | Weak: list of objects with no `handle`/`values` |
| shortcode | `{tag, atts:{}, content?}` | ShortcodeField:19-23; helpers.php `sek_compose_shortcode_value` | e2e bare string tag | Yes (`tag` + `atts`) |
| section-picker | string[] of section handles | SectionPickerField:145,151 | — | No (same as checkbox) |
| global-section | `{unique_id, orphaned?}`, only at `__global_wrapper__.values.reference` | GlobalSectionField:8-11; globalSectionConfig.ts:16-28 | e2e bare string | Yes (sole key `unique_id`) |
| children | `[{id, handle, values, order?, templatePath?, lostValues?}]` | createEmptyNestedSection sectionsDataLayer.ts:562-574; reconcileSection :232-237 | fixture `{handle, values}` with no id (showcase `members`) | Yes (instance shape). Same shape as nested sections |
| sections (nested in a section) | `[{id,handle,templatePath,values,order?}]` | createEmptySection :543-556 via addSection with isNested=false (:670-673, :914-916) | fixture `embeddedCta` `{handle, values}` | Same as children |
| tabs | `{__kind:'tabs', <tab>: {values map}}` | sectionsDataLayer.ts:334-390, 512-519 | fixtures have no `__kind` (`detailTabs`, `page_tabs`) | Yes if `__kind`. Otherwise "object whose values are all objects" |
| top level | values record, or `{$sekWrapper:true, values, lostValues}` | HiddenInput.tsx:172-175 | — | Sentinel key |
| lost section stub | `{id,handle,order,templatePath,lostValues}`, **no `values`** | sectionsDataLayer.ts:132-144 | — | Yes (no `values` key) |

### Ambiguous cases

- **Bare integers / numeric strings.** These could be a number field (`"2400"` or `2400`), a range, a legacy image attachment id, or a post/term/user/menu id (e2e seeds). Never resolve a bare number as an attachment or post. Print it as text with `esc_html`.
- **Strings.** Any of the ~20 scalar types. Patterns only *suggest* a type:
  - hex color, UUID, ISO date/time, `"true"`/`"false"`, `n,n`;
  - an http(s) URL could be a url, an oembed, or text;
  - an `@` address could be an email or text.
  - Password and hidden strings cannot be detected at all.
- **string[].** Checkbox, multi-select, multi button-group, section-picker handles, and legacy comma splits all look the same.
- **Address vs location** are identical. Map differs only by having no `formatted`.
- **Instance array vs repeater.** `isSectionArray` (ROOT/src/lib/valuesRecord.ts:9-11) and `looksLikeSectionArray` (PLUG/includes/PreviewController.php:751-758) only check for a `handle` key on the first element. A repeater sub-field named `handle` would be misread. Use a stricter rule: string `handle` **and** array `values`. Stubs have `lostValues` instead; skip them.
- **Booleans.** JSON `true`/`false` (fixtures) vs the `'true'`/`'false'` strings the switch field stores.
- **Legacy JSON-stringified compound values.** types/index.ts:1328-1336 mentions a past migration from stringified to object storage, and nothing converts old data. Treat any string as text; do not `json_decode` it.
- **Post-object vs link.** Both have `type`/`url`. Post-object has `title` and a WordPress post-type `type`. Link has `label`/`target` and `type` in {url, page, anchor}.

### Proposed detection rules for the fallback (first match wins, per value)

0. Skip keys beginning with `__` or `$`. Skip `null`, `''`, `[]`, and booleans. Render only an instance's `values`, never `lostValues`.
1. **Instance list** (list; every item has string `handle` and array `values`): render each item's `values` recursively as nested data, inside `<div class="sek-fallback__item" data-sek-handle="esc_attr">`. Never route by `templatePath` here: that is the children rule, and it also covers nested `sections`.
2. **Image** (array with int `id`, string `url`, and `alt` or `thumbnail`, and no `filename`/`mime`): if `wp_attachment_is_image(id)`, use `wp_get_attachment_image(id, 'large', false, ['alt' => alt])`. Otherwise `<img src="esc_url(url)" alt="esc_attr(alt)" loading="lazy">`. The stored URL can go stale (the importer stores an absolute URL), so prefer the id.
3. **Gallery** (list of image objects): `<ul class="sek-fallback__gallery"><li>` + rule 2 `</li></ul>`.
4. **File** (`url` plus `filename` or `mime`): `<a href="esc_url(url)">esc_html(filename ?: basename(url))</a>`.
5. **Link** (`type` in {url, page, anchor} and a `label` key):
   - href: `url` type uses `url`; `page` type uses `get_permalink((int) page)` falling back to `url`; `anchor` type uses `anchor`.
   - Output `<a href="esc_url" [target="_blank" rel="noopener noreferrer"]>esc_html(label ?: href)</a>`. Skip it if there is no href.
6. **Post-object** (`id`, `title`, `type`, `url`): `<a href="esc_url(get_permalink(id) ?: url)">esc_html(title)</a>`.
7. **Term** (`taxonomy` key, or a list of them): `<a href="esc_url(get_term_link)">esc_html(name)</a>`, in a `<ul>` for a list.
8. **User** (`name` + `avatar`): `<span class="sek-fallback__user"><img src=esc_url alt="">esc_html(name)</span>`.
9. **Menu** (`locations` + `slug`): `wp_nav_menu(['menu' => (int) id, 'echo' => false, 'fallback_cb' => false])`, or print the menu name. This is a product decision.
10. **Address / location** (`formatted` string): `<address>esc_html(formatted)</address>`. The e2e `{street, city, ...}` shape falls to rule 15.
11. **Map** (numeric `lat`/`lng`, no `formatted`): `<address>esc_html(address)</address>`, or the coordinates in `esc_html`.
12. **Shortcode** (`tag` string + `atts` array): `wp_kses_post(sek_text(value))`, or skip. Running shortcodes on unsanitized data is a decision point (see Risks).
13. **Global reference** (only key `unique_id`): render nothing. Wrappers are already resolved before the fallback runs (SectionRenderService.php:660-677).
14. **block-padding** (list where every item has `breakpoint`/`start`/`end`): skip. If it is ever turned into inline style, it must pass the sanitizer's CSS-length pattern (SectionDataSanitizer.php:97).
15. **Generic object** (tabs with or without `__kind`, repeater row, unknown compound): recurse over its entries, one `<div class="sek-fallback__group" data-sek-key="esc_attr(key)">` each.
16. **List of objects** (repeater): `<ul><li>` per row, recursing.
17. **List of scalars** (checkbox, multi-select, section-picker): `<ul><li>esc_html(v)</li></ul>`.
18. **Numbers**: `esc_html((string) v)`.
19. **Strings**:
    - Optionally skip strings that match a UUID, hex color, or exactly `"true"`/`"false"`, or wrap dates in `<time datetime="esc_attr">`.
    - Otherwise output `wp_kses_post(v)`. If it has no block-level tags and contains newlines, run `wpautop` first.
    - Do not use `esc_html`: wysiwyg needs to keep its HTML.
    - Do not run `do_shortcode` by default. Plain `wp_kses_post` matches what the maker asked for.

Every field gets a wrapper `<div class="sek-fallback__field sek-fallback__field--{sanitize_html_class(key)}">`. The section root must print `$sekAttr`, for example `<section class="sek-fallback" data-sek-handle="…"{$sekAttr}>`. Without it the preview breaks: fragment detection at PreviewController.php:594-607 and full-page warnings at :669-694. Add a `sek/fallback_render` / `sek/fallback_value` filter so themes can override or hide keys.

Escaping summary: `esc_html` for scalar text, numbers, labels and names; `esc_url` for every href/src (url, thumbnail, avatar, link href, permalink); `esc_attr` for alt, data-*, datetime; `wp_kses_post` for strings that may hold HTML (text/textarea/wysiwyg are indistinguishable) and for shortcode output.

---

## B. `templatePath` lifecycle on instances

**Where it is first written**
- `addSection`: `addSectionRecipe` (sectionsDataLayer.ts:877-934) calls `findSectionConfigByPath`.
  - When the last path segment is a `sections` field, `isNested` is false (:670-673) and `createEmptySection` sets `templatePath: sectionConfig.templatePath` (:543-556).
  - When it is a `children` field, `isNested` is true and `createEmptyNestedSection` adds **no** templatePath (:562-574).
  - So **nested `sections` fields inside a section, or inside tabs, get one**; children do not on creation.
- Single-mode children prefill in `createEmptyValues` has no templatePath (:497-506).
- Global wrapper: `syntheticConfig` (:896-898) is `GLOBAL_SECTION_WRAPPER_CONFIG`, which has no templatePath (ROOT/src/lib/globalSectionConfig.ts:16-28). The key is `undefined` and dropped from JSON.
- Clipboard paste goes through the same `addSection` (overlay at :917-926). Duplicate deep-clones and keeps it (:979-990).
- Demo importer copies the fixture verbatim and only remaps tokens (PLUG/includes/DemoImporter.php:153-172).
  - Top-level fixture instances have it.
  - **Nested ones do not, and have no `id` either**: `members` (children) and `embeddedCta` (nested sections) in starterkit-showcase.json.
- Pro global sections: `section_content` is a `sections` field (PRO/admin/global-sections-edit.js:84-85), so items get it from `createEmptySection`. The `render_global_section` hook returns `section_data` verbatim (PRO/includes/Bootstrap.php:116-127), and `renderPageInstance` renders with the resolved section's own `templatePath` (PLUG/includes/SectionRenderService.php:673). **Globals are already rendered from saved data only.**
- PreviewController popup writes it (PreviewController.php:263, 286).

**Where it is refreshed**
- `reconcileSection` overwrites it with the config value on every editor load (sectionsDataLayer.ts:232-237, run from main.tsx:204-209). It is called for `sections` (via `reconcileSections`, :107) **and for `children` (:312-316)**.
- If the config drops a templatePath, reconcile writes `undefined` and the next save loses the key.
- Data only changes on save, so pages that are never re-saved keep the old paths.
- `lostSectionStub` keeps the stored path but has **no `values`** (:132-144).
- `reconcileValues` delegates to `reconcileFields` (:169-176, :255-488); tabs recurse at :334-390.

**Children carrying one:** not guaranteed (see finding 1). Shipped child configs are all inline with no templatePath (themes/starterkit-classic/blocks/team.yaml:23-31; sage blocks cta.yaml:17-23, tabs_container.yaml:14-20, content-22.yaml:20-26, kitchen-sink.yaml:353-361), so in practice they have none today.

**Saved data without one:**
- Nested items in starterkit-showcase.json.
- PHPUnit: TemplateTagTest.php:257 (child), :309 (global wrapper), :354 and :374 (configured top-level instances that *rely on the config* for the path).
- SectionDataSanitizerTest.php:188/214/299/392.
- Global wrappers always lack it.

**Stale comment:** SectionRenderService.php:446-449 says the editor stores `{id, handle, values}` without a templatePath. That is wrong for `sections` instances.

---

## C. Every place that reads config at render or preview time

| Consumer | What config is used for | What changes under saved-data-only |
|---|---|---|
| `SectionRenderService::renderPage` (PLUG/includes/SectionRenderService.php:210-237) | `getConfigForPostType` (:217), returns '' when there is no config (:218-220), walks `config['fields']` (:224-229) | Drop the config lookup. Walk `getData()` by shape (unwrap `$sekWrapper`, recurse plain objects/tabs, stop at instance lists). With no config but stale `_sek_data`, the page now renders (docblock :201-205 and helpers.php:162-164 need updating) |
| `descendPageFields` (:529-630) | Matches the field type `sections`/`children` (:543), handle lookup with orphan skip (:569-579), config templatePath first (:581), tabs via the config's tab list (:599-627) | Remove all of it; use the stored `templatePath` only. Treat a top-level `children` field the same as `sections` (shape cannot tell them apart; an allowed config). Skip `lostValues` stubs. `__global_wrapper__` stays as is (:563-567) |
| `renderPageInstance` / `pageErrorDiv` (:658-704) | none; gates on `isAllowedPath` (:679) | Swap in the new resolver. Missing file or no path goes to the fallback instead of the error div. Exception: on a thrown error, either keep the error div or fall back (decision) |
| `render()` + `descendFields()` (:121-152, :397-509): REST render-content and Yoast | Config walk; '' with no config (:138-141); renders **and recurses into** children/nested sections (:461-464), so nested text appears twice (asserted in TemplateTagTest.php:269-270) | Make it config-free too. Simplest: the same walk as renderPage without the wrapper or `$sekAttr`, with nested data rendered by the parent template or the fallback. That removes the duplication. `renderSectionInstance` (:256-283) keeps `$sekAttr = ''` |
| `SectionRenderService` constructor (:52-56) and bootstrap (PLUG/section-editor-kit.php:96-104) | ConfigLoader injected | ConfigLoader is no longer needed (change the DI and `StubConfigLoader`/`TestableSectionRenderService` in tests) |
| `SectionRenderer::getData` (PLUG/includes/SectionRenderer.php:185-213) | none | Must unwrap `$sekWrapper`, or the walker must |
| `SectionRenderer::isAllowedPath` / `resolveTemplateFile` (:11, :47-64, :114-169) | none (prefix allowlist plus `sek/theme_directory`) | See D. Public API also called by the theme loops (themes/starterkit-classic/inc/render.php:108-113; themes/starterkit/resources/views/partials/sek-section.blade.php: `isAllowedPath` and `View::exists`) |
| `PreviewController` full (PLUG/includes/PreviewController.php:132-158) | none; `setOverride`, then the theme template, which calls the theme loop or `renderPage` | Inherits the renderPage change. `collectTopLevelSectionIds` (:714-745) is already a config-free shape walker (handle duck-typing) and a natural base; harden it as in A, rule 1 |
| `PreviewController` fragments (:559-630) | none; skips an empty templatePath (:571-573), error div when disallowed (:575-581) | Empty, missing or disallowed goes to the fallback, wrapped with `data-section-id`. Uses `renderSection()` (SectionRenderService.php:81-84), which needs the fallback branch |
| `PreviewController` popup (:191-231, :250-301) | none; patches the record and renders the theme | Today the patched `templatePath` is ignored for configured handles (config wins at :581), and the synthetic fallback record (`handle = sectionId`, :258-268) is orphan-skipped, so it renders nothing. With saved-data-only both take effect. `patchSectionRecursive` only matches nodes that have both `id` and `templatePath` (:284) |
| `sek_render_sections()` (PLUG/includes/helpers.php:134-184) | via `renderPage` | Docblock says it returns '' when "its post type has no SEK config" (:162-164); that goes away |
| REST `/sek/v1/render-content/{postId}` (PLUG/includes/RestController.php:118-148, :296-318) | via `render()` | Same as `render()`; permission `edit_post` |
| Yoast (ROOT/src/integrations/yoast/index.ts:95-130) | client sends React-state values; PHP `render()` uses config | Same values; server becomes config-free. Values have been through reconcile, so instances have paths |
| Pro `sek/render_global_section` (PRO/includes/Bootstrap.php:103-127) | none | Unchanged. Global section items have a `templatePath` |
| Theme loops (themes/starterkit-classic/page.php:29-38 with inc/render.php; themes/starterkit/resources/views/partials/content-page.blade.php and sek-section.blade.php) | none: they already use the stored path, render orphans, and use a hard-coded `page_tabs.content_tab.content` path | Already saved-data-only, which is why renderPage listed its config "deltas" (SectionRenderService.php:183-197). They will need the fallback too, or should call `sek_render_sections()` |
| DemoImporter `remapFields` (DemoImporter.php:707-828), SectionDataSanitizer, PostMeta::save | config-driven, orphan skip | Not render-time, but their orphan-skip parity comments refer to `descendFields` and drift. Security fixes are needed (Risks) |

---

## D. Template path resolution today and what must change

**Today**
- Allowlist: `ALLOWED_PREFIXES = ['blocks.', 'sections.']` (SectionRenderer.php:11).
- `isAllowedPath`: dangerous-token check, then prefix check (:47-64).
- Classic mode, `resolveTemplateFile` (:114-169):
  1. prefix gate;
  2. token check on the raw path;
  3. dots become slashes, `.php` is appended, tokens are checked again (:131-136);
  4. base is `apply_filters('sek/theme_directory', get_template_directory())`, i.e. **the parent theme by default; a child theme cannot override** (:138-139);
  5. realpath of base and candidate, with a strict `base . DIRECTORY_SEPARATOR` prefix (:146-155);
  6. `is_file` (:159);
  7. `.php` only (:164).
- Dangerous tokens are `..`, a leading `/` or `\`, and `\0` (:177-183).
- Include happens in a static closure that only sees `$data` and `$sekAttr` (SectionRenderService.php:354-371).
- Sage mode: `view($templatePath)` (:328). Dotted names are **relative to Acorn's view paths (resources/views), not the theme root**. A missing view throws, which is caught.
- Mode comes from the `sek/render_mode` filter, classic by default (SectionRenderer.php:91-95).
- e2e relies on `sek/theme_directory` pointing at tests/e2e/fixtures (ROOT/tests/e2e/mu-plugin/sek-e2e-fixtures.php:136-138) and adds a Blade location (:199-209).
- Starter templates are reached because StarterInstaller copies `starter/sections/*.php` into `sek/theme_directory` (parent theme) (PLUG/includes/StarterInstaller.php:22-27; starter yaml `templatePath: sections.sek-hero`).

**What must change**
1. **Child theme first.** Try `get_stylesheet_directory()` then `get_template_directory()`. Do not use raw `locate_template()`:
   - it also searches `wp-includes/theme-compat/`;
   - it does no traversal or realpath checks, so `locate_template('../../../wp-config.php')` would resolve.
   - Instead, loop over the roots yourself, keeping all five checks per root. If you do call `locate_template`, validate the input first (`validate_file() === 0`, as in `isSafePageTemplateSlug`, PreviewController.php:548-557) and check realpath containment on the result.
   - Keep `sek/theme_directory` (or a new `sek/template_roots` filter) as an override for e2e and PHPUnit.
2. **Path grammar.** Existing data and every theme YAML use dotted paths (`blocks.hero`, `sections.sek-hero`), so dotted must keep working. If a slash form (`blocks/hero.php`) is added, it needs its own normalisation. Dotted paths cannot represent filenames that contain dots.
3. **`@plugin/` prefix.**
   - Resolve against a **narrow** base such as `SEK_PLUGIN_DIR . 'starter/sections'` (or a dedicated `templates/` dir), not the whole plugin. `includes/*.php` and `section-editor-kit.php` must never be includable (redeclare is a fatal error that cannot be caught).
   - Always use the classic include branch, even in Sage mode: the starter templates are plain PHP (PLUG/starter/sections/sek-hero.php).
   - The starter fixture and YAMLs would then point at `@plugin/...` and no longer need copying. That affects StarterSourceRenderTest.php:223-237, which asserts fixture path equals config path.
4. **Sage.** A path relative to the theme root (e.g. `resources/views/blocks/hero.blade.php`) cannot go through `view($name)`. Either keep dotted view names for Sage (and accept that "theme root" really means the view root), or resolve to an absolute file and call `view()->file()` after the same realpath checks. `View::exists()` gives the "exists, else fallback" decision.
5. **Keep a directory allowlist.** "Any `.php` under the theme root" lets a stored path include `functions.php`, `header.php`, `page.php`, or anything that calls `sek_render_sections()` (infinite recursion). Recommendations:
   - keep configurable allowed directories (default `blocks/`, `sections/`) or at least require a sub-directory and deny the theme-root template-hierarchy files;
   - add a re-entrancy/depth guard in renderPage.

**Security constraints to keep:** token checks on both the raw and derived path; realpath containment with the separator suffix; `is_file`; `.php` only (case-insensitive); `validate_file`; include in a closure that only sees `$data`/`$sekAttr`; esc_html on error text (SectionRenderService.php:275-281). Return null on any failure (null now means use the fallback). Keep the `isAllowedPath`/`resolveTemplateFile` signatures, because theme code calls them. Update docs: docs-site/src/content/docs/defining-sections/render-pipeline.mdx:45-60, 88-99; render-sections-template-tag.mdx:115-133.

---

## E. Tests that pin config-driven rendering

PHPUnit, all under PLUG/tests:

**SectionRenderServiceTest.php**
- `makeService`/`StubConfigLoader` helper (~:65-80).
- `test_render_returns_empty_string_for_post_with_no_sections_field` (:145).
- `test_render_concatenates_section_html_for_top_level_sections` (:171).
- `test_render_recurses_into_tabs_wrapper` (:213).
- `test_render_recurses_into_children_wrapper` (:265): expects children rendered as sections.
- `test_render_skips_orphan_section_instances` (:322).
- `test_render_emits_error_div_for_disallowed_template_path` (:359) and the traversal variant (:403).
- `test_render_returns_empty_string_when_config_is_null` (:563).
- `test_classic_mode_end_to_end_via_render_walker…` (:770).
- `test_classic_mode_unresolvable_path_throws…` (:690, :731).

**TemplateTagTest.php**
- `service()` builds with ConfigLoader (:126-129); `makeTheme` writes the config (:79-102).
- `…nested_children_instance_exactly_once…` (:236; also asserts `render()` duplicates the text at :269-270).
- `…inside_a_tabs_wrapper` (:275).
- `test_renderPage_skips_an_orphan_handle` (:327).
- `…disallowed_template_path…` (:345; the instance has no path, config supplies `admin.secret`).
- `…render_exception…` (:363; missing file must become the fallback).

**Others**
- SectionRendererTest.php: `isAllowedPath` (:110-161) and `resolveTemplateFile` (:452-541) assumptions about the prefix and theme dir.
- PreviewControllerTest.php:
  - `test_fragments_mode_skips_sections_without_templatePath` (:669);
  - popup `…missing_template_path_returns_400` (:1111);
  - `injectDetectionWarnings` tests (~:364).
- RenderContentRouteTest.php: setUp uses ConfigLoader (:22-24); `…empty_html_for_post_with_no_sections` (:193; comment "No sections config").
- StarterSourceRenderTest.php:38-44 (theme_directory pointed at starter/) and :223-237 (fixture path equals config path).
- SectionDataSanitizerTest.php:392: pins sanitizer orphan skip (relevant if orphan sanitizing is added).
- Pro: PRO/tests/BootstrapTest.php:343-452: `render_global_section`; should be unaffected.

e2e:
- ROOT/tests/e2e/premium/mass-migration-admin.spec.ts:1012-1090 expects `sek-preview-error` for `blocks.this-template-does-not-exist` in fragments. Under the new rule that becomes the fallback.
- ROOT/tests/e2e/free/kitchen-sink.spec.ts:503-560 and premium/kitchen-sink.spec.ts (~:797): fragments with a valid path. Fine, but they depend on the mu-plugin `sek/theme_directory` override.
- premium/spot-check-live-preview-fragment-update.spec.ts: fragments path.

JS: no unit test pins server config use. src/lib/valuesRecord.ts `isSectionArray` is the client counterpart of the shape walker.

---

## Risks and decisions

1. **Stored XSS through the wrapper.** `$sekWrapper` content bypasses the sanitizer (PostMeta.php:100-105). A shape walker would render it. Unwrap in getData/walker and in `PostMeta::save`.
2. **Template selection by non-admins.** Instance `templatePath` is never validated. Suggested fixes:
   - At save, for users without `unfiltered_html`, reset `templatePath` to the config value for the handle, or strip it.
   - At render, keep the directory allowlist and recursion guard.
3. **Unsanitized orphans and extra keys.** Orphan instances and extra value keys are never sanitized (SectionDataSanitizer.php:129-144, 172-176). Starting to render them requires `conservativeSanitize` for orphans and unknown keys at save. The fallback must escape at output regardless.
4. **The fallback prints everything.** That includes password, hidden values, UUIDs, colors, icon names and switch strings. Provide a filter or ignore-list, and/or emit `data-sek-key` so themes can hide them. This could be a privacy problem.
5. **Lost-section stubs.** After a section type is removed from config and the page is re-saved, orphans persist as stubs with only `lostValues` (sectionsDataLayer.ts:132-144). Skip instances without `values`, or they render as empty fallbacks.
6. **Top-level `children` and repeaters named `handle`.** Shape alone cannot tell sections from children at page level. Use strict instance detection (`handle` + `values`).
7. **Sage.** Theme-root paths do not map to Blade view names. Decide whether Sage keeps dotted view names.
8. **Child-theme resolution vs where config lives.** Template resolution would prefer the child theme, while config and StarterInstaller still use `sek/theme_directory`, which is the parent by default. Keep the filter as the override that e2e and tests need.
9. **Shortcodes in the fallback.** Running `do_shortcode` on unsanitized data runs arbitrary registered shortcodes with attacker-chosen attributes. Default to not running them.
10. **Text vs HTML.** Text and wysiwyg cannot be told apart, so `wp_kses_post` everywhere is the only safe uniform choice. Line breaks in textarea need `wpautop`/`nl2br` when the string has no tags.
11. **Error surface.** A missing file going quietly to the fallback hides template-path typos. Consider an HTML comment or a preview-only notice, and keep the detection-warning channel (PreviewController.php:669-694).

