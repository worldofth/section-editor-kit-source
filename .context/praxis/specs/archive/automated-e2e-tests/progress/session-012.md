## Session 12 - 2026-05-08T14:00:00Z

### Task: e2e-5-1 - Implement triage-summariser.ts pwtrace wrapper + Vitest tests + commit a known-failing trace fixture
**Status**: passed
**Complexity**: 3hr
**Iterations**: 2 (evaluator verdict iterate on iteration 1, pass on iteration 2)

### What was implemented

Three core files were created to implement the triage-summariser module:

1. **`tests/e2e/shared/triage-summariser.ts`** — A Node TypeScript module (~200 lines) exporting the `TriageReport` interface (seven top-level sections: header, failed_step, recent_actions, console, network, screenshots, dom_snippet) and the `summarise(tracePath: string): Promise<TriageReport>` async function. The function orchestrates pwtrace invocations in two parallel phases: Phase A (show, console, network plus raw zip extraction for metadata) runs immediately once the trace.zip is accessible, then Phase B (step, dom, screenshot --list) runs once the failing step number is determined from Phase A output. Screenshots are extracted individually with pwtrace screenshot --step N --index N --base64. All subprocess invocations use Node's `execFileAsync` (promisified `execFile` from child_process) with arguments passed as arrays — never concatenated strings, ensuring injection safety.

2. **`tests/e2e/shared/triage-summariser.test.ts`** — A Vitest test file with 14 assertions across two describe blocks. The first describe block (12 original tests) validates the contract against a minimal fixture (`sample-failure.zip`): all seven top-level keys present, correct field shapes for each section (header.status === 'failed', failed_step non-null, per-entry field names verified). The test includes a substantive 5-second wall-clock budget assertion using `Date.now()` delta with a 10-second Vitest timeout for headroom. The second describe block (2 new tests added in iteration 2) tests against a richer fixture (`sample-failure-with-noise.zip`) that intentionally triggers console.error, console.warn, and a network failure, making the console and network section assertions live code (no empty array guards that would hide regressions).

3. **Two fixtures** were committed:
   - `tests/e2e/shared/fixtures/sample-failure.zip` (5.8 KB) — captured from a test that navigates to `about:blank` and fails with a missing element assertion. After initial capture, the zip entry `0-trace.trace` was renamed to `trace.trace` to match pwtrace@0.3.0's expected entry name (a known incompatibility with Playwright 1.59.1's trace format).
   - `tests/e2e/shared/fixtures/sample-failure-with-noise.zip` (11 KB, added in iteration 2) — captured from a test that emits console.error and console.warn via page.evaluate, triggers a network connection failure to localhost:19999, then fails an assertion. This fixture makes the console and network field-shape tests executable (non-empty arrays).

