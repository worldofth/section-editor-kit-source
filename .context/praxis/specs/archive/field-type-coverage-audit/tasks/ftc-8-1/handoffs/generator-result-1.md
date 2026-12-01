# Generator Result — ftc-8-1

## Outcome: PASS

All implementation targets completed. All validation gates passed.

## Changes Made

### 1. `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`
Extended from 3 fields (heading, body_text, button_label) to 30 fields. Added all 27 in-scope free-tier field types:
- Simple value: email, number, url, password, hidden
- Selection: select, radio, checkbox, switch, button-group
- Color: color
- Date/time: calendar, datetime, date-range, time
- Numeric range: range
- Media: image, file, gallery
- Rich text: wysiwyg
- Layout/compound: repeater, tabs, sections, children
- Phase-7.5 reclassified free: block-padding, link, icon

Key schema corrections applied during authoring (discovered via lint-config runs):
- `range` uses `options: { min, max, step }` not top-level keys
- `checkbox`/`select`/`radio`/`button-group` use `options: { options: [...] }` nested shape
- `children` uses `sections:` array (inline child section configs) not `fields:`
- `icon` requires `options: { svgPath, icons: [...] }` 
- `block-padding` requires `options: { breakpoints: [...], presets: [...] }`

### 2. `tests/e2e/free/kitchen-sink.spec.ts`
- Added `KITCHEN_SINK_FREE_YAML_PATH` constant
- Added **Chain 1.0** (Layer 0 structural fixture-coverage check): reads committed YAML and asserts all 27 `type: <handle>` markers present; uses `fs.readFileSync` — no network required
- Extended **Chain 4** `sectionValues` from 3 to 30 fields with type-correct values
- Extended **Chain 4 Layer-3** `toMatchObject` assertion to cover all 30 fields
- Extended **Chain 4.3** `sectionValues` to mirror Chain 4 (cross-source-schema-parity)

Key value-type decisions:
- `checkbox_field: ['feature_a', 'feature_b']` (string array via isMultiValueField)
- `switch_field: 'true'` (string, not boolean — consistent with existing hidden-input serialisation)
- `gallery_field: [] as unknown[]`, `sections_field: [] as unknown[]`, `children_field: [] as unknown[]`
- `image_field: null`, `file_field: null` (no real media in e2e fixtures)
- `tabs_field: { __kind: 'tabs', overview_tab: { summary: '...' }, details_tab: { detail_text: '...' } }` (TaggedTabsValue shape)
- `block_padding_field: [{ breakpoint: 'mobile', start: '16px', end: '16px' }]`
- `link_field: { url: 'https://example.com', label: 'Click Here', target: '_self' }`
- `wysiwyg_field: 'Rich content for kitchen-sink round-trip.'` (plain text — avoids Blade double-encoding of HTML angle brackets)
- `repeater_field: [{ feature_title: 'Item One', feature_description: 'First description.' }]`

### 3. `tests/e2e/free/migrations-per-page.spec.ts` (pre-existing bug fixes)
Two pre-existing failures discovered and fixed per `test-failures-never-out-of-scope` rule:

**IFM-M2 fix**: The inline `readHiddenInputState` discriminator only handled the 2-key legacy shape `{ values, lostValues }`. HiddenInput.tsx emits a 3-key sentinel shape `{ $wceWrapper: true, values, lostValues }` when top-level lostValues are non-empty. Added Shape 1 sentinel handling before the legacy check, so the IFM-M2 test can correctly read the migrated value from `lostValues`.

**IFM-M3 fix**: Test asserted `not.toHaveProperty('newHandle')` but `newHandle` is a regular text field in `wce_e2e_test.yaml` and always reconciles as `''`. Changed to `expect(values['newHandle']).toBe('')` and `expect(values['massNewHandle']).toBe('')`.

## Validation Results

| Check | Result |
|---|---|
| `npm run lint:config` (theme YAMLs) | 11 passed, 0 failed |
| `npm run lint:config:field-types` | 29 + 10 files passed, 0 failed |
| `npm run type-check` | Pass (no errors) |
| `npm run lint` | Pass (no errors) |
| `npm test` | 2037 tests passed, 130 files |
| `npm run build:free` | Built in 2.91s, no errors |
| `kitchen-sink.spec.ts` (Playwright) | 11 passed, 2 skipped (premium-only) |
| `migrations-per-page.spec.ts` (Playwright) | 4 passed |

## Cleanup Invariant

- `site/web/app/mu-plugins/` — clean (no changes)
- `site/web/app/themes/` — clean (no changes)  
- Modified files: exactly the 3 expected test/fixture files

## Cross-Source Schema Parity

All 27 in-scope handles appear exactly once in `kitchen-sink-free.yaml` and at least 3× in `kitchen-sink.spec.ts` (Chain 1.0 + Chain 4 + Chain 4.3).

## Intentional Absences (from scope.md)

- `auto-uuid` — server-generated, non-interactive; correctly absent from fixture
- `migration-path` — internal plumbing field; correctly absent
- `section-picker` — premium-only; correctly absent from free kitchen-sink
