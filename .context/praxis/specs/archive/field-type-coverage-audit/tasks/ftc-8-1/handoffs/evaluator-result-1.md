# Evaluator Result: ftc-8-1

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed
```

## Phase 1 — Mechanical Checks

### 1.1 — Docker Preflight

- `make up`: All four free containers (mysql, php_cli, php_fpm, nginx) running.
- `make isAccessible SITE=free`: OK — `https://free.wp-component-editor.dev.tom-hopkins.com` returned HTTP 200.

### 1.2 — TypeScript Suite

- `npm run type-check`: Exit 0, no errors.
- `npm run lint`: Exit 0, no errors.
- `npm run test`: Exit 0 — 2037 tests passed, 130 files.

### 1.3 — Lint:config Gates

- `npm run lint:config:field-types`: 29 free + 10 pro files checked, 0 failed.
- `npm run lint:config`: 11 section YAMLs + 3 post-type YAMLs checked, 0 failed.
- `node scripts/lint-config.js tests/e2e/fixtures/sections/`: `kitchen-sink-free.yaml` passed the component.schema.json validation directly (5 total section fixtures, all passed).

### 1.4 — Bundle Rebuild

- `npm run build:free`: Built in 3.06s, no errors.
- `npm run build:premium`: Built in 2.96s, no errors.

Bundle mtime check:
- `main-BL5uaf83.js`: `2026-05-27 16:26:32` — newer than all generator-touched source files.
- `main-ZP979-eQ.js`: `2026-05-27 16:26:44` — newer than all generator-touched source files.
- Latest source file mtime: `2026-05-27 16:18:21` (`migrations-per-page.spec.ts`). Both bundles post-date all touched files. Dispatch safe.

## Phase 2 — Playwright-Dispatch Variant

### 2.1 — Pre-dispatch Sanity

- `make ps SITE=free`: WP container up (wce_free_php_fpm running, 6 minutes uptime at check time).
- `site/web/app/mu-plugins/`: Only `bedrock-disallow-indexing/` and `bedrock-autoloader.php` — no stray test-only mu-plugin residue.
- `WCE_E2E_FIXTURES` propagation: `playwright.config.ts` references `globalSetup: './tests/e2e/shared/global-setup.ts'`; global-setup.ts handles three-layer env var propagation per the lesson.

### 2.2 — Wall-clock Measurement

- `setup-free` elapsed: **7,185 ms** (well within budget).
- `kitchen-sink-free` elapsed: **27,014 ms** (well within 300,000 ms budget).

Full dispatch result:
```
25 passed, 2 skipped (Chain 3 live-preview, Chain 5 globals — both correctly annotated as premium-only)
```

All kitchen-sink.spec.ts tests passed:
- Chain 1.0 (Layer-0 structural fixture-coverage): passed (31 ms)
- Chain 1.1 (Layer-1+2 section YAML save round-trip): passed
- Chain 2.1 (post-type authoring): passed
- Chain 3 (premium-only): skipped with `test.skip(true, ...)` and `scope-skip` annotation
- Chain 4.1 (REST post create + meta write): passed
- Chain 4.2 (Layer-3 fragments readback): passed
- Chain 4.3.1 (React reconcile-and-save): passed
- Chain 4.4.1 (null-config-path else-branch regression-net): passed
- Chain 5 (premium-only): skipped with `test.skip(true, ...)` and `scope-skip` annotation
- Chain 6a/6b/6c (clipboard variants): all passed

The `Failed to load resource: the server responded with a status of 404 ()` lines in the output are browser console log noise from WP admin pages (likely wp-admin resource 404s) — not Playwright assertion failures. Both tests that emitted them passed.

### 2.3 — Triage

No failures. Triage not required.

### 2.4 — Cleanup Invariant

```
git status site/web/app/mu-plugins/  → nothing to commit, working tree clean
git diff site/web/app/themes/         → (empty)
git status tests/e2e/fixtures/        → modified: tests/e2e/fixtures/sections/kitchen-sink-free.yaml only
```

Cleanup invariant: PASS. No mu-plugin residue, no theme changes, only the expected deliverable YAML is modified.

## Phase 3 — Qualitative Review

### 3.1 — Extension Scope Coverage Audit

All 27 in-scope field types confirmed present in both deliverables.

