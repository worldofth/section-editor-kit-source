# Task Creation Result — skt-2-2

## Task overview

- **ID / title**: skt-2-2 — Read the Maps key and map-id from runtime CmsData instead of the build-time constant
- **Phase**: 2 (Runtime Google Maps key)
- **What it accomplishes**: the React half of the runtime-Maps-key work. Replaces the three build-time `import.meta.env.VITE_GOOGLE_MAPS_*` reads (`GoogleMapsProvider.tsx:5`, `MapField.tsx:37`, `LocationField.tsx:68`) with reads from the runtime `CmsData` that skt-2-1 emits into `data-cms`. After this task no Maps key is compiled into the bundle; the editor reads the admin-set key and degrades to a placeholder when unset. Completes spec assumption A7.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: adapts `templates/generator/react-component.md` — genuine `.tsx` work (interface extension, provider populate, three consumer rewires, test adaptation). The advisory template in the index (`generator/react-component.md`) matched.
- **Evaluator**: adapts `templates/evaluator/prompt.md` (the full-suite TS evaluator) — type-check/test/build + browser, with a mandatory bundle-rebuild sub-phase inserted before the browser check.
- **Documentation**: `templates/documentation/standard.md` — a constrained refactor with clear constraints, not an open-ended design task (contrast skt-2-1, which used `deviation.md`).

## Validations rationale

`[type-check, test, build, browser]` (unchanged from the index). `type-check` and `test` because the interface change + `useCms()` reads must type-clean and the existing `MapField`/`LocationField` unit suites (now `CmsContext`-dependent) must pass. `build` because the bundle is the browser's execution surface. `browser` because the two acceptance behaviours — runtime key picked up, and placeholder when unset — are only observable live. All commands confirmed present in `config/commands.json`. No `php-test` (this task touches no PHP).

## Prompt design choices

- **Predecessor Output section** is central: skt-2-1 is an intra-phase dependency that had not executed at authoring time, so the generator prompt instructs a runtime read of skt-2-1's `generator-result` handoff for the exact emitted key names (`handoff-runtime-read`, weight 5), with the task-creation-time expectation (`googleMapsKey`/`googleMapsMapId` as always-present strings) stated as the default and "the handoff wins if it differs."
- **Pinned wiring** (CmsData + CmsContextValue extension → WordPressProvider memo → `useCms()` reads in the three consumers) prevents iter-1 churn over placement (prop-drilling vs context). `useCms()` is chosen because the consumers render deep in the field tree under the existing `CmsContext.Provider`; prop-drilling would be noisier. The `featureFlagsUrl` thread was the reference for the PHP→React contract shape.
- **Two lessons embedded, not restated**: `bundle-rebuild-precondition` appears as a generator caution and as an authoritative evaluator gate (rebuild + `main-*.js` hash-transition before any browser evidence); `mock-referential-stability` appears in the generator's test-update guidance and the evaluator's hang-signature detection.
- **`refactors-replace` completeness check**: both generator and evaluator run `rg -n 'VITE_GOOGLE_MAPS' src/` expecting zero matches, so the old build-time path cannot survive alongside the new one.
- No static context files: the runtime-read list plus verified-current source carry the signal; the predecessor contract is deliberately a runtime read (it does not exist yet), not a frozen static file.

## Phase-review revisions applied (REQUEST_CHANGES)

The Phase 2 authored-prompt review surfaced one Medium and two Low accuracy issues, all in skt-2-2, now fixed:
- **Medium**: the generator §3 claimed `GoogleMapsProvider` is "only ever rendered inside `MapField`/`LocationField`." Verified false — `AddressField.tsx:311` also renders it, so once the provider calls `useCms()` AddressField is a third live consumer. The safety conclusion held (AddressField mounts under `CmsContext.Provider`; its test mocks the provider; it has no map-id const so the completeness grep is unaffected), but the justification was wrong. The prompt now names AddressField as the third caller and states explicitly that this task does not edit it.
- **Low**: the evaluator's type-check note said a missing field surfaces on `TestCmsProvider`'s default `CmsData`; corrected to `DEFAULT_CMS_VALUE` (typed `CmsContextValue`).
- **Low**: the generator's "mirror `featureFlagsUrl`" analogy was half-applicable; clarified that exposing the Maps values on `CmsContextValue` is a net-new exposure (`featureFlagsUrl` is `CmsData`-only, prop-drilled into `FeatureFlagsProvider`), not a mirror.

## Concerns and risks

- **Predecessor not yet executed**: the exact key names are confirmed only in skt-2-1's handoff. Mitigated by the mandatory runtime-read instruction and a stated fallback expectation. If skt-2-1 deviates in shape (e.g., nests the values), the generator adapts and records it.
- **Test hang risk**: adding a `CmsContext` dependency to the map suites raises the `mock-referential-stability` hazard (inline hook-return mocks + effect deps + fake timers). Mitigated by embedding the lesson in both generator guidance and evaluator hang-detection.
- **Stale-bundle false pass**: the classic trap for `.tsx` browser tasks. Mitigated by the evaluator's explicit before/after `main-*.js` hash confirmation.
- **WordPressProvider memo dependency array**: a common miss is populating the value but forgetting to add the new fields to the memo deps, yielding a stale value. Called out explicitly in both the generator prompt and the evaluator's qualitative review.
