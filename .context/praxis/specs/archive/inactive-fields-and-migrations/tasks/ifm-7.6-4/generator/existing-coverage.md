# Existing coverage analysis — ifm-7.6-4

## What's pinned today

| Layer | Coverage of source-missing silent-skip | Source |
|-------|----------------------------------------|--------|
| TS runner unit (`runner.test.ts`) | ✅ via case 5 fixture loop — output verified | `tests/fixtures/migrations/parity-cases.json` case 5 |
| PHP runner unit (`RunnerTest.php`) | ✅ via case 5 fixture loop — `assertSame` verified | same fixture, via `@dataProvider` |
| Cross-source byte-identical (TS vs PHP) | ✅ implicit — both consume case 5 | the parity fixture is the contract |

## What's NOT pinned today

| Layer | Missing | Why it matters |
|-------|---------|----------------|
| Explicit-named TS test | Source-missing case is just one of 16 fixture cases iterated in a loop; no named test calls it out | A future reader scanning `runner.test.ts` for "source-missing" finds nothing; the contract is hidden inside the fixture loop |
| Explicit-named PHPUnit test | Same as above on PHP side | Same reason |
| Playwright assertion (no toast) | No spec asserts "load a post whose config has a source-missing rule → no toast appears" | The user-visible contract (silent UX for source-missing) is unpinned at the integration layer |

## Why the explicit-named tests matter

ifm-3-2 process-reflection-generator.md (per the predecessor briefing's summary): the runner's silent-skip vs failure-emission distinction has been confused at the spec-vs-implementation boundary multiple times. The `MigrationFailure` shape's `reason: 'source-missing'` is listed in `spec.md` data-models but the runner does NOT emit failures for source-missing. The fixture's case 5 implicitly pins the actual behaviour, but a future maintainer reading the spec and adding a "source-missing failure" emission would not be alerted that they're breaking a contract.

An explicitly named test (`test('source-missing rule produces zero failures and identical values', ...)`) catches this drift the moment it happens, with a clear failure message naming what regressed.

## The Playwright assertion's added value

The runner-level pinning catches API-shape changes. The Playwright-level pinning catches integration-pipeline changes: if a future refactor adds a side-effect to source-missing (e.g., logs a warning, emits an analytics event, displays a banner), the runner tests would still pass while the user-facing UX silently degraded.

The assertion is harder to write (proving absence is harder than proving presence), but it's the only place that catches:
- A regression in `useMigrationFailureDrain` that emits a toast for empty `failures` arrays
- A regression in the buffer that adds source-missing entries via a different code path
- A new analytics/logging hook on the migration runner that fires for source-missing

The assertion's positive form: load a post where the only migration rule has a missing source, verify the editor mounts cleanly (no toasts, no banners, no console errors). Use `expect(page.locator('[data-sonner-toast]')).toHaveCount(0)` after the editor mounts (the canonical Sonner toast locator from ifm-3-2; verify the selector at runtime).

## Test scope recommendation

Default to all three layers (Vitest + PHPUnit + Playwright). If you choose to defer the Playwright assertion (e.g., because the spec already has too many scenarios), document the deferral in the handoff and propose a follow-up task in the phase-7.6-review.

## Existing source-missing-adjacent assertions

`tests/e2e/free/migrations-per-page.spec.ts` has happy-path (move) and target-missing (failure-toast) tests but NO source-missing scenario. The cleanest place to add the Playwright assertion is alongside these, since the spec's setup helpers (`seedTestPost`, nonce read) are already in place.
