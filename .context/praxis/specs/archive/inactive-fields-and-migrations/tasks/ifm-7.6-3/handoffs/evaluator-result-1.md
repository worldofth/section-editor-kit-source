# Evaluator Result: ifm-7.6-3

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  php-test: passed
  build: passed
  browser: passed
  overall: passed

browser_checkpoints:
  - description: "setup-premium: authenticate against premium site"
    status: passed
  - description: "Test A — React reconcile: flat-dotted-key lostValues source migrates to tabs destination — Layer 1 UI"
    status: passed
  - description: "Test A — React reconcile: Layer 2 hidden-input readback (values.tabs.seo.description === SOURCE_VALUE)"
    status: passed
  - description: "Test B — Mass-migration REST: Layer 1a GET preview returns PendingChange with pathFrom/pathTo/currentValue"
    status: passed
  - description: "Test B — Mass-migration REST: Layer 1b POST apply returns applied: true, empty failures"
    status: passed
  - description: "Test B — Mass-migration REST: Layer 2 WP-CLI meta readback — values.tabs.seo.description === SOURCE_VALUE, meta_desc absent"
    status: passed

feedback:
  - issue: "Test A Layer 2 is conditional on hidden-input presence rather than unconditional"
    why: |
      The playwright-spec-multi-layer-assertion-shape lesson (weight 4) requires Layer 2 to be
      unconditional where the hidden input is present in the page topology. The current
      implementation wraps the entire Layer 2 block in `if (isHiddenPresent)` — if the
      hidden input is absent (e.g. due to a React mount failure), Layer 2 silently passes
      without asserting anything, masking a potential regression. Precedent in
      migrations-recursive-descent.spec.ts reads the hidden input directly without a guard.
    suggestion: |
      Replace the `isHiddenPresent` guard with a waitFor assertion that confirms the hidden
      input is present before reading it. The pattern used in migrations-recursive-descent.spec.ts
      calls `inputValue()` directly after the editor mounts; applying the same pattern here
      makes Layer 2 unconditional:

        const rawHidden = await page.locator('input[name="wce_data"][type="hidden"]').inputValue();
        const storedValues = parseHiddenInputWrapper(rawHidden);
        // ... assertions as-is ...

      Remove the `isHiddenPresent` variable and the surrounding `if` block entirely.
    files:
      - "tests/e2e/premium/migrations-content-type-tabs.spec.ts"

