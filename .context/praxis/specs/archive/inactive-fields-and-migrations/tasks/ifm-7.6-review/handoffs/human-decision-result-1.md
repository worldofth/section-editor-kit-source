# Human Decision Result — ifm-7.6-review (iteration 1)

Timestamp: 2026-05-19T19:30:00Z

## Decision 1 — Code Findings: REQUEST_CHANGES

The reviewer's recommended verdict was APPROVE; the human elected REQUEST_CHANGES to land the two Medium fixes in-pipeline rather than deferring.

- **M1 — fix.** Extract `parseHiddenInputWrapper` to a shared `tests/e2e/utils/` module. Reconcile the two subtly different definitions in the process (stricter wins; document the choice).
- **M2 — fix (option B).** Reconcile the `MigrationFailure.reason` divergence. PHP declares the constant, TS does not. "Option B" per the user means: bring TS into parity with PHP — declare the `'source-missing'` constant in the TS runner and emit it alongside the silent-skip (or replace the silent skip with the named-reason emission, matching the documented spec). Confirm cross-source parity holds.
- **L1 — skip.** `folder:` field drift across the six tasks. Defer.
- **L2 — skip.** Third `register_post_type` entry in the e2e mu-plugin. Defer.

## Decision 2 — Lessons: APPROVE ALL

- **L-rec-1 — Approve.** Author the new weight-4 lesson "cross-spec test helper duplication produces silent drift when producer shapes diverge". Detail file + index entry per the lessons system convention.
- **L-rec-2 — Approve.** Weight-5 reinforcement on `section-callsites-must-mirror-reconciliations-recursive-descent`. No file change required beyond surfacing the Phase 7.6 evidence in the detail file's "evidence" section if one exists.
- **L-rec-3 — Approve.** Summary rewrite of `cross-source-schema-parity` to broaden scope from runners-only to "any cross-language algorithmic mirror". Update both index summary and detail file body.

## Decision 3 — Templates: APPROVE ALL

- **T-rec-1 — Approve.** Promote three-outcome-categorisation pattern (from ifm-7.6-3 architectural-question.md / ifm-7.6-5 robustness-target.md) to a shared composition template.
- **T-rec-2 — Approve.** Add cross-spec helper divergence detection audit to `templates/evaluator/prompt.md` Phase 3.
- **T-rec-3 — Approve.** Add Playwright selector-discovery pre-flight guidance to `templates/generator/general.md`.
- **T-rec-4 — Approve.** Surface commit-type selector guidance in `templates/documentation/standard.md`.

## Routing

Decision 1 = REQUEST_CHANGES + Decision 2/3 entries → proceed to review-fix step. Review-fix scope:
- Code fixes: M1, M2 (option B). Skip L1, L2.
- Lessons: L-rec-1 (author), L-rec-2 (acknowledge evidence in detail file if present), L-rec-3 (summary + detail rewrite).
- Templates: T-rec-1 through T-rec-4 (all).

## Out-of-Scope Items Surfaced During Decision (carve to Phase 7.7)

The human surfaced three new issues during decision-making that are NOT to be folded into ifm-7.6 review-fix. They will be carved into a new Phase 7.7 via lightweight create-tasks after ifm-7.6 closes:

- **Bug A — Mass-migration UI: missing content-type dropdown.** ifm-7.5-3 introduced a section-handle Select replacing the free-text input. The equivalent content-type dropdown was never added; mass-migration content-type rules still rely on free-text input. Pair with Bug B (likely shared root cause — content-type registry not surfaced to the mass-migration UI).
- **Bug B — Mass-migration content-type path search returns "no migrations found for main".** Path-based migrations within a content type work correctly in the React app (per user testing on a live content type). The mass-migration runner reports "no migrations found for main" when the same rule is applied at the mass scope. Likely the same content-type registry gap as Bug A, or a path-resolution divergence between React reconcile and mass-migration runner for content-type-scoped rules.
- **Bug C — InactiveFieldsPanel `last:border-b-0` regression.** The accordion's last item is missing the `border-b-0` modifier again. ifm-7.5-5 previously addressed this cosmetic. Either the fix regressed, or a different surface inside InactiveFieldsPanel is affected. Triage scope before carving.

These three bugs are intentionally OUT OF SCOPE for ifm-7.6 review-fix. They will be authored as Phase 7.7 tasks (ifm-7.7-1, ifm-7.7-2, ifm-7.7-3) via lightweight create-tasks once ifm-7.6 review and documentation complete and the spec is in a clean state.
