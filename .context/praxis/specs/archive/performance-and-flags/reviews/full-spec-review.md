# Code Review: performance-and-flags - Full Spec Review (Phases 1-4)

## Summary

The performance-and-flags spec delivers three interrelated capabilities across 17 tasks in 4 phases: ESM migration from IIFE output (Phase 1), lazy field loading via React.lazy with code splitting (Phase 2), a build-time feature flag system driven by YAML config for free/premium distribution tiers (Phase 3), and a testing/validation phase covering PHP tests, bundle size verification, and browser end-to-end confirmation (Phase 4). All 17 tasks passed, with 1 deviation (pf-3-3, well-documented) and 1 retry (pf-2-3, resolved).

The total production code change is modest and surgical: 2079 lines added across 58 files, though the vast majority is progress/session metadata. The actual source changes touch roughly a dozen files. Phases 1 through 3 were already reviewed individually with all findings addressed in fix commits. This review covers the entire spec holistically with particular attention to Phase 4 and cross-phase consistency.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `vite.config.ts` | +37/-1 (function form, plugin, define defaults) | PASS |
| `vite-plugins/feature-flags.ts` | +122 new (Vite plugin) | PASS |
| `vite-plugins/feature-flags.d.ts` | +27 new (global type declarations) | PASS |
| `vite-plugins/feature-flags.test.ts` | +131 new (7 test cases) | PASS |
| `src/components/fields/FieldRenderer.tsx` | +172/-38 (two-tier registry, feature guards, error UX) | PASS |
| `src/components/fields/FieldRenderer.test.tsx` | +81 (async lazy tests, unknown type tests) | PASS |
| `src/components/fields/FieldSkeleton.tsx` | +14 new | PASS |
| `src/components/fields/FieldSkeleton.test.tsx` | +48 new (4 tests) | PASS |
| `src/components/ui/skeleton.tsx` | +13 new (shadcn primitive) | PASS |
| `build-profiles/free.yaml` | +36 new | PASS |
| `build-profiles/premium.yaml` | +34 new | PASS |
| `package.json` | +2 (build:free, build:premium scripts) | PASS |
| `tsconfig.app.json` | +1/-1 (include feature-flags.d.ts) | PASS |
| `tsconfig.node.json` | +1/-1 (include vite-plugins/) | PASS |
| `site/.../wp-component-editor.php` | +9 (script_loader_tag filter) | PASS |
| `site/.../includes/AssetLoader.php` | +1/-1 (defer strategy) | PASS |
| `site/.../tests/ScriptModuleTagTest.php` | +69 new (5 PHPUnit tests) | PASS |
| `site/.../tests/CmsInfrastructureTest.php` | +40 (2 PHPUnit tests) | PASS |
| `.claude/config/commands.json` | +11 (build profile scripts, notes) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Main bundle size triggers Vite's chunk warning.** The main entry chunk is 598.98 kB (185 kB gzip) in the premium build and 596.85 kB (184 kB gzip) in the free build, exceeding Vite's 500 kB chunk warning threshold. The 17 eagerly-loaded core fields, all UI primitives, the editor chrome (accordion, modal, toolbar), and third-party libraries (Radix, dnd-kit, immer, react-colorful, date-fns, etc.) are all bundled into this single chunk. The lazy field system addresses the specialized fields well, but the main chunk itself is still large. This is acknowledged but not addressed by the spec since the spec's scope was specifically lazy fields and feature flags rather than aggressive main bundle splitting. Future work could consider vendor chunk splitting (e.g., separating Radix, dnd-kit, and date-fns into their own chunks) or moving some of the 17 eager fields to lazy loading if profiling reveals they are rarely used.

