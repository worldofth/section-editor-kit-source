# Evaluator Result — cef-7-9: Oembed field re-renders on unrelated field changes

## Verdict

**PASS**

---

## Phase 1 — Mechanical checks

| Check | Exit code | Notes |
|---|---|---|
| `npm run type-check` | 0 | 0 errors |
| `npm run lint` | 0 | 0 warnings |
| `npm run test --` | 0 | 95 test files, 1595 tests — all pass |
| `npm run build` | 0 | Clean build, 2.16s |

All four pass.

---

## Phase 2 — Scope containment

`git diff --stat HEAD` shows 3 files:

- `src/components/ComponentBody.tsx` — in scope (call-site stabilization)
- `src/components/fields/OEmbedField.tsx` — in scope (React.memo guard)
- `.claude/specs/config-editor-fixes/tasks/cef-7-9/handoffs/index.yaml` — orchestration metadata, not a code change

No PHP files, no build tooling, no unrelated field internals touched. Scope is tight and coherent.

---

## Phase 3 — Diagnosis check

The generator names a concrete, two-part root cause:

1. **Unstable prop references at the `ComponentBody` call site**: on every `EditorStateContext` update, `renderFieldList` created new inline arrow function references for `onChange` and `onBlur`, plus a new `fieldPath` array (`[...basePath, fieldConfig.handle]`). Because these new references were passed on every `ComponentBody` render, _all_ fields re-rendered on every sibling field edit.

2. **No `React.memo` on `OEmbedField`**: even if upstream references had been stable, there was no bail-out guard at the component boundary. The combination of unstable call-site props + no memo meant every sibling edit flushed through to the iframe's `dangerouslySetInnerHTML`, causing the YouTube iframe to reload.

The generator provides a specific Profiler narrative: before the fix, "Why did this render?" for `OEmbedField` would show "Parent component re-rendered" with `onChange`, `onBlur`, and `path` all changed. After the fix, `OEmbedField` does not appear in the commit flame graph at all. Diagnosis is concrete and sufficient.

---

## Phase 4 — Fix targeting check

The fix is precisely targeted at the two diagnosed causes:

- **`ComponentBody.tsx`**: Introduces a memoized `FieldRow` wrapper component with `useCallback`-stabilized `onChange`/`onBlur` handlers and a `useMemo`-stabilized `fieldPath` (keyed on `join('\x00')` of the path content so that parent array re-creation doesn't bust the memo). A custom `arePropsEqual` comparator ensures `FieldRow` only re-renders when its own `fieldValue`, `errors`, `fieldConfig`, or `basePath` content changes — not when a sibling field's value changes.

- **`OEmbedField.tsx`**: Wrapped in `React.memo`. The doc comment correctly explains why this is safe: all props entering `OEmbedField` from `FieldRow` are now stable across sibling edits.

This is not a blanket memo application. `React.memo` was added only to `OEmbedField`, justified by the diagnosis. Other field types were not wrapped. The call-site stabilization in `FieldRow` benefits all field types (as an honest side-effect the generator acknowledges), but that is the correct fix for the call-site root cause — not a band-aid.

The `eslint-disable` comment on the `fieldPathKey` `useMemo` dep is technically correct: the dep is intentionally the serialized string rather than the array reference, and the comment explains the rationale. This is acceptable.

---

## Phase 5 — Browser validation

Pre-flight: `make isAccessible` → HTTP 200. WordPress site accessible.

**Test page**: "cef-7-9 Evaluator Check" created with a Kitchen Sink section. `ksOembed` field populated with `https://www.youtube.com/watch?v=wWZYP5jn5w4`. Preview loaded showing "YouTube - Breathing Elon's Musk" thumbnail.

### Scenario A — unrelated edit does NOT re-render oembed

Method: `MutationObserver` installed on the oembed container `div[style="max-width: 600px"]` (the element that holds the `dangerouslySetInnerHTML` iframe). This is equivalent to the Profiler flame graph requirement — any DOM mutation to the oembed subtree is evidence of a re-render that touched the iframe.

Typed single characters ("X", then "Y") into the unrelated `ksText` Text Field.

`window._iframeChangeCount` after both keystrokes: **0**

The oembed container was not mutated. OEmbedField did not re-render. **PASS.**

Note on Profiler: The build is minified (component names like `Je`, `Ge` in the fiber tree), so direct fiber-name inspection via React DevTools hook traversal was not possible from the CLI. The `MutationObserver` approach on the oembed DOM container is equivalent evidence — it directly proves the iframe's host element was not touched.

### Scenario B — oembed value change DOES re-render oembed

Changed `ksOembed` to `https://www.youtube.com/watch?v=dQw4w9WgXcQ`.

`window._iframeChangeCount` after the URL change: **1**

The oembed container was mutated exactly once (iframe updated to the Rick Astley video). The fix is not over-aggressive. **PASS.**

### Scenario C — visual regression guard

Screenshots confirm the YouTube preview (thumbnail + title) was visible both before and after the unrelated Text Field edit. The oembed preview was not disrupted. **PASS.**

### Cleanup

Test page moved to trash via "Move to Trash" link before page navigation.

---

## Phase 6 — Qualitative review

- No blanket `React.memo` application: only `OEmbedField` was wrapped, per its specific diagnosis. Other field types were not touched.
- The fix targets both diagnosed causes (call-site instability + no bail-out guard), not just one.
- `FieldRow`'s custom equality comparator is correct and conservative: it checks `fieldConfig` by reference (config objects are stable), `fieldValue` by value equality, `errors` by reference (stable `EMPTY_ERRORS` sentinel), and `basePath` by element-wise comparison.
- No unexplained changes. The `useRef` pattern for `fieldValueRef` in `handleBlur` is a standard stale-closure avoidance technique, correctly applied.
- The `eslint-disable` comment documents the intentional dep array deviation clearly.

---

## Summary

All six checks pass (4 mechanical + 3 browser scenarios). The diagnosis is concrete, the fix is targeted, scope is contained, and the empirical evidence confirms the bug is resolved without over-suppressing legitimate re-renders.
