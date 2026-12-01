# Section Editor Kit — Features Summary

A component-based page editor for WordPress. Content authors compose pages from
reusable, theme-defined **sections**; structured field data is stored as JSON
in post meta while section definitions live as git-versioned YAML alongside
the theme. The result: content is decoupled from presentation, configuration
is the source of truth (no ACF-style database drift), and the editor UI is
something theme authors actively design rather than something they inherit
from whatever the toolkit happens to surface.

The product ships as two physically-separate WordPress plugins —
**section-editor-kit** (free) and **section-editor-kit-pro** (premium) —
unified by a shared core package. A single React source tree builds into both
distributions via build profiles; unused features are stripped from each
build at compile time.

---

## How the Tiers Split

| Layer | Free | Premium |
|-------|------|---------|
| Plugin | `section-editor-kit` | `section-editor-kit` + `section-editor-kit-pro` |
| Build profile | `npm run build:free` | `npm run build:premium` |
| Field types | 27 | 37 (free + 10 premium-only) |
| Live preview | ❌ | ✅ |
| Reusable globals | ❌ | ✅ |
| Section usage tracking | ❌ | ✅ |
| Mass migration admin | ❌ | ✅ |
| Smart-cached relational fields | ❌ | ✅ |

The free plugin is fully functional on its own. The premium plugin extends it
via a registry-on-hook contract (`do_action sekeditor/register_extensions`); it
never modifies free behaviour, only adds to it.

---

## Foundation Features (Free Tier)

These are the load-bearing capabilities that make Section Editor Kit
distinctive even without the premium layer.

### Section-Based Page Composition

Pages are composed from named sections (Hero, Card Grid, FAQ, etc.). Each
section type is defined in a YAML file alongside its Blade template. Authors
add sections, fill in field values, reorder them by drag-and-drop, duplicate
them, and remove them — all from within the standard WordPress post-edit
screen, where the component editor replaces the default content editor.

### Recursive Section Nesting

Sections can contain other sections to unlimited depth via three layout
fields: **Children** (nested sections of any allowed type), **Tabs** (named
tab groups), and **Repeater** (repeating sub-field arrays). A hero containing
tabs, where each tab contains a CTA card containing a link list, is composed
end-to-end in the editor with no flattening or wrapper-section hacks. Each
nesting level has its own independent drag-and-drop context so sections never
accidentally cross layers.

### Undo / Redo with Patch Coalescing

Every edit is reversible. Rapid sequential edits (e.g. typing a heading) are
coalesced into a single undo step on a 500 ms window so the history is usable
rather than overwhelming. Standard `Ctrl/Cmd+Z` and `Ctrl/Cmd+Shift+Z`
shortcuts work; the toolbar exposes the history pointer.

### Inline Validation

Field-level validation runs continuously as you edit (debounced at 100 ms).
Required-field, email, min/max-length and other rules fire inline with error
messages anchored to the offending field. Validation is non-blocking — errors
display but never prevent editing or saving — by design, so half-completed
drafts remain savable.

### Source View (JSON)

A toolbar toggle swaps the visual editor for a read-only JSON view of the
section data. Useful for debugging, copying data between pages by hand, or
just understanding what the editor is storing.

### Inactive Fields Panel (Orphan Data Recovery)

When a section's YAML configuration changes — fields renamed, removed, or
restructured — any previously-saved values for now-missing fields are
preserved in a per-section **lostValues** ledger. The Inactive Fields panel
surfaces them with copy-value and delete-entry actions. Re-adding the field
later auto-recovers its value. Top-level (content-type-level) lostValues are
preserved at the page scope too.

### Per-Section YAML Migrations

Section definitions can declare migration rules (e.g.
`{ from: "heading", to: "title" }` or `{ from: "old_field", delete: true }`).
When a page loads, these rules silently re-shape stored data to match the
new schema. Failed migrations surface as post-mount toast notifications
rather than failing the page. The dotted-path scheme supports nested-field
migrations like `tab.title.heading`.

### Section Clipboard

Each logged-in WordPress user has a server-side clipboard (FIFO, capped at 50
entries) for copying sections across pages. Paste targets any page where the
section type is allowed. Survives session refreshes.

### Field Library — 27 Free Field Types

The free build ships a comprehensive field surface covering the bulk of
content-editing needs:

**Text & Input** — text, email, number, URL, password, textarea, hidden

**Selection** — select (dropdown / transfer list / combobox modes), radio,
checkbox, switch

**Date & Time** — calendar, date+time, date-range, time

**Visual & Numeric** — color (with swatch and freeform modes), range (single
or dual-handle slider)

**Layout & Composition** — children, repeater, tabs

**Media** — image, file, gallery (drag-to-reorder, max-image limits)

**Compound** — link (URL / page / anchor modes), block-padding (responsive
breakpoint padding with preset sizes)

**Rich Content** — WYSIWYG (TinyMCE with configurable toolbar presets)

**Visual Picker** — icon (SVG-sprite grid with search)

Every field supports conditional visibility (`showWhen`), validation rules,
and pre/post adornments.

### Theme Integration via `.sek.yml`

