# Code Review: compound-fields - Phase 3: Link Field

## Summary

Phase 3 introduces the `link` compound field type, a JSON-serialized object field with internal conditional rendering based on the selected link type. Three tasks were completed across three commits: cf-3-1 added the `LinkFieldOptions` interface, the `'link'` FieldType union member, and a skeleton component (with one retry due to a missing `id` prop on FieldErrors); cf-3-2 built the full implementation with seven sub-fields, conditional visibility for type-specific destinations, and 17 tests; cf-3-3 added the showcase YAML config and browser-verified all interaction flows. The field follows the established compound field architecture from BlockPaddingField, using the `internalChange` ref guard pattern for bidirectional sync between parsed internal state and a serialized JSON string value.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/types/index.ts` | +9 (LinkFieldOptions interface, FieldType union, SectionConfigField variant) | PASS |
| `src/components/fields/LinkField.tsx` | +230 (new file) | WARN |
| `src/components/fields/LinkField.test.tsx` | +290 (new file, 17 tests) | WARN |
| `src/components/fields/FieldRenderer.tsx` | +2 (import + registry entry) | PASS |
| `src/dev/configs/showcase.yaml` | +36 (link showcase entry) | PASS |

## Issues by Severity

### Critical

None.

### High

**H1. Controlled-to-uncontrolled transition on the Page select.** Line 160 of LinkField.tsx passes `value={linkData.page || undefined}` to the Radix Select for the page sub-field. When `linkData.page` is the empty string (the default), `|| undefined` converts it to `undefined`, which tells Radix this is an uncontrolled component. When the user selects a page, the value becomes a truthy string, switching the component to controlled mode. React correctly warns about this in the test output: "Select is changing from uncontrolled to controlled." The fix is straightforward: either pass `value={linkData.page}` (empty string is a valid controlled value) and ensure the Select handles it correctly, or use `value={linkData.page || undefined}` only if the intent is truly uncontrolled initial state. Since this is a controlled compound field where the parent manages all state, the former approach (always controlled) is correct. Note that Radix Select treats empty string specially -- if `''` is not a valid `SelectItem` value, Radix may not display the placeholder. The current `|| undefined` trick is likely a workaround for this Radix behavior. If so, a comment explaining this would prevent future confusion.

### Medium

**M1. Unused eslint-disable directive on line 90.** The linter reports that the `eslint-disable-line react-hooks/exhaustive-deps` comment on the `useEffect` dependency array is unnecessary because the rule does not flag the `[value]` deps array (the effect only references `value` and the module-level `parseLinkData` function). This produces a warning in `npm run lint`. The fix is simply removing the `// eslint-disable-line react-hooks/exhaustive-deps -- only re-parse on external value change` comment from line 90. The other eslint-disable on line 89 (`react-hooks/set-state-in-effect`) is correctly suppressing an active rule.

**M2. No `aria-describedby` linking between the main label and the bordered container.** The component renders a top-level `<Label>` (line 106) and an optional description `<p>` (line 108), followed by a bordered container of sub-fields. However, none of the internal inputs are linked to the top-level description via `aria-describedby`. Each sub-field has its own label (via `<label>` or `aria-labelledby`), which is good, but a screen reader user navigating to the URL input, for example, would not hear the parent field's description. This is a minor accessibility gap since the description is visible above the bordered region and the sub-field labels provide sufficient context. Other compound fields in the codebase (BlockPaddingField) have the same pattern, so this is a systemic rather than a localized concern.

**M3. The type select defaults to the first type option's value but does not enforce consistency.** When `linkData.type` is `'url'` (the default), the component shows the URL-specific sub-fields. But if the config overrides `types` to use custom values like `internal` and `external` (as the custom options test demonstrates), the default `linkData.type` of `'url'` won't match any option, leaving the type select in an unselected state while no conditional destination field renders. The `parseLinkData` function always defaults type to `'url'`, regardless of whether `'url'` exists in the configured types. This works in practice because the field's initial value is always an empty string (so the user must interact with it anyway), but it's an inconsistency that could confuse consumers who provide custom type options and expect the default to be the first custom type.

### Low

**L1. The `as LinkConfig` type assertion on line 73 follows the established pattern.** Like BlockPaddingField's `as BlockPaddingConfig`, this assertion is necessary given the current `TextFieldProps` architecture. Not worth changing unless the prop typing is ever revisited system-wide. Noted for completeness.

