# Validation Evidence — ds-4-2 First Capture Pass

Road-test log of the first full screenshot capture pass against the two live showcase
stacks. Recorded verbatim as captures were taken. Determinism (`set media
reduced-motion`) and viewport (`1920 1080`) were set once at session start and persist
across the session; re-confirmed after each `agent-browser close`/restart.

Working directory: `/data/projects/wp-component-editor/`.
Screenshot output dir (absolute): `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/`

Global session prelude (run once):
```
agent-browser close
agent-browser set media reduced-motion      # ✓ Done
agent-browser set viewport 1920 1080        # ✓ Done
```

Environment note (applies to ALL wp-admin captures, both stacks): the WordPress admin
renders 2–3 PHP 8 `Deprecated:` notices in a banner at the very top of every admin page
(`strpos()`/`str_replace()`/`strip_tags()` passing null in wp-includes/functions.php and
wp-admin/admin-header.php). This is `WP_DEBUG_DISPLAY` being on in the dev Bedrock env,
not an SEK bug. The notices are cosmetic and sit above the captured UI. Logged as a
deviation for a later polish pass (set `WP_DEBUG_DISPLAY=false` before a production-quality
re-capture). First-pass shots are usable; the deprecation banner is the only blemish.

---

## Stack 1 — FREE showcase (starterkit-classic, plain PHP, no build)

URL base: `https://free.sek.dev.tom-hopkins.com`

### Bring-up
```
make up SITE=free            # sek_free_{mysql,nginx,php_cli,php_fpm} Started
make ps SITE=free            # all 4 containers Up
make isAccessible SITE=free  # OK: returned HTTP 200
make permalinks SITE=free    # permalink_structure /%postname%/ set + rewrite rules flushed
```

### Demo seed
Logged into `wp-admin` (admin/admin) → **Config Editor → Sections** (`admin.php?page=sek-config`).
Demo Content panel showed "Re-import demo content" + "Remove demo content" (already imported).
Clicked **Re-import demo content** (idempotent) → panel then showed "View the Fieldwork page".
Confirmed via `wp post list`: page **id 4** "Fieldwork" (slug `starterkit-showcase`) exists.

### Captures (viewport 1920x1080, reducedMotion set, selector full unless noted)

1. **config-editor-section-list**
   - nav: `admin.php?page=sek-config`
   - `agent-browser screenshot --full /…/screenshots/config-editor-section-list.png`
   - → 155k PNG. Verified: Sections list with all 12 section types (job-listing … team) + Demo panel.

2. **config-editor-field-tabs-content-options**
   - MANIFEST-RECIPE DISCREPANCY (reconciled): manifest URL `admin.php?page=sek-config&section=hero`
     just re-renders the section LIST (the `section=` param is inert). The real field-editor URL,
     read from the row's Edit link href, is
     `admin.php?page=sek-config-edit&type=section&path=hero.yaml`.
   - nav: `admin.php?page=sek-config-edit&type=section&path=hero.yaml`
   - Then expanded the first field ("Icon") via its header button to reveal the **Content / Options**
     tabs the manifest description names (they are per-field, revealed on expand).
   - `agent-browser screenshot --full /…/screenshots/config-editor-field-tabs-content-options.png`
   - → PNG. Verified: "Edit Section" screen, Source View toggle, undo/redo/history, field list,
     expanded Icon field showing Content/Options tabs + Label/Handle/Description/SVG Path/Icons repeater,
     Migrations + Inactive Fields.
   - ACTION FOR ds-4-1: update this record's `source.url` to the `sek-config-edit` form.

3. **editor-empty-state**
   - nav: `post-new.php?post_type=page`
   - `agent-browser screenshot --full /…/screenshots/editor-empty-state.png`
   - → PNG. Verified: "Add Page", SEK editor panel "No sections added yet. Add one below to get
     started." + "Add a section" button + live-preview pane. True empty state.

