# Human Decision Result — bsh-1-review: Phase 1, Pro-plugin REST boundary hardening

Recorded in the main conversation thread on 2026-06-29. Reviewer recommendation was APPROVE; the
human confirmed across all three gates.

## Decision 1 — Code Findings: **APPROVE**

No code issues require fixing. Severity tally from `reviews/phase-1-review.md`:

- Critical: None
- High: None
- Medium: None
- Low: 2 (deferrable — the two template-smoothness notes routed to Section 3, not code edits)

Phase 1-specific appendix verdicts surfaced at the gate:
- **A1 reality-test: Confirmed** — `error_log('[WCE] …')` confirmed as the correct server-side
  diagnostic sink (mirrors in-repo `wp_save_post_revision` idiom; failure path test-covered;
  right sink vs a logger/WP-hook alternative). spec.md AVL row already advanced to `Confirmed` by
  the bsh-1-1 documentation step — no AVL gap.
- **Wire-message immutability: clean** — no H1 handler leaks `$e->getMessage()`/`last_error`/SQL to
  the `WP_Error` wire; messages byte-identical to HEAD; tests seed SQL-like detail and assert absence.
- **Args-layer XOR: route-level `validate_callback`, runtime guard preserved** — same error codes
  (`rest_migrations_ambiguous_scope` / `rest_migrations_missing_scope`) at 400 in both layers;
  deviation correctly recorded and in-scope (plan pre-approved).

Routing consequence: no code remediation; review-fix carries no code-fix scope.

## Decision 2 — Lessons: **None**

No new lessons, weight adjustments, summary rewrites, deprecations, or merges recommended. Phase 1
reinforced its three prescribed lessons (`handoff-runtime-read`, `premium-suite-default-test`,
`test-failures-never-out-of-scope`) — all applied and independently evidenced — but surfaced no new
generalisable pattern. No lesson-index edits for review-fix.

## Decision 3 — Template Catalogue: **T1 Approve, T2 Approve**

- **T1: Approve** — Add a "WordPress REST gotchas" note to
  `templates/generator/rest-endpoint-php.md` (and/or `coordinated-fix.md` when the target is REST):
  (a) `get_routes()` normalises `methods` to an associative array (`['POST' => true]`) — introspection
  tests must use `isset($handler['methods']['POST'])`, never `in_array('POST', …)`; (b) route-level
  `validate_callback` is the supported landing for cross-arg constraints, fires via
  `has_valid_params()`, and receives the full `WP_REST_Request`.
- **T2: Approve** — In `templates/generator/coordinated-fix.md` (or a PHP-test sub-note): when a task
  adds `error_log` and asserts on it, specify the capture mechanism (`ini_set('error_log', $tmp)` +
  `try/finally` restore) rather than "read the suite first", which fails when the suite has no
  existing pattern.

Routing consequence: review-fix applies the T1 and T2 template-catalogue edits inline.

## Routing summary for downstream steps

- **review-fix scope:** template-catalogue edits only (T1 + T2). No code remediation (Decision 1
  APPROVE). No lesson-index edits (Decision 2 None).
- **documentation:** record the clean Phase 1 pass with the approved template edits applied; mark
  `bsh-1-review` `status: passed`; advance `next_task`.
