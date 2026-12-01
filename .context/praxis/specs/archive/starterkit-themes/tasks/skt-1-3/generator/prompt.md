# Generator — skt-1-3: Port the /sek/v1/shortcodes/registered REST route into the free RestController

You are a generator porting a WordPress REST route from the pro plugin into the free plugin. You add the `GET /sek/v1/shortcodes/registered` route, its handler, and PHPUnit coverage to the free `RestController`, and you resolve the resulting free↔pro duplicate-registration by removing the now-redundant pro copy. This template adapts `generator/rest-endpoint-php.md`; read it for the canonical route-registration, permission-callback, handler-return-shape, and PHPUnit-test patterns.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

skt-1-1 freed the `shortcode` field into the free build and skt-1-2 relocated its picker YAML into the free plugin, so `shortcode` is now selectable on a free install. But the field's tag-picker typeahead populates from `GET /sek/v1/shortcodes/registered`, which currently exists ONLY in the pro `RestController`. On a free-only install that route 404s and the dropdown stays empty. Porting the route into the free `RestController` makes the dropdown populate on free.

## The duplicate-registration problem you must resolve (approved in-scope)

The pro `RestController::register()` registers `/sek/v1/shortcodes/registered` **unconditionally** (read the block around `RestController.php:454-458` in `section-editor-kit-pro`). On a premium install both plugins are active, so once the FREE `RestController` also registers the same route+method, WordPress sees two `register_rest_route` calls for the same route without `override => true` and emits a `_doing_it_wrong` notice (the later registration silently wins). To avoid shipping that duplicate registration, this task also REMOVES the pro plugin's now-redundant copy. The route's premium consumer (the ShortcodeField tag-picker) keeps working because the free `RestController` is active on premium too and serves the same route with the same response shape.

Concretely, the port is a **move**: after this task, the route + handler live in the free plugin and no longer in pro.

## What to do

### 1. Add the route to the free RestController

In `site/web/app/plugins/section-editor-kit/includes/RestController.php`, add the route inside `register()` (currently around `:51`, alongside the existing `clipboard` and `render-content` routes). Match the free controller's existing conventions:

- `self::NAMESPACE` is `'sek/v1'` (`:21`) — use the constant, not a literal.
- `'methods' => \WP_REST_Server::READABLE` (it is a GET).
- `'callback' => [$this, 'handleGetRegisteredShortcodes']` (a method pair, not a closure).
- **Permission**: the pro route uses `edit_posts` (any editor/author/administrator may read registered shortcodes for the picker). The free controller's existing routes declare permission via inline closures returning `current_user_can('edit_posts')` (see `:56-57`, `:64-65`, `:95-96`). Match that prevailing style — declare `'permission_callback'` as an inline closure `function (\WP_REST_Request $request): bool { return current_user_can('edit_posts'); }`. Do NOT use `'__return_true'` or a bare `true`. (If you instead prefer a named `editPostsPermission` method to mirror pro, that is acceptable, but the inline-closure form matches the free controller's current idiom — pick one and be consistent; do not do both.)

### 2. Add the handler to the free RestController

Port `handleGetRegisteredShortcodes` verbatim from pro (read it at `section-editor-kit-pro/includes/RestController.php:1275`). It is WP-core-backed with no pro-plugin dependencies:

- Reads `array_keys($GLOBALS['shortcode_tags'] ?? [])`, `sort()`s ASC for deterministic ordering, maps to `['tag' => $tag]`, and returns `new \WP_REST_Response(['shortcodes' => $shortcodes], 200)`.
- Response contract: `{ "shortcodes": [ { "tag": string }, ... ] }`. No failure modes — an empty registry returns `{ "shortcodes": [] }`, not a `WP_Error`.
- Return type `\WP_REST_Response`. Preserve the explanatory doc-comment (adapt the wpi-6-x provenance references to note the port; the sort-ASC-for-determinism rationale must stay).

### 3. Add free-suite PHPUnit coverage

