# Implementation Plan: Docs Site (SEK documentation on Astro + Starlight)

**Spec**: `.context/praxis/specs/docs-site/spec.md`
**Created**: 2026-09-11
**Complexity**: 16hr (multi-phase; ~13 tasks across 9 phases)

## Approach

We are building a new top-level `docs-site/` Astro + Starlight project — an isolated
sub-package with its own `package.json`, `node_modules`, and vitest — deployed to Netlify.
The engineering spine is small (scaffold + skin + deploy, the field-types generator, the
capture manifest); the bulk of the work is content authoring across a seven-part
information architecture. The centre of gravity is drift-resistance: the field-types
reference is generated from the committed `section.schema.json`, screenshots carry a
reproducible-recipe manifest, and the brand skin reuses the canonical token source rather
than re-deriving it.

We isolate `docs-site/` as its own package because:
- The repo is **not** an npm-workspaces monorepo (root `package.json` has no `workspaces`
  field), so a nested project must carry its own dependency tree.
- There is a direct in-repo precedent: `cli/` is a fully independent sub-package
  (`cli/package.json:1-17`, own `vitest`), delegated from root via
  `package.json:23-24` (`build:cli`, `test:cli` = `cd cli && ...`). `docs-site/` mirrors
  this with `docs:build` / `docs:test` root delegate scripts.
- Starlight emits static output, a native fit for Netlify, and does not collide with the
  plugin Vite build (which outputs to the plugin `dist/`).

The field-types generator is an **Astro integration** wrapping a pure, unit-tested
generation module. The integration hooks Astro's build lifecycle so the generated MDX
fragments are (re)emitted on both `astro build` and `astro dev`, landing in a segregated
`_generated` directory that hand-authored pages import. The parse-and-emit logic lives in
a plain ESM module with exported pure functions guarded by an `import.meta.url`
main-module check, mirroring the testable-module discipline of `scripts/generate-tokens.mjs:419-448,488-495`;
a freshness check modelled on `scripts/check-schema-freshness.js` guards against a stale
committed input. The generator reads `section.schema.json` (a `oneOf` discriminated union,
`section.schema.json:582`), which already contains every field type including
`global-section` as an arm generated from the TS `FieldType` union; edition-awareness is a
one-entry premium allowlist (`['global-section']`), not a second source.

The brand skin imports the committed token CSS by relative path and maps Starlight's
documented `--sl-*` theme variables onto the `--sek-*` custom properties emitted by
`src/styles/tokens.generated.css`. Because `docs-site` **builds** with the whole repo
checked out (Netlify checks out everything, then serves only the static output), the
relative `@import` inlines the tokens at build time — no committed token mirror is needed.

### Alternatives Considered

- **Generator as a standalone prebuild script** (`node gen.mjs && astro build`): Rejected —
  for an Astro-native project an integration regenerates on `astro dev` too, keeps
  generation to one build command, and integrates with the content collection; the pure
  testable module + freshness check (the only real advantages of a standalone script) are
  retained inside the integration wrapper regardless.
- **Committed verbatim token mirror in `docs-site/`** (the WordPress-theme pattern at
  `site/web/app/themes/starterkit/resources/css/tokens.css`): Rejected — the themes mirror
  because a deployed theme cannot reach the repo `src/` at runtime; `docs-site` builds with
  the full repo present, so a relative import inlines the tokens with zero drift risk.
- **npm workspaces to hoist `docs-site/` deps**: Rejected — the repo is deliberately not a
  workspaces monorepo; converting it is out of scope and would touch the plugin/CLI builds.

## Implementation Phases

### Phase 1: Scaffold + skin + deploy

**Goal**: A branded, deployable Starlight shell.
**Complexity**: 4hr
**Dependencies**: None

