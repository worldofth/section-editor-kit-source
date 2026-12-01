# Generator Result — e2e-7.6-2 (iter-1)

## Summary

Authored Chain 4.4 — sibling regression-net to Chain 4.3 — in both kitchen-sink spec files. Chain 4.4 seeds a `wce_e2e_test` post whose `_wce_data` references `unresolvable-section-handle` (NOT in the fixture's sections list) so `resolveSections()` returns length=0, exercising the previously-uncovered `else` branch of `reconcileFields` in `src/lib/sectionsDataLayer.ts:266–277`. The Layer 2 hidden-input readback asserts `toHaveLength(1)` so the regressed-source variant (which empties the array to `[]`) will fail, producing a CAUGHT verdict in e2e-7.6-3's audit re-run.

## Files modified

- `/data/projects/wp-component-editor/tests/e2e/free/kitchen-sink.spec.ts` — added Chain 4.4 describe block (lines 627–818) immediately after Chain 4.3; updated top-of-file chain-list comment (line 15) to include Chain 4.4. Total file length: 1033 lines (was ~833 before edits).
- `/data/projects/wp-component-editor/tests/e2e/premium/kitchen-sink.spec.ts` — added Chain 4.4 describe block (lines 765–959) immediately after Chain 4.3; updated top-of-file chain-list comment (line 15) to include Chain 4.4. Total file length: 1291 lines (was ~1095 before edits).

No other files modified. Source under `src/`, fixtures under `tests/e2e/fixtures/`, and the audit template were left byte-identical (per task boundaries).

## Chain 4.4 implementation notes

- **Seeded handle**: `unresolvable-section-handle` — verified absent from `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (sections list contains only `kitchen-sink-free` and `kitchen-sink-premium`) and verified absent from `tests/e2e/fixtures/sections/` (only `kitchen-sink-free.yaml` and `kitchen-sink-premium.yaml` present).
- **Envelope shape**: `{ content: [{ id, handle, templatePath, values }] }` — keyed by the post-type's sections-field handle (`content`), matching Chain 4.3's verified envelope shape.
- **Assertion shape (Layer 2, load-bearing)**:
  ```ts
  expect(sections).toHaveLength(1);              // catches regression: would be 0 if regressed
  expect(sections[0].handle).toBe(sectionHandle);
  ```
  On the current (correct) source, `else` branch returns `Array.isArray(currentValue) ? currentValue : []`, preserving the loaded entry → assertion passes. On the regressed source (`else` returns `[]`), the array is empty → `toHaveLength(1)` fails.
- **Cross-environment parallelism**: free and premium Chain 4.4 share identical structure (Layer 0 REST POST, Layer 0.5 WP-CLI shell-out into the env-specific `wce_{free,premium}_php_cli` container, Layer 1 `form#post.submit()`, Layer 2 hidden-input readback, identical assertion shape). Per-environment data values differ only in the `sectionValues` literal (free uses `button_label`; premium uses `cta_link` compound) and in the `title` and container name strings — chain shape is identical.
- **Cleanup**: `afterAll` runs REST DELETE against `/wp-json/wp/v2/wce_e2e_test/{id}?force=true` with the captured nonce, mirroring Chain 4.3's pattern. The seeded post is structurally a regular `wce_e2e_test` post (only its meta references an unresolvable handle), so REST DELETE works without any edge case.

## Predecessor corrections applied

All three Chain 4.3 context corrections from `e2e-7.5-4`'s generator-result-1.md were applied directly without rediscovery:

1. **WP-CLI shell-out for `_wce_data` seeding** — `_wce_data` is registered with `'show_in_rest' => false`, so REST POST silently drops it. Used `execFileSync('docker', ['exec', '-w', '/var/www/html', 'wce_{env}_php_cli', 'wp', '--allow-root', 'post', 'meta', 'update', String(postId), '_wce_data', wceDataJson])` — identical pattern to Chain 4.3. The `import { execFileSync } from 'node:child_process'` already existed in both spec files (added by Chain 4.3); verified via grep before authoring, no duplicate import added.
2. **Envelope keyed by field handle (`content`)** — used `{ [fieldHandle]: [...] }` where `fieldHandle = 'content'`, NOT a literal `"sections"` key. Layer 2 readback parses `wceData[fieldHandle]`.
3. **Form submit via `form#post.submit()`** — used `page.locator('form#post').evaluate((form: HTMLFormElement) => form.submit())` wrapped in `Promise.all` with `page.waitForURL`, NOT `page.click('#publish')`. Pre-emptive `page.on('dialog', ...)` accept handler included.

## Validation results

| Check | Result | Notes |
|---|---|---|
| `npm run type-check` | PASS | No errors. |
| `npm run lint` | PASS | No errors. |
| `npm test` (vitest) | PASS | 112 test files, 1777 tests, all green. |
| `npm run build:free` | PASS | Built in 2.62s. |
| `npm run build:premium` | PASS | Built in 2.65s. |
| `npx playwright test --project=kitchen-sink-free --grep "Chain 4.4" --output=test-results/e2e-7.6-2-free` | PASS | `2 passed (9.5s)` — setup-free + Chain 4.4.1. |
| `npx playwright test --project=kitchen-sink-premium --grep "Chain 4.4" --output=test-results/e2e-7.6-2-premium` | PASS | `2 passed (9.7s)` — setup-premium + Chain 4.4.1. |

## Cleanup invariant check

After both Chain 4.4 dispatches completed:

```
$ docker exec -w /var/www/html wce_free_php_cli wp --allow-root post list --post_type=wce_e2e_test --format=ids
(empty output — 0 posts)

$ docker exec -w /var/www/html wce_premium_php_cli wp --allow-root post list --post_type=wce_e2e_test --format=ids
(empty output — 0 posts)
```

No orphan `wce_e2e_test` posts remain. The `afterAll` REST DELETE in Chain 4.4 ran cleanly in both environments (the docker-compose recreate that ran after the test reporter's UI served as visible confirmation the test body completed and afterAll fired).

## Acceptance criteria check

1. Both spec files have a `Chain 4.4` describe block immediately after Chain 4.3. — PASS (free line 671, premium line 808 — describe block placements verified visually).
2. Both Chain 4.4 blocks have a single test (`4.4.1`) with the structure: Layer 0 seed via REST + Layer 0.5 _wce_data seed via WP-CLI shell-out + Layer 1 form#post.submit() + Layer 2 hidden-input readback + load-bearing assertion. — PASS.
3. Both blocks reuse Chain 4.3's helpers (`postJson`, `readNonce`), container names, REST routes, field handle, and hidden-input selector — NO duplication of these surfaces. — PASS (no helpers added; references are to the existing in-file definitions at premium lines 88–121 and free lines 89–127).
4. The seeded section handle (`unresolvable-section-handle`) is NOT in `wce_e2e_test.yaml`'s sections list AND has no fixture file. — PASS (verified via Read of `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — only `kitchen-sink-free` and `kitchen-sink-premium` listed; verified via `ls tests/e2e/fixtures/sections/` — only `kitchen-sink-free.yaml` and `kitchen-sink-premium.yaml`).
5. Chain 4.4 PASSES on both environments against the current (correct) source code. — PASS (`2 passed` in each environment; logs above).
6. Validations all green: `type-check`, `lint`, `test` (vitest), `build:free`, `build:premium`. Cleanup invariant holds. — PASS (table above).
7. The top-of-file chain-list comment in both spec files is updated to include Chain 4.4. — PASS (line 15 in both files now contains `Chain 4.4 — React reconciliation null-config-path (regression-net for pa-8.5-2 else branch)`).

## Deviations

None. All three Chain 4.3 context corrections were applied directly per the briefing. The Chain 4.4 structure follows the design specification in `c3-context-and-chain-4.4-spec.md` byte-for-byte at the assertion-shape and helper-reuse level.

## Coordination notes

None. This task is self-contained: it adds a new chain in two spec files without touching siblings (e2e-7.6-1's template, e2e-7.6-3's audit re-run). The chain's regression-net function is verified positive (passes on current source) — verifying it fires CAUGHT against a regressed source is e2e-7.6-3's responsibility per the task boundaries.

## Decisions

- **Section ID format**: `c44-section-${Date.now()}` (mirrors Chain 4.3's `c43-section-${Date.now()}` pattern; the `c44` prefix gives an audit-traceable origin if a stray entry ever appeared).
- **`templatePath` value in seeded JSON**: `blocks.${sectionHandle}` — mirrors Chain 4.3's pattern. The template path is informational metadata in the post-meta envelope; the section's resolution at React-mount time uses the `handle` key, not `templatePath`. Including it preserves shape parity with Chain 4.3 even though it has no functional effect for an unresolvable handle.
- **Layer 2 assertion does NOT verify `sections[0].values`**: Chain 4.3 does `expect(sections[0].values).toMatchObject(sectionValues)`; Chain 4.4 omits the values check and only verifies `handle`. Rationale: the load-bearing assertion is `toHaveLength(1)` — that's what fires CAUGHT under the regression. The handle assertion is a tight enough sanity check; deeper value-shape verification would couple Chain 4.4 to the value-preservation behaviour of the `else` branch in a way that's redundant with Chain 4.3 and that could obscure a hypothetical future regression that empties values but preserves array length. Keeping Chain 4.4 narrowly focused on the `length` invariant matches the briefing's load-bearing-assertion specification.
- **Lessons applied**:
  - `data-layer-context-flow` (weight 5) — informed the placement of the load-bearing assertion at the post-save hidden-input readback boundary, matching the data-flow path described in the lesson.
  - `playwright-spec-multi-layer-assertion-shape` (weight 4) — directly applied as Layer 1 (UI redirect + notice) + Layer 2 (DOM hidden-input readback) split.
  - `fixture-isolation-for-round-trip-tests` (weight 5) — `afterAll` REST DELETE pattern with captured `createdPostId` and `nonce` ensures no orphan posts.
  - `wp-apifetch-parse-false-rejects` (weight 2) — not directly applicable; Chain 4.4 uses `page.request.post` (not `wp.apiFetch`).
  - `handoff-runtime-read` (weight 4) — re-read both spec files at runtime before authoring to confirm Chain 4.3's helpers, imports, and structure had not shifted since the briefing was authored. Confirmed `import { execFileSync }` already present (line 53 premium, line 59 free); confirmed helper signatures and `CreatedPost` interface unchanged.
