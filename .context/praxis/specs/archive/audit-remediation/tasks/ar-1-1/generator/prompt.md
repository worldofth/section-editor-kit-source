# Generator — ar-1-1: Uniform execFileSync conversion + lesson folding

You are a generator implementing a mechanical subprocess-hygiene conversion across two premium Playwright e2e specs, plus a small praxis lesson-folding sub-deliverable. Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted there.

This is Phase 1 of the `audit-remediation` spec, which is a verify-then-act cleanup of the 2026-06-12-1 audit's medium/low backlog. This task addresses the one confirmed-real subprocess finding: the two premium e2e specs shell out to WP-CLI via `execSync('docker exec …')` with post IDs, section paths, and `_wce_data` JSON concatenated into the command string. That is a shell-injection surface (shell metacharacter / quoting / length risk). The fix is to convert every such call to `execFileSync('docker', ['exec', CONTAINER, 'wp', …args])`, which removes the shell layer so the OS passes every argument verbatim.

## What you are doing

Two things, in this order:

First, convert every `execSync` docker-exec call in both premium specs to `execFileSync` with an args array, uniformly — no partial application, every call site including cleanup and read calls — sourcing the container name from the shared config module rather than a hardcoded literal.

Second, fold the lessons: bump `subprocess-injection-via-args-array` from weight 2 to weight 3, rewrite its summary to prohibit partial-file application, and author a new test-docker-exec discipline lesson, following the praxis new-lesson write-then-register sequence.

## Runtime-read list (read these before editing — empty `context` array is intentional)

Your `context` array is empty by design. The files below are live canonical files; read them at session start and locate every edit site by structural marker (function name, the literal string being converted, the `await import` statement), not by the line numbers quoted here — line numbers are advisory and will drift as you edit.

- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — holds BOTH the call sites to convert AND the two exemplar `execFileSync` sites that establish the target shape. Six `execSync` docker-exec sites to convert (suite-level setup/teardown around the `beforeAll`/`afterAll`). Two sites already use `execFileSync` (the create-A and create-B `post meta update` calls) — this is the partial application you are bringing the whole file up to. A local `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` constant (near the top, ~line 49) must be removed and replaced by the shared import. The top-of-file import is `import { execSync, execFileSync } from 'node:child_process'` — drop `execSync` from it once the file no longer uses it.
- `tests/e2e/premium/mass-migration-admin.spec.ts` — the larger conversion surface and the worst offender (zero `execFileSync` today). The container name appears as the hardcoded string literal `'wce_premium_php_cli'` throughout. Seven inline `const { execSync } = await import('node:child_process')` statements inside test bodies must collapse to a single top-level `import { execFileSync } from 'node:child_process'`. IMPORTANT: this file has MORE `execSync(` sites than a create/seed count suggests — there are inline cleanup `execSync` calls inside `catch` blocks (post-delete + section-usage cleanup) and `wp post meta get` read calls. Convert ALL of them. Do not stop at the create/seed sites.
- `tests/e2e/shared/docker-config.ts` — exports `DOCKER_CLI_CONTAINER_PREMIUM` (default `'wce_premium_php_cli'`, env-overridable). Import this into both specs and use it as the container argument. Read the docblock: it is the architectural fix for the container-name-hardcoding coupling and explicitly documents why container names live here.
- `.context/praxis/lessons/subprocess-injection-via-args-array.md` — the discipline you are applying AND the lesson you are bumping/rewriting. Read its four-pattern checklist and its inline-comment convention.
- `.context/praxis/lessons/index.yaml` — for the weight bump (entry `subprocess-injection-via-args-array`), the summary rewrite, and registration of the new lesson (append entry + increment `total_lessons`).

## The conversion — target shape

The canonical args-array shape is already present in `migrations-recursive-descent.spec.ts` at the two exemplar sites (the `post meta update … _wce_data` calls). Mirror it:

```ts
execFileSync('docker', [
  'exec', DOCKER_CLI_CONTAINER_PREMIUM,
  'wp', '--allow-root', 'post', 'meta', 'update', String(id), '_wce_data', WCEDATA,
], { stdio: 'pipe' });
```

