# Evaluator Result — e2e-7.5-4 (Iteration 1): Chain 4.3 React Reconciliation Save Round-Trip

## Verdict

**pass**

All Phase 1 mechanical checks green. Phase 2 browser dispatch green on both environments. Phase 3 qualitative review clean with two minor findings (one annotation-only, one naming-convention deviation — neither pass-blocking).

---

## Phase 1 — Mechanical Checks

### type-check

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```

**Result: green.** No output; zero errors. `execFileSync` import resolves cleanly because `node:child_process` is in the TypeScript lib definitions. `postJson`, `readNonce`, `CreatedPost` are in-file; no undeclared helpers.

### lint

```
> wp-component-editor@0.0.0 lint
> eslint .
```

**Result: green.** No output; zero warnings or errors.

### test (Vitest)

```
Test Files  112 passed (112)
      Tests  1777 passed (1777)
   Duration  19.21s
```

**Result: green.** All 1777 unit tests pass. Spec edits did not introduce any Vitest regressions.

### build (free)

```
> tsc -b && vite build
✓ 2882 modules transformed.
✓ built in 2.35s
```

**Result: green.**

### build (premium)

```
> tsc -b && vite build
✓ 2909 modules transformed.
✓ built in 2.58s
```

**Result: green.**

---

## Phase 2 — Browser / Runtime Verification

### Pre-Dispatch Environmental Checks

**Permalink structure:**

```
wce_free: /%postname%/
wce_premium: /%postname%/
```

Both non-empty. Pass.

**Container env-var propagation (`wce_premium_php_fpm`):**

```
WCE_E2E_FIXTURES=
WCE_E2E_FIXTURES_PATH=
```

Note: `rg` is not available inside the container; verified via `grep`. Both vars present (empty values). Pass.

**Leftover mu-plugin check:**

```
clean
```

No `wce-e2e-fixtures` in `site/web/app/mu-plugins/`. Pass.

### Pre-Dispatch Spec Edit Verification

**Chain 4.3 heading present in both files:**

```
tests/e2e/premium/kitchen-sink.spec.ts: *   Chain 4.3 — React reconciliation save round-trip (regression-net for pa-8.5-2)
tests/e2e/premium/kitchen-sink.spec.ts:// Chain 4.3 — React reconciliation save round-trip (premium)
tests/e2e/premium/kitchen-sink.spec.ts:test.describe('Chain 4.3 — React reconciliation save round-trip (premium)', () => {
tests/e2e/free/kitchen-sink.spec.ts: *   Chain 4.3 — React reconciliation save round-trip (regression-net for pa-8.5-2)
tests/e2e/free/kitchen-sink.spec.ts:// Chain 4.3 — React reconciliation save round-trip (free)
tests/e2e/free/kitchen-sink.spec.ts:test.describe('Chain 4.3 — React reconciliation save round-trip (free)', () => {
```

Three hits per file (top-comment, section header, describe block). Pass.

**`test.describe.serial` regression check:**

Zero hits. `test.describe.configure({ mode: 'serial' })` form used throughout. Pass.

**Canonical test name present in both files:**

```
tests/e2e/free/kitchen-sink.spec.ts:  test('4.3.1 React reconcile-and-save preserves existing data through React data layer', async ({
tests/e2e/premium/kitchen-sink.spec.ts:  test('4.3.1 React reconcile-and-save preserves existing data through React data layer', async ({
```

Both files. Pass.

### Kitchen-Sink Dispatch

**Free (`kitchen-sink-free`):**

```
Running 14 tests using 4 workers
  ✓ 1.1, 2.1, 4.1, 4.2, 6a, 6b, 6c, 1.1 (spot-check x2), 3.1-setup ...
  ✓ [Chain 4.3 - free] 4.3.1 React reconcile-and-save preserves existing data through React data layer (2.2s)
  - 3.1 live preview chain is premium-only (skip)
  - 5.1 globals chain is premium-only (skip)

  2 skipped
  12 passed (15.3s)
kitchen-sink-free wall-clock: 15929 ms
```

**Result: pass.**

**Premium (`kitchen-sink-premium`):**

```
Running 14 tests using 4 workers
  ✓ 1.1, 2.1, 3.1, 4.1, 4.2, 5.1, 6a, 6b, 6c, spot-checks ...
  ✓ [Chain 4.3 - premium] 4.3.1 React reconcile-and-save preserves existing data through React data layer (2.3s)

  14 passed (18.0s)
kitchen-sink-premium wall-clock: 18631 ms
```

**Result: pass.**

### Catch-Verdict Expectations

**Expected vs. actual counts:**

| Environment | Expected (prompt) | Actual |
|---|---|---|
| Free | 12 passed + 1 skipped | 12 passed + 2 skipped |
| Premium | 14 passed + 0 skipped | 14 passed + 0 skipped |

**Finding (annotation-only, non-blocking):** The evaluator prompt's free pre-task baseline was stated as "11 passed + 1 skipped → 12 passed + 1 skipped". The actual baseline was "11 passed + 2 skipped" (both Chain 3.1 and Chain 5.1 have always been scope-skipped on free; the top-comment block lists both as premium-only). The post-task count is "12 passed + 2 skipped" — which is the correct increment (+1 passed for Chain 4.3.1). The prompt's baseline count was off by one skip; the increment is correct. Not a generator issue.

### Per-Chain Wall-Clock Check

```
Chain 4.3.1 free: 2.2s
Chain 4.3.1 premium: 2.3s
```

Both well under the 60s split heuristic. No wall-clock finding.

### Post-Run Cleanup Verification

```
git status site/web/app/mu-plugins/  → nothing to commit, working tree clean
git diff site/web/app/themes/        → (empty)
ls site/web/app/mu-plugins/          → bedrock-disallow-indexing  bedrock-autoloader.php
git diff tests/e2e/fixtures/         → (empty)
```

All four checks clean.

**Database orphan check:**

```
docker exec wce_premium_php_cli wp post list --post_type=wce_e2e_test --field=ID
(empty)
```

Zero orphaned posts. afterAll cleanup is working correctly.

---

## Phase 3 — Qualitative Code Review

### Cross-environment correspondence

`diff <(rg -F "Chain 4.3" tests/e2e/free/kitchen-sink.spec.ts) <(rg -F "Chain 4.3" tests/e2e/premium/kitchen-sink.spec.ts)` shows only environment-specific differences:

- `free` vs `premium` in describe heading, section header comment, sectionHandle, sectionValues shape (three text fields vs heading + body_text + cta_link compound), title string, and body-text copy.
- Structural shape is identical: `test.describe` + `test.describe.configure({ mode: 'serial' })` + `afterAll` + single `4.3.1` test body.

Pass.

### Chain placement

```
Chain 4 (premium): line 402 / 405
Chain 4.3 (premium): line 557 / 582
Chain 5 (premium): line 765 / 789
```

Line order 402 < 557 < 765. Correct. Pass.

### Multi-layer shape

The generator used the pattern `const sections = wceData[fieldHandle]; expect(sections, '...').toHaveLength(1)` rather than the literal `expect(wceData.sections, ...)` form assumed by the evaluator prompt's search command. The evaluator prompt's `rg -F "expect(wceData.sections"` returns no hits — however, the load-bearing assertion is present and correct:

```typescript
const sections = wceData[fieldHandle];
expect(sections, 'sections must not be silently emptied by React reconcile').toHaveLength(1);
expect(sections[0].handle).toBe(sectionHandle);
expect(sections[0].values).toMatchObject(sectionValues);
```

This is the correct form for the `{ content: [...] }` envelope (deviation (b)) — using `fieldHandle = 'content'` as the key. The indirection through a local variable is semantically equivalent to `wceData.sections`. **Finding (non-blocking, naming convention):** the evaluator prompt's grep pattern assumed the static context's `sections` key name; the generator correctly adapted to `fieldHandle = 'content'`. The assertion is load-bearing and correct.

Layer 1 (form.submit + waitForURL + `.notice-success` / `#message.updated`) and Layer 2 (hidden-input readback + `toHaveLength(1)` + `.toMatchObject(sectionValues)`) are both present. Pass.

### Top-comment update

```
tests/e2e/free/kitchen-sink.spec.ts:  *   Chain 4.3 — React reconciliation save round-trip (regression-net for pa-8.5-2)
tests/e2e/premium/kitchen-sink.spec.ts: *   Chain 4.3 — React reconciliation save round-trip (regression-net for pa-8.5-2)
```

Both files updated. Top-comment entry appears between Chain 4 and Chain 5. Pass.

### Sweep table audit

Generator handoff's sweep table enumerates:

| Sweep entry | Present? |
|---|---|
| `tests/e2e/premium/kitchen-sink.spec.ts` Chain 4.3 insertion (author) | Yes |
| `tests/e2e/free/kitchen-sink.spec.ts` Chain 4.3 insertion (author) | Yes |
| Spec top-comment updates (both files, edit) | Yes |
| `import { execFileSync }` (both files, add) | Yes |
| Existing chains (skip — out of scope) | Yes |
| Production plugin code (skip) | Yes |
| Mu-plugin (skip) | Yes |
| Fixture YAMLs (skip) | Yes |

Pass.

### Latitudinal decisions audit

| Decision | Present? | Aligns with Phase 7 precedent? |
|---|---|---|
| POM extraction: inline | Yes | Yes |
| Chain split: no split (wall-clock measured) | Yes | Yes — 2.3–2.7s per test |
| Environmental omit-vs-skip: both authored | Yes | Yes |

All three recorded. Pass.

### Helper imports

```
async function postJson<T>(  → present in both free and premium spec files
```

`readNonce` and `CreatedPost` are in-file in both specs. All helpers used by Chain 4.3 are in scope. Type-check confirmed this mechanically (Phase 1 green). Pass.

### Scope containment

```
git status:
  modified: .context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-4/handoffs/index.yaml
  modified: tests/e2e/free/kitchen-sink.spec.ts
  modified: tests/e2e/premium/kitchen-sink.spec.ts
  untracked: handoffs/generator-result-1.md
  untracked: handoffs/process-reflection-generator.md
```

Only the two spec files modified (plus task-folder bookkeeping). No production plugin code, mu-plugin, fixture YAMLs, or other files touched. Pass.

---

## Deviation Validation

The generator's three structural deviations from the static context's canonical body were all validated against production code:

### (a) WP-CLI shell-out for post-meta seeding

**Validated.** `site/web/app/plugins/wp-component-editor/includes/PostMeta.php:12` confirms `'show_in_rest' => false`. REST write of `meta._wce_data` would silently be dropped by WordPress's meta REST handler. WP-CLI `docker exec` shell-out is the only available write path. The generator's `execFileSync('docker', ['exec', '-w', '/var/www/html', 'wce_{env}_php_cli', 'wp', '--allow-root', 'post', 'meta', 'update', ...])` pattern is correct and empirically confirmed by the passing test dispatch (post-edit page loaded the seeded data and the Layer 2 assertion passed).

### (b) JSON envelope `{ content: [...] }` not `{ sections: [...] }`

**Validated.** `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` declares a single sections-type field with `handle: content`. The `_wce_data` envelope is keyed by field handle, not by a literal `"sections"` key. The generator's use of `fieldHandle = 'content'` is correct.

### (c) Layer 2 readback via hidden input, not REST GET

**Validated.** `site/web/app/plugins/wp-component-editor/includes/MetaBox.php:77` emits `<input name="wce_data" type="hidden" value='...'>` with the freshly-persisted post-meta value. REST GET `?context=edit` would not expose `_wce_data` (same `show_in_rest => false` gate). The generator's DOM read via `page.locator('input[name="wce_data"][type="hidden"]').first().getAttribute('value')` correctly targets this hidden input.

### (d) form.submit() evaluate instead of page.click('#publish')

**Validated empirically.** The passing dispatch (both environments, 2.2–2.3s per test, Layer 1 success notice asserted, Layer 2 readback asserted) confirms form.submit() fires the correct form handler. `page.click('#publish')` is not used in the shipped bodies.

---

## Findings Summary

| # | Severity | Finding | Impact |
|---|---|---|---|
| F-1 | Annotation-only (non-blocking) | Free pre-task skip count in evaluator prompt was stated as 1 (Chain 5.1); actual baseline is 2 (Chain 3.1 + Chain 5.1). Post-task count is 12 passed + 2 skipped — correct increment. Not a generator issue. | None — correct increment |
| F-2 | Annotation-only (non-blocking) | Layer 2 load-bearing assertion uses `const sections = wceData[fieldHandle]; expect(sections, ...).toHaveLength(1)` rather than the inline `expect(wceData.sections, ...).toHaveLength(1)` form assumed by the evaluator prompt's grep pattern. Assertion is semantically equivalent and correct for the `{content:[]}` envelope shape. | None — functionally correct |

No hard findings. No scope-containment violations. No cleanup invariant violations.

---

## Iteration

This is iteration 1. Verdict: **pass**. No generator iteration required.
