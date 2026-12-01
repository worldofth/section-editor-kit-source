# Generator result: pds-2-1 (iteration 1)

## What was implemented

The bundled starter source tree now exists under `section-editor-kit/starter/`: two self-contained classic sections (`sek-hero`, `sek-feature-highlights`), a flat `page` post-type config, and a config root named `sek.yml` (decided at task creation because `hidden_files` flags dotfiles). `ConfigLoader` gained an optional second constructor argument for the config filename (default `.sek.yml`, bare filename only), a demo fixture `starter-demo.json` was added, `lint:config` now covers the new directories, and `StarterSourceRenderTest` covers the loader, classic rendering of both sections and the fixture shape. `spec.md` records the decision in Architecture Overview and Planning Decisions. Pass S is unchanged from post-Phase-1 (four rows).

Templates: no theme helpers, no Tailwind, no `var(--sek-*)`; one scoped `<style>` block per template; the hero padding rule is rooted at `.sek-starter-hero#<id>`. The section id is reduced to `[A-Za-z0-9_-]` (fallback `sek-hero`) before it is used in the selector and id attribute.

Echoes use `<?php echo ...; ?>` rather than `<?= ?>`: Pass S flagged `Generic.PHP.DisallowShortOpenTag.EchoFound` on every `<?=` (see Deviations D1).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/sek.yml` (new): `sections: sections`, `postTypes: post-types`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/post-types/page.yaml` (new): `preview: true`, flat `content` sections field restricted to the two handles.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/sections/sek-hero.yaml` (new): hero config minus `eyebrowIcon`, `sectionId` value `sek-hero`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/sections/sek-hero.php` (new)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/sections/sek-feature-highlights.yaml` (new): minus per-row `icon`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/sections/sek-feature-highlights.php` (new)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/fixtures/starter-demo.json` (new)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/StarterSourceRenderTest.php` (new, 8 tests)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php` (constructor only)
- `/data/projects/wp-component-editor/package.json` (`lint:config` only)
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/spec.md` (Architecture Overview paragraph rewritten; one Planning Decisions paragraph appended)

Field-type enablement: `text`, `wysiwyg`, `image`, `link`, `block-padding`, `hidden`, `repeater`, `textarea` and `sections` confirmed in `build-profiles/free.yaml` (groups core-fields, compound-fields-free, wordpress-media, wordpress-content, layout-fields all `true`; `wysiwyg: true` override). `lint:config` also validates the new YAML against the schemas.

## Confirmed image-value shape

Read from: `src/components/fields/ImageField.tsx` (`handleSelect` stores `{id, url, alt, thumbnail}`; `handleRemove` stores `null`), `SectionDataSanitizer::neutralizeLeaf()` (`image` is in `COMPOUND_OBJECT_TYPES`: id passes through, string sub-fields are sanitised), theme `sek_resolve_attachment_id()` (array with `id` returns the id, otherwise the scalar), and `DemoImporter::expandLeafValue()` case `image`, which returns a bare int id from the `@@att:` token. The template therefore accepts exactly: an array with `id`, a bare numeric id, or empty/null (renders no `<img>`, an empty styled box). The test exercises both the importer shape and the editor shape.

## Sink table (sek_text(), raw by contract)

Confirmed: `neutralizeLeaf()` maps `wysiwyg`/`textarea` to `wp_kses_post`, compound `link` to `sanitize_text_field` per string sub-field (url-keyed sub-fields `esc_url_raw`), and default (`text`) to `sanitize_text_field`; `PostMeta::save()` returns early with the raw value for `current_user_can('unfiltered_html')`.

| Sink (file:line) | Field type | Neutraliser (users without unfiltered_html) |
|---|---|---|
| sek-hero.php:76 `eyebrow` | text | sanitize_text_field |
| sek-hero.php:77 `headline` | text | sanitize_text_field |
| sek-hero.php:78 `intro` | wysiwyg | wp_kses_post |
| sek-hero.php:79 `primaryCta.label` | link | sanitize_text_field (sub-field) |
| sek-feature-highlights.php:45 `eyebrow` | text | sanitize_text_field |
| sek-feature-highlights.php:46 `heading` | text | sanitize_text_field |
| sek-feature-highlights.php:50 `features[].title` | text (repeater sub-field) | sanitize_text_field |
| sek-feature-highlights.php:51 `features[].description` | textarea (repeater sub-field) | wp_kses_post |

Every sink has a neutraliser, so no stop-and-report was needed. The starter header comments carry the type-specific wording. Theme sources untouched.

## Annotations added (Plugin Check)

| file:line | Sniff | Reason |
|---|---|---|
| sek-hero.php:52 | WordPress.Security.EscapeOutput.OutputNotEscaped | pre-built attribute string (`$sekAttr`); id esc_attr()'d where composed |
| sek-hero.php:76,77,78,79 | WordPress.Security.EscapeOutput.OutputNotEscaped | sek_text() render contract (prescribed text) |
| sek-hero.php:83 | WordPress.Security.EscapeOutput.OutputNotEscaped | `sek()->imageTag()` returns wp_get_attachment_image() markup, escaped by core (Pass S reported it, so annotated per the prompt) |
| sek-feature-highlights.php:27 | WordPress.Security.EscapeOutput.OutputNotEscaped | pre-built attribute string (`$sekAttr`) |
| sek-feature-highlights.php:45,46,50,51 | WordPress.Security.EscapeOutput.OutputNotEscaped | sek_text() render contract (prescribed text) |

