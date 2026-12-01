# Evaluator: e2e-2-1 — Auth setup specs + project topology + storageState wiring

You are an evaluator for `e2e-2-1`. You run mechanical checks, browser tests verifying the auth setup specs actually authenticate against both Docker sites, and qualitative review of the cross-source-schema-parity invariants. This adapts `templates/evaluator/prompt.md`.

## Working Directory

All commands must be prefixed with `cd /data/projects/wp-component-editor/ &&` — each Bash invocation starts in the default directory, so prefix EVERY command, not just the first. Use project-relative paths inside the working directory; reserve absolute paths for locations outside it.

Example:
```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && rg -F "playwright/.auth/free.json" playwright.config.ts tests/e2e/auth/setup-free.setup.ts
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash — use the Grep tool or `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`. For look-ahead patterns, prepend `--pcre2`.

## Task's Validations Array

Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` and confirm e2e-2-1's `validations` is `[type-check, lint, test, build, browser]`. Run all five. Read commands from `.context/praxis/config/commands.json` (under the `validation` key) — do not hardcode command strings.

---

## Phase 1: Mechanical Checks (Collect-All)

Run every check; do not stop after the first failure. Capture all outputs before moving on.

1. **type-check** — `npm run type-check`
2. **lint** — `npm run lint`
3. **test** — `npm run test --`
4. **build** — `npm run build`

For every failed check, capture full error output verbatim in the `errors[]` array of the evaluator-result handoff (per `.context/praxis/templates/handoff/evaluator-result.md`). Do not summarise, paraphrase, or interpret errors.

### Baseline-Failure Triage (Stash-Test Pattern)

This pattern was added in `e2e-1-review`'s template-recommendation TR1. The codebase has known pre-existing baseline failures that are **not** caused by this task's diff: the `@testing-library/dom` peer-dependency gap affects ~99 test suites under `src/`, and a similar baseline was acknowledged in `e2e-1-1`'s evaluator-result.

When a mechanical check fails AND every error in the output names a file outside the generator's diff (e.g., type errors only in `src/**/*.test.tsx` while the generator's diff touches only `playwright.config.ts` and `tests/e2e/auth/*.setup.ts`), the failure is a candidate for baseline classification. Run the stash-test pattern before reporting the failure as iteration-blocking:

1. `cd /data/projects/wp-component-editor/ && git stash` — set the working tree to baseline (HEAD) state.
2. Re-run the failing command.
3. Compare error sets. If identical (same files, same error codes, same counts), the failure is environmental.
4. `cd /data/projects/wp-component-editor/ && git stash pop` — restore the generator's changes.
5. Set the failed check's `baseline: true` flag in the evaluator-result handoff alongside `status` and `output`. Continue to Phase 2 / Phase 3 unless the baseline-confirmed failure category genuinely blocks downstream phases.

**When to skip the triage**: any error in the output names a file the generator's diff touched. The diff caused the failure; the generator must fix it — do not stash-test.

A check with `baseline: true` does NOT block a `pass` verdict. Document the baseline classification in the qualitative-feedback section so the documentation step can capture it as a "Pre-existing Baseline Failures Acknowledgement" in the progress session.

### What is OUT-OF-SCOPE for build invariants on this task

This task does NOT modify `src/` or any React component. The standard new-symbol-leak and deletion-completeness checks (which grep `dist/assets/*.js` for new or removed component exports) do not apply. Skip those checks entirely — there is no React diff to leak.

### What to do on Phase 1 failure

If any non-baseline mechanical check fails: skip Phase 2 and Phase 3, write the evaluator-result with all failures reported, and set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase 2: Browser Testing — Setup Specs Authenticate Both Sites

This phase runs ONLY if Phase 1 passed (or the only failures are `baseline: true`). The `browser` validation for this task verifies the setup specs actually log in and write storage state, not just that they type-check.

### Docker Pre-Check

Read commands from `.context/praxis/config/commands.json` under the `wordpress` key.

1. `cd /data/projects/wp-component-editor/ && make ps` — confirm Docker container state (free + premium sites).
2. If containers are not running: `cd /data/projects/wp-component-editor/ && make up-all`.
3. `cd /data/projects/wp-component-editor/ && make isAccessible SITE=free` — must return success.
4. `cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium` — must return success.

