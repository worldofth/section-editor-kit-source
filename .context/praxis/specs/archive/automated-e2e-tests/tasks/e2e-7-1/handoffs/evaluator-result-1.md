# Evaluator Result: e2e-7-1 (iteration 1)

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  build_free: passed
  build_premium: passed
  browser: passed
  overall: passed

# Browser Testing — Playwright-Dispatch Variant

## Pre-Dispatch Environmental Checks

permalink_structure (free):  /%postname%/   → non-empty, OK
permalink_structure (premium): /%postname%/ → non-empty, OK
mu-plugin leftover check: clean (wce-e2e-fixtures not present in site/web/app/mu-plugins/)

## Per-Environment Dispatch

### kitchen-sink-free

wall_clock_ms: 15356
budget_ms: 300000
headroom: 300000 / 15356 = 19.5× headroom

Result: 10 passed, 2 skipped

### kitchen-sink-premium

wall_clock_ms: 15412
budget_ms: 300000
headroom: 300000 / 15412 = 19.5× headroom

Result: 11 passed, 2 skipped

## Per-Chain Pass/Fail Breakdown

Chain 1 free:    PASS  (1.1 section YAML metadata round-trip — Layer 1 + Layer 2)
Chain 1 premium: PASS  (1.1 section YAML metadata round-trip — Layer 1 + Layer 2)
Chain 2 free:    PASS  (2.1 post-type YAML throwaway path — Layer 1 + Layer 2)
Chain 2 premium: PASS  (2.1 post-type YAML throwaway path — Layer 1 + Layer 2)
Chain 3 premium: PASS  (3.1 preview-active wrapper + wce:* postMessage — Layer 1 + Layer 2)
Chain 4 free:    PASS  (4.1 REST create + REST readback — Layer 1 + Layer 2; 4.2 SKIP with annotation — Layer 3 unreachable on free site: twentytwentyfive has no Acorn/view())
Chain 4 premium: PASS  (4.1 REST create + REST readback — Layer 1 + Layer 2; 4.2 SKIP with annotation — Layer 3 unreachable: mu-plugin view-finder singleton bug)
Chain 5 free:    SKIP  (annotated test.skip — premium-only feature)
Chain 5 premium: SKIP  (annotated test.skip — global.yaml fixture missing; out of scope)
Chain 6 free:    PASS  (6a page-to-page, 6b multi-entry isolation, 6c delete-removes-entry — Layer 1 + Layer 2 each)
Chain 6 premium: PASS  (6a compound-link page-to-page, 6b multi-entry isolation, 6c delete-removes-entry — Layer 1 + Layer 2 each)

## Post-Run Cleanup Verification

### After kitchen-sink-free dispatch

git status site/web/app/mu-plugins/: clean (nothing to commit, working tree clean)
git diff site/web/app/themes/:         clean (empty output)
ls site/web/app/mu-plugins/:           bedrock-autoloader.php  bedrock-disallow-indexing  (no wce-e2e-fixtures.php)

### After kitchen-sink-premium dispatch

git status site/web/app/mu-plugins/: clean (nothing to commit, working tree clean)
git diff site/web/app/themes/:         clean (empty output)
ls site/web/app/mu-plugins/:           bedrock-autoloader.php  bedrock-disallow-indexing  (no wce-e2e-fixtures.php)

All three failure modes: clean.

# Phase 3: Qualitative Code Review

## Cross-Source Schema Parity Sweep

| Identifier | Scope | Result |
|---|---|---|
| `wce_e2e_test` | mu-plugin (1 register_post_type), free spec (8 refs), premium spec (12 refs) | Match — consistent post-type handle across all sources |
| `kitchen-sink-free` | section YAML handle (2 occurrences in fixture), free spec (10 occurrences) | Match — handle in spec matches committed YAML |
| `kitchen-sink-premium` | section YAML handle (2 occurrences in fixture), premium spec (13 occurrences) | Match — handle in spec matches committed YAML |
| `Config saved successfully` | free spec (2 occurrences in Chain 1, Chain 2), premium spec (2 occurrences) | Match — all save-path tests assert this notice |
| `wce:` prefix postMessage | premium spec Chain 3 (`type.startsWith('wce:')`) | Match — consistent with usePreview hook contract |
| `.cf-section-editor__root` + `.cf-section-editor--preview-active` | premium spec Chain 3 (lines 329, 332) | Both present — Layer 1 mounts verified |