verdict: iterate
iteration: 1
```

---

## Phase 1 — Mechanical Results

All six gates pass.

- **type-check**: `npm run type-check` — clean (0 output, exit 0).
- **lint**: `npm run lint` — clean (0 output, exit 0).
- **test**: 1961/1961 Vitest tests pass (123 test files). Cases 13 and 14 green. All 16 prior cases unchanged.
- **build**: Both free and premium bundles built cleanly. Premium main bundle: `main-Cq5bH1mp.js`, 507.78 kB, 2.57s.
- **php-test**: `make test` — 227/227 tests, 1220 assertions. RunnerTest testdox confirmed all 18 fixture cases discovered and passing (cases 13 and 14 shown with full names via `--testdox`).
- **bind-mount**: SHA256 host ↔ container match confirmed (`MOUNT OK`). Both sides: `3fac109963eae811e18bb6efd6234fe96c9218275cdfc8e8e00c11dada6fccf3`.

## Phase 2 — Browser

**Pre-dispatch checks**:
- Project name `spot-check-premium` confirmed in `playwright.config.ts`.
- Permalink structure: `/%postname%/` on premium site.
- `site/web/app/mu-plugins/` — clean (only `bedrock-disallow-indexing` + `bedrock-autoloader.php`; no leftover e2e plugins).
- Bundle freshness: premium `main-Cq5bH1mp.js` built at 18:26:37, runner.ts modified at 18:06:36 — bundle is newer.

**Dispatch**: `npx playwright test --project=spot-check-premium tests/e2e/premium/migrations-content-type-tabs.spec.ts --output=test-results/spot-check-premium`

- 3 tests (setup + Test A + Test B), 3 passed. Wall-clock: 12,399 ms.

**Post-run cleanup**:
- `git status site/web/app/mu-plugins/` — clean.
- `git diff tests/e2e/fixtures/` — no changes (only the new yaml file is untracked).
- No leftover e2e mu-plugins.
- `git diff tests/fixtures/migrations/parity-cases.json` — additions only at end of `cases[]`, starting at line 371. Existing 12 + 4 named cases are byte-identical.

## Phase 3 — Qualitative Code Review

### 1. Cross-source parity (cross-source-schema-parity, weight 5)

Both runners' fixes are byte-equivalent in behaviour. The three new private methods in PHP (`pathExistsInLostValues`, `getAtPathFromLostValues`, `deleteAtPathFromLostValues`) and the two new TS helpers (`getAtPathFromLostValues`, `deleteAtPathFromLostValues`) share identical decision logic: `count/length > 1 && key in record`. PHPUnit `assertSame` (order-sensitive) passes on both cases 13 and 14, confirming output is structurally identical across runners. The testdox run shows all 18 PHPUnit fixture cases pass.

### 2. Dual-strategy fallback does not regress nested-object case

Case 11b (`lostValues: { "tabs": { "seo": { "meta_desc": "nested description" } } }`) uses a nested object under the literal key `"tabs"`. For this case, `fromDotted = "tabs.seo.meta_desc"` — that string is NOT a key in lostValues (only `"tabs"` is), so the flat-key branch is skipped and nested traversal runs. Case 11b passes (both Vitest and PHPUnit), confirming the fallback is correct.

### 3. Cases 13 + 14 genuinely test the flat-dotted-key path

Case 13 places `"tabs.seo.meta_desc"` as a verbatim top-level key in lostValues. Before the fix, `getAtPath` would attempt to find a nested key `tabs` (which does not exist in this lostValues — the only key is the flat dotted string) and return `{found: false}`, causing a silent no-op. The case expected the value to move to `values.tabs.seo.description` and `lostValues` to be empty — this cannot pass on the old code path. The expected outputs for cases 11b and 13 are structurally different (`lostValues: { "tabs": { "seo": {} } }` vs `lostValues: {}`), ruling out convergence on the same wrong answer.

Case 14 exercises the `values` side with nested traversal (`values.tabs.seo.meta_desc` exists as a nested object) plus an asymmetric destination (`summary` at top level). The existing `getAtPath` correctly handles this — no fix was needed for the values side — and the test confirms backward compatibility.

### 4. Multi-layer assertion completeness

Test B: both Layer 1a (GET preview) and Layer 1b (POST apply) are unconditional before Layer 2 (WP-CLI meta readback). Layer 2 is unconditional.

Test A: Layer 1 (`expect(descriptionInput).toHaveValue(SOURCE_VALUE)`) is unconditional. Layer 2 is wrapped in `if (isHiddenPresent)` — conditional on `hiddenInput.count() > 0`. This is the finding recorded in the feedback section. Per `playwright-spec-multi-layer-assertion-shape` (weight 4), Layer 2 must be unconditional where the input is present in the page topology. The hidden input is always present on the post-edit screen when a WCE config exists for the post type (the test waits for `.cf-section-editor` to attach before proceeding); the guard should be replaced with a direct `inputValue()` call. The test passed in this run because the hidden input was present, but the guard creates a silent pass-through risk.

### 5. parseHiddenInputWrapper form

The new spec adds a third shape arm (sentinel `$wceWrapper: true`) before the 2-key structural check. This is correct per the generator's deviation note: `HiddenInput.tsx` emits a 3-key sentinel shape when lostValues are non-empty. The 2-key structural form (Shape 2) correctly handles the PHP apply endpoint output. The structural-key-presence discipline is maintained — no nested-object inspection.

### 6. wce_e2e_test_tabs fixture isolation

`register_post_type('wce_e2e_test_tabs', [...])` in `wce-e2e-fixtures.php` mirrors `wce_descent_test` exactly: `public: false`, `exclude_from_search: false`, `show_ui: true`, `show_in_menu: false`, `show_in_rest: true`. The `exclude_from_search: false` rationale is documented inline matching the wce_descent_test comment. The yaml fixture does not extend `wce_e2e_test.yaml` (correct — separate post type per the Decision 2 rationale).

### 7. No path-find-then-loop walker

The new helpers (`getAtPathFromLostValues`, `deleteAtPathFromLostValues`) are pure descent-by-key operations. The only `find()` call in runner.ts is in `resolveFieldConfig` (unchanged — head-segment match in fieldConfigs, not a tabs-path enumerator). No loop enumerates "places tabs can live."

### 8. FR-5 contract boundaries

`ARRAY_FIELD_TYPES` (`repeater`, `sections`, `children`) is untouched. Case 7d (`items.title` through a repeater) still produces `target-is-array` — the fix does not widen beyond FR-5.

### 9. Standard audits

- No barrel exports in new files.
- No `console.log` in any changed file.
- runner.ts imports use `@/types` and `@/lib/migrations/path` (existing direct paths, not barrel shapes).
- No `from "@/lib"` patterns.

### Summary

The Outcome B finding is well-founded, the fix is narrow and correct, and the parity coverage is genuine. One finding requires iteration: Test A's Layer 2 conditional guard. All six mechanical gates pass and both Playwright tests complete successfully; the finding is a testability/robustness issue in the spec itself, not a production code defect.
