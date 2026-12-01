## Session 1 - 2026-11-24T16:53:59Z DEVIATION SESSION

### Task: psl-1-1 - Baseline the global-sections flow in the browser and diagnose the suspected InsertionPoint syntheticConfig bug
**Status**: passed
**Complexity**: 2hr -> actual: as estimated

### What was done

The generator ran the three-outcome diagnostic against the premium dev site (theme `sage`, page 723, global section "PSL diagnostic global", `unique_id` `bdec56db-676c-4b78-9a98-8ef73728d7a3`) before reading any code, and recorded the verdict in its handoff under the heading `## Outcome decision: A` ("The bug is real and the cause is the missing `syntheticConfig`."). The evaluator passed it on iteration 1.

The fix is in `src/components/InsertionPoint.tsx`: `handleSelect` now computes `isSynthetic = !availableSections.some(s => s.handle === config.handle)` and passes `isSynthetic ? config : undefined` as the fifth `addSection` argument, mirroring `AddComponentButton`. A second in-scope change in `src/components/ComponentSelectorModal.tsx` adds a `showGlobalSectionsTab` constant that includes `mode !== 'multi-select'`, gating both the Global Sections tab trigger and content. Tests: `src/components/InsertionPoint.test.tsx` gained two cases (a config absent from `availableSections` inserts as `hero,__global_wrapper__,hero`, red before the fix; a listed config still inserts), and `src/components/ComponentSelectorModal.test.tsx` gained one multi-select case (red before, green after).

### Deviations from Plan

**Expected approach:**
The task prompt framed a three-outcome diagnostic (A fix the missing `syntheticConfig`, B not reproducible, C needs registries) and always records the chosen outcome as D1.

**Reality required:**
Outcome A. Inserting a global section through the insertion point threw `Section config not found for handle: __global_wrapper__` and unmounted the editor; nothing was saved. The "Add a section" button flow worked on the same payload.

**Why the deviation:**
- `InsertionPoint.handleSelect` called `addSection(path, config.handle, afterIndex, initialValues)` with no fifth argument, so `addSectionRecipe` fell back to `findSectionConfigByPath` and threw. Evidence is the verbatim page error in `handoffs/flow2-page-errors.txt`.
- This is the sanctioned D1 record (pre_approved: true, budget_counted: false), not a runtime surprise to the budget.

**What assumption was wrong:**
None. The suspected bug was confirmed as hypothesised.

**What this teaches us:**
- Observe first, then read code: the observed message matched the code path exactly.
- B was rejected on evidence (the flow threw rather than inserting), C was rejected because the failure disappears when `syntheticConfig` is passed.

**Impact on remaining tasks:**
- psl-1-4's registry-aware `onSelect` helper should fold the duplicated `isSynthetic` detection in `InsertionPoint` and `AddComponentButton`.
- psl-1-6 cites the Browser baseline below when it flips A1.

### Outcome decision: A (quoted)

The generator's heading reads `## Outcome decision: A`. The evaluator confirmed `rg -n '^## Outcome decision: [ABC]$'` returns exactly one line, `3:## Outcome decision: A`.

### Browser baseline (A1 before-state)

All paths are under `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-1/handoffs/`. The generator's `## Browser baseline (A1 before-state)` section records: theme `starterkit` found (no `global.yaml`), switched to `sage` and restored afterwards; premium bundle `main-Dl0LnUSW.js` at preflight, `main-ChLxVBq2.js` after the InsertionPoint fix, `main-BvL8ZPu0.js` final.

Flow 1 (Add a section button, before-state): PASS. `__global_wrapper__` with `values.reference.unique_id` persisted and survived reload; the card resolves the referenced section name. Readbacks `readback-flow1-after.json`, `readback-flow1-after-reload.json`; screenshots `screenshots/flow1-add-button-global.png`, `flow1-after-reload.png`, `flow1-after-reload-expanded.png`.

Flow 2 (insertion point, before-state): FAIL with the throw above; screenshot `screenshots/flow2-insertion-point.png`, readback `readback-flow2-after.json` unchanged. After the fix: PASS, `__global_wrapper__` at the right index with `unique_id` intact (`readback-flow2-after-fix.json`), byte-identical after reload (`readback-flow2-after-fix-reload.json`), and re-run on the final bundle (`readback-final-flow2-final-bundle.json`). The evaluator independently re-ran flows 1 and 2 on page 725 (`eval-readback-flow1.json`, `eval-readback-flow1-reload.json`, `eval-readback-flow2.json`, `eval-readback-flow2-reload.json`; screenshots `screenshots/eval-flow1-after-save.png`, `eval-flow2-after-save.png`, `eval-flow2-after-reload.png`), with no page errors.

Flow 3 (section picker): see the next section. Pages 723 and 725, and the global section, remain on the premium dev DB as dev data.

### Section-picker finding

