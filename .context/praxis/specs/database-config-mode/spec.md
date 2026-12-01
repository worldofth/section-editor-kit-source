# Feature: Database Config Mode (works on install, theme when you're ready, ready to submit)

## Problem Statement

Section Editor Kit (SEK) only works once a developer has set up a theme: the section and page-type YAML configs live in the theme beside their templates, discovered through `.sek.yml`, and the theme calls the render function. wp.org's review rules reject plugins that require themes to be edited before they can be used ("library plugins"), and the workaround SEK built to show example content (a starter install that writes PHP templates and YAML into the active theme, an optional `page.php` edit, and a setup form that writes `.sek.yml`) is itself a review problem.

This spec makes SEK useful the moment it is activated, with no theme setup, while keeping the theme workflow as the place developers move to:

- Section and page-type configs can live in the database, in SEK's own table, edited in the admin config editor, imported from and exported to YAML.
- The plugin registers its own content type, "Section Pages", with plugin-owned templates that render on classic and block themes, and a fallback renderer that outputs basic HTML for any section without a template.
- The bundled examples are imported into the database on first activation, so a new site can build and preview a styled page straight away.
- Rendering uses only the saved page data. This corrects a later drift where render started loading configs.
- Live preview works on any theme, including block themes such as Twenty Twenty-Five.
- When a theme has `.sek.yml`, its configs work exactly as today, and instances move between database and theme configs through a rebind model the docs teach as the path from "database first" to "theme when you're ready".

The spec ends with free 1.1.0 released on the GitHub mirror and its wp.org-channel build ready to submit. The submission and review loop are the next spec. Freemius waits until the wp.org listing is live.

This spec follows `public-source-launch`, which separates free and Pro source, renames every PHP and PHP-registered identifier to `sekeditor` (Pro: `sekeditorp`), and makes the packager channel-aware. Names below use the renamed forms.

Research lives in `.context/praxis/research/`: `db-config-mode-current-state.md` (config loading, rendering, preview, filesystem writes and admin today), `db-config-mode-precedent.md` (ACF, SCF, Meta Box, Pods and CPT UI), `db-config-mode-render-and-fallback.md` (stored value shapes, template-path lifecycle, every render-time config read), `db-config-mode-block-theme-preview.md` (classic and block rendering, preview, e2e on Twenty Twenty-Five), `db-config-mode-source-flag.md` (how an instance flag survives each layer, and the rebind), and `wporg-review-practice.md` with `wporg-rules-gaps.md` (review rules).

## Decisions Register

These decisions were made by the maker during spec creation (2026-11-24) and are binding for task creation.