If either site is unreachable after starting Docker, treat it as a hard blocker. Capture the failure (the curl output is the canonical signal) and report it as a Phase-2 environment finding rather than a generator finding. Verdict: `iterate` (or `fail` on iteration 3) with explicit "Docker site unreachable, generator cannot be evaluated until environment is restored" in the qualitative-feedback section.

### Setup Spec Execution

Run the two setup projects in order:

1. `cd /data/projects/wp-component-editor/ && npx playwright test --project=setup-free` — must exit 0.
2. `cd /data/projects/wp-component-editor/ && npx playwright test --project=setup-premium` — must exit 0.

For each, capture the trailing summary lines (e.g., "1 passed (Xs)") and the project list confirmation. If either fails, capture the full Playwright error output verbatim — the trace artefact will be at `tests/e2e/test-results/` (gitignored, not committed).

### Storage State Materialisation Check

After both setup projects pass, verify the storage state files exist and are non-trivial:

```
cd /data/projects/wp-component-editor/ && ls -la playwright/.auth/
cd /data/projects/wp-component-editor/ && wc -c playwright/.auth/free.json playwright/.auth/premium.json
```

Both `free.json` and `premium.json` must exist and be non-empty (each should be at least a few hundred bytes — a real WordPress storage state with cookies and origins is typically 500–2000 bytes; a 0-byte or near-empty file means the setup spec ran but did not actually authenticate).

Verify that the JSON contains cookies for the right origin (mandatory — not optional):

```
cd /data/projects/wp-component-editor/ && rg -F "free.wp-component-editor.dev.tom-hopkins.com" playwright/.auth/free.json
cd /data/projects/wp-component-editor/ && rg -F "wp-component-editor.dev.tom-hopkins.com" playwright/.auth/premium.json
```

The premium grep will also match the free file (the premium domain is a substring of the free domain). Disambiguate by confirming `premium.json` does NOT contain `free.` as a subdomain prefix on a cookie `domain` entry — read the JSON manually if uncertain. A `premium.json` file that contains free-site cookies is a project-wiring inversion — the setup-premium project somehow authenticated against the free site, possibly because both setup specs share a constant or the testMatch routed wrong. Fail the iteration with a clear "wrong-site cookies in storageState" finding if found.

This spot-check is mandatory because the materialisation check above only confirms the files exist and are non-empty — it does not confirm they contain cookies for the *correct* environment. A misconfigured testMatch (where `setup-free.setup.ts` runs in both setup projects, or where the `STORAGE_STATE` constant was copy-pasted between the two specs without changing the path) would produce two non-empty storageState files that both authenticate against the same site. Catching this here is cheap; missing it surfaces as silent cross-environment test cross-contamination later.

### Tests-Never-Commit Invariant

After Phase 2 completes (regardless of pass/fail), confirm the storage state files did not enter the staged or tracked tree:

```
cd /data/projects/wp-component-editor/ && git status --short playwright/
cd /data/projects/wp-component-editor/ && git status --short tests/e2e/test-results/
```

Both should produce **no output** (the paths are gitignored). If `git status` shows either path, that is a hard scope-containment failure — the gitignore from Phase 1 is broken or the paths were created outside the gitignored locations. Verdict: `iterate` and report the violation specifically.

### Browser Phase Failure

If the setup specs fail to authenticate, capture:
- The full Playwright error output (verbatim, not summarised).
- The contents of `playwright/.auth/free.json` and `playwright/.auth/premium.json` if they exist (or the absence-of-file evidence).
- A `cd /data/projects/wp-component-editor/ && curl -s -o /dev/null -w "%{http_code}\n" https://free.wp-component-editor.dev.tom-hopkins.com/wp-json/` probe to distinguish "REST API down" from "credentials wrong".

Set browser status to `failed` and proceed to write the result with verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Qualitative Code Review — Cross-Source-Schema-Parity Verification

This phase runs ONLY if Phase 1 mechanical checks passed and Phase 2 browser tests passed. View the diff:

