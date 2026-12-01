# Evaluator — rsh-3-1: Array/list bounds

You are an evaluator. You run the mechanical PHP gate and a qualitative review of the diff in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array (in `.context/praxis/specs/rest-security-hardening/tasks/index.yaml`) is `[php-test]`. Run ONLY that check. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript is touched — assumption A5). `browser` is `not-applicable` — these are server-side `validate_callback` + prepared-query edits with no user-facing UI flow. Record the not-applicable checks as such, do not run them. Read commands from `.context/praxis/config/commands.json`; do not hardcode.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration):**

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All idempotent. Both sites up (the premium suite runs through the free bootstrap). If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight-failure note, verdict `iterate` (or `fail` on iteration 3).

Then run `make test` (the `php-test` command). This runs **both** free and premium PHPUnit suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` in the Makefile — lesson `premium-suite-default-test`). Bounds 1, 2, 4 and their tests are pro-side; the clipboard LIMIT (bound 3) is free-side — confirm both suites ran. Capture output; if it exceeds the inline preview, Read the persisted log near end-of-file for the summary block.

**Confirm the named tests actually ran** — the dot-progress stream does not print test names, and `OK (N tests)` alone does not prove discovery. Confirm with `--testdox` against each changed test file (pro `RestControllerTest.php` and the free clipboard test file). Substitute real container names from `make ps`. Grep the `--testdox` output for the four bound tests: over-cap `ids[]` → 400, `value_override` rejection, clipboard LIMIT, global-sections LIMIT.

A passing verdict requires **green** across both suites. Per lesson `test-failures-never-out-of-scope` (weight 5), a failing check — even one classified `baseline: true` — is NOT pass-eligible; it is `iterate` (or `fail` on iteration 3) with the failure as a finding. Green is green, red is red, no yellow. Capture any failure verbatim. If the mechanical check fails, skip the qualitative review and write the result.

## Phase 2 — Qualitative review

Review the `git diff` (use `git status` + read new test files directly if untracked). Tune the review to this task's domain:

- **Bound 1 — `resolve` `ids[]` cap.** Confirm the `ids` `validate_callback` rejects an over-cap array (cap should be 100 per the plan) by returning a `\WP_Error` carrying `['status' => 400]`, and that the existing `is_array` check is preserved. A cap enforced by silently truncating rather than rejecting is a finding (the contract is reject-with-400, not truncate). Confirm a test dispatches an over-cap `ids[]` and asserts **400**, and a companion at/under the cap is accepted.
- **Bound 2 — `value_override` validation.** Confirm a `type` and `validate_callback` were added and that the constraint matches what `handleMigrationsApply` does with the value (read the handler). Confirm `required: false` is unchanged (still optional). Confirm the constraint is not so tight it rejects a legitimate override, and that an invalid override is rejected with a test. **Accept any serialized-size cap the generator documented with a handler-justified rationale** (a ballpark of ~64 KB–100 KB is suggested but not mandatory) — do NOT treat a specific number as required; the finding is only if there is no size bound at all, or if the chosen cap is unjustified or demonstrably rejects a legitimate override.
- **Bounds 3 & 4 — list `LIMIT`s.** Confirm each list `SELECT` gained a `LIMIT %d` with the cap passed as the last positional `prepare()` argument, the existing `%d`/`%s` ordering intact, and the `ORDER BY` preserved (so LIMIT returns the most-recent rows). Confirm a seed-more-than-LIMIT test pins each. A LIMIT hardcoded into the SQL string (not parameterised via `prepare`) is a finding.
- **`mysql-temporary-table-reopen` non-regression (lesson, weight 2).** Confirm neither list query was restructured into a UNION / self-JOIN / correlated subquery / same-statement `COUNT(*)`-plus-data that aliases the same `wpdb` table twice. Each SELECT must reference its table once. If a total-count was added, confirm it is a separate prepared statement, not a same-statement subquery. (The tests passing under `make test` — which runs the TEMPORARY-wrapped harness — is corroborating evidence; a reopen error would surface as a red test, not a silent pass.)
- **Prepared-statement discipline.** Every request-derived value stays inside `$wpdb->prepare(...)`; no interpolation of caller input into SQL.
- **No scope creep.** Only the four bounds + tests should appear. No `permission_callback` change, no touch to the rsh-2-2 sanitize helpers/wiring, no pagination (rsh-3-2's surface), no read-route contract shift, no `.ts`/`.tsx`. Flag any.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build`/`browser` = `not-applicable`; `test` per outcome), verbatim error output for any failure, qualitative feedback, and the verdict. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
