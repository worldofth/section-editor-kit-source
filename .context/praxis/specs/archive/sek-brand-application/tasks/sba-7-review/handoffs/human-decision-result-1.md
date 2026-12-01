# Human Decision Result — sba-7-review: Phase 7 (Voice Pass)

Recorded at the human-decision gate, 2026-07-14. Decisions given verbatim by the human in the main conversation:

```
code: fix all
lessons: fix all
templates: fix all
```

## Decision 1: Code Findings

**REQUEST_CHANGES — scope: fix all** (every severity: H1, H2, M1, and any Low/advisory items in the report).

- H1 (High): three premium Playwright specs assert the old "Add Component" button name via regex locator (`kitchen-sink.spec.ts:390`, `spot-check-live-preview-fragment-update.spec.ts:279`, `spot-check-relational-dropdown-data-refresh.spec.ts:142`) — update to the new "Add a section" copy.
- H2 (High): `tests/e2e/free/migrations-per-page.spec.ts:384` hardcodes the old migration-toast copy — update to the new store-driven copy.
- M1 (Medium): sessions 027 and 028 falsely state spec.md has no Assumption Validation Log section (it has A1–A8) — correct both session files.
- All remaining findings in the report, including Low/advisory (L1/L2), are in scope: fix all.

Exit condition: both Playwright projects re-run green (full runs, not scoped dispatches — the scoped-dispatch blindness to by-value assertions is the root cause the review identified).

## Decision 2: Lessons

**Approve all** — every lesson recommendation in the review report's Section 2 (new lessons, weight adjustments, summary rewrites, deprecations, merges) is approved as written. Review-fix applies them inline.

## Decision 3: Template Catalogue

**Approve all** — every template catalogue recommendation in the review report's Section 3 is approved as written. Review-fix applies them inline.

## Routing

Decision 1 is REQUEST_CHANGES → the review-fix step runs next with this recorded scope. Scoping is DECIDED; review-fix must not re-ask. Decisions 2 and 3 approved items are applied by review-fix inline.
