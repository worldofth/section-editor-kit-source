# Generator result 1: psl-1-1

## Outcome decision: A

The bug is real and the cause is the missing `syntheticConfig`.

Evidence (premium site, theme `sage`, page 723, global section "PSL diagnostic global", `unique_id` `bdec56db-676c-4b78-9a98-8ef73728d7a3`, bundle `main-Dl0LnUSW.js` before any edit):

- "Add a section" button flow: global section added, saved, reloaded. `_sek_data` readback holds `{"handle":"__global_wrapper__","values":{"reference":{"unique_id":"bdec56db-..."}}}` before and after reload (`handoffs/readback-flow1-after.json`, `readback-flow1-after-reload.json`). After reload the expanded card shows "Global Section Reference: PSL diagnostic global" (`screenshots/flow1-after-reload-expanded.png`).
- Insertion-point flow (hover target "Insert section at position 2", Global Sections tab, select): the editor React tree unmounted and the page went blank below the title (`screenshots/flow2-insertion-point.png`). `agent-browser errors` printed, verbatim: `Section config not found for handle: __global_wrapper__` (`handoffs/flow2-page-errors.txt`). Nothing was saved: readback `['hero','hero','__global_wrapper__']` unchanged (`readback-flow2-after.json`).
- Only after observing that, I read the code. `InsertionPoint.handleSelect` called `addSection(path, config.handle, afterIndex, initialValues)` with no fifth argument. `AddComponentButton.handleSelect` computes `isSynthetic = !availableSections.some(...)` and passes `config` as `syntheticConfig`. `addSectionRecipe` falls back to `findSectionConfigByPath` when `syntheticConfig` is absent and throws `Section config not found for handle: ${sectionHandle}`. That is the observed message.
- Red/green: new `InsertionPoint.test.tsx` case failed against unfixed code with the same `Section config not found` throw from `addSectionRecipe` (1 failed, 9 passed), and passed after the fix (10 passed).
- After the fix and `npm run build:premium` (`main-Dl0LnUSW.js` to `main-ChLxVBq2.js`, confirmed loaded by the page's script tag), the insertion-point flow inserts the global at the right index, no page errors, saved, `_sek_data` readback shows `__global_wrapper__` with `unique_id` intact at index 1 (`readback-flow2-after-fix.json`), and a reload returns byte-identical meta (`readback-flow2-after-fix-reload.json`, `cmp` same) with two Global Section cards.

Why not B: the flow did not insert; it threw and unmounted the editor, so no other path supplies the config.
Why not C: the failure carries exactly the `Section config not found` signature and disappears when `syntheticConfig` is passed; the order computation, tab gate and `GlobalSectionsTab` payload are all fine (the Add button flow uses the same payload and works).

### Section-picker finding

Route: live seeded probe, then Vitest for the gate. Seeded two untracked files in the active `sage` theme: `resources/views/blocks/psl-picker-probe.yaml` (a section with a `section-picker` field) and `config/post-types/page.yaml` (untracked override of the page type so the probe section is allowed without editing any tracked file). Both deleted afterwards; `git status --porcelain -- site/web/app/themes` is empty.

Observed: the Global Sections tab renders inside the picker's modal; selecting "PSL diagnostic global" turns the button into "Done (1 selected)"; pressing Done adds a card reading `Unknown: __global_wrapper__` to the picker (`screenshots/flow3-picker-global-tab.png`, `flow3-picker-after-done.png`). So the picker's value gains the synthetic handle `__global_wrapper__`, which no section list contains. That is a wrong write.

Limitation: the Save Draft that followed hung on its spinner under the seeded page type (the old `page_tabs` data became an inactive field), so there is no persisted readback for flow 3: `readback-flow3-after.json` is the unchanged pre-probe state. The wrong value is evidenced by the editor state (Done count, Unknown card), not by a saved readback.

Action: one condition in `ComponentSelectorModal.tsx`: a `showGlobalSectionsTab` constant (`__FEATURE_FIELD_GLOBAL_SECTION__ && !isGlobalSectionEditContext && mode !== 'multi-select'`) now gates both the trigger and the content. New test in `ComponentSelectorModal.test.tsx` was red before and green after. Live recheck on the rebuilt bundle (`main-BvL8ZPu0.js`): the picker modal shows only "Sections" and "Clipboard" tabs (`screenshots/flow3-picker-after-fix.png`).

### children-field reachability

Not reachable from the UI on the premium fixtures, so no fix and no reload stub to observe. Enumerated every `type: children` field in `sage` (`content-22` meta_tags, `tabs_container` tabs, `kitchen-sink` and `kitchen-sink-arc-b` ksChildren, `showcase` featureList, `cta` button) with a YAML walk: every one lists exactly one inline section type. `AddComponentButton`/`InsertionPoint` auto-add when `availableSections.length === 1`, so the modal (and its Global Sections tab) never mounts. Live: added `tabs_container`, clicked "Add Tab", a Tab card appeared with no dialog (`screenshots/flow4-children-add-tab-no-modal.png`, not saved). The `reconcileFields` `children` branch lacks the all-lists fallback that `reconcileSections` has, but it is only reachable if a children field ever allows two or more section types. Routed to psl-1-4 (its section-list registry feeds the same lookup); nothing changed here.

## Browser baseline (A1 before-state)

- Theme found: `starterkit` (no `global.yaml`, so global sections off). Switched to `sage` with `wp theme activate sage`, restored with `wp theme activate starterkit`; `make isAccessible SITE=premium` returned 200 afterwards.
- Global section used: "PSL diagnostic global" (one Hero Section inside; created via `admin.php?page=sek-global-sections-edit&action=create` because none existed). `unique_id` `bdec56db-676c-4b78-9a98-8ef73728d7a3`. Left in place as dev data.
- Page: id 723 "PSL-1-1 diagnostic" (draft, created for this task with `wp post create`, two Hero sections added through the UI). Left in place.
- Premium bundle: `main-Dl0LnUSW.js` at preflight (rebuild before any edit produced the same hash, so the build is deterministic and was current); `main-ChLxVBq2.js` after the InsertionPoint fix; `main-BvL8ZPu0.js` after the modal-gate fix (final).
- Flow 1 (Add section button, before-state, `main-Dl0LnUSW.js`): PASS. Saved, `__global_wrapper__` with `values.reference.unique_id` in meta, reload keeps it and the card resolves the referenced section name. Readbacks: `readback-flow1-after.json`, `readback-flow1-after-reload.json`. Screenshots: `flow1-add-button-global.png`, `flow1-after-reload.png`, `flow1-after-reload-expanded.png`.
- Flow 2 (insertion point, before-state): FAIL as described under Outcome A. After fix: PASS with readbacks above; also re-run on the final bundle at position 1 (`readback-final-flow2-final-bundle.json`: `__global_wrapper__` first, `unique_id` intact). Flow 1 re-run after the fix also passes (`readback-flow1-after-fix.json`).
- Flow 3 (section picker): see Section-picker finding.
- Observation, not touched: after reload and re-save, section `order` keys are present on some sections and absent on others in `_sek_data`; array position is what carries order, and this was already present in the before-state readback.
- All paths are under `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-1/handoffs/`.

## Files changed

- `/data/projects/wp-component-editor/src/components/InsertionPoint.tsx`: `handleSelect` detects a config absent from `availableSections` and passes it as `addSection`'s fifth argument (mirrors `AddComponentButton`; no shared helper).
- `/data/projects/wp-component-editor/src/components/InsertionPoint.test.tsx`: wrapping mock of `ComponentSelectorModal` that adds a control mimicking the Global Sections tab. Two cases: a config absent from `availableSections` (`GLOBAL_SECTION_WRAPPER_CONFIG`) is inserted between two heroes (`hero,__global_wrapper__,hero`), red before the fix with the `Section config not found` throw; a config listed in `availableSections` still inserts (`hero,button,hero`).
- `/data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx`: `showGlobalSectionsTab` constant adds `mode !== 'multi-select'` to the existing gate (trigger and content).
- `/data/projects/wp-component-editor/src/components/ComponentSelectorModal.test.tsx`: one case asserting no "Global Sections" tab in multi-select mode with premium and globals enabled (red before, green after).

Gates: `npm run test` full suite 142 files / 2457 tests passed (targeted run of the four touched/related files, 90 tests, passed), `npm run type-check` clean, `npm run lint` clean, `npm run build:premium` ok. Nothing staged or committed. `git status --porcelain -- site/web/app/themes` empty.

## Deviations

- D1: Outcome A selected: `InsertionPoint.handleSelect` omitted the `syntheticConfig` fifth argument that `AddComponentButton` passes, so inserting a global section between sections threw `Section config not found for handle: __global_wrapper__`.
  - pre_approved: true (static-context §5: "`deviations[0]` ... D1, the outcome decision, is always present")
  - budget_counted: false

In-scope fixes: the multi-select tab gate in `ComponentSelectorModal.tsx` (sanctioned by static-context §4: "hiding the Global Sections tab when `mode === 'multi-select'` is in scope").

## Coordination notes

- psl-1-4 (registry-aware `onSelect` helper): `InsertionPoint` and `AddComponentButton` now carry the same `isSynthetic` detection; fold both into the helper. `SectionPickerField` no longer receives global sections, so its `onSelect={() => {}}` needs no helper.
- psl-1-4: the `children` branch of `reconcileFields` has no all-lists fallback; currently unreachable (every `sage` children field has one section type). Revisit if a children field allows two or more types.
- psl-1-6: cite the "Browser baseline" section for A1's before-state.
- Page 723 and the global section remain on the premium dev DB as dev data.

## Lessons applied

- `three-outcome-diagnostic-framework`: ran the flows and captured the error before reading `addSectionRecipe`/`findSectionConfigByPath`; recorded the outcome as the heading and as D1 with the pre-approved flags, with one-sentence rejections of B and C.
- `regression-not-reproducible-is-a-valid-outcome`: held the no-op option open; flow 2 reproduced on the pre-fix bundle, so B was rejected on evidence, and I verified the reproduction after the fix rather than assuming it.
- `data-layer-context-flow`: every browser flow ended in a `wp post meta get 723 _sek_data` readback, and flow 2 was re-read after reload (byte-identical). Flow 3's readback gap is stated as a limitation.
- `bundle-rebuild-precondition-for-typescript-regressions`: rebuilt the premium bundle after each `.tsx` edit and confirmed freshness by the page's loaded script name (`ChLxVBq2`, then `BvL8ZPu0`) plus a `syntheticConfig` grep of the chunk.
- `live-user-reproductions-belong-to-agent-browser-not-playwright`: all live verification used agent-browser against the premium site; no Playwright spec was added.
