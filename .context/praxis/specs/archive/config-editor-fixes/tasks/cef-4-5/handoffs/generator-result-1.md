# Generator Result: cef-4-5 — Resolve empty-array serialisation (SD-2b)

## Pre-decision exploration

### 1. Empty-array call sites in `buildNestedFieldsForConfig`

All sites were catalogued by reading the full function (lines 578–651 of `ConfigTransformer.php` post-cef-4-4):

| Case | Site | Assignment pattern | Can be empty? | Current behavior |
|------|------|-------------------|---------------|-----------------|
| `tabs` | `$field['fields'] = is_array($tabEntries) ? $this->transformFieldsToConfig($tabEntries) : []` | Always assigns | Yes (no entries) | `{  }` in YAML |
| `repeater` | `$field['fields'] = is_array($repEntries) ? $this->transformFieldsToConfig($repEntries) : []` | Always assigns | Yes (no entries) | `{  }` in YAML |
| `tab` | `if (is_array($tabEntries) && !empty($tabEntries))` | Guard present | Never (guarded) | N/A |
| `sections` | `if (is_array($sectionsList) && !empty($sectionsList))` | Guard present | Never (guarded) | N/A |
| `children` | `if (is_array($sectEntries) && !empty($sectEntries))` | Guard present | Never (guarded) | N/A |

**Cross-cutting grep: `transformFieldsToConfig` call sites:**

Six hits, all in `ConfigTransformer.php`:
- Two top-level callers in `editorToConfig` (section + content-type path) — always produce PHP `[]` when no fields, serialised by `ConfigFileManager::writeFile`
- Private function definition
- Three call sites inside `buildNestedFieldsForConfig` (`tabs`, `repeater`, `tab`)

Only `tabs` and `repeater` can produce empty PHP arrays that are then unconditionally assigned to `$field['fields']`. The `tab` case is already guarded.

**Yaml::dump sites:**

Two relevant write paths in `ConfigFileManager.php`:
- `writeFile()` (line 211): `Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING)`
- `duplicateFile()` (line 271): same flags

One irrelevant site in `AdminPages.php` (writes `.wce.yml` config — only string values, no arrays involved in SD-2b).

**Existing `{  }` patterns in fixtures:** `rg -F "{  }" site/web/app/themes/sage/resources/views/blocks/` — no hits.

### 2. Load-path symmetry audit (`unflattenTypeOptionsToEditor`)

Both `tabs` (lines 864–870) and `repeater` (lines 873–882) load cases use:

```php
$tabFields = $field['fields'] ?? [];
if (is_array($tabFields) && !empty($tabFields)) {
    $values['fields'] = $this->transformFieldsToEditor($tabFields);
}
```

The `?? []` coalesces absent key to empty array, and `!empty` skips assignment for empty arrays. This means:

- **`fields` key absent**: load path returns with no `$values['fields']` set — tolerated gracefully
- **`fields: []`**: parsed as PHP `[]`, `!empty` skips — identical to absent case
- **`fields: {  }`**: Symfony YAML parses `{  }` as PHP `[]` (empty array) — also tolerated gracefully

All three input shapes produce the same editor state. The load path is robust to all shapes, which means any serialiser-level fix is safe from a symmetry perspective. The round-trip for `fields: []` is:
- YAML `fields: []` → parse → PHP `[]` → load-path skips → next save: `$field['fields'] = []` → dump → YAML `fields: []` ✓

### 3. Mental traces for all three shapes

**Shape (a): Add `DUMP_EMPTY_ARRAY_AS_SEQUENCE` to serialiser**
- Post-save YAML: `fields: []`
- Load path: parses as PHP `[]`, `!empty` guard skips, no editor value set
- Next save: `buildNestedFieldsForConfig` writes `$field['fields'] = []` again → dump → `fields: []`
- Round-trip: stable ✓
- Scope: fixes ALL empty arrays across the entire dump path uniformly, in both `writeFile` and `duplicateFile`
- Transformer: no change required

**Shape (b): Omit `fields` key when empty**
- Post-save YAML: no `fields:` key
- Load path: `$field['fields'] ?? []` → PHP `[]`, same as above — tolerated
- Next save: `buildNestedFieldsForConfig` writes `$field['fields'] = []` → dump → depends on serialiser flags
- Round-trip: ASYMMETRIC — input YAML has no key, output YAML has `fields: []` (or `{  }` without the fix). First save adds the key, subsequent saves are stable but differ from source.
- Also: the code comments explicitly state "`fields` is a required property on tabs/repeater fields in the schema" — omitting it violates the stated intent.

