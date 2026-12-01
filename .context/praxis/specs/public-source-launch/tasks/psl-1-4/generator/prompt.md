# Generator: psl-1-4 — Free editor registries and the bootstrap split

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator implementing a refactor of the editor's entry and extension points. This adapts `.context/praxis/templates/generator/refactor.md` (hard-coded maps and flag branches are replaced by registries, and the old paths are deleted), with the component conventions of `.context/praxis/templates/generator/react-component.md` (direct imports, no barrel files, hook rules, `PortalContainerProvider` for overlays).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`.

## Why this task exists

Spec D3 (Option A) and Architecture § The editor seam: free's editor gains small module-level registries that Pro registers into before init, replacing the compile-time `__FEATURE_FIELD_GLOBAL_SECTION__` branches and the hard-coded `__globalWrapper` injection. Pro still builds one bundle that contains free's source, so React, the contexts, sonner and the query client stay single instances. This task builds the registries and the bootstrap split, and converts global sections to register through them **while still living in `src/`**. psl-1-5 then moves the global-sections modules to `pro/src/` and deletes the temporary import this task adds (lesson `predecessor-scaffolding-cleanup-at-contract-shift`).

## Predecessor output: read live before you plan

Glob each predecessor's `handoffs/generator-result-*.md` under `.context/praxis/specs/public-source-launch/tasks/<id>/` and read the highest number, plus its progress session (lesson `handoff-runtime-read`):

- **psl-1-1**: its `## Outcome decision:` heading. If it fixed `InsertionPoint.handleSelect` (synthetic-config detection copied from `AddComponentButton`), your shared helper replaces that copy. If it added a multi-select condition to `ComponentSelectorModal` (the Global Sections tab hidden in the section picker), the selector-tab registry must carry that rule. If it recorded the `children`-field reload as deferred to you, a `COORDINATION-NOTE (open)` addressed to `psl-1-4` exists in `progress/`: resolve it through the section-list registry, or record why it stays open.
- **psl-1-3**: the `extensions` record replaced `isPremiumActive`, `globalSectionsEnabled` and the `postId === 0` check; it added a typed narrow helper beside the global-sections modules (its handoff names the path and export) returning `{ enabled, editContext }`, and it deleted the FeatureFlags context chain from `App.tsx`. Your selector tab's `isVisible` uses that helper.
- psl-1-2 changed only PHP; nothing here depends on it.

Read the current state of every file below before changing it. Line numbers are advisory; locate by identifier.

## Read first (runtime-read list)

