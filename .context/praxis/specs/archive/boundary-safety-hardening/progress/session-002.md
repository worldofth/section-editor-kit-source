## Session 2 - 2026-06-29T00:00:00Z

### Task: bsh-1-review - Phase 1 review — Pro-plugin REST boundary hardening
**Status**: passed (clean APPROVE)
**Complexity**: 1hr
**Review type**: phase-review

### Summary

Phase 1 review is complete and clean. The single task (`bsh-1-1`) executed flawlessly: all three H1 handlers now emit diagnostic `error_log('[WCE] …')` entries before returning generic `WP_Error`; the delete handler's non-capturing catch was restored to a capturing form; H2's `post_id` gained `minimum: 1` plus `validate_callback` validation; H5's `section_path` was declared in the schema as an optional array with shape-checking; the `migrations/preview` XOR precondition (`section`/`content-type`, exactly one required) was declared at the route level. The wire messages remain unchanged and carry no SQL or `$wpdb->last_error` detail. No Critical, High, or Medium findings. Phase 1 is fully complete with all acceptance criteria met and both PHP suites green (459 tests / 1388 assertions in free; 254 tests / 1353 assertions in premium, all passing).

### Review Findings by Severity

**Critical**: None

**High**: None

**Medium**: None — A1 (diagnostic sink correctness) was reality-tested during bsh-1-1 and confirmed; no outstanding AVL gaps.

**Low**: 2 findings, both explicitly deferrable and skipped from the review-fix scope:
1. **L1** — `rest_invalid_param` error code is reused in the XOR violation message alongside its normal per-arg usage. Categorised as a naming inconsistency; deferred to a future naming-harmonisation pass. No safety impact; both code paths return 400 as intended.
2. **L2** — H1 test helper (the simulated exception thrower) appears three times across the three H1 test methods. Deferred to a future test DRY cleanup. No maintenance risk at N=3; extraction not yet justified.

### Human Decisions

**Decision 1 — Code Findings: APPROVE**
No code remediation required. The review verdict held: all findings are confirmations or deferrals, not blockers. Phase 1 code stands as implemented and reviewed. The three H1 handlers' wire immutability was confirmed by seeding SQL-like exception text and asserting it never reaches the client; the delete handler's capturing catch was confirmed in place; the H2 and H5 schema validations were confirmed correct and test-covered; the XOR dispatch was confirmed as landing at the route level (pre-approved deviation, correctly recorded).

**Decision 2 — Lessons: None**
No new lessons. Phase 1 reinforced three prescribed lessons (`handoff-runtime-read`, `premium-suite-default-test`, `test-failures-never-out-of-scope`), all applied and independently evidenced. No new generalisable pattern surfaced. No edits to `lessons/index.yaml`.

**Decision 3 — Template Catalogue: T1 Approve, T2 Approve**
- **T1**: Add WordPress REST gotchas notes to `templates/generator/rest-endpoint-php.md`: (a) `get_routes()` normalises `methods` to an associative array; introspection tests must use `isset($handler['methods']['POST'])`, not `in_array()`. (b) Route-level `validate_callback` is the correct site for cross-arg constraints like XOR; receives the full `WP_REST_Request` during dispatch.
- **T2**: Add `error_log`-capture mechanism to `templates/generator/coordinated-fix.md`: when asserting on logs, use `ini_set('error_log', $tmp)` + `try/finally` restore (restore is load-bearing). Pair with wire-immutability assertions on both sides of the over-surfacing guardrail.

### Remediation Applied

Review-fix carried out **template catalogue edits only** (no code or lesson-index changes):

#### Template Changes

**`templates/generator/rest-endpoint-php.md`** — Added two subsections in "What This Template Adds Beyond `generator/general.md`", after the handle/scope-regex discussion:
- "Cross-arg constraints belong at the route level, not per-arg" — Explains why per-arg `validate_callback` cannot see siblings, so XOR must land as a route-level `validate_callback` (sibling of `methods`, `callback`, `args`). Includes the worked `scope`/`post_id` XOR example (via `rest_migrations_ambiguous_scope` / `rest_migrations_missing_scope` at 400), the dispatch chain, and the defence-in-depth directive (handler-level runtime guard returns the same codes as the schema layer).
- "WordPress REST gotchas (introspection tests)" — Documents that `get_routes()` normalises `methods` to `['POST' => true]` form; tests must assert `isset($handler['methods']['POST'])`, never `in_array('POST', …)`.

