# Generator — rsh-1-1: Raise global-section writes to `manage_options`

You are a generator implementing a server-side PHP authorization hardening change in the Section Editor Kit **pro** plugin. You raise exactly three site-wide global-section write routes from the `edit_posts` capability to `manage_options`, leave every read/clipboard/render-content route untouched, and pin the change with PHPUnit capability-divergence tests. This is the first phase of the `rest-security-hardening` spec.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## Scope boundary — read this first

The single most dangerous mistake on this task is raising a route that must stay at `edit_posts`. There are seven `sek/v1` `global-sections` routes. Only **three write routes** get raised:

- **create** — `POST /global-sections` (`WP_REST_Server::CREATABLE`)
- **update / PATCH** — `PATCH /global-sections/(?P<id>…)` (`WP_REST_Server::EDITABLE`)
- **delete** — `DELETE /global-sections/(?P<id>…)` (`WP_REST_Server::DELETABLE`)

The following four routes **MUST stay at `edit_posts`** — the in-editor React app calls them at Author/Editor level (insert modal, embed resolution, orphan reconciliation). Raising any of them breaks the legitimate app experience and violates the spec's hard constraint (no React-app regression at any legitimate caller role):

- **list** — `GET /global-sections` (READABLE)
- **resolve** — `POST /global-sections/resolve` (CREATABLE, but a *read* operation — do NOT raise it despite the POST method)
- **single-GET** — `GET /global-sections/(?P<id>…)` (READABLE)
- **usage** — `GET /global-sections/(?P<id>…)/usage` (READABLE)

The clipboard routes and `render-content` also keep their current capabilities, but note they are registered in the **free** plugin's `RestController.php` (`section-editor-kit/includes/`), NOT the pro file you edit — they are outside this task's edit surface entirely, so you simply never touch them (do not grep the pro file expecting to "confirm" them). Only the three pro-plugin writes change.

## Step 1 — Read these files at runtime (empty static context by design)

This task ships with an **empty `context` array**. Read each file below live at the start of your session and re-locate every edit site by its **structural marker** (method name, route path + HTTP method const, test method name) — NOT by the line numbers quoted here, which are advisory and may have drifted. See the line-number-drift discipline in `generator/general.md`.

- `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — the routes and the permission idioms.
  - Locate the three write routes by their `register_rest_route(self::NAMESPACE, '/global-sections' …)` + `'methods' => \WP_REST_Server::CREATABLE` (create, ~line 477), the `'/global-sections/(?P<id>…)'` + `EDITABLE` (update, ~571) and `DELETABLE` (delete, ~617) registrations. Each currently carries `'permission_callback' => [$this, 'editPostsPermission']` (create ~480, update ~574, delete ~620).
  - Locate `editPostsPermission()` (~line 668) — the method you will mirror.
  - Locate the two capability-comment idioms to match in tone: the `usage/rebuild` guard's `// ⚠ MUST be manage_options — NOT edit_posts.` (~166) and the migrations `$manageOptionsPermission` inline closure (~262).
- `site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — the capability-divergence test pattern to clone.
  - Locate `test_request_from_user_with_only_edit_posts_capability_is_rejected()` (~231) and `test_request_from_administrator_with_manage_options_succeeds()` (~254). These are your templates for the new tests. Note the harness idiom: `wp_set_current_user($factoryUser)` → `rest_get_server()->dispatch($request)` → assert `$response->get_status()`, with `wp_set_current_user(0)` reset in `tearDown()`.
- `.context/praxis/research/rest-security-hardening-research.md` — read §4 (caller-ceiling): which routes may and may not be raised, and the evidence that the three writes' only real callers are `manage_options` admin screens.
- `.context/praxis/config/commands.json` — `php-test` (`make test`), the browser login flow (`browser-testing.wp-login-flow`), and the site URLs/credentials. This is the canonical source for commands — do not hardcode.

Treat the live files as authoritative over anything quoted in this prompt. Begin implementation immediately after reading them.

## Step 2 — Add the capability seam

Add a `manageOptionsPermission(\WP_REST_Request $_request): bool` method to `RestController` that mirrors `editPostsPermission()` exactly in shape (same signature style, same doc convention), returning `current_user_can('manage_options')`. Carry a one-line guard comment on it in the same voice as the existing idioms, e.g. `// site-wide write — MUST be manage_options, NOT edit_posts.`