- `src/main.tsx`: `bootstrap(containers)` (api-fetch middleware and the page `QueryClient`, synchronous before any render), `initSectionEditors()` (per container: parse config, cms, lost values; the `enrichedSectionLists` object that adds `__globalWrapper: [GLOBAL_SECTION_WRAPPER_CONFIG]`; `reconcileValues`; `migrateAfterReconcile`; `migrateFieldsLevel`; `createRoot(...).render(<App … sectionLists={sectionLists} …/>)`), and the bare `initSectionEditors()` call at the end. Note that the wrapper enrichment is **not** flag-gated today, so the free build also ships the wrapper config.
- `src/App.tsx`: the second `enrichedSectionLists` `useMemo` with the same wrapper; the provider tree (`PortalContainerProvider` → `Toaster` → `WordPressProvider` → `QueryClientProvider` → `FieldTypesProvider` → `ConfigProvider` → `EditorStateProvider` → `HistoryProvider` → `ValidationProvider` → `AppContent`); in `AppContent`, the `if (__FEATURE_FIELD_GLOBAL_SECTION__) { useGlobalSectionOrphanReconciliation(config.fields) }` call; the comment explaining why `Toaster` renders first.
- `src/components/fields/FieldRenderer.tsx`: `LAZY_FIELD_COMPONENTS` (the flag-gated `'global-section'` entry), `COMPOUND_FIELD_TYPES` (`'global-section'`), `ALL_KNOWN_FIELD_TYPES` (`'global-section'`), and where each is read (the compound branch, the lazy branch, the unknown-vs-flagged-out branch).
- `src/components/ComponentSelectorModal.tsx`: the lazy `GlobalSectionsTab` import behind the flag, the `global-sections` `TabsTrigger` and `TabsContent` (including the `GreyedOutTab` upsell fallback), `handleSelect`, and what psl-1-1 and psl-1-3 changed.
- `src/components/AddComponentButton.tsx` and `src/components/InsertionPoint.tsx`: `handleSelect`. Enumerate every other `onSelect` caller of the modal: `rg -n "<ComponentSelectorModal" src`.
- `src/lib/sectionsDataLayer.ts`: `reconcileSections` (the all-lists fallback over `sectionLists`), `reconcileFields` (the `sections`, `children` and `tabs` discriminators), `addSectionRecipe` / `findSectionConfigByPath`. `src/lib/sectionLists.ts` (`SectionLists`, `resolveSections`), `src/contexts/ConfigContext.tsx` (`getSectionConfig`'s flat fallback over `sectionLists`), `src/lib/migrations/migrateSections.ts` (`migrateFieldsLevel`, which mirrors reconcile's descent).
- `src/lib/migrations/failures.ts`: the module-level store shape (`const buffer`, exported functions) your registries follow.
- Global sections: `src/lib/globalSectionConfig.ts`, `src/components/GlobalSectionsTab.tsx`, `src/components/fields/GlobalSectionField.tsx`, `src/hooks/useGlobalSectionOrphanReconciliation.ts`, and psl-1-3's helper.
- Tests: `src/lib/sectionsDataLayer.test.ts` (the `__global_wrapper__` cases, including "orphans `__global_wrapper__` reference field to lostValues when vanilla sectionLists is passed"), `src/components/ComponentSelectorModal.test.tsx`, `src/components/fields/FieldRenderer.test.tsx` and `src/components/fields/__tests__/FieldRenderer.test.tsx`. There is no `App` or `main` test file today; add one only if a registry test needs the provider tree.
- Lessons (detail files): `section-callsites-must-mirror-reconciliations-recursive-descent`, `data-layer-context-flow`, `post-mount-async-reconciliation`, `module-store-subscribe-before-publish-effect-ordering`.

## What to build

### 1. `src/editor/registries.ts` (new; direct imports, no barrel, lesson `barrel-files`)

Module-level stores with `register*` and `get*` functions in the `failures.ts` shape:

- `registerFieldComponent(type, { load | component, compound?: boolean })` and lookups FieldRenderer uses. Replaces the flag-gated `'global-section'` entry in `LAZY_FIELD_COMPONENTS` and the hard-coded `'global-section'` in `COMPOUND_FIELD_TYPES` and `ALL_KNOWN_FIELD_TYPES`. Free's own flag-gated fields stay in the static map: they are free code, not extensions. An unknown type with nothing registered still renders the "unknown field type" path.
- `registerSelectorTab({ id, label, isVisible, Component })`. The modal renders its built-in tabs plus each registered tab whose `isVisible` returns true; a registered `Component` receives the modal's `handleSelect`. Give `isVisible` what today's gate reads: the CMS context value and the modal's `mode` (so psl-1-1's multi-select rule, if any, lives in the registered tab, not in the modal). The modal itself no longer names global sections, `GlobalSectionsTab`, `GreyedOutTab` or the upsell strings.
- `registerSectionList(name, configs)` and `getSectionLists(base)`, returning the base lists plus every registered list. `main.tsx` (`reconcileValues`, `migrateFieldsLevel`, and the `sectionLists` prop to `App`) and `App.tsx` (the providers) read it, so the enrichment exists once. Delete both hand-written `enrichedSectionLists` objects.
- `registerEditorEffect(Component)`: each registered component is rendered inside the provider tree, inside `ValidationProvider` beside `AppContent`, as a null-rendering component. This replaces the flag-gated hook call in `AppContent` (a component is safer for the rules of hooks than calling registered hooks). It renders after `Toaster` in document order, so toasts it raises from a post-mount effect reach a subscribed store (lessons `module-store-subscribe-before-publish-effect-ordering`, `post-mount-async-reconciliation`).
- `isRegisteredSectionConfig(config)`: true when the config came from a registered section list rather than the YAML-derived lists. Every `onSelect` caller of the modal uses it to decide whether to pass the config to `addSection` as `syntheticConfig`. This replaces the `availableSections.some(...)` copies in `AddComponentButton` and (after psl-1-1) `InsertionPoint`.

