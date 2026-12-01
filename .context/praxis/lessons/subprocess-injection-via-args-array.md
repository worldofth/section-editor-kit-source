# Subprocess Injection via Args-Array Discipline

**What we learned**: Every Node-subprocess wrapper in this codebase must invoke external commands via `execFile` (or `execFileAsync = promisify(execFile)`) with arguments passed as an explicit array — never `exec`, never `execSync`, never `spawn({shell: true})`, never with user-supplied values concatenated into a command string. The four-pattern discipline (execFile-only / args-as-array / no-shell / no-Sync) is non-negotiable across the project's Node subprocess surfaces. Trace paths, file paths, query parameters, and any other dynamic input are positional array elements that the OS-level fork/exec passes verbatim — no shell metacharacter risk, no quoting risk, no length-limit risk from string concatenation.

**Origin story**: Phase 5 of the `automated-e2e-tests` spec produced `tests/e2e/shared/triage-summariser.ts`, a Node async wrapper around `pwtrace` that needed to invoke a CLI tool with a runtime-supplied trace zip path. The task prompt pinned the four-pattern subprocess discipline, the generator implemented `runPwtrace()` and `extractMetadataFromZip()` using `execFileAsync('npx', ['--no', 'pwtrace', ...args], { maxBuffer: 32 * 1024 * 1024 })` and `execFileAsync('unzip', ['-p', tracePath, 'trace.trace'], { maxBuffer: 32 * 1024 * 1024 })`, and the evaluator audited the deliverable with five `rg -F` checks (`exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true`) plus a structural read of the `summarise()` body to confirm args-array invocation. All five rg checks returned zero matches in executable code; the only `shell:true` hit landed inside the documentation comment that names the discipline. Phase 5 reviewer recorded the deliverable as the canonical reference for downstream Node-subprocess work in this codebase.

**When it applies**:
- Any TypeScript or JavaScript module that shells out to an external CLI (pwtrace, unzip, gzip, ffmpeg, custom scripts)
- Wrapper functions that accept caller-supplied paths or query parameters and pass them to a subprocess
- Test helpers that invoke local binaries to construct fixtures or read trace artefacts
- Future scenarios in `tests/e2e/shared/` (e.g., a hypothetical `playwright-dispatch.ts` that shells out to `npx playwright test`) and any other Node-subprocess surface in the codebase

**Counter-examples**:
- Pure-Node code that does not invoke external processes — no subprocess surface to audit
- One-shot scripts that hard-code their arguments at authoring time and accept no runtime input — the injection vector requires runtime-supplied values reaching the subprocess
- Build tooling that runs in a trusted CI sandbox and accepts no untrusted input — the discipline still benefits hygiene but is not load-bearing for safety

**Partial-application prohibition**: the four-pattern discipline must be applied **uniformly across every call site in a file — never partially**. The failure mode this prohibition corrects: a lesson applied to some call sites (e.g., the `post meta update` args-array calls in `migrations-recursive-descent.spec.ts`) while adjacent identical call sites in the same file (the create/seed/eval/teardown calls) remain as `execSync`. Partial application defeats the discipline's uniformity guarantee and leaves half the injection surface unaddressed. If you convert any call in a file, convert all calls in that file.

**Discipline (the four patterns)**:
1. **execFile only** — `import { execFile } from 'node:child_process'` and (when async) `const execFileAsync = promisify(execFile)`. No `import { exec } from 'node:child_process'`, no `execSync`, no `execFileSync`. The async/sync flavour decision is a code-shape choice, but the no-shell flavour decision is a safety constraint.
2. **Args as an array** — `await execFileAsync('cmd', ['--flag', value, path], { maxBuffer: ... })`. Never concatenate `value` or `path` into a single string. Every positional element is an OS-level fork/exec argument; the OS passes them verbatim without shell interpretation.
3. **No shell** — never pass `{ shell: true }` to `spawn`, `execFile`, or any subprocess factory. The whole point of `execFile` is the absence of a shell layer; opting back into shell defeats the discipline.
4. **No Sync variants** — `execSync`, `execFileSync`, `spawnSync` block the event loop and have a stricter `maxBuffer` default. Async variants (returning Promises via `promisify`) are uniformly preferable in modern Node code, with the additional benefit that they are auditable as a single import-time choice rather than per-call.

**Deliberate exception — test-setup surfaces**: Playwright `beforeAll`/`afterAll` hooks and inline test-body setup sequences are synchronous execution contexts where the project's canonical pattern is `execFileSync('docker', ['exec', CONTAINER, 'wp', …args])`. For this surface, `execFileSync` (synchronous) is the correct endpoint — not `execFileAsync`. The load-bearing sub-rules for safety are `execFile-only`, `args-as-array`, and `no-shell`; the no-Sync sub-rule is a code-shape preference, not a safety constraint, and the project has made the synchronous choice deliberately for test-setup. See `test-docker-exec-discipline` for the full test-setup-specific pattern.

**Inline-comment convention**: place the four-pattern discipline as a code comment near the first subprocess invocation site, co-located with the code it governs. The Phase 5 reference at `tests/e2e/shared/triage-summariser.ts` lines 184-188 reads:

```
// Subprocess discipline (non-negotiable):
//   1. execFile only — no exec, no execSync with shell, no spawn({shell:true}).
//   2. Args are always an array — never concatenated with tracePath or other
//      user-supplied values. tracePath is passed as a positional element.
//   3. maxBuffer set to 32 MB to accommodate verbose trace JSON dumps.
```

The comment is itself the canonical reference for downstream auditors; future similar work can copy and adapt it.

**`maxBuffer` consideration**: `execFile`'s default `maxBuffer` is 1 MB. For wrappers that may receive verbose JSON dumps (trace summaries, large CSV outputs, multi-page log dumps), bump to 32 MB or 64 MB explicitly per call site. Document the choice in the inline comment so a maintainer reading the code understands the bound.

**Evaluator audit pattern**: at evaluator time, run `rg -F` for each of the four forbidden patterns plus the args-array structural read. The audit is mechanical and produces a CLEAN/DIRTY signal:

```
rg -F 'exec('       <files> ; rg -F 'execSync('     <files> ; \
rg -F 'execFileSync(' <files> ; rg -F 'shell: true'  <files> ; \
rg -F 'shell:true'   <files>
```

Bundle the five checks into a single Bash invocation with `;` chaining (or `&& echo done`-style sequencing) — running them as parallel tool calls cancels remaining checks when the first returns exit 1 (the expected-zero-matches outcome). The structural read confirms the args-array invocation pattern in the body of each subprocess-invoking function.

**Validation**: Earned weight 1 (emerging) at phase-5 review of `automated-e2e-tests` after the `triage-summariser.ts` deliverable demonstrated the four-pattern discipline cleanly across three subprocess invocation sites (`runPwtrace`, `extractMetadataFromZip`, the screenshot extraction loop) and the evaluator's five-pattern `rg -F` audit returned a clean signal. Promoted to weight 2 (repeated) after a second independent application in the `automated-e2e-tests` premium kitchen-sink chains (execFileSync docker-exec call sites in e2e-7.5-4). Promoted to weight 3 (established) via task `ar-1-1` of the `audit-remediation` spec: uniform conversion of two premium e2e specs (`tests/e2e/premium/migrations-recursive-descent.spec.ts` and `tests/e2e/premium/mass-migration-admin.spec.ts`) from `execSync` shell-string calls to `execFileSync('docker', ['exec', DOCKER_CLI_CONTAINER_PREMIUM, 'wp', …args])` across every call site — 6 sites in `migrations-recursive-descent.spec.ts` and 24+ sites across `mass-migration-admin.spec.ts`, with no partial application. This is the first application to span an entire file from a partially-applied state, which prompted the addition of the partial-application prohibition clause above.

First standalone build/packaging-script application (marketing-site ms-6-1, `scripts/build-kit-zip.mjs`): every prior application was a test helper (`triage-summariser.ts`) or an e2e-spec docker-exec call site; ms-6-1 is the first time the discipline governs a production **build/packaging script** that shells out as its core job — `git ls-files` to enumerate each theme's tracked file set, `npm ci` + `npm run build` to build Sage's `public/build/` in a throwaway copy, the system `zip` binary to archive the staging dir, and a post-build `git status --porcelain` self-check. All four patterns applied uniformly (`execFileAsync` + explicit args array + no shell + `maxBuffer` bumped to 32 MB), the four-pattern comment pinned in the file-header co-located with the first call site, and the ms-6-review reviewer's `rg -F` sweep (`exec(` / `execSync(` / `execFileSync(` / `shell: true` / `shell:true`) returned only the two hits inside that header comment — zero executable forbidden calls. This refines the "Build tooling … not load-bearing for safety" counter-example above: even on a trusted-sandbox build surface that accepts no untrusted runtime input, the project applies the discipline in full for uniformity and auditability (the same `rg -F` audit runs against every Node-subprocess surface regardless of trust tier), and the application confirms the four-pattern checklist is build-tooling-general, not test-infrastructure-specific. No weight change at ms-6-review (clean application at the current weight 3). Promoted to weight 4 at plugin-directory-submission pds-3-review (see the paired generator/checker application below).

Paired generator/checker application (plugin-directory-submission pds-3-1, pds-3-2, review-fix at pds-3-review): applied uniformly across every call site in two packaging scripts. `scripts/package-free.mjs` has seven `execFileAsync` sites (`git ls-files`/`status`, `npm run build:free`, `docker compose run`, `docker image ls`, `docker run`, `find`, `zip`), with the Docker bind-mount spec, every ZIP entry and an in-container `find … -exec php -l {} ;` passed as separate array elements. `scripts/check-package.mjs` had one site (`npm run build:free`) and gained a second at review-fix (`git ls-files -z` for the `source-parity` rule); its header's call-site count was updated with it. The five-pattern `rg -F` sweep returned only header-comment hits first time in both files. Promoted 3 → 4 (core) at pds-3-review.

**Relationship to sibling lessons**:
- Complementary to `committed-binary-fixture-redaction-discipline`: that lesson covers fixture-side safety; this lesson covers subprocess-side safety. Both are commonly applied together in test-infrastructure work.
- Strengthens `acceptance-criteria` (weight 4): subprocess discipline is an enumerable acceptance element when the deliverable is a Node-subprocess wrapper — list it in the Acceptance Reasoning section so the evaluator can audit it directly.
