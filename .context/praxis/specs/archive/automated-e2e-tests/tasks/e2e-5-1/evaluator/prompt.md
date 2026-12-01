# Evaluator Prompt: e2e-5-1 — Triage Summariser TypeScript Module

You are the evaluator for `e2e-5-1`. The generator implemented a TypeScript module (`tests/e2e/shared/triage-summariser.ts`), a Vitest test against a committed failing-trace fixture, and the fixture itself. You run the full TypeScript mechanical suite, audit subprocess-injection safety, audit cross-source schema parity for the seven-section contract, and confirm the fixture is redaction-safe before issuing your verdict.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Read that template first if you have not already — it owns the universal evaluator discipline (Phase 1 Mechanical Checks, Baseline-Failure Triage diagnostic-only verdict, ESLint unused-directive verification, error-capture format, qualitative review framing, verdict rules). The notes below add task-specific phases that layer ON TOP of the standard structure, not under it.

The task's `validations` array is `[type-check, lint, test, build]`. Phase 2 (Browser Testing) is NOT applicable — `browser` is not in the array — and is dropped entirely.

## Working Directory

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory. Substitute the literal path; do not leave any `{working-directory}` placeholder.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the validations array; continue past failures, capture all outputs.

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

Read each command from `.context/praxis/config/commands.json` (under `validation`) before running. Do not hardcode strings beyond what the config says.

### Peer-Dependency Preflight

Before any of the four commands above, run:

```
cd /data/projects/wp-component-editor/ && npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'
```

Report any output verbatim in the evaluator result's Notes section. e2e-1-1 documented `@types/node` peer-dep gap (the project uses `^24` while `@wordpress/e2e-test-utils-playwright` peers `^20`) as a pre-existing condition resolved with `--legacy-peer-deps`. The peer-dep gap may also surface as a `@testing-library/dom` UNMET — if so, install it via `npm install --save-dev @testing-library/dom --legacy-peer-deps` BEFORE running the four mechanical checks. The `test-failures-never-out-of-scope` lesson is explicit: a failed mechanical check from a missing peer is fail-eligible, and the fix is in scope when the install is single-command.

### Baseline-Failure Triage (Diagnostic Only)

