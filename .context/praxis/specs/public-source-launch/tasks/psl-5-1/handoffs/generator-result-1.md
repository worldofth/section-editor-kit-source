docs_head_before: 4854cb1
prefix_before: `[check-prefix] FAILED: 73 hits in 16 files (1160 files scanned, 64 binary skipped)`, exit=1 (per-slice psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0, as at authoring)
prefix_after_gate: exit=2; the one line `[check-prefix] could not run: cannot read docs-site/src/lib/field-reference/_generated/global-section.mdx: ENOENT: no such file or directory, open '/data/projects/wp-component-editor/docs-site/src/lib/field-reference/_generated/global-section.mdx'`
prefix_after_inprocess: docs hits 0 files 0 (baseline of the same script before any edit: docs hits 73 files 16)
schema_cmp: exit 0 after the copy (it differed at byte 155375 before)
fragments_removed: global-section.mdx (the only change under `_generated/`; 42 fragments now)
routes_before: 35
routes_after: 35
routes_diff_exit: 0
redirects_added: none
docs_gates: type-check exit 0 (0 errors, 0 warnings, 0 hints, 26 files); test exit 0, 6 files and 178 tests passed; build exit 0, 36 pages built; check:field-reference exit 0 (42 fragments up to date)
check_docs_links: exit 0, `docs-links.json is up to date.`

# Generator result: psl-5-1

## What was implemented

The docs site now matches the shipped `sek` to `sekeditor` rename. Every one of the 73 sweep hits was changed to the form its own `mapping.yaml` row gives, each traced to the executing definition (table below). The download page's update section was rewritten to describe the 1.0.1 GitHub updater. The docs-site schema copy was refreshed from free's committed schema, the field reference was regenerated (the `global-section` fragment is gone), and both pages that imported that fragment were made true, with a prose catalogue entry and a premium badge. No page slug changed, so no redirect was added. The prefix gate cannot exit 0 until the orchestrator commits the fragment deletion; the in-process docs stratum proves zero hits now.

Three consequences of the schema refresh that the prompt did not name were found and fixed, because they were false once the schema lost its 43rd arm: `reference/json-schema.mdx` said the union has "43 variants" and the catalogue has "43 generated fragments" (now 42 each, plus one added sentence that the premium `global-section` type has no arm); `defining-sections/field-types.mdx` said the catalogue is "generated in full" and "every one of the 43 types, generated in full" (now worded as 42 generated tables plus `global-section` in prose); the catalogue intro said every table is generated from the schema (now names the exception). See Deviations D1.

## Files changed

Docs-site (nested repo `/data/projects/wp-component-editor/docs-site/`, 25 paths in `git -C docs-site status --porcelain`):

- `astro.config.mjs` - sidebar label only (`slug` untouched).
- `src/content/docs/getting-started/download.mdx` - `## Update the plugin` rewritten (see below).
- `src/content/docs/getting-started/demo-sections.mdx`, `install.mdx`, `your-first-section.mdx` - renames; the `page.php` replacement statement now equals `StarterInstaller::PAGE_PHP_REPLACEMENT`.
- `src/content/docs/defining-sections/render-pipeline.mdx`, `render-sections-template-tag.mdx`, `config-and-yaml.mdx` - renames (title, description and body of the tag page).
- `src/content/docs/core-concepts/config-as-source-of-truth.mdx`, `global-sections.mdx`, `handles-and-blade.mdx`, `reconciliation.mdx`, `sections-and-fields.mdx` - renames; `handles-and-blade.mdx` also had its theme-helper paragraph made true (rows T7 to T9).
- `src/content/docs/schema-evolution/mass-migration.mdx`, `reconciliation-in-depth.mdx` - renames.
- `src/content/docs/reference/field-types-catalogue.mdx` - fragment import and element removed, `<Premium />` import added, prose `global-section` entry, description and intro made true.
- `src/content/docs/defining-sections/global-sections-authoring.mdx` - fragment import and element removed.
- `src/content/docs/reference/json-schema.mdx`, `src/content/docs/defining-sections/field-types.mdx` - count and "generated in full" wording made true (D1).
- `src/lib/field-reference/section.schema.json` - `cp` from free's schema.
- `src/lib/field-reference/_generated/global-section.mdx` - deleted by the generator.
- `src/lib/field-reference/generate.mjs` - `PREMIUM_ALLOWLIST` constant and its comment only.
- `src/lib/field-reference/generate.test.ts` - premium test replaced (decisions below).
- `src/assets/screenshots/RECIPE.md`, `manifest.yaml` - text only.

Monorepo: this handoff and `process-reflection-generator.md` only. `git status --porcelain` in the monorepo is empty (the handoffs folder does not show; nothing else changed).

