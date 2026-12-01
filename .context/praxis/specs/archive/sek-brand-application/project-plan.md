# Implementation Plan: SEK Brand Application

**Spec**: `.context/praxis/specs/sek-brand-application/spec.md`
**Created**: 2026-07-09
**Complexity**: ~57hr total across 18 tasks (largest single task 8hr)

## Approach

Rename first, then strings, then the visual system, then voice, then verification. The rename (Phases 1–2) precedes everything so every artefact the later phases create is born under the `sek` identity and nothing is renamed twice. The strings extraction (Phase 3) precedes the voice pass (Phase 7) because the store is what makes voice review tractable. The token pipeline (Phase 4) precedes the retheme (Phase 5) because the generated CSS is what the retheme consumes. Phases 3 and 4 both depend only on Phase 2; Phase 7 depends only on Phase 3 — execution stays sequential per the project's standing rule, but the dependency graph carries that slack.

We're using a ledger-driven rename, a generative token pipeline, and per-language string stores because:

- The rename ledger follows the coverage-table pattern proven by the `field-type-coverage-audit` spec (enumerate every touchpoint, close cell by cell) — the highest-blast-radius work gets an authorisation contract before any edit.
- The token pipeline mirrors the existing `generate:schema` + freshness-check precedent (`scripts/generate-schema.js`, `scripts/check-schema-freshness.js`, npm scripts `generate:schema`/`check:schema` in `package.json:15-16`) — the codebase already knows how to keep a generated artefact honest.
- The strings clustering research showed the admin apps are separately bundled and PHP needs gettext-shaped literals, so per-language stores with one review surface beat a unified cross-language store.

### Alternatives Considered

- **Incremental rename with compatibility aliases**: rejected — pre-release product, breaking changes were always the plan, and `refactors-replace` (weight 4) bans dual paths.
- **Style Dictionary / Terrazzo for tokens**: rejected for a ~70-token single-target set — config surface exceeds a bespoke ~150-line script, and owning the reader sidesteps DTCG dialect churn (see `research/sek-token-pipeline-tooling.md`).
- **One unified JSON strings store consumed by both languages**: rejected — separately-bundled admin apps, gettext-shaped PHP literals, and no translation requirement yet.
- **Retheme before rename**: rejected — screenshots and new brand files would carry old identifiers, and the retheme would touch files the rename then moves.

**Snapshot discipline**: all file:line references in this plan come from the spec-time research artefacts (2026-07-09). Per lesson `handoff-runtime-read`, generators must verify each reference at runtime — the rename phases in particular shift paths and line numbers under every downstream task. Read `research/sek-rename-surface-inventory.md`, `research/sek-current-styling-surface.md`, `research/sek-strings-surface.md`, `research/sek-token-pipeline-tooling.md`, and `research/sek-motion-surfaces.md` as the canonical exploration record.

## Implementation Phases

### Phase 1: Rename ledger

**Goal**: The authorisation contract for the rename — every distinct identifier form mapped old → new, verified against live greps.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **sba-1-1**: Author `rename-ledger.md` in the spec folder. Expand `research/sek-rename-surface-inventory.md` into the full mapping table (columns: `old_form`, `new_form`, `kind`, `boundary`, `locations_sample`, `notes`, `status`), one row per distinct identifier form across all three strata (`wce`/`WCE`, `wpce`/`WPCE`, `cf-`). Verify each row's existence and rough count with live `rg` (no `-E`; use `rg -F` for literal forms like `.wce.yml`). Record the target scheme from the spec's Decisions Register (spec.md § Decisions Register, item 2), including the dev domains (`wp-component-editor.dev.tom-hopkins.com` → `sek.dev.tom-hopkins.com`, `free.wp-component-editor.dev...` → `free.sek.dev...`). Flag the atomic-change groups: the free↔pro handshake (all identifiers in `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` lines ~12-26 plus the `packages/wpce-core` autoload maps), the three-layer env vars (`WCE_E2E_FIXTURES*`), and every PHP↔JS pair. Assign each row to sba-2-1, sba-2-2, or sba-2-3.
   - Files: creates `.context/praxis/specs/sek-brand-application/rename-ledger.md` only (no code changes)
   - Pattern: coverage-table artefact shape per `.context/praxis/diagrams/architecture/field-type-coverage.md` (header + column glossary + per-row status)
   - Validation: `rg -i -c wce --glob '!.context' --glob '!.frameworks' --glob '!node_modules'` count recorded in the deliverable; no repo mutation (`git status` clean)
   - Generator template: `generator/audit.md` — deliverable-only markdown findings document, strict no-fix discipline
   - Evaluator template: `evaluator/prompt.md` — verifies ledger completeness against the research inventory and live greps
   - Context files:
     - `.context/praxis/research/sek-rename-surface-inventory.md` — the raw inventory this task expands
     - `.context/praxis/specs/sek-brand-application/spec.md` — Decisions Register (target names) and excluded paths
     - `.context/praxis/diagrams/architecture/field-type-coverage.md` — the proven table-artefact shape to mirror

