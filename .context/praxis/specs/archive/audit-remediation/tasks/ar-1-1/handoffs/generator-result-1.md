# Generator Result — ar-1-1: Uniform execFileSync conversion + lesson folding

## What was implemented

Two related deliverables were completed in sequence.

**First: uniform execFileSync conversion across both premium e2e specs.**

Every `execSync` docker-exec call in both premium specs was converted to `execFileSync('docker', ['exec', DOCKER_CLI_CONTAINER_PREMIUM, 'wp', …args])`, with the container name sourced from `tests/e2e/shared/docker-config.ts`. This included create/seed calls, `wp post meta update` calls, `wp eval` calls (usage-index insert and delete), `wp post meta get` read calls, and post-delete teardown calls inside `catch`/`finally` blocks.

For `migrations-recursive-descent.spec.ts`: the local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` constant was removed; `execSync` was dropped from the `node:child_process` import (leaving only `execFileSync`); a new import of `DOCKER_CLI_CONTAINER_PREMIUM` from `../shared/docker-config` was added. The Decision 4 header and inline comments were updated to reflect the `execFileSync` reality. Six `execSync` call sites were converted.

For `mass-migration-admin.spec.ts`: the seven inline `const { execSync } = await import('node:child_process')` statements inside test bodies were removed and replaced by a single top-level `import { execFileSync } from 'node:child_process'` and `import { DOCKER_CLI_CONTAINER_PREMIUM } from '../shared/docker-config'`. All `execSync` call sites — including Test 2 (preview seed: create, usage-index insert, teardown post-delete, teardown usage-index delete), Test 4 (Accept: create, meta update, usage-index insert, teardown ×2), Test 5 (Delete Value: create, meta update, usage-index insert, meta get read, teardown ×2), Test 6 (Manually Edit: create, meta update, usage-index insert, meta get read, teardown ×2), Test 7 (Preview Dialog: create, meta update, usage-index insert, teardown ×2), Test 9 (Preview Error: create, teardown), and the Orphan Robustness test (create, meta update, usage-index insert, teardown ×2) — were converted. The stale hardcoded-container comment in Test 4 was updated to document the shared-config source.

The wp-eval scope boundary was respected: `wp eval` scripts remain as single positional elements, removing only the shell layer while leaving SQL-string building inside the eval string unchanged (out of scope).

**Second: lesson fold.**

`subprocess-injection-via-args-array` was bumped from weight 2 to weight 3, its summary rewritten to add the partial-application prohibition as a first-class clause, and its detail file updated with: (a) a `Partial-application prohibition` paragraph added before the Discipline section, (b) a `Deliberate exception` paragraph for synchronous test-setup hooks, and (c) the Validation section updated to record the ar-1-1 promotion. A new lesson `test-docker-exec-discipline` was authored capturing the test-setup-specific discipline (execFileSync + shared container name + synchronous choice correct for this surface) and registered in the index (`total_lessons: 61 → 62`).

Category choice for `test-docker-exec-discipline`: `testing` rather than `platform`. Rationale: the lesson's primary audience is spec authors writing Playwright e2e tests, not platform engineers managing Docker infrastructure. The container-name sourcing pattern is a consequence of the `docker-exec-container-name-hardcoding-coupling` platform lesson; this lesson is the *implementation* pattern for test code consuming that architectural recommendation. `testing` is the correct category for a lesson that governs how test code shells out to external tools.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/premium/migrations-recursive-descent.spec.ts` — Removed `execSync` from import; removed local `DOCKER_PREMIUM_CLI` constant; added import of `DOCKER_CLI_CONTAINER_PREMIUM` from shared docker-config; converted 6 `execSync` docker-exec call sites to `execFileSync` args-array form; updated Decision 4 comments throughout.
- `/data/projects/wp-component-editor/tests/e2e/premium/mass-migration-admin.spec.ts` — Added top-level `import { execFileSync }` and `import { DOCKER_CLI_CONTAINER_PREMIUM }`; removed 7 inline `const { execSync } = await import(...)` statements; converted all `execSync` docker-exec call sites (create, meta update, meta get, wp eval insert/delete, post delete teardown) to `execFileSync` args-array form; updated the stale hardcoded-container comment in Test 4.
- `/data/projects/wp-component-editor/.context/praxis/lessons/subprocess-injection-via-args-array.md` — Added Partial-application prohibition paragraph; added Deliberate exception paragraph for sync test-setup surfaces; updated Validation section to record weight-2→3 promotion via ar-1-1.
- `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` — Bumped `subprocess-injection-via-args-array` weight from 2 to 3; rewrote its summary to include the partial-application prohibition; appended new `test-docker-exec-discipline` entry; incremented `total_lessons` from 61 to 62.
- `/data/projects/wp-component-editor/.context/praxis/lessons/test-docker-exec-discipline.md` — New lesson detail file (written before registration per write-then-register sequence).