**L2. The test for "changing page" (line 119-134) constructs initial JSON in a roundabout way.** The test creates `pageValue` by calling `JSON.stringify({ ...JSON.parse('{}'), label: '', type: 'page', ... })`. The `JSON.parse('{}')` spread is redundant -- it produces an empty object that adds nothing when spread. A direct `JSON.stringify({ label: '', type: 'page', ... })` (as used two lines later in the anchor test) would be cleaner. This is purely cosmetic.

**L3. Default option arrays are hardcoded constants at module scope rather than being read from a shared configuration.** `DEFAULT_TYPES`, `DEFAULT_PAGES`, `DEFAULT_ANCHORS`, and `DEFAULT_TARGETS` are defined inline in LinkField.tsx. If these defaults need to change, they must be changed in the component file. This is the correct approach for now since no other component needs these defaults, but it's worth noting that the page defaults (Home/About/Contact) are placeholder data that will eventually be replaced by WordPress data, as noted in the spec.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean, no errors |
| Lint | WARN | 0 errors, 1 warning (unused eslint-disable directive on line 90) |
| Tests | PASS | 753/753 passing (17 new in LinkField.test.tsx), 1 console warning about controlled/uncontrolled |
| Build | PASS | Clean (CSS warnings are pre-existing Tailwind template artifacts) |

## What's Good

The component is well-structured and follows the compound field pattern established by BlockPaddingField cleanly. The `parseLinkData` function with its `{ ...DEFAULT_LINK, ...parsed }` merge handles missing keys gracefully, and the `internalChange` ref guard prevents the infinite re-parse loop that would otherwise occur when the useEffect tries to re-parse the value that was just serialized. This is the second compound field to use this pattern successfully, validating it as the standard approach.

The decision to render all sub-fields internally rather than through FieldRenderer is correct for this component. Each sub-field participates in the parent's JSON serialization cycle, and routing through FieldRenderer would have added unnecessary indirection. The conditional rendering with `{linkData.type === 'url' && ...}` is straightforward and easy to follow.

Using ComboboxSelect for the anchor field (where type-ahead filtering matters) while using plain Radix Select for link type, page, and target (where the option sets are small and fixed) demonstrates good judgment about which input pattern fits each interaction model.

Storing `isExternal` as string `"true"`/`"false"` rather than a boolean keeps the entire LinkData structure homogeneous as `Record<string, string>`, which simplifies the serialization contract. This is well-documented in the progress notes and test assertions.

Test coverage at 17 tests is thorough. The suite covers default parsing, conditional visibility for all three link types, JSON serialization for each sub-field, isExternal string storage and switch visibility, round-trip preservation of hidden fields across type switches, custom config options, error display, and hidden field value preservation. The round-trip test (lines 199-229) and the hidden-fields-preservation test (lines 265-289) are particularly valuable since they exercise the core guarantee of the compound field pattern: that switching link types never loses data.

The type system additions are clean. Making `options` optional on the link `SectionConfigField` variant (unlike block-padding where it's required) correctly reflects the design decision that a link field with no options overrides is meaningful since it has sensible defaults for all dropdowns.

The showcase YAML config exercises the full surface area of the component with realistic options (three link types, four pages, three anchors, two targets), and browser verification confirmed all six checkpoints.

## Recommendations

1. Fix the controlled/uncontrolled warning (H1) by either removing the `|| undefined` from line 160 and testing whether Radix Select handles empty string correctly, or by adding a comment explaining why the conversion to undefined is intentional as a Radix workaround.

2. Remove the unused eslint-disable directive on line 90 (M1). This is a one-line deletion that eliminates the lint warning.

3. Clean up the redundant `JSON.parse('{}')` spread in the page-change test (L2) to match the style of the adjacent anchor test.

## Recommendation: APPROVE

The code is sound, well-tested, and follows established patterns. The controlled/uncontrolled warning (H1) is the most significant issue, but it's a console warning in tests rather than a user-facing bug. Radix Select's behavior with empty string values is a known quirk, and the `|| undefined` pattern is a reasonable (if undocumented) workaround. The unused eslint-disable is trivially fixable. None of these issues warrant blocking the phase. Both items can be addressed in a quick follow-up commit before the next phase begins, or even deferred if the team prefers.
