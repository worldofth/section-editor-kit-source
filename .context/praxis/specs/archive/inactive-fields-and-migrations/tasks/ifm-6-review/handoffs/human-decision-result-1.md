---
decision_1_verdict: REQUEST_CHANGES
decision_1_scope: fix-all-five-mediums
decision_2_verdict: approve_all
decision_3_verdict: approve_all
timestamp: 2026-05-15T00:00:00Z
---

# Human Decision — Phase 6 Review

## Decision 1: Code Findings — REQUEST_CHANGES

Fix all five Medium findings:

- **M1** — Remove dead `preview_only` branches from React island (`MassMigrationPage.tsx`) now that ifm-6-3's server contract returns `applied: true`. Refactor cross-task contract shift cleanup.
- **M2** — Refresh Playwright Test 4 Layer 1 assertion to target the `applied: true` response shape (not the dead `.wce-mass-migration__preview-only-banner` selector). No pass-by-fallthrough.
- **M3** — Update spec.md's Assumption Validation Log row A2 from `Pending` to `Confirmed` (save_post bypass strategy validated by Phase 6).
- **M4** — Option 1 (infrastructure fix): wire the `wpce/theme_directory` filter for migration endpoints in Bootstrap.php so the committed `tests/e2e/fixtures/sections/mass-migration-test.yaml` is actually consumed. Do NOT delete the fixture.
- **M5** — Clarify the apply handler docblock to distinguish single-rule vs full-list scope.

Appendix verdicts (from review report, unchanged): A=PASS, B=PASS, C=PASS, D=FAIL (A2 pending — M3 closes it), E=PASS.

## Decision 2: Lessons — APPROVE ALL

Apply every lesson recommendation as written in Section 2:

- KEEP `mysql-temporary-table-reopen` at weight 2 (no change)
- CONFIRM `bundle-rebuild-precondition-for-typescript-regressions` at weight 5 (no change)
- SHARPEN `playwright-spec-multi-layer-assertion-shape` (weight 4) with a "contract-shift refresh" sub-clause — evidence M2
- STRENGTHEN `refactors-replace` (weight 3) at the cross-task contract-shift boundary — evidence M1
- KEEP `wp-cross-plugin-hook-contract` at weight 3 (no change)
- AUTHOR new lesson `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2 or 3, reviewer's call) — distilled from M1 + M2; pre-empt now given Phase 7 will likely repeat the shape

## Decision 3: Template Catalogue — APPROVE ALL

Apply every template recommendation as written in Section 3:

- ADD `templates/generator/rest-endpoint-php.md` (priority medium — 2 confirmed use cases)
- ADD `templates/generator/scale-test-php.md` (priority low — 1 use case, but author per approval)
- EXTEND `templates/documentation/deviation.md` with "Write-strategy / hook-bypass deviation shapes" section
- ADD `templates/generator/integration-sites-multi-surface.md` (priority medium — Phase 7 will repeat the shape)
- UPDATE `templates/generator/react-component.md` to reference the contract-shift refresh sub-clause of `playwright-spec-multi-layer-assertion-shape`
- UPDATE `wp-cross-plugin-hook-contract` lesson detail with constructor-injection sub-pattern paragraph (constructor-injected dependency direction unchanged from action-typed-registry alternative)

The `templates/evaluator/php-cross-source-parity.md` placeholder is flagged for `ifm-review-full` per the review report; out of scope for this review-fix.

## Routing

All three decisions feed a single review-fix step. The review-fix agent should:
1. Apply M1–M5 code fixes (with iteration limit handling per the prompt)
2. Apply all lesson index + detail edits
3. Apply all template catalogue additions/updates
4. Write a single handoff summarising what changed

Verdict cascade: REQUEST_CHANGES → review-fix step runs next.
