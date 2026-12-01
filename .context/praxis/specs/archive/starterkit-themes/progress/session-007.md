## Session 7 - 2026-08-31T17:00:00Z

### Task: skt-2-2 - Read the Maps key and map-id from runtime CmsData instead of the build-time constant
**Status**: passed
**Complexity**: 2hr

### What was done

The generator completed a constrained React/TypeScript refactor to move the Maps key and map-id reads from build-time environment variables to runtime values supplied by the editable setting from skt-2-1. The three consumers were rewired to read from the `CmsData` context injected by PHP into the page via the `data-cms` attribute: `GoogleMapsProvider.tsx` reads the key, and `MapField.tsx`/`LocationField.tsx` read the map-id. The empty-key and empty-map-id fallback semantics were preserved unchanged. The error message for missing keys was reworded to point users to the Settings-API form ("Config Editor → Google Maps") rather than environment-variable configuration.

The evaluator then validated the changes through type-check, bundle rebuild, and browser verification. Both browser checkpoints passed: with a runtime key set, the Maps fields rendered the Google Maps `APIProvider`; with the key unset, both fields showed the updated placeholder text.

One in-scope expansion beyond the task's explicit Runtime-read list was required: extending `CmsData` and `CmsContextValue` with the two new required fields broke type-check in five test files that construct these objects as literals directly (bypassing `TestCmsProvider`). The generator fixed all five by adding the new fields with matching test-default string values. This is a mechanical, forced follow-on fix for type-check breakage caused by the scope extension, not a discretionary design choice.

Pre-existing baseline test failures in `vite-plugins/feature-flags.test.ts` (4 tests, free/premium field-group boolean expectations stale from Phase 1's re-tiering) and `scripts/design-motion.test.ts` (1 suite, missing Astro playground build artifact) were confirmed to be unrelated to this diff and pre-date the task. The orchestrator fixed the feature-flags expectations in a separate commit; the design-motion failure remains flagged as out-of-scope.

### Decisions Made

- Commit type: `refactor` rather than `feat`. The build-time Maps-key read is replaced by a runtime read — behaviour-preserving from the user's view once a key is set, but the source of the value changed from a build-time constant to a runtime global. The user-visible capability (a runtime-settable key with no shipped key) is defensible as `feat`, but the implementation shape (replacing one read with another, preserving fallback semantics) maps more cleanly to `refactor`.

- One in-scope expansion was acceptable: type-check breakage caused by required interface changes must be fixed to pass validation. The five test-file literal objects needed the new fields appended — this is mechanical and forced, not a planning miss. Recorded as a deviation with `budget_counted: false` and rationale explaining the forced nature.

### Validations

- Type-check: PASS (zero errors after the five literal-object fixes)
- Lint: not applicable (no lint config specified for this task)
- Tests: partial — Maps-related and CmsContext-related test files pass cleanly (133 passed test files, 2111 passed tests); 4 pre-existing baseline failures in unrelated subsystems confirm as pre-dating this diff
- Build: PASS (both free and premium profiles rebuilt successfully; `main-Dv0NPc09.js` for free, `main-BcGLgPVn.js` for premium)
- Browser: PASS (both checkpoints passed: runtime key picked up, placeholder shows when unset)

The evaluator's bundle rebuild evidence confirmed determinism: deleting `dist/` directories and rebuilding from clean produced identical content hashes, and a ripgrep of the built bundles confirmed zero `VITE_GOOGLE_MAPS` remnants and presence of `googleMapsKey` runtime reads.

### Lessons Applied

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5):** The source edits to `.tsx` files were semantically inert in the browser until the `npm run build:free && npm run build:premium` rebuild, which is the evaluator's responsibility per the task boundary. The generator validated the compile-check (`npm run build` clean), and the evaluator verified that a fresh rebuild from deleted `dist/` directories produced identical deterministic content hashes and confirmed the runtime `googleMapsKey` reads and zero build-time `VITE_GOOGLE_MAPS` remnants in the bundle. This lesson's precondition — "regressions in browser behaviour are not visible until the bundle is rebuilt" — was applied by deferring browser-observable verification to the evaluator phase.

**`mock-referential-stability` (weight 3):** The `MapField.test.tsx` and `LocationField.test.tsx` test suites both depend on `CmsContext` after the refactor (via `useCms()` inside the `*Inner` components). Both test files already had `useMap`/`useMapsLibrary` mocks returning module-level constant references rather than inline objects (`mockUseMapsLibrary` in both, and `LocationField.test.tsx`'s module-level `mockMapInstance = { panTo: mockPanTo }`). No new inline-object mocks were introduced by this task; the existing compliant mocks were left unchanged. Both full test suites ran cleanly without timeout or hang (19 and 27 tests respectively, sub-500ms), confirming referential stability was preserved.

### Assumption Validation Log Audit

**A7: "The Maps key can be moved to a runtime global fed by an editable setting"** — The generator handoff confirmed skt-2-1 completed the PHP side (editable setting exists, data-cms emit carries the values). The evaluator's two browser checkpoints now confirm the React consumer side: (1) runtime key is picked up and Maps fields mount the `APIProvider`; (2) when unset, both fields show the updated `googleMapsKeyMissing` placeholder text. Assumption **A7 is now Confirmed** — both the setting and its runtime consumption are working as expected.

### Coordination Notes

The 4 pre-existing failing tests in `vite-plugins/feature-flags.test.ts` were root-caused to Phase 1 (skt-1-1) flipping `build-profiles/free.yaml` but leaving test expectations stale. The orchestrator fixed this in a separate commit (b1647347, "[skt-2] test - Sync stale feature-flags free-profile expectations to the re-tiered free.yaml") after the evaluator's full test run. The `scripts/design-motion.test.ts` failure (missing built Astro playground artifact) is unrelated to this WordPress-plugin spec and remains flagged as out-of-scope.

### Next action

Phase 2 review (skt-2-review) is now ready to proceed with gate criteria met: skt-2-1 (add setting + emit) and skt-2-2 (rewire consumers) both passed, browser verification complete, bundle evidence captured.
