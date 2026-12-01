# Surface Map — cef-7-5 Multi-value Field Storage

This note gives the generator a starting map of where multi-value field
shapes flow through the system. Use it as an orientation — re-read each file
at runtime because the surface may have shifted since this was written.

## React field components (storage origin)

- `src/components/fields/SelectField.tsx` — handles both single and multi.
  The comment at ~line 22 documents: "multiple mode are stored as
  comma-separated strings". This is the design decision to challenge or
  preserve — but note it was likely made pre-cef-4-3 before compound-field
  storage patterns existed. Re-check in light of the compound-field lesson
  (compound fields store real objects, not stringified).
- `src/components/fields/CheckboxField.tsx` — inherently multi. Similar
  comma-separated-string storage likely in place.

## Data layer (reconciliation + empty-value creation)

- `src/lib/sectionsDataLayer.ts`
  - `createEmptyValues` at ~line 391 — how a new section's multi-value
    fields are initialised. Currently line 426 defaults all unhandled
    types to `''` (empty string). If storage changes to arrays, this
    branch needs splitting by type.
  - `reconcileValues` — how stored values are validated against the
    current config shape when a page loads. If existing saved data is
    string-shaped, reconcile is where migration happens.
  - `COMPOUND_OBJECT_TYPES` set — currently does NOT include select or
    checkbox. Changing storage shape might require adding them or
    introducing a parallel `MULTI_VALUE_ARRAY_TYPES` set.

## Types

- `src/types/index.ts` — search for `type: 'select'` and `type: 'checkbox'`
  in the SectionConfigField union. The `value` or stored-value type there
  pins what TypeScript expects.

## PHP transformer (load/save round-trip)

- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`
  - Search for `'select'` and `'checkbox'` branches in both
    `transformValuesToFields` and `transformFieldsToValues`
    (method names may differ — confirm at runtime via grep).
  - The `reconciliation-awareness` lesson warns that changing value shapes
    requires symmetric changes on BOTH directions. A fix that only touches
    the load side without the save side will silently corrupt data at the
    next save.

## PHP post-meta / block-render context

- `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` — stores
  and retrieves the serialised section tree. If the React side stores
  arrays, PostMeta should serialise and deserialise them correctly as
  arrays (PHP JSON decoding turns JS arrays into PHP arrays naturally —
  no special handling needed, but confirm).
- Any block-render helper (Sage's WCE helper) that hands `$data` to the
  Blade — confirm no string-split or join happens on the way.

## Test fixture (Blade consumer)

- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
  lines 60–76 (ksSelectMultiple) and 79–93 (ksCheckbox) — both use
  `is_array(...) ? $data : []` guard. If storage becomes arrays, these
  will just work. No change needed if the React/PHP fix is complete.
  If the generator picks "Blade handles both" as the fix surface, that
  changes here too — but that is the least-preferred fix because it pushes
  the normalisation burden to every consumer.

## Existing tests to run

- `src/components/fields/SelectField.test.tsx` — adjust if storage shape
  changes.
- `src/components/fields/CheckboxField.test.tsx` — same.
- `src/lib/sectionsDataLayer.test.ts` — reconcileValues tests may assert
  on specific shapes.
- `src/lib/ConfigTransformer.test.ts` (if present) — PHP-layer round-trip.
- `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php`
  — PHP unit tests.

## Decision framework for the generator

The choice of fix surface:

1. **React stores arrays, PHP handles arrays natively** (preferred).
   Aligns with the compound-field-storage lesson. Requires:
   - SelectField / CheckboxField emit array values
   - Data layer updates (createEmptyValues defaults to `[]`, reconcile
     accepts both shapes and migrates strings → arrays)
   - Types updated to `string[]` for multi-value select/checkbox
   - PHP transformer confirms it handles arrays (likely already does)
   - Existing tests updated
   - Backward-compat migration on load: if stored value is a string,
     split on comma and treat as array

2. **PHP splits strings before Blade sees them** (possible, but ugly).
   Pushes a hack into every consumer path; makes the save side still store
   strings; doesn't resolve the React-tier shape question.

3. **Blade handles both shapes** (rejected in rationale).
   The bug surfaces in every Blade that reads these field types. Pushing
   normalisation into consumers multiplies the fix surface per theme.

The generator SHOULD default to approach 1 unless investigation reveals a
blocker. If departing from approach 1, document why in the handoff — this
is where `documentation/deviation.md` captures the design choice.