Apply the same shape to every converted call. Each former command-string token becomes one positional array element; every interpolated value (post IDs, section identifiers, paths, JSON payloads) becomes its own array element passed verbatim — never concatenated. Preserve each call's existing options object behaviour (`encoding: 'utf-8'` where the call reads output; `stdio: 'pipe'` where it does not — keep whatever the original used so output capture still works). Where a call captures stdout (the `--porcelain` create calls returning a post ID, the `wp post meta get` reads), `execFileSync('docker', [...], { encoding: 'utf-8' })` returns the string the same way `execSync(..., { encoding: 'utf-8' })` did.

### The four-pattern discipline — and the ONE deliberate exception

The `subprocess-injection-via-args-array` lesson prescribes four patterns: execFile-only, args-as-array, no-shell, no-Sync. For THIS task, three of the four apply and ONE is deliberately set aside:

- **execFile-only** — yes: `execFileSync`, never `execSync`.
- **args-as-array** — yes: every value is a positional array element, nothing concatenated into a string.
- **no-shell** — yes: `execFileSync('docker', [...])` has no shell layer; never pass `{ shell: true }`.
- **no-Sync** — DELIBERATELY NOT APPLIED HERE. `execFileSync` (synchronous) is the correct target, not the async `execFileAsync`. Playwright's `beforeAll`/`afterAll`/cleanup hooks run synchronously and the project's two exemplar sites plus the `docker-config.ts` docblock establish `execFileSync('docker', [...])` as the canonical pattern for this test-setup surface. Do NOT rewrite these to async. The load-bearing sub-rules for this finding are no-shell and args-as-array (the injection vectors); the sync/async choice is a code-shape decision the project has already made for test setup.

State this exception in your handoff's "Lessons applied" section so the evaluator and reviewer understand `execFileSync` is the intended endpoint, not a missed conversion.

### The wp-eval scope boundary