## The five open notes (session-033.md:117 to :121) and how each closed

1. `[psl-3-3 → psl-5-1] docs-site/.../download.mdx (:42-66, "Updates are manual for now") - false for copies at 1.0.1 or later ...` Closed: the section now says 1.0.1+ GitHub copies update through WordPress and a 1.0.0 copy needs one manual update. Trace in "Download page" below.
2. `[psl-1-review, re-carried → psl-5-1] docs-site/src/lib/field-reference/section.schema.json - the docs-site copy still lists type: global-section ...` Closed: `cp` of free's schema, `cmp` exit 0, `npm run generate:field-reference` run, `check:field-reference` exit 0.
3. `[psl-2-3, re-carried → psl-5-1] docs-site pages demo-sections, render-sections-template-tag, render-pipeline, install, your-first-section, handles-and-blade name the old function and filter names ... and pin the old PAGE_PHP_REPLACEMENT text` Closed: rows R1 to R30 below; `demo-sections.mdx` quotes the live constant.
4. `[psl-2-5, re-carried → psl-5-1] RECIPE.md:166, render-pipeline.mdx:27, mass-migration.mdx:35,67,82 - five hits still name the old REST namespace` Closed: rows N1 to N5; the forms are `sekeditorp/v1/usage/rebuild`, `sekeditor/v1/render-content/{postId}` and `sekeditorp/v1/migrations/{preview,apply,apply-all}`, each confirmed against `register_rest_route`.
5. `[psl-2-7, re-carried → psl-5-1] docs-site (16 files, 73 hits) - check:prefix --include-docs exits 1 ...; psl-5-1 closes the stratum when the command exits 0` Closed in process: `docs hits 0 files 0`. The gate command itself exits 2 until the deletion is committed (see Gates). Its exit 0 is for psl-5-2's gate 3 and psl-5-3's verifier.

## Predecessor deviations (quoted)

- psl-2-7 `generator-result-2.md`, `## Deviations`: "None." Its coordination notes record the Plugin Check `sekeditor/theme` harness artefact, which does not touch docs-site.
- psl-3-3 `generator-result-1.md`, `## Deviations`: "None." Its `## For psl-5-1` section is the origin of note 1 (download page). No further `For psl-5-1:` item.
- psl-3-5 `generator-result-1.md`, `## Deviations`: "None." No `For psl-5-1` line. `changelog.mdx` `## 1.0.1 (current)` is untouched, including its allowlisted pre-rename pair (`sek()` or `sek_render_sections()`, rule `rename-notice-old-calls`): `rg -l -F sek_render_sections docs-site/dist` lists only `dist/changelog/index.html`.

## Truthfulness table (every rename row)

Plugin column: F = free (`site/web/app/plugins/section-editor-kit`), P = Pro (`.../section-editor-kit-pro`), T = theme. `mapping.yaml` row ids in brackets. Definition lines are the executing definitions read this session.