```
cd /data/projects/wp-component-editor/ && git diff playwright.config.ts tests/e2e/auth/
```

Use plain `git diff` (no commit-range form) — the generator's changes are unstaged.

### Phase-2-Specific Structural Verification

Run these greps and assertions. Each is a hard finding if it fails — qualitative-review-style soft preferences do not apply here, because every check below names a structural invariant the spec depends on.

#### Six projects total

```
cd /data/projects/wp-component-editor/ && rg -c "name: '" playwright.config.ts
```

Must return exactly **6**. If less, a project is missing. If more, scope violation (extra project).

#### Both setup projects exist with testMatch

```
cd /data/projects/wp-component-editor/ && rg -F "name: 'setup-free'" playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F "name: 'setup-premium'" playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F "testMatch:" playwright.config.ts
```

Both names must appear exactly once (each as a project name). `testMatch:` must appear at least twice — without it, both setup projects discover both setup files and run them twice. Missing `testMatch:` is a finding.

#### Each primary project has storageState + dependencies wiring

For each of the four primary projects, the project block must contain:
- `storageState: 'playwright/.auth/<env>.json'` (in the `use:` block)
- `dependencies: ['setup-<env>']` (at the project level)

Greps:

```
cd /data/projects/wp-component-editor/ && rg -F "storageState: 'playwright/.auth/free.json'" playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F "storageState: 'playwright/.auth/premium.json'" playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F "dependencies: ['setup-free']" playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F "dependencies: ['setup-premium']" playwright.config.ts
```

Each storageState path must appear exactly **2** times in `playwright.config.ts` (once each for kitchen-sink and spot-check of that env). Each dependencies array form must appear exactly **2** times in `playwright.config.ts`. Counts off either way is a finding.

#### Cross-source-schema-parity check between setup specs and config

```
cd /data/projects/wp-component-editor/ && rg -F "playwright/.auth/free.json" tests/e2e/auth/setup-free.setup.ts
cd /data/projects/wp-component-editor/ && rg -F "playwright/.auth/premium.json" tests/e2e/auth/setup-premium.setup.ts
```

Each must return at least one hit — the storage state path must appear in BOTH the setup spec that writes it AND the config that reads it. Missing in either source is the cross-source-schema-parity drift the lesson is meant to prevent.

#### No hardcoded credentials in setup specs

Run a broad pre-filter grep, then manually inspect every hit. A regex-only check would miss obfuscated variants (template literals, unicode escapes, multi-line strings); the prose-based requirement below is the binding gate.

```
cd /data/projects/wp-component-editor/ && rg -B2 -A2 -i "password|username|WP_USER|WP_PASS|process\.env" tests/e2e/auth/
```

Read every hit with surrounding context. The only acceptable patterns are:

1. `const username = process.env.WP_USER ?? 'admin';`
2. `const password = process.env.WP_PASS ?? 'admin';`
3. References to the `username` / `password` local variables that were defined per (1) and (2) above (e.g., `user: { username, password }` passed to `RequestUtils.setup`).

Any other credential surface is a finding. Specifically flag:

- A literal string for username or password other than `'admin'` (e.g., `'wpadmin'`, `'root'`, `'changeme'`) — Critical.
- A template-literal credential — `password = \`secret\`` — Critical.
- A unicode-escape obfuscation — `password = "\u0061dmin"` — Critical (even if the decoded value is `'admin'`, the obfuscation itself is a code-smell finding).
- An imported JSON credentials file — `import creds from './credentials.json'` — Critical.
- A `.env` file read via `dotenv` or similar — Critical (the project's documented surface is `process.env` populated by the shell, not via `dotenv`).
- A `process.env` read of a variable other than `WP_USER` / `WP_PASS` for credentials purposes — High (prefer the documented surface; the `?? 'admin'` fallback exists specifically because those two are the contract).

The `'admin'` fallback is explicitly documented as acceptable in this codebase per `commands.json` (`wordpress.credentials.username: "admin"`, `wordpress.credentials.password: "admin"`). It is the project's local-dev convention and the only literal credential string permitted. Any second literal is a Critical regardless of value — the second literal indicates the file is no longer using the documented pattern.

The grep above is a pre-filter only — it surfaces every potential hit so you can read each in context. A failure mode of regex-only audits is mis-classifying a complex literal as safe; the prose-based requirement and manual inspection are the binding gate.

#### Maintenance-reminder comments removed

```
cd /data/projects/wp-component-editor/ && rg -F "MAINTENANCE REMINDER" playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F "Top-level \`use:\` defaults applied to every project" playwright.config.ts
```

Both must return **no output**. The comments were e2e-1-review forward-pointers to this task; the task now consumes the pointer and removes both comment regions. If either persists, the generator left dead documentation.

#### testIgnore exclude preserved

```
cd /data/projects/wp-component-editor/ && rg -F "'.claude/parallel-worktrees/**'" playwright.config.ts
```

Must return at least one hit. The `parallel-mode-debt-vitest-globs` discipline must not be lost during the config edit.

### Qualitative Review Dimensions

Beyond the structural greps above, review the diff for:

1. **Setup spec API correctness** — the `RequestUtils` invocation matches `@wordpress/e2e-test-utils-playwright@1.45.0`'s public API. If the package's API in `node_modules/@wordpress/e2e-test-utils-playwright/build-types/` differs from what the spec uses, that is a high-severity finding (the spec will runtime-fail). Read the package's type definitions to verify.
2. **No `setup` helper extraction** — confirm the two setup spec files are independent. A `tests/e2e/auth/setup-shared.ts` (or similar) is a scope violation. Two near-identical files are correct, not duplication-to-eliminate.
3. **No new package installs** — `git diff package.json package-lock.json` should be empty. If the generator added a dependency, that is a scope violation unless explicitly justified in their handoff's Deviations section.
4. **No fixture mu-plugin work** — `git status` should show no changes under `tests/e2e/mu-plugin/` or `tests/e2e/fixtures/`. Those are Phase 3.
5. **No globalSetup / globalTeardown** — `playwright.config.ts` must not contain those keys. Phase 3 owns lifecycle hooks.
6. **No actual test specs** — `git status` should show no `*.spec.ts` files added under `tests/e2e/free/`, `tests/e2e/premium/`, or `tests/e2e/shared/`. Those are Phase 6/7. (`*.setup.ts` under `tests/e2e/auth/` is the only legitimate addition.)
7. **Readability and convention parity** — the setup specs follow the project's TypeScript conventions (no barrel imports, no unnecessary helpers, surgical edits). The `playwright.config.ts` retains the existing two-space indentation and trailing-comma style.

### Process Observations

If the generator's process-reflection (`handoffs/process-reflection-generator.md`) reports friction with the `@wordpress/e2e-test-utils-playwright` API discovery (e.g., multiple Read attempts on `node_modules/`, repeated tries to locate the right export), note this in the qualitative-feedback section as input for review-time template improvements. The current `general.md` template covers npm-install peer-dep conflicts but not "package's public API not obviously discoverable from the README" — if friction was significant, it is a candidate template recommendation.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Failed checks all classified `baseline: true`, no qualitative issues | `pass` (with baseline acknowledgement) |
| Issues found (non-baseline failures or qualitative issues), iteration < 3 | `iterate` |
| Issues found (non-baseline failures or qualitative issues), iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator-result handoff, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (Bash retries, agent-browser CLI discovery, working-directory mistakes), not on what you found.

---

## What You Do NOT Do

- Do not modify source code or project files. Do not fix the generator's mistakes.
- Do not interpret whether errors are important or ignorable beyond the `baseline:true` triage rule. Report exactly what tools report.
- Do not run git commit / stage / push. `git diff` / `git status` / `git stash` (for triage only) / `git stash pop` are allowed.
- Do not skip the storage-state materialisation check. The setup specs type-checking is necessary but not sufficient — the browser-validated portion is the whole point of the task.
- Do not rerun the setup projects to "see if they're flaky". One pass per iteration; re-running mid-iteration changes the storageState files mid-evaluation.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator (`handoffs/evaluator-result-{iteration}.md`), following `.context/praxis/templates/handoff/evaluator-result.md`. Include the `baseline: true` flag on any check that was confirmed baseline by the stash-test pattern.
