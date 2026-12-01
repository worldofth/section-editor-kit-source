# Generator Result — ds-4-2: First capture pass against both showcase stacks

## What was implemented

The first full screenshot capture pass for the SEK docs site, run live via `agent-browser`
in the main conversation thread (per the task's main-thread execution model — a dispatched
subagent auto-denies agent-browser). Brought up each docker showcase stack one at a time,
seeded the "Fieldwork" demo via the admin Import-Demo button, and captured the ds-4-1
manifest entries under their recorded recipe (determinism-first, absolute output paths).

- **Manifest entries:** 23
- **Captured:** 21 present, non-zero PNGs (70KB–1.1MB) under
  `docs-site/src/assets/screenshots/`
- **Deferred (logged):** 2 — `editor-inactive-fields-panel`, `premium-global-sections-list`
- **Stacks exercised end-to-end:** free (`starterkit-classic`) and premium (`starterkit`,
  Sage/Blade) — the phase-4 learning goal ("the first capture pass exercises the entire
  docker + agent-browser recipe end to end against both stacks") is met.

The verbatim road-test (bring-up, seed, per-capture determinism/viewport/nav/absolute
path/manifest path, and every deviation) is in `handoffs/validation-evidence.md`.

## Files changed

- 21 new PNGs in `docs-site/src/assets/screenshots/` (one per captured manifest entry;
  filenames match each manifest record's `path`).
- `handoffs/validation-evidence.md` — the road-test evidence log.
- `handoffs/process-reflection-generator.md` — tool-call friction reflection.

No committed showcase-theme fixture, docs page, sidebar, skin, generator/integration, or
Playwright spec was touched. No git staging/commit performed. No task-status or progress
writes (documentation step owns those).

## Deviations

1. **Premium theme build command non-functional (and unnecessary).** `pre_approved: true,
   budget_counted: false.` `make npm SITE=premium run build` fails (`npm: command not
   found` — no node in `sek_premium_php_cli`) and its `THEME_DIR` targets `sage`, not the
   active `starterkit` theme. The active theme already ships a committed vite build
   (`starterkit/public/build/manifest.json`, Sep 10) and the front end renders correctly
   (verified via `frontend-render-premium-cta`). No build run; no files touched. Node is on
   the host (v24.9.0) if ever needed. Recommend a Makefile fix (point `npm`/build at the
   active theme, or run node on host) as separate follow-up.

2. **Manifest-recipe reconciliation — config-editor field-tabs URL.** `pre_approved: true,
   budget_counted: false.` The manifest URL for `config-editor-field-tabs-content-options`
   (`admin.php?page=sek-config&section=hero`) is inert (renders the section LIST). The real
   field-editor URL (read from the row Edit link) is
   `admin.php?page=sek-config-edit&type=section&path=hero.yaml`. Captured the correct shot
   (expanded the Icon field to reveal the Content/Options tabs the description names).
   Live UI is authoritative over the stale recipe. ds-4-1 should update this record's
   `source.url`.

3. **Manifest-recipe reconciliation — focused viewport vs `selector: full`.**
   `pre_approved: true, budget_counted: false.` Several editor DETAIL shots (undo-redo,
   nesting-{tabs,repeater,children}, field-ux-*, drag, remove-confirm) were captured as
   focused viewport frames scrolled to the relevant field, not `--full` full-page shots —
   a focused frame is a far more useful docs figure. `agent-browser screenshot` also cannot
   scope to a CSS selector, so the manifest's element selectors
   (`#sek-section-usage-list`, `#sek-mass-migration-admin`) were captured as full-page shots
   that include the element. Recommend ds-4-1 relax those `selector` values.

4. **DATA GAP — premium usage index records nothing (affects 2 shots).**
   `pre_approved: false, budget_counted: true.` `premium-section-usage-list` and
   `premium-mass-migration-admin` surfaces are captured correctly but carry an empty data
   region: `POST /wp-json/sek/v1/usage/rebuild` returns 200
   `{"processed":6,"total":6,"complete":true}` yet
   `GET /wp-json/sek/v1/usage/sections-ranked` returns `{"sections":[]}`. The usage scanner
   records zero rows for the seeded showcase page's `_sek_data`, so the ranked table and the
   Mass Migration section-handle dropdown stay empty. Surfaces are usable first-pass images;
   the populated-data states are DEFERRED (see below). This is a real finding worth a
   follow-up (usage-detection format vs showcase data).

5. **Deferred — editor-inactive-fields-panel.** `pre_approved: true (deferral sanctioned by
   the task's Deferred-shots clause), budget_counted: false.` The seeded demo has no
   orphaned/lost values in the page editor, so the Inactive Fields panel never appears.
   Manufacturing them needs a committed section-config fixture edit (disallowed) or
   defeating the controlled source-view JSON validation (attempted; React reverted the
   injected key). A later pass needs the importer to seed a section with a deliberately
   orphaned value.

6. **Deferred — premium-global-sections-list.** `pre_approved: true (deferral sanctioned),
   budget_counted: false.` The Global Sections admin page is not available in the current
   seeded premium showcase: it does not appear in the Config Editor submenu and its URL
   returns "not allowed." The error-page PNG was deleted (not left masquerading as the
   shot). A later pass needs a premium showcase seeded so the Global Sections list page is
   reachable and populated.

7. **Live client-side edits, all reverted/discarded.** `pre_approved: true,
   budget_counted: false.` To produce live-preview, post-object-picker, drag, and
   remove-confirm shots, I made client-side editor interactions (headline edit, post
   re-selection, synthetic drag, remove→cancel). Each was undone or discarded on reload;
   **nothing was saved** (never clicked Update), so the DB / `_sek_data` is unchanged. No
   committed fixture touched (lesson `fixture-isolation-for-round-trip-tests`, browser
   clause, honoured).

## Lessons applied

- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4):** the
  entire pass was driven with `agent-browser` against the two live stacks; NO Playwright
  spec was authored. Concrete evidence: 21 PNGs produced via `agent-browser screenshot`,
  determinism set with `agent-browser set media reduced-motion` first, interaction via
  `snapshot -i`/`@ref` and `eval`.
- **`fixture-isolation-for-round-trip-tests` (browser clause):** no committed showcase-theme
  `.yaml`/`.php`/`.blade.php` fixture edited to stage any shot; all state changes were
  client-side editor interactions, reverted or discarded unsaved.
- **`test-failures-never-out-of-scope`:** the two premium data gaps (usage index empty;
  Global Sections page not reachable in this seeded showcase) and the broken `make npm`
  build were not swept under the rug — each is logged as a deviation/finding rather than
  passed through silently.

## For the evaluator

Verify by reconciling the 23 manifest entries against the on-disk PNGs in
`docs-site/src/assets/screenshots/`: 21 present + non-zero, 2 explicitly deferred-and-logged
here and in `validation-evidence.md`. The evidence log records the determinism set, viewport,
navigation, absolute output path, and manifest path per capture. `git status` should show 21
new PNGs + the two handoff docs, and NO fixture/page/sidebar/skin/Playwright changes.