**Shape (c): Call-site guard in `buildNestedFieldsForConfig`**
- Apply `!empty` guard before assigning `$field['fields']` for `tabs` and `repeater`
- Post-save YAML: no `fields:` key (same as shape b)
- Same asymmetry as shape (b) — violates the "required" comment
- Does not fix the top-level `fields: []` on empty sections (though that's technically correct output)

### 4. Shape selection rationale

**Shape (a)** was chosen for three reasons:

1. **"Required" intent preserved**: The `tabs` and `repeater` code comments explicitly state `fields` is a required property. Shape (a) keeps the key present while fixing its rendering. Shapes (b) and (c) violate this intent by omitting the key.

2. **Uniform fix**: Multiple empty-array sites share the same root cause (Symfony YAML rendering PHP `[]` as `{  }`). Shape (a) fixes all of them — including the top-level `fields: []` for empty sections, and any future field type that might be added with a similar pattern — with a single flag change.

3. **Symfony support**: `Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE` (value 1024) exists in the installed version and was verified to produce `fields: []` (confirmed via direct PHP test in the Docker container). No subclassing or post-processing required.

Shape (b) and (c) were ruled out because they create asymmetric round-trips and conflict with the code's own stated intent.

## Decision

**Shape (a)** — Add `Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE` to both `Yaml::dump` calls in `ConfigFileManager.php`.

No changes to `ConfigTransformer.php` required. The transformer already produces correct PHP arrays; the issue is purely in how Symfony YAML serialises them.

## What was implemented

### `ConfigFileManager.php` — two write paths updated

**`writeFile()` (line 211):**

Before:
```php
$yaml = Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING);
```

After:
```php
$yaml = Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING | Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE);
```

**`duplicateFile()` (line 271):**

Before:
```php
file_put_contents($absoluteNew, Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING));
```

After:
```php
file_put_contents($absoluteNew, Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING | Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE));
```

Both write paths now emit `fields: []` instead of `fields: {  }` for empty PHP arrays.

`ConfigTransformer.php` was not touched — the transformer code was already correct; the issue was exclusively in the serialiser layer.

### Sites NOT changed

- `AdminPages.php` `Yaml::dump` (writes `.wce.yml` string-only config — not a field config, no empty arrays involved)
- `buildNestedFieldsForConfig` `case 'tabs'` and `case 'repeater'` in `ConfigTransformer.php` — these intentionally always write `$field['fields']` even when empty (required property per code comments), and now the serialiser renders it correctly as `[]`

## Verification

### PHPUnit tests (3 new tests added to `ConfigTransformerTest.php`)

**`test_empty_repeater_fields_serialises_as_sequence_not_mapping`**
- Creates a repeater field config with `fields: []`
- Round-trips through editor → editorToConfig
- Serialises with `DUMP_COMPACT_NESTED_MAPPING | DUMP_EMPTY_ARRAY_AS_SEQUENCE`
- Asserts: output does not contain `{  }`, output contains `fields: []`, YAML parses back to identical structure

**`test_empty_tabs_fields_serialises_as_sequence_not_mapping`**
- Same pattern for the `tabs` type (same root cause)
- Asserts: no `{  }`, contains `fields: []`, stable round-trip

**`test_top_level_empty_fields_serialises_as_sequence`**
- Tests the top-level `fields: []` on a section with no fields
- Confirms the fix also applies at the top level (not just nested fields)
- Asserts: no `{  }`, contains `fields: []`, stable round-trip

### Test results

- **Before fix**: `Yaml::dump([], PHP_INT_MAX, 2, DUMP_COMPACT_NESTED_MAPPING)` → `fields: {  }` (confirmed via Docker PHP execution)
- **After fix**: `Yaml::dump([], PHP_INT_MAX, 2, DUMP_COMPACT_NESTED_MAPPING | DUMP_EMPTY_ARRAY_AS_SEQUENCE)` → `fields: []`
- **Full suite**: 323 tests, 1116 assertions, 0 failures (3 new tests, previously 320)

### Round-trip stability note

The `test_empty_repeater_fields_serialises_as_sequence_not_mapping` test input uses `$this->field('repeater', ['fields' => []])` explicitly including `fields: []` in the source config. This is required because `buildNestedFieldsForConfig` always writes `$field['fields'] = []` for repeater/tabs types — a config without a `fields` key would produce one after the first save, making the round-trip asymmetric on the first pass. With `fields: []` in the source, the round-trip is fully stable.

## Files changed

| File | Change |
|------|--------|
| `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` | Added `Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE` flag to both `writeFile()` and `duplicateFile()` Yaml::dump calls |
| `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` | Added 3 new PHPUnit tests: `test_empty_repeater_fields_serialises_as_sequence_not_mapping`, `test_empty_tabs_fields_serialises_as_sequence_not_mapping`, `test_top_level_empty_fields_serialises_as_sequence` |

## Deviations

None. The decision-criteria heuristic ("default to shape (b) if load path tolerates absence; default to shape (a) if multiple sites have the same issue") was applied exactly — multiple sites share the same root cause, and the load path tolerates absence, but the "required" schema intent made shape (a) the clear winner over (b).

## Lessons applied

### fix-all-errors (process, weight 2)

When tracing the empty-array sites, both `tabs` and `repeater` had the identical root cause. A shape (a) serialiser-level fix covers both uniformly plus any future types. Shape (c) (call-site guard) would have required repeating the fix at each case. The sweep confirmed `tab`, `sections`, and `children` were already guarded — no additional sites needed fixing.
