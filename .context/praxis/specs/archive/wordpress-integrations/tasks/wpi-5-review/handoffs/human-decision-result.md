# Human-Decision Result — wpi-5-review

**Decided by**: human (tomh) during /praxis work-next session
**Timestamp**: 2026-05-22

## Review verdict received

Reviewer recommended: **APPROVE**

Six findings recorded:
- M1: `bootstrapApiFetch` happens inside `initSectionEditors()` (defensive hygiene)
- M2: `useContentSearch` deletion + LinkField extension not in spec Requirements list
- M3: wpi-5-4 Obs C refetchOnWindowFocus never live-demonstrated
- L1: `wp.apiFetch.nonceMiddleware` exposed as global by `@wordpress/api-fetch`
- L2: Screenshot filename mismatch in wpi-5-4 generator report
- L3: `LinkField.tsx` retains pre-existing `useEffect`/`useRef` pattern

## Human decisions

Per-finding disposition:
- **M1 (F1): fix**
- **M2 (F2): accept**
- **M3 (F3): fix**
- **L1 (F4): accept**
- **L2 (F5): accept**
- **L3 (F6): accept**

Lesson recommendations: **approve all** (two weight bumps + one new lesson).
Template recommendations: **approve all** (react-component.md vi.hoisted, bootstrap-architecture.md api-fetch property-access).

## Process observation surfaced by human

The human flagged that **the phase-5 review (and phase-4 before it) drifted from the canonical template format** that phase-1, phase-2, and phase-3 followed. Specifically: phase-5 opened directly at Section 1 with no Summary / Changes Overview / Validation Results / What's Good headers, used `F-N` continuous numbering instead of `C/H/M/L` severity prefixes, and collapsed Section 2 + Section 3 sub-headers into running prose. Phase-4 had the same drift. Phase-5 inherited it because the phase-5-review task prompt cited "Phase 4's wpi-4-review/review/prompt.md as the worked example" — propagating the drift forward.

This is itself a Recommendation 3 in Section 3 of the rewritten review: update the canonical phase-review template with explicit enforcement clauses for the pre-spine headers and sub-header structure, so the next phase (Phase 6) cannot inherit drift.

## Outcome

Proceed to review-fix step. Apply M1 + M3 fixes, all lesson + template approvals, and rewrite phase-5-review.md to match the canonical template format. After review-fix completes, dispatch documentation step and commit.
