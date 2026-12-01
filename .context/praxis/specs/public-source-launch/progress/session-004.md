## Session 4 - 2026-11-24T18:05:18Z DEVIATION SESSION

### Task: psl-1-4 - Free editor registries (field components, selector tabs, section lists, editor effects) and the bootstrap split; global sections converted to register, still in src/
**Status**: passed
**Complexity**: 8hr -> actual: 8hr

### What was done

Free's editor now reads four module-level registries in `src/editor/registries.ts` (the `failures.ts` shape: private module constants plus exported functions) at its extension points instead of naming global sections. `FieldRenderer` looks up a registered field component after its static maps, and the flag-gated `'global-section'` lazy entry plus its two hard-coded set members are gone. `ComponentSelectorModal` renders Sections, then each registered tab whose `isVisible({ cms, mode })` is true, then Clipboard, and no longer names global sections, `GlobalSectionsTab`, `GreyedOutTab` or the upsell strings. `getSectionLists(base)` is the one enrichment: `initSectionEditors()` uses it for `reconcileValues` and `migrateFieldsLevel`, and `App` uses it (memoised) for `FieldTypesProvider` and `ConfigProvider`, which deletes both hand-written `enrichedSectionLists` objects. `App` renders the registered editor effects as `<EditorEffects />` inside `ValidationProvider` after `AppContent`, which puts them after `Toaster` in document order, and the flag-gated orphan hook call in `AppContent` is gone. `AddComponentButton` and `InsertionPoint` decide the synthetic config with `isRegisteredSectionConfig(config)`, replacing both `availableSections.some(...)` copies.

The bootstrap split moved `src/main.tsx` to `src/editor/bootstrap.tsx` with only the declared edits (CSS import removed, `App` imported via `@/App`, `getSectionLists` in place of the wrapper enrichment, `initSectionEditors` exported, trailing call removed); the evaluator confirmed this with `git diff --no-index -w` against `HEAD:src/main.tsx`. The new `src/main.tsx` is the free entry: `./index.css`, the temporary global-sections register module, then `initSectionEditors()`, with a comment stating that registration must precede the call. Global sections register from `src/globalSections/register.ts`, which still lives in `src/` until psl-1-5.

The `children` branch of `reconcileFields` now shares `reconcileSections`' all-lists fallback through one private helper, `findInstanceSectionConfig`, in `src/lib/sectionsDataLayer.ts` (called at lines 88 and 321, defined at 117). No second walker or path list was added, and `migrateFieldsLevel` is unchanged because it skips unmatched instances by design.

#### Registry API

psl-1-5 reads this section. Module: `src/editor/registries.ts` (direct imports, no barrel).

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

Duplicate-registration rule: a second registration under the same key replaces the first in place, so the last registration wins and the original position is kept (the stores are `Map`s). The key is the field type, the tab id, the list name, and for editor effects the component itself (a `Set`), so registering the same effect twice renders it once. A registered section list also replaces a base list of the same name. Timing contract: registration must happen before `initSectionEditors()`, because the stores are not observable and a mounted editor does not pick up a later registration. Test-reset names: `resetFieldComponentsForTests`, `resetSelectorTabsForTests`, `resetSectionListsForTests`, `resetEditorEffectsForTests`. The four registration types are module-private because no file imports them.

#### Temporary flag import (psl-1-5 deletes it)

`src/main.tsx` carries `import '@/globalSections/register'` (line 6, between `./index.css` and `initSectionEditors`), with a comment naming psl-1-5. The module body registers only when `__FEATURE_FIELD_GLOBAL_SECTION__` is true, so the free build drops it: `registerFieldComponent('global-section', { load, compound: true })`, `registerSelectorTab({ id: 'global-sections', ... isVisible: enabled && !editContext && mode !== 'multi-select' })`, `registerSectionList('__globalWrapper', [GLOBAL_SECTION_WRAPPER_CONFIG])`, and `registerEditorEffect(GlobalSectionOrphanReconciliation)`. The free-dist sweep for `__global_wrapper__|GLOBAL_SECTION_WRAPPER_CONFIG|useGlobalSectionOrphanReconciliation|function GlobalSectionField|function GlobalSectionsTab` over the free dist (excluding maps) returned exit 1, and the same pattern over the Pro dist hit `GlobalSectionField` (1), `GlobalSectionsTab` (3) and `main` (7) as the positive control. psl-1-5 should also move `register.ts`, `register.test.tsx` and `orphanEffect.test.tsx` to `pro/src/`, delete `GreyedOutTab.tsx`, `upsell.ts` and their tests, move `globalSectionsTabLabel`, and neutralise the free tests that still import `GLOBAL_SECTION_WRAPPER_CONFIG` as a fixture (`sectionsDataLayer.test.ts` and `ConfigContext.test.tsx`).

