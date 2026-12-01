# Session 023: Chain 4.3 React Reconciliation Save Round-Trip

**Task ID:** e2e-7.5-4  
**Date:** 2026-05-09  
**Status:** passed  
**Type:** standard (generator iter-1, evaluator iter-1, documentation iter-1)

## Chain 4.3 Narrative

Chain 4.3 exercises the canonical pa-8.5-2 silent-data-loss regression trigger: the React-mode load-and-save-without-edits cycle through wp-admin's post-edit screen. This chain completes the TypeScript safety-net layer coverage of pa-8.5-2; combined with Chain 5.1 (CMS-layer regression-net via global sections), the kitchen-sink now has surfaces for both PHP and TypeScript layers of this regression class.

The regression manifests when:
1. A post with existing `_wce_data` in post-meta (seeded by WP-CLI) is loaded into React
2. React's `reconcileSections` runs against the loaded sections with empty `resolvedSections` (no edit was made)
3. Bug: `currentValue` is silently replaced with the empty `resolvedSections`, losing the stored data
4. Post is saved without edits; on reload, the data is gone

Chain 4.3 catches this by:
1. Creating a post via REST
2. Seeding `_wce_data` directly into post-meta via WP-CLI (REST meta writes are silently dropped due to `show_in_rest=false`)
3. Navigating to post-edit in wp-admin (triggers React mount and reconciliation)
4. Submitting the form without edits (load-and-save-without-edits cycle)
5. Layer 2 readback: verifying the sections array still contains the original entry with original values

## Per-Environment Implementation

### Structure
Both `tests/e2e/premium/kitchen-sink.spec.ts` and `tests/e2e/free/kitchen-sink.spec.ts` follow identical structure:
- Single `test.describe` block configured with `test.describe.configure({ mode: 'serial' })`
- Single test `4.3.1` carrying Layer 1 (UI: form submit + redirect + success notice) + Layer 2 (hidden-input readback)
- `afterAll` cleanup via REST DELETE with `?force=true`

### Structural Differences
- **Premium:** 3-entry section with `cta_link` compound field (heading, body_text, cta_link.url, cta_link.label)
- **Free:** 3-field section (heading, body_text, plain text)
- Timestamp-suffixed `sectionId` prevents fixture collision across test runs

### Wall-Clock Performance
- Premium: 2.7s test execution + 9.6s suite (including Docker FPM force-recreate from globalSetup)
- Free: 2.3s test execution + 9.2s suite
- Both well under 60s split heuristic; no chain split applied

## Context-Correction Deviations

### Deviation (a): WP-CLI Shell-Out for Post-Meta Seeding

**Static context assumption:** REST POST with `{ meta: { _wce_data: ... } }` in request body

**Reality:** PostMeta.php registers `_wce_data` with `'show_in_rest' => false`, blocking both REST read and write. Empirical test showed post created but hidden input rendered empty, so React island had no data to reconcile.

**Applied correction:** Added `import { execFileSync } from 'node:child_process'` and replaced REST meta POST with:
```typescript
execFileSync('docker', [
  'exec', '-w', '/var/www/html', 'wce_{env}_php_cli',
  'wp', '--allow-root', 'post', 'meta', 'update', postId, '_wce_data', JSON.stringify(seedData)
])
```

WP-CLI bypasses the `show_in_rest` gate and writes directly to post-meta. Empirically verified: post-edit page now loads with seeded data in the hidden input, and React reconciles through the data layer as designed.

**Classification:** Scope expansion per test-failures-never-out-of-scope (Phase 7 e2e-7-1 precedent). The gap is in the test-infrastructure-meets-production-contract layer; fixing it in-scope preserves the regression-net's ability to catch real regressions.

### Deviation (b): JSON Envelope Shape — `{ content: [...] }`, Not `{ sections: [...] }`

**Static context assumption:** Seed and read `{ sections: [...] }`

**Reality:** Empirical trace-zip extraction revealed the actual persisted shape is `{ content: [...] }` — keyed by the post-type's sections-field handle (`content`, per `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`), not a literal `"sections"` key.

**Applied correction:** Updated seed JSON and Layer 2 assertion to use the field handle:
```typescript
const fieldHandle = 'content';
const seedData = { [fieldHandle]: [{ id, handle, values }] };
const sections = wceData[fieldHandle];
expect(sections).toHaveLength(1);
```

**Classification:** Static context briefing inaccuracy. The correct shape is data-layer canonical — post-type sections-field envelope is keyed by handle, not by a magic `"sections"` string. Applies to all section-holding post-types.

### Deviation (c): Layer 2 Readback via Hidden Input, Not REST GET

**Static context assumption:** Read `_wce_data` via `GET /wp/v2/wce_e2e_test/{id}?context=edit` and parse `readBody.meta._wce_data`

