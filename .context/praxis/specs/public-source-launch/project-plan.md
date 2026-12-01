# Implementation Plan: Public Source Launch

**Spec**: `.context/praxis/specs/public-source-launch/spec.md`
**Created**: 2026-11-24T00:00:00Z
**Complexity**: 16hr+ (6 phases, 31 implementation tasks, of which 7 are human-gated)

## Approach

This plan takes SEK from quiet to public in the order the spec's phases table sets, because each phase removes a reason the next one could not be done safely. The source split comes first so the rename lands on the final file layout (renaming first and then moving files would make every rename slice touch files the move then rewrites). The rename lands before any public artefact (the 1.0.1 release, the source repo, the indexed docs), so no public surface ever carries the `sek` prefix after this spec. The channel builds and the updater ship as 1.0.1 before the export, because the export's reproducibility gate compares against a released artefact and the source repo's README points at a self-updating plugin. The sites launch last, because their new "Source on GitHub" links need the source repo to exist.

We're using this shape because:

- The split is Option A from `.context/praxis/research/pro-free-source-split.md` §6 (spec D3). Pro still builds one bundle from one module graph, so the existing hazards (sonner's module store, context identity, the portal container) cannot appear. The registries are the same API a later runtime-extension bundle would need, so nothing is wasted if Option B is taken later.
- The codebase already has the shapes this spec needs. The packager pair `scripts/package-free.mjs` / `scripts/check-package.mjs` is fail-closed over `git ls-files` (`classifyTrackedPaths`, `package-free.mjs:420-442`). The in-process exact-value secret rule is `checkSecretValue` (`scripts/check-package-pro.mjs:697-718`). The irreversible-operation pipeline (`templates/base/irreversible-operation-pipeline.yaml`) and the gate-only runbook variant (`human-gate-pipeline.yaml` rule (i)) have proven runs in go-live (gl-7-2, gl-6-*). The channel packager, the export script and the release steps extend these shapes rather than inventing new ones.
- The rename is mechanical but crosses every language and both plugins, which must move together (spec Requirements, Prefix rename). Slicing it by identifier class (namespaces, then functions and constants, then data names, then wire names) rather than by plugin keeps each slice green: a class renamed in one commit across every consumer never leaves free and Pro disagreeing.
- Manual steps (repo creation, the release publish, the deploys, Search Console, DMARC) are maker-run by the go-live precedent. Each follows an `operations/` chapter and gets a read-only verifier that reads served bytes (lesson `live-checks-read-served-bytes`).

### Alternatives Considered

- **Rename first, then split.** Rejected: the split moves about 40 files and rewrites `main.tsx`, `App.tsx`, `FieldRenderer.tsx` and `ComponentSelectorModal.tsx`. Renaming before the move doubles the churn in those files and makes the rename sweep's inventory stale halfway through.
- **One rename task per plugin (free, then Pro).** Rejected: Pro consumes free's namespace, constants, hooks, handles and REST namespace (`sekeditor-prefix-rename-surface.md` §2 "Pro depends on free classes", §4, §7). A free-only slice leaves Pro's suite red until the Pro slice lands, which `test-failures-never-out-of-scope` forbids.
- **A codemod script that applies the whole mapping in one pass.** Rejected as the delivery shape (it may still be the tool inside each slice): one pass cannot be reviewed, and a wrong ordering of overlapping tokens (`sek_` inside `sek_e2e_*`, `SEK_` inside `SEK_TIER_A_EOF`) silently renames allowlisted names. The committed mapping plus a sweep gate catches both directions.
- **A separate `release:free` per channel with separate output trees under one flat `build/`.** Rejected: `plugin-check.sh` (`:141`) and `assemble-release-mirror.mjs` (`FIXED_PATHS`, `:121-126`) both default to `build/section-editor-kit`, and two trees with the same folder name cannot sit side by side. Channel subfolders (`build/github/`, `build/wporg/`) make each consumer name its channel explicitly.
- **Exporting with a filesystem copy plus an ignore list.** Rejected by the spec (Architecture, The export): the working tree holds untracked secrets and CVs (`public-source-export-inventory.md` Risks).

## Maker Decisions (create-plan, 2026-11-24)

Confirmed by the maker during planning (2026-11-24), P1 to P8 as written. These settle how the spec's requirements are met and amend nothing in `spec.md`.

| ID | Decision |
|---|---|
| P1 | **One build profile.** Once global sections register at runtime, `build-profiles/free.yaml` and `premium.yaml` differ by nothing. Delete `premium.yaml` and the `global-sections` group (`vite-plugins/feature-flags.ts:21`), keep the field-flag mechanism (22 `__FEATURE_FIELD_*__` flags) for future tiers, make the free profile the default, and delete the runtime `FeatureFlagsProvider` fetch (`src/App.tsx:11,208`; `src/contexts/FeatureFlagsContext.tsx`), the `featureFlagsUrl` field and the emitted `dist/feature-flags.json` (nothing consumes them; `useFeatureFlags` has zero callers). This answers the spec's open question "whether the feature-flag build-profile system still earns its keep". |
| P2 | **The upsell is deleted.** Pro is unsold (D2), so `GreyedOutTab`, `src/strings/upsell.ts` and their tests are deleted outright. Pro's Global Sections tab registers with `isVisible` = global sections enabled and not the global edit context, so a Pro site without `global.yaml` shows no tab instead of "Install Section Editor Kit Pro" (the existing UX bug in `pro-free-source-split.md` §1). |
| P3 | **Pro references in root config files stay in place and tolerate absence.** `package.json` keeps the Pro scripts, the Makefile keeps the Pro suite, and `playwright.config.ts` keeps the premium projects; each is made to work, with one logged skip line, when `pro/` or the Pro plugin is missing. The export's derived-file transforms stay exactly the D12 list. The alternative (strip them in the export) would add transforms to a reproducibility-gated tree. |
| P4 | **Channel output layout.** `npm run package:free -- --channel=<github\|wporg>` writes `build/<channel>/section-editor-kit/` and `build/<channel>/section-editor-kit.zip`. `release:free` builds and checks both channels, then writes `build/github/update.json`. `make plugin-check` defaults to `build/wporg/section-editor-kit`; `mirror:free` reads `build/github/`. |
| P5 | **Export tooling is private.** `scripts/export-source.mjs`, its tests, its manifest (`scripts/export-source.manifest.yaml`) and the public README's source (`release-source/README.md`) live in the monorepo and are classified `exclude`. The manifest names private paths, so it cannot ship; the script ships nothing a reader needs. The re-export procedure is a new `operations/publish-source.md` chapter (operations is excluded, D12). |
| P6 | **Privacy values come from the root `.env`.** The maker adds one key, `EXPORT_PRIVACY_VALUES` (comma-separated email addresses and any other personal literals), to the untracked root `.env` by hand. The export reads it in process with `FREEMIUS_PRO_SECRET_KEY` and every value in `site/.env`, never prints a value, and fails closed when the key is absent. The manifest names keys only. |
| P7 | **The closure re-export is the last implementation task of Phase 6.** Records written after it (the Phase 6 review, the full-spec review, `psl-final`) reach the public repo with the successor spec's re-export (D15). The acceptance criterion "carries this spec's records" is judged on the Phase 1-6 records. |
| P8 | **Theme-owned helpers take each theme's own prefix:** `sage_` (sage), `starterkit_` (starterkit), `starterkit_classic_` (starterkit-classic), per D6. |

## Implementation Phases

Path shorthands used throughout:

- `FREE` = `site/web/app/plugins/section-editor-kit`
- `PRO` = `site/web/app/plugins/section-editor-kit-pro`
- `PRO_SRC` = `pro/src` (root; created in psl-1-5)
- `DOCS` = `docs-site` (nested repo; commit with `git -C docs-site …`)
- `MKT` = `marketing-site` (nested repo; commit with `git -C marketing-site …`)

Root `rg` sees the nested repos only through the tracked `.ignore` (`.ignore:10-11`). Search them with an explicit path (lesson `nested-repo-extraction-inheritance-breaks`). Use `rg` (never `grep`; it is aliased) with `-n`, never `-r`. Hidden trees (`.context`, `.frameworks`, `.claude`) need `--hidden`. Sweeps over `build/` need `rg -uu`, because the root `.gitignore`'s unanchored `dist` rule hides the bundle.

Line numbers below were read at HEAD `f11895ca` on 2026-11-24. Every task locates its anchors by identifier first, because predecessors move lines (lesson `handoff-runtime-read`).

---

### Phase 1: Source split

**Goal**: Free `src/` holds no Pro code and builds, type-checks, lints and tests alone. Pro's TypeScript lives in `pro/src/` and registers into free-owned registries before init. Free PHP learns about extensions only through the PHP registry and an editor-data filter.
**Complexity**: 16hr
**Dependencies**: None.

**Tasks**:

1. **psl-1-1**: Baseline the global-sections flow and diagnose the suspected `InsertionPoint` bug (three-outcome diagnostic).
   - What and where:
     - `src/components/InsertionPoint.tsx:59-61` calls `addSection(path, config.handle, afterIndex, initialValues)` with no `syntheticConfig`. `src/components/AddComponentButton.tsx:52-58` detects a synthetic config (`!availableSections.some((s) => s.handle === config.handle)`, `:56`) and passes it as the fifth argument (`:57`). The suspected failure is `Section config not found for handle: __global_wrapper__` thrown from `findSectionConfigByPath` (`src/lib/sectionsDataLayer.ts:595-712`) via `addSectionRecipe` (`:877-935`, bypass at `:894-899`).
     - `src/components/fields/SectionPickerField.tsx:198-206` opens the modal in `mode="multi-select"` with `onSelect={() => {}}`. The Global Sections tab renders there too, because its gate is the flag plus `postId` only (`ComponentSelectorModal.tsx:208-210`). Record what selecting a global section in multi-select mode does.
     - `reconcileFields` resolves a `children` field with `resolvedSections.find` only (`sectionsDataLayer.ts:289-333`), with no all-lists fallback, so a global section inside a `children` field may reload as a lost stub. Record whether the premium fixtures can reach that state; a fix is in scope only if the flow is reachable from the UI.
   - Diagnostic (premium Docker site, agent-browser; the `--ignore-https-errors` launch rule in `.context/praxis/config/commands.json` `browser-testing.dev-site-tls`):
     - Before any edit, record the working flow: add a global section with the "Add section" button, save, read `_sek_data` back (`docker-db-query.fallback-1-wp-eval`), reload, confirm the reference survives.
     - Then insert a global section between two sections with the in-between insertion point; record the console and the outcome.
     - Then open a section-picker field's modal; record whether the Global Sections tab shows and what a selection does.
   - Outcomes (`templates/generator/three-outcome-categorisation-context.md`): A, the bug is real and the fix is the missing `syntheticConfig` (mirror `AddComponentButton.tsx:56-57` in `InsertionPoint.tsx`); B, not reproducible (no-op handoff with evidence; lesson `regression-not-reproducible-is-a-valid-outcome`); C, real with a different root cause (fix in scope, or escalate if it needs the registries from psl-1-4). The section-picker finding is recorded under the same heading; hiding the tab in multi-select mode is in scope if selecting does something wrong.
   - Validation:
     - `npm run test -- src/components/InsertionPoint.test.tsx src/components/AddComponentButton.test.tsx` (add an `InsertionPoint.test.tsx` case that selects a synthetic config and asserts `addSection` receives it, if outcome A or C).
     - `npm run type-check`, `npm run lint`, `npm run build:premium` (the premium dist is what the premium site serves; lesson `bundle-rebuild-precondition-for-typescript-regressions`).
     - Browser: the three flows above after the fix, each with a `_sek_data` readback.
   - Generator template: `generator/react-component.md`, with `generator/three-outcome-categorisation-context.md` as static context. The fix is in `.tsx` components; the diagnostic framing is the three-outcome context.
   - Evaluator template: `evaluator/prompt.md`. Runs the full suite plus the browser scenarios with meta readback.
   - Context files:
     - `src/components/InsertionPoint.tsx`, `src/components/AddComponentButton.tsx`: the two `onSelect` callers.
     - `src/components/ComponentSelectorModal.tsx`: the tab gate (`:80-89`, `:205-312`).
     - `src/lib/sectionsDataLayer.ts`: `addSectionRecipe` and `findSectionConfigByPath`.
     - `src/lib/globalSectionConfig.ts`: the synthetic wrapper config.
     - `.context/praxis/research/pro-free-source-split.md` §2 (the touchpoint table) and §6 S3.
   - Records the "before" state of A1's browser evidence. Deviation budget: 0 counted for the outcome choice (pre-approved by the framework).

2. **psl-1-2**: Fix Pro's extension-registration timing and move Pro's field-type directory behind the PHP registry.
   - Contract read, corrected: Pro's `sek/register_extensions` listener never runs in production. Free fires the action at `plugins_loaded` priority 5 (`FREE/section-editor-kit.php:153-174`, `do_action` at `:165`). Pro adds its listener inside `Bootstrap::register()` (`PRO/includes/Bootstrap.php:33`), which Pro's main file calls from a priority-10 `plugins_loaded` closure (`PRO/section-editor-kit-pro.php:132-140`); the priority comment at `:141-146` documents the mismatch as intended. `PRO/tests/BootstrapTest.php:57-125` passes only because it fires the action by hand. Today the registry is write-only (`get_field_types()` and `get_tables()` have no production caller), so nothing visibly broke.
   - Changes:
     - Pro: register the listener before priority 5. Add a `plugins_loaded` priority-4 closure in `PRO/section-editor-kit-pro.php` with the same autoload-safety early return as `:134`, which adds `sek/register_extensions` → a new `Bootstrap::onRegister` wiring method (split out of `register()`; `register()` keeps everything else at priority 10). Keep both version guards structurally untouched (lesson `wp-cross-plugin-hook-contract`: the duplicate is deliberate). Rewrite the priority-hierarchy comment to 4 (consumer registers listener) / 5 (owner fires) / 10 (consumer wires services) / 20 (user-visible guard).
     - `packages/sek-core/src/Contracts/ExtensionRegistry.php`: add `register_field_types_directory(string $absolute_path): void` beside `register_field_type` (`:32`) and `register_table` (`:44`). `FREE/includes/ExtensionRegistryImpl.php`: implement it plus `get_field_types_directories(): array` (registration order kept, duplicates ignored).
     - Pro `onRegister()` (`Bootstrap.php:181-194`) also registers `SEK_PRO_PLUGIN_DIR . 'configs/field-types/'`.
     - `FREE/includes/AdminPages.php` `loadFieldTypes()` (`:643-704`): replace `isPremiumPluginActive()` (`:854-857`) and `getPremiumFieldTypesDirectory()` (`:896-899`) with a loop over `sek_extension_registry()->get_field_types_directories()`, keeping the current merge semantics (an extension type overrides a free type of the same handle, with `emitCollisionWarning` and the collision error envelope) and the cache key (now the joined directory list). Delete both methods; update the test seam `CrossPluginTestableAdminPages` (`FREE/tests/AdminPagesTest.php:44-72`) and `AdminPagesFieldTypeLoaderTest.php:50` to register a directory on a test registry instead.
     - `scripts/check-package.mjs` `TIER_B_ALLOWLIST` (`:199-235`): remove the two AdminPages entries pinned to `:856` and `:898` (they would be dead allowlist rows; the entries match path + token + full trimmed line). MetaBox `:75` and AdminPages `:576` stay until psl-1-3.
   - Tests:
     - A Pro test that proves the production order without firing the action by hand: after the PHPUnit bootstrap has loaded both plugins and run `plugins_loaded`, `sek_extension_registry()->get_field_types()` contains `global-section` and `auto-uuid`, and `get_field_types_directories()` contains Pro's directory. Add a mutant in the handoff: moving the listener back to priority 10 must fail this test (lesson `one-mutant-per-asserted-attribute`).
     - Free tests for the new registry method and the loader loop (two directories, collision, missing directory).
   - Validation:
     - `make up SITE=free && make up SITE=premium`, then `make test` (both suites; `Makefile:138-149`).
     - `npm run release:free` (the allowlist edit is judged by `check:package`), then `npm run test -- scripts/check-package.test.ts`.
     - Browser (premium site): the config editor's field-type list still offers `global-section` and `auto-uuid`; the free site's does not.
   - Generator template: `generator/general.md`. PHP across two plugins and the shared contract package, plus one checker list edit; no React.
   - Evaluator template: `evaluator/php-evaluator.md`. PHP-only change; it runs both suites with the Docker preflight.
   - Context files:
     - `PRO/section-editor-kit-pro.php`, `PRO/includes/Bootstrap.php`, `PRO/tests/BootstrapTest.php`.
     - `packages/sek-core/src/Contracts/ExtensionRegistry.php`, `FREE/includes/ExtensionRegistryImpl.php`, `FREE/tests/ExtensionRegistryImplTest.php`.
     - `FREE/includes/AdminPages.php` (`loadFieldTypes` range), `FREE/tests/AdminPagesTest.php:44-72`.
     - `scripts/check-package.mjs:199-235`.
     - `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`.

3. **psl-1-3**: Replace free's Pro detection with an editor-data filter and an `extensions` record in the CMS context (cross-language contract change).
   - PHP:
     - A filter in both data-cms producers: `MetaBox::render()` (`FREE/includes/MetaBox.php:95-113`) and `AdminPages::renderEditorPage()` (`AdminPages.php:593-611`). Name: `sek/editor_extensions` (renamed in Phase 2). Signature `apply_filters('sek/editor_extensions', [], array $context)` where `$context` is `['screen' => 'post'|'config-editor', 'post_id' => int]`. The result is written to `$cmsData['extensions']` as an object (`(object) $extensions`, so an empty result serialises as `{}`).
     - Remove `isPremiumActive`, `globalSectionsEnabled` and `featureFlagsUrl` from both arrays, with the `is_plugin_active` calls (`MetaBox.php:74-87`, `AdminPages.php:575-585`) and both `SEK_PRO_PLUGIN_URL` ternaries (`MetaBox.php:108-110`, `AdminPages.php:607`).
     - Move `ConfigLoader::getGlobalContentTypeConfig()` (`FREE/includes/ConfigLoader.php:184`, doc `:170-183`) to Pro. Pro already builds its own `ConfigLoader` (`PRO/includes/Bootstrap.php:80`) and calls the method at `:84`; Pro implements the same body (`getPostTypeConfig('global')`, null when absent, `RuntimeException` when invalid) as a Pro-owned helper. Before moving, enumerate every free reference to `global` post-type handling (`rg -n "'global'|global\.yaml|getGlobalContentTypeConfig" FREE PRO packages -g '!vendor/**'`) and disposition each row in the handoff; free-side validation that is generic (any post type) stays.
     - Pro hooks the filter and returns `['globalSections' => ['enabled' => bool, 'editContext' => bool]]`. `editContext` replaces the `postId === 0` sentinel; Pro's global-sections edit page (`PRO/includes/AdminPages.php`, the data-cms it emits around `:397-416`) sets it true.
     - `scripts/check-package.mjs` `TIER_B_ALLOWLIST`: remove the MetaBox `:75` and AdminPages `:576` rows. The `assets/admin-chrome.css:11` comment row stays (comments naming Pro are allowed, D4).
   - TypeScript:
     - `src/contexts/CmsContext.tsx`: `CmsData` (`:68-85`) and `CmsContextValue` (`:87-112`) lose `isPremiumActive`, `globalSectionsEnabled` and `featureFlagsUrl`, and gain `extensions: Record<string, unknown>`. `WordPressProvider.tsx:220-251` passes it through; `src/test/TestCmsProvider.tsx` (`:30-33`, `:47-48`, `:62-63`, `:75-76`) gets an `extensions` prop defaulting to `{}`.
     - The three readers move to `useCms().extensions.globalSections` with a typed narrow helper beside the global-sections code: `ComponentSelectorModal.tsx:80-89` and `GlobalSectionsTab.tsx`. Free code must not name `globalSections` after psl-1-4/1-5; for now the helper sits with the global-sections modules that psl-1-5 moves.
     - Per P1: delete `FeatureFlagsProvider` and its context (`src/contexts/FeatureFlagsContext.tsx`, `App.tsx:11,208`), and the `featureFlagsUrl` prop chain. The `writeBundle` emit of `feature-flags.json` (`vite-plugins/feature-flags.ts:167-206`) and `dist/feature-flags.json` in the packager's required list (`scripts/package-free.mjs` `assertFinalTree`, `:772-798`) are removed in psl-1-5, which owns the build split.
   - Tests: `FREE/tests/MetaBoxTest.php:308-332` and `AdminPagesTest.php:2786-2838` (the exact data-cms key list at `:2820`) assert the new key set and that a filter callback's value arrives; a Pro test asserts the filter output on a post screen, on the global edit page, and with `global.yaml` absent. Vitest: `CmsContext.test.tsx:33`, `WordPressProvider.test.tsx:19,56-65`, `ComponentSelectorModal.test.tsx` global-sections block.
   - Validation: `make test`; `npm run type-check`, `npm run lint`, `npm run test`; `npm run build:free && npm run build:premium`; `npm run release:free`. Browser on both sites: free editor loads with `extensions: {}`; premium editor shows the Global Sections tab; Pro's global-section edit page hides it.
   - Generator template: `generator/refactor.md`. It replaces the detection approach and removes the old fields entirely (lesson `refactors-replace`); `.tsx` edits are incidental to the contract change.
   - Evaluator template: `evaluator/prompt.md`. Mixed PHP and TS; full suite, both PHPUnit suites (Docker preflight), browser on both sites.
   - Context files:
     - `FREE/includes/MetaBox.php`, `FREE/includes/AdminPages.php` (`renderEditorPage` range), `FREE/includes/ConfigLoader.php:160-210`.
     - `PRO/includes/Bootstrap.php`, `PRO/includes/AdminPages.php` (global-sections edit page).
     - `src/contexts/CmsContext.tsx`, `src/contexts/WordPressProvider.tsx`, `src/test/TestCmsProvider.tsx`, `src/contexts/FeatureFlagsContext.tsx`.
     - `.context/praxis/lessons/cross-source-schema-parity.md` (PHP producer and TS consumer must agree key for key).

4. **psl-1-4**: Free editor registries and the bootstrap split (global-sections code converted to register, still inside `src/`).
   - New modules (direct imports, no barrel; lesson `barrel-files`):
     - `src/editor/registries.ts`: module-level stores with `register*` and `get*` functions, following the module-singleton shape of `src/lib/migrations/failures.ts:55-67`:
       - `registerFieldComponent(type, { load | component, compound?: boolean })`, replacing the flag-gated assignments into `LAZY_FIELD_COMPONENTS` for extension types and the hard-coded `'global-section'` entries in `COMPOUND_FIELD_TYPES` (`FieldRenderer.tsx:140-145`) and `ALL_KNOWN_FIELD_TYPES` (`:148-162`). Free's own 21 flag-gated fields stay in the static map (they are free code, not extensions).
       - `registerSelectorTab({ id, label, isVisible(cms), Component })`, replacing the hard-coded tab trigger and content (`ComponentSelectorModal.tsx:32-34`, `:208-210`, `:289-304`). Registered `Component`s receive the modal's `handleSelect` (`:144-163`).
       - `registerSectionList(name, configs)`, replacing the duplicated `__globalWrapper` enrichment in `main.tsx:186-194` and `App.tsx:185-188`. `getSectionLists(base)` returns the base lists plus every registered list; both `reconcileValues` (`main.tsx:204-209`), `migrateFieldsLevel` (`:237-242`) and the providers (`App.tsx:209-210`) read it, so the enrichment exists once.
       - `registerEditorEffect(Component)`, rendered inside the provider tree after `ValidationProvider` (`App.tsx:213`) as a null-rendering component, replacing the flag-gated hook call at `App.tsx:90-93` (safer for the rules of hooks than calling registered hooks).
     - `src/editor/bootstrap.tsx`: `initSectionEditors()` moved verbatim from `main.tsx:63-258` (plus `bootstrap()` `:46-61`), reading the registries. `src/main.tsx` becomes the free entry: import and call `initSectionEditors()`.
     - All three `onSelect` callers resolve a synthetic config the same way: one exported helper beside the registries (`isRegisteredSectionConfig(config)`), used by `AddComponentButton.tsx:56` and `InsertionPoint.tsx` (psl-1-1's fix routes through it).
   - Global sections, still in `src/`, now register: a new `src/globalSections/register.ts` registers the field component, the selector tab (P2's `isVisible`), the internal section list and the orphan-reconciliation effect. `src/main.tsx` imports it under `__FEATURE_FIELD_GLOBAL_SECTION__` for this task only; psl-1-5 moves the file to `PRO_SRC` and deletes that import (lesson `predecessor-scaffolding-cleanup-at-contract-shift`).
   - Recursive descent: the section-list registry feeds `reconcileFields` (`sectionsDataLayer.ts:255-488`) through the existing all-lists fallback (`:91-104`). No new descent is written; the registry only changes where the lists come from (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`; spec Architecture names the contract).
   - Registration must complete before `reconcileValues` runs. Because ES modules evaluate imports before the importing module's body, `register.ts` imported above the `initSectionEditors()` call satisfies this; state it in a comment at the call site.
   - Tests (Vitest): each registry (register then read; duplicate type; unknown type still renders "unknown"); registration before reconcile keeps a wrapper instance; with nothing registered, a saved wrapper reconciles to a preserved `lostValues` stub (`sectionsDataLayer.test.ts:4482` precedent); selector-tab visibility; `isRegisteredSectionConfig` for all three callers.
   - Validation: `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free && npm run build:premium`. Browser (premium): the psl-1-1 flows plus orphan reconciliation (delete a global section in Pro's list, reload a page using it, confirm the orphan toast and stub).
   - Generator template: `generator/refactor.md`. It replaces hard-coded maps and flag branches with registries and removes the old paths; it also touches `.tsx`, but refactor takes priority over react-component (route criteria).
   - Evaluator template: `evaluator/prompt.md`. Full suite plus browser data-layer round-trips (lesson `data-layer-context-flow`: only the browser catches silent loss).
   - Context files:
     - `src/main.tsx`, `src/App.tsx`, `src/components/fields/FieldRenderer.tsx`, `src/components/ComponentSelectorModal.tsx`, `src/components/AddComponentButton.tsx`, `src/components/InsertionPoint.tsx`.
     - `src/lib/sectionsDataLayer.ts` (`reconcileSections` `:77-120`, `reconcileFields` `:255-488`), `src/lib/sectionLists.ts`, `src/lib/migrations/migrateSections.ts:59`.
     - `src/lib/migrations/failures.ts:55-67`: the module-store pattern to mirror.
     - `src/hooks/useGlobalSectionOrphanReconciliation.ts`, `src/components/GlobalSectionsTab.tsx`, `src/components/fields/GlobalSectionField.tsx`.
     - `.context/praxis/diagrams/architecture/reconciliation-flow.md`, `overall-architecture.md`.

5. **psl-1-5**: Move Pro's TypeScript to `pro/src/` with its own entry and build, and collapse the build profile.
   - Moves (`git mv`, so history follows):
     - Global sections: `src/globalSections/register.ts`, `src/components/GlobalSectionsTab.tsx`, `src/components/fields/GlobalSectionField.tsx`, `src/lib/globalSectionConfig.ts`, `src/lib/globalSectionsApi.ts` (delete the dead `create()`, `:43`), `src/hooks/useGlobalSectionOrphanReconciliation.ts`, each with its test.
     - Strings: the GlobalSectionsTab block (`src/strings/editor.ts:99-105`) and `globalSectionsTabLabel` (`:74`), and the GlobalSectionField block (`src/strings/fields.ts:89-96`), into `PRO_SRC/strings/globalSections.ts`. `loadingEllipsis` (`editor.ts:24-25`) stays in free (ClipboardTab uses it).
     - Types: `'global-section'` leaves the `FieldType` union (`src/types/index.ts:63`) and `SectionConfigField` (`:1079`). Pro extends the field-type set through declaration merging on an exported free interface (`FieldTypeExtensions` with a free-side `FieldType = CoreFieldType | keyof FieldTypeExtensions`), or, if merging cannot type the discriminated union cleanly, free's union keeps a generic `string`-keyed extension member. Record the choice; the evaluator checks `rg -n "global-section" src` returns no type hit. `SectionDescentPath` (`:1543`) moves with its only consumer.
     - Admin islands: all of `src/admin/**` to `PRO_SRC/admin/**`, with `UsageListPopup.tsx` filed under usage (`pro-free-source-split.md` §1).
     - Per P2, delete `src/components/GreyedOutTab.tsx`, `src/strings/upsell.ts` and their tests.
   - New Pro build files:
     - `pro/src/main.tsx`: imports `./globalSections/register`, then `initSectionEditors` from `@/editor/bootstrap`, then calls it.
     - `pro/vite.config.ts`: Vite root at the repo root (so manifest keys read `pro/src/main.tsx`, `pro/src/admin/…`, `src/preview/preview.ts`); aliases `@` → `src`, `@pro` → `pro/src`; inputs main, preview and the four islands (`vite.config.ts:101-122` today); `outDir` `PRO/dist`; same `manualChunks` (`:125-134`); its own `test` block (include `pro/src/**/*.test.{ts,tsx}`, same setup file `src/test/setup.ts`).
     - `pro/tsconfig.json`: paths for `@/*` and `@pro/*`; include `src` (Pro), `../src`, `../vite-plugins/feature-flags.d.ts`.
     - `pro/src/index.css`: `@import` free's `src/index.css`, plus its own `@source "."` line (free's `@source "../src"`, `src/index.css:25`, resolves relative to free's file and does not reach `pro/src`; the allow-list comment at `:12-24` asks for one source line per product tree). Prove with a class used only in a Pro island present in Pro's built CSS and absent from free's.
   - Free build files:
     - `vite.config.ts`: `resolveOutDir()` (`:8-16`) returns the free dist always; delete `isFreeBuild()` (`:18-20`) and the four island inputs; drop `__FEATURE_FIELD_GLOBAL_SECTION__` (`:69`) and `__FEATURE_GROUP_GLOBAL_SECTIONS__` (`:48`) from `define`; add the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` (declared in `feature-flags.d.ts:43`, absent from `define`; lesson `feature-flag-constants-live-in-two-places`); add `pro/**` to `test.exclude` (`:143-173`).
     - P1: delete `build-profiles/premium.yaml`; default profile in `vite-plugins/feature-flags.ts:108-110` becomes `build-profiles/free.yaml`; remove the `global-sections` group (`:21`) and its `.d.ts` lines (`:36`, `:40`); remove `writeBundle` (`:167-206`) and `dist/feature-flags.json` from `assertFinalTree`'s required list (`scripts/package-free.mjs:772-798`); update `vite-plugins/feature-flags.test.ts` (`:53-54`, `:66-88`).
     - `package.json`: `build:free` stays `npm run build`-equivalent; `build:premium` becomes `tsc -p pro/tsconfig.json --noEmit && vite build --config pro/vite.config.ts`; add `test:pro` (`vitest --config pro/vite.config.ts`) and `type-check:pro`. Add `test-pro` and `type-check-pro` to `.context/praxis/config/commands.json` and rewrite `notes.build-profiles`.
   - Pro PHP manifest keys (contract read, confirmed): `PRO/includes/AssetLoader.php` reads the `src/main.tsx` entry (around `:66-76`); `PRO/includes/AdminPages.php` reads `src/admin/global-sections-list/index.tsx` (`:559`), `src/admin/section-usage-list/main.tsx` (`:655`), `src/admin/sections-list/main.tsx` (`:754`), `src/admin/mass-migration/main.tsx` (`:859`) and `src/main.tsx` (`:592`, `:690`, `:789`, `:898`). All become `pro/src/…`. Confirm the preview key `AssetLoader::getPreviewScriptUrl` (`:185`) reads, and keep it `src/preview/preview.ts`.
   - Pro packaging: `scripts/package-pro.mjs` `PRO_SOURCE_STATUS_PATHS` (`:187`) adds `pro/` and `pro/vite.config.ts`'s discoverable config names; the root `vite.config.ts` stays an input (Pro's CSS imports free's). `scripts/check-package-pro.mjs`'s freshness rule runs `build:premium` and needs no change.
   - Free shared tests that exercise Pro move or become generic: the Global Sections describe block in `ComponentSelectorModal.test.tsx:930-1070` becomes a registered-tab test with a neutral fixture; `ConfigContext.test.tsx:415-481` and `sectionsDataLayer.test.ts:4426-4540` use a neutral registered list name (the handle `__global_wrapper__` is a Pro identifier); the Pro-specific cases move to `PRO_SRC`.
   - Comments in free that name Pro history may stay (D4). Comments that describe Pro behaviour as free behaviour are corrected.
   - Validation:
     - `npm run type-check && npm run lint && npm run test && npm run build:free`.
     - `npm run type-check:pro && npm run test:pro && npm run build:premium`.
     - `npm run release:free` and `npm run release:pro`.
     - `make test`.
     - `rg -n "globalSection|GlobalSection|global-section|__global_wrapper__|isPremiumActive|upsell|GreyedOutTab|__FEATURE_FIELD_GLOBAL_SECTION__" src vite.config.ts vite-plugins build-profiles; echo sweep-done`: every hit dispositioned in the handoff (comments naming history only).
     - Built-bundle check: `rg -uu -g '!*.map' -c "__global_wrapper__|globalSectionsTabLabel|installProCta" FREE/dist` returns nothing (lesson `bundle-rebuild-precondition-for-typescript-regressions`, source-map clause).
     - Browser (premium): editor load, Global Sections tab, insert between sections, the four Pro admin islands (each mounts and fetches), live preview; island freshness checked on each island chunk's content hash, not `main-*` (same lesson, island-chunk discriminator).
   - Generator template: `generator/refactor.md`. A restructure that moves files and removes the old build profile and flag; the old layout must not survive.
   - Evaluator template: `evaluator/prompt.md`. Full suite on both builds, both release gates, browser across editor, islands and preview.
   - Context files:
     - psl-1-4's handoff (the registries' final API; lesson `handoff-runtime-read`).
     - `vite.config.ts`, `vite-plugins/feature-flags.ts`, `vite-plugins/feature-flags.d.ts`, `vite-plugins/feature-flags.test.ts`, `build-profiles/free.yaml`, `tsconfig.json`, `tsconfig.app.json`, `src/index.css`, `package.json`.
     - `PRO/includes/AssetLoader.php`, `PRO/includes/AdminPages.php`.
     - `scripts/package-free.mjs` (`assertFinalTree`), `scripts/package-pro.mjs` (`PRO_SOURCE_STATUS_PATHS`).
     - `.context/praxis/lessons/build-input-set-is-what-the-toolchain-reads.md` (Tailwind source detection).

6. **psl-1-6**: Make the free toolchain work with Pro absent, prove it in a scratch copy, and add a source-level Pro guard for `src/`.
   - Changes (P3: each tolerates absence with one logged skip line; never a silent pass):
     - `tests/e2e/shared/global-setup.ts`: require only the sites whose projects are selected (`:64-91`, `:148-167`). `playwright.config.ts`: define the premium projects (`:60`, `:77`) only when `PRO` exists, and resolve `PREMIUM_BASE_URL` (`:17`) lazily (the resolver throws when unset, `tests/e2e/shared/site-config.ts:98`). Lesson `playwright-globalsetup-failure-skips-globalteardown`: any new early return in setup leaves no half-mounted state.
     - `Makefile` `test` (`:138-149`): run the Pro suite when `../section-editor-kit-pro/tests` exists, else print one skip line; `make-pot` already skips Pro when unmounted (`:157-167`), confirm the same for `check-pot`.
     - `scripts/export-docs-links.mjs`: `SCAN_ROOTS_REL` (`:79`) tolerates a missing Pro `includes/` with a logged skip (it throws "scan root not found" at `:340` today). Docs-links output must stay byte-identical with Pro present (`npm run check:docs-links`).
     - `package.json` `lint:config:field-types` (`:34`): lint Pro's directory only when it exists.
     - `FREE/tests/ConfigTransformerTest.php:2260` globs Pro's field-types directory directly; skip that data set when absent.
     - `tests/fixtures/migrations/parity-cases.json` `_meta.php_consumer` names a Pro test path: keep as a comment-like reference (D4) or reword; record.
     - New `scripts/check-free-source.mjs` plus test, and `npm run check:free-source`: scans `src/` (and the root config files the free build reads: `vite.config.ts`, `vite-plugins/`, `build-profiles/`, `tsconfig*.json`) for the Tier A identifiers imported from `scripts/check-package.mjs` (`TIER_A_IDENTIFIERS`, `:115-180`, exported unchanged) plus the global-sections and Pro module names. Comment-only lines are allowed by an explicit rule (D4). Exit codes 0/1/2 like the checker family. Add to commands.json.
   - Free-only proof (in the handoff and re-run by the evaluator): `cp -a` the repo to a `mktemp -d` scratch dir outside the repo (`realpath` asserted), delete `pro/` and `PRO` there, symlink `node_modules`, then run `npm run build`, `npm run type-check`, `npm run lint`, `npm run test` and `npm run check:free-source`; record exit codes. Then `rg -uu -g '!*.map'` over the scratch free `dist/` for the Tier A identifiers returns nothing. The default build writes to `FREE/dist` (spec Requirements, Source split).
   - Flip A1 (lesson `flip-avl-row-at-validating-phase-not-closure`): Confirmed or Refined, citing psl-1-5's and this task's browser evidence and the single-instance check (one `vendor-react` chunk in Pro's manifest; sonner toasts from a Pro effect reach the free `<Toaster/>`).
   - Validation: the free-only proof above; `npm run check:free-source`; full `npm run test`, `npm run test:pro`, `make test`; Playwright free and premium projects run sequentially (lesson `playwright-concurrent-dispatch-shared-docker-race`): `npx playwright test --project=spot-check-free --output test-results/psl-1-6-free`, then `--project=spot-check-premium --output test-results/psl-1-6-premium`.
   - Generator template: `generator/general.md`. Test infrastructure, Makefile, scripts and a small Node checker; no React.
   - Evaluator template: `evaluator/prompt.md`. Re-runs the scratch-copy proof and the Playwright dispatch variant.
   - Context files:
     - `tests/e2e/shared/global-setup.ts`, `tests/e2e/shared/site-config.ts`, `playwright.config.ts`, `Makefile`.
     - `scripts/export-docs-links.mjs`, `scripts/check-package.mjs` (`TIER_A_IDENTIFIERS`), `scripts/check-package.test.ts` (scratch-tree test helpers `:105-145`).
     - `.context/praxis/research/pro-free-source-split.md` §5 (the free-only blockers list).

7. **psl-1-review**: Phase 1 review (`review/phase-review.md`). A review trigger: it reality-tests A1 before the rename builds on the new layout.

**Gotchas**:
- `npm run release:free`, `check:package`, `release:pro` and `make plugin-check` each rebuild a `dist/`; never run two at once (`.context/praxis/config/commands.json` notes).
- The premium Docker site serves `PRO/dist`; every browser check after a TS edit needs `npm run build:premium` first, and the free site needs `npm run build:free`.
- Moving files breaks `vi.mock` paths in tests that mock moved modules; the refactor template's interface-extension pre-sweep (`rg -l "<module>" src pro`) lists them up front.
- Tailwind v4 reads every non-ignored file unless sources are pinned (lesson `build-input-set-is-what-the-toolchain-reads`); prove Pro's CSS contains Pro classes rather than assuming the `@import` carries them.

---

### Phase 2: Prefix rename

**Goal**: Every PHP and PHP-registered identifier follows the D5/D6 mapping across both plugins, `packages/sek-core`, the themes, `starter/`, `demo-content/`, tests, tooling and runbooks. A fresh sweep returns zero hits outside the committed allowlist, and Plugin Check with prefixes enforced reports no prefix finding. (Docs-site pages are the one stratum left for psl-5-1, which closes it with the same sweep.)
**Complexity**: 16hr
**Dependencies**: Phase 1.

Every slice renames one identifier class in every consumer at once, so free and Pro never disagree. Each slice ends with both PHPUnit suites, Vitest on both builds, and the Playwright projects that touch the class green.

**Tasks**:

1. **psl-2-1**: Commit the rename mapping, the allowlist and the sweep gate.
   - Files:
     - `scripts/prefix-rename/mapping.yaml`: one row per old form → new form, with its class (namespace, function, constant, hook, option, meta, transient, table, nonce/field, REST, handle, slug, route/query var, window global, theme helper) and its assigned slice (`psl-2-2` … `psl-2-6`). Built from the spec's Data Models tables, not from the research list alone.
     - `scripts/prefix-rename/allowlist.yaml`: the out-of-scope tokens from spec Data Models "Allowlist" (CSS classes and variables, `data-sek-*`, `sek:*` events, `sek-selector-view`, `$sekAttr`, `window.sekInit`/`sekDestroy`, the `SEK requires at least` / `SEK tested up to` headers, file and directory names including `packages/sek-core`, `.sek.yml`, the `sek` CLI, text domains and slugs, `__googleMapsCallback__` and `gm_authFailure`, dev-only env vars, Docker names, e2e-only post types and shortcode keys, heredoc labels `SEK_TIER_A_EOF` / `SEK_MU_PLUGIN_EOF`, the JSON sentinels `$sekWrapper` and `__sek_global_sections`, the schema `$id` host) as regexes with a reason each.
     - `scripts/check-prefix-sweep.mjs` plus `scripts/check-prefix-sweep.test.ts`, and `npm run check:prefix`: scans a fixed domain (both plugins, `packages/`, the three themes, `src/`, `pro/src/`, `tests/`, `scripts/`, `operations/`, root config files, readmes; `docs-site/` with `--include-docs`) for every old form in the mapping, subtracts allowlist matches, prints per-file hits and a count, exits 0/1/2. `--slice <id>` limits to that slice's rows (used by each slice's evaluator). It must not contain its own banned tokens literally where that would self-match (lesson `detector-must-not-contain-its-own-token`): the mapping is data, the script holds no token.
   - Completeness (lesson `enumerate-then-reconcile-for-completeness-contracts`): before writing the mapping, run an inventory-independent distinct-token enumeration per stratum (`rg -o --no-filename '\b(sek|SEK|sekp|sekpro|SEKPro|SEK_PRO|wcp)[A-Za-z0-9_\\/-]*' <stratum> | sort -u`), and reconcile every distinct form to exactly one disposition (a mapping row or an allowlist rule). The reconciliation table is committed as `scripts/prefix-rename/reconciliation.md`, because the greppable artefact is what the closing sweep scans.
   - Validation: `npm run test -- scripts/check-prefix-sweep.test.ts` (an old form fails; an allowlisted form passes; a planted form in a binary-free text file in each stratum is caught; one mutant per attribute); `npm run check:prefix` runs and reports the full baseline count (expected non-zero; recorded as the starting inventory).
   - Generator template: `generator/node-build-script.md`. A standalone checker script with an enumerated scan domain and fail-closed exit codes.
   - Evaluator template: `evaluator/sweep-verification.md`. Phase Sw's pre-sweep baseline and out-of-scope exclusion completeness checks are the load-bearing verification.
   - Context files:
     - `.context/praxis/research/sekeditor-prefix-rename-surface.md` (all sections; it is a floor, not the inventory).
     - `.context/praxis/specs/public-source-launch/spec.md` Data Models.
     - `scripts/check-package.mjs` (rule and exit-code conventions), `scripts/check-package.test.ts` (scratch-tree tests).

2. **psl-2-2**: Slice 1, namespaces and autoload.
   - Scope: `SEK\` → `SEKEditor\` (including `SEK\Core\`, `SEK\Migrations\`, `SEK\Tests\`), `SEKPro\` → `SEKEditorPro\`, in class code, `use` lines, string class references (`PRO/section-editor-kit-pro.php:97,100`; `FREE/tests/PluginActivationTest.php:9-13`; `scripts/plugin-check.sh:321-338`; inline composer fixtures in `scripts/check-package.test.ts:79-80,971` and `scripts/check-package-pro.test.ts:61-62,163,216,851-852`; `scripts/export-docs-links.test.ts:145`), the themes' fully qualified `\SEK\SectionRenderer` (sage and starterkit `sek-section.blade.php`, classic `inc/render.php`, `index.php`, `page.php`), e2e (`SEKPro\` ×4), and the PSR-4 maps (`FREE/composer.json:27-36`, `PRO/composer.json:12-21`, `packages/sek-core/composer.json:9-13`).
   - Composer: regenerate the free lock's sek-core block (`FREE/composer.lock:199-224`; its `autoload` at `:211-215` copies the package's map) with `composer update section-editor-kit/sek-core` inside the free php-cli container, then `composer dump-autoload` in both plugin directories. Contract read to confirm at task time: the lock's `transport-options` (`symlink: true, relative: true`, `:220-223`) survive the update; the release packager rewrites the staged lock, never the committed one (lesson `composer-path-repo-install-follows-the-lock`). Pro's lock has no sek-core entry and its `content-hash` does not cover `autoload`; confirm by re-running `composer validate` in Pro.
   - Validation: `npm run check:prefix -- --slice psl-2-2` exits 0; `make test`; `npm run release:free` (`checkClassmap`, `package-free.mjs:664`, fails on a stale map); `npm run release:pro`; `bash scripts/plugin-check.sh` (its smoke asserts class names); Playwright both projects, sequential.
   - Generator template: `generator/refactor.md`, Ledger-Authorised Rename Sub-Variant. A total rename driven by the mapping's `assigned_task` column.
   - Evaluator template: `evaluator/sweep-verification.md`, plus the PHPUnit and packaging gates above.
   - Context files: `scripts/prefix-rename/mapping.yaml`, `reconciliation.md` (psl-2-1's output), the composer files above, `scripts/plugin-check.sh`.

3. **psl-2-3**: Slice 2, functions, constants and globals.
   - Scope:
     - Free functions: `sek()` → `sekeditor()` (and every `function_exists('sek')` guard), `sek_text`, `sek_render_sections`, `sek_docs_url` (function and filter), `sek_compose_shortcode_value`, `sek_theme_uri`, `sek_extension_registry`, `sek_bootstrap` (`FREE/section-editor-kit.php:46-89`, `FREE/includes/helpers.php`). Pro: `sekp_fs` → `sekeditorp_fs` (with `global $sekp_fs`, `PRO/section-editor-kit-pro.php:44-89`).
     - Constants: `SEK_*` → `SEKEDITOR_*` (`FREE/section-editor-kit.php:23-31`), `SEK_PRO_*` → `SEKEDITORP_*` (`PRO/section-editor-kit-pro.php:91-94`).
     - `$GLOBALS` slots (`sek_section_renderer`, `sek_section_render_service`, `sek_extension_registry`) → `sekeditor_*`; starter file-scope `$sek_starter_*` variables → `$sekeditor_starter_*`.
     - Theme-owned helpers per P8 (`sek_image`, `sek_image_url`, `sek_resolve_attachment_id`, `sek_static_map`, `App\sek_download_url`).
     - Every consumer: three themes (classic 15 `sek()` sites, starterkit 4, sage 4; `sek_text` 258 sites), `FREE/starter/`, `StarterInstaller::PAGE_PHP_REPLACEMENT` (`FREE/includes/StarterInstaller.php:55`, pinned by `StarterInstallerTest:503`), tests.
     - Tooling that hard-codes names: `scripts/export-docs-links.mjs:358` (`SEK_DOCS_BASE_URL` regex), `scripts/pro-test-build.mjs:57` (`SEK_PRO_VERSION` regex), `scripts/plugin-check.sh:62` (`MARK_RE` becomes `section-editor-kit|SEKEditor\\|sekeditor_`) and its smoke checks (`:287-393`), `Makefile:146` stays (`WP_TESTS_LOAD_SEK_PRO` is a dev env var, allowlisted).
     - Runbooks whose `sed` reads constants: `operations/release-free.md:68-90` (Block B), `operations/release-pro.md:34,61,267-338`, `operations/release-wporg-svn.md:203,518-540` (Block J's "keep `sek()` as public API" text is rewritten to the new names), `operations/dev-environment.md:14-56`, `operations/accounts.md:509`.
   - Version-gate edit order (lesson `wp-cross-plugin-hook-contract`, edit-order facet): the Pro guard reads the free constant by name, so rename `SEK_VERSION` and its Pro readers in the same commit, make no dev-site request between the edits, and prove with `wp plugin list` on the premium site before and after that Pro is still active.
   - Not shipped but maker-owned: the gitignored dev mu-plugin `site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/*.php:13-23` uses `sekp_fs`; it is untracked, so the generator lists the edit in the handoff and the maker applies it (or the agent edits it, since it holds no secret).
   - Validation: `npm run check:prefix -- --slice psl-2-3`; `make test`; `npm run check:docs-links` (A8 evidence: the JSON must be byte-identical); `npm run release:free`; `bash scripts/plugin-check.sh`; Playwright both projects; agent-browser: the starterkit and classic themes render a seeded page on the free site.
   - Generator template: `generator/refactor.md`, Ledger-Authorised Rename Sub-Variant.
   - Evaluator template: `evaluator/sweep-verification.md`, plus the gates above.
   - Context files: psl-2-2's handoff, `scripts/prefix-rename/mapping.yaml`, `FREE/section-editor-kit.php`, `FREE/includes/helpers.php`, `PRO/section-editor-kit-pro.php`, the three themes' helper files (`site/web/app/themes/sage/app/helpers.php`, `site/web/app/themes/starterkit/app/helpers.php`, `site/web/app/themes/starterkit-classic/inc/helpers.php`), `scripts/plugin-check.sh`, `operations/release-free.md`.

4. **psl-2-4**: Slice 3, hooks and stored-data names.
   - Scope:
     - Hooks: `sek/theme_directory`, `sek/theme_uri`, `sek/render_mode`, `sek/register_extensions`, `sek/render_global_section`, `sek/editor_extensions` (psl-1-3) → `sekeditor/*`; `sek_text_value` → `sekeditor_text_value`; `admin_post_sek_*` (six, `FREE/section-editor-kit.php:139-144`) → `admin_post_sekeditor_*`; Pro `sek_migrations_sweep_chunk_size` / `sek_migrations_sweep_chunk` (`PRO/includes/RestController.php:1694,1778`) and `sekp_fs_loaded` → `sekeditorp_*`.
     - Stored names: `_sek_data` → `_sekeditor_data` (`register_post_meta`, `FREE/includes/PostMeta.php`), `_sek_demo_content` (post, attachment and user meta, `DemoImporter::MARKER_META_KEY`), options (`sek_google_maps` with its Settings API group and section, `sek_starter_install`, the four demo options), the transient prefix `sek_demo_notice_`, tables (`{prefix}sek_clipboard` → `sekeditor_clipboard`; Pro `sek_global_sections` / `sek_section_usage` → `sekeditorp_*`), the Blade-shared `$_sek_data` (`PreviewController.php:422`) and its theme readers, nonce actions and fields, `$_POST` field names (including the `sek_config_path` id read by `FilePathSync.tsx:15` and Pro's `sek_gs_*` fields read by `PRO/admin/global-sections-edit.js:41-43`), file-mod contexts, the `sek_newsletter_signup` shortcode (`DemoShortcodes.php:40` and the demo fixture `starterkit-showcase.json:185`).
     - Consumers: themes (`sek/render_mode` filters in sage and starterkit `app/filters.php`, `sek/render_global_section` fires in the three theme partials, `$_sek_data`), e2e (`_sek_data` 85, `sek_data` 29, table names 14, `sek/theme_directory` 7, the mu-plugin), `Makefile:42` help text, `docs/` in the free plugin, `commands.json` notes that cite `_sek_data`.
   - Zero users, no migration (D7, A7). The dev and e2e databases still hold old keys: write a one-off, untracked dev-environment script (scratch dir, `docker cp` + `wp eval-file`, never shipped, per commands.json `wp-eval-bootstrap-globals.prefer-eval-file`) that renames the meta keys, options and tables on both Docker sites, then reactivate both plugins (tables are created and the rewrite rule flushed only on activation). Record the before/after counts. The live-reproduction posts on the premium site are kept by this script, not re-seeded.
   - Validation: `npm run check:prefix -- --slice psl-2-4`; `make test`; Playwright both projects (save-path specs layer UI, meta readback and REST; lesson `playwright-spec-multi-layer-assertion-shape`); browser save round-trip with `_sekeditor_data` readback on both sites; the starter install/remove flow on the free site.
   - Generator template: `generator/refactor.md`, Ledger-Authorised Rename Sub-Variant.
   - Evaluator template: `evaluator/sweep-verification.md`, plus `php-test` and the browser save round-trip.
   - Context files: psl-2-3's handoff, the mapping, `FREE/includes/PostMeta.php`, `DemoImporter.php`, `Settings.php`, `StarterInstaller.php`, `ClipboardTable.php`, `PRO/includes/RestController.php`, `tests/e2e/mu-plugin/sek-e2e-fixtures.php`, `.context/praxis/config/commands.json` (`docker-db-query`, `wp-eval-bootstrap-globals`).

5. **psl-2-5**: Slice 4, wire names: REST, handles, page slugs, routes and window globals.
   - Scope:
     - REST: free routes to `sekeditor/v1` (`FREE/includes/RestController.php:29`), Pro routes to their own `sekeditorp/v1` (`PRO/includes/RestController.php:46`), with every JS caller in `src/` and `pro/src/` (about 50 strings), e2e (63) and tests.
     - Script and style handles: free `sek-*` → `sekeditor-*` (`FREE/includes/AssetLoader.php:44,54,89,116,164,177`; the ESM filter at `FREE/section-editor-kit.php:263-276`); Pro `sekpro-*` → `sekeditorp-*`, including Pro's dequeues of free handles (`PRO/includes/AssetLoader.php:46-64`), its use of `sek-fonts`, and its ESM filters (`PRO/section-editor-kit-pro.php:183-228`).
     - Admin page slugs and the screen ids WordPress derives from them (`toplevel_page_sek-config` and the rest; about 30 test hits), help-tab ids, and `admin_url('admin.php?page=sek-…')` builds; Freemius's `menu.slug` config (`PRO/section-editor-kit-pro.php:66-68`).
     - The preview route `sek-preview/…` → `sekeditor-preview/…` (`FREE/includes/PreviewController.php:11-12`; JS at `src/components/PreviewPanel.tsx:29` and Pro's `MassMigrationPreviewDialog.tsx`), query vars `sek_preview_post_id` / `sek_preview_mode`.
     - Window globals: `sekCurrentValues` → `sekeditorCurrentValues` (`App.tsx:26-33,80-83`; read by `src/integrations/yoast/index.ts:96`); `__sekPreviewCleanup` → `__sekeditorPreviewCleanup` (`src/preview/preview.ts:159-173,427`); Pro's dead `wcpGlobalSectionsList`, `wcpSectionUsageList`, `wcpSectionsListUsageButton` localizations dropped (`PRO/includes/AdminPages.php:620,716,814`); `wcpMassMigration` → `sekeditorpMassMigration` (`:919`, its reader in Pro's `MassMigrationPreviewDialog.tsx`, 30 e2e hits) and `scripts/check-package.mjs:156` Tier A (the denylist must follow the rename or the premium-leak check weakens).
     - `DOCS/src/assets/screenshots/manifest.yaml:410-660` names page slugs: update the slugs (docs-site commit). Recapture is not required unless a capture shows the old slug; record which captures show a URL bar.
   - Validation: `npm run check:prefix -- --slice psl-2-5`; Vitest both builds; `make test`; rebuild both bundles before any browser step; Playwright both projects (lesson `string-rename-breaks-value-asserting-e2e-specs`: sweep `tests/e2e/` for every old value as a stable substring and dispatch every matched spec); agent-browser on both sites: editor load, save, live preview (the iframe POSTs to `/sekeditor-preview/…`; `browser-testing.sek-preview-payload-capture`), the Yoast bridge reading `window.sekeditorCurrentValues`, the four Pro islands, Pro REST calls on `sekeditorp/v1`; `npm run release:free`; `npm run release:pro`.
   - Generator template: `generator/refactor.md`, Ledger-Authorised Rename Sub-Variant. Crosses PHP, TS and e2e.
   - Evaluator template: `evaluator/prompt.md`. The browser and Playwright surface dominates; the sweep sub-checks come from `--slice`.
   - Context files: psl-2-4's handoff, the mapping, both `RestController.php` and `AssetLoader.php` files, `FREE/includes/PreviewController.php`, `src/components/PreviewPanel.tsx`, `src/preview/preview.ts`, `src/integrations/yoast/index.ts`, `PRO/includes/AdminPages.php`, `.context/praxis/diagrams/preview/initial-load-sequence.md`.

6. **psl-2-6**: Slice 5, readmes, prose, generated artefacts and the kit ZIP.
   - Scope: `FREE/readme.txt` (lines `:20,21,76,78,84,92,94` cite `_sek_data`, `sek_render_sections()`, `sek/render_mode`), `FREE/docs/`, root `README.md`, `features-summary.md`, `docker/README.md`, `ARCHITECTURE.md`, plugin `docs/live-preview-theme-guide.md`, the four diagrams that name renamed identifiers (`first-run-install-flow.md`, `release-pipeline.md`, `preview/initial-load-sequence.md`, `preview/live-update-cycle.md`), and `.context/praxis/config/commands.json` prose that names old identifiers (`docker-db-query`, `wp-eval-bootstrap-globals`, `classic-theme-testing`, `notes.*`). Historic records (completed specs, lessons, old handoffs) are not rewritten; the sweep domain excludes `.context/praxis/specs/`, `.context/praxis/lessons/` and `.context/praxis/research/` by design (they describe the past).
   - Generated artefacts: `make make-pot` then `make check-pot` for both plugins (lesson `schema-generation-invariant`, header-msgid facet: any header edit needs `make-pot`); `npm run generate:schema` only if a schema embeds a renamed name (expect none; prove with `npm run check:schema`).
   - Kit ZIP: commit the theme edits first (the builder checks the theme trees are clean after writing; `MKT/scripts/build-kit-zip.mjs:402-411`), then `cd marketing-site && npm run build:kit`, list the archive (`unzip -l`) and grep it for old helper names (lesson `git-listed-packagers-ship-only-tracked-files`), and commit the ZIP in marketing-site. The deploy is psl-5-3.
   - Validation: `npm run check:prefix` (whole domain except `docs-site/`) exits 0 on this slice's rows; `make check-pot`; `npm run check:schema`; `unzip -l marketing-site/public/downloads/starterkit-kit.zip` plus `unzip -p … | rg -c 'sek_text\(|function_exists\(.sek.\)'` returns nothing; `cd marketing-site && npm run test`.
   - Generator template: `generator/mechanical-sweep.md`. Prose and generated artefacts with a frozen catalogue and inventory.
   - Evaluator template: `evaluator/sweep-verification.md`.
   - Context files: psl-2-5's handoff, the mapping, `marketing-site/scripts/build-kit-zip.mjs`, `.context/praxis/lessons/schema-generation-invariant.md`.

7. **psl-2-7**: Completeness gate.
   - Steps:
     - A fresh inventory-independent enumeration (the psl-2-1 command, rerun per stratum, not the mapping) reconciled row by row against the mapping and allowlist; any new form is a finding fixed in scope.
     - `npm run check:prefix` (whole domain except `docs-site/`) exits 0.
     - Plugin Check with prefixes enforced: `npm run release:free`, then `bash scripts/plugin-check.sh`. After the rename the Prefix_Scanner detects `sekeditor` (namespace candidates always count; the 4-character floor no longer discards the prefix; `sekeditor-prefix-rename-surface.md` Risks 1). The gate requires no `PrefixAllGlobals` finding in `build/pcp-report.json`. Confirm the scanner's behaviour by reading the installed Plugin Check 2.1.0 source (pinned in `site/composer.json:50`) rather than the research's 2.2.0 notes (lesson `verify-framework-specifics-against-installed-source`, environment-branches facet), and prove the gate with one planted unprefixed global in a scratch copy (`ARTIFACT=<scratch>`), then a real run so `build/pcp-report.json` reflects the artifact.
     - Full suites: `make test`, `npm run test`, `npm run test:pro`, both builds, both release gates, Playwright both projects.
     - Flip A3 (completeness proof) and A8 (docs-links byte-stable, from psl-2-3's `check:docs-links` evidence) to terminal states.
   - Generator template: `generator/general.md` on `base/evaluator-first-pipeline.yaml`. An assessment task; the generator runs only if the gate finds residue.
   - Evaluator template: `evaluator/sweep-verification.md`.
   - Context files: every Phase 2 handoff, `scripts/prefix-rename/reconciliation.md`, `scripts/plugin-check.sh`, `.context/praxis/lessons/scanner-default-ignores-hide-first-party-code.md`.

8. **psl-2-review**: Phase 2 review.

**Gotchas**:
- Overlapping tokens: rename longer forms first (`SEK_PRO_` before `SEK_`, `sek_migrations_sweep_` before `sek_`, `sekpro-` before `sek-`), and never apply a bare `sek_` replacement: `sek_e2e_*` post types and `SEK_E2E_*` env vars are allowlisted.
- `make check-pot` fails on any header or msgid line move; regenerate at the end of every slice that edits PHP strings' line positions, or once in psl-2-6 and accept a red `check-pot` in earlier slices only if each slice's validation list excludes it. Prefer regenerating per slice (green throughout).
- Renaming a table name orphans dev-site data until the dev script runs; run it before any browser step in psl-2-4.
- The free site's TLS certificate is expired; launch agent-browser with `--ignore-https-errors` on the first command (`commands.json` `browser-testing.dev-site-tls`).

---

### Phase 3: Channel builds, updater, free 1.0.1

**Goal**: One tree produces a `github` build (with `Update URI` and the updater) and a `wporg` build (with neither). The updater is tested, release tooling writes `update.json`, go-live W-4's two gates exist, and free 1.0.1 is published on the mirror.
**Complexity**: 16hr
**Dependencies**: Phase 2.

**Tasks**:

1. **psl-3-1**: Channel-aware packager and gate.
   - `scripts/package-free.mjs`:
     - Parse `--channel=github|wporg` (required; a missing or unknown value is a named `[package-free] FAILED:` line). Today the CLI takes no arguments (`:959-966`).
     - Output per P4: `build/<channel>/section-editor-kit/` and `build/<channel>/section-editor-kit.zip` (constants `BUILD_DIR`/`OUT_TREE`/`OUT_ZIP`, `:184-186`, become channel functions; `writeZip`'s parameters, `:752-770`, already take paths).
     - Channel rules applied while choosing the kept set, before staging, so the classmap is built from the staged tree (contract read, confirmed: `packageFree()` copies kept files at `:840-841`, then stages Composer and installs at `:857-887`, then runs `checkClassmap`): `wporg` drops `includes/Updater/`; `github` keeps it.
     - Header transform for `github` only: insert `Update URI: https://github.com/worldofth/section-editor-kit` into the staged main file's header after `Requires at least:` (today the header is copied verbatim, `copyRelFiles`, `:475-481`). The source main file never carries the line, so the dev sites stay inert to the updater.
     - Export a `channelRules(channel)` helper for the checker and the export's reproducibility gate.
   - `scripts/check-package.mjs`:
     - `--channel=` (required), default artifact dir `build/<channel>/section-editor-kit`.
     - `ruleMainFile` (`:342-364`): `github` requires exactly that `Update URI` line; `wporg` forbids any `Update URI` (the Plugin Check form `!^(https?://)?(wordpress.org|w.org)/plugins?/…$!i` is the only accepted value, and none is written today).
     - A new `updater` rule: `github` requires `includes/Updater/`; `wporg` forbids it and forbids Plugin Check's updater code patterns anywhere in PHP (`'plugin-update-checker'`, `WP_GitHub_Updater`, `WPGitHubUpdater`, `class [A-Z_]+_Plugin_Updater`, `updater\.\w+\.\w{2,5}`, `site_transient_update_plugins`, `YahnisElsts\\PluginUpdateChecker`, `PucFactory::buildUpdateChecker`, `pre_set_site_transient_update_\w+`, `_site_transient_update_\w+`, `auto_update_plugin\b`; `wporg-rules-gaps.md` Q1, from `Plugin_Updater_Check.php:189-198,232-237`). Re-read those regexes from the installed Plugin Check source at task time.
     - source-parity (`compareSource`, `:723`): the `github` main file equals the source main file plus the inserted line; `wporg` equals it byte for byte; the updater directory is in or out per channel.
   - `package.json`: `package:free` and `check:package` take the channel argument; `release:free` becomes `npm run package:free -- --channel=github && npm run check:package -- --channel=github && npm run package:free -- --channel=wporg && npm run check:package -- --channel=wporg` (update.json is added in psl-3-4). `scripts/plugin-check.sh:141` default becomes `build/wporg/section-editor-kit`; `scripts/assemble-release-mirror.mjs` `FIXED_PATHS` (`:121-126`) read `build/github/`. Update commands.json notes (`package-free`, `check-package`, `release-free`, `plugin-check`).
   - Tests: per channel in `scripts/check-package.test.ts` (scratch trees via `scratch()`/`put()`/`cleanTree()`, `:105-145`): a `wporg` tree with an `Update URI`, with the updater directory, with each code pattern planted (one mutant per pattern), and a `github` tree missing the header or the directory; `scripts/package-free.test.ts` for argument parsing and `channelRules`.
   - Validation: `npm run test -- scripts/package-free.test.ts scripts/check-package.test.ts`; `npm run release:free` (both channels exit 0); `bash scripts/plugin-check.sh` (wporg); `unzip -l build/github/section-editor-kit.zip | rg 'includes/Updater/'` hits and the same on `build/wporg/` does not; `unzip -p build/github/section-editor-kit.zip section-editor-kit/section-editor-kit.php | rg -c '^ \* Update URI:'` is 1 and 0 for wporg.
   - Generator template: `generator/node-build-script.md`, Paired Release-Gate Checker Shape.
   - Evaluator template: `evaluator/prompt.md`. Runs both channels, the planted-violation tests and Plugin Check.
   - Context files: `scripts/package-free.mjs`, `scripts/check-package.mjs`, `scripts/check-package.test.ts`, `scripts/package-free.test.ts`, `scripts/plugin-check.sh`, `scripts/assemble-release-mirror.mjs`, `.context/praxis/research/wporg-rules-gaps.md` Q1, `.context/praxis/lessons/enumerate-then-reconcile-for-completeness-contracts.md` (gate-scope facet).
   - The updater directory does not exist until psl-3-3. This task plants a stub `includes/Updater/` only in test scratch trees; the real `github` build has no updater until psl-3-3, so the `github` rule is written but its live pass is proven in psl-3-3. Record this in the handoff as a forward reference owned by psl-3-3.

2. **psl-3-2**: Go-live W-4's two free release gates.
   - From `.context/praxis/specs/archive/go-live/follow-up.md:31-35`: (a) a `vendor-tree` rule for the free `vendor/` in `check-package.mjs` (free `vendor/` is judged today only by `vendor-no-dev` and `no-symlinks`), mirroring Pro's `vendor-tree` rule in `scripts/check-package-pro.mjs` (adapted: free vendors `section-editor-kit/sek-core` plus Composer's files); (b) an inclusion rule that fails when a tracked-or-untracked PHP file under `includes/` (and `starter/`) is absent from the artifact (lesson `git-listed-packagers-ship-only-tracked-files`; gl-4-6's `SvgPathResolver.php`). Both run per channel; the inclusion rule accounts for `wporg` dropping `includes/Updater/`.
   - Tests: planted controls per rule (an extra vendor dir, a missing classmap file, an untracked `includes/Foo.php` absent from the artifact).
   - Validation: `npm run test -- scripts/check-package.test.ts`; `npm run release:free`.
   - Generator template: `generator/node-build-script.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files: `scripts/check-package-pro.mjs` (its `vendor-tree` rule and doc, `commands.json` `notes.check-package-pro`), `scripts/check-package.mjs`, the go-live follow-up lines above.

3. **psl-3-3**: The GitHub updater.
   - Files (new): `FREE/includes/Updater/GitHubUpdater.php` (namespace `SEKEditor\Updater`; the class name must not match `class [A-Z_]+_Plugin_Updater`), and a loader line in `FREE/section-editor-kit.php`: `if (file_exists(__DIR__ . '/includes/Updater/GitHubUpdater.php')) { … register … }` (spec D8/D9 `file_exists` guard; autoloading alone would not give the `wporg` build a clean absence).
   - Behaviour (spec Requirements, Channel builds and the updater; `wporg-rules-gaps.md` Q2):
     - `add_filter('update_plugins_github.com', …, 10, 4)`; return `$update` unchanged unless `$plugin_file === plugin_basename(SEKEDITOR_PLUGIN_FILE)` (define the main-file constant if none exists).
     - Fetch `https://github.com/worldofth/section-editor-kit/releases/latest/download/update.json` with `wp_safe_remote_get`, timeout 5s. Never api.github.com.
     - Cache the parsed manifest in a site transient for 12 hours; bypass on `force-check` (`$_GET['force-check']` on update-core.php, read through `filter_input` or sanitised); cache a failure for 1 hour; return `false` on any failure.
     - Validate `version` against a semver regex, and `package` as https, host `github.com`, path starting `/worldofth/section-editor-kit/releases/download/`. Return `slug`, `version`, `url`, `package`, `tested`, `requires_php` (and `requires`); core fills `id`, `plugin` and `new_version` (`wp-includes/update.php` L569-573).
     - `plugins_api` filter: for `action === 'plugin_information'` and `slug === 'section-editor-kit'`, return an object with `name`, `slug`, `version`, `author`, `homepage`, `requires`, `tested`, `requires_php`, `last_updated`, `sections` (`description`, `changelog` through `wp_kses_post`) and `download_link`; otherwise pass through.
     - No other hook; no write to `update_plugins` transients (Plugin Check's warning patterns).
   - Tests (PHPUnit, `FREE/tests/Updater/GitHubUpdaterTest.php`; `pre_http_request` to stub HTTP, following the filter pattern in `FREE/tests/HelpersTest.php:90-102`): basename guard; cache hit makes no request; `force-check` bypasses; failure cached and returns false; bad semver, http package, foreign host and foreign path each rejected (one mutant per check); `plugins_api` shape and kses; a foreign plugin's `$update` passes through untouched.
   - README for the GitHub build: `release-mirror/.github/README.md` gains a sentence that the GitHub build updates itself from the release's `update.json` (`wporg-rules-gaps.md` Q7).
   - Validation: `make test`; `npm run release:free` (the `github` updater rule now passes live; the `wporg` absence rules pass); `bash scripts/plugin-check.sh` (wporg) green apart from `inlined_react_dom`.
   - Generator template: `generator/general.md`. A self-contained PHP class with hooks and PHPUnit tests.
   - Evaluator template: `evaluator/php-evaluator.md`. Sanitisation, escaping and HTTP review dimensions apply.
   - Context files: `.context/praxis/research/wporg-rules-gaps.md` Q1-Q2, `FREE/section-editor-kit.php`, `FREE/tests/HelpersTest.php`, `FREE/tests/bootstrap.php`, `site/web/wp/wp-includes/update.php` (core's handling, read from the installed core), `site/web/wp/wp-admin/includes/plugin-install.php` (`plugins_api` filter).

4. **psl-3-4**: `update.json` generation and the release runbook update.
   - New `scripts/build-update-json.mjs` plus test, chained into `release:free` after the `github` check: reads the `github` artifact's main header (`Version`, `Requires PHP`), its `readme.txt` (`Requires at least`, `Tested up to`, the `== Description ==` text and the newest `== Changelog ==` entry), computes the ZIP's sha256, and writes `build/github/update.json` with the spec's Data Models fields (`version`, `package` = `https://github.com/worldofth/section-editor-kit/releases/download/<version>/section-editor-kit.zip` (tags carry no `v`, `operations/release-free.md:19`), `url`, `tested`, `requires`, `requires_php`, `last_updated`, `sections`, `sha256`). The script validates its own output with the same rules the updater applies (one shared JSON fixture read by the Vitest test and the PHPUnit test: lesson `cross-source-schema-parity`, fixture-driven parity).
   - `operations/release-free.md`: Block F runs the two-channel `release:free` and records both sha256s; Block G runs Plugin Check on `build/wporg/`; Block I's `mirror:free` reads `build/github/`; Block N attaches both `section-editor-kit.zip` and `update.json` to the draft before publishing (immutable releases, spec What We Know); Block P checks `releases/latest/download/update.json` reaches 200 through its redirects and its `package` resolves. Departures are recorded per `operations/README.md:85-87`; status stays as is until the run.
   - Validation: `npm run test -- scripts/build-update-json.test.ts`; `make test` (the PHPUnit side of the shared fixture); `npm run release:free`; `node -e` parse of `build/github/update.json`.
   - Generator template: `generator/node-build-script.md` (the script), with the chapter edits in the same task.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files: psl-3-1 and psl-3-3 handoffs, `operations/release-free.md`, `operations/README.md` (block contract), `FREE/readme.txt`.

5. **psl-3-5**: Version 1.0.1 and the WordPress 7.2 check.
   - Surfaces (`operations/release-free.md` Block B, `:61-75`): `FREE/section-editor-kit.php` header `Version` and `SEKEDITOR_VERSION`; `FREE/readme.txt` `Stable tag` and a `= 1.0.1 =` changelog entry (the rename, the GitHub updater); `FREE/tests/DocsLinksTest.php` version test; Pro's `SEKEDITORP_REQUIRES_SEK_VERSION` and the `SEK requires at least` / `SEK tested up to` headers to `1.0.1` (D2), `PRO/tests/VersionGateTest.php`; `DOCS/src/content/docs/changelog.mdx` (a docs-site commit, deployed in psl-5-3).
   - Edit order (lesson `wp-cross-plugin-hook-contract`, edit-order facet): raising both moves the free version first, then Pro's minimum; no dev-site request between; `wp plugin list` on the premium site before and after.
   - `Tested up to`: WordPress 7.2 ships 2026-12-08. If 1.0.1 publishes before that date, keep `7.1` and record that the successor's submission check re-reads it (spec hand-off); if on or after, run both suites against 7.2 (bump `site/composer.json:41` `roots/wordpress` in a scratch check, not committed, unless the maker approves the dev-stack bump) and set `7.2`. Record the date the task reads `https://api.wordpress.org/core/version-check/1.7/`.
   - `make make-pot` (header changes) and `make check-pot`.
   - Validation: `make test`; `make check-pot`; `npm run release:free`; `bash scripts/plugin-check.sh`; the version sweep `rg -n '1\.0\.0' FREE PRO -g '!vendor/**' -g '!dist/**'` dispositioned.
   - Generator template: `generator/general.md`.
   - Evaluator template: `evaluator/php-evaluator.md`.
   - Context files: `operations/release-free.md` Block B, `PRO/section-editor-kit-pro.php`, `.context/praxis/specs/archive/go-live/project-plan.md` gl-1-1 (the precedent version task).

6. **psl-3-6**: Publish 1.0.1 on the mirror (irreversible-operation pipeline; announce the gate before dispatch, rule (i)).
   - Generator (prepare and rehearse): a single-call `handoffs/rehearse-release.sh` in a `mktemp -d` dir outside the repo (lesson `agent-git-discipline`, fenced rehearsal exception) that clones the mirror (read-only), runs `npm run release:free`, `npm run mirror:free -- <scratch-wc>`, commits with a throwaway identity, and prints identity-independent values: both ZIP sha256s, `update.json` sha256, the mirror tree hash, the file count (lesson `rehearse-by-identity-independent-values`). The runbook is `operations/release-free.md` Blocks A-P as amended in psl-3-4.
   - Evaluator: re-runs the rehearsal and must reproduce every value.
   - Execute (`type: human`): the maker runs the blocks; K (push main), M (push tag) and O (publish) are irreversible. Values compared before the first irreversible block.
   - Read-only verifier (lesson `live-checks-read-served-bytes`): `curl -sIL` on `releases/latest/download/section-editor-kit.zip` and `…/update.json` ends 200; downloaded sha256s match; `update.json` parses and its `package` names tag `1.0.1`; `unzip -l` shows one top folder `section-editor-kit/` with `includes/Updater/` and the `Update URI` header. Then a live install: in the disposable stock WordPress from `scripts/pro-sandbox.sh up` (the gl-7-2 precedent), `wp plugin install <latest-download-url> --activate`, `wp transient delete update_plugins --network`, `wp plugin list --fields=name,version,update`: no update; `wp eval` calling `plugins_api('plugin_information', ['slug' => 'section-editor-kit'])` returns the 1.0.1 object; agent-browser opens Plugins → "View details" and the modal renders the description and changelog. Tear down and port-probe (lesson `server-process-discovery-is-port-keyed`).
   - Flip A4 as `Refined; closed-with-deferral` (one live fetch proven; behaviour at update-check frequency over time → follow-up.md) and A7 Confirmed (no migration shipped, D7; the release carries none).
   - Generator template: `generator/node-build-script.md` (rehearsal script) per the irreversible pipeline.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files: `.context/praxis/templates/base/irreversible-operation-pipeline.yaml`, `.context/praxis/specs/archive/go-live/tasks/gl-7-2/` (worked provenance: rehearsal script, runbook result, verifier), `operations/release-free.md`, `scripts/pro-sandbox.sh`.

7. **psl-3-review**: Phase 3 review.

**Gotchas**:
- A published GitHub release is immutable. A defect found after Block O means 1.0.2, never a re-cut 1.0.1.
- `releases/latest/download/…` returns 404 when the latest release lacks an asset with exactly that name; both asset names in Block N are load-bearing.
- `update_plugins_github.com` fires for every plugin whose `Update URI` host is github.com; the basename guard is the only thing that stops SEK answering for them.
- Plugin Check run against the `github` build always shows the severity-9 `plugin_updater_detected` error; only the `wporg` build is judged.

---

### Phase 4: Public source snapshot

**Goal**: `worldofth/section-editor-kit-source` is public and holds a snapshot that passed the privacy scan, ignore-rule parity and the reproducibility gate, with a story-led README and a documented re-export procedure.
**Complexity**: 16hr
**Dependencies**: Phase 3.

**Tasks**:

1. **psl-4-1**: The export manifest and script (classification, staging, transforms).
   - Files (P5): `scripts/export-source.manifest.yaml`, `scripts/export-source.mjs`, `scripts/export-source.test.ts`, `release-source/README.md` (authored in psl-4-3; a placeholder heading here), `npm run export:source -- <source-wc>`.
   - Manifest: path globs classified `include` or `exclude` with a reason each, built from D12 and `.context/praxis/research/public-source-export-inventory.md` §§1-7 (the D12 rulings resolve its "NEEDS DECISION" rows: `premium-architecture-and-section-tools` spec and research excluded; `release-pipeline.md` included; `completed.yaml` filtered; the five audit `baseline/git-stat-recent.txt` excluded; `dharma-v1.md` and `syntheses/identity.md` excluded). The new Phase 1-3 paths are classified too: `pro/` excluded, `scripts/prefix-rename/` included, `scripts/check-free-source.mjs` included, the export tooling and `release-source/` excluded (P5). Also: the privacy-value sources (P6: env keys only), the derived-file transforms, and the reproducibility target (`channel: github`, release `1.0.1`).
   - Script, following `package-free.mjs`'s fail-closed shape and lesson `subprocess-injection-via-args-array` (execFile, args arrays, no shell, one header comment):
     - Walks `git ls-files -z` for the monorepo and `git -C docs-site ls-files -z` / `git -C marketing-site ls-files -z` for the nested sites (spec: plain directories from their own `git ls-files`).
     - Every path must match exactly one rule; an unclassified or doubly classified path stops the run before anything is written, printing every such path (`classifyTrackedPaths` precedent, `package-free.mjs:420-442`).
     - Stages into a `mktemp -d` dir outside the repo (`realpath` asserted), copying bytes from `git show :<path>` (the index), never the working tree, so an uncommitted edit cannot leak; refuses a dirty tree like `package-free.mjs`'s status snapshot.
     - Transforms (D12): `completed.yaml` filtered to drop the excluded specs' entries (`jobs` at `:1226`, `go-live` at `:1889`, `premium-architecture-and-section-tools` at `:101`), by parsing YAML and re-emitting only the kept entries' original text spans so untouched bytes stay byte-identical; a new `.gitignore` (root rules kept except `/docs-site/` and `/marketing-site/` at `:55-56` and the jobs lines at `:44-45`); the jobs lines removed from `.claude/CLAUDE.md:7` and `.frameworks/README.md:39-43`; root `LICENSE` (GPL-2.0 text, the same bytes as `FREE/LICENSE`); `release-source/README.md` → `README.md`.
     - Reports dangling links (relative links and path mentions from included files to excluded paths) as a count per target and a file list, without fixing them (spec Requirements).
     - Writes to the source working copy only after psl-4-2's gates pass (wired in psl-4-2); in this task it stops after staging and prints the staged file count and tree hash.
   - Tests (scratch git repos via `mkdtempSync`): an unclassified path fails closed; a doubly matched path fails; an untracked file never appears; a working-tree edit to a tracked file does not reach the stage; each transform applies (and the filtered `completed.yaml` keeps every other entry byte-identical); the nested-repo walk.
   - Validation: `npm run test -- scripts/export-source.test.ts`; a real staging run whose unclassified count is 0 and whose file count and dangling-link report are recorded.
   - Generator template: `generator/node-build-script.md`. A `git ls-files`-driven extraction script with throwaway-copy isolation.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files: `.context/praxis/research/public-source-export-inventory.md`, `scripts/package-free.mjs` (`classifyTrackedPaths`, `sourceStatusSnapshot`), `scripts/assemble-release-mirror.mjs` (`assertOutsideRepo` `:169`, `treeHash` `:220`), `.gitignore`, `.context/praxis/specs/completed.yaml`.

2. **psl-4-2**: The three export gates and the asset-licence audit.
   - Privacy scan (lesson `secret-value-checks-run-in-process`): in the script, read `EXPORT_PRIVACY_VALUES` and `FREEMIUS_PRO_SECRET_KEY` from the root `.env` and every value in `site/.env` in memory (the `readEnvSecretValue` parser, `scripts/check-package-pro.mjs:673-688`, generalised and exported), plus `git config user.email`; refuse values shorter than 8 characters; `Buffer.includes` over every byte of every staged file, binaries included (`checkSecretValue`, `:697-718`); print key names and hit counts only; fail on any hit or when `EXPORT_PRIVACY_VALUES` is absent (P6). The test plants a value in a PNG and a ZIP in a scratch stage. The maker adds `EXPORT_PRIVACY_VALUES` to `.env` by hand before the first real run; agents never read or print `.env` in a shell.
   - Ignore-rule parity (lesson `nested-repo-extraction-inheritance-breaks`): in a scratch clone of the staged tree, `git check-ignore -q --no-index` over a probe list (`.env`, `site/.env`, `.env.local`, `.context/jobs/subjects/x`, `plans/jobs/untracked/x`, `playwright/.auth/x.json`, `test-results/x`, `build/x.zip`, `node_modules/x`, `logs/x.log`) must report every probe ignored; `docs-site/src/x.mdx` and `marketing-site/src/x.astro` must report not ignored.
   - Reproducibility gate (A2): clone the staged commit into a second `mktemp -d` path, `npm ci`, `npm run build:free`, then compare its `FREE/dist` with the `dist/` inside the current `github` release ZIP (downloaded from `releases/download/1.0.1/section-editor-kit.zip`, sha256 checked against psl-3-6's record). The ZIP's dist has `.map` files removed and `sourceMappingURL` comments stripped, so apply `isStrippedDistPath` and `SOURCE_MAP_COMMENT_LINE` (exported from `package-free.mjs`, `:388-394`) to the fresh build before a byte compare of every remaining file and the file set. A difference prints the differing paths and fails. Lesson `build-input-set-is-what-the-toolchain-reads`: if CSS differs, the input set is wider than the export; diagnose, never route around.
   - Asset-licence audit (A6): enumerate every bundled third-party or binary asset in the include set (the 12 demo images, the kit ZIP, fonts with `OFL.txt`, `.claude/skills/agent-browser`, any vendored snippet) with its source and licence in `release-source/THIRD-PARTY.md` (exported as `THIRD-PARTY.md`); an asset whose licence does not allow redistribution is reclassified `exclude` in the manifest with its reason.
   - Wire the gates: staging, then privacy, then ignore parity, then reproducibility, then (only if all pass) copy into the source working copy and commit there with the maker's GitHub noreply author (D11). The commit happens in psl-4-4, not here.
   - Validation: `npm run test -- scripts/export-source.test.ts`; a full dry run to the staged-and-gated state (no working copy), all three gates green, recorded; flip A2 and A6 to terminal (A5 flips at psl-4-4 after the first real run's review).
   - Generator template: `generator/node-build-script.md`.
   - Evaluator template: `evaluator/prompt.md`. Re-runs the dry run and the planted-secret tests.
   - Context files: psl-4-1's handoff, `scripts/check-package-pro.mjs` (`readEnvSecretValue`, `checkSecretValue`), `scripts/package-free.mjs` (`isStrippedDistPath`), `.context/praxis/lessons/secret-value-checks-run-in-process.md`, `nested-repo-extraction-inheritance-breaks.md`.

3. **psl-4-3**: The README and the re-export chapter.
   - `release-source/README.md` (D14, spec Requirements, Public source snapshot): the build story; that the praxis records are the history and why git history is absent (D11); what is excluded and why, at the level of kinds (Pro, the job-search framework, go-live operations, personal narrative); links to both sites and the mirror; a guided tour through the `live-preview-lifecycle` spec (`.context/praxis/specs/archive/live-preview-lifecycle/`: spec, plan, a task folder, a review, the lessons it produced); build and test instructions that work from a clean clone (`npm ci`, `npm run build:free`, `npm run test`, the Docker sites for PHPUnit and e2e). No wp.org submission details. Voice: `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` (no em dash; check with the escape, lesson `detector-must-not-contain-its-own-token`).
   - New `operations/publish-source.md` chapter under the block contract (`operations/README.md:49-99`): A preflight (clean tree, current release, `.env` key present), B dry run with gates, C working copy (clone `worldofth/section-editor-kit-source`, or `git init -b main` the first time), D export into it and commit (noreply author, signed like the release chapter), E push (irreversible), F verify. A "Re-export" reference section states when it runs (D15) and that a gate failure stops the run. Starts `status: unproven`.
   - Validation: `validations: []`; the em-dash and banned-term self-checks; the README's build instructions executed in psl-4-2's clone scratch dir (`npm ci && npm run build:free && npm run test`) and the exit codes recorded.
   - Generator template: `generator/markdown-content-authoring.md`, with the runbook-chapter self-checks.
   - Evaluator template: `evaluator/prompt-markdown-only.md`. Markdown-only deliverables; two-pass acceptance audit (lesson `two-pass-acceptance-audit`).
   - Context files: `operations/README.md`, `operations/release-free.md` (Blocks H-M signing pattern), `release-mirror/.github/README.md` (tone precedent), the voice rulebook, `.context/praxis/specs/archive/live-preview-lifecycle/spec.md`.

4. **psl-4-4**: Create the source repo and push the first snapshot (irreversible-operation pipeline; announce the gate).
   - Human pre-step (gate-only): the maker creates `worldofth/section-editor-kit-source` (public, empty, no README/licence/gitignore, Issues/Wiki/Projects off, About website `https://www.sectioneditorkit.com`), following a new block in `operations/accounts.md` written in this task's runbook step.
   - Generator: the rehearsal runs the full export into a scratch working copy and prints the staged tree hash, file count, the three gate results and the dangling-link count.
   - Evaluator: reproduces the tree hash.
   - Execute: the maker runs `operations/publish-source.md` C-E; E (push) is irreversible.
   - Read-only verifier: `curl -s https://api.github.com/repos/worldofth/section-editor-kit-source` (`private:false`); a fresh `git clone` whose tree hash equals the rehearsal's; the privacy scan re-run over the clone; `README.md` and `LICENSE` present; `git log --format='%ae'` shows only the noreply address; no `pro/`, `operations/`, `.context/jobs/`, `.env`.
   - Flip A5 (privacy value list complete for the include set, on the first real run). A review trigger: settles A2, A5, A6.
   - Generator template: `generator/node-build-script.md` (rehearsal script).
   - Evaluator template: `evaluator/prompt.md`.
   - Context files: `.context/praxis/templates/base/irreversible-operation-pipeline.yaml`, `operations/publish-source.md`, `.context/praxis/specs/archive/go-live/tasks/gl-7-2/`, `.context/praxis/specs/archive/go-live/tasks/gl-7-1/` (the repo-creation human step and its verifier).

5. **psl-4-review**: Phase 4 review.

**Gotchas**:
- The reproducibility gate compares against the current release. Any free build input changed after 1.0.1 (in `src/`, `vite.config.ts`, `package-lock.json`, the plugin) fails the gate until the next release. That is by design (D15); a failure is a reason to release, not to skip the gate.
- `git show :<path>` reads the index: run the export from a clean, committed tree.
- `rg` skips hidden directories; the manifest's coverage test must walk `git ls-files`, never a filesystem glob.
- Dangling links into excluded material are expected and explained by the README (spec What We're Assuming); the report is evidence, not a failure.

---

### Phase 5: Sites ready for launch

**Goal**: Both sites reflect the renamed API, link to the source repo, redirect their `*.netlify.app` hosts, and are deployed.
**Complexity**: 8hr
**Dependencies**: Phases 2 and 4.

**Tasks**:

1. **psl-5-1**: Docs-site pages for the rename.
   - Pages (counts of matching lines at HEAD): `defining-sections/render-pipeline.mdx` (12), `render-sections-template-tag.mdx` (11), `getting-started/your-first-section.mdx` (9), `core-concepts/handles-and-blade.mdx` (8), `schema-evolution/mass-migration.mdx` (3), `getting-started/demo-sections.mdx` (3; quotes `StarterInstaller::PAGE_PHP_REPLACEMENT`), `core-concepts/config-as-source-of-truth.mdx` (3), `getting-started/install.mdx` (2), `core-concepts/reconciliation.mdx` (2), and one each in `reconciliation-in-depth.mdx`, `config-and-yaml.mdx`, `cli.mdx`, `sections-and-fields.mdx`, `global-sections.mdx`; plus `src/assets/screenshots/RECIPE.md`, `manifest.yaml` and the sidebar label at `DOCS/astro.config.mjs:86`.
   - Every renamed signature, hook and constant traced to the shipped code it documents (lesson `trace-docs-claims-per-execution-path`; facet (a): each documented hook exists in the plugin the page describes; `global-sections.mdx` documents Pro).
   - Refresh `docs-site/src/lib/field-reference/section.schema.json` from free's committed schema (psl-1-5 D1 removed `global-section`), then `npm run generate:field-reference`. The generated field reference drops the Pro field type, and `global-sections-authoring.mdx` keeps documenting it in prose. (Added by psl-1-review M1: the free-schema loss is accepted, with no Pro-side schema extension.)
   - Slugs: the rename changes identifiers, not file names, so no page slug is expected to change; prove it by diffing the built route list before and after (`cd docs-site && npm run build`, list `dist/**/index.html`). Any changed slug gets a redirect (none exists today; `astro.config.mjs` has no `redirects`), answering the spec's open question.
   - Close the docs stratum: `npm run check:prefix -- --include-docs` exits 0.
   - Validation: `cd docs-site && npm run type-check && npm test && npm run build`; `npm run check:docs-links`; `npm run check:prefix -- --include-docs`.
   - Generator template: `generator/product-docs-content.md`. Rewritten instructional prose whose contract is truthfulness against live source.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files: `scripts/prefix-rename/mapping.yaml`, the Phase 2 handoffs, the listed `.mdx` pages, `FREE/includes/helpers.php`, `FREE/includes/StarterInstaller.php`.

2. **psl-5-2**: Source links and go-live L-1.
   - "Source on GitHub" links to `https://github.com/worldofth/section-editor-kit-source` in `MKT/src/components/sections/Footer.astro` (beside the links at `:45-52`) and `DOCS/src/components/Footer.astro` (`:10-12`); a constant in `MKT/src/config/urls.ts` (beside `pluginRepoUrl`, `:40-41`) and `DOCS/src/config/plugin.ts`. Before adding a docs header social link, read what Starlight already emits (lesson `verify-framework-specifics-against-installed-source`, already-emitted facet); a footer link is enough.
   - L-1 (`.context/praxis/specs/archive/go-live/follow-up.md:39-43`): `public/_redirects` in each site repo with `https://sek-marketing-site.netlify.app/* https://www.sectioneditorkit.com/:splat 301!` and `https://sek-docs-site.netlify.app/* https://docs.sectioneditorkit.com/:splat 301!` (`operations/launch.md:134`); `actions/checkout@v5` and `actions/setup-node@v5` in `MKT/.github/workflows/purge-form-submissions.yml:32-33`. Neither repo has a `_redirects` file today; the `_headers` comment rule (`public/_headers:1-4`) is for headers only.
   - Tests: a built-output test per site asserts the footer link (scoped to the footer element, lesson `one-mutant-per-asserted-attribute`) and the `_redirects` line in `dist/`.
   - Commits in each nested repo with the noreply author.
   - Validation: `cd marketing-site && npm run type-check && npm run test && npm run build`; the same in docs-site; voice gates (`no-emdash.test.ts` in each site run under `npm run test`).
   - Generator template: `generator/general.md`. Astro components, a config constant, a `_redirects` file and a workflow bump.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files: the two Footer components, `MKT/src/config/urls.ts`, `DOCS/src/config/plugin.ts`, `operations/launch.md` Block B precondition (`:132-158`), `MKT/.github/workflows/purge-form-submissions.yml`.

3. **psl-5-3**: Deploy both sites (gate-only runbook plus read-only verifier, `human-gate-pipeline.yaml` rule (i)).
   - Runbook: `operations/site-deploys.md` Blocks A-D for each site (A gates, B preview, C merge prep, D merge and production deploy, irreversible). The marketing deploy carries the psl-2-6 kit ZIP, the footer link, the redirects and the workflow bump; the docs deploy carries psl-3-5's changelog, psl-5-1's pages and the footer link. Maker-run fences run as files (lesson `maker-run-fences-keep-their-guards`).
   - Verifier: on the live hosts, the footer link present and resolving 200; `curl -sI https://sek-marketing-site.netlify.app/` and the docs equivalent return 301 to the custom domains (Block B's precondition script, `operations/launch.md:139-158`, must end `PRECONDITION: both platform hosts redirect`); the kit ZIP served at `/downloads/starterkit-kit.zip` has the sha256 of the committed file; the docs pages serve the new identifiers (stripped-text diff against a fresh local build, lesson `live-checks-read-served-bytes`); noindex is still on (Block B is Phase 6).
   - Evaluator template (verifier): `evaluator/prompt.md`.
   - Context files: `operations/site-deploys.md`, `operations/launch.md`, `.context/praxis/specs/archive/go-live/tasks/gl-8.5-3/` (a recent deploy run and its verifier).

4. **psl-5-review**: Phase 5 review.

**Gotchas**:
- Each production deploy costs Netlify credits (go-live D20; `operations/site-deploys.md` Block H usage); batch the site changes into one deploy per site.
- The marketing build regenerates the kit ZIP through its `astro:build:start` hook; a clean `git -C marketing-site status` after the build proves the committed ZIP is fresh (lesson `schema-generation-invariant`, mtime-guard facet: prove by forced regeneration, not by a clean status alone).

---

### Phase 6: Launch

**Goal**: Both sites are indexed, previews render, the snapshot is re-exported with this spec's records, and the follow-up records the DMARC watch and the hand-offs.
**Complexity**: 4hr of agent work (maker-paced web steps)
**Dependencies**: Phase 5.

**Tasks** (each a gate-only runbook plus read-only verifier unless stated):

1. **psl-6-1**: `operations/launch.md` Block B, noindex off. The precondition script (`:139-158`) first, then delete `SITE_NOINDEX` in each site's Netlify production environment (`:161`; only the exact `'true'` writes the header, `MKT/src/lib/site-headers/integration.mjs:38`), redeploy via site-deploys Block E, run the check script (`:165-187`, ends `NOINDEX OFF: no x-robots-tag on either host`, and `/article/` keeps its meta noindex, `:183-184`).
2. **psl-6-2**: Block C, Search Console Domain property for `sectioneditorkit.com` (TXT record in Cloudflare without touching SPF, `:200`), both sitemaps submitted (`:202`), the `dig` and sitemap-host check (`:206-234`). Records whether the docs subdomain needed its own property and how long acceptance took (spec open questions). If a sitemap is not yet accepted at task time, the verifier records `Pending` with the date and the task routes the acceptance check to follow-up.md (lesson `flip-avl-row-at-validating-phase-not-closure`, split-evidence disposition) rather than holding the spec open.
3. **psl-6-3**: Block D, share previews re-run on the four URLs (`:246-272`, ends `SHARE IMAGES: all four pages have a reachable og:image`), plus the DMARC decision: Block E (`quarantine`, `:278-305`) runs only if the maker's reports show 2 to 4 weeks of clean results since `p=none` went live on 2026-11-18 (D17; the earliest two-week date is 2026-12-02). Otherwise the task records the decision and the dates. `reject` is always handed on.
4. **psl-6-4**: `follow-up.md` (written here, not in the closure task; lesson `defer-to-a-successor-owner-not-the-closure-task`): the DMARC `quarantine` and `reject` steps with earliest dates and what a clean report looks like; A4's long-run reliability watch; the re-export rule for the successor spec (D15) and that records written after psl-6-5 ride that re-export (P7); the hand-offs to `database-config-mode` (go-live W-1 to W-3, Contributors with the real wp.org username, `uninstall.php`, the readme source and build section, the `Tested up to` check at submission, Plugin Check 2.2.0). Each item names its owner (the successor spec or launch backlog). Generator `generator/markdown-content-authoring.md`; evaluator `evaluator/prompt-markdown-only.md`.
5. **psl-6-5**: Closure re-export (irreversible-operation pipeline): `operations/publish-source.md` A-F with a new commit on the source repo. If the reproducibility gate fails because a free build input changed since 1.0.1, the task stops and the maker decides (release 1.0.2 first, or record the miss); it never bypasses the gate. Flip the chapter to `status: proven` with its corrections.
6. **psl-6-review**: Phase 6 review.

Generator template for the gate-only tasks: none (`human-gate-pipeline.yaml` rule (i): runbook → verify → documentation). Verifier: `evaluator/prompt.md`. Context files: `operations/launch.md`, `operations/site-deploys.md` Block E, `.context/praxis/specs/archive/go-live/tasks/gl-8-1/` (the Block A/D live-check precedent).

**Gotchas**:
- Search Console reports "Excluded by noindex" while the header is live (`operations/launch.md:16`); Block C runs after B's check passes.
- A headless browser is not a visitor for third-party reactions (lesson `headless-browser-is-not-a-visitor`); share-preview debuggers are run by the maker.

---

### Phase 999: Spec closure

- **psl-review-full**: full-spec review (`review/full-spec-review.md`). It depends on every phase review.
- **psl-final**: bookkeeping only: move `public-source-launch` from `active.yaml` to `completed.yaml`, set the phases table, confirm follow-up.md (written in psl-6-4) is complete.

## Diagram Impact

- `.context/praxis/diagrams/architecture/overall-architecture.md`: psl-1-4 and psl-1-5. The editor entry becomes free bootstrap plus registries; Pro's entry registers then inits; the premium islands move to Pro's build; `isPremiumActive` replaced by `extensions`. psl-2-5 for handle and REST names.
- `.context/praxis/diagrams/architecture/reconciliation-flow.md` and `recursive-nesting.md`: psl-1-4. The section lists feeding reconcile come from the section-list registry; the descent itself is unchanged.
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` and `field-type-coverage.md`: psl-1-4 and psl-1-5. Extension field types register through `registerFieldComponent` and the PHP registry's field-type directory instead of map edits and a hard-coded Pro path; `global-section` leaves the free unions.
- `.context/praxis/diagrams/architecture/crud-operations.md`: psl-2-5 (REST namespaces split `sekeditor/v1` / `sekeditorp/v1`).
- `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md`: psl-2-5 (`window.sekeditorCurrentValues`).
- `.context/praxis/diagrams/architecture/first-run-install-flow.md`: psl-2-3 and psl-2-4 (functions, `admin_post_sekeditor_*`, option names).
- `.context/praxis/diagrams/preview/initial-load-sequence.md` and `live-update-cycle.md`: psl-2-5 (the `sekeditor-preview` route, query vars, `__sekeditorPreviewCleanup`).
- `.context/praxis/diagrams/architecture/release-pipeline.md`: psl-3-1 (channel builds), psl-3-3/3-4 (updater and `update.json` attached to the release), psl-4-4 (a new source-export branch with its three gates), psl-1-5 (Pro builds from `pro/vite.config.ts`).
- `.context/praxis/diagrams/architecture/validation-flow.md`: likely unaffected; psl-1-4 confirms (one `global-section` mention).

## Lesson Suggestions

- **Phase 1**:
  - `section-callsites-must-mirror-reconciliations-recursive-descent` (psl-1-4): the section-list registry feeds reconcile; no new descent may be written.
  - `data-layer-context-flow` (psl-1-1, psl-1-4, psl-1-5): only browser round-trips with meta readback catch silent loss of global-section references.
  - `refactors-replace` and `predecessor-scaffolding-cleanup-at-contract-shift` (psl-1-3 to psl-1-5): the old fields, flag and profile are removed; psl-1-4's temporary import is deleted by psl-1-5.
  - `wp-cross-plugin-hook-contract` (psl-1-2): the priority hierarchy changes; the guards stay duplicated. The phase review should amend this lesson, whose hierarchy text describes the bug as the contract.
  - `three-outcome-diagnostic-framework` and `regression-not-reproducible-is-a-valid-outcome` (psl-1-1).
  - `bundle-rebuild-precondition-for-typescript-regressions` (all browser steps; island-chunk discriminator in psl-1-5).
  - `build-input-set-is-what-the-toolchain-reads` and `feature-flag-constants-live-in-two-places` (psl-1-5).
  - `cross-source-schema-parity` (psl-1-3): the PHP data-cms producer and the TS consumer.
  - `playwright-globalsetup-failure-skips-globalteardown`, `playwright-concurrent-dispatch-shared-docker-race`, `premium-suite-default-test` (psl-1-6: the Pro suite must still run by default when Pro is present).
  - `flip-avl-row-at-validating-phase-not-closure` (A1).
- **Phase 2**:
  - `enumerate-then-reconcile-for-completeness-contracts` (psl-2-1, psl-2-7): inventory-independent enumeration; the reconciliation lands in the committed greppable file.
  - `detector-must-not-contain-its-own-token` (psl-2-1).
  - `string-rename-breaks-value-asserting-e2e-specs` (psl-2-4, psl-2-5).
  - `schema-generation-invariant` (psl-2-6: `.pot`, kit ZIP).
  - `composer-path-repo-install-follows-the-lock` (psl-2-2).
  - `wp-cross-plugin-hook-contract`, edit-order facet (psl-2-3).
  - `verify-framework-specifics-against-installed-source` and `scanner-default-ignores-hide-first-party-code` (psl-2-7: Plugin Check's prefix scanner and its ignore layers).
  - `sequential-single-file-reshape` and `handoff-runtime-read` (every slice edits the same files).
  - `flip-avl-row-at-validating-phase-not-closure` (A3, A8).
- **Phase 3**:
  - `enumerate-then-reconcile-for-completeness-contracts`, gate-scope facet (psl-3-1, psl-3-2): list every artifact file class each rule does not read.
  - `git-listed-packagers-ship-only-tracked-files` (psl-3-2).
  - `one-mutant-per-asserted-attribute` (psl-3-1, psl-3-3).
  - `subprocess-injection-via-args-array` (psl-3-1, psl-3-4).
  - `cross-source-schema-parity` (psl-3-4: the shared `update.json` fixture).
  - `rehearse-by-identity-independent-values`, `agent-git-discipline`, `live-checks-read-served-bytes`, `server-process-discovery-is-port-keyed` (psl-3-6).
  - `wp-cross-plugin-hook-contract` (psl-3-5).
- **Phase 4**:
  - `secret-value-checks-run-in-process` (psl-4-2).
  - `nested-repo-extraction-inheritance-breaks` (psl-4-1, psl-4-2).
  - `build-input-set-is-what-the-toolchain-reads` (psl-4-2: the reproducibility gate).
  - `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests` (psl-4-1).
  - `rehearse-by-identity-independent-values`, `agent-git-discipline` (psl-4-4).
  - `two-pass-acceptance-audit` (psl-4-3).
- **Phase 5**:
  - `trace-docs-claims-per-execution-path` (psl-5-1).
  - `live-checks-read-served-bytes`, `deployed-html-is-the-hosts-rewrite`, `maker-run-fences-keep-their-guards` (psl-5-3).
- **Phase 6**:
  - `live-checks-read-served-bytes`, `headless-browser-is-not-a-visitor`, `maker-run-fences-keep-their-guards` (psl-6-1 to psl-6-3).
  - `defer-to-a-successor-owner-not-the-closure-task` (psl-6-4).
  - `runbook-corrections-follow-the-record` (psl-6-5: the publish-source chapter becomes proven).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] **file:line references.** Every pattern cites a real anchor, read on 2026-11-24 at HEAD `f11895ca` by three read-only codebase sweeps plus direct reads (Pro manifest keys, the packager's staging order, the Pro priority comment). Anchors drift after predecessors edit a file, so each task finds them by identifier first.
- [x] **No placeholders or TODOs.** Values that only exist later are resolved from named sources at task time: the release sha256s (psl-3-6's record), Plugin Check regexes (the installed source), the WordPress latest version (the version-check API), the source repo URL (fixed by D10).
- [x] **Executable validation.** Every implementation task lists commands; human tasks list verifier commands.
- [x] **Integration points.** Mapped to file and identifier: registries in `src/editor/registries.ts`, the Pro entry, the Pro manifest keys, the data-cms producers, the registry contract method, the packager's kept-set selection point, the header insertion point, the updater hooks, the export transforms.
- [x] **Gotchas.** Listed per phase with mitigations.
- [x] **External dependency versions.** No new npm or Composer dependency. Existing pins: Plugin Check 2.1.0 (`site/composer.json:50`), WordPress 7.1.2 (`:41`), Node 24.9.0 (`.nvmrc`); `actions/checkout@v5` and `actions/setup-node@v5` (L-1).
- [x] **Edge cases and tests.** Registration before reconcile and Pro-absent `lostValues` degradation; a foreign plugin's update passthrough; cached failure; bad package hosts and paths; an unclassified export path; a secret planted in a binary; ignore parity probes; dist byte-compare after the strip; renamed tables on dev data.
- [x] **Lessons.** Suggestions target specific risks per phase.
- [x] **Template rationale.** Every selection carries its rationale.
- [x] **Context files.** Every path exists (checked 2026-11-24), except files this plan creates.
- [x] **Delegate reads.** Recorded: the Pro registration timing (corrected), `classifyTrackedPaths` fail-closed (confirmed), the packager's copy-then-Composer order (confirmed), Pro's manifest keys (confirmed at eight sites), the Tier B allowlist line pinning (confirmed, `check-package.mjs:199-235`), `writeZip`'s path parameters (confirmed), `checkSecretValue` and `readEnvSecretValue` (confirmed), Plugin Check's updater and prefix rules (to verify against the installed 2.1.0 source at task time), the Pro lock's `content-hash` scope (to verify with `composer validate`).

## Codebase Patterns Identified

- **Release gates**: a paired packager and checker with 0/1/2 exit codes, fail-closed classification over `git ls-files`, and scratch-tree tests (`scripts/package-free.mjs`, `scripts/check-package.mjs`, `scripts/check-package.test.ts:105-145`).
- **In-process secret checks**: `readEnvSecretValue` / `checkSecretValue` (`scripts/check-package-pro.mjs:673-718`).
- **Module-level stores**: `src/lib/migrations/failures.ts:55-67`; the registries follow it.
- **Synthetic section configs**: `addSectionRecipe`'s `syntheticConfig` bypass (`src/lib/sectionsDataLayer.ts:894-899`) and the all-lists reconcile fallback (`:91-104`).
- **Cross-plugin PHP contracts**: `sek/register_extensions` with a typed registry object (`FREE/section-editor-kit.php:153-174`, `packages/sek-core/src/Contracts/ExtensionRegistry.php`), version-guarded on the Pro side.
- **PHPUnit seams**: protected methods overridden in test subclasses (`FREE/tests/AdminPagesTest.php:44-72`); filter tests with add/remove around the call (`FREE/tests/HelpersTest.php:90-102`).
- **Irreversible operations**: rehearse in a fenced scratch dir, lettered runbook, execute/abort gate, read-only verifier (`.context/praxis/specs/archive/go-live/tasks/gl-7-2/`).
- **Runbook chapters**: the block contract in `operations/README.md:49-99`.

## Deviation Budget

**Expected deviations**: 31 implementation tasks (excluding 6 phase reviews, the full-spec review and closure) at 2-4 per 10 gives a healthy band of **6-12**.
**Reasoning**: Expect the upper half. Phase 1 is a refactor across a module graph whose hazards are known but whose type-level split (the `FieldType` union) has two candidate shapes. Phase 2 touches about 3,500 occurrences; the inventory is a floor and the enumeration will surface forms the research did not list. Phases 3, 4 and 6 run live third-party steps (GitHub releases, repo creation, Netlify, Search Console) whose labels drift. The psl-1-1 outcome choice and the evaluator-first generator in psl-2-7 are pre-sanctioned (`sanctioned_count`).

## Dependencies & Integration Points

**External dependencies**:
- No new libraries. GitHub (the mirror and the new source repo), Netlify, Cloudflare DNS, Google Search Console.
- Plugin Check 2.1.0 (dev pin) for the `wporg` build gate; the successor spec pins 2.2.0.
- `actions/checkout@v5`, `actions/setup-node@v5` (marketing purge workflow).

**Integration points**:
- `src/main.tsx`, new `src/editor/bootstrap.tsx` and `src/editor/registries.ts`; `pro/src/main.tsx`.
- `src/App.tsx:185-214` (provider tree; the effect slot after `ValidationProvider`).
- `src/components/fields/FieldRenderer.tsx:63-162`, `src/components/ComponentSelectorModal.tsx:32-34,80-89,205-312`.
- `FREE/includes/MetaBox.php:95-113`, `FREE/includes/AdminPages.php:593-611,643-704` (data-cms and field-type loading).
- `FREE/section-editor-kit.php:2-14` (header; the `github` channel inserts `Update URI`), `:153-174` (registry fire).
- `PRO/section-editor-kit-pro.php:132-146` (registration priority), `PRO/includes/AssetLoader.php`, `PRO/includes/AdminPages.php` (manifest keys).
- `scripts/package-free.mjs:184-186,420-442,752-798,805-966`, `scripts/check-package.mjs:95-235,342-364,723,860-925`.
- `scripts/plugin-check.sh:62,141`, `scripts/assemble-release-mirror.mjs:121-126`.
- `operations/release-free.md` Blocks B, F, G, I, N, P; `operations/launch.md` Blocks B-E; `operations/site-deploys.md` Blocks A-E.

## Risk Assessment

**High risk areas**:
- **Silent data loss in the split.** A registry filled after reconcile orphans every global section on load. Mitigation: registration at module load before `initSectionEditors()`, a Vitest ordering test, and browser round-trips with meta readback in psl-1-1, psl-1-4 and psl-1-5.
- **A rename slice that leaves free and Pro disagreeing.** Mitigation: slices by identifier class across every consumer, both suites and both Playwright projects per slice, and the edit-order rule for the version gate.
- **Dev data invisible after the rename.** Mitigation: psl-2-4's dev-only rename script on both Docker sites before any browser step.
- **A leak in the public snapshot.** Mitigation: index-only copying, fail-closed classification, the in-process privacy scan over every byte, ignore parity, a verifier re-scan of the pushed clone; `stop-no-commit` on any exposed value (irreversible pipeline rule (g)).
- **Irreversible public actions** (1.0.1 publish, the first source push). Mitigation: rehearsals that must reproduce exactly; a defect after publish means a new version or a new snapshot commit.

**Unknown complexity**:
- **The `FieldType` union split** (declaration merging vs a generic extension member). psl-1-5 records the choice.
- **Plugin Check 2.1.0's prefix enforcement on `sekeditor`**, read from the installed source in psl-2-7; leftover unprefixed globals in `starter/` will surface there.
- **Byte reproducibility across paths** (A2). psl-4-2's gate is the experiment; a difference is diagnosed, never bypassed.
- **Search Console acceptance time** and whether the docs subdomain needs its own property (psl-6-2).
- **DMARC report cleanliness** by the launch phase (psl-6-3).

## Success Criteria

- [ ] In a scratch copy with `pro/` and the Pro plugin removed, the free build, type-check, lint and unit tests pass, and the free bundle contains no Pro identifiers.
- [ ] Pro's suites pass, and the global-sections flow works in the browser, including insertion between sections.
- [ ] The rename sweep returns zero hits outside the allowlist (docs-site included after psl-5-1), and Plugin Check on the `wporg` build reports no prefix finding and no error other than `inlined_react_dom`.
- [ ] Free 1.0.1 is published on the mirror with `update.json`; an installed GitHub-channel copy reports no update and shows "View details"; the `wporg` build contains no updater code and no foreign `Update URI`.
- [ ] `worldofth/section-editor-kit-source` is public, its export passed all three gates, and its README meets the spec's requirements.
- [ ] Both sites serve without noindex, link to the source repo, redirect their `*.netlify.app` hosts, have both sitemaps accepted in Search Console (or the acceptance routed with dates), and render share previews.
- [ ] The closure re-export ran and carries this spec's Phase 1-6 records.
- [ ] `follow-up.md` records the DMARC steps, the re-export rule and the hand-offs to `database-config-mode`.
- [ ] All AVL rows are terminal.
- [ ] All validations pass in the monorepo and both site repos; no regression in existing functionality.
