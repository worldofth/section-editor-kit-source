# Generator — ds-2-1: Starlight sidebar for the 7-part spine (dev/editor fork) + stub pages

You are a generator building the documentation site's navigation shell. You replace the placeholder Starlight `sidebar` in `docs-site/astro.config.mjs` with the real seven-part information architecture — forking the developer and content-editor tracks after the shared Core Concepts — and you create a stub MDX page for every entry the sidebar links to, so the whole spine is navigable with no broken links. This is content/config scaffolding: no React, no JSX, no plugin runtime code.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

Phase 1 produced a branded, buildable Starlight shell with a single placeholder sidebar group. This task turns it into the real navigation skeleton: the seven-part spine as sidebar groups, the dev/editor audience fork made visible, and a stub page behind every sidebar link. The content phases fill these stubs in later — Getting Started + Core Concepts (Phase 5, ds-5-1), Defining Sections (Phase 6, ds-6-1), Editing (Phase 7, ds-7-1), Schema Evolution + Reference (Phase 8, ds-8-1), Changelog (Phase 9, ds-9-1) — and **they inherit the page paths you create here**. This task is the canonical path-setter for the docs tree; choose the slugs deliberately.

The deliverable is a navigation shell, not content. Each stub page carries correct frontmatter and one honest placeholder sentence naming the phase that authors its real content. Do not write real documentation prose — that is later phases' work and writing it here would collide with them.

## The seven-part spine (the specification — embedded so this prompt is self-contained)

The IA spine and the dev/editor fork are fixed by the pre-spec plan (`plans/docs-site/plan.md:67-107`, the authoritative source — you may read it at runtime for the fuller intent). Getting Started and Core Concepts are shared ground; the site then forks by audience so neither reader wades through the other's material. The spine, with the recommended kebab-slug leaf under each part:

1. **Getting Started** — `getting-started/`
   - Install (starter-kit path + plugin-only path) → `getting-started/install`
   - Your first section (YAML config + Blade template, end to end) → `getting-started/your-first-section`
2. **Core Concepts** (shared) — `core-concepts/`
   - Sections & fields (section/section-type, field/field-type) → `core-concepts/sections-and-fields`
   - Config as source of truth (no DB drift) → `core-concepts/config-as-source-of-truth`
   - Handles & Blade templates → `core-concepts/handles-and-blade`
   - Reconciliation on mount → `core-concepts/reconciliation`
   - Lost values / Inactive Fields → `core-concepts/lost-values`
   - Global sections (Premium) → `core-concepts/global-sections`
3. **Defining Sections — for developers** — `defining-sections/`
   - Config & YAML reference → `defining-sections/config-and-yaml`
   - Field-types reference (generated) → `defining-sections/field-types`
   - Blade templating & the render pipeline → `defining-sections/render-pipeline`
   - The `.sek.yml` theme opt-in → `defining-sections/sek-yml`
   - Global sections authoring (Premium) → `defining-sections/global-sections-authoring`
   - The `sek` CLI → `defining-sections/cli`
   - Config Editor admin UI → `defining-sections/config-editor`
4. **Editing — for content editors** — `editing/`
   - Composing a page from sections → `editing/composing-pages`
   - Editing field values & conditional visibility → `editing/editing-values`
   - Undo/redo, source (JSON) view, section clipboard → `editing/history-and-clipboard`
   - Working with lost values (Inactive Fields) → `editing/lost-values`
   - Live preview (free) → `editing/live-preview`
5. **Schema Evolution** — `schema-evolution/`
   - Changing a section's config safely → `schema-evolution/changing-config-safely`
   - Per-section migration rules & the dotted-path scheme → `schema-evolution/migration-rules`
   - Reconciliation in depth → `schema-evolution/reconciliation-in-depth`
   - Mass Migration (Premium) → `schema-evolution/mass-migration`
6. **Reference** — `reference/`
   - Configuration reference → `reference/configuration`
   - Field-types catalogue (generated) → `reference/field-types-catalogue`
   - JSON-Schema notes → `reference/json-schema`
   - `.sek.yml` reference → `reference/sek-yml`
   - CLI command reference → `reference/cli`
   - REST endpoints (free + premium, badged) → `reference/rest-endpoints`
7. **Changelog** — `changelog` (a single page, `changelog.mdx`)

The premium-tier surfaces are three wholly-premium features — **Global sections** (Core Concepts), **Global sections authoring** (Defining Sections), and **Mass Migration** (Schema Evolution) — which get a `Premium` sidebar badge (see the badge note below). **REST endpoints** (Reference) is a *mixed* page: it documents both free and premium endpoints, so it does NOT get a whole-entry sidebar badge (that would falsely label the entire REST reference premium); its premium rows are badged in-content when Phase 8 (ds-8-1) authors them, using the ds-2-2 marker.