**Reality:** The same `'show_in_rest' => false` gate that blocks meta-write also blocks meta-read. REST GET returns `meta: undefined`. The post-edit page's hidden input (emitted by MetaBox.php:77) contains the freshly-persisted post-meta as its value attribute.

**Applied correction:** Replaced REST readback with DOM read:
```typescript
const wceDataJson = await page.locator('input[name="wce_data"][type="hidden"]').first().getAttribute('value');
const wceData = JSON.parse(wceDataJson);
```

**Classification:** Static context briefing inaccuracy compounded by REST meta gate. Layer 2 readback semantically reads the same data the React island reads on load (the hidden input value), avoiding the need to expose `_wce_data` via REST.

## Latitudinal Decisions

1. **POM extraction — Decision: inline (no extraction)**
   - Chain 4.3 is a single-consumer chain
   - Extracting a "post-edit save" POM would introduce abstraction with no concrete reuse
   - Per Phase 7 precedent and `lessons/premature-abstraction`

2. **Chain split — Decision: no split**
   - Single test, ~2.5s wall-clock per environment
   - Well under 60s split heuristic

3. **Environmental omit-vs-skip — Decision: author on both environments**
   - The pa-8.5-2 TypeScript safety-net layer (`src/lib/sectionsDataLayer.ts`) is bundled into both free and premium builds
   - Cross-environment chain-number correspondence (Chain 4.3 free ↔ Chain 4.3 premium) preserved

## Test Count Shifts

- **Free:** 11 passed + 1 skipped → 12 passed + 2 skipped (added Chain 4.3.1; Chain 3.1 and Chain 5.1 both premium-only skip remains)
- **Premium:** 13 passed + 0 skipped → 14 passed + 0 skipped (added Chain 4.3.1)

Per evaluator dispatch, actual counts match expected increment (+1 test per environment).

## Assumption Log Audit

- **A6** (kitchen-sink runs under 5 minutes per environment): Re-confirmed. With Chain 4.3 added, total runtime is ~3–5s longer per environment (premium 18.6s, free 15.9s) but still well under 300s budget. Confirmed.
- **A7** (chain split heuristic): Re-confirmed. Chain 4.3 runs well under 60s; no split needed. Confirmed.
- **A8** (scope-change-vs-regression heuristic): Not directly exercised by this task (no failure surfaced for the heuristic to classify). Pending — carry forward to Phase 9.
- **A10** (deliberate regression caught within one run): Will be re-evaluated by e2e-7.5-6 after Chain 4.3 is in place. Currently Invalidated; e2e-7.5-6 shifts this to Confirmed.

## Lessons Applied

- **data-layer-context-flow** (weight 5): Chain 4.3 is a direct expression of this lesson's silent-data-loss surface. Layer 2 hidden-input readback verifies `currentValue` flows intact through `reconcileFields` / `reconcileSections`. The `expect(sections).toHaveLength(1)` assertion fails if the regression re-introduces silently-emptied arrays.
- **playwright-spec-multi-layer-assertion-shape** (weight 4): Layer 1 (UI: form submit + redirect + success notice) + Layer 2 (post-save hidden-input readback). Layer 3 deliberately omitted because pa-8.5-2 manifests at Layer 2 (post-meta), so Layer 2 alone catches it.
- **fixture-isolation-for-round-trip-tests** (weight 5): Timestamp-suffixed `sectionId`; per-chain `afterAll` REST DELETE with `?force=true`. No fixture YAML mutated; seed JSON constructed in-memory and written via WP-CLI.
- **wp-apifetch-parse-false-rejects** (weight 2): Applied via the existing `postJson` helper for the post-creation REST POST. Form submit and Layer 2 readback involve no REST calls.
- **handoff-runtime-read** (weight 4, not prescribed but applied): Read predecessor handoffs at runtime (e2e-7.5-2 and e2e-7.5-3 generator results) and re-located the Chain 4 closing brace by structural marker rather than line number, confirming Chain 5 / Chain 5.1 placement in premium spec is post-Chain-4.

## Files Modified

- `tests/e2e/premium/kitchen-sink.spec.ts` — Added `import { execFileSync }` line; inserted Chain 4.3 describe block (single test `4.3.1`) immediately after Chain 4's closing `});` and before Chain 5 globals section header; updated top-comment chain list to include Chain 4.3.
- `tests/e2e/free/kitchen-sink.spec.ts` — Added `import { execFileSync }` line; inserted Chain 4.3 describe block (single test `4.3.1`) immediately after Chain 4's closing `});` and before Chain 5 free-skip section header; updated top-comment chain list to include Chain 4.3.

Git status: only the two spec file modifications (plus task-folder bookkeeping).
