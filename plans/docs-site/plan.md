# Docs site — rough plan

Rough planning notes for the SEK (Section Editor Kit) documentation site. This is
pre-spec content: it captures scope, IA, and the major deliverables so it can be fed
into `create-spec` / `create-plan` later. It is deliberately a brief, not an
implementation.

Source inputs: `.context/frontend/subjects/wp-component-editor/targets/website/sitemap.md`
(the Docs content-architecture reference note), `README.md`, `ARCHITECTURE.md`,
`features-summary.md`, and the live `build-profiles/{free,premium}.yaml`.

> **Staleness warning for whoever writes the spec.** `features-summary.md` and
> `ARCHITECTURE.md` are a version or two behind the current build. Do **not** copy
> tier claims or field counts from them. Re-derive the free/premium boundary from
> `build-profiles/*.yaml` and the `section-editor-kit-pro` plugin at spec time. See
> "Tier boundary" below for the corrected, verified facts.

---

## 1. Purpose & positioning

- Register: **docs-deep** — install how-to, use guidance, reference, changelog. This is
  instructional/reference, **not** marketing. Persuasion lives on the website; docs
  assume the reader already wants to use SEK.
- Coherent with SEK's own thesis: docs are **docs-as-code**, source of truth in git,
  on a lightly-branded subdomain.
- Two audiences, one site (see IA): the **developer** (defines sections in YAML +
  Blade, runs the CLI, evolves schema) and the **content editor** (composes pages from
  sections, edits values, recovers lost values).

## 2. Tooling & hosting

- **Astro + Starlight** (confirmed). Starlight gives sidebar IA, search, MDX,
  code-block/copy, asides/badges, and dark-mode out of the box.
- **Repo location: new top-level `docs-site/`** — its own Astro/Starlight project,
  its own build, versioned alongside the plugin but deployed independently. Named
  `docs-site/` (not `docs/`) to keep it distinct from in-repo project docs.
