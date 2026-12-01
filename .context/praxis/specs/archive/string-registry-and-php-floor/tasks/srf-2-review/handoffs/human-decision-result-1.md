# Human Decision Result — srf-2-review (Phase 2)

Recorded from the main-conversation decision gate. Review report under evaluation: `handoffs/review-result-1.md` (`reviews/phase-2-review.md`). Reviewer verdict: REQUEST_CHANGES.

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES — fix all.**

Scope: every finding, all severities.
- **M1 (Medium)** — missing greppable `COORDINATION-NOTE (open):` token for srf-2-2's deferred make-pot audit warnings. Fix: emit the token in `session-005.md` so Phase 4/5/6 review sweeps surface the deferral.
- **L1 (Low)** — composer `make-pot` script does not normalize the `POT-Creation-Date` timestamp (only the Makefile target does), a latent false-positive-staleness trap for srf-6-1's `check-pot`. Fix: normalize the timestamp in the composer script (or make it delegate to the Makefile target's normalization path).

Route: → review-fix runs.

## Decision 2 — Lessons

**Verdict: Approve.**

No new lesson recommendations from the review. Prescribed lesson `schema-generation-invariant` (srf-2-2) confirmed applied. Nothing to add to the lessons index.

## Decision 3 — Template Catalogue

**Verdict: Approve — apply both template sharpenings the reviewer recommended in Section 3.**

1. Make the `COORDINATION-NOTE (open):` token **mandatory** in the documentation template whenever a session's prose names a later phase as owning a follow-up fix.
2. Add a warning to the convention-doc authoring guidance against embedding backticked task-id tokens (`srf-N-M`) in convention docs (the no-build-archaeology criterion).

review-fix applies these template-catalogue edits inline.

## Routing summary for review-fix

- Fix M1 + L1 (all code findings).
- Apply the two Section-3 template-catalogue edits.
- No lesson-index edits.
