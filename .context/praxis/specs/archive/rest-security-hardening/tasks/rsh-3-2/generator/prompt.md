# Generator — rsh-3-2: Paginate `migrations/preview` (content-type) + `apply-all`

You are a generator bounding the two unbatched administrative sweeps on the `sek/v1` surface — `migrations/preview` (content-type scope) and `migrations/apply-all` — so a single request cannot resolve and process an unbounded number of posts. This is the higher-judgement half of Phase 3 of the `rest-security-hardening` spec. It carries one load-bearing architectural decision (how to bound the work without breaking spec assumption A5) that you must resolve **empirically before implementing**.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## Step 0 — Resolve the architectural question FIRST (static context, attached)

`generator/architectural-question.md` is attached as static context. **Read it before anything else and follow its verification discipline.** It frames the A5 tension as three mutually-exclusive outcomes (A / B / C):

- Grep the React `apply-all` / `preview` callers in `src/` **live** and read their control flow (do they loop on `next_offset`/`complete`, or are they single-shot?) — lesson `spec-assumption-verification` (weight 3).
- Categorise the outcome, then implement **exactly** that outcome's action path.
- Record the outcome via the **dual-recording convention** (a `## Outcome decision: A/B/C` heading in your handoff AND `deviations[0]` with `pre_approved: true, budget_counted: false`) — lesson `three-outcome-diagnostic-framework` (weight 5).
- **Outcome C means STOP and escalate** — do not touch any `.ts`/`.tsx` file; this task carries `requires_human_review: true`.

Do not read `usage/rebuild`'s handler internals to predict the answer before you have grepped the callers — that inverts the discipline. Observe the caller shape first.

## Predecessor Output — read before you edit

- **rsh-3-1** (immediate predecessor, same phase, same file) added the `resolve` `ids[]` cap, the `value_override` validation, and the two list `LIMIT`s in `RestController.php` / the repositories. Its edits shifted line numbers. **Read `.context/praxis/specs/rest-security-hardening/tasks/rsh-3-1/handoffs/generator-result-*.md` at runtime** for the current shape and the cap values it chose (they inform the min/max clamps you pick), then re-locate every site by structural marker, not line number (lesson `handoff-runtime-read`, weight 5).
- **rsh-2-2** added `sanitizeDataToWrite()` / `sanitizeGlobalSectionData()` / `conservativeSanitize()` and wired them into `writePostData()` and the create/update handlers. `writePostData` is the canonical per-post write `apply-all` calls — do NOT alter its sanitize behaviour; you are bounding the **loop around it**, not the write itself.
- **rsh-1-1** raised the three global-section write routes to `manage_options`. `migrations/apply-all` and `migrations/preview` are already `manage_options`-gated (`manageOptionsPermission` / the migrations closure) — do NOT change their `permission_callback`. The `manage_options` gate is why internal chunking (Outcome B) is acceptable for v1: the caller is always an administrator.

Treat the live files as authoritative over anything quoted here.

## Step 1 — Read these files at runtime (relocate by structural marker, not line number)

Advisory line numbers are from the rsh-2-2-era briefing and will have drifted under rsh-3-1.

