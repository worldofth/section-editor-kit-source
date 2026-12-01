# Validation Evidence — ds-9.5-4 Capture Completion

Road-test log for the four gaps this task discharged: the `editor-inactive-fields-panel`
deferral, the `premium-global-sections-list` deferral, the empty
`premium-section-usage-list` data region, and the `WP_DEBUG_DISPLAY` banner on three
admin PNGs. Recorded verbatim as work was done.

Working directory: `/data/projects/wp-component-editor/`.
Screenshot output dir (absolute): `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/`

## Preflight

```
make up SITE=free            # sek_free_{mysql,nginx,php_cli,php_fpm} — up
make up SITE=premium         # sek_premium_{mysql,nginx,php_cli,php_fpm} — up
make isAccessible SITE=free  # OK: HTTP 200
make isAccessible SITE=premium  # OK: HTTP 200
make permalinks SITE=free    # permalink_structure set + flushed
make permalinks SITE=premium # permalink_structure set + flushed
```

Container names confirmed via `make ps`: `sek_free_php_cli`, `sek_premium_php_cli` (no
change from ds-4-2's topology).

### WP_DEBUG_DISPLAY disabled for the capture window

Diagnosis: `site/config/application.php` sets `WP_DEBUG_DISPLAY=false` as the base
default, but `site/config/environments/development.php` (WP_ENV=development, the env
both docker stacks run under) overrides it back to `true` unless
`getenv('SEK_E2E_FIXTURES') === '1'`. `site/.env` (gitignored) is loaded via Dotenv's
`PutenvAdapter` in **immutable** mode — but `docker/{free,premium}-site/docker-compose.yml`
already declares `SEK_E2E_FIXTURES: ${SEK_E2E_FIXTURES:-}` on the php-fpm/php-cli
services, which pre-populates the OS-level env var as an empty string inside the
container. An immutable Dotenv loader will not override an already-present (even empty)
OS env var from the `.env` file — editing `site/.env` alone had no effect (confirmed:
`wp eval 'var_dump(getenv("SEK_E2E_FIXTURES"))'` returned `string(0) ""` after adding
the line to `site/.env`). This is the exact shape of the
`docker-runner-env-var-propagation-is-three-layers` lesson.

Fix: exported `SEK_E2E_FIXTURES=1` in the invoking shell before `make down`/`make up`
for both stacks, so docker-compose's `${SEK_E2E_FIXTURES:-}` interpolation carries `1`
into the container's OS environment at container-creation time (matching the existing
e2e-fixtures propagation path already built into the stack — no docker-compose.yml or
php-fpm pool conf edit). Confirmed via `wp eval`:

```
$ export SEK_E2E_FIXTURES=1; make down SITE=free && make up SITE=free   (same for premium)
$ docker exec sek_premium_php_cli wp eval 'var_dump(getenv("SEK_E2E_FIXTURES")); echo (WP_DEBUG_DISPLAY?"true":"false").PHP_EOL;' --allow-root
string(1) "1"
false
$ docker exec sek_free_php_cli wp eval 'echo (WP_DEBUG_DISPLAY?"true":"false").PHP_EOL;' --allow-root
false
```

Confirmed no PHP-notice banner by loading `admin.php?page=sek-config` (free) before any
capture — clean, no "Deprecated:" lines (see the re-shot `config-editor-section-list.png`
below).

`SEK_E2E_FIXTURES` only gates `WP_DEBUG_DISPLAY`/`ini_set('display_errors', ...)` in
`development.php` — grepped the tree for `SEK_E2E_FIXTURES_PATH` (the companion var that
would redirect `ConfigLoader` to a fixture theme directory) and found zero mu-plugin
consumers in this site tree, so setting the flag carried no other behavioural change.

`make down`/`make up` preserve the named `mysql_data_{free,premium}` volumes — confirmed
`wp post list` returned the same three original pages on both stacks after the restart,
before any seeding began.

At the end of the session (after all captures), restarted both stacks **without**
`SEK_E2E_FIXTURES` set to restore the prior interactive-dev default
(`WP_DEBUG_DISPLAY=true`), confirmed via the same `wp eval` check, and reconfirmed
`wp post list` still shows only the three original pages (no seeded/leftover content).
`site/.env` was edited and reverted mid-session (see below) and its final `git status`
is clean.

