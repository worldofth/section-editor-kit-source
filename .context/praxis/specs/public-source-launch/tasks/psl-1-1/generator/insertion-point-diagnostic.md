# Static context: the InsertionPoint global-section diagnostic (psl-1-1)

This file shapes the verification-first path for psl-1-1. It follows `.context/praxis/templates/generator/three-outcome-categorisation-context.md` and lesson `three-outcome-diagnostic-framework`. The browser observation decides the outcome; reading source to predict it does not.

## 1. The question

Pro's Global Sections tab hands the editor a synthetic section config (`GLOBAL_SECTION_WRAPPER_CONFIG`, handle `__global_wrapper__`, in `src/lib/globalSectionConfig.ts`) through the component selector modal's `onSelect`. Two components open that modal to add a section:

- `src/components/AddComponentButton.tsx` (the "Add section" button under a sections list). Its `handleSelect` detects a config that is not in `availableSections` and passes it to `addSection` as the fifth argument, `syntheticConfig`.
- `src/components/InsertionPoint.tsx` (the hover target between two section cards). Its `handleSelect` calls `addSection(path, config.handle, afterIndex, initialValues)` with no fifth argument.

`addSectionRecipe` in `src/lib/sectionsDataLayer.ts` uses `syntheticConfig` when given and otherwise looks the handle up with `findSectionConfigByPath`, throwing `Section config not found for handle: <handle>` when the lookup fails.

The empirical question: **on the premium Docker site, does inserting a global section between two sections with the in-between insertion point fail, while adding one with the "Add section" button works?**

Two neighbouring questions are recorded under the same outcome heading, each with its own evidence:

- **Section picker.** `src/components/fields/SectionPickerField.tsx` opens the same modal in `mode="multi-select"` with `onSelect={() => {}}`. The Global Sections tab's gate is the compile-time flag plus `!isGlobalSectionEditContext` (`postId === 0`), so the tab also renders inside the picker. What does selecting a global section there do to the picker's stored value?
- **`children` reload.** `reconcileFields` resolves a `children` field's items with `resolvedSections.find(...)` only, with no all-lists fallback (the `sections` path has one, in `reconcileSections`). Can a global section inside a `children` field be reached from the UI on the premium fixtures, and if so, does it reload as a lost-value stub?

## 2. The three outcomes

