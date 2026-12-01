# Review-Fix Result — rsh-1-review (iteration 1)

Executes the human-decision-scoped remediation from `handoffs/human-decision-result-1.md`:
Decision 1 (L1 code consolidation) + Decision 3 (two evaluator-template edits).
Decision 2 was confirmations-only — no edits required.

## Outcome

**Complete. Recommend re-review.** The L1 `manage_options` idiom is consolidated onto
a single shared seam, both evaluator-template recommendations are applied inline, and
both PHPUnit suites are green (behaviour preserved exactly).

## Decision 1 — L1 code consolidation (REQUEST_CHANGES, scoped to L1)

**Complexity assessment:** inline fix. This is a behaviour-preserving refactor of a
single file — no task-creation or sub-phase warranted.

**What was found.** The pro `RestController.php` carried *three* `manage_options`
mechanisms, not two: the L1 finding named the migrations inline closure
(`$manageOptionsPermission`, ~line 266) and the new shared method
(`manageOptionsPermission()`, ~line 701), but the `usage/rebuild` route (~line 169)
had its *own* separate inline closure as well. The human-decision goal — "a single
seam governs **all** `manage_options` routes in the pro controller" — required
collapsing all three, so all `manage_options` routes were routed onto the shared
method.

**What was changed** (`site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`):

1. `usage/rebuild` route (~line 169): inline closure → `[$this, 'manageOptionsPermission']`,
   keeping a one-line `⚠ manage_options` marker comment at the callsite.
2. Migrations block (~line 264): removed the `$manageOptionsPermission` static closure;
   updated the block comment to state the three migrations routes gate via the shared
   `manageOptionsPermission()` seam.
3. Migrations `preview` / `apply` / `apply-all` callsites: `$manageOptionsPermission`
   → `[$this, 'manageOptionsPermission']` (three sites).
4. `manageOptionsPermission()` docblock (~line 701): broadened from "the three
   global-section writes" to "every `manage_options`-gated route in this controller"
   (rebuild + 3 migrations + 3 global-section writes), with the rebuild/migrations/
   write rationales folded in and an `rsh-1-review` provenance note.
5. Class-level docblock: added one line stating every `manage_options` route routes
   through the single shared `manageOptionsPermission()` seam.

**Behaviour preservation.** Every touched callback previously returned
`current_user_can('manage_options')` and still does — this is a mechanism
consolidation, not a capability change. The three global-section writes (create/update/
delete) already used the shared method and were untouched. The seven `edit_posts`
reads are byte-unchanged. Post-fix callback map (verified by grep): 7 routes on
`[$this, 'manageOptionsPermission']` (rebuild, migrations ×3, global writes ×3),
7 on `[$this, 'editPostsPermission']`; **zero** remaining inline permission closures.

**"do not modify" check.** The `pa-6-4 — do not modify` marker applies to the
`handleRebuild()` **handler** body, not the route registration; the rebuild route's
`permission_callback` is outside that constraint and was safe to consolidate.

## Decision 3 — Evaluator-template edits (APPROVE, both applied)

Applied inline to `.context/praxis/templates/evaluator/prompt.md`:

1. **Config-gate-closed-for-all-checkpoints recovery** — added a paragraph + command
   block to the "Config-Gated Premium Screen — Resolve Gate State BEFORE Navigating"
   section. Names theme-switch → run → restore (record original theme, activate a
   config-shipping theme, run the full role matrix live, restore, `make isAccessible`)
   as the canonical recovery when the gate blocks *all* checkpoints, not just the
   negative one. Distinguishes it from the existing negative-branch PHPUnit-proven
   guidance. Cites rsh-1-1.
2. **Nonce-vs-capability 403 distinction** — added a new subsection "Direct-Fetch
   Negative-Role REST Check — Nonce-vs-Capability 403 Distinction" (before
   "Section-Bearing Fixture Discovery"). Prescribes obtaining the nonce via
   `admin-ajax.php?action=rest-nonce` (not `window.wpApiSettings`, which is not
   localized on all lower-role-reachable pages) and asserting body
   `code === 'rest_forbidden'`, so a `rest_cookie_invalid_nonce` 403 cannot
   masquerade as a capability pass. Includes a JS example and cites rsh-1-1.

## Decision 2 — Lessons (confirmations-only)

No lesson-index or lesson-file edits. Section 2 reported no new lessons and no
weight/summary/deprecation/merge changes — only confirmations that
`premium-suite-default-test`, `acceptance-criteria`, and
`test-failures-never-out-of-scope` were applied and effective.

## Template catalogue / composition-diagram

No template file was added, renamed, or removed — only an existing template
(`evaluator/prompt.md`) was edited in place — so `templates/composition-diagram.md`
needs no update.

## Validation

`make test` (both suites, `WP_TESTS_LOAD_SEK_PRO=1` per the Makefile), exit 0:

- Free suite: **607 tests / 3190 assertions**, 1 skipped (pre-existing).
- Premium suite: **291 tests / 1549 assertions**, all green.

Counts are identical to the pre-fix baseline recorded in the review — confirming the
consolidation preserved behaviour exactly. No new tests were required (pure
mechanism refactor of behaviour that existing coverage already exercises; the ten
capability tests still pin the three global-section writes and four reads). PHP could
not be linted locally (no host `php` binary); the Docker `make test` run exercises the
edited file at request time and is the authoritative parse+behaviour gate.

## Residual browser gate

None outstanding. The change is PHP-only and behaviour-preserving; no capability
logic that the browser role matrix pinned was altered (the raised-write capabilities
are unchanged; only the internal callback wiring for the already-`manage_options`
rebuild/migrations routes was consolidated). No agent-browser re-run is required.

## Recommendation

Proceed to **documentation**, then **re-review**. The single Low finding is resolved;
the two evaluator-template enhancements are in place for Phases 2/5/6.
