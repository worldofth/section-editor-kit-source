# Node-Subprocess Wrapper Generator Template

You are a generator implementing a Node-subprocess wrapper module — a TypeScript (or JavaScript) module that shells out to one or more external CLIs (pwtrace, unzip, gzip, ffmpeg, custom binaries) and returns a structured result. Inherit the shape of `generator/general.md` and apply the additional discipline below.

## When to Pick This Template

This template is useful when the task creates or modifies a Node module that:

- Imports from `node:child_process` (any of `exec`, `execFile`, `execSync`, `execFileSync`, `spawn`, `spawnSync`)
- Accepts caller-supplied paths or query parameters and forwards them to a subprocess
- Reads or writes binary fixtures committed alongside a Vitest test against the module
- Needs to honour a wall-clock budget (a timing acceptance criterion expressed as `expect(elapsed).toBeLessThan(N)`)

## When This Deviates From general.md

The advisory pick for a script task is usually `generator/general.md`. Depart to this template — even when the deliverable is not a classic external-CLI wrapper (pwtrace, ffmpeg) — when the task authors the **agent-browser-driving playground script** variant: a Node script under `scripts/` that drives the live `agent-browser` CLI against a rendered `playground/` variant and emits a structured manifest. Two independent tasks re-derived the same adaptation (qfb-2-1's `scripts/design-floor.mjs`, qfb-4-1's `scripts/design-motion.mjs`), so it is codified here as a named first-class variant rather than re-derived per task. Its shape has three load-bearing properties beyond `general.md`:

1. **The four-pattern subprocess funnel through a single entry point.** Every `agent-browser` subcommand the script issues (`set viewport`, `set media`, `open`, `eval`, …) funnels through ONE `runAgentBrowser(args)` → `execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER })` call, args always an array, no shell, no Sync variant, `maxBuffer` explicit (32 MB — a variant's `getAnimations()`/computed-style dump can exceed the 1 MB `execFile` default). This is the § "Subprocess Discipline (Non-Negotiable)" contract below, applied at a single site so the discipline is visibly uniform rather than repeated per subcommand.

2. **The pure/impure split — decision logic is exported and fixture-tested; the browser is touched only in the evaluator smoke.** Every decision function (heuristic detectors, cap/manifest evaluators, live-source parsers, string-transform helpers) is a PURE exported function taking plain data, unit-tested from committed JSON/CSS/HTML fixtures with NO live browser or dev-server. Only the capture path (`runAgentBrowser` / the `agent-browser eval` navigation) is impure, and it is exercised solely by the evaluator's live `agent-browser` smoke — never by the Vitest file. Author the module so this boundary is explicit (a "Testability contract" doc block naming which functions are pure and which are browser-only).

3. **The determinism-envelope relationship — know which side of the envelope the script sits on.** `playground/determinism.css` zeroes animation/transition duration so the screenshot loop gets byte-identical captures; `scripts/design-floor.mjs` runs INSIDE that envelope (stable computed colour/size). A motion/animation-measuring script is the inverse — it must run OUTSIDE the envelope (a runtime override that serves a determinism-stripped copy, NOT an edit to the shared `determinism.css`/`playground.css` infra) so real authored timing is in effect, and it must NOT leave the session's emulated media (`set media reduced-motion`/`light`) polluted for the next caller — reset media to a known state at the start of its primary pass and restore it in a `finally` so the script is self-contained and idempotent regardless of prior session state (see the § "upstream shared-session state pre-flight" in `generator/skill-implementation.md` for the wiring-side counterpart). State in the module doc which side of the envelope the script sits on and how it escapes/neutralises the envelope if it must.

When the deliverable has none of these three properties (an incidental one-shot build-script shell-out, no committed fixture, no browser), stay on `generator/general.md`; this template's browser-driving discipline would be carried noise. When the deliverable is a **standalone build/packaging script** that emits a generated artefact (a ZIP/bundle/image set) by enumerating sources and shelling out to build tools — not a `node:child_process` library consumed by a Vitest fixture — pick `generator/node-build-script.md` instead; it carries the packaging-specific disciplines (git-ls-files enumeration, throwaway-copy build isolation, generated-artefact gitignore, build-hook ordering) this template's test-wrapper framing does not.

## Subprocess Discipline (Non-Negotiable)

The four-pattern discipline applies to every subprocess invocation site in the wrapper. Reference: lesson `subprocess-injection-via-args-array`.

1. **`execFile` only** — `import { execFile } from 'node:child_process'` and (when async) `const execFileAsync = promisify(execFile);`. Never `import { exec }`, never `execSync`, never `execFileSync`, never `spawn` with `{ shell: true }`.

2. **Args as an array** — `await execFileAsync('cmd', ['--flag', value, path], { maxBuffer: ... })`. Never concatenate `value` or `path` into a single string. Every positional element is an OS-level fork/exec argument; the OS passes them verbatim with no shell interpretation.

3. **No shell** — never pass `{ shell: true }` to `spawn`, `execFile`, or any subprocess factory. The point of `execFile` is the absence of a shell layer; opting back into shell defeats the discipline.

4. **No Sync variants** — `execSync`, `execFileSync`, `spawnSync` block the event loop. Async variants (returning Promises via `promisify`) are uniformly preferable.

### `maxBuffer` consideration

`execFile`'s default `maxBuffer` is 1 MB. For wrappers that may receive verbose JSON dumps (trace summaries, multi-page log dumps), bump to 32 MB or 64 MB explicitly per call site. Document the choice in an inline comment.

### Inline-comment convention

Place the four-pattern discipline as a code comment near the first subprocess invocation site, co-located with the code it governs. Reference shape:

```typescript
// Subprocess discipline (non-negotiable):
//   1. execFile only — no exec, no execSync with shell, no spawn({shell:true}).
//   2. Args are always an array — never concatenated with user-supplied values.
//      The trace path / query arg is passed as a positional element.
//   3. maxBuffer set to 32 MB to accommodate verbose JSON output.
```

The comment is itself the canonical reference for downstream auditors — copy and adapt it for new subprocess-wrapper work.

### Version-pin inline comment

If the wrapper depends on an external CLI's output format (pwtrace's `--format json` shape, ffmpeg's progress string format), pin the upstream tool's version in `package.json` and write an inline comment at the top of the module naming the pin and the regression-detection mechanism. Reference shape:

```typescript
// pwtrace pinned to ^0.3.0 in package.json. If a major-version upgrade lands,
// re-run <test-file> against the committed fixture; a schema drift will surface
// as a failing assertion before it reaches the runtime path.
```

**Optional browser-automation dependency caution.** If the package you pin declares an optional browser-automation dependency (`puppeteer` / `playwright`), pinning it may trigger a large (100s of MB) postinstall browser download on every `npm install` / `npm ci` — a silent, network-dependent side effect. Suppress it via the *package's own* scoped config (e.g. a `"puppeteer": { "skipDownload": true }` block in `package.json`, which puppeteer reads through its `getConfiguration()`), NOT a project-wide `--omit=optional`, which also strips genuinely-required optionalDependencies such as esbuild's / rollup's platform binaries. (Origin: qfb-2-1 burned a full install cycle + a real ~2.5 GB Chromium download discovering this on `impeccable@3.5.0`'s optional `puppeteer` subtree.)

## Binary Fixture Recording Protocol

If the wrapper is exercised by a Vitest test that consumes a committed binary fixture (trace zip, screenshot PNG, mocked SQLite, tar.gz of seed data), apply the four-step record-and-redact protocol from lesson `committed-binary-fixture-redaction-discipline`.

1. **Record once from a throwaway spec** — construct the fixture from a single-purpose `tests/<scope>/throwaway-record-fixture.spec.ts` that touches no authenticated endpoint (about:blank, mocked-page-on-refused-port, or any other non-auth surface). Capture the output, copy to the committed fixture path, **delete the throwaway spec before commit**.

2. **Run the redaction grep** before commit:

   ```
   mkdir -p /tmp/redact-recheck
   unzip -o <fixture-path> -d /tmp/redact-recheck   # or gunzip / sqlite3 / etc.
   rg -i 'authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens' /tmp/redact-recheck/
   rm -rf /tmp/redact-recheck
   ```

   Expected outcome: zero credential-value hits. Disambiguate structural false-positives (HAR `"cookies":[]` field-name with empty-array value) using `rg -o` to extract the matched substring.

