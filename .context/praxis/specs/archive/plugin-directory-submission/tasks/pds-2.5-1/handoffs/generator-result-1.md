# Generator result 1: pds-2.5-1

## What was implemented

Fixed the stale render-mode default in `render-pipeline.mdx` (default is now `'classic'`; a Sage/Acorn theme opts in with `add_filter('sek/render_mode', fn () => 'sage')`; only the literal `'sage'` selects Blade; without the opt-in a Blade theme gets `sek-preview-error` divs). Added two prose-only pages: the `sek_render_sections()` template tag and the first-run "Install demo sections" flow, both added to the sidebar. Updated the stale fixture path in the `mass-migration-test` manifest comment. Claims were traced to live source, not the task text or the diagram.

## Files changed (all under `/data/projects/wp-component-editor/docs-site/`)

- `src/content/docs/defining-sections/render-pipeline.mdx` — rewrote "Classic PHP vs Blade" for the classic default and the Sage opt-in; added a paragraph in "Two render entry points" linking the new tag page; added the tag page to "Where to go next".
- `src/content/docs/defining-sections/render-sections-template-tag.mdx` — NEW (prose-only).
- `src/content/docs/getting-started/demo-sections.mdx` — NEW (prose-only, no screenshot).
- `astro.config.mjs` — two sidebar entries (after render-pipeline; after Install).
- `src/assets/screenshots/manifest.yaml` — comment path only (`tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php`, verified with `ls`). No record field changed.

## Sweep output

```
rg -n "render_mode" docs-site/src/content/docs
render-pipeline.mdx:66 (...`sek/render_mode` filter. The default is), :72 add_filter(...'sage')   <- positive control present
--- default sweep
sweep-done
```

## Gate results (logs `/tmp/pds-2.5-1-{build,test,tc,fr}.log`)

- `npm run build`: exit 0, 34 pages built (re-run after the last wording edit: exit 0)
- `npm test`: exit 0, 3 files, 101 tests passed
- `npm run type-check`: exit 0, 0 errors, 0 warnings, 0 hints
- `npm run check:field-reference`: exit 0, 43 fragments up to date
- Built output: `dist/defining-sections/render-sections-template-tag/index.html` and `dist/getting-started/demo-sections/index.html` exist; `rg -c 'render-sections-template-tag' dist/getting-started/install/index.html` = 1 (sidebar).

## Truthfulness table