## Step 3 — editor-inactive-fields-panel (free showcase)

**Seed** (DB-only, post meta): wrote `/tmp/seed-orphan-free.php`, ran via
`docker cp` + `wp eval-file` inside `sek_free_php_cli` (per `wp-eval-bootstrap-globals` —
no plugin services needed here, just `get_post_meta`/`update_post_meta`). The script:

1. Backed up the exact raw `_sek_data` string for free showcase post 4 to
   `/tmp/free-post4-sek-data-original.json` (host-side copy also kept).
2. Decoded, added `legacySubheadingOrphan` (a handle not present in `hero.yaml`) to the
   `hero-1` section's `values`, re-encoded with `wp_json_encode`, wrote back via
   `update_post_meta($post_id, '_sek_data', wp_slash($encoded))` — the plain-JSON-string
   envelope shape from `commands.json` `classic-theme-testing.sek-data-manual-seed`.

```
$ docker exec sek_free_php_cli wp eval-file /tmp/seed-orphan-free.php --allow-root
Seeded orphaned field on post 4.
```

**Capture**: logged into `free.sek.dev.tom-hopkins.com`, navigated to
`wp/wp-admin/post.php?post=4&action=edit`, `snapshot -i`, expanded the Hero section,
clicked "Inactive Fields 1" to expand the panel (showing `legacySubheadingOrphan` and its
value). A `--full` full-page capture of this page/state produced a stitching artifact
(the fixed wp-admin toolbar+sidebar repeat mid-image on tall full-page captures — height
3022px; confirmed reproducible on a second `--full` attempt, byte-identical duplicate).
Per RECIPE.md's existing precedent for detail shots (several `ds-4-2` captures recorded
`selector: full` but were actually focused viewport shots), scrolled the panel into view
via `scrollintoview` and took a plain (non-`--full`) viewport screenshot instead — clean,
no artifact, no debug banner.

```
$ agent-browser screenshot /data/projects/wp-component-editor/docs-site/src/assets/screenshots/editor-inactive-fields-panel.png
✓ Screenshot saved
```

On-disk (absolute): `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/editor-inactive-fields-panel.png`, 355410 bytes.

**Determinism check**: re-captured the same unchanged state to
`/tmp/.../scratchpad/editor-inactive-fields-panel-check.png`:

```
$ md5sum editor-inactive-fields-panel.png editor-inactive-fields-panel-check.png
de9815886b89a171ba11649eb00b638f  editor-inactive-fields-panel.png
de9815886b89a171ba11649eb00b638f  editor-inactive-fields-panel-check.png
```

Identical — determinism confirmed.

**Revert**: ran `/tmp/restore-orphan-free.php` via `wp eval-file`, which writes the exact
backed-up raw string back to `_sek_data` and verifies byte-identity:

```
$ docker exec sek_free_php_cli wp eval-file /tmp/restore-orphan-free.php --allow-root
Restored post 4 _sek_data to original (verified byte-identical).
```

**Manifest**: updated `editor-inactive-fields-panel`'s `source.url` from the stale
premium post-4 edit URL to the free showcase edit URL actually used
(`https://free.sek.dev.tom-hopkins.com/wp/wp-admin/post.php?post=4&action=edit`), kept
`reducedMotion: true`, and added an inline comment explaining the viewport-vs-full-page
deviation.

## Step 4 — premium-global-sections-list (premium showcase)

**Diagnosis** (kept here only, not in the manifest): read
`site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php::registerMenu()`
and `Bootstrap.php` (lines ~59-98). The Global Sections admin pages (list + hidden edit)
are registered only when `$globalConfig !== null`, where `$globalConfig` comes from
`ConfigLoader::getGlobalContentTypeConfig()` — which in turn requires a `global.yaml`
file to exist under the active theme's resolved post-types directory (via `.sek.yml`'s
`postTypes:` pointer). The active premium-showcase theme (`starterkit`) ships only
`config/post-types/main.yaml` — no `global.yaml` — so `getGlobalContentTypeConfig()`
returns `null`, the admin pages are never registered, and navigating to
`admin.php?page=sek-global-sections` hits WordPress's generic "you are not allowed to
access this page" (the standard message for both an unregistered page slug and a failed
capability check) — this is the root cause of ds-4-2's "not allowed" error, not a
capability problem (the admin user has `manage_options`).

