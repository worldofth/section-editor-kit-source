## Session 19 - 2026-03-12T22:00:00Z — DEVIATION SESSION

### Task: sf-7-1 - Add __FEATURE_LIVE_PREVIEW__ feature flag
**Status**: passed
**Complexity**: 1hr

### What was done

Introduced the `__FEATURE_LIVE_PREVIEW__` compile-time feature flag across the build system and editor shell. The implementation touched six files spanning build tooling, build profiles, application code, and the dev harness.

The feature flags Vite plugin (`vite-plugins/feature-flags.ts`) was extended with a `KNOWN_FEATURES` array and a new `features` key on the `BuildProfile` interface. The plugin now validates feature keys against the known list and generates `__FEATURE_*__` define constants for each entry. A corresponding type declaration was added to `vite-plugins/feature-flags.d.ts` so that `__FEATURE_LIVE_PREVIEW__` is available as a typed boolean constant throughout the codebase.

Both build profiles were updated: `build-profiles/premium.yaml` sets `features: { live-preview: true }` and `build-profiles/free.yaml` sets `features: { live-preview: false }`. This means the free build gets preview-related code tree-shaken entirely from the bundle.

In `src/App.tsx`, the `AppContent` component was restructured so that `useRef`, `usePreview`, `useCallback` (for `scrollToSection`), and the split-layout `PreviewPanel` rendering are all gated inside `if (__FEATURE_LIVE_PREVIEW__)` guards. When the flag is false at compile time, none of these code paths or their imports survive in the output bundle.

The dev harness config (`src/dev/loadConfigs.ts`) was updated to return `preview: true` on the `PageTypeConfig` so the preview feature can be exercised during local development.

### Deviations from Plan

**Expected approach:**
The task brief suggested adding `preview: true` to a dev config YAML file, treating it as a section-level configuration property.

**Reality required:**
The `preview` property belongs on `PageTypeConfig`, not on individual `SectionConfig` objects. The YAML config files are parsed as `SectionConfig`, so adding `preview` there would cause a schema validation error. Instead, `preview: true` was added directly to the `PageTypeConfig` object returned by `loadDevConfigs()` in `src/dev/loadConfigs.ts`.

**Why the deviation:**
The `preview` flag is a page-level concern that controls whether the editor renders a preview panel alongside the form. It has no meaning at the section level. The YAML config files define section structure and field definitions, not page-level editor behaviour.

**What assumption was wrong:**
The brief assumed that dev config YAML files would be the right place for page-level settings, but YAML configs map to `SectionConfig` which has a strict schema that does not include `preview`.

**What this teaches us:**
Page-level editor settings like `preview` live on `PageTypeConfig` and must be set in the JavaScript/TypeScript config layer, not in section YAML files. This is a useful distinction to maintain as more page-level features are added.

**Impact on remaining tasks:**
No impact on remaining tasks. The `preview` flag is correctly placed and the downstream sf-7-2 and sf-7-3 tasks can consume it from `PageTypeConfig` as expected.

### Validations
- Type-check: PASS
- Build (premium): PASS (31 chunks, 2.25s)
- Build (free): PASS (16 chunks, 2.00s)

### Learnings
- The feature flags plugin now supports two distinct key types: `groups` for field-type gating and `features` for top-level feature flags. This separation keeps the concerns clean and makes adding new compile-time flags straightforward (add to `KNOWN_FEATURES`, set in profiles, use the generated `__FEATURE_*__` constant).
- The significant chunk count difference between premium (31) and free (16) builds confirms that tree-shaking is working as intended for the preview code paths.
- Page-level editor settings belong on `PageTypeConfig` in the TypeScript config layer, not in section YAML files.

### Next action
- Proceed to sf-7-2: Update preview dirty tracking for multiple sections fields.

---
