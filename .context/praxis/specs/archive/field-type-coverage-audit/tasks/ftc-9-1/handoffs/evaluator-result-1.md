# Evaluator Result: ftc-9-1

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed

# Browser Checkpoints
browser_checkpoints:
  - description: "setup-premium — authenticate against premium site"
    status: passed
    screenshot: "(no screenshot captured — setup step)"
  - description: "spot-check-relational-dropdown-data-refresh — newly-created post appears in post-object dropdown without typing"
    status: failed
    expected: "getByText('Referenced Post').first() visible within 10 000 ms after adding the kitchen-sink-premium section"
    observed: |
      Error: expect(locator).toBeVisible() failed
      Locator: getByText('Referenced Post').first()
      Expected: visible
      Timeout: 10000ms
      Error: element(s) not found
      at tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:162:41

# Qualitative Feedback
feedback:
  - issue: "Section-picker button selector /kitchen-sink-premium/i will never match the rendered aria-label"
    why: |
      ComponentListItem renders each section choice as a <button> with
      aria-label="Add {config.label} component" (line 41 of src/components/ComponentListItem.tsx).
      The kitchen-sink-premium section has label: "Kitchen Sink Premium" (spaces, no hyphens).
      The regex /kitchen-sink-premium/i requires hyphens and therefore does NOT match the string
      "Add Kitchen Sink Premium component". getByRole('button', { name: /kitchen-sink-premium/i })
      finds no element; isVisible() returns false; the click is silently skipped; no section is
      added; "Referenced Post" never appears; the test fails.
      The existing kitchen-sink.spec.ts (line 397) and spot-check-live-preview-fragment-update.spec.ts
      (line 289) both use /kitchen-sink/i — which DOES match "Kitchen Sink Premium" (and
      "Kitchen Sink Free") because the substring "kitchen sink" appears without hyphens.
    suggestion: |
      Replace the section-option selector with /kitchen-sink-premium/i only if the aria-label
      is known to use hyphens. Since the label is "Kitchen Sink Premium" (spaces), use a
      space-tolerant pattern instead:
        /kitchen[- ]sink[- ]premium/i
      or (matching the established cross-spec convention):
        /kitchen-sink-premium|kitchen sink premium/i
      Alternatively, scope using getByText (label text), then .closest('button'):
        page.getByRole('button', { name: /kitchen.sink.premium/i })
      where `.` matches any character. The simplest fix aligned with the two existing specs is:
        const sectionOption = page
          .getByRole('button', { name: /kitchen[\s-]sink[\s-]premium/i })
          .first();
      An alternative: target by aria-label substring "Kitchen Sink Premium" directly:
        const sectionOption = page.getByRole('button', { name: /kitchen sink premium/i }).first();
    files:
      - "tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts"

  - issue: "Silent section-add skip — no assertion guards that the section was actually added"
    why: |
      The pattern `if (await sectionOption.isVisible(...).catch(() => false)) { click }` is a
      soft guard used in existing specs where the section add is incidental to the primary
      assertion (e.g., triggering a postMessage). In this spec, the section add is MANDATORY
      — without kitchen-sink-premium being added, the Referenced Post field never renders and
      the Layer 1 regression-net assertion cannot fire. The soft guard causes a silent
      no-op when the selector doesn't match, then the test proceeds to an unrelated timeout.
      The failure message ("Referenced Post not visible") does not surface the real root cause
      (section was never added), making the failure hard to diagnose.
    suggestion: |
      Replace the soft guard with a hard assertion that the section was added:
        const sectionOption = page
          .getByRole('button', { name: /kitchen[\s-]sink[\s-]premium/i })
          .first();
        await expect(sectionOption, 'Section picker must show kitchen-sink-premium option').toBeVisible({ timeout: 5_000 });
        await sectionOption.click();
      This ensures: (a) the section picker opened, (b) the correct option was visible, and
      (c) it was clicked. A failure here gives an immediately actionable message.
    files:
      - "tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts"

  - issue: "Cross-spec helper divergence: POST helper check-before-json pattern vs section-option isVisible timeout (informational)"
    why: |
      The apiFetch rejection-shape audit passed: `expect(searchResp.ok()).toBe(true)` correctly
      precedes `await searchResp.json()` (Layer 2, line 209-210). The afterEach DELETE (line 39)
      is inside a try/catch and does not call `expect(resp.ok())` before any .json() — correct
      because it is best-effort cleanup. These are consistent with the existing spot-check
      pattern in spot-check-live-preview-fragment-update.spec.ts. No finding here.
    suggestion: "No action required — informational only."
    files: []