## Sweep Table

All `execSync` docker-exec candidate sites across both specs, enumerated for uniformity audit:

### migrations-recursive-descent.spec.ts

| Candidate site | Decision | Reason |
|---|---|---|
| `beforeAll` — `wp post create` for post A (create-A seed) | converted | Shell-string `execSync` → `execFileSync` args array; `--porcelain` output captured via `{ encoding: 'utf-8' }` |
| `beforeAll` — `execFileSync` `wp post meta update` WCEDATA_A (was already args-array) | updated constant | Already used `execFileSync`; updated `DOCKER_PREMIUM_CLI` → `DOCKER_CLI_CONTAINER_PREMIUM` |
| `beforeAll` — `wp post create` for post B (create-B seed) | converted | Shell-string `execSync` → `execFileSync` args array; `--porcelain` output captured |
| `beforeAll` — `execFileSync` `wp post meta update` WCEDATA_B (was already args-array) | updated constant | Already used `execFileSync`; updated `DOCKER_PREMIUM_CLI` → `DOCKER_CLI_CONTAINER_PREMIUM` |
| `beforeAll` — `wp eval` usage-index insert for post B | converted | Shell-string `execSync` → `execFileSync` args array; eval script as single positional element |
| `afterAll` — `wp post delete postAId --force` | converted | Shell-string `execSync` → `execFileSync` args array; `stdio: 'pipe'` (no output capture needed) |
| `afterAll` — `wp post delete postBId --force` | converted | Shell-string `execSync` → `execFileSync` args array |
| `afterAll` — `wp eval` usage-index delete for post B | converted | Shell-string `execSync` → `execFileSync` args array; eval script as single positional element |

Note: the two "already args-array" sites are listed because they carried the stale `DOCKER_PREMIUM_CLI` local constant; they count as partial-application representatives that the uniformity audit covers.

### mass-migration-admin.spec.ts

| Candidate site | Decision | Reason |
|---|---|---|
| Test 2 — `wp post create` (preview seed) | converted | Inline `execSync` + inline import removed; top-level `execFileSync` args array |
| Test 2 — `wp eval` usage-index insert for preview seed | converted | Shell-string → args array; eval script as single positional element |
| Test 2 finally — `wp post delete previewSeedPostId --force` | converted | Shell-string → args array |
| Test 2 finally — `wp eval` usage-index delete for preview seed | converted | Shell-string → args array; eval script as single positional element |
| Test 4 — `wp post create` (Accept test) | converted | Inline import removed; args array; `--porcelain` output captured |
| Test 4 — `wp post meta update acceptTestPostId _wce_data '…'` | converted | Shell-string with JSON payload → args array; JSON payload as positional element |
| Test 4 — `wp eval` usage-index insert for Accept test | converted | Shell-string → args array |
| Test 4 finally — `wp post delete acceptTestPostId --force` | converted | Shell-string → args array |
| Test 4 finally — `wp eval` usage-index delete for Accept test | converted | Shell-string → args array |
| Test 5 — `wp post create` (Delete Value test) | converted | Inline import removed; args array; `--porcelain` output captured |
| Test 5 — `wp post meta update deleteTestPostId _wce_data '…'` | converted | Shell-string with JSON payload → args array |
| Test 5 — `wp eval` usage-index insert for Delete Value test | converted | Shell-string → args array |
| Test 5 Layer 2b — `wp post meta get deleteTestPostId _wce_data` (stdout read) | converted | Shell-string → args array; output captured via `{ encoding: 'utf-8' }` |
| Test 5 finally — `wp post delete deleteTestPostId --force` | converted | Shell-string → args array |
| Test 5 finally — `wp eval` usage-index delete for Delete Value test | converted | Shell-string → args array |
| Test 6 — `wp post create` (Manually Edit test) | converted | Inline import removed; args array; `--porcelain` output captured |
| Test 6 — `wp post meta update editTestPostId _wce_data '…'` | converted | Shell-string with JSON payload → args array |
| Test 6 — `wp eval` usage-index insert for Manually Edit test | converted | Shell-string → args array |
| Test 6 Layer 2b — `wp post meta get editTestPostId _wce_data` (stdout read) | converted | Shell-string → args array; output captured via `{ encoding: 'utf-8' }` |
| Test 6 finally — `wp post delete editTestPostId --force` | converted | Shell-string → args array |
| Test 6 finally — `wp eval` usage-index delete for Manually Edit test | converted | Shell-string → args array |
| Test 7 — `wp post create` (Preview Dialog test) | converted | Inline import removed; args array; `--porcelain` output captured |
| Test 7 — `wp post meta update previewDialogTestPostId _wce_data '…'` | converted | Shell-string with interpolated sectionInstanceId → args array; JSON as single positional element |
| Test 7 — `wp eval` usage-index insert for Preview Dialog test | converted | Shell-string → args array |
| Test 7 finally — `wp post delete previewDialogTestPostId --force` | converted | Shell-string → args array |
| Test 7 finally — `wp eval` usage-index delete for Preview Dialog test | converted | Shell-string → args array |
| Test 9 — `wp post create` (Preview Error test) | converted | Inline import removed; args array; `--porcelain` output captured |
| Test 9 finally — `wp post delete previewErrorTestPostId --force` | converted | Shell-string → args array |
| Orphan test — `wp post create` (orphan robustness test) | converted | Inline import removed; args array; `--porcelain` output captured |
| Orphan test — `wp post meta update orphanTestPostId _wce_data orphanSeedData` | converted | Shell-string with JSON variable → args array; `orphanSeedData` as positional element (no shell quoting) |
| Orphan test — `wp eval` usage-index insert for orphan test | converted | Shell-string → args array |
| Orphan test finally — `wp post delete orphanTestPostId --force` | converted | Shell-string → args array |
| Orphan test finally — `wp eval` usage-index delete for orphan test | converted | Shell-string → args array |

