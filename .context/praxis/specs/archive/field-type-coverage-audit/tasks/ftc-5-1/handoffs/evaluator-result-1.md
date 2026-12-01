# Evaluator Result: ftc-5-1 — Migrate 11 premium field-type YAMLs from free to pro plugin directory

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  lint-config-field-types: passed
  browser: passed
  overall: passed
```

### Check Details

| Check | Status | Exit Code | Summary |
|-------|--------|-----------|---------|
| type-check | passed | 0 | `tsc -b --noEmit` — no type errors |
| lint | passed | 0 | `eslint .` — no lint errors |
| test | passed | 0 | 130 test files, 2035 tests — all passed |
| build | passed | 0 | Premium profile build; 45 output chunks, 3042 modules transformed |
| lint:config:field-types | passed | 0 | Two sequential invocations: 26/26 free-dir YAMLs passed, 12/12 pro-dir YAMLs passed |

### `lint:config:field-types` Script Audit

Read from `package.json` line 18:

```
"lint:config:field-types": "node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types && node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor-pro/configs/field-types"
```

- Free directory path: present (first) ✓
- Pro directory path: present (second) ✓
- Separator: `&&` (not `;` or `&`) ✓
- Two distinct invocations in output: confirmed ✓

Full lint:config:field-types output (two invocations):

```
> wp-component-editor@0.0.0 lint:config:field-types
> node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types && node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor-pro/configs/field-types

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

---

## Browser Scenario Results

### Docker Preflight

Both sites started and accessible:
- `make up SITE=free` → containers Running
- `make up SITE=premium` → containers Running
- `make isAccessible SITE=free` → OK: HTTP 200
- `make isAccessible SITE=premium` → OK: HTTP 200

### Scenario A — FREE Site (Negative Verification)

**URL tested**: `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=content-22.yaml` (section editor, via Sections list → Edit)

**Picker snapshot (field-type buttons present in free picker):**
```
Add Button Group, Add Calendar, Add Checkbox, Add Children, Add Color, Add Date Range,
Add Date & Time, Add Email, Add File, Add Gallery, Add Hidden, Add Image, Add Number,
Add Password, Add Radio, Add Range, Add Repeater, Add Sections, Add Select, Add Switch,
Add Tabs, Add Text, Add Textarea, Add Time, Add URL, Add WYSIWYG
```

(26 buttons — matching the 26 free-tier YAMLs exactly)

**Category buttons present in free picker:**
```
All, Color, Date & Time, Layout, Range, Selection, Text, WordPress Content, WordPress Media
```

**11 migrated field types — ABSENT verification:**

| Field Type | Label Expected Absent | Status |
|------------|----------------------|--------|
| post-object | Post Object | ABSENT ✓ |
| taxonomy | Taxonomy | ABSENT ✓ |
| user | User | ABSENT ✓ |
| menu | Menu | ABSENT ✓ |
| address | Address | ABSENT ✓ |
| map | Map | ABSENT ✓ |
| location | Location | ABSENT ✓ |
| link | Link | ABSENT ✓ |
| icon | Icon | ABSENT ✓ |
| block-padding | Block Padding | ABSENT ✓ |
| oembed | oEmbed | ABSENT ✓ |
| shortcode (sanity) | Shortcode | ABSENT ✓ |

Premium category buttons also absent: "Compound", "Icon", "WordPress Relational" — not present in free picker. Confirms cross-plugin loader is not sweeping pro directory on the free build.

**Representative free-tier types present:**
- Text ✓, Email ✓, Switch ✓, Range ✓, Sections ✓

**Admin notices:** None. No WCE field-type load error banners on the config-editor page. Page body text searched for "error", "notice", "warning", "field.type.load" — only WordPress core media library JS variables returned, no WCE-specific notices.

**Screenshot**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/free-picker-absence.png`
**No-notices screenshot**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/free-no-notices.png`

**Scenario A verdict: PASSED** — all 11 migrated types absent, shortcode absent, no error notices.

---

### Scenario B — PREMIUM Site (Positive Verification)

**URL tested**: `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config` → Edit first section → Insert component at position 1

**Picker snapshot (all field-type buttons in premium picker):**
```
Add Button Group, Add Calendar, Add Checkbox, Add Children, Add Color, Add Date Range,
Add Date & Time, Add Email, Add File, Add Gallery, Add Hidden, Add Image, Add Number,
Add Password, Add Radio, Add Range, Add Repeater, Add Sections, Add Select, Add Switch,
Add Tabs, Add Text, Add Textarea, Add Time, Add URL, Add WYSIWYG,
Add Address, Add Block Padding, Add Icon, Add Link, Add Location, Add Map,
Add Menu, Add oEmbed, Add Post Object, Add Shortcode, Add Taxonomy, Add User
```

(38 total = 26 free + 12 premium)

**Category buttons present in premium picker:**
```
All, Color, Compound, Date & Time, Icon, Layout, Range, Selection, Text,
WordPress Content, WordPress Media, WordPress Relational
```

