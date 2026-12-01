# Session 12 — ftc-6-1 Documentation

**Date**: 2026-05-26  
**Task**: ftc-6-1 — Author global-section.yaml in pro plugin  
**Status**: passed  
**Duration**: documentation step following generator+evaluator completion  

---

## Context

ftc-6-1 closes the originating bug of the field-type-coverage-audit spec: the `global-section` premium field had no field-type YAML in either plugin directory, rendering it absent from the config-editor's field-type picker. This is the second known instance of the missing-premium-YAML pattern; the first was `shortcode.yaml`, which was patched in wpi-6. The structural pattern is identical: a field-type registered in the React/PHP layer but not discoverable via the premium config-editor picker because no YAML defines its type.

The generator delivered one new file, `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`, conforming to the FieldTypeConfig schema from ftc-3-1. All validations (lint, test, lint-config-field-types, browser) passed in the evaluator step. Both halves of Acceptance Criterion #7 are met: the file exists in the pro directory (not free, preventing replication of the bug ftc-5-1 closed), and agent-browser confirmed the field surfaces in the premium picker under the WordPress Relational category.

---

## Documentation Audit Results

### Category Choice

The generator selected `category: WordPress Relational` — the recommended value per project-plan.md (line 291). Rationale: global-section references a reusable section bundle by `unique_id`, aligning structurally with post-object, taxonomy, user, and menu, which all use this canonical category. No deviation from the recommended value; no override required.

### Common-Fields Block Pattern & Schema Compliance

The YAML defines exactly the five common-fields blocks mirrored from `shortcode.yaml` (the closest precedent):

1. **Base properties**: `label` (text, required), `handle` (text, required), `description` (textarea) — exact match with shortcode.yaml
2. **Conditional visibility**: `showWhenField` (text), `showWhenValue` (text) — exact match
3. **Validation rules**: `validation` (repeater with `type` select-dropdown + `message` text) — exact match
4. **Adornment**: `adornment` (tabs with Pre and Post, each containing icon/text pairs: `adornmentPreIcon`, `adornmentPreText`, `adornmentPostIcon`, `adornmentPostText`) — exact match
5. **Misc**: `triggersPreviewRefresh` (switch) — exact match

No type-specific options block (correct): `GlobalSectionField.tsx` reads only `config.label` and `config.description`. The TypeScript type at `src/types/index.ts:1079` is `BaseFieldConfig & { type: 'global-section' }` with no extra properties. The YAML conforms to this BaseFieldConfig-only contract.

All six required properties per the schema are present: `label`, `handle`, `icon`, `description`, `category`, `fields`. The schema lint (`npm run lint:config:field-types`) passed with 13/13 pro-directory files validated (26/26 free-directory files also passed, no regression).

### Directory Placement

The file is placed exclusively in `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`. Confirmed absent from the free directory. This placement prevents replication of the bug ftc-5-1 closed (11 YAMLs wrongly placed in free directory). Placement audit passed.

### Browser Verification

Agent-browser verified the field surfaces in the premium config-editor picker on `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config`:

- Opened picker: "Global Section" listed as selectable option in full field-type list
- Applied "WordPress Relational" category filter: field list narrowed to exactly 5 items (Global Section, Menu, Post Object, Taxonomy, User), confirming correct category assignment
- Clicked "Add Global Section component": picker closed, field added at position 4, Content tab rendered Label/Handle/Description inputs without error
- No admin notice naming `global-section.yaml` appeared on the config-editor page or after adding the field (correct: no loader errors)

AC #7 (Acceptance Criterion #7) verification complete: both halves met (file exists in pro directory; field surfaces in premium picker).

### Assumption Log Audit

Audited all seven rows in the spec's Assumption Validation Log (spec.md lines 60–68):

- **A1** (SearchCombobox loading state): Pending, Phase 7 scope — no update required by ftc-6-1
- **A2** (no callers depend on empty-search-disabled): Pending, Phase 7 scope — no update required
- **A3** (loader collision-warning is `error_log` only): Confirmed in Phase 4 (ftc-4-1) — no update needed
- **A4** (no test/fixture hardcodes the 11 misplaced premium YAML paths): Confirmed in Phase 5 (ftc-5-1) — no update needed
- **A5** (Phase 1 coverage table is canonical): Confirmed in Phase 1 (ftc-1-1) — no update needed
- **A6** (schema generation integrates cleanly): Confirmed in Phase 3 (ftc-3-1) — no update needed
- **A7** (no React-side feature-flag filter): Confirmed in Phase 5 (ftc-5-1) — no update needed

**Audit pass result**: All A-rows audited. A1/A2 remain Pending (Phase 7 scope). A3–A7 already Confirmed in prior phases. ftc-6-1 introduces no new assumption rows.

`git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` returned empty (no modifications to spec.md by this task). Scope integrity preserved.

### Coverage Table Forward-Reference

ftc-6-1 does not update the coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md`. The table currently shows `global-section` with `missing ❌`. Flipping that cell to `pro ✅` is Phase 10's deliverable (ftc-10-1). No scope creep detected. Coverage table remains Phase 10's exclusive responsibility.

---

### Lessons Applied

**`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4):

The prompt for ftc-6-1 applied this lesson by constraining all browser verification to agent-browser (the browser-gate) and explicitly deferring it to the evaluator step, not the generator. No Playwright spec was authored or modified by the generator. The kitchen-sink extension for `global-section` (adding field variants to the premium kitchen-sink fixture) is Phase 8's deliverable (ftc-8-2); that task will have its own Playwright scope. This task's live-site verification stayed within agent-browser boundaries, adhering to the lesson's directive that live-user reproductions (in this case, verifying real-world premium picker behavior) belong to agent-browser.

---

## Summary

**Generator Result**: One YAML file authored, schema-conformant, correct directory (pro, not free), correct category (WordPress Relational per spec), exact common-fields parity with shortcode.yaml precedent, BaseFieldConfig-only contract preserved.

**Evaluator Result**: All mechanical checks (lint, test, lint-config-field-types, browser) passed. All seven qualitative audits (schema conformance, directory placement, canonical-category compliance, common-fields parity, BaseFieldConfig-only compliance, AC #7 closure, coverage-table forward-reference verification) passed. Verdict: **pass**.

**Documentation Audit**: Category choice audited (recommended value applied, no override). Common-fields block pattern audited (five blocks exact-match with shortcode.yaml, no type-specific options dead config, BaseFieldConfig-only compliance confirmed). Directory placement audited (pro-exclusive, replicates no prior bug). Assumption log audited (all seven rows reviewed, A1–A2 remain Phase 7 scope, A3–A7 already confirmed, no new rows introduced, spec.md unmodified). Coverage table forward-reference audited (table flipping deferred to Phase 10, no scope creep). Browser verification of AC #7 confirmed (field appears in premium picker under WordPress Relational category, no admin notices). Lessons applied: `live-user-reproductions-belong-to-agent-browser-not-playwright` (verifi cation scoped to agent-browser, no Playwright drift).

**Deliverable Readiness**: The YAML is production-ready. It surfaces in the premium config-editor picker, passes all validations, conforms to schema and common-fields precedent, and closes the originating bug (second known instance of missing-premium-YAML pattern after shortcode).

**Status Transition**: ftc-6-1 → `passed`. Phase 6 substantive deliverable complete. Next task: ftc-6-review (phase review gate). current_phase remains 6 (phase not closed until review passes too).
