# Evaluator Result — ftc-9-1 iter-2: Spot-Check Spec for Relational Dropdown Data Refresh

## Phase 1: Mechanical Checks

All four Phase 1 checks passed.

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

Commands run and outcomes:

1. `npm run type-check` — exit code 0. Clean.
2. `npm run lint` — exit code 0. Clean.
3. `npm run test --` — exit code 0. 130 test files, 2037 tests, all passed.
4. `npm run build` — exit code 0. Premium bundle produced: `site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js`. Same hash as generator-confirmed baseline — bundle was already fresh from Phase 1 build step.

## Phase 2: Playwright Dispatch

### Pre-Dispatch Environmental Checks

**Project-name verification:** `rg -F "name:" playwright.config.ts` confirms `name: 'spot-check-premium'` entry exists. ✓

**Docker preflight:**
- `make up SITE=premium` — all four containers Running (wce_premium_mysql, wce_premium_php_cli, wce_premium_php_fpm, wce_premium_nginx).
- `make isAccessible SITE=premium` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`. ✓

**Permalink structure:**
```
docker exec wce_premium_php_cli wp option get permalink_structure …
/%postname%/
```
Non-empty. ✓

**Bundle-freshness check:**
```
2026-05-28 10:47:38.504090553 +0100  site/web/app/plugins/wp-component-editor-pro/dist/assets/main-ZP979-eQ.js
2026-05-27 10:37:29.154192726 +0100  src/hooks/usePostSearch.ts
2026-05-27 10:37:30.850864616 +0100  src/hooks/useUserSearch.ts
```
Bundle timestamp (2026-05-28 10:47:38) is later than both hook source timestamps (2026-05-27). ✓  
No rebuild needed.

### Dispatch Result

**Command:**
```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=spot-check-premium --output=test-results/premium \
    tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts && \
  END=$(date +%s%3N) && \
  echo "spot-check-premium wall-clock: $((END - START)) ms"
```

**Exit code: 1 (FAILED)**

**Full output:**
```
 Container wce_free_php_fpm Recreate 
 Container wce_free_php_fpm Recreated 
 Container wce_free_php_fpm Starting 
 Container wce_free_php_fpm Started 
 Container wce_premium_php_fpm Recreate 
 Container wce_premium_php_fpm Recreated 
 Container wce_premium_php_fpm Starting 
 Container wce_premium_php_fpm Started 