**11 migrated field types — PRESENT verification:**

| Field Type | Label | Status |
|------------|-------|--------|
| post-object | Add Post Object component | PRESENT ✓ |
| taxonomy | Add Taxonomy component | PRESENT ✓ |
| user | Add User component | PRESENT ✓ |
| menu | Add Menu component | PRESENT ✓ |
| address | Add Address component | PRESENT ✓ |
| map | Add Map component | PRESENT ✓ |
| location | Add Location component | PRESENT ✓ |
| link | Add Link component | PRESENT ✓ |
| icon | Add Icon component | PRESENT ✓ |
| block-padding | Add Block Padding component | PRESENT ✓ |
| oembed | Add oEmbed component | PRESENT ✓ |
| shortcode (pre-existing) | Add Shortcode component | PRESENT ✓ |

**Admin notices:** None. Premium site config-editor page loaded cleanly.

**Screenshot**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/premium-picker-presence.png`
**No-notices screenshot**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/premium-no-notices.png`

**Scenario B verdict: PASSED** — all 11 migrated types present, shortcode present, no error notices.

---

### Asymmetry Verdict

**`browser: pass`**

Scenario A passed (11 types absent from free picker, no notices) AND Scenario B passed (all 11 types present in premium picker, no notices). The free/pro split is correctly enforced — the migration's primary deliverable is verified.

---

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Free site login"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/free-no-notices.png"

  - description: "Free site field-type picker — 11 migrated types absent, 26 free-tier types present, no premium categories"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/free-picker-absence.png"

  - description: "Free site admin page — no error notices"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/free-no-notices.png"

  - description: "Premium site login"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/premium-no-notices.png"

  - description: "Premium site field-type picker — all 12 premium types present (11 migrated + shortcode), premium categories (Compound, Icon, WordPress Relational) visible"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/premium-picker-presence.png"

  - description: "Premium site admin page — no error notices"
    status: passed
    screenshot: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/screenshots/premium-no-notices.png"
```

---

## Phase 3: Qualitative Audit Results

### A.1 Git-History Preservation Audit

**Outcome: PASS (no finding)**

The generator's changes are staged but not yet committed (the orchestrator commits after evaluation). `git log --follow` on the new pro-directory paths returns empty by design — no committed history exists at those paths yet. The correct pre-commit check is `git diff --cached --name-status`, which shows:

```
R100  site/web/app/plugins/wp-component-editor/configs/field-types/address.yaml    site/web/app/plugins/wp-component-editor-pro/configs/field-types/address.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml  site/web/app/plugins/wp-component-editor-pro/configs/field-types/block-padding.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/icon.yaml       site/web/app/plugins/wp-component-editor-pro/configs/field-types/icon.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml       site/web/app/plugins/wp-component-editor-pro/configs/field-types/link.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/location.yaml   site/web/app/plugins/wp-component-editor-pro/configs/field-types/location.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/map.yaml        site/web/app/plugins/wp-component-editor-pro/configs/field-types/map.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/menu.yaml       site/web/app/plugins/wp-component-editor-pro/configs/field-types/menu.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/oembed.yaml     site/web/app/plugins/wp-component-editor-pro/configs/field-types/oembed.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml  site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/taxonomy.yaml   site/web/app/plugins/wp-component-editor-pro/configs/field-types/taxonomy.yaml
R100  site/web/app/plugins/wp-component-editor/configs/field-types/user.yaml       site/web/app/plugins/wp-component-editor-pro/configs/field-types/user.yaml
```

All 11 files show `R100` (100% rename similarity — no content modification). This confirms `git mv` was used. After the orchestrator commits, `git log --follow` will chain history correctly through the rename.

### A.2 Old-Approach Removal Sweep

**Outcome: PASS — no finding**

```
for name in post-object taxonomy user menu address map location link icon block-padding oembed; do
  rg -F "${name}.yaml" site/web/app/plugins/wp-component-editor/configs/field-types/ 2>/dev/null | head -1