3. **Target a size cap** — ≤200 KB for trace zips; choose a fixture-appropriate cap for other formats and document inline. If the fixture exceeds the cap, reduce trace complexity (shorter throwaway spec, fewer screenshots) before re-recording.

4. **Verify git history** — `git log -- <fixture-path>` must show exactly one creation commit. Re-recording requires deletion-then-add as separate commits, never `git commit --amend`.

### Inline-doc convention

At the top of the test file that consumes the fixture, write a one-paragraph comment naming the throwaway-spec setup, the redaction grep that was run, and the expected hits (zero credentials; possibly some structural false-positives). The comment is the canonical reference for re-recording when the upstream CLI's output format changes.

## Acceptance Criterion (Wall-Clock Budget)

If the wrapper has a wall-clock budget contract (e.g., "produces report within five seconds of input availability"), the Vitest assertion must measure the budget explicitly via `Date.now()` deltas — not via Vitest's `{ timeout }` option alone. Reference shape:

```typescript
it('runs under 5s wall-clock', { timeout: 10_000 }, async () => {
  const start = Date.now();
  await wrapperUnderTest(input);
  const elapsed = Date.now() - start;
  expect(elapsed).toBeLessThan(5000);
});
```

The Vitest `{ timeout }` is set higher than the contract budget so the framework gives the assertion headroom while the explicit `expect(elapsed).toBeLessThan(N)` measures the contract. A test that only sets `{ timeout: 5_000 }` does not assert the budget — it asserts that the test does not exceed Vitest's framework timeout, which is a different (weaker) statement.

## Cross-Source Schema Parity

If the wrapper exposes a public type or interface whose shape is also documented in the spec's Data Models section and/or the praxis route's SKILL.md prose, apply the cross-source schema parity discipline (lesson `cross-source-schema-parity`). The N-source check covers spec.md / SKILL.md / TypeScript interface / Vitest assertions. The Acceptance Reasoning section in the generator handoff must enumerate the parity points and cite line numbers per source.

## Predecessor Handoff Runtime Read

If this task has completed predecessors that modified the same file you will edit, read `{spec_path}/tasks/{predecessor-id}/handoffs/generator-result-*.md` before making any edits. See lesson `handoff-runtime-read`.

## Acceptance Reasoning

Your handoff's Acceptance Reasoning section must enumerate at minimum:

- The four subprocess discipline patterns (one bullet each with line citations to the deliverable)
- The maxBuffer per subprocess call (one bullet)
- The version-pin inline comment (one bullet with line citation)
- For each fixture: size, redaction-grep result, git-log result
- The wall-clock budget assertion (line citation, expected duration)
- Cross-source schema parity points (table mapping each parity point to its line citation across all N sources)

Boilerplate handoffs are findings even when the section is present.

## Evaluator-Side Audit (For Reference)

The companion evaluator audit applies these patterns:

- Subprocess-Injection Audit: `rg -F` for `exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true` against the deliverable; bundle into a single Bash invocation with `;` chaining to avoid parallel-cancellation when expected exits are non-zero. Structural read of each subprocess-invoking function's body to confirm args-array invocation.
- Fixture Redaction Audit: re-extract the committed fixture, re-run the seven-keyword grep, disambiguate structural false-positives via `rg -o`, confirm `git log` shows one creation commit, confirm size is under cap.
- Acceptance-Criteria Audit: confirm the `Date.now()` delta assertion exists (not just a Vitest `{ timeout }`), confirm the budget number matches the contract.

## What You Do NOT Do

- Do NOT introduce a `shell: true` option even temporarily for debugging — the discipline is non-negotiable.
- Do NOT use `exec` / `execSync` / `execFileSync` / `spawnSync` anywhere in the deliverable.
- Do NOT commit a binary fixture without running the redaction grep.
- Do NOT re-record a committed binary via `git commit --amend` — re-recording is deletion-then-add.
- Do NOT replace the `Date.now()` delta assertion with a Vitest `{ timeout }` only — the budget contract requires explicit measurement.
