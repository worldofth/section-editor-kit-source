# Generator Result: e2e-5-1 — Iteration 2 (Remediation)

## What was implemented

This iteration remediates the single qualitative finding from `evaluator-result-1.md`: the `console` and `network` per-entry field-shape assertions in `triage-summariser.test.ts` were dead code for the committed fixture because `sample-failure.zip` was captured against `about:blank` which produces zero console output and zero network traffic. A field-name regression in the pwtrace parsing path (e.g., renaming `timestamp_offset_ms` to `time_ms`) would have passed all 12 tests without detection.

### Fix applied (evaluator option b — richer fixture)

A second fixture `tests/e2e/shared/fixtures/sample-failure-with-noise.zip` was captured from a throwaway spec that deliberately emits console errors and triggers a network failure before the failing assertion:

1. `page.evaluate(() => { console.error('fixture-error: ...'); console.warn('fixture-warning: ...'); })` — produces two console entries.
2. `page.evaluate(async () => { await fetch('http://localhost:19999/nonexistent-endpoint-for-fixture'); })` — produces one network entry (status -1, `net::ERR_CONNECTION_REFUSED`) plus a third console entry (`Failed to load resource: net::ERR_CONNECTION_REFUSED`).
3. `expect(page.locator('#nonexistent-element-for-fixture')).toBeVisible()` — the test fails deterministically.

The fixture was captured using a standalone playwright config (`playwright.fixture-capture.config.ts`) that bypasses the project's `globalSetup` (which requires Docker sites) so the capture runs without external dependencies. The config and throwaway spec were deleted after capture. The only surviving artefact is `sample-failure-with-noise.zip`.

A second describe block `summarise() — noise fixture (console + network non-empty)` was added to `triage-summariser.test.ts` with two new `it()` tests that assert unconditionally (no `if (length > 0)` guard):

- `console section has entries with correct per-entry field shapes` — iterates all entries and asserts `type`, `message`, `timestamp_offset_ms` field names and types.
- `network section has entries with correct per-entry field shapes` — iterates all entries and asserts `method`, `url`, `status`, `response_body_snippet` field names and types.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/shared/fixtures/sample-failure-with-noise.zip` — New: 11 KB deterministic Playwright trace fixture with console + network noise (captured once; committed; never regenerate).
- `/data/projects/wp-component-editor/tests/e2e/shared/triage-summariser.test.ts` — Modified: added `NOISE_FIXTURE_PATH` constant and a new `describe` block with 2 unconditional console/network per-entry field assertions. Now 14 tests (was 12).

All other files from iteration 1 are unchanged — see `generator-result-1.md` lines 27–30 for the full file list.

## Deviations

**Standalone playwright.fixture-capture.config.ts (transient)**: To capture the richer fixture without running Docker setup, a temporary standalone Playwright config was created that declares a single `fixture-capture` project with no `globalSetup`/`globalTeardown` and no auth dependency. This config file was deleted before `git status` was verified. It is not in the committed diff.

**Throwaway spec files (transient)**: `tests/e2e/free/throwaway-console-network.spec.ts` was written, used for capture, and deleted. Not in the committed diff.

**`test-results/` Playwright artifacts (ignored by .gitignore)**: The Playwright run produced `test-results/.last-run.json` which is covered by the `.gitignore` rule `test-results/`. Not tracked.

## Coordination notes

Unchanged from iteration 1 — see `generator-result-1.md` lines 43–50.

## Acceptance Reasoning

### Seven top-level keys in TriageReport interface

Unchanged from iteration 1 — see `generator-result-1.md` lines 54–63.

### Per-section field shapes

Unchanged from iteration 1 — see `generator-result-1.md` lines 65–75.

### Subprocess discipline

Unchanged from iteration 1 — see `generator-result-1.md` lines 77–83.

### 5-second budget test

Unchanged from iteration 1 — see `generator-result-1.md` lines 85–96.

### Noise-fixture redaction check

Commands run against `tests/e2e/shared/fixtures/sample-failure-with-noise.zip`:

1. `unzip -l tests/e2e/shared/fixtures/sample-failure-with-noise.zip` — 10 entries: `trace.network`, `trace.trace`, `0-trace.stacks`, `0-trace.network`, `0-trace.trace`, `test.trace`, `resources/` (dir), one JPEG screenshot, two text resource files. No credential files.
2. `unzip -p .../sample-failure-with-noise.zip trace.trace | rg -i 'authorization|password|secret|bearer|session=|wp_session_tokens'` — **exit 1 (zero hits)**
3. `unzip -p .../sample-failure-with-noise.zip trace.network | rg -i 'authorization|password|secret|bearer|session=|wp_session_tokens'` — **exit 1 (zero hits)**
4. `unzip -p .../sample-failure-with-noise.zip test.trace | rg -i 'authorization|password|secret|bearer|session=|wp_session_tokens'` — **exit 1 (zero hits)**

The fixture contains only trace events for `about:blank` navigation, two `evaluateExpression` calls, one `ERR_CONNECTION_REFUSED` network entry to `http://localhost:19999/nonexistent-endpoint-for-fixture`, and a failing `expect` assertion. The `cookies` key in the network HAR entry is `"cookies":[]` (empty array) — structural field, no values. No credentials, auth tokens, or sensitive data.

File size: 11 KB (under 200 KB limit).

### console and network field assertions are now live code

The new describe block (`lines 168–214` in `triage-summariser.test.ts`) unconditionally asserts per-entry field shapes against `NOISE_FIXTURE_PATH`. The noise fixture always produces ≥1 console entry and ≥1 network entry. The `for (const entry of ...)` loops iterate every entry — there is no `if (length > 0)` guard. A regression in `summarise()`'s field mapping (e.g., outputting `level` instead of `type`, or `text` instead of `message`) will cause these tests to fail.

### Cross-source schema parity table

Unchanged from iteration 1 — see `generator-result-1.md` lines 108–120.

### Test count: 14

All 14 tests (12 original + 2 new noise-fixture tests) pass. Full suite: 111 test files, 1775 tests passing.

## Lessons applied

**acceptance-criteria** (prescribed): The evaluator's finding was precisely that the acceptance criteria for console and network per-entry field shapes were not verifiable — the `if (length > 0)` guards made the assertions dead code. The fix directly addresses this: the noise fixture makes the arrays non-empty by design, and the unconditional `for` loops guarantee every entry is checked. The 5-second budget and seven-section schema (from iteration 1) remain mechanically verified.