#### Behaviour change and the test that proves it safe

Before this task the free build shipped `GLOBAL_SECTION_WRAPPER_CONFIG` unconditionally, so a saved `__global_wrapper__` section reconciled against it on a free site. Now nothing registers the wrapper list in the free build, so a saved wrapper reconciles to a preserved lost-value stub `{ id, handle: '__global_wrapper__', lostValues: { reference: { unique_id } } }`. That is the spec's "degrades to preserved `lostValues` stubs without Pro", and it is recorded as D1 below (pre-approved, not budget-counted). `src/editor/bootstrap.test.tsx` proves it safe by running the real `initSectionEditors()` and reading what `HiddenInput` writes into the `sek_data` input, which is the save-serialisation path. The four tests: nothing registered gives a stub with `lostValues` equal to `{ reference: { unique_id } }`; the stub and its `unique_id` survive the write-back and a second load with a byte-identical written string; the stub reconciles back to a wrapper instance once the list is registered again; and registration before init keeps the saved wrapper as an instance. The live free site has no global-section data, so the free browser flow covers the bootstrap split rather than the stub.

#### Browser round-trip results

Both builds were rebuilt before any browser run (premium `main-5cEyJ3Er.js` to `main-CYOAAHrM.js`, free `main-CawtVrEz.js` to `main-qTD1cW6w.js`), the loaded script tags were confirmed, and the evaluator's rebuild reproduced the same hashes. The premium theme was switched from `starterkit` to `sage` for the run and restored afterwards.

Generator flows, all ending in save, `wp post meta get ... _sek_data`, reload and a second readback that is `cmp`-identical: (1) Add a global section with "Add a section" on page 728 passed, with tabs Sections, Global Sections, Clipboard and `content[2] = __global_wrapper__ { unique_id: bdec56db-... }`; (2) insert between two sections with the insertion point passed with no `Section config not found` throw; (3) orphan reconciliation passed, where the deleted global section's reference gained `orphaned: true` with `unique_id` intact, survived save and reload, and the config-editor modal and Pro's global-section edit page showed no Global Sections tab; (4) free smoke on page 414 passed, with Sections and Clipboard only and a Hero saved and re-read. The evaluator repeated all of it independently on pages 730, 731 and 416 and passed every flow (readbacks in `handoffs/eval-readback-*.json`, screenshots in `handoffs/screenshots/eval-*.png`). The only console line on the free flows is Chrome's `beforeunload` policy notice on navigation, not an application error. Dev data left in place: premium pages 728, 730 and 731, free pages 414 and 416; the two orphan-check global sections were deleted as part of their flows.

#### Files changed

New: `src/editor/registries.ts`, `src/editor/bootstrap.tsx`, `src/globalSections/register.ts`, and the tests `src/editor/registries.test.ts` (19), `src/editor/bootstrap.test.tsx` (4), `src/editor/editorEffects.test.tsx` (2), `src/globalSections/register.test.tsx` (14), `src/globalSections/orphanEffect.test.tsx` (1), `src/components/sectionSelectCallers.test.tsx` (6). Modified: `src/main.tsx`, `src/App.tsx`, `FieldRenderer.tsx`, `ComponentSelectorModal.tsx`, `AddComponentButton.tsx`, `InsertionPoint.tsx`, `src/lib/sectionsDataLayer.ts`, ten comment-only files (`HiddenInput.tsx`, `ConfigContext.tsx`, `EditorStateContext.tsx`, `apiFetchClient.ts`, `migrateSections.ts`, `queryClient.ts`, `sectionLists.ts`, `types/index.ts`, `GlobalSectionsTab.tsx`, `useGlobalSectionOrphanReconciliation.ts`) and four test files. `GreyedOutTab.tsx`, `upsell.ts`, the feature flag, Vite config, build profiles, `package.json` and all PHP are untouched, and nothing moved to `pro/`. The documentation step also edited four diagrams (below) and flipped one coordination note in `progress/session-001.md`.

### Deviations from Plan

**Expected approach:**
The spec and project plan describe the free build as unchanged while the registries land.

**Reality required:**
D1: the free build no longer ships the wrapper section config, so a saved `__global_wrapper__` section becomes a preserved lost-value stub instead of reconciling against a wrapper config. D2: the prompt expected an orphan toast, but the orphan effect has never raised one.