| # | docs file (hit lines at baseline) | old | new | defined at | plugin |
|---|---|---|---|---|---|
| R1 | astro.config.mjs:86 (label) | `sek_render_sections` [fn-sek-render-sections] | `sekeditor_render_sections` | F `includes/helpers.php:170` | F |
| R2 | defining-sections/render-sections-template-tag.mdx:2,3,6,15,19,29,38,50,59 (title, description, body, signature, example) | `sek_render_sections` | `sekeditor_render_sections` | F `includes/helpers.php:170` (`(?int $postId = null): string`, returns `''` at the service and post-id guards, `renderPage` at `:182`) | F |
| R3 | same page :59,60,61 | `$sek_starter_sections` [var-sek-starter-sections] | `$sekeditor_starter_sections` | F `starter/page-templates/sek-starter-template.php:18-19` (verbatim loop body) | F |
| R4 | defining-sections/render-pipeline.mdx:35,38,82,174 | `sek_render_sections` | `sekeditor_render_sections` | F `helpers.php:170` | F |
| R5 | render-pipeline.mdx:27 | `sek/v1/render-content` [rest-sek-v1-render-content] | `sekeditor/v1/render-content` | F `includes/RestController.php:119` (`CREATABLE` = POST, `{postId}` int); namespace constant in the same file | F |
| R6 | render-pipeline.mdx:66,72 | `sek/render_mode` [hook-sek-render-mode] | `sekeditor/render_mode` | F `includes/SectionRenderer.php:93` (`apply_filters('sekeditor/render_mode', 'classic')`, only `'sage'` selects Blade at `:94`) | F |
| R7 | render-pipeline.mdx:112,129,131,134 (4 forms) | `sek()` [fn-sek] | `sekeditor()` | F `section-editor-kit.php:54` (returns the `SectionRenderer`) | F |
| R8 | render-pipeline.mdx:115,124,127 | `sek_text` [fn-sek-text] | `sekeditor_text` | F `helpers.php:85` | F |
| R9 | render-pipeline.mdx:117 | `sek_text_value` [hook-sek-text-value] | `sekeditor_text_value` | F `helpers.php:89` (`apply_filters('sekeditor_text_value', $rendered, $value)`) | F |
| R10 | render-pipeline.mdx:130 | `sek_image`, `sek_image_url` [theme-sek-image, theme-sek-image-url] | `starterkit_classic_image`, `starterkit_classic_image_url` | T `starterkit-classic/inc/helpers.php:39`, `:48`; they wrap `sekeditor()->imageTag()`/`imageUrl()` (F `includes/SectionRenderer.php:215`, `:224`; both return `''` for an empty id). The sentence names `starterkit-classic`, so P8 gives its prefix | T |
| R11 | getting-started/demo-sections.mdx:54,169 | `sek_render_sections` | `sekeditor_render_sections` | F `helpers.php:170`; the page template file calls it (`sek-starter-template.php:18`) | F |
| R12 | demo-sections.mdx:81 (2x `sek_render_sections`, 2x `$sek_out`) [var-sek-out] | `if (function_exists('sek_render_sections') && ($sek_out = sek_render_sections()) !== '') { echo $sek_out; } else { the_content(); }` | `if (function_exists('sekeditor_render_sections') && ($sekeditor_out = sekeditor_render_sections()) !== '') { echo $sekeditor_out; } else { the_content(); }` | F `includes/StarterInstaller.php:55` (`PAGE_PHP_REPLACEMENT`; the PHP string escapes are `\$`, so the effective text has bare `$`). Copied from the constant, then compared by eye character for character | F |
| R13 | getting-started/install.mdx:99 | `sek/render_mode` | `sekeditor/render_mode` | F `SectionRenderer.php:93` | F |
| R14 | install.mdx:101 | `sek_render_sections` | `sekeditor_render_sections` | F `helpers.php:170` | F |
| R15 | getting-started/your-first-section.mdx:98,99,108,113,114,127 | `sek_text` | `sekeditor_text` | F `helpers.php:85` | F |
| R16 | your-first-section.mdx:120 | `sek/render_mode` | `sekeditor/render_mode` | F `SectionRenderer.php:93` | F |
| R17 | your-first-section.mdx:128 | `sek_image` | prose now names `starterkit_classic_image()` (`starterkit-classic`) and `starterkit_image()` (Sage `starterkit`) | T `starterkit-classic/inc/helpers.php:39`; T `starterkit/app/helpers.php:25`. The sentence says "the starter kit's theme" with no single theme, and both themes ship `icon()` (`inc/helpers.php:74`, `app/helpers.php:60`), so both names are given | T |
| R18 | your-first-section.mdx:187 | `_sek_data` [meta-sek-data] | `_sekeditor_data` | F `includes/PostMeta.php:26` (`register_post_meta('', '_sekeditor_data', ...)`), written at `:86` | F |
| R19 | core-concepts/handles-and-blade.mdx:69,70,82,83,105,117 | `sek_text` | `sekeditor_text` | F `helpers.php:85` | F |
| R20 | handles-and-blade.mdx:108,112 | `sek_image` | `starterkit_classic_image` (list item and the "theme helpers" sentence) | T `starterkit-classic/inc/helpers.php:39`. The sentence cites `inc/helpers.php`, which exists only in `starterkit-classic` (the Sage themes use `app/helpers.php`). `mapping.yaml` row note says docs pages take `starterkit_image`; here the cited file decides, so the row note is not followed (see Deviations D2) | T |
| R21 | core-concepts/config-as-source-of-truth.mdx:18,39,54; reconciliation.mdx:10,59; sections-and-fields.mdx:21; defining-sections/config-and-yaml.mdx:82; schema-evolution/reconciliation-in-depth.mdx:123 | `_sek_data` | `_sekeditor_data` | F `PostMeta.php:26`. The values are the editor's saved values (written by free), which is what each sentence describes | F |
| R22 | core-concepts/global-sections.mdx:10 (Pro-subject page) | `_sek_data` | `_sekeditor_data` (never a `sekeditorp` form) | F `PostMeta.php:26`; Pro only reads it (`pro/includes/Migrations/SectionDescent.php:37` comment, `Bootstrap.php:75-76`). Name changed only; the sentence is unchanged | F |
| R23 | schema-evolution/mass-migration.mdx:35 | `sek/v1/migrations` [rest-sek-v1-migrations] | `sekeditorp/v1/migrations` (`/preview`) | P `includes/RestController.php:387` (`GET`; XOR of `section`/`content-type` enforced by the route `validate_callback` at `:392-410`, matching the sentence "rejects both present or both absent") | P |
| R24 | mass-migration.mdx:67 | same | `POST /sekeditorp/v1/migrations/apply` | P `RestController.php:433` | P |
| R25 | mass-migration.mdx:82 | same | `POST /sekeditorp/v1/migrations/apply-all` | P `RestController.php:548` (`CREATABLE`, required `scope` arg) | P |
| R26 | screenshots/RECIPE.md:164 | `wp_sek_section_usage` [table-sek-section-usage] | `wp_sekeditorp_section_usage` | P `includes/UsageTableContract.php:25`, `UsageIndexer.php:213` (`$wpdb->prefix . 'sekeditorp_section_usage'`) | P |
| R27 | RECIPE.md:165 | `SEKPro\UsageIndexer` [ns-sekpro] | `SEKEditorPro\UsageIndexer` | P `includes/UsageIndexer.php:5` (`namespace SEKEditorPro;`); `save_post` wiring at P `Bootstrap.php:78` | P |
| R28 | RECIPE.md:166 | `POST /sek/v1/usage/rebuild` [rest-sek-v1-usage] | `POST /sekeditorp/v1/usage/rebuild` | P `RestController.php:220` (`CREATABLE`). Pro registers only sub-routes under `/usage/`; the page names `/usage/rebuild`, which exists | P |
| R29 | RECIPE.md:178 | `_sek_data` | `_sekeditor_data` | F `PostMeta.php:26` | F |
| R30 | screenshots/manifest.yaml:551 (comment) | `_sek_data` | `_sekeditor_data` | F `PostMeta.php:26` | F |

