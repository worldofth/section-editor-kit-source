# Code Review: performance-and-flags - Phase 2: Lazy Field Registry

## Summary

Phase 2 introduces code splitting for field components through React's lazy loading mechanism. The monolithic `FIELD_COMPONENTS` registry in `FieldRenderer.tsx` is split into two tiers: 17 eagerly-loaded core fields that remain statically imported in the main bundle, and 16 lazily-loaded specialized fields that are dynamically imported via `React.lazy()` and wrapped in Suspense boundaries with a new `FieldSkeleton` fallback component. A new shadcn `Skeleton` UI primitive was installed to support the fallback UX.

The total production change touches three new files (FieldSkeleton.tsx, FieldSkeleton.test.tsx, skeleton.tsx) and two modified files (FieldRenderer.tsx, FieldRenderer.test.tsx). The build output goes from a single JS bundle to 21 separate files: one 598 kB main entry plus 16 lazy field chunks (1.4-6.2 kB each) and 4 shared dependency chunks extracted by Vite's automatic code splitting. All 1076 tests pass and the type checker is clean.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/fields/FieldRenderer.tsx` | +47/-38 (two-tier registry, Suspense boundary) | PASS |
| `src/components/fields/FieldRenderer.test.tsx` | +68/-13 (async tests, 3 new test cases) | PASS |
| `src/components/fields/FieldSkeleton.tsx` | +14 (new component) | PASS |
| `src/components/fields/FieldSkeleton.test.tsx` | +59 (new test file, 5 tests) | PASS |
| `src/components/ui/skeleton.tsx` | +13 (shadcn Skeleton primitive) | PASS |
| `.claude/specs/.../progress/*` | +230 (5 session files, index update) | PASS |
| `.claude/specs/.../tasks/index.json` | +20/-20 (status updates) | PASS |
| `.claude/specs/.../tasks/pf-2-{1..5}.md` | +20/-20 (frontmatter status updates) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Extra blank line between LAZY_FIELD_COMPONENTS closing brace and FieldRendererProps interface**

At line 73-74 of `FieldRenderer.tsx`, there is a double blank line between the lazy map closing brace and the export interface declaration. This is a minor formatting inconsistency with the rest of the file, which uses single blank lines between top-level declarations. Not a functional issue, just a style consistency matter.

**M2: Spec-to-implementation field count discrepancy is undocumented**

The spec's requirements section describes "15 core fields" in the eager map and "~25 fields" in the lazy map, organized into 8 feature groups. The implementation has 17 eager fields and 16 lazy fields (33 total). The task file (pf-2-2.md) correctly adjusted to "17 eager + 15-16 lazy" but no deviation was logged in the progress sessions. The discrepancy is explained by the fact that several "field types" in the spec's feature group table (combobox, transfer-list, multi-select, toggle-group, hidden) are actually display variants or sub-modes of other registered fields (SelectField has a combobox variant, ButtonGroupField uses ToggleGroup internally, etc.) rather than separate registry entries. The children and tabs types are handled as special cases before the registry lookup, so they don't appear in either map. This is the correct implementation, but the deviation between spec language and implementation reality should be acknowledged, because it matters for Phase 3 when feature flag groups reference field types that don't exist as registry keys (e.g., `combobox`, `hidden`).

**M3: Skeleton variant selection could be more extensible for Phase 3**

The skeleton variant logic at line 176 (`config.type === 'wysiwyg' ? 'multi-line' : 'single-line'`) uses a simple equality check. This is fine for Phase 2 where only wysiwyg clearly needs the multi-line variant. However, when Phase 3 adds feature flags, fields like `textarea` (currently eager) could theoretically become lazy in certain profiles, and `repeater` or `children` (if they were lazy) arguably warrant a taller skeleton. The current approach is pragmatic for now, but a comment noting the design rationale (only wysiwyg among the current lazy fields has significantly different visual height) would help future maintainers understand why other lazy fields use single-line.

### Low

**L1: FieldSkeleton tests assert on Tailwind class names directly**

The five tests in `FieldSkeleton.test.tsx` assert against specific Tailwind class strings (`h-10`, `h-24`, `w-[30%]`, `mb-2`). These are tightly coupled to the implementation's CSS class choices. If the design system changes padding or height values, these tests would break even though the component still renders correctly. This is a common and acceptable pattern for component library tests, but worth noting as a trade-off. An alternative would be snapshot testing or visual regression testing, though those come with their own maintenance costs.

**L2: The Suspense fallback is inside FieldErrorBoundary, which is correct but worth reasoning about**