**Gotchas**:
- The `wpce` stratum is invisible to a `wce`-only sweep (hooks, `packages/wpce-core`, custom plugin-header fields `WPCE requires at least:`). Sweep all three strata separately.
- Third-party `cf-` classes (Yoast's `cf-analysis` etc., referenced from `src/integrations/yoast/index.ts`) are NOT ours — the ledger must mark them keep-forever to stop sba-2-1 renaming them.

### Phase 2: Rename execution

**Goal**: The repo, sites, tooling, and docs all answer to `sek`; zero legacy greps; everything green.
**Complexity**: 18hr (8 + 8 + 2)
**Dependencies**: Phase 1

**Tasks**:

1. **sba-2-1**: Runtime identity rename — everything the build and test suites touch. Plugin directories `site/web/app/plugins/wp-component-editor` → `section-editor-kit` and `wp-component-editor-pro` → `section-editor-kit-pro`; plugin headers (display names "Section Editor Kit" / "Section Editor Kit Pro", descriptions, text domains matching directory names); `packages/wpce-core` → `packages/sek-core` with namespace `WPCE\Core\` → `SEK\Core\` and both plugins' `composer.json` PSR-4 maps + the pro plugin's vendored copy path; PHP namespaces `WCE\` → `SEK\`, `WCEPro\` → `SEKPro\` (18 free classes + pro includes + PHPUnit test namespaces); constants (`WCE_VERSION` → `SEK_VERSION` etc.); the free↔pro handshake atomically (header `Requires Plugins:`, custom version-header fields, `WCE_PRO_REQUIRES_WCE_VERSION` guard at both priority-10 and priority-20 — preserve the duplication, rewrite the explanatory comment block coherently); hooks `wpce/theme_directory`, `wpce/register_extensions`, `wpce/render_global_section`, `wpce_text_value`, `admin_post_wce_*` → `sek/*` / `sek_*` (fired and consumed sides together: plugin bootstraps, `themes/sage/resources/views/partials/wce-section.blade.php:6`, pro Bootstrap); meta keys `_wce_data` → `_sek_data`, `_wce_preview_sections` → `_sek_preview_sections` (`PostMeta.php`, `PreviewController.php`, `HiddenInput.tsx`); REST `wce/v1` → `sek/v1` (both RestControllers + all `src/lib/*Api.ts` consumers); DB tables `wp_wce_*` → `wp_sek_*` (the three `*Table.php` install/query classes); nonces; theme partials `wce-section(.s).blade.php` → `sek-...` + `themes/sage/app/helpers.php` functions (`wce_image` → `sek_image` etc.); `.wce.yml` → `.sek.yml` in `ConfigLoader.php:16`, `ConfigFileManager.php:29`, `cli/lib/config.js:5`, and `site/web/app/themes/sage/.wce.yml` itself; mount class `.cf-section-editor` → `.sek-editor` (+ `__root`, `--preview-active`) on both sides (`MetaBox.php:41,78`, free `AdminPages.php` renderEditorPage, `src/main.tsx:20`, `src/App.tsx:152`, `src/index.css:5,56,64,93`, `src/css/preflight.css`, `src/css/wp-overrides.css`) plus `cf-input`; JS globals `wceData`/`wceDataJson`/`wceCurrentValues`/`wceWrapper`/`wceSections`/`wceYmlPath` → `sek*` (localise + consume sides); admin menu slugs (`wce-config` → `sek-config` etc. — note pro submenus hang off the free slug string); asset handles (`wce-editor-*`, `wcepro-*`, `wce-yoast-integration` → `sek*`); data attributes (`data-wce-*` → `data-sek-*`); `WCE_BUILD_PROFILE` → `SEK_BUILD_PROFILE` (`package.json:9-10`, `vite-plugins/feature-flags.ts` + `.test.ts` + `.d.ts`); schema rename `component.schema.json` → `section.schema.json` through the pipeline (`scripts/generate-schema.js:9`, `scripts/post-process-schema.js:14-25`, `scripts/lint-config*.js`, then `npm run generate:schema`); npm script paths (`lint:config*` hardcode the plugin directories, `package.json:17-18`); all Vitest test files asserting renamed strings/selectors/globals; preview route `/wce-preview/` → `/sek-preview/` (`PreviewController.php`, `src/preview/`); BEM block `wce-mass-migration__*` → `sek-mass-migration__*` (`src/admin/mass-migration/mass-migration.css` + consumers).
   - Files: both plugin trees, `packages/sek-core`, sage theme partials + helpers + `.sek.yml`, `src/` broadly, `scripts/`, `vite-plugins/`, `vite.config.ts`, `package.json`, `schemas/`
   - Pattern: ledger rows assigned to sba-2-1; cross-plugin contract shape per `wp-cross-plugin-hook-contract` lesson (priority 5/10/20 hierarchy preserved verbatim under new names)
   - Validation: `npm run type-check && npm run lint && npm run test -- && npm run build:free && npm run build:premium && make test && npm run lint:config && npm run check:schema` (note: `build:free`/`build:premium` scripts themselves change to `SEK_BUILD_PROFILE` in this task)
   - Generator template: `generator/refactor.md` — migration where the old identity must not survive; takes priority over react-component although `.tsx` files are touched
   - Evaluator template: `evaluator/prompt.md` — full gate set + scoped `rg` sweeps confirming zero legacy hits in the task's assigned ledger rows
   - Context files:
     - `.context/praxis/specs/sek-brand-application/rename-ledger.md` — the authorisation contract (rows assigned sba-2-1)
     - `.context/praxis/research/sek-rename-surface-inventory.md` — cross-boundary map and handshake detail
     - `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` — the handshake file itself (read before editing; the duplicate version guard is intentional)
     - `.context/praxis/lessons/wp-cross-plugin-hook-contract.md` — the contract discipline the handshake rename must preserve

2. **sba-2-2**: Infrastructure and e2e rename + fresh sites. Docker: service/container names `wce_free_*`/`wce_premium_*` → `sek_free_*`/`sek_premium_*` in `docker/free-site/docker-compose.yml` and `docker/premium-site/docker-compose.yml` (+ `docker/*/php/yz-custom-pool.conf`); dev domains in `docker/.env` / `site/.env` and traefik labels: `wp-component-editor.dev.tom-hopkins.com` → `sek.dev.tom-hopkins.com`, `free.wp-component-editor...` → `free.sek.dev.tom-hopkins.com`; `Makefile:3` `CONTAINER_PREFIX := sek_$(SITE)` plus hardcoded plugin paths and the `_wce_data` help-string example; `WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO` (`Makefile:109` + PHPUnit bootstrap); `scripts/worktrees/{db,nginx,wp-setup}.sh`; env vars `WCE_E2E_FIXTURES`/`_PATH`/`_DIR`/`WCE_E2E` → `SEK_*` across ALL THREE layers (Playwright `playwright.config.ts` + `tests/e2e/shared/global-setup.ts`, docker-compose `environment:`, FPM pool conf `env[]`) per the three-layer lesson; mu-plugins `wce-e2e-fixtures.php` → `sek-e2e-fixtures.php` (BOTH copies: `tests/e2e/mu-plugin/` and `site/web/app/mu-plugins/`); `tests/e2e/shared/docker-config.ts` container constants; `tests/e2e/fixtures/.wce.yml` → `.sek.yml`; fixture post types `wce_e2e_test`/`wce_e2e_test_tabs`/`wce_descent_test` → `sek_*` (YAML files + every spec assertion); all Playwright specs (`tests/e2e/{free,premium}/*.spec.ts`) for renamed routes, meta keys, selectors, container names; CLI identity (`cli/package.json` name `sek-cli`, `cli/bin.js:5` usage `sek`, `cli/vite.config.js:23` `fileName: 'sek.js'`, bundled copy path in the renamed free plugin, root `package.json:19-20` build:cli/test:cli if paths shift); root `package.json:2` name `section-editor-kit`; `.env.example` files; `.context/praxis/config/commands.json` (validation paths, wordpress domains/URLs — keep key names stable, update values). Then: fresh WordPress installs on both sites (down, drop volumes, `make up SITE=free` / `SITE=premium`, reinstall WP, activate renamed plugins + sage theme, re-add minimal test content), confirming no data migration is needed by design.
   - Files: `docker/`, `Makefile`, `scripts/worktrees/`, `tests/e2e/` throughout, `cli/`, root `package.json`, `.env.example`, `site/.env.example`, `.context/praxis/config/commands.json`
   - Pattern: three-layer env propagation per `docker-runner-env-var-propagation-is-three-layers` lesson; container names centralised in `tests/e2e/shared/docker-config.ts` per `docker-exec-container-name-hardcoding-coupling`
   - Validation: `make up-all && make isAccessible SITE=free && make isAccessible SITE=premium && make test && npx playwright test --output test-results/sba-2-2` (plus `cd cli && npm test`)
   - Generator template: `generator/refactor.md` — same removal discipline, infrastructure stratum
   - Evaluator template: `evaluator/prompt.md` — Playwright suites are the proof the three-layer propagation and container renames landed
   - Context files:
     - `.context/praxis/specs/sek-brand-application/rename-ledger.md` — rows assigned sba-2-2
     - `.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md` — the exact prior failure this task must not repeat
     - `.context/praxis/lessons/host-vs-container-path-discipline.md` — container-path verification before briefing/asserting paths
     - `tests/e2e/shared/docker-config.ts` — the single source for container names (rename here, consumers follow)
   - Note: domain rename has an outside-repo component (DNS/hosts, traefik router). The task should verify reachability with `make isAccessible` and surface a blocker to the human if the wildcard DNS does not cover `sek.dev.tom-hopkins.com` — do not silently skip the domain rows.

3. **sba-2-3**: Docs prose sweep and zero-grep closure. `README.md` (title, CLI examples, `.sek.yml`, preview route at ~line 220, DOM contract snippet), `ARCHITECTURE.md:3`, `features-summary.md`, `docker/README.md`, `tests/e2e/shared/*.md` regression notes, `section-editor-warning-diagnosis.md`, console-log prefixes `[WCE]`/`[WCE Preview]` (`src/admin/mass-migration/MassMigrationPage.tsx:311`, `src/preview/preview.ts:13,19,182`), any comment-level stragglers the sweeps surface. Closure: the full zero-grep sweep (`rg -i` for `wce`, `wpce`, `cf-section-editor`, `wp-component-editor` over included paths) recorded in the handoff with a per-form sweep table per the `sweep-table-in-handoff` lesson; ledger rows all flipped to done.
   - Files: docs at repo root, `docker/README.md`, `tests/e2e/shared/*.md`, residual comment/log sites
   - Pattern: renamed-identifier sweep must include prose-level references per `cross-source-schema-parity` (the two prior misses were doc-prose lines)
   - Validation: `rg -i -c 'wce|wpce' --glob '!.context' --glob '!.frameworks' --glob '!.claude' --glob '!node_modules' --glob '!site/web/wp' --glob '!**/vendor'` returns zero (document the exact final command + exclusions in the ledger); `npm run test --` and `npm run lint` still green
   - Generator template: `generator/refactor.md` — final removal pass
   - Evaluator template: `evaluator/prompt.md` — re-runs the sweep independently
   - Context files:
     - `.context/praxis/specs/sek-brand-application/rename-ledger.md` — all rows, for closure flipping
     - `.context/praxis/lessons/sweep-table-in-handoff.md` — the auditable sweep-table shape for the handoff

**Gotchas**:
- Renaming the plugin directory deactivates the plugin (WP stores `active_plugins` by path) — moot under fresh installs, but the activation step in sba-2-2's site rebuild must activate the NEW paths.
- The pro plugin vendors `vendor/wp-component-editor/wpce-core/` — composer package rename means regenerating that vendored copy, not editing it in place.
- `wceDataJson` vs `wceData`: two globals with similar names — rename both, don't collapse them.
- The `.sek.yml` rename crosses PHP, CLI, and fixtures; all three loaders change in sba-2-1 but the e2e fixture file moves in sba-2-2 — the Playwright gate only runs at sba-2-2, which is why the fixture copy rides with the infra task.
- Playwright output dirs: always `--output test-results/<name>` (never `test-results-<name>` at repo root).

### Phase 3: Strings extraction

**Goal**: Every user-facing string resolves through a store module; zero copy changes; the review surface exists.
**Complexity**: 8hr (4 + 2 + 2)
**Dependencies**: Phase 2

**Tasks**:

1. **sba-3-1**: React editor stores — create `src/strings/` per-feature modules: `editor.ts` (chrome: ComponentCard, ComponentHeader, EditorToolbar, ComponentSelectorModal, ClipboardTab, GlobalSectionsTab, HistoryPanel, PreviewPanel, InsertionPoint, InactiveFieldsPanel, SaveValidator, GreyedOutTab — the toast inventory verbatim in `research/sek-strings-surface.md`), `fields.ts` (the stereotyped per-field set: required-marker, placeholders, aria-labels across ~55 field components — use templated helpers for the repeated shapes, e.g. `addItemAria(label: string)`), `validation.ts` (move the four `validateRule()` defaults from `src/contexts/ValidationContext.tsx:256-303`; `rule.message` overrides keep winning; `SaveValidator.tsx:54,61` aggregates included). Flat const objects; interpolations become functions. No copy changes — byte-identical strings, new home. Update every touched test.
   - Files: new `src/strings/*.ts`; edits across `src/components/**`, `src/contexts/ValidationContext.tsx`
   - Pattern: the validation-message layer (`ValidationContext.tsx` `validateRule()`) is the in-repo exemplar being generalised
   - Validation: `npm run type-check && npm run lint && npm run test --` plus a spot `rg` showing hotspot files (e.g. `src/components/ComponentSelectorModal.tsx`) contain no inline user-facing literals for extracted categories
   - Generator template: `generator/refactor.md` — inline literals must not survive alongside the store
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/praxis/research/sek-strings-surface.md` — hotspots, counts, clustering, toast inventory
     - `src/contexts/ValidationContext.tsx` — the exemplar layer being moved
     - `.context/praxis/specs/sek-brand-application/spec.md` — Data Models § strings module shape

2. **sba-3-2**: Admin-app stores — `src/admin/mass-migration/strings.ts`, `src/admin/global-sections-list/strings.ts`, `src/admin/section-usage-list/strings.ts` (each app is separately bundled; keep stores inside each app's tree so bundling stays clean). Same discipline: byte-identical, tests in lockstep.
   - Files: `src/admin/**`
   - Pattern: same as sba-3-1; module-per-bundle
   - Validation: `npm run type-check && npm run lint && npm run test -- && npm run build:premium`
   - Generator template: `generator/refactor.md`
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/praxis/research/sek-strings-surface.md` — admin-app string inventory (MassMigrationPage.tsx:428, ScopeHandleSelect.tsx:120-140 etc.)
     - `src/strings/editor.ts` (from sba-3-1) — schema parity: mirror the predecessor's module shape per `cross-category-schema-parity-via-predecessor-read`

3. **sba-3-3**: PHP + CLI stores — free plugin: a `Strings` class (or `strings.php` return-array) consolidating AdminPages/ConfigLoader/ConfigFileManager/ConfigFormHandler copy, every `__()`/`esc_html__()` call given the consistent text domain (research found most free-side calls omit it); pro plugin likewise (domain already consistent); menu/page titles move onto the store (they are currently bare literals in `add_*_page()`). CLI: `cli/lib/strings.js` for the four USAGE blocks + prompts + errors. Byte-identical strings.
   - Files: `site/web/app/plugins/section-editor-kit/includes/**`, `section-editor-kit-pro/includes/**`, `cli/`
   - Pattern: gettext-shaped literals preserved (the future i18n seam); text-domain consistency per plugin headers
   - Validation: `make test && cd cli && npm test && npm run lint`
   - Generator template: `generator/refactor.md`
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/praxis/research/sek-strings-surface.md` — PHP i18n posture table, verbatim title inventory
     - `src/strings/editor.ts` — naming-convention parity with the TS stores

**Gotchas**:
- Do NOT rewrite any copy in this phase — extraction and voice are separate so diffs stay reviewable. "Content Types" stays "Content Types" until sba-7-1.
- Playwright asserts strings verbatim; extraction shouldn't change strings, so e2e stays green — if a spec fails on copy, the extraction changed a byte it shouldn't have.

### Phase 4: Token pipeline

**Goal**: tokens.json is certain and structurally authoritative; the generated CSS exists with a freshness gate.
**Complexity**: 4hr
**Dependencies**: Phase 2

**Tasks**:

1. **sba-4-1**: `scripts/generate-tokens.mjs` + wiring. Install `@material/material-color-utilities@0.4.0` (devDependency). Script: (1) derive seed HCT from `#1B3629` via `Hct.fromInt(argbFromHex(...))`; regenerate the six palettes (`green`, `lavender`, `amber`, `red`, `neutral`, `neutral-variant`) with `TonalPalette.fromHueAndChroma` at each palette's hue/chroma, extracting the tones declared in `.context/brand/subjects/wp-component-editor/system/tokens.json` (green/lavender/amber/red: 10/20/30/40/80/90; neutral: 10/90/95; neutral-variant: 30/50/60/80/90); (2) update tokens.json `$value`s in place (DTCG hex dialect preserved) and replace the Lab-approximated `$schema.metadata.notes` entry with a provenance note (script name + date); (3) resolve `{a.b.c}` aliases (recursive, cycle-guarded); (4) contrast gate: tone-delta assertions on semantic pairings (on-* vs container/surface pairs) plus WCAG relative-luminance check on emitted hexes — hard `process.exit(1)` below 4.5:1 text / 3:1 UI; (5) emit `src/styles/tokens.generated.css`: `:root`-scoped `--sek-*` custom properties (raw palettes + light-scheme semantic aliases + radius/font/motion, durations as plain `--sek-duration-*` vars) — the file Phase 5's `@theme inline` block references. npm scripts `generate:tokens` + `check:tokens` (freshness, mirroring `scripts/check-schema-freshness.js`), and a Vitest freshness test. Handoff MUST include the before/after value diff for every changed hex — this is the maker sign-off surface (pause point: work-next presents the diff before Phase 5 consumes the tokens).
   - Files: new `scripts/generate-tokens.mjs`, new `src/styles/tokens.generated.css`, `package.json`, `.context/brand/subjects/wp-component-editor/system/tokens.json` (the write-back), new freshness test
   - Pattern: `scripts/generate-schema.js` + `scripts/check-schema-freshness.js` + `package.json:15-16` — copy the generator/freshness shape exactly
   - Validation: `node scripts/generate-tokens.mjs && npm run check:tokens && npm run test -- scripts` (or the freshness test's actual path) and `npm run type-check`
   - Generator template: `generator/general.md` — Node build script + JSON/CSS artefacts, no JSX
   - Evaluator template: `evaluator/prompt.md` — re-runs generation, confirms idempotence, checks the AA gate actually fails on a synthetic violation
   - Context files:
     - `.context/praxis/research/sek-token-pipeline-tooling.md` — verified API shapes, tone-delta rule, pipeline recommendation
     - `.context/brand/subjects/wp-component-editor/system/tokens.json` — the source of truth being regenerated
     - `scripts/generate-schema.js` and `scripts/check-schema-freshness.js` — the precedent pair to mirror
     - `.context/praxis/specs/sek-brand-application/spec.md` — Decisions Register item 4 (write-back contract, maker sign-off)

**Gotchas**:
- MCU chroma silently clamps per hue/tone (hue and tone preserved) — regenerated values WILL differ slightly from the Lab approximations; that is the point, not a bug. Assumption A8 tracks it.
- `#FFFFFF` `on-primary`-style values in tokens.json are literal, not palette-derived — the script must not "regenerate" them, only contrast-check them.
- Dark-scheme tokens exist in tokens.json but the app ships light-only — regenerate them (brand file completeness) but emit only the light scheme into `tokens.generated.css`.

### Phase 5: Core editor retheme

**Goal**: The editor renders the brand — cream field, green/lavender, Manrope, the motion ladder — inside the existing scope machinery.
**Complexity**: 12hr (4 + 4 + 2 + 2)
**Dependencies**: Phases 3 and 4

**Tasks**:

1. **sba-5-1**: Theme foundation. Rewrite `src/index.css`'s `@theme` block (snapshot lines 18-54) as `@theme inline` mapping semantic slots onto the generated vars (`--color-background: var(--sek-color-surface)` cream `#F4F0E9`-family, `--color-primary` green.40, `--color-ring`/`--color-secondary` per brand roles — note shadcn's `secondary` slot vs the brand's lavender "secondary" are different concepts; map by ROLE: focus/selection/info → lavender, primary action → green); import `src/styles/tokens.generated.css` first in the layer order. Fonts: Google Fonts (Manrope 400/600/700, Roboto Mono, Bitter 500/600) enqueued from PHP `AssetLoader.php` on SEK screens only; `--font-*` theme vars + base `font-family` swap in the mount-class block; base `font-size` 13px → **15px** (decided; brand editor body `sm`), with a layout sanity pass. Radius: remove the banned `--radius-xl`…`--radius-4xl` derivations; `rg` audit for `rounded-(xl|2xl|3xl|4xl)` usages and land them on the 0/2/4/pill vocabulary. Strip dark mode: the `@custom-variant dark` (index.css:11), the dark token block (index.css:64-91), and all ~20 `dark:` variants across `src/**/*.tsx`. Delete `src/App.css` (verify unreferenced first). Update `src/css/preflight.css` / `wp-overrides.css` for the cream field and font stack.
   - Files: `src/index.css`, `src/styles/tokens.generated.css` (import only), `src/css/preflight.css`, `src/css/wp-overrides.css`, `src/App.css` (delete), ~20 `.tsx` files (dark: strip), both plugins' `AssetLoader.php`
   - Pattern: `@theme inline` per `research/sek-token-pipeline-tooling.md` (plain `@theme` + var() mis-resolves in the nested scope); scoping structure per `research/sek-current-styling-surface.md` § 1
   - Validation: `npm run type-check && npm run lint && npm run test -- && npm run build:free && npm run build:premium`; agent-browser: load the page editor on the premium site, confirm cream field, Manrope rendering, no dark remnants
   - Generator template: `generator/refactor.md` — replaces the old theme and removes dark mode/App.css; removal constraint dominates
   - Evaluator template: `evaluator/prompt.md` — includes browser scenario via agent-browser
   - Context files:
     - `.context/praxis/research/sek-current-styling-surface.md` — the current `@theme` block, scoping, dark-mode inventory
     - `.context/praxis/research/sek-token-pipeline-tooling.md` — `@theme inline` mechanics and namespace map
     - `.context/brand/subjects/wp-component-editor/system/index.md` — visual direction + typography rules (Manrope-only in-app, sizes, weights)
     - `.context/brand/subjects/wp-component-editor/system/rules.json` — `_global` substrate rules (primitives unreachable, no banned radius)

2. **sba-5-2**: Component-level remap. Focus/selection to lavender: `--color-ring` role, `input.tsx` `selection:bg-*` (currently blue `selection:bg-primary`), the `.sek-editor * { outline-ring/50 }` default (index.css:95 region); buttons per rules.json: pill radius on the primary variant (`button.tsx`), one-primary-per-surface audit across editor screens, destructive stays neutral/outline until hover-confirm (no ambient red); switch/checkbox/radio checked states to green primary; hardcoded cleanups: ComponentCard.tsx:184 blue "Inline" badge → token-driven, `ui/slider.tsx:54` `bg-white` thumb, `GalleryField.tsx:164` `bg-black/60`, `ColorField.tsx:70,111,124,131` chrome values; toast (sonner) info → lavender per rules.json.
   - Files: `src/components/ui/*.tsx` (button, input, switch, checkbox, radio-group, slider, sonner), `src/components/ComponentCard.tsx`, `src/components/fields/{ColorField,GalleryField}.tsx`, `src/index.css`
   - Pattern: rules.json component entries (`form-control`, `button`, `toast`, `field`, `section-card`) — each has do/dont with principle citations
   - Validation: `npm run type-check && npm run lint && npm run test --`; agent-browser: keyboard-tab through a form (lavender rings), primary button pill check, add-section flow
   - Generator template: `generator/react-component.md` — component prop/class work across shadcn primitives
   - Evaluator template: `evaluator/prompt.md` — browser scenarios included
   - Context files:
     - `.context/brand/subjects/wp-component-editor/system/rules.json` — the per-component do/dont contract this task implements
     - `.context/praxis/research/sek-current-styling-surface.md` — § 2 primitive value table + § 4 hardcoded-colour list
     - `src/components/ui/button.tsx` — the cva variant structure being remapped

3. **sba-5-3**: Motion ladder. `@theme` ease vars (`--ease-sek`, `--ease-sek-mid`, `--ease-sek-expo` from tokens); global `--default-transition-timing-function` → workhorse (approved eviction of ease-in-out); tw-animate retunes (`--animate-in`/`--animate-out` easing→workhorse, `--animate-accordion-down/up` → workhorse @ 250ms); `PreviewPanel.tsx:158` `ease-in-out` → ease-out; reduced-motion block scoped to `.sek-editor` (1ms durations, delays zeroed, events preserved, NO iteration clamp — spinners/skeletons exempt); arrival stagger on reconciliation surfaces (InactiveFieldsPanel mount, section-list first render): inline `animationDelay` capped at index 8 × 25ms + `fill-mode-backwards`. dnd-kit: untouched (verify no accidental transition props added).
   - Files: `src/index.css`, `src/components/PreviewPanel.tsx`, `src/components/InactiveFieldsPanel.tsx`, `src/components/ComponentList.tsx`
   - Pattern: classification table + override mechanics in `research/sek-motion-surfaces.md` (authoritative for which surface swaps and which stays)
   - Validation: `npm run test -- && npm run build:premium`; agent-browser: accordion open/close feel, dialog enter/exit, reduced-motion via CDP emulation if available (else code-path review documented in handoff)
   - Generator template: `generator/react-component.md` — component-level animation classes + CSS
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/praxis/research/sek-motion-surfaces.md` — the whole decision table, gotchas (Radix animationend, 1ms floor)
     - `.context/brand/subjects/wp-component-editor/system/tokens.json` — easing/duration/stagger values

4. **sba-5-4**: Field edge. Metabox arena: the cream field begins inside the postbox (WP header chrome stays); style the `.sek-editor` container boundary (background, padding, the outline where cream meets wp-admin grey) in `src/index.css` + `wp-overrides.css`; verify against `MetaBox.php` / free `AdminPages.php` renderEditorPage markup. Config-editor pages (hosted arena): field extends to the content area. Check both against non-default admin colour schemes (the field's warmth must be self-contained — spec unknown #3).
   - Files: `src/index.css`, `src/css/wp-overrides.css`, possibly `MetaBox.php` / `AdminPages.php` wrapper markup
   - Pattern: three-arena model (spec.md § Architecture Overview); field-and-moments preamble (`.context/brand/.../system/index.md` § Visual direction)
   - Validation: agent-browser on both sites: post-edit metabox boundary, config-editor full-page field, plus one non-default admin colour scheme (Profile → Admin Color Scheme); `npm run test --` stays green
   - Generator template: `generator/react-component.md` — CSS + container markup with browser-led iteration
   - Evaluator template: `evaluator/prompt.md` — browser-heavy
   - Context files:
     - `.context/brand/subjects/wp-component-editor/system/index.md` — the four principles the edge must pass
     - `.context/praxis/research/sek-current-styling-surface.md` — § 9 mount/DOM contract

**Gotchas**:
- shadcn slot names vs brand role names collide (`--color-secondary` ≠ brand lavender-secondary automatically) — map by role, document the mapping in the sba-5-1 handoff, and keep it stable for sba-5-2/6-1.
- Portalled overlays inherit the retheme only because portals render inside the scope (PortalContainerProvider) — do not introduce any `container={document.body}` regressions.
- Bundle rebuild before every browser check (`bundle-rebuild-precondition` lesson) — and verify the hash moved in the chunk that contains the edited file, not necessarily `main-*`.
- The preview iframe interior must remain unbranded — the field-edge work stops at the iframe element.

### Phase 6: Admin islands and PHP admin

**Goal**: The brand reaches the surfaces outside the editor scope — islands and PHP chrome — without fighting wp-admin.
**Complexity**: 6hr (4 + 2)
**Dependencies**: Phase 5

**Tasks**:

1. **sba-6-1**: Island tokenisation. Add a scope wrapper class (`.sek-admin`) to the three island mount points (mass-migration page, global-sections list rows, section-usage list) so the generated tokens + utilities reach them (mirror the editor's scoping approach: nested utilities or a second small scoped stylesheet — decide against the bundle structure, the islands are separate Vite entries); replace the hardcoded WP-palette hexes (`mass-migration.css` info/error banners, `MassMigrationPage.tsx` greys, `MassMigrationPendingChangeList.tsx` `#d63638`/`#00a32a`, `ScopeHandleSelect.tsx`, `SectionUsageList.tsx` — full list in `research/sek-current-styling-surface.md` § 4) with token references; error red only at consequence, info → lavender per rules.json toast/reconciliation entries.
   - Files: `src/admin/**` (all three apps), `src/admin/mass-migration/mass-migration.css`, island mount PHP (`section-editor-kit-pro/includes/AdminPages.php`)
   - Pattern: the editor's scope machinery (`research/sek-current-styling-surface.md` § 1) applied to a second mount class
   - Validation: `npm run type-check && npm run test -- && npm run build:premium`; agent-browser: mass-migration page + global-sections list + section-usage on the premium site, legibility against wp-admin chrome
   - Generator template: `generator/react-island-on-php.md` — exact template fit (React islands on PHP admin pages; the six WordPress-host wiring points)
   - Evaluator template: `evaluator/prompt.md` — browser scenarios on the three admin pages
   - Context files:
     - `.context/praxis/research/sek-current-styling-surface.md` — § 4 the hardcoded-hex inventory per file
     - `.context/brand/subjects/wp-component-editor/system/rules.json` — toast/reconciliation-surfaces colour rules
     - `src/index.css` — the scoping pattern to mirror for `.sek-admin`

2. **sba-6-2**: PHP admin chrome. Bitter 500 page titles on SEK admin screens (both plugins' `AdminPages.php` `<h1>`s), Google Fonts enqueue gated to SEK screen IDs (`get_current_screen()` check in AssetLoader — fonts must NOT load on non-SEK admin pages), functional-register body styling (a light touch: term-clean, warm — not a wp-admin takeover), per rules.json `php-admin-pages` entry.
   - Files: both plugins' `AdminPages.php` + `AssetLoader.php`, a small PHP-admin stylesheet (new)
   - Pattern: rules.json `php-admin-pages` (Bitter 500 titles, bodies functional register, no stock wp-admin left unbranded on OUR pages)
   - Validation: `make test`; agent-browser: SEK Config pages + pro admin pages show Bitter titles; a non-SEK admin page (e.g. Posts list) does NOT load the fonts
   - Generator template: `generator/general.md` — PHP + enqueue work, no React
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/brand/subjects/wp-component-editor/system/rules.json` — `php-admin-pages` do/dont
     - `.context/praxis/research/sek-current-styling-surface.md` — § 5 (no PHP-admin stylesheet exists today; both AssetLoaders enqueue only manifest CSS)

**Gotchas**:
- The islands render OUTSIDE `.sek-editor` — nothing reaches them until the wrapper lands; test with the actual premium bundle, not assumptions.
- Screen-gating the font enqueue: the premium AssetLoader previously missed a screen-gate (lesson `regression-net-layer-2-surfaces-real-production-bugs` context) — assert the negative case (fonts absent elsewhere) explicitly.

### Phase 7: Voice pass

**Goal**: The copy complies with the terminology bank and carries the voice where the brand concentrates.
**Complexity**: 4hr (2 + 2)
**Dependencies**: Phase 3

**Tasks**:

1. **sba-7-1**: Violation closure. Over the Phase 3 stores: the "component" family → section vocabulary ('Add Component' → 'Add a section' per rules.json `section-selector-modal` ddp-05; `Insert component at position ${n}`, `Add ${label} component`, "Component preview", the ComponentCard inline-badge tooltip); "Install WP Component Editor Pro" → "Install Section Editor Kit Pro"; "WCE Config Editor"/"Setup" titles → SEK equivalents (post-rename these carry SEK already via sba-2-1 display names — reconcile with the store); "Content Types" family → post-type vocabulary ('Post Types' menu label, 'Select a post type…', etc. — note `AdminPages.php:805` already says "Post-Types Directory", pick one hyphenation and hold it); CLI help "section component" → "section"; em-dash removal across the listed strings (ClipboardCard's `'—'` empty-value glyph may stay — it is a glyph, not prose; record the call). Every Vitest/Playwright assertion updates in the same task.
   - Files: `src/strings/*.ts`, `src/admin/*/strings.ts`, PHP strings stores, `cli/lib/strings.js`, affected tests
   - Pattern: the verbatim violation list in `research/sek-strings-surface.md` § 4 and § 6; terminology rules in `.context/brand/subjects/wp-component-editor/system/voice.yaml`
   - Validation: `npm run test -- && make test && cd cli && npm test`; `rg -F '—'` and `rg -i 'component'` over the store files return only sanctioned hits (documented per-hit in the handoff sweep table)
   - Generator template: `generator/general.md` — content edits over store modules + test updates
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/praxis/research/sek-strings-surface.md` — the violation list (verbatim, with file:line)
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` — banned terms, hard rules
     - `.context/brand/subjects/wp-component-editor/system/rules.json` — ddp-05 button labelling, terminology-bank citations

2. **sba-7-2**: Expressive-tier rewrite. The caregiver moments per rules.json: toasts (claim first — what happened, then what to do; no passive apology), InactiveFieldsPanel (lead with recovery, canonical terms "lost values"/"inactive fields", no invented synonyms), SaveValidator (safe-to-come-back framing, no shame), reconciliation copy (what changed, what it means, the choices; never raw schema errors), empty states/onboarding (show the full shape, no hype welcomes), GreyedOutTab upsell (grounded, no "powerful"). Functional-tier strings: terminology compliance only, no register change. The evaluator judges against voice.yaml's spectra and the three-beat signature — this is AI judgement, not grep.
   - Files: `src/strings/editor.ts` (+ admin stores where reconciliation/mass-migration copy lives), affected tests
   - Pattern: rules.json expressive entries (`toast`, `save-validator`, `inactive-fields-panel`, `reconciliation-surfaces`, `empty-states-onboarding`) + voice.yaml spectra
   - Validation: `npm run test --`; evaluator performs a voice-compliance read of the full diff against voice.yaml (three-beat, considered/grounded/precise, no em dashes, no banned terms)
   - Generator template: `generator/general.md` — copywriting over stores with voice context
   - Evaluator template: `evaluator/prompt.md` — includes the voice-judgement checklist as evaluator context
   - Context files:
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the full voice system (spectra, three-beat, banned terms)
     - `.context/brand/subjects/wp-component-editor/system/rules.json` — per-component voice do/dont pairs
     - `.context/brand/subjects/wp-component-editor/syntheses/verbal.md` — register depth for the rewrite

**Gotchas**:
- Voice is judgement — the deterministic grep (banned terms, em dashes) is a tripwire, not the gate. The evaluator's voice read is the gate; the maker sees the copy diff at the Phase 8 review regardless.
- Do not rewrite functional-tier field labels for ceremony — field-and-moments applies to copy too; the quiet field stays matter-of-fact.

### Phase 8: Brand verification and write-back

**Goal**: The brand's open questions get their live-render answers; findings return to the brand files; the spec closes clean.
**Complexity**: 3hr (2 + 1)
**Dependencies**: Phases 5, 6, 7

**Tasks**:

1. **sba-8-1**: Live-render brand review. agent-browser screenshot pass across: page editor (field + moments: add-section modal, focus states, save validator, lost-values panel), config editor, the three admin islands, a PHP admin page with Bitter titles — saved to the agent-browser screenshots dir and Read for analysis. Produce a verification report (deliverable in the spec folder, `brand-verification.md`): temperature-coordinate reading (committed 40–45; record the app-scoped verdict and its partiality), amber-by-absence check (any ambient amber = I6 tripwire fired), field-edge verdict against the four distilled principles, one-primary-per-surface audit result. HUMAN DECISION GATE: present report + screenshots to the maker; on approval, apply the agreed brand-file write-backs (`.context/brand/subjects/wp-component-editor/syntheses/system.md` "Tensions held" temperature/amber updates and/or `system/index.md` § Held tensions — exact edit shape agreed with the maker at the gate; tokens.json provenance already landed in sba-4-1). No code fixes in this task — visual findings route to a review-fix or follow-on task.
   - Files: creates `.context/praxis/specs/sek-brand-application/brand-verification.md`; edits brand files only after the human gate
   - Pattern: audit deliverable with human decision; screenshots via `/run/user/1000/agent-browser/tmp/screenshots/` + Read
   - Validation: deliverable exists with all four verdict sections; screenshots referenced; `git status` shows only the deliverable + approved brand edits
   - Generator template: `generator/audit.md` — verdict deliverable, no-fix discipline
   - Evaluator template: `evaluator/prompt.md` — two-pass audit read (handoff claims vs deliverable)
   - Context files:
     - `.context/brand/subjects/wp-component-editor/syntheses/system.md` — the three held tensions this review answers (temperature, amber, spacing note untouched)
     - `.context/brand/subjects/wp-component-editor/system/index.md` — the four principles + spectra positions for the verdicts
     - `.context/praxis/specs/sek-brand-application/spec.md` — A6/A7 assumption rows to update
   - Note: pause at the decision gate per standing feedback — present findings, wait for the maker; do not pre-apply write-backs.

2. **sba-8-2**: Closure audit. Re-run the zero-grep sweep (same command + exclusions as sba-2-3, catching anything Phases 3–7 reintroduced); full gate set (`type-check`, `lint`, `test`, `build:free`, `build:premium`, `make test`, `lint:config`, `check:schema`, `check:tokens`, `npx playwright test --output test-results/sba-8-2`); update spec.md assumption log (A1–A8 final statuses) and phases table; record spec completion state for the move to completed.yaml.
   - Files: `spec.md` (status updates), no code changes expected — any red gate is a blocker surfaced to the human, not silently fixed here
   - Pattern: verification-pass audit
   - Validation: every command above green; sweep zero
   - Generator template: `generator/audit.md` — read-only verification with recorded results
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/praxis/specs/sek-brand-application/rename-ledger.md` — the sweep command + exclusion list of record
     - `.context/praxis/specs/sek-brand-application/spec.md` — assumption log + acceptance criteria checklist

## Diagram Impact

- `.context/praxis/diagrams/architecture/overall-architecture.md`: sba-2-1 (mount class, JS globals, asset handles in node labels)
- `.context/praxis/diagrams/architecture/crud-operations.md`: sba-2-1 (REST `wce/v1` → `sek/v1` route labels)
- `.context/praxis/diagrams/architecture/reconciliation-flow.md`: sba-2-1 (hook names `wpce/*` in the PHP template-side section)
- `.context/praxis/diagrams/architecture/recursive-nesting.md`: sba-2-1/sba-2-2 (`wce-sections.blade.php`, `wpce/render_global_section`, `wcepro-*` island handles)
- `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md`: sba-2-1 (`wce-yoast-integration` handle)
- `.context/praxis/diagrams/architecture/validation-flow.md`: sba-3-1 (message templates move to the strings store)
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` + `field-type-coverage.md`: sba-2-1 (plugin directory paths in touchpoint references)
- `.context/praxis/diagrams/preview/initial-load-sequence.md` + `live-update-cycle.md`: sba-2-1 (`/wce-preview/` route, `data-wce-*` attrs)

## Lesson Suggestions

- **Phase 1**: `spec-assumption-verification` — the ledger bakes claims downstream tasks execute; every row must be live-verified, not inherited from research.
- **Phase 2**: `refactors-replace` (no dual naming survives); `wp-cross-plugin-hook-contract` (the handshake's priority hierarchy and duplicate guard are load-bearing and must survive the rename verbatim); `cross-source-schema-parity` (the renamed-identifier sweep must include doc-prose lines — the two canonical misses were prose); `schema-generation-invariant` (schema rename goes through `generate:schema`, never hand-edited); `docker-runner-env-var-propagation-is-three-layers` + `host-vs-container-path-discipline` + `docker-exec-container-name-hardcoding-coupling` (sba-2-2's exact hazard set); `test-failures-never-out-of-scope` (the phase's size makes "baseline" rationalisation tempting; it is banned).
- **Phase 3**: `refactors-replace` — extracted literals must not survive inline alongside the store; `cross-category-schema-parity-via-predecessor-read` — sba-3-2/3-3 mirror sba-3-1's module shape via runtime read.
- **Phase 4**: `schema-generation-invariant` — the generator+freshness pattern being cloned; the freshness test is the enforcement teeth.
- **Phase 5**: `portal-container-radix` (retheme must reach portalled overlays; no body-portal regressions); `bundle-rebuild-precondition-for-typescript-regressions` (rebuild before every browser check; verify the right chunk's hash moved); `live-user-reproductions-belong-to-agent-browser-not-playwright` (agent-browser is the browser-gate for the visual phases).
- **Phase 6**: `portal-container-radix` (islands spawn Radix dialogs needing the scoped portal container); `bundle-rebuild-precondition-for-typescript-regressions` (island chunks: `massMigrationAdmin-*`, not `main-*`).
- **Phase 7**: None — content edits over stores carry no matching risk pattern; the voice gate is evaluator judgement, not a lesson.
- **Phase 8**: `browser-crash-fallback-via-analysis` (if a screenshot pass crashes, fall back to evidence-grounded analysis rather than stopping); `out-of-scope-validation` (sba-8-2: red gates are blockers to surface, never pass-with-caveats).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase — drawn from the five research artefacts (snapshot 2026-07-09) with the runtime-verification discipline stated up front
- [x] No placeholders or TODOs in implementation steps
- [x] Every task has executable validation commands from `.context/praxis/config/commands.json` (plus agent-browser scenarios for visual tasks)
- [x] Integration points mapped to specific files (handshake file, loaders, scope entry points, AssetLoaders)
- [x] Gotchas documented with mitigations per phase
- [x] External dependency versioned: `@material/material-color-utilities@0.4.0`
- [x] Edge cases listed with test approaches (negative font-enqueue check, non-default admin colour scheme, reduced-motion events, AA synthetic-violation check)
- [x] Lesson suggestions target genuine risk patterns (Phase 7 deliberately has none)
- [x] Template selections have rationale per task
- [x] Context files reference actual codebase and brand-artefact paths

## Codebase Patterns Identified

- **Generated-artefact discipline**: `scripts/generate-schema.js` + `scripts/check-schema-freshness.js` + npm scripts (`package.json:15-16`) — cloned for tokens in sba-4-1.
- **Scoped theming**: utilities nested under the mount class + scoped preflight + unlayered wp-overrides (`src/index.css:5-7,56-95,109`; `src/css/preflight.css`; `src/css/wp-overrides.css`) — the retheme lands inside it, and sba-6-1 clones it for `.sek-admin`.
- **Portal capture**: `src/contexts/PortalContainerContext.tsx` + `App.tsx:176,191-192` — overlays inherit the scope; preserve.
- **Cross-plugin contract**: priority 5/10/20 `plugins_loaded` hierarchy with duplicate version guard (`wp-component-editor-pro.php`) — rename preserves shape exactly.
- **Centralised message defaults**: `ValidationContext.tsx` `validateRule()` (~256-303) — the strings-store exemplar.
- **Container-name centralisation**: `tests/e2e/shared/docker-config.ts` — rename at the source, consumers follow.

## Deviation Budget

**Expected deviations**: 5–7 across 18 tasks
**Reasoning**: Above the 2–4/10 baseline. Phase 2's blast radius (~18,600 occurrences at snapshot) almost guarantees identifier strata the ledger missed — each is a healthy in-scope discovery, recorded as a deviation and added to the ledger. The visual phases carry design-judgement iterations (field edge, 15px density pass) that may exceed single-cycle completion.

## Dependencies & Integration Points

**External dependencies**:
- `@material/material-color-utilities@0.4.0` — CAM16/HCT palette regeneration + Contrast helpers (sba-4-1, devDependency)
- Google Fonts (Manrope, Bitter, Roboto Mono) — runtime `<link>`/enqueue, no package

**Integration points**:
- `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` (~12-26): the free↔pro handshake — atomic rename zone
- `src/index.css` `@theme` block (~18-54): where tokens.generated.css plugs in via `@theme inline`
- Both plugins' `AssetLoader.php`: font enqueue + screen gating
- `scripts/generate-schema.js:9` + `scripts/post-process-schema.js:14-25`: schema filename rename flows through here
- `.context/brand/subjects/wp-component-editor/system/tokens.json`: consumed by sba-4-1, written back by sba-4-1, provenance note updated
- `.context/praxis/config/commands.json`: domains/paths update in sba-2-2 so every later task's validation commands resolve

## Risk Assessment

**High risk areas**:
- The free↔pro handshake rename — a partial rename is an autoload fatal. Mitigation: atomic within sba-2-1, ledger-flagged, `wp-cross-plugin-hook-contract` prescribed, `make test` runs both suites unconditionally.
- Domain rename's outside-repo component (DNS/traefik) — mitigation: `make isAccessible` verification with an explicit human blocker if unreachable; the task must not silently skip domain rows.
- The 15px base-size change reflows the whole editor — mitigation: explicit layout sanity pass in sba-5-1's browser check; deviations expected and budgeted.

**Unknown complexity**:
- Temperature coordinate and field-edge quality are design unknowns by construction — Phase 8's review is the learning instrument, and A6 is logged at low confidence.
- Island tokenisation legibility against wp-admin (A4) — learned at sba-6-1's browser gate.

## Success Criteria

- [ ] Zero legacy-identifier greps outside excluded paths; both sites fresh under `sek` names; CLI answers to `sek`
- [ ] `generate:tokens` + `check:tokens` green; tokens.json CAM16-certain with provenance note; AA gate enforced
- [ ] Editor renders the brand (cream field, green primary, lavender moments, Manrope 15px, 0/2/4/pill, ease-out ladder, reduced-motion collapse, no dark mode)
- [ ] All user-facing strings through stores; violation list closed; no em dashes in prose copy
- [ ] Islands + PHP admin branded; fonts load on SEK screens only
- [ ] Brand write-backs applied with maker sign-off (tokens certainty, temperature reading, amber note)
- [ ] All validations passing; no regression in existing functionality
