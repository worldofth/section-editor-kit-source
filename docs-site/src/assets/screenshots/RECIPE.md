# Screenshot capture recipe

This is the reproducible procedure for capturing (or re-capturing) any entry in
`manifest.yaml`. It orients toward the canonical command surface rather than forking
it: see "Canonical references" below for where the exact flags/commands live. Written
by `ds-4-1`; the first capture pass (`ds-4-2`) is the first real exercise of this recipe
end to end.

**Repo root** in this recipe and in `manifest.yaml` means the monorepo working-tree root
(`wp-component-editor/`, where this docs-site repo sits as `docs-site/`), not the root of
this standalone docs-site repo: recapture runs from the monorepo, where the WP Docker stack
and `.context/praxis/config/commands.json` live.

## Manifest schema

`manifest.yaml` is a single top-level `captures:` list. Each record carries exactly these
six fields:

| Field | Meaning |
|---|---|
| `id` | Stable, kebab-case identifier. This is the join key `consumedBy` (below) and any future page include reference by: treat it as load-bearing and don't rename casually. |
| `description` | Plain-text description of what the image shows, written so a reader who cannot see the image understands what it depicts. |
| `source.url` | The exact page URL the shot is taken from. Use the showcase base URLs: free at `https://free.sek.dev.tom-hopkins.com/…`, premium at `https://sek.dev.tom-hopkins.com/…`. The premium live showcase's Fieldwork demo post is id `4` at `/starterkit-showcase/` (front end) or `/wp/wp-admin/post.php?post=4&action=edit` (editor). |
| `source.viewport` | `WIDTHxHEIGHT` the shot is taken at. Default across this manifest is `1920x1080`; record a per-shot override here if a capture genuinely needs a different size (e.g. a mobile-nav shot). |
| `source.selector` | The CSS selector the capture is scoped to, or one of two literals: `full` (a full-page shot) or `viewport` (a non-full viewport capture pixel-cropped to a region: see "Selector-scoped recrops and the `viewport` literal" below). |
| `source.reducedMotion` | Always `true` in this manifest: see the determinism rule below. Carried explicitly so the recipe and the shot agree, rather than being an implicit global assumption. |
| `path` | On-disk path of the captured PNG, relative to the repo root, under `docs-site/src/assets/screenshots/`. ds-4-2 writes the file here; this manifest only records the intended path. |
| `consumedBy` | The list of docs content routes (e.g. `editing/composing-pages`) that embed this capture: the two-way index. |

**To add a new record**: append a new list item under `captures:` with all six fields.
Pick an `id` that will still make sense after a redesign (name the UI concept, not a
transient visual detail). If the record's premium marker is Section Usage / Mass
Migration / Global Sections, its `description` is a product-tier label only: it says
what the image shows and that it's a premium-download surface, and does **not** explain
build flags, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or a
licensing layer (spec Requirements: the tiering label is the only place tiering
surfaces).

**Field UX representative set**: the `field-ux-*` records in this draft (`field-ux-post-object`,
`field-ux-wysiwyg`, `field-ux-select`) are a deliberately small, representative sample: one
shot per rich-field category (relational/compound, rich-text, closed-choice), not a shot per
field type. The field-types reference has roughly 43 field types; this manifest does not carry
43 `field-ux-*` records. Top-up is expected and mechanical: the first time a later reference-page
task (ds-6-1, ds-8-1, or any task authoring a field type's own reference page) needs a dedicated
shot for a specific field type, it adds a new manifest record for that type following the "To add
a new record" convention above (an `id` like `field-ux-<field-type>`, sourced from the same
premium showcase editor used by the existing three), rather than reusing one of the three
representative shots for an unrelated type or silently going without a capture. The three
existing representative entries stay as-is; top-up is additive.

**The `consumedBy` convention**: when a content phase (ds-5-1, ds-6-1, ds-7-1, ds-8-1, or
any later page-authoring task) actually embeds a manifest capture into a page, update
that capture's `consumedBy` list to include the real route if it isn't already there,
and remove routes that turn out not to need the shot. Several entries in this draft
manifest point at content routes that don't exist as files yet (the content phases
haven't run). Those are best-guesses based on the IA and the sidebar structure at
draft time, not confirmed embeds. Treat an empty `consumedBy: []` the same way: it's a
signal that no consuming page has been identified yet, not that the capture is unused.