All 73 baseline hits fall in rows R1 to R30 (the in-process count went 73 to 0), so no hit is unreconciled.

Behaviour rows (sentences touched or re-read; each checked against the executing line):

| # | page and sentence | result | executing line |
|---|---|---|---|
| B1 | render-pipeline: "`POST /sek/v1/render-content/{postId}` ... `render($postId, $valuesRecord)` backs the route" | true after rename | F `RestController.php:119`, handler `handleRenderContent` (`:283` docblock) |
| B2 | render-pipeline: "Only the literal `'sage'` selects Blade; any other return value falls back to `'classic'`" | true | F `SectionRenderer.php:93-94` |
| B3 | render-pipeline: `sekeditor()` "the plugin's `SectionRenderer` instance ... handling an empty/missing id gracefully (returning `''`)" | true | F `section-editor-kit.php:54-56`; `SectionRenderer.php:215-229` |
| B4 | render-pipeline: `sekeditor_text` "through `do_shortcode()`, then `apply_filters('sekeditor_text_value', ...)`", shortcode field composes `[tag attr="value"]content[/tag]` | true | F `helpers.php:85-90`, `sekeditor_compose_shortcode_value` at `:34` |
| B5 | template-tag page: returns the markup, wrapper `<div data-sek-sections>`, `''` when no data, post missing, no config or plugin not loaded; the preview candidate list | true | F `helpers.php:170-183` and its docblock `:140-168` (the docblock's candidate list equals the page's) |
| B6 | template-tag page: starter template is "a complete example" that guards with `function_exists` | true. The page omits the file's `ABSPATH` guard and a `phpcs:ignore` comment; the page's snippet starts at `get_header();`. Unchanged from before the rename | F `starter/page-templates/sek-starter-template.php:12-28` |
| B7 | mass-migration: preview route "exactly one of a `section` or `content-type` query param" | true | P `RestController.php:392-410` |
| B8 | handles-and-blade: "`starterkit_classic_image()` ... an `<img>` (or its URL)" | the old "(or its URL)" was loose: the URL comes from the sibling `_url` helper. Reworded | T `starterkit-classic/inc/helpers.php:39-54` |
| B9 | handles-and-blade: "the starter kit defines them in its `inc/helpers.php`" | false for the Sage `starterkit` theme (uses `app/helpers.php`). Reworded to name both | T `starterkit/app/helpers.php:25,34,60` |
| B10 | demo-sections: `page.php.sek-backup`, demo page `sek-starter-demo` titled "SEK starter", template named "SEK Starter" | still true (not renamed; file and display names are allowlisted) | F `StarterInstaller.php:52`; `DemoDescriptor.php:99-100`; template header `Template Name: SEK Starter` |

## Download page (`getting-started/download.mdx`, `## Update the plugin`)

Before: "Updates are manual for now. Download the new release's `section-editor-kit.zip` and upload it the same way." Then the upload walk-through, then "Listing SEK on WordPress.org is planned. This page does not date it, and it does not promise that copies installed from GitHub will then update themselves. Until that is settled, update by uploading the new ZIP."

