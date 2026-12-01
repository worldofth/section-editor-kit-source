## What was implemented

Two deliverables against the global-sections documentation:

**Deliverable 1 — net-new `global.yaml` enablement prose.** Added a new
"Enabling global sections in a theme" section to
`defining-sections/global-sections-authoring.mdx` (between the intro/aside
and the existing "The `global-section` field type" section), plus a
one-sentence concept-level cross-reference in
`core-concepts/global-sections.mdx`. Both were written from
source-verified facts, not assumption (see "Verified facts" below).

**Deliverable 2 — two new seeded captures.** Captured against the premium
showcase (`sek.dev.tom-hopkins.com`, already up):

1. `premium-global-section-edit-nested.png` — the Global Sections admin
   edit screen for a saved global section composed of two nested sections
   (Hero, Call to Action).
2. `editor-global-section-field.png` — a page editor showing the
   `global-section` field after being populated via the Add Section
   picker's "Global Sections" tab (the field card renders the selected
   instance's name/category + an "Edit in new tab" link).

Both are embedded with explanatory prose into
`defining-sections/global-sections-authoring.mdx` and recorded as new
manifest entries. All seeded fixtures (a temporary theme `global.yaml`, one
`sek_global_sections` DB row, one throwaway page) were reverted; see
"Capture evidence" below.

## Verified facts (config-enablement, weight 1)

Read before writing any prose, per the task's explicit instruction:

- **`site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php`**
  (`getGlobalContentTypeConfig()`, lines 112–140): resolves the `global`
  post-type config via `getPostTypeConfig('global')` — unlike
  `getConfigForPostType()`, there is **no fallback to `main`** (confirmed
  by direct comparison of the two methods, lines 80–93 vs 112–140). The
  resolved config must contain a field of `type: sections` (the "must have
  a `sections` field" `RuntimeException` guard, lines 120–132) — this is
  the allow-list of underlying section types a global instance may be
  composed from. A second guard (`validateNoGlobalSectionTypes`, lines
  329–357) rejects any `global-section`-typed field anywhere in the
  resolved tree — globals cannot reference globals.
- **Directory placement**: `loadPostTypes()` (lines 400–421) reads every
  `.yaml`/`.yml` file in the directory `.sek.yml`'s `postTypes:` key
  resolves to — the same directory `main.yaml` lives in — and keys the
  parsed config by filename stem (`global.yaml` → handle `global`). No
  special-cased path for the global content type; it's an ordinary
  post-type config file living alongside the others.
- **What presence unlocks (end-user-visible surface only)**: read
  `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php`
  (`renderGlobalSectionsEditPage()`, lines 285–417) to confirm the edit
  screen's Name/Description/Category/Unique ID fields are synthetic
  (assembled server-side, not part of `global.yaml` itself) and its
  "Section Content" field's allowed sections list comes from
  `global.yaml`'s `sections` field. Recorded in the docs only as "the
  Global Sections admin list and edit screens become available" — the
  internal `$globalConfig !== null` / `registerMenu()` gate mechanics were
  read for verification but deliberately **not** named in the docs (see
  Product-tier sweep below).
- **ds-9.5-4 handoff** (`tasks/ds-9.5-4/handoffs/generator-result-1.md`,
  Deviation 2 + "Reachability diagnosis" section): independently confirms
  the same mechanism from lived capture evidence — the premium showcase
  theme (`starterkit`) shipped no `global.yaml`, so ds-9.5-4 added
  `site/web/app/themes/starterkit/config/post-types/global.yaml`
  referencing the `hero`/`cta` section handles to open the gate for its
  own capture, then removed the file afterward. This task reused the exact
  same file path and section handles for its own temporary `global.yaml`,
  grounding the docs' example in twice-verified reality rather than a
  hypothetical.

No discrepancy between the two sources; the docs prose is grounded in both.

## Product-tier sweep (PRODUCT-TIER PIN)

The new prose documents `global.yaml` as theme-author authoring
enablement, framed in parallel with `main.yaml`/`page.yaml` ("configures
the reserved Global Sections content type exactly the way `main.yaml`
configures the `main` post type"). It states only the end-user-visible
consequence ("the Global Sections admin list and edit screens become
available") — never the internal gate mechanism.

Swept both edited files for the named forbidden terms:

```
rg -n "registerMenu|__FEATURE|unlocks premium|feature-flag|feature flag|build-flag|gating|gate\b" \
  docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx \
  docs-site/src/content/docs/core-concepts/global-sections.mdx
```

One hit: `global-sections-authoring.mdx:143`, matching "propa**gat**ing" in
"propagating a structural change across every page" (pre-existing sentence
in the "Rolling a config change out to every usage" section, untouched by
this task) — a substring match on `gating`, not the word "gating" or any
gate-mechanism reference. Confirmed zero real hits.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx`
  — added the "Enabling global sections in a theme" section (directory
  placement, the `sections`-field requirement, the no-`main`-fallback
  contrast, the globals-can't-reference-globals constraint, and how it
  relates to the `global-section` field type); added a paragraph + embed
  after the `promo-band.yaml` example describing the Add Section picker's
  "Global Sections" tab as a second entry point to the same field type,
  embedding `editor-global-section-field.png`; added a paragraph + embed
  after the admin-list screenshot describing the edit screen's nested
  sections, embedding `premium-global-section-edit-nested.png`.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/global-sections.mdx`
  — added one cross-reference sentence after the "What it looks like"
  screenshot: a theme has to turn global sections on before any of this is
  available, linking to the authoring page's new section. Also broadened
  the existing "Where to go next" bullet to mention "turning them on for a
  theme" alongside creating/wiring instances.
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml`
  — added two new records (`premium-global-section-edit-nested`,
  `editor-global-section-field`) with `source`, `path`, and `consumedBy:
  [defining-sections/global-sections-authoring]`; updated the header
  comment (23 → 25 records, both new ones captured non-empty, none
  deferred).
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-global-section-edit-nested.png`
  — new (73,904 bytes).
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/editor-global-section-field.png`
  — new (114,488 bytes).

No plugin, theme, or `site/`/`docker/` file is modified in the final
state — the one theme-config file touched during capture
(`site/web/app/themes/starterkit/config/post-types/global.yaml`) was
deleted before finishing (see Capture evidence).

## Capture evidence

**Pre-check**: premium docker stack already up (`make ps SITE=premium`
showed all 4 containers running); `make isAccessible SITE=premium` → `OK:
https://sek.dev.tom-hopkins.com returned HTTP 200`. Baseline `git status
--porcelain -- site/ docker/` was empty before any seeding.

**Step 0 — open the gate.** Wrote a new file (never existed before):

```yaml
# site/web/app/themes/starterkit/config/post-types/global.yaml
fields:
  - label: Allowed Sections
    handle: sections
    type: sections
    sections:
      - hero
      - cta
```

Same file path and section handles ds-9.5-4 used for the identical
purpose (see "Verified facts" above) — deliberately reused, not
independently invented.

**Step 1 — shot 1 (`premium-global-section-edit-nested`).**

```
agent-browser close
agent-browser set media reduced-motion
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-login.php"
agent-browser snapshot -i
agent-browser fill e2 "admin"   # Username
agent-browser fill e3 "admin"   # Password
agent-browser click e6          # Log In
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-global-sections"
```

Confirmed the list page loaded (gate open — no "Sorry, you are not allowed"
error). Then:

```
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-global-sections-edit&action=create"
agent-browser snapshot -s '.sek-editor'
agent-browser fill e6 "Shared Promo CTA"                                              # Name
agent-browser fill e7 "Reusable promotional block referenced from multiple pages."    # Description
agent-browser fill e8 "Marketing"                                                     # Category
agent-browser click e9                                                                # Add a section
```

Add Section modal confirmed to show only "Sections"/"Clipboard" tabs (no
"Global Sections" tab — the `isGlobalSectionEditContext` guard in
`ComponentSelectorModal.tsx`, `postId === 0`, verified live). Selected
Hero, filled the required Headline field (`fill e19 "Shared Promo Hero"`),
collapsed it, clicked "Add a section" again, selected Call to Action,
filled the required Heading field (`fill e26 "Ready to get started?"`) and
Description (`fill e27 "Talk to our team today."`), collapsed it. Both
sections now listed collapsed (Hero, Call to Action). Clicked "Save Global
Section" (`ref=e27`); redirected to the list with "Global section saved."
and a new row (`Shared Promo CTA`, `Marketing`, id
`bc2e7628-fe99-4262-abe0-f1dbcf19f559`).

Navigated to the persisted edit URL to confirm the saved state, then shot:

```
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-global-sections-edit&id=bc2e7628-fe99-4262-abe0-f1dbcf19f559&action=edit"
agent-browser snapshot -s '.wrap'   # confirmed Hero + Call to Action both present, collapsed
agent-browser screenshot --full /data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-global-section-edit-nested.png
```

On-disk (absolute):
`/data/projects/wp-component-editor/docs-site/src/assets/screenshots/premium-global-section-edit-nested.png`
— 73,904 bytes. Visually inspected (Read tool): clean, no
`WP_DEBUG_DISPLAY` banner; the only admin notice is the standard "WordPress
7.1 is available" update nag, which is the same pre-existing pattern
already visible in the committed `premium-global-sections-list.png`.

**Step 2 — shot 2 (`editor-global-section-field`).**

```
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page"
agent-browser snapshot -s '#titlewrap'
agent-browser fill e1 "About"     # (renamed from an initial working title before capture)
agent-browser snapshot -s '.sek-editor'
agent-browser click e7            # Add a section
agent-browser snapshot -i         # confirmed a "Global Sections" tab present (globalSectionsEnabled=true)
agent-browser click e2            # Global Sections tab
agent-browser snapshot -i         # search box, category filter, "Shared Promo CTA" card
agent-browser click e8            # select the card
agent-browser snapshot -s '.sek-editor'   # confirms the inserted "Global Section" card, expanded,
                                           # showing name "Shared Promo CTA" / category "Marketing" /
                                           # "Edit in new tab" link back to the edit screen
```

Also cleaned the page's permalink slug (`click "Edit permalink"` →
`fill e1 "about"` → click OK) so the on-disk screenshot doesn't carry a
throwaway-looking slug fragment — a cosmetic pass only, no data
implication.

```
agent-browser screenshot --full /data/projects/wp-component-editor/docs-site/src/assets/screenshots/editor-global-section-field.png
```

On-disk (absolute):
`/data/projects/wp-component-editor/docs-site/src/assets/screenshots/editor-global-section-field.png`
— 114,488 bytes. Visually inspected (Read tool): clean, no debug banner,
page title "About", Global Section field card fully rendered with name +
category + Edit link.

**Determinism**: `agent-browser set media reduced-motion` was run first,
before any navigation, and carried for the whole session (one continuous
browser session covering both shots — not re-run per shot, since the
emulation persists for the session and no `agent-browser close` occurred
between shot 1 and shot 2).

**Step 3 — revert.**

```
docker exec sek_premium_php_cli wp post list --post_type=page --title="About" --format=json
# → [{"ID":23, ...}]  (the only new page created this session)
docker exec sek_premium_php_cli wp post delete 23 --force
# → Success: Deleted post 23.

docker exec sek_premium_php_cli wp eval 'global $wpdb; $table = $wpdb->prefix . "sek_global_sections"; \
  $deleted = $wpdb->delete($table, ["unique_id" => "bc2e7628-fe99-4262-abe0-f1dbcf19f559"]); \
  echo "deleted rows: $deleted\n"; \
  $rows = $wpdb->get_results("SELECT * FROM $table"); echo "remaining: " . count($rows) . "\n";'
# → deleted rows: 1
# → remaining: 0

rm /data/projects/wp-component-editor/site/web/app/themes/starterkit/config/post-types/global.yaml

git status --porcelain -- /data/projects/wp-component-editor/site/ /data/projects/wp-component-editor/docker/
# → (empty)

agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-global-sections"
# → "WordPress › Error" (gate closed again — confirms the removed global.yaml
#    was the only thing keeping it open, not a leftover cached state)

agent-browser close
```

Final `git status --porcelain -- site/ docker/`: **empty**, confirmed
after the gate-closed re-check (not before it — the re-check itself makes
no filesystem/DB change, it only proves the revert was complete).

## docs-build

```
cd docs-site && npm run build
```

Result: **GREEN**. `33 page(s) built in 1.55s`, all 25 manifest images
optimized (23 reused from cache + the 2 new ones,
`premium-global-section-edit-nested` 72kB→28kB webp,
`editor-global-section-field` 111kB→45kB webp). The only warnings are the
two pre-existing, unrelated ones already noted in prior tasks' handoffs
(`Entry docs → 404 was not found` and the sitemap `site:` config warning)
— neither references any file this task touched.

## Deviations

1. **(pre_approved: true, budget_counted: false) — the `global-section`
   field type has two distinct entry points in the running app; the docs'
   existing example only describes one.** The pre-existing prose (from an
   earlier phase) frames `global-section` purely as a field an author
   places inside a custom section's own `fields:` list (the
   `promo-band.yaml` example). Reading `ComponentSelectorModal.tsx` /
   `GlobalSectionsTab.tsx` / `globalSectionConfig.ts` to plan the capture
   surfaced a second, fully-implemented entry point: the Add Section
   picker's "Global Sections" tab, which inserts a synthetic wrapper
   section (`GLOBAL_SECTION_WRAPPER_CONFIG`, handle `__global_wrapper__`)
   whose one field is `global-section`, pre-populated via
   `onSelect(config, { reference: { unique_id } })`. This is the path an
   editor actually uses in the shipped UI today — `GlobalSectionField.tsx`
   itself has no in-field "choose/change" control, so a custom-placed
   field (the `promo-band.yaml` shape) can only have its value set through
   source/JSON editing once inserted this way, or via the Add Section tab
   inserting the wrapper section directly. Rather than silently picking
   whichever shape was easier to capture, added a paragraph to the field
   type section naming both entry points and captured the actually-used
   one (the Add Section tab → wrapper-section shape), which is also the
   more representative "picker + rendering in context" shot the task
   asked for.
2. **(pre_approved: true, budget_counted: false) — net-new documentation,
   not a correction.** The entire "Enabling global sections in a theme"
   section is additive prose filling a documented gap (the task's own
   framing: "currently undocumented"), not a fix to existing content.
   Recorded here per the task's instruction to log net-new enablement
   documentation as a deviation for audit-trail completeness, not because
   anything was deviated from.
3. **(pre_approved: true, budget_counted: false) — cosmetic page-title/slug
   cleanup mid-capture.** The throwaway page was initially titled "Global
   Section Field Demo (throwaway)" (auto-slugged the same way); renamed to
   "About" (slug `about`) before the final screenshot so the committed,
   permanent documentation image doesn't visibly read "throwaway" in the
   permalink. No functional effect — same throwaway page, hard-deleted
   afterward either way.

## Coordination notes

None. This task edits only the two named global-sections docs pages, the
manifest, and adds two PNGs — no sibling task's deliverable is touched. The
temporary `global.yaml` and its file path directly reuse ds-9.5-4's
precedent (cited above) but that task is already closed and its own
`global.yaml` was already removed by ds-9.5-4 itself; there is no live
cross-task dependency, only a grounding citation.

## Lessons applied

- **`config-enablement`** (weight 1, prescribed): the enablement coordinate
  (`global.yaml` under the theme's `postTypes:`-resolved directory) was
  verified against `ConfigLoader::getGlobalContentTypeConfig()` and
  independently against ds-9.5-4's lived capture evidence before writing
  any prose — not assumed. Both sources agree; no discrepancy to resolve.
- **`fixture-isolation-for-round-trip-tests`** (weight 5, prescribed,
  browser-path clause): the temporary `global.yaml` was a brand-new file
  (never previously existed, so removed rather than `git checkout`-ed);
  the seeded `sek_global_sections` row and the seeded page were both
  reverted via direct deletion (DB delete / `wp post delete --force`), not
  left in place. `git status --porcelain -- site/ docker/` confirmed empty
  at task end.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`**
  (weight 4, prescribed): all capture work ran via `agent-browser` on the
  main conversation thread; no Playwright spec was authored or considered.
- **`spec-assumption-verification`** (prescribed): did not assume the
  docs' existing `promo-band.yaml`-shaped example was the only way
  `global-section` gets used in practice — read the React source first,
  found the Add Section "Global Sections" tab is the actually-implemented
  picker flow, and captured that (Deviation 1) rather than either
  fabricating a custom-field capture that doesn't reflect a real editable
  path, or silently deviating without noting why.
- **`test-failures-never-out-of-scope`** (always-on): ran the full
  `docs-build` gate and confirmed a clean exit 0 (33 pages, 25 images
  optimized) before handing forward.
- **`capture-evidence-verified-not-re-run-for-asset-gates`**: recorded the
  verbatim `agent-browser` commands, absolute output paths, and revert
  commands above so the evaluator can verify the evidence directly rather
  than needing to re-run the capture.

## Process reflection

See `handoffs/process-reflection-generator.md`.
