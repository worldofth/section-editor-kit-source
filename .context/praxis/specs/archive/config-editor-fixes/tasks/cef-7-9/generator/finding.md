# Finding — cef-7-9: Oembed preview re-renders on unrelated field changes

## Reported by

User, during manual render-fidelity pass after cef-7-7 verification.

## Summary

When the oembed field has a value (reproduced with `https://www.youtube.com/watch?v=wWZYP5jn5w4`) and the user edits an unrelated field on the same page, the oembed preview component **re-renders** — visually the YouTube embed flickers/reloads — even though the oembed field's own value hasn't changed.

This suggests one of:
- The oembed preview component is not wrapped in `React.memo`.
- A prop passed to it is being recreated on every parent render (unstable object / inline function / array literal).
- A `useMemo` or `useEffect` internal to the preview has an incorrect dependency array, making it re-compute on every parent render.
- The preview iframe is being keyed with something unstable, causing React to remount it.

## Observable signature

- Interaction: section with an oembed field populated with a valid YouTube URL. User edits any other field (e.g., a text field or dropdown) in the same section or elsewhere on the page.
- Expected: oembed preview does not flicker / reload. The React component either does not re-render, or re-renders without recreating the iframe/embed DOM.
- Actual: oembed preview flickers/reloads on every unrelated field change.

## Reproduction

- Test URL: `https://www.youtube.com/watch?v=wWZYP5jn5w4`
- Page: any page with a kitchen-sink section where the oembed field (`ksOembed`) has been populated with the URL.
- Trigger: type in any other text field on the page, or change a select/checkbox.

## Scope

- **OembedField component**: `src/components/fields/OembedField.tsx` (or wherever the oembed preview render lives — confirm via file inventory).
- **FieldRenderer dispatch**: `src/components/fields/FieldRenderer.tsx` (if the prop passing site is the instability source).
- **Parent render chain**: whatever renders `FieldRenderer` for this field (ComponentBody, SectionBody, or similar).

## Out of scope

- oembed provider logic (YouTube URL → embed HTML transformation).
- Other field types' render behaviour.
- The WordPress PHP oembed endpoint.

## Acceptance criteria

After the fix:

1. With the oembed field populated with `https://www.youtube.com/watch?v=wWZYP5jn5w4`, typing in an unrelated field MUST NOT re-render the oembed preview component.
2. The oembed preview MUST still re-render correctly when the oembed field's own value changes (typing a new URL).
3. No regression to other field types — they continue to re-render as expected when their own values change.
4. Full test suite passes (`npm run type-check && npm run lint && npm run test -- && npm run build`).

## Profiling procedure (for the generator)

1. Open the WP block editor with a kitchen-sink page. Populate ksOembed with the test URL.
2. Open react-devtools Profiler tab. Start recording.
3. Type a single character into any other text field.
4. Stop recording.
5. Inspect the commit graph. The oembed preview component should NOT appear as a re-render. If it does, identify which prop changed (or, if no prop changed, why React's shallow-equal bypassed).

The Profiler output is the acceptance signal. Your handoff must include a before/after comparison.

## Reference context

The FieldRenderer was refactored to a registry map pattern (session-021 via cef-6-1 / cef-6-2). If OembedField's entry in the registry passes props via an inline object, that's one suspected culprit. Verify by reading `FIELD_COMPONENTS` and the dispatch site.
