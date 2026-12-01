---
id: wf-6.1-5
title: Fix LocationField map panning blocked by controlled center prop
phase: 6.1
status: passed
complexity: 30min
dependencies: []
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

The LocationField's `<Map>` component uses `center={mapCenter}` (controlled prop) at line 425, which snaps the map back to the stored center on every render and prevents the user from freely panning/dragging the map. The MapField correctly uses `defaultCenter` (uncontrolled) and doesn't have this problem.

### The fix

Change `LocationField.tsx` line 425 from:
```tsx
<Map center={mapCenter} ...>
```
to:
```tsx
<Map defaultCenter={mapCenter} ...>
```

This makes the map's pan/zoom state internal to the Google Maps component, so the user can freely move around. The map only re-centers when:
- An address is selected from the search autocomplete (which the user expects)
- The marker is dragged to a new position

For address selection re-centering, we may need to use the `@vis.gl/react-google-maps` API to programmatically move the map when an address is selected. Check how MapField handles this — if MapField uses `defaultCenter`, then programmatic re-centering on click might not be needed since MapField only has click-to-place (no address search).

If programmatic re-centering is needed after address selection, use the `useMap` hook to get the map instance and call `map.panTo(newCenter)` instead of controlling via props.

### Files to examine
- `src/components/fields/LocationField.tsx:423-437` (Map component with controlled center)
- `src/components/fields/MapField.tsx:141-155` (Map component with defaultCenter — reference)
- `@vis.gl/react-google-maps` docs for `useMap` hook

### Testing considerations
- Existing LocationField tests should still pass (they test address selection and map click, not panning)
- If adding `useMap`/`panTo`, mock the map instance in tests
- Browser-verify that panning works in the WordPress admin
