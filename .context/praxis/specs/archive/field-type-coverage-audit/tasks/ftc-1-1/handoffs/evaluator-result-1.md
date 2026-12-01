# Evaluator Result: ftc-1-1

```yaml
# Evaluator Result: ftc-1-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Verdict
verdict: pass
iteration: 1
```

---

## Pre-Flight Checks

**validations array**: Confirmed empty (`[]`) in `tasks/index.yaml` entry `id: ftc-1-1`. This evaluator applies.

**lessons array**: Confirmed contains `two-pass-acceptance-audit`. Phase A runs.

---

## Phase S: Structural Verification

### S1 — Diff scope

`git status` shows the following non-task-folder additions:

- `.context/praxis/diagrams/architecture/field-type-coverage.md` — NEW, untracked

Task-folder items (bookkeeping, not findings):
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/index.yaml` — modified
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/generator-result-1.md` — new
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/process-reflection-generator.md` — new

Scope is clean. No source files, YAML configs, build profiles, or other diagrams were modified. **Pass.**

### S2 — File exists at declared path

```
-rw-r--r-- 1 tom tom 14k 26 May 09:34 .context/praxis/diagrams/architecture/field-type-coverage.md
```

File exists. **Pass.**

### S3 — Frontmatter fields

All required fields present:

- `title: "Field Type Coverage Audit Table"` — ✅
- `type: reference` — ✅ (grep returns exactly 1 hit at line 3)
- `status: implemented` — ✅
- `created: 2026-05-26` — ✅
- `updated: 2026-05-26` — ✅ (equals `created`; acceptable for initial-author state)
- `spec: field-type-coverage-audit` — ✅ (grep returns exactly 1 hit at line 7)
- `changelog:` with 1 entry dated 2026-05-26 — ✅

**Pass.**

### S4 — Body structure

H1 grep (`^# Field Type Coverage Audit Table$`): returns exactly 1 hit at line 13. **Pass.**

H2 sections found (4 total):
- `## Column Glossary` (line 17)
- `## Coverage Table` (line 33)
- `## Known Gaps and the Phases That Close Them` (line 95)
- `## How to Update This Table` (line 103)

Minimum of 2 H2 sections met; both required sections present. **Pass.**

### S5 — Table row count

`rg -c '^\|'` returns 58. Union member count from `src/types/index.ts` lines 40–65 = 43 (matches task-creation-time expectation). The 58 total includes: 12 glossary table rows (1 header + 1 separator + 10 column rows), 2 coverage table structural rows (1 header + 1 separator), 43 data rows, and 1 known-gaps table structure row. Data row count = 43. No deviation recorded in handoff; matches runtime union count. **Pass.**

### S6 — ❌ cell categories

`rg -c -F 'should be pro'` returns 12 (≥ 11 required). All 11 premium handles annotated `free ❌ (should be pro)`: address, block-padding, icon, link, location, map, menu, oembed, post-object, taxonomy, user. The count of 12 is consistent with 11 data-row cells plus 1 additional mention in the "Known Gaps" section prose. **Pass.**

`rg -F 'global-section'` returns 4 hits (≥ 1 required). Line 52 contains the data row with `missing ❌` in the YAML-location cell (backtick-quoted format `| \`global-section\` |`). The evaluator prompt's pattern `| global-section ` does not match this format; the row is confirmed present by direct read. **Pass.**

---

## Phase P: Pattern-Parity

Frontmatter of `field-type-coverage.md` vs `overall-architecture.md` first 20 lines:

- Field order: `title`, `type`, `status`, `created`, `updated`, `spec`, `changelog` — matches `overall-architecture.md` ordering exactly (noting `spec:` is populated here vs empty in the sibling, which is expected for a spec-owned deliverable).
- Indentation and dash-space patterns on `changelog` entries: identical.
- `type: reference` vs `type: flowchart`: intentional difference, documented in handoff.

File location: `.context/praxis/diagrams/architecture/` — correct path, not misplaced under a subdirectory. **Pass.**

Changelog has 1 entry (appropriate for initial-author state). **Pass.**

---

## Phase Po: Skipped

Skipped per documented rationale in the evaluator prompt: the deliverable is project-bound reference content naming this project's own infrastructure identifiers by design. Portability across projects is not a goal.

