# Generator Result — rsh-2-1: `SEK\SectionDataSanitizer` + unit tests

## What was implemented

I built the load-bearing centrepiece of Phase 2: a pure, gate-free, field-type-aware
recursive sanitizer for stored section data (`_sek_data`), plus a comprehensive unit
suite. `_sek_data` is post **meta**, so WordPress core's `wp_filter_post_kses`
(which only touches `post_content`) never neutralizes it — this class is that missing
boundary.

The transform is a single recursive static method, `SectionDataSanitizer::sanitize()`,
that walks a decoded section-data values-map together with its resolved field-config
list, driven by the field-`type` discriminator at each level. It is **pure**: it takes
no user context and calls no `current_user_can()`. The `unfiltered_html` gate is
rsh-2-2's job at each write callsite; keeping it out of the recursion makes the whole
transform unit-testable with literal input/output arrays and no user fixture.

Two design points worth calling out:

1. **Compound-object descent is by sub-field key semantics, not config.** Compound
   objects (`link`, `image`, `address`, `map`, …) have a **fixed internal shape** — their
   `url`/`title`/`lat`/`lng` sub-fields are not described by nested field-config nodes.
   So `neutralizeCompoundObject()` descends the associative array directly: string
   sub-values keyed `url`/`thumbnail` get `esc_url_raw` (kills `javascript:`); other
   string sub-values get `sanitize_text_field`; arrays recurse; non-strings (IDs,
   lat/lng floats, booleans) pass through. This was verified against the live React
   field components (`LinkField.tsx` value shape `{label,type,url,page,pageTitle,anchor,target}`;
   `AddressField`/`MapField`/`LocationField` shape `{address,lat,lng}`).

2. **Repeater rows are recursed as their own level.** Rather than dispatching each
   row-field with a one-off leaf call (as `DemoImporter::remapFields` does), each row —
   itself a values-map keyed by row-field handle — is passed back through `sanitize()`.
   This is a documented additive superset of the render walker (`descendFields()` treats
   a repeater as a rendering leaf), and it correctly neutralizes a compound sub-field
   nested inside a repeater row.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php` — new `SEK\SectionDataSanitizer` class: the pure recursive `sanitize()` entry point + private `neutralizeLeaf()` / `neutralizeCompoundObject()` / `applyStringNeutralizer()` / `findConfigByHandle()` helpers, with a class-level docblock naming the three rsh-2-2 wiring callsites and the pure/gate-free contract.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/SectionDataSanitizerTest.php` — new `SEK\Tests\SectionDataSanitizerTest` (extends `\WP_UnitTestCase`): 31 tests / 55 assertions covering per-field-type neutralization, nested-depth parity per wrapper, compound sub-field descent, orphan-skip, multi-value arrays, and malformed input.

No other files were modified (verified via `git status --short`: only the two new files are untracked). No React/TypeScript touched; PHP needs no bundle rebuild.

## Entry-point signature (rsh-2-2 will wire against this)

```php
public static function sanitize(array $sectionData, array $resolvedFields): array
```

- `$sectionData` — the decoded section-data **values-map keyed by field handle** at a
  given level. This is exactly the shape `DemoImporter::remapFields()` receives as
  `&$data` and `SectionRenderService::descendFields()` receives as its data argument.
  At the top level it is the JSON-decoded `_sek_data`; the method recurses itself on
  section-instance `values` maps, tab values maps, and repeater rows. Returns the
  neutralized values-map (same shape).
- `$resolvedFields` — the field-config **node list** for that level: each node an assoc
  array keyed by `'type'` and `'handle'`, nested children under `'fields'`
  (tabs/tab/repeater) or `'sections'` (sections/children). rsh-2-2 obtains this from
  `ConfigLoader::getConfigForPostType($postType)['fields']` (and `getGlobalSectionsConfig()`
  for the pro global-sections callsite) and passes it in; the sanitizer does **not**
  load config itself.

**rsh-2-2 wiring note:** call as `$clean = SectionDataSanitizer::sanitize($decoded, $config['fields'])`
only when the current user lacks `unfiltered_html`; when they have it, store `$decoded`
verbatim (matching `the_content` semantics). The gate lives entirely at the callsite.

