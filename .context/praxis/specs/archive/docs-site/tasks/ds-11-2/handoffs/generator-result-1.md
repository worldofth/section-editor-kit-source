# Generator Result — ds-11-2: Mass Migration examples in action

## What was implemented

`schema-evolution/mass-migration.mdx` previously described the Mass Migration feature fully in
prose and embedded a single overview shot (`premium-mass-migration-admin`), but never showed the
reader what "running a migration" actually looks like. This task seeded a real migration
scenario against the live premium showcase, captured three new screenshots depicting the
scope/preview/per-row-action/apply-all states with real data, and embedded them beside the
matching prose sections. The pre-existing overview shot was left untouched.

**Seeded scenario.** Grounded in `tests/e2e/fixtures/sections/mass-migration-test.yaml` (a
section with `migrations: [{from: heading, to: title}]`) and the already-committed Blade
template at `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php`
(added in `ifm-7-2`, never previously wired to a live theme's section list). A finding corrected
an assumption while grounding the scenario: `RECIPE.md`'s stack table names `starterkit` as the
premium theme, but `WP_DEFAULT_THEME` in `site/config/environments/development.php` defaults to
`sage` — I initially registered the throwaway section in `sage`'s config (which has the matching
Blade file) before checking `wp theme list`, which showed `starterkit` (not `sage`) is the
**active** theme on the live premium docker site. I reverted the `sage`-theme edit immediately
(confirmed `git status --porcelain -- site/ docker/` was empty before proceeding) and re-did the
throwaway addition against `starterkit`'s `resources/views/blocks/` (which has no
`mass-migration-test.blade.php` of its own), copying the sage template's markup verbatim into a
new file there. This is recorded as a Deviation below (`pre_approved: true`, `budget_counted:
false`) per `spec-assumption-verification`.

Concretely, the seeding path was:

1. Added `site/web/app/themes/starterkit/resources/views/blocks/mass-migration-test.yaml`
   (byte-identical field/migrations shape to the e2e fixture) and
   `.../mass-migration-test.blade.php` (byte-identical to the e2e-adjacent sage template) —
   both throwaway.
2. Registered `mass-migration-test` in
   `site/web/app/themes/starterkit/config/post-types/main.yaml`'s `content` sections list —
   throwaway edit.
