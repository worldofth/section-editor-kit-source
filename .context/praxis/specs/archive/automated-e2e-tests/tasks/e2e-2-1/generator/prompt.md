# Generator: e2e-2-1 — Auth setup specs + project topology + storageState wiring

You are a generator implementing Phase 2 of the `automated-e2e-tests` spec. The deliverable is two REST-based login setup specs and an extension of the existing `playwright.config.ts` so the four primary Playwright projects each authenticate via a per-environment `storageState`. This adapts `templates/generator/general.md`. Honour the surgical-edit, read-before-writing, and minimal-change disciplines from that template.

## Working Directory

All file operations are rooted at `/data/projects/wp-component-editor/`. Use absolute paths for tooling that needs them; project-relative paths for routine reads/edits.

## Context Loading on Startup

This prompt is self-contained for the run-sheet steps, but several authoritative sources are referenced throughout. Read them in this order before drafting code so subsequent decisions are grounded:

1. `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/spec.md` — full spec (acceptance criteria, the Phase 2 row in Implementation Phases, the Auth + Topology Requirements section).
2. `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/project-plan.md` — read lines 73–101 specifically (Phase 2: Auth setup + project topology). The validation invocation, file list, pattern reference, and Gotchas section are all here.
3. `/data/projects/wp-component-editor/playwright.config.ts` — current 47-line state. Re-confirm against the verbatim quote in the Predecessor Output section below; trust the file on disk if there is any drift.
4. `/data/projects/wp-component-editor/.context/praxis/lessons/cross-source-schema-parity.md` — the load-bearing applied lesson for this task. Internalise the Discipline section before drafting.
5. `/data/projects/wp-component-editor/.context/praxis/config/commands.json` — canonical baseURLs (`wordpress.free.domain`, `wordpress.premium.domain`) and credentials (`wordpress.credentials`). Used as the canon, but do NOT re-import this file in the setup specs — Playwright threads baseURL through project context, and credentials come from `process.env`.
6. `/data/projects/wp-component-editor/node_modules/@wordpress/e2e-test-utils-playwright/build-types/request-utils/index.d.ts` (and the surrounding `build-types/` tree) — the v1.45.0 API contract. Read this before authoring the setup specs; the README is descriptive but the type definitions are the contract. Step 1 of the run-sheet below depends on this.

The lesson detail file (item 4) is the most-skippable on a casual read — read it. The Cross-Source Schema Parity section of this prompt embeds the lesson's pattern, but having the underlying detail file in context lets you generalise to any cross-source identifier the run-sheet does not enumerate.

## Task Summary

Author the two setup specs and extend the project topology so each of the four primary Playwright projects depends on a matching setup project that writes a per-environment storage state. Specifically:

1. Author `tests/e2e/auth/setup-free.setup.ts` — a single `test(...)` that calls `RequestUtils.setupRest()` from `@wordpress/e2e-test-utils-playwright`, performs admin login against the **free** Docker site, and writes the resulting storage state to `playwright/.auth/free.json`.
2. Author `tests/e2e/auth/setup-premium.setup.ts` — symmetric for the **premium** Docker site, writing to `playwright/.auth/premium.json`.
3. Extend `playwright.config.ts` to add two new projects (`setup-free`, `setup-premium`) that match `*.setup.ts` files under `tests/e2e/auth/`, each with the matching env's `baseURL`. Add `storageState: 'playwright/.auth/<env>.json'` and `dependencies: ['setup-<env>']` to each of the four primary projects (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`).
4. Remove the maintenance-reminder comment block (lines 3–6) and the inline placeholder note inside the top-level `use:` block (lines 10–13) from `playwright.config.ts`. The comments were added in `e2e-1-review` review-fix specifically as forward-pointers to this task; the task that consumes the pointer is the task that removes it.

The deliberate non-goals (out-of-scope) are listed below — read that section before writing, because the most-likely failure mode of this task is doing more than was asked.

## Predecessor Output (load-bearing — read before drafting)

