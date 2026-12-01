# Human-Decision Result — srf-review-full (Full-Spec Review)

Recorded from the main-conversation decision gate. The full-spec review verdict was APPROVE; the human overrode Decision 1 to REQUEST_CHANGES (fix all findings) so every Low is remediated before closure, and approved the Decision 2 / Decision 3 recommendations as-is.

## Decision 1 — Code Findings: **REQUEST_CHANGES (fix all)**

Route to review-fix. Address every finding across all severities (no Low skipped):

- **L1 — A5 durable disposition.** Write the AVL row A5 to `Confirmed` in `spec.md` (this review dispositioned A5 via the proportionate-coverage audit). Must land before `srf-final` migrates the spec. `spec.md`-only edit → no mechanical gate required for this item alone.
- **L2 — getter `WP_DEBUG`-false branch never executed under test.** Close the residual coverage gap: introduce a test seam (injected debug flag / extracted predicate) so the non-throwing `error_log` + key-sentinel production branch is exercised, not only the throwing arm. Touches PHP source/tests → the review-fix MUST re-run `make test` (both suites) and `make check-pot`.
- **L3 — composer-alias `make-pot` timestamp non-normalisation.** Normalise `POT-Creation-Date` on the `composer make-pot` path in both plugins (pin the same `1970-01-01` sentinel the Makefile / `bin/generate-pot.sh` path uses) so a contributor regenerating via the composer alias sees no spurious timestamp churn. If this touches the committed `.pot` bytes, re-run `make check-pot` (and `make test` if any PHP/test touched).

Load-bearing certifications at HEAD all PASS (Appendix A both-suite gate; Appendix B `.pot` msgid-set net-zero both domains; Appendix C guard-integrity + aggregate-zero + loud getter; Appendix D floor headers + six phase reviews + spec still in `active.yaml`). Live-regression sidebar: N/A (PHP-layer refactor, no browser gate at any phase).

**Post-fix gate:** because the review-fix touches PHP source/tests (L2) and possibly `.pot` (L3), re-run `make test` (both suites) and `make check-pot` and report results. A re-review is warranted after remediation before `srf-final`.

**Hard constraint:** review-fix MUST NOT perform the `active → completed` migration — that is `srf-final`'s job.

## Decision 2 — Lessons: **APPROVE (both as recommended)**

- New "strict-getter non-throwing production branch escapes the test bootstrap" candidate → **flag, do not author now** (index only if a second instance repeats). No new lesson file this spec.
- `schema-generation-invariant` (w3) → **optional summary broadening** to name the `bin/generate-pot.sh` shell-generator instance; no weight change (already recommended by the Phase 6 review). Apply the summary edit in the lesson index.
- No weight adjustments; no deprecations/merges.

## Decision 3 — Template Catalogue: **APPROVE (all three as recommended)**

1. (med) `templates/generator/refactor.md` § Registry-Reshape Sub-Variant — cite predecessor handoff via `handoffs/index.yaml` lookup, not a literal iteration-suffixed path.
2. (low) `templates/evaluator/prompt.md` § completeness-sweep — note that a registry documenting its own `get()` in its docblock inflates the raw `Strings::get(` count above the call-site count.
3. (low) `templates/evaluator/prompt.md` § scope-containment allow-list — name a lesson-mandated factored artefact as an allowed deliverable, not scope creep.

## Routing

Decision 1 REQUEST_CHANGES → review-fix runs with the scope above (all three code findings + the approved Decision 2 lesson-index edit + the three approved Decision 3 template-catalogue edits). After review-fix reports green gates, proceed to documentation, then `srf-final`.
