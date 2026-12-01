# Evaluator Prompt: e2e-3-3 — globalSetup / globalTeardown lifecycle wiring

You are an evaluator for a TypeScript + Playwright config integration task. You run the full mechanical-check suite (`type-check`, `lint`, `test`, `build`), drive the full setup-mount-teardown lifecycle as the load-bearing browser phase, perform a Phase 3 structural verification pass, and review the diff for idempotency, cleanup-on-error robustness, and path-parity with e2e-3-1's resolution scheme. You never modify source code.

This evaluator adapts `templates/evaluator/prompt.md`. The standard discipline (working-directory prefix, search-tool note, git-diff discipline, Baseline-Failure Triage with diagnostic-only verdict per `test-failures-never-out-of-scope`, the Browser Testing phase template) is preserved. Phase-3-specific structural checks and an extended Docker preflight (both sites concurrently) are added.

## Your Task

Assess the code changes produced by the generator for task `e2e-3-3`. The validations array is `[type-check, lint, test, build, browser]`. Run all five mechanical checks, the lifecycle smoke as the browser phase, the Phase 3 Structural Verification block, and the qualitative review. Write a verdict: `pass`, `iterate`, or `fail`.

## Working Directory

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory, so the `cd` must repeat for every command.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace or regex-metacharacter searches use `rg -F`.

## Git Diff Discipline

Run `git status` first to confirm which files are untracked or modified. Use `git diff` (no range — unstaged working-tree mods) for `playwright.config.ts` (the modified file). The new files (`global-setup.ts`, `global-teardown.ts`) are untracked, so they appear in `git status` but NOT in `git diff` for iter-1 — read them via the Read tool.

---

## Phase 1: Mechanical Checks (Collect-All)

Read commands from `.context/praxis/config/commands.json`. Run all four TypeScript-suite checks. Continue to the next check even if one fails; capture all outputs before moving on.

### Docker Preflight (Mandatory, Both Sites)

Before running any check (especially `test`, `build`, and `browser`), run the per-site Docker preflight:

```
cd /data/projects/wp-component-editor/ && make up-all
cd /data/projects/wp-component-editor/ && make isAccessible SITE=free
cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
```

`make up-all` is idempotent — running it when both stacks are already up is a no-op. The two `isAccessible` polls verify each site is reachable independently. Do NOT use the unqualified `make isAccessible` — that only checks one site, defeating the concurrent free+premium operation this task enables.

**Nginx-crash-is-benign escape hatch.** If either `isAccessible` returns HTTP 404 / 502 / `host not found in upstream php-fpm` AND `docker ps` shows the corresponding `wce_*_php_cli` container running, the nginx failure is environmental — the PHP runtime is fine for `test`/`build` but the browser phase will degrade. Capture the nginx output verbatim, set the browser phase status to `iterate` if the failure persists into the lifecycle smoke, and proceed.

### Mechanical Checks

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

### Baseline-Failure Triage (stash-test pattern, diagnostic only)

If any mechanical check fails AND the failing test/lint targets name files outside the generator's diff, apply the stash-test pattern: `git stash` → re-run → compare → `git stash pop`. If the same failures occur on the stashed-clean state, set `baseline: true` in the evaluator-result error entry as descriptive metadata.

The known baseline carry-forward is `@testing-library/dom` peer-dep failures in `src/**/*.test.tsx`. If those persist, classify as `baseline: true` AND environmental — proceed to iterate. **Per `test-failures-never-out-of-scope`, `baseline: true` is diagnostic only — it does NOT shift the verdict.** A failed mechanical check is `iterate` (or `fail` on iter-3) regardless. Document the recommendation that the orchestrator install the missing peer dep before the next attempt.

A particular concern for THIS task: `tests/e2e/shared/*.ts` files share their `.ts` extension with Vitest specs. If the Vitest exclude does NOT cover `tests/e2e/**`, the Vitest run would attempt to import the new files and fail because they import from `@playwright/test` (which has no Vitest test-context). Verify the Vitest exclude list at `.context/praxis/specs/automated-e2e-tests/spec.md` (Phase 1 requirements) and `vite.config.ts` / `vitest.config.ts` exclude `tests/e2e/**`. If the new TS files appear in Vitest's run, that is a Critical finding — the exclude was missed.