| ID | Decision |
|---|---|
| D1 | Scope: SEK works on install with no theme setup; the spec ends with 1.1.0 released on GitHub and the wp.org-channel build ready to submit. Submission is the next spec. Freemius waits until the wp.org listing is live. |
| D2 | Config sources: the database by default; the theme when `.sek.yml` exists (`.sek.yml` only). Editing theme configs in the admin is a core feature and stays, unlocked only when `.sek.yml` exists. A new "export to theme" action writes a database config into the theme and removes it from the database, also only when `.sek.yml` exists. Theme writes move to `WP_Filesystem` and check `wp_is_file_mod_allowed()`. |
| D3 | Storage: SEK's own table, `sekeditor_configs` (WordPress prefix added by `$wpdb->prefix`), one row per config. Never hidden posts or options. Statuses: active, hidden (excluded from the final config), archived. Origin: user or example. A version-keyed upgrade routine creates and changes SEK's tables per site. |
| D4 | Source flag: configs read from the database are flagged programmatically on retrieval (the flag is never written to YAML). Instances created from a database config carry `source: 'database'` in the saved data; an instance without it is bound to the theme config. |
| D5 | Rebinding is symmetric and automatic at edit time: when an instance's bound source no longer has its handle (missing or hidden) and the other source does, the instance rebinds to the other source and the section shows an alert. A manual "switch source" action exists when both sources have the handle. When neither has it, the existing unknown-section block shows. The add-section picker lists both versions of a shared handle, labelled by source. |
| D6 | Page-type precedence: a theme page type wins. As soon as the loader sees a theme page type for the same post type, the database page type moves to the archived list, marked "overridden by theme". Archived means listed in the archive, visibly unused and safe to delete. |
| D7 | Render from saved data only. Rendering a page uses each section instance's stored `templatePath` and `values`; no config is loaded and no instance is skipped. If the template exists it is used; otherwise the fallback renders. Only sections have template paths; children are data inside a section, rendered by that section's template or the fallback. This removes the render-time config lookups added in later work (it is a correction, not a new feature). No save-time guard on template paths. |
| D8 | Template paths are relative to the `.sek.yml` root when it exists, otherwise the active theme root. The `@plugin/` prefix points at a template inside the plugin (the bundled examples), and a user can edit a path away from `@plugin/` and back. Paths are editable in the config editor. Sage keeps dotted view names. Pointing a path at an unsuitable file is the developer's responsibility. |
| D9 | Fallback renderer: basic HTML by value shape (images, galleries, files, links, posts, terms, users, menus, addresses and maps by structure; text and rich text output safely; repeaters, tabs and nested data walked generically). Every value prints, hidden and password values included. All output is escaped. |
| D10 | Default page type: a custom post type `sekeditor_page`, labelled "Section Pages", public, URLs under `/section-page/`, no archive page, menu under SEK, switchable off in settings. Templates: on block themes a registered block template containing a `sekeditor/sections` dynamic block; on classic themes a plugin PHP template with the theme's header and footer; a guarded `the_content` filter renders sections for other configured post types too. SEK takes over the edit screen only for post types that have a config; every other post type keeps the block editor. |
| D11 | Examples: the `starter/` sections and page type are imported into the database once per site on first activation (a flag prevents re-import), as editable database copies whose templates stay in the plugin (`@plugin/`). A "re-import examples" button restores them. A settings toggle removes only the example CSS, and its label says so. |
| D12 | Removed: the starter installer's theme writes, the `page.php` edit, and the manual setup form that writes `.sek.yml`. The Fieldwork showcase import stays, and its button shows only when the starterkit theme is active. |
| D13 | Import and export: YAML import by upload, with a preview listing create or update per handle; an existing handle is updated in place. Export is one config at a time, as a download. No export-all. |
| D14 | Uninstall keeps everything. No destructive uninstall and no delete-data setting. |
| D15 | WordPress floor: "Requires at least" moves to 6.8 (6.7.0 and 6.7.1 reject block-template names containing `_`). |
| D16 | Preview: the preview becomes a normal front-end request for the post, addressed by query vars and carrying the unsaved data (the Customizer pattern), so WordPress chooses the template on classic, Sage and block themes and no rewrite rule or pretty permalinks are needed. Fragment updates render sections without a template through the fallback. |
| D17 | Pro stays correct: it uses the shared config loader, and mass migration, the usage index (gaining a source column) and global sections become source-aware. The clipboard carries the source. Pro is not released. |
| D18 | The starterkit themes stop looping over section data themselves and call `sekeditor_render_sections()`. |
| D19 | Docs and marketing are reframed as "database first, theme when you're ready", with a transition guide explaining the flag, rebinding, archiving and export to theme. The readme is rewritten to match (source and build section, real wp.org username in Contributors, block-theme support, external services). |
| D20 | Release: 1.1.0 ships both channel builds from one tree (GitHub with the updater, wp.org without). Reviewer notes are drafted in `operations/release-wporg-svn.md` Block J for the submission spec. The public source repo is re-exported after this spec (public-source-launch D15). |
| D21 | Block-theme e2e: a cookie-gated, per-request switch to Twenty Twenty-Five in the e2e mu-plugin plus a new Playwright project; no third Docker site. |
| D22 | Existing sanitiser gaps are closed: saved data inside the `$sekWrapper` envelope is unwrapped and sanitised at save and unwrapped at render, and orphaned section instances are sanitised conservatively at save. |

## Epistemic Humility

### What We Know (HIGH confidence)

