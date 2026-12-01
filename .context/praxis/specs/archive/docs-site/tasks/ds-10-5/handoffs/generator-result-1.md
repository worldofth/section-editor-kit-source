## What was implemented

A recapture pass over `docs-site/src/assets/screenshots/manifest.yaml`: tighter
crops on the shots a human review flagged as too broad, an artifact-fix on
`editor-inactive-fields-panel`'s stale `selector` metadata, a brand-new shot of
the add-section modal's clipboard/paste affordance embedded into
`editing/history-and-clipboard.mdx`, and a full two-way manifest reconcile.

**Load-bearing technical finding, first:** `agent-browser screenshot` has no
CSS-selector-scoped capture mode — confirmed via `agent-browser screenshot
--help`, which lists only `--full`/`-f` (full-page) and a plain viewport
capture. The manifest's own prior comments on `premium-section-usage-list` /
`premium-mass-migration-admin` already flagged this. So "recrop to
`#selector`" in this task cannot mean a native scoped screenshot; it means:
take a viewport (non-`--full`) screenshot, then pixel-crop the PNG to that
selector's live `getBoundingClientRect()` (fetched via `agent-browser get box
<selector>`) using a small PIL helper
(`/tmp/claude-1000/-data-projects-wp-component-editor/f5d66297-3fd1-43d0-9728-7f7e8983fb4c/scratchpad/crop.py`).
This is a real, reproducible crop to the named selector's rendered bounds —
not a native browser feature, and not a fabricated substitute. I applied this
uniformly across every recrop in this task, including the two MANDATORY ones.

## The enumerate-then-reconcile disposition table

Enumerated inventory-independently via
`rg -n 'selector: full' docs-site/src/assets/screenshots/manifest.yaml`
(25 hits, one per then-existing record — the manifest had no non-`full`
selector value before this task). Every one of those 25 records, plus the
new 26th record added by this task, gets a row below.

| id | current selector (before) | disposition | reason |
|---|---|---|---|
| `premium-section-usage-list` | `full` | **recrop** (MANDATORY) | Cropped to `#sek-section-usage-list`'s live bounding box — removes the large empty space the full-page capture left below the 3-row table. |
| `premium-mass-migration-admin` | `full` | **recrop** (MANDATORY) | Cropped to `#sek-mass-migration-admin`'s live bounding box; also captured with the Section-handle dropdown open (populated) instead of the empty placeholder state. |
| `editor-inactive-fields-panel` | `full` | **artifact-fix** | PNG was already an artifact-free focused-viewport shot (1920×1080, no doubled toolbar — confirmed by direct pixel/dimension inspection); only the `selector:` field was stale. No re-capture needed, metadata-only fix. |
| `editor-section-list-populated` | `full` | **recrop** | Cropped to the editor form pane (`.sek-editor--preview-active > div:first-child`) — excludes WP admin chrome + the unrelated live-preview pane that dwarfed the section list. |
| `editor-section-expanded-fields` | `full` | **recrop** | Same form-pane crop. Original was a 2844px full-page stitch for a shot whose point is "several fields visible" — now a single-viewport crop of Hero's opening fields. |
| `editor-drag-handle-reorder` | `full` | **recrop** | Same form-pane crop, captured mid-drag (mouse down + move on the dnd-kit `.cursor-grab` handle, screenshotted, then cancelled — no reorder persisted). |
| `editor-duplicate-remove-confirm` | `full` | **recrop** | Same form-pane crop. Also corrected the description: the live interaction is an inline check/cancel swap on the row itself, not a separate modal dialog as the old description implied — see Deviations. |
| `editor-add-section-picker` | `full` | **recrop** | Cropped to the modal dialog element (`[role=dialog][data-state=open]`) with a small backdrop margin retained so it still reads as an overlay. |
| `editor-nesting-children` | `full` | **recrop** | Form-pane crop, scrolled/trimmed to the Team section's expanded "Members" (`children`) field — 3 nested Team Member sub-instances + Add Team Member. |
| `editor-nesting-tabs` | `full` | **recrop** | Form-pane crop, scrolled/trimmed to the FAQ section's expanded "Detail Tabs" (`tabs`) field — Process/Tech/Handover strip + active tab's fields. |
| `editor-nesting-repeater` | `full` | **recrop** | Form-pane crop, scrolled/trimmed to the tail of Feature Highlights' "Features" (`repeater`) field — 2 rows with remove controls + Add Entry. |
| `field-ux-post-object` | `full` | **recrop** | Form-pane crop, framing Related Articles Entry 1's Post field mid-search (typed "config", autocomplete open) instead of the whole page. |
| `field-ux-wysiwyg` | `full` | **recrop** | Form-pane crop, framing Hero's Intro wysiwyg field + its Visual/Code toolbar. |
| `field-ux-select` | `full` | **recrop** | Manual sub-crop of the form pane to just Primary CTA / Link-type, so the small open dropdown fills the frame instead of a sliver of a much larger shot. |
| `editor-source-json-view` | `full` | **recrop** | Cropped to the Source JSON textarea (`[aria-label="Source JSON"]`) + its toolbar row — JSON text renders larger and more legibly. |
| `editor-undo-redo-toolbar` | `full` | **recrop** | The most extreme case — 3 icon buttons (~104×32px) inside a 1920×1080 full frame. Cropped to the union bounding box of `button[aria-label="Undo"\|"Redo"\|"History"]` with generous padding. |
| `editor-live-preview-split-pane` | `full` | **recrop** | Cropped to the split-pane grid element (`.sek-editor--preview-active`) — excludes the WP admin sidebar/topbar and WP's own Publish/Page-Attributes sidebar, neither of which is part of the 40/60 split. |
| `config-editor-section-list` | `full` | **recrop** | Manual crop trimming the large empty space below the table (page content ends well above the viewport bottom). |
| `config-editor-field-tabs-content-options` | `full` | **recrop** | Manual crop to the expanded Icon field's card (Content/Options tabs + fields) — original was a 4361px full-page stitch of the whole scrollable form for a shot whose point is one field's tab strip. |
| `editor-empty-state` | `full` | **keep-full** | Already compact (1920×1496, near-viewport); no live-preview pane exists in this empty state (fresh `post-new.php`, no sections), so there's no "dwarfed by an unrelated pane" problem to fix. |
| `premium-global-sections-list` | `full` | **keep-full** | Same "table + dead space below" shape as the two mandatory recrops, and I considered recropping it — but the global-sections gate is currently closed on this docker instance (removed after ds-10-3's capture session), so reopening it to reach a populated list requires a throwaway theme `global.yaml` file edit plus a DB row seed. That's disproportionate scope for a shot the human review did not name and that isn't in the fixed candidate set; left as-is. |
| `premium-global-section-edit-nested` | `full` | **keep-full** | Already narrow (1280×953) and well-framed from ds-10-3's capture; not a broad wp-admin-frame problem. |
| `editor-global-section-field` | `full` | **keep-full** | Already narrow (1280×1137) and well-framed from ds-10-3's capture. |
| `frontend-render-free-hero` | `full` | **keep-full** | Front-end render shot; RECIPE.md's own "Known gaps" section documents why there is no stable in-page selector to scope this to (the render pipeline's `data-section-id` anchor is only populated inside the preview iframe path, confirmed against `SectionRenderServiceTest`). Full-page is genuinely the point here. |
| `frontend-render-premium-cta` | `full` | **keep-full** | Same rationale as `frontend-render-free-hero`. |
| `editor-add-section-clipboard` | *(new)* | **new** | Added per this task's mandate — see below. |

