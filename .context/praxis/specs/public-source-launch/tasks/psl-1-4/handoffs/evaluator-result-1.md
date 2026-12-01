# Evaluator Result: psl-1-4

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed   # build:free and build:premium both exit 0
  browser: passed
  overall: passed

verdict: pass
iteration: 1
```

## Mechanical checks (Phase 1)

| Check | Command | Exit |
|---|---|---|
| type-check | `npm run type-check` | 0 |
| lint | `npm run lint` | 0 |
| test | `npm run test -- --run` | 0 (148 files, 2514 tests passed) |
| build:free | `npm run build:free` | 0 (`main-qTD1cW6w.js`) |
| build:premium | `npm run build:premium` | 0 (`main-CYOAAHrM.js`) |

php-test and release gates: not-applicable. The rebuild reproduced the generator's hashes, so the bundles the browser loaded were fresh (premium page loaded `main-CYOAAHrM.js`, free page `main-qTD1cW6w.js`).

## Completeness sweeps (Phase 2)

All ended with `SWEEP_DONE`:
- `enrichedSectionLists|__globalWrapper|GLOBAL_SECTION_WRAPPER_CONFIG` over main.tsx, App.tsx, src/editor: exit=1 (no hit; the temporary import names the module path only).
- `global-section|GlobalSectionField` in FieldRenderer.tsx: exit=1.
- Modal tokens (`GlobalSectionsTab|GreyedOutTab|upsellStrings|globalSectionsTabLabel|isPremiumActive|globalSections`): exit=1.
- `useGlobalSectionOrphanReconciliation` in App.tsx: exit=1.
- `availableSections\.some` in src/components: exit=1.
- Free dist global-sections sweep: exit=1. Positive control on the Pro dist hit: GlobalSectionField (1), GlobalSectionsTab (3), main (7), exit=0.
- Registration before reconcile: the `src/main.tsx` comment states the ordering rule, and the import order is css, register, bootstrap. The 46 tests across `src/editor`, `src/globalSections` and `sectionSelectCallers` pass. They include bootstrap.test.tsx: registered list keeps the wrapper instance; nothing registered gives a preserved stub; the stub round trip through HiddenInput is byte-identical; re-registration restores the instance.
- No new descent: the data-layer diff extracts one private `findInstanceSectionConfig`, used by `reconcileSections` and the `children` branch. There is no second walker or path list. The `migrations/` and `ConfigContext.tsx` diffs are comment-only (one line each).
- Toast reaches the store: `<EditorEffects />` renders after `<Toaster />` in App.tsx (comment at the slot). `editorEffects.test.tsx` and `orphanEffect.test.tsx` contain no `vi.mock`, so they use the real Toaster.
- Scaffolding: the temporary `import '@/globalSections/register'` is in main.tsx exactly as the handoff states and is named for psl-1-5 deletion.

## Browser flows (Phase 3)

Premium theme was `starterkit`. I switched it to `sage` and restored `starterkit` afterwards. `make isAccessible SITE=premium` returned 200, and `git status` for `site/web/app/themes` is clean. Evaluator readbacks are `handoffs/eval-readback-*.json`. Screenshots are in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-4/handoffs/screenshots/eval-*.png`.

1. **Add global via "Add a section" (page 730): passed.** The tab strip reads Sections, Global Sections, Clipboard (`eval-flow1-global-tab.png`). The `__global_wrapper__` entry keeps `values.reference.unique_id` `bdec56db-676c-4b78-9a98-8ef73728d7a3`.
2. **Insert between sections (page 730): passed.** With content [global, hero], "Insert section at position 2" followed by the Global tab (`eval-flow2-insert-global-tab.png`) gave the saved readback `[(__global_wrapper__,0,bdec56db…), (__global_wrapper__,1,bdec56db…), (hero,1,"Eval hero")]` (`eval-readback-flow12.json`, `eval-flow12-saved.png`). The new section is at index 1 and its `order` 1 is `afterSection.order+1`, which is unchanged logic (see Advisory A1). The reload readback is `cmp`-identical, and the cards re-resolve.
3. **Tab visibility: passed.** The Global tab is present in the page modal. It is absent on `admin.php?page=sek-config-edit&type=section&action=create` (modal opened from "Add a field": Sections and Clipboard only, `eval-flow3-config-editor-modal.png`) and on `sek-global-sections-edit&action=create` (Sections and Clipboard only, `eval-flow3-global-edit-modal.png`).
4. **Orphan reconciliation (page 731): passed, with no toast (see A2).** I created the global "PSL-1-4 eval orphan" (`1fbb69e9-25cb-498e-a5b2-0493366c7d94`), added it to page 731 and saved. `eval-readback-flow4-before-delete.json` holds `{"handle":"__global_wrapper__","values":{"reference":{"unique_id":"1fbb69e9-…"}},"order":0}`. I deleted it in the Global Sections list ("Delete anyway"; the list then shows only PSL diagnostic global, `eval-flow4-list-after-delete.png`) and reloaded the editor. The hidden `sek_data` input then held `reference:{unique_id:"1fbb69e9-…",orphaned:true}`, and the meta was unchanged before save (`cmp` clean). After the save, the readback has `reference.unique_id` intact plus `orphaned:true` (`eval-readback-flow4-after-save.json`). The reload readback is `cmp`-identical. `unique_id` was never lost. Screenshot: `eval-flow4-orphan-after-reload.png`.
5. **Free smoke (page 416): passed.** The editor loaded `main-qTD1cW6w.js` and the modal shows Sections and Clipboard only (`eval-flow5-free-modal.png`). I added a Hero with headline "Eval free headline", saved, read back `_sek_data` and reloaded. The readback is `cmp`-identical and the value is shown (`eval-flow5-free-after-reload.png`). The only console error is Chrome's `beforeunload` policy notice on navigation, which is not an application error.

Dev data created: premium pages 730 and 731, global section "PSL-1-4 eval orphan" (deleted as part of flow 4), free page 416.

## Qualitative review (Phase 4)

- Registries follow the `failures.ts` module-store shape. Every export has a consumer, direct imports are used and there is no barrel.
- `bootstrap.tsx` versus `HEAD:src/main.tsx` under `git diff --no-index -w` shows only the declared hunks: css import removed, `@/App` import, `getSectionLists`, `export` on `initSectionEditors`, and the trailing call removed.
- `isVisible({cms, mode})` is passed to the tab and the modal holds no global-sections knowledge (sweep 3 is clean). The effect slot renders components, so the rules of hooks hold.
- Scope: nothing moved to `pro/`, no Vite, package.json or PHP change, and `GreyedOutTab.tsx` and `upsell.ts` still exist.

## Findings

No High, Medium or blocking findings.

- A1 (advisory, pre-existing): `order` values can duplicate after insertion (hero kept 1 beside the new global at 1), and a section's `order` key is dropped on the first save after a reload (flow 4 `order:0` became absent). Neither is touched by this diff: the `order` lines in `sectionsDataLayer.ts` are unchanged. This matches psl-1-1's recorded "mixed presence of order keys". It is out of scope for a refactor.
- A2 (advisory, D2 accepted): the prompt's "orphan toast" does not exist. `rg toast` finds nothing in the hook or the field, and `HEAD:src/hooks/useGlobalSectionOrphanReconciliation.ts` has no toast either. Behaviour is unchanged, and toast ordering is proven by the real-Toaster effect test. The orphan notice and `orphaned:true` readback pass instead.
- D1 (stub on free) is proven by the HiddenInput round-trip test.
