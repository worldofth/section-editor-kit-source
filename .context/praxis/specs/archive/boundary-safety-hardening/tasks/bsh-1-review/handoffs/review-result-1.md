# Review Result — bsh-1-review (Phase 1)

**Report**: `.context/praxis/specs/boundary-safety-hardening/reviews/phase-1-review.md`
**Commit reviewed**: `80df5b4f` (parent `1592089e`)

## Recommendation: APPROVE

Phase 1 (`bsh-1-1`) is sound and complete. No Critical, High, or Medium findings; only two
cosmetic/informational Lows, both explicitly deferrable. No task to mark `failed`.

## Validation gate

`make test` re-run by this review — GREEN, exit 0:
- Free suite: 459 tests / 1388 assertions (1 skipped, pre-existing/unrelated).
- Premium suite: 254 tests / 1353 assertions / 0 failures — confirmed run under
  `WP_TESTS_LOAD_WPCE_PRO=1` (regression coverage demonstrably executed, not skipped).

## Key findings

- **Over-surfacing guardrail held (no wire leak).** All three H1 handlers log
  `$e->getMessage()` to `error_log` only; `WP_Error` wire messages byte-identical to HEAD
  (zero edits to those lines in the diff). H1 tests seed SQL-flavoured exception text and
  assert it never reaches the wire. Would have been Critical/BLOCK if violated — it was not.
- **Capturing-catch restore (H1c) correct and test-guarded.** Delete handler now
  `catch (\RuntimeException $e)`; `$e` referenced only after restore; delete-path test
  doubles as a fatal detector. No fatal risk.
- **A1 Confirmed.** `error_log`/`[WCE]` idiom mirrors the in-repo `wp_save_post_revision`
  log; failure path covered by premium tests. The documentation step already advanced the
  spec.md AVL row to Confirmed, so NO AVL-gap Medium finding applies.
- **XOR deviation pre-approved and properly recorded.** Landed as a route-level
  `validate_callback` (correct — per-arg callbacks can't see siblings), returns the same
  `rest_migrations_ambiguous_scope`/`missing_scope` codes at 400, and the authoritative
  runtime guard is preserved (defence-in-depth). Recorded in `tasks/index.yaml` deviations
  + progress session; verified active (fires via `has_valid_params()`), not inert.
- **H2/H5 correct.** `post_id` carries both `minimum:1` and `rest_validate_request_arg`
  (negative-value coercion blocked); `section_path` absence-safety explicit (null → valid)
  with both-branch tests.
- **All three prescribed lessons applied and evidenced** (`handoff-runtime-read`,
  `premium-suite-default-test`, `test-failures-never-out-of-scope`). Iter-1 red gate was
  correctly held as a blocker and fixed at root cause (WP `methods`-array normalisation).

## Section 2 (lessons): no new lessons, no weight changes.

## Section 3 (templates): two Low-priority smoothness notes only —
add WordPress-REST gotchas (`get_routes()` methods normalisation; route-level
`validate_callback` dispatch) to `rest-endpoint-php.md`/`coordinated-fix.md`, and specify the
`error_log`-capture test mechanism (`ini_set` + `try/finally`) when a task asserts on logs.
Template selection (coordinated-fix / PHP-only evaluator / deviation documentation) was
correct for the task shape.
