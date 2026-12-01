# Generator: pds-2-1 — Author the bundled starter source tree

You are a generator authoring the bundled "mini-theme" source tree that the free plugin ships so it can demonstrate itself on a theme with no SEK configuration. The tree holds two self-contained classic sections (a hero and `feature-highlights`), a post-type config, a config-root file and a demo fixture. Nothing in this task installs, renders on the site or imports anything; later Phase 2 tasks consume what you author here. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline. Its sections on line-number drift, the self-contained prompt with a runtime-read list (this task's `context` array is empty by design), Read-before-Edit, Docker preflight before `make test`, and the shell hazards all apply. This prompt adds the task specifics. Abbreviations used in prose only: `FREE/` = `site/web/app/plugins/section-editor-kit/`, `CLASSIC/` = `site/web/app/themes/starterkit-classic/`. Every runnable command below uses full paths.

## Why this tree exists (the design you are serving)

Read `spec.md` § Planning Decisions and `project-plan.md` § Maker Decisions (D2, D3, D5) before you start. In short, the first-run install (pds-2-3) will copy this tree into the active theme, turning it into a real SEK theme. The demo importer (pds-2-4) will read it through a second `ConfigLoader` instance pointed at the plugin directory, so tokens resolve in the same request that writes the theme files. The theme then renders through classic plain-PHP templates, which become the plugin's default render mode in pds-2-2. Every file here must therefore work on an arbitrary classic theme it knows nothing about.

**Maker decision taken at task creation (2026-10-05): the config root is `sek.yml`, not `.sek.yml`.** Plugin Check's `plugin_repo` `hidden_files` check flags dotfiles in the plugin (pcp-baseline rows B004 = ERROR on `.phpunit.result.cache`, B044 = WARNING on `.gitignore`), and this file must ship. You therefore name the bundled file `FREE/starter/sek.yml` and give `ConfigLoader` an optional constructor argument naming the config file (Step 3). pds-2-3's installer writes it into the theme as `.sek.yml`. You record this decision in `spec.md` (Step 6).

## Step 0 — Runtime reads (locate by identifier; every line number is a task-creation hypothesis)

Read these at session start. The live file wins over anything quoted here (lesson `handoff-runtime-read`).

- `CLASSIC/blocks/hero.yaml`, `hero.php`, `feature-highlights.yaml`, `feature-highlights.php`: the sources you rework. At task creation, `hero.php` called `icon()` (the `$eyebrowIcon` assignment), `sek_image()` (the backdrop `<img>`), `sek_text()` and Tailwind/`var(--sek-*)` classes; `feature-highlights.php` called `icon($row['icon'] ...)` inside the `features` loop.
- `CLASSIC/inc/helpers.php`: `icon()`, `sek_image()`, `sek_image_url()` and `sek_resolve_attachment_id()` are **theme** helpers you may not call. Read `sek_resolve_attachment_id()` so you understand what shapes an image value can arrive in.
- `CLASSIC/config/post-types/main.yaml` and `CLASSIC/.sek.yml`: post-type config shape and the config-root keys (`sections`, `postTypes`).
- `FREE/demo-content/fixtures/starterkit-showcase.json`: the fixture envelope and token shape. Its envelopes sit under `page_tabs.content_tab.content[]` because the classic theme's page config is tab-wrapped; yours will not be (see Step 2). Image tokens are strings such as `"@@att:hero"`.
- `FREE/includes/DemoImporter.php`, method `importAttachments()`: the token → file table. `@@att:hero` → `hero.jpg` already exists; you add no image.
- `FREE/includes/ConfigLoader.php`: the constructor (reads `<dir>/.sek.yml`, then `sections` and `postTypes` sub-directories), `getSection()`, `getConfigForPostType()` (falls back to `main`).
- `FREE/includes/SectionRenderService.php`: `renderSection()`, `includeClassicTemplate()` (only `$data` and `$sekAttr` are in template scope; `$this` is not), and `descendFields()`.
- `FREE/includes/SectionRenderer.php`: `ALLOWED_PREFIXES` (`'blocks.'`, `'sections.'`), `imageTag()`, `resolveTemplateFile()` (uses the `sek/theme_directory` filter), `renderMode()` (the `sek/render_mode` filter).
- `FREE/includes/helpers.php`: `sek_text()` (plugin-owned; allowed in your templates) and the ABSPATH guard form.
- `package.json`, script `lint:config`, and `scripts/lint-config.js`.
- `.context/praxis/config/commands.json` → `classic-theme-testing.sek-data-manual-seed` (full envelope; `wp_slash(wp_json_encode())` storage).
- `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 (the Pass S command line) and § 3 (current counts).

## Step 1 — The two section configs (`FREE/starter/sections/`)

Create `sek-hero.yaml` and `sek-feature-highlights.yaml` from the classic sources. Handles are `sek-hero` and `sek-feature-highlights`; `templatePath` values are `sections.sek-hero` and `sections.sek-feature-highlights`, so they pass `ALLOWED_PREFIXES` and resolve to `sections/sek-hero.php` under whichever directory `sek/theme_directory` points at.

- Hero: drop `eyebrowIcon`. Keep `eyebrow`, `headline` (required), `intro` (wysiwyg), `backdropImage` (image), `primaryCta` (link), `sectionPadding` (block-padding) and the hidden `sectionId` (change its value so the anchor id is `sek`-scoped, e.g. `sek-hero`). Every one of these field types is enabled in `build-profiles/free.yaml`; confirm that yourself rather than trusting this sentence.
- Feature highlights (D5): drop the per-row `icon` sub-field. Keep `eyebrow`, `heading` (required) and the `features` repeater (`title`, `description`; keep `maxEntries`).
- Keep labels, categories and validation messages close to the source. Change the section `icon` metadata only if the source value is a theme-only glyph.

## Step 2 — The two classic templates, the config root, the post-type config, the fixture

**Templates** (`FREE/starter/sections/sek-hero.php`, `sek-feature-highlights.php`). Start from the classic sources and remove every theme dependency:

- No `icon()`, `sek_image()`, `sek_image_url()` or any other `CLASSIC/inc/` helper. For the backdrop image, resolve the attachment id inline and call `sek()->imageTag($id, 'full', [...])`. **Confirm the stored image-value shape from source before writing that code** (the image field's React component under `src/components/fields/`, `FREE/includes/SectionDataSanitizer.php`, and the theme's `sek_resolve_attachment_id()`), and handle exactly the shapes the editor stores (lesson `sweep-table-in-handoff`, stored-shape clause). Do not add a new global helper function to the plugin for this.
- No Tailwind utility classes, no theme token classes (`bg-surface`, `text-on-surface`, …) and no `var(--sek-*)` custom properties. Every class you emit starts with `sek-starter-`.
- Styling: one scoped `<style>` block per template, every selector rooted at that template's `sek-starter-` root class, system font stacks, neutral colours that read on light and dark unknown themes, a sensible max width and a mobile layout. The hero's `sectionPadding` keeps driving padding the way the source does: a `<style>` block (`hero.php` around L36-41) that sets `padding-block` from the mobile entry, overridden at `min-width: 768px` from the desktop entry, keyed to the section's `sectionId` as an id selector. In the starter, root that rule at the class **and** the id (`.sek-starter-hero#<id>`), so it still counts as `sek-starter-`-rooted. Escape the id and the padding values inside the style context (the source uses `esc_html()`; keep that, or validate each value as a CSS length). Keep the CSS small; this is a demonstration, not a design system.
- Keep the `$sekAttr` output on each section root, since the editor preview needs it.
- **Output policy (decided at task creation).** Plugin Check scans `starter/`, so every echo here is a Plugin Check surface. Follow these rules exactly:
  - **`sek_text()` sinks stay raw, as in the sources.** Their header says "Raw sek_text() sinks below are deliberate: save-time SectionDataSanitizer already neutralizes dangerous HTML (wp_kses_post); do not add kses/escaping here -- wpi-6-4". `sek_text()` is the theme render contract: it expands shortcodes and runs the `sek_text_value` filter, and escaping or kses at render time would break shortcode output. The theme copies inherit the same contract. **Every** raw `sek_text()` sink stays raw, text fields included: escaping would break shortcode expansion in those too. Each one carries a line-scoped annotation on the line Plugin Check reports: `// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sek_text() render contract (shortcode-expanded); neutralised at save time by SectionDataSanitizer per field type (sanitize_text_field for text/link, wp_kses_post for wysiwyg/textarea) for users without unfiltered_html, the same trust model as post content`. The neutraliser differs by field type. At task creation, `SectionDataSanitizer::neutralizeLeaf()` mapped `wysiwyg`/`textarea` → `wp_kses_post`, compound types such as `link` → `sanitize_text_field` per string sub-field, and the default (including `text`) → `sanitize_text_field`. `PostMeta::save()` skips the sanitiser for users with `unfiltered_html`. **Before writing the annotations, confirm both facts for each sink's field type** by reading `FREE/includes/SectionDataSanitizer.php` (`neutralizeLeaf()`) and the `unfiltered_html` gate in `FREE/includes/PostMeta.php` (`save()`). Then list each sink with its field type and neutraliser in the handoff. The sources' header comment says the sinks are neutralised by `(wp_kses_post)`, which is wrong for text and link fields. In the starter copies, reword that header to the type-specific statement (save-time `sanitize_text_field` for text/link, `wp_kses_post` for wysiwyg/textarea, skipped for `unfiltered_html` users), so the header and the annotations agree. Do not edit the theme sources. If a sink's field type turns out to have no save-time neutraliser at all, stop and report it as a deviation rather than annotating.
  - **`$sekAttr`** is a pre-built attribute string. The page renderer and the preview compose it as `' data-section-id="' . esc_attr($id) . '"'` or `''`. Annotate its echo the same way: `-- pre-built attribute string; the id is esc_attr()'d where it is composed`.
  - **Everything else is escaped at the point of output**, with no annotation: `esc_url()` for hrefs and image URLs, `esc_attr()` for attributes and inline `style` attributes (the hero padding inside its `<style>` block follows the style-context rule in the Styling bullet above), `esc_html()` for any other text. `sek()->imageTag()` returns `wp_get_attachment_image()` markup, which core escapes. Echo it as is, and annotate only if Pass S reports it.
  - If Pass S reports a sniff code or line other than the ones above, follow the report: annotations go on the reported line and name the reported sniff.
- Each template starts with the ABSPATH guard copied from `FREE/includes/helpers.php`. This is the house rule for every PHP file, and Plugin Check scans `starter/`.
- **No translatable strings** in the templates (no `__()`/`esc_html__()` calls). Render content values only; drop the source's `[ backdrop image ]` placeholder text or replace it with an empty, styled placeholder. This keeps `make make-pot` output unchanged, since make-pot scans the plugin directory.
- File-scope variables in these templates are Plugin Check-visible. If Pass S (Step 5) reports a prefixing or naming finding against them, prefix the variables (`$sek_starter_*`) rather than annotating.

**Config root** `FREE/starter/sek.yml`: `sections: sections` and `postTypes: post-types`. Add no render-mode key: classic becomes the plugin default in pds-2-2 (D2).

**Post-type config** `FREE/starter/post-types/page.yaml`: `preview: true` and a single flat top-level field named `content` of `type: sections`, restricted to `sek-hero` and `sek-feature-highlights` (copy the restriction syntax from `CLASSIC/config/post-types/main.yaml`'s `content` field). Do not wrap it in tabs. `page.yaml` rather than `main.yaml` keeps the installed config scoped to pages.

**Fixture** `FREE/demo-content/fixtures/starter-demo.json`: the root is `{"content": [ … ]}`, mirroring the flat post-type config. It holds two envelopes, each a full `{id, handle, templatePath, values}` (`commands.json` → `classic-theme-testing.sek-data-manual-seed`). `backdropImage` is `"@@att:hero"`; that is the only token in the file. The `features` repeater has three rows, and `primaryCta` uses a link value shape copied from the showcase fixture's hero. Write the copy as plausible starter copy that explains what SEK does. Use no em dashes and none of the banned terms in `.context/brand/subjects/wp-component-editor/system/voice.yaml`.

## Step 3 — `ConfigLoader` config-file argument

Add an optional second constructor parameter, `string $configFile = '.sek.yml'`, and use it where the constructor builds the config-root path. Every existing caller keeps its behaviour unchanged with the default. Validate the argument minimally: a bare filename, no `/` and no `..`, else fall through as if the file were absent. Update the constructor docblock to say why the parameter exists (the bundled starter tree ships `sek.yml` because wp.org forbids hidden files). This is an additive argument, not a refactor: no existing call site changes.

## Step 4 — `lint:config` coverage and the test

**`package.json` `lint:config`**: extend the existing script so the section schema also covers `site/web/app/plugins/section-editor-kit/starter/sections` and the post-type schema also covers `site/web/app/plugins/section-editor-kit/starter/post-types`. Keep the existing globs. Read `scripts/lint-config.js` first to confirm it accepts multiple directory arguments in each invocation.

**`FREE/tests/StarterSourceRenderTest.php`** (new):

- **Bundled loader**: `new \SEK\ConfigLoader(SEK_PLUGIN_DIR . 'starter', 'sek.yml')` yields both sections and a `page` config whose `content` field is restricted to the two handles. A loader on the same directory with the default filename finds nothing, which proves the argument is what makes it load.
- **Classic render, both sections**: filter `sek/theme_directory` to the plugin's `starter` directory, and force classic mode with `add_filter('sek/render_mode', …)` returning `'classic'`, with both filters removed in `tearDown()`. Do **not** reuse the `ClassicModeSectionRenderService` double: it is declared inside `FREE/tests/SectionRenderServiceTest.php` and is not autoloadable from another test file, and the filter is valid both before and after pds-2-2 flips the default. Render each section through `SectionRenderService::renderSection()` with the fixture's values. For the image, create a real attachment with the WP test factory and substitute its id in the shape your template expects. Assert that the output contains the `sek-starter-` root class and the fixture's text, contains no `sek-preview-error`, and contains an `<img` for the hero backdrop.
- **Fixture shape**: decode `starter-demo.json` and assert every envelope has non-empty `id`, `handle`, `templatePath` and `values`; the handles exist in the bundled loader; and the only `@@` token is `@@att:hero`.
- Write nothing to disk outside `get_temp_dir()` (lesson `fixture-isolation-for-round-trip-tests`). This test reads the committed starter tree; it must never write to it or to `site/web/app/themes/**`.

## Step 5 — Plugin Check: nothing new

The starter tree ships inside the plugin, so Plugin Check scans it. After the Docker preflight, run Pass S **exactly** as written in `pcp-baseline.md` § 2, redirected to a file. Compare it against the post-Phase-1 state: exactly the four rows B004, B005, B043 and B044 remain (3 ERROR, 1 WARNING), with no finding whose file is under `starter/` or is `includes/ConfigLoader.php`. The output-policy annotations from Step 2 must suppress their findings. Any other new finding gets fixed in the code. Annotate only a line that is genuinely safe, with a line-scoped `// phpcs:ignore <ReportedSniff> -- <reason>` on the reported line. Record the count line, plus a table of every annotation you added (file:line, sniff, reason), in the handoff.

## Step 6 — Durable spec record (lesson `spec-trajectory-decisions-in-spec-durable-records`)

Edit `spec.md`:

- **Architecture Overview**: rewrite the paragraph that starts "The `ConfigLoader` change is additive". It should say that the plugin bundles the starter source as a mini-theme tree read by a second `ConfigLoader` instance (D3), that no fallback is added to the bootstrap loader so a real theme always wins by construction, and that the render-mode default is classic (D2).
- **Planning Decisions**: append one paragraph recording the 2026-10-05 task-creation decision: the bundled config root is `starter/sek.yml` because `hidden_files` is a `plugin_repo` check, `ConfigLoader` gains an optional config-filename argument, and the installer writes the file into the theme as `.sek.yml`.

Do not touch the Assumption Validation Log; no assumption validates in this task.

## Boundaries

Create files under `FREE/starter/`, `FREE/demo-content/fixtures/starter-demo.json` and `FREE/tests/StarterSourceRenderTest.php`. Edit `FREE/includes/ConfigLoader.php` (Step 3 only), `package.json` (`lint:config` only) and `spec.md` (Step 6 only). Do not edit `SectionRenderer`/`SectionRenderService` (the default flip and the template tag are pds-2-2), `DemoImporter` (pds-2-4), anything under `site/web/app/themes/`, or the `.pot`. Do not commit.

## Verification before you hand off

After the Docker preflight (`make up SITE=free && make up SITE=premium && make isAccessible`):

- `make test`: both suites green (lesson `test-failures-never-out-of-scope`; red is yours to fix, whatever its origin).
- `npm run lint:config` exits 0, and its output names the two new starter directories.
- `make check-pot` is green, and `git status --porcelain -- site/web/app/plugins/section-editor-kit/languages` is empty.
- `rg -n 'icon\(|sek_image|sek_resolve_attachment_id|var\(--sek-' site/web/app/plugins/section-editor-kit/starter; echo "sweep-done exit=$?"` prints only `sweep-done exit=1`.
- `rg -o 'class="[^"]*"' site/web/app/plugins/section-editor-kit/starter/sections` lists only `sek-starter-` classes; list them in the handoff.
- `git status --porcelain -- site/web/app/themes/` is empty.
- Pass S result per Step 5.

Exit code 2 from a `rg` sweep means a path or flag error, not a clean pass.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- the file list;
- the confirmed image-value shape and where you read it;
- the class list;
- the Pass S count line;
- the verification outputs verbatim.

Record any departure from this prompt in Deviations, with `pre_approved`/`budget_counted` per item. Examples are a field you kept or dropped differently, or a `lint-config.js` change you needed. In "Lessons applied", enumerate `fixture-isolation-for-round-trip-tests` and `spec-trajectory-decisions-in-spec-durable-records` by id.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
