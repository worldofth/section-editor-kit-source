# Generator Result — ftc-5-1 (Iteration 1)

## What Was Implemented

Eleven premium field-type YAML files were migrated from the free plugin's `configs/field-types/` directory to the pro plugin's `configs/field-types/` directory using `git mv` (preserving rename-detection history). The free plugin's directory now holds 26 YAMLs (down from 37); the pro plugin's directory now holds 12 YAMLs (the 11 migrated files plus the pre-existing `shortcode.yaml`). No content edits were made to any YAML during the migration.

The `lint:config:field-types` script in `package.json` was extended from a single invocation (scanning only the free directory) to a chained `&&` invocation that scans both the free and pro directories in sequence. This ensures that `npm run lint:config:field-types` validates all 38 field-type YAMLs (26 free + 12 pro) and fails if either directory has schema-invalid files.

## Files Changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/taxonomy.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/taxonomy.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/user.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/user.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/menu.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/menu.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/address.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/address.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/map.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/map.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/location.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/location.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/link.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/icon.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/icon.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/block-padding.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/oembed.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/oembed.yaml` — renamed (git mv)
- `/data/projects/wp-component-editor/package.json` — `lint:config:field-types` script extended to chain two invocations: free directory first, pro directory second, both using `&&` so a failure in either aborts with non-zero exit

## Pre-Migration Audit Results

### Audit 1 — Hardcoded-path grep (resolves assumption A4)

Command run:
```
rg -F "configs/field-types/" tests/ src/ cli/ scripts/ site/web/app/plugins/ 2>/dev/null
```

Output:
```
src/types/index.ts: * `configs/field-types/`. Each field-type YAML describes a meta-field:
src/types/index.ts: * # configs/field-types/text.yaml
site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json:      "description": "Configuration for a single field type, parsed from a YAML file in `configs/field-types/`. ..."
site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php:     * plugin's bundled configs/field-types/ directory. Verifies the returned
site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php:        $ftDir = $tmpDir . '/configs/field-types/';
site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php: * touches the real configs/field-types/ directory.
site/web/app/plugins/wp-component-editor/includes/AdminPages.php:     * bundled `configs/field-types/` directory, merged with any premium
site/web/app/plugins/wp-component-editor/includes/AdminPages.php:        return dirname(__DIR__) . '/configs/field-types/';
site/web/app/plugins/wp-component-editor/includes/AdminPages.php:        return WP_PLUGIN_DIR . '/wp-component-editor-pro/configs/field-types/';
site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php: * Each field type has its own purpose-built form in configs/field-types/{type}.yaml.
```

**Classification**: All hits are generic directory references — no file specifically names any of the 11 migrated basenames. Specifically:

- `src/types/index.ts` — JSDoc comment citing the directory generically and an example using `text.yaml` (a free-tier file, stays). No In-Scope Override needed.
- `schemas/field-type.schema.json` — Description field in the generated schema, citing the directory generically. The schema is location-independent; no update needed.
- `AdminPagesTest.php` — Uses `$tmpDir . '/configs/field-types/'` (a temporary test directory, not the live free-plugin directory). No specific file from the 11 is referenced. No In-Scope Override needed.
- `AdminPagesFieldTypeLoaderTest.php` — Comment saying it avoids touching the real directory. No specific file referenced. No In-Scope Override needed.
- `AdminPages.php` — The two loader paths (`dirname(__DIR__) . '/configs/field-types/'` and `WP_PLUGIN_DIR . '/wp-component-editor-pro/configs/field-types/'`) are the PHP loader's legitimate sweep targets, exactly as described in the prompt. These are correct and stay unchanged.
- `ConfigTransformer.php` — Comment citing the directory generically. No update needed.

**A4 resolution**: Zero hits reference any of the 11 specific filenames. No In-Scope Override fixes were required.

A secondary sweep confirmed zero hardcoded hits for any of the 11 file paths `field-types/<name>.yaml` across all four search roots:
```
rg -F "field-types/post-object.yaml" tests/ src/ cli/ scripts/ site/web/app/plugins/  → 0 hits
(repeated for all 11 names — all returned 0 hits)
```

### Audit 2 — React-side filter grep (resolves assumption A7)

Command run:
```
rg -F "fieldTypes" src/admin/ 2>/dev/null
```

Output: (empty — zero hits)

**A7 resolution**: No React-side filter gates premium field types in `src/admin/`. The picker UI consumes whatever the PHP loader provides via bootstrapped data. The YAML migration alone is sufficient; no React-layer update required. No blocking discovery.

## Verification Sweep Results

### Step 4 — Old approach removal verification

Command run:
```
for name in post-object taxonomy user menu address map location link icon block-padding oembed; do
  rg -F "${name}.yaml" site/web/app/plugins/wp-component-editor/configs/field-types/ 2>/dev/null | head -1
done
```

Output: (empty — zero hits)

Zero matches in the free directory for all 11 basenames. Per the `refactors-replace` discipline: zero matches is the success signal.

### "What Stays" verification — pro directory listing

```
ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/
```

Output:
```
address.yaml
block-padding.yaml
icon.yaml
link.yaml
location.yaml
map.yaml
menu.yaml
oembed.yaml
post-object.yaml
shortcode.yaml
taxonomy.yaml
user.yaml
```

