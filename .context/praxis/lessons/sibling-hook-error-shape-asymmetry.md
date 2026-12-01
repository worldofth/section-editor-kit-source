# Sibling-Hook Error-Shape Asymmetry: Render `error.message`, Not the Object

**What we learned**: When a component mirrors a sibling component's error/loading surfacing pattern but the two consume hooks whose `error` differs in *shape* (`string | null` vs `Error | null`), the object case must render a derived string (`error.message`), not the object itself. A `{error}` render of an `Error` object throws "Objects are not valid as a React child" at runtime — and that throw is invisible to a unit test that mocks only `error: null` (the error branch never executes). Before copying a sibling's `{error}` render verbatim, confirm the hook's `error` type: a `string | null` error renders directly (`{error}`); an `Error | null` error must render `{error.message}` (or another derived string). The error-state test must mock an actual `Error` instance (`new Error('...')`) so a regression back to `{error}` makes the test fail rather than pass silently.

**Origin story**: ar-2-1 (audit-remediation Phase 2, 2026-06-30). `ShortcodeField` mirrors `IconField`'s error/loading surfacing, but `IconField` consumes `useSvgSprite` whose `error` is `string | null` (renders `{error}` safely), while `ShortcodeField` consumes `useRegisteredShortcodes` whose `error` is `Error | null`. A naive verbatim copy of IconField's `{error}` render would have thrown "Objects are not valid as a React child" when the hook actually surfaced an error. The implementation correctly rendered `{error.message}` for ShortcodeField and `{error}` for ButtonGroupField/ColorField (string-typed), and the ShortcodeField error-state test mocks `new Error(...)` so a regression to `{error}` would fail the test. Surfaced as the Phase 2 review's L2 / sibling-hook Error-shape asymmetry observation.

**When it applies**:
- A component copies a sibling's error-surfacing JSX where the sibling and the component consume different hooks
- Any hook whose `error` field is typed `Error | null` (or any non-string object) and is rendered directly in JSX
- Writing the error-state unit test for any component that renders a hook's `error` — mock a real `Error` instance, not `null` and not a bare string, when the hook's contract is `Error | null`

**Counter-examples**:
- Both hooks expose `string | null` errors — `{error}` is correct for both; no asymmetry
- The component derives a display string from `error` before render (e.g., `error?.message ?? 'Failed'`) — already safe regardless of shape
- The error is only ever logged / passed to a handler, never rendered as a React child — the "not valid as a React child" throw cannot occur

**Validation**: 1 validation — ar-2-1 (audit-remediation Phase 2). ShortcodeField renders `{error.message}` against its `Error | null` hook; ButtonGroupField/ColorField render `{error}` against their `string | null` hook; the ShortcodeField error-state test mocks `new Error(...)`. Promote to weight 3 if observed in another spec.
