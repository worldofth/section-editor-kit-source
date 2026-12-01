# Feature: Docs Site (SEK documentation on Astro + Starlight)

## Problem Statement

Section Editor Kit has no dedicated documentation surface. Developers who want to
define sections in YAML + Blade/PHP, run the CLI, or evolve their schema have nowhere
authoritative to learn from, and content editors composing pages have no reference for
the editor's behaviour. We are building a documentation site — deep, instructional, and
reference-grade, distinct from the marketing website — on Astro + Starlight, lightly
skinned with SEK's brand, deployed to its own subdomain.

The register is docs-deep: install how-to, use guidance, reference, and changelog. It
assumes the reader already wants to use SEK; persuasion lives on the website. The one
place tiering surfaces is a product-tier badge that tells a reader whether a feature is
in the free or the separately-sold premium download — nothing about how that split is
engineered.

The spec's centre of gravity is drift-resistance: SEK's own thesis is
config-as-source-of-truth with no database drift, so a docs site that hand-maintained
its field-type catalogue would be quietly hypocritical. The engineering spine is a small
machinery core — a field-types reference generated from source, a screenshot manifest
with a reproducible capture recipe, and a brand skin that reuses the canonical token
source — wrapped around a large body of human content authoring across a seven-part
information architecture.

Pre-spec brief: `plans/docs-site/plan.md`. Consolidated research (verified against
source, correcting the stale `features-summary.md`): `.context/praxis/research/docs-site-research.md`.

## Epistemic Humility

### What We Know (HIGH confidence)

- The information architecture is a seven-part spine (Getting Started, Core Concepts,
  Defining Sections [dev], Editing [editor], Schema Evolution, Reference, Changelog) that
  forks by audience after the shared Core Concepts.
- The field-types reference can be generated from source. The correct input is the
  committed `section.schema.json` (generated from `src/types/index.ts` via
  `npm run generate:schema`), a genuine per-type discriminated union that preserves each
  option's JSDoc description and enum values. Parsing it needs no TypeScript toolchain at
  docs-build time. The field-type YAML under `configs/field-types/` is editor-form config
  and is the wrong source (it mixes in common base fields, loses type info, and does not
  cover every type).