---

## Phase Q: Qualitative Review

File read via Read tool (iteration 1; untracked, `git diff` not applicable).

### Q1 — Intro paragraph names the consumer and the timing

Intro paragraph (line 15) explicitly states: "Consult it **when auditing** compliance — for guidance on *adding* a new field type, see the prevention diagram". Audit-vs-addition distinction is present. Each ❌ cell is mapped to a specific closing phase of the spec. A reader without spec context can orient themselves. **Pass.**

### Q2 — Legend explains ✅, ❌, N/A semantics

Column Glossary (lines 19–31) defines ✅, ❌, and N/A semantics per column, distinguishing `missing ❌` (gap to close) from `N/A` (no gap by design; e.g., `tab` has no YAML by design, `tab` has no dedicated React component by design). The distinction is precise and per-column. **Pass.**

### Q3 — "Known gaps" section names the closing phases

Lines 97–101: Phase 5 (`ftc-5-1`), Phase 6 (`ftc-6-1`), Phase 8 (`ftc-8-1` free, `ftc-8-2` premium) all explicitly cited with task IDs. Intentional absences (`auto-uuid`, `migration-path`, `section-picker`) correctly noted as Phase 10 confirmed-intentional (not closed by any phase). **Pass.**

### Q4 — "How to Update" section closes the maintenance loop

Lines 103–105: section references Phase 2 prevention diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`, with explicit fallback "until Phase 2 lands, consult `spec.md` in the same spec directory". Describes the update procedure (flip cell to ✅, update `updated` date, append changelog entry). **Pass.**

### Q5 — Cell-content sanity (5-row spot-check)

**`text`** (line 76): `free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (both)`
- `text.yaml` at `wp-component-editor/configs/field-types/text.yaml` ✅ (confirmed via `ls`)
- `text` in `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` ✅ (confirmed via `rg`)
- `text` not in FIELD_GROUPS eager-skipped list per generator evidence; eager, group-controlled ✅
- **Correct.**

**`post-object`** (line 64): `premium | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-relational | free ❌ (should be pro) | ❌`
- `post-object.yaml` at `wp-component-editor/configs/field-types/post-object.yaml` (free dir) ✅ — confirms misplacement annotation
- Not in kitchen-sink fixtures ✅
- **Correct.**

**`tab`** (line 73): `free | N/A (control-plane; consumed by TabsField) | N/A | ✅ | N/A | N/A (system) | N/A (system) | N/A | N/A (intentional; control-plane internal) | ❌`
- `tab` handled via explicit branch in `FieldRenderer.tsx` (`if (config.type === 'tab')`), not in EAGER or LAZY registries — consistent with `N/A` eager/lazy
- `tab` not in FIELD_GROUPS (confirmed via `rg -F "'tab'" vite-plugins/feature-flags.ts` → no output) — consistent with `N/A (system)` for feature-flag cells
- **Correct.**

**`global-section`** (line 52): `premium | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | global-sections | missing ❌ | ❌`
- No `global-section.yaml` in either plugin directory (confirmed via `ls site/web/app/plugins/wp-component-editor*/configs/field-types/global-section.yaml` → no matches)
- `__FEATURE_FIELD_GLOBAL_SECTION__` declared in `vite-plugins/feature-flags.d.ts` ✅ — consistent with feature-flag-ambient ✅
- **Correct.**

**`shortcode`** (line 71): `premium | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-shortcodes | pro ✅ | ❌`
- `shortcode.yaml` at `wp-component-editor-pro/configs/field-types/shortcode.yaml` ✅ (confirmed via `ls`)
- `shortcode` absent from `kitchen-sink-premium.yaml` (confirmed via `rg` → no output) — consistent with ❌
- `__FEATURE_FIELD_SHORTCODE__` declared in `vite-plugins/feature-flags.d.ts` ✅
- **Correct.**

All 5 spot-check rows match source-of-truth. **Pass.**

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Generator handoff Acceptance Reasoning section (generator-result-1.md, section "Acceptance Reasoning"):

**(a) Row count**: States "43 data rows, one per member of the FieldType union". Lists all 43 handles explicitly. States verification command returns 58 (notes surplus from glossary + known-gaps tables). **Not boilerplate; substantive.**

**(b) Column count and names**: States "11 columns" and names all 11: Field type handle, Tier, Eager/Lazy, React component, ALL_KNOWN_FIELD_TYPES, COMPOUND_FIELD_TYPES, Feature flag (ambient), Feature flag (define), Feature group, YAML location, Kitchen-sink coverage. **Present and complete.**

**(c) ❌ cell categories**: Names and counts all three categories:
- 11 misplaced-premium-YAML cells (lists all 11 handles) — closed by Phase 5
- 1 global-section missing YAML — closed by Phase 6
- 3 internal system-field missing YAML (auto-uuid, migration-path, section-picker) — Phase 10 intentional
- 40 kitchen-sink absences — closed by Phase 8
**Present and complete.**

**(d) Pass 2 spot-checks**: Lists Bash commands run for 4 categories (5 rows each): feature-flag-ambient, YAML-location, React-component, feature-group. All commands quoted with results. **Pass 2 evidence present; not absent.**

Pass 1: **Substantive. All required claims present.** Pass.

### Pass 2 — Independent verification

Re-read deliverable file independently.

**Row count**: `rg -c '^\| '` returns 56. The evaluator prompt states this count "must equal the FieldType union's runtime member count" (43). The count is 56 because the `^\| ` pattern matches glossary table rows (11 rows: 1 glossary header + 10 column-description rows), the coverage table header row (1), and the 43 data rows = 55, plus 1 known-gaps table row = 56 total. The prompt's claim that this regex "naturally excludes" non-data rows is only partially accurate for a file with multiple sub-tables using the same GFM pipe syntax. The 43 data rows are directly verifiable at lines 39–81 (inclusive), which is 43 lines. The deliverable has exactly 43 data rows as claimed — the `^\| ` count discrepancy is an artifact of the multi-table file structure, not a row-count error. **43 data rows confirmed. Pass.**

**Column count**: Header row (line 37) has 12 pipe characters → 11 columns. Matches handoff claim. **Pass.**

**Misplaced-premium-YAMLs count**: `rg -c -F 'should be pro'` returns 12. At least 11 required (one per misplaced handle). The surplus hit is the "Known Gaps" section prose mentioning the 11 handles. All 11 data-row cells contain `free ❌ (should be pro)`. **Pass.**

**Global-section row exists**: Line 52: `| \`global-section\` | premium | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | global-sections | missing ❌ | ❌ |`. YAML-location cell contains `missing ❌`. **Pass.**