**Tasks**:
1. **ds-1-1**: Scaffold `docs-site/` as an isolated Astro + Starlight sub-package.
   - Files: create `docs-site/package.json`, `docs-site/astro.config.mjs`,
     `docs-site/tsconfig.json`, `docs-site/src/content/docs/` (Starlight content root),
     `docs-site/vitest.config.ts`; edit root `package.json` scripts to add `docs:build`
     (`cd docs-site && npm run build`) and `docs:test` (`cd docs-site && npm test`).
   - Pattern: Follow the isolated sub-package + root-delegate pattern of `cli/package.json:1-17`
     and root `package.json:23-24` (`build:cli`/`test:cli`).
   - **Version gate (do first)**: verify `@astrojs/starlight`'s peer-dependency range covers
     the repo's pinned `astro@6.4.8` (root `package.json:79`). If it does not, pin
     `docs-site` to the Starlight-compatible Astro version — acceptable because the package
     is isolated. Record the resolved versions in the task handoff.
   - Validation: `cd docs-site && npm run build` (Starlight builds a stub site);
     `cd docs-site && npm test` (vitest runs, even if only a smoke test initially).
   - Generator template: `coding/general.md` — package/build/config scaffolding, no React/JSX.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `cli/package.json` — isolated sub-package with own vitest (the pattern to mirror)
     - `package.json` — root scripts (add `docs:*` delegates here; Astro pin at line 79)
     - `.nvmrc` — Node `v24.9.0`
     - `.context/praxis/specs/docs-site/spec.md` — the spec (A5 version-gate assumption)

