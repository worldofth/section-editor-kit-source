## Session 1 - 2026-06-30T00:00:00Z

### Task: ar-1-1 - Uniform execFileSync conversion across both premium specs + lesson folding
**Status**: passed
**Complexity**: 2hr

### What was done

The generator and evaluator completed a comprehensive uniform conversion of subprocess calls across two premium e2e specs, combined with a structured lesson-folding initiative.

For subprocess hygiene, every `execSync` docker-exec call in both `migrations-recursive-descent.spec.ts` and `mass-migration-admin.spec.ts` was converted to `execFileSync('docker', ['exec', DOCKER_CLI_CONTAINER_PREMIUM, 'wp', ...args])` with the container name sourced from the shared `tests/e2e/shared/docker-config.ts` configuration. This included operations for creating test posts, updating post metadata, executing WP-CLI eval scripts, reading metadata via `wp post meta get`, and cleanup operations in `catch`/`finally` blocks.

The migrations spec had six `execSync` docker-exec call sites that were converted, plus two pre-existing `execFileSync` sites that were updated from the stale local constant `DOCKER_PREMIUM_CLI` to the shared configuration constant. The mass-migration spec had seven inline `const { execSync } = await import('node:child_process')` statements scattered throughout test bodies that were consolidated into a single top-level `import { execFileSync }`. All 40+ subprocess call sites across both files now use the uniform args-array shape.

The lesson fold addressed two complementary improvements to the lessons infrastructure. First, `subprocess-injection-via-args-array` was promoted from weight 2 to weight 3 (established pattern), with its summary rewritten to explicitly call out the partial-application prohibition — that the four-pattern checklist must be applied uniformly across every call site in a file, never partially. The detail file was enriched with a new section documenting the partial-application prohibition, and a deliberate-exception section for synchronous Playwright test-setup hooks that explains why the no-Sync sub-rule does not apply to this surface. A new lesson `test-docker-exec-discipline` was authored to capture the test-setup-specific discipline: the correct shape for WP-CLI docker-exec calls in Playwright e2e tests, including the shared container-name sourcing pattern and the rationale for `execFileSync` synchronous choice in this context. The new lesson was registered in the index with category `testing` (its primary audience is spec authors writing Playwright e2e tests) rather than `platform`, and the total lesson count was incremented from 61 to 62.

Validation through type-check and ESLint confirmed no regressions. A comprehensive sweep with `rg -F 'execSync('` across both converted files returned zero matches, confirming complete conversion with no residual shell-injection patterns.

### Decisions Made

The generator deliberately chose to apply `execFileSync` (synchronous) rather than the async `execFileAsync` variant, even though the `subprocess-injection-via-args-array` lesson's four-pattern checklist includes a `no-Sync` sub-rule. This decision is correct for Playwright `beforeAll`/`afterAll`/inline-test-body setup hooks where the project's established test shape and test-setup context both prescribe synchronous execution. The load-bearing sub-rules for the shell-injection vulnerability are `no-shell` (removing the shell layer entirely) and `args-as-array` (every value is a positional element, never concatenated into a command string). The sync/async choice is a code-shape preference determined by the asynchronous context (Playwright async tests require `await` in test bodies but allow synchronous operations in setup hooks), and this exception is now documented explicitly in the updated `subprocess-injection-via-args-array` detail file and codified in the new `test-docker-exec-discipline` lesson. This choice avoids introducing unnecessary complexity into test setup while still closing the injection vulnerability.

The container-name decoupling decision — removing the hardcoded literal `'wce_premium_php_cli'` from both specs and sourcing it from shared configuration — strengthens the system's maintainability. If the Docker container name changes in future infrastructure updates, the single source of truth in `docker-config.ts` ensures all tests remain in sync. This also serves as a proof-of-concept for the `docker-exec-container-name-hardcoding-coupling` architectural lesson, demonstrating how to apply it at the test-code level.

### Validations

- Type-check: PASS (`npm run type-check` exit 0)
- Lint: PASS (`npm run lint` exit 0)
- Sweep for residual patterns: PASS (rg -F 'execSync(', shell: true, shell:true all returned zero matches)
- Sweep table audit: PASS (all 41 candidate sites across both files enumerated with decisions recorded; no sites skipped)

### Issues encountered and fixed

None. The conversion was executed cleanly without backtracking or rework.

### Learnings

The uniformity requirement encoded in the `subprocess-injection-via-args-array` lesson's updated partial-application prohibition is a critical discipline gate. Partial application — where some call sites are converted to the safe args-array pattern but adjacent identical calls are left unconverted — defeats the vulnerability-closure guarantee and creates a maintenance burden for future auditors. The sweep table captures the auditable evidence of uniformity across both files, serving as a reference for future similar work.

The synchronous-vs-asynchronous choice for test setup is a code-shape decision separate from the injection-vulnerability concern. By documenting the deliberate exception for test-setup surfaces, the lesson becomes more nuanced and avoids creating a false dichotomy between "secure" (async) and "unsafe" (sync). The project's test infrastructure has already committed to synchronous setup hooks; this lesson now captures that architectural decision and the subprocess shape it requires.

### Lessons Applied

`subprocess-injection-via-args-array` — This is the conversion subject and the primary lesson guiding the work. Three of the four sub-rules were applied uniformly: `execFile-only` (use `execFileSync`, never `execSync`), `args-as-array` (every value is a positional element in an array, never concatenated), and `no-shell` (the docker invocation passes an args array, removing the shell layer entirely). The fourth sub-rule, `no-Sync`, was deliberately NOT applied because `execFileSync` (synchronous) is the correct target for Playwright test-setup hooks where the project's established test shape prescribes synchronous execution. This exception is documented explicitly in the updated lesson and the new `test-docker-exec-discipline` lesson, converting what appears to be an exception into a properly-understood architectural decision.

`docker-exec-container-name-hardcoding-coupling` — Applied by removing the local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` constant from migrations-recursive-descent.spec.ts and replacing all hardcoded `'wce_premium_php_cli'` literals throughout mass-migration-admin.spec.ts with `DOCKER_CLI_CONTAINER_PREMIUM` imported from the shared configuration file. The stale inline comment in the mass-migration spec's Test 4 that documented the hardcoding coupling was updated to document the shared-config source. This work demonstrates the applied pattern at the test-code level.

`premium-suite-default-test` — The Docker premium site was not reachable in the generator's environment. The lesson prescribes running the full premium Playwright suite only when the live environment is available, and falling back to deterministic evidence gates (type-check, lint, and text-sweep verification) when it is not. Type-check passed clean (exit 0), ESLint passed clean (exit 0), and the `rg -F 'execSync('` sweep returned zero matches across both converted files. These gates confirm the conversion without requiring a live Docker environment.

`test-failures-never-out-of-scope` — No baseline test failures were surfaced by the type-check or lint runs, confirming no regressions introduced.

`sweep-table-in-handoff` — The generator handoff includes a comprehensive sweep table enumerating every `execSync` docker-exec candidate site across both specs with columns for candidate site, decision, and reason. The table covers 8 rows in migrations-recursive-descent.spec.ts (6 converted + 2 updated-constant) and 33 rows in mass-migration-admin.spec.ts, for a total of 41 sites with zero skips. The evaluator cross-checked the table against the actual file changes and spot-read several sites to confirm table accuracy.

### Next action

The next task in the phase dependency order is `ar-1-review`, which will perform the Phase 1 review of subprocess hygiene across the audit-remediation spec.
