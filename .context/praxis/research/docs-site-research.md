# Docs Site — Phase 2 Research (verified against source)

Research conducted during `create-spec` for the SEK documentation site
(`.context/praxis/specs/docs-site/spec.md`). Four read-only codebase investigations,
each retiring a load-bearing unknown from the pre-spec brief (`plans/docs-site/plan.md`).
Where these findings contradict `features-summary.md` or the README, the findings win —
they were read from live source.

## 1. Field-types reference generator — source of truth

Generation from source is feasible. The correct input is the **generated JSON Schema**,
not the field-type YAML the brief named.

- **Best source: `site/web/app/plugins/section-editor-kit/schemas/section.schema.json`** —
  produced by `npm run generate:schema` (`scripts/generate-schema.js`, running
  `ts-json-schema-generator` against `src/types/index.ts` with `--jsDoc extended`). It is a
  genuine discriminated union: `SectionConfigField` is an `anyOf` of ~40 subschemas, each
  pinning `"type": { "const": "…" }` and referencing a per-type `XFieldOptions` definition.
  Per-property JSDoc survives as `description`; string-literal unions survive as `enum`;
  `required` arrays are captured. Parsing needs no TypeScript toolchain.
- **True semantic source: `src/types/index.ts`** — the `FieldType` union (lines 39–65),
  the `SectionConfigField` discriminated union (1038–1081), and ~30 per-type option
  interfaces (144–962) with JSDoc. The schema is this, pre-flattened to JSON.
- **Do NOT generate from `configs/field-types/*.yaml`** — 38 core files (+1 Pro) describe
  the field-editor UI form, mix in ~7 common base fields, lose type info (an enum becomes a
  nested select repeater), have no per-option descriptions, and do not cover every type.

Representative arm — `select` in the schema (`SelectFieldOptions`): four options
(`options` [required], `multiple`, `display` with `enum: [dropdown, transfer, combobox]`,
`searchable`), each with its description string intact.

Generator design notes:
- **43 field types**, verified identical between the `FieldType` union
  (`src/types/index.ts`) and `ALL_KNOWN_FIELD_TYPES`
  (`src/components/fields/FieldRenderer.tsx` 148–162). The README's "32" is stale. Do NOT
  use the component `registry` map (FieldRenderer ~40–62) as the catalogue — it is
  intentionally partial (select/checkbox/button-group handled outside it).
- Full list: text, email, children, number, password, url, textarea, range, select, radio,
  checkbox, switch, button-group, color, calendar, time, datetime, date-range, icon, tabs,
  tab, repeater, block-padding, link, address, map, location, image, file, gallery,
  post-object, taxonomy, user, menu, wysiwyg, oembed, hidden, auto-uuid, sections,
  section-picker, global-section, migration-path, shortcode.
- **Walk each arm's full `properties`, subtract `BaseFieldConfig`** — several types put
  config OUTSIDE an `options` object: `children` (`sections?`, `multiple?`), `sections`
  (`sections`), `section-picker` (`sections?`), `hidden` (`value?`), `shortcode`
  (`placeholder?`), `tabs`/`repeater` (`fields`). A naive "follow `options.$ref`" shows
  them as optionless.
- **~11 types have no options at all** (bare `{ type: 'x' }`): text, email, password, url,
  switch, image, file, auto-uuid, global-section, migration-path, and structural `tab` —
  prose-only pages.
- **Edition split:** `global-section` exists only in the Pro plugin's configs and as a
  bare arm in core types; merge/flag by edition.
- **`options?` vs required `options`:** `select`, `radio`, `checkbox`, `button-group`,
  `icon`, `block-padding` require `options`; surface via the `required` array.
- **Freshness already enforced in-repo** by `scripts/check-schema-freshness.js` (npm
  `check:schema`). The docs build should consume the committed schema; freshness stays an
  upstream (main-repo CI) responsibility.

Paths: `src/types/index.ts`; `scripts/generate-schema.js` (+ `post-process-schema.js`,
`check-schema-freshness.js`); schemas under `.../section-editor-kit/schemas/`;
`src/components/fields/FieldRenderer.tsx`.

## 2. Premium surface (verified against `section-editor-kit-pro`)

Plugin root `site/web/app/plugins/section-editor-kit-pro/`; entry
`section-editor-kit-pro.php` (v1.0.0, `Requires Plugins: section-editor-kit`). All three
headline features confirmed. NOTE FOR DOCS: this section records what surfaces EXIST so
they can be documented and captured accurately — the docs prose must NOT describe the
engineering (build flags, `global.yaml` gating, cross-plugin hooks, no-licensing-layer).