After: an intro (1.0.1+ GitHub copies update through WordPress; 1.0.0 needs one manual update; where the version shows), `### Update from WordPress (1.0.1 or later)`, `### Update by uploading the ZIP` (the old upload text unchanged, framed for 1.0.0 and for anyone updating by hand). The wp.org paragraph is removed (the page describes the GitHub download only).

Trace, claim by claim, along the reader's steps (step-and-actor clause; the actor is named in the prose):

| claim in the new text | actor | executing line |
|---|---|---|
| A 1.0.1+ copy from the GitHub download finds updates through WordPress | plugin registers, core fires | updater registered only when the header carries the GitHub `Update URI` (`GitHubUpdater.php:117-125`); loaded by the main file under `file_exists` (`section-editor-kit.php:31-32`); the github channel writes the header (`scripts/package-free.mjs:271`, `CHANNEL_HEADER_LINE`); core fires `update_plugins_github.com` for each plugin with that host (`site/web/wp/wp-includes/update.php:555`) |
| A 1.0.0 copy has no check | n/a | changelog `## 1.0.1 (current)`: "This starts with 1.0.1, so a 1.0.0 copy needs one manual update" (`changelog.mdx:28-29`); the updater class was added in psl-3-3, after 1.0.0 |
| On **Plugins**, a notice "There is a new version of Section Editor Kit available" with a **View version details** link, and **update now** for accounts that can update plugins | WordPress core | `wp-admin/includes/update.php:551` (`update now` branch), `:524` (the `! current_user_can('update_plugins')` branch, no update link) |
| On **Dashboard**, **Updates**, the plugin is listed; check it and select **Update Plugins** | WordPress core | `wp-admin/update-core.php:493` (text), `:496` (button); menu entry `wp-admin/menu.php` Updates under Dashboard |
| **View version details** shows the new version, required WordPress and PHP versions, description and changelog | plugin answers `plugins_api`, core renders | `GitHubUpdater.php:166-196` (`version`, `requires`, `requires_php`, `sections.description`, `sections.changelog`) |
| **update now** / **Update Plugins** download the release's `section-editor-kit.zip` from GitHub and install it in place | core downloads the `package` the plugin returns | `GitHubUpdater.php:151` (`'package' => $manifest['package']`), validated to `https://github.com/worldofth/section-editor-kit/releases/download/{version}/section-editor-kit.zip` at `:224-240` |
| WordPress decides when to look for plugin updates; opening **Plugins** or **Updates** can trigger a look | WordPress core | `wp-includes/update.php:1194-1196` (`load-plugins.php`, `load-update.php`, `load-update-core.php` hook `wp_update_plugins`), `:1094-1095` (twicedaily schedule); no frequency is promised in the text |
| SEK answers by asking GitHub for the `update.json` file attached to the latest release; your server makes the request | plugin | `GitHubUpdater.php:74` (`MANIFEST_URL`), `:310` (`wp_safe_remote_get`, server-side) |
| The plugin reuses what it fetched for 12 hours | plugin | `GitHubUpdater.php:84` (`SUCCESS_TTL = 43200`), cache read at `:287-292`, write at `:299` |
| A failed request is remembered for 1 hour and not repeated in that time | plugin | `:85` (`FAILURE_TTL = 3600`), `:290` (a cached failure returns `null` with no request), `:297` |
| During **Check again** on **Updates**, the plugin fetches fresh | core sends the flag, plugin honours it | link `wp-admin/update-core.php:1117` (`?force-check=1`); `GitHubUpdater.php:260-267` (`isForceCheck`, needs `update_plugins`), `:287` (cache skipped). Worded "When WordPress asks during **Check again**" because core's own plugin check has a 1-minute floor on that screen (`wp-includes/update.php:382-384`), so the filter is not always reached |
| If the plugin cannot read the release information it reports no update and shows no error | plugin | `GitHubUpdater.php:143-145` (`return false`), `:173-175` (hands back `$result`); class docblock `:30-32` |
| New release needing a newer PHP: notice "does not work with your version of PHP", no **update now** | WordPress core, from the plugin's `requires_php` | `GitHubUpdater.php:154` (`requires_php`); `wp-admin/includes/update.php:570`; `scripts/build-update-json.mjs:35` puts `requires_php` in `update.json` |
| 1.0.1 renames the PHP functions, hooks and other names with no compatibility layer, and saved data under the old names is not carried over | n/a (history) | quoted from `changelog.mdx:20-27` ("There is no compatibility layer ... anything saved under the old names is not carried over") |