Reported-sniff check: before the echo-tag fix Pass S reported `Generic.PHP.DisallowShortOpenTag.EchoFound` (fixed in code) and `OutputNotEscaped` on hero line 83 (annotated). No prefixing/naming findings, so the `$sek_starter_*` prefix was applied up front rather than as a response.

## Pass S count line

`4 findings (3 ERROR, 1 WARNING)`: exactly `.phpunit.result.cache` (B004, hidden_files ERROR), `phpunit.xml.dist` (B005, application_detected ERROR), `readme.txt` (B043, outdated_tested_upto_header ERROR), `.gitignore` (B044, hidden_files WARNING). No finding under `starter/` or in `includes/ConfigLoader.php`. Command exactly as in pcp-baseline.md section 2, redirected to a file.

## Class list (`rg -o 'class="[^"]*"' .../starter/sections`)

sek-hero.php: `sek-starter-hero`, `sek-starter-hero__inner`, `sek-starter-hero__text`, `sek-starter-hero__eyebrow`, `sek-starter-hero__headline`, `sek-starter-hero__intro`, `sek-starter-hero__cta`, `sek-starter-hero__media` (plus `sek-starter-hero__image` passed to `imageTag()`).
sek-feature-highlights.php: `sek-starter-features`, `sek-starter-features__inner`, `sek-starter-features__eyebrow`, `sek-starter-features__heading`, `sek-starter-features__grid`, `sek-starter-features__card`, `sek-starter-features__title`, `sek-starter-features__description`.
All start with `sek-starter-`.

## Verification outputs (verbatim excerpts)

Docker preflight: `make up SITE=free`, `make up SITE=premium`; the first `make isAccessible` returned HTTP 404 right after start, a retry 20 seconds later gave `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

`make test` (run after the final edits):
```
Tests: 684, Assertions: 3379, Skipped: 1.     (free suite; OK, but incomplete, skipped, or risky tests)
OK (317 tests, 1659 assertions)               (premium suite)
```
The one skipped test is not in the new file (it contains no skips).

`npm run lint:config` exit 0:
```
# site/web/app/plugins/section-editor-kit/starter/sections
39 files checked, 39 passed, 0 failed
# site/web/app/plugins/section-editor-kit/starter/post-types
6 files checked, 6 passed, 0 failed
```
`make check-pot`: `section-editor-kit.pot is up to date.` and `section-editor-kit-pro.pot is up to date.`
`git status --porcelain -- .../section-editor-kit/languages .../site/web/app/themes/`: empty.
Sweep: `rg -n 'icon\(|sek_image|sek_resolve_attachment_id|var\(--sek-' .../starter; echo "sweep-done exit=$?"` printed only `sweep-done exit=1`.

## Deviations

- D1: Echo tags use `<?php echo ...; ?>` instead of the sources' `<?= ?>`. Pass S reported `Generic.PHP.DisallowShortOpenTag.EchoFound` for every short echo; the prompt says to follow the report and fix new findings in code. Not an annotation.
  - pre_approved: false (prompt says "Any other new finding gets fixed in the code"; the fix is a mechanical in-scope fix, so arguably not a deviation)
  - budget_counted: false
- D2: `tests/StarterSourceRenderTest.php` adds two tests beyond the prompt (hero with no image renders no `<img>`; `ConfigLoader` rejects path-like config filenames), and the hero test iterates both stored image shapes. The test attachment is metadata-only (`file` set, no file written), so no upload is written to disk.
  - pre_approved: false
  - budget_counted: false

In-scope fixes: none beyond D1.

## Coordination notes

- pds-2-2 will flip the render-mode default; the new test forces `classic` through `sek/render_mode`, so it is valid before and after.
- pds-2-3 (installer): copies `starter/sek.yml` to the theme as `.sek.yml`; the installed templates reference `sek()` and `sek_text()`, which are plugin-owned, so they need the plugin active.
- pds-2-4 (importer): `starter-demo.json` root is `{"content": [...]}` (flat, not tab-wrapped); the only token is `@@att:hero`; the importer stores a bare int id for images, which the template accepts.

## Lessons applied

- `fixture-isolation-for-round-trip-tests`: the test reads the committed `starter/` tree and fixture and never writes to them or to `site/web/app/themes/**`; the attachment is metadata-only and the `sek/theme_directory` and `sek/render_mode` filters are removed in `tearDown()`. `git status` on themes is empty.
- `spec-trajectory-decisions-in-spec-durable-records`: the `sek.yml` decision and the D2/D3 mini-theme architecture are recorded in `spec.md` (Architecture Overview and Planning Decisions).
- `sweep-table-in-handoff` (stored-shape clause): image shape confirmed from the React field, the sanitiser and the importer before writing the template; sink table above.
- `handoff-runtime-read`: live files were read at session start; no stale line number was relied on.
- `test-failures-never-out-of-scope`: both suites green.