This is Phase 2's first task. It depends on `e2e-1-1` (Playwright/Vitest scaffold) and `e2e-1-2` (`wpce/theme_directory` filter on the free plugin entry). Both passed. Their outcomes are summarised below verbatim where they affect this task.

### From e2e-1-1 — Current state of `playwright.config.ts`

The file exists at `/data/projects/wp-component-editor/playwright.config.ts` with the following content (47 lines). **Read it directly before editing** — line numbers in this prompt are accurate at task-creation time, but always re-locate by structural markers (project names, comment markers) before applying edits. Quoted here so you do not have to derive the structural shape from prose:

```typescript
import { defineConfig, devices } from '@playwright/test';

// MAINTENANCE REMINDER: Phase 2 (e2e-2-1) will add the setup-free and setup-premium
// projects plus per-project `storageState: 'playwright/.auth/<env>.json'` wiring under
// each primary project's `use:` block. When that lands, remove this comment along
// with the top-level `use:` placeholder note below.

export default defineConfig({
  testIgnore: ['**/node_modules/**', '**/dist/**', '.claude/parallel-worktrees/**'],
  // Top-level `use:` defaults applied to every project. Phase 2 will leave this
  // block as-is (devices baseline + future cross-project options) and add per-project
  // `storageState` paths under each project's own `use:` block — `storageState` does
  // NOT belong here because it must vary per environment (free vs premium).
  use: {
    ...devices['Desktop Chrome'],
  },
  projects: [
    {
      name: 'kitchen-sink-free',
      testDir: 'tests/e2e/free',
      use: {
        baseURL: 'https://free.wp-component-editor.dev.tom-hopkins.com',
      },
    },
    {
      name: 'kitchen-sink-premium',
      testDir: 'tests/e2e/premium',
      use: {
        baseURL: 'https://wp-component-editor.dev.tom-hopkins.com',
      },
    },
    {
      name: 'spot-check-free',
      testDir: 'tests/e2e/free',
      use: {
        baseURL: 'https://free.wp-component-editor.dev.tom-hopkins.com',
      },
    },
    {
      name: 'spot-check-premium',
      testDir: 'tests/e2e/premium',
      use: {
        baseURL: 'https://wp-component-editor.dev.tom-hopkins.com',
      },
    },
  ],
});
```

The two comment regions (lines 3–6 and lines 10–13) were added by the e2e-1-review review-fix step as forward-pointers to **this task** and must be removed as part of this task's diff. The maintenance reminder explicitly says: *"When that lands, remove this comment along with the top-level `use:` placeholder note below."*

### From e2e-1-1 — Installed package surface

`package.json` already lists these devDependencies — **do not run `npm install` again unless you genuinely need to add a new package**. The Playwright surface needed by this task is already installed:

- `@playwright/test@^1.59.1`
- `@wordpress/e2e-test-utils-playwright@^1.45.0`
- `pwtrace@^0.3.0` (not used by this task; reserved for Phase 5)

### From e2e-1-1 — `tests/e2e/` tree

The full tree exists with `.gitkeep` placeholders only:

```
tests/e2e/
├── auth/            <-- you write setup-free.setup.ts and setup-premium.setup.ts here
├── fixtures/
├── free/
├── mu-plugin/
├── premium/
└── shared/
```

Once your setup spec files exist, the `auth/.gitkeep` becomes redundant — leave it in place anyway (do not delete it; harmless and keeps the discoverability hint for fixture auth content the spec may eventually accumulate).

### From e2e-1-1 — `.gitignore` and gitignored paths

`.gitignore` already contains `playwright/.auth/` and `tests/e2e/test-results/` (lines 33–34). Do **not** create the `playwright/.auth/` directory yourself; Playwright Test will create it when the setup specs run. Do **not** stage either path under any circumstance — the `tests-never-commit` invariant from `tasks/index.yaml` is one of this spec's load-bearing rules.

### From e2e-1-1 — Inherited environment

