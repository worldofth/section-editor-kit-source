# Human Decision Result — sba-8-review Phase 8 Gate (iteration 1)

- **Date:** 2026-07-14
- **Presented:** review verdict (APPROVE recommendation), findings M1 + L1–L4 with appendix verdicts, one lesson recommendation, two template-catalogue recommendations.

## Maker's verbatim response

```
code: M1 needs to be fixed, we should only be using our sek colours not tailwind colours
fix all low

lessons: approve changes
templates approve changes
```

## Decision 1 — Code Findings: REQUEST_CHANGES

Scope (DECIDED — review-fix must not re-ask):

- **M1 — FIX.** The maker's direction: "we should only be using our sek colours not tailwind colours." Retone `src/components/fields/FieldRenderer.tsx:382`'s "field type not available in this build" banner off Tailwind stock `amber-500`/`amber-50`/`amber-800` onto SEK semantic colour tokens (the review's suggested idiom: the existing `outline`/`muted-foreground` "unavailable/disabled" treatment used elsewhere). This resolves the live I6 violation rather than accepting A7 Challenged as final. Downstream records that state A7 is unremediated at HEAD (AVL row, brand-file amber passages' "remains unfixed" framing, closure-audit observation) must be reconciled to the post-fix reality as part of this fix.
- **L1 — FIX.** Re-label A7's AVL outcome from non-canonical "Challenged" to the canonical vocabulary (review suggests "Refined"), keeping/adjusting the outcome text to stay accurate once M1's retone lands.
- **L2 — FIX.** Resolve the `session-020.md` documentation debt: update the historical field-edge account to reflect the maker-confirmed arena unification (or add the forward-pointer to `brand-verification.md` Section 3) — "fix all low" authorises the update.
- **L3 — FIX.** Correct `closure-audit.md`'s git-status enumeration sentence to mention the modified `tasks/sba-8-2/handoffs/index.yaml` path.
- **L4 — FIX.** Correct `session-031.md`'s Principle 1 / one-primary-per-surface conflation.

"Fix all" means every severity listed above; no finding is deferred.

## Decision 2 — Lessons: APPROVE

- ADD new lesson, weight 2, category testing (or process per catalogue convention): **Playwright concurrent-dispatch race against shared Docker containers** — `tests/e2e/shared/global-setup.ts` unconditionally force-recreates both `php_fpm` containers; concurrent Playwright processes collide producing false-red (`ERR_NETWORK_CHANGED`, closed browser context, spurious 404). Dispatch this repo's Playwright projects sequentially. Evidence: sba-8-2 generator hit it; evaluator pre-empted it; closure-audit Out-of-scope #3.

## Decision 3 — Template Catalogue: APPROVE (both)

1. Catalogue NOTE (not a new template): reference the sba-8-1 manifest as the worked example of an `audit-with-human-gated-write-back` five-step pipeline shape; promote only on a second instance.
2. Evaluator-template Playwright-dispatch note: one-line sequential-dispatch caution, pointing at the new Decision 2 lesson.

## Routing

Decision 1 = REQUEST_CHANGES → review-fix step runs next with the scope above. Approved Decision 2 and 3 items are applied inline by review-fix.