**M2: Duplicated filter logic across three locations.** The `script_loader_tag` filter closure is defined inline in `wp-component-editor.php` (lines 63-70), then duplicated as a private method in `ScriptModuleTagTest.php` (lines 12-18), and duplicated again as inline closures in `CmsInfrastructureTest.php` (lines 147-153 and 170-176). This means the regex logic (`preg_replace` + `str_replace`) appears in three places. If the filter logic ever changes (e.g., to handle a new WordPress script tag format), the tests would need to be updated in both test files to match. Extracting the filter into a named function or static method in the plugin class would allow all three locations to reference the same code.

This is a low-risk concern since the filter logic is simple and unlikely to change, and the test duplication pattern is consistent with how other filters are tested in `CmsInfrastructureTest.php` (where each test registers its own filter inline for isolation). The `ScriptModuleTagTest.php` approach of a private helper method is already a step in the right direction.

### Low

**L1: `ALL_KNOWN_FIELD_TYPES` includes `hidden` but it has no corresponding component in either map.** The `hidden` type is listed in the set (line 120) under a `// special` comment. Looking at the FieldRenderer render logic, there is no explicit handling for `type: "hidden"` -- it would fall through to the amber "not available in this build" message, which is incorrect because `hidden` is supposed to be a valid type handled elsewhere (likely as a simple `<input type="hidden">` or via a HiddenInput component). If `hidden` fields are handled upstream before reaching FieldRenderer, the `ALL_KNOWN_FIELD_TYPES` inclusion is correct for documentation purposes. If they can reach FieldRenderer, this is a gap. Based on the `HiddenInput.test.tsx` file in the test suite, hidden inputs appear to be handled separately and would not reach the FieldRenderer dispatch logic, so this is likely fine but warrants a brief comment explaining why `hidden` is in the known-types set but not in either component map.

**L2: `ScriptModuleTagTest.php` exists alongside the CmsInfrastructureTest filter tests, creating partial test overlap.** The `ScriptModuleTagTest` (5 tests) was added during the Phase 1 review fix to thoroughly test the filter logic with edge cases (double quotes, single quotes, modern format, non-matching handles). Phase 4's pf-4-1 task then added 2 more tests to `CmsInfrastructureTest` that cover the same filter logic via `apply_filters()` (which exercises the WordPress filter stack). Both test files pass and test slightly different things (direct function vs filter stack), but the overlap means the same regex behavior is tested in two places. This is acceptable redundancy for a critical integration point.

**L3: The `build:free` and `build:premium` npm scripts use Unix shell syntax.** The environment variable assignment (`WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build`) is a bash-specific pattern that won't work on Windows cmd.exe. This is a practical non-issue since the project uses Docker for the WordPress environment and is developed on Linux/Mac, but noting it for completeness. If Windows support were needed, `cross-env` would be the standard solution.

**L4: Spec assumption validation log not updated.** The spec's assumption validation log (A1 through A5) still shows all assumptions as "Pending" despite all being validated through the implementation and testing phases. A1 (chunk resolution) was confirmed by the Phase 4 browser test. A2 (generic skeleton sufficiency) was validated in Phase 2. A3 (8 groups adequate) was validated in Phase 3. A4 (tree-shaking works) was validated by the free vs premium build comparison. A5 (dev harness works) was validated in Phase 1 session 4. This is a documentation-only issue.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | PASS | `eslint .` clean |
| Tests | PASS | 1082/1082 passing (75 test files) |
| Build (premium) | PASS | 23 JS files, main at 599 kB, total 672 kB |
| Build (free) | PASS | 8 JS files, main at 597 kB, total 610 kB |
| PHP tests | PASS (per session 15) | 48 tests, 131 assertions |
| Browser test | PASS (per session 17) | 8/8 checkpoints, type="module" confirmed |

The free build produces 8 JS output files (1 main + 5 lazy chunks + 1 CSS + 1 manifest) compared to premium's 23 (1 main + 20 lazy chunks + 4 shared chunks + 1 CSS + 1 manifest). The 5 retained free-tier lazy chunks correspond to: WysiwygField (per-field override), ImageField, FileField, GalleryField (wordpress-media group), and RepeaterField (layout-fields group).

