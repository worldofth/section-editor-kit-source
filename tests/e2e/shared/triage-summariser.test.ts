import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { summarise } from './triage-summariser';
import type { TriageReport } from './triage-summariser';

// Resolve __dirname under "type": "module" where the bare __dirname is undefined.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Primary fixture: about:blank test (minimal; no console/network traffic).
const FIXTURE_PATH = path.resolve(__dirname, 'fixtures', 'sample-failure.zip');

// Noise fixture: captured against a test that emits console.error/warn via
// page.evaluate and triggers a network failure (fetch to a refused port), then
// fails with a deliberate assertion. This guarantees the pwtrace console and
// network JSON parsing paths are exercised with live non-empty arrays so that
// per-entry field-name regressions are detectable at test time (not only via
// TypeScript compile-time checking).
const NOISE_FIXTURE_PATH = path.resolve(__dirname, 'fixtures', 'sample-failure-with-noise.zip');

describe('summarise()', () => {
  it('returns a TriageReport with all seven top-level keys', async () => {
    const report = await summarise(FIXTURE_PATH);

    // All seven top-level keys must be present
    expect(report).toHaveProperty('header');
    expect(report).toHaveProperty('failed_step');
    expect(report).toHaveProperty('recent_actions');
    expect(report).toHaveProperty('console');
    expect(report).toHaveProperty('network');
    expect(report).toHaveProperty('screenshots');
    expect(report).toHaveProperty('dom_snippet');
  });

  it('header has all required fields with correct types', async () => {
    const report = await summarise(FIXTURE_PATH);
    const { header } = report;

    expect(typeof header.project).toBe('string');
    expect(typeof header.spec).toBe('string');
    expect(typeof header.test_title).toBe('string');
    expect(['passed', 'failed', 'skipped', 'timedOut']).toContain(header.status);
    expect(typeof header.duration_ms).toBe('number');
    expect(typeof header.retry_count).toBe('number');
  });

  it('header.status is "failed" for the failing fixture', async () => {
    const report = await summarise(FIXTURE_PATH);
    expect(report.header.status).toBe('failed');
  });

  it('failed_step is non-null for the failing fixture', async () => {
    const report = await summarise(FIXTURE_PATH);
    expect(report.failed_step).not.toBeNull();
  });

  it('failed_step has non-empty action and error_message', async () => {
    const report = await summarise(FIXTURE_PATH);
    const fs = report.failed_step!;

    expect(typeof fs.action).toBe('string');
    expect(fs.action.length).toBeGreaterThan(0);

    expect(typeof fs.selector).toBe('string');

    expect(typeof fs.error_message).toBe('string');
    expect(fs.error_message.length).toBeGreaterThan(0);

    expect(typeof fs.stack_trace_pointer).toBe('string');
  });

  it('recent_actions is an array of length 0–5 with correct per-entry fields', async () => {
    const report = await summarise(FIXTURE_PATH);
    const { recent_actions } = report;

    expect(Array.isArray(recent_actions)).toBe(true);
    expect(recent_actions.length).toBeGreaterThanOrEqual(0);
    expect(recent_actions.length).toBeLessThanOrEqual(5);

    if (recent_actions.length > 0) {
      expect(recent_actions[0]).toHaveProperty('action');
      expect(recent_actions[0]).toHaveProperty('selector');
      expect(recent_actions[0]).toHaveProperty('duration_ms');
      expect(typeof recent_actions[0].action).toBe('string');
      expect(typeof recent_actions[0].selector).toBe('string');
      expect(typeof recent_actions[0].duration_ms).toBe('number');
    }
  });

  it('console is an array with correct per-entry fields when non-empty', async () => {
    const report = await summarise(FIXTURE_PATH);
    const { console: consoleEntries } = report;

    expect(Array.isArray(consoleEntries)).toBe(true);

    if (consoleEntries.length > 0) {
      const entry = consoleEntries[0];
      expect(['error', 'warning']).toContain(entry.type);
      expect(typeof entry.message).toBe('string');
      expect(typeof entry.timestamp_offset_ms).toBe('number');
    }
  });

  it('network is an array with correct per-entry fields when non-empty', async () => {
    const report = await summarise(FIXTURE_PATH);
    const { network } = report;

    expect(Array.isArray(network)).toBe(true);

    if (network.length > 0) {
      const entry = network[0];
      expect(typeof entry.method).toBe('string');
      expect(typeof entry.url).toBe('string');
      expect(typeof entry.status).toBe('number');
      expect(typeof entry.response_body_snippet).toBe('string');
    }
  });

  it('screenshots is an array with correct per-entry fields', async () => {
    const report = await summarise(FIXTURE_PATH);
    const { screenshots } = report;

    expect(Array.isArray(screenshots)).toBe(true);

    // The about:blank fixture always produces at least one screenshot (the
    // failure-moment screenshot — pwtrace screenshot --list reports a
    // non-empty array for any failed step). Assert non-empty AND iterate
    // unconditionally for symmetry with the iter-2 console/network fixes.
    expect(screenshots.length).toBeGreaterThanOrEqual(1);

    for (const entry of screenshots) {
      expect(['last-pass', 'failure']).toContain(entry.moment);
      // Each entry has either path or base64
      const hasPath = 'path' in entry;
      const hasBase64 = 'base64' in entry;
      expect(hasPath || hasBase64).toBe(true);
    }
  });

  it('dom_snippet is a string', async () => {
    const report = await summarise(FIXTURE_PATH);
    expect(typeof report.dom_snippet).toBe('string');
  });

  it('runs under 5s wall-clock', { timeout: 10_000 }, async () => {
    const start = Date.now();
    await summarise(FIXTURE_PATH);
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(5000);
  });

  it('TypeScript type: returned value is assignable to TriageReport', async () => {
    // This test exercises static type-checking: if TriageReport changes and
    // summarise() no longer satisfies it, tsc will flag this line.
    const report: TriageReport = await summarise(FIXTURE_PATH);
    expect(report).toBeDefined();
  });
});