# Cross-Spec Helper Divergence Audit
#
# Helper               | New spec (relational-dropdown)          | Other spot-checks        | Classification
# ─────────────────────┬─────────────────────────────────────────┬──────────────────────────┬──────────────────────
# Nonce extraction     | page.evaluate wpApiSettings.nonce       | Byte-identical pattern   | Byte-identical
# REST POST create     | page.request.post + ok() guard + json() | Byte-identical pattern   | Byte-identical
# REST DELETE cleanup  | page.request.delete in afterEach try{}  | Byte-identical pattern   | Byte-identical
# REST GET search      | page.request.get + ok() before json()   | Not present in others    | Not applicable (new shape)
# Section-add selector | /kitchen-sink-premium/i (WRONG)         | /kitchen-sink/i (correct)| Subtly different (finding above)

# Verdict
verdict: iterate
iteration: 1
```

---

## Phase 2 Pre-Dispatch Notes

### Project-Name Verification

`rg -F "name:" playwright.config.ts` confirmed `name: 'spot-check-premium'` exists. Canonical project name verified.

### Docker Preflight

- `make up SITE=premium` — containers started.
- `make isAccessible SITE=premium` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`.
- Free site (`SITE=free`) also brought up — required by global-setup.ts which checks both sites before any project runs.
- Permalink structure: `/%postname%/` — non-empty, passes the precondition.

### Bundle-Freshness Check

```
2026-05-28 10:36:09 site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js
2026-05-27 10:37:29 src/hooks/usePostSearch.ts
2026-05-27 10:37:30 src/hooks/useUserSearch.ts
```

Bundle timestamp (10:36:09 on 2026-05-28) is newer than both hook sources (10:37:29 and 10:37:30 on 2026-05-27). Bundle is fresh. No rebuild required. Baseline bundle hash: `main-ZP979-eQ.js`.

### Dispatch Result

```
Running 2 tests using 1 worker
✓ [setup-premium] authenticate against premium site (1.7s)
✘ [spot-check-premium] newly-created post appears in post-object dropdown without typing (12.6s)
```

Wall-clock: ~21 400 ms total (including setup). The test itself failed after 12.6 s. Budget headroom is not applicable — the spec failed.

### Post-Run Cleanup Verification

- `git status site/web/app/mu-plugins/` — clean. No mu-plugin residue.
- `git diff tests/e2e/fixtures/` — empty. No committed fixture mutations.
- `ls site/web/app/mu-plugins/` — only `bedrock-disallow-indexing` and `bedrock-autoloader.php`. No test mu-plugin leftover.
- `wp post list --post_type=wce_e2e_test` — Only the pre-existing fixture post (ID 346, "WCE E2E Fixture Post for post-object") exists. No "Spot Check Post" orphans. The afterEach DELETE either ran successfully or the post was never created at the level that required cleanup.

Cleanup invariant: **PASS**. No residue findings.

### Regression-Net Invariant Verification

**Skipped.** The spec failed on the first dispatch (Phase 2, dispatch step). Per the evaluator prompt: "If any mechanical check fails, capture the full output verbatim in the `errors` array, skip Phase 2 and Phase 3". Analogously, with the Playwright dispatch failing, the regression-net invariant verification (revert → rebuild → dispatch → observe failure → restore) is not executed — the spec does not currently produce a PASS on the fixed branch, so there is no regression-net to verify. The verification will be run on iteration 2 once the selector bug is fixed.