A live seeded probe (a temporary `section-picker` section plus a page-type override, both deleted afterwards) showed the Global Sections tab rendering inside the picker modal. Selecting the global and pressing Done added a card reading `Unknown: __global_wrapper__`, so the picker's value gained a synthetic handle that no section list contains: a wrong write (`screenshots/flow3-picker-global-tab.png`, `flow3-picker-after-done.png`). Limitation: Save Draft hung under the seeded page type, so there is no persisted readback (`readback-flow3-after.json` is the unchanged pre-probe state). The fix is the single multi-select condition in `ComponentSelectorModal.tsx`; the live recheck on `main-BvL8ZPu0.js` shows only "Sections" and "Clipboard" tabs (`screenshots/flow3-picker-after-fix.png`). The evaluator verified flow 3 through the Vitest route and a chunk grep, not a live re-seed.

### children-field reachability

Not reachable from the UI on the premium fixtures. Every `type: children` field in `sage` (`content-22` meta_tags, `tabs_container` tabs, `kitchen-sink` and `kitchen-sink-arc-b` ksChildren, `showcase` featureList, `cta` button) lists exactly one inline section type, so `AddComponentButton` and `InsertionPoint` auto-add when `availableSections.length === 1` and the modal never mounts (`screenshots/flow4-children-add-tab-no-modal.png`). No fix and no reload stub was observed. The `reconcileFields` `children` branch lacks the all-lists fallback that `reconcileSections` has, but it only matters if a children field ever allows two or more section types. Deferred to psl-1-4 (see Coordination Notes).

### Validations
- Type-check: PASS
- Lint: PASS
- Tests: PASS (142 files, 2457 tests)
- Build: PASS (`npm run build:premium`, emits `main-BvL8ZPu0.js`)
- Browser: PASS (evaluator flows 1 and 2 passed; flow 3 via Vitest route)

### Disposition Shifts

**Reinforced patterns:**
- Diagnose from observed behaviour before reading code; the observed error string located the cause in one step.

**Challenged patterns:**
- None.

**New patterns emerged:**
- Two call sites (`InsertionPoint`, `AddComponentButton`) carried the same synthetic-config detection independently, which is precisely what psl-1-4's helper should absorb.

### Issues encountered and fixed
- Evaluator advisory (Low, non-blocking): the negative `InsertionPoint` test ("does not pass a synthetic config for a config listed in availableSections") only asserts final handle order and would also pass without the fix; it guards the listed path but does not discriminate the `isSynthetic` condition. Left as is; psl-1-4's shared helper can carry a discriminating test.
- Observation, not touched: section `order` keys are present on some sections and absent on others after reload and re-save; array position carries order, and it was already present in the before-state readback.

### Assumption Validation Log audit

`rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` returned `88:### Assumption Validation Log` (rows A1 to A8, all Pending). No row flips in this task. A1 ("Option A keeps one React/context instance; Pro's suites catch split regressions") is exercised by this task only as its before-state: the Browser baseline above is the pre-split reference. A1's validating evidence lands in psl-1-5 and psl-1-6, and psl-1-6 flips the row and cites this session's Browser baseline (lesson `flip-avl-row-at-validating-phase-not-closure`, split-evidence facet). A2 to A8 were reviewed and have no evidence from this task; `spec.md` is unchanged.

### Lessons Applied
`three-outcome-diagnostic-framework` — flows run and the error captured before reading `addSectionRecipe`; outcome recorded as the heading and as D1 with one-sentence rejections of B and C.
`regression-not-reproducible-is-a-valid-outcome` — did not fire as an outcome: flow 2 reproduced on the pre-fix bundle, so Outcome B was rejected on evidence. The no-op option was held open until then.
`data-layer-context-flow` — every browser flow ended in a `wp post meta get _sek_data` readback, with flow 2 re-read after reload (byte-identical); flow 3's missing readback is stated as a limitation.
`bundle-rebuild-precondition-for-typescript-regressions` — `build:premium` after each `.tsx` edit, freshness confirmed by the loaded script name and a chunk grep.
`live-user-reproductions-belong-to-agent-browser-not-playwright` — all live verification used agent-browser; no Playwright spec added.
`test-failures-never-out-of-scope` (universal) — full suite, type-check, lint and build all green, no baseline failure passed through.
`out-of-scope-validation` (universal) — the children-field gap was recorded and routed rather than fixed here.

### Coordination Notes

COORDINATION-NOTE (closed: psl-1-4, from psl-1-1): [psl-1-1 → psl-1-4] src/lib/sectionsDataLayer.ts (reconcileFields children branch) — the `children` branch of `reconcileFields` has no all-lists fallback that `reconcileSections` has; currently unreachable because every `sage` children field lists one section type (deferred: no UI path reaches it on the premium fixtures, and psl-1-4's section-list registry feeds the same lookup) — resolved: both branches now call one private helper findInstanceSectionConfig at sectionsDataLayer.ts:88 and :321 with the helper defined at :117, covered by the describe block at sectionsDataLayer.test.ts:4549

Also for psl-1-4, in prose only (the helper fold-in is part of that task's own scope, not a deferred drift): `InsertionPoint` and `AddComponentButton` now both detect `isSynthetic`; fold both into the registry-aware `onSelect` helper.

### Next action
- psl-1-2 (depends only on psl-1-1). Commit the source fix, tests and handoffs together.

---