**Why the deviation:**
- D1 (`pre_approved: true`, `budget_counted: false`, maker-approved at task creation): moving the wrapper config behind registration is the point of the task, and the spec's own wording ("degrades to preserved `lostValues` stubs without Pro") states the outcome. It goes to `sanctioned_count`, not `current_count`.
- D2 (`pre_approved: false`, `budget_counted: true`): `useGlobalSectionOrphanReconciliation` only dispatches `updateField({...ref, orphaned: true})` and `GlobalSectionField` renders "This global section was deleted."; `HEAD` has no toast either. Adding one would be new user-facing behaviour inside a refactor, so the generator did not. Toast ordering is proven instead by a registered test effect through the real `App` and real sonner `Toaster` (a mutant that moves `Toaster` last fails), and the real orphan effect is proven by its data-layer result. The evaluator accepted this (advisory A2).

**What assumption was wrong:**
The task prompt assumed the orphan effect raises a toast. It does not, today or after this task.

**What this teaches us:**
- A refactor prompt that names a user-visible behaviour should be traced against `HEAD` at task creation, because the generator and evaluator spent a flow confirming something that never existed.
- The effect-slot ordering rule (after `Toaster`) still matters for any future effect that toasts, so the test effect is the durable guard.

**Impact on remaining tasks:**
psl-1-5 consumes the Registry API and deletes the temporary import, as listed above. No spec or plan change is needed. The D1 stub behaviour is what the Pro-less free build ships from here on.

### Disposition Shifts

**Reinforced patterns:**
- A module-store registry in the `failures.ts` shape, read at extension points, is enough for free to stay ignorant of Pro without a new provider layer.
- Mutant-per-assertion (registration order, `Toaster` position, `<EditorEffects />` removal, the old `availableSections.some` condition) catches the regressions that a green suite alone would not.

**Challenged patterns:**
- Naming the temporary import in the generator handoff alone is thin; this session also records it for psl-1-5 because the plan's own carry-forward for it was prose.

**New patterns emerged:**
- `getSectionLists` returns `base` itself when nothing is registered, so the free build keeps its identity and memo behaviour, and `App` computes the enrichment itself so it is self-sufficient when rendered directly in tests.
- `isRegisteredSectionConfig` compares by identity, so a YAML section that reuses a handle cannot be mistaken for a registered one.