## Files to create / edit

### 1. Stub MDX pages — `docs-site/src/content/docs/…`

Create one stub `.mdx` per sidebar leaf listed above, at the slugs shown (a slug `getting-started/install` is the file `docs-site/src/content/docs/getting-started/install.mdx`). The existing `docs-site/src/content/docs/index.mdx` is the site landing page — leave it as the home route; do not move it into a part.

Each stub carries Starlight frontmatter and a one-line honest placeholder body:

```mdx
---
title: Install
description: Installing Section Editor Kit — the starter-kit path and the plugin-only path.
---

Placeholder — the Getting Started content is authored in Phase 5 (ds-5-1).
```

Give every stub a real, specific `title` (the human label from the spine) and a `description` that states what the page will cover (one sentence, useful for search/meta). Name the authoring phase correctly in the placeholder sentence per the mapping above (Getting Started + Core Concepts → Phase 5; Defining Sections → Phase 6; Editing → Phase 7; Schema Evolution + Reference → Phase 8; Changelog → Phase 9). Do not invent documentation prose beyond the single placeholder line.

You may optionally add a part-level landing `index.mdx` per directory (e.g. `getting-started/index.mdx`) if you wire a group landing link — but it is not required; leaf stubs are what the sidebar links to. Do not create part-index pages that nothing links to.

### 2. The sidebar config — `docs-site/astro.config.mjs`

Replace the placeholder `sidebar` (currently the single `Start Here → Introduction` group) with the seven-part spine. Use one sidebar group per part, in spine order, each group's `items` listing that part's leaves in the order above.

