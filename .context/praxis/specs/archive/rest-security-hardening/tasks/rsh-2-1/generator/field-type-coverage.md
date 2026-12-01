# Field-type coverage — the authoritative type set and the neutralizer mapping

This file is the source of truth for which field `type` strings your `match($type)`
neutralizer must handle, and what transform each maps to. It exists because the plan's
pointer at `ConfigTransformer.php` is a trap — read the warning below before you trust it.

## Read this first — the plan's `ConfigTransformer` pointer is incomplete

The implementation plan tells you to read `ConfigTransformer.php` (case labels ~448–1189)
for "the authoritative field-type string values". It is NOT authoritative for your purpose.
Those `case '<type>':` labels only enumerate types that need **option transforms or
nested-field handling**. Simple leaf types that carry no transform — including `text`,
`url`, `email`, `password`, `switch`, `time` — do **not** appear as cases there; they fall
through the `default`. A `match($type)` built solely from `ConfigTransformer`'s labels would
silently miss exactly the plain text-bearing types an XSS sanitizer most cares about
(a `<script>` stored in a `text` or a `url` field is the primary vector).

The authoritative complete type set lives in the **TypeScript** data layer:
`src/lib/sectionsDataLayer.ts`. Confirm the sets below against it at runtime before you
finalise the mapping — treat this file as the verified snapshot (recon 2026-09-25), and
re-grep the live `COMPOUND_OBJECT_TYPES` / `COMPOUND_ARRAY_TYPES` constants to catch any
drift since.

## Structural discriminators — recurse, do not neutralize

These are container types. Your walker descends INTO them; it does not run a leaf
neutralizer on them. This is the `section-callsites-must-mirror-reconciliations-recursive-descent`
contract — recurse by these discriminators in the same branch order `reconcileFields` uses
(`sections` → `children` → `tabs` → compound-object → compound-array → leaf).

| discriminator | how to descend (mirror `reconcileFields` / `DemoImporter::remapFields`) |
|---|---|
| `sections` | array of section instances; for each, recurse its `values` against the nested `sections` field config; skip an instance whose handle has no matching config (orphan-skip) |
| `children` | same instance-array shape as `sections`; recurse each instance's `values` |
| `tabs` | tab-keyed map; each tab entry with `type === 'tab'` holds `values`/nested fields; recurse per tab, skip the `__kind` marker key |
| `repeater` | array of rows; for each row, dispatch each row-field by its own `type` (a row field can itself be a compound or a leaf); recurse compound row-fields |

`DemoImporter::remapFields` (`section-editor-kit/includes/DemoImporter.php:599`) is the closest
existing PHP walker — model the descent on it (sections/children at 617, tabs at 652,
repeater at 678, orphan-skip 641–643, default leaf at 716–718 via `expandLeafValue`, which
your per-type neutralizer replaces). `SectionDescent.php` (pro) is a second PHP reference.

## Compound object types — recurse their string sub-fields by sub-field type

`COMPOUND_OBJECT_TYPES` (sectionsDataLayer.ts:16–19): `link`, `image`, `file`, `address`,
`map`, `location`, `post-object`, `taxonomy`, `user`, `menu`.

These are associative sub-objects. Descend into each and neutralize its string sub-fields by
the sub-field's semantic type. The security-relevant ones:

- `link` → typically `{ url, title, target }`: run `esc_url_raw` on the `url` sub-field
  (kills `javascript:`), `sanitize_text_field` on `title`, leave `target` (bounded enum) or
  `sanitize_text_field` it.
- `address`, `map`, `location` → free-text sub-fields (address line, place name) →
  `sanitize_text_field`; numeric lat/lng → pass through.
- `image`, `file`, `post-object`, `taxonomy`, `user`, `menu` → these resolve to IDs / URLs
  managed by WP; their user-editable string sub-fields (e.g. a caption, an alt override) get
  `sanitize_text_field`, IDs pass through. Do not over-reach into WP-managed attachment data.

## Compound array types

`COMPOUND_ARRAY_TYPES` (sectionsDataLayer.ts:25–27): `repeater`, `block-padding`, `gallery`,
`section-picker`. `repeater` is a structural discriminator (see above). `block-padding` is a
numeric map (pass through). `gallery` is an array of attachment IDs (pass through). `section-picker`
holds section-handle references (pass through / `sanitize_text_field` the handle).

## Leaf neutralizer mapping — the load-bearing table

Run these on string leaves. The gate (skip-if-`unfiltered_html`) is applied at the CALLSITE
in rsh-2-2, NOT inside this transform — your recursion is pure.

| field `type` | neutralizer | rationale |
|---|---|---|
| `wysiwyg`, `textarea` | `wp_kses_post` | permissive rich-HTML allowlist; strips `<script>`/`<form>` but keeps legitimate markup and leaves shortcode TEXT intact (CF7's `[contact-form-7]` is plain text at save) |
| `text`, `email`, `password`, `select`, `radio`, `checkbox`, `button-group`, `icon`, `shortcode`, and any other plain scalar string | `sanitize_text_field` | reduces to a single plain line, strips tags |
| `url`, `oembed` | `esc_url_raw` | kills the `javascript:`/`data:` scheme that a bare-URL vector uses (blanket kses would MISS this — a bare `javascript:` URL is not HTML) |
| `color` | `sanitize_hex_color` | hex-validate; returns empty for a non-hex value |
| `number`, `switch`, `range`, `calendar`, `time`, `datetime`, `date-range`, `hidden` | pass through untouched | non-string / non-HTML-bearing scalars |

Notes:

- **Guard non-string leaves before applying a string neutralizer.** Several types in the
  "scalar" row can store an ARRAY, not a scalar string: a multi-`select`, a multi-`checkbox`,
  a `button-group` in multi mode, and a `gallery`/`section-picker` all persist arrays of
  values. Passing an array to `sanitize_text_field`/`wp_kses_post`/`esc_url_raw` raises a PHP
  error (they expect a string). Before applying any leaf neutralizer, branch on the value
  shape: if it is an array, map the neutralizer over its string elements (or pass through if
  the elements are IDs/enums); if it is a non-string scalar (int/bool/float), pass through; only
  apply the string neutralizer to an actual string. Cover a multi-value field in the unit tests.
- `wp_kses_post` deliberately strips `<form>`/`<input>` — that is correct and expected. The CF7
  shortcode is plain text at save time (kses leaves it), and the `<form>` only materializes at
  render via `do_shortcode`. rsh-2-2's browser reality-test proves this end-to-end.
- For any `type` you encounter that is not in this table, prefer the conservative default
  (`sanitize_text_field` for a scalar string; recurse if it is a container) and record it in
  your handoff so the evaluator and the phase review can confirm the mapping is complete.
- The `unfiltered_html` gate is NOT your concern in this task — do not call
  `current_user_can('unfiltered_html')` inside the sanitizer. rsh-2-2 gates the whole call at
  each write callsite. Keep this transform pure so it is fully unit-testable without a user
  context.
