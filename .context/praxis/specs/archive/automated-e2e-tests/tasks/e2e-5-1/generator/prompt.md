# Generator Prompt: e2e-5-1 — Triage Summariser TypeScript Module + Vitest Tests + Failing-Trace Fixture

You are the generator implementing a Node TypeScript module that wraps the `pwtrace` CLI to produce a seven-section JSON report from a Playwright `trace.zip`. This is leaf-level implementation: you write the wrapper, the test file, and commit a deterministic failing-trace fixture. You do NOT modify the run-e2e SKILL.md, do NOT integrate the wrapper into the route's runtime flow, do NOT add npm scripts, and do NOT touch any Phase 1/2/3/4 artefact beyond the package.json devDependency e2e-1-1 already added.

This adapts `.context/praxis/templates/generator/general.md`. Read that template first if you have not already — it owns the universal generator discipline (read-before-write, batch independent operations, peer-dependency preflight, the Search-Tool grep-aliased-to-rp warning, process reflection). The notes below add task-specific guidance.

## Working Directory

All commands and file operations run from the project root: `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

## Predecessor Output (read at runtime)

Two completed tasks shape what you build against. The static context at `generator/predecessor-briefing.md` quotes the canonical schema text VERBATIM from both sources — read that file BEFORE drafting the TriageReport interface, then re-read the live files at the cited paths to confirm the briefing is still in sync. If the briefing diverges from the live files, the live files win.

- **e2e-1-1** (passed): added `pwtrace@^0.3.0` to `package.json` devDependencies (lockfile pinned via `npm install --legacy-peer-deps`). The CLI is therefore on PATH. No `pwtrace` import — you invoke it as a child process. Also created `tests/e2e/shared/.gitkeep`. Note: e2e-1-1 used `--legacy-peer-deps` to install (because `@wordpress/e2e-test-utils-playwright@1.45.0` peers against `@types/node@^20` while this project uses `@types/node@^24`); you do NOT run `npm install` in this task, but the all-known-gaps preflight may surface the gap on `npm ls --depth=0`.
- **e2e-4-1** (passed): authored `.frameworks/praxis/routes/run-e2e/SKILL.md` documenting the seven-section triage report shape. The "Triage Summariser Report Shape" H2 names every section, its source `pwtrace` subcommand, and its per-entry fields. This is the contract your TypeScript module realises. Read `.frameworks/praxis/routes/run-e2e/SKILL.md` lines 76–98 for the canonical text.

The seven-section schema is also documented verbatim in `.context/praxis/specs/automated-e2e-tests/spec.md` (Data Models section, near the bottom). The spec and the SKILL.md must agree (they do, as of e2e-4-1 close); your TypeScript interface must agree with both (cross-source schema parity).

## Files to Produce

Three new files, plus a small note about a fourth (the package.json devDep is already in place).

1. `tests/e2e/shared/triage-summariser.ts` (new) — the Node TypeScript module exporting `summarise()` and `TriageReport`.
2. `tests/e2e/shared/triage-summariser.test.ts` (new) — Vitest tests against the committed fixture.
3. `tests/e2e/shared/fixtures/sample-failure.zip` (new) — a deterministic Playwright trace.zip captured ONCE from a deliberately-failing assertion. The directory `tests/e2e/shared/fixtures/` does not yet exist; create it.

You do NOT touch `package.json` (e2e-1-1 already added `pwtrace`), `playwright.config.ts` (e2e-3-3 wired the lifecycle hooks; this task adds no new lifecycle), or any file under `.frameworks/`.

## Module Contract

Export an `async` function and a TypeScript interface from `tests/e2e/shared/triage-summariser.ts`. The interface name and field names must match the seven-section contract verbatim. The function signature:

```ts
export interface TriageReport {
  header: { project: string; spec: string; test_title: string; status: 'passed' | 'failed' | 'skipped' | 'timedOut'; duration_ms: number; retry_count: number };
  failed_step: { action: string; selector: string; error_message: string; stack_trace_pointer: string } | null;
  recent_actions: Array<{ action: string; selector: string; duration_ms: number }>;
  console: Array<{ type: 'error' | 'warning'; message: string; timestamp_offset_ms: number }>;
  network: Array<{ method: string; url: string; status: number; response_body_snippet: string }>;
  screenshots: Array<{ moment: 'last-pass' | 'failure'; path: string } | { moment: 'last-pass' | 'failure'; base64: string }>;
  dom_snippet: string;
}

