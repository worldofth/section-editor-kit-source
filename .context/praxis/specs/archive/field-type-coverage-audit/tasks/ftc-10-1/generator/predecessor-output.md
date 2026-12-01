# Predecessor Output Briefing — Phase 10 Context

This task closes the field-type-coverage-audit spec by re-walking the Phase 1 coverage table and confirming every previously-❌ cell is now resolved. Six dependency tasks closed specific gaps. This briefing summarises what each produced and quotes deviations verbatim, then lists current file paths.

Read this before reading the coverage table; it tells you what each predecessor was meant to close so you can confirm the table reflects reality.

---

## ftc-5-1 — Migrate 11 premium field-type YAMLs from free to pro

### Files produced/modified
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` gained 11 YAMLs via `git mv` (R100 renames): post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed
- `site/web/app/plugins/wp-component-editor/configs/field-types/` lost the same 11 files (mechanical move)
- `package.json` — `lint:config:field-types` script extended to chain two invocations (free directory && pro directory)

### Deviations (verbatim)

> None. The pre-migration audits surfaced no In-Scope Override fixes (A4: zero specific-filename hits; A7: zero React-side filter). All 11 git mv operations succeeded on first attempt with `R` rename detection. The package.json edit applied cleanly. The lint:config:field-types dual-invocation run passed 38/38 YAMLs. No scaffolding signals (TODO/FIXME markers, conditional branches on YAML location) were discovered.

### Evaluator verdict
Passed cleanly, iteration 1. All mechanical checks passed (typecheck, lint, test, build, lint-config-field-types). Browser scenario verified asymmetrically — 11 types absent from free picker, all 11 present in premium picker, no error notices on either site.

### Phase 10 audit signals
- All 11 premium YAMLs are expected in pro after this task (subject to Phase 7.5's later re-migration of 3 of them back to free).
- `tasks/index.yaml`'s ftc-5-1 entry records `deviations: []`.

---

## ftc-6-1 — Author global-section.yaml in pro plugin

### Files produced/modified
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` (new file).

### Deviations (verbatim)

> None. The recommended `WordPress Relational` category was used. The `screenoptions` dashicon was selected as a reasonable default for a "select a global section panel" reference field; the prompt cited `screenoptions` and `admin-page` as examples, and `screenoptions` more accurately conveys a section/layout panel reference than `admin-page` (which implies a full WP admin page). No other judgement calls deviated from the spec.

### Evaluator verdict
Passed cleanly, iteration 1. All mechanical checks passed (lint, test, lint-config-field-types). Browser scenario confirmed: "Global Section" appears in the premium picker under "WordPress Relational" category; the config form renders correctly; no admin notices.

### Phase 10 audit signals
- `global-section.yaml` exists exclusively in pro after this task.
- Handle: `global-section` (matches `FieldType` union entry).
- `tasks/index.yaml`'s ftc-6-1 entry records `deviations: []`.

---

## ftc-7-1 — Remove enabled-gate from usePostSearch + useUserSearch

### Files produced/modified
- `src/hooks/usePostSearch.ts` — removed `search.trim().length > 0` from enabled clause; now uses `enabled` directly.
- `src/hooks/useUserSearch.ts` — same fix.
- `src/hooks/usePostSearch.test.ts` — inverted two gate-test assertions; added one new loading-state test with controlled-promise pattern.
- `src/hooks/useUserSearch.test.ts` — same test changes.
- `site/web/app/themes/sage/config/post-types/main.yaml` — one-line additive change (Deviation, pre_approved, not budget-counted).

### Deviations (verbatim)

> **main.yaml section addition**: The `wpi-5-4-fixture` section was not in the page content type's sections list, so it could not be added via the component picker. Added one entry to `main.yaml` to make the browser verification possible. This is an additive config change with no production impact (it makes an existing example section selectable on pages). `pre_approved: true, budget_counted: false`.

### Evaluator verdict
Passed cleanly, iteration 1. All mechanical checks passed (typecheck, lint, test, build). Browser scenarios confirmed: post-object, user, and link field searches all return results when the dropdown is clicked without typing; the loading state was asserted at code level by unit tests.

