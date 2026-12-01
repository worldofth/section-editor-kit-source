# Generator — rsh-3-1: Array/list bounds (resolve `ids[]` cap, `value_override` validation, clipboard + global-sections list `LIMIT`s)

You are a generator implementing four small, independent server-side PHP bounds on the `sek/v1` REST surface, plus their PHPUnit pins. This is Phase 3 ("Input bounding & resource limits") of the `rest-security-hardening` spec: every request's work must be bounded so a distributed marketplace install cannot be driven into an unbounded loop or an unbounded result set by caller input. This task is the low-risk half of Phase 3 — no contract shift, no pagination. It caps a caller array, validates a currently-unvalidated parameter, and adds a `LIMIT` to two list queries.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## What you deliver

Four bounds across three files, plus tests:

1. A **max-length cap** on the `resolve` route's `ids` array (`validate_callback`) — reject an over-cap `ids[]` with a 400.
2. A **`validate_callback` + shape/`type`** on the `migrations/apply` `value_override` arg (currently unvalidated).
3. A **`LIMIT`** on the clipboard list query.
4. A **`LIMIT`** on the global-sections list query.
5. PHPUnit tests pinning each bound.

Files touched:
- `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — bounds 1 and 2, plus their tests live in the pro suite.
- `site/web/app/plugins/section-editor-kit/includes/ClipboardRepository.php` — bound 3 (free plugin).
- `site/web/app/plugins/section-editor-kit-pro/includes/GlobalSectionsRepository.php` — bound 4 (pro plugin).
- `site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — tests for bounds 1 and 2 (and the global-sections LIMIT, exercised through the list route).
- Free-plugin test for the clipboard LIMIT — add to the existing clipboard test file if one exists (`section-editor-kit/tests/ClipboardRepositoryTest.php` or the nearest sibling); if none exists, create it following the free suite's test idiom.

## Predecessor Output — read before you edit

Two earlier tasks in this spec modified `RestController.php`. **Neither touched the four edit regions below**, but their edits shifted line numbers, so re-locate every site by its structural marker, not by the line numbers quoted here (they are advisory, from the rsh-2-2-era state; lesson `handoff-runtime-read`, weight 5).

- **rsh-1-1** added a `manageOptionsPermission()` method and pointed the three global-section **write** routes at it. The **read** routes (`list`, single-GET, `resolve`) stayed on `editPostsPermission` — do NOT change any `permission_callback` in this task.
- **rsh-2-2** added private helper methods `sanitizeDataToWrite()`, `sanitizeGlobalSectionData()`, and `conservativeSanitize()` to `RestController`, and calls them in `writePostData()` and the create/update global-section handlers. **Do not disturb these** — your edits are to route-arg schemas and to two list SELECTs, none of which overlap the sanitize wiring.

If any predecessor `generator-result` handoff detail is load-bearing for an edit site, read `.context/praxis/specs/rest-security-hardening/tasks/rsh-2-2/handoffs/generator-result-*.md` directly. Treat the live files as authoritative over anything quoted here.

## Step 1 — Read these files at runtime (relocate by structural marker, not line number)

- `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — locate:
  - The `resolve` route registration — `register_rest_route(self::NAMESPACE, '/global-sections/resolve', …)` (~line 538). Its `ids` arg (~543–556) currently has `'type' => 'array'` and a `validate_callback` that only checks `is_array($value)` then `return true`. The unbounded loop this protects is `handleResolveGlobalSections` (per-element `find()` in a loop) — locate that handler to confirm the loop shape.
  - The `value_override` arg inside the `migrations/apply` route args (~385–387). Currently `['required' => false]` — no `type`, no `validate_callback`. It is consumed in `handleMigrationsApply`.
  - The existing `usage/rebuild` args schema (~174–192) — read it as the **house idiom** for arg schemas with `absint` + `rest_validate_request_arg` + `minimum`/`maximum` clamps. Mirror that shape where it fits.
- `site/web/app/plugins/section-editor-kit/includes/ClipboardRepository.php` — locate `list_for_user(int $user_id): array` (~line 43) and its prepared `SELECT … FROM {$table} WHERE user_id = %d ORDER BY created_at DESC, id DESC` (~51–56). No `LIMIT` today.
- `site/web/app/plugins/section-editor-kit-pro/includes/GlobalSectionsRepository.php` — locate `list(?string $category = null, ?string $search = null): array` (~line 63) and its prepared `SELECT … FROM {$table} {$where_sql} ORDER BY updated_at DESC, unique_id DESC` (~87–90). No `LIMIT` today.
- `site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — the test idiom: `dispatch()` helper (~line 160) using `rest_get_server()->dispatch($request)`; the bound-test pattern to clone is `test_invalid_batch_size_above_maximum_is_clamped_or_rejected` (~line 477, `batch_size=1000` → 400 via the schema `maximum`) and `test_invalid_offset_is_clamped_to_zero` (~line 445). Match namespace, `setUp`/`tearDown` (`parent::` calls), and `self::factory()` fixtures.

## Step 2 — Implement the four bounds

### Bound 1 — `resolve` `ids[]` max length