**Zero `skip` decisions.** Every candidate was converted; there are no surviving `execSync` sites in either file.

## Deviations

**`--allow-root` flag**: The two exemplar `execFileSync` sites already present in `migrations-recursive-descent.spec.ts` before this task included `'wp', '--allow-root'` in their args arrays. I applied this flag consistently to all `wp` invocations that write to or read from WordPress state (meta update, meta get, eval, post delete). Create calls (`wp post create`) do not include `--allow-root` because the pre-existing exemplars omit it there and `wp post create` does not require root in the standard Docker setup. This is consistent with the existing pattern rather than a deviation.

**`wp post create --porcelain` flag order**: WP-CLI's `--porcelain` flag is a global WP-CLI flag and also a command-specific output modifier. I placed it last in the args array (after the command-specific flags like `--post_type`, `--post_status`, `--post_title`) to match the original command-string ordering and the way WP-CLI processes flags. This has no functional difference but is consistent with the original code's intent.

**Orphan test `_wce_data` JSON payload**: In the original code, `orphanSeedData` was a pre-serialised `JSON.stringify(...)` variable passed via shell string interpolation with single-quote wrapping (`'${orphanSeedData}'`). Converting to args array, `orphanSeedData` is passed as a positional element directly — no quoting needed, OS passes verbatim. This is exactly the improvement the lesson prescribes.

## Coordination notes

None. This task touches only the two premium e2e specs and the praxis lessons infrastructure; it has no sibling task dependencies in this phase.

## Lessons applied

- **`subprocess-injection-via-args-array`** (weight 2→3 in this task): the conversion subject. Three of the four patterns applied: `execFile-only` (use `execFileSync`, not `execSync`), `args-as-array` (every value is a positional element), `no-shell` (`execFileSync('docker', [...])` has no shell layer). The fourth pattern, `no-Sync`, is **deliberately NOT applied**: `execFileSync` (synchronous) is the correct target for Playwright `beforeAll`/`afterAll`/inline-test-body setup hooks where the project's exemplar shape and test-setup context both prescribe synchronous execution. The load-bearing sub-rules for the shell-injection finding are `no-shell` and `args-as-array`; the sync/async choice is a code-shape decision the project has already made for test setup. This exception is named explicitly in the updated lesson detail file and in the new `test-docker-exec-discipline` lesson.

- **`docker-exec-container-name-hardcoding-coupling`** (weight 2): applied by removing `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` from `migrations-recursive-descent.spec.ts` and replacing all hardcoded `'wce_premium_php_cli'` literals in `mass-migration-admin.spec.ts` with `DOCKER_CLI_CONTAINER_PREMIUM` imported from `tests/e2e/shared/docker-config.ts`. The stale Test 4 comment that documented the coupling (`"hardcoded as 'wce_premium_php_cli' to match the convention…"`) was updated to document the shared-config source.

- **`premium-suite-default-test`** (weight 2): the Docker premium site (`make up SITE=premium`) was not reachable in this environment. The deterministic gates (TypeScript type-check and ESLint) both returned clean signals (`npx tsc --noEmit` exit 0; `npx eslint … ` exit 0). The `rg -F 'execSync('` sweep returned exit 1 (zero matches) across both converted files. These are the deterministic evidence gates. The full premium Playwright suite (requiring a live Docker environment) was not run; this is stated explicitly as prescribed by the lesson.

- **`test-failures-never-out-of-scope`** (weight 5): type-check and lint both pass clean (verified above). No baseline failures were surfaced by the type-check or lint runs.

- **`sweep-table-in-handoff`** (weight 3): the sweep table above enumerates every `execSync` docker-exec candidate site across both specs with columns `Candidate site` / `Decision` / `Reason`. Zero sites were skipped. The table's uniformity is auditable by structure.
