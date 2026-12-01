## Session 13 - 2026-03-02T18:30:00Z

### Task: pf-3-4 - Register Vite plugin and add npm build profile scripts
**Status**: passed
**Complexity**: 15min

### What was done

Converted `vite.config.ts` from a static config object to function form using `defineConfig(({ command }) => ({...}))`, which gives access to the Vite command context at config resolution time. Imported `featureFlagsPlugin` from `./vite-plugins/feature-flags` and conditionally included it in the plugins array using a spread-conditional pattern: `...(command === 'build' ? [featureFlagsPlugin()] : [])`. This ensures the plugin only runs during production builds, leaving dev and test modes unaffected. The existing top-level `define` block with all flags set to `'true'` continues to serve as the default for dev and test, while the plugin overrides those values during builds when a `WCE_BUILD_PROFILE` environment variable is set.

Added two npm scripts to `package.json`: `build:free` sets `WCE_BUILD_PROFILE=build-profiles/free.yaml` before delegating to `npm run build`, and `build:premium` does the same with `build-profiles/premium.yaml`. These provide ergonomic entry points for the two distribution tiers.

Files changed: `vite.config.ts`, `package.json`.

### Decisions Made

The spread-conditional pattern `...(condition ? [plugin()] : [])` was chosen over an imperative `if` block because it keeps the plugins array declarative and avoids introducing mutable state. This is a common Vite community pattern for optional plugins.

Restricting the plugin to `command === 'build'` is the right boundary because feature flags only matter at bundle time. During development all flags default to true, which means every field type is available in the dev harness regardless of profile. This matches the spec's intent: profiles shape distribution artifacts, not the development experience.

### Validations

- Type-check: PASS
- Tests: PASS (1081 tests, 75 files)
- Default build: PASS (21 JS files)
- Free build: PASS (3 JS files)
- Premium build: PASS (21 JS files)

### Learnings

The free build producing only 3 JS files compared to premium's 21 is a strong signal that the entire feature flag pipeline is working end-to-end. The flag constants get replaced at compile time, Vite's tree-shaking eliminates the dead code paths in the lazy field registry, and Rollup drops the now-unreferenced dynamic import chunks entirely. This confirms that sessions 10 through 13 (Phase 3) have achieved the spec's goal of build-time code elimination without runtime overhead.

### Next action

Proceed to pf-3-5, the final task in Phase 3, which verifies the full test suite and all three build profiles produce correct output as a comprehensive integration check.

---
