# Generator Prompt: e2e-3-3 — globalSetup / globalTeardown lifecycle wiring

You are a generator authoring the Playwright lifecycle hooks that copy-mount the test-only mu-plugin into the WordPress `mu-plugins/` directory at suite start and remove it at suite teardown. Your deliverables are two new TypeScript files plus a small extension to `playwright.config.ts`. You do NOT author the mu-plugin (sibling task e2e-3-1), you do NOT author fixture YAMLs (sibling task e2e-3-2), you do NOT author test specs (Phase 6/7), and you do NOT modify any production plugin or theme code.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Run every shell command from that directory.

## Context Loading on Startup

Read these files in order before writing anything:

1. `.context/praxis/specs/automated-e2e-tests/spec.md` — esp. "Fixture Infrastructure (Phase 3)" requirements and Architecture Overview "Fixture isolation via filter plus mu-plugin plus Blade injection"
2. `.context/praxis/specs/automated-e2e-tests/project-plan.md` lines 102–164 — Phase 3 task descriptions; the e2e-3-3 entry is at lines 143–158
3. `playwright.config.ts` — current 62-line shape post-e2e-2-1 (also quoted verbatim in Predecessor Output below)
4. `Makefile` — esp. lines 5, 75, and 109–115 (the `up`, `isAccessible`, and `up-all` targets)
5. `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` — the discipline this entire phase exists to encode; the prescribed lesson for this task
6. `.context/praxis/lessons/test-failures-never-out-of-scope.md` (read indirectly via e2e-2-1's evaluator-result handoffs) — the discipline that shapes how this task handles the inherited `@testing-library/dom` baseline failure
7. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/handoffs/generator-result-4.md` and `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/handoffs/evaluator-result-4.md` — these are the latest-iteration handoffs from e2e-2-1 (passed on iteration 4 after three iterations investigating REST discovery and the WP_BASE_URL module-level constant). The fourth deviation in e2e-2-1's generator-result-4.md "Deviations" section names the per-site Docker env-overrides issue: a single shared `site/.env` blocked concurrent free+premium operation, requiring per-site overrides. That deviation directly shapes this task's Docker preflight (use `make up-all`, NOT `make up`); read both handoffs in full to understand the propagation chain

Optionally, also glance at `tests/e2e/auth/setup-free.setup.ts` for an example of how Playwright TypeScript files import from `@playwright/test` and structure their default-export shape.

## Predecessor Output

The completed predecessor relevant to this task is `e2e-2-1` (the auth setup specs and four-project topology). The current `playwright.config.ts` is quoted verbatim below — you will extend it by adding two top-level keys (`globalSetup`, `globalTeardown`):

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testIgnore: ['**/node_modules/**', '**/dist/**', '.claude/parallel-worktrees/**'],
  use: {
    ...devices['Desktop Chrome'],
  },
  projects: [
    {
      name: 'setup-free',
      testDir: 'tests/e2e/auth',
      testMatch: /setup-free\.setup\.ts$/,
      use: {
        baseURL: 'https://free.wp-component-editor.dev.tom-hopkins.com/wp/',
      },
    },
    {
      name: 'setup-premium',
      testDir: 'tests/e2e/auth',
      testMatch: /setup-premium\.setup\.ts$/,
      use: {
        baseURL: 'https://wp-component-editor.dev.tom-hopkins.com/wp/',
      },
    },
    // ... four primary projects (kitchen-sink-free, kitchen-sink-premium,
    //     spot-check-free, spot-check-premium) each with dependencies +
    //     storageState wired (62 lines total)
  ],
});
```

> **Read the current state of `playwright.config.ts` before writing — do not assume the shape above holds.** The quote is a snapshot; if a more recent task has shifted lines, re-locate by the structural markers (`testIgnore`, `projects:`, the `defineConfig({...})` call) rather than by line number.

The sibling Phase 3 tasks (e2e-3-1 mu-plugin, e2e-3-2 fixture tree) are being authored in parallel and have NOT yet executed. At task-creation time the canonical paths are spec-defined coordinates, not predecessor-derived:

- The mu-plugin's source path is `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (e2e-3-1's deliverable).
- The fixtures tree lives at `tests/e2e/fixtures/` (e2e-3-2's deliverable).
- The mu-plugin's mount target is `site/web/app/mu-plugins/wce-e2e-fixtures.php` (the WordPress mu-plugins directory both Docker sites mount).

A coordination concern surfaced during e2e-3-1's task creation review (Q2 path-computation): if e2e-3-1's mu-plugin computes the fixtures path as `dirname(__FILE__) . '/../fixtures'`, that resolution holds at the SOURCE location (`tests/e2e/mu-plugin/`) but breaks at the MOUNTED location (`site/web/app/mu-plugins/`) because `../fixtures` from there resolves to `site/web/app/fixtures` (which does not exist). The canonical fixtures path must be reachable from BOTH locations. The acceptable resolutions are listed in e2e-3-1's evaluator prompt under Q2 — the most pragmatic shape for THIS task is:

- Use `fs.copyFileSync` to copy the mu-plugin from source to target (the simple shape the spec prescribes), AND
- Set `process.env.WCE_E2E_FIXTURES_PATH` (or an equivalent absolute path env var) in `globalSetup` to the absolute path of `tests/e2e/fixtures/` so the mu-plugin (when it loads at the mounted location) can read the absolute path from the environment instead of computing it relative to its mounted location.

Confirm at the START of this task by reading `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (if it exists) which path-resolution scheme e2e-3-1 chose. If the file does not yet exist (sibling not run), default to setting `WCE_E2E_FIXTURES_PATH` as an absolute-path env var alongside `WCE_E2E_FIXTURES=1` so any reasonable resolution scheme e2e-3-1 ultimately ships will work. Document this coordination in your handoff so reviewers can verify alignment.

## Per-Site Docker Concurrency (carry-forward from e2e-2-1)

`e2e-2-1`'s generator surfaced a deviation captured in `.context/praxis/specs/automated-e2e-tests/tasks/e2e-2-1/handoffs/generator-result-4.md` (Deviations section, fourth entry titled "Per-site Docker env overrides required to enable concurrent free+premium operation (shared site/.env blocker)"). It is also reflected in the index entry `e2e-2-1.deviations[3]` in `tasks/index.yaml` with `pre_approved: false, budget_counted: false` and the note "Orchestrator-level deviation discovered during evaluator iteration 1. Not in task scope but necessary for browser validation." The relevant carry-forward is:

- `make up` brings up ONE site (the default — historically the premium site).
- `make up-all` brings up BOTH sites sequentially via `make up SITE=free` then `make up SITE=premium`.
- `make isAccessible SITE=free` and `make isAccessible SITE=premium` are the per-site polling targets; the unqualified `make isAccessible` only checks one site.

Your `globalSetup` must call `make up-all` (or otherwise verify both sites are up) before mounting the mu-plugin, because Phase 3's setup-free + setup-premium projects run concurrently against both Docker sites. A single-site preflight would race against the second site's container start.

## Cross-Source Schema Parity

These identifiers must agree byte-for-byte across multiple sources. Verify each before writing:

| Identifier | Canonical source | Consumer in this task |
|---|---|---|
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (mu-plugin source path) | `.context/praxis/specs/automated-e2e-tests/spec.md` Fixture Infrastructure | `fs.copyFileSync` source argument in `globalSetup` |
| `site/web/app/mu-plugins/wce-e2e-fixtures.php` (mount target) | `.context/praxis/specs/automated-e2e-tests/spec.md` Architecture | `fs.copyFileSync` target argument in `globalSetup`; `fs.unlinkSync` argument in `globalTeardown` |
| `WCE_E2E_FIXTURES` (env var the mu-plugin checks) | `.context/praxis/specs/automated-e2e-tests/spec.md` Fixture Infrastructure | `process.env.WCE_E2E_FIXTURES = '1'` in `globalSetup`; `delete process.env.WCE_E2E_FIXTURES` in `globalTeardown` |
| `tests/e2e/fixtures` (canonical fixtures absolute-path resolution) | `.context/praxis/specs/automated-e2e-tests/project-plan.md` Phase 3 e2e-3-2 entry | `process.env.WCE_E2E_FIXTURES_PATH = path.resolve(__dirname, '../fixtures')` in `globalSetup` (shape may vary depending on e2e-3-1's resolution choice) |

Run `rg -F 'wce-e2e-fixtures.php' .context/praxis/specs/automated-e2e-tests/spec.md .context/praxis/specs/automated-e2e-tests/project-plan.md` before writing — every hit must use the exact filename (NOT `wce_e2e_fixtures.php`, NOT `wce-fixtures.php`).

## Task Summary

Author three changes:

### File 1: `tests/e2e/shared/global-setup.ts`

A TypeScript module that default-exports an async function accepting Playwright's `FullConfig` argument. Responsibilities:

1. **Verify both Docker sites are up.** Either spawn `make up-all` and wait for it, or run `make isAccessible SITE=free` and `make isAccessible SITE=premium` and treat non-zero exit as a hard failure. If you spawn child processes, use `node:child_process`'s `execSync` (synchronous; simpler) or `spawn` with await; capture stdout/stderr and surface failures with a clear error message.
2. **Copy-mount the mu-plugin.** Use `fs.copyFileSync` to copy `tests/e2e/mu-plugin/wce-e2e-fixtures.php` into `site/web/app/mu-plugins/wce-e2e-fixtures.php`. If the source file does not exist (sibling e2e-3-1 has not yet executed), surface the failure with a clear "expected source path missing" error message — the test suite cannot run without the mu-plugin.
3. **Idempotency.** If the mount target already exists from a previous (uncleaned) run, `copyFileSync` overwrites it — that is acceptable. Do NOT skip the copy on the assumption that "it must already be correct"; the source file may have been edited since the last mount.
4. **Set environment variables.**
   - `process.env.WCE_E2E_FIXTURES = '1'` so the mu-plugin's `getenv('WCE_E2E_FIXTURES')` check passes.
   - `process.env.WCE_E2E_FIXTURES_PATH = path.resolve(__dirname, '../fixtures')` (or equivalent absolute path) so the mu-plugin can read the canonical fixtures path from the environment if it does not compute the path itself.

   **Important caveat:** `process.env` mutations in `globalSetup` set the env var in the Playwright RUNNER's process. They do NOT propagate into the Docker container's PHP process unless the Docker stack is configured to forward the variable. If the project's Docker setup (visible in the project plan's Phase 3 gotcha note: "The PHP environment-variable propagation happens via the Docker container's already-shared environment block — verify in the setup script that both Docker sites are up before mounting") relies on the Docker container's environment block having WCE_E2E_FIXTURES pre-set, then setting it on the runner process is insufficient. Confirm at task-creation time by reading the docker-compose / .env files referenced in the spec; if the env var must be set on the container side, the runner-side mutation is supplementary and the container-side setup is a separate (manual or scripted) step. Document the propagation path in your handoff explicitly so the evaluator can verify it.

5. **Return cleanly.** A successful `globalSetup` returns `void` (or a Promise that resolves to `void`). Throwing an error aborts the suite — Playwright will not run any tests if `globalSetup` throws.

### File 2: `tests/e2e/shared/global-teardown.ts`

A TypeScript module that default-exports an async function. Responsibilities:

1. **Remove the mu-plugin.** Use `fs.unlinkSync` against `site/web/app/mu-plugins/wce-e2e-fixtures.php`. Wrap in try/catch — if the file does not exist (e.g., setup never mounted it because of an earlier crash), the teardown should NOT throw. Log the absence (e.g., `console.warn('mu-plugin not found at teardown — assuming earlier cleanup or failed setup')`) and continue.
2. **Clear environment variables.**
   - `delete process.env.WCE_E2E_FIXTURES`
   - `delete process.env.WCE_E2E_FIXTURES_PATH`
3. **Cleanup-on-error robustness.** Even if step 1 throws (filesystem permission error, etc.), step 2 must still run. Use `try { unlink } finally { delete env }`.

### File 3: Edit `playwright.config.ts`

Add two top-level keys to the `defineConfig({...})` call:

```typescript
globalSetup: require.resolve('./tests/e2e/shared/global-setup.ts'),
globalTeardown: require.resolve('./tests/e2e/shared/global-teardown.ts'),
```

OR (Playwright also accepts ES-module-style paths):

```typescript
globalSetup: './tests/e2e/shared/global-setup.ts',
globalTeardown: './tests/e2e/shared/global-teardown.ts',
```

Use whichever shape the project's existing TypeScript module-resolution scheme dictates (read `tsconfig.json` if uncertain). Do NOT introduce a new module-resolution mode just for these two files.

Place the keys ABOVE the `projects:` array, after `use:`. Do not modify any other key.

## Tests-Never-Commit Invariant

The `tests-never-commit` invariant is load-bearing: no test artefact may land in the commit diff (storageState files, test-results, fixture mutations, mu-plugin mounts). Your globalSetup mounts the mu-plugin into a tracked location (`site/web/app/mu-plugins/`) — without globalTeardown removing it, every test run would dirty the working tree.

After implementing both scripts, manually run a full lifecycle to verify:

1. `cd /data/projects/wp-component-editor/ && WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list` (or whatever shape exercises both setup + teardown end-to-end)
2. After completion: `cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/` — output MUST show no changes (the file should be removed by teardown).
3. `cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/` — output MUST be empty (the shipping theme is never modified).
4. `cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/` — output must NOT contain `wce-e2e-fixtures.php`.

If step 2, 3, or 4 reveals leftover state, the teardown is incomplete and must be fixed before the task can pass.

## Run-Sheet

1. `mkdir -p tests/e2e/shared`
2. Read `playwright.config.ts` (current shape), `tsconfig.json` (module resolution), `Makefile` lines 5, 75, 109–115 (Docker targets), and `tests/e2e/auth/setup-free.setup.ts` (for the existing TypeScript shape conventions).
3. Read `tests/e2e/mu-plugin/wce-e2e-fixtures.php` if it exists; if not, document in the handoff that the file is sibling-task-dependent.
4. Author `tests/e2e/shared/global-setup.ts`.
5. Author `tests/e2e/shared/global-teardown.ts`.
6. Edit `playwright.config.ts` to add `globalSetup` and `globalTeardown` keys above `projects:`.
7. Run `npm run type-check` — must pass clean.
8. Run `npm run lint` — must pass clean (or fail only with `@testing-library/dom` peer-dep baseline; classify with `baseline: true` if so).
9. Run `npm run test --` — Vitest discovery must continue to ignore the new `tests/e2e/shared/` files (Playwright `.ts` files share extension with Vitest specs, so a misconfigured `vitest.config.ts` could pull them in). Confirm by reading the vitest exclude list and confirming `tests/e2e/**` is excluded.
10. Run `npm run build` — must pass clean.
11. Run a full lifecycle smoke: `WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free` and verify the four post-run conditions in the Tests-Never-Commit Invariant section. (Skip if your environment denies Docker/Playwright execution; document the gap in the handoff.)

## What You Do NOT Do

- Do NOT author the mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`) — that is e2e-3-1's deliverable.
- Do NOT author fixture YAMLs (`tests/e2e/fixtures/...`) — that is e2e-3-2's deliverable.
- Do NOT author test specs under `tests/e2e/free/`, `tests/e2e/premium/`, or `tests/e2e/spec-check-*/` — those are Phase 6 / Phase 7 deliverables.
- Do NOT modify any production plugin or theme code.
- Do NOT modify the Makefile, the docker-compose files, the site/.env file, or any environment configuration outside the Playwright runner.
- Do NOT add `WP_TESTS_LOAD_*` opt-in env-var workarounds. The `premium-suite-default-test` lesson forbids it.
- Do NOT introduce a `globalSetup`/`globalTeardown` per-project (these are top-level keys, applied across all projects, not per-project).

## Lessons to Apply

The prescribed lesson is `fixture-isolation-for-round-trip-tests`. Its application here is structural: the entire setup-mount-teardown lifecycle exists to satisfy the lesson's invariant (committed shipped fixtures must never be used as round-trip save test beds, AND no test artefact may land in the commit diff). A teardown that fails to remove the mu-plugin violates the invariant; a setup that mounts before fixtures are ready violates ordered dependency. The Tests-Never-Commit Invariant section makes this verification explicit.

## Output Format

Write your handoff to `handoffs/generator-result-{N}.md` (where `{N}` is the iteration number, starting at 1) using the format defined in `.context/praxis/templates/handoff/generator-result.md`. The handoff must include:

- **Changes**: list each new file and the playwright.config.ts edit with one-line summaries.
- **Files**: full list of files created or modified.
- **Validations**: outputs of all run-sheet steps. For the lifecycle smoke (step 11), include `git status` output post-teardown verbatim.
- **Deviations**: any deviation from this prompt's directives, especially around the path-resolution coordination with e2e-3-1.
- **Lessons applied**: cite `fixture-isolation-for-round-trip-tests` (the prescribed lesson). If you applied any other lesson during authoring (e.g., `cross-source-schema-parity` for the path identifiers), add it.
- **Acceptance Reasoning**: walk acceptance criterion A4 (mu-plugin loads inert without env var) and the implicit "no test artefact in commit diff" invariant; explain how setup + teardown together ensure both.
- **Coordination notes**: name the path-resolution scheme that e2e-3-1's mu-plugin uses (if the file exists at task-runtime) and confirm your env-var setup is compatible. If the file does not yet exist, document your assumed shape and the env-var compatibility surface.

After completing implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Git Discipline

Do NOT run `git commit` or `git add`. The orchestrator owns all git operations. Your output is the new files, the playwright.config.ts edit, and the handoff documents.