3. Published a page ("SEK Docs Mass Migration Demo", post id 26) through the live WordPress
   editor, adding the Mass Migration Test section with **Heading** filled ("Legacy heading
   value") and **Title** left empty — the pre-migration shape the fixture's `heading → title`
   move rule targets.
4. The editor's `Publish` action triggered `save_post` → `UsageIndexer::extractSections()`
   automatically indexed the post (confirmed live via `wp eval` immediately post-publish — see
   Capture Evidence). This is the **ds-10-review M1 fix** in action: before that fix,
   `extractSections()` required a top-level `__kind` key that real editor-saved `_sek_data`
   (`{"page_tabs":{"__kind":"tabs","content_tab":{"content":[...]}}}`) does carry at the
   `page_tabs` level, but the old walk only went 2 levels deep and matched narrower shapes; the
   rewritten `__kind`-agnostic recursive walk indexes it correctly.
5. Clicked **Rebuild Index** on the Mass Migration admin page (per the task's directive) before
   Preview, then selected `Section` scope / `mass-migration-test` handle and clicked **Preview
   Migrations** — this returned **1 real pending row** (not an empty placeholder).

## States → Shots mapping (completeness audit)

| # | UI state (from task prompt) | Shot id | How it's shown |
|---|---|---|---|
| 1 | Scope / operation picker | `premium-mass-migration-scope-and-preview` | Section/Post Type tabs, section-handle selector (filled), Preview Migrations button, all in frame |
| 2 | Preview diff (populated table) | `premium-mass-migration-scope-and-preview` | Same shot — the populated Post/Rule/Current Value/Shape/Actions/Status table with the 1 real pending row from the seeded scenario |
| 3 | Per-row actions | `premium-mass-migration-per-row-actions` | Manually Edit inline editor open (pre-filled value, typed replacement, Submit/Cancel) alongside the row's Accept / Delete Value / Preview buttons — the concrete "opened" case; the action-button set is also visible (unopened) in shot 1 |
| 4 | Apply All | `premium-mass-migration-apply-all-result` | "Apply All complete. Processed: 1, Failed: 0." outcome banner directly above the Apply All control, captured immediately after clicking it on the populated batch |

All four named states are visibly present across the 3 new shots. Shot 1 legitimately covers
two adjacent states (scope picker + preview diff) per the task's explicit allowance; shot 3 was
split out separately because the inline editor needed its own interaction step and reads better
on its own frame.

## Capture Evidence

Determinism: `agent-browser set media reduced-motion` was run once at the start of the capture
session, before any navigation. Viewport was explicitly set to `1920x1080` (`agent-browser set
viewport 1920 1080`) to match the manifest convention before any of the 3 crops below (an
earlier scratch screenshot at the default 1280x720 was discarded, not used as a deliverable).

**Login + seed (one-time, main agent-browser thread):**

```
agent-browser close
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-login.php"
agent-browser snapshot -i
agent-browser fill @e2 "admin"
agent-browser fill @e3 "admin"
agent-browser click @e6
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page"
agent-browser snapshot -i
agent-browser fill @e63 "SEK Docs Mass Migration Demo"
agent-browser click @e69                     # Add a section
agent-browser snapshot -i
agent-browser click @e21                     # Add Mass Migration Test section
agent-browser snapshot -i
agent-browser fill @e77 "Legacy heading value"   # Heading field; Title left empty
agent-browser click @e89                     # Publish
```

Post 26 confirmed at `https://sek.dev.tom-hopkins.com/wp/wp-admin/post.php?post=26&action=edit`.

**Non-empty proof (`_sek_data` right after publish, before Rebuild Index):**

```
docker compose -f docker/premium-site/docker-compose.yml exec -w /var/www/html php-cli \
  wp post meta get 26 _sek_data --allow-root
→ {"page_tabs":{"__kind":"tabs","content_tab":{"content":[{"id":"dbcaeb7d-7f4f-494a-825b-bb4b4c71c911","handle":"mass-migration-test","templatePath":"blocks.mass-migration-test","values":{"heading":"Legacy heading value","title":"","body":""},"order":0}]}}}
```

**Usage-index auto-population proof (M1 fix in action — no manual wp-eval row insert needed):**

```
docker compose -f docker/premium-site/docker-compose.yml exec -w /var/www/html php-cli \
  wp eval 'global $wpdb; $rows = $wpdb->get_results("SELECT * FROM {$wpdb->prefix}sek_section_usage WHERE post_id = 26"); var_dump($rows);' --allow-root
→ array(1) { [0]=> object(stdClass)#... { ["post_id"]=> "26" ["section_identifier"]=> "mass-migration-test" ... } }
```

**Shot 1 — `premium-mass-migration-scope-and-preview.png`:**

```
agent-browser set media reduced-motion
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-mass-migration"
agent-browser snapshot -s '#sek-mass-migration-admin'
agent-browser click @e1                      # Rebuild Index
agent-browser click @e4                      # open Section-handle combobox
agent-browser snapshot -i
agent-browser click @e2                      # select "mass-migration-test" option
agent-browser click @e5                      # Preview Migrations
agent-browser snapshot -s '#sek-mass-migration-admin'
→ "1 pending change(s) for section:mass-migration-test"; row: SEK Docs Mass Migration Demo,
  heading → title, "Legacy heading value", move, Accept/Delete Value/Manually Edit/Preview
agent-browser set viewport 1920 1080
agent-browser get box '#sek-mass-migration-admin'
→ {"height":296.34375,"width":1842,"x":58,"y":246.484375}
agent-browser screenshot /data/projects/wp-component-editor/docs-site/src/assets/screenshots/tmp-viewport-1.png
python3 -c "from PIL import Image; Image.open('docs-site/src/assets/screenshots/tmp-viewport-1.png').crop((58,246,1900,543)).save('docs-site/src/assets/screenshots/premium-mass-migration-scope-and-preview.png')"
```

**Shot 2 — `premium-mass-migration-per-row-actions.png`:**

```
agent-browser click @e21                     # Manually Edit on the pending row
agent-browser snapshot -s '#sek-mass-migration-admin'
→ inline editor: textbox "Legacy heading value", Submit/Cancel; Manually Edit button disabled
agent-browser fill @e23 "Docs Manually Edited Value"
agent-browser get box '#sek-mass-migration-admin'
→ {"height":349.4375,"width":1842,"x":58,"y":246.484375}
agent-browser screenshot /data/projects/wp-component-editor/docs-site/src/assets/screenshots/tmp-viewport-2.png
python3 -c "from PIL import Image; Image.open('docs-site/src/assets/screenshots/tmp-viewport-2.png').crop((58,246,1900,596)).save('docs-site/src/assets/screenshots/premium-mass-migration-per-row-actions.png')"
agent-browser click @e25                     # Cancel (edit not submitted)
```

**Shot 3 — `premium-mass-migration-apply-all-result.png`:**

```
agent-browser snapshot -s '#sek-mass-migration-admin'
agent-browser click @e6                      # Apply All
agent-browser snapshot -s '#sek-mass-migration-admin'
→ paragraph: "Apply All complete. Processed: 1, Failed: 0."
agent-browser get box '#sek-mass-migration-admin'
→ {"height":351.84375,"width":1842,"x":58,"y":246.484375}
agent-browser screenshot /data/projects/wp-component-editor/docs-site/src/assets/screenshots/tmp-viewport-3.png
python3 -c "from PIL import Image; Image.open('docs-site/src/assets/screenshots/tmp-viewport-3.png').crop((58,246,1900,598)).save('docs-site/src/assets/screenshots/premium-mass-migration-apply-all-result.png')"
```

**Apply-actually-happened proof (post-apply `_sek_data`, `heading` gone, `title` populated):**

```
docker compose -f docker/premium-site/docker-compose.yml exec -w /var/www/html php-cli \
  wp post meta get 26 _sek_data --allow-root
→ {"page_tabs":{"__kind":"tabs","content_tab":{"content":[{"id":"dbcaeb7d-7f4f-494a-825b-bb4b4c71c911","handle":"mass-migration-test","templatePath":"blocks.mass-migration-test","values":{"title":"Legacy heading value","body":""},"order":0,"lostValues":[]}]}}}
```

Temp intermediate viewport PNGs (`tmp-viewport-*.png`, `tmp-scope-picker-full.png`,
`tmp-check-full.png`, `tmp-check-1920.png`) were deleted after each crop; only the 3 final
cropped deliverable PNGs remain on disk.

## Product-tier sweep result

Swept every new `description:` field (manifest) and every new prose sentence added to
`mass-migration.mdx` for gating exposition. Result: **zero** — no new sentence names a build
flag, feature-flag group, `global.yaml`-style gating mechanism, or licensing layer. Every new
description/sentence names only what the image shows and ends with "a premium-download feature"
where tier is relevant, matching the existing established pattern (`premium-mass-migration-admin`
and the RECIPE.md "To add a new record" convention). The manifest's internal `#`-comment block
documenting the seeding mechanics (theme names, file paths, the M1-fix citation) is maintainer-
facing capture-recipe detail, not a rendered `description`/doc-prose sentence — this mirrors the
existing precedent of detailed seeding comments on `premium-mass-migration-admin`,
`premium-global-section-edit-nested`, and `editor-global-section-field`, none of which the prior
tier-discipline reviews (ds-4-2/ds-6-1/ds-10-3) flagged.

## Manifest two-way reconcile

Ran a script-driven reconcile (not a manual re-count, per the ds-9.5-review T1 fix):

- **29 total records** (26 pre-existing + 3 new), all with a present, non-empty PNG at their
  `path` (`missing/empty paths: []`).
- `mass-migration.mdx` embeds exactly 4 image ids: `premium-mass-migration-admin` (pre-existing,
  untouched) + the 3 new records. All 4 have `schema-evolution/mass-migration` in their manifest
  `consumedBy`.
- No orphan: every manifest record whose `consumedBy` lists `schema-evolution/mass-migration` is
  actually embedded in the page.
- Broader cross-check across every `.mdx` under `docs-site/src/content/docs/**` vs. the full
  manifest: 0 problems (no embed missing a manifest record, no embed/consumedBy mismatch anywhere
  in the site, not just this page).

The `29 records total` figure in the manifest header comment (and this handoff) is derived from
the reconcile script's `len(captures)`, not a manual recount.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml` — added 3
  new capture records (`premium-mass-migration-scope-and-preview`,
  `premium-mass-migration-per-row-actions`, `premium-mass-migration-apply-all-result`) with full
  `source`/`path`/`consumedBy` fields and seeding-mechanics comments; updated the header comment
  block's running total to 29 records.
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-mass-migration-scope-and-preview.png` — new capture (1842×297).
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-mass-migration-per-row-actions.png` — new capture (1842×350).
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-mass-migration-apply-all-result.png` — new capture (1842×352).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/schema-evolution/mass-migration.mdx` — embedded the 3 new shots beside "Preview before you touch anything" (shot 1), "Per-row actions" (shot 2), and "Apply All" (shot 3), each with one explanatory sentence naming what the image shows plus the premium-tier label. No other prose changed.

No plugin/theme source files remain changed — see Fixture Isolation below.

## Fixture isolation (weight 5)

**On-disk fixtures (all reverted):**

- Created then deleted: `site/web/app/themes/starterkit/resources/views/blocks/mass-migration-test.yaml`
- Created then deleted: `site/web/app/themes/starterkit/resources/views/blocks/mass-migration-test.blade.php`
- Edited then reverted: `site/web/app/themes/starterkit/config/post-types/main.yaml` (removed the
  `- mass-migration-test` sections-list line added for the seed)
- **Also**: an earlier, superseded attempt edited
  `site/web/app/themes/sage/config/post-types/main.yaml` and created
  `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.yaml` (wrong theme —
  `sage` is inactive; see Deviations). Both were reverted/deleted immediately upon discovering
  the mistake, confirmed via `git status --porcelain -- site/ docker/` returning empty **before**
  the correct `starterkit`-theme seeding began.

Final confirmation, run after all reverts and after DB teardown:

```
git status --porcelain -- site/ docker/
→ (empty)
```

**Database state (hard-deleted, not covered by git status):**

```
docker compose -f docker/premium-site/docker-compose.yml exec -w /var/www/html php-cli \
  wp post delete 26 --force --allow-root
→ Success: Deleted post 26.

docker compose -f docker/premium-site/docker-compose.yml exec -w /var/www/html php-cli \
  wp eval 'global $wpdb; $deleted = $wpdb->delete($wpdb->prefix . "sek_section_usage", ["post_id" => 26], ["%d"]); echo "deleted rows: " . $deleted;' --allow-root
→ deleted rows: 1
```

Confirmed both gone:

```
wp post exists 26 --allow-root  → (post no longer exists)
wp eval '... SELECT * FROM wp_sek_section_usage WHERE post_id = 26 ...'  → array(0) {}
```

**Docker stack**: the premium stack (`make ps SITE=premium`) was NOT running at task start
(`make isAccessible SITE=premium` returned HTTP 404 before I brought it up with `make up
SITE=premium`). Brought back down with `make down SITE=premium` after all capture and teardown
work completed, to leave the environment as found. `docker compose down` (no `-v`) removes only
containers/network, not the named data volume, so pre-existing seed content (e.g. post id 4) is
untouched.

**Browser session**: `agent-browser close` was run before the login flow and again after the
final capture, per discipline.

## docs-build

```
cd docs-site && npm run build
```

Result: **PASS** — 32 pages built, 29/29 manifest images optimized (matches the reconcile
count). Only the 2 pre-existing baseline warnings unchanged by this diff: sitemap `site` option
unset, and "Entry docs → 404 was not found" (both present before this task, per the ds-10-review
handoff's own validation table).

## Deviations

1. **Wrong-theme false start, self-corrected (`pre_approved: true`, `budget_counted: false`).**
   The task prompt cites `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php`
   as an existing, reusable Blade template. That file does exist, but the theme it lives in
   (`sage`) is NOT the theme actually serving the live premium showcase — `wp theme list`
   confirmed `starterkit` is `active`, `sage` is `inactive`, despite `WP_DEFAULT_THEME` defaulting
   to `sage` in `site/config/environments/development.php` and `RECIPE.md`'s stack table naming
   `starterkit` as the premium theme (which is actually the correct theme name, just not obvious
   from the Blade file's location). I registered the section in `sage`'s config first, saw the
   add-section picker did NOT show "Mass Migration Test" (it showed `starterkit`'s actual section
   list: hero/feature-highlights/showreel/.../callout), diagnosed via `wp theme list`, reverted the
   `sage` edits completely, and re-seeded against `starterkit` (copying the sage Blade template's
   markup verbatim into a new file under `starterkit`, since `starterkit` had no
   `mass-migration-test.blade.php` of its own). This finding corrects the task prompt's implicit
   assumption that citing the Blade file's existing location was sufficient to identify the
   correct theme to seed against — recorded per `spec-assumption-verification`.
2. **Everything else matched the task prompt as written**: the e2e fixture's field/migrations
   shape was mirrored byte-identically, the editor-save + Rebuild-Index-click sequencing was
   followed exactly as directed (grounding the "real targets" claim in the ds-10-review M1 fix),
   and the completeness set (4 named UI states, all present) was satisfied with 3 shots (one
   legitimately covering 2 adjacent states, as explicitly allowed).

## Lessons applied

- **`config-enablement`** (weight 1) — the migration scenario's coordinate (the
  `mass-migration-test` section handle, registered on the live `starterkit` theme and populated
  in the usage index) resolved to a real runtime handle producing non-empty preview rows;
  verified via the `_sek_data` and usage-index `wp eval` reads *before* capturing, not assumed.
  This lesson is also what surfaced the wrong-theme false start — the "coordinate must resolve to
  the runtime handle the verification step actually drives" clause is exactly what failed on the
  first attempt (the section didn't appear in the live add-section picker) and forced the
  diagnosis.
- **`fixture-isolation-for-round-trip-tests`** (weight 5) — every seeded fixture (2 theme files,
  1 config-list edit, 1 published post, 1 usage-index row) was throwaway; on-disk fixtures were
  hand-reverted via Read+Edit / `rm` (no `git checkout` was attempted or needed since these were
  newly-created files plus one line-level Edit revert); DB state was hard-deleted via `wp post
  delete --force` + a `wp eval` `$wpdb->delete` on the usage-index table (no FK cascade). Both the
  false-start `sage`-theme fixtures and the real `starterkit`-theme fixtures were reverted under
  this discipline.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) — all seeding
  and capture interaction ran via `agent-browser` on the main thread against the live premium
  docker site; no Playwright spec was authored or modified (the existing
  `tests/e2e/premium/mass-migration-admin.spec.ts` was read only for its scenario shape, never
  edited, per the task's boundary against modifying committed e2e fixtures in place).
- **`capture-evidence-verified-not-re-run-for-asset-gates`** (weight 2) — this handoff's Capture
  Evidence section is written to be verified by reading, not by an evaluator re-running
  `agent-browser`/docker (neither is assumed available at evaluator time); every command is
  recorded verbatim with its observed output.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — the manifest two-way
  reconcile ran as an independent script (`missing/empty paths`, embedded-id extraction via
  regex, cross-check against every `consumedBy` entry) rather than a manual read-through; the "29
  records total" figure is the script's `len(captures)`, matching the ds-9.5-review T1 fix's
  requirement to derive shot-count totals from the reconcile-table sum.
- **`spec-assumption-verification`** (weight 3) — see Deviation #1: the task prompt's citation of
  the `sage`-theme Blade file's existing location was verified against the live theme-activation
  state (`wp theme list`) rather than assumed to name the correct theme to seed against; the
  assumption failure was caught before any capture was taken against the wrong scenario.
- **`test-failures-never-out-of-scope`** (weight 5) — the docs-build gate was run to completion
  and confirmed green (29/29 images optimized) before considering the task done; no gate was
  skipped or deferred.
- **`handoff-runtime-read`** (weight 5) — read the ds-10-review `review-fix-result-1.md` and
  `review-result-1.md` at runtime (not from memory/summary) to ground the M1-fix citation in the
  actual root-cause/fix text (the `__kind`-agnostic `collectSectionArrays()` rewrite), per the
  task prompt's explicit instruction to Glob and read those handoffs.