## Determinism rule: first, load-bearing

Before navigating to any capture URL or interacting with the page, run:

```
agent-browser set media reduced-motion
```

This is the project's determinism convention (`reference_playground_determinism_no_motion`):
motion-gated UI (transitions, animated affordances) only renders statically once
`prefers-reduced-motion` is emulated. Every record in this manifest carries
`reducedMotion: true` for this reason: skipping this step produces non-deterministic
captures that differ shot-to-shot even against the identical `source`.

## Screenshot command: absolute paths, `--full` before the path

```
agent-browser screenshot --full <ABSOLUTE-output-path>
```

- The output path **must be absolute**. A repo-relative path fails silently (exit 0/1
  with no file written) because the path resolves against the browser session's cwd, not
  the invoking shell's cwd.
- `--full` (alias `-f`) is the full-page flag and comes **before** the path.
- `--full-page` is **not** a valid flag: it silently fails to produce a file.
- When a record's `source.selector` is a CSS selector rather than `full`, scope the
  screenshot to that element (see the agent-browser reference below for the scoped-shot
  invocation) instead of `--full`.
- To resolve a manifest `path` (repo-relative) to the absolute path the command needs,
  join it to the repo root, e.g. `/data/projects/wp-component-editor/<path>`.

Canonical source for these flags: `.context/praxis/config/commands.json` →
`browser-testing.screenshot`. If that file's documented shape ever disagrees with this
recipe, the config file wins: re-derive from it rather than trusting this prose.

## Selector-scoped recrops and the `viewport` literal

agent-browser's `screenshot` command has **no native CSS-selector-scoped capture mode**:
`agent-browser screenshot --help` exposes only `--full` (full page) and a plain viewport
shot. So when a record's `source.selector` names an actual CSS selector, a "recrop" is not
a native scoped screenshot; it is a two-step, reproducible crop to the element's live
bounding box:

1. Read the element's live bounding rectangle (after `snapshot -i` for a stable `@ref`, or
   with a plain selector):

   ```
   agent-browser get box '<css-selector>'      # or: agent-browser get box @e1
   ```

   This returns the element's `x`, `y`, `width`, `height` (device-independent pixels) at the
   record's `viewport`.

2. Capture the **viewport** (non-`--full`) shot to an absolute path, then crop it to that
   box with a small PIL helper:

   ```python
   from PIL import Image
   Image.open(SRC).crop((x, y, x + width, y + height)).save(DST)
   ```

   Keep the crop deterministic: emulate reduced motion first (determinism rule above),
   capture at the record's `viewport`, and read the box from the **same loaded page state**
   you captured: re-navigating can shift layout and invalidate the coordinates.

**The `selector: viewport` literal** (distinct from `full` and from a CSS selector) marks a
non-full-page capture that was cropped/positioned to frame the described UI region **without
a single driving CSS selector**: e.g. a dead-space trim on an admin list page, or a region
spanning several elements with no stable common ancestor. Use it when no one selector's live
box frames the shot; use an actual CSS selector (cropped to its `get box` rect) when there
is one; reserve `full` for shots that genuinely need the whole page.

## Interaction discipline

- Run `agent-browser snapshot -i` before interacting with any page to see the current
  interactive-element tree and get stable `@ref`s: never guess at refs or click by
  label text.
- When a capture involves a wysiwyg (TinyMCE) field, e.g. `field-ux-wysiwyg`, scope the
  snapshot to that editor's wrapper first: `agent-browser snapshot -s '#wp-wysiwyg-{editor-id}-wrap'`
  (substituting the real editor id). An unscoped snapshot on an admin screen containing a
  wysiwyg field can trip strict-mode ambiguity on common labels (Code, Visual, Insert)
  that appear more than once across the admin UI.

## One stack at a time

Two independent docker stacks back this manifest; bring up only the one you're capturing
from at a time to avoid the shared-docker race (both stacks share resources under the
root Makefile):

| Stack | Theme | Purpose | Base URL |
|---|---|---|---|
| Free | `starterkit-classic` (plain PHP, no build) | Free-tier editor/admin/frontend shots | `https://free.sek.dev.tom-hopkins.com` |
| Premium | `starterkit` (Sage/Blade, built) | Premium admin surfaces + premium-stack editor/frontend shots | `https://sek.dev.tom-hopkins.com` |

