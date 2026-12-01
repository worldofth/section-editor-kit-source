# Generator: pds-2-2 — Classic default render mode, page render primitive, `sek_render_sections()`, classic preview page templates

You are a generator changing the free plugin's render path so that a stock classic WordPress theme can render SEK sections with nothing more than one template tag. This task has four parts:

- a **replacement** (the plugin's default render mode flips from `sage` to `classic`; Sage themes opt in explicitly);
- a **removal** (the classic starter theme's now-redundant filter goes);
- an **addition** (a page-render primitive plus the template tag that calls it);
- a **fix** (the classic full-page preview honours a page's assigned page template).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/refactor.md` as your backbone for the flip and the filter removal. Its "Delete the old approach", "Verify removal is complete" (including the anchored PHP global-reader sweep), "Test-Subclass Override Collision Advisory" and "What Stays" sections apply. For the additive parts, follow `.context/praxis/templates/generator/general.md`'s line-number-drift, Docker preflight before `make test`, and shell-hazard sections. This prompt adds the task specifics. Prose-only abbreviations: `FREE/` = `site/web/app/plugins/section-editor-kit/`, `THEMES/` = `site/web/app/themes/`. Every runnable command uses full paths.

## Why (read before you start)

Read `spec.md` § Planning Decisions and `project-plan.md` § Maker Decisions D2 and D3. Two maker decisions taken at task creation (2026-10-05) correct the plan's pds-2-2 text, and you implement them as written here:

1. **The template tag does not call `SectionRenderService::render()`.** `render()` is the "Point B" content-extraction walker (REST `render-content`, Yoast). At each section instance it appends the instance's HTML and then also recurses into that instance's nested `sections`/`children` fields and appends them, so a page would render nested sections twice. It also deliberately passes `sekAttr => ''` and emits no wrapper, so the editor's live preview (which finds `[data-sek-sections]` and swaps `:scope > [data-section-id]` children, `src/preview/preview.ts`) could never update. `render()` stays **byte-unchanged** for its consumers. You add a separate page-render primitive (Step 3).
2. **The classic full-page preview must honour an assigned page template.** `PreviewController::renderClassicTemplate()` today only tries `page.php` → `singular.php` → `index.php`. The first-run install (pds-2-3) assigns a custom page template to the demo page, so without this fix the editor preview would render the theme's `page.php` and show no sections (Step 5).

No public `sek_render_service()` accessor is added: it would add a global function to the prefix inventory pds-6-2 must defend. You publish an explicit `$GLOBALS['sek_section_render_service']` slot instead (lesson `plugin-main-file-is-not-global-scope`).

## Step 0 — Runtime reads (locate by identifier; every line number is a task-creation hypothesis)

Read these first. The live file wins (lesson `handoff-runtime-read`). pds-2-1 may have run before you and edited `FREE/includes/ConfigLoader.php` (an optional config-filename argument); if `tasks/pds-2-1/handoffs/generator-result-*.md` exists, read the latest one. You do not edit `ConfigLoader`.

- `FREE/includes/SectionRenderer.php`: `renderMode()` and its docblock (~L66-92; the docblock says "Defaults to 'sage'"), `isPreviewContext()`, `setOverride()`/`clearOverride()`, `getData()`, `isAllowedPath()`, `resolveTemplateFile()`.
- `FREE/includes/SectionRenderService.php`: `render()` (~L116) and its docblock, `renderSectionInstance()` (~L166; Point B, `sekAttr` always `''`), `renderMode()` seam (~L204) and docblock, `callView()` (~L231; classic → `includeClassicTemplate()`, else Blade `view()`), `includeClassicTemplate()`, `descendFields()` (~L306-418).
- `FREE/includes/PreviewController.php`: the `renderMode()` seam and docblock (~L371-384), `renderTemplate()` (~L386), `renderClassicTemplate()` and `locateClassicTemplateFile()` (~L436-465), `renderFullPage()` (sets the override, then renders the template).
- `FREE/section-editor-kit.php`: `sek()`, `sek_extension_registry()`, `sek_bootstrap()` (all services are locals; `$GLOBALS['sek_section_renderer']` is the published-slot precedent and its contract docblock is the one to mirror).
- `FREE/includes/helpers.php`: the `function_exists`-wrapped helper style (`sek_text()`, `sek_docs_url()`).
- **The two theme loops whose output contract `renderPage()` reproduces:** `THEMES/starterkit-classic/inc/render.php` (`starterkit_render_sections()`, `starterkit_render_section()`, `starterkit_include_block()`, plus the file docblock listing the contract), and `THEMES/sage/resources/views/partials/sek-sections.blade.php` + `sek-section.blade.php`.
- `THEMES/sage/app/filters.php`, `THEMES/starterkit/app/filters.php` (both `namespace App;`, closure-style `add_filter`), `THEMES/starterkit-classic/functions.php` (the `sek/render_mode` filter + docblock, ~L19-30).
- Tests: `FREE/tests/SectionRendererTest.php` (renderMode block from ~L301: `defaults_to_sage` ~L309, classic ~L314, garbage ~L326, empty ~L338, null ~L350); `FREE/tests/SectionRenderServiceTest.php` (real-service Sage-path docblocks ~L377-378 and ~L800; doubles `TestableSectionRenderService`, `RealRenderSectionRenderService`, `ClassicModeSectionRenderService` ~L849-905); `FREE/tests/PreviewControllerTest.php` (`test_renderTemplate_sage_mode_is_unchanged_and_still_routes_to_view` ~L1279 with docblock ~L1264; `ModeAwarePreviewController` ~L1632 and its docblock ~L1624; the `WithManifest` subclass); `FREE/tests/BootstrapTest.php`.
- `.context/praxis/templates/generator/react-component.md` § Non-JSX Edge Cases: the test-inversion contract (rename AND flip; never delete). This is a PHP suite, but the discipline applies unchanged.

## Step 1 — Flip the default (replacement)

In `SectionRenderer::renderMode()`, change the default to `apply_filters('sek/render_mode', 'classic')` and the collapse to `return $mode === 'sage' ? 'sage' : 'classic';`. Only the literal `'sage'` selects Blade; any other return (garbage, empty, null, `'classic'`) lands on the branch every theme can run. Rewrite its docblock. Classic is the default because plain PHP is what a stock WordPress theme can execute. Sage/Acorn themes opt in by returning `'sage'` from the filter. Keep the existing "deliberately NOT `function_exists('view')` sniffing" rationale verbatim. Update the seam docblocks in `SectionRenderService::renderMode()` and `PreviewController::renderMode()` wherever they describe the default.

## Step 2 — Theme opt-ins and the filter removal

- `THEMES/sage/app/filters.php` and `THEMES/starterkit/app/filters.php`: add `add_filter('sek/render_mode', fn () => 'sage');` with a one-line comment (Sage/Acorn theme: render SEK sections through Blade; the plugin default is classic). Match each file's existing style.
- `THEMES/starterkit-classic/functions.php`: delete the `sek/render_mode` filter **and** its docblock. Classic is now the default, so the theme needs nothing (lesson `refactors-replace`). Leave the rest of the file alone.

## Step 3 — `SectionRenderService::renderPage(int $postId): string` (addition)

Add a public method that renders a post's sections the way a theme page does. Its contract mirrors the two theme loops you read in Step 0. Recurse **by the config tree's discriminators**, never by enumerating where sections live (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`):

- **Values**: `$this->sectionRenderer->getData($postId)`. This honours the preview override (`setOverride`) during a preview request and stored `_sek_data` otherwise. Return `''` when the post is missing or the post type has no config (the same early returns as `render()`). **Empty values differ by context**: outside preview, return `''`, so a theme can fall back to `the_content()`. In preview context (`SectionRenderer::isPreviewContext()`), return the empty wrapper `'<div data-sek-sections></div>'`. The preview client must find a container to insert the first section into when an editor adds one to an empty page; `starterkit-classic/page.php` prints the wrapper during preview for the same reason (read it).
- **Descent**: walk the resolved post-type config fields by `type`. For `tabs`, recurse into each `tab`'s fields with that tab's data. For `sections` and `children`, each instance is a page-level section instance: render it, and **do not descend into that instance's own fields**, because the instance's template renders its own nested content (the theme loops document exactly this). Keep orphan-skip by handle and the config-derived `templatePath` precedence that `descendFields()` uses. Write this as a private walker beside `descendFields()`; do not change `descendFields()`. Put a comment at the walker that states the visited-set difference from `render()`/`descendFields()` (they also visit nested instances, because content extraction needs them; a page render must not, or nested sections render twice) and why. That comment is the lesson's "document the delta at the callsite" requirement.
- **Per instance**, compute `$sekAttr`: when `SectionRenderer::isPreviewContext()`, `' data-section-id="' . esc_attr($id) . '"'`, else `''`. Render through `callView($templatePath, ['data' => $values, 'sekAttr' => $sekAttr])`, so classic and Sage both work, guarded by `SectionRenderer::isAllowedPath()`. On a disallowed path or a thrown exception, emit the same `sek-preview-error` div shape the theme loops use, **carrying `$sekAttr`**, with the message `esc_html()`'d (Plugin Check ExceptionNotEscaped / OutputNotEscaped).
- **`__global_wrapper__`**: an instance whose handle is `__global_wrapper__` fires `do_action_ref_array('sek/render_global_section', [&$resolved, $uniqueId])` with `$uniqueId` from `values.reference.unique_id`. Each resolved child is then rendered with `$sekAttr` forced to `''`, exactly as both theme loops do. (The premium plugin hooks this action; the free plugin only fires it.)
- **Wrapper**: return `'<div data-sek-sections>' . $html . '</div>'`, so every top-level instance's root is a direct child of the wrapper.

Docblock the method with this contract and name the two theme loops as its reference. `render()`, `renderSectionInstance()` and `descendFields()` must be byte-identical after your change (`git diff` on those methods shows nothing).

## Step 4 — Publish the service and add `sek_render_sections()`

- In `sek_bootstrap()`, immediately after `$sectionRenderService` is constructed, publish `$GLOBALS['sek_section_render_service'] = $sectionRenderService;`. Add a short contract comment mirroring the `sek_section_renderer` slot's: explicit prefixed slot, read only by `sek_render_sections()`, set once.
- In `FREE/includes/helpers.php`, add `sek_render_sections(?int $postId = null): string`, wrapped in `if (! function_exists('sek_render_sections'))` like its neighbours. It reads the slot (returning `''` if the slot is not a `\SEK\SectionRenderService`, e.g. the plugin did not bootstrap), resolves `$postId ?? get_the_ID()` (returning `''` for a falsy id), and returns `renderPage($postId)`. Its docblock is theme-facing. Explain that it returns the post's sections as HTML inside a `data-sek-sections` wrapper and that the caller echoes it, with a usage line (`echo sek_render_sections();`). Explain that live preview works when the theme template calls it. Explain that outside preview it returns `''` when the post has no SEK data, so a theme can fall back to `the_content()`.
- Extend `FREE/tests/BootstrapTest.php`: the slot holds a `\SEK\SectionRenderService`, and `sek_render_sections()` is defined.

## Step 5 — Classic preview honours an assigned page template (fix)

In `PreviewController::renderClassicTemplate()`, for a `page`, prepend the assigned template to the candidate list when `get_page_template_slug($post)` returns a non-empty slug. The candidates become `[$slug, 'page.php', 'singular.php', 'index.php']`. Resolve through the existing `locateClassicTemplateFile()` seam, so a slug the theme does not have falls through to `page.php` (`locate_template()` returns the first that exists). Validate the slug the way WordPress does for page templates: a relative `.php` filename, no `..`, and no leading `/`, else ignore it. Update the method docblock. Leave the Sage branch and the non-page candidates unchanged.

## Step 6 — Tests

Lesson `fixture-isolation-for-round-trip-tests`: every new test builds its config tree and template files in a throwaway directory under `get_temp_dir()` and points `sek/theme_directory` at it. Never touch a committed fixture or theme.

- **Inversion (`SectionRendererTest`)**: rename AND flip `defaults_to_sage` → absent filter returns `classic`. Garbage, empty string and null now return `classic` (rename each to its post-flip phrasing). Keep a test that `'sage'` returns `sage`, and that `'classic'` returns `classic`. Delete nothing.
- **Real-service Sage-path cases** (`SectionRenderServiceTest`, `PreviewControllerTest`): any test that relied on the implicit `sage` default now registers `add_filter('sek/render_mode', fn () => 'sage')` in `setUp()` (or at the start of the test) and removes it in `tearDown()`. Update the docblocks/comments that say "default 'sage'" (~L377-378, ~L800, PreviewControllerTest ~L1264, ~L1624) to the new truth. Follow the Test-Subclass Override Collision Advisory: the existing doubles (`ClassicModeSectionRenderService`, `ModeAwarePreviewController`) keep working; do not delete or rewrite them.
- **New `FREE/tests/TemplateTagTest.php`**:
  - wrapper present, and no `data-section-id` outside preview;
  - with `SectionRenderer::setOverride()` active, every top-level root carries its `data-section-id` and the overridden values render (clear the override in `tearDown()`);
  - a config where a section instance holds a nested `children` instance renders the parent once and the child **exactly once**. The child's text count is 1, and it comes from the parent template's own output; assert this, since it is the regression `render()` would fail;
  - a `tabs`-wrapped config finds its instances;
  - the `__global_wrapper__` action fires with the unique id, and resolved children carry no `data-section-id` even in preview;
  - an orphan handle is skipped;
  - a disallowed `templatePath` yields an error div carrying `$sekAttr`;
  - `sek_render_sections()` returns `''` for a post without SEK data and for a missing slot;
  - with a preview override of empty values, `renderPage()` returns exactly `<div data-sek-sections></div>`.

  Force classic mode with the filter here (independent of the default).
- **`PreviewControllerTest`**: a page with an assigned page template that exists resolves to that template. One that is assigned but missing falls through to `page.php`, and an unsafe slug is ignored. Use the `locateClassicTemplateFile()` seam or a throwaway theme dir, per the existing tests' pattern.

## Step 7 — Sage-default sweep table (lesson `sweep-table-in-handoff`)

Run all of:

```
rg -n -i "default.{0,12}'sage'|defaults? to 'sage'|'sage'\)" site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro site/web/app/themes site/web/app/mu-plugins tests/e2e docs-site/src -g '!vendor' -g '!node_modules' -g '!*.blade.php'
rg -n "sek/render_mode" site/web/app tests/e2e .context/praxis/config docs-site/src -g '!vendor' -g '!node_modules'
```

The first is case-insensitive, because the plan's case-sensitive regex misses `SectionRenderer`'s "Defaults to 'sage'". Ignore the Sage theme's `__('…', 'sage')` text-domain hits by inspection, but count them in one summary row. Disposition every render-mode hit in a table with this header, **verbatim**:

```
| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
```

The first column is `file:line`. Candidate shape is the claim or code. Source-of-truth checked is `SectionRenderer::renderMode()` after the flip. Decision is one of `fix`, `already-correct`, `exempt-text-domain`, or `out-of-scope → <owner>`. Reason is concrete. `docs-site/` files are a nested repo you must not edit: disposition them `out-of-scope → docs-site` (the documentation step emits the coordination note).

## Step 8 — Plugin Check: nothing new

Run Pass S from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 verbatim. The result must still be exactly B004, B005, B043 and B044, with nothing in the files you touched. `renderPage()`'s HTML concatenation and the template tag's return are not echoes. If Plugin Check reports anything new, fix it. Annotate only a genuinely safe line, with a line-scoped `// phpcs:ignore <ReportedSniff> -- <reason>` on the reported line.

## Boundaries

Edit `FREE/includes/SectionRenderer.php` (renderMode + docblock), `SectionRenderService.php` (seam docblock + `renderPage()` + its private walker), `PreviewController.php` (seam docblock + `renderClassicTemplate()`), `FREE/section-editor-kit.php` (the slot only), `FREE/includes/helpers.php` (the tag only), the three theme files named in Step 2, and the tests named in Step 6. Do not edit `render()`, `renderSectionInstance()`, `descendFields()`, `ConfigLoader`, `DemoImporter`, the starter tree (pds-2-1), anything in `docs-site/` or `marketing-site/` (nested repos), `THEMES/starterkit-classic/inc/render.php` or `page.php` (the theme keeps its own loop; it is what the classic kit teaches), or the `.pot`. Add no translatable string. Do not commit.

## Verification before you hand off

After the Docker preflight (`make up SITE=free && make up SITE=premium && make isAccessible`):

- `make test`: both suites green (lesson `test-failures-never-out-of-scope`).
- `make check-pot` green, and `git status --porcelain -- site/web/app/plugins/section-editor-kit/languages` empty.
- `npm run build:free && npm run build:premium`, then the Playwright projects **one after the other, never concurrently** (lesson `playwright-concurrent-dispatch-shared-docker-race`):

  ```
  npx playwright test --project=spot-check-free --output=test-results/pds-2-2/free
  npx playwright test --project=spot-check-premium --output=test-results/pds-2-2/premium
  ```

  Both green. A red run is yours to root-cause: the flip touches every render path. If you see `ERR_NETWORK_CHANGED` or a closed browser context, suspect concurrent dispatch first.
- `rg -n "sek/render_mode" site/web/app/themes/starterkit-classic; echo "sweep-done exit=$?"` prints only `sweep-done exit=1`. `rg -c "sek/render_mode" site/web/app/themes/sage/app/filters.php site/web/app/themes/starterkit/app/filters.php` reports one hit each.
- `git diff -U0 -- site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` shows no hunk inside `render()`, `renderSectionInstance()` or `descendFields()`.
- Pass S per Step 8.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- the file list;
- the test-inversion list (old name → new name, assertion before → after);
- the sweep table;
- the `renderPage()` contract as implemented (one paragraph), with the Step 3 callsite comment quoted;
- the Playwright result lines;
- the Pass S count line;
- the verification outputs verbatim.

Record departures in Deviations, with `pre_approved`/`budget_counted` per item. In "Lessons applied", enumerate by id: `section-callsites-must-mirror-reconciliations-recursive-descent`, `refactors-replace`, `playwright-concurrent-dispatch-shared-docker-race`, `sweep-table-in-handoff`, `handoff-runtime-read`, `plugin-main-file-is-not-global-scope`, `fixture-isolation-for-round-trip-tests`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
