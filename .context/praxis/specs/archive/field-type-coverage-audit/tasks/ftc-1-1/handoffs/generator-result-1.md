# Generator Result — ftc-1-1 (Iteration 1)

## What Was Implemented

A new markdown reference document was authored at `.context/praxis/diagrams/architecture/field-type-coverage.md`. The file contains a 43-row × 11-column coverage table enumerating every member of the `FieldType` union (runtime count verified at 43 at task-execution time) against the full touchpoint surface. The runtime member count matched the task-creation-time expectation exactly — no deviation. The file follows the canonical architecture-diagram frontmatter shape with `type: reference` (the first `reference`-typed diagram in the project's architecture diagrams directory, which previously contained only `flowchart`-typed diagrams). The deliverable is the single new file; no source code was modified.

## Files Changed

- `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/field-type-coverage.md` — NEW. The coverage table with YAML frontmatter, H1 heading, intro paragraph, column glossary, 43-row data table, "Known gaps and the phases that close them" section, and "How to update this table" section.

## Acceptance Reasoning

This section maps the deliverable's contract to verifiable elements for the evaluator's Phase A two-pass audit.

### (a) Row count

The table has **43 data rows**, one per member of the `FieldType` union in `src/types/index.ts` (lines 39–65 at task-execution time). The union members were enumerated at runtime from the source file:

address, auto-uuid, block-padding, button-group, calendar, checkbox, children, color, date-range, datetime, email, file, gallery, global-section, hidden, icon, image, link, location, map, menu, migration-path, number, oembed, password, post-object, radio, range, repeater, section-picker, sections, select, shortcode, switch, tab, tabs, taxonomy, text, textarea, time, url, user, wysiwyg

Count: 43. Matches task-creation-time expectation. No new members were added; no members were removed since task creation.

Verification command: `rg -c '^\|' .context/praxis/diagrams/architecture/field-type-coverage.md` returns 58 (≥ 45 = 43 data rows + 1 header + 1 separator; the surplus lines come from the column-glossary table and the known-gaps table, which also use pipe-delimited rows).

### (b) Column count and names

**11 columns** in the data table, matching the canonical column list from `spec.md` "Architecture Overview > Coverage table row shape":

1. Field type handle
2. Tier
3. Eager/Lazy
4. React component
5. ALL_KNOWN_FIELD_TYPES
6. COMPOUND_FIELD_TYPES
7. Feature flag (ambient)
8. Feature flag (define)
9. Feature group
10. YAML location
11. Kitchen-sink coverage

### (c) ❌ cell categories and counts

**Premium-YAML misplacement (YAML location column):** 11 cells — address, block-padding, icon, link, location, map, menu, oembed, post-object, taxonomy, user — all annotated `free ❌ (should be pro)`. Phase 5 (`ftc-5-1`) closes these.

**Global-section YAML missing (YAML location column):** 1 cell — `global-section` — annotated `missing ❌`. Phase 6 (`ftc-6-1`) closes this.

**Auto-uuid, migration-path, section-picker YAML missing (YAML location column):** 3 cells — annotated `missing ❌`. Intentionally absent (internal system fields, not exposed in picker); remain as confirmed-intentional in Phase 10.

**Kitchen-sink coverage absent (Kitchen-sink coverage column):** 40 cells — all handles except `text` (✅ both), `textarea` (✅ both), and `link` (✅ premium). Phase 8 (`ftc-8-1` free, `ftc-8-2` premium) closes these.

**Total ❌ cells: 55** (11 misplaced YAML + 1 global-section missing + 3 system-field YAML missing + 40 kitchen-sink absences).

### (d) Pass 2 spot-checks

**Feature flag (ambient) — 5 rows spot-checked:**
```
rg -F '__FEATURE_FIELD_ADDRESS__' vite-plugins/feature-flags.d.ts    → present ✅ (address: lazy, ✅)
rg -F '__FEATURE_FIELD_GLOBAL_SECTION__' vite-plugins/feature-flags.d.ts → present ✅ (global-section: lazy, ✅)
rg -F '__FEATURE_FIELD_SHORTCODE__' vite-plugins/feature-flags.d.ts  → present ✅ (shortcode: lazy, ✅)
rg -F '__FEATURE_FIELD_WYSIWYG__' vite-plugins/feature-flags.d.ts    → present ✅ (wysiwyg: lazy, ✅)
rg -F '__FEATURE_FIELD_CALENDAR__' vite-plugins/feature-flags.d.ts   → present ✅ (calendar: lazy, ✅)
```
No cell adjustment needed; all 5 spot-checked rows matched the table.

**YAML location — 5 rows spot-checked:**
```
ls site/web/app/plugins/wp-component-editor*/configs/field-types/post-object.yaml
  → site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml ✅
  (table: free ❌ (should be pro)) ✅ matches

ls site/web/app/plugins/wp-component-editor*/configs/field-types/shortcode.yaml
  → site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml ✅
  (table: pro ✅) ✅ matches

ls site/web/app/plugins/wp-component-editor*/configs/field-types/global-section.yaml
  → no matches found
  (table: missing ❌) ✅ matches

ls site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml
  → present
  (table: free ✅) ✅ matches

ls site/web/app/plugins/wp-component-editor/configs/field-types/auto-uuid.yaml
  → No such file or directory
  (table: missing ❌) ✅ matches
```

**React component — full Glob cross-reference:**
```
Glob: src/components/fields/*Field.tsx → 42 files returned
```
All 42 non-`tab` handles have a corresponding `<PascalCase>Field.tsx`. The `tab` handle correctly carries N/A (no dedicated component by design). No cell adjustment needed.

**Feature group — 5 rows spot-checked:**
```
rg -n -B1 -A2 "'address'" vite-plugins/feature-flags.ts
  → compound-fields line 13, google-maps line 17 ✅
  (table: compound-fields, google-maps) ✅ matches

rg -n -B1 -A2 "'post-object'" vite-plugins/feature-flags.ts
  → wordpress-relational line 15 ✅
  (table: wordpress-relational) ✅ matches

rg -n -B1 -A2 "'shortcode'" vite-plugins/feature-flags.ts
  → wordpress-shortcodes line 21 ✅
  (table: wordpress-shortcodes) ✅ matches

rg -n -B1 -A2 "'calendar'" vite-plugins/feature-flags.ts
  → core-fields line 11 ✅
  (table: core-fields) ✅ matches

rg -n -B1 -A2 "'wysiwyg'" vite-plugins/feature-flags.ts
  → wordpress-content line 16 ✅
  (table: wordpress-content) ✅ matches
```

Pass 2 surfaced **no cell adjustments**. The Pass 1 walk produced a faithful table.

## Context Staging

Declined. Rationale: all source files for the coverage table walk are short canonical project files; runtime read avoids snapshot staleness.

## Pass 2 Self-Audit Notes

Pass 2 was conducted by re-reading the deliverable from top to bottom after authoring the full 43-row table and running independent spot-checks against the source files. Specific checks run:

**Feature flag (ambient)** — 5 rows spot-checked via `rg -F '__FEATURE_FIELD_<HANDLE>__' vite-plugins/feature-flags.d.ts` for: address, global-section, shortcode, wysiwyg, calendar. All present; all matched. Command output verified above.

**YAML location** — 5 rows spot-checked via `ls` for: post-object (free — confirmed misplaced), shortcode (pro — confirmed correct), global-section (absent — confirmed missing), text (free — confirmed present), auto-uuid (absent — confirmed missing). All matched.

**React component** — Glob `src/components/fields/*Field.tsx` returned 42 files. Cross-referenced against 43 union members minus `tab` = 42 expected components. Every handle except `tab` has a corresponding component file. No cell adjustment needed.

**Feature group** — 5 rows spot-checked via `rg -n -B1 -A2 "'<handle>'" vite-plugins/feature-flags.ts` for: address (compound-fields + google-maps), post-object (wordpress-relational), shortcode (wordpress-shortcodes), calendar (core-fields), wysiwyg (wordpress-content). All matched.

**One design decision surfaced during Pass 2:** Eager fields that ARE in a FIELD_GROUPS entry (e.g., `text`, `checkbox`, `hidden` in core-fields; `children`, `tabs` in layout-fields) do not get `__FEATURE_FIELD_*__` constants — the feature-flags.ts plugin explicitly skips them with `if (EAGER_FIELDS.has(field)) continue`. Marking these cells ❌ would be inaccurate (the flag is absent by design, not by omission). The table uses `N/A (eager; group-controlled)` for these cells, with a dedicated explanatory note below the table. This is a Pass 2 classification refinement, not a cell error: the original Pass 1 analysis already identified the pattern; Pass 2 confirmed the annotation was the correct shape.

## Deviations

None. The runtime `FieldType` union count is exactly 43 as expected at task-creation time. All source files cited in the prompt were present and readable at the paths given. The line number ranges in the prompt were accurate (minor drift within 1-2 lines confirmed by structural markers; all data was consistent).

One design annotation was added (the `wysiwyg` tier note and the eager-fields-in-FIELD_GROUPS note) to make ambiguous cells fully self-explanatory. These are annotations within the deliverable, not scope changes.

The `type: reference` frontmatter value is new to this project's architecture diagrams directory (all existing diagrams use `type: flowchart`). The prompt explicitly anticipates this and directs using `reference` for hand-maintained reference tables.

## Lessons Applied

**`two-pass-acceptance-audit` (weight 3):** Applied at the generator boundary via the explicit two-pass workflow prescribed in the prompt. Pass 1 walked all 14 source files systematically and authored the 43-row table. Pass 2 independently re-read the deliverable from top to bottom and ran 4 sets of spot-checks (5 rows each for feature-flag-ambient, YAML-location, React-component, feature-group). Pass 2 surfaced no cell corrections (the Pass 1 walk was accurate) but did confirm the `N/A (eager; group-controlled)` annotation was the correct cell shape for eager fields in FIELD_GROUPS, solidifying a decision that was already made in Pass 1 with the right reasoning. The two-pass discipline's value here was confirmatory: it caught no errors, which is the correct outcome for a careful Pass 1 walk, and surfaces the zero-errors finding as an explicit auditable claim rather than an assumption.