---

## Playwright Dispatch Error (Verbatim)

```
Running 2 tests using 1 worker

  ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (1.7s)
  ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing (12.6s)


  1) [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing 

    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Referenced Post').first()
    Expected: visible
    Timeout: 10000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" with timeout 10000ms
      - waiting for getByText('Referenced Post').first()


      160 |     // The input is scoped inside the "Referenced Post" label group.
      161 |     const referencedPostSection = page.getByText('Referenced Post').first();
    > 162 |     await expect(referencedPostSection).toBeVisible({ timeout: 10_000 });
          |                                         ^
      163 |
      164 |     // The SearchCombobox input has role="combobox" (see search-combobox.tsx line 167).
      165 |     // Locate it near the Referenced Post label. We find it relative to the field
        at /data/projects/wp-component-editor/tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:162:41

    Error Context: test-results/premium/spot-check-relational-drop-3fac4-ect-dropdown-without-typing-spot-check-premium/error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results/premium/spot-check-relational-drop-3fac4-ect-dropdown-without-typing-spot-check-premium/trace.zip

  1 failed
    [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing 
  1 passed (21.4s)
```

---

## Root Cause Analysis

The failure root cause is a selector mismatch in the section-picker step (lines 146-154 of the spec):

```typescript
const sectionOption = page
  .getByRole('button', { name: /kitchen-sink-premium/i })
  .first();
if (await sectionOption.isVisible({ timeout: 3_000 }).catch(() => false)) {
  await sectionOption.click();
} else {
  // If no modal appeared, a single-option auto-selection may have occurred.
  // Continue — the referenced_post field should be visible either way.
}
```

`ComponentListItem` renders each section button with `aria-label="Add {config.label} component"`. The `kitchen-sink-premium` section's `label` is `"Kitchen Sink Premium"` (spaces, no hyphens). The regex `/kitchen-sink-premium/i` requires hyphens and does **not** match `"Add Kitchen Sink Premium component"`. `isVisible()` returns `false`, the `else` branch executes and silently continues. No section is added. The `"Referenced Post"` field never renders. The test times out at line 162.

The two existing specs that perform the same section-add step use `/kitchen-sink/i`, which does match `"Kitchen Sink Premium"` (the substring `"kitchen sink"` appears in the label, case-insensitively).

**Fix required**: Change the selector from `/kitchen-sink-premium/i` to a pattern that matches the space-separated label, e.g. `/kitchen[\s-]sink[\s-]premium/i` or `/kitchen sink premium/i`. Additionally, convert the soft `isVisible()` guard to a hard `expect(...).toBeVisible()` assertion so any future selector drift is caught immediately rather than silently bypassed.

---

## Phase 3: Qualitative Review (Partial — Stopped at Playwright Failure)

The following checks were completed as part of root-cause analysis. Full Phase 3 is deferred to iteration 2.

### apiFetch Rejection-Shape Audit

- afterEach DELETE: inside try/catch, no `.json()` call — best-effort pattern, no assertion required. ✓
- REST POST create: `resp.ok()` checked before `resp.json()` (lines 92-94). ✓
- REST GET search: `expect(searchResp.ok()).toBe(true)` precedes `await searchResp.json()` (lines 209-213). ✓

### Independent-Spec Discipline

`rg -F 'describe.serial'` → zero hits. ✓

### Cross-Source Schema Parity

- `wce_e2e_test` in spec (7 hits) vs mu-plugin (4 hits, including `register_post_type('wce_e2e_test', …)`) — byte-for-byte agreement. ✓
- `referenced_post` field confirmed in `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` line 24. ✓

### Validations-Array Correctness

`validations: [type-check, lint, test, build, browser]` — appropriate for a Playwright TypeScript spec with no PHP changes. ✓