### Phase 10 audit signals
- `usePostSearch.ts:47` — enabled now uses `enabled` directly (no length-gate).
- `useUserSearch.ts:49` — enabled now uses `enabled` directly (no length-gate).
- Both hooks preserve the prop-driven disable path (`enabled: false` still respected).
- `tasks/index.yaml`'s ftc-7-1 entry records `deviations: []` (the main.yaml deviation was orchestrator-level, not surface-recorded).

The coverage table does not have a column for the dropdown-fix; this task's outcome is recorded in spec.md's Assumption Validation Log (A1, A2) — both Confirmed by Phase 7.

---

## ftc-7.5-1 — Reclassify block-padding, link, icon as free-tier; split compound-fields group

### Files produced/modified
- `vite-plugins/feature-flags.ts` — split `compound-fields` into `compound-fields-free` (block-padding, link) and `compound-fields-premium` (address, map, location); `advanced-ui` now enables icon on free; updated FIELD_GROUPS.
- `build-profiles/free.yaml` — changed `compound-fields: false` → `compound-fields-free: true` + `compound-fields-premium: false`; `advanced-ui: true`.
- `build-profiles/premium.yaml` — changed `compound-fields: true` → `compound-fields-free: true` + `compound-fields-premium: true`.
- `vite-plugins/feature-flags.d.ts` — replaced `__FEATURE_GROUP_COMPOUND_FIELDS__` with two new declarations (free + premium).
- `vite.config.ts` — replaced `__FEATURE_GROUP_COMPOUND_FIELDS__` in the define block with two new entries.
- Three YAMLs moved via `git mv` (R100 renames): `block-padding.yaml`, `link.yaml`, `icon.yaml` from pro → free directory.
- `.context/praxis/diagrams/architecture/field-type-coverage.md` — coverage table updated: block-padding/link/icon now tier `free`; address/map/location feature-group updated to `compound-fields-premium`; Phase 5/6 YAML-location gaps corrected.
- `.context/praxis/specs/field-type-coverage-audit/spec.md` — Free/pro topology table updated to reflect the reclassification; AC#6 updated to post-Phase-7.5 distribution.

### Deviations (verbatim)

> **Deviation 1 — Coverage table Phase 5/Phase 6 YAML-location gap fix** `pre_approved: true, budget_counted: false`. Discovered during cross-source synchronisation that the coverage table still showed `free ❌ (should be pro)` for all Phase 5 rows (address, map, location, post-object, taxonomy, user, menu, oembed) and `missing ❌` for Phase 6's `global-section` row, even though ftc-5-1 and ftc-6-1 had already closed those gaps. Verification: `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/` confirms all files are present. These are one-row-per-field obvious corrections in a single file — bounded per `discovery-first-scope-expansion-vs-phase-boundary-deferral`. Each row's Feature group column for address/map/location also needed updating from `compound-fields` to `compound-fields-premium` as a direct consequence of the group split — not treated as a separate deviation since it's the same file and same edit pass.

### Evaluator verdict
Passed cleanly, iteration 1. All mechanical checks passed (typecheck, lint, test, build, lint-config-field-types). Browser scenarios confirmed: free site picker shows block-padding/icon/link and hides the 8 still-premium types; premium site picker shows all entries.

### Phase 10 audit signals
- Free directory now holds 29 YAMLs (the original Phase 5 set minus block-padding/link/icon went to pro; Phase 7.5 then moved those three back to free).
- Pro directory now holds 10 YAMLs (post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode).
- Feature-group split: `compound-fields-free` (block-padding, link), `compound-fields-premium` (address, map, location).
- The coverage table already has many cells correctly flipped — Phase 7.5 did partial closure. Phase 10's job is to confirm the remaining kitchen-sink ❌ cells were closed by Phase 8.
- `tasks/index.yaml`'s ftc-7.5-1 entry records `deviations: []` (the deviation was pre-approved and not budget-counted).

---

## ftc-8-1 — Extend kitchen-sink-free.yaml to cover free-tier field types

