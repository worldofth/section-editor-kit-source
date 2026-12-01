# C3 Finding + Chain 4.4 Specification — Context for e2e-7.6-2

This file is the static-context briefing for the e2e-7.6-2 generator. It captures the verbatim C3 finding from the Phase 7.5 review, the Chain 4.4 design specification, and the three Chain 4.3 context corrections that must be applied directly (without rediscovery) so Chain 4.4 converges in iter-1.

## Background

Phase 7.5's audit re-run (`e2e-7.5-6`) produced a MISSED verdict on the deliberate pa-8.5-2 regression for two structurally distinct reasons:

- **C3** (chain-coverage gap): the regressed `else` branch in `src/lib/sectionsDataLayer.ts` is structurally unreachable from Chain 4.3 because the fixture provides resolvable section handles. Chain 4.3 catches happy-path reconciliation (the `if` branch); Chain 4.4 must catch null-config-path reconciliation (the `else` branch). **This task closes C3.**
- **C4** (audit-procedure bundle-rebuild gap): closed by the sibling task e2e-7.6-1.

## C3 — Verbatim finding (from `tests/e2e/shared/regression-test-evidence-rerun.md`)

> The regressed `else` branch (`values[field.handle] = []`) is only reached when `resolvedSections.length === 0`. Chain 4.3 seeds posts with section handle `kitchen-sink-premium`, which IS resolvable from the `wce_e2e_test.yaml` fixture. `resolveSections()` returns `length=2 > 0` — the `if` branch (`reconcileSections`) is always taken, never the `else` branch where the regression lives.

## The regressed code path

`src/lib/sectionsDataLayer.ts` `reconcileFields`, lines ~263–277 (verify before referencing):

```typescript
if (resolvedSections.length > 0) {
  // ... if branch (reconcileSections path) — Chain 4.3 exercises this
  const currentArray = Array.isArray(currentValue) ? currentValue as Section[] : []
  values[field.handle] = reconcileSections(currentArray, resolvedSections, ...)
} else {
  // ... else branch (null-config path) — Chain 4.4 must exercise this
  values[field.handle] = Array.isArray(currentValue) ? currentValue : []
}
```

The pa-8.5-2 regression replaces the `else` branch's `Array.isArray(currentValue) ? currentValue : []` with `[]` (silent data loss when `resolvedSections` is empty AND `currentValue` has data). Chain 4.4's load-bearing assertion catches this: when run against a regressed source + correctly seeded post, the saved `wce_data` hidden input value will be `{ content: [] }` instead of `{ content: [{...}] }`.

## Chain 4.4 design specification

### Goal

Author a single test (`4.4.1`) in BOTH kitchen-sink spec files that exercises the `else` branch of `reconcileFields` by seeding a post with a section handle that is **NOT** in `wce_e2e_test.yaml`'s sections list, so `resolveSections()` returns `length=0` at request time.

### Section handle to use

