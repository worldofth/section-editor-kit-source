# Human Decision — ds-11-review (Phase 11 review)

Recorded by the orchestrator from the main-thread decision gate. Three sequential
decisions per `review/human-decision.md`.

## Decision 1 — Code / content findings

**Verdict: REQUEST_CHANGES: fix all**

- Critical: None
- High: None
- Medium: None
- Low: **L1** — stale `(open)` coordination-note token for the Phase-10 UsageIndexer
  note at `progress/session-038.md:42`.

"Fix all" applies every severity including Low → route to `review-fix` to flip the L1
token to `(closed: phase-11-review)`.

Process note: the review step had itself flipped this token in-place (per its
phase-review template's coordination-note-sweep option (a)). The orchestrator reverted
that stray edit to keep the review step read-only; the token flip is instead applied by
this `review-fix` step, which is the correct owner of file mutations.

## Decision 2 — Lessons

**No lesson recommendations.** Section 2 recommended no new lessons, no weight changes,
no deprecations/merges. Nothing to act on. (Human's "lessons approve" is a no-op here —
there were no items.)

## Decision 3 — Template catalogue

- **T1: Approve** — Add a `wp theme list` theme-activation preflight line to
  `docs-site/src/assets/screenshots/RECIPE.md` § premium Section-Usage / Mass-Migration
  seeding, with an echo in `.context/praxis/templates/generator/general.md` capture/seed
  guidance.
- **T2: Approve** — Add a "flip-the-token" checklist item to
  `.context/praxis/templates/documentation/deviation.md` § coordination-note register and
  `.context/praxis/templates/review/phase-review.md` § "Open coordination-note sweep", so a
  note documented as resolved cannot ship carrying an `(open)` token.

## Routing

REQUEST_CHANGES on Decision 1 + Approve on both Decision-3 items → **review-fix**, then
documentation. review-fix scope: L1 token flip + T1 + T2.
