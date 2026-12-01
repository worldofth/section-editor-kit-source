# Coverage target — ifm-7.6-2

## Matrix cell

|                                  | Free / React reconcile | Premium / Mass-migration REST |
|----------------------------------|------------------------|-------------------------------|
| Top-level post-type field        | ✅ `migrations-per-page.spec.ts` | ✅ ifm-7.6-1                  |
| Section field, top-of-page (no tabs) | ❌ **THIS TASK**        | ✅ `mass-migration-admin.spec.ts` (partial — review at runtime) |
| Section field, nested in tabs    | ✅ `recursive-descent.spec.ts` Test A | ✅ `recursive-descent.spec.ts` Test B |

ifm-7.6-2 fills the middle-left cell: **section-level field migration via React reconcile, top-of-page section, NO tabs wrapper**.

## Assertion shape (multi-layer)

Per the `playwright-spec-multi-layer-assertion-shape` lesson (weight 4), this task requires BOTH layers:

**Layer 1 — UI render**

After page load and reconcile-then-migrate completes (pre-mount, synchronous), the Playwright assertion confirms:

- The section card renders in the editor with the chosen section's handle
- The destination field within the section card displays the migrated value
- No InactiveFieldsPanel surface appears for the orphan source key (because the migration consumed it)
- If a section-level InactiveFieldsPanel WOULD appear when the migration fails, that's the negative assertion — present only on the failure-test variant, not the happy-path

**Layer 2 — Hidden-input JSON readback**

Read `input[name="wce_data"][type="hidden"]`'s `value` attribute, parse via `parseHiddenInputWrapper`, navigate to:

- `parsed.values.<top-level-sections-field-handle>[index].values.<destination-field-handle>` — assert migrated value present
- `parsed.values.<top-level-sections-field-handle>[index].lostValues.<source-field-handle>` — assert absent
- `parsed.values.<top-level-sections-field-handle>[index].values.<source-field-handle>` — assert absent (also)

The `tests/e2e/premium/migrations-recursive-descent.spec.ts` Test A is the canonical reference for this assertion shape, just with the tabs path stripped.

## Seed data shape

The seed shape mirrors the descent path:

```json
{
  "values": {
    "content": [
      {
        "id": "test-section-instance-1",
        "handle": "<section-handle>",
        "values": {
          "<orphan_source_handle>": "migrate-me"
        },
        "lostValues": {}
      }
    ]
  },
  "lostValues": {}
}
```

Where `<section-handle>` is the chosen section's yaml handle and `<orphan_source_handle>` is a key NOT declared in that section's field set (so reconcile orphans it).

When the editor loads, reconcileFields walks into `content[0]`, sees `<orphan_source_handle>` is not a declared field, moves it to that instance's `lostValues`. Then `migrateFieldsLevel` descends, finds the section has a migration rule `{from: <orphan_source_handle>, to: <destination>}`, fires the runner, and the source is moved out of `lostValues` into `values.<destination>`.

## Distinguishing characteristic

This task's signature shape: **top-level `sections` field directly under the post-type root.** No tabs wrapper between the post-type root and the `sections` field. The descent path is:

```
post_type_root → sections_field("content") → section_instance(handle=<section-handle>) → migration_rule_fires
```

Contrast with the tabs shape (already covered by ifm-7.5-e2e-1 Test A):

```
post_type_root → tabs_field("page_tabs") → tab("content_tab") → sections_field("content") → section_instance → migration_rule_fires
```

The descent walker handles both uniformly (per ifm-7.5-1's design); ifm-7.6-2 just pins the simpler shape via a fresh test.

## Non-assertions (out of scope)

- The tabs-wrapped descent — already covered by `migrations-recursive-descent.spec.ts` Test A
- The mass-migration REST side of this cell — `mass-migration-admin.spec.ts` partially covers it; ifm-7.6-2 is the React-reconcile side only
- The architectural question of whether tabs branches can contain top-level fields — that's ifm-7.6-3's cell
- Missing-source-field silent-skip — ifm-7.6-4
- Orphaned section instance robustness — ifm-7.6-5