Extend the `ids` `validate_callback` so an array longer than the cap returns a `\WP_Error` with HTTP status 400 (the existing callback signature already returns `bool|\WP_Error`). Use **100** as the cap (the spec Requirements mandate "a hard maximum length"; the concrete value `count($ids) > 100` → 400 comes from the project plan's rsh-3-1 section). Keep the existing `is_array` check; add the length check after it. Return a `\WP_Error('rest_invalid_param', <message>, ['status' => 400])` so the REST framework surfaces a 400, matching how `rest_validate_request_arg` failures surface. Confirm by reading how the framework maps a `validate_callback`-returned `WP_Error` to the response status (a `WP_Error` with a `status` data key drives the HTTP status).

### Bound 2 — `value_override` validation

`value_override` is an arbitrary caller-supplied replacement value for a migration apply. Add a `'type'` and a `'validate_callback'` appropriate to what `handleMigrationsApply` actually does with it — read the handler first to see the expected shape (scalar vs structured). Note this arg is not strictly required by the spec (the spec/plan ask only for "a `validate_callback`"); the serialized-size bound below is defense-in-depth beyond the minimum. At minimum: constrain the type, and reject a value whose serialized size is unreasonable. Do not change the `'required' => false` semantics (it stays optional). If the handler treats it as opaque JSON, validate that it decodes and bound its size; do not over-constrain a legitimate override.

**Size-cap ballpark (to avoid a generator/evaluator disagreement on "unreasonable"):** a single field-value override is normally small (a string, number, or a small object), so a serialized ceiling around **64 KB–100 KB** is generous headroom while still bounding an abuse payload. Pick a concrete value in that range (or a different value if the handler's real usage justifies it) and **state the chosen cap + its rationale in the handoff** — the evaluator accepts any documented, handler-justified cap, so the exact number is your call as long as it is recorded and does not reject a legitimate override.

### Bounds 3 & 4 — list `LIMIT`s

Add a `LIMIT` to each list `SELECT`. Both are single-table prepared statements — keep them that way.

- Choose a sane hard cap for each (e.g. a few hundred rows — clipboard entries are per-user; global sections are site-wide but finite). State the chosen value and rationale in the handoff.
- Append `LIMIT %d` to the query string and add the cap to the `$wpdb->prepare(...)` argument list **in positional order** (the cap is the last `%d`). Do not break the existing `%d`/`%s` ordering for `user_id` / category / search.
- Preserve the existing `ORDER BY` so the `LIMIT` returns the most-recent rows, not an arbitrary slice.
- **`mysql-temporary-table-reopen` discipline (lesson, weight 2):** the WP PHPUnit harness wraps `wptests_*` tables as TEMPORARY, which forbids referencing the same table twice in one statement. Both these SELECTs reference their table **once** — safe. Do NOT restructure either into a UNION, self-JOIN, correlated subquery, or a `COUNT(*)` + data query that aliases the same table twice in a single statement; if you need a total count alongside the bounded rows, run it as a **separate** prepared statement, not a subquery against the same table. Keep each statement single-reference.

## Step 3 — Tests (pin every bound)

Run `make test` and confirm each new test is discovered and green:

- **Bound 1:** dispatch `resolve` with an `ids[]` of length > 100 → assert **400**. Add a companion at/under the cap → assert it is accepted (not rejected by the length check). Clone the `batch_size`-over-maximum test's shape.
- **Bound 2:** dispatch `migrations/apply` with a `value_override` that violates the new constraint → assert rejection (400); a valid `value_override` → accepted. Read the handler to construct a request that reaches the arg validation.
- **Bound 3 (clipboard LIMIT):** seed more clipboard rows than the LIMIT for one user, call `list_for_user`, assert the result count is bounded to the LIMIT and returns the most-recent rows (ORDER BY honoured).
- **Bound 4 (global-sections LIMIT):** seed more global sections than the LIMIT, call `list()` (or dispatch the list route), assert the result is bounded to the LIMIT.

Match the existing test idiom (namespace, `extends \WP_UnitTestCase`, `parent::` in setUp/tearDown, `self::factory()`). If you add a new clipboard test file in the free suite, follow the free suite's bootstrap conventions.

## Step 4 — Validate

- **Docker preflight before `make test`** (`php-test` gate): confirm the stacks are up with `make ps`; if down, `make up SITE=free && make up SITE=premium`, then `make isAccessible`. If `make up` is denied by the sandbox, fall back to `make ps` / `make isAccessible` as a liveness signal and note it. If you brought the stacks up, `make down` afterward.
- Run `make test` (the `php-test` command from `.context/praxis/config/commands.json` — do not hardcode). This runs **both** free and premium PHPUnit suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` in the Makefile — lesson `premium-suite-default-test`). Both suites must be green — no baseline-red pass-through (lesson `test-failures-never-out-of-scope`, weight 5): if any test fails, even one classified pre-existing, fix it in scope or escalate as a blocker.
- Confirm your named tests actually ran — use `--testdox` against the changed test file(s) to prove discovery, not just an aggregate `OK`.
- PHP changes need **no bundle rebuild** — PHP-FPM reads source at request time. Do not touch any React/TypeScript source (A5 — the hardening is server-only). Confirm with `git diff --name-only` that zero `.ts`/`.tsx` files are in your diff.

## Boundaries — what you do and do not do

- You DO: add the four bounds and their tests.
- You do NOT: change any `permission_callback` (Phase 1's surface); touch the rsh-2-2 sanitize helpers or wiring; paginate anything (that is rsh-3-2); raise or lower any read route's capability; touch React/TypeScript; run `git commit` (the orchestrator owns commits).

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** and the **Files changed** list (absolute paths).
- The **cap values chosen** for each bound (ids max, value_override size bound, clipboard LIMIT, global-sections LIMIT) with a one-line rationale each — rsh-3-2 and the reviewer will read these.
- How the `value_override` constraint was shaped and what the handler does with the value.
- Confirmation each list SELECT remains **single-table-reference** (mysql-temporary-table-reopen non-regression).
- The **test contract**: which test pins each of the four bounds, and confirmation of `--testdox` discovery.
- **Deviations** (state "None." if you followed the task exactly).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