Themes opt in by placing a `.sek.yml` file at the theme root pointing to
section and post-type config directories. The plugin discovers sections
recursively and matches section handles to Blade template paths. Helper
functions (`imageTag()`, `imageUrl()`, `sekeditor_text()`) expose stored data to
the theme without boilerplate.

### Server-Side Render Pipeline

Sections render on the front end via a Blade `@foreach` over the stored data,
with each section's `templatePath` resolving to a Blade partial. Content is
fully decoupled from presentation: the same stored JSON could be rendered by
a different engine if desired. Shortcodes embedded in text, textarea, and
WYSIWYG fields are pass-through to WordPress's `do_shortcode()` so Contact
Form 7, Gravity Forms, and similar plugins drop in without bespoke
integration.

### Config Editor Admin UI

A WordPress admin surface lets developers create and edit section and
post-type YAML configurations through a visual form interface — built on top
of the same component editor used for page content, turned recursively on
itself. The Field Editor is split into Content and Options tabs; inline
nested sections inside `children` fields are editable; field types are
first-class YAML entities discoverable from `configs/field-types/`.
Round-trips to YAML with full fidelity.

### `sek` CLI

A command-line scaffolder for theme authors:

```bash
sek add-section <handle>            # scaffolds YAML + Blade template
sek add-type <name> --sections a,b  # registers a post-type config
sek edit-type <name>                # interactively edits an existing type
```

All generated configs are validated against JSON Schemas before writing. An
interactive prompt picks sections when `--sections` is omitted.

### JSON Schema Validation

Three JSON Schemas (component, post-type, field-type) validate every YAML
file. `npm run lint:config` and `npm run lint:config:field-types` run them
as part of the theme dev loop. Schemas are auto-generated from the
TypeScript source of truth and freshness-checked in CI.

### Build Profiles

`build-profiles/free.yaml` and `build-profiles/premium.yaml` declare which
feature groups ship in each build. A custom Vite plugin emits compile-time
constants and tree-shakes disabled code. Site builders choose
`npm run build:free` or `npm run build:premium` for their distribution; the
output is the same React entry point with different surface area.

### Two-Site Docker Workflow

`docker/free-site/` and `docker/premium-site/` are paired Docker stacks for
testing each build in isolation against the same theme. A parameterised
Makefile (`make SITE=free up`) switches between them. Worktree helper
scripts (`scripts/worktrees/`) and Makefile targets
(`make worktree`, `make worktree-docker`, `make worktree-merge`,
`make worktree-cleanup`) support multi-branch development against either
site.

### Reconciliation on Mount

Every time the editor loads a page, stored data is reconciled against the
current section configuration before React mounts. Missing fields get
default values; removed fields move to lostValues; renamed sections map via
migration rules; field-type changes coerce safely. The reconciliation walker
is symmetric across TypeScript (editor) and PHP (renderer) so both runtimes
see the same shape — pinned by a shared fixture (`parity-cases.json`)
consumed by both test suites.

---

## Premium Tier Features

The premium plugin layers the following on top of the free foundation. All
premium features tree-shake out of the free build; the free plugin is
unchanged when premium is not installed.

### Live Preview (iframe)

A split-pane layout (40% editor / 60% preview) renders the page live as you
edit. Two preview modes:

- **Full** — first paint renders the entire theme page via POST to
  `/sekeditor-preview/{postId}/full`
- **Fragments** — subsequent edits fetch only the dirty sections via
  `/sekeditor-preview/{postId}/fragments`, replacing the corresponding DOM nodes
  in the iframe

A debounce timer (default 500 ms, configurable) batches edits. The watermark
state machine guarantees that a failed preview cycle retries cleanly on the
next edit rather than getting stuck. Status surfaces as a progress bar
during rendering and an error banner on failure.

### Global Sections

Reusable named bundles of one or more sections, edited from a dedicated
admin page, referenced from any page that allows the global-section field.
Updates to the global propagate to every page that uses it on next render —
no per-page edit required.

- **Editor-side**: the Global Section field shows a read-only summary card
  with an "Edit in New Tab" jump-link and a "Refresh" preview button.
- **Theme-side**: a `do_action('sekeditor/render_global_section', ...)` hook
  resolves the unique-id at render time and writes the global's section data
  back into the render loop by reference. Deleted globals are skipped
  silently — published pages never break.
- **Orphan detection**: a post-mount async effect in the editor checks
  whether each referenced global still exists; missing ones get an
  `orphaned: true` marker that flows through undo/redo and live preview
  like any other state change.

### Section Usage Tracking

A premium admin page (**Section Usage**) lists every section type and global
section ranked by usage count. Per-row "View Pages" reveals exactly which
pages reference the section and at what path. Three integration points:

- **Global Sections list** — per-row Delete actions check usage first and
  surface affected pages in a confirmation dialog before deletion.
- **In-editor**: a BarChart button on each section card opens the same
  usage popup against the regular-section endpoint.
- **Config Editor**: the sections list on the config admin page exposes
  the same usage popup.

