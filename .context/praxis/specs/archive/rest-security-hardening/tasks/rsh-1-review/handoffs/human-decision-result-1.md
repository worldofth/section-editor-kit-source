# Human Decision Result — rsh-1-review (iteration 1)

Recorded from the main-thread decision gate. The orchestrator presented the
Phase 1 review's three decision gates; the human responded "fix low" and
"approve lessons and templates".

## Decision 1: Code Findings — REQUEST_CHANGES (scoped to L1)

- **Critical:** None
- **High:** None
- **Medium:** None
- **Low:** L1 — two `manage_options` idioms coexist in the pro `RestController.php`:
  the pre-existing inline `$manageOptionsPermission` closure (~line 266,
  migrations/rebuild) and the new shared `manageOptionsPermission()` method
  (~line 701, global-section writes).

**Verdict: REQUEST_CHANGES.** Human explicitly scoped the fix to L1 ("fix low").
Remediation: unify the two `manage_options` idioms — route the migrations/rebuild
closure through the shared `manageOptionsPermission()` method so a single seam
governs all `manage_options` routes in the pro controller. Preserve existing
behaviour exactly (both already require `manage_options`); this is a
consolidation, not a capability change. Re-run `make test` (both suites) after.

Authorization Surface Audit appendix: confirmed — exactly three writes raised
(create/update/delete), four reads/clipboard/render-content untouched, every
half tested. No unconfirmable row.

## Decision 2: Lessons — APPROVE

Section 2 reported no new lessons and no weight/summary/deprecation/merge
changes — only confirmations that `premium-suite-default-test`,
`acceptance-criteria`, and `test-failures-never-out-of-scope` were applied and
effective. Human approved. Nothing to edit in the lessons index (confirmations
only); no lesson-file writes required.

## Decision 3: Template Catalogue — APPROVE (apply both)

Human approved the two Section 3 recommendations. Apply both inline to
`.context/praxis/templates/evaluator/prompt.md`:

1. **Config-gate-closed-for-all-checkpoints recovery** — prescribe the temporary
   theme-switch → run → restore recovery as the expected move when the config
   gate (theme must ship `global.yaml`) blocks *all* browser checkpoints, not
   just the negative one.
2. **Nonce-vs-capability 403 distinction** — for direct-fetch negative-role REST
   checks, obtain the nonce via `admin-ajax.php?action=rest-nonce` and assert
   body `code === rest_forbidden`, so a `rest_cookie_invalid_nonce` 403 cannot
   masquerade as a capability pass.

## Routing

Decision 1 REQUEST_CHANGES + Decision 3 Approve (both) → run the **review-fix**
step: apply the L1 code consolidation AND the two evaluator-template edits, then
validate. Decision 2 is confirmations-only (no edits). After review-fix,
proceed to documentation.
