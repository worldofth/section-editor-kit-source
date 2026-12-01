# Findings Extract — cef-7-6

## F-4 — Hidden Field Config Value Not Persisted (priority HIGH — HEADLINE, fail-save)

### Phase 7's headline test

cef-7 exists to verify end-to-end fidelity for every field type. The hidden
field is the headline case: cef-4-3 established the hidden field type with
an explicit config-side `value:` property. cef-7-2 authored a kitchen-sink
fixture with `sectionId: hidden` field declaring `value: kitchen-sink-section-id`.
cef-7-3 tested the round-trip and found: **the stored value is `""`, not
`"kitchen-sink-section-id"`**.

Phase 7's primary motivation is unfulfilled until this test passes.

### Detail

- **Field**: `sectionId` (type `hidden`)
- **YAML config**: `value: kitchen-sink-section-id`
- **Expected stored value** after section creation: `"kitchen-sink-section-id"`
- **Actual stored value**: `""` (empty string)
- **DOM evidence**: `<div data-section-id="">` in the inner kitchen-sink
  div (reads `$data['sectionId']` from stored values)

### Root cause

The React section-initialisation path in
`src/lib/sectionsDataLayer.ts` does not consult the field's `value` property
when creating a new section's default values. Specifically:

- `createEmptyValues` at ~line 391 walks field configs. At ~line 426, for
  any unhandled field type (which includes `hidden`), it defaults to
  `''` (empty string). It does not read `field.value`.
- `reconcileFields` at ~line 196 performs the load-side counterpart. At
  ~line 314, for any unhandled type, it falls through to `currentValue ??
  ''` — again, no lookup of `field.value`.

Both paths need the same fix: for a hidden field with a config-side `value:`,
seed the stored value with that `value:` instead of an empty string.

### HiddenField component context

- `src/components/fields/HiddenField.tsx` — the React component renders
  no UI (hidden fields are truly invisible in the editor). It does not
  consume `field.value`. It receives `value` (the current stored value)
  and `onChange` (no-op in practice) like any other field component.

The fix is NOT in HiddenField itself — the component is fine. The fix is
in the layer that populates stored values from config.

### Additional finding (out of cef-7-6 scope)

The findings also observe that `wce-sections.blade.php` uses `$section['id']`
(the WCE UUID) for its outer `data-section-id` attribute, while the inner
`kitchen-sink.blade.php` uses `$data['sectionId']` (the field value). The
headline test reads the inner div, so cef-7-6 closes the headline once
storage is fixed. The dual-attribute design question is out of scope for
cef-7-6.

## Scope

- `src/lib/sectionsDataLayer.ts` — createEmptyValues + reconcileFields,
  both sides must handle hidden fields with config `value:`.
- Types (`src/types/index.ts`) — the hidden field union already carries
  `value?: string` (cef-7-2 added it). No type changes expected unless
  the generator surfaces a need.
- Tests — new tests in `src/lib/sectionsDataLayer.test.ts` (or the closest
  equivalent) that cover both the create-empty and reconcile paths for a
  hidden field with a config value.
- HiddenField.tsx — read-only. Do NOT modify unless the investigation
  reveals an orthogonal issue.

## Out of scope

- `wce-sections.blade.php` outer `data-section-id` design question
- Kitchen-sink YAML or Blade
- Other field types
- cef-7-5's ksSelectMultiple / ksCheckbox work
- cef-7-4's Blade fixture fixes

## Acceptance criteria

- New kitchen-sink section created via the section picker has
  `sectionId: "kitchen-sink-section-id"` in its stored values immediately
  upon creation (before any user interaction).
- Pre-existing kitchen-sink sections in the dev DB that have
  `sectionId: ""` (the pre-fix shape) are migrated on load to the config
  value — the reconcile-side symmetry.
- Save round-trip preserves the value: stored → load → render → save →
  re-load all show `"kitchen-sink-section-id"`.
- Front-end render: `[data-handle="sectionId"]` inner div has
  `data-section-id="kitchen-sink-section-id"`, and any direct accessor
  (`<pre>{{ $data['sectionId'] }}</pre>`) shows the value, not empty.
- Unit tests in the data layer cover both createEmptyValues and
  reconcileFields paths for hidden fields with config `value:`.