## The new clipboard shot

`editing/history-and-clipboard.mdx` had no shot of the add-section modal's
clipboard/paste affordance (only `editor-undo-redo-toolbar` and
`editor-source-json-view` were embedded there). Added:

- **Manifest record** `editor-add-section-clipboard` (new `id`, not a reuse of
  `editor-add-section-picker`, whose `consumedBy` stays
  `[editing/composing-pages, getting-started/your-first-section]`) with
  `consumedBy: [editing/history-and-clipboard]`.
- **Capture**: copied "Hero" and "Feature Highlights" to the per-user
  clipboard (each section card's "Copy to clipboard" action), opened
  "Add a section", switched to the **Clipboard** tab, and captured — showing
  both entries with their value previews and Paste / Remove actions.
- **Embed**: `docs-site/src/content/docs/editing/history-and-clipboard.mdx`,
  inserted between the "To paste, open **Add a section**..." paragraph and
  the clipboard-cap paragraph, with alt text explaining what it shows.

## Per-shot capture evidence

**Determinism, every shot**: `agent-browser set media reduced-motion` was run
once at session start (before the first navigate) and the session was never
recreated mid-capture except for the one planned free/premium stack switch
(a fresh `set media reduced-motion` was re-run immediately after that
`close` + re-login, per the recipe's "run before navigating to any capture
URL" rule).

**Absolute output paths**: every `screenshot` call wrote to an absolute
scratchpad path first
(`/tmp/claude-1000/-data-projects-wp-component-editor/f5d66297-3fd1-43d0-9728-7f7e8983fb4c/scratchpad/raw-*.png`),
then the PIL crop wrote to an absolute scratchpad path
(`crop-*.png`), then a plain `cp` moved the final crop to its absolute
manifest destination under
`/data/projects/wp-component-editor/docs-site/src/assets/screenshots/`.

**Premium showcase session** (`https://sek.dev.tom-hopkins.com`):

```
agent-browser close
agent-browser set media reduced-motion
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-login.php"
agent-browser snapshot -i
agent-browser fill e2 "admin"
agent-browser fill e3 "admin"
agent-browser click e6
agent-browser navigate "https://sek.dev.tom-hopkins.com/wp/wp-admin/post.php?post=4&action=edit"
agent-browser click <Collapse Main menu ref>
agent-browser set viewport 1920 1080
```

Then, per shot, the shape was: `snapshot -s '.sek-editor--preview-active >
div:first-child' -i` to get refs → click/fill to reach the target state →
`agent-browser screenshot <abs raw path>` (no `--full`) → `agent-browser get
box <selector>` → `python3 crop.py <raw> <crop> '<box-json>' <pad>` →
inspect via Read → `cp` to the manifest path. Representative commands for the
form-pane family (12 of the 16 fixed-candidate recrops share this shape):

```
agent-browser screenshot /tmp/.../scratchpad/raw-section-list-populated.png
agent-browser get box ".sek-editor--preview-active > div:first-child"
python3 /tmp/.../scratchpad/crop.py raw-section-list-populated.png crop-section-list-populated.png '{"x":71,"y":316.5,"width":600,"height":1142}' 16
```

Non-form-pane crops used their own selector at the `get box` step:
`[role=dialog][data-state=open]` (add-section-picker, add-section-clipboard),
`.sek-editor--preview-active` (live-preview-split-pane), `[aria-label='Source
JSON']` (source-json-view), and the Undo/Redo/History union box (computed
inline via `agent-browser eval` reading each button's
`getBoundingClientRect()` and taking the min/max — no single CSS selector
matches all three).

**Drag-handle-reorder mechanics**: `agent-browser eval` located every
`.cursor-grab` handle's `{x,y}` and its owning section's heading text, then:

```
agent-browser mouse move 94 619
agent-browser mouse down
agent-browser mouse move 94 660
agent-browser mouse move 94 750
agent-browser mouse move 94 850
agent-browser screenshot /tmp/.../scratchpad/raw-drag-check.png
agent-browser press Escape
agent-browser mouse up
```

Verified via a follow-up `snapshot -c` that section order was back to
Hero/Feature Highlights/Showreel/... (unchanged) after the cancel.

**Mandatory recrops — usage-index seeding.** Both `premium-section-usage-list`
and `premium-mass-migration-admin` need populated `wp_sek_section_usage` rows
to show anything but an empty state. Clicking "Rebuild section usage" on this
docker instance returned `{"processed":6,"total":6,"complete":true}` (200 OK)
but inserted **zero** rows — see Coordination notes below for the root cause
I found (out of scope to fix). Rather than ship an empty-state screenshot
that regresses on what the committed asset already showed, I seeded three
throwaway rows via `wp eval` matching the exact original screenshot's data
(`hero:2, cta:1, team:1`), captured both shots, then deleted all seeded rows:

```
docker exec sek_premium_php_cli wp eval '
global $wpdb;
$t = $wpdb->prefix . "sek_section_usage";
$now = gmdate("Y-m-d H:i:s");
$rows = [
  ["post_id"=>4, "section_identifier"=>"hero", "is_global"=>0, "path"=>wp_json_encode(["page_tabs","content_tab","content",0])],
  ["post_id"=>1, "section_identifier"=>"hero", "is_global"=>0, "path"=>wp_json_encode(["content",0])],
  ["post_id"=>4, "section_identifier"=>"cta", "is_global"=>0, "path"=>wp_json_encode(["page_tabs","content_tab","content",11,"values","embeddedCta",0])],
  ["post_id"=>4, "section_identifier"=>"team", "is_global"=>0, "path"=>wp_json_encode(["page_tabs","content_tab","content",4])],
];
foreach ($rows as $r) { $r["updated_at"] = $now; $wpdb->insert($t, $r, ["%d","%s","%d","%s","%s"]); }
'
# ... captured both shots (agent-browser navigate + screenshot + get box + crop) ...
docker exec sek_premium_php_cli wp eval 'global $wpdb; $t=$wpdb->prefix."sek_section_usage"; $wpdb->query("DELETE FROM $t");'
```

Post-cleanup verification: `SELECT COUNT(*) FROM wp_sek_section_usage` → `0`
(matches the pre-seed baseline, which was also `0` — "No section usage
indexed yet" was the live state at session start, confirmed before any
seeding).

**`field-ux-post-object` value-restore correction.** Clearing Related
Articles Entry 1's Post field to reproduce the search-dropdown state and then
restoring it, I first restored the wrong value ("Config that lives in git" —
copying Entry 2's value instead of Entry 1's original). Caught by
cross-checking the demo-content fixture
(`site/web/app/plugins/section-editor-kit/demo-content/fixtures/starterkit-showcase.json`),
which shows `articles: [{"post":"@@post:article-1"}, {"post":"@@post:article-2"}, ...]`
mapping to `DemoImporter.php`'s `article-1 = "Why we split concerns by
section"`. Re-cleared and re-selected the correct title; verified via `wp
eval` reading `_sek_data` directly that Entry 1 now holds `"Why we split
concerns by section"` (the correct, original value) before moving on.

**Free showcase session** (`https://free.sek.dev.tom-hopkins.com`), used for
`config-editor-section-list` and `config-editor-field-tabs-content-options`:

```
agent-browser close
agent-browser set media reduced-motion
agent-browser navigate "https://free.sek.dev.tom-hopkins.com/wp/wp-login.php"
agent-browser fill e2 "admin"
agent-browser fill e3 "admin"
agent-browser click e6
agent-browser set viewport 1920 1080
agent-browser navigate "https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config"
agent-browser click <Collapse Main menu ref>
agent-browser screenshot /tmp/.../scratchpad/raw-config-section-list.png
```

and for the field-tabs shot: navigated to
`admin.php?page=sek-config-edit&type=section&path=hero.yaml`, expanded the
"Icon" field, scrolled its Content/Options tab strip into view, screenshotted,
then a manual pixel crop (no single CSS selector covers "one expanded field
card" cleanly, so `selector: viewport` in the manifest, per the header
comment's new convention).

An unrelated PHP `Deprecated: strpos(): Passing null...` notice banner
appeared at the top of both free-showcase admin pages (not present in the
originally committed screenshots). Both crops start below it, so it does not
appear in the final images; not investigated further as it's outside this
task's plugin/source-edit boundary — flagged in Coordination notes.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml`
  — updated `selector` (and, where framing changed, `description`) on the 2
  mandatory recrops, the 1 artifact-fix, and the 15 other fixed-candidate
  recrops; added the new `editor-add-section-clipboard` record; extended the
  header comment block with the ds-10-5 capture-method note (agent-browser has
  no native selector-scoped screenshot; `viewport` is a new selector literal
  for manual-crop shots) and record count (25 → 26).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/history-and-clipboard.mdx`
  — embedded `editor-add-section-clipboard.png` with explanatory alt text
  between the "To paste..." paragraph and the 50-entry-cap paragraph.
- 18 PNGs re-captured/recropped in place at their existing manifest paths
  under `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/`:
  `editor-section-list-populated.png`, `editor-section-expanded-fields.png`,
  `editor-drag-handle-reorder.png`, `editor-duplicate-remove-confirm.png`,
  `editor-add-section-picker.png`, `editor-nesting-children.png`,
  `editor-nesting-tabs.png`, `editor-nesting-repeater.png`,
  `field-ux-post-object.png`, `field-ux-wysiwyg.png`, `field-ux-select.png`,
  `editor-source-json-view.png`, `editor-undo-redo-toolbar.png`,
  `editor-live-preview-split-pane.png`, `config-editor-section-list.png`,
  `config-editor-field-tabs-content-options.png`,
  `premium-section-usage-list.png`, `premium-mass-migration-admin.png`.
- 1 new PNG:
  `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/editor-add-section-clipboard.png`
  (46,851 bytes).
- `editor-inactive-fields-panel.png` — **not** modified (metadata-only fix;
  confirmed unchanged in `git status`).

## Two-way manifest reconcile

Ran a script (not committed; ad hoc verification) that: (1) confirms every
record's `path` resolves to a present, non-empty file; (2) scans every `.mdx`
under `docs-site/src/content/docs/` for `assets/screenshots/<id>.png`
references; (3) cross-checks each record's `consumedBy` list against the
actual embeds found, flagging under-wiring (listed but not embedded, for
pages that exist), over-wiring (embedded but not listed), and orphans (no
`consumedBy` and no embed anywhere); (4) flags any embedded id with no
manifest record at all.

Result: **CLEAN** — 26 total records, all with present non-empty PNGs, zero
under/over-wiring, zero orphans, zero dangling embeds, zero `selector: full`
remaining on anything I recropped (the 6 `keep-full` records still correctly
read `full`, matching their disposition).

## Fixture isolation

- `wp_sek_section_usage` seeded (4 rows) → captured 2 shots → deleted (query
  returned `0` rows afterward, matching the pre-seed baseline).
- Related Articles Entry 1's post-object value was cleared to reproduce the
  search-dropdown state, then restored (with a caught-and-corrected mistake —
  see capture evidence above); verified via direct `_sek_data` read.
- Copied 2 sections (Hero, Feature Highlights) to the per-user clipboard to
  populate the Clipboard tab for the new shot, then removed both entries
  (`Remove Feature Highlights/Hero from clipboard`) after capture; verified
  via a follow-up snapshot showing only the "Close" button left in the tab.
- The drag-handle-reorder capture was cancelled (Escape + mouse up), never
  completed/saved; verified section order unchanged via `snapshot -c`.
- No `site/` or `docker/` file was ever created, edited, or left behind:

```
$ git status --porcelain -- site/ docker/
(empty)
```

confirmed at the end of the session, after all seed/revert cycles.

## docs-build

```
$ cd docs-site && npm run build
```

Result: **GREEN**. `33 page(s) built in 1.65s`; all 26 manifest images
optimized (18 changed + `editor-add-section-clipboard` newly resolved + 7
unchanged reused from cache = 26/26). Only the two pre-existing, unrelated
warnings already noted in prior tasks' handoffs appear (`Entry docs → 404 was
not found`, and the sitemap `site:` config warning) — neither references any
file this task touched.

## Deviations

1. **(pre_approved: true, budget_counted: false) — manifest `selector`
   discrepancy fix on `editor-inactive-fields-panel`.** Per the task's
   explicit instruction: the PNG was already a correct focused-viewport
   capture; only its `selector: full` field was stale (contradicting its own
   prose comment). Fixed the field to `selector: viewport`, no re-capture.
2. **(pre_approved: true, budget_counted: false) — `editor-duplicate-remove-confirm`
   description correction.** The old description called the live interaction
   "the confirmation dialog shown when removing a section." Reproducing it
   live shows an inline check/cancel swap on the section card's own action-icon
   row, not a separate modal. Corrected the description to match the actual
   UI (see the disposition table above) — the task's own recipe permits
   updating `description` alongside `selector` "if the framing changed";
   treating a factual-accuracy correction the same way, logged here for
   audit-trail completeness rather than silently editing prose.
3. **(pre_approved: true, budget_counted: false) — new `selector: viewport`
   literal introduced.** The manifest schema (RECIPE.md) only documented
   `full` or an actual CSS selector. Since agent-browser cannot natively scope
   a screenshot to a selector, some recrops (`config-editor-section-list`,
   `config-editor-field-tabs-content-options`, `field-ux-select`,
   `editor-inactive-fields-panel`) have no single driving CSS selector — they
   were manually pixel-cropped. Introduced `viewport` as a manifest-local
   convention for this case and documented it in the manifest's own header
   comment block (RECIPE.md itself was not touched — out of this task's edit
   boundary — but the manifest is self-documenting on this point).

## Coordination notes

1. **Discovered production bug, out of scope, not fixed**: the premium
   plugin's Section-Usage rebuild (`POST /sek/v1/usage/rebuild`, backed by
   `UsageIndexer::index_post()` in
   `site/web/app/plugins/section-editor-kit-pro/includes/UsageIndexer.php`)
   returns a successful `{"processed":N,"complete":true}` response but
   inserts **zero** rows into `wp_sek_section_usage` for the current
   Fieldwork demo page's real stored data. Root cause (confirmed via
   `ReflectionClass` + direct data inspection): `UsageIndexer::extractSections()`'s
   tabs-shape branch requires the top-level container to carry
   `"__kind": "tabs"` (as the editor's in-memory Source View synthesizes for
   display), but the **actual persisted** `_sek_data` for post 4 stores
   `{"page_tabs": {"content_tab": {"content": [...]}}}` — no `__kind` key at
   all. `extractSections()` finds zero Section[] arrays and the walker never
   runs, so `index_post()` silently no-ops for every post using this shape.
   This is out of scope for this task (boundary: "No other page prose, no
   plugin/source edits"); I worked around it by seeding
   `wp_sek_section_usage` directly for the two mandatory screenshots (see
   Capture evidence), then reverting the seed. Flagging for a follow-up task
   — this could mean the shipped Section Usage / Mass Migration features are
   currently non-functional against any post saved through the current
   editor, not just a capture-environment quirk.
2. **Unrelated PHP deprecation notices on the free showcase**: both Config
   Editor admin pages captured for this task show a `Deprecated: strpos():
   Passing null to parameter #1...` banner (and a second `str_replace()`/`strip_tags()`
   deprecation on the field-editor page) that isn't present in the previously
   committed screenshots. Likely a PHP-version/WP-core interaction on this
   docker image, not something introduced by this task. Not investigated
   further (out of scope); both crops are framed below the banner so it does
   not appear in the committed images.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3,
  prescribed): ran the inventory-independent `rg -n 'selector: full'`
  enumeration first (25 hits) rather than trusting the task's named lists,
  confirmed it matched the fixed candidate set (16) + 2 mandatory + 1
  artifact-fix + 6 additional records, and gave every one of the 25 (now 26
  with the new record) a disposition row — landing the reconciliation in the
  durable, greppable manifest.yaml itself (updated `selector:` fields), not
  just in this handoff's prose.
- **`fixture-isolation-for-round-trip-tests`** (weight 5, prescribed,
  browser-path clause): every seed (the `wp_sek_section_usage` rows, the
  cleared/restored post-object value, the copied/removed clipboard entries)
  was reverted before ending the session; `git status --porcelain -- site/
  docker/` confirmed empty at the end.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`**
  (weight 4, prescribed): all capture and interaction work ran via
  `agent-browser` on the main conversation thread; no Playwright spec was
  authored or considered.
- **`capture-evidence-verified-not-re-run-for-asset-gates`** (prescribed):
  recorded the verbatim `agent-browser`/`wp eval` commands, absolute output
  paths, and cleanup commands above so the evaluator can verify the evidence
  directly rather than re-running captures. Also applied it in the other
  direction for `editor-inactive-fields-panel`: since the browser gate's
  purpose is verifying captured evidence, and the existing PNG was already
  verified-correct by pixel inspection, I did not re-run a redundant capture
  for a metadata-only fix.
- **`test-failures-never-out-of-scope`** (always-on): ran the full
  `docs-build` gate and confirmed a clean exit with 33 pages built and all 26
  images optimized before handing forward.

## Process reflection

See `handoffs/process-reflection-generator.md`.