// ── Noise-fixture suite ────────────────────────────────────────────────────────
// Uses sample-failure-with-noise.zip which was captured from a test that:
//   1. Navigated to about:blank
//   2. Called page.evaluate(() => { console.error(...); console.warn(...); })
//   3. Called page.evaluate(async () => { await fetch('http://localhost:19999/...') })
//      — the fetch fails (connection refused), producing a network entry + console error
//   4. Failed on expect(page.locator('#nonexistent-element-for-fixture')).toBeVisible()
//
// This fixture guarantees the pwtrace console and network parsing paths are
// exercised with at least one entry each, making field-name regressions
// detectable at runtime (not only at TypeScript compile time).
//
// Status-enum drift coverage note: both fixtures fail with `'failed'`. Status
// enum drift for the other three values (`'passed'` | `'skipped'` | `'timedOut'`)
// is covered by the TypeScript interface — `header.status` is typed as a union
// literal in `triage-summariser.ts`, and `tsc -b --noEmit` will surface any
// rename or removal at compile time. Adding a passing-trace fixture and a
// timed-out-trace fixture would cover the enum at runtime as well, but is out
// of scope for this fixture pair (their purpose is exercising the failing-path
// console/network parsing). The structural enum drift discriminator at line 48
// (`expect(report.header.status).toBe('failed')`) covers the failing-status
// value at runtime.

describe('summarise() — noise fixture (console + network non-empty)', () => {
  it('console section has entries with correct per-entry field shapes', async () => {
    const report = await summarise(NOISE_FIXTURE_PATH);
    const { console: consoleEntries } = report;

    // The noise fixture always produces at least three console entries:
    // two from page.evaluate (console.error + console.warn) and one from
    // the browser's own "Failed to load resource: net::ERR_CONNECTION_REFUSED".
    expect(Array.isArray(consoleEntries)).toBe(true);
    expect(consoleEntries.length).toBeGreaterThanOrEqual(1);

    // Unconditional per-entry field assertions — these are NOT guarded by
    // `if (length > 0)`. If the field mapping in summarise() regresses
    // (e.g., type renamed to level, message to text, timestamp_offset_ms to
    // time_ms), this assertion will fail.
    for (const entry of consoleEntries) {
      expect(['error', 'warning']).toContain(entry.type);
      expect(typeof entry.message).toBe('string');
      expect(entry.message.length).toBeGreaterThan(0);
      expect(typeof entry.timestamp_offset_ms).toBe('number');
    }
  });

  it('network section has entries with correct per-entry field shapes', async () => {
    const report = await summarise(NOISE_FIXTURE_PATH);
    const { network } = report;

    // The noise fixture always produces at least one network entry:
    // the fetch to http://localhost:19999/nonexistent-endpoint-for-fixture
    // (connection refused, status -1 / 0).
    expect(Array.isArray(network)).toBe(true);
    expect(network.length).toBeGreaterThanOrEqual(1);

    // Unconditional per-entry field assertions — these are NOT guarded by
    // `if (length > 0)`. If the field mapping in summarise() regresses
    // (e.g., method renamed to verb, url to href, status to statusCode,
    // response_body_snippet missing), this assertion will fail.
    for (const entry of network) {
      expect(typeof entry.method).toBe('string');
      expect(entry.method.length).toBeGreaterThan(0);
      expect(typeof entry.url).toBe('string');
      expect(entry.url.length).toBeGreaterThan(0);
      expect(typeof entry.status).toBe('number');
      expect(typeof entry.response_body_snippet).toBe('string');
    }
  });
});