- `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — locate:
  - `resolveScopeResources(string $scopeType, string $scopeHandle): array|\WP_Error` (~1411). Its content-type branch (~1436 onward) enumerates posts via `get_posts(['post_type' => $wpPostTypes, 'post_status' => 'publish', 'posts_per_page' => -1, 'fields' => 'ids'])` (~1465–1470) — **the unbounded fetch (~line 1468, `posts_per_page => -1`)**. It returns `['fieldConfigs' => ..., 'migrations' => ..., 'postIds' => ..., 'templatePath' => ..., 'loader' => ...]`.
  - `handleMigrationsPreview(\WP_REST_Request $request)` (~1616). Reads `section`/`content-type` params, XOR-validates scope, calls `resolveScopeResources()`, unpacks `postIds`, and loops `foreach ($postIds as $postId)` (~1659) building `$pendingChanges`.
  - `handleMigrationsApplyAll(\WP_REST_Request $request)` (~2106). Reads `scope`, calls `resolveScopeResources()`, loops `foreach ($postIds as $postId)` (~2129) — section-scope branch writes via `$this->writePostData(...)`, content-type branch via `$this->applyMigrationToPost(...)`; tallies `$processed`/`$failed`; returns `['scope' => ..., 'processed' => ..., 'failed' => ..., 'results' => ...]`.
  - **The `usage/rebuild` reference pattern** (read only AFTER categorising): args schema (~174–192: `offset` default 0 min 0 `absint` `rest_validate_request_arg`; `batch_size` default 25 min 1 **max 200** `absint` `rest_validate_request_arg`); `handleRebuild` (~720) with `SELECT ID FROM {$wpdb->posts} WHERE post_status = 'publish' ORDER BY ID ASC LIMIT %d OFFSET %d` and a return of `{processed, total, next_offset, complete}`. This is the exact shape to mirror for Outcome A and to model the internal chunk loop for Outcome B.
  - The route **registrations** for `migrations/preview` (~304) and `apply-all` (~425) — this is where new args (client-facing for A, inert-optional for B) attach. `apply-all`'s registration currently declares only `scope`.
- `site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — the bound-test idiom: `dispatch()` helper (~160) via `rest_get_server()->dispatch($request)`; the two-chunk pagination test asserting `processed`/`next_offset`/`complete` across successive calls (~337); the min/max clamp tests (~445, ~477). Mirror these for whichever outcome you implement.
- `src/` — the React caller(s) for `apply-all` / `preview` (per Step 0's grep). Read-only reference for the outcome decision; do not edit unless Outcome C is escalated and a human approves.

## Step 2 — Implement the chosen outcome (and only that outcome)

Per `generator/architectural-question.md`:

- **Outcome A**: add client-facing `offset`/`batch_size` args (mirror `usage/rebuild`'s schema exactly), page the content-type `resolveScopeResources` fetch with `LIMIT`/`OFFSET` (or a bounded `posts_per_page`/`paged`), return `next_offset`/`complete` from both handlers.
- **Outcome B**: keep the single-request wire contract; loop internally over bounded chunks (fetch ids with a bounded `posts_per_page`/`offset`, run the per-post work per chunk, free per-chunk state between iterations); add **optional, inert-when-absent** `offset`/`batch_size` params for future client looping. Document that wall-clock stays one request (acceptable — `manage_options`-gated).
- **Outcome C**: STOP, escalate, no React edit.

Whichever you implement:
- Bound **both** `migrations/preview` (content-type scope) and `apply-all`. If the section-scope path is already bounded, leave it; note that in the handoff.
- **`mysql-temporary-table-reopen` discipline (lesson, weight 2):** any new id-fetch stays single-table-reference. If you add a total count alongside the bounded rows, run it as a **separate** prepared statement — never a UNION / correlated subquery / same-statement `COUNT(*)`-plus-data aliasing the same `wpdb` table twice. `get_posts` with bounded paging is single-reference and safe.
- Preserve deterministic ordering across chunks (a stable `ORDER BY ID` or equivalent) so pages/chunks do not overlap or skip.

## Step 3 — Tests (pin the bound)

Run `make test` and confirm discovery:

- Seed **more posts than one batch/chunk** for a content type, then assert the per-call work is bounded:
  - Outcome A: successive `apply-all`/`preview` dispatches with `offset`/`batch_size` return bounded `processed`, correct `next_offset`, and `complete` only on the final page; the union across pages covers every post exactly once. Add min/max clamp tests (mirror `batch_size=1000` → 400 and negative-offset → clamp).
  - Outcome B: a single dispatch processes all seeded posts (correctness unchanged) while the internal loop chunks (assert the chunking via the seam you build — e.g. a batch-size param that changes chunk count, or a spy/counter); assert the optional params are inert when absent.
- Assert `apply-all` still writes every targeted post correctly (no post dropped or double-applied by the chunking).
- Match the test idiom (namespace, `extends \WP_UnitTestCase`, `parent::` in setUp/tearDown, `self::factory()`).

## Step 4 — Validate

- **Docker preflight before `make test`**: `make ps`; if down, `make up SITE=free && make up SITE=premium`, then `make isAccessible`. If `make up` is denied, fall back to `make ps` / `make isAccessible` and note it. If you brought the stacks up, `make down` afterward.
- Run `make test` (the `php-test` command from `.context/praxis/config/commands.json`). Runs **both** suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` — lesson `premium-suite-default-test`). Both green — no baseline-red pass-through (lesson `test-failures-never-out-of-scope`, weight 5).
- Confirm named tests ran via `--testdox`.
- PHP changes need **no bundle rebuild**. Do not touch React/TypeScript (A5). Confirm with `git diff --name-only` that zero `.ts`/`.tsx` files are in your diff — unless Outcome C was escalated and a human explicitly approved a React change (in which case it is no longer this task's silent decision).

## Boundaries — what you do and do not do

- You DO: resolve the A/B/C question empirically, bound both sweeps per the chosen outcome, add tests, and record the outcome via dual-recording.
- You do NOT: bound `resolve`/list queries (rsh-3-1's surface); change any `permission_callback`; alter the rsh-2-2 sanitize behaviour; touch React/TypeScript (unless Outcome C is escalated + human-approved); run `git commit`.

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. It MUST include:

- **`## Outcome decision: A/B/C`** as a named heading, with the grep evidence (verbatim, `file:line`) for the caller shape, and a one-sentence rejection rationale for each of the two rejected outcomes.
- **`deviations[0]`** recording the outcome with `pre_approved: true, budget_counted: false`; any additional deviation as a separate, budget-counted entry.
- **What was implemented** and **Files changed** (absolute paths).
- The **pagination/chunk shape**: batch/chunk size chosen, min/max clamps, ordering guarantee, and (Outcome B) confirmation the wire contract is unchanged and params are inert-when-absent.
- Confirmation any new id-fetch is **single-table-reference** (mysql-temporary-table-reopen non-regression).
- The **test contract**: which tests pin the bound and correctness.
- Confirmation of **zero `.ts`/`.tsx`** in the diff (A5) — or, if Outcome C, the escalation record instead.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