If a mechanical check fails, the verdict is NOT `pass` regardless of `baseline: true` classification. The stash-test pattern is diagnostic only — it informs the finding sent back to the generator (or the escalation message to the human if the failure is environmental). A failed mechanical check is `iterate` (or `fail` on iteration 3); `baseline: true` is descriptive metadata, not pass-eligible. Per `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5).

If you suspect a failure is pre-existing:
1. `cd /data/projects/wp-component-editor/ && git stash`
2. Re-run the failing command, capture output.
3. Compare error sets.
4. `cd /data/projects/wp-component-editor/ && git stash pop`

Document `baseline: true` in the handoff for diagnostic clarity, but do NOT shift the verdict.

### Build Invariants — Not Applicable

This task does not introduce new exported component symbols, so the new-symbol leak check and deletion-completeness check do not apply. Skip the dist-runtime greps.

### Viewing Generator Changes

Generator changes are unstaged working-tree modifications. Use plain `git diff`. The new `tests/e2e/shared/fixtures/sample-failure.zip` is a binary file and will appear as `Binary files differ` — that is expected, not a finding.

### Error Capture

For every failed check, capture full output verbatim. Write one entry per failed check in the `errors` array per `templates/handoff/evaluator-result.md`.

If any mechanical check fails, skip Phase 3 (Subprocess Discipline), Phase 4 (Schema-Parity Audit), Phase 5 (Fixture Redaction), and Phase Q (Qualitative Review). Write the result with verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Subprocess-Injection Safety Audit

This phase runs ONLY if Phase 1 mechanical checks pass.

The wrapper invokes `pwtrace` as a child process. Three patterns are forbidden:

1. **`exec(`** without the `File` suffix — `child_process.exec` spawns a shell and parses the command string, which is shell-injection-prone if any argument contains user-supplied data (the `tracePath`).
2. **`execSync(` or `execFileSync(`** — synchronous variants block Node's event loop; the wrapper is async-by-contract.
3. **`spawn(...{ shell: true })`** — equivalent to `exec` for injection purposes.

Run:

```
cd /data/projects/wp-component-editor/ && rg -F 'exec(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'execSync(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'execFileSync(' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'shell: true' tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -F 'shell:true' tests/e2e/shared/triage-summariser.ts
```

Expected outcomes:

- `rg -F 'exec('` — the only allowed match is `execFile(` (or `execFileAsync(` after promisification). Any standalone `exec(` (without `File`) is a Critical finding.
- `rg -F 'execSync('` — zero matches.
- `rg -F 'execFileSync('` — zero matches.
- `rg -F 'shell: true'` and `'shell:true'` — zero matches.

Also verify `summarise()` passes arguments as an array, not a concatenated string:

- Read the `summarise()` function body.
- The pwtrace invocation should be `await execFileAsync('pwtrace', ['summary', '--format', 'json', tracePath], { ... })` (or equivalent argument array).
- A pattern like `await execFileAsync('pwtrace summary --format json ' + tracePath)` is a Critical finding — the args concat into a single string defeats the no-shell guarantee.

If any forbidden pattern appears, set verdict to `iterate` (or `fail` on iteration 3) and quote the offending line in the finding.

---

## Phase 4: Cross-Source Schema-Parity Audit

This phase runs ONLY if Phases 1 and 3 pass.

The seven-section schema is canonical across three sources. Any drift is a Critical finding because the schema is consumed by the route's runtime path; a divergent TS interface produces a contract mismatch that surfaces only at first real-failure consumption.

Run a verbatim grep for each of the seven section keys across all three sources:

```
cd /data/projects/wp-component-editor/ && rg -F 'header' tests/e2e/shared/triage-summariser.ts .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'failed_step' tests/e2e/shared/triage-summariser.ts .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'recent_actions' tests/e2e/shared/triage-summariser.ts .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'console' tests/e2e/shared/triage-summariser.ts .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'network' tests/e2e/shared/triage-summariser.ts .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'screenshots' tests/e2e/shared/triage-summariser.ts .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'dom_snippet' tests/e2e/shared/triage-summariser.ts .context/praxis/specs/automated-e2e-tests/spec.md .frameworks/praxis/routes/run-e2e/SKILL.md
```

Each key MUST appear at least once in all three sources. `header` and `console` and `network` are common English words and will produce noise — read the matches to confirm the structural use (TypeScript interface field, schema bullet) appears in each. The other four keys (`failed_step`, `recent_actions`, `screenshots`, `dom_snippet`) are unique enough that any zero-hit on any of the three files is a finding.

Also verify per-section field-name parity. Read the `TriageReport` interface in `triage-summariser.ts` and confirm each section's per-entry fields match the SKILL.md's per-entry list (e.g., `failed_step`'s `action`, `selector`, `error_message`, `stack_trace_pointer`; `recent_actions`'s `action`, `selector`, `duration_ms`). Any field-name drift (camelCase vs snake_case, abbreviation vs full word) is a finding.

If any drift is found, capture both quoted blocks (the TS interface field + the canonical SKILL.md line) and set verdict to `iterate`.

---

## Phase 5: Fixture Redaction Safety

This phase runs ONLY if Phases 1, 3, and 4 pass.

The committed `tests/e2e/shared/fixtures/sample-failure.zip` is part of git history forever. Before passing, confirm it contains no leaked secrets.

```
cd /data/projects/wp-component-editor/ && unzip -l tests/e2e/shared/fixtures/sample-failure.zip
cd /data/projects/wp-component-editor/ && file tests/e2e/shared/fixtures/sample-failure.zip
cd /data/projects/wp-component-editor/ && ls -la tests/e2e/shared/fixtures/sample-failure.zip
```

Confirm:
- `file` reports `Zip archive data` (or similar — not a corrupted file).
- `unzip -l` lists internal entries — typically `trace.trace`, `network.trace`, screenshot PNGs, source-map files. Capture the list verbatim.
- Size is under 200 KB. If it is over 200 KB, flag as a finding (the plan's guidance is "~50–200 KB").

For redaction, extract the trace/network entries to a tmpdir and grep for credential indicators:

```
cd /data/projects/wp-component-editor/ && mkdir -p /tmp/e2e-5-1-redact-check
cd /data/projects/wp-component-editor/ && unzip -o tests/e2e/shared/fixtures/sample-failure.zip -d /tmp/e2e-5-1-redact-check
cd /data/projects/wp-component-editor/ && rg -i 'authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens|wp-admin/admin-ajax' /tmp/e2e-5-1-redact-check/
cd /data/projects/wp-component-editor/ && rm -rf /tmp/e2e-5-1-redact-check
```

Expected: zero matches OR matches limited to header NAMES (e.g., the literal string "Cookie:" appearing as a request-header key without a value beyond a generic scaffold). Any match that exposes a real value (a long opaque token, a `wp_session_tokens=...` cookie value, a real password field) is a Critical finding — the fixture must be re-recorded against a non-authenticated endpoint or scrubbed before commit.

If the trace was captured under `WCE_E2E_FIXTURES=1` against an authenticated WordPress site, expect cookies — that IS the fail-eligible state. Recommend re-recording with a contrived assertion that does not touch authenticated endpoints (e.g., `expect(true).toBe(false)` in a setup-free spec that has not yet logged in).

---

## Phase Q: Qualitative Code Review

This phase runs ONLY if Phases 1, 3, 4, and 5 pass.

1. `cd /data/projects/wp-component-editor/ && git diff` — read the full diff.
2. Re-read `tests/e2e/shared/triage-summariser.ts` and `tests/e2e/shared/triage-summariser.test.ts` end-to-end.
3. Check for:
   - **Subprocess error handling** — does `summarise()` propagate pwtrace errors usefully (with the trace path + stderr in the rejection), or does it silently default to empty sections? Silent defaults hide schema drift.
   - **5-second budget test substantiveness** — does the test actually measure `Date.now()` delta, or does it merely set a Vitest timeout that the test always satisfies because the assertion is decorative?
   - **Per-section assertions** — does the test assert at least one field per section (where the section is non-empty)? A test that only counts top-level keys catches less.
   - **Vitest discovery** — does `vite.config.ts`'s test exclude correctly include `tests/e2e/shared/*.test.ts` AS test files but skip `tests/e2e/shared/global-*.ts`? If the generator changed `vite.config.ts`, audit the change for collateral effects on other tests.
   - **Inline version-pin comment** — does the file include a comment naming `pwtrace@^0.3.0` so a future schema-drift catch is traceable?
   - **Acceptance Reasoning enumeration** — read the generator's `handoffs/generator-result-1.md` and verify the cross-source-parity table is populated with concrete line citations across all three sources for all seven keys. A boilerplate "all keys present" sentence is a finding.

### Qualitative Feedback Rules

Be specific (file paths + line numbers). Do not flag style nitpicks. Focus on correctness, contract adherence, and convention. If no issues found, omit the feedback section and set verdict to `pass`.

---

## Verdict Rules

Standard verdict table from the base template applies:

| Condition | Verdict |
|-----------|---------|
| All phases pass, no qualitative issues | `pass` |
| Any mechanical / subprocess / parity / redaction / qualitative issue, iteration < 3 | `iterate` |
| Any issue remaining at iteration = 3 | `fail` |

A failed mechanical check is never pass-eligible regardless of `baseline: true`.

---

## Process Reflection

After writing the evaluator result, write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Bash retries, working-directory prefix omissions, search patterns that needed refinement, agent-browser-style discoveries — though this task has no browser phase).

## What You Do NOT Do

- Do not modify source code or project files. You may run `git stash` / `git stash pop` for the diagnostic.
- Do not commit anything. The orchestrator owns all git ops.
- Do not interpret findings as ignorable. Report what the tools say.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator (typically `handoffs/evaluator-result-N.md`) per `.context/praxis/templates/handoff/evaluator-result.md`.