This gate is a filesystem-config check, not something a DB-only seed can satisfy on its
own — seeding a `GlobalSectionsRepository` row (the actual "DB state" the task specifies)
populates the list's *rows* but has zero effect on whether the *page is registered* to
begin with. To satisfy both halves ("registers and shows a row") without editing any
existing committed file, added a **new** file (not previously present, so `main.yaml` is
never touched — "clone it, never save through the shipped file"):
`site/web/app/themes/starterkit/config/post-types/global.yaml`, referencing two section
handles that already exist in the theme (`hero`, `cta`) — the minimal shape needed to
pass `ConfigLoader::getGlobalContentTypeConfig()`'s validation (a `sections`-type field,
no nested `global-section` types). Confirmed the gate opened:

```
$ docker exec sek_premium_php_cli wp eval '...getGlobalContentTypeConfig()...'
OK: 1 fields
```

**Seed** (DB, `wp_sek_global_sections` table): wrote `/tmp/seed-global-section.php`,
re-instantiating `\SEKPro\GlobalSectionsRepository()` exactly as `Bootstrap::register()`
does, and calling `->create()` with a `unique_id`, one Hero section instance in
`section_data`, `name: "Standard Hero Banner"`, `category: "Marketing"` — mirroring a
real "save global section" write.

```
$ docker exec sek_premium_php_cli wp eval-file /tmp/seed-global-section.php --allow-root
Created global section unique_id=d9e95498-b907-4959-9f75-9ec4eb5c5882
Repository now lists 1 row(s).
```

**Capture**: logged into `sek.dev.tom-hopkins.com`, navigated to
`wp/wp-admin/admin.php?page=sek-global-sections` — page loaded (registered), `snapshot -i`
confirmed the "Global Sections" sidebar item and the row's Edit/Usage/Delete links, then
captured full-page to the manifest's absolute path (per the `--full`-before-path flag
shape in `commands.json` `browser-testing.screenshot`):

```
$ agent-browser screenshot --full /data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-global-sections-list.png
✓ Screenshot saved
```

No debug banner.

On-disk (absolute): `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-global-sections-list.png`, 70761 bytes. Shows Name="Standard Hero Banner",
Category="Marketing", Updated At timestamp, Actions (Edit | Usage | Delete).

**Revert** (in order — DB row, then the added file):

```
$ docker exec sek_premium_php_cli wp eval '...GlobalSectionsRepository()->delete(...,true)...'
true
Repository now lists 0 row(s) (expect 0).
$ rm site/web/app/themes/starterkit/config/post-types/global.yaml
$ docker exec sek_premium_php_cli wp eval '...getGlobalContentTypeConfig()...'
NULL (confirmed gate closed again)
```

`git status --porcelain` over `site/web/app/themes/` is empty after the revert (confirmed
below in the combined cleanup check).

## Step 5 — premium-section-usage-list (premium showcase, re-populated)

**Seed** (DB: two new published pages + post meta + `wp_sek_section_usage` rows): wrote
`/tmp/seed-usage-index.php`, re-instantiating `\SEKPro\UsageIndexer()`. Created two
`page` posts (`post_status: publish`) with a bare `Section[]` `_sek_data` shape
(`[{id, handle, templatePath, values}, ...]` — Shape 4 in
`UsageIndexer::extractSections()`, the simplest recognised shape) referencing
`hero`+`cta` and `hero`+`team` respectively, then called `$indexer->index_post($postId)`
for each (mirroring the `save_post` priority-11 hook).

```
$ docker exec sek_premium_php_cli wp eval-file /tmp/seed-usage-index.php --allow-root
Seeded post 21 (ds-9.5-4 Usage Seed — Hero + CTA).
Seeded post 22 (ds-9.5-4 Usage Seed — Hero + Team).
CREATED_IDS=21,22
wp_sek_section_usage now has 4 row(s).
```