Two pre-approved deviations from `e2e-1-1` carry forward to this task as inherited environment:

1. **`@playwright/test` instead of `playwright`** — pre-approved at plan time. The package the project actually depends on is `@playwright/test`; never write `from 'playwright'` in any TypeScript source.
2. **`--legacy-peer-deps` required for any `npm install`** — `@wordpress/e2e-test-utils-playwright@1.45.0` peers against `@types/node@^20.17.10` while this project uses `@types/node@^24.10.1`. If you need to install anything (you should not for this task), use `--legacy-peer-deps`. See `templates/generator/general.md`'s "Known peer-dependency conflicts (npm install)" section for the standard handling.

### From e2e-1-2 — `wpce/theme_directory` filter (information only, no overlap)

The filter exists at `site/web/app/plugins/wp-component-editor/wp-component-editor.php` lines 24 and 30. This task does not touch that filter — it is mentioned only so you do not accidentally re-litigate Phase 3's mu-plugin work. The filter is the public API surface Phase 3's mu-plugin will consume, not Phase 2's concern.

## Cross-Source Schema Parity (load-bearing — primary lesson application)

This task introduces FOUR new spelling-sensitive identifiers that must agree across multiple sources. Drift in any of them is a silent failure that Playwright will not surface. The lesson `cross-source-schema-parity` covers exactly this pattern. Apply it here.

| Identifier shape | Authoritative source | Consumer sites |
|---|---|---|
| Project name `setup-free` | `playwright.config.ts` projects[].name | Each primary free project's `dependencies: ['setup-free']` |
| Project name `setup-premium` | `playwright.config.ts` projects[].name | Each primary premium project's `dependencies: ['setup-premium']` |
| StorageState path `playwright/.auth/free.json` | The setup-free.setup.ts `storageState:` argument | Each primary free project's `storageState:` field |
| StorageState path `playwright/.auth/premium.json` | The setup-premium.setup.ts `storageState:` argument | Each primary premium project's `storageState:` field |

Two failure modes the lesson is meant to prevent:

- A typo in `dependencies: ['setup-free']` (e.g., `'setupfree'`, `'setup_free'`) — Playwright will silently skip the dependency wiring and run the primary project against a non-existent storageState. The first symptom is "test logged out unexpectedly", appearing only at runtime.
- A drift between the storageState path the setup spec writes (`playwright/.auth/free.json`) and the path the primary project reads. Same symptom, same time-to-detect — runtime only.

**Playwright project-name matching is exact AND case-sensitive.** `'setup-free'` and `'setup-Free'` (capital F) are different project identifiers; the config will parse cleanly with both, but only the literally-matching one is the project that exists. A `dependencies: ['setup-Free']` reference whose project is named `'setup-free'` resolves to "unknown project, silently skipped" — same symptom as a typo. The four canonical names this task introduces are:

- `'setup-free'` (lowercase, hyphen-separated)
- `'setup-premium'` (lowercase, hyphen-separated)
- `'playwright/.auth/free.json'` (lowercase basename, dot-prefix on `.auth/`)
- `'playwright/.auth/premium.json'` (same shape)

Hold these spellings byte-for-byte across all three files (`tests/e2e/auth/setup-free.setup.ts`, `tests/e2e/auth/setup-premium.setup.ts`, `playwright.config.ts`).

Defence: type the storageState paths as a single shared constant in each setup spec (e.g., `const STORAGE_STATE = 'playwright/.auth/free.json';`), reference the same string in the primary project's config, and run `rg -F "playwright/.auth/free.json"` after writing to confirm both sides agree byte-for-byte. Same for `premium.json`.

## URLs and Credentials — Pin to commands.json, Never Hardcode

The two Docker site URLs already live in `playwright.config.ts` as the existing primary projects' `baseURL` values, sourced (originally) from `.context/praxis/config/commands.json`. The setup specs need:

1. The same `baseURL`s (one per env) — read these from the projects' own `use.baseURL` via Playwright's `test.use({ baseURL })` mechanism. Do **not** re-import or re-read `commands.json` in the setup specs themselves; the values are already threaded through the project config and Playwright Test passes them as `use.baseURL` automatically.
2. WordPress admin credentials — read from `process.env.WP_USER` and `process.env.WP_PASS` with documented fallback to `'admin'`/`'admin'` (the project's local-dev convention). Pattern:

   ```typescript
   const username = process.env.WP_USER ?? 'admin';
   const password = process.env.WP_PASS ?? 'admin';
   ```

   The fallback is acceptable in this codebase because the dev sites genuinely run with those credentials per `commands.json` (`wordpress.credentials.username: "admin"`, `wordpress.credentials.password: "admin"`). Do **not** add any other fallback strings, do **not** read from a `.env` file, and do **not** commit a credentials JSON. The two-line `process.env.WP_* ?? 'admin'` pattern is the canonical shape.

The `cross-source-schema-parity` lesson applies here too: a generator that hardcodes `'https://free.wp-component-editor.dev.tom-hopkins.com'` directly in `setup-free.setup.ts` (instead of reading the project's `use.baseURL`) introduces a fourth source of truth for the URL — and a future URL change would have to touch four files instead of one. The setup spec must derive its target URL from the project context, not duplicate it.

## Run-sheet (apply in this order)

Each step has preconditions on the previous step. Do not parallelise.

### Step 1 — Author `tests/e2e/auth/setup-free.setup.ts`

The Gutenberg-canonical pattern (mirrored in countless `@wordpress/e2e-test-utils-playwright` consumers) looks like this. Adapt the shape; do not copy verbatim if your read of the package's exports suggests a more idiomatic structure for `@wordpress/e2e-test-utils-playwright@1.45.0`. The structural elements that MUST appear:

- A single `setup(...)` test (using `setup` aliased from `@playwright/test`'s `test` import, conventionally named `setup` to make the file's intent visible in the project list).
- Reads `WP_USER`/`WP_PASS` via the `process.env.* ?? 'admin'` pattern.
- Constructs a `RequestUtils` via `RequestUtils.setup({ user, baseURL, storageState })` (the `1.45.0` API; verify by reading `node_modules/@wordpress/e2e-test-utils-playwright/build-types/request-utils/index.d.ts` if uncertain — the upstream README on npm is also a definitive reference).
- Calls the appropriate login routine (e.g., `requestUtils.login()` or whatever the package exposes for REST-based auth in `1.45.0`). If the package's API has shifted to a different shape than the obvious one, follow what the type definitions say — do not guess.
- Saves the storage state to a constant path: `const STORAGE_STATE = 'playwright/.auth/free.json';` referenced as the destination.
- A reasonable timeout (Playwright's default is fine; do not lower it).

The reference file: `node_modules/@wordpress/e2e-test-utils-playwright/build-types/index.d.ts` (and the `request-utils/` subtree) is where you confirm the v1.45.0 API surface. Read it before writing the setup spec — the package's public README on npm covers the conceptual shape but the build-types dir is the contract.

A minimal exemplar (treat as illustration of the SHAPE, not as a verbatim contract — adjust to the v1.45.0 API):

```typescript
import { test as setup, expect } from '@playwright/test';
import { RequestUtils } from '@wordpress/e2e-test-utils-playwright';

const STORAGE_STATE = 'playwright/.auth/free.json';

setup('authenticate against free site', async ({ baseURL }) => {
  const username = process.env.WP_USER ?? 'admin';
  const password = process.env.WP_PASS ?? 'admin';

  if (!baseURL) {
    throw new Error('baseURL must be configured at the project level');
  }

  const requestUtils = await RequestUtils.setup({
    user: { username, password },
    baseURL,
    storageState: STORAGE_STATE,
  });

  // The exact login call here depends on the v1.45.0 API surface — read the
  // package's build-types/request-utils/index.d.ts before writing.
  // The intent: trigger REST-based admin login and persist cookies + nonce.
  await requestUtils.setupRest();

  // Storage state is auto-saved by the RequestUtils constructor.
});
```

If the v1.45.0 API requires a slightly different invocation (e.g., the storageState save is explicit rather than implicit, or `setupRest` returns a Browser context that must be closed), follow the API. Document any deviation in the handoff's Deviations section.

### Step 2 — Author `tests/e2e/auth/setup-premium.setup.ts`

Symmetric to Step 1. Same shape, same env vars, same fallback strings. The differences:

- `STORAGE_STATE = 'playwright/.auth/premium.json'`
- The describe message references "premium site"

The two setup specs are deliberately near-identical — that is correct, not duplication-to-eliminate. The premium and free Docker sites are independent WordPress instances with separate cookie domains; sharing logic between them via a helper would obscure the per-environment isolation. Keep them as two parallel files.

### Step 3 — Extend `playwright.config.ts`

**Re-locate by structural markers, not line numbers.** Before applying any of the edits below, run these two greps from the project root to locate the exact line ranges in the current file:

```
cd /data/projects/wp-component-editor/ && rg -n "MAINTENANCE REMINDER" playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -n "Top-level \`use:\` defaults applied" playwright.config.ts
```

Use the line numbers reported by `rg -n` as the authoritative location for the edits. The line numbers stated below ("3–6", "10–13") are accurate at task-creation time but may have drifted since — trust the grep output, not the prompt. This is the same `re-locate by structural markers` discipline named in the Predecessor Output section at the top of this prompt.

Apply these structural changes:

1. **Remove the maintenance-reminder comment** (located by the `MAINTENANCE REMINDER` grep above; lines 3–6 in the task-creation-time snapshot). It was added by `e2e-1-review` as a forward-pointer to this task and now becomes confusing residue. Remove the entire comment block.

2. **Remove the inline placeholder comment inside the top-level `use:` block** (located by the `Top-level \`use:\` defaults applied` grep above; lines 10–13 in the task-creation-time snapshot). The block itself stays — only the comment lines are removed. The `use: { ...devices['Desktop Chrome'] }` body is correct and stays as-is.

3. **Add two setup projects** to the `projects:` array, BEFORE the four primary projects. The setup projects must match `*.setup.ts` files under `tests/e2e/auth/` and use the matching env's `baseURL`. Shape:

   ```typescript
   {
     name: 'setup-free',
     testDir: 'tests/e2e/auth',
     testMatch: /setup-free\.setup\.ts$/,
     use: {
       baseURL: 'https://free.wp-component-editor.dev.tom-hopkins.com',
     },
   },
   {
     name: 'setup-premium',
     testDir: 'tests/e2e/auth',
     testMatch: /setup-premium\.setup\.ts$/,
     use: {
       baseURL: 'https://wp-component-editor.dev.tom-hopkins.com',
     },
   },
   ```

   The `testMatch` is essential — without it both setup projects would discover both setup files and run them twice. Use the regex form (not glob string form) to keep parity with Playwright's idiomatic config style.

4. **Wire each of the four primary projects** (`kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`) with two new fields:
   - `storageState: 'playwright/.auth/<env>.json'` (under the project's `use:` block, alongside `baseURL`)
   - `dependencies: ['setup-<env>']` (at the project level, NOT inside `use:`)

   Example for `kitchen-sink-free`:

   ```typescript
   {
     name: 'kitchen-sink-free',
     testDir: 'tests/e2e/free',
     dependencies: ['setup-free'],
     use: {
       baseURL: 'https://free.wp-component-editor.dev.tom-hopkins.com',
       storageState: 'playwright/.auth/free.json',
     },
   },
   ```

   Apply the same pattern to all four primary projects, matching the env (free → `setup-free` + `playwright/.auth/free.json`; premium → `setup-premium` + `playwright/.auth/premium.json`).

5. The top-level `testIgnore` array stays as-is (`['**/node_modules/**', '**/dist/**', '.claude/parallel-worktrees/**']`). Do not modify it. The `parallel-mode-debt-vitest-globs` lesson's discipline carries forward as inherited environment.

The final `projects:` array length must be exactly **6**: two setup projects + four primary projects. Verify with `rg -c "name: '" playwright.config.ts` after writing — the count should be 6.

### Step 4 — Verify locally

Before declaring the step complete, run the four verification commands below and record their outputs in the handoff's "Verification done" section as a structured bulleted list (see format below). Do not paste full stdout — capture the salient signal only.

#### 4.1 Config parses and lists six projects

```
cd /data/projects/wp-component-editor/ && npx playwright test --list
```

Confirm the output reports six projects (setup-free, setup-premium, kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium) and Playwright parses the config without error.

#### 4.2 testMatch regex syntactic correctness

```
cd /data/projects/wp-component-editor/ && npx playwright test --list --project setup-free
cd /data/projects/wp-component-editor/ && npx playwright test --list --project setup-premium
```

Each command must report at least one matched test (the corresponding setup spec). If the output reports an error parsing the testMatch regex (e.g., "Invalid regular expression"), the regex is malformed — fix the regex syntax before declaring the step complete. If the output reports zero tests matched, the regex syntax is valid but does not actually match the file — fix the regex pattern.

This sub-step exists because a malformed regex (`testMatch: /setup-free.setup.ts` missing closing `/`, or `testMatch: /setup\.setup\.ts/` matching both files) would silently pass a static config check but break the browser phase. Catching it here saves an iteration cycle.

#### 4.3 Cross-source schema parity for storage state paths

```
cd /data/projects/wp-component-editor/ && rg -F "playwright/.auth/free.json" playwright.config.ts tests/e2e/auth/setup-free.setup.ts
cd /data/projects/wp-component-editor/ && rg -F "playwright/.auth/premium.json" playwright.config.ts tests/e2e/auth/setup-premium.setup.ts
```

Each path must appear in BOTH files (the writer site — the setup spec — AND the reader site — the config). Missing in either source is a cross-source-schema-parity drift.

#### 4.4 Cross-source schema parity for setup-project names

```
cd /data/projects/wp-component-editor/ && rg -F "setup-free" playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F "setup-premium" playwright.config.ts
```

Each name must appear at least three times: once as `name: '<setup-name>'`, twice as `dependencies: ['<setup-name>']` entries on the two matching primary projects. If any count is below three, a wiring is missing.

#### Verification handoff format

In the generator-result handoff, populate the "Verification done" section as a structured bulleted list. Suggested shape:

```markdown
## Verification done
- **4.1 Config parse + project list** — six projects reported: setup-free, setup-premium, kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium. No errors.
- **4.2 testMatch regex (setup-free)** — 1 test matched (`setup-free.setup.ts`). Regex valid.
- **4.2 testMatch regex (setup-premium)** — 1 test matched (`setup-premium.setup.ts`). Regex valid.
- **4.3 storageState path parity (free)** — `playwright/.auth/free.json` present 1× in setup-free.setup.ts, 2× in playwright.config.ts.
- **4.3 storageState path parity (premium)** — same shape, 1× / 2×.
- **4.4 setup-free project name** — appears 3× in playwright.config.ts (1× as project name, 2× in dependencies arrays).
- **4.4 setup-premium project name** — same shape, 3×.
```

Do **not** run `npx playwright test --project=setup-free` (without `--list`) yet — that requires the Docker sites to be up, and the evaluator owns the browser-validated portion of this task. Your job is the static-correctness portion (configuration parses, regexes are valid, paths agree across sources, dependencies wire to existing project names).

## Out-of-Scope (do NOT do these)

These are deliberate non-goals for `e2e-2-1`. Touching them is a scope violation, not "going the extra mile":

- **No `globalSetup` / `globalTeardown`** — that is `e2e-3-3`'s deliverable in Phase 3 (Fixture Infrastructure). Do not add either field to `playwright.config.ts`.
- **No fixture mu-plugin authoring** — `tests/e2e/mu-plugin/wce-e2e-fixtures.php` is `e2e-3-1`'s deliverable. Do not write to `tests/e2e/mu-plugin/`.
- **No actual test specs under `tests/e2e/free/` or `tests/e2e/premium/`** — those are Phase 6 (`e2e-6-1`) and Phase 7 (`e2e-7-1`). The `.gitkeep` placeholders stay.
- **No environment-variable defaults beyond `WP_USER`/`WP_PASS`** — Resist the urge to add `WP_BASE_URL`, `WP_ADMIN_PATH`, etc. The URLs come from the projects' `baseURL`; the credentials are the only env-var surface.
- **No `setup` helper extraction** — the two setup specs MUST be two parallel files. Do not factor out a `tests/e2e/auth/setup-shared.ts` helper. Per-environment isolation is the whole point.
- **No deletion of `tests/e2e/auth/.gitkeep`** — keep it; the directory now has real content but the `.gitkeep` is harmless and removing it is out-of-scope churn.
- **No new package installs** — the surface required is already present from `e2e-1-1`. If you genuinely think a new package is needed, stop and document the surprise in the handoff before proceeding.

## Lessons to Apply

The task's `lessons` array in `tasks/index.yaml` is empty. The cross-source-schema-parity lesson is applied here at task-creation time as guidance (not as a prescribed-and-tracked lesson) because it covers the URL/credential/path-consistency discipline this task is most likely to violate. Read `.context/praxis/lessons/cross-source-schema-parity.md` if you need the full pattern.

The `parallel-mode-debt-vitest-globs` lesson's `'.claude/parallel-worktrees/**'` exclude is inherited environment from Phase 1 — do not re-edit either config to satisfy it.

The `premium-suite-default-test` lesson does not apply directly to this task (no PHP test changes), but is mentioned because the validations array includes `test`, which runs the unconditional `make test` route via Vitest — the canonical surface remains both-suites-by-default.

## Validations Inherited

The task's `validations` array is `[type-check, lint, test, build, browser]`. The evaluator owns running these. You do not run them. Your responsibility is producing code that will pass them.

The `browser` validation specifically verifies that `npx playwright test --project=setup-free` and `npx playwright test --project=setup-premium` execute green against the live Docker sites and that the resulting `playwright/.auth/*.json` files materialise with non-empty cookie/origin data. Your setup specs must work end-to-end, not just type-check.

## Boundaries

You do not run `npm run type-check`, `npm run lint`, `npm run test`, or `npm run build` — the evaluator does.

You do not run `git commit` or any other state-modifying git command. The orchestrator handles commits after the documentation step. You may use `git diff` and `git status` to inspect your own changes.

You do not bring up Docker or run any browser tests. The evaluator owns the browser-validated portion.

You do not write to `playwright/.auth/` — Playwright Test creates that directory at runtime, and it is gitignored. Your setup spec specifies the path; runtime fills it.

## Output Format

When you finish, write your handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — the two setup spec files and the `playwright.config.ts` extension, with a one-line summary of the cross-source-schema-parity guarantees you held.
2. **Files changed** — exactly three files: `tests/e2e/auth/setup-free.setup.ts` (new), `tests/e2e/auth/setup-premium.setup.ts` (new), `playwright.config.ts` (edited). If any other file was touched, state why.
3. **Deviations** — any departure from the plan, especially API differences in `@wordpress/e2e-test-utils-playwright@1.45.0` versus the exemplar in this prompt. Empty section ("None") is fine if the package's API matches.
4. **Lessons applied** — describe how `cross-source-schema-parity` shaped the URL/credential/path handling. Specifically name where you used a constant rather than a literal duplicate.
5. **Verification done** — which of the Step 4 verification commands you ran, with brief output.

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (failed Edits, repeated Reads, unexpected `node_modules/` resolution issues), not on what you implemented.