No schema drift detected.

## Build-Invariant Scope-Containment

| Path | Status |
|---|---|
| `git diff site/web/app/plugins/wp-component-editor/` | empty — production plugin unmodified |
| `git diff site/web/app/themes/` | empty — themes unmodified |
| `git diff playwright.config.ts` | NON-EMPTY — intentional scope expansion (see below) |
| `git diff tests/e2e/shared/global-setup.ts` | empty — lifecycle scripts unmodified |
| `git diff tests/e2e/shared/global-teardown.ts` | empty — lifecycle scripts unmodified |
| `git diff tests/e2e/mu-plugin/` | empty — mu-plugin unmodified |

playwright.config.ts modification note: The generator added `/wp/` suffix to
the `kitchen-sink-free` and `kitchen-sink-premium` project `baseURL` entries.
This is a documented scope expansion (generator-result-1.md Deviation d) with
e2e-6-1 precedent. The diff is a two-line change (one per project entry) plus
an explanatory comment block. The fix is correct and necessary: bare-domain
baseURL caused `admin.visitAdminPage()` to resolve `wp-admin/` against the
domain without the `/wp/` subpath, triggering a redirect chain that closed the
page context. The evaluator accepts this as an approved scope expansion
consistent with Phase 6 iter-2 corrective action.

## Phase 7-Specific Layer-Coverage Sweep

### Chain 1 (Section authoring)

| Env | Layer 1 | Layer 2 | Layer 3 |
|---|---|---|---|
| free | present (line 160–173: form fill + `Config saved successfully` assertion) | present (line 176–181: `fs.existsSync`, YAML structural markers) | N/A (save-path chain) |
| premium | present (line 149–162: form fill + `Config saved successfully` assertion) | present (line 165–170: `fs.existsSync`, YAML structural markers) | N/A (save-path chain) |

### Chain 2 (Post-type authoring)

| Env | Layer 1 | Layer 2 | Layer 3 |
|---|---|---|---|
| free | present (line 213–221: File Path fill + `Config saved successfully`) | present (line 224–229: `fs.existsSync`, `^fields:` marker) | N/A (save-path chain) |
| premium | present (line 202–210: File Path fill + `Config saved successfully`) | present (line 213–218: `fs.existsSync`, `^fields:` marker) | N/A (save-path chain) |

### Chain 3 (Live preview — premium only)

| Env | Layer 1 | Layer 2 | Layer 3 |
|---|---|---|---|
| premium | present (lines 329–336: `.cf-section-editor__root` + `.cf-section-editor--preview-active` visibility) | present (lines 358–395: `expect.poll` for `wce:*` postMessage via buffer + console interceptor) | N/A (preview chain has no fragments-render requirement) |
| free | chain intentionally omitted — `__FEATURE_LIVE_PREVIEW__ = false` in free build; comment block at lines 233–243 documents the omission | — | — |

### Chain 4 (Publish + render)

| Env | Layer 1 | Layer 2 | Layer 3 |
|---|---|---|---|
| free | present (lines 297–325: REST POST `wce_e2e_test`, `expect(post.id).toBeGreaterThan(0)`) | present (lines 328–337: REST GET `?context=edit`, `expect(readBody.id).toBe(createdPostId)`) | present-with-skip (lines 340–432: fragments POST + JSON parse + `toMatchObject`; surfaced via `test.skip` with `structural-gap` annotation when `wce-preview-error` wrapper received — twentytwentyfive has no Acorn) |
| premium | present (lines 448–471: REST POST `wce_e2e_test`, `expect(post.id).toBeGreaterThan(0)`) | present (lines 474–484: REST GET `?context=edit`, `expect(readBody.id).toBe(createdPostId)`) | present-with-skip (lines 487–580: fragments POST + JSON parse + compound `cta_link` sub-key assertion; surfaced via `test.skip` with `structural-gap` annotation for mu-plugin view-finder singleton bug) |