Running 2 tests using 1 worker

  ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (302ms)
  ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing (18.1s)

  1) [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing 

    Error: Newly-created post "Spot Check Post 1779961702037" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out

    expect(locator).toBeVisible() failed

    Locator: getByRole('option', { name: 'Spot Check Post 1779961702037' })
    Expected: visible
    Timeout: 15000ms
    Error: element(s) not found

    Call log:
      - waiting for getByRole('option', { name: 'Spot Check Post 1779961702037' })

      196 |       postOption,
      197 |       `Newly-created post "${testPostTitle}" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out`,
    > 198 |     ).toBeVisible({ timeout: 15_000 });
          |       ^
      199 |

  1 failed
    [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › ...
  1 passed (25.3s)
```

**Wall-clock not recorded** (command exited 1 before `echo` fired; observed total Playwright runtime was ~25 s).

### Diagnosis of Failure — CRITICAL Design Defect

The Layer 1 failure is **not** a flaky timeout and is **not** caused by the length-gate being reintroduced. It is caused by a subtype mismatch between the test post and the field's search query.

**Mechanism:**

`PostObjectField.tsx` calls `usePostSearch` with `postType: getSubtypes(postConfig.options)`. The `referenced_post` field in `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` has no `options.post_type` configured:

```yaml
- label: Referenced Post
  handle: referenced_post
  type: post-object
  description: A single-post relational selector for kitchen-sink coverage
```

When `options.post_type` is absent, `getSubtypes()` returns `'post'` (line 35 of `PostObjectField.tsx`):

```ts
function getSubtypes(options?: PostObjectFieldOptions): string {
  if (!options?.post_type) return 'post'
  ...
}
```

`usePostSearch` then appends `params.set('subtype', 'post')` to the REST query (line 57 of `usePostSearch.ts`). The actual REST URL becomes:

```
/wp/v2/search?search=&subtype=post&per_page=10
```

The spec creates a post with `post_type: 'wce_e2e_test'`. In the WordPress `/wp/v2/search` response, this post has `subtype: 'wce_e2e_test'`, not `subtype: 'post'`. The `subtype=post` filter excludes all `wce_e2e_test` posts from the results. The `role="option"` list therefore never contains the newly-created post, and the Layer 1 `toBeVisible` times out deterministically regardless of whether the length-gate fix is intact.

**Consequence:** The spec cannot regress-pin the length-gate fix because it never reaches a passing state against the fixed code. It is testing a code path (`subtype=post` results) that never contains the post it creates (`subtype=wce_e2e_test`).

**Note on Layer 2:** The spec's REST GET uses `/wp/v2/search?search=...&type=post` (line 212) without a `subtype` filter. This endpoint returns posts across all subtypes for `type=post`, so a `wce_e2e_test` post might appear there — but the spec never reaches Layer 2 because Layer 1 fails first.

### Post-Run Cleanup Verification

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
# → nothing to commit, working tree clean

cd /data/projects/wp-component-editor/ && git diff tests/e2e/fixtures/
# → (empty — no diff)

cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/ 2>/dev/null
# → bedrock-disallow-indexing  bedrock-autoloader.php
# (no wce-e2e-fixtures.php residue)
```

```bash
docker exec wce_premium_php_cli wp post list --post_type=wce_e2e_test \
  --url=https://wp-component-editor.dev.tom-hopkins.com
# → ID: 346, post_title: WCE E2E Fixture Post for post-object (pre-existing fixture)
# No "Spot Check Post …" orphans.
```

**Cleanup passed:** No mu-plugin residue. No fixture drift. No leftover "Spot Check Post" posts. The `afterEach` REST DELETE ran successfully.

### Regression-Net Invariant Verification

**SKIPPED.** The dispatch failed on the baseline run (the spec fails even with the fix intact). Executing the revert → rebuild → dispatch cycle is inappropriate when the spec has never produced a passing baseline. Running the reverted build would generate another failure for a different reason (still the subtype mismatch), producing a misleading "spec still fails on reverted build" result that cannot be used as regression-net evidence.

## Phase 3: Qualitative Code Review

**Entered despite Playwright failure** (the design defect is qualitative, not mechanical). Phase 2 failure renders any qualitative `pass` moot — verdict is `iterate` regardless.

### Multi-Layer Assertion Shape Audit

- **Layer 1** is present but exercising the wrong data set. See critical design defect above.
- **Layer 2** is present, uses `expect(resp.ok()).toBe(true)` before `await resp.json()`. Correct shape. However Layer 2 is unreachable because Layer 1 fails first, so its correctness is unverifiable by dispatch.
- **Layer 3** is correctly absent.

### apiFetch Rejection-Shape Audit

The REST POST at line 84 is wrapped in try/catch with explicit `resp.ok()` → `resp.json()` gating at lines 92–99. The REST GET at lines 211–218 has `expect(searchResp.ok()).toBe(true)` before `await searchResp.json()`. The `afterEach` DELETE at lines 39–49 is wrapped in try/catch with best-effort semantics. All three patterns are correct.

### Independent-Spec Discipline

```bash
rg -F 'describe.serial' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
# → exit 1 (zero hits)
```
Confirmed. ✓

### Cross-Spec Helper Divergence Audit

Files using `page.request.post` / `page.request.delete` / `wpApiSettings`:

| Helper | New spec | Other consumers |
|---|---|---|
| `page.request.post` (REST create) | present | `spot-check-live-preview-fragment-update.spec.ts`, `kitchen-sink.spec.ts`, `spot-check-clipboard-between-pages.spec.ts`, and others |
| `page.request.delete` (REST delete) | present | `spot-check-live-preview-fragment-update.spec.ts`, `kitchen-sink.spec.ts`, `spot-check-clipboard-between-pages.spec.ts`, and others |
| `wpApiSettings` nonce extraction | present | `kitchen-sink.spec.ts`, `spot-check-live-preview-fragment-update.spec.ts`, `spot-check-clipboard-between-pages.spec.ts`, and others |

No named top-level functions defined in the spec (`rg -n '^function …'` → zero hits). All REST helpers are inline, 3–5 lines. Per `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 3), extraction threshold is N≥3 consumers — there are more than 3 consumers of these patterns across the test suite, but extraction is a pre-existing concern not introduced by this diff. No new divergence introduced. **Informational only** — category: extraction-eligible at N≥3 but not a defect in this spec.

### Cross-Source Schema Parity

`wce_e2e_test` appears in spec (8 hits) and mu-plugin (`register_post_type('wce_e2e_test', …)` confirmed). Byte-for-byte agreement. ✓

`referenced_post` confirmed at `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`. ✓

### Fixture-Isolation Discipline

Every created post has a timestamp-suffix title. The `afterEach` DELETE is confirmed by the post-run cleanup check. No committed fixture modified. ✓

### Validations-Array Correctness

The task index entry has `validations: [type-check, lint, test, build, browser]`. Appropriate for a Playwright TypeScript spec. ✓

## Errors

```yaml
errors:
  - check: browser
    command: >
      npx playwright test --project=spot-check-premium --output=test-results/premium
        tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
    exit_code: 1
    baseline: false
    output: |
      Running 2 tests using 1 worker

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (302ms)
        ✘  2 [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing (18.1s)

        1) [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › spot-check-relational-dropdown-data-refresh (premium) › newly-created post appears in post-object dropdown without typing

          Error: Newly-created post "Spot Check Post 1779961702037" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out

          expect(locator).toBeVisible() failed

          Locator: getByRole('option', { name: 'Spot Check Post 1779961702037' })
          Expected: visible
          Timeout: 15000ms
          Error: element(s) not found

          Call log:
            - waiting for getByRole('option', { name: 'Spot Check Post 1779961702037' })

            196 |       postOption,
            197 |       `Newly-created post "${testPostTitle}" must appear in the dropdown option list after clicking (without typing) — if the empty-search length-gate has been reintroduced to usePostSearch.ts this assertion will time out`,
          > 198 |     ).toBeVisible({ timeout: 15_000 });
                |       ^
            199 |

        1 failed
          [spot-check-premium] › tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts:54:3 › ...
        1 passed (25.3s)
```

## Qualitative Feedback

```yaml
feedback:
  - issue: "CRITICAL — Test post subtype mismatches the field's search filter; Layer 1 can never pass"
    why: >
      The spec creates a post with post_type='wce_e2e_test'. The referenced_post field in
      kitchen-sink-premium.yaml has no options.post_type, so PostObjectField.tsx calls
      getSubtypes() which returns 'post'. usePostSearch appends subtype=post to the REST
      query. WordPress /wp/v2/search?subtype=post only returns posts whose subtype is 'post'
      (the native WP post type). A wce_e2e_test post has subtype='wce_e2e_test' and is
      excluded by the subtype=post filter. The getByRole('option') Layer 1 assertion times
      out deterministically — not because the length-gate is in play, but because the
      searched post type and the field's configured subtype do not match.
    suggestion: >
      Two fixes are available. Pick one:

      Option A (preferred — exercises the actual configured subtype): Add
      `options: { post_type: 'wce_e2e_test' }` to the referenced_post field in
      tests/e2e/fixtures/sections/kitchen-sink-premium.yaml. This makes the field query
      /wp/v2/search?subtype=wce_e2e_test, matching the post the spec creates. Benefit:
      directly tests the subtype-routing code path in getSubtypes(). Cost: modifies a
      committed fixture.

      Option B (no fixture change required): Create a standard WordPress 'post' instead of
      a 'wce_e2e_test' post. Change the REST POST endpoint from /wp-json/wp/v2/wce_e2e_test
      to /wp-json/wp/v2/posts and update the afterEach DELETE to /wp-json/wp/v2/posts/${id}.
      The field's default subtype=post filter will then match the created post's
      subtype='post'. Benefit: no committed fixture change. Cost: the Layer 2 search
      assertion must update to match (remove &type=post; use /wp/v2/search?search=…, which
      returns native posts by default).

      The generator must also verify the subtype value included in the
      getByRole('option') accessible name after applying the fix. PostObjectField's
      renderResult adds a type badge (`<span>{item.type}</span>`) alongside the title.
      The accessible name for the option will be "Spot Check Post <ts> post" (for Option B)
      or "Spot Check Post <ts> wce_e2e_test" (for Option A). The `getByRole('option', {
      name: testPostTitle! })` locator relies on substring matching — verify Playwright
      matches the title substring correctly when the type badge is present.
    files:
      - "tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts"
      - "tests/e2e/fixtures/sections/kitchen-sink-premium.yaml"
```

## Verdict

```yaml
verdict: iterate
iteration: 2
```

**Iteration 3 is the final iteration.** If the subtype mismatch is not resolved in iter-3 and the spec does not pass Playwright dispatch, the verdict will be `fail`.
