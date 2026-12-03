verdict: pass
docs_gates: type-check exit 0 (0 errors, 0 warnings, 0 hints); test exit 0, 6 files and 178 tests passed; build exit 0, 36 pages; check:field-reference exit 0 (42 fragments up to date)
check_docs_links: exit 0, `docs-links.json is up to date.`
check_prefix_docs_gate: exit 2; `[check-prefix] could not run: cannot read docs-site/src/lib/field-reference/_generated/global-section.mdx: ENOENT: no such file or directory, open '/data/projects/wp-component-editor/docs-site/src/lib/field-reference/_generated/global-section.mdx'` (stderr, the only line besides npm's two `>` header lines)
check_prefix_docs_inprocess: docs hits 0 files 0 (152 docs-site files scanned); positive control `findLineHits` on the planted `<?php echo sek_render_sections(); ?>` line (built at run time) = 1 hit
check_prefix_root: exit 0, `clean: 0 hits (1040 files scanned, 31 binary skipped)`
schema_cmp: exit 0
routes_diff_exit: 0
mutants: 3 run; 3 tripped
names_traced: 19 distinct names; 19 defined in the documented plugin (or theme)

# Evaluator Result: psl-5-1 (iteration 1)

status:
  typecheck: passed (docs-type-check)
  lint: not-applicable (docs-site is outside root lint; not in validations)
  test: passed (docs-test)
  build: passed (docs-build)
  browser: not-applicable
  overall: passed

## Phase 1: mechanical checks

| # | command | exit | result |
|---|---|---|---|
| 1 | `cd docs-site && npm run type-check` | 0 | 0 errors, 0 warnings, 0 hints |
| 2 | `cd docs-site && NO_COLOR=1 npm test` | 0 | `Test Files 6 passed (6)`, `Tests 178 passed (178)` |
| 3 | `cd docs-site && npm run build` | 0 | `36 page(s) built` |
| 4 | `cd docs-site && npm run check:field-reference` | 0 | `Field-type reference fragments are up to date (42 fragment(s)).` |
| 5 | `npm run check:docs-links` | 0 | `docs-links.json is up to date.` |
| 6 | `npm run check:prefix -- --include-docs` | 2 | exactly the one expected cannot-read line on stderr; stdout holds only npm's header; no hit, no other file |
| 7 | in-process docs stratum (the handoff's script, read first, mirrors `runCheck`'s per-file loop; kept only existing `docs-site/` entries) | 0 | `docs hits 0 files 0`; control `findLineHits(planted line)` = 1; the handoff quotes the same script's baseline `docs hits 73 files 16` |
| 8 | `npm run check:prefix` | 0 | `clean: 0 hits (1040 files scanned, 31 binary skipped)` |
| 9 | `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` | 0 | `Test Files 1 passed (1)`, `Tests 65 passed (65)` |
| 10 | `git -C docs-site status --porcelain` before vs after my runs | identical | 25 paths, equals the generator's list; the committed `_generated` fragments are fresh (build and test rewrote nothing) |

The one temporary copy of the stratum script I placed in `scripts/` was removed at once; the root `git status --porcelain` shows only this task's `handoffs/`.

## Phase 2: facts re-derived

- Schema copy: `cmp docs-site/src/lib/field-reference/section.schema.json site/web/app/plugins/section-editor-kit/schemas/section.schema.json` exit 0. `git -C docs-site status --porcelain -- src/lib/field-reference/_generated/` shows only ` D global-section.mdx`.
- Orphan consumers: `rg -n 'global-section\.mdx|GlobalSectionOptions|#global-section' docs-site/src` prints nothing (rc 1). The catalogue's `### \`global-section\` <Premium />` entry imports `Premium` and links `/defining-sections/global-sections-authoring/#the-global-section-field-type` (the built page carries the anchor and the badge). The authoring page's paragraph after the removed element (common base only, no type-specific `options`) is still true (`pro/src/types.ts:14`, per the generator, consistent with the deleted fragment's old "no rows" state). The catalogue frontmatter `description` ("The catalogue of every field type and its valid config options.") is true.
- Count edits: `json-schema.mdx` (42 variants, 42 fragments, one added sentence that `global-section` has no arm) and `field-types.mdx` ("whose options tables are generated", "42 generated options tables, and `global-section` in prose") are true against the 42-arm schema and the 42 fragments. "43 field types at the time of writing" stays true (42 arms + `global-section`).
- Slugs (the spec open question): built `HEAD` of docs-site from `git archive` into a scratch dir (build exit 0, 36 pages) and the working tree; `find dist -name index.html | sed ... | sort` each, 35 routes each, `diff` exit 0. No route changed, so no `/<old>/ /<new>/ 301` line is owed; `docs-site/public/` holds no `_redirects` (`og`, `_headers`, icons, `robots.txt`). Answer: no docs-site page slug changes with the rename.
- Sweep reconciliation: the 73 baseline hits map to 15 mapping rows (fn-sek-render-sections, var-sek-starter-sections, rest-sek-v1-render-content, hook-sek-render-mode, fn-sek, fn-sek-text, hook-sek-text-value, theme-sek-image, theme-sek-image-url, var-sek-out, meta-sek-data, rest-sek-v1-migrations, table-sek-section-usage, ns-sekpro, rest-sek-v1-usage); each has its new name in my table below. The in-process count is 0. No hit was renamed to a name the mapping does not give (the theme rows use the `{theme}_image` pattern; see finding 2).

### Mutant table (copy of `docs-site` with a real `node_modules` copy; only `generate.test.ts` run; baseline 21 passed)

| # | mutated line | asserted attribute | tripped |
|---|---|---|---|
| a | `generate.mjs:196` `lines.push('', '**Premium**');` replaced by `// mutated` | the label is emitted for an allowlisted type | yes: `computeFragments: premium tier label > labels an allowlisted arm and no other` (1 failed, 20 passed) |
| b | copy's `section.schema.json` replaced by `HEAD`'s (carries the `global-section` arm) | the real schema has no `global-section` arm/fragment | yes: `real committed schema > emits no fragment for global-section ...` (1 failed) |
| c | `generate.mjs:49` `PREMIUM_ALLOWLIST = [];` replaced by `['text']` | no real fragment carries the label while the allowlist is empty | yes: `real committed schema > carries no tier label in any real fragment ...` (1 failed) |

Restored copy: 21 passed. The `PREMIUM_ALLOWLIST` comment in `generate.mjs:43-49` is true as written (the committed schema is free's, `global-section` is not an arm, the type is documented in prose).

## Phase 3: truthfulness audit

### Independent name table (extraction written to scratch, run over the diff excluding `_generated`)

| name | definition |
|---|---|
| `sekeditor()` | free `section-editor-kit.php:54` |
| `sekeditor_render_sections` | free `includes/helpers.php:170` |
| `sekeditor_text` | free `helpers.php:85` |
| `sekeditor_text_value` | free `helpers.php:89` (`apply_filters`) |
| `sekeditor/render_mode` | free `includes/SectionRenderer.php:93` |
| `_sekeditor_data` | free `PostMeta.php` and `DemoImporter.php:172` (a Pro page naming it, `core-concepts/global-sections.mdx`, correctly uses the free name) |
| `sekeditor_starter_sections` | free `starter/page-templates/sek-starter-template.php:19` |
| `sekeditor_out` | the `PAGE_PHP_REPLACEMENT` constant, free `StarterInstaller.php:55` |
| `sekeditor/v1/render-content/{postId}` | free `RestController.php:29` (namespace), `:119` |
| `sekeditorp/v1/migrations/preview`, `/apply`, `/apply-all` | Pro `RestController.php:46` (namespace), `:387`, `:433`, `:548` |
| `sekeditorp/v1/usage/rebuild` | Pro `RestController.php:220` |
| `wp_sekeditorp_section_usage` (extracted as `_sekeditorp_section_usage`) | Pro `UsageTableContract.php:25` |
| `SEKEditorPro\UsageIndexer` | Pro `includes/UsageIndexer.php:5` (`namespace SEKEditorPro;`) |
| `starterkit_classic_image`, `starterkit_classic_image_url` | theme `starterkit-classic/inc/helpers.php:39`, `:48` |
| `starterkit_image`, `starterkit_image_url` | theme `starterkit/app/helpers.php:25`, `:34` |

REST route ownership matches: `render-content` is registered by free and documented on the free page; `migrations/*` and `usage/rebuild` are registered by Pro and documented on Pro pages. No mismatch.

### Other checks

- Quoted source: the `demo-sections.mdx:81` code line equals `StarterInstaller::PAGE_PHP_REPLACEMENT` (`StarterInstaller.php:55`) after un-escaping `\$`; identical.
- Download page, along the reader's steps: `GitHubUpdater.php` lives at `includes/Updater/GitHubUpdater.php`, loaded under `file_exists` at `section-editor-kit.php:31`; `update_plugins_github.com` is added at `:123` and `plugins_api` at `:124`, both only when the main file's header has the GitHub `Update URI` (`:109`, `:270-275`); `MANIFEST_URL` `:74`; `SUCCESS_TTL = 43200` (12 hours) `:84`; `FAILURE_TTL = 3600` (1 hour) `:85`; the cache is skipped only on `isForceCheck()` (`:260-266`, `:287`); failure returns `false` (`:144`). The page's 12-hour and 1-hour figures equal those constants. The 1.0.0 copy "has no update check, needs one manual update" matches the changelog line 28-29. No sentence says the wp.org build updates from GitHub (the page scopes the check to copies from the GitHub ZIP). The "Check again" caveat is worded safely.
- Behaviour sentences touched by the rename: `handles-and-blade` helper paragraph now names both themes and their files (`inc/helpers.php` for classic, `app/helpers.php` for Sage), both verified above; `your-first-section` names both image helpers, which exist; render-mode, `_sekeditor_data` and route statements match the definitions listed.
- Discipline greps over the 147 added lines (generated fragments, schema, generator and test excluded): banned-term sweep rc 1 (no hit); tier-leak sweep (`build flag|feature.flag|licens|section-editor-kit-pro|Section Editor Kit Pro|\bPro\b|global\.yaml`) rc 1 (no hit); em dash by codepoint `rg -c '\x{2014}'` over the 18 changed `.mdx` pages plus `RECIPE.md` and `manifest.yaml`: rc 1 (none).
- Screenshot manifest: the diff is the one comment line (`_sek_data` to `_sekeditor_data`); no `id`, `path` or `consumedBy` line moves.
- Edit scope: only the 25 docs-site paths the generator listed; `git -C docs-site diff -- src/content/docs/changelog.mdx` is empty (0 lines); monorepo `git status --porcelain` shows only this task's `handoffs/` (index.yaml modified, generator files untracked).

## Qualitative findings

No blocking finding. Two notes, neither requiring iteration:

1. The generator's D1 (four pages the prompt did not list, plus one sentence on `json-schema.mdx` that a schema-aware editor flags `type: global-section`) is correct and necessary: each sentence would have been false after the schema refresh. The new sentence is true against the schema (no arm) and against `additionalProperties: false`. The maker decision it raises is genuine (see For psl-5-review).
2. D2: `handles-and-blade` names `starterkit_classic_image` although the `theme-sek-image` row note says docs pages take `starterkit_image`. The cited file `inc/helpers.php` exists only in `starterkit-classic`, and the page now names both themes, so the text is true; the row note is a default the prompt lets the per-page reading override. Not a defect.

## Verdict

pass, iteration 1. All six validations hold; the docs stratum of `check:prefix` reads zero hits in process and exits 2 on the single expected deleted-fragment line until the orchestrator commits the docs-site deletion.

## Carry-forward

For psl-5-2: the full gate `npm run check:prefix -- --include-docs` exits 2 on the deleted `_generated/global-section.mdx` until the docs-site commit lands; after it, expect `clean: 0 hits` and exit 0 (proven only in process here).
For psl-5-3: no redirect is needed (35 routes unchanged, no `public/_redirects`); deploy builds from the docs-site HEAD that contains this task's commit.
For psl-5-review: the maker decision recorded by the generator (whether a schema-aware editor should accept `type: global-section`) stays open; the pixels inside the editor and premium screenshot captures were not inspected by either step.