### Admin surfaces — sub-menus under the free plugin's "Config Editor" menu (`sek-config`)

Registered in `includes/AdminPages.php::registerMenu()`; all gate on `manage_options`.

| Title | Menu slug | What it does |
|---|---|---|
| Section Usage | `sek-pro-section-usage` | Rebuild-index button + ranked usage table (`#sek-section-usage-list`), per-row "View Pages" popup |
| Mass Migration | `sek-mass-migration` | Migration preview/apply/apply-all island (`#sek-mass-migration-admin`) |
| Global Sections | `sek-global-sections` | WP-list-table of saved globals (Name/Category/Updated/Actions) |
| Add New / Edit Global Section | `sek-global-sections-edit` (hidden) | Reused React editor on a synthetic `postId:0` to author a multi-section global |

Plus an in-editor "Usage" button mounted on the free plugin's own Sections list
(`enqueueSectionsListUsageButtonScript`). No meta boxes — the editor mounts via the free
plugin's `.sek-editor` path.

### Premium REST endpoints — shared `sek/v1` namespace (`includes/RestController.php`)

`POST /usage/rebuild` (`manage_options`); `GET /usage/sections-ranked`,
`GET /usage/content-types-ranked`, `GET /sections/{handle}/usage` (`edit_posts`);
`GET /migrations/preview`, `POST /migrations/apply`, `POST /migrations/apply-all`
(`manage_options`); global-sections CRUD — `GET`/`POST /global-sections`,
`POST /global-sections/resolve`, `GET`/`PATCH /global-sections/{id}`,
`DELETE /global-sections/{id}`, `GET /global-sections/{id}/usage` (all `edit_posts`).

### Field boundary (verified)

`build-profiles/free.yaml` vs `premium.yaml` differ by exactly one line
(`global-sections: false` vs `true`); the group maps to exactly one field
(`vite-plugins/feature-flags.ts`: `'global-sections': ['global-section']`). **The only
premium-gated field is `global-section`.** All relational, google-maps, oembed, and
shortcode fields ship free. Live preview is `true` in both profiles.

### Corrections to the stale `features-summary.md`

- Field count is wrong (not "27 free + 10 premium"; the only premium field is
  `global-section`).
- Live preview is NOT premium-gated (free in both profiles).
- `GET /shortcodes/registered`, `/render-content/{postId}`, `/clipboard*` are FREE
  endpoints, not premium.
- There is no licensing/activation-key layer in source (an implementation fact — do NOT
  surface it in docs).

## 3. Capture + live-validation environment

- **Showcase themes.** Free: `site/web/app/themes/starterkit-classic` (plain PHP,
  `add_filter('sek/render_mode', fn() => 'classic')`, ships precompiled assets, no build).
  Premium: `site/web/app/themes/starterkit` (Sage/Blade, needs `composer install` + vite
  build). Both `.sek.yml` → `postTypes: config/post-types`; both render the same 13 section
  handles; the two `config/post-types/main.yaml` are byte-identical (a `page_tabs →
  content_tab → content` sections nesting listing the twelve wired sections; `cta` is
  embedded in block 12, not in the page list — so `blocks/` file count ≠ page list, expected).
- **Demo content.** `DemoImporter`
  (`site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`) ships in the FREE
  plugin, theme-agnostic; `import()`/`remove()`/`isImported()` idempotent. Resolves/creates
  the page by slug `starterkit-showcase` (title "Fieldwork"), seeds tags/author/13
  images/3 posts/1 menu (all marked `_sek_demo_content`), loads
  `demo-content/fixtures/starterkit-showcase.json`, remaps `@@…` tokens, writes
  `_sek_data`. **Invoked via an admin button, not WP-CLI** (`admin_post_sek_import_demo` →
  `DemoContentHandler`; UI in `AdminPages::renderDemoContentPanel()` on the Sections list
  page). Programmatic `wp eval` is possible (no `$_POST` coupling) but no CLI wrapper ships.
- **Docker.** Two independent stacks under `docker/` driven by the root Makefile
  (`SITE ?= premium`). Free: `docker/free-site` → `free.sek.dev.tom-hopkins.com`
  (`wordpress_free_showcase`). Premium: `docker/premium-site` → `sek.dev.tom-hopkins.com`
  (`wordpress_premium_showcase`) — hosts the live showcase at `/starterkit-showcase/`,
  editor post id 4. Commands: `make up SITE=…` / `up-all`, `make permalinks SITE=…` (needed
  on fresh installs), `make wp SITE=… …`, premium theme prep `make composer-theme SITE=premium install`
  + `make npm SITE=premium run build`.
