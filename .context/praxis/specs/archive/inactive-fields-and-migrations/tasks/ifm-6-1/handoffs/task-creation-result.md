# Task Creation Result — ifm-6-1

## Task overview

ifm-6-1 implements the four REST endpoints that drive Phase 6's mass migration admin page. The endpoints expose the preview / apply / apply-all surface that ifm-6-2 (admin page + React island) consumes and that ifm-6-3 (write strategy) completes by replacing the apply handlers' `preview_only: true` envelope with the actual `wp_save_post_revision` → `update_post_meta` → `UsageIndexer::index_post()` integration.

The scope boundary at the apply / apply-all handlers is load-bearing: this task wires the handler call to `WCEPro\Migrations\Runner::migrateAfterReconcile`, but the write itself is ifm-6-3's deliverable. The apply handlers return the transformed shape under a `preview_only: true` flag; ifm-6-3 lands after this task and replaces the dry-run with real write integration. The evaluator audits this boundary via `rg -F` against `update_post_meta`, `wp_save_post_revision`, `wp_update_post` in the new RestController.php diff — any hit is a Critical scope violation.

All four routes are added to the existing `wce/v1` namespace (NOT a new `wce-pro/v1` namespace per the existing project boundary). All four use `current_user_can('manage_options')` as the permission_callback — migrations write to post meta and bypass `save_post`, so admin-only is the correct scope. The handle pattern in args validation is `^[a-zA-Z_][a-zA-Z0-9_-]*$` (the FR-4 constraint from ifm-1-1) — drift here is a High finding because handle-pattern consistency across the project is the foundation of the dotted-path migration shape.