**Spot-check 3 rows — feature-flag-ambient vs `vite-plugins/feature-flags.d.ts`**:

- `text` (eager, table: `N/A (eager; group-controlled)`): `rg -F '__FEATURE_FIELD_TEXT__' vite-plugins/feature-flags.d.ts` → no hit. Confirmed: eager fields have no per-field constant by design. Cell is correct.
- `taxonomy` (lazy/premium, table: `✅`): `rg -F '__FEATURE_FIELD_TAXONOMY__' vite-plugins/feature-flags.d.ts` → `declare const __FEATURE_FIELD_TAXONOMY__: boolean`. Cell is correct.
- `link` (lazy/premium, table: `✅`): `rg -F '__FEATURE_FIELD_LINK__' vite-plugins/feature-flags.d.ts` → `declare const __FEATURE_FIELD_LINK__: boolean`. Cell is correct.

All 3 cells verified against source-of-truth. **Pass.**

Phase A: **Pass.**

---

## Summary

All phases pass:

| Phase | Result |
|---|---|
| S1 Diff scope | Pass |
| S2 File exists | Pass |
| S3 Frontmatter | Pass |
| S4 Body structure | Pass |
| S5 Row count | Pass (43 data rows confirmed) |
| S6 ❌ categories | Pass |
| P Pattern-parity | Pass |
| Po Portability grep | Skipped (documented rationale) |
| Q1 Intro | Pass |
| Q2 Legend | Pass |
| Q3 Known gaps | Pass |
| Q4 How to update | Pass |
| Q5 Cell spot-checks | Pass (5/5) |
| A Pass 1 Handoff | Pass |
| A Pass 2 Independent | Pass |

```yaml
verdict: pass
iteration: 1
```