- **Hosting: Heroku** (candidate — the user's personal Astro site runs there well).
  Note for the spec: Starlight outputs a **static** site, so Heroku needs either the
  static buildpack or a tiny Node static server. Worth a one-line comparison against
  git-push static hosts (Netlify / Cloudflare Pages) since those are the native fit for
  static output — but Heroku is fine and consolidates infra. **Open decision, not
  blocking.** Deploys to a docs subdomain.
- Lightly themed: apply SEK brand tokens (Bitter headings, Manrope body per the brand
  pairing; brand colour system) to Starlight's theme variables. Not a full bespoke
  design build — a brand skin over Starlight defaults.

## 3. Tier boundary (verified — use THIS, not the summary)

From `build-profiles/free.yaml` vs `premium.yaml`, the **only** difference is the
`global-sections` group:

- **Premium fields: exactly one — `global-section`.** Every other field type ships in
  the free build (including relational, google-maps address/map/location, oembed,
  shortcode).
- **Live preview is FREE** (`live-preview: true` in both profiles; README confirms).
- The premium *plugin* (`section-editor-kit-pro`) layers admin surfaces on top —
  global-sections management, and per the summary usage-tracking / mass-migration.
  These must be **re-verified against the pro plugin source** before documenting; do
  not assume the summary's list is current.

**Badging rule:** show premium features in-context, labelled `Premium`, never hidden in
a separate section. Rationale: it demonstrates the upgrade surface where the reader is
already engaged and doubles as a conversion nudge. Use a consistent Starlight
badge/aside idiom for this.

## 4. Information architecture (sidebar tree)

Spine follows the sitemap's 7 parts. Getting Started + Core Concepts are shared ground;
the site then **forks by audience** (Defining sections = dev, Editing = editor) so
neither reader wades through the other's material.

1. **Getting started**
   - Install — starter-kit path (kit pulls plugin as dependency) and plugin-only path
   - Your first section — YAML config + Blade template, end to end
2. **Core concepts** (shared)
   - Section & section type; field & field type
   - Config as source of truth (no DB drift)
   - Handles & Blade templates
   - Reconciliation on mount
   - Lost values / Inactive Fields
   - Global sections (badged Premium)
3. **Defining sections — for developers**
   - Config & YAML reference
   - Field-types reference (generated — see §5)
   - Blade templating & the render pipeline (`sekAttr`, helpers, shortcode pass-through)
   - The `.sek.yml` theme opt-in
   - Global sections authoring (Premium)
   - The `sek` CLI (add-section / add-type / edit-type)
   - Config Editor admin UI
4. **Editing — for content editors**
   - Composing a page from sections (add / reorder / duplicate / remove)
   - Editing field values; conditional visibility in practice
   - Undo/redo, source (JSON) view, section clipboard
   - Working with lost values (Inactive Fields panel)
   - Live preview (free)
5. **Schema evolution**
   - Changing a section's config safely
   - Per-section migration rules; the dotted-path scheme
   - Reconciliation in depth
   - Mass Migration admin (Premium — verify)
6. **Reference**
   - Configuration reference; field-types catalog (generated)
   - JSON Schema notes; `.sek.yml` reference
   - CLI command reference
   - REST endpoints (free + premium, badged)
7. **Changelog**

## 5. Field-types reference — generated + hand prose

- **Generate the option surface from code.** A build-time script reads the JSON Schemas
  (`site/web/app/plugins/section-editor-kit/schemas/*.schema.json`) and the field-type
  YAML (`configs/field-types/`) and emits per-field-type MDX stubs listing every valid
  config option, so the catalog can never drift from the source of truth.
- **Hand-write prose** alongside the generated tables for the conceptually rich types:
  `children` / `tabs` / `repeater` (layout/nesting), `link`, `block-padding`,
  `select` (its modes), `wysiwyg`, `icon`.
- Each field-type page: what it is → generated options table → example YAML → hand
  prose/gotchas → screenshot of the field in the editor.
- Badge `global-section` as Premium; everything else free.
- Spec task: decide how generation runs (prewrite step vs Astro integration) and where
  generated MDX lands so it isn't hand-edited by mistake.

## 6. Screenshots — major deliverable

Treat capture as a **first-class deliverable with a manifest + reproducible recipe**,
not ad-hoc. Only fall back to ad-hoc when a page turns out to need a shot the manifest
missed.

- **Sources: the two live showcase sites.**
  - `starterkit-classic` (plain PHP) — the **free** showcase, no build.
  - `starterkit` (Sage/Blade) — the **premium** showcase, built.
  - Both render the canonical twelve-section **"Fieldwork"** demo.
- **Capture discipline (load-bearing):** captures MUST `set media reduced-motion`
  first (playground/determinism rule) so motion-gated UI is deterministic. Use
  `agent-browser` with **absolute** output paths (repo-relative fails silently).
  `snapshot -i` before interacting; scope wysiwyg snapshots with `-s`.
- **Capture manifest (draft set — refine at spec time):**
  - Editor: empty state, section list w/ several sections, a section expanded showing
    fields, drag handle / reorder, duplicate/remove confirm, add-section picker.
  - Nesting: children / tabs / repeater in the editor.
  - Field UX: a representative shot per rich field type for the reference (§5).
  - Lost values: Inactive Fields panel.
  - Source (JSON) view; undo/redo toolbar.
  - Live preview: the 40/60 split-pane rendering a Fieldwork page.
  - Config Editor admin UI: section list, Content/Options field editor tabs.
  - Premium admin surfaces (from premium showcase): global sections, and
    usage-tracking / mass-migration **if** confirmed present.
  - Frontend render: a couple of Fieldwork sections rendered live for the concepts pages.
- Store captures in `docs-site/` under a predictable assets path; record the recipe
  (URL, viewport, selector, reduced-motion) next to the manifest so shots are
  reproducible on redesign.

## 7. Scope fence

**In:** the full 7-part spine above.

**Out (v1):**
- Article / blog give-away content — that's the website's Caregiver content, not docs.
- PHP-level API autodoc.
- i18n / translations.
- A dedicated docs landing/marketing page (the website's Docs entry handles routing in).

## 8. Changelog

- Hand-curated `CHANGELOG.md` surfaced as the Changelog page. No generated-from-git for
  v1 (no release cadence yet). Revisit generation once releases are tagged.

## 9. Open decisions / risks (surface in the spec)

- Hosting: Heroku vs a native static host — confirm before build so deploy config is
  right first time.
- Field-reference generation mechanism (prewrite script vs Astro integration) and the
  guard against hand-editing generated MDX.
- Premium admin feature list (usage tracking, mass migration) must be verified against
  the pro plugin before it's documented — the summary is stale.
- Brand-skin depth: how far to push Starlight theming vs shipping close to default.
- Search: Starlight's built-in (Pagefind) is likely enough; confirm no external search
  service is wanted.

## 10. Suggested phase shape for the eventual spec

1. Scaffold `docs-site/` Astro+Starlight project + brand skin + deploy pipeline.
2. IA + navigation shell (empty pages for all 7 parts, dev/editor fork).
3. Field-types reference generator (schemas + field-type YAML → MDX).
4. Screenshot capture manifest + recipe + first full capture pass.
5. Content: Getting started + Core concepts (shared).
6. Content: Defining sections (dev track).
7. Content: Editing (editor track).
8. Content: Schema evolution + Reference.
9. Changelog + final badging/consistency pass + deploy.
