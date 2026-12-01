# Code Review: sections-field - Phase 7: Live Preview

## Summary

Phase 7 adapts the live preview system for the sections-field data model inversion. Three tasks span this phase: sf-7-1 adds a compile-time `__FEATURE_LIVE_PREVIEW__` feature flag to the build system so preview code can be tree-shaken from free builds, sf-7-2 adds multi-field test coverage for the `usePreview` hook (which already supported multiple sections fields from Phase 3 work), and sf-7-3 implements the `triggersPreviewRefresh` mechanism that triggers full iframe reloads instead of fragment updates when certain top-level fields change.

The phase touched 8 production/build files and 1 test file, adding 664 lines and removing 80 across 15 total files (including progress tracking and diagram updates). Two of the three tasks recorded deviations: sf-7-1 placed the `preview` flag on `PageTypeConfig` in TypeScript rather than YAML (correct architectural decision), and sf-7-2 discovered the production code was already complete from Phase 3 work, requiring only test additions.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/App.tsx | +51/-29 | WARN (see M1) |
| src/hooks/usePreview.ts | +32/-2 | WARN (see H1, M2) |
| src/hooks/usePreview.test.ts | +265/-0 | PASS |
| src/components/PreviewPanel.tsx | +13/-7 | PASS |
| vite-plugins/feature-flags.ts | +23/-0 | PASS |
| vite-plugins/feature-flags.d.ts | +3/-0 | PASS |
| build-profiles/premium.yaml | +3/-0 | PASS |
| build-profiles/free.yaml | +3/-0 | PASS |
| src/dev/loadConfigs.ts | +1/-1 | PASS |
| .claude/diagrams/preview/live-update-cycle.md | +66/-40 | PASS |

## Issues by Severity

### Critical

None.

### High

**H1: Lint error -- `refreshFieldHandles.current` assigned during render**

In `src/hooks/usePreview.ts` at lines 43-48, the `refreshFieldHandles` ref is updated on every render by assigning to `.current` directly in the component body:

```typescript
const refreshFieldHandles = useRef<Set<string>>(new Set())
refreshFieldHandles.current = new Set(
  config.fields
    .filter((f: SectionConfigField) => f.triggersPreviewRefresh)
    .map((f: SectionConfigField) => f.handle)
)
```

The ESLint `react-hooks/refs` rule reports this as an error: "Cannot update ref during render." While this pattern works correctly in practice (the ref is only read inside the `sendUpdate` callback, never during render output), it violates the React rule that ref mutations should happen in effects or event handlers, not during render. This is the only lint error in the codebase.

The fix is to compute the set inside a `useEffect` or `useMemo` instead. Since `config` is static for the lifetime of the component, a `useMemo` is appropriate:

```typescript
const refreshFieldHandles = useMemo(
  () => new Set(
    config.fields
      .filter((f: SectionConfigField) => f.triggersPreviewRefresh)
      .map((f: SectionConfigField) => f.handle)
  ),
  [config.fields]
)
```

Then reference `refreshFieldHandles` directly (no `.current`) in the `sendUpdate` callback, adding it to the dependency array.

### Medium

**M1: Non-null assertions on preview variables in App.tsx**

In `src/App.tsx`, the preview-enabled return path uses three non-null assertions (lines 97, 103):

```typescript
<PreviewScrollProvider scrollToSection={scrollToSection!}>
  ...
  <PreviewPanel ref={previewRef!} postId={postId} nonce={nonce} restUrl={restUrl} previewStatus={previewStatus!} />
```

These are technically safe because this branch is only reached when `__FEATURE_LIVE_PREVIEW__` is `true` and `previewEnabled` is `true`, and the `if (__FEATURE_LIVE_PREVIEW__)` block always assigns all three variables. However, the assertions suppress type narrowing rather than demonstrating it. TypeScript cannot see through the compile-time constant pattern to narrow `let` variables.

A cleaner approach would be to extract the preview-enabled component body into a separate function or use early-return assertions. Alternatively, accept the assertions as a pragmatic cost of the compile-time feature flag pattern and add a comment explaining why they are safe. The current code has adequate comments elsewhere, but these particular assertions lack justification comments.

**M2: `sendUpdate` callback recreated on every `pointer` change**

In `src/hooks/usePreview.ts` at line 117, `pointer` was added to the `sendUpdate` dependency array:

```typescript
}, [enabled, values, pointer, getDirtySectionsSince, previewRef])
```

This means `sendUpdate` is recreated whenever `pointer` changes, which happens on every edit, undo, or redo. The `pointer` value is used inside the `needsFullReload` branch to advance the watermark (`lastPreviewPointerRef.current = pointer`). However, `pointer` could instead be read from a ref (similar to how `lastPreviewPointerRef` already works), which would keep `sendUpdate` stable when only `pointer` changes.

The practical impact is minimal since the debounce effect already depends on `values` (which changes alongside `pointer`), so `sendUpdate` would be recreated anyway. But adding `pointer` to the dependency array where it was previously absent suggests either the previous code had a latent stale-closure bug (reading `pointer` without declaring it as a dependency) or the current code is adding an unnecessary dependency. Review should confirm which case applies.