**Make the dev/editor fork visible.** Parts 3 and 4 must read unambiguously as the two audience tracks — carry the "for developers" / "for content editors" distinction in the group labels (e.g. `Defining Sections · For developers` and `Editing · For content editors`, or Starlight's equivalent). The reader should see at a glance where the shared ground ends and the fork begins.

**Confirm the exact sidebar API against the installed Starlight version's live docs** (resolved version is `@astrojs/starlight@0.42.0` — verify at runtime; do not trust memory, the sidebar config shape drifts between Starlight versions). Specifically confirm: the internal-link item shape (`{ label, slug }` vs `{ label, link }`), the group shape (`{ label, items: [...] }`), and whether you prefer explicit `items` or `autogenerate: { directory }` per group. Explicit `items` is recommended here because the labels and the fork framing are bespoke, but if the installed version's idiom favours autogenerate, use it and document the choice — either way every stub above must resolve to a sidebar entry and every sidebar entry must resolve to a stub.

**Premium badging in the sidebar (in scope, config-level).** Starlight supports a native per-item `badge` on sidebar entries. Apply a `Premium` badge to the three wholly-premium entries named above — Global sections, Global sections authoring, Mass Migration — using Starlight's native sidebar `badge` field (confirm its exact shape — string vs `{ text, variant }` — against the 0.42 docs). Do NOT badge the REST endpoints entry: it is a mixed free+premium page, and a whole-entry badge would falsely label the entire REST reference premium; its premium endpoints are badged in-content by Phase 8, not at the nav level. This is the config-level tier label and is squarely in this task's scope (you are editing the sidebar). The in-content Premium badge/aside idiom used *inside* MDX pages is a separate deliverable (ds-2-2) — do not build a component here; only use Starlight's built-in sidebar badge. The badge is a product-tier label only: it says "this is in the premium download" and nothing about build flags, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or licensing.

Do not touch `customCss` (ds-1-2 owns the skin), do not add a `site` key (ds-1-3 / Phase 9 own that — a build-time sitemap WARN about the missing `site` option is expected and is NOT your concern), and do not add the field-reference integration (Phase 3). Keep the diff to the `sidebar` value plus the new stub files.

## Predecessor Output — the live state you build on

Phase 1 (ds-1-1 scaffold, ds-1-2 skin, ds-1-3 deploy) has already run. Read the current state of these files before editing — do not assume the plan's predicted contents:

- **`docs-site/astro.config.mjs`** — currently registers `starlight({ title: 'Section Editor Kit', customCss: ['./src/styles/skin.css'], sidebar: [ { label: 'Start Here', items: [{ label: 'Introduction', slug: 'index' }] } ] })`. The `sidebar` array is the single thing you replace. `customCss` is already wired (ds-1-2) — leave it. There is no `site` key yet.
- **`docs-site/src/content.config.ts`** — the content-collection config lives at `src/content.config.ts` (the newer Astro location, NOT `src/content/config.ts`); it defines the `docs` and `i18n` collections via Starlight's loaders. You do not edit it — your stubs are ordinary docs-collection entries under `src/content/docs/`.
- **`docs-site/src/content/docs/index.mdx`** — the existing stub landing page (`title: Section Editor Kit`). It is the home route (`slug: index`); keep it.
- **No `src/pages/` directory exists.** Starlight routes entirely through the `docs` content collection. Your stubs go under `src/content/docs/`.
- **Isolated sub-package.** `docs-site/` carries its own `node_modules` and `package-lock.json` (resolved `astro@7.3.2`, `@astrojs/starlight@0.42.0` — an isolated version, a pre-approved A5 deviation from Phase 1). If `docs-site/node_modules` is absent in your session, run `cd docs-site && npm install` before building.

## Lesson — `astro-underscore-prefix-excludes-pages-routing` (weight 3)

Astro silently drops any `_`-prefixed path segment under `src/pages/` from routing (its private-page convention) — such a page builds zero routes and 404s with no error. This does **not** apply to `src/content/docs/` (where all your stubs live) or `src/components/`. For this task the lesson is a forward-looking guardrail: keep every stub under `src/content/docs/`, and do not introduce any `_`-prefixed routed page under `src/pages/` (which does not exist here and you should not create). Placing a stub in a `_`-prefixed routed location is the failure this lesson prevents; your content-collection stubs are immune, so simply keep them there.

## How to work

- **Read before writing.** Read `docs-site/astro.config.mjs`, `docs-site/src/content.config.ts`, and `docs-site/src/content/docs/index.mdx` at the start (the live files are authoritative — no static snapshots are staged). Optionally read `plans/docs-site/plan.md:67-107` for the fuller IA intent.
- **Confirm the Starlight sidebar API from the live 0.42 docs**, not from memory (WebFetch the Starlight sidebar / configuration reference for the installed version). The item/group/badge shapes drift between versions.
- **Build to verify locally** before handing off: `cd docs-site && npm install` (if needed) then `cd docs-site && npm run build`. Confirm the build exits 0 and that every leaf slug emitted a route in `docs-site/dist/` (each stub becomes a directory with an `index.html`). A sidebar entry pointing at a slug with no stub is a build error in Starlight — resolve it before handoff.
- **Keep the diff single-purpose.** Only the `sidebar` value in `astro.config.mjs` and the new stub files. No skin edits, no `site` key, no integration wiring, no real content prose.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F` for literal-brace/metacharacter matches).

## Acceptance-gate self-checks (run before declaring done)

1. `cd docs-site && npm run build` exits 0 and produces `docs-site/dist/` with a built route for every leaf slug (spot-check a few: `dist/getting-started/install/index.html`, `dist/reference/rest-endpoints/index.html`, `dist/changelog/index.html`).
2. Every sidebar entry resolves — no Starlight "slug not found" build errors, no 404s. The count of leaf sidebar items equals the count of new stub files.
3. The dev/editor fork is visible in the sidebar group labels (Parts 3 and 4 read as the two audience tracks).
4. The three wholly-premium entries (Global sections, Global sections authoring, Mass Migration) carry a native Starlight `Premium` sidebar badge; the REST endpoints entry does NOT (it is a mixed page).
5. `git status` shows only the `astro.config.mjs` edit and the new stub tree under `docs-site/src/content/docs/` (plus task-bookkeeping artefacts) — no skin/deploy/integration changes, nothing under `docs-site/node_modules/` or `docs-site/dist/`.

## Boundaries

You do not run the project's other validation gates (type-check/lint/test/php-test/build/browser) — none cover the isolated docs package. You do not build the in-content Premium component (ds-2-2). You do not author real documentation content (Phases 5–9). You do not add the `site` key or the field-reference integration. You do not write progress entries, update task status, or run git staging/commit commands. You do not spawn sub-agents.

## Process reflection

After completing the work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Starlight sidebar-API lookups, build failures on missing stubs, npm install), not on what you built.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the sidebar spine + fork, the stub tree (count of pages, the path convention), and the sidebar Premium badges.
2. **Files changed** — paths with a one-line description each; note the canonical page-path convention the content phases inherit.
3. **Deviations** — any slug refinements from the recommended tree, any sidebar-mechanism choice (explicit items vs autogenerate) that departs from the recommendation, or the badge shape resolved against the live docs. "None" if it matched the recommended tree exactly.
4. **Lessons applied** — for `astro-underscore-prefix-excludes-pages-routing`, state how the stubs' placement under `src/content/docs/` (and the absence of any `_`-prefixed routed page) reflects it.