Several sites run `wp eval "global $wpdb; …"` with post IDs and section paths interpolated into the eval-script string. Converting to `execFileSync` passes the whole `wp eval <script>` as a single positional argument, which removes the shell layer (the lesson's actual target). The SQL-string building *inside* the eval script is a separate, pre-existing concern and is OUT OF SCOPE. Do NOT attempt to parameterise the wp-eval SQL or restructure the eval script — just eliminate the shell by moving to the args array. The eval script remains one positional element.

### Cleanliness — stale comments and the unused binding

Per `refactors-replace`, the old approach must not survive alongside the new:

- `migrations-recursive-descent.spec.ts` carries header/inline comments asserting "All suite-level setup uses `execSync`" and "all beforeAll/afterAll work uses execSync + docker exec" (the "Decision 4" comments). After conversion these are inaccurate. Update them to describe the `execFileSync` reality (and the shared-container-name source). Do not leave stale prose claiming execSync.
- After removing the last `execSync` use in `migrations-recursive-descent.spec.ts`, drop `execSync` from its `node:child_process` import so there is no unused binding (lint `no-unused-vars` would otherwise fire).
- In `mass-migration-admin.spec.ts`, the seven inline `await import('node:child_process')` destructures collapse to a single top-level `import { execFileSync } from 'node:child_process'`. Confirm no remaining `execSync` binding lingers.
- The hardcoded-container comment in `mass-migration-admin.spec.ts` (the note explaining the `'wce_premium_php_cli'` literal) should be updated or removed once the literal is replaced by the shared import — it documents a coupling that no longer exists.

## Sweep table — required in your handoff

`sweep-table-in-handoff` is prescribed. Your generator-result handoff MUST contain a sweep table enumerating EVERY `execSync` docker-exec candidate site across both specs, with columns `Candidate site` / `Decision` / `Reason`. List every site you converted (create, seed, eval, post-delete cleanup, section-usage cleanup, `wp post meta get` reads) so the conversion's uniformity is auditable by structure, not by careful reading. This table is how the evaluator and reviewer confirm "no partial application." A site you intentionally did not convert (if any exists — there should be none) must appear with a `skip` decision and a reason.

## The lesson fold

This is praxis infrastructure. Follow the write-then-register sequence exactly.

**Weight bump + summary rewrite** (`subprocess-injection-via-args-array`):
- In `.context/praxis/lessons/index.yaml`, change the entry's `weight` from `2` to `3`. The bump is justified: this uniform conversion is the second independent application the lesson's own Validation section was waiting on, and it is the first to span an entire file from a partially-applied state.
- Rewrite the entry's `summary` so it explicitly prohibits partial-file application — the failure mode this task corrects is a lesson applied to some call sites and not adjacent identical ones in the same file. The new summary must carry "apply uniformly across every call site in a file, never partially" as a first-class clause alongside the existing four-pattern checklist framing.
- Update the detail file `.context/praxis/lessons/subprocess-injection-via-args-array.md` to match: add the partial-application prohibition to the discipline section and record this task (ar-1-1) in the Validation section as the weight-2→3 promoting instance, naming the two-spec uniform conversion. Keep the existing four-pattern content; this is an addition and a promotion, not a rewrite.

**New lesson — test-docker-exec discipline:**
- Author a new lesson detail file capturing the test-setup-specific discipline this task embodies: WP-CLI docker-exec calls in e2e test setup use `execFileSync('docker', ['exec', CONTAINER, 'wp', …args])` with the container name sourced from `tests/e2e/shared/docker-config.ts` (never a hardcoded literal), and the synchronous `execFileSync` flavour is correct for Playwright setup hooks (the no-Sync sub-rule of the parent lesson does not apply to this surface). Choose a clear kebab-case id (e.g., `test-docker-exec-discipline`) and category `testing` (or `platform` if you judge it closer to infrastructure — state your reasoning in the handoff). Relate it to `subprocess-injection-via-args-array` and `docker-exec-container-name-hardcoding-coupling` via the body. Use the existing lesson detail files as the format reference (What we learned / Origin story / When it applies / Counter-examples / Validation, weight 1 emerging on first application).
- Register it: write `lessons/{id}.md` FIRST, then Edit `lessons/index.yaml` to append the index entry (`id`, `weight`, `category`, `summary`, `file`) and increment `total_lessons` (currently 61 → 62). Write-then-register order matters so the index never references a missing file.

## Prescribed lessons — how each applies

The task's `lessons` array is the source of truth; enumerate each by id in your handoff's "Lessons applied" section.

- `subprocess-injection-via-args-array` — the subject of the conversion (four-pattern discipline, with the deliberate no-Sync exception named above) AND the lesson being bumped/rewritten.
- `docker-exec-container-name-hardcoding-coupling` — the reason the container name comes from `docker-config.ts`'s `DOCKER_CLI_CONTAINER_PREMIUM` rather than the literal; removing the local const and the hardcoded literals is the direct application.
- `premium-suite-default-test` — the premium e2e suite must stay green. The mechanical gates here are type-check + lint; the full premium suite requires a live Docker premium site (`make up SITE=premium`). Where the Docker site is reachable, run the two converted specs and confirm green; where it is not reachable in your environment, say so explicitly in the handoff and rely on the type-check/lint gate plus the `rg -F 'execSync('`-returns-zero sweep as the deterministic evidence. Do not claim the suite passed if you did not run it.
- `test-failures-never-out-of-scope` — if type-check or lint surfaces any failure (even pre-existing/baseline), fix it within this task or escalate as a blocker; never pass a red gate.
- `sweep-table-in-handoff` — the conversion sweep table described above.

## Boundaries

You do not run the evaluator's gates as your verdict (a separate evaluator does that), you do not write progress entries or update task status (documentation does that), and you do not run git staging/commit (the orchestrator does that). You may run `git diff`/`git log` and the `rg` sweep to ground your own work.

## Output

Return a summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): What was implemented, Files changed (absolute paths), the required Sweep Table, Deviations, and Lessons applied (each prescribed lesson by id, including the no-Sync-exception note). After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md` — focus on tool-call friction (failed edits, search loops), not on what you implemented.