Backed by a `wp_sekeditorp_section_usage` table populated by a recursive
SectionWalker indexer on `save_post` plus a manual Rebuild button. The
synthetic `__global_wrapper__` handle is filtered so wrappers never appear
in counts.

### Mass Migration Admin

A premium admin surface for rolling out config changes across all affected
posts in one operation. For each pending migration (top-level field
migrations on a content type, or section-level migrations site-wide), the
admin sees:

- A list of every affected post with its current value
- **Preview** — renders the post with the migration applied (via the
  fragment-preview endpoint) before commit
- **Accept** / **Delete Value** / **Manually Edit** per row
- **Apply All** with one click

Uses a `save_post`-bypass write strategy (one revision per post for
rollback) and explicitly refreshes the section-usage index afterwards.
Gated on `manage_options` plus a per-request nonce. TS and PHP migration
runners share a fixture so behaviour is identical regardless of which
runner fires.

### Premium-Only Field Types

Ten field types ship only in the premium build:

**WordPress Relational** — post-object (post / page search via REST),
taxonomy (term search, single or multi), user (user search by name or
email), menu (registered nav-menu dropdown)

**Google Maps Compound** — address (Places autocomplete with country
restriction), map (click-to-place pin, reverse geocoding), location
(combined address + synchronised map UI)

**Rich Content** — oEmbed (live preview of embedded YouTube / Vimeo /
Twitter / Spotify URLs)

**Shortcode** — dynamic tag picker (populated from registered shortcodes
via REST), freeform key/value attribute editor, optional content textarea

**Global Section** — reference picker for the global-sections feature
above

### Smart-Cached Relational Fields

The four relational fields (post-object, taxonomy, user, menu) and the
link field's content-search dropdown use TanStack Query for client-side
caching:

- Searches cache for 30 s — repeated dropdown opens are instant
- Refetch-on-window-focus keeps results fresh across long editing sessions
- Heartbeat-based proactive nonce refresh prevents the silent 403 wall
- Reactive 403 fallback recovers if the nonce expires unexpectedly
- Dropdowns now fetch on open without requiring the user to type first
  (the search-length gate was removed in the field-type-coverage audit)

### Yoast SEO Content-Analysis Integration

Yoast's content analyser normally only sees the WordPress post-content
field. The premium plugin wires the component-editor sections into Yoast's
analyser by synchronously injecting rendered HTML into the analyser's input
stream on every edit (debounced fetch). Dual-path: works both when Yoast is
active and gracefully no-ops when it isn't. Drives keyword density,
readability and SERP-preview signals off the actual rendered page rather
than the empty post-content shell.

### Premium REST Endpoints

In addition to the free `/sekeditor/v1/render-content/{postId}` and
`/sekeditor/v1/clipboard*` endpoints, premium adds:

- `GET /sekeditor/v1/shortcodes/registered` — dynamic shortcode tag picker
- `POST /sekeditorp/v1/global-sections/resolve` — orphan detection bulk call
- `DELETE /sekeditorp/v1/global-sections/{id}` — deletion with usage guard
- `GET /sekeditorp/v1/global-sections/{id}/usage` — affected-pages list
- `GET /sekeditorp/v1/sections/{handle}/usage` — regular-section usage popup
- `GET /sekeditorp/v1/usage/sections-ranked` — Section Usage admin page data
- Migration preview / apply / apply-all endpoints for the mass-migration
  admin surface

All gated on capability checks (`edit_posts` / `manage_options`) plus
nonces; clients use `wp.apiFetch` for nonce threading.

---

## Cross-Cutting Quality Investments

These aren't user-facing features per se but they're load-bearing for the
product's "section-articulation discipline" positioning:

- **Composition diagrams** at `.context/praxis/diagrams/` document the
  architecture as Mermaid; the diagrams-agent keeps them in sync with code.
- **Lesson corpus** at `.frameworks/praxis/lessons/` captures non-obvious
  architectural decisions surfaced during development; auditable via the
  `audit` praxis route's `lessons-compliance` category.
- **End-to-end test suite** built on Playwright (`tests/e2e/`), two-suite
  pattern (long sequential kitchen-sink + short spot-checks) running
  against both free and premium builds via the `run-e2e` praxis route.
- **309-test Vitest suite** for editor logic, including 43-row × 11-column
  field-type coverage table re-walked at every closure.
- **`audit` praxis route** for periodic codebase audits with a 14-category
  starter catalogue covering lessons-compliance, diagram-drift, schema
  parity, and more.

---

## Notes on Versioning & Scope

The free/premium split recorded here reflects the current build-profile
configuration. It is **provisional for the v1 launch** rather than a final
positioning bet — the value-proposition discovery session
(`.context/discovery/subjects/wp-component-editor/sessions/value-proposition-v1.md`)
flags this explicitly. Field-type groupings may shift before launch
(historical precedent: in the field-type-coverage audit, three fields —
link, icon, block-padding — were reclassified from premium back to free
after the maker's intent was clarified).

The `inactive-fields-and-migrations` and `wordpress-integrations` arcs were
the most recent additions (May 2026); the `field-type-coverage-audit` arc
(also May 2026) hardened the field-type surface against future drift.