export async function summarise(tracePath: string): Promise<TriageReport>;
```

The interface above is the AUTHORITATIVE shape — the seven top-level keys (`header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`) and their per-entry fields are pinned by the SKILL.md and spec.md and MUST match. If pwtrace's actual JSON output uses different per-entry field names, you adapt INSIDE `summarise()` (renaming pwtrace's keys to the contract's keys); you do NOT change the interface to match pwtrace.

For passing-test traces (where the trace contains no failure), set `failed_step` to `null` and leave `recent_actions` as the last five recorded actions if present, otherwise an empty array. The fixture for this task is a failing trace, so `failed_step` will be populated.

## Subprocess Discipline

The wrapper invokes `pwtrace` as a child process. Three rules are non-negotiable:

1. **Use `child_process.execFile`, NEVER `exec` or `execSync` with a shell**. `execFile` does not spawn a shell, so command-name + args are passed positionally and shell metacharacters in `tracePath` cannot be interpreted.

2. **Pass arguments as an array, NEVER concatenate**. `execFile('pwtrace', ['summary', '--format', 'json', tracePath], callback)` — never `execFile('pwtrace summary --format json ' + tracePath)`. The `tracePath` argument is user-supplied at runtime (the route passes Playwright's `test-results/.../trace.zip`); a path with a space or quote in it must round-trip safely.

3. **Promisify properly**. `import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; const execFileAsync = promisify(execFile);` — then `await execFileAsync('pwtrace', [...], { maxBuffer: 32 * 1024 * 1024 })`. Set `maxBuffer` to ~32 MB so a verbose trace's JSON dump does not silently truncate.

The wrapper invokes pwtrace at least three times per call (one each of `summary`, `show`, `step` per the SKILL.md's per-section data-source table). Sequence them with `await` rather than `Promise.all` if you need ordering for error-handling clarity, but `Promise.all` is acceptable when the three invocations are independent — your call.

## pwtrace Version + JSON Schema

`pwtrace` is pinned to `^0.3.0` in `package.json` devDependencies. Add an inline comment in `triage-summariser.ts` recording the pinned version range so a future schema-drift catch is traceable:

```ts
// pwtrace pinned to ^0.3.0 in package.json. If a major-version upgrade lands,
// re-run triage-summariser.test.ts against the committed fixture; a schema
// drift will surface as a failing assertion before it reaches the runtime path.
```

If you cannot determine pwtrace's actual JSON output shape from documentation alone (the README + `--help` output should be enough; do NOT modify package.json to install a different version), invoke `pwtrace summary --help` and `pwtrace summary --format json <fixture>` against the committed fixture during authoring to discover the keys empirically. Map them to the contract's keys inside `summarise()` — the contract is what consumers see; pwtrace's keys are an implementation detail.

## Fixture Recording Protocol

The committed `tests/e2e/shared/fixtures/sample-failure.zip` is the deterministic input for the Vitest test. It must:

1. **Be recorded ONCE** from a deliberately-failing assertion. Do NOT re-record across iterations — the file's bytes are the test's input. Capture, commit, never overwrite.

2. **Pass a redaction safety check before commit**. Trace.zip files contain HAR-style network entries that may include Authorization headers, session cookies, or response bodies with credentials/PII. Before staging the file, `unzip -l tests/e2e/shared/fixtures/sample-failure.zip` to list contents, then `unzip -p tests/e2e/shared/fixtures/sample-failure.zip <network.trace>` (or whichever entry holds network data — pwtrace's structure depends on Playwright's trace-format version) and grep for any of `Authorization`, `Cookie`, `password`, `token`, `secret`, `bearer`, `session=`, `wp_session_tokens`. Hits MUST be redacted before the file is committed; if redaction is impractical, regenerate the trace from a contrived assertion that does NOT exercise authenticated endpoints.

3. **Stay under ~200 KB**. The plan's guidance is "~50–200 KB". Larger fixtures slow `npm test` and bloat git history. If your recording exceeds 200 KB, simplify the failing scenario (fewer steps, less network traffic).

The simplest way to record: write a throwaway `tests/e2e/free/throwaway-failing.spec.ts`, run `WCE_E2E_FIXTURES=1 npx playwright test --project=spot-check-free --trace=on tests/e2e/free/throwaway-failing.spec.ts` (knowing it WILL fail because spot-check-free has no spec authoring yet — make the throwaway spec deliberately bad: `await expect(page.locator('#nonexistent')).toBeVisible();`), copy the resulting `test-results/.../trace.zip` to `tests/e2e/shared/fixtures/sample-failure.zip`, redact-check, then DELETE the throwaway spec from `tests/e2e/free/` AND the test-results directory. The only file that survives the recording is `tests/e2e/shared/fixtures/sample-failure.zip` plus the wrapper + test code. Verify with `git status` that nothing else lands.

If the recording approach above is impractical (e.g., the spot-check-free project topology is not yet test-bearing), construct a smaller failing trace: write `tests/e2e/free/throwaway-failing.spec.ts` with a simpler `test('always fails', () => { expect(true).toBe(false); });` and run the same way. The trace will be smaller and contain no network noise — easier to redact-check.

## Vitest Test Contract

`tests/e2e/shared/triage-summariser.test.ts` must:

1. Import `summarise` and `TriageReport` from `./triage-summariser`.
2. Use Vitest's `describe`/`it`/`expect` (already in this project's test stack).
3. Resolve the fixture path with `path.resolve(__dirname, 'fixtures', 'sample-failure.zip')`. Note that under `"type": "module"` the bare `__dirname` is undefined — use `import { fileURLToPath } from 'node:url'; const __filename = fileURLToPath(import.meta.url); const __dirname = path.dirname(__filename);` (the same pattern e2e-3-3's `global-setup.ts` uses).
4. Assert the report shape:
   - All seven top-level keys present (`header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`).
   - `header.status` is `'failed'` (the fixture is a failing trace).
   - `failed_step` is non-null (failing trace).
   - `failed_step.action` is a non-empty string.
   - `failed_step.error_message` is a non-empty string.
   - `recent_actions` is an array (length 0–5 depending on trace).
   - `console`, `network`, `screenshots` are arrays.
   - `dom_snippet` is a string.
5. Assert per-entry fields for at least one entry per non-empty section (e.g., `expect(report.recent_actions[0]).toHaveProperty('action')` if the array is non-empty).
6. Assert the 5-second wall-clock budget: capture `Date.now()` before and after `summarise(tracePath)`; assert delta < 5000ms.

For the 5-second test, give the test itself a Vitest timeout buffer so the test doesn't time out at exactly 5s — Vitest's default is 5000ms but the test's own assertion is testing the budget, not the test framework. Use `it('runs under 5s', { timeout: 10_000 }, async () => { ... })` (or the test framework's equivalent timeout-extension syntax) so the test infrastructure has headroom while the assertion measures the actual budget.

## Vitest Discovery

The new files live under `tests/e2e/shared/` — confirm `vite.config.ts` excludes are set so Vitest picks up `tests/e2e/shared/*.test.ts` AS test files but does NOT pick up `tests/e2e/shared/global-setup.ts` or `tests/e2e/shared/global-teardown.ts` (those are Playwright-runtime files, not Vitest tests). Read `vite.config.ts` first to see the current exclude/include rules; if `tests/e2e/**` is excluded wholesale, you need a more surgical exclude (`tests/e2e/**/global-*.ts`) so the new test file is discovered. If the existing exclude is finer-grained already, no config change is needed. Cite what you found in the handoff.

If you DO need to edit `vite.config.ts`, this is a coordination concern — note it in the handoff under Deviations (this task's plan didn't anticipate touching vite.config.ts) but apply the change in scope.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` must include an Acceptance Reasoning section enumerating, for each contract element, where in the deliverable the criterion is verifiable:

- **Seven top-level keys** present in `TriageReport` interface — cite the file + line.
- **Per-section field shapes** — cite each section's TypeScript shape against the SKILL.md's per-section field list (header has 6 fields, failed_step has 4 fields, etc.).
- **Subprocess discipline** — cite the `execFile` / args-array pattern in `summarise()`; assert no `exec(`, no `execSync(`, no `spawn(...{shell: true})` appears in the file (you can `rg -F` your own diff).
- **5-second budget** — cite the `it(...)` block in the test file that measures the delta.
- **Fixture redaction** — state the redaction-check commands you ran (`unzip -l`, `unzip -p ... | rg -i 'authorization|cookie|password|token|secret|bearer'`) and confirm zero hits.
- **Cross-source schema parity** — list each of the seven section keys with three citations: (a) `triage-summariser.ts` line, (b) `spec.md` Data Models section line, (c) `.frameworks/praxis/routes/run-e2e/SKILL.md` Triage Summariser Report Shape section line.

The evaluator's qualitative review and the schema-parity audit phase read this section to spot-check; a thin enumeration forces the evaluator into a more expensive Pass-2 read-from-scratch.

## Out-of-Scope

These are deliberate non-goals — do NOT do any of them as part of this task:

1. **Do NOT modify `.frameworks/praxis/routes/run-e2e/SKILL.md`**. Wiring the wrapper into the route's dispatch flow is e2e-5-2's responsibility. Touching the SKILL.md here creates a coordination conflict.
2. **Do NOT add `npm run e2e` (or any npm script alias)**. The route invokes `npx playwright test` directly per the SKILL.md.
3. **Do NOT integrate the wrapper into the route's runtime path**. e2e-5-2 owns that integration via the SKILL.md prose.
4. **Do NOT change pwtrace's pinned version**. If pwtrace's JSON output is incompatible with the contract, adapt inside `summarise()` (rename keys); do NOT bump the dependency.
5. **Do NOT modify Phase 1/2/3/4 artefacts** beyond the new files and (if strictly necessary) `vite.config.ts`'s test discovery rule. Do NOT touch `playwright.config.ts`, `tests/e2e/mu-plugin/wce-e2e-fixtures.php`, `tests/e2e/shared/global-{setup,teardown}.ts`, or any fixture YAML.

## Lessons to Apply

- **acceptance-criteria** (prescribed): the 5-second budget and the seven-section schema are explicit acceptance criteria. The Vitest test exists to mechanically verify both. Do NOT pass the task with a test that doesn't actually measure the budget or count the keys. Round-trip-style verification: write the report to disk if useful for debugging, but the test's primary mechanism is in-memory assertion against the returned `TriageReport`. Read `.context/praxis/lessons/acceptance-criteria.md` before authoring the test file.

## Output Format

When you finish, write `handoffs/generator-result-1.md` per `.context/praxis/templates/handoff/generator-result.md` and include the Acceptance Reasoning section described above. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Boundaries

You do not run tests or validation checks. The evaluator handles that.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, or `git log` to understand the current state.

You do not spawn sub-agents. You are a leaf-level specialist.