**Use the handle `unresolvable-section-handle`.** It is descriptive (obvious it's a fixture-miss), cannot collide with the existing `kitchen-sink-free` or `kitchen-sink-premium` handles, and aligns with the test's intent.

Verify before authoring: grep `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` for the `sections:` list and confirm `unresolvable-section-handle` is NOT present. Also grep `tests/e2e/fixtures/sections/` for any `unresolvable-section-handle.yaml` and confirm the file does NOT exist. If either check surfaces an unexpected match, stop and surface it — fixture state must be confirmed before authoring.

### Chain 4.4 placement

Insert Chain 4.4 **immediately after Chain 4.3** in both spec files, so Chain 4.x stays grouped. Update the top-of-file chain-list comment to include Chain 4.4.

### Chain 4.4 structure (single test, two layers)

The chain reuses the helper functions, container names, REST routes, and assertion shape from Chain 4.3. Don't reinvent — quote, lift, adapt.

```typescript
test.describe.serial('Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)', () => {
  let postId: number;

  test.afterAll(async ({ request }) => {
    if (postId) {
      // REST DELETE cleanup — same pattern as Chain 4.3
      // Note: this post has section_handle that is NOT in the fixture, but the post itself
      // is a regular wce_e2e_test post; REST DELETE works regardless of section validity.
    }
  });

  test('4.4.1 unresolvable section handle preserves currentValue through React reconciliation', async ({ request, page, admin }) => {
    // Layer 0: Seed a wce_e2e_test post via REST POST (same as Chain 4.3),
    // capture postId.

    // Layer 0.5: Seed _wce_data via WP-CLI shell-out (Chain 4.3 deviation #1):
    //   docker exec -w /var/www/html wce_{env}_php_cli wp --allow-root post meta update
    //     {postId} _wce_data '{"content":[{"handle":"unresolvable-section-handle","id":"...","label":"..."}]}'
    // The envelope shape MUST be { content: [...] } (Chain 4.3 deviation #2 — keyed by
    // post-type sections-field handle, not literal "sections").

    // Layer 1 (UI): Visit the post-edit page, submit the form via
    //   page.locator('form#post').evaluate((form) => form.submit())
    // (Chain 4.3 deviation #3 — page.click('#publish') does not trigger submission).
    // waitForURL post.php → assert success notice.

    // Layer 2 (post-save readback): Read hidden input value:
    //   page.locator('input[name="wce_data"][type="hidden"]').first().getAttribute('value')
    // Parse JSON. The load-bearing assertion:
    //
    //   const wceData = JSON.parse(hiddenInputValue);
    //   const sections = wceData[fieldHandle];  // fieldHandle = 'content'
    //   expect(sections).toHaveLength(1);  // catches regression: would be 0 if regressed
    //   expect(sections[0]).toMatchObject({ handle: 'unresolvable-section-handle' });
  });
});
```

The Layer 2 assertion is what makes Chain 4.4 a regression-net for pa-8.5-2:

- **On the current (correct) source**: `else` branch returns `Array.isArray(currentValue) ? currentValue : []` → preserves `currentValue` → hidden input contains `[{ handle: 'unresolvable-section-handle', ... }]` → `toHaveLength(1)` passes.
- **On the regressed source** (`else` branch returns `[]`): hidden input contains `[]` → `toHaveLength(1)` FAILS → audit's CAUGHT verdict.

Chain 4.4 must PASS on the current (correct) source code. The audit re-run (e2e-7.6-3) is what verifies it CATCHES the regression when source is regressed.

## Chain 4.3 context corrections (apply directly, do NOT rediscover)

These are quoted verbatim from `e2e-7.5-4`'s generator-result-1.md Deviations section. Chain 4.4 reuses the same plumbing as Chain 4.3, so the same corrections apply at the same spots.

### Deviation 1 — WP-CLI shell-out for `_wce_data` seeding

> The static context's canonical body POSTed `_wce_data` via `meta: { _wce_data: ... }` in the `wp/v2/wce_e2e_test` REST body... empirical smoke-test showed that approach silently DROPPED the meta key — `_wce_data` is registered with `'show_in_rest' => false`... The post was created but the hidden input rendered `value='{}'` on post-edit load... Added `import { execFileSync }` and replaced the meta-via-REST POST with a `docker exec -w /var/www/html wce_{env}_php_cli wp --allow-root post meta update {id} _wce_data {json}` shell-out.

**Apply to Chain 4.4**: same `execFileSync('docker', ['exec', '-w', '/var/www/html', 'wce_{env}_php_cli', 'wp', '--allow-root', 'post', 'meta', 'update', String(postId), '_wce_data', JSON.stringify(seedData)])` pattern. The `import { execFileSync } from 'node:child_process'` should already exist in both spec files from Chain 4.3 — verify via grep before adding.

### Deviation 2 — JSON envelope keyed by field handle (`content`), not literal `sections`

> The static context's canonical body used `{ sections: [...] }` as the post-meta envelope... the actual shape that PostMeta + HiddenInput round-trip is `{ content: [...] }` — keyed by the post-type's sections-field handle (`content`, per `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`), not a literal `"sections"` key.

**Apply to Chain 4.4**: seed envelope is `{ content: [{ handle: 'unresolvable-section-handle', ... }] }`. Layer 2 readback parses `wceData[fieldHandle]` where `fieldHandle = 'content'`.

### Deviation 3 — form submit via `form#post.submit()`, not click

> `page.click('#publish')` followed by `page.waitForURL` produced a 30s timeout — no POST to `wp-admin/post.php` fired. Switched to `page.locator('form#post').evaluate((form) => form.submit())` which bypasses click hit-testing entirely and directly invokes the form's submit.

**Apply to Chain 4.4**: same `page.locator('form#post').evaluate((form) => form.submit())` pattern in Layer 1.

## Reusable surface from Chain 4.3

These helpers/types/constants exist in both kitchen-sink spec files (in-file, not extracted to shared modules — per the inline-POM convention from e2e-7.5-4). Reuse them in Chain 4.4 rather than duplicating:

- `postJson<T>()` helper
- `readNonce()` helper
- `CreatedPost` interface
- Container names: `wce_free_php_cli` (free spec), `wce_premium_php_cli` (premium spec)
- REST route: `/wp-json/wp/v2/wce_e2e_test` (POST create, DELETE cleanup)
- Field handle constant: `content`
- Hidden input selector: `input[name="wce_data"][type="hidden"]`
- `import { execFileSync } from 'node:child_process'`

## Cleanup discipline (Chain 4.4 specific)

Chain 4.4's seeded post has `_wce_data` referencing a section handle that doesn't exist in the fixture. The post itself is structurally valid (a regular `wce_e2e_test` post); only the post-meta references a non-existent section. REST DELETE on the post works the same regardless of section validity — there is no edge case here, but verify cleanup explicitly:

- After Layer 2 assertion, the `afterAll` REST DELETE removes the post.
- Verify post-test that the post is gone via REST GET returning 404 (a quick smoke check; not load-bearing for the chain's regression-net function).

The kitchen-sink dispatch must end with no orphaned `wce_e2e_test` posts. The existing post-run cleanup invariant (per Phase 7.5 evaluator phase 4) verifies this.

## Cross-environment correspondence

Free spec and premium spec must have parallel Chain 4.4 structure:

- Same describe block
- Same Layer 1 / Layer 2 split
- Same load-bearing assertion shape
- Same helpers + selectors
- Only difference is the per-environment data values (e.g., the section's `label` text, the post's `title`) — NOT the chain shape itself

This mirrors Chain 4.3's free + premium parallelism per e2e-7.5-4.

## Out of scope

- Modifying `src/lib/sectionsDataLayer.ts` or any other source file (Chain 4.4 is a test, not a production-code change).
- Modifying `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` or any other fixture (the WHOLE POINT of Chain 4.4 is to seed an unresolvable handle; modifying the fixture defeats the test).
- Modifying Chain 4.3 or any other existing chain (Chain 4.4 is additive; pre-existing chains stay byte-identical).
- Modifying `playwright-deliberate-regression-audit.md` or any other template (that's e2e-7.6-1's scope).
- Re-running the deliberate-regression audit (that's e2e-7.6-3's scope).

## Acceptance criteria

1. Both spec files (`tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts`) have a `Chain 4.4` describe block immediately after Chain 4.3.
2. Both Chain 4.4 blocks have a single test (`4.4.1`) with the structure: Layer 0 seed via REST + Layer 0.5 _wce_data seed via WP-CLI shell-out + Layer 1 form#post.submit() + Layer 2 hidden-input readback + load-bearing assertion.
3. Both blocks reuse Chain 4.3's helpers (`postJson`, `readNonce`), container names, REST routes, field handle, and hidden-input selector — NO duplication of these surfaces.
4. The seeded section handle (`unresolvable-section-handle`) is NOT in `wce_e2e_test.yaml`'s sections list AND has no fixture file.
5. Chain 4.4 PASSES on both environments against the current (correct) source code. Verify via `npx playwright test --project=kitchen-sink-free --grep "Chain 4.4"` and `--project=kitchen-sink-premium --grep "Chain 4.4"`.
6. Validations all green: `type-check`, `lint`, `test` (vitest), `build:free`, `build:premium`. Cleanup invariant holds (no orphan `wce_e2e_test` posts after dispatch).
7. The top-of-file chain-list comment in both spec files is updated to include Chain 4.4.