## What's Good

The architecture is clean and well-layered. The separation of concerns across the four phases is excellent: Phase 1 creates the ESM foundation, Phase 2 implements the lazy loading mechanism, Phase 3 adds the feature flag control layer, and Phase 4 validates everything end-to-end. Each phase builds on the previous one without requiring rework, which indicates the spec was well-designed.

The compile-time feature flag approach is the correct choice for distribution-tier code splitting. Runtime flags would not reduce bundle size, only hide UI; compile-time constants enable genuine dead-code elimination by the bundler. The implementation proves this decisively: the free build genuinely excludes field component code, not just hides it.

The Vite plugin design (`vite-plugins/feature-flags.ts`) is exemplary. It follows Vite's plugin API idiomatically, uses the `config()` hook correctly, provides a clear priority chain for profile resolution (explicit option, env var, default), validates input with helpful error messages, and handles multi-group field membership with AND semantics. The test coverage (7 tests) exercises all the interesting code paths including both profiles, per-field overrides, multi-group logic, error cases, and edge cases.

The two-tier error UX in FieldRenderer (amber "not available in this build" for known-but-flagged-out fields, red "unknown field type" for genuinely unrecognized types) is a thoughtful design that provides actionable feedback to users of different build tiers.

The FieldSkeleton component is minimal, well-tested, and uses the correct variant strategy (single-line default, multi-line for wysiwyg). It leverages shadcn's Skeleton primitive consistently with the rest of the design system.

The PHP `script_loader_tag` filter implementation is robust: it strips any existing `type` attribute via regex before injecting `type="module"`, handles both legacy (type='text/javascript') and modern (no type) WordPress script tag formats, and is scoped to only the `wce-editor-script` handle. The PHPUnit test coverage across both test files is thorough.

The session documentation throughout this spec is exceptionally detailed. Every session records what was done, why decisions were made, what was validated, and what comes next. The deviation in pf-3-3 is well-explained, and the retry in pf-2-3 captures the root cause and fix pattern clearly.

Previous review findings from Phases 1-3 were all addressed in dedicated fix commits (a6ef6fa, 8b08d3e, 02091d4). The fixes are consistent with the review recommendations: the double-type-attribute edge case was resolved (M1 from Phase 1), phantom field types were removed (L2 from Phase 3), lint errors were fixed (M1 from Phase 3), YAML validation was added (M2 from Phase 3), and the free profile's wordpress-media setting was corrected (L1 from Phase 3).

## Recommendations

1. The main bundle size (M1) is worth tracking as a future optimization target. When field usage patterns are known from real deployments, some eager fields (calendar, time, datetime, date-range, button-group) could be candidates for lazy loading, and vendor libraries (Radix, dnd-kit, date-fns) could be split into separate chunks via `manualChunks`. This is not urgent and should be driven by profiling data.

2. The duplicated filter logic (M2) could be addressed by extracting the type="module" transform into a static method on a utility class, but the practical risk is low given the simplicity and stability of the logic. Consider this if the filter ever needs to handle additional edge cases.

3. Update the spec's assumption validation log (L4) to reflect the validated outcomes from each phase, completing the spec's documentation lifecycle.

## Recommendation: APPROVE

The performance-and-flags spec is complete and well-executed across all four phases. The implementation delivers genuine compile-time code splitting with measurable bundle size reduction (free tier eliminates 15+ lazy chunks), proper ESM support in WordPress via the script_loader_tag filter, and a clean feature flag architecture that makes adding new field groups trivial. All 1082 JS tests and 48 PHP tests pass, type-check and lint are clean, both build profiles produce correct output, and the browser end-to-end test confirms the full chain works in the WordPress environment. The findings in this review are minor documentation and future-optimization items rather than functional concerns.

The spec should be moved to the "Completed Specs" section in CLAUDE.md with final stats: 17/17 tasks passed, 17 sessions, 1082 JS tests + 48 PHP tests, 1 deviation.