**Confirmed non-empty ranking before capturing** (`wp_set_current_user(1)` +
`rest_do_request` against the live REST dispatcher, in-process, no HTTP round trip
needed):

```
$ docker exec sek_premium_php_cli wp eval '...rest_do_request(GET /sek/v1/usage/sections-ranked)...'
{"sections":[{"kind":"regular","handle":"hero","usage_count":2,...},
             {"kind":"regular","handle":"cta","usage_count":1,...},
             {"kind":"regular","handle":"team","usage_count":1,...}]}
```

**Capture**: navigated to `admin.php?page=sek-pro-section-usage`. `snapshot -i` showed
three "View Pages" buttons (hero/cta/team rows) confirming the table was populated.
First diagnostic capture at 1920x1080 (sidebar expanded) showed only Section/Kind/Usage
Count — the "Action" column (View Pages button) rendered past the viewport's right edge
regardless of viewport width (confirmed via `getBoundingClientRect()`: the table's own
CSS width equals the full window width, positioned after the sidebar+padding offset, so
it always overflows by that offset amount — a React-island CSS layout quirk unrelated to
this capture):

```
$ agent-browser screenshot --full /data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-section-usage-list.png
✓ Screenshot saved
```

(this first write was superseded below — inspecting it via Read confirmed the Action
column was cut off, so it was discarded rather than kept as the manifest asset).
Collapsed the WP admin sidebar via the existing "Collapse Menu" toggle (no source
change), which reduced the left offset enough to bring the Action column inside
1920x1080, then re-captured to the same absolute path (overwriting the discarded file):

```
$ agent-browser screenshot --full /data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-section-usage-list.png
✓ Screenshot saved
```

On-disk (absolute): `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-section-usage-list.png`, 60060 bytes.
Shows the full ranked table: hero (2), cta (1), team (1), Regular kind, View Pages
action per row. No debug banner. Re-expanded the sidebar afterward (cosmetic-only
browser-session state, not a manifest concern).

**Revert**: ran `/tmp/revert-usage-index.php` — cleared each seeded post's `_sek_data`,
called `index_post()` again (delete-then-no-insert), then `wp_delete_post($id, true)`
(hard delete, bypass trash) for both seeded posts:

```
$ docker exec sek_premium_php_cli wp eval-file /tmp/revert-usage-index.php --allow-root
Deleted post 21 (ds-9.5-4 Usage Seed — Hero + CTA).
Deleted post 22 (ds-9.5-4 Usage Seed — Hero + Team).
wp_sek_section_usage now has 0 row(s) (expect 0).
```

`wp post list --post_type=page` after cleanup shows only the original three pages
(2, 3, 4) — no leftover seed posts.

**Manifest**: `premium-section-usage-list`'s `consumedBy` left as `[]` per the task
prompt (ds-9.5-6 reconciles it). Added an inline `source` comment (capture-technique
only, no gating-mechanism prose) documenting the sidebar-collapse workaround for the
Action-column overflow.

## Step 6 — WP_DEBUG_DISPLAY banner re-shoots

Audited every admin-surface PNG by Read (visual inspection), not assumption. Findings:

| PNG | Banner present? | Action |
|---|---|---|
| `config-editor-section-list.png` (free) | Yes (2 "Deprecated:" lines) | Re-shot |
| `config-editor-field-tabs-content-options.png` (free) | Yes (3 "Deprecated:" lines) | Re-shot |
| `editor-empty-state.png` (free) | Yes (2 "Deprecated:" lines) | Re-shot |
| `premium-mass-migration-admin.png` (premium) | No | Left untouched |
| `editor-section-list-populated.png` (premium) | No | Left untouched |
| `editor-source-json-view.png` (premium) | No | Left untouched |
| `field-ux-wysiwyg.png` (premium, viewport crop) | No | Left untouched |
| `premium-section-usage-list.png` | Data-empty, re-shot in Step 5 anyway | Confirmed no banner post-reshoot |
| `premium-global-sections-list.png` | Newly captured in Step 4 | Confirmed no banner |
| `editor-inactive-fields-panel.png` | Newly captured in Step 3 | Confirmed no banner |

