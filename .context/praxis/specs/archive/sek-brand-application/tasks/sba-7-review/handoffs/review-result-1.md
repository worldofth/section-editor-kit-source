# Review Result Handoff — sba-7-review (Phase 7: Voice Pass)

## Verdict

**REQUEST_CHANGES**

Report: `.context/praxis/specs/sek-brand-application/reviews/phase-7-review.md` (first review; no prior phase-7 report).

## One-line

The voice work is strong on substance, but the phase exits with a **red Playwright gate**: four e2e specs assert Phase-7-changed strings and were not updated in lockstep. Under `test-failures-never-out-of-scope` (weight 5) a red phase-exit gate cannot pass.

## Findings summary

- **H1 (High)** — Three premium e2e specs locate the add-section button by its pre-rename text `getByRole('button', { name: /add component/i })`: `kitchen-sink.spec.ts:390`, `spot-check-live-preview-fragment-update.spec.ts:279`, `spot-check-relational-dropdown-data-refresh.spec.ts:142`. sba-7-1 renamed the label to "Add a section", so the locator matches nothing. All three fail deterministically in an isolated premium run. Fix: locators → `/add a section/i`.
- **H2 (High)** — `tests/e2e/free/migrations-per-page.spec.ts:384` hardcodes the pre-rewrite migration-failure toast: `'Migration failed: target path \`nonexistent_path\` does not exist in the current config.'`. sba-7-2's straggler rewrite changed it to "target field … isn't in the current config, so the value stays where it was." Vitest lockstep was done; the e2e spec was missed. Fix: update line 384 to the new copy.
- Shared root cause: both tasks scoped/skipped their Playwright dispatch by diff-touched spec files + source-form `rg -F` literals; a string change breaks specs that assert the string by value (regex locator / concrete-arg literal) but are not themselves edited. This is exactly the Appendix-D "stale assertion surviving the scoped dispatches" case.
- **M1 (Medium)** — sba-7-2 sessions 027 and 028 falsely state spec.md "has no Assumption Validation Log section" (it has A1–A8). Impact nil this phase (no assumption row closes; voice pass is copy-only), but the false premise can propagate to Phase 8's doc step, which must engage A6/A7. Fix: correct the two sessions' AVL-audit lines. (session-026 handled it correctly.)
- **L1** — sba-7-2 task-index `deviations` array (2 rows) diverges from handoffs (6 rows); the load-bearing `cannotSaveAlert` Phase-8 observation nonetheless survives into session-028:146 — not a dropped observation.
- **L2** — `formatFailureReason` default branch returns raw reason code (forward-compat, unreachable in v1); acceptable, noted for future reason-code additions.

## Validation gate results (full set, this review's phase-exit proof)

All green EXCEPT Playwright:
- type-check, lint, lint:config, lint:config:field-types, check:schema, check:tokens → PASS
- Vitest 131 files / 2053 tests → PASS
- build:free, build:premium → PASS
- PHPUnit `make test`: free 467 (1 baseline skip), premium 261 → PASS
- CLI 6 files / 51 tests → PASS
- **Playwright spot-check-free: FAIL** (24 passed / 1 failed / 2 skipped — H2)
- **Playwright spot-check-premium (isolated): FAIL** (30 passed / 3 failed — H1)
- Note: a concurrent run of both projects showed 4 extra premium failures (net::ERR_NETWORK_CHANGED, rest_no_route 404, mu-plugin teardown) that were Docker-contention artifacts and did not reproduce in isolation. The 4 real failures (H1×3, H2×1) reproduce deterministically.

## What passed independent verification (no findings)

- Independent 6-pattern re-sweep over the ten stores + straggler (Appendix B): all reconcile; ddp-05 "Add a section" exact; unhyphenated "Post Types" incl. "Post Types Directory"; WCE/hype/JSON.stringify all exit 1; only the three recorded glyph rows remain.
- Wire-contract containment (Appendix C): scope-kind union, REST route, response key, query params, CSS fragments, menu slug all byte-unchanged; orphan-key sweep exit 1; `validateRule()` defaults + `rule.message ??` precedence intact; ValidationContext absent from diff; functional tier gained no ceremony.
- Voice spot-read (Appendix A): 8-row stratified sample all PASS; no named-rule violation. Truthfulness trace confirmed "so the value stays where it was" against `runner.ts::migrateAfterReconcile` (appendFailure→continue, no source deletion on failure) and `cannotSaveAlert` blocking against `SaveValidator.tsx:60` (preventDefault). The Phase-8 `cannotSaveAlert` observation is preserved for sba-8-1.

## Recommended next step

Run review-fix to address H1, H2, M1 (L1/L2 advisory): update the four specs' locators/literals to the new copy, correct the two sessions' AVL lines, then re-run both Playwright projects to green and re-review. REQUEST_CHANGES, not BLOCK — no shipped behaviour, copy, or wire contract is wrong; the defect is un-updated tests and the red exit gate.

## Orchestrator note

Per the standing rule, present these findings at the human-decision gate and WAIT for APPROVE / REQUEST_CHANGES / REDO. Do not pre-apply any fix, including the trivial spec-literal updates.