- There are 43 field types at spec authoring (verified against the `FieldType` union in
  `src/types/index.ts` and the `ALL_KNOWN_FIELD_TYPES` set in
  `src/components/fields/FieldRenderer.tsx`; the README's "32" is stale). The generated
  reference documents every field type.
- The premium download ships exactly one additional field (`global-section`) and three
  headline admin surfaces — Section Usage, Mass Migration, Global Sections — plus a set of
  premium REST endpoints. Live preview is free. These are verified against the
  `section-editor-kit-pro` source, not the stale summary.
- The brand skin reuses the canonical token source: the committed
  `src/styles/tokens.generated.css` (`:root { --sek-* }`, CAM16-hardened), consumed by
  importing it and mapping the framework's variables onto `--sek-*`. Bitter for headings,
  Manrope for body, Roboto Mono for code; green accent ramp.
- Capture and live validation run against two independent docker showcase stacks: the
  free showcase (`starterkit-classic`, plain PHP, no build) at `free.sek.dev…` and the
  premium showcase (`starterkit`, Sage/Blade, built) at `sek.dev…` where the Fieldwork
  demo is already seeded at post 4 (`/starterkit-showcase/`). Demo content is seeded by an
  admin button (`admin_post_sek_import_demo`) in the free plugin — there is no WP-CLI
  wrapper. Capture discipline: `set media reduced-motion` first, absolute output paths,
  `snapshot -i` before interacting.
- Hosting is Netlify (native static host; Starlight emits static output). The repo is
  **not** an npm-workspaces monorepo, so `docs-site/` carries its own `package.json` and
  `node_modules`, cleanly isolated from the plugin Vite build and the shared Astro
  playground.

### What We're Assuming (MEDIUM confidence)

- An Astro integration is the better mechanism for the field-types generator (versus a
  standalone prebuild script). Revisit if the integration fights the build.
- The docs build consumes committed generated artifacts (`tokens.generated.css`,
  `section.schema.json`) and does not itself regenerate or re-verify them; freshness is
  owned upstream by the main repo's existing `check:tokens` / `check:schema` gates.
- `docs-site/` imports the token CSS by relative path (`../src/styles/tokens.generated.css`),
  which resolves in the Netlify build context because Netlify checks out the whole repo.
- The getting-started walkthrough reproduces end-to-end against `starterkit-classic`
  (the lowest-friction target) without hidden prerequisites beyond the stated ones
  (theme active, `.sek.yml` present, plugin active, post-type configured, docker up +
  permalinks flushed, Fieldwork seeded).

### What We Don't Know (Questions to resolve)

- Whether `@astrojs/starlight`'s peer-dependency range covers the repo's pinned
  `astro@6.4.8`. If not, `docs-site/` runs an isolated Astro version (acceptable given the
  package is isolated) — but this must be checked before scaffolding commits to a version.
- The exact Netlify build topology: base directory `docs-site/`, build command, and
  whether the relative import of `../src/styles/tokens.generated.css` and the committed
  schema resolve cleanly from that base at build time.
- The precise Astro/Starlight mechanism for including a generated MDX fragment into a
  hand-authored field-type page (component import of generated MDX vs. content-collection
  reference). A phase-3 spike settles it.
- The exact production docs domain. Intended `docs.sectioneditorkit.com` (or similar) is
  not yet purchased; phase 1 deploys to a Netlify-provided/placeholder subdomain and the
  custom-domain binding is a later step.

### How We'll Learn

- A Starlight/Astro version-compat check is the first act of phase 1, before the scaffold
  commits to a version.
- A generator spike against the committed `section.schema.json` in phase 3 proves the
  parse-and-emit path (including an optionless type and a non-`options` type such as
  `children`) and the MDX-include mechanism.
- The first capture pass in phase 4 exercises the entire docker + agent-browser recipe
  end to end against both stacks.
- The live getting-started validation in phase 5 is itself a reality test of the
  walkthrough prose against `starterkit-classic`.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Astro integration beats a prebuild script for the generator | Assumed (medium) | Confirmed | Phase 3 (ds-3-1) | Astro integration hooked `astro:config:setup` (verified against installed source), fired on all commands (`dev\|build\|preview\|sync`), emitted 43 field-type fragments cleanly without fighting the build, maintained deterministic idempotence (byte-identical on second run), passed freshness tripwire (perturb → exit 1; restore → exit 0). All validations pass (type-check, test, build). | The Astro integration approach proved superior to a prebuild script: the hook integrates seamlessly into the Astro dev/build lifecycle, requires zero separate invocation ceremony, and re-emits automatically on schema changes in dev mode. The integration is thin and additive; all work is delegated to the pure generation module. Confirmed when walking a live schema with 43 types and emitting fragments that the docs build consumes. |
| A2 | Docs build consumes committed generated artifacts; freshness owned upstream | Assumed (medium) | Confirmed | Phase 8 (ds-8-1) | Docs build reads committed `section.schema.json` and `tokens.generated.css` as inputs without invoking `generate:schema` or `generate:tokens`. Field-reference integration (ds-3-1 output) reads committed schema; skin.css imports committed tokens CSS; no regeneration ran during build. | Build consumed committed `section.schema.json` (read by field-reference integration without regeneration) and `tokens.generated.css` (imported by skin.css without regeneration) as read-only inputs. Docs build passed (exit 0, 35 pages including ten new Schema Evolution + Reference pages, 43 field-type catalogue fragments from committed schema). Freshness of both `section.schema.json` and `tokens.generated.css` remained an upstream concern; docs build did not invoke the main-repo generators. |
| A3 | Relative import of `tokens.generated.css` resolves in the Netlify build context | Assumed (medium) | Refined | Phase 1 (ds-1-3) | Netlify deploy config authored and verified locally: base directory `docs-site`, build command `npm run build`, publish directory `dist` (relative to base). Local build produces expected `dist/` output. Config supports whole-repo checkout + base-dir topology that A3 depends on. | Deploy topology configured and read-verified. Assumption A3 advances to documented-but-unverified state: the netlify.toml expresses the topology (base=docs-site, build command, relative publish dir) that A3 requires, and local build validation confirms the shape. Pending live Netlify build execution for final confirmation (site-connection and build-image verification out-of-scope for this task). **Closed-with-deferral (ds-review-full):** status stays **Refined** — not advanced to Confirmed. The live Netlify build/deploy was never executed because no custom docs domain has been purchased to bind and verify against; live-deploy verification is intentionally deferred to a successor spec and carried forward in `follow-up.md`. The row's config + local-build dimension is proven; only the live dimension remains open, by design. |
| A4 | Getting-started reproduces against `starterkit-classic` with no hidden prerequisites | Assumed (medium) | Confirmed | Phase 5 (ds-5-1) | Live walkthrough via `agent-browser`: authored throwaway `docs-demo` section into committed `starterkit-classic` fixture, added it to a page in the editor, filled the `Headline` field with test value, saved the page, navigated to front end, verified the test heading rendered in the DOM, then reverted the fixture via Edit + `rm` leaving `git status --porcelain site/web/app/themes/starterkit-classic/` empty. Every step used only the prose-stated prerequisites (plugin active, theme + `.sek.yml`, `page` post type configured, docker up + `make permalinks SITE=free`, demo content seeded). No undocumented prerequisite surfaced. | The walkthrough reproduced end to end against the free showcase using only the documented prerequisites. The `SITE=free` footgun on `make permalinks` is explicitly stated in both install and walkthrough prose. Confirmed when full config → template → registration → edit → render chain executed live and the test section rendered on the front end. |
| A5 | `@astrojs/starlight` peer range covers `astro@6.4.8` | Assumed (low) | Refined | Phase 1 (ds-1-1) | `npm view @astrojs/starlight peerDependencies` confirmed peer range `^7.2.10` excludes root's `astro@6.4.8`; `docs-site/package.json` pins `astro@^7.3.2` and `@astrojs/starlight@^0.42.0` with zero root package.json changes (`git diff` verified); `astro build` exit 0 producing `dist/` with `index.html`, `404.html`, `_astro/`, `pagefind/`. | Isolated Astro version required; docs-site pins astro@7.3.2 / @astrojs/starlight@0.42.0. Assumption's spirit held: peer-incompatibility is acceptable when the sub-package is structurally isolated. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Scaffold + skin + deploy | New top-level `docs-site/` (own `package.json`/`node_modules`), Astro + Starlight version-aligned against `astro@6.4.8` (verify Starlight peer range first), light `--sl-*` → `--sek-*` skin importing the committed `src/styles/tokens.generated.css` (Bitter headings / Manrope body / Roboto Mono code, green accent), Netlify deploy pipeline to a placeholder subdomain (general TS/config; lightweight evaluation — build/deploy surface, no plugin runtime code) | pending | - | - |
| 2 | IA + navigation shell | Seven-part Starlight sidebar with the dev/editor fork, stub pages for every part, and a consistent `Premium` badge/aside idiom used as a product-tier label only (content/markdown scaffolding; lightweight evaluation) | pending | 1 | - |
| 3 | Field-types reference generator | Astro integration reading the committed `section.schema.json` (+ the Pro `global-section`) and emitting per-type MDX fragments into a segregated `_generated` directory with do-not-edit headers; edition-aware, walks each type's full property set minus `BaseFieldConfig`, handles non-`options` config props, covers every field type (general TS/build; full evaluation + generator unit tests) | pending | 1 | - |
| 4 | Screenshot manifest + recipe + first capture pass | Manifest mapping each capture to a text description, source URL, viewport, selector, reduced-motion state, and consuming pages; first full capture pass from both showcase stacks (free at `free.sek.dev…`, premium at `sek.dev…` post 4); reduced-motion first and absolute output paths via agent-browser (documentation/capture; agent-browser, not unit-testable) | pending | 1 | - |
| 5 | Content: Getting started + Core concepts | The shared ground, with the getting-started walkthrough validated live against a showcase theme (`starterkit-classic` is lowest friction) (content authoring; live agent-browser validation) | pending | 2 | - |
| 6 | Content: Defining sections (dev track) | Config/YAML reference, field-type pages that include the generated options tables under hand prose, Blade/PHP render pipeline (`sekAttr`, helpers, shortcode pass-through), the `.sek.yml` theme opt-in, global-sections authoring (Premium), the `sek` CLI, the Config Editor admin UI (content authoring) | pending | 2, 3 | - |
| 7 | Content: Editing (editor track) | Composing a page from sections, editing field values and conditional visibility, undo/redo + source (JSON) view + section clipboard, working with lost values (Inactive Fields), live preview (free) (content authoring) | pending | 2 | - |
| 8 | Content: Schema evolution + Reference | Changing a section's config safely, per-section migration rules and the dotted-path scheme, reconciliation in depth, Mass Migration (Premium), the configuration reference, the generated field-types catalogue, JSON-Schema notes, `.sek.yml` reference, CLI command reference (content authoring). **Note (ds-10-7):** the REST-endpoints reference page originally listed here was removed — it documented app-internal endpoints; REST security hardening is deferred to its own spec (`plans/rest-security-hardening.md`). | pending | 2, 3 | - |
| 9 | Changelog + consistency + deploy verify | Hand-curated `CHANGELOG.md` surfaced as the Changelog page, a final badging/consistency sweep across all parts, and production deploy verification (content authoring + review). **Carry-forward (ds-1-review L3):** the custom-domain binding step here must also set `astro.config.mjs` `site` to the bound production URL, so `@astrojs/sitemap` stops skipping and `sitemap.xml` emits for SEO — `site` was deliberately left unset in Phase 1 because no domain existed to fabricate. | pending | 5, 6, 7, 8 | project-plan.md |
| 9.5 | Post-review content completion **(post-review insertion)** | Inserted after the Phase-9 review to discharge content/asset gaps: the home landing page, CLI packaging + invocation-model correction, synced Blade/PHP code tabs, screenshot-capture completion + two wiring passes, and a source-path/build-internal scrub (ds-9.5-1 … ds-9.5-8; content authoring). Closed by ds-9.5-review (APPROVE). | complete | 9 | project-plan.md |
| 10 | Post-review remediation **(post-review insertion)** | Inserted after a human review of the deployed site + running plugin; the one MIXED phase (product code + docs + captures). Gates the edit-screen takeover on `hasConfig()` (ds-10-1, paired ±PHPUnit + agent-browser), documents the per-post-type opt-in (ds-10-2/3) + global-section captures, adds an image lightbox (ds-10-4), recaptures + reconciles the manifest (ds-10-5), renames the CLI entrypoint `bin.js` → `sek-cli.js` (ds-10-6), and removes the app-internal REST reference page (ds-10-7; REST security hardening deferred to `plans/rest-security-hardening.md`). Closed by ds-10-review. | complete | 9.5 | project-plan.md |
| 11 | Post-closure content polish **(post-review insertion)** | Dedupe a redundant frontend-render image and expand the Mass Migration documentation with seeded live captures (ds-11-1/2; content authoring + agent-browser). Closed by phase-11-review (APPROVE). | complete | 10 | project-plan.md |

**Planning complete (2026-09-11)** — see `project-plan.md` for the task-level breakdown
(~13 tasks), complexity estimates, template/context/lesson suggestions, and the
NO_PRIOR_KNOWLEDGE verification.

## Requirements

The docs site presents the full seven-part spine described in the brief, forking dev
from editor after the shared Core Concepts so neither reader wades through the other's
material. Getting Started covers both install paths (starter-kit and plugin-only) and an
end-to-end "your first section" walkthrough. Core Concepts covers section/section-type,
field/field-type, config-as-source-of-truth, handles and Blade templates, reconciliation
on mount, lost values / Inactive Fields, and global sections (badged Premium). The
developer track documents the config and YAML reference, the generated field-types
reference, the Blade/PHP render pipeline, the `.sek.yml` opt-in, global-sections
authoring, the CLI, and the Config Editor admin UI. The editor track documents composing
pages, editing values and conditional visibility, undo/redo and the source view and
clipboard, lost values, and live preview. Schema Evolution covers safe config change,
migration rules and the dotted-path scheme, reconciliation in depth, and Mass Migration.
Reference gathers the configuration reference, the generated catalogue, JSON-Schema notes,
the `.sek.yml` reference, and the CLI reference. (The REST-endpoints reference page was
removed in ds-10-7 — it documented app-internal endpoints; REST security hardening is
deferred to its own spec.) Changelog is a hand-curated page.

Every field type has a reference page whose options table is generated from source and
whose surrounding prose (what the field is and what it means) is hand-authored; the
generated fragment is included into the hand-authored page rather than copied. Premium
features are documented in-context and labelled with a consistent product-tier badge; the
prose never describes build flags, feature-flag groups, `global.yaml` gating, cross-plugin
mechanics, or the absence of a licensing layer — the badge answers only "is this in the
free or the premium download."

The docs track HEAD (a single living version), not a tagged release; there is no release
cadence yet, so versioned docs and a generated-from-git changelog are out of scope for v1.

Out of scope for v1 (per the brief): article/blog give-away content (that is the
website's), PHP-level API autodoc, i18n/translations, a dedicated docs landing/marketing
page (the website routes readers in), versioned docs, and a shared single-source content
pipeline between the docs site and the future in-plugin editor docs.

## Architecture Overview

`docs-site/` is a new top-level Astro + Starlight project with its own `package.json` and
`node_modules`, isolated from the plugin's Vite build (which outputs to the plugin `dist/`)
and from the shared Astro playground (which has no own package). Because the repo is not
an npm-workspaces monorepo, the docs project's install, build, and lint are wired
independently and invoked separately in CI. The Starlight version is aligned against the
repo's `astro@6.4.8`; if the peer range does not cover it, the docs project runs an
isolated Astro version — acceptable given the isolation.

The brand skin is a light pass: the docs project imports the committed
`src/styles/tokens.generated.css` and maps Starlight's `--sl-*` theme variables onto the
`--sek-*` tokens (accent → the green ramp, `--sl-font` → Manrope, headings → Bitter, code
→ Roboto Mono, backgrounds/text/gray → the surface and neutral ramps). It does not reuse
`playground.css` (unscoped Tailwind plus an irrelevant `determinism.css`). Starlight's
default layout, sidebar, Pagefind search, and asides/badges are kept; only the tokens are
re-skinned, preserving the familiar docs feel.

The field-types reference generator is an Astro integration that reads the committed
`section.schema.json` (and the Pro plugin's `global-section` definition), walks each
`SectionConfigField` `anyOf` arm, subtracts the common `BaseFieldConfig` properties, and
emits one MDX fragment per field type into a segregated `_generated` directory carrying a
do-not-edit header. It is edition-aware (marking `global-section` as Premium) and handles
types that carry configuration outside an `options` object (`children`, `sections`,
`hidden`, `shortcode`, `tabs`, `repeater`) as well as the roughly eleven types that carry
no options at all (documented as prose-only). Because the schema is a committed artifact,
the generator needs no TypeScript toolchain at docs-build time; freshness of the schema
itself is enforced upstream by the main repo's `check:schema` gate, not by the docs build.

Screenshot capture is treated as a first-class deliverable with a manifest and a
reproducible recipe, sourced from the two live docker showcase stacks. Captures obey the
determinism rule (`set media reduced-motion` first) and use absolute output paths;
`snapshot -i` precedes interaction and wysiwyg snapshots are scoped with `-s`. The manifest
is a two-way index: each capture carries a text description of what it shows and the list
of docs pages that consume it, so a global reshoot (the dominant recapture trigger, e.g. a
brand-skin or editor-chrome change) is mechanical and stale shots are traceable to the
pages they break.

The future in-plugin editor docs are out of scope here; this spec only makes them cheap
later by (a) treating screenshots as shared, reusable assets via the manifest and (b)
keeping the docs site canonical and current so the plugin can deep-link to it rather than
copy prose. No portability constraint is imposed on the content itself — it is authored in
the best Starlight-native way.

This spec introduces no consumer or transformer of stored section data, so the recursive
descent contract (`section-callsites-must-mirror-reconciliations-recursive-descent`) does
not apply to any deliverable here; the generator reads config schemas, and capture reads
rendered pages, neither of which walks `_sek_data` section instances.

## Data Models

Two small contracts, both internal to `docs-site/`.

The screenshot manifest is a list of capture records. Each record carries a stable `id`, a
`description` of what the image shows, the `source` (URL, viewport, selector, and
reduced-motion state used to produce it), the on-disk `path`, and `consumedBy` — the list
of docs pages that embed it. The manifest and the captured images live together under a
predictable `docs-site/` assets path so the recipe sits beside the shots.

The generator contract maps one schema `anyOf` arm to one MDX fragment: the field-type
name, its type-level description, and a row per config option (option name, type, enum
values if any, required flag, and the option's description), with `BaseFieldConfig` common
properties subtracted and non-`options` config properties included. Optionless types emit a
fragment with no rows (the page is carried by hand prose). The `global-section` fragment is
marked as belonging to the premium edition.

## Testing Strategy

The generator carries unit tests: fixture schema in, expected MDX out, covering an
option-bearing type (e.g. `select`, asserting descriptions and enum values survive), an
optionless type, and a non-`options` type (`children`, asserting inline config props are
captured and base props are subtracted). The docs site must build clean in CI with the
generator integration active. The getting-started walkthrough is validated live via
agent-browser against the free showcase (`starterkit-classic`), reproducing each step and
confirming the section renders. The first capture pass verifies every manifest entry
resolves to a present, non-empty image produced under the recorded recipe. Content phases
carry a lightweight editorial/consistency check rather than automated tests, since their
deliverable is prose.

## Acceptance Criteria

The docs site is done for v1 when all seven parts are present with real content and the
dev/editor fork is navigable; every field type has a reference page whose options table is
generated from source and included under hand-authored prose; premium features are
documented in-context and badged as product tier with no build/implementation exposition;
the getting-started walkthrough has been reproduced live against a showcase theme; the
screenshot manifest is complete and every capture is reproducible from its recorded recipe;
the generator has passing unit tests and the site builds clean in CI; and the site deploys
to Netlify (custom-domain binding deferred until the domain is purchased).

## Review Triggers

- After phase 3 (the field-types generator is the riskiest machinery — reality-test the
  parse-and-emit path and the MDX-include mechanism before content depends on it).
- After first implementation of any phase, to reality-test the medium-confidence
  assumptions (A1–A5).
- When 3+ tasks deviate from plan.
- A full-spec review before close.
- User request.