Data-flow clause: the check's only outbound request is `wp_safe_remote_get(MANIFEST_URL)` (`GitHubUpdater.php:310`); the install step downloads the `package` URL core is given. The text does not claim the request carries no site information (core's HTTP layer adds its default `User-Agent`), and it uses no "only" or "never" sentence. The reader-facing wording makes no frequency promise: the two durations are the plugin's own constants (`SUCCESS_TTL`, `FAILURE_TTL`).

## Catalogue entry, test and comment decisions

- `field-types-catalogue.mdx`: removed the `GlobalSectionOptions` import and `<GlobalSectionOptions />`; added `import Premium from '../../../components/Premium.astro';` (the path `config-editor.mdx` uses at its depth) and, where the element was, `### \`global-section\` <Premium />` with a three-sentence prose entry (a reference picker, accepts only the common base, link to `/defining-sections/global-sections-authoring/#the-global-section-field-type`). The badge says only "Premium"; the entry says nothing about schemas, builds or gating. The anchor exists: the target page has `## The \`global-section\` field type`, and `docs-links`/build pass. Frontmatter `description` is now "The catalogue of every field type and its valid config options." (the word "generated" is gone). The intro now says each table is generated "except `global-section`, which is covered in prose below"; "43 field types at the time of writing" stays true (42 arms plus `global-section`, which `pro/src/types.ts:14` still declares as a field type with no options).
- `global-sections-authoring.mdx`: removed the import and element; the next paragraph ("the common base every field type shares ... and nothing more: no type-specific `options` object") re-read and kept: it matches `pro/src/types.ts:14` (`'global-section': Record<never, never>`) and the deleted fragment's old "No configuration options" row.
- `generate.test.ts`: the test "marks the premium arm (global-section) with a tier label" is replaced by (a) real-schema tests that `types` has no `global-section`, the fragment is `undefined`, and no real fragment carries `**Premium**`; (b) a new hermetic `describe('computeFragments: premium tier label')` using the existing fixture schema with `premiumAllowlist: ['text']` (asserts `text` has the label and `select` and `children` do not) and with `[]` (asserts none do). This keeps the tier-label path under test. Test total 178 (was passing at baseline too; the count is the post-edit count).
- `generate.mjs`: `PREMIUM_ALLOWLIST` is now `[]`; the comment says the committed schema is free's, `global-section` is no longer an arm (psl-1-5 D1), the type is documented in prose on the catalogue page, and a type named in the list would get a one-line tier label only. Decision: an empty constant plus the parameter (`premiumAllowlist`, unchanged) keeps the extension point, rather than deleting the mechanism or leaving a dead `'global-section'` entry.

## Screenshots (step 6)

Text only: `RECIPE.md` (R26 to R29) and `manifest.yaml` (R30, a comment). `git -C docs-site diff -- src/assets/screenshots/manifest.yaml | rg '^[+-]' | rg 'consumedBy|path|id:'` returns nothing (rc 1), so no `consumedBy`, `path` or `id` line moved; no embed was added or removed in any page.

For psl-5-review: no capture can be identified from the manifest as showing a pre-rename name. Every `source.url` in `manifest.yaml` already carries the renamed admin slugs (`sekeditor-config`, `sekeditor-config-edit`, `sekeditor-starter-install`, `sekeditorp-section-usage`, `sekeditorp-mass-migration`, `sekeditorp-global-sections`, `sekeditorp-global-sections-edit`), and the other URLs are post edit screens and the showcase page. Pixels inside the PNGs (for example a function name in a rendered code sample, or `sek-` section ids) cannot be listed from the manifest; a reviewer who wants certainty should view `editor-*` and `premium-*` captures. The host `sek.dev.tom-hopkins.com` is the dev site name (allowlist row `repo-and-site-names`).

## Slugs

`diff routes-before.txt routes-after.txt; echo "exit=$?"` printed nothing and `exit=0`; 35 routes before and after (the build reports 36 pages, the extra one being the 404). The rename changed identifiers and one sidebar label, not file names or slugs. Answer to the spec's open question "whether any docs-site page slug changes with the rename": no. No `public/_redirects` file was created.

## Leak and voice evidence (every changed `.mdx`, 18 pages; the deleted fragment excluded)