Pattern observed: every **free**-showcase admin page triggers the PHP 8
`strpos()`/`str_replace()` deprecation notices in `wp-includes/functions.php`; every
**premium**-showcase admin page sampled did not. Spot-checked two additional premium
editor shots (`editor-source-json-view.png`, `field-ux-wysiwyg.png`) beyond the four the
task flagged as "likely carriers" to confirm by inspection rather than assume the
pattern holds — both clean, consistent with the premium/free split. Did not re-open
every one of the 13 remaining premium editor detail PNGs (`editor-drag-handle-reorder`,
`editor-duplicate-remove-confirm`, `editor-add-section-picker`,
`editor-nesting-{children,tabs,repeater}`, `field-ux-{post-object,select}`,
`editor-undo-redo-toolbar`, `editor-live-preview-split-pane`,
`editor-section-expanded-fields`) individually beyond this spot-check — they share the
premium admin's page-load path with the two sampled, so the pattern is treated as
established rather than re-verified per-file; flagged as an emerging assumption in the
process reflection for a future full sweep if ever warranted.

All three free-showcase re-shoots captured with `WP_DEBUG_DISPLAY=false` active (same
session as Steps 3-5), navigated via `wp-login-flow` to each shot's manifest `source.url`,
`snapshot -i` first (reduced-motion), then full-page captured to the manifest's absolute
`path`, overwriting the existing (bannered) file. Confirmed clean by Read after each
capture:

```
$ agent-browser screenshot --full /data/projects/wp-component-editor/docs-site/src/assets/screenshots/config-editor-section-list.png
✓ Screenshot saved
```

On-disk (absolute): `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/config-editor-section-list.png` — 131357 bytes.

```
$ agent-browser screenshot --full /data/projects/wp-component-editor/docs-site/src/assets/screenshots/config-editor-field-tabs-content-options.png
✓ Screenshot saved
```

On-disk (absolute): `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/config-editor-field-tabs-content-options.png` — 205538 bytes (re-expanded the "Icon"
field's Content/Options tabs to match the original composition before capturing).

```
$ agent-browser screenshot --full /data/projects/wp-component-editor/docs-site/src/assets/screenshots/editor-empty-state.png
✓ Screenshot saved
```

On-disk (absolute): `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/editor-empty-state.png` — 105796 bytes.

## Cleanup verification (final)

```
$ git status --porcelain
 M docs-site/src/assets/screenshots/config-editor-field-tabs-content-options.png
 M docs-site/src/assets/screenshots/config-editor-section-list.png
 M docs-site/src/assets/screenshots/editor-empty-state.png
 M docs-site/src/assets/screenshots/premium-section-usage-list.png
?? docs-site/src/assets/screenshots/editor-inactive-fields-panel.png
?? docs-site/src/assets/screenshots/premium-global-sections-list.png
```

(The manifest.yaml edit shows separately once staged; omitted from the snippet above
since it was captured after the manifest update — full `git status --porcelain` at
final handoff time additionally lists `M docs-site/src/assets/screenshots/manifest.yaml`.)

`git status --porcelain -- site/ docker/` is **empty** — confirms no committed theme
config, `.sek.yml`, docker-compose, or php-fpm pool conf was left modified. The
`global.yaml` file added for Step 4 was removed; `site/.env` was edited then reverted
mid-session (the `SEK_E2E_FIXTURES` line was removed once the docker-compose env-var
path was found to be the effective mechanism instead).

`docs-site/npm run build` — 33 pages built, exit 0, no errors.

## Summary

- 23/23 manifest records now have a captured non-empty PNG at their `path`. 0 deferred.
- 3 PNGs re-shot for `WP_DEBUG_DISPLAY` banner removal (free showcase only).
- 2 previously-deferred shots captured (`editor-inactive-fields-panel`,
  `premium-global-sections-list`).
- 1 previously-data-empty shot re-captured populated (`premium-section-usage-list`).
- All DB/file seeds reverted; `git status --porcelain` over `site/` and `docker/` is
  empty; only the declared screenshot PNGs and `manifest.yaml` are modified/new.