| Claim | Traced to |
|---|---|
| Default `'classic'`; only literal `'sage'` selects Blade | `SectionRenderer::renderMode()` (`apply_filters('sek/render_mode','classic')`, `$mode === 'sage' ? 'sage' : 'classic'`) |
| Sage opt-in is `add_filter('sek/render_mode', fn () => 'sage')` in `app/filters.php` | `themes/starterkit/app/filters.php`, `themes/sage/app/filters.php`; `starterkit-classic` has no filter (rg) |
| Blade theme without opt-in: classic branch looks for `.php` at dotted path, gets error div "Template render failed" | `SectionRenderer::resolveTemplateFile()` (dotted to slash + `.php`, realpath), `includeClassicTemplate()` throws `Unresolvable classic template path`, `renderPageInstance()`/`renderSectionInstance()` catch to `sek-preview-error` |
| Tag returns markup in `<div data-sek-sections>`, not printed; `?int $postId` defaults to `get_the_ID()` | `helpers.php` `sek_render_sections()`, `renderPage()` |
| `''` cases: no SEK data/nothing to render outside preview, post missing, no post-type config, plugin not loaded | `helpers.php` docblock and body; `renderPage()` early returns and `$instanceCount === 0 && !$inPreview` |
| Fallback pattern `if ($sections !== '') ... the_content()` | `helpers.php` docblock |
| Starter template example incl. `function_exists` guard | `starter/page-templates/sek-starter-template.php` |
| Preview: `data-section-id` via `$sekAttr`, empty wrapper kept | `renderPage()` docblock, `pageSekAttr()`, `$inPreview` branch |
| Renders each top-level instance once, no descent into nested; global wrapper via `sek/render_global_section`, children with `$sekAttr` '' | `renderPage()` docblock, `renderPageInstance()` |
| Error div for disallowed path/throw | `renderPageInstance()`, `pageErrorDiv()` |
| Three deltas: orphan skip, config templatePath wins, error text differences | `renderPage()` docblock "Stated deltas" |
| Works in both modes | `renderPage()` docblock ("Rendering goes through callView()") |
| Card on Sections screen empty state; copy quoted | `AdminPages::renderEmptyState()`, `renderStarterInstallCard()`; `Strings::starterInstallHeading/CardDescription/CardLink` |
| Nothing written until confirm screen; Confirm form posts `sek_install_starter` | `renderStarterInstallScreen()`, `DemoContentHandler::handleInstallStarter()` |
| Files written: `.sek.yml`, 2 section yaml+php, `post-types/page.yaml`, `sek-starter-template.php` | `StarterInstaller::fileMap()`; `find starter/` listing |
| Target is parent theme under a child; screens name it; never overwrites | `StarterInstaller` class docblock, `targetThemeName()`, blockers `target-exists` |
| Demo page "SEK starter", slug `sek-starter-demo`, template, one image, two sections, CTA "See how it works" to `#sek-features` | `DemoDescriptor::starter()`, `starter-demo.json` |
| All-or-nothing with rollback and import-failure undo | `install()` rollback, `Strings::starterImportFailedNotice`, `rollBackStarterInstall()` |
| page.php edit unchecked, offered only for exactly one plain `the_content();`; not for symlink/backup exists/child theme own page.php | `renderStarterInstallScreen()`, `editPagePhpSource()`, `editedPagePhp()`, `activeThemeOverridesPagePhp()` |
| Replacement statement quoted | `StarterInstaller::PAGE_PHP_REPLACEMENT` |
| Backup written and verified; restore only while both files as left | `install()` (`backup-verify-failed`), `uninstall()` (editedSha1/originalSha1), `Strings::starterPagePhpNotRestoredNotice` |
| Reasons not offered (no theme dir, site-editor, filesystem method, DISALLOW_FILE_MODS, target exists, config dir occupied, already installed incl. other theme) and manual setup fallback | `StarterInstaller::blockers()`, `renderStarterBlocker()`, `renderStarterManualSetup()`, `Strings::starterBlocker*` |
| Installed panel: View demo page + Remove demo install; showcase import message | `renderStarterInstalledPanel()`, `renderDemoContentPanel()`, `Strings::starterInstalledPanel*`, `demoImportUnavailableWhileStarterInstalled` |
| Removal: untouched deleted, edited kept and listed, empty dirs removed deepest first, page and image removed even if files kept, record persists until kept files resolved, other-theme install refused | `uninstall()`, `handleRemoveStarter()`, `renderStarterRemoveScreen()`, `Strings::starterRemove*`, `starterKeptFilesNotice` |

## Voice self-grep

`rg -c '—'` over the three `.mdx` files: 0 hits each (no output). Banned-term grep (word-boundary, incl. ` -- `): only code-identifier hits (`blocks.` template-path prefixes in pre-existing render-pipeline code text, and `block-templates/index.html` in demo-sections). One prose "block" I introduced was reworded to "a single piece of markup". No `blocker` wording used in prose.

## Deviations

None.

## Coordination notes

COORDINATION-NOTE (open): [pds-2.5-1 → docs-site] docs-site getting-started/demo-sections.mdx — prose-only; no first-run install screenshot is captured or wired through manifest.yaml (deferred: needs a docs-site capture pass; no spec task owns docs-site screenshots)

Closing candidates for the documentation step (all four routed notes are addressed): session-009 render-pipeline stale default, session-009 manifest.yaml fixture path, session-009 template-tag page, session-012 first-run install page.

## Lessons applied

- `handoff-runtime-read`: read the live plugin and theme source and the post-review-fix behaviour (child-theme page.php rule, blocked-screen contents) rather than task-creation prose or line numbers; located everything by identifier.
- `test-failures-never-out-of-scope`: all four docs-site gates run and green; no baseline failures passed through.
- `verify-framework-specifics-against-installed-source`: checked the Astro/Starlight sidebar and slug behaviour against the built `dist/` output (both slugs present, sidebar entry present on a built page) instead of assuming.