Looking at the pre-Phase-7 code: `pointer` was not in the `sendUpdate` deps and was not read inside `sendUpdate` either. The sf-7-3 changes introduced a read of `pointer` inside `sendUpdate` (line 73: `lastPreviewPointerRef.current = pointer`) which correctly requires adding it to the dependency array. This is not a bug, just a minor note that the callback is now less stable -- acceptable given the debounce pattern.

### Low

**L1: `PreviewScrollProvider` rendered in non-preview path even when `__FEATURE_LIVE_PREVIEW__` is false**

In `src/App.tsx` lines 110-116, the non-preview return path wraps content in `PreviewScrollProvider`:

```typescript
return (
  <div className="mx-auto max-w-4xl py-4 px-0">
    <PreviewScrollProvider scrollToSection={noop}>
      {editorContent}
    </PreviewScrollProvider>
  </div>
)
```

This means `PreviewScrollProvider` is imported and rendered even in free builds where `__FEATURE_LIVE_PREVIEW__` is false. The provider is lightweight (a context provider with a noop callback), so the performance impact is negligible. However, in free builds where preview is entirely disabled, wrapping the editor content in a preview-related provider is semantically misleading and adds a small amount to the bundle. This could be gated behind the feature flag or moved so that components consuming the scroll context provide their own fallback.

This is an existing pattern from before Phase 7 -- `PreviewScrollProvider` was already used in both paths. The Phase 7 restructuring preserved this rather than introducing it.

**L2: Unused `eslint-disable` directive warning for `set-state-in-effect`**

Lint reports an unused `eslint-disable` directive at line 128 of `src/hooks/usePreview.ts`:

```
128:5  warning  Unused eslint-disable directive (no problems were reported from 'react-hooks/set-state-in-effect')
```

This directive was likely added during a previous phase when the lint rule was stricter or configured differently. It should be removed since the rule is no longer flagging that line.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | FAIL | 1 error (H1: ref assigned during render), 2 warnings (L2: unused eslint-disable directives) |
| Tests | PASS | 1385 tests across 87 test files |
| Build (premium) | PASS | 21 chunks, 2.17s |
| Build (free) | PASS | 14 chunks, 2.10s |

## What's Good

The feature flag implementation in `vite-plugins/feature-flags.ts` is well-architected. The separation between `groups` (field-type gating), `fields` (per-field overrides), and `features` (top-level feature flags) keeps the three concerns cleanly separated. The validation of unknown feature keys with a clear error message prevents silent misconfiguration. The `KNOWN_FEATURES` array using `as const` ensures compile-time exhaustiveness.

The App.tsx restructuring to gate hooks behind `__FEATURE_LIVE_PREVIEW__` is a pragmatic approach to compile-time dead code elimination. The eslint-disable comments for `rules-of-hooks` are well-justified ("compile-time constant: branch is always taken or always eliminated") and each occurrence is individually commented.

The `PreviewPanel.reload()` implementation is elegantly simple: a counter increment re-triggers the existing load effect, reusing the established initialization path rather than creating a separate reload mechanism. The `sectionsRef` pattern ensures fresh data without adding `sections` to the effect's dependency array (which would cause unwanted re-fetches on every edit).

The sf-7-2 deviation (discovering the production code was already complete) was handled well. Rather than marking the task as unnecessary, the implementer focused on what was actually needed: test coverage for multi-field scenarios. The four tests are specific, well-named, and exercise distinct behaviors.

The `triggersPreviewRefresh` test suite covers the five essential scenarios: basic reload trigger, normal fragment update (negative case), debounce behavior, mixed batch precedence, and status transition. The debounce test verifies intermediate timing, not just the final state, which gives confidence in the debounce pipeline.

The live-update-cycle diagram was updated contemporaneously with the sf-7-3 implementation, adding the `triggersPreviewRefresh` branch to the Mermaid sequence diagram. The narrative description, key points, and participant list were all updated consistently.

Build size comparison confirms tree-shaking works: the free build's `main.js` is 211.74KB vs premium's 216.26KB (~4.5KB smaller), and the free build produces 14 chunks vs 21, confirming preview-related code and its dependencies are eliminated.

## Recommendations

1. Fix H1: Replace the ref-during-render pattern with `useMemo` for `refreshFieldHandles`. This resolves the only lint error in the codebase and aligns with React best practices. The fix is small and localized.

2. Remove the unused eslint-disable directive (L2) at line 128 of `usePreview.ts`. This is a trivial one-line deletion.

3. Consider adding a brief comment near the non-null assertions in App.tsx (M1) explaining why they are safe, referencing the compile-time constant guarantee. Alternatively, if the team prefers, the assertions could be avoided by restructuring into a separate component, but that would add complexity for marginal benefit.

4. The `PreviewScrollProvider` in the non-preview path (L1) is harmless and pre-existing. No action needed unless bundle size optimization becomes a priority.

## Recommendation: REQUEST_CHANGES

The lint error (H1) must be fixed before this phase can be considered clean. The `refreshFieldHandles.current` assignment during render is flagged as an error by the ESLint `react-hooks/refs` rule, and the fix is straightforward (convert to `useMemo`). The unused eslint-disable directive (L2) should also be cleaned up as part of the same fix commit.

The remaining findings (M1, M2, L1) are informational and do not require changes before proceeding.