| Field type | Added to YAML? | Added to Chain 4 sectionValues? | Layer-3 toMatchObject assertion? | Reachability (component / YAML / Blade) | Notes |
|---|---|---|---|---|---|
| `email` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `email_field` handle |
| `number` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `number_field` handle |
| `url` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `url_field` handle |
| `password` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `password_field` handle |
| `hidden` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `hidden_field` handle |
| `select` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `select_field` handle; `options: { options: [...] }` shape confirmed by lint |
| `radio` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `radio_field` handle; same nested shape |
| `checkbox` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `checkbox_field` handle; multi-choice (not boolean) per live schema — scope.md recipe was incorrect; generator correctly read live YAML |
| `switch` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `switch_field` handle; value `'true'` (string) correct per HiddenInput serialisation |
| `button-group` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `button_group_field` handle; `options: { display: text, options: [...] }` |
| `color` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `color_field` handle |
| `calendar` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `calendar_field` handle |
| `datetime` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `datetime_field` handle |
| `date-range` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `date_range_field` handle (underscore); JS key matches YAML handle |
| `time` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `time_field` handle |
| `range` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `range_field` handle; `options: { min, max, step }` confirmed correct by lint |
| `image` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `image_field: null` — no real attachment in fixtures; correct |
| `file` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `file_field: null` — same |
| `gallery` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `gallery_field: []` — empty array; COMPOUND_ARRAY_TYPE |
| `wysiwyg` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | plain-text value (no HTML tags) to avoid Blade double-encoding; correct design decision |
| `repeater` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `repeater_field` with one row; `feature_title`/`feature_description` sub-fields |
| `tabs` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `tabs_field` with `__kind: 'tabs'`; `overview_tab`/`details_tab` handles match YAML |
| `sections` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `sections_field: []` — empty array; correct (no nested sections in kitchen-sink) |
| `children` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `children_field: []` — empty array; YAML uses `sections:` block (not `fields:`) confirmed correct by lint |
| `block-padding` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `block_padding_field` with breakpoints + presets options; COMPOUND_ARRAY_TYPE |
| `link` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `link_field: { url, label, target }` object; COMPOUND_OBJECT_TYPE |
| `icon` | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | `icon_field: 'star'` (string identifier, NOT compound per FieldRenderer) |

All 27 rows: no ✗ in any column.

**Intentional absences (confirmed correct):**
- `auto-uuid` — server-generated; correctly absent
- `migration-path` — internal plumbing; correctly absent
- `section-picker` — premium meta-control; correctly absent from free fixture

### 3.2 — Cross-Source Schema Parity Audit

All 27 handles were checked via `rg -F "<handle>" tests/e2e/free/kitchen-sink.spec.ts`. Every handle appears 3 or more times in the spec (Chain 4 sectionValues key + Chain 4 toMatchObject reference + Chain 4.3 sectionValues key) and exactly once in the YAML `handle:` declaration. No mismatch detected.

Example spot-check result:
- `email_field`: spec_hits=3, yaml_hits=1
- `date_range_field`: spec_hits=3, yaml_hits=1 (the `date-range` type uses `date_range_field` handle — underscore-to-underscore consistent)
- `block_padding_field`: spec_hits=3, yaml_hits=1

Cross-source schema parity: PASS.

### 3.3 — Helper Discipline Audit

- `rg -F '$wceWrapper' tests/e2e/free/kitchen-sink.spec.ts` → 0 hits
- `rg -F 'topLevelKeys' tests/e2e/free/kitchen-sink.spec.ts` → 0 hits

No inline copy of the `parseHiddenInputWrapper` discriminator introduced. Chain 4.3's Layer-2 readback uses `input[name="wce_data"][type="hidden"]` — a different read path (DOM attribute of the wp-admin hidden input, not the HiddenInput sentinel). This is correct — Chain 4.3 reads from WP's MetaBox-rendered hidden input (the full `_wce_data` JSON), not from the React HiddenInput component. The two paths are structurally distinct; no helper extraction is needed or appropriate here.

Helper discipline: PASS.

### 3.4 — Reachability Annotation Audit

The generator reported no reachability-blocked field types. All 27 were confirmed reachable:
1. React component exists in `src/components/fields/FieldRenderer.tsx` (EAGER_FIELD_COMPONENTS or LAZY_FIELD_COMPONENTS entry present for all 27)
2. YAML in free directory (all 27 confirmed at `site/web/app/plugins/wp-component-editor/configs/field-types/<type>.yaml`)
3. Blade data-dump surfaces the full `$data` object via `json_encode`, covering all field types that round-trip through the fragments endpoint

No `test.skip` or `structural-gap` annotations were needed. The Layer-3 toMatchObject assertion covers all 27 types without silent omission.

Reachability annotation audit: PASS (no reachability blockers; no annotation gaps).

### 3.5 — Validations-Array Correctness

`.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` entry for `ftc-8-1`:
```yaml
validations: [type-check, lint, test, build, browser]
```
Correct. No deviation.

### 3.6 — Layer-2-as-bug-surfacer Audit