PHPUnit coverage adds a minimum 12 test methods to `RestEndpointsTest.php`: happy-path + unauthenticated rejection + insufficient-role (editor) rejection for each endpoint, plus scope discriminator tests for preview (both-args / neither-arg rejections). Per `premium-suite-default-test` (weight 2), `make test` runs both free and premium suites unconditionally — the new test class is discovered automatically; no per-class env-var gates are introduced.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` (the backbone for non-React PHP work). The combination point is twofold: REST endpoint authoring patterns from the existing `RestController.php` (canonical `permission_callback`, `args` validation, handler return shape) and PHPUnit REST-endpoint test patterns from `RestControllerTest.php`. No separate template entry exists for "WordPress REST endpoint" — the inline conventions are sufficient and the `integration-sites.md` static context carries them.

The static-context file `generator/integration-sites.md` adapts how Phase 5's `ifm-5-2/generator/integration-sites.md` structured PHP class authoring conventions: file paths, namespace conventions, autoload mapping, PHPUnit conventions, the `__DIR__` + `realpath()` fixture-path discipline. The Phase 6 variant adds REST-specific conventions: route registration patterns, the canonical permission_callback shape, args validation with sanitize / validate callbacks, the handle-pattern regex, the WP_REST_Response / WP_Error return discipline.

The evaluator prompt adapts `templates/evaluator/prompt.md` to a **PHP + build profile**: `php-test` and `build` are the only mechanical checks; type-check, lint, Vitest, browser are stripped (set to `not-applicable`). The Docker Preflight section is retained verbatim (mandatory for PHP test gates). The PHPUnit `--testdox` named-test verification is retained — without it, `make test` only confirms "did the suite pass?" not "did `RestEndpointsTest` discover and run?". The qualitative review is tuned to the four REST-specific audit dimensions: scope boundary (no write functions), auth callback uniformity (every route uses manage_options), free/premium import direction, handle-pattern consistency, closed-enum Runner constant usage (no raw string literals for `'target-missing'` / `'target-is-array'`).

The documentation prompt adapts `templates/documentation/deviation.md` (not `standard.md`) because REST endpoint authoring against an existing namespace routinely surfaces discoveries: ConfigLoader accessor edges, constructor injection vs theme-dir resolution choices, the apply-handler `preview_only` framing variant, `--testdox` test-name legibility, auth-test setUp friction. The deviation template's verbatim-quote discipline ensures any deviation propagates cleanly into ifm-6-review's appendices and into ifm-6-3's task-folder authoring (which needs to know how the apply handlers were scaffolded).

## Validations rationale

Validations array is `[php-test, build]` per the project-plan's Phase 6 specification.

- **php-test** runs `make test`. Per `premium-suite-default-test` (weight 2), both free and premium PHPUnit suites run unconditionally. The new `RestEndpointsTest::test_*` methods are discovered automatically; the `--testdox` evaluator check confirms 12+ test methods by name (auth-rejection coverage is the minimum threshold).
- **build** runs `npm run build` (premium profile per `config/commands.json` notes). Confirms the PHP-side endpoint additions don't break the asset registration pipeline. No JavaScript code is touched in this task, but `npm run build` exercises the AssetLoader + ScriptModuleTag wiring that depends on a healthy plugin file tree.
- **type-check** is excluded — no TypeScript edits.
- **lint** is excluded — no TypeScript edits.
- **test** (Vitest) is excluded — no TypeScript edits.
- **browser** is excluded — no UI flows in this task. ifm-6-2's admin page is where browser testing lands.
- **lint-config** is excluded — no YAML config edits.

## Prompt design choices

The generator prompt is optimised for **scope boundary discipline at the apply / apply-all handlers** plus **uniform auth gating across all four routes**. The prompt's "Boundaries — what you do NOT do" section enumerates the forbidden code paths explicitly (`update_post_meta`, `wp_save_post_revision`, `wp_update_post`), and the closing audit section runs the same `rg -F` queries before submission — so the generator self-checks the scope boundary before invoking the evaluator. This is the three-layered defence applied at the scope-separation level: prompt directive + static-context boundary statement + evaluator confirmatory grep.

The static-context files chosen:

- **`generator/predecessor-output.md`** — quotes the public API of `WCEPro\Migrations\Runner`, `WCE\ConfigLoader`'s migration-loading accessors, `GlobalSectionsRepository::findAffectedPagesByHandle`, and the `PendingChange[]` response shape from spec.md FR-11. Without this file, the generator would re-derive these contracts from the spec prose or the source files; the predecessor-output briefing makes the contracts explicit and concise. Notable: the file quotes the spec's verbatim PendingChange shape (postId / postTitle / editUrl / rule / currentValue / proposedShape / pathFrom / pathTo) so the generator doesn't have to re-read spec.md mid-implementation.

- **`generator/integration-sites.md`** — exact code conventions: where to register routes (line ~138 in RestController.php's `register()` method), the canonical permission_callback shape (rebuild endpoint at line ~143 is the template), args validation patterns with the handle-pattern regex (`^[a-zA-Z_][a-zA-Z0-9_-]*$`), PHPUnit test patterns (12+ test methods enumerated), the WP REST namespace constant (`self::NAMESPACE` = `wce/v1`), the constructor extension decision tree (extend with `?\WCE\ConfigLoader` vs instantiate inline), the forbidden code paths audit at submission time. Without this file the generator would have to infer route registration conventions from the source — the integration-sites file front-loads the conventions in a digestible form.

Context files considered but excluded:

- A separate `rest-endpoint-conventions.md` static-context file — the conventions are already captured inline in `integration-sites.md`. A separate file would dilute signal.
- The full `RestController.php` source quoted verbatim — at 954 lines, this would consume too much context. The prompt instructs the generator to Read it directly at runtime; the integration-sites file pinpoints the relevant lines (138-185 for the rebuild pattern).
- A `pending-change-encoding.md` file — the PendingChange shape is short enough (8 fields) to live in `predecessor-output.md` inline.

## Concerns and risks

- **`ConfigLoader` constructor extension friction**: the preferred shape extends `RestController::__construct` with `?\WCE\ConfigLoader $configLoader = null` as a fourth parameter. This requires touching the premium Bootstrap call site (the place that instantiates `RestController`). If the call site is in an unusual location (e.g., a closure inside `plugins_loaded`) or requires changes to the constructor of a wrapping class, the generator may choose to instantiate ConfigLoader inside each handler instead. Both shapes are acceptable; the deviation template captures the choice. Risk is mild; the file's existing constructor shape suggests injection will be straightforward.

- **`section_usage` table column shape edge**: `findAffectedPagesByHandle` queries `section_identifier` (NOT `section_handle`). For section-scope preview this works directly. For content-type scope, the indexer is section-scoped, not content-type-scoped, so the endpoint falls back to `get_posts(['post_type' => $contentType, ...])`. This is per spec FR-11. The risk is that `get_posts` with `posts_per_page: -1` may return very large result sets for some content types; the scale test in ifm-6-3 will surface any performance concerns. For ifm-6-1, the result set is bounded by the test harness; no scale concerns yet.

- **Auth-rejection test setUp**: the existing `RestControllerTest::setUp` pattern is the reference, but its specifics (which user roles, which capability assignments) may not transfer cleanly to a manage_options-only endpoint test class. The generator may need to author a slightly different setUp; the deviation captures the adaptation. Risk is mild; the WP_UnitTestCase factory provides standard role creation.

- **Apply-handler `preview_only` framing**: the apply handler returns `{ preview_only: true, post_id, transformed: { values, lostValues }, failures }` until ifm-6-3 lands. ifm-6-2's React island that consumes this endpoint needs to recognise the `preview_only` flag and handle it gracefully (e.g., disable the "Apply" button or show a "deferred" state). The task-creation-result for ifm-6-2 will need to read this concern and the eventual generator handoff to know the exact envelope shape.

- **`value_override` parameter handling**: the apply handler accepts an optional `value_override` parameter (per spec FR-12: "Manually edit — open an inline editor; the operator provides a custom value; that value is applied at the destination path"). Two shapes are possible: (a) substitute the source value before calling Runner (Runner sees the override and proceeds normally); (b) call Runner normally and then write the override at the destination path. Shape (a) is cleaner because Runner's destination validation still fires; the deviation template captures the choice. Shape (b) is acceptable if the destination-path resolution logic is duplicated, but Runner's `resolveFieldConfig` is private so duplication is the only path. Generator should default to (a) unless friction surfaces.

- **`PendingChange` field ordering in PHP-JSON encoding**: PHP's `json_encode` preserves insertion order for associative arrays. The generator should build the response array in the spec's documented field order (postId / postTitle / editUrl / rule / currentValue / proposedShape / pathFrom / pathTo) so the JSON wire format is stable. Not a parity concern with the TS side (PendingChange is server-side only; no TS counterpart parses it the way it parses the migration fixtures).

- **Test fixture YAML setup**: the test class needs `getSection` / `getConfigForPostType` to return migration-bearing configs. Two options: (a) stub ConfigLoader with a test-only subclass that returns canned configs; (b) author tests/fixtures YAML files under `tests/Migrations/fixtures/` and instantiate a real ConfigLoader pointing at the fixture dir. Option (a) is simpler but couples the test to the ConfigLoader public API. Option (b) is more integration-test in flavour but requires more setUp. The generator chooses based on friction; the deviation captures the choice.

- **Routing of preview endpoint discriminator** (section vs content-type): two implementation shapes — (a) single route `/migrations/preview` with both args, handler discriminates; (b) two routes `/migrations/preview/section` and `/migrations/preview/content-type`. Shape (a) is the spec's framing (FR-11 lists two query-parameter-discriminated variants of the same path). Shape (b) is cleaner REST. Generator should default to (a) per spec; if discriminator logic adds excessive complexity, deviation captures the alternative.

No predecessor task is missing — ifm-5-2 (Runner), ifm-1-4 (ConfigLoader migrations), and ifm-3-1 (TS runner reference) are all complete and their handoffs are read by the generator. The validation suite (`php-test` + `build`) is adequate for the task's complexity. The risk profile is medium: REST endpoint authoring is well-trodden territory in this codebase, but the scope boundary at the apply / apply-all handlers is novel and load-bearing for ifm-6-3's clean handover.
