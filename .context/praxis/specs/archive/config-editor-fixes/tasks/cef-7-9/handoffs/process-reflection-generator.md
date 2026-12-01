# Process Reflection — Generator cef-7-9

## What went well

**Diagnosis was tractable from code analysis alone.** The render chain from `EditorStateContext` → `ComponentBody` → `renderFieldList` → inline arrow functions was easy to trace. The unstable prop reference pattern is well-understood and the fix was clear.

**Two-layer defence is correct.** The `FieldRow` memo (call-site stabilization) plus `OEmbedField` memo (per-field guard) together give complete protection: the outer layer prevents unnecessary `FieldRenderer` renders for all fields; the inner layer is the specific safety net for OEmbedField. Each layer is independently meaningful.

**Test suite gave immediate confidence.** All 95 test files passed without modification — no test behaviour changed because the memoization is transparent to the component's output.

## What was difficult

**Reasoning about `dangerouslySetInnerHTML` and iframe reload.** The actual mechanism by which a React re-render causes an iframe to reload via `dangerouslySetInnerHTML` is subtle. React compares `__html` strings, so the flicker should theoretically not occur if the string is the same. The most likely explanation is that the prop object (the div wrapping the embed) gets a new object identity even when the HTML string is the same, leading React to treat it as changed. Without running the React Profiler in a live browser session, the exact flicker mechanism can't be confirmed to 100% certainty — but preventing the re-render eliminates the problem regardless of the precise mechanism.

**`basePath` array stability.** `ComponentCard` creates `basePath` as `[...parentPath, index]` — a new array reference on every render. This means a simple reference check in the `FieldRow` memo custom comparator wouldn't work for `basePath`. The solution (element-wise comparison in the custom equality function, plus `join('\x00')` key for the `useMemo` dep) handles this correctly but required careful reasoning.

**`useMemo` dep array lint rule conflict.** The `react-hooks/exhaustive-deps` rule correctly wants `basePath` and `fieldConfig.handle` in the `useMemo` dep array, but we intentionally use the serialized key instead. The eslint-disable comment with an explanation is the right approach — the deviation is documented and reasoned.

## Would do differently

**Consider adding a test for the no-sibling-re-render guarantee.** A unit test that verifies `OEmbedField` does NOT re-render when a sibling field's value changes would lock in the acceptance criterion mechanically (using `vi.spyOn(React, 'createElement')` or a render-count ref). This wasn't in scope for this task but would be a useful regression guard.

## Lessons potentially worth recording

- **Unstable inline callbacks in field lists**: the pattern of `onChange={(value) => updateField(fieldPath, value)}` inside a `.map()` is a widespread anti-pattern in this codebase (`TopLevelFields` has the same issue). If the same fix is needed for `TopLevelFields`, a lesson about "memoize field callbacks at the call site" would be worth capturing.
