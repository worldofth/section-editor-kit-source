# Generator result 1: psl-1-4

## What was implemented

Free's editor now has four module-level registries in `src/editor/registries.ts` (the `failures.ts` shape: private module constants plus exported functions). The free editor reads them at its extension points instead of naming global sections:

- `FieldRenderer` looks up a registered field component after its own static maps. The flag-gated `'global-section'` lazy entry and the hard-coded `'global-section'` in `COMPOUND_FIELD_TYPES` and `ALL_KNOWN_FIELD_TYPES` are gone. Free's own flag-gated fields stay in the static map. An unknown type with nothing registered still renders "Unknown field type".
- `ComponentSelectorModal` renders Sections, then each registered tab whose `isVisible({ cms, mode })` is true, then Clipboard. A registered `Component` gets the modal's `handleSelect`, inside `Suspense`. The modal no longer names global sections, `GlobalSectionsTab`, `GreyedOutTab`, `upsellStrings`, `globalSectionsTabLabel` or `readGlobalSectionsExtension`.
- `getSectionLists(base)` is the one enrichment. `initSectionEditors()` uses it for `reconcileValues` and `migrateFieldsLevel`, and `App` uses it (memoised) for `FieldTypesProvider` and `ConfigProvider`. Both hand-written `enrichedSectionLists` objects are deleted.
- `App` renders the registered editor effects as `<EditorEffects />` inside `ValidationProvider`, after `AppContent`. That puts them after `Toaster` in document order. The flag-gated `useGlobalSectionOrphanReconciliation` call in `AppContent` is gone.
- `AddComponentButton` and `InsertionPoint` decide `syntheticConfig` with `isRegisteredSectionConfig(config)`. This replaces both `availableSections.some(...)` copies.

Bootstrap split: `src/main.tsx` was moved to `src/editor/bootstrap.tsx`. The only edits are the `index.css` import removed, `App` imported via `@/App`, `getSectionLists` in place of the wrapper enrichment, `initSectionEditors` exported, and the trailing call removed (`git diff --no-index -w` against `HEAD:src/main.tsx` shows only these hunks). `enablePatches()` stays in `bootstrap.tsx`'s module body. `bootstrap()` is not exported. The new `src/main.tsx` is the free entry. It imports `./index.css`, then the temporary global-sections register module, then `initSectionEditors`, and calls `initSectionEditors()`. A comment at the call site states the ordering rule.

Global sections register through the registries from `src/globalSections/register.ts`, which still lives in `src/` for now.

Design decisions:

- `main.tsx` passes the base `sectionLists` to `App`, and `App` computes `getSectionLists(sectionLists)` itself. The pre-mount reconcile and the providers call the same function, so the enrichment logic exists once and `App` is self-sufficient when rendered directly (tests). Passing the already-enriched lists into `App` and enriching again would have been an idempotent double merge.
- `getSectionLists` returns `base` itself when nothing is registered, so the free build's identity and memo behaviour are unchanged.
- `isRegisteredSectionConfig` compares by identity (`list.includes(config)`), not by handle. The registered tab hands over the registered object, and identity cannot be fooled by a YAML section that happens to reuse the handle.
- `registerFieldComponent({ load })` wraps the loader in `React.lazy` once, at registration, so the lazy component has a stable identity.
- Built-in field types win over a registration of the same type. `FieldRenderer` consults the registry only after its static maps (test: "keeps a free field type ahead of a registration under the same type").