### Files produced/modified
- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` — extended from 3 to 30 field entries (27 newly-added free-tier types + 3 pre-existing).
- `tests/e2e/free/kitchen-sink.spec.ts` — added Chain 1.0 (Layer-0 fixture-coverage structural check); extended Chain 4 `sectionValues` to 30 fields; extended Chain 4.3; extended Chain 4 Layer-3 `toMatchObject` assertion to all 30 fields.
- `tests/e2e/free/migrations-per-page.spec.ts` — fixed two pre-existing test failures (IFM-M2 and IFM-M3) per test-failures-never-out-of-scope rule.

### Deviations (verbatim from `tasks/index.yaml`)

> **regression-net-layer-2-surfaces-real-production-bugs**: "Evaluator dispatch surfaced two pre-existing failures in tests/e2e/free/migrations-per-page.spec.ts. (1) IFM-M2 fix: Added Shape-1 sentinel handling ($wceWrapper: true) before legacy Shape-2 check in readHiddenInputState discriminator; HiddenInput.tsx emits sentinel shape when top-level lostValues are non-empty. (2) IFM-M3 fix: Changed not.toHaveProperty('newHandle') to expect(values['newHandle']).toBe('') because newHandle is a configured text field that always reconciles to ''. Both are real production-observable behaviour corrections per test-failures-never-out-of-scope rule." `budget_counted: true, pre_approved: true`.

### Evaluator verdict
Passed cleanly, iteration 1. Playwright dispatch passed: Chain 1.0 (Layer-0 structural check), Chain 4 (30-field round-trip), Chain 4.3, all extended coverage confirmed.

### Phase 10 audit signals
- `kitchen-sink-free.yaml` enumerates 30 field entries; the coverage table's kitchen-sink column for every free-tier handle should now flip from ❌ to ✅ (free).
- Free-tier handles covered: text, textarea, email, number, url, password, hidden, select, radio, checkbox, switch, button-group, color, calendar, datetime, date-range, time, range, image, file, gallery, wysiwyg, repeater, tabs, sections, children, block-padding, link, icon — plus the originals (text, textarea, link were the pre-existing 3).
- Note: free-tier handles NOT in the kitchen-sink by design include `tab` (control-plane, consumed by tabs), `auto-uuid` (system field), `migration-path` (system field), `section-picker` (internal layout field). These remain ❌ in Phase 10 as intentional absences.
- `tasks/index.yaml`'s ftc-8-1 entry records the deviation (regression-net-layer-2 IFM-M2/M3 fix). The meta-counter is at 1 of 3 expected.

---

## ftc-8-2 — Extend kitchen-sink-premium.yaml to cover premium-tier field types

### Files produced/modified
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — extended from 3 to 13 field entries (10 newly-added premium-tier types + 3 pre-existing).
- `tests/e2e/premium/kitchen-sink.spec.ts` — added Chain 1.0 (Layer-0 fixture-coverage check); extended Chain 4 (includes relational ID resolution in beforeAll and global-section REST POST in test 4.1); extended Chain 4.3 (all 13 fields); extended Layer-3 assertion.
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — registered five fixture instances (post-object, taxonomy, user, menu, shortcode) with idempotency guards, env-gated to WCE_E2E_FIXTURES=1.
- `tests/e2e/fixtures/post-types/global.yaml` — removed `kitchen-sink-premium` from allowed sections (globals-of-globals guard); retained `kitchen-sink-free`.

### Deviations (verbatim from iteration 2)

> **Deviation 1 — global-section REST response key** (`pre_approved: false`, `budget_counted: false`): `fixture-instance-registration.md` referenced `{ uuid: string }`; live `RestController.php` returns `{ unique_id }`. Spec authored against live source per `handoff-runtime-read` (weight 5).
>
> **Deviation 2 — global-section creation deferred to test 4.1** (`pre_approved: false`, `budget_counted: false`): `fixture-instance-registration.md` prescribed `beforeAll`. Nonce unavailable in `beforeAll` without a `page` fixture. Global-section creation moved to test `4.1` where `page` (and therefore nonce) is available. Relational ID resolution (no nonce needed) remains in `beforeAll`.
>
> **Deviation 3 — Chain 4.3 relational IDs set to null** (`pre_approved: false`, `budget_counted: false`): Chain 4.3 is the pa-8.5-2 regression-net. `null` values are valid test data for `reconcileFields`. Re-resolving relational IDs in Chain 4.3's setup adds complexity without adding regression coverage.

### Evaluator verdict
Passed cleanly, iteration 2 (failure_count: 1 from iteration 1's globals-of-globals issue, fixed in iter-2). All mechanical checks passed. Playwright dispatch passed all 32 tests including Chain 4.1 (global-section REST POST), Chain 4.2 (Layer-3 `toMatchObject` all 13 fields), Chain 4.3 (reconciliation round-trip), Chain 5.1 (global-section CMS-mode round-trip).

### Phase 10 audit signals
- `kitchen-sink-premium.yaml` enumerates 13 field entries; the coverage table's kitchen-sink column for every premium-tier handle should now flip from ❌ to ✅ (premium).
- Premium-tier handles covered: post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode (the full 10 premium-tier set).
- `tasks/index.yaml`'s ftc-8-2 entry records `deviations: []` at index level (the three iteration-level deviations were recorded in handoffs but not promoted to the index — they were `pre_approved: false, budget_counted: false` corrections to brief inaccuracy, not budget-shifted scope expansions).

---

## Current Key File Paths (post-Phase-9)

These are the canonical truth sources Pass 2 of the audit must read independently. Run the `ls`/`rg` commands at runtime to confirm — these snapshots reflect the state when this briefing was authored.

### Pro plugin field-type YAMLs (expect 10 files)

```
site/web/app/plugins/wp-component-editor-pro/configs/field-types/
  address.yaml
  global-section.yaml
  location.yaml
  map.yaml
  menu.yaml
  oembed.yaml
  post-object.yaml
  shortcode.yaml
  taxonomy.yaml
  user.yaml