## Field-type → neutralizer mapping (as built)

| field `type` | neutralizer |
|---|---|
| `wysiwyg`, `textarea` | `wp_kses_post` |
| `url`, `oembed` | `esc_url_raw` |
| `color` | `sanitize_hex_color` (returns `null` for non-hex) |
| `number`, `switch`, `range`, `calendar`, `time`, `datetime`, `date-range`, `hidden`, `gallery`, `block-padding`, `section-picker` | pass-through untouched |
| `link`, `image`, `file`, `address`, `map`, `location`, `post-object`, `taxonomy`, `user`, `menu` (COMPOUND_OBJECT_TYPES) | descend sub-fields: `url`/`thumbnail` keys → `esc_url_raw`, other strings → `sanitize_text_field`, non-strings pass through |
| `text`, `email`, `password`, `select`, `radio`, `checkbox`, `button-group`, `icon`, `shortcode`, **any unrecognised scalar** | `sanitize_text_field` (default arm) |

Every string neutralizer is applied through `applyStringNeutralizer()`, which guards
non-string leaves: arrays are mapped element-wise (multi-`select` / multi-`checkbox` /
multi-mode `button-group`), non-string scalars (int/float/bool/null) pass through, and
only actual strings hit the WP sanitizer — preventing the "array passed to
`sanitize_text_field`" fatal.

**Unrecognised types encountered:** none. The complete type set was sourced from
`sectionsDataLayer.ts` (`COMPOUND_OBJECT_TYPES` / `COMPOUND_ARRAY_TYPES` re-verified
live at recon time — byte-identical to the coverage snapshot: objects = `link, image,
file, address, map, location, post-object, taxonomy, user, menu`; arrays = `repeater,
block-padding, gallery, section-picker`) plus the scalar/structural union in the
coverage doc. `ConfigTransformer.php` was intentionally NOT used as the type source (its
case labels omit the plain text types, per the coverage-file warning). The `default`
arm still conservatively `sanitize_text_field`s any future/unknown scalar type.

## Descent shape

`sanitize()` recurses the config tree by discriminator in the exact branch order
`reconcileFields` uses: `sections` → `children` → `tabs` → `repeater` → leaf/compound.
It does **not** enumerate "places a section can live" — it dispatches on the field
`type` at each level and recurses whatever wrapper it finds, so a new nesting
permutation is handled automatically (the
`section-callsites-must-mirror-reconciliations-recursive-descent` contract).

- `sections`/`children`: iterate stored instances, match each `handle` to a section
  config, recurse `values` against the matched config's `fields`. A stored instance
  whose handle has no matching config is **orphan-skipped** (left verbatim), mirroring
  `remapFields`/`descendFields`.
- `tabs`: iterate config tab nodes (`type === 'tab'`), recurse each tab's stored values
  against the tab's `fields`. The `__kind` marker is never a config tab handle, so it is
  never matched and passes through untouched.
- `repeater`: recurse each stored row through `sanitize()` against the repeater's row
  `fields` (documented additive superset — a repeater row can carry a compound sub-field).
- leaf/compound: `neutralizeLeaf()`.

Structurally-invalid data (a scalar stored where an instance array is expected) is left
untouched rather than fataled — the render walker skips the same shape and never outputs
it. (Noted as a benign non-sanitization case below.)

## Test contract

`make test` ran **both** suites green: free **638 tests / 3245 assertions** (1 pre-existing
skip, unrelated), premium **291 tests / 1549 assertions**. `--testdox` against the new
file confirms all **31 tests / 55 assertions** discovered and passing by name.

- **Per leaf type**: `test_wysiwyg_preserves_rich_html_but_strips_script`,
  `test_textarea_uses_kses_and_strips_script`, `test_textarea_strips_form_and_input`
  (kses drops `<form>`/`<input>` — expected), `test_text_strips_all_tags`,
  `test_email_reduced_to_plain_text`, `test_password_reduced_to_plain_text`,
  `test_url_strips_javascript_scheme`, `test_url_preserves_valid_http_url`,
  `test_oembed_strips_javascript_scheme`, `test_color_returns_empty_for_non_hex`,
  `test_color_preserves_valid_hex`, `test_number_switch_range_pass_through_untouched`,
  `test_unrecognised_type_defaults_to_sanitize_text_field`.