- Page render, REST render-content and the Yoast path load the page-type config, skip instances whose handle is not in it, and prefer the config's `templatePath` over the stored one (`SectionRenderService.php` ~570-583, ~430-450). Pro's global sections already render from saved data alone.
- `ConfigLoader` is built at plugin include time, before `init`, with a single handle-keyed namespace; Pro builds its own theme-only loader in three places; load-time validation throws `RuntimeException` and is not caught (`db-config-mode-current-state.md` §1).
- `reconcileSection` rebuilds each instance from a fixed key list (`src/lib/sectionsDataLayer.ts:232-237`), so an instance-level `source` key would be dropped on first load; the same list already drops `order`. About a dozen TypeScript call sites and several PHP walkers match configs by handle only (`db-config-mode-source-flag.md` §§1-2).
- The free plugin never unwraps `$sekWrapper` at save, so content inside it skips the sanitiser; the sanitiser also skips orphaned instances (`db-config-mode-render-and-fallback.md` findings 2 and 4).
- Stored value shapes for images, galleries, files, links, post objects, terms, users, menus, addresses, maps and shortcodes are structurally recognisable; scalar strings are not distinguishable by type (`db-config-mode-render-and-fallback.md` §A).
- The current preview renders inside `template_redirect` with `locate_template()`, so it is blank on block themes and depends on a rewrite rule. `get_header()` must not be called on block themes. `register_block_template()` exists from 6.7, and 6.7.0 and 6.7.1 reject names containing `_` (`db-config-mode-block-theme-preview.md` §§1, 3).
- The only plugin filesystem writes to themes are the starter installer, the `page.php` edit, the setup form and the config editor; the config editor uses `file_put_contents` without `wp_is_file_mod_allowed()`.
- SEK has no upgrade routine: tables are created only on activation.
- Twenty Twenty-Five is installed in the dev sites through Composer.

### What We're Assuming (MEDIUM confidence)

- Shape-based detection covers every value actually stored, including legacy shapes (bare attachment IDs, JSON booleans), well enough that the fallback reads sensibly.
- A Customizer-style front-end preview request behaves the same on classic, Sage and block themes, including fragment updates and the detection warnings.
- Carrying unknown instance keys through reconcile breaks no existing behaviour beyond restoring `order`.
- One shared matcher per language covers every handle lookup; a fresh enumeration at task time, not the research list, proves it.
- A per-request theme switch in the e2e mu-plugin is enough to test block-theme rendering and preview end to end.
- Pro's suites stay green through the loader, matcher and schema changes.
- The bundled example templates and CSS read acceptably inside Twenty Twenty-Five's header and footer.
- A reviewer reads database mode, the Section Pages type and the fallback as "useful without theme edits".

### What We Don't Know (Questions to resolve)

- How block themes without `header` and `footer` template-part slugs present the Section Pages template.
- Whether the Site Editor needs more than a minimal placeholder for the `sekeditor/sections` block.
- How the config editor should present a page type that is archived because the theme overrides it, beyond the list badge.
- Whether any stored data in the wild uses shapes the research did not find.

### How We'll Learn