- Em dash by codepoint: `rg -c '\x{2014}'` over all 18 pages returns no match (rc 1). The deleted fragment contributes nothing.
- Banned terms (`solution`, `page builder`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`, whole-word, case-insensitive): over the lines I added, zero hits. Over the whole files, five pre-existing hits, all code or WordPress identifiers and so exempt: `field-types-catalogue.mdx:34` and `:154` (`block-padding`), `field-types.mdx:37` (`block-padding`), `install.mdx:31` ("block editor", WordPress's own name), `demo-sections.mdx:115` (`block-templates/index.html`).
- Tier leak grep (`build flag|feature.flag|licens|section-editor-kit-pro|Section Editor Kit Pro|\bPro\b|global\.yaml`): over the lines I added, zero hits. Whole-file hits, all pre-existing and not in my hunks: `download.mdx:11-12` (the sanctioned pointer to Get Pro, "To get the premium plugin, Section Editor Kit Pro, see Get Pro"); `install.mdx:49` (the "free or premium download" phrasing); `global-sections-authoring.mdx:23,31,34,41,51,54,58,65,99` (`global.yaml` as the file an author adds to use the feature, not a gating mechanism; my edit there only deleted an import and an element). `download.mdx`, the page I rewrote, names no Pro product beyond the sanctioned pointer; its new section mentions no licensing.
- The new catalogue entry's only tier wording is the `<Premium />` badge.

## Gates

1. `cd docs-site`: `npm run type-check` exit 0 (26 files, 0 errors, 0 warnings, 0 hints); `NO_COLOR=1 npm test` exit 0, `Test Files 6 passed (6)`, `Tests 178 passed (178)` (the voice gate `no-emdash.test.ts` is in that run); `npm run build` exit 0, `36 page(s) built`; `npm run check:field-reference` exit 0, `Field-type reference fragments are up to date (42 fragment(s)).`
2. Root `npm run check:docs-links` exit 0, `docs-links.json is up to date.`
3. Step 7:
   - `npm run check:prefix -- --include-docs` exit 2, stderr line only the cannot-read line quoted in the header (no other hit, no other file). Baseline at step 1 was `exit=1`, `FAILED: 73 hits in 16 files`.
   - The in-process script (written to the session scratch dir, mirroring `runCheck`'s per-file loop):
     ```js
     import { readFileSync, existsSync } from 'node:fs'
     import { REPO_ROOT, loadContract, listDomainFiles, isBinaryFile, findLineHits } from '/data/projects/wp-component-editor/scripts/check-prefix-sweep.mjs'
     const { rows, rules } = loadContract()
     const all = await listDomainFiles(REPO_ROOT, { includeDocs: true })
     const files = all.filter((f) => f.display.startsWith('docs-site/') && existsSync(f.abs))
     let hits = 0
     const hitFiles = new Set()
     for (const file of files) {
       if (isBinaryFile(file.abs)) continue
       const text = readFileSync(file.abs, 'utf8')
       text.split('\n').forEach((line, idx) => {
         for (const hit of findLineHits(line, rows, rules)) {
           hits++
           hitFiles.add(file.display)
           if (process.env.VERBOSE) console.log(`${file.display}:${idx + 1}: ${hit.row.old} [${hit.row.id}]`)
         }
       })
     }
     console.log(`docs hits ${hits} files ${hitFiles.size}`)
     ```
     Baseline output before any edit: `docs hits 73 files 16` (it reproduces the gate). After the edits: `docs hits 0 files 0`.
   - `npm run check:prefix` (no flag): exit 0, `clean: 0 hits (1040 files scanned, 31 binary skipped)`.
4. `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts`: exit 0, `Test Files 1 passed (1)`, `Tests 65 passed (65)`.
5. Leak and voice greps: see the previous section.
6. `git -C docs-site status --porcelain` lists 25 paths, all in scope: the 18 `.mdx` pages, `astro.config.mjs`, `RECIPE.md`, `manifest.yaml`, `section.schema.json`, `generate.mjs`, `generate.test.ts`, and the `global-section.mdx` deletion. No other `_generated/` change (the build rewrites them byte-identically), no `public/_redirects`. Monorepo `git status --porcelain` is empty apart from this task's `handoffs/`.

## Deviations

- D1: Fixed four pages the prompt did not list (`reference/json-schema.mdx`, `defining-sections/field-types.mdx`, plus the catalogue intro sentence and one added sentence in `json-schema.mdx`) because the schema refresh made their sentences false ("43 variants", "43 generated fragments", "generated in full"). I also added to `json-schema.mdx` one sentence saying the premium `global-section` type has no arm in the schema, so a schema-aware editor flags it although SEK accepts it; this follows from the maker-accepted psl-1-review decision and I could not find another page that states it.
  - pre_approved: false (the prompt step 4.3 says "Make the consumers true" for the two fragment importers, not these pages; the closest sanction is step 2's "Prose around a renamed name stays true" and the Boundaries' "docs-site pages under `src/content/docs/`")
  - budget_counted: true
- D2: For handles-and-blade `sek_image` (R20) I used `starterkit_classic_image`, not the `starterkit_image` that the `theme-sek-image` row note suggests for "docs-site pages that name it as the starter kit's helper". The sentence cites `inc/helpers.php`, which is the classic theme's file (`starterkit-classic/inc/helpers.php:39`); the Sage `starterkit` theme keeps its helpers in `app/helpers.php`. The prompt's step 2 ("Read the surrounding example to decide which theme it is") sanctions the per-page decision; the row note is a general default.
  - pre_approved: true (prompt step 2, "Theme helpers (plan P8)": "Read the surrounding example to decide which theme it is, and say so in the table row")
  - budget_counted: false

In-scope fixes (not deviations): the handles-and-blade helper paragraph was also reworded (B8, B9) because the old sentences were false for the Sage theme once the names were made specific.

decision: needed (maker, for psl-5-review): the docs now say a schema-aware editor flags `type: global-section`. If the `sek` CLI or an editor-side validator that reads free's schema should accept the premium type, that is a shipped-code change (a Pro-side schema extension), which the psl-1-review decision declined. Nothing in `mapping.yaml` or `allowlist.yaml` needed a change, and no hit was left for the allowlist.

## Coordination notes

- COORDINATION-NOTE (open): [psl-5-1 → psl-5-2] the full gate `npm run check:prefix -- --include-docs` exits 2 on the deleted, still-listed `_generated/global-section.mdx` until the orchestrator commits the docs-site deletion; after that commit it must read `clean: 0 hits` with exit 0 (this handoff proves it only in process: `docs hits 0 files 0`).
- COORDINATION-NOTE (open): [psl-5-1 → psl-5-3] deploy builds from the docs-site HEAD that contains this task's commit; `docs-site/dist` here was built at working-tree state and is gitignored.
- For psl-5-review: the capture-pixel question in the Screenshots section (no capture can be identified from the manifest alone).

## Lessons applied

- `trace-docs-claims-per-execution-path`: facet (a) per identifier: every hit took the name its own mapping row gives, traced to the plugin that defines it (free names to `sekeditor*`, Pro routes, table and namespace to `sekeditorp*`/`SEKEditorPro\`; `global-sections.mdx` names free's `_sekeditor_data`, never a `sekeditorp` form), with the three theme prefixes chosen per page (R10, R17, R20). Facet (d) on the download page: each sentence is attributed to WordPress core or the plugin along the reader's path (Plugins notice, Updates screen, View details, update now, Check again), with `file:line` per row. The per-path clause applied to the Check-again sentence (core's 1-minute floor), and to the page's claim about where the helpers live (B9).
- `nested-repo-extraction-inheritance-breaks`: every docs-site search and git command named `docs-site/` or ran from inside it (root `rg` skips it); the baseline and the end state both used `git -C docs-site`; the root-suite coupling was run: `check:docs-links` (reads the docs checkout) exit 0 and `check-prefix-sweep.test.ts` green; the prefix gate's dependence on `git ls-files` of the nested repo is what produced the expected exit 2.
- `detector-must-not-contain-its-own-token`: the em-dash check is `rg -c '\x{2014}'`, written by escape; the new tests in `generate.test.ts` contain no banned token (they assert `**Premium**`, not a banned glyph); the sweep script reads its tokens from `mapping.yaml` via the checker, and the handoff describes the old function and prefix names only inside code spans.

## For psl-5-3

- `<LIVE_CHECK_PATH>`: `/defining-sections/render-sections-template-tag/`
- `<LIVE_CHECK_NEEDLE>`: `sekeditor_render_sections`. Confirmed in my built output: `rg -o -F 'sekeditor_render_sections' docs-site/dist/defining-sections/render-sections-template-tag/index.html | wc -l` prints 18.
- Rename pages whose served text the verifier can compare (route under the docs host; each carries at least one renamed identifier): `/defining-sections/render-sections-template-tag/`, `/defining-sections/render-pipeline/`, `/getting-started/demo-sections/`, `/getting-started/install/`, `/getting-started/your-first-section/`, `/core-concepts/handles-and-blade/`, `/core-concepts/config-as-source-of-truth/`, `/core-concepts/global-sections/`, `/core-concepts/reconciliation/`, `/core-concepts/sections-and-fields/`, `/defining-sections/config-and-yaml/`, `/schema-evolution/reconciliation-in-depth/`, `/schema-evolution/mass-migration/`. Also changed in substance: `/getting-started/download/` (needle `update.json`), `/reference/field-types-catalogue/` (needle `global-section`, and the page no longer carries a generated `global-section` table), `/reference/json-schema/` (needle `variants (at the time of writing)`, preceded by `of 42`).
- Route list unchanged (35 routes), so no redirect rule is expected; the only old-name text left on the built site is the allowlisted pair on `/changelog/`.
