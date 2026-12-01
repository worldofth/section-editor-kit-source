# Finding — cef-7-8: Live-preview XHR sends empty sections[] on initial add

## Reported by

User, during manual render-fidelity pass after cef-7-7 verification.

## Summary

When the user adds a new section via the **"Add Call to Action"** button inside the `ksSections` field (children-field in `sections` mode), or adds a new child via the **"Add Child Item"** button inside the `ksChildren` field (children-field in default mode), the live-preview XHR fires with a request body containing an **empty `sections[]` array**. The newly added section/child is NOT in the payload.

Only when the user subsequently edits a field *within* the newly added section/child does the next XHR carry the full `sections` array (including the new entry with its current values).

## Observable signature

- Interaction: click "Add Call to Action" inside ksSections (or "Add Child Item" inside ksChildren) on a kitchen-sink section in the WordPress block editor.
- Expected: live-preview XHR sends a payload that includes the newly added section/child (even if its values are the defaults from `createEmptyValues`).
- Actual: live-preview XHR sends `sections: []` (empty array) for that add interaction. The new entry is missing.
- Subsequent field edit inside the new entry: live-preview XHR sends the correct populated `sections` array.

## Hypothesised root cause

Three candidate root causes to investigate in the generator's spike:

1. **Stale closure** — the preview payload builder captured the `sections` array at mount time and is reading a pre-add reference. The mutation that adds the section updates React state but a ref-based reader (useEffect dependency or callback ref) reads the old value.
2. **Debounce race** — the add-section mutation triggers the preview request *before* React has flushed the state update (e.g., the handler fires the XHR synchronously after `setState` but before the next render commits).
3. **Reconciliation path gap** — the add call site writes to a different state slice than the preview builder reads from, and only subsequent field edits touch the slice that the builder watches.

## Scope

- **React data layer**: `src/lib/sectionsDataLayer.ts` (add-section / add-child mutations).
- **ChildrenField**: `src/components/fields/ChildrenField.tsx` (both default and `sections` mode Add buttons).
- **Live-preview wiring**: wherever the XHR payload is assembled and dispatched (TBD — generator to locate). Likely a hook that watches the top-level `sections` state and debounces a POST to a WordPress preview endpoint.

## Out of scope

- Any change to the WordPress/PHP preview endpoint itself.
- The `sectionsDataLayer` internal representation (this is a wiring bug, not a data-shape bug).
- Unrelated field types.

## Acceptance criteria

After the fix:

1. Click "Add Call to Action" inside ksSections → next live-preview XHR body includes the newly added section entry (with its default `createEmptyValues` shape).
2. Click "Add Child Item" inside ksChildren → next live-preview XHR body includes the newly added child entry.
3. No regression to the existing behaviour where field-edit XHRs carry the full populated `sections` array.
4. Full test suite still passes (`npm run type-check && npm run lint && npm run test -- && npm run build`).

## Reference context

The add-section path in `sectionsDataLayer.ts` was touched by cef-5-3 (inline child-section support) and cef-7-6 (createEmptyValues hidden-field fix). The `mutation-context-wiring` lesson applies: every add call site must reach the same state updater the preview builder observes.

## DevTools procedure (for the generator)

1. Open the WP block editor with the kitchen-sink page loaded.
2. Open DevTools → Network tab, filter by `preview` or `admin-ajax.php` (whichever the preview endpoint uses).
3. Click "Add Call to Action" inside ksSections.
4. Observe the first XHR after the click — record the request body. The bug is reproduced when `sections: []` is in the body despite the section being visible in the editor UI.
5. Then edit a field in the new section. Record the next XHR — confirm it carries the populated array.
6. Use react-devtools to confirm the React state tree shows the new section correctly between steps 3 and 5, ruling out a state-update bug (pointing at the preview builder specifically).