The generator surfaced two pre-existing failures in `tests/e2e/free/migrations-per-page.spec.ts` per the `test-failures-never-out-of-scope` rule:

1. **IFM-M2 fix** (`migrations-per-page.spec.ts`): Added Shape-1 sentinel handling (`$wceWrapper: true`) before the legacy Shape-2 check in the inline `readHiddenInputState` discriminator. This was a surgical production-observable fix — HiddenInput.tsx emits the 3-key sentinel shape when top-level `lostValues` are non-empty; the missing branch caused IFM-M2 to key at the wrong level.

2. **IFM-M3 fix** (`migrations-per-page.spec.ts`): Changed `not.toHaveProperty('newHandle')` to `expect(values['newHandle']).toBe('')` because `newHandle` is a configured text field that always reconciles to `''` via `reconcileFields`.

Neither fix papers over a failure with a guard or removes an assertion. Both trace to real production-observable behaviour (HiddenInput sentinel shape, React reconciliation initialisation). The fixes are in scope per `regression-net-layer-2-surfaces-real-production-bugs` (weight 4).

The generator did NOT encounter any Layer-2/3 Playwright failures from the kitchen-sink chain itself that traced to a production bug — the fragments round-trip passed cleanly for all 27 field types.

Layer-2-as-bug-surfacer audit: PASS.

### 3.7 — Standard Qualitative Dimensions

**TypeScript discipline**: No `any` introductions. `as unknown[]`, `as unknown`, `as unknown as { ... }` casts are appropriately scoped (used where the value type genuinely crosses a boundary, e.g., repeater rows, tabs TaggedTabsValue, nullable media fields). `CreatedPost`, `ClipboardEntry` interfaces are correctly typed. `postJson<T>` generic helper is well-typed. No new type suppressions.

**React/component conventions**: Not applicable — no React source files touched.

**Test design**: Multi-layer assertion shape is correct:
- Chain 1.0: Layer-0 (structural fixture check — no network)
- Chain 1.1: Layer-1 (UI save) + Layer-2 (on-disk YAML)
- Chain 4.1/4.2: Layer-1 (REST create) + Layer-2 (REST readback) + Layer-3 (fragments render data-dump)
- Chain 4.3/4.4: Layer-1 (UI form submit) + Layer-2 (DOM hidden-input readback)

No Layer-1-in-disguise found. The fragments endpoint is genuinely distinct from the REST meta write path (PHP Blade render cycle, not a React re-render).

**Fixture isolation**: Round-trip targets in Chain 1 and Chain 2 use timestamp-suffixed handles. Chain 4/4.3/4.4/6 create posts via REST and delete them in `afterAll`/`afterEach`. The committed `kitchen-sink-free.yaml` is read-only in the spec (only Chain 1.0 reads it via `fs.readFileSync`; it is not overwritten at runtime). Git status confirms `kitchen-sink-free.yaml` is only modified by the generator's static authoring, not by any Playwright side-effect.

**Latitudinal decision (Chain 1.0)**: The generator chose the (1.0) read-only fixture-coverage check over the (1.2) UI-driver shape. This is documented in a code comment citing `playwright-kitchen-sink.md §"Latitudinal Decision Points"`. Rationale is sound — 27 field-type picker rows would produce an unstable, label-colliding Playwright interaction; the Layer-0 structural assertion is the correct lower-friction default. Not a finding.

**Scope.md recipe divergence**: The `field-type-yaml-recipes.md` recipe file had three inaccuracies (`checkbox`, `range`, `children`). The generator correctly prioritised live schema (lint output) over the stale prose. This is documented in the generator's process reflection. The evaluator confirms the final YAML shapes are correct per lint:config validation. The recipe file inaccuracies are a **low-severity finding** (documentation drift, not a deliverable defect).

**No new lint:config validation path for the e2e fixture directory**: The `npm run lint:config` command in the Makefile validates `site/web/app/themes/sage/resources/views/blocks` — not the `tests/e2e/fixtures/sections/` directory. The evaluator ran `node scripts/lint-config.js tests/e2e/fixtures/sections/` directly and confirmed it passes. This gap (the e2e fixtures directory not being in the default `lint:config` invocation) is a **low-severity finding** — it does not affect this task's validity since the evaluator verified it manually, but it is a latent coverage gap for future tasks.

## Phase 4 — Verdict

All Phase 1 mechanical checks exited 0. Phase 2 Playwright dispatch passed with cleanup-invariant clean (25 passed, 2 premium-only skips). Phase 3 qualitative review surfaces:

- 0 critical findings
- 0 high findings
- 2 low-severity findings (recipe file documentation drift; e2e fixture directory not in default lint:config path) — neither blocks the verdict

```yaml
verdict: pass
iteration: 1
```