2. **ds-1-2**: Brand skin — light Starlight theme override.
   - Files: create `docs-site/src/styles/skin.css` (imports the token CSS + maps `--sl-*`),
     wire it into `docs-site/astro.config.mjs` via Starlight's `customCss`.
   - Pattern: relative `@import "../../src/styles/tokens.generated.css"` (adjust `../` depth
     to the file's location), then map Starlight variables to token names — accent →
     `--sek-color-primary` (`tokens.generated.css` line 41), `--sl-color-bg` →
     `--sek-color-surface` (line 35), `--sl-color-text` → `--sek-color-on-surface` (line 36),
     grays → the `--sek-color-neutral-*` ramp (lines 27-34), `--sl-font` →
     `--sek-font-family-body` (Manrope, line 63), heading font → `--sek-font-family-display`
     (Bitter, line 62), code font → `--sek-font-family-mono` (Roboto Mono, line 64).
   - Note: the generated file ships the light scheme only; do not assume a dark ramp exists.
     Confirm exact `--sl-*` names against Starlight's theming docs during the task (WebFetch).
   - Validation: `cd docs-site && npm run build`; visually confirm brand fonts/colours via a
     local `astro dev` or a screenshot.
   - Generator template: `coding/general.md` — CSS/config, no React.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `src/styles/tokens.generated.css` — the authoritative `--sek-*` names to map from
     - `.context/praxis/research/docs-site-research.md` — §4 mapping guidance (do NOT reuse
       `playground.css`; map onto `--sl-*` directly)

3. **ds-1-3**: Netlify deploy pipeline.
   - Files: create `docs-site/netlify.toml` (base directory, build command
     `npm run build`, publish `dist/`); document the placeholder Netlify subdomain in the
     task handoff. Custom-domain binding (`docs.sectioneditorkit.com` or similar) is deferred
     until the domain is purchased.
   - Pattern: standard Astro-on-Netlify static deploy; confirm the current Netlify + Astro
     deploy config via WebFetch of Astro's Netlify deployment guide.
   - Validation: `cd docs-site && npm run build` produces `docs-site/dist/`; a Netlify deploy
     preview renders the stub site (or a documented dry-run if the Netlify site is not yet
     connected).
   - Generator template: `coding/general.md` — deploy config.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `docs-site/package.json` (from ds-1-1) — the build script Netlify invokes
     - `.context/praxis/specs/docs-site/spec.md` — deferred-domain note

**Gotchas**:
- Astro silently drops `_`-prefixed path segments under `src/pages/` from routing (lesson
  `astro-underscore-prefix-excludes-pages-routing`). The `_generated` fragment dir must live
  where it is *imported*, not routed — keep it out of `src/content/docs/` routed space, or
  under a `components/`-style dir, so its underscore does not silently 404 a page.
- Netlify builds from a base directory; the relative token import resolves because Netlify
  checks out the whole repo before building `docs-site/`.

### Phase 2: IA + navigation shell

**Goal**: The seven-part sidebar with the dev/editor fork and a Premium badge idiom.
**Complexity**: 3hr
**Dependencies**: Phase 1

**Tasks**:
1. **ds-2-1**: Sidebar config + stub pages for all seven parts.
   - Files: edit `docs-site/astro.config.mjs` Starlight `sidebar` config; create stub MDX
     pages under `docs-site/src/content/docs/` for Getting Started, Core Concepts, Defining
     Sections (dev), Editing (editor), Schema Evolution, Reference, Changelog.
   - Pattern: Starlight `sidebar` groups; the seven-part spine and dev/editor fork are
     specified in `plans/docs-site/plan.md:67-107`.
   - Validation: `cd docs-site && npm run build`; every sidebar entry resolves to a page
     (no 404s), verified via built output or `astro dev`.
   - Generator template: `coding/general.md` — content/config scaffolding.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `plans/docs-site/plan.md` — §4 the IA spine (lines 67-107)
     - `docs-site/astro.config.mjs` (from Phase 1)

2. **ds-2-2**: Reusable `Premium` badge/aside component (product-tier label).
   - Files: create `docs-site/src/components/Premium.astro` (or a documented Starlight
     `<Badge>`/`<Aside>` usage convention).
   - Pattern: Starlight `Badge`/`Aside` components; the badge is a product-tier label only —
     no build/implementation exposition (spec Requirements).
   - Validation: `cd docs-site && npm run build`; the component renders on a test page.
   - Generator template: `coding/general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/docs-site-research.md` — §2 (what premium surfaces exist;
       document tier, not machinery)

**Gotchas**:
- Keep the badge purely referential; the spec forbids describing feature-flag groups,
  `global.yaml` gating, or the absence of a licensing layer.

### Phase 3: Field-types reference generator

**Goal**: A build-time generator that emits per-field-type option tables from source.
**Complexity**: 6hr
**Dependencies**: Phase 1

**Tasks**:
1. **ds-3-1**: The generator (Astro integration + pure module + freshness check).
   - Files: create `docs-site/src/lib/field-reference/generate.mjs` (pure exported
     functions), `docs-site/src/lib/field-reference/generate.test.ts` (vitest),
     `docs-site/src/lib/field-reference/integration.mjs` (thin Astro integration wrapping the
     module), and a `docs-site/scripts/check-field-reference.mjs` freshness guard; wire the
     integration into `docs-site/astro.config.mjs` `integrations:`.
   - Input: `site/web/app/plugins/section-editor-kit/schemas/section.schema.json` —
     `SectionConfigField` is a `oneOf` at `section.schema.json:582` (NOT `anyOf`); each arm
     pins `"type": {"const": "..."}` (e.g. `select` at `:1405-1407`) and may reference a
     per-type options definition (`SelectFieldOptions` at `:4514-4547`). Walk each arm's full
     `properties`, subtract the common `BaseFieldConfig` props, and include non-`options`
     config props (`children`, `sections`, `hidden`, `shortcode`, `tabs`, `repeater`).
   - Coverage: emit one MDX fragment per field type into a segregated `_generated` dir with
     a do-not-edit header; cover every field type (43 at authoring — verify live against the
     `ALL_KNOWN_FIELD_TYPES` set, `src/components/fields/FieldRenderer.tsx:148-162`, and the
     `COMMON_OPTION_HANDLES` list `:166-172` for props to subtract). Mark `global-section`
     Premium via a one-entry allowlist. Roughly eleven optionless types emit a header-only
     fragment (page carried by hand prose).
   - Pattern: testable-pure-module discipline of `scripts/generate-tokens.mjs:419-448`
     (`computeArtifacts`) + `:488-495` (`import.meta.url` main guard); freshness-check
     structure of `scripts/check-schema-freshness.js` (regenerate to temp, deep-compare,
     `exit(1)` on drift).
   - Validation: `cd docs-site && npm test` (unit tests cover an option-bearing type
     [`select`, asserting descriptions + enum survive], an optionless type, and a
     non-`options` type [`children`, asserting inline props captured and base props
     subtracted]); `cd docs-site && npm run build` (integration emits fragments; site builds).
   - Generator template: `coding/general.md` — ESM build/codegen module + Astro integration,
     no React/JSX.
   - Evaluator template: `evaluator/prompt.md` — runs the docs-site vitest suite + build.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/schemas/section.schema.json` — the input
       (SectionConfigField `oneOf` :582; select arm :1405-1424; SelectFieldOptions :4514-4547)
     - `src/components/fields/FieldRenderer.tsx` — ALL_KNOWN_FIELD_TYPES (:148-162),
       COMMON_OPTION_HANDLES (:166-172)
     - `scripts/generate-tokens.mjs` — pure-module + main-guard discipline (:419-448, :488-495)
     - `scripts/check-schema-freshness.js` — freshness-check pattern to mirror
     - `site/web/app/plugins/section-editor-kit-pro/configs/field-types/global-section.yaml` —
       the one premium field (edition-awareness + hand-prose material)
     - `.context/praxis/research/docs-site-research.md` — §1 (generator design notes)

2. **ds-3-2**: Field-type page template that includes a generated fragment under hand prose.
   - Files: create one worked field-type page (e.g.
     `docs-site/src/content/docs/reference/field-types/select.mdx`) that imports the
     `_generated/select` fragment beneath hand-authored intro prose; document the
     include mechanism for the remaining pages.
   - Pattern: MDX component/fragment import in Astro/Starlight (confirm the exact mechanism
     via WebFetch of Starlight MDX docs); the intro-prose-then-generated-table shape is the
     spec's page template.
   - Validation: `cd docs-site && npm run build`; the page renders prose + the generated
     table.
   - Generator template: `coding/general.md` — MDX/content.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - the `_generated` output dir from ds-3-1
     - `.context/praxis/specs/docs-site/spec.md` — page-composition requirement

**Gotchas**:
- The union is `oneOf`, not `anyOf` — a generator keyed on `anyOf` finds nothing.
- Do not follow `options.$ref` alone — several types carry config outside `options`.
- The committed schema must be fresh; freshness is enforced upstream by `npm run check:schema`.
  The docs freshness check guards only that the docs generator's own output matches its
  committed input, not that the schema is regenerated.

### Phase 4: Screenshot manifest + recipe + first capture pass

**Goal**: A reproducible capture system and a first full set of screenshots.
**Complexity**: 5hr
**Dependencies**: Phase 1

**Tasks**:
1. **ds-4-1**: Manifest schema + reproducible-recipe doc.
   - Files: create `docs-site/src/assets/screenshots/manifest.yaml` (per-capture: `id`,
     `description`, `source` [url, viewport, selector, reduced-motion], `path`, `consumedBy`)
     and a short `docs-site/src/assets/screenshots/RECIPE.md`.
   - Pattern: the draft manifest set is enumerated in `plans/docs-site/plan.md:138-152`.
   - Validation: the manifest parses (YAML lint) and covers the draft set.
   - Generator template: `coding/general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `plans/docs-site/plan.md` — §6 manifest draft (lines 124-152)
     - `.context/praxis/config/commands.json` — `browser-testing.screenshot` discipline

2. **ds-4-2**: First capture pass, both showcase stacks.
   - Files: capture PNGs into `docs-site/src/assets/screenshots/` per the manifest.
   - Environment: bring up both stacks — `make up SITE=free` (`free.sek.dev.tom-hopkins.com`)
     and `make up SITE=premium` (`sek.dev.tom-hopkins.com`, Fieldwork already seeded at post 4);
     the premium theme needs a build (`make composer-theme SITE=premium install`,
     `make npm SITE=premium run build`). Seed/verify demo content via the admin button if
     needed (`AdminPages.php:963-999`, wired at `section-editor-kit.php:83`).
   - Discipline: `agent-browser set media reduced-motion` FIRST; `agent-browser screenshot
     --full <ABSOLUTE path>` (the `--full`/`-f` flag before the path; NEVER `--full-page`;
     NEVER a repo-relative path — both fail silently, per `commands.json`
     `browser-testing.screenshot`); `snapshot -i` before interacting; scope wysiwyg with `-s`.
   - Validation: every manifest entry resolves to a present, non-empty PNG at its recorded
     recipe (a small check script or manual audit).
   - Generator template: `coding/general.md` — capture orchestration, not app code.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `docs-site/src/assets/screenshots/manifest.yaml` (from ds-4-1)
     - `.context/praxis/config/commands.json` — screenshot flags, wp-login-flow, site domains
     - `.claude/skills/agent-browser/references/commands.md` — agent-browser reference
     - `.context/praxis/research/docs-site-research.md` — §3 (capture environment)

**Gotchas**:
- Live-site reproductions are an agent-browser job, not Playwright (lesson
  `live-user-reproductions-belong-to-agent-browser-not-playwright`).
- Run this repo's captures against one stack at a time to avoid the shared-docker race.

### Phase 5: Content — Getting Started + Core Concepts

**Goal**: The shared ground, with the getting-started walkthrough validated live.
**Complexity**: 4hr
**Dependencies**: Phase 2

**Tasks**:
1. **ds-5-1**: Author Getting Started + Core Concepts; validate the "your first section"
   walkthrough live against `starterkit-classic`.
   - Files: content under `docs-site/src/content/docs/getting-started/` and
     `.../core-concepts/`.
   - Walkthrough reference: a section is a `blocks/<handle>.yaml` + `blocks/<handle>.php` pair
     (worked example `site/web/app/themes/starterkit-classic/blocks/hero.yaml` +
     `hero.php`), registered by adding the handle to the `sections:` list in
     `.../config/post-types/main.yaml:14-27`; the theme opt-in is `.sek.yml` (`sections: blocks`,
     `postTypes: config/post-types`). Prereqs the prose must state: theme active, `.sek.yml`
     present, plugin active, post-type configured, docker up + `make permalinks`, Fieldwork
     seeded.
   - Validation: reproduce the walkthrough live via agent-browser against
     `free.sek.dev.tom-hopkins.com` — author a throwaway section, confirm it appears in the
     editor add-section picker and renders on the page. **Do not commit the throwaway section
     into the showcase theme**; revert any fixture edit by hand (Read+Edit), per lesson
     `fixture-isolation-for-round-trip-tests` (browser-path clause).
   - Generator template: `coding/general.md` — content authoring.
   - Evaluator template: `evaluator/prompt.md` — includes the live agent-browser scenario.
   - Context files:
     - `site/web/app/themes/starterkit-classic/blocks/hero.yaml` + `hero.php` — worked section
     - `site/web/app/themes/starterkit-classic/config/post-types/main.yaml` — handle registration
     - `site/web/app/themes/starterkit-classic/.sek.yml` — theme opt-in
     - `README.md` — Core Concepts source material
     - `.context/praxis/config/commands.json` — docker + login + permalinks

**Gotchas**:
- The getting-started validation writes to the showcase theme on disk; treat it as a
  throwaway and revert (fixture-isolation).

### Phase 6: Content — Defining Sections (dev track)

**Goal**: The developer reference, including field-type pages over the generated tables.
**Complexity**: 8hr (likely split by `create-tasks`)
**Dependencies**: Phase 2, Phase 3

**Tasks**:
1. **ds-6-1**: Author the dev track — config/YAML reference, field-type pages (hand prose +
   included generated fragments for all types), Blade/PHP render pipeline (`sekAttr`,
   helpers, shortcode pass-through), the `.sek.yml` opt-in, global-sections authoring
   (Premium), the `sek` CLI, and the Config Editor admin UI.
   - Files: content under `docs-site/src/content/docs/defining-sections/` and the field-type
     reference pages consuming ds-3-1's `_generated` fragments.
   - Pattern references: render pipeline in
     `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php`; the live-preview
     fidelity/`sekAttr` contract in
     `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`; CLI commands
     under `cli/commands/`; the Config Editor admin UI in `AdminPages.php`.
   - Validation: `cd docs-site && npm run build`; editorial review; every field type has a page.
   - Generator template: `coding/general.md` — content authoring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - the `_generated` fragments (from ds-3-1)
     - `README.md` — §"WordPress Plugin", §"Section Config Format", §"CLI"
     - `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`
     - `cli/commands/` — CLI command surface
     - `.context/praxis/research/docs-site-research.md` — §1 (field types), §2 (premium)

**Gotchas**:
- Cite field-type counts as verified snapshots (43 at authoring) or set-references, not
  stale numbers (README says 32).

### Phase 7: Content — Editing (editor track)

**Goal**: The content-editor reference.
**Complexity**: 4hr
**Dependencies**: Phase 2

**Tasks**:
1. **ds-7-1**: Author the editor track — composing a page from sections, editing values +
   conditional visibility, undo/redo + source (JSON) view + section clipboard, lost values
   (Inactive Fields), live preview (free).
   - Files: content under `docs-site/src/content/docs/editing/`.
   - Pattern references: undo/redo in `src/lib/historyManager.ts`; the section list/DnD in
     `src/components/ComponentList.tsx`; reconciliation/lost-values in
     `src/lib/sectionsDataLayer.ts`; live preview in the README §"Live Preview".
   - Validation: `cd docs-site && npm run build`; editorial review; screenshots from Phase 4
     wired in.
   - Generator template: `coding/general.md` — content authoring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `README.md` — §"Architecture" (history, reconciliation), §"Live Preview"
     - `docs-site/src/assets/screenshots/manifest.yaml` — which shots this track consumes

### Phase 8: Content — Schema Evolution + Reference

**Goal**: The evolution guide and the consolidated reference.
**Complexity**: 4hr
**Dependencies**: Phase 2, Phase 3

**Tasks**:
1. **ds-8-1**: Author Schema Evolution (safe config change, per-section migration + the
   dotted-path scheme, reconciliation in depth, Mass Migration [Premium]) and Reference (the
   configuration reference, the generated field-types catalogue, JSON-Schema notes, the
   `.sek.yml` reference, the CLI reference, REST endpoints free + premium badged).
   - Files: content under `docs-site/src/content/docs/schema-evolution/` and
     `.../reference/`.
   - Pattern references: reconciliation in `src/lib/sectionsDataLayer.ts` and the
     `reconciliation-flow` diagram; the verified premium admin surfaces + 14 REST endpoints
     in `.context/praxis/research/docs-site-research.md` §2 (badge the premium ones as tier).
   - Validation: `cd docs-site && npm run build`; editorial review; REST endpoint list
     cross-checked against the research doc.
   - Generator template: `coding/general.md` — content authoring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/docs-site-research.md` — §1 (catalogue), §2 (premium REST)
     - `src/lib/sectionsDataLayer.ts` — reconciliation source
     - `.context/praxis/diagrams/architecture/reconciliation-flow.md` — reconciliation flow
     - `README.md` — §"Reconciliation", §"JSON Schemas"

### Phase 9: Changelog + consistency + deploy verify

**Goal**: Final page, consistency sweep, production deploy.
**Complexity**: 2hr
**Dependencies**: Phases 5, 6, 7, 8

**Tasks**:
1. **ds-9-1**: Hand-curated Changelog page, a badging/consistency sweep across all parts, and
   production deploy verification.
   - Files: create `docs-site/src/content/docs/changelog.mdx` (hand-curated; no
     generated-from-git for v1); sweep all pages for consistent Premium badging and
     cross-links.
   - Validation: `cd docs-site && npm run build`; a production Netlify deploy renders; a
     link/consistency check passes.
   - Generator template: `coding/general.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - all content pages (from Phases 5-8)
     - `docs-site/netlify.toml` (from ds-1-3)
   - **Carry-forward debt — intentionally-unlinked demo pages (from Phase 2 & 3 reviews;
     ds-3-review finding L2).** The consistency sweep MUST disposition two routable-but-unlinked
     reference pages that earlier phases deliberately built without wiring them into the sidebar
     (each carries an in-page "unlinked page" note; neither is an accident):
     1. `docs-site/src/content/docs/reference/field-types/select.mdx` — the ds-3-2 include-mechanism
        proof (hand prose + an *included* generated fragment + the reusable include recipe).
     2. `docs-site/src/content/docs/premium-badge-demo.mdx` — the ds-2-2 Premium tier-label demo.
     Decision owed at ds-9-1: for **each** page, choose **promote** (wire into the sidebar as a real
     page), **relocate** (move/fold its content into a linked page), or **delete** (remove once its
     mechanism/demo value is spent). Do not leave either page unlinked-and-undecided past Phase 9 —
     resolving them is exactly what this sweep inherits. Confirm the live paths at sweep time (they
     may have moved once the Phase 5-8 content lands).

### Phase 9.5: Post-review content completion (human-review insertion)

Inserted after the Phase-9 review to discharge content/asset gaps the earlier phases and the
Phase-9 review surfaced — not part of the original ~13-task plan above. Eight tasks
(ds-9.5-1 … ds-9.5-8): CLI packaging + invocation-model correction, getting-started scope
hygiene, Blade/PHP synced code tabs, screenshot capture completion, two screenshot-wiring
passes, the home landing page, and a source-path & build-internal scrub. Closed by
ds-9.5-review (APPROVE).

### Phase 10: Post-review remediation (human-review insertion)

Inserted after a human review of the deployed docs site and the running plugin. A MIXED phase
(unlike the docs-only Phases 5–9.5): seven tasks spanning product code, docs, captures, an
Astro integration, a CLI rename, and a page removal — ds-10-1 gates the edit-screen takeover
on `hasConfig()` so an unconfigured post type keeps its native editor (paired ±PHPUnit test +
agent-browser reproduction); ds-10-2 makes the per-post-type opt-in explicit in the docs;
ds-10-3 documents the `global.yaml`-in-`config/post-types/` enablement and adds global-section
captures; ds-10-4 adds an image lightbox; ds-10-5 recaptures too-broad shots and reconciles
the manifest; ds-10-6 renames the CLI entrypoint `bin.js` → `sek-cli.js`; ds-10-7 removes the
app-internal REST reference page (endpoint security hardening deferred to
`plans/rest-security-hardening.md` for a future spec). Reviewed by ds-10-review; the full-spec
review `ds-review-full` follows.

## Diagram Impact

No existing diagram changes — `docs-site/` is additive documentation and does not alter any
runtime flow. The eleven architecture diagrams and two preview diagrams under
`.context/praxis/diagrams/` are unaffected; the docs *describe* them, they do not modify
them.

Optional new prescriptive diagrams (assignable by `create-tasks`, not required):
- Field-reference generation flow (committed `section.schema.json` → Astro integration →
  `_generated` MDX → included into hand pages) — would sit with ds-3-1.
- Capture pipeline (docker stacks → agent-browser recipe → manifest → consuming pages) —
  would sit with ds-4-2.

## Lesson Suggestions

- **Phase 1**: `astro-underscore-prefix-excludes-pages-routing` (weight 3) — Astro drops
  `_`-prefixed segments from `src/pages/` routing; the `_generated` dir and any non-routed
  fragment must be placed as imported assets, not routed pages, or a page silently 404s.
- **Phase 3**: `schema-generation-invariant` (weight 3) — treat the generated MDX as a
  script-emitted artefact guarded by a freshness check; run the generator, never hand-edit
  the `_generated` output. `enumerate-then-reconcile-for-completeness-contracts` (weight 3) —
  the "every field type has a page" claim is a completeness contract; enumerate the distinct
  field types independently (against `ALL_KNOWN_FIELD_TYPES`) and reconcile each to a page,
  rather than trusting an inventory.
- **Phase 4**: `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) —
  captures against the live showcase are an agent-browser job, not Playwright.
- **Phase 5**: `fixture-isolation-for-round-trip-tests` (weight 5, browser-path clause) — the
  live getting-started validation writes to the showcase theme on disk; treat it as
  throwaway and hand-revert; expect a `git checkout` denial from the destructive-git
  classifier.
- **Cross-cutting**: `test-failures-never-out-of-scope` (weight 5) — any red validation gate
  (docs-site build/lint/test) fails the task; never pass a task with a red gate, even a
  "baseline" one.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase — e.g. `cli/package.json:1-17`,
  `section.schema.json:582,1405-1424,4514-4547`, `scripts/generate-tokens.mjs:419-448,488-495`,
  `AdminPages.php:963-999`, `starterkit-classic/config/post-types/main.yaml:14-27`.
- [x] No placeholders or TODOs — every task names concrete files to create/edit and a concrete
  pattern to follow.
- [x] Every task has an executable validation command — `cd docs-site && npm run build`,
  `cd docs-site && npm test`, live agent-browser scenarios with the exact stack URL.
- [x] Integration points mapped — root `package.json:23-24` delegate pattern; Starlight
  `sidebar`/`customCss`/`integrations` in `docs-site/astro.config.mjs`; the schema input path.
- [x] Gotchas documented with mitigation — `oneOf` not `anyOf`; underscore routing; screenshot
  flag/path silent failures; fixture isolation; concurrent-docker race.
- [x] External dependencies versioned — `astro@6.4.8` (root pin), `@astrojs/starlight`
  peer-range verified in ds-1-1 before pinning; Node `v24.9.0` (`.nvmrc`).
- [x] Edge cases listed — optionless field types (header-only fragment), non-`options` config
  props (`children`/`tabs`/etc.), `global-section` premium allowlist, light-scheme-only tokens.
- [x] Template selections have rationale — all `coding/general.md` (build/config/codegen/content;
  no React/JSX anywhere in `docs-site/`), evaluator always `evaluator/prompt.md`.
- [x] Context files reference actual codebase paths — every task lists real paths.

## Codebase Patterns Identified

- **Isolated sub-package**: `cli/` (`cli/package.json:1-17`) delegated from root
  (`package.json:23-24`) — the model for `docs-site/`.
- **Source→artefact codegen with freshness gate**: `scripts/generate-tokens.mjs`
  (pure `computeArtifacts` :419-448, main-guard :488-495) + `scripts/check-schema-freshness.js`
  (regenerate-to-temp + deep-compare + `exit(1)`).
- **Token consumption**: import `src/styles/tokens.generated.css` and map framework vars onto
  `--sek-*` (relative import works at build with the full repo present).
- **Section authoring contract**: `blocks/<handle>.yaml` + template pair + handle registered in
  `config/post-types/main.yaml`; theme opt-in via `.sek.yml`.
- **Demo seeding**: admin-button seam `AdminPages.php:963-999` wired at
  `section-editor-kit.php:83` (no WP-CLI wrapper).
- **Capture discipline**: `commands.json` `browser-testing.screenshot` — `--full` before an
  ABSOLUTE path; reduced-motion first.

## Deviation Budget

**Expected deviations**: 4-6 across ~13 tasks (slightly above the 2-4/10 baseline).
**Reasoning**: three medium/low-confidence unknowns concentrate in the engineering phases —
the Starlight/`astro@6.4.8` peer-range (A5), the exact Netlify build topology (A3), and the
Astro/Starlight MDX-fragment include mechanism (ds-3-2). Content phases (5-8) should deviate
little. The version and include-mechanism unknowns are the most likely deviation sources and
are front-loaded (Phase 1 version gate, Phase 3 include spike) so they surface early.

## Dependencies & Integration Points

**External dependencies**:
- `astro@6.4.8` — matches the repo pin (`package.json:79`); `docs-site` aligns unless the
  Starlight peer-range forces an isolated version.
- `@astrojs/starlight@<peer-compatible>` — the docs framework; version resolved in ds-1-1.

**Integration points**:
- root `package.json:23-24` — add `docs:build`/`docs:test` delegates alongside `build:cli`/`test:cli`.
- `docs-site/astro.config.mjs` — Starlight `sidebar`, `customCss` (skin), `integrations`
  (generator).
- `site/web/app/plugins/section-editor-kit/schemas/section.schema.json` — the generator's
  committed input (read-only).
- `src/styles/tokens.generated.css` — the skin's token source (read-only, relative import).

## Risk Assessment

**High-risk areas**:
- **Starlight/Astro version compatibility** (ds-1-1): a peer mismatch against `astro@6.4.8`.
  Mitigation: verify the peer range as the first act of Phase 1; pin an isolated version if
  needed (the package is isolated, so divergence is contained).
- **MDX fragment include mechanism** (ds-3-2): the exact Astro/Starlight way to include a
  generated fragment into a hand-authored page. Mitigation: a worked-page spike in ds-3-2
  before the content phases depend on it; confirm against Starlight docs (WebFetch).

**Unknown complexity**:
- **Netlify build topology** (ds-1-3): base directory, build command, and relative-import
  resolution at deploy. Mitigation: a deploy-preview dry run in Phase 1.
- **Capture volume** (ds-4-2): the manifest may grow during content authoring. Mitigation:
  the manifest's `consumedBy` index makes a later top-up capture pass mechanical; log any
  shot deferred to a later pass rather than silently omitting it.

## Success Criteria

- [ ] All seven parts present with real content; the dev/editor fork is navigable.
- [ ] Every field type has a reference page whose options table is generated from source and
  included under hand-authored prose.
- [ ] Premium features documented in-context and badged as product tier, with no
  build/implementation exposition.
- [ ] The getting-started walkthrough reproduced live against a showcase theme (fixture
  reverted).
- [ ] The screenshot manifest is complete and every capture is reproducible from its recipe.
- [ ] The generator has passing unit tests and `docs-site` builds clean.
- [ ] The site deploys to Netlify (custom-domain binding deferred).
- [ ] All validations passing; no regression in existing repo builds/tests.
