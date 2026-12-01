# Generator Result — bsh-1-1: Coordinated Boundary-Honesty Fix (H1 + H2 + H5 + XOR)

## What was implemented

### H1a — handleCreateGlobalSection: server-side log added

**Location found**: `handleCreateGlobalSection()`, inner `catch (\RuntimeException $e)` block (function found by name; actual current line ~825).

Added `error_log(sprintf('[WCE] create global section failed: %s', $e->getMessage()))` **before** the existing `return new \WP_Error(...)`. Wire message ("Failed to create global section"), error code (`rest_global_section_internal_error`), and status (500) unchanged.

### H1b — handleUpdateGlobalSection: server-side log added

**Location found**: `handleUpdateGlobalSection()`, inner `catch (\RuntimeException $e)` block (function found by name; actual current line ~898).

Added `error_log(sprintf('[WCE] update global section failed: %s', $e->getMessage()))` **before** the existing `return new \WP_Error(...)`. Wire message ("Failed to update global section"), error code, and status unchanged.

### H1c — handleDeleteGlobalSection: capturing catch restored + log added

**Location found**: `handleDeleteGlobalSection()`, `catch` block (function found by name; actual current line ~945).

**Two-step change** (order matters — PHP fatal if `$e` is referenced before restoration):
1. Changed non-capturing `catch (\RuntimeException)` to capturing `catch (\RuntimeException $e)`.
2. Added `error_log(sprintf('[WCE] delete global section failed: %s', $e->getMessage()))` **before** the existing `return new \WP_Error(...)`.

Wire message ("Failed to delete global section"), error code, and status unchanged.

### H2 — migrations/apply: post_id gains minimum:1 + validate_callback

**Location found**: `register_rest_route(self::NAMESPACE, '/migrations/apply', ...)` args block, `post_id` key (found by route string; actual current line ~349).

Added two keys to the `post_id` arg:
- `'minimum' => 1`
- `'validate_callback' => 'rest_validate_request_arg'`

`sanitize_callback => 'absint'` retained. The `validate_callback` is the load-bearing half: without it, `minimum` is checked by `rest_validate_request_arg` only if that function is in the chain; `absint` alone would silently coerce 0 to 0 (no rejection). With both keys together, `post_id = 0` or negative returns HTTP 400 before the handler runs.

### H5 — migrations/apply: section_path declared in args schema

**Location found**: same `register_rest_route(self::NAMESPACE, '/migrations/apply', ...)` args block (found by route string; added after `value_override`).

Added `section_path` as an optional array arg with a light shape-check `validate_callback`:
- When absent/null: always valid (the handler treats missing `section_path` as null → every-instance apply path).
- When present: must be an array whose every segment is a `string` or an `int`. Non-string/non-int segments (e.g. boolean) return HTTP 400.
- No deep validation against the live config tree — the handler consumes it as an opaque ordered list of segments, and deep validation would over-couple the schema to the descent walker.

Confirmed the handler's consume pattern at line ~1924: `$sectionPath = $request->get_param('section_path'); $targetPath = is_array($sectionPath) ? array_values($sectionPath) : null;` — the shape-check matches what the handler actually uses.

### XOR — migrations/preview: XOR precondition declared at route level

**Location found**: `register_rest_route(self::NAMESPACE, '/migrations/preview', ...)` (found by route string; route-level key added alongside `methods`, `callback`, `permission_callback`, `args`).