12 entries (shortcode.yaml pre-existing + 11 migrated files). Confirmed.

### Directory count sanity check

- Free directory: 26 YAMLs (down from 37)
- Pro directory: 12 YAMLs (up from 1)

Both match the expected counts from the task prompt.

### lint:config:field-types validation

```
npm run lint:config:field-types
```

Output:
```
✓ button-group.yaml  ✓ calendar.yaml  ✓ checkbox.yaml  ✓ children.yaml
✓ color.yaml  ✓ date-range.yaml  ✓ datetime.yaml  ✓ email.yaml
✓ file.yaml  ✓ gallery.yaml  ✓ hidden.yaml  ✓ image.yaml
✓ number.yaml  ✓ password.yaml  ✓ radio.yaml  ✓ range.yaml
✓ repeater.yaml  ✓ sections.yaml  ✓ select.yaml  ✓ switch.yaml
✓ tabs.yaml  ✓ text.yaml  ✓ textarea.yaml  ✓ time.yaml
✓ url.yaml  ✓ wysiwyg.yaml

26 files checked, 26 passed, 0 failed

✓ address.yaml  ✓ block-padding.yaml  ✓ icon.yaml  ✓ link.yaml
✓ location.yaml  ✓ map.yaml  ✓ menu.yaml  ✓ oembed.yaml
✓ post-object.yaml  ✓ shortcode.yaml  ✓ taxonomy.yaml  ✓ user.yaml

12 files checked, 12 passed, 0 failed
```

Total exit code: 0.

## Category Naming Consistency

The `category` fields for all 11 moved YAMLs and the pre-existing `shortcode.yaml`:

| File | Category |
|------|----------|
| post-object.yaml | `WordPress Relational` |
| taxonomy.yaml | `WordPress Relational` |
| user.yaml | `WordPress Relational` |
| menu.yaml | `WordPress Relational` |
| address.yaml | `Compound` |
| map.yaml | `Compound` |
| location.yaml | `Compound` |
| link.yaml | `Compound` |
| icon.yaml | `Icon` |
| block-padding.yaml | `Compound` |
| oembed.yaml | `WordPress Content` |
| shortcode.yaml (pre-existing) | `WordPress Content` |

All categories (`WordPress Relational`, `Compound`, `Icon`, `WordPress Content`) appear in the canonical category list from the task prompt. No off-list categories detected. No pre-existing category drift to flag.

## Deviations

None. The pre-migration audits surfaced no In-Scope Override fixes (A4: zero specific-filename hits; A7: zero React-side filter). All 11 git mv operations succeeded on first attempt with `R` rename detection. The package.json edit applied cleanly. The lint:config:field-types dual-invocation run passed 38/38 YAMLs. No scaffolding signals (TODO/FIXME markers, conditional branches on YAML location) were discovered.

## Coordination Notes

None. This task touches only YAML files and `package.json`. No sibling task files were modified. The cross-plugin loader in `AdminPages.php` is unchanged — the existing `loadFieldTypes()` sweep of both directories handles the new distribution transparently without any PHP change.

## Lessons Applied

### `refactors-replace` (weight 4)

Applied in full. The 11 YAMLs were moved — not copied — from the free directory to the pro directory. After the 11 `git mv` operations, `git status --short` showed exactly 11 `R` (renamed) entries and zero `D`/`A` pairs (confirming no content modification and no duplicate creation). The Step 4 verification sweep (`rg -F "${name}.yaml" site/web/app/plugins/wp-component-editor/configs/field-types/`) returned empty output for all 11 names — the old approach is gone. The pro directory now exclusively holds all 12 premium YAMLs. The lesson's cross-task contract-shift extension does not fire here (the predecessor `ftc-2-1` shipped a prevention diagram, not interim scaffolding against a transient contract), consistent with the lesson's "likely does NOT fire" assessment in the task prompt.

### `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)

Applied via the two prescribed pre-migration audits (A4 and A7). Audit A4 (hardcoded-path grep) returned zero specific-filename hits — no test or fixture hardcoded the old free-directory location for any of the 11 files, so no In-Scope Override fix was required. Audit A7 (React-side filter grep) returned empty output — no React-layer filter conditions premium field types, so no architectural escalation was triggered. Both resolution outcomes (no action needed) are recorded explicitly rather than silently omitted. The lesson's "Counter-examples clause" (architectural changes warrant escalation) was not engaged.

### `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)

Considered; no scaffolding signals discovered. Specifically: no TODO/FIXME marker naming the migration was found in any reference file; no conditional branch in any PHP or TypeScript file branches on whether a YAML is in the free vs pro directory; no test fixture carries an annotation such as `// scaffolded against free-dir location pending migration`. The prompt's three concrete signal types were all absent. Recorded explicitly per the lesson's "explicit acknowledgement satisfies the lesson-alignment discipline" guidance.

### `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)

Applied by not authoring any Playwright spec. The browser verification (dual-site agent-browser scenario confirming the 11 premium field types appear on the premium site and absent on the free site, and that no admin-notice errors surface on either) is the evaluator's responsibility, executed via agent-browser against the live Docker sites. No Playwright spec extension was authored for the migrated field types — those belong to Phase 8 (`ftc-8-1` / `ftc-8-2`) deliverables and are explicitly outside this task's scope.