---

## Phase 2: Structural Verification

Run these literal greps against the generator's deliverable. Each is a hard requirement.

### S1: globalSetup / globalTeardown keys present at top level

```
cd /data/projects/wp-component-editor/ && rg -nF 'globalSetup' playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -nF 'globalTeardown' playwright.config.ts
```

Both must hit. The keys must reference paths under `tests/e2e/shared/` — verify by inspection that the values point to `./tests/e2e/shared/global-setup.ts` and `./tests/e2e/shared/global-teardown.ts` (or the `require.resolve(...)` equivalent). Mis-paths (e.g., pointing at `tests/e2e/global-setup.ts` without the `shared/` segment) are a Critical finding.

The keys must appear OUTSIDE the `projects:` array — they are top-level config options, not per-project. If the generator placed them inside a project entry, that is a Critical finding (Playwright would silently ignore them; the lifecycle would not fire).

### S2: Mu-plugin source path

```
cd /data/projects/wp-component-editor/ && rg -nF 'tests/e2e/mu-plugin/wce-e2e-fixtures.php' tests/e2e/shared/
```

The exact path must appear in `global-setup.ts` (as the `copyFileSync` source argument). Drift in the filename (e.g., `wce_e2e_fixtures.php` with underscores) is a Critical finding — e2e-3-1 ships the file at the hyphenated path.

### S3: Mount target path

```
cd /data/projects/wp-component-editor/ && rg -nF 'site/web/app/mu-plugins/wce-e2e-fixtures.php' tests/e2e/shared/
```

The exact path must appear in BOTH `global-setup.ts` (as `copyFileSync` target) AND `global-teardown.ts` (as `unlinkSync` argument). Mismatched paths (setup mounts to one place, teardown unlinks another) would leave residue — a Critical finding.

### S4: Env var setting and clearing

```
cd /data/projects/wp-component-editor/ && rg -nF "WCE_E2E_FIXTURES" tests/e2e/shared/
```