- Fallback rendering run against every fixture and the kitchen-sink scenarios, compared in the browser.
- Preview checks on the classic dev theme, Sage and Twenty Twenty-Five, automated through the new e2e project.
- A fresh enumeration of handle lookups before the matcher lands, and the full free and Pro suites after.
- Browser round-trips of the rebind in both directions, with Layer 2 meta readback (lessons `data-layer-context-flow`, `playwright-spec-multi-layer-assertion-shape`).
- A first-run walkthrough on a clean Twenty Twenty-Five site, the way a reviewer would see it.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Shape detection covers every stored value well enough for a readable fallback | Assumed (medium confidence) | Pending | - | - | - |
| A2 | The front-end preview request behaves the same on classic, Sage and block themes | Assumed (medium confidence) | Pending | - | - | - |
| A3 | Carrying unknown instance keys through reconcile breaks nothing beyond restoring `order` | Assumed (medium confidence) | Pending | - | - | - |
| A4 | One shared matcher per language covers every handle lookup | Assumed (medium confidence) | Pending | - | - | - |
| A5 | A per-request theme switch is enough for block-theme e2e | Assumed (medium confidence) | Pending | - | - | - |
| A6 | Pro stays green through the loader, matcher and schema changes | Assumed (medium confidence) | Pending | - | - | - |
| A7 | Example templates and CSS read acceptably on Twenty Twenty-Five | Assumed (medium confidence) | Pending | - | - | - |
| A8 | A reviewer reads the result as useful without theme edits | Assumed (low confidence) | Pending | - | - | - |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Flip a row to a terminal status in the task whose evidence settles it (lesson `flip-avl-row-at-validating-phase-not-closure`)
- Review at each phase review and at `review-spec` invocations
- Final review at closure

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Render from saved data | Remove config lookups from page render, REST render-content and the Yoast path; render each section instance from its stored `templatePath` and `values` and never skip one. New template resolution: `.sek.yml` root or theme root, `@plugin/`, Sage dotted names, and a missing template falls back. A shape-based fallback renderer with escaped output that also serves preview fragments. Unwrap `$sekWrapper` at save and render, sanitise orphans conservatively at save. Starterkit themes call `sekeditor_render_sections()`. (PHP refactor removing the old approach; full suite plus browser checks against every fixture.) | pending | - | - |
| 2 | Storage foundations | A version-keyed upgrade routine for SEK's tables. The `sekeditor_configs` table and its repository (kind, handle, status, origin, JSON config, created and modified). A config-source layer in `ConfigLoader` (database, plus theme when `.sek.yml` exists) behind one shared accessor that every caller uses, Pro's three included. Validation against the section and post-type JSON schemas at import and save, so loading never fatals; parsed configs cached. | pending | 1 | - |
| 3 | Sources and rebinding | One matcher keyed on source and handle in TypeScript and one in PHP, replacing every handle-only lookup. Reconcile carries unknown instance keys through. The flag is set when a section is created from a database config and carried through the clipboard (with its table change through the upgrade routine). The symmetric automatic rebind runs in the pre-mount reconcile, surfaced post-mount as a header badge and banner; a manual "switch source" action. The server normalises the flag and `ConfigTransformer` never writes it to YAML. Theme page types win and archive the database copy. (React and data-layer work; full suite plus browser round-trips with meta readback.) | pending | 2 | - |
| 4 | Config editor | Lists with source badges (database, theme, example `@plugin/`, overridden, archived, hidden). Database create, edit, duplicate, hide and delete. YAML import with a create/update preview; export one config as a download; export to theme then remove from the database. Theme config editing kept on `WP_Filesystem` with the file-mod check. Template path field accepts `@plugin/`. The add-section picker labels both versions of a shared handle. (React admin plus PHP; browser evaluation.) | pending | 3 | - |
| 5 | Out of the box | The `sekeditor_page` type and its settings toggle. A block template with the `sekeditor/sections` block, a classic PHP template, and the guarded `the_content` filter. The one-time example import with its flag, the re-import button and the example CSS toggle. Remove the starter installer, the `page.php` edit and the setup form; gate the Fieldwork button on the starterkit theme. "Requires at least" 6.8. (Full suite plus a first-run walkthrough on classic and block themes.) | pending | 4 | - |
| 6 | Preview rework | Replace the `template_redirect` renderer with a query-var front-end request carrying the unsaved data; full, fragments and popup modes; script module enqueued normally; preview reload scoped to SEK's module. The Twenty Twenty-Five e2e project with the cookie switch, covering rendering and preview on the block theme. | pending | 5 | - |
| 7 | Pro alignment | Mass migration, the usage index (with a source column through the upgrade routine) and global sections become source-aware; Pro's suites and the global-sections, usage and mass-migration flows stay green. | pending | 3 | - |
| 8 | Docs and marketing | Docs-site getting-started rewritten database first; a transition guide (flag, rebinding both ways, archiving, export to theme, copying an `@plugin/` template into the theme); reference pages for import and export, template paths, the fallback, Section Pages and block themes. Readme rewrite. Marketing copy updated to match. | pending | 6, 7 | - |
| 9 | Ready to submit | Plugin Check 2.2.0 pinned and green on the wp.org-channel build apart from `inlined_react_dom`; `Tested up to` checked against the current release; reviewer notes drafted in `release-wporg-svn.md` Block J; free 1.1.0 released on the mirror with both channel builds; the public source repo re-exported. | pending | 8 | - |

## Requirements

### Rendering

- Page render, `sekeditor_render_sections()`, REST render-content and the Yoast path use only saved data. No config is loaded at render, no instance is skipped, and an instance whose template is missing or has no path renders through the fallback.
- Template resolution: a theme-relative path resolves against the `.sek.yml` root when present, else the active theme root, child theme first; `@plugin/` resolves inside the plugin's template folder; Sage resolves dotted view names. Resolution keeps realpath containment, `.php` only and traversal checks.
- The fallback walks the section's values by shape and prints every value with escaping appropriate to its shape. It marks the section root with the preview attributes so live preview works.
- `$sekWrapper` data is unwrapped and sanitised at save and unwrapped at render. Orphaned instances are sanitised conservatively at save.
- Only sections carry template paths; nothing about children changes.