The render order for lazy fields is `FieldErrorBoundary > Suspense > LazyComponent`. This means that if the dynamic import itself fails (network error, chunk not found), the error will propagate to the error boundary and show a graceful degradation message. This is the correct nesting order. If Suspense were outside ErrorBoundary, a failed import would bubble past the field-level error boundary and potentially crash the entire editor. The implementation gets this right, but there is no test that explicitly verifies the error boundary catches a failed lazy import. This could be added as a regression safeguard, though testing dynamic import failures in Vitest requires mocking at the module level which is non-trivial.

**L3: Some lazy field tests in FieldRenderer.test.tsx may not truly exercise the async path**

Session 8's progress notes observe that "Vitest's module resolution resolves lazy imports synchronously in the test environment." This means the `findByText`/`waitFor` patterns in the tests work correctly but don't truly test the Suspense fallback appearing and then being replaced. The tests verify that lazy components eventually render, which is the important behavioral guarantee, but a test that asserts the skeleton appears first and then is replaced would provide stronger coverage of the Suspense flow. This is inherently difficult to test with Vitest since dynamic imports resolve synchronously, so it is more of a documentation note than an actionable issue.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | N/A | No dedicated lint run, but type checker covers import/export consistency |
| Tests | PASS | 1076/1076 passing (74 test files) |
| Build | PASS | 21 JS files: 598 kB main + 16 lazy chunks (1.4-6.2 kB) + 4 shared chunks |

## What's Good

The two-tier registry design is clean and well-executed. The separation into `EAGER_FIELD_COMPONENTS` and `LAZY_FIELD_COMPONENTS` is immediately understandable, and the rendering logic in FieldRenderer follows a clear fallthrough pattern: special cases (tab, tabs, children) first, then eager map lookup, then lazy map lookup with Suspense, then unknown type error. Each path is distinct and easy to trace.

The `fieldProps` extraction before the branching logic is a good refactoring choice. It avoids duplicating the six-property spread across eager and lazy render paths and provides a single point of change for future prop additions.

The named-export transform pattern (`lazy(() => import('./X').then(m => ({ default: m.X })))`) is the correct solution for a codebase that exclusively uses named exports. Converting all field components to default exports would have been a much larger and riskier change with no real benefit.

The session notes capture the implementation decisions and their rationale thoroughly. The retry documentation for pf-2-3 (session 7) is particularly valuable: it clearly explains the root cause of the test failures (synchronous assertions against lazily-loaded components), the fix (async assertion patterns), and the general principle (testing lazy-loaded components requires `findBy*` queries). This is exactly the kind of learning that prevents the same mistake in future tasks.

The build output confirms that Vite's code splitting is working correctly. The 16 lazy chunks map one-to-one to the lazy registry entries, and Vite has intelligently extracted four shared chunks (GoogleMapsProvider at 20.6 kB, search-combobox at 3.6 kB, useContentSearch at 1.1 kB, loader-circle at 0.14 kB) that are shared across multiple lazy fields. This means loading one Google Maps field caches the provider chunk for the other two.

The FieldSkeleton component is minimal and well-designed. Two variants (single-line and multi-line) with sensible defaults cover the field shape space without over-engineering. The use of shadcn's Skeleton primitive with `data-slot="skeleton"` provides a stable test selector without relying on implementation CSS classes.

## Recommendations

1. Remove the extra blank line at line 73-74 of `FieldRenderer.tsx` (M1). This is a one-character fix.

2. Consider adding a brief comment in the spec or a deviation note acknowledging that the actual field count (17 eager + 16 lazy = 33 registered types) differs from the spec's original "15 + ~25" estimate (M2). This is important context for Phase 3 where the feature flag groups reference field type names that don't correspond to registry keys.

3. The main bundle at 598 kB is large enough to trigger Vite's chunk size warning. Phase 3's feature flags will address this for the free tier, but it's worth considering whether some of the 17 eager fields could be moved to lazy loading in a future iteration if profiling shows they are rarely used. The core text-input fields (text, email, number, password, url, textarea) are clearly always needed, but some like `calendar`, `time`, `datetime`, `date-range`, or `button-group` might be candidates for lazy loading depending on real-world config patterns. This is a future optimization, not a current issue.

## Recommendation: APPROVE

Phase 2 delivers exactly what it set out to: a clean split of the field registry into eager and lazy tiers with working code splitting, a well-tested skeleton fallback component, and correct Suspense integration. The build output confirms 16 separate lazy chunks are produced, all tests pass at 1076/1076, and the implementation is consistent with the project's established patterns. The medium-severity findings are documentation and style concerns rather than functional issues. Phase 3 (Feature Flag System) can proceed.