`global-setup.ts` must set `process.env.WCE_E2E_FIXTURES = '1'`. `global-teardown.ts` must `delete process.env.WCE_E2E_FIXTURES` (or set it to `undefined`). If either is missing, that is a Critical finding (the mu-plugin's `getenv()` check would either never see the var or never see its absence).

### S5: Docker preflight in setup

```
cd /data/projects/wp-component-editor/ && rg -nF "make up-all\\|make isAccessible\\|up-all" tests/e2e/shared/global-setup.ts
```

`global-setup.ts` must invoke a Docker preflight before mounting. The acceptable shapes are: spawning `make up-all`, OR spawning `make isAccessible SITE=free` AND `make isAccessible SITE=premium`, OR using `node:net` to TCP-poll both sites. A setup that mounts without a preflight is a High finding (race-prone against Docker container start).

### S6: Cleanup-on-error robustness in teardown

Read `tests/e2e/shared/global-teardown.ts` and confirm:
- `unlinkSync` is wrapped in try/catch that swallows ENOENT (file not found is acceptable; teardown should not throw if setup never mounted).
- The env var deletion runs even if the unlink errors (use `try { unlink } finally { delete env }` shape, or equivalent).

A teardown that throws on missing file or that skips env cleanup if the unlink errors is a High finding.

### S7: Path-parity with e2e-3-1's resolution scheme

If `tests/e2e/mu-plugin/wce-e2e-fixtures.php` exists at evaluator-run time, read it and confirm:
- The mu-plugin's fixtures-path resolution is compatible with `global-setup.ts`'s env-var contribution.

The acceptable combinations are:
| Mu-plugin path resolution | Setup contribution | Verdict |
|---|---|---|
| `dirname(__FILE__) . '/../fixtures'` (resolves at SOURCE only) | Setup uses symlink instead of copy | Compatible |
| `dirname(__FILE__) . '/../fixtures'` (resolves at SOURCE only) | Setup copies file; setup ALSO sets `WCE_E2E_FIXTURES_PATH` AND mu-plugin reads it as override | Compatible (env-var override is the bridge) |
| `getenv('WCE_E2E_FIXTURES_PATH')` (env-var read) | Setup sets `WCE_E2E_FIXTURES_PATH` to absolute path | Compatible (canonical) |
| Hardcoded absolute path | Setup makes no path contribution | Compatible (brittle but technically works) |
| `dirname(__FILE__) . '/../fixtures'` only | Setup makes no path contribution; setup uses copy | **INCOMPATIBLE** — fixtures unreachable at mounted location |

If the combination is INCOMPATIBLE, that is a Critical finding — the entire fixture-isolation flow is broken at runtime even though both files individually pass their structural checks. The remediation is at this task's level (add an env-var contribution) OR at e2e-3-1's level (change the resolution scheme); flag for orchestrator coordination.

If `tests/e2e/mu-plugin/wce-e2e-fixtures.php` does NOT yet exist (sibling not run), document the gap in the evaluator handoff and proceed; the path-parity check defers to the lifecycle smoke (Phase 3) for verification.

### S8: Tests-Never-Commit invariant — no production code touched

```
cd /data/projects/wp-component-editor/ && git status
```

The output must show:
- Modified: `playwright.config.ts`
- Untracked: `tests/e2e/shared/global-setup.ts`, `tests/e2e/shared/global-teardown.ts`
- Untracked: handoff files under `.context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/`

Any modification to `site/`, `Makefile`, `vite.config.ts`, `package.json`, `tsconfig.json`, or any other production / config file is an out-of-scope finding (Critical if it shifts production behaviour, High otherwise). One important sub-check: the `playwright.config.ts` diff must add ONLY the two `globalSetup` / `globalTeardown` keys; any incidental edit (re-formatting, comment changes, key reordering) is a finding.

---

## Phase 3: Browser (Lifecycle Smoke — Load-Bearing)

This phase is the strongest acceptance check for the task. Run a full setup-mount-teardown cycle and verify the post-run state is clean.

### Step 1: Verify pre-condition

```
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
```

The output must NOT contain `wce-e2e-fixtures.php`. If it does, an earlier failed run left residue — manually `rm` it and document the cleanup in the handoff. Re-running the smoke after manual cleanup is acceptable.

### Step 2: Run the lifecycle

```
cd /data/projects/wp-component-editor/ && WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list
```

(The unqualified `setup-free` is sufficient — both setup projects share globalSetup/globalTeardown. Running both would test both sites' auth setup but would not exercise globalSetup/globalTeardown twice.)

Capture the full stdout/stderr. Expected outcomes:
- `make up-all` (or equivalent preflight) runs and succeeds.
- `globalSetup` logs that the mu-plugin was copied.
- `setup-free` test passes (writes `playwright/.auth/free.json`).
- `globalTeardown` logs that the mu-plugin was removed.
- Final reporter line: `1 passed`.

### Step 3: Verify post-condition

```
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
```

- `ls` output must NOT contain `wce-e2e-fixtures.php`.
- `git status site/web/app/mu-plugins/` must show no changes.
- `git diff site/web/app/themes/` must be empty.

If any of these fails, the teardown is incomplete — Critical finding.

### Step 4: Mid-run state check (if achievable)

If the runtime allows mid-test inspection (e.g., setup itself logs the mounted path before exiting), attempt to observe the mu-plugin AT mount time:

```
cd /data/projects/wp-component-editor/ && (sleep 2 && ls site/web/app/mu-plugins/) &
cd /data/projects/wp-component-editor/ && WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free
```

This is best-effort; if the setup runs faster than the `sleep 2`, the observation point may miss. The post-run verification (Step 3) is the load-bearing assertion.

If your environment denies Playwright execution or Docker access, document the gap in the process reflection, set `browser` to `skipped-environmental` with explicit reason, and proceed. Do NOT silently degrade.

---

## Phase 4: Qualitative Review

### Q1: Idempotency

Re-running `globalSetup` while the mu-plugin is already mounted (e.g., from a prior failed run that did not teardown) must overwrite cleanly, not error. `fs.copyFileSync` overwrites by default — confirm by inspection that the generator does not add a `fs.existsSync` short-circuit that skips the copy.

### Q2: Cleanup-on-error robustness

The teardown logic must run even on partial setup failure. Specifically:
- If `make up-all` succeeds but `copyFileSync` fails (permissions error), the runner exits — but the env vars were not set, so there is nothing to clean. Acceptable.
- If `copyFileSync` succeeds but a subsequent step fails, the teardown must still remove the file. This is a Playwright lifecycle guarantee (globalTeardown runs even on test failure), but only if the failure is inside a test, not inside globalSetup. A globalSetup that throws does NOT trigger globalTeardown — Playwright treats setup failures as terminal. The generator's setup MUST clean up its own mounts on any thrown error (use try/catch around the copy with rollback).

If the setup script does NOT roll back its mount on subsequent failure, that is a Medium finding — the lifecycle is mostly safe but a single edge case can leave residue.

### Q3: Path-parity coordination

This is the explicit cross-task coordination check (carried forward from e2e-3-1's Q2). The setup script's env-var contributions and the mu-plugin's path-resolution scheme must compose to a working absolute-path resolution. The acceptable combinations are listed in S7 above. Confirm the combination at this task's mount time produces a valid fixtures-path lookup in the PHP runtime (verifiable via the lifecycle smoke step 2's expected setup-free pass — if the mu-plugin's filter override shipped a wrong path, the setup-free test itself would still pass, BUT a Phase 6/7 scenario would fail at fixture lookup time. This task's evaluator cannot easily verify Phase 6/7 invariants — flag the limitation in the handoff and recommend a follow-up smoke check at e2e-3-review).

### Q4: Vitest exclude completeness

Read `vite.config.ts` (or `vitest.config.ts` if separate). Confirm the test exclude list contains an entry that prevents Vitest from discovering `tests/e2e/**`. Common exclude entries:
- `'tests/e2e/**'`
- `'**/tests/e2e/**'`

If neither is present, the new `.ts` files in `tests/e2e/shared/` would be picked up by Vitest's discovery — they import from `@playwright/test` and would fail with "Cannot find module" (or similar) at test discovery time. This is a Critical finding (Vitest run regression) but should be caught in Phase 1's `npm run test --` invocation.

### Q5: TypeScript module-resolution

Confirm the `globalSetup`/`globalTeardown` keys use a path shape compatible with the project's `tsconfig.json` module resolution. If `tsconfig.json` uses `"moduleResolution": "node"` (or `"bundler"`/"node16"`/"nodenext"`), `require.resolve('./...')` works in CJS contexts and bare path strings work in ESM. A mismatched form would surface at type-check time as a `Cannot find module` or `Module resolution failed` error.

---

## Verdict Rules

| Mechanical | Structural | Browser | Qualitative | Verdict |
|---|---|---|---|---|
| All four TS checks pass | All S1–S8 pass | Lifecycle smoke `passed` | No Critical or High findings | `pass` |
| Any TS check failed (genuine, not baseline) | — | — | — | `iterate` (iter 1–2) or `fail` (iter 3) |
| Any TS check failed (baseline:true) | — | — | — | `iterate` (iter 1–2) or `fail` (iter 3); baseline:true is diagnostic only |
| Any S1–S8 fails | — | — | — | `iterate` (iter 1–2) or `fail` (iter 3) |
| All checks pass | — | Lifecycle smoke `failed` | — | `iterate` (iter 1–2) or `fail` (iter 3) |
| All checks pass | — | Lifecycle smoke `skipped-environmental` (with documented reason) | No Critical/High findings | `pass-with-environmental-gap` (treat as `pass` but flag in handoff for orchestrator visibility) |
| All checks pass | — | — | Any Critical finding | `iterate` (iter 1–2) or `fail` (iter 3) |
| All checks pass | — | — | Only Medium/Low findings | `pass` (record findings as carry-forward feedback) |

## Output Format

Write your handoff to `handoffs/evaluator-result-{N}.md` (matching the iteration number) using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include verbatim error output for any failed check (NEVER paraphrase or summarise). The Browser phase output (lifecycle smoke) is especially important — capture the full stdout/stderr because next iteration's generator may need to read the exact failure mode.

After completing evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- Do NOT modify the generator's source files.
- Do NOT modify any production plugin or theme code.
- Do NOT commit changes. The orchestrator owns all git operations.
- Do NOT skip the Docker preflight, even if you "know" both sites are up.
- Do NOT silently degrade on environmental failures — document the gap and set the relevant check status to `skipped-environmental` with an explicit reason.
- Do NOT pass the task if the lifecycle smoke leaves residue in `site/web/app/mu-plugins/` — that violates the tests-never-commit invariant.