- **Nested-depth parity (load-bearing)**: `test_children_depth_parity`,
  `test_sections_depth_parity`, `test_tabs_depth_parity`, `test_repeater_depth_parity`,
  plus `test_deeply_nested_tabs_then_children_parity`. Each plants the identical malicious
  wysiwyg payload at depth and asserts `assertSame` against the top-level neutralized
  reference (`topLevelWysiwygResult()`) — proving depth-invariant neutralization.
- **Compound sub-field descent**: `test_compound_link_url_and_title_descent` (url →
  `esc_url_raw` empty, label → tags stripped, `target`/`type` enums preserved),
  `test_compound_address_string_sanitized_numbers_pass_through` (lat/lng floats
  untouched), `test_compound_image_url_keys_use_esc_url_raw` (id passes through).
- **Orphan-skip**: `test_orphan_instance_left_untouched` (unmatched handle's malicious
  values preserved verbatim).
- **Non-string / multi-value leaves**: `test_multi_select_array_maps_over_string_elements`,
  `test_multi_checkbox_array_does_not_fatal`, `test_gallery_array_of_ids_passes_through`,
  `test_block_padding_numeric_map_passes_through`.
- **Empty / malformed input**: `test_empty_data_returns_empty`,
  `test_empty_config_leaves_data_untouched`, `test_missing_values_key_on_instance_does_not_fatal`,
  `test_scalar_where_structure_expected_left_untouched`, `test_field_absent_from_data_is_skipped`.

## Deviations

None.

## Coordination notes

- **Interface assumption for rsh-2-2 (the wiring task).** rsh-2-2 must (a) apply the
  `current_user_can('unfiltered_html')` gate at each callsite and skip the call when the
  user is trusted; (b) pass the values-map + config-fields shapes described under
  "Entry-point signature" above — byte-identical to how `remapFields`/`descendFields`
  receive data + config. The three named callsites (`PostMeta::save`, `writePostData`
  apply/apply-all, pro `GlobalSectionsRepository::create`/`update`) are recorded in the
  class docblock.
- **Benign non-sanitization edge (surfaced, intentional).** Data whose stored shape
  contradicts its config type (e.g. a raw string where a `sections`/`tabs` array is
  expected) is left untouched. This is safe because the render descent (`descendFields`)
  applies the same `is_array` guard and never emits such a value. rsh-2-2's browser
  reality-test should still confirm end-to-end that no such path reaches output.

## Lessons applied

- **`section-callsites-must-mirror-reconciliations-recursive-descent` (w5)** — `sanitize()`
  recurses the config tree by discriminator in `reconcileFields`' exact branch order and
  never enumerates section locations; a `test_deeply_nested_tabs_then_children_parity`
  case exercises a tabs→children nesting permutation to prove the descent is
  location-agnostic.
- **`shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (w3)** —
  factored as one shared helper in the free plugin (N=3 callsites); the class docblock
  names the three rsh-2-2 wiring sites so the next maintainer doesn't re-derive the
  factoring decision.
- **`premium-suite-default-test` (w2)** — validated with `make test`, which runs both
  suites (`WP_TESTS_LOAD_SEK_PRO=1`); premium stayed green.
- **`test-failures-never-out-of-scope` (w5)** — both suites green with zero new failures;
  the single pre-existing skip is unrelated (not introduced by this diff).
- **`handoff-runtime-read` (w5)** — the entry-point signature and shapes are stated
  precisely here because rsh-2-2 reads this handoff to wire the callsites.
- **`cross-source-schema-parity` (w5)** — re-grepped the live `COMPOUND_OBJECT_TYPES` /
  `COMPOUND_ARRAY_TYPES` TS constants at recon time and mirrored them exactly in the PHP
  `COMPOUND_OBJECT_TYPES` / `PASS_THROUGH_TYPES` constants; confirmed byte-identical to
  the coverage-file snapshot (no drift).