Point the **create**, **update/PATCH**, and **delete** routes' `permission_callback` at `[$this, 'manageOptionsPermission']`. Prefer this single greppable method over three inline closures — it keeps one capability seam and leaves the read routes on `editPostsPermission` visibly untouched.

**Cross-cutting capability discipline (from `generator/general.md`).** Before and after editing, grep the pro plugin for every `editPostsPermission` and `manage_options` usage (`rg -n "editPostsPermission|manage_options" site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`). Confirm you changed exactly the three write callbacks and nothing else — the four reads (list, resolve, single-GET, usage) retain their `editPostsPermission` callback. (The clipboard routes and `render-content` live in the free plugin and are not in this grepped file at all — they are untouched by construction, not by confirmation.) Record the before/after callback map for the seven pro `global-sections` routes in your handoff so the evaluator can audit it.

## Step 3 — Optional defense-in-depth on `migrations/apply` (decide explicitly, do not silently skip)

The spec lists an optional per-object `edit_post($id)` check on the single-post `migrations/apply` target. Research §4 confirms migrations are already gated at `manage_options` (admin-only), so object-level IDOR is not meaningful there. Evaluate this and **document your decision in the handoff** either way: add the `edit_post($id)` check on the single-post apply target, OR record the concrete reason the existing `manage_options` gate makes it redundant. A silent skip is not acceptable — the decision must be visible.

## Step 4 — Write the capability-divergence tests (acceptance-criteria: verify BOTH halves)

Clone the canonical divergence pattern for **each of the three raised writes**. For every write route, add tests asserting:

- an `editor`-role user (has `edit_posts`, lacks `manage_options`) → **403**, and
- an `administrator` (has `manage_options`) → **200** (or the route's real success status).

Then add a **positive** test that the **read** routes still accept an `edit_posts`-only caller — cover all four (list, single-GET, `resolve`, `usage`) so the positive half matches the full set of routes the scope boundary requires to stay unchanged; this is the load-bearing half that a 403-only test set would miss. Per the `acceptance-criteria` lesson (weight 4): a test that asserts only the rejection half "passes" while a broken raise that accidentally caught the reads goes unseen. The acceptance bar is that both the raise (writes reject edit_posts / accept manage_options) AND the non-regression (reads still accept edit_posts) are pinned.

Use the existing `wp_set_current_user` + `rest_get_server()->dispatch()` idiom. Build request bodies valid enough to reach the permission gate (the assertion is on capability, not payload correctness — a 403 fires before payload validation regardless).

## Step 5 — Validate

- **Docker preflight before `make test`** (`php-test` gate): confirm the stacks are up with `make ps`; if down, `make up SITE=free && make up SITE=premium` (both — cross-plugin contracts need both), then `make isAccessible`. If `make up` is denied by the sandbox, fall back to `make ps` / `make isAccessible` as a liveness signal and note it. If you brought the stacks up, `make down` afterward.
- Run `make test`. This runs **both** the free and premium PHPUnit suites unconditionally (the Makefile sets `WP_TESTS_LOAD_SEK_PRO=1` — per lesson `premium-suite-default-test`, never gate the premium suite behind an opt-in, and the new tests are pro-side). Both suites must be green — no baseline-red pass-through (lesson `test-failures-never-out-of-scope`): if any test fails, even one classified as pre-existing, fix it in scope or escalate; do not roll forward.
- PHP changes need **no bundle rebuild** — PHP-FPM reads source at request time. The browser role-matrix check is the evaluator's job (this task's `validations` include `browser`); you do not run it, but do not do anything that would break it (e.g. do not touch React source — A5 holds, this is a server-only change).

## Boundaries — what you do and do not do

- You DO: edit `RestController.php` (three callbacks + one new method + optional migrations/apply check) and `RestControllerTest.php` (new divergence + positive-read tests).
- You do NOT: touch any React/TypeScript source (assumption A5 — the hardening is entirely server-side), raise any read/clipboard/render-content route, run `git commit` (the orchestrator owns commits), or run the browser scenarios (the evaluator does).

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. In it, include:

- **What was implemented** and the **Files changed** list (absolute paths).
- A **capability before/after map**: each of the seven global-sections routes with its callback before and after, proving exactly three changed.
- The **migrations/apply defense-in-depth decision** (added the check, or the redundancy rationale).
- The **test contract** you added: which tests pin the reject half, the accept half, and the reads-still-accept half.
- **Deviations** (state "None." if you followed the task exactly).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