- **Capture discipline.** `agent-browser` (skill under `.claude/skills/agent-browser/`).
  `set media reduced-motion` FIRST (determinism). `agent-browser screenshot <ABSOLUTE path>`
  — repo-relative paths fail silently. `snapshot -i` before interacting; scope wysiwyg with
  `-s`. Live-site reproductions are an agent-browser job, not Playwright (lesson
  `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4).
- **Getting-started feasibility: YES**, reproducible end-to-end against either theme
  (classic is lowest friction). Steps: author `blocks/{handle}.yaml` (+ sibling `.php`, or
  `resources/views/blocks/{handle}.yaml` + `.blade.php` for premium), register the handle in
  `config/post-types/main.yaml`, see it in the editor add-section picker, render on the
  Fieldwork page. Prereqs the walkthrough must state: theme active, `.sek.yml` present,
  plugin active, post-type configured, `_sek_data` seeded (via the demo button), docker up +
  permalinks flushed.

## 4. Brand tokens + Astro/monorepo build fit

- **Token source of truth:** `.context/brand/subjects/wp-component-editor/system/tokens.json`
  (DTCG). **Generator:** `scripts/generate-tokens.mjs` (npm `generate:tokens`),
  CAM16/HCT-hardened via `@material/material-color-utilities@0.4.0`, WCAG-AA gated;
  freshness `scripts/check-tokens-freshness.js` (npm `check:tokens`). Design notes:
  `.context/praxis/research/sek-token-pipeline-tooling.md`.
- **Consumable artifact:** `src/styles/tokens.generated.css` — a single `:root { --sek-* }`
  block (no `@theme`). Emits colour ramps + Material-style semantic layer
  (`--sek-color-{surface,on-surface,primary,…}`, `--sek-color-brand-anchor: #1B3629`), font
  families (`--sek-font-family-display: Bitter, serif`; `-body: Manrope, sans-serif`;
  `-mono: 'Roboto Mono', monospace`), a minor-third type scale (base 18px), weights,
  radii, easings, durations.
- **Reuse pattern to mirror:** the website target lives INSIDE the shared Astro playground
  (`playground/`, `playground/astro.config.mjs`, built via `design:build`), not a standalone
  package. `playground/playground.css` imports `../src/styles/tokens.generated.css` then
  maps a framework `@theme` onto `--sek-*`. **docs-site does the identical thing against
  Starlight's `--sl-*` variables** — but does NOT reuse `playground.css` (unscoped Tailwind
  + irrelevant `determinism.css`).
- **"Light skin" concretely:** import the generated CSS, then override Starlight props —
  `--sl-font` → `--sek-font-family-body`; headings → `--sek-font-family-display`; code →
  mono; `--sl-color-accent*` → green ramp; `--sl-color-bg` → surface; `--sl-color-text` →
  on-surface; `--sl-color-gray-*` → neutral/neutral-variant; borders → outline. Keep default
  layout, sidebar, Pagefind search, asides/badges. Brand pairing authority:
  `.context/brand/subjects/wp-component-editor/system/index.md` (Bitter 500/600 display,
  Manrope 400/600/700 body, Roboto Mono 0.9em; Bitter/Manrope handover at the lg/xl boundary
  = 26px `--sek-font-size-xl`; no italics, emphasis via weight).
- **Build fit:** root `package.json` has NO `workspaces` field — not a workspaces monorepo.
  The playground has no own `package.json` (shares root `node_modules`; `astro@6.4.8`,
  `@tailwindcss/vite@^4` in root devDeps). `.nvmrc` = `v24.9.0`. Main plugin build (Vite)
  outputs to the plugin `dist/`, not repo root. **`docs-site/` carries its own
  `package.json` + `node_modules`, fully isolated**; its install/build/lint wire
  independently and CI invokes them separately.
- **Risks:** (1) verify `@astrojs/starlight` peer range covers `astro@6.4.8` before
  scaffold — a mismatch forces an isolated Astro version (tolerable given isolation). (2)
  Token file reach across the project boundary: `docs-site/` imports
  `../src/styles/tokens.generated.css` by relative path (Netlify checks out the whole repo,
  so it resolves) — freshness owned upstream. (3) Map onto `--sl-*` directly; do not assume
  the playground's Tailwind `@theme` carries over. (4) Starlight is static → Netlify native
  fit; no output collision with the plugin/playground builds. (5) No workspaces → manual dep
  management, wired separately in CI.
