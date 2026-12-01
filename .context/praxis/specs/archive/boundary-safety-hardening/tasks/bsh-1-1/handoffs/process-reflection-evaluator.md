# Process Reflection — Evaluator, bsh-1-1 Iteration 1

## Tool-Call Friction

**Docker preflight**: `make up SITE=free` and `make up SITE=premium` ran cleanly. `make isAccessible` returned HTTP 200 on the first attempt. No friction.

**make test**: Ran to completion and produced inline output (no file overflow). The failure output was clear and pointed directly to line numbers in the failing test file.

**Named-test discovery**: The `--list-tests` command was the most reliable tool for finding test method names before running targeted `--filter` invocations. The dot-stream from `make test` does not print method names, so targeted filtering was necessary to confirm H1 tests were discovered and passed. This required two round-trips (one `--list-tests`, one `--filter` run), which was the expected pattern.

**WordPress internals lookup**: The `methods` associative-array normalisation issue required reading `class-wp-rest-server.php` inside the container (`grep -n 'methods'` via `docker exec`). The container's `rg` binary is not available (confirmed `command not found`), so `grep` (POSIX) was needed inside the container. This is fine — the `rg` alias restriction applies to the host shell, not the container.

**Finding the WP class file**: `find /var/www/html/web/wp -name 'class-wp-rest-server*'` was needed because the path is `rest-api/class-wp-rest-server.php`, not `class-wp-rest-server.php` at the root of `wp-includes`. A quick `find` resolved it in one call.

**Root cause identification**: The `register_rest_route` / `get_routes()` normalisation path required reading the WordPress source across two files (`rest-api.php` for registration, `class-wp-rest-server.php` for normalisation in `get_routes()`). The `sed -n '956,1030p'` call to read the `get_routes` function body was the key read. Total: ~4 container exec calls to diagnose.

## What Worked Well

- Running the failing tests in isolation with `--testdox --filter` gave a clean reproduction.
- Reading the WP REST Server source confirmed the normalisation pattern definitively — no guessing.
- The H1 `--list-tests` + targeted `--filter` pattern confirmed all three H1 tests are discovered and pass.

## What Could Be Smoother

- Container-side text search requires POSIX `grep` (not `rg`) — evaluators working inside Docker containers should default to `grep` for container-exec calls and reserve `rg` for host-side searches.
- The route-level `validate_callback` interaction with WordPress's route normalisation (`register_rest_route` skipping non-numeric keys) is subtle. A note in the task brief or generator prompt about this WordPress idiom would have flagged the risk earlier.

---

# Process Reflection — Evaluator, bsh-1-1 Iteration 2

## Tool-Call Friction

**Docker preflight**: All three commands ran cleanly. Containers were already up from iteration 1; idempotent `docker compose up -d` returned immediately with "Running" status for each service.

**make test**: Ran to completion inline. Both suites passed. No overflow, no file read needed. Exit code 0 confirmed immediately.

**Named-test discovery**: `docker exec wce_premium_php_cli … --testdox --filter` with a pipe-delimited pattern for both previously-failing tests produced clean `✔` output for both. No container-name lookup needed — name was known from iteration 1 (`make ps` output).

**Qualitative review**: `git diff` produced the full diff inline. `rg -n` against the production file confirmed line-level accuracy for all changed patterns (`error_log`, `catch.*RuntimeException`, `minimum`, `validate_callback`, XOR error codes). `Read` at specific line offsets confirmed surrounding context for H1, H2, H5, and XOR sections.

## What Worked Well

- Iteration 2 evaluation was significantly faster than iteration 1. The root cause from iteration 1 was precisely correct; the generator's fix was minimal and targeted. Verification required only one `make test` run + one named-test discovery call.
- The XOR dispatch-chain concern from iteration 1 was resolved with a clear written analysis by the generator — no additional container-side WordPress source reads were needed to accept the explanation, because the code path (`has_valid_params()` → `$attributes['validate_callback']`) is standard WordPress REST API behaviour and the XOR tests themselves demonstrate it works.

## What Could Be Smoother

- Nothing significant in iteration 2. The evaluation protocol (preflight → gate → named discovery → diff review → qualitative checklist) is well-suited to this task type and executed without friction.

## Lesson Noted

WordPress `get_routes()` normalises `methods` to `['POST' => true]` (associative, keyed by verb). Test authors must use `isset($handler['methods']['POST'])` — not `in_array('POST', $handler['methods'], true)` which checks values, not keys. This is a concrete, reusable lesson for future REST API introspection tests.
