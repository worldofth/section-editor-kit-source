# Evaluator Result: ftc-3-1 (iter-1)

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: passed

# Verdict
verdict: pass
iteration: 1
```

---

## Phase 1: Mechanical Checks

### Type-check
Command: `npm run type-check`
Exit code: 0
Output: `tsc -b --noEmit` — no errors, no output.

### Lint
Command: `npm run lint`
Exit code: 0
Output: `eslint .` — no errors, no output.

### Test
Command: `npm run test --`
Exit code: 0
Output summary: 130 test files passed, 2035 tests passed, 0 failures.
Notable stderr (warnings only, not failures): act(...) warnings from OEmbedField and MassMigrationPage tests (pre-existing, not diff-introduced). No file named in the diff appeared in any failure.

### Build Invariants
Not applicable — this task modifies a TypeScript type declaration (no runtime emission), Node scripts (build-tooling, not bundled), and JSON config. None flow into the React bundles.

---

## Phase 2: Browser Testing

Not applicable — `browser` is not in this task's validations array.

---

## Phase X: Schema Pipeline Parity Audit

### Sub-phase X.1 — Cross-Source Identifier Sweep

Sweep command run:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -Fn 'FieldTypeConfig' src/types/index.ts ; \
  rg -Fn "type: 'FieldTypeConfig'" scripts/generate-schema.js ; \
  rg -Fn 'field-type.schema.json' scripts/check-schema-freshness.js ; \
  rg -Fn 'FieldTypeConfig' scripts/check-schema-freshness.js ; \
  rg -Fn "'field-type'" scripts/lint-config-core.js ; \
  rg -Fn "'field-type'" scripts/lint-config.js ; \
  rg -Fn 'schema=field-type' package.json ; \
  rg -Fn 'field-type.schema.json' site/web/app/plugins/wp-component-editor/schemas/
```

Verbatim sweep output:

```
1278:export interface FieldTypeConfig {
11:  { type: 'FieldTypeConfig', out: `${outDir}/field-type.schema.json` },
13:const schemaFiles = ['component.schema.json', 'post-type.schema.json', 'field-type.schema.json'];
49:        `--out ${join(tmpDir, 'field-type.schema.json')}`,
46:        '--type FieldTypeConfig',
13: * @param {'component' | 'post-type' | 'field-type'} schemaType
17:if (schemaType !== 'component' && schemaType !== 'post-type' && schemaType !== 'field-type') {
18:    "lint:config:field-types": "node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types",
site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json:4:  "$id": "./field-type.schema.json",
```

Parity table:

| # | Identifier | Canonical source | Expected hits | Observed hits | Verdict |
|---|---|---|---|---|---|
| 1 | `FieldTypeConfig` interface declaration | `src/types/index.ts` | ≥1 | 1 (line 1278) | PASS |
| 2 | `FieldTypeConfig` schemas-array target | `scripts/generate-schema.js` | ≥1 | 1 (line 11) | PASS |
| 3 | `field-type.schema.json` in schemaFiles | `scripts/check-schema-freshness.js` | ≥1 | 2 (lines 13, 49) | PASS |
| 4 | `FieldTypeConfig` generation block | `scripts/check-schema-freshness.js` | ≥1 | 1 (line 46) | PASS |
| 5 | `'field-type'` schemaType union | `scripts/lint-config-core.js` | ≥1 | 1 (line 13) | PASS |
| 6 | `'field-type'` CLI enum + help string | `scripts/lint-config.js` | ≥2 (enum + help) | 1 quoted (`'field-type'` at line 17, enum check); help string at line 13 uses unquoted `field-type` inside a string literal so the `'field-type'` pattern does not match it | NOTE — see below |
| 7 | `--schema=field-type` invocation | `package.json` | ≥1 | 1 (line 18) | PASS |
| 8 | `field-type.schema.json` artefact existence | `site/.../schemas/` | ≥1 (file exists) | 1 (file exists, `$id` line 4) | PASS |