4. **frontend-render-free-hero**
   - nav: `/starterkit-showcase/` (front end, no admin chrome)
   - `agent-browser screenshot --full /…/screenshots/frontend-render-free-hero.png`
   - → PNG. Verified: full live Fieldwork render (hero "We build WordPress sites that outlast their
     launch." + all downstream sections). Clean, no deprecation banner (front end).

Stack 1: 4/4 captured, 0 deferred. One manifest-recipe URL reconciled (shot #2).

---

## Stack 2 — PREMIUM showcase (starterkit, Sage/Blade, built)

URL base: `https://sek.dev.tom-hopkins.com`. Showcase editor page = post id 4.

### Bring-up
```
agent-browser close                # close free session first (one stack at a time)
make up SITE=premium               # sek_premium_{mysql,nginx,php_cli,php_fpm} Started
make ps SITE=premium               # all 4 Up
make isAccessible SITE=premium     # OK: HTTP 200
make composer-theme SITE=premium install   # "Nothing to install" — deps already present
make permalinks SITE=premium       # permalink_structure set + flushed
```

DEVIATION (theme build): `make npm SITE=premium run build` FAILED — `npm: command not
found` in `sek_premium_php_cli` (no node in the container), AND the Makefile's `npm`
target targets `THEME_DIR=web/app/themes/sage` while the ACTIVE premium theme is
`starterkit` (verified via `wp theme list`: `starterkit` active v0.1.0). The prescribed
build command is therefore non-functional here. It was also unnecessary: the active
`starterkit` theme already carries a committed vite build
(`web/app/themes/starterkit/public/build/manifest.json` + assets, dated Sep 10), and the
front end renders correctly (verified by capturing `frontend-render-premium-cta`). Node
IS available on the host (v24.9.0) if a rebuild is ever needed. No build was run; no
theme files were touched.

### Demo seed
Logged into wp-admin (admin/admin) → Config Editor → Sections (`admin.php?page=sek-config`).
Demo panel showed already-imported; clicked **Re-import demo content** (idempotent).
`wp post list` confirms page id 4 "Fieldwork" (slug `starterkit-showcase`).

### Captures (viewport 1920x1080, reducedMotion set)

Editor states / nesting / field-UX were captured against the post=4 editor. Several
editor **detail** shots (undo-redo toolbar, nesting, field-UX, drag, remove-confirm) were
taken as focused VIEWPORT captures scrolled to the relevant field rather than `--full`
full-page captures — a focused frame is far more useful for a docs figure than a
2000px-tall full-page shot where the feature is a small region. Recorded here as a
recipe-reconciliation note for ds-4-1: those manifest entries record `selector: full`
but a focused viewport (or a future element-crop) reads better. `agent-browser
screenshot` cannot scope to a CSS selector (it is full-page or viewport only), so the
manifest's element selectors (`#sek-section-usage-list`, `#sek-mass-migration-admin`)
were captured as full-page shots that include the element.

5. **frontend-render-premium-cta** — nav `/starterkit-showcase/` → full live premium
   render (hero → … → "Start a project with us." CTA). 1.1MB. Confirms the Sage/Blade
   build renders.
6. **editor-section-list-populated** — post=4, collapsed section list (12 sections) with
   the 40/60 split-pane live preview on the right. (grid confirmed
   `grid-cols-[minmax(0,_2fr)_minmax(0,_3fr)]` via eval = the 40/60 split.)
7. **editor-section-expanded-fields** — Hero expanded, full field form + preview.
8. **editor-live-preview-split-pane** — Hero expanded; made a LIVE headline edit
   ("… launch — live") to show the preview updating, captured, then **Undo**'d the edit
   (verified via state JSON that headline reverted to original). No save/Update — DB
   untouched.
9. **editor-undo-redo-toolbar** — top viewport with Undo ENABLED (from the live edit
   above) + Redo/History/Source-view toggle, preview reflecting the edit.
10. **editor-source-json-view** — clicked Source View; left pane shows the section-data
    JSON (`page_tabs`→`content_tab`→`content`→hero…), preview on right. Switched back to
    Visual after.
11. **editor-add-section-picker** — clicked "Add a section"; modal with Sections / Global
    Sections / Clipboard tabs, search, grid/list toggle, section-type card grid. Closed
    after.
12. **editor-nesting-tabs** — FAQ expanded → "Detail Tabs" field (Process / Tech /
    Handover tab strip + active tab Heading/Body).
13. **editor-nesting-repeater** — Pricing expanded → "plans" repeater (plan entry fields
    + "Add Entry" add-row control).
14. **editor-nesting-children** — Team expanded → "Members" children field: three nested
    "Team Member" sub-sections (drag/duplicate/copy/remove each) + "Add Team Member".
15. **field-ux-post-object** — Related Articles expanded → cleared Entry 1 to reveal the
    "Search posts…" picker, typed "config" → dropdown listbox with 2 post results. Then
    RE-SELECTED the original ("Why we split concerns by section") to restore state.
16. **field-ux-wysiwyg** — Hero "Intro" field, Visual tab active, formatting toolbar
    (B/I/lists/link), rich-text content.
17. **field-ux-select** — Hero "Link type" custom select opened → options URL✓/Page/Anchor.
    Closed (selection unchanged) after.
18. **editor-drag-handle-reorder** — dnd-kit sortable. `agent-browser drag` is atomic and
    can't hold a mid-drag frame; dispatched synthetic PointerEvents (pointerdown on the
    grab handle at (218,544) + a series of pointermove) to activate the drag, captured the
    mid-drag state (Hero lifted between Showreel/Team, dashed drop-target placeholder
    visible), then pointerup. Verified section order returned to original (drag did not
    commit); reloaded editor afterward to confirm nothing persisted.
19. **editor-duplicate-remove-confirm** — clicked a section's Remove (trash) → the row
    shows an INLINE confirm (✓ "Confirm remove" / ✗ "Cancel remove"), not a modal. Captured
    the Team row confirm, then clicked Cancel and reloaded the editor (order restored).

### Premium admin surfaces

20. **premium-section-usage-list** — `admin.php?page=sek-pro-section-usage`
    (`#sek-section-usage-list` present). Captured the surface (Rebuild control + list).
    PARTIAL / DATA GAP: the ranked table is EMPTY. Diagnosis: the Rebuild REST call
    `POST /wp-json/sek/v1/usage/rebuild` returns 200 `{"processed":6,"total":6,
    "complete":true}` (verified with the page's own localized nonce
    `wcpSectionUsageList.nonce`), but the list feed `GET /wp-json/sek/v1/usage/
    sections-ranked` returns `{"sections":[]}` — the scanner processes 6 posts and records
    ZERO section-usage rows for the seeded showcase content. The captured PNG shows the
    surface in its empty/rebuild state; the **populated ranked table is DEFERRED** pending
    investigation of why the usage scanner records nothing for the showcase page's
    `_sek_data` (likely a usage-detection format mismatch), or seed data the scanner
    recognises.
21. **premium-mass-migration-admin** — `admin.php?page=sek-mass-migration`
    (`#sek-mass-migration-admin` present). Captured the migration preview/apply island:
    "Rebuild Index" button, Section / Post Type tabs, Section-handle picker. The
    section-handle dropdown reads "No section handles available: rebuild the usage index
    first." — empty for the same root cause as #20 (usage index records nothing). Surface
    fully depicted; the populated-dropdown state shares #20's deferral.

### Deferred shots (logged, not silently omitted)

- **editor-inactive-fields-panel** — the seeded demo has NO orphaned/lost values in the
  page editor (every stored value matches its current section config), so the Inactive
  Fields panel never appears. Manufacturing orphaned values would require editing a
  committed section-config fixture (disallowed by fixture isolation) or defeating the
  controlled source-view editor's JSON validation (attempted client-side injection via the
  source textarea; React's controlled component reverted the unknown key). A later pass
  needs the DemoImporter to seed one section with a deliberately orphaned value, or a dev
  affordance to inject a lost value, then capture the panel.
- **premium-global-sections-list** — the Global Sections admin page is not available in the
  current seeded premium showcase: it does not appear in the Config Editor submenu and
  `admin.php?page=sek-global-sections` returns "Sorry, you are not allowed to access this
  page." No shot could be taken. The error-page PNG was deleted rather than left
  masquerading as the shot. A later pass needs a premium showcase seeded so the Global
  Sections list page is reachable and populated — a demo-content change out of scope for
  this capture pass.

### Summary
- Manifest entries: 23. Captured: 21 present, non-zero PNGs (smallest 70KB). Deferred: 2
  (editor-inactive-fields-panel, premium-global-sections-list).
- 2 of the 21 (premium-section-usage-list, premium-mass-migration-admin) depict their
  surface correctly but carry an empty data region due to the usage-index-records-nothing
  gap (#20 diagnosis).
- Manifest-recipe reconciliations for ds-4-1: (a) config-editor field-tabs URL →
  `sek-config-edit&type=section&path=<handle>.yaml`; (b) several editor detail shots read
  better as focused viewport captures than `selector: full`.
- No committed showcase-theme fixture edited; no page/sidebar/skin change; no Playwright
  spec authored. All live edits (headline, post-object, drag) were client-side and either
  undone or discarded on reload; nothing was saved to the DB.