The children-field lookup (psl-1-1's open coordination note) is resolved. `reconcileSections`' all-lists fallback was extracted into one private helper, `findInstanceSectionConfig(handle, sectionConfigs, sectionLists)` in `src/lib/sectionsDataLayer.ts`. `reconcileSections` and the `children` branch of `reconcileFields` both call it. No second copy, no new walker, no path enumeration. `migrateFieldsLevel` is unchanged: it skips unmatched instances by design (ifm-7.5-review M5), and a registered wrapper carries no migrations. `ConfigContext.getSectionConfig`'s flat fallback is unchanged and now sees the registered lists through `App`.

## Registry API

Module: `src/editor/registries.ts` (direct imports, no barrel).

```ts
// Field components
export function registerFieldComponent(type: string, registration: FieldComponentRegistration): void
//   FieldComponentRegistration (not exported) =
//     | { load: () => Promise<{ default: ComponentType<any> }>; component?: never; compound?: boolean }
//     | { component: ComponentType<any>; load?: never; compound?: boolean }
export function getRegisteredFieldComponent(type: string): RegisteredFieldComponent | undefined
//   RegisteredFieldComponent (not exported) = { Component: ComponentType<any>; compound: boolean }
export function resetFieldComponentsForTests(): void

// Selector tabs
export type SelectorMode = 'single-select' | 'multi-select'
export interface SelectorTabProps { onSelect: (config: SectionConfig, initialValues?: Record<string, unknown>) => void }
export function registerSelectorTab(tab: SelectorTabRegistration): void
//   SelectorTabRegistration (not exported) =
//     { id: string; label: string; isVisible: (context: { cms: CmsContextValue | null; mode: SelectorMode }) => boolean;
//       Component: ComponentType<SelectorTabProps> }
export function getSelectorTabs(): SelectorTabRegistration[]
export function resetSelectorTabsForTests(): void

// Section lists
export function registerSectionList(name: string, configs: SectionConfig[]): void
export function getSectionLists(base: SectionLists): SectionLists   // base when nothing registered, else { ...base, ...registered }
export function isRegisteredSectionConfig(config: SectionConfig): boolean   // identity
export function resetSectionListsForTests(): void

// Editor effects
export function registerEditorEffect(Component: ComponentType): void
export function getEditorEffects(): ComponentType[]
export function resetEditorEffectsForTests(): void
```

Duplicate-registration rule: a second registration under the same key replaces the first in place. The last registration wins and the original position is kept, because the stores are `Map`s. The key is the field type, the tab id, the list name, and for editor effects the component itself (a `Set`), so registering the same effect twice renders it once. A registered section list also replaces a base list of the same name. Tests: `registries.test.ts` ("a duplicate registration replaces the earlier one (last wins)", "a duplicate id replaces the earlier tab in place", "a duplicate registration under the same name replaces the earlier list", "registering the same component twice keeps one entry"), plus `FieldRenderer.test.tsx` "replaces an earlier registration of the same type".

Timing contract: registration must happen before `initSectionEditors()`. The stores are not observable, so an editor that has already mounted does not pick up a later registration (stated in the module docblock).

Test-reset names: `resetFieldComponentsForTests`, `resetSelectorTabsForTests`, `resetSectionListsForTests`, `resetEditorEffectsForTests`.

Exports: every exported name has a consumer. The four registration types (`FieldComponentRegistration`, `RegisteredFieldComponent`, `SelectorTabVisibilityContext`, `SelectorTabRegistration`) are module-private because no file imports them. `SelectorMode` is imported by `ComponentSelectorModal`, and `SelectorTabProps` by tests.

## Temporary flag import (psl-1-5 deletes it)

Shape chosen: a top-level side-effect import of a module whose body registers only when the flag is true. In `src/main.tsx`:

```ts
import './index.css'
// Temporary (psl-1-4): global sections still live in src/ and register through
// the editor registries from this side-effect module, whose body only runs when
// __FEATURE_FIELD_GLOBAL_SECTION__ is true (the free build drops it). psl-1-5
// moves the module to pro/src/ and deletes this import.
import '@/globalSections/register'
import { initSectionEditors } from '@/editor/bootstrap'
```

`src/globalSections/register.ts` defines `GlobalSectionOrphanReconciliation`, a null-rendering component that calls `useGlobalSectionOrphanReconciliation(config.fields)` with `config` from `useConfig()`. Inside `if (__FEATURE_FIELD_GLOBAL_SECTION__) { … }` it registers:

- `registerFieldComponent('global-section', { load: () => import('@/components/fields/GlobalSectionField')…, compound: true })`
- `registerSelectorTab({ id: 'global-sections', label: editorStrings.globalSectionsTabLabel, isVisible: ({ cms, mode }) => { const { enabled, editContext } = readGlobalSectionsExtension(cms?.extensions); return enabled && !editContext && mode !== 'multi-select' }, Component: lazy(() => import('@/components/GlobalSectionsTab')…) })`. This is plan decision P2 plus psl-1-1's multi-select rule.
- `registerSectionList('__globalWrapper', [GLOBAL_SECTION_WRAPPER_CONFIG])`
- `registerEditorEffect(GlobalSectionOrphanReconciliation)`

Free-build proof, after the final `npm run build:free`:

```
$ rg -uu -g '!*.map' -c "__global_wrapper__|GLOBAL_SECTION_WRAPPER_CONFIG|useGlobalSectionOrphanReconciliation|function GlobalSectionField|function GlobalSectionsTab" site/web/app/plugins/section-editor-kit/dist; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1
```

Positive control, the same pattern over the Pro dist:

```
site/web/app/plugins/section-editor-kit-pro/dist/assets/GlobalSectionField-DsWYRVj2.js:1
site/web/app/plugins/section-editor-kit-pro/dist/assets/GlobalSectionsTab-CXazAx4H.js:3
site/web/app/plugins/section-editor-kit-pro/dist/assets/main-CYOAAHrM.js:7
SWEEP_DONE exit=0
```

An extra free-dist sweep for `readGlobalSectionsExtension|global-sections/resolve|GreyedOutTab|globalSectionsUpsellDescription|registerSelectorTab|globalSectionsTabLabel` hits only `globalSectionsTabLabel` (1, the strings object: expected until psl-1-5). The upsell strings and `GreyedOutTab` no longer ship in free either.

## onSelect caller inventory

`rg -n "<ComponentSelectorModal" src` finds three production callers:

| Caller | onSelect | syntheticConfig decision |
|---|---|---|
| `src/components/AddComponentButton.tsx` `handleSelect` | `addSection(path, config.handle, undefined, initialValues, syntheticConfig)` | `isRegisteredSectionConfig(config) ? config : undefined` |
| `src/components/InsertionPoint.tsx` `handleSelect` | `addSection(path, config.handle, afterIndex, initialValues, syntheticConfig)` | `isRegisteredSectionConfig(config) ? config : undefined` |
| `src/components/fields/SectionPickerField.tsx` | `onSelect={() => {}}`, `mode="multi-select"`, adds no section | none needed (the global tab is hidden in multi-select by its `isVisible`) |

Tests are in `src/components/sectionSelectCallers.test.tsx`, with `addSection` wrapped in a recording spy over the real `EditorStateProvider`. For each of the two adding callers, three cases:

1. A registered config chosen in a registered tab goes to `addSection` as the fifth argument. For the insertion point it lands at `hero,__probe_wrapper__,hero`.
2. A YAML config is passed with `undefined`.
3. With the list unregistered, the same config is not passed as synthetic. The decision is the registry, not `availableSections`.

Mutant: case 3 failed when `AddComponentButton` was given the old `!availableSections.some(...)` condition. The file was restored from a `cp -p` backup and `cmp` matched. This also answers psl-1-1's evaluator advisory that the old negative `InsertionPoint` test did not discriminate. Those two psl-1-1 tests and their `vi.mock` of the modal were removed from `InsertionPoint.test.tsx`, because their coverage now lives here, against the registry.

## Behaviour change: saved wrapper on the free build

Before this task the free build shipped `GLOBAL_SECTION_WRAPPER_CONFIG` unconditionally, so a saved `__global_wrapper__` reconciled against it on a free site. Now nothing registers it in the free build, and the saved wrapper becomes a preserved lost-value stub `{ id, handle: '__global_wrapper__', lostValues: { reference: { unique_id } } }`. That is the spec's "degrades to preserved `lostValues` stubs without Pro". It is recorded as D1.

Proof (`src/editor/bootstrap.test.tsx`) runs the real `initSectionEditors()` on a `.sek-editor` container and reads what the editor writes into the container's hidden input. That is the save-serialisation path: `HiddenInput` writes the JSON into `<input name="sek_data">`, WordPress posts it, and `PostMeta::save()` stores it as `_sek_data`, verbatim for users with `unfiltered_html`.

- "with nothing registered (the free build) a saved wrapper reconciles to a preserved lost-value stub": the stub keeps `id` `gw-1`, has no `values`, and `lostValues` equals `{ reference: { unique_id } }`.
- "the stub and its unique_id survive the save write-back and a second load (round trip)": the written payload is loaded again with nothing registered. The stub is identical and the written string is byte-identical.
- "a stub saved without the registration reconciles back to a wrapper instance once the list is registered again": installing Pro again restores `values.reference.unique_id`.
- "registration before init keeps a saved wrapper as an instance (values, not lost values)".

The live free site has no global-section data, so the free smoke flow below covers the bootstrap split rather than this stub.

## Tests added or changed

- `src/editor/registries.test.ts` (new, 19 tests): each store, duplicate rules, `getSectionLists` merge, override and identity, `isRegisteredSectionConfig` identity, lazy wrapping identity.
- `src/editor/bootstrap.test.tsx` (new, 4 tests): see the behaviour-change section. It uses a local mirror of the wrapper config, so the free-editor test imports no global-sections module.
- `src/editor/editorEffects.test.tsx` (new, 2 tests): renders the real `App` with the real sonner `Toaster` (no sonner mock). A registered effect's post-mount `toast.error` appears in the DOM, and a registered effect can read `useEditorState` and `useConfig`. Two mutants failed the tests and were restored from backups with `cmp`: `Toaster` moved after the providers (the toast test failed), and `<EditorEffects />` removed (all three effect tests failed).
- `src/globalSections/register.test.tsx` (new, 14 tests): what `register.ts` registers. The selector-tab `isVisible` matrix: hidden on `editContext`, hidden when not `enabled` / `{}` / `cms: null`, hidden in multi-select, shown otherwise. Also the converted Global Sections describe block from the modal test, now asserting no tab and no upsell when disabled (P2), the live tab content, and the `onSelect(GLOBAL_SECTION_WRAPPER_CONFIG, { reference })` payload.
- `src/globalSections/orphanEffect.test.tsx` (new, 1 test): the registered orphan effect through the real `App` provider tree. The resolve answer `{ exists: false }` sets `orphaned: true` in the hidden-input payload with `unique_id` intact, and the card shows "This global section was deleted.".
- `src/components/sectionSelectCallers.test.tsx` (new, 6 tests): the caller inventory above.
- `src/components/ComponentSelectorModal.test.tsx`: the Global Sections describe block is replaced by neutral registered-tab tests (7): built-in tabs only, tab order, hidden when `isVisible` is false, `isVisible` receives `{ cms, mode }` and `cms: null` outside a provider, the `Component` gets `handleSelect` (calls `onSelect` and closes), and lazy `Component` inside `Suspense`.
- `src/components/fields/FieldRenderer.test.tsx`: unknown path for `global-section` with nothing registered. Registered compound gets `null` uncoerced (the string path would render `""`), non-compound gets a string, lazy load, duplicate replace, and a built-in wins.
- `src/lib/sectionsDataLayer.test.ts`: three children-branch tests (registered fallback reconciles, unmatched stays a stub, the field's own config wins).
- `src/components/InsertionPoint.test.tsx`: the psl-1-1 modal mock and its two tests were removed (moved, see the inventory).

## Gates

Run sequentially from `/data/projects/wp-component-editor/` on the final source:

1. `npm run type-check`: exit=0
2. `npm run lint`: exit=0
3. `npm run test -- --run`: exit=0, `Test Files 148 passed (148)`, `Tests 2514 passed (2514)`. The `[export-docs-links] FAILED: …` lines in the log are the expected output of that script's negative-path tests, not failures.
4. `npm run build:free`: exit=0, `main-qTD1cW6w.js` (was `main-CawtVrEz.js` at preflight)
5. `npm run build:premium`: exit=0, `main-CYOAAHrM.js` (was `main-5cEyJ3Er.js` at preflight)

The build is deterministic. The last two edits after the browser runs were comment-only (`GlobalSectionsTab.tsx` and the `useGlobalSectionOrphanReconciliation.ts` docblock), and the rebuild reproduced the same hashes, so the browser flows ran on the final bundles.

Bundle freshness (lesson `bundle-rebuild-precondition-for-typescript-regressions`): the premium name changed `main-5cEyJ3Er.js` → `main-CYOAAHrM.js`. The page's script tag loaded `main-CYOAAHrM.js`, and `rg -o` over it finds `getSelectorTabs` ×2, `isRegisteredSectionConfig` ×3, `getEditorEffects` ×2 and `registerSelectorTab` ×2. The free page loaded `main-qTD1cW6w.js`.

Completeness sweeps (evaluator Phase 2 set), run after the final edit:

- `rg -n "enrichedSectionLists|__globalWrapper|GLOBAL_SECTION_WRAPPER_CONFIG" src/main.tsx src/App.tsx src/editor` gives `SWEEP_DONE exit=1`. The temporary import names the module path `@/globalSections/register`, not any of these tokens.
- `rg -n "global-section|GlobalSectionField" src/components/fields/FieldRenderer.tsx` gives exit=1.
- `rg -n "GlobalSectionsTab|GreyedOutTab|upsellStrings|globalSectionsTabLabel|isPremiumActive|globalSections" src/components/ComponentSelectorModal.tsx` gives exit=1.
- `rg -n "useGlobalSectionOrphanReconciliation" src/App.tsx` gives exit=1.
- `rg -n "availableSections\.some" src/components` gives exit=1.

## Browser results

Premium setup: `make up` for both sites (exit 0), and `make isAccessible` returned 200 for both. The active theme was `starterkit`. I switched it to `sage` (the only theme with `global.yaml`) and restored `starterkit` at the end. `make isAccessible SITE=premium` returned 200 afterwards, and `git status --porcelain -- site/web/app/themes` is empty. Page 728 "PSL-1-4 generator" was created with `wp post create`. Two Hero sections were added through the UI and their required fields filled. Screenshots are under `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-4/handoffs/screenshots/`, and readbacks under the same `handoffs/`.

1. **Add global section with "Add a section": PASS.** The modal tabs read Sections, Global Sections, Clipboard (`gen-flow1-global-tab.png`). I picked "PSL diagnostic global" and saved. `readback-flow1.json` holds `content[2] = __global_wrapper__ {unique_id: bdec56db-676c-4b78-9a98-8ef73728d7a3}`. After reload the card resolves "Global Section Reference: PSL diagnostic global" (`gen-flow1-after-reload.png`), and `readback-flow1-reload.json` is `cmp`-identical. No page errors.
2. **Insert between two sections with the insertion point: PASS.** "Insert section at position 2", then Global Sections, then pick (`gen-flow2-insertion-global-tab.png`). No `Section config not found` throw. After save, `readback-flow2.json` reads `[(0,hero),(1,__global_wrapper__ {unique_id bdec56db…}, order 1),(2,hero),(3,__global_wrapper__ …)]`. The reload readback is `cmp`-identical (`gen-flow2-after-reload.png`). The mixed presence of `order` keys is the pre-existing state psl-1-1 recorded.
3. **Orphan reconciliation: PASS, with no toast (see D2).** I created the global section "PSL-1-4 orphan check" (`1c82c39b-f2e6-41bf-a9a0-f203ca8f8a59`) on Pro's edit page, added it to page 728 with the Add button and saved (`readback-flow3-before-delete.json`, `content[4]` holds the `unique_id`). I deleted it at `admin.php?page=sek-global-sections` (`gen-flow3-list-after-delete.png`; the DB then holds only `bdec56db…`) and reloaded the editor. The registered effect marked it orphaned after mount: the hidden input shows `{"unique_id":"1c82c39b-…","orphaned":true}`, and the expanded card reads "This global section was deleted." (`gen-flow3-orphan-after-reload.png`). The sonner toaster held no text, because the orphan effect raises no toast (D2). Before the save the meta was unchanged (`readback-flow3-after-delete-before-save.json`). After the save, `readback-flow3-after-save.json` has `content[4].values.reference = {unique_id: 1c82c39b…, orphaned: true}`. After a second reload, `readback-flow3-reload.json` is `cmp`-identical. No page errors.
   - Tab visibility on the other screens: there is no Global Sections tab in the config editor's modal (`admin.php?page=sek-config-edit&type=section&action=create`, `gen-flow3-config-editor-no-global-tab.png`) or on Pro's global-section edit page (`gen-flow3-global-edit-no-global-tab.png`). Both show Sections and Clipboard only.
4. **Free site smoke: PASS.** Page 414 "PSL-1-4 free smoke" was created. The editor loaded `main-qTD1cW6w.js` with no page errors. The modal shows Sections and Clipboard only: P2 means no upsell tab (`gen-flow4-free-modal-tabs.png`). I added a Hero, set Headline "PSL14 free smoke headline" and saved. `readback-flow4-free.json` reads `page_tabs.content_tab.content = [hero 'PSL14 free smoke headline']`. The reload readback is `cmp`-identical (`gen-flow4-free-after-reload.png`). The one console line, Chrome's "Blocked attempt to show a 'beforeunload' confirmation panel…", is a browser policy notice from navigating away, not an application error.

Dev data left in place: premium page 728 (with a deliberately orphaned reference), free page 414. The orphan-check global section was deleted as part of the flow.

## Files changed

All under `/data/projects/wp-component-editor/`.

New:
- `src/editor/registries.ts`: the four registries plus `isRegisteredSectionConfig`.
- `src/editor/bootstrap.tsx`: `bootstrap()` and `initSectionEditors()` moved from `main.tsx`; reads `getSectionLists`.
- `src/globalSections/register.ts`: global-sections registration (temporary home; flag-gated body).
- Tests: `src/editor/registries.test.ts`, `src/editor/bootstrap.test.tsx`, `src/editor/editorEffects.test.tsx`, `src/globalSections/register.test.tsx`, `src/globalSections/orphanEffect.test.tsx`, `src/components/sectionSelectCallers.test.tsx`.

Modified:
- `src/main.tsx`: now the free entry (css, temporary register import, `initSectionEditors()` call).
- `src/App.tsx`: `getSectionLists` memo replaces the wrapper enrichment; `<EditorEffects />` slot; the orphan hook call and its imports are removed; the Toaster comment now covers registered effects.
- `src/components/fields/FieldRenderer.tsx`: registry lookup; `'global-section'` entries removed.
- `src/components/ComponentSelectorModal.tsx`: registered tabs; the global, upsell and `GreyedOutTab` code is removed.
- `src/components/AddComponentButton.tsx`, `src/components/InsertionPoint.tsx`: `isRegisteredSectionConfig`.
- `src/lib/sectionsDataLayer.ts`: shared `findInstanceSectionConfig`, used by `reconcileSections` and the children branch; two `syntheticConfig` comments no longer name `__global_wrapper__`.
- Comment-only updates for the moved entry or the registries: `src/components/HiddenInput.tsx`, `src/contexts/ConfigContext.tsx`, `src/contexts/EditorStateContext.tsx`, `src/lib/apiFetchClient.ts`, `src/lib/migrations/migrateSections.ts`, `src/lib/queryClient.ts`, `src/lib/sectionLists.ts`, `src/types/index.ts`, `src/components/GlobalSectionsTab.tsx`, `src/hooks/useGlobalSectionOrphanReconciliation.ts`.
- Tests: `src/components/ComponentSelectorModal.test.tsx`, `src/components/InsertionPoint.test.tsx`, `src/components/fields/FieldRenderer.test.tsx`, `src/lib/sectionsDataLayer.test.ts`.

Untouched, as the boundaries require: `src/components/GreyedOutTab.tsx`, `src/strings/upsell.ts` and their tests (now unused by production code; psl-1-5 deletes them), the `__FEATURE_FIELD_GLOBAL_SECTION__` flag, Vite config, build profiles, `package.json` and all PHP. No file was moved to `pro/`. Nothing is staged and nothing was committed. `git mv` had staged the `main.tsx` rename, and I unstaged it with `git restore --staged src/main.tsx src/editor/bootstrap.tsx`; `git diff --cached --stat` is empty.

## Deviations

- D1: Behaviour change on the free build. A saved `__global_wrapper__` section now reconciles to a preserved lost-value stub (`lostValues.reference.unique_id` kept) instead of reconciling against a wrapper config the free build no longer ships. The spec's wording states the degradation ("degrades to preserved `lostValues` stubs without Pro"), but it is a change for the free build, not "as today". It is proven safe by the `src/editor/bootstrap.test.tsx` round trip through `HiddenInput` (the `sek_data` save path), including recovery once the list is registered again.
  - pre_approved: true (prompt: "Record it in the handoff as a deviation from the spec's wording (`pre_approved: true`, `budget_counted: false`, maker-approved at task creation)")
  - budget_counted: false
- D2: The orphan-reconciliation effect raises no toast, today or after this task. `useGlobalSectionOrphanReconciliation` only dispatches `updateField({...ref, orphaned: true})`, and `GlobalSectionField` renders "This global section was deleted.". The prompt's "confirm the orphan toast" and "the orphan effect component raises its toast after mount" assume a toast that does not exist. I did not add one: that would be new user-facing behaviour inside a refactor. Instead, the effect slot's toast ordering is proven with a registered test effect that raises `toast.error` through the real `App` and `Toaster` (`src/editor/editorEffects.test.tsx`, with a mutant that moves `Toaster` last and fails). The real orphan effect is proven through the provider tree by its data-layer result (`src/globalSections/orphanEffect.test.tsx`). In the browser, flow 3 confirmed the orphan notice and the `orphaned: true` readback in place of a toast.
  - pre_approved: false
  - budget_counted: true

In-scope fixes: none forced by gates. The shared children lookup closes psl-1-1's open coordination note as the prompt directs (§4).

## Coordination notes

- psl-1-1's `COORDINATION-NOTE (open): [psl-1-1 → psl-1-4] src/lib/sectionsDataLayer.ts (reconcileFields children branch)` is resolved. The children branch now uses `findInstanceSectionConfig`, the same lookup `reconcileSections` uses (tests in `sectionsDataLayer.test.ts`, "reconcileValues — children items fall back to every named list (shared lookup)"). The documentation step can close it.
- psl-1-1's prose note (fold the duplicated `isSynthetic` detection into a helper) is done through `isRegisteredSectionConfig`.
- psl-1-5 should:
  - delete the `import '@/globalSections/register'` line and its comment from `src/main.tsx`;
  - move `src/globalSections/register.ts`, `register.test.tsx` and `orphanEffect.test.tsx` to `pro/src/` with the other global-sections modules (`globalSectionConfig.ts`, `globalSectionsExtension.ts` and its test, `GlobalSectionsTab`, `GlobalSectionField`, `useGlobalSectionOrphanReconciliation`, `globalSectionsApi`), and drop the `if (__FEATURE_FIELD_GLOBAL_SECTION__)` wrapper;
  - delete `GreyedOutTab.tsx`, `upsell.ts` and their tests;
  - move `globalSectionsTabLabel` and the `// GlobalSectionsTab` / `// GlobalSectionField` strings comments.
  Free test files that still import `GLOBAL_SECTION_WRAPPER_CONFIG` as a fixture are `src/lib/sectionsDataLayer.test.ts` (the pa-8-4 describe block and the new children-branch block) and `src/contexts/ConfigContext.test.tsx`. Neutralising those fixtures belongs to psl-1-5. `ComponentSelectorModal.test.tsx` and `InsertionPoint.test.tsx` no longer import any global-sections module.
- Free tests under `src/editor/` import no global-sections module (`bootstrap.test.tsx` uses a local mirror of the wrapper config), so psl-1-5's move does not touch them.

## Lessons applied

- `section-callsites-must-mirror-reconciliations-recursive-descent`: no new walker or path list. The registry only changes where lists come from, and they flow through `reconcileSections`' existing fallback, `ConfigContext.getSectionConfig` and `migrateFieldsLevel`. The children fix extracts one shared lookup (`findInstanceSectionConfig`) rather than copying the loop.
- `data-layer-context-flow`: every browser flow ended in save, `wp post meta get … _sek_data`, reload and a second readback (`cmp`-identical each time). The Vitest round trip goes through the real `HiddenInput` save path, and the orphan marker reaches the payload through `updateField`.
- `refactors-replace`: both `enrichedSectionLists` objects, the flag-gated FieldRenderer entry and the two hard-coded set members, the modal's lazy `GlobalSectionsTab`, `GreyedOutTab` branch and helper read, the `AppContent` hook call, and both `availableSections.some` copies are deleted, with no fallback path. Stale comments naming `main.tsx` as the reconcile site were updated to `initSectionEditors()` / `src/editor/bootstrap.tsx`.
- `predecessor-scaffolding-cleanup-at-contract-shift`: psl-1-1's duplicated `isSynthetic` code and its modal-mock tests in `InsertionPoint.test.tsx` were removed and replaced by registry-based tests. psl-1-3's gate in the modal moved into the registered tab's `isVisible`. The temporary import this task adds is named above for psl-1-5.
- `post-mount-async-reconciliation`: the orphan reconciliation stays a post-mount effect, now in a registered null-rendering component inside the provider tree, never in the sync reconciler.
- `module-store-subscribe-before-publish-effect-ordering`: the effect slot renders after `Toaster` in document order, with a comment at the slot. `editorEffects.test.tsx` uses the real sonner `Toaster` (no module mock), and a mutant with `Toaster` moved last makes it fail.
- `barrel-files`: every consumer imports `@/editor/registries` directly; no index re-export was added.
- `bundle-rebuild-precondition-for-typescript-regressions`: both bundles were rebuilt before the browser, the premium name changed (`5cEyJ3Er` → `CYOAAHrM`), the page's script tag was confirmed, and the bundle was grepped for the new registry names. The dist sweeps exclude `*.map`.
