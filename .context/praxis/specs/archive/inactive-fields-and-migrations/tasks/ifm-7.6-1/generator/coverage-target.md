# Coverage target — ifm-7.6-1

## Matrix cell

|                          | Free / React reconcile | Premium / Mass-migration REST |
|--------------------------|------------------------|-------------------------------|
| Top-level post-type field | ✅ `migrations-per-page.spec.ts` (existing) | ❌ **THIS TASK** |
| Section-level field (no tabs) | ❌ ifm-7.6-2 | ✅ `mass-migration-admin.spec.ts` partial |
| Section nested under tabs | ✅ `recursive-descent.spec.ts` Test A | ✅ `recursive-descent.spec.ts` Test B |

ifm-7.6-1 fills the top-right cell: **top-level post-type field migration via mass-migration REST**. Symmetric coverage already exists for the React-reconcile side (`migrations-per-page.spec.ts`).

## Assertion shape (multi-layer)

Per the `playwright-spec-multi-layer-assertion-shape` lesson (weight 4), this task requires BOTH layers:

**Layer 1 — REST response**

The Playwright spec issues an HTTP request to `GET /wce/v1/migrations/preview?content-type=wce_e2e_test` (or the equivalent endpoint) with the standard nonce header. It asserts:

- HTTP status 200
- Response body contains `pending_changes` array
- One entry in `pending_changes` names the seeded post by `postId` (or `postTitle`)
- That entry's `rule` carries the expected `from`/`to` shape
- That entry's `currentValue` matches the seeded source value (e.g., `"migrate-me"`)
- That entry's `pathFrom` and `pathTo` (where applicable) match the rule

**Layer 2 — Post-meta readback**

After issuing `POST /wce/v1/migrations/apply` (which may currently return `preview_only: true` per ifm-6-1 deviation #3 — re-verify at runtime), the spec reads the post's `_wce_data` post meta via `docker exec wce_premium_php_cli wp post meta get <id> _wce_data` and asserts:

- The destination key (`newHandle` or whatever you declare) is present with the migrated value
- The source key is absent from the persisted JSON
- The wrapper-shape discriminator from `tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75` is the canonical helper (`parseHiddenInputWrapper`) — reuse it; do not re-implement

**If `apply` is still dry-run only** (preview_only response, no write to post meta), Layer 2 reads from the response envelope's `transformed.values` instead and explicitly surfaces this as a finding in the handoff. This is correct framing — the test still pins the runner-via-REST behaviour even when no write occurs, and the finding flags that the live-write capability needs a separate task to land.

## Seed data shape

Recommended fixture seed (re-verify keys against the current `wce_e2e_test.yaml`):

```bash
# Pseudocode — use existing helpers from migrations-per-page.spec.ts
docker exec wce_premium_php_cli wp post meta update <id> _wce_data \
  '{"values":{"oldHandle":"migrate-me"},"lostValues":{}}'
```

The reconcile-then-migrate semantics are:

1. `wce_e2e_test.yaml` declares `oldHandle` is NOT a field (only `newHandle` and `content` are)
2. On reconcile, `oldHandle` is orphaned into `lostValues`
3. The mass-migration REST runs against this orphaned state and finds the source key in `lostValues`, applies the rule `{from: oldHandle, to: newHandle}`, and moves the value to `values.newHandle`

If you use the existing `ifm_migrate_ok → newHandle` rule, the source key must be `ifm_migrate_ok` in the seed. If you declare a new rule (recommended to avoid coupling with `migrations-per-page.spec.ts`), give it a distinct `from` key like `ifm_mass_migrate_ok`.

## Per-test cleanup

Spot-check flavour: every test creates its own throwaway post in `beforeEach` (or inline at test start) and cleans it up in `afterEach` (`docker exec wce_premium_php_cli wp post delete <id> --force`). NO shared state, NO serial mode, NO `test.describe.configure({ mode: 'serial' })`.

## Non-assertions (out of scope)

These are explicitly NOT this task's responsibility:

- Section-scope mass-migration REST (covered by `migrations-recursive-descent.spec.ts` Test B)
- Top-level field React reconcile (covered by `migrations-per-page.spec.ts`)
- Missing-source-field silent-skip behaviour (ifm-7.6-4)
- Orphaned section instance robustness (ifm-7.6-5)
- Content-type field inside a tab (ifm-7.6-3)