**`templates/generator/coordinated-fix.md`** — Added "Asserting on `error_log` output (PHP-test sub-note)" subsection under "How to Work". Specifies the capture mechanism directly (`tempnam` + `ini_set('error_log', $tmp)` + `try/finally` restore), highlighting that the restore is load-bearing (otherwise log output leaks into subsequent tests). Notes to pair the log-fired assertion with a wire-immutability `assertStringNotContainsString` to pin both sides of the over-surfacing guardrail per handler.

**`templates/composition-diagram.md`** — Updated in the same pass (template-edits-only scope):
1. `### generator/coordinated-fix.md` "What it contains" — appended the bsh-1-review `error_log`-assertion sub-note.
2. `### generator/rest-endpoint-php.md` "What it contains" — appended the bsh-1-review REST gotchas pair.
3. Template Reference one-liner for `rest-endpoint-php.md` — appended the gotchas to the contents list.
4. Template Reference one-liner for `coordinated-fix.md` — left unchanged (new sub-note is an internal PHP-test detail, matched to prior Save-surface addition pattern).

#### Assumption Validation Log

**A1** — `error_log` with `[WCE]` prefix is the correct diagnostic sink for H1.
- **Status**: Pending → **Confirmed** (advanced by bsh-1-1 documentation step; re-affirmed here)
- **Validated When**: Phase 1 (bsh-1-review, review reality-test)
- **Validation Method**: Review verified that all three H1 handlers emit `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))` before returning generic `WP_Error`; idiom mirrors pre-existing `wp_save_post_revision` failure log (line 2326 in codebase). Premium test suite (254 tests, 1353 assertions) all pass, confirming the pattern is sound and guarded.
- **Outcome**: Confirmed — pattern is a house convention; diagnostic flow is correct; regression net in place.

No AVL updates needed for A2 (Phase 3 road-test) or A3 (already Confirmed from spec authoring).

### Validation

**Gate result**: `make test` (both PHP suites, run by both review and review-fix steps)

- Free suite: 459 tests / 1388 assertions (1 skipped — pre-existing, unrelated)
- Premium suite (`WP_TESTS_LOAD_WPCE_PRO=1`): 254 tests / 1353 assertions / 0 failures

GREEN (exit 0). Template edits are markdown-only; no code path changed; validation gate confirms no regression.

### Deferrals and Follow-on Work

**Deferred low-priority findings** (tracked for future work, not blockers):
- L1 (error-code reuse in XOR): defer to a naming-harmonisation pass
- L2 (test-helper duplication at N=3): defer to a test DRY cleanup pass

**Next phase**: Phase 1 is complete. All Phase 2 dependencies are satisfied; `bsh-2-1` is eligible to start (Mirror addAdminNotice into ConfigFileManager — free-plugin H3).

### Lessons Applied

- `handoff-runtime-read` — Phase 1 applied this lesson: all fixes relocated their targets by identifier (e.g., H1's `handleCreateGlobalSection`, H2's `migrations/apply` route, H5's schema objects) rather than by audit line numbers. This ensured the fixes held even if source drifted between spec authoring and implementation.
- `premium-suite-default-test` — Phase 1 applied this lesson: the validation gate includes both free and premium suites (premium under `WP_TESTS_LOAD_WPCE_PRO=1`), and all 254 premium tests passed, providing regression coverage for the pro-plugin fixes (H1, H2, H5).
- `test-failures-never-out-of-scope` — Phase 1 applied this lesson: iter-1 had a red gate (WP `methods`-array normalisation issue in introspection tests); the review treated this as a blocker, fixed it at root cause, and re-ran the gate to green before sign-off. No test failures passed through.

### Process Notes

- Review handoff (`review-result-1.md`) was clear and actionable: specific findings by severity, appendix verdicts, validation gate result, and explicit routing (no code remediation, template edits only).
- Human-decision handoff (`human-decision-result-1.md`) recorded three gates cleanly: Code (APPROVE), Lessons (None), Templates (T1 + T2). Routing consequence was explicit.
- Review-fix handoff (`review-fix-result-1.md`) applied the template edits inline, verified composition-diagram sync, re-ran the validation gate (green), and provided a lightweight re-review recommendation (confined to template accuracy and composition-diagram sync). No code-path re-review needed.
- This documentation step closes the phase-review loop: records the session, advances task status, sets `next_task`, audits the AVL, and prepares the commit message.

### Next Action

Phase 1 review complete. Task `bsh-1-review` marked `passed`. Index updated: `current_phase: 1` (already 1, no change). Next pending task is `bsh-2-1` (Phase 2, no unsatisfied dependencies); index's `next_task` field set to `bsh-2-1`.