```

### Free plugin field-type YAMLs (expect 29 files)

```
site/web/app/plugins/wp-component-editor/configs/field-types/
  block-padding.yaml
  button-group.yaml
  calendar.yaml
  checkbox.yaml
  children.yaml
  color.yaml
  date-range.yaml
  datetime.yaml
  email.yaml
  file.yaml
  gallery.yaml
  hidden.yaml
  icon.yaml
  image.yaml
  link.yaml
  number.yaml
  password.yaml
  radio.yaml
  range.yaml
  repeater.yaml
  sections.yaml
  select.yaml
  switch.yaml
  tabs.yaml
  text.yaml
  textarea.yaml
  time.yaml
  url.yaml
  wysiwyg.yaml
```

Expected absent (no YAML by design): `auto-uuid`, `migration-path`, `section-picker`, `tab`.

### Kitchen-sink fixtures

- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` — 30 field entries (~38 `type:` lines including nested config rows).
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — 13 field entries (~14 `type:` lines).

### Dropdown hook fix

- `src/hooks/usePostSearch.ts:47` (approximate) — `enabled` clause uses prop-driven `enabled` only; no `search.trim().length > 0` substring should appear in the enabled clause.
- `src/hooks/useUserSearch.ts:49` (approximate) — same shape.

### FieldType union member count

- `src/types/index.ts:39-65` — the `FieldType` union member count is **43**. The coverage table's row count must match this.

### Build profile group keys

- `build-profiles/free.yaml` — has `compound-fields-free: true`, `compound-fields-premium: false`, `advanced-ui: true` (post-Phase-7.5).
- `build-profiles/premium.yaml` — has `compound-fields-free: true`, `compound-fields-premium: true`.
- Neither file has `compound-fields:` (singular) after Phase 7.5.

### Feature-flag group sources

- `vite-plugins/feature-flags.ts` — FIELD_GROUPS map has `compound-fields-free: ['block-padding', 'link']` and `compound-fields-premium: ['address', 'map', 'location']` (post-Phase-7.5).
- `vite-plugins/feature-flags.d.ts` — has `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` (no singular `_COMPOUND_FIELDS_`).
- `vite.config.ts` — same two define entries.

## Read this briefing as the Pass-1 reference

For each cell in the coverage table that was ❌ in the Phase 1 baseline, this briefing tells you which predecessor task closed it and what to expect from the file inspection. Pass 1 = your interpretation of these predecessor claims; Pass 2 = your independent re-read of the source-of-truth files (via the commands in `verification-recipes.md`). Disagreement between Pass 1 and Pass 2 is a finding — record as a deviation requiring back-to-Phase-N retry, not an in-Phase-10 fix.