### Configs and storage

- Database configs live in `sekeditor_configs`, created and upgraded by a version-keyed routine that runs per site.
- The loader merges database configs with theme configs when `.sek.yml` exists, through one shared accessor used by the free plugin and Pro.
- Invalid configs are rejected at import or save with a clear message; loading never throws.
- Theme page types win; the overridden database page type moves to archived with an "overridden by theme" marker.

### Sources and rebinding

- An instance created from a database config stores `source: 'database'`; the flag survives every editor and save layer, including duplicate, move, undo, clipboard copy and paste, and both sanitiser paths.
- On editor load, an instance whose bound source lacks its handle (missing or hidden) rebinds to the other source when it has the handle, shows a header badge and banner, and is saved rebound when the user saves. The rule works in both directions.
- When both sources have the handle, a "switch source" action moves the instance to the other source.
- The picker lists both versions of a shared handle, labelled by source.

### Config editor

- Lists show every config with its source and status. Database configs can be created, edited, duplicated, hidden and deleted.
- YAML import shows a preview (create or update per handle) and updates existing handles in place. Export downloads one config as YAML.
- When `.sek.yml` exists, theme configs remain editable and "export to theme" writes a database config into the theme, then removes it from the database. All theme writes use `WP_Filesystem` and respect `wp_is_file_mod_allowed()`.

### Out of the box

- Activation on a fresh site with any theme leaves a working "Section Pages" type with the examples imported; a new Section Page can be built, previewed and published, and renders styled on classic and block themes.
- The default page type and the example CSS each have a settings toggle; the example CSS toggle's label says it only removes the CSS.
- No code path writes to a theme unless `.sek.yml` exists and the user asks.
- "Requires at least" is 6.8.

### Preview

- Live preview (full, fragments, popup) works on classic, Sage and block themes and under plain permalinks.

### Pro

- Pro uses the shared loader; mass migration, the usage index and global sections respect source; Pro's suites pass.

### Docs, release

- Docs, readme and marketing describe database first and the transition to the theme.
- 1.1.0 is released on the mirror; the wp.org-channel build passes Plugin Check apart from the known React false positive; reviewer notes are drafted; the source repo is re-exported.

## Architecture Overview

**Rendering.** `SectionRenderService` loses its `ConfigLoader` dependency. One saved-data walker unwraps `$sekWrapper`, walks the top-level values and tabs, and stops at each section instance (an item with a string `handle` and a `values` object); it never descends into a section's values. Each instance resolves its template through a single resolver (theme root or `.sek.yml` root, child theme first; `@plugin/`; Sage dotted names) and otherwise renders through the fallback. The walker backs page render, the REST render endpoint, the Yoast path and preview fragments, so all four agree. Section instances are found by position, which is the saved-data counterpart of the recursive-descent contract in reconciliation (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`).

**Storage and loading.** A `ConfigRepository` over `sekeditor_configs` and a theme file source feed raw configs keyed by (source, handle) into the existing resolution in `ConfigLoader`, which keeps assembling page types and resolving section handles. A table query is safe at plugin include time, which a posts query is not. Validation runs at import and save through the existing JSON schemas (Opis is already a dependency). A shared accessor replaces every `new ConfigLoader(...)`.

**Sources in the editor.** Configs sent to the editor carry their source. A shared TypeScript matcher and its PHP mirror resolve (source, handle) everywhere a handle lookup happens today. The rebind runs inside the pre-mount reconcile, which already recurses through `sections` fields at any depth and inside tabs, so one fix point covers every place a section can live. Rebinds are recorded in a module buffer and drained after mount into a small context the section header and body read, following the migration-failure drain (lesson `post-mount-async-reconciliation`).

**Out of the box.** The `sekeditor_page` type registers on `init` when its toggle is on. On block themes (`wp_is_block_theme()`), `register_block_template('section-editor-kit//single-sekeditor_page', …)` provides header and footer template parts around the `sekeditor/sections` block; on classic themes `template_include` serves a plugin PHP template unless the theme ships its own. A guarded `the_content` filter renders sections for configured post types whose templates do not call the render function, with a static flag so nothing renders twice.