### Validations
- Type-check: PASS (exit 0)
- Lint: PASS (exit 0)
- Tests: PASS (148 files, 2514 tests; the `[export-docs-links] FAILED` lines are that script's expected negative-path output)
- Build: PASS (`build:free` `main-qTD1cW6w.js`, `build:premium` `main-CYOAAHrM.js`)
- Browser: PASS (generator and evaluator, all flows)
- Evaluator verdict: pass, iteration 1, no High, Medium or blocking findings. Advisories: A1 (pre-existing `order` key duplication and drop after reload, untouched by this diff, matching psl-1-1's recorded mixed `order` presence) and A2 (D2).

### Assumption Log audit

Spec under audit: `public-source-launch` (`spec.md:88`, `### Assumption Validation Log`, A1 to A8). `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` returned `88:### Assumption Validation Log`, so the step applies. No row was updated and `spec.md` was not edited. A1 ("Option A keeps one React/context instance; Pro's suites catch split regressions") gains this task's share of evidence: the registries are in place and both builds still produce one editor bundle (one `main-*.js` per plugin) running one provider tree, with the registered global-section field, tab, list and effect working through that single tree. Its validating tasks are psl-1-5 (Pro entry and suites) and psl-1-6, and psl-1-6 flips it, so it stays `Pending` and is not overclaimed (the split-evidence-across-tasks facet of `flip-avl-row-at-validating-phase-not-closure`). A2 to A8 are out of scope for this task (builds reproducibility, rename, updater, privacy scan, licences, zero users, docs links) and are left as found.

### Lessons Applied
`section-callsites-must-mirror-reconciliations-recursive-descent` — no new walker or path list; the registry only changes where lists come from, and `findInstanceSectionConfig` is one extracted lookup shared by `reconcileSections` and the children branch (`sectionsDataLayer.ts:88,117,321`).
`data-layer-context-flow` — every browser flow ended in save, `_sek_data` readback, reload and a second `cmp`-identical readback; the Vitest round trip goes through the real `HiddenInput` save path (`src/editor/bootstrap.test.tsx`).
`refactors-replace` — both `enrichedSectionLists` objects, the flag-gated `FieldRenderer` entry and two set members, the modal's global/upsell code, the `AppContent` hook call and both `availableSections.some` copies are deleted with no fallback; the completeness sweeps all exit 1.
`predecessor-scaffolding-cleanup-at-contract-shift` — psl-1-1's duplicated `isSynthetic` code and its modal-mock tests in `InsertionPoint.test.tsx` were replaced by `isRegisteredSectionConfig` and `sectionSelectCallers.test.tsx`; psl-1-3's modal gate moved into the registered tab's `isVisible`.
`post-mount-async-reconciliation` — orphan reconciliation stays a post-mount effect in a registered null-rendering component inside the provider tree, never in the synchronous reconciler.
`module-store-subscribe-before-publish-effect-ordering` — `<EditorEffects />` renders after `Toaster` (comment at the slot in `App.tsx`); `editorEffects.test.tsx` uses the real sonner `Toaster` and a mutant moving `Toaster` last fails it.
`barrel-files` — every consumer imports `@/editor/registries` directly; no index re-export was added.
`bundle-rebuild-precondition-for-typescript-regressions` — both bundles were rebuilt before the browser, the premium name changed, the loaded script tags were checked, and the bundle was grepped for the new registry names.
`test-failures-never-out-of-scope` (universal) — full type-check, lint, test and both builds green, no baseline failure passed through.
`out-of-scope-validation` (universal) — GreyedOutTab, upsell and the fixture neutralisation were left for psl-1-5 and recorded, not edited here.

### Diagram evaluation

All six diagrams under `.context/praxis/diagrams/architecture/` were read and given a decision. Direct updates are fence-diff reads only; the Mermaid render is the maker's to run.
- `overall-architecture.md`: minor update, applied. Added the `REGISTRIES` node and `getSectionLists` edge into reconcile, repointed the entry comment and Key Points from `main.tsx` to `initSectionEditors()` in `src/editor/bootstrap.tsx`, changed the orphan node to a registered editor effect rendered by `EditorEffects`, and changed the lazy-field node to the field-component registry. Changelog and `updated` set.
- `reconciliation-flow.md`: minor update, applied. Entry call moved to `initSectionEditors()`, section lists come from `getSectionLists(base)`, the `MATCH_CHILD` node now names the shared all-lists fallback, and the stale `DevApp.tsx` mention was replaced. The descent itself is unchanged.
- `recursive-nesting.md`: no impact. The descent is unchanged, it has no `main.tsx` or list-enrichment reference, and the `FR -->|"type: global-section"| GSF` edge stays true behaviourally (the registered component renders the same orphan branch).
- `field-type-addition-surface.md`: minor update, applied. Step 3 and the Step 1 compound branch now state that extension field types register through `registerFieldComponent` with `compound` on the registration and do not edit the maps or sets.
- `field-type-coverage.md`: minor update, applied. The `global-section` row now reads registered, `N/A (registered)` and `N/A (registered; compound: true)` in the three affected cells, with a registered-types note. Other rows are unchanged.
- `validation-flow.md`: no impact, confirmed. `rg` for `global`, `main.tsx` and `__global` over it returns nothing, and validation is untouched by this diff.

### Coordination Notes

COORDINATION-NOTE (closed: psl-1-4, from psl-1-1): [psl-1-1 → psl-1-4] src/lib/sectionsDataLayer.ts (reconcileFields children branch) — flipped in place at `progress/session-001.md:95`; both branches call `findInstanceSectionConfig` (`sectionsDataLayer.ts:88` and `:321`, defined at `:117`), tests at `sectionsDataLayer.test.ts:4549` keep it true, and nothing else in the note's text is scoped to a different host.

review-addressed, no token: psl-1-1's prose note to fold the two `isSynthetic` detections into a helper is done through `isRegisteredSectionConfig` (`AddComponentButton.tsx`, `InsertionPoint.tsx`); it was never a register token.

COORDINATION-NOTE (closed: psl-1-review, from psl-1-4): [psl-1-4 → psl-1-review] .context/praxis/diagrams/architecture/overall-architecture.md, reconciliation-flow.md, field-type-addition-surface.md — four diagrams were edited directly and the Mermaid render was not run (deferred: the auto-mode classifier denies the mermaid-cli runner to dispatched steps); the maker runs `npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg` for each and reports the exit codes

The psl-1-5 hand-off items (delete the temporary import, move the global-sections modules, delete the upsell, neutralise two fixture tests) are already in psl-1-5's plan and listed under "Temporary flag import" above, so no separate token is emitted for them.

### Next action
- psl-1-5 (Move Pro TypeScript to `pro/src/`), which reads the Registry API above and deletes the temporary `import '@/globalSections/register'` from `src/main.tsx`.
- Requires human review (`requires_human_review: true`, 8hr and data-layer ordering): the orchestrator presents this session and the evaluator's pass before moving on.

---