Export only what a real consumer imports (lesson `ts-export-visibility-discipline` is psl-1-5's, but the same rule saves rework now). Provide a test-only reset for each store if tests need isolation, named so it is obviously test support.

### 2. The bootstrap split

- `src/editor/bootstrap.tsx` (new): `bootstrap()` and `initSectionEditors()` moved verbatim from `main.tsx`, then edited to read `getSectionLists(...)`. Export `initSectionEditors` and nothing that only `main.tsx` needs.
- `src/main.tsx` becomes the free entry: imports `./index.css`, enables immer patches if `bootstrap.tsx` does not, imports `initSectionEditors` from `@/editor/bootstrap` and calls it. (`window.sekInit` / `sekDestroy` belong to `src/preview/preview.ts`, not the editor entry; leave them alone.)
- Registration happens before reconcile. ES modules evaluate a module's imports before its body, so a `register.ts` import placed above the `initSectionEditors()` call has registered everything before any container reconciles. State this in a comment at the call site.

### 3. Global sections register (still inside `src/`)

New `src/globalSections/register.ts` registers, at module load: the `global-section` field component (lazy `GlobalSectionField`, `compound: true`), the Global Sections selector tab (`isVisible` per plan decision P2: psl-1-3's helper says `enabled && !editContext`, plus psl-1-1's multi-select rule if it exists; `Component` = `GlobalSectionsTab`), the internal section list (`__globalWrapper` → `[GLOBAL_SECTION_WRAPPER_CONFIG]`) and the orphan-reconciliation effect (a small component calling `useGlobalSectionOrphanReconciliation(config.fields)` with `config` from `ConfigContext`).

`src/main.tsx` imports it under `if (__FEATURE_FIELD_GLOBAL_SECTION__)` for this task only, using a form that keeps registration before init (a static import inside a compile-time-constant branch is not valid ES; use a side-effect module whose body checks the flag, or a top-level static import of a module that registers only when the flag is true; record the shape and prove the free build drops the global-sections modules: after `npm run build:free`, `rg -uu -g '!*.map' -c "__global_wrapper__|GLOBAL_SECTION_WRAPPER_CONFIG|useGlobalSectionOrphanReconciliation|function GlobalSectionField|function GlobalSectionsTab" site/web/app/plugins/section-editor-kit/dist; echo "SWEEP_DONE exit=$?"` gives `exit=1`, and the same pattern hits `site/web/app/plugins/section-editor-kit-pro/dist` (positive control). `globalSectionsTabLabel` and the `// GlobalSectionsTab` / `// GlobalSectionField` comments in `src/strings/editor.ts` and `src/strings/fields.ts` still ship in the free dist until psl-1-5 moves those strings (the free build is unminified, and Rollup keeps unused object properties of a live object); they are expected here and are not a finding.) psl-1-5 moves `register.ts` to `pro/src/` and deletes this import.

Plan decision P2: the Pro tab registers with `isVisible`, so a Pro site without `global.yaml` shows no tab instead of the "Install Section Editor Kit Pro" upsell. The modal therefore no longer renders `GreyedOutTab`. Leave `src/components/GreyedOutTab.tsx`, `src/strings/upsell.ts` and their tests in place: psl-1-5's deletion list owns them.

### 4. Recursive descent: no new walker

The section-list registry only changes where the lists come from. It feeds `reconcileFields` through the existing all-lists fallback in `reconcileSections`, `ConfigContext.getSectionConfig`'s flat fallback, and `migrateFieldsLevel`'s mirror of the same descent. Write no new descent and no path enumeration (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`; spec Architecture names the contract). If psl-1-1 deferred the `children`-field lookup (`resolvedSections.find` only) to you, the fix is to give that branch the same registered-lists fallback `reconcileSections` has, by reusing one shared lookup, not a second copy; record it.

## A behaviour change you must state and prove

Today the free build ships `GLOBAL_SECTION_WRAPPER_CONFIG` unconditionally, so on a free site a saved `__global_wrapper__` section reconciles against the wrapper config. After this task, with nothing registered (the free build), it becomes a lost-value stub. That matches the spec ("degrades to preserved `lostValues` stubs without Pro") but it is a change for the free build, not "as today". Record it in the handoff as a deviation from the spec's wording (`pre_approved: true`, `budget_counted: false`, maker-approved at task creation) and prove it is safe with a Vitest round trip: with nothing registered, a saved wrapper reconciles to a preserved stub, and the stub's `unique_id` survives the value the editor writes back on save (follow the existing save-serialisation path the hidden input uses; name it in the handoff).

## Tests (Vitest)

- Each registry: register then read; a duplicate registration (decide replace or ignore, document it, test it); an unknown field type with nothing registered still renders the unknown path.
- Registration before reconcile keeps a wrapper instance (values, not lost values); with nothing registered, a saved wrapper reconciles to a preserved stub (the `sectionsDataLayer.test.ts` "vanilla sectionLists" precedent) and survives the save round trip above.
- Selector tab visibility: hidden on `editContext`, hidden when not `enabled`, shown otherwise; a registered tab's `Component` receives `handleSelect`. Turn the modal's Global Sections describe block into registered-tab tests (psl-1-5 neutralises the fixture names).
- `isRegisteredSectionConfig` for every `onSelect` caller: a registered config is passed as `syntheticConfig`, a YAML config is not.
- The orphan effect component raises its toast after mount (a test that renders the real `Toaster` and the effect through the provider tree, not a module-level sonner mock: the ordering trap is invisible to mocked stores).

## Gates and browser checks you run yourself

`generator/general.md`'s self-run exception applies: this task changes the editor entry both dev sites load (a dev-site-breaking change). Run sequentially and record each in a `## Gates` section: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`, `npm run build:premium`.

Then confirm in the browser on the premium site (`make up` both sites; `agent-browser close` then `--ignore-https-errors` on the first `open`; log in per `commands.json` → `browser-testing.wp-login-flow`; the theme gate: only `sage` ships `global.yaml`, switch and restore; `_sek_data` readback with `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp post meta get <id> _sek_data`), each flow ending in a save, a readback and a reload (lesson `data-layer-context-flow`):

1. Add a global section with the "Add section" button.
2. Insert a global section between two sections with the insertion point.
3. Orphan reconciliation: on a page that uses a global section, delete that global section in Pro's list (`admin.php?page=sek-global-sections`), reload the page's editor, confirm the orphan toast and the stub, and read `_sek_data` back. Use a global section created for this check.
4. Free site smoke: the editor loads, a normal section can be added, saved and read back (the bootstrap split affects free too).

Before the browser, confirm the premium `main-*.js` changed name after the build, or grep it for a new registry export name (lesson `bundle-rebuild-precondition-for-typescript-regressions`).

## Boundaries

- Do not move files to `pro/`, change Vite config, build profiles, `package.json` scripts or any PHP (psl-1-5 and earlier tasks).
- Do not delete `GreyedOutTab`, `upsell.ts` or the `__FEATURE_FIELD_GLOBAL_SECTION__` flag (psl-1-5).
- No `git add`, no commit, no sub-agents.

## Lessons to apply

The task's `lessons` array is `[section-callsites-must-mirror-reconciliations-recursive-descent, data-layer-context-flow, refactors-replace, predecessor-scaffolding-cleanup-at-contract-shift, post-mount-async-reconciliation, module-store-subscribe-before-publish-effect-ordering, barrel-files, bundle-rebuild-precondition-for-typescript-regressions]`. Read each detail file before you design the registries.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. psl-1-5 builds on your registries, so the handoff is its authoritative API record. Include:

- a `## Registry API` section: every exported function's exact signature and module path, the duplicate-registration rule, and the test-reset names;
- the temporary flag import's exact shape in `main.tsx` (psl-1-5 deletes it) and the `register.ts` contents summary;
- the `onSelect` caller inventory and how each uses `isRegisteredSectionConfig`;
- the `## Gates` section and the browser results (screenshot paths under `handoffs/screenshots/`, readback excerpts);
- a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`), including the behaviour-change entry above;
- Lessons applied, each lesson id verbatim with the concrete edit or test that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