**Outcome A: the bug is real, and the cause is the missing `syntheticConfig`.**
- Signature: the "Add section" flow saves and reloads a `__global_wrapper__` section with `values.reference.unique_id` intact; the insertion-point flow adds nothing and the console shows `Section config not found for handle: __global_wrapper__` (or the error surfaces through the editor's error boundary or a toast).
- Interpretation: `InsertionPoint` is the one caller that does not pass the synthetic config.
- Action: mirror `AddComponentButton`'s detection (`!availableSections.some((s) => s.handle === config.handle)`) in `InsertionPoint.handleSelect` and pass the config as the fifth argument. Add an `InsertionPoint.test.tsx` case that selects a config absent from `availableSections` and asserts `addSection` receives it as `syntheticConfig` (and a case asserting a listed config does not). psl-1-4 later routes all three callers through one helper; do not build that helper here.

**Outcome B: not reproducible.**
- Signature: the insertion-point flow inserts the global section, the save holds it and the reload keeps `values.reference.unique_id`.
- Interpretation: some path already supplies the config (for example, the lookup reaches the enriched section lists).
- Action: no production change. This is a legitimate no-op (lesson `regression-not-reproducible-is-a-valid-outcome`): cite verbatim lines at HEAD for both `handleSelect`s and for the lookup path that made it work, name the passing tests, and give at least one follow-up hypothesis. Still add the `InsertionPoint.test.tsx` regression case if it pins the observed working behaviour.

**Outcome C: real, with a different root cause.**
- Signature: the insertion-point flow fails, but not with the `Section config not found` signature, or it still fails after passing the synthetic config in a scratch check.
- Interpretation: the defect lies elsewhere (the order computation for `afterIndex`, the modal's tab gate, `GlobalSectionsTab`'s `onSelect` payload, a reconcile path).
- Action: fix it in scope when the fix is one self-contained change in the components or data layer. If the fix needs the registries psl-1-4 builds (a single place to know which configs are registered), stop, record the diagnosis, and set `decision: needed` in the handoff so the orchestrator routes it to psl-1-4.

Documentation for every outcome: the deviation format applies (D1, the outcome decision, is always present). Test latitude: on A and C the new `InsertionPoint.test.tsx` case is written first and seen red against the unfixed code, then green after the fix; record both runs.

The outcomes are exclusive. If several symptoms appear, categorise by the insertion-point flow's root cause; the section-picker and `children` findings never change the outcome letter.

## 3. Verification discipline

1. Record the **before** state first, with no source edit: the working "Add section" flow, save, `_sek_data` readback, reload, readback again.
2. Then run the insertion-point flow with the browser console captured (`agent-browser console` or the page error list) and a `_sek_data` readback after any save.
3. Only after observing step 2, read `addSectionRecipe` and `findSectionConfigByPath` to explain what you saw. Reading them first invites "this looks like it throws, so it throws": the point is to see it.
4. Categorise, then act on the outcome's action path.
5. After any fix, rebuild (`npm run build:premium`, lesson `bundle-rebuild-precondition-for-typescript-regressions`) and re-run all flows with readback.

## 4. Section-picker probe and `children` reachability

**Section picker.** No live theme config or e2e fixture declares a `section-picker` field (checked at task creation: `rg -l 'section-picker' site/web/app/themes tests/e2e/fixtures` finds none). By maker decision you may seed one throwaway section config:

- Add one section YAML (and, if the active theme's section discovery needs it, its template) with a `section-picker` field to the **active** premium theme, as a new untracked file under that theme's section-config directory (`resources/views/blocks/` for `sage` and `starterkit`, `blocks/` for `starterkit-classic`; confirm against the theme's `.sek.yml`), and add its handle to a page type's sections list only if that is the only way to reach it (prefer a list that already allows "any" section; record what you touched).
- Run: open the picker's modal, open the Global Sections tab, select a global section, press Done, save, read `_sek_data` back.
- Remove every seeded file and revert any edited YAML byte-for-byte, then prove `git status --porcelain -- site/web/app/themes` is empty. Never seed into a committed shipped fixture (evaluator template § "Do Not Use Committed Shipped Fixtures as Round-Trip Test Beds").
- If seeding is blocked or the section does not appear in the picker, fall back to a Vitest render of `SectionPickerField` inside `TestCmsProvider` (flag defined true in tests) that selects a global section and asserts what `onChange` receives. Say which route you used.

Expected from the code (to be confirmed, not assumed): `ComponentSelectorModal.handleSelect` in multi-select mode toggles `config.handle`, so the picker's selection would gain `'__global_wrapper__'`. If selecting does something wrong, hiding the Global Sections tab when `mode === 'multi-select'` is in scope (one condition in `ComponentSelectorModal.tsx`, with a test). If it does nothing harmful, record that and change nothing.

**`children` reload.** Look for a premium page-type or section config that puts a `children` field where the Global Sections tab can add into it (`rg -n 'type: children' <active theme config dirs>`). If one exists and the flow is reachable, run it with readback and reload. A fix is in scope only if the flow is reachable from the UI. If it is not reachable, record the evidence and do not fix: the documentation step routes it to psl-1-4, whose section-list registry feeds the same lookup.

## 5. Decision discipline: dual recording

Record the outcome in two places (lesson `three-outcome-diagnostic-framework`):

1. A heading in the generator-result handoff, literally:

   ```
   ## Outcome decision: A
   ```

   (or `B` / `C`). Under it: the verbatim evidence (console lines, readback JSON excerpts, screenshot paths), a one-sentence rationale rejecting each of the other two outcomes, then two sub-headings, `### Section-picker finding` and `### children-field reachability`, each with its evidence and what you did.

2. `deviations[0]` in the handoff's Deviations section, written as `D1:` with the flags:

   ```yaml
   - id: 1
     description: "Outcome <X> selected: <one-sentence reason>"
     pre_approved: true
     budget_counted: false
   ```

The evaluator greps the heading literal; do not rename it.