done
```

Output: empty (zero matches for all 11 basenames in free directory).

Directory counts:
- Free: 26 YAMLs ✓ (expected 26)
- Pro: 12 YAMLs ✓ (expected 12)

No files were left behind or duplicated.

### A.3 `lint:config:field-types` Dual-Directory Script Audit

**Outcome: PASS — no finding**

Script value (from `package.json` line 18):
```
node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types && node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor-pro/configs/field-types
```

- Both directory paths present ✓
- Free directory first ✓
- Pro directory second ✓
- Separator is `&&` ✓ (not `;` or `&`)
- No extra paths or flags ✓
- Output shows two distinct invocations (first 26-file count, then 12-file count) ✓
- No out-of-scope edit to `scripts/lint-config.js` (the existing script binary was reused as-is) ✓

### A.4 Predecessor Output Integrity Audit

**Outcome: PASS — no finding**

`git diff HEAD -- site/web/app/plugins/wp-component-editor/includes/AdminPages.php` → empty output (no changes).
`git diff --cached -- site/web/app/plugins/wp-component-editor/includes/AdminPages.php` → empty output.

Functions verified present and unmodified:
- `loadFieldTypes()` — present, still sweeps free unconditionally + pro conditional on `isPremiumPluginActive()` ✓
- `scanFieldTypesDirectory()` — present, returns `['results', 'errors']` tuple ✓
- `renderFieldTypeLoadErrors()` — present, screen-gates to config-editor pages ✓
- `$fieldTypeLoadErrors` instance property — present ✓

Architecture diagram `.context/praxis/diagrams/architecture/field-type-addition-surface.md`:
- `git diff HEAD -- .context/praxis/diagrams/architecture/field-type-addition-surface.md` → empty ✓
- `S5_pro` node present: "Premium field type: premium field types' YAMLs live in wp-component-editor-pro/configs/field-types/, NOT in the free plugin's directory." ✓

The diff was YAML files + package.json only, as specified.

### A.5 Spec Acceptance Closure (AC #6)

**Verdict: MET**

AC #6 from spec.md:
> "All 11 premium field-type YAMLs (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) live in `wp-component-editor-pro/configs/field-types/`. Verified via `ls` AND via agent-browser (absent from free picker, present from premium picker)."

Evidence:
1. `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/` → 12 entries: address.yaml, block-padding.yaml, icon.yaml, link.yaml, location.yaml, map.yaml, menu.yaml, oembed.yaml, post-object.yaml, shortcode.yaml, taxonomy.yaml, user.yaml ✓
2. Scenario A screenshot confirms all 11 absent from free picker ✓
3. Scenario B screenshot confirms all 11 present in premium picker ✓

All three sub-elements pass. AC #6: MET.

### A.6 Spec Assumptions A4 and A7 Follow-Up

**Outcome: PASS — no discrepancy**

**A4 re-run (hardcoded-path grep):**
```
rg -F "configs/field-types/" tests/ src/ cli/ scripts/ site/web/app/plugins/ 2>/dev/null
```

Independent output:
```
src/types/index.ts: * `configs/field-types/`. Each field-type YAML describes a meta-field:
src/types/index.ts: * # configs/field-types/text.yaml
site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json: "description": "Configuration for a single field type, parsed from a YAML file in `configs/field-types/`..."
site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php: * Each field type has its own purpose-built form in configs/field-types/{type}.yaml.
site/web/app/plugins/wp-component-editor/includes/AdminPages.php:     * bundled `configs/field-types/` directory, merged with any premium
site/web/app/plugins/wp-component-editor/includes/AdminPages.php:        return dirname(__DIR__) . '/configs/field-types/';
site/web/app/plugins/wp-component-editor/includes/AdminPages.php:        return WP_PLUGIN_DIR . '/wp-component-editor-pro/configs/field-types/';
site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php:     * plugin's bundled configs/field-types/ directory.
site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php:        $ftDir = $tmpDir . '/configs/field-types/';
site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php: * touches the real configs/field-types/ directory.
```

Matches generator's reported output exactly. All hits are generic directory references or legitimate loader paths. No specific filename hits for any of the 11 migrated files. A4 resolution: zero action required ✓

**A7 re-run (React-side filter grep):**
```
rg -F "fieldTypes" src/admin/ 2>/dev/null
```

Output: empty (zero hits)

Matches generator's reported output exactly. No React-side filter gates premium field types in `src/admin/`. A7 resolution: no React-layer update required ✓

Both assumption outputs are present in the generator's handoff and match independent re-runs. Documentation step has the verified data it needs.

### A.7 No-Playwright-Spec-Authored Audit

**Verdict: PASS**

```
git diff --cached -- tests/e2e/ | head -5  →  (empty output)
git diff HEAD -- tests/e2e/ | head -5       →  (empty output)
```

No `.spec.ts` files in the staged diff. No new or modified Playwright artefacts. The `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4) was respected — browser verification was performed via agent-browser only, as prescribed.

### Pattern Consistency Spot-Check

All 11 migrated YAMLs and the pre-existing shortcode.yaml were checked for category values by the generator. All categories (`WordPress Relational`, `Compound`, `Icon`, `WordPress Content`) appear in the canonical list. No off-list categories detected. (Informational — not blocking for ftc-5-1.)

### Cross-Plugin Hook Contract Preservation

```
rg -n "is_plugin_active|plugins_loaded" site/web/app/plugins/wp-component-editor/includes/
```

Output:
```
MetaBox.php:44:        $isPremiumActive = is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php');
AdminPages.php:408:    $isPremiumActive = is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php');
AdminPages.php:472:    if (!function_exists('is_plugin_active')) {
AdminPages.php:681:    return is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php');
```

These are the same pre-migration loader references. No new matches introduced. Generator did not modify loader/bootstrap code. ✓

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All mechanical checks passed (exit 0). The dual-site browser scenario passed asymmetrically — the 11 migrated field types are absent from the free picker and present in the premium picker. No qualitative findings of Medium or higher severity. AC #6 is MET. The migration is complete and correct.