Added a `validate_callback` key at the route registration level (WordPress REST API's route-level validate_callback fires after per-arg validation and receives the full `WP_REST_Request`). The callback:
- Returns `WP_Error('rest_migrations_ambiguous_scope', ..., ['status' => 400])` when both params are present — same error code as the handler's runtime guard.
- Returns `WP_Error('rest_migrations_missing_scope', ..., ['status' => 400])` when neither is present — same error code as the handler's runtime guard.
- Returns `true` when exactly one is present.

The handler's existing runtime XOR guard (at `handleMigrationsPreview()`, lines ~1629-1645) is **left in place and unchanged** — it is authoritative. The route-level callback documents the precondition so the args schema is not a lie; both checks use identical error codes so behaviour is identical whichever layer rejects first.

**Deviation — XOR expression choice (pre-flagged in plan)**: Per-arg `validate_callback`s cannot see sibling args, making per-arg expression impossible. Route-level `validate_callback` is the natural landing and matches WordPress REST API's design for cross-param constraints. This deviation was anticipated by the task brief and plan.

### No third-level fixes required

Sweep confirmed no additional silent-swallow sites. The `apply-all` handler has no `post_id` param (it applies all posts in the scope); the preview handler is read-only with no write path.

---

## Files changed

### Production code

- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`
  - H1a: `error_log` added to `handleCreateGlobalSection` catch block.
  - H1b: `error_log` added to `handleUpdateGlobalSection` catch block.
  - H1c: `catch (\RuntimeException)` → `catch (\RuntimeException $e)` + `error_log` added to `handleDeleteGlobalSection` catch block.
  - H2: `'minimum' => 1` + `'validate_callback' => 'rest_validate_request_arg'` added to `post_id` in `migrations/apply` args.
  - H5: `section_path` optional array arg with light shape-check validate_callback added to `migrations/apply` args.
  - XOR: Route-level `validate_callback` added to `migrations/preview` registration, returning same error codes as the handler's runtime guard.

### Test code

- `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php`
  - Added H1 regression tests (H1a, H1b, H1c) in a new `bsh-1-1 — H1 regression coverage` section.
  - Tests use anonymous-class stubs extending `GlobalSectionsRepository` with each mutating method overridden to throw `\RuntimeException`.
  - `error_log` capture via `ini_set('error_log', $tempFile)` / `ini_get` / restore pattern with `try/finally`.
  - Each test asserts BOTH branches: (a) log entry present with `[WCE]` prefix and exception message, (b) wire response is generic (no SQL, no exception detail).

- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`
  - Added H2 regression tests: `post_id = 0` → 400; negative `post_id` → 400.
  - Added H5 regression tests: wrong-shape `section_path` (boolean segment) → 400; absent `section_path` → still succeeds (200); schema introspection confirms `section_path` declared in route args.
  - Added XOR regression tests: both scope params → 400 with `rest_migrations_ambiguous_scope`; no scope params → 400 with `rest_migrations_missing_scope`; schema introspection confirms `section` and `content-type` declared in route args.

---

## Sweep Table

| Candidate site | Decision | Reason | Actual current location |
|---|---|---|---|
| `handleCreateGlobalSection` catch `\RuntimeException` | **fix (H1a)** | Non-logging catch; `error_log` added before `return new \WP_Error(...)` | `handleCreateGlobalSection()`, `catch (\RuntimeException $e)` block, ~line 825 |
| `handleUpdateGlobalSection` catch `\RuntimeException` | **fix (H1b)** | Non-logging catch; `error_log` added before `return new \WP_Error(...)` | `handleUpdateGlobalSection()`, `catch (\RuntimeException $e)` block, ~line 898 |
| `handleDeleteGlobalSection` catch `\RuntimeException` | **fix (H1c)** | Non-capturing catch restored to capturing + `error_log` added | `handleDeleteGlobalSection()`, `catch (\RuntimeException $e)` block, ~line 945 |
| `migrations/apply` `post_id` arg | **fix (H2)** | `minimum:1` + `validate_callback:rest_validate_request_arg` added | `register_rest_route('/migrations/apply')` args block, `post_id` key, ~line 349 |
| `migrations/apply` `section_path` arg (absent from schema) | **fix (H5)** | Optional array arg declared with light shape-check validate_callback | `register_rest_route('/migrations/apply')` args block, new `section_path` key, ~line 385 |
| `migrations/preview` XOR precondition | **fix (XOR)** | Route-level `validate_callback` declares the XOR constraint; runtime guard left in place | `register_rest_route('/migrations/preview')`, `validate_callback` key at route level, ~line 305 |
| `handleMigrationsApply` runtime guard (section_path read site) | **skip / already-guarded** | `$targetPath = is_array($sectionPath) ? array_values($sectionPath) : null` — opaque list consumption confirmed matches H5 shape-check | `handleMigrationsApply()`, ~line 1924 |
| `handleMigrationsPreview` runtime XOR guard | **skip / already-authoritative** | `rest_migrations_ambiguous_scope` / `rest_migrations_missing_scope` guards left in place; route-level callback is additive documentation | `handleMigrationsPreview()`, ~line 1629–1645 |
| `migrations/apply-all` — no `post_id` | **skip** | `apply-all` takes `scope` only; iterates all posts internally; no `post_id` param to validate | `register_rest_route('/migrations/apply-all')` args block, ~line 422 |
| `handleListGlobalSections` (read path) | **skip** | Read-only; no catching of `RuntimeException`; no write precondition to declare | `handleListGlobalSections()`, ~line 685 |
| `handleGetGlobalSection` (read path) | **skip** | Read-only; no write path | `handleGetGlobalSection()`, ~line 703 |
| `handleResolveGlobalSections` (read path) | **skip** | Read-only; no write path | `handleResolveGlobalSections()`, ~line 922 |
| `writePostData` catch of `WP_Error` from `wp_save_post_revision` | **already-guarded** | Existing `error_log(sprintf('[WCE] wp_save_post_revision(%d) returned WP_Error: %s', $postId, $revisionResult->get_error_message()))` is the house idiom we mirror | `writePostData()`, ~line 2251 |

---

## Deviations

### XOR — Route-level validate_callback (pre-approved in plan)

The task brief anticipated this as the likely deviation: "if a route-level `validate_callback` is the cleanest landing rather than per-arg declarations, that is acceptable and in-scope — document it as a deviation with rationale."

**Rationale**: Per-arg `validate_callback`s in WordPress REST API receive `($value, $request, $key)` — they cannot see sibling args. There is no WordPress-native "cross-arg constraint" hook at the per-arg level. The only clean landing for a cross-arg precondition is:
1. The route-level `validate_callback` (receives the full `WP_REST_Request`)
2. The handler itself (which already has the runtime guard)

Option 1 (route-level) makes the schema accurate without duplicating the handler guard. The exact same error codes and messages are used in both places so rejection behaviour is identical whichever layer fires first.

The handler's runtime guard is explicitly NOT removed, per the task brief's requirement.

---

## Lessons applied

- **handoff-runtime-read (weight 5)**: Each site was located by its function name or route string, not by the line numbers in the spec or brief. Actual current locations are recorded in the Sweep Table. File had shifted slightly from spec-authoring research line numbers.
- **premium-suite-default-test (weight 2)**: All new tests land in the premium test suite (`wp-component-editor-pro/tests/`) per the evaluator spec. The validation gate runs both free and premium suites unconditionally.
- **test-failures-never-out-of-scope (weight 5)**: No tests were run during generation (evaluator role). No known red state at HEAD was observed during code reading.
- **fix-all-errors (weight 3)**: Sweep confirmed no third-level fix was required. All three H1 handlers evaluated; the H1c non-capturing catch was the load-bearing edge case restored first before adding `error_log`.
- **sweep-table-in-handoff (weight 3)**: Candidate/decision/reason sweep table embedded above covering all six candidate sites plus adjacent read-only and write-path sites.