The pro plugin has `section-editor-kit-pro/tests/ShortcodesRegisteredRouteTest.php` — read it as the mirror for the free-suite tests. Add equivalent coverage to the free suite (either extend `site/web/app/plugins/section-editor-kit/tests/RestControllerTest.php` or add a new `tests/ShortcodesRegisteredRouteTest.php` under the free plugin — read the existing free `RestControllerTest.php` first and match its setUp/registration idiom; see the rest-endpoint-php template's "Bootstrap REST-server-collision (setUp pattern)"). Cover at minimum:

- **Auth-rejection (unauthenticated)**: `wp_set_current_user(0)`, request the route, assert `401`.
- **Auth-rejection (insufficient role)**: because the gate is `edit_posts` (which editors HAVE), the insufficient-role probe is a **subscriber** (authenticated, lacks `edit_posts`), asserting `403`. Do NOT use an editor for the 403 case — an editor passes this gate.
- **Happy path**: as an administrator, register a test shortcode with `add_shortcode('sek_test_sc', '__return_empty_string')`, GET the route, assert `200` and the body equals the expected shape (`{ shortcodes: [ ... , { tag: 'sek_test_sc' }, ... ] }`) with tags sorted ASC. Remove the test shortcode in teardown if the harness does not reset it.

Follow the template's WordPress REST gotchas (e.g. introspection of `methods` uses `isset($handler['methods']['GET'])`, not `in_array`). Do NOT gate the test class behind an env var or `@group` — discovery is via the PHPUnit config (`premium-suite-default-test`, weight 2).

### 4. Remove the redundant pro registration (de-duplicate)

In `section-editor-kit-pro/includes/RestController.php`:

- Remove the `/shortcodes/registered` `register_rest_route(...)` block from `register()` (the block around `:444-458`, including its leading comment banner).
- Remove the now-orphaned `handleGetRegisteredShortcodes` method (around `:1261-1289`) — nothing else calls it.
- Remove the stale route-summary line from the **class-level docblock** at the top of the file — the class docblock lists the controller's routes and carries a line like `*   GET    /sek/v1/shortcodes/registered   (wpi-6-2)` (around `:27`). Once the route no longer lives in pro, that line is inaccurate; delete it so the docblock reflects reality (and so it does not leave a lingering `shortcodes/registered` reference in the pro file). Re-locate it by grepping the file for `shortcodes/registered` and removing the doc line specifically (leave any other route lines intact).
- KEEP `editPostsPermission()` (`:686`) — other pro routes (global-sections, usage) still use it. Do NOT remove it.
- Remove the pro test `section-editor-kit-pro/tests/ShortcodesRegisteredRouteTest.php` (its coverage now lives in the free suite; leaving it would fail because pro no longer registers the route). Use `git rm`.
- After removal, `rg -n 'shortcodes/registered|handleGetRegisteredShortcodes' section-editor-kit-pro/includes/RestController.php` must return zero matches (registration, handler, AND docblock line all gone).

Symmetrically, on the **free** side: if the free `RestController.php` carries a class-level docblock that enumerates its routes (near the top of the file), add the ported `GET /sek/v1/shortcodes/registered` route to it so the free controller's docblock is accurate too. If the free controller has no such route-listing docblock, skip this — do not invent one.

Read each pro file before editing; re-locate the exact blocks by their structural markers (the route path string, the method name), not by the line numbers above (advisory).

## Runtime-read list

- `site/web/app/plugins/section-editor-kit/includes/RestController.php` — the free controller: `register()` (`:51`), `NAMESPACE` (`:21`), the inline-closure permission idiom.
- `site/web/app/plugins/section-editor-kit/tests/RestControllerTest.php` — the free test class's setUp/registration idiom (mirror it; watch constructor arity — read the existing instantiation before changing anything).
- `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — source of the route (`:454`), handler (`:1275`), and `editPostsPermission` (`:686`); also the blocks you remove.
- `site/web/app/plugins/section-editor-kit-pro/tests/ShortcodesRegisteredRouteTest.php` — the mirror for the free-suite tests, and the file to `git rm`.

## How to work

- Read before writing (a `cat`/`rg` inspection does not satisfy the Edit read-precondition). `grep` is aliased to `rp`; use the Grep tool or `rg` on the host.
- Composer/PHP live only in Docker; you do not need composer for this task (no new deps). If you must syntax-check a PHP file, `docker exec -i sek_free_php_cli php -l < <abs-path>` (confirm the container name with `make ps SITE=free`).
- Keep the free-controller edit additive and idiomatic; keep the pro edits removal-only (do not refactor surrounding pro code).

## In-scope override note

Removing the pro registration + handler + test is the approved, deliberate resolution of the duplicate-registration — record it as a deviation (`pre_approved: true`, since it was settled at task-creation time) in your handoff, framed as `scope_expansion`/`implementation_approach`: "ported the route as a move (added to free, removed the redundant pro copy) to avoid a `_doing_it_wrong` duplicate registration on premium." Confirm in the handoff that the premium ShortcodeField consumer still resolves the route via the free controller.

## Boundaries

You do not run `make test` or the browser check — the evaluator does. You do not write progress entries, update task status, or `git commit` (the orchestrator commits; `git rm`/edits stage the changes, which is expected). You do not spawn sub-agents.

## Lessons applied

`premium-suite-default-test` (weight 2): the evaluator's `make test` must run BOTH suites — that is what proves the pro route removal did not break the premium suite and that the free route is now covered. Name the lesson by id in the handoff and describe the application (do not gate the new free test class behind an env var; both suites run under `make test`).

## Process reflection

After implementation, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only), enumerating any predecessor handoff reads under `predecessor_reads`.

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — route + handler + free tests added to free; redundant pro registration/handler/test removed; the port framed as a move.
2. **Files changed** — absolute paths (free RestController, free test file(s), pro RestController, removed pro test).
3. **Deviations** — the de-duplication (pro removal) as a `pre_approved: true` deviation, with the rationale above.
4. **Coordination notes** — confirm the premium ShortcodeField still resolves the route via the free controller; note the shortcode dropdown on free now has a populating source (picker from skt-1-2 + this route).
5. **Lessons applied** — `premium-suite-default-test`, applied as described.
