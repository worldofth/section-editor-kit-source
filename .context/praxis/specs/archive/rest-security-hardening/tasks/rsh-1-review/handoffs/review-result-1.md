# Review Result — rsh-1-review (iteration 1)

## Outcome

**Recommendation: APPROVE.** Phase 1 (Authorization hardening) is sound and exactly on-scope. No Critical, High, or Medium findings; one non-blocking, out-of-scope Low observation.

Full report: `.context/praxis/specs/rest-security-hardening/reviews/phase-1-review.md`

## What was reviewed

Single-phase code review of Phase 1 of `rest-security-hardening` (one implementation task, rsh-1-1, plus this review). Diff scoped `de501dcd..db611d0b` (phase-end commit `db611d0b [rsh-1-1]`). This is a fresh review — no prior `phase-1-review.md` existed.

## Key verification results (independent, not trusting handoffs)

- **Exactly three writes raised, four reads untouched** — re-mapped every `global-sections` route to its `permission_callback` by line. Writes at 489/584/631 (create/update/delete) → `manageOptionsPermission`; reads at 469/546/569/653 (list/resolve/single-GET/usage) → `editPostsPermission`. The load-bearing risk (a read accidentally raised) did not occur.
- **Free plugin untouched, no TS** — `git diff --name-only` confirms the free `RestController.php` is absent from the diff and zero `.ts`/`.tsx` files changed (A5 holds).
- **Test completeness** — all ten tests present in the diff: 3 reject/accept write pairs + 4 positive reads-still-accept tests. Not a 403-only set. The `resolve`-is-a-read edge case is explicitly pinned positive.
- **Both suites green — re-run first-hand** (`make test`, exit 0): free 607/3190 (1 pre-existing skip), premium 291/1549. Matches evaluator's `--testdox` name-discovery of all ten new tests.
- **Migrations/apply decision** — explicitly documented (no change; route-level `manage_options` gate already forecloses, admin `edit_others_posts` makes a per-object check a no-op). Not a silent skip → no Medium.
- **AVL** — rows A4 and A5 advanced Assumed → Confirmed in the same diff with substantive evidence → no Medium.
- **Coordination-note sweep** — `rg 'COORDINATION-NOTE (open)'` over spec progress + tasks: none.
- **Seam quality** — `manageOptionsPermission()` is one shared method mirroring `editPostsPermission()` (shape + `MUST be manage_options` guard idiom); 3 inline callsite markers.

## Findings

- **L1 (Low, non-blocking, out of scope):** two `manage_options` idioms now coexist in the pro `RestController.php` — a pre-existing inline `$manageOptionsPermission` closure (line 266, migrations/rebuild) and the new shared `manageOptionsPermission()` method (line 701, global-section writes). The task's own scope (one seam for the three writes) is fully met; unifying the migrations closure was outside this task's edit surface. Best folded into Phase 3 (edits migrations handlers) or the Phase 6 full-surface review. Does not gate approval.

## Section 2 (Lessons)

No new lessons, no weight/summary/deprecation/merge changes. Prescribed `premium-suite-default-test` (2) and `acceptance-criteria` (4) both confirmed applied by code evidence and effective; unprescribed `test-failures-never-out-of-scope` (5) correctly applied for the in-scope `tearDown()` fix.

## Section 3 (Templates) — two medium-priority recommendations

Both target `.context/praxis/templates/evaluator/prompt.md`, sourced from the evaluator's process reflection, and will smooth Phases 2/5/6 (all carry `browser` validations against the same config-gated screens):
1. Config-gate closed for **all** checkpoints (not just the negative): prescribe the temporary theme-switch-run-restore recovery as the expected move.
2. Direct-fetch negative-role REST check: obtain the nonce via `admin-ajax.php?action=rest-nonce` and assert body `code === rest_forbidden`, so a `rest_cookie_invalid_nonce` 403 can't masquerade as a capability pass.

## Phase 1-Specific appendix

Authorization Surface Audit (7-route capability matrix, before/after/in-scope/callback-line/pinning-test) included in the report. Every cell independently confirmed — no unconfirmable route.

## Decision-gate note for the orchestrator

`requires_human_review: true` on rsh-1-review. Per the `pause-at-review-decision-gate` project feedback, present this APPROVE verdict and the L1 observation to the human for the APPROVE/REQUEST_CHANGES/REDO decision before advancing; do not pre-apply the two Section 3 template recommendations (they are enhancements for later phases, not remediation of this phase).