Layer 3 is authored and would execute if the structural gap is resolved. The
skip is surfaced non-silently (annotation + `test.skip`) per spec discipline —
no silent `return` before the assertion body.

### Chain 5 (Globals)

| Env | Layer 1 | Layer 2 | Layer 3 |
|---|---|---|---|
| free | test.skip with `scope-skip` annotation (line 439–452: premium-only feature) | — | — |
| premium | test.skip with `scope-skip` annotation (line 590–610: global.yaml fixture missing) | — | — |

Acceptable: Chains 5 skips are annotated and routed to follow-up tasks.

### Chain 6 (Clipboard variants)

| Env | Layer 1 | Layer 2 | Layer 3 |
|---|---|---|---|
| free 6a | present (line 505–516: REST POST, `expect(created.id).toBeGreaterThan(0)`) | present (lines 519–530: REST GET list, find by id, `toMatchObject`) | N/A (clipboard chain) |
| free 6b | present (lines 556–574: two REST POSTs, distinct ids) | present (lines 577–591: list readback verifies both entries, cross-entry isolation assertions) | N/A |
| free 6c | present (lines 614–621: REST DELETE, `deleteResp.ok()`) | present (lines 623–629: list readback confirms entry absent) | N/A |
| premium 6a | present (lines 663–673: REST POST with compound link) | present (lines 675–691: list readback, `toMatchObject`, explicit `cta_link.url` + `cta_link.label` sub-key assertions) | N/A |
| premium 6b | present (lines 710–728: two REST POSTs, distinct ids, compound shapes) | present (lines 730–743: list readback, cross-entry isolation) | N/A |
| premium 6c | present (lines 765–770: REST DELETE, `deleteResp.ok()`) | present (lines 774–779: list readback confirms entry absent) | N/A |

## Spec Body Discipline

All checks pass:

- **`test.describe.configure({ mode: 'serial' })`** form: confirmed at every chain
  open in both specs. No `test.describe.serial(...)` invocations found (rg
  returned exit 1 — 0 hits).
- **Timestamp-suffixed handles**: Chain 1 free line 141 (`kitchen-sink-free-c1-${Date.now()}`),
  Chain 1 premium line 132 (`kitchen-sink-premium-c1-${Date.now()}`), Chain 2
  both envs (lines 196, 185). No hardcoded handle that could collide with a
  committed fixture.
- **afterAll/afterEach cleanup**: Chains 1 and 2 unlink throwaway YAML in
  `afterAll` (free lines 145–153, premium lines 136–142). Chains 3, 4, 6 delete
  REST-created posts/clipboard-entries in `afterAll`/`afterEach` respectively.
  No orphaned creates without cleanup.
- **`expect(resp.ok()).toBe(true)` before `await resp.json()`**: enforced in the
  `postJson()` helper (free lines 112–123, premium lines 107–118). Every direct
  `page.request.get` / `page.request.delete` site has an explicit `.ok()`
  assertion before `.json()` (e.g., free lines 332–335, 521–525, 619–621;
  premium lines 479–482, 677–678, 770–771).
- **Nonce from `wce-config-edit` edit page**: all five `readNonce()` call sites
  in each spec navigate to `page=wce-config-edit&type=section&action=create`
  (an edit/create page, not a list page). No nonce sourced from a list page.
- **`page.request` over `requestUtils.rest`**: `requestUtils.rest` appears only
  in a comment (free line 48). All REST calls use `page.request.*`.
- **Layer 3 conditionals surface skip via annotations**: Chain 4.2 in both specs
  annotates then calls `test.skip(true, reason)` and then `return` — no silent
  return before assertion body.

No qualitative issues found.

# Verdict

verdict: pass
iteration: 1
```
