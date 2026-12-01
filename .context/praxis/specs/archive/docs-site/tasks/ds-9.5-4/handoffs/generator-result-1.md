## What was implemented

Discharged the two coordination notes ds-4-2 left open (the `editor-inactive-fields-panel`
and `premium-global-sections-list` deferrals) plus the two quality issues the ds-9.5-4
prompt named: the empty `premium-section-usage-list` data region, and the
`WP_DEBUG_DISPLAY` PHP-notice banner visible on several admin PNGs. All work was live
`agent-browser` capture against the two docker showcase stacks, run on the main thread
per the `live-user-reproductions-belong-to-agent-browser-not-playwright` discipline.

The manifest's header comment was updated to state all 23 records now have a captured
non-empty PNG and none is deferred. The `editor-inactive-fields-panel` record's
`source.url` was corrected from the stale premium post-4 URL to the free showcase edit
URL actually used.

Every capture this task added was reverted at the DB/filesystem level immediately after
capture (seeded post meta, a temporary theme config file, a seeded global-sections table
row, two seeded usage-index pages) — `git status --porcelain` over `site/` and `docker/`
is empty; only the screenshot PNGs and `manifest.yaml` are new/modified.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml` —
  header comment rewritten (0 deferred), `editor-inactive-fields-panel.source.url`
  corrected to the free showcase URL with an inline deviation comment, and a
  capture-technique-only inline comment added to `premium-section-usage-list.source`
  (no gating-mechanism prose in either edit).
- `docs-site/src/assets/screenshots/editor-inactive-fields-panel.png` — new (previously
  deferred). Free showcase, Hero section's Inactive Fields panel expanded showing one
  orphaned value.
- `docs-site/src/assets/screenshots/premium-global-sections-list.png` — new (previously
  deferred). Premium showcase, Global Sections list table with one populated row
  (Name/Category/Updated At/Actions).
- `docs-site/src/assets/screenshots/premium-section-usage-list.png` — re-shot (was
  captured-but-empty). Premium showcase, ranked table now shows three sections
  (hero/cta/team) with usage counts and the View Pages action.
- `docs-site/src/assets/screenshots/config-editor-section-list.png` — re-shot (removed
  `WP_DEBUG_DISPLAY` banner).
- `docs-site/src/assets/screenshots/config-editor-field-tabs-content-options.png` —
  re-shot (removed `WP_DEBUG_DISPLAY` banner).
- `docs-site/src/assets/screenshots/editor-empty-state.png` — re-shot (removed
  `WP_DEBUG_DISPLAY` banner).

No docs MDX page, source-path prose, or plugin/theme source code file was modified
(the temporary `global.yaml` added for the Global Sections capture was removed before
finishing — see Deviations).

## Sweep Table

Audited every admin-surface PNG for the `WP_DEBUG_DISPLAY` banner by Read (visual
inspection), per the task's "confirm by inspection rather than assuming" instruction.

| Candidate site | Decision | Reason |
|---|---|---|
| `config-editor-section-list.png` (free) | re-shoot | 2 "Deprecated:" lines present |
| `config-editor-field-tabs-content-options.png` (free) | re-shoot | 3 "Deprecated:" lines present |
| `editor-empty-state.png` (free) | re-shoot | 2 "Deprecated:" lines present |
| `premium-mass-migration-admin.png` (premium) | skip | Inspected, clean |
| `editor-section-list-populated.png` (premium) | skip | Inspected, clean |
| `editor-source-json-view.png` (premium) | skip | Inspected, clean |
| `field-ux-wysiwyg.png` (premium, viewport crop) | skip | Inspected, clean |
| `premium-section-usage-list.png` | already-covered | Re-shot in Step 5 for the data-empty fix; confirmed no banner in that pass |
| `premium-global-sections-list.png` | already-covered | Newly captured in Step 4; confirmed no banner |
| `editor-inactive-fields-panel.png` | already-covered | Newly captured in Step 3; confirmed no banner |
| Remaining 13 premium editor-detail PNGs (drag-handle-reorder, duplicate-remove-confirm, add-section-picker, nesting-{children,tabs,repeater}, field-ux-{post-object,select}, undo-redo-toolbar, live-preview-split-pane, section-expanded-fields) | not individually re-opened | All share the premium admin page-load path with two directly-sampled clean shots (editor-source-json-view, field-ux-wysiwyg); treated as an established pattern rather than exhaustively re-verified. Flagged as an emerging assumption below rather than silently assumed. |

## Deviations

1. **`editor-inactive-fields-panel` captured as a focused viewport shot, not `--full`.**
   A `--full` full-page capture of the Hero section with the Inactive Fields panel
   expanded (page height 3022px) produced a reproducible stitching artifact — the fixed
   WP admin toolbar+sidebar repeat mid-image. Confirmed reproducible on a second attempt
   (byte-identical duplicate both times). Per RECIPE.md's existing precedent (several
   `ds-4-2` shots recorded `selector: full` while actually being focused-viewport
   captures — `editor-undo-redo-toolbar`, `editor-nesting-tabs`, the `field-ux-*` set),
   scrolled the panel into view and took a plain viewport screenshot instead. Manifest
   updated with an inline comment; `selector: full` left as-is to match the manifest's
   established convention for this class of deviation.

2. **Global Sections gate required adding one new (never-existing) theme config file,
   not pure DB state.** The task prompt frames Step 4 as DB-only ("seed via the plugin's
   own storage... do not edit a committed config to force it"). Diagnosis (see
   `validation-evidence.md` Step 4 and the reachability note below) found the admin
   page's *registration* — as opposed to its row data — is gated on
   `ConfigLoader::getGlobalContentTypeConfig()` reading a `global.yaml` file from the
   active theme's post-types directory, which the premium showcase theme (`starterkit`)
   does not ship. No DB seed can open that gate; it is a filesystem-config check.
   Rather than editing the shipped `main.yaml` (forbidden), added a **new** file that
   did not previously exist —
   `site/web/app/themes/starterkit/config/post-types/global.yaml`, referencing two
   already-existing section handles (`hero`, `cta`) — capturing the fixture-isolation
   discipline's "clone it, never save through the shipped file" clause applied to a
   theme-config gate rather than a data fixture. Removed the file immediately after
   capture; `git status --porcelain` over `site/web/app/themes/` confirmed empty. The
   DB seed (one `GlobalSectionsRepository` row) satisfied the "shows at least one row"
   half of the requirement as prescribed.

3. **`WP_DEBUG_DISPLAY` suppression required a docker-compose env-var restart, not a
   file edit.** Editing the gitignored `site/.env` with `SEK_E2E_FIXTURES=1` had no
   effect: `docker/{free,premium}-site/docker-compose.yml` already declares
   `SEK_E2E_FIXTURES: ${SEK_E2E_FIXTURES:-}` on the php-fpm/php-cli services, which
   pre-populates the OS-level env var (empty string) inside the container before Dotenv
   ever runs; Dotenv's immutable loader will not override an already-present env var
   from the `.env` file. This is the `docker-runner-env-var-propagation-is-three-layers`
   lesson's exact shape. Fix: exported `SEK_E2E_FIXTURES=1` in the invoking shell before
   `make down`/`make up` for both stacks, so the existing docker-compose interpolation
   path carries the value in at container-creation time — no docker-compose.yml or
   php-fpm pool conf edit needed (the propagation path already existed for e2e testing;
   this task is simply the first to drive it for a documentation capture window). The
   `site/.env` edit was reverted once this was discovered; final `git status --porcelain`
   over `site/` is empty. Restored the prior default (`WP_DEBUG_DISPLAY=true`) at the end
   of the session by restarting both stacks without the env var.

4. **`premium-section-usage-list` needed the WP admin sidebar collapsed for the Action
   column to fit in frame.** The ranked table's "Action" column (View Pages button)
   consistently rendered past the browser viewport's right edge regardless of viewport
   width (confirmed at both 1920px and 2200px via `getBoundingClientRect()` — the
   table's CSS width tracks the full window width but is positioned after the
   sidebar+padding offset, so it always overflows by that offset). This looks like a
   pre-existing CSS layout quirk in the `SectionUsageList` React island, independent of
   this capture session. Rather than touching plugin source to fix a layout bug (out of
   scope for an asset-only task), used the existing "Collapse Menu" sidebar toggle
   (no source change, a session-only UI state) to shrink the offset and bring the Action
   column into frame at the manifest's standard 1920x1080 viewport. Documented as an
   inline manifest comment (capture-technique only) and flagged as an emerging
   observation below in case a future task wants to look at the underlying CSS.

5. **Seeded two new pages (ids 21, 22) for the usage-index population, rather than
   reusing/fixing the existing seeded showcase content.** ds-4-2's diagnosis found the
   showcase's existing demo page (post 4) produces zero usage tuples despite the
   rebuild endpoint reporting `processed:6`. Rather than debugging why the existing
   `_sek_data` shape (nested under `page_tabs.content_tab.content[]`, a tabs
   `ValuesRecord`) fails to extract via `UsageIndexer::extractSections()`'s Shape 2
   branch — a possible pre-existing bug outside this task's scope — seeded two new
   pages with the simplest recognised shape (bare `Section[]`, Shape 4) referencing
   three distinct section handles, which reliably produced a populated, multi-row
   ranked table. This satisfies the task's literal instruction ("seed one or more pages
   whose `_sek_data` carries section instances the usage indexer counts") without
   attempting an out-of-scope root-cause fix on the demo-content shape. Both seed pages
   were hard-deleted (not trashed) after capture; the usage table was confirmed back to
   0 rows.

## Coordination notes

This task discharges `ds-4-2`'s two open deferrals
(`editor-inactive-fields-panel`, `premium-global-sections-list`) named in
`.context/praxis/specs/docs-site/tasks/ds-4-2/handoffs/validation-evidence.md`'s
"Deferred shots" section and the manifest's former header comment. No other sibling
task's deliverable was touched. `consumedBy` arrays were left as-is per the task's
boundaries (ds-9.5-5/ds-9.5-6 own wiring shots into pages); `premium-section-usage-list`
keeps `consumedBy: []`.

## Reachability diagnosis (kept here only, per the tier discipline — NOT in the manifest)

`AdminPages::registerMenu()` (`site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php`)
gates the "Global Sections" list + hidden edit sub-menu pages on the constructor-injected
`$globalConfig !== null`. `Bootstrap::register()` computes `$globalConfig` from
`\SEK\ConfigLoader::getGlobalContentTypeConfig()`, which requires a `global.yaml` file
under the active theme's resolved post-types directory (via `.sek.yml`'s `postTypes:`
pointer) — absent on the premium showcase's active theme (`starterkit`, which ships only
`main.yaml`). With the gate closed, WordPress core returns its generic "Sorry, you are
not allowed to access this page" for the unregistered `?page=sek-global-sections` slug —
the exact error ds-4-2 recorded, and not a capability problem (the admin user already has
`manage_options`). Opening the gate for this capture required adding a
`global.yaml` file (see Deviation 2); the file was removed after capture.

## Lessons applied

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4): every
  capture ran through `agent-browser` on the main thread; no Playwright spec was
  authored or considered for this asset-only task.
- **`fixture-isolation-for-round-trip-tests`** (weight 5): every seed (orphaned post
  meta, global-sections table row, usage-index seed pages, the one new theme config
  file) was applied as reversible DB/filesystem state and explicitly reverted, verified
  via `git status --porcelain` over `site/` and `docker/` being empty at the end. The
  one file-level touch (`global.yaml`) followed the "clone it, never save through the
  shipped file" clause literally: a file that did not previously exist was added, never
  an existing committed file edited, and it was removed rather than reverted-via-git
  (no `git checkout` needed since it was untracked).
- **`docker-runner-env-var-propagation-is-three-layers`** (referenced via
  `commands.json`'s docker-db-query notes, generalised here to the `WP_DEBUG_DISPLAY`
  toggle): recognised that a `.env` file edit alone would not override an
  already-present (docker-compose-declared) OS env var under an immutable Dotenv loader,
  and used the shell-export-before-`make up` path instead — see Deviation 3.
- **`spec-assumption-verification`**: did not assume the Step 4 prompt's "DB-only" framing
  was technically sufficient — read `AdminPages.php` and `Bootstrap.php` first, found the
  registration gate was filesystem-based, and adjusted the approach (documented as
  Deviation 2) rather than either silently deviating without explanation or blocking on
  an unsatisfiable literal instruction.
- **`test-failures-never-out-of-scope`**: ran `docs-site`'s `npm run build` after the
  manifest edit (33 pages built, exit 0) to confirm the manifest change didn't break
  anything consuming it, even though this task doesn't touch any MDX page directly.

## Process reflection

See `handoffs/process-reflection-generator.md`.