4. **`vite.config.ts` was modified** — The broad Vitest exclude `tests/e2e/**` was replaced with a surgical list (tests/e2e/**/global-setup.ts, tests/e2e/**/global-teardown.ts, tests/e2e/auth/**, tests/e2e/free/**, tests/e2e/premium/**, tests/e2e/mu-plugin/**, tests/e2e/fixtures/**) to allow `tests/e2e/shared/*.test.ts` to be discovered by Vitest while keeping Playwright-specific lifecycle files excluded.

### Deviations from original plan

**Iteration 1 finding**: The evaluator identified that the original test suite (12 tests) had dead code: the console and network per-entry field-shape assertions were inside `if (length > 0)` guards, but the minimal fixture (about:blank navigation) produced zero console and network entries. A field-name regression in the pwtrace JSON parsing path would have passed all tests without detection. 

**Iteration 2 remediation**: Per the evaluator's preferred option (b), a second fixture with console + network noise was captured and committed. Two new unconditional test cases were added that iterate every console and network entry without guards, guaranteeing the field-shape assertions execute. This makes the acceptance criteria for console and network field shapes mechanically verifiable.

### Subprocess discipline and injection safety

The module uses Node's `execFileAsync` (promisified `execFile` from child_process) for all external command invocations:

- **pwtrace calls**: `execFileAsync('npx', ['--no', 'pwtrace', ...args], ...)` at line 190-197. The `--no` flag forces npx to use the local node_modules pwtrace without falling back to remote install. Arguments are always passed as array elements via spread, never concatenated into strings.
- **zip metadata extraction**: `execFileAsync('unzip', ['-p', tracePath, 'trace.trace'], ...)` at line 127-131. Same array-based discipline.

Grep audit confirmed: no `exec(`, `execSync(`, `execFileSync(`, or `spawn({shell:true})` calls. The only `shell:true` match (line 185) is inside a documentation comment, not executable code.

### Schema validation and contract parity

All seven sections present in the TriageReport interface with correct per-entry field names (verified against both spec.md Data Models section and SKILL.md triage-summariser report shape):

- **header**: project, spec, test_title, status, duration_ms, retry_count
- **failed_step**: action, selector, error_message, stack_trace_pointer
- **recent_actions**: action, selector, duration_ms (array of 0–5 entries)
- **console**: type (error|warning), message, timestamp_offset_ms (array)
- **network**: method, url, status, response_body_snippet (array of failed requests)
- **screenshots**: moment (last-pass|failure), path or base64 (array)
- **dom_snippet**: string

No schema drift detected across all three sources.

### 5-second budget test

Located at line 132 of triage-summariser.test.ts:
```typescript
it('runs under 5s wall-clock', { timeout: 10_000 }, async () => {
  const start = Date.now();
  await summarise(FIXTURE_PATH);
  const elapsed = Date.now() - start;
  expect(elapsed).toBeLessThan(5000);
});
```

The test uses Date.now() delta (wall-clock measurement) and asserts `elapsed < 5000`. Vitest timeout is 10_000ms for headroom. Observed elapsed time in test runs: ~686–780ms (well under budget). The assertion is substantive — it tests the actual wall-clock contract, not a mock.

### Fixture redaction and security

Both fixtures underwent credential scanning:
- **sample-failure.zip**: 5.8 KB, 8 entries. Grep for `authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens` returned zero hits. Fixture contains only navigation to about:blank, a failing assertion, and two JPEG screenshots of a blank page. 0-trace.network is 0 bytes (no network traffic on about:blank).
- **sample-failure-with-noise.zip**: 11 KB, 10 entries. Same credential scan returned zero credential hits; the only `cookie` matches were the structural HAR field `"cookies":[]` (empty array). Network entry contains only default browser request headers (User-Agent, Referer, sec-ch-ua variants, Accept-Language). Captured against connection-refused localhost:19999 from about:blank — no authenticated endpoints.

Both fixtures are below the 200 KB limit and safe to commit.

### Lessons applied

**acceptance-criteria** (prescribed) — The triage-summariser's core deliverable is the seven-section report shape and the 5-second budget. Both are explicit acceptance criteria. The test suite mechanically verifies both: (1) per-section field-shape tests at lines 18–26 assert all seven keys; (2) per-entry field assertions verify correct field names for each section's array entries (with iteration 2's noise fixture ensuring console/network assertions are executable, not dead code); (3) the 5-second budget test at line 132 measures wall-clock delta against the contract. The test organization uses separate named `it()` blocks so the evaluator can audit each criterion independently. Iteration 1's feedback — that console and network field-shape assertions were not verifiable with the minimal fixture — was directly addressed by adding the noise fixture and unconditional per-entry assertions. The prescribed lesson shaped the entire test strategy: mechanical verification of all acceptance criteria, not just the presence of fields.

### Validations

- **Type-check**: PASS — No TypeScript errors.
- **Lint**: PASS — No style violations.
- **Test**: PASS — All 111 test files (1775 tests total), including all 14 new triage-summariser tests.
- **Build**: PASS — Clean build output.

### Next action

e2e-5-1 is complete and passed. The next pending task whose dependencies are satisfied is e2e-5-2, which integrates the triage-summariser into the run-e2e SKILL.md route and implements the scope-change-vs-regression heuristic. e2e-5-2 depends on [e2e-4-1 (passed), e2e-5-1 (now passed)].