**Preview.** A late `request` filter recognises the preview query vars, checks auth and the nonce, sets the render override from the POSTed data, and rewrites the query to the post. WordPress's template loader then runs normally. The preview script is enqueued as a script module with its data, and an outer buffer adds the detection warnings.

Alternatives considered: hidden posts or an options row for storage (rejected by the maker as unmanageable); `the_content` alone for the default page type (rejected because theme chrome and layout constraints box the sections); a third Docker site for block-theme e2e (rejected as high friction); deriving fallback HTML from config field types (rejected: render uses saved data only).

## Data Models

**`sekeditor_configs` table.**

| Column | Type | Notes |
|---|---|---|
| `id` | bigint unsigned, auto increment | primary key |
| `kind` | varchar | `section` or `page_type` |
| `handle` | varchar | section handle, or post-type key for page types; indexed with `kind` |
| `status` | varchar | `active`, `hidden` or `archived`; indexed |
| `status_reason` | varchar, nullable | e.g. `overridden_by_theme` |
| `origin` | varchar | `user` or `example` |
| `config` | longtext | the config as JSON |
| `created_at`, `modified_at` | datetime (GMT) | |

A version option records the schema version for the upgrade routine.

**Section instance (saved data).** `{ id, handle, templatePath, values, order?, lostValues?, source? }`, where `source` is `'database'` or absent (theme). Children items are data inside `values` and carry no template path.

**Config as delivered to the editor.** Each section and page-type config carries a programmatic `source` (`database` or `theme`), never stored in YAML or in the table's JSON.

**Template path forms.** Dotted paths as today (`blocks.hero`), relative to the `.sek.yml` root when it exists, else the theme root; `@plugin/<name>` for plugin templates; Sage dotted view names. Whether a slash form is also accepted is a task-time decision.

## Testing Strategy

- PHPUnit: the saved-data walker and resolver (theme root, `.sek.yml` root, child theme, `@plugin/`, Sage), the fallback per shape including legacy shapes and escaping, `$sekWrapper` and orphan sanitising, the repository and upgrade routine (fresh install and upgrade, per site), loader merging and page-type archiving, the PHP matcher, import validation and export, theme writes with the file-mod check, the `sekeditor_page` registration and templates, the `the_content` guard, the example import flag and re-import, the preview request filter.
- Vitest: reconcile key pass-through and `order`, the flag through create, duplicate, move, undo and clipboard, the TypeScript matcher at every call site, the rebind both ways and at depth (tabs, sections within a section), the drain under StrictMode, the badge and banner, picker labelling.
- E2E: Layer 1 UI plus Layer 2 meta readback for the rebind both ways, switch source, import and export, and export to theme; first run on the classic theme and on Twenty Twenty-Five; live preview full and fragments on classic, Sage and Twenty Twenty-Five, including a fallback section; Pro global sections, usage and mass migration with mixed sources.
- Gates: Plugin Check 2.2.0 on the wp.org-channel build, the existing free and Pro suites, `check:docs-links`, `check-pot`.

## Acceptance Criteria

- On a fresh site running Twenty Twenty-Five and on one running a classic theme, activating SEK yields Section Pages with the examples imported; a new Section Page can be built, previewed live and published, and renders styled; no theme file is written.
- Rendering uses saved data only: removing or hiding a config leaves already-saved pages rendering as before; a section with no template renders through the fallback.
- With `.sek.yml` present, theme configs behave as before, theme page types archive database copies, rebinding works both ways with its alert, switch source works, and export to theme moves a config out of the database.
- Import, export, hide, archive and re-import examples work from the admin, and invalid YAML is rejected without breaking any page.
- Pro's suites pass and its flows respect source.
- Docs, readme and marketing describe database first and the transition guide exists.
- 1.1.0 is on the mirror; the wp.org-channel build passes Plugin Check apart from `inlined_react_dom`; reviewer notes are drafted; the source repo is re-exported.

## Review Triggers

- After Phase 1, to settle A1 before storage builds on the new render path.
- After Phase 3, to settle A3 and A4 with browser round-trips.
- After Phase 6, to settle A2 and A5 on all three theme kinds.
- When three or more tasks deviate from plan.
- At each phase review and the full-spec review.
- On maker request.