**Row 6 note**: The sweep pattern `rg -Fn "'field-type'" scripts/lint-config.js` returns 1 hit (the enum check, line 17). The help string on line 13 reads `[--schema=component|post-type|field-type]` — the identifier is present and correctly updated, but it is embedded in a prose string without surrounding single-quotes, so the quoted-pattern sweep produces only 1 match. Reading `scripts/lint-config.js` directly confirms both sub-edits landed:
- Line 13: `console.error('Usage: node scripts/lint-config.js <directory> [--schema=component|post-type|field-type]');`
- Line 17: `if (schemaType !== 'component' && schemaType !== 'post-type' && schemaType !== 'field-type') {`

Both the enum check and the help string are updated correctly. This is a sweep-pattern false-negative, not a content gap. No finding.

All 8 rows: PASS.

### Sub-phase X.2 — Schema-Freshness Closure

```
$ npm run generate:schema
> wp-component-editor@0.0.0 generate:schema
> node scripts/generate-schema.js

Generating schema for SectionConfig...
Generating schema for PostTypeConfig...
Generating schema for FieldTypeConfig...
Post-processing schemas...
Done.
```

Exit code: 0.

```
$ npm run check:schema
> wp-component-editor@0.0.0 check:schema
> node scripts/check-schema-freshness.js

Schemas are up to date.
```

Exit code: 0. Output: "Schemas are up to date." — freshness gate is green.

`npm run generate:schema` regeneration produced no diff against the committed `field-type.schema.json` (the freshness check passes, confirming no drift). `field-type.schema.json` appears in `git status` as an **untracked new file**, not as a modification to an existing file — confirming it was created by the pipeline, not hand-edited.

Schema-generation-invariant: PASS.

### Sub-phase X.3 — Lint-Config Closure

```
$ npm run lint:config:field-types
> wp-component-editor@0.0.0 lint:config:field-types
> node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types

✓ address.yaml
✓ block-padding.yaml
✓ button-group.yaml
✓ calendar.yaml
✓ checkbox.yaml
✓ children.yaml
✓ color.yaml
✓ date-range.yaml
✓ datetime.yaml
✓ email.yaml
✓ file.yaml
✓ gallery.yaml
✓ hidden.yaml
✓ icon.yaml
✓ image.yaml
✓ link.yaml
✓ location.yaml
✓ map.yaml
✓ menu.yaml
✓ number.yaml
✓ oembed.yaml
✓ password.yaml
✓ post-object.yaml
✓ radio.yaml
✓ range.yaml
✓ repeater.yaml
✓ sections.yaml
✓ select.yaml
✓ switch.yaml
✓ tabs.yaml
✓ taxonomy.yaml
✓ text.yaml
✓ textarea.yaml
✓ time.yaml
✓ url.yaml
✓ user.yaml
✓ wysiwyg.yaml

37 files checked, 37 passed, 0 failed
```

Exit code: 0. Outcome A — all 37 YAMLs validate. Generator's handoff Acceptance Reasoning (d) declares Outcome A and correctly notes the directory contains 37 files (not the 23 stated in the prompt — the discrepancy is explained and the actual count is correct). PASS.

### Sub-phase X.4 — Generated Schema Shape Sanity

Top 40 lines of `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`:

```json
{
  "$ref": "#/definitions/FieldTypeConfig",
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "./field-type.schema.json",
  "title": "Field Type Config",
  "definitions": {
    "AddressFieldOptions": { ... },
    ...
  }
}
```

Shape confirms:
- Top-level `$schema`: `"http://json-schema.org/draft-07/schema#"` — present
- Top-level `$ref`: `"#/definitions/FieldTypeConfig"` — present
- Top-level `$id`: `"./field-type.schema.json"` — present
- Top-level `title`: `"Field Type Config"` — present
- `definitions` object containing `FieldTypeConfig` and referenced sub-types — present

Shape mirrors the sibling schemas. PASS.

---

## Phase 3: Qualitative Code Review

All Phase 1 checks passed and Phase X surfaced no Critical findings. Phase 3 runs.

### Diff reviewed

The full `git diff` was read. Key observations:

**JSDoc parity** — `FieldTypeConfig`'s interface-level docblock follows the same multi-line pattern as `SectionConfig` and `PostTypeConfig`: a purpose paragraph, parsed-from contract, and a minimal YAML example. Each property carries a `/** ... */` one-liner. Conventions match.

**Insertion-point correctness** — The new interface is placed at line 1253–1291, directly after `PostTypeConfig`'s closing `}` at line 1251 and before the `// ============================================================================\n// Runtime Data (stored as JSON)` comment at line 1293. Position is correct.

**Mirror-shape parity for the schemas array entry** — The new entry in `scripts/generate-schema.js` is `{ type: 'FieldTypeConfig', out: \`${outDir}/field-type.schema.json\` }` — same property names (`type`, `out`) as the existing two entries. No drift.

**Mirror-shape parity for the freshness generation block** — The new `execSync` block in `scripts/check-schema-freshness.js` uses the same arguments-array shape (`bin`, `--path`, `--type`, `--tsconfig`, `--jsDoc extended`, `--out`), same `.join(' ')` form, same `{ cwd: projectRoot, stdio: 'pipe' }` options object, and same indentation as the existing two blocks. No drift.

**JSDoc-vs-runtime parity in lint-config** — `lint-config-core.js`'s `@param` union is `{'component' | 'post-type' | 'field-type'} schemaType` (line 13). `lint-config.js`'s runtime check is `schemaType !== 'component' && schemaType !== 'post-type' && schemaType !== 'field-type'` (line 17), and the help string is `[--schema=component|post-type|field-type]` (line 13). All three agree on the legal values.

**No-hand-edit on the generated schema** — `git status` confirms `field-type.schema.json` is an untracked **new file** (not a modification to a pre-existing file). The generator created it exclusively via `npm run generate:schema`. Invariant holds.

**Import convention** — No new `import` statements were added by this task's diff. The `lint-config-core.js` change is a JSDoc-only edit; no new `require`/`import` was introduced. Not applicable to verify, but confirmed no violation.

**No barrel exports** — `FieldTypeConfig` is exported directly from `src/types/index.ts` (line 1278: `export interface FieldTypeConfig {`). No intermediate re-export file was introduced.

**Deviation for `post-process-schema.js`** — The generator correctly identified and fixed a latent pipeline gap: `scripts/post-process-schema.js` had a hardcoded schemas array that excluded `field-type.schema.json`, causing the `allOf→oneOf` discriminator conversion to be skipped. The fix adds one entry to that array. The deviation is classified `pre_approved: true, budget_counted: false` and correctly cites `discovery-first-scope-expansion-vs-phase-boundary-deferral`. The fix is self-contained and introduces no architectural drift. The deviation is properly documented.

**Acceptance Reasoning cross-check:**

- **(a) Per-edit verbatim citation** — All seven edits (including the deviation) are enumerated with pre-edit and post-edit `rg -F` counts. Counts match independent verification. Subsection complete and enumerable.
- **(b) Schema-generation-invariant compliance** — Confirms two generation runs (before and after the post-process fix), both exit 0; freshness check output "Schemas are up to date." cited verbatim; no hand-edit claim confirmed. Subsection complete.
- **(c) Cross-source parity per identifier** — All 7 directive-table rows enumerated with verbatim text written. Matches my sweep observations. Subsection complete.
- **(d) Discovery-first fixes** — Declares Outcome A (no YAML fixes needed; all 37 validated cleanly after the post-process pipeline fix). Correctly explains that the initial 0/37 failure was a pipeline gap, not a YAML shape mismatch, and that no YAML files required editing. Subsection complete and accurate.
- **(e) Final tri-gate** — Cites `npm run type-check`: exit 0, `npm run lint`: exit 0, `npm run test --`: 130 files / 2035 tests / exit 0. Matches Phase 1 results. Subsection complete.

No qualitative issues found.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All Phase 1 mechanical checks passed (type-check, lint, test — 130 files, 2035 tests). Phase X is all-clean (parity sweep 8/8 rows pass, freshness gate "Schemas are up to date.", lint:config:field-types 37/37 pass, schema shape mirrors sibling schemas). No qualitative issues. Acceptance Reasoning subsections (a)–(e) are complete and enumerable.