Bring up the relevant stack (see `ds-4-2` / `.context/praxis/config/commands.json` →
`wordpress.docker-start-free` / `docker-start-premium` for the exact `make` invocations:
this recipe doesn't restate docker bring-up, demo-seed, or premium-build mechanics; that
operational detail belongs to `ds-4-2`). Finish every capture against one stack before
switching to the other, and run `agent-browser close` before reconnecting to avoid a
stale session carrying state from the previous stack.

## Seeding premium Section-Usage / Mass-Migration data for a capture

A populated Section-Usage list (and, downstream, Mass-Migration usage targeting) is backed
by the `wp_sekeditorp_section_usage` table. Rows populate automatically on post save (the `save_post`
hook → `SEKEditorPro\UsageIndexer`) and can be (re)built for historical posts via the admin
**Rebuild index** button (`POST /sekeditorp/v1/usage/rebuild`). To seed a populated-usage capture,
publish/save the posts whose sections you want ranked, or click **Rebuild index** once.

**Preflight: confirm the ACTIVE theme first.** Before registering any throwaway section
config on the live showcase, confirm the active theme via `wp theme list`: repo theme
directory names (and `WP_DEFAULT_THEME`) do **not** indicate activation state. On the premium
showcase `starterkit` is active; `sage` is inactive despite carrying the committed Blade
templates, so a section registered against `sage` will not appear in the live add-section
picker. Seed against the active theme.

**History (don't re-diagnose this):** ds-10-5 found the live **Rebuild index** button returned
success but inserted **zero rows**, because `UsageIndexer::extractSections()` required a
top-level `__kind` key that real editor-saved `_sekeditor_data` does not carry: the tabs container
persists as `{ page_tabs: { content_tab: { content: [...] } } }` with no top-level `__kind`.
That defect (ds-10-review **M1**) is **fixed**: `extractSections()` now mirrors the authoritative
React traversal (`src/lib/valuesRecord.ts` `walkSectionArrays`) and is `__kind`-agnostic, so
Rebuild correctly indexes editor-saved posts. If a post shows no usage rows, it was likely last
saved before the fix: click **Rebuild index** (or re-save the post) once to backfill it. Direct
`wp-eval` row seeding is no longer needed as a workaround, though it remains available for a
fully deterministic fixture (see `commands.json` → `wp-eval-bootstrap-globals` / `docker-db-query`).

## Canonical references (don't fork these)

- `.context/praxis/config/commands.json`: `browser-testing.screenshot` (flag shape),
  `wordpress.*` (login flow, docker start/stop per stack, credentials).
- `.claude/skills/agent-browser/references/commands.md`: the full agent-browser command
  surface (navigation, snapshot, interactions, screenshot/PDF, wait, etc.).

## Known gaps for ds-4-2 to confirm at capture time

This is a draft manifest authored from `plans/docs-site/plan.md` §6, the confirmed
premium-surface research, and the spec's Data Models, not from a live browser session
(this task does not bring up docker or capture anything). A few `source` values are
best-guesses that ds-4-2 should verify/adjust against the live stacks before or during
the first capture pass:

- **`config-editor-field-tabs-content-options`** guesses a section handle (`hero`) in its
  URL query string. Confirm the real handle by opening the Config Editor section list
  (`config-editor-section-list`'s URL) and clicking through to a section's field editor;
  update the URL if the query shape or handle differs.
- **`frontend-render-free-hero`** / **`frontend-render-premium-cta`** use `selector: full`
  rather than a scoped CSS selector, because the render pipeline's `data-section-id`
  anchor (`$sekAttr`) is only populated inside the preview iframe path: a direct
  front-end page render always threads an empty `$sekAttr` (confirmed in
  `SectionRenderServiceTest::test_renderSectionInstance_always_passes_empty_sekAttr`), so
  there is no universal stable selector to scope a live front-end section shot to. If a
  given block template's own wrapper class (e.g. the block's Blade/PHP root element) turns
  out to be stable across the Fieldwork demo, prefer scoping to that class instead of
  `full` + scroll position.
- The free showcase's Fieldwork demo post id was not confirmed in research (only the
  premium showcase's id `4` was); `editor-empty-state` sidesteps this by using a fresh
  `post-new.php` page instead of the seeded demo post. If a future record needs the free
  showcase's *populated* Fieldwork editor specifically, resolve its post id via the
  Config Editor / Pages admin list before capturing.
