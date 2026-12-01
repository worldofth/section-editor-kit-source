# Human Decision Result — ffr-3-review (Phase 3 parity audit)

Recorded from the main-thread human-decision gate. Three decisions, settled by the human.

## Decision 1 — Code Findings + Parity Audit

**Verdict: REQUEST_CHANGES — fix all** (human: "code: fix all").

Appendix A parity audit is CLEAN; the two findings are coordination-note register hygiene, not
schema defects. "Fix all" means every severity, low included. Scope for the review-fix step:

- **M1 (Medium)** — Restore the standing `init/SKILL.md` DRIFT-GUARD infra-mirror coordination note's
  description and origin tag. The ffr-3-1 carry-forward corrupted it: origin mis-tagged `[ffr-6-1]`
  (a not-yet-run task) and described as an `init/SKILL.md` "Phase 7"/"four sources" parity issue that
  does not exist in that file (cross-contaminated with the separate governing-spec note). Restore the
  real content (DRIFT-GUARD playground-infra mirrors, Files 1–5, Phase 7 / `ffr-7-1`) and correct the
  origin tag (e.g. `[ffr-1-1, re-carried]`). One-line edit to session-011 (and the ffr-3-1
  documentation-result coordination-note register if it carries the same corrupted text).
- **L1 (Low)** — Broaden the governing-spec residual-prose coordination note (note 3) to name **both**
  governing specs. It currently names only `frontend-framework/spec.md`;
  `frontend-quality-floor-and-budgets/spec.md` carries the same stale "four source" prose outside its
  § Data Models block. Keep it deferred to Phase 9 (`ffr-9-2`) but ensure the register entry names both
  specs so the QF residuals cannot slip.

AVL A4 closes to `Confirmed` (Appendix A CLEAN). The schema lock is sound; these are register
corrections that do not touch the schema.

## Decision 2 — Lessons

**Approve — no lesson recommendations** (human: "lessons ... approv").

No new lessons, no weight adjustments, no deprecations or merges. `cross-source-schema-parity`
(weight 5) and `enumerate-then-reconcile-for-completeness-contracts` (weight 3) both applied cleanly
at current weights; one clean application is insufficient to move a weight.

## Decision 3 — Template Catalogue

**Approve — both recommendations** (human: "templates: approv"). Applied inline by review-fix:

- **Rec 1 (medium)** — Fix the evaluator template's phantom Phase-P anchor-check grep pattern.
  `.context/praxis/templates/evaluator/prompt-markdown-only.md` (and any six-source parity briefing
  seeding the Phase-P anchor-check): replace the literal `rg -n 'anchored|any drift is a finding'`
  with a pattern matching the sources' actual phrasing (e.g.
  `rg -ni 'anchor to|any drift across the six sources is a finding'` or the looser `rg -ni 'anchor|drift'`).
- **Rec 2 (medium)** — Add a coordination-note carry-forward integrity check to
  `.context/praxis/templates/documentation/deviation.md` § the Coordination-Note Carry-Forward Register
  step (Step 3b): a re-carried (option-c) note must reproduce the origin session's description and
  origin tag verbatim (or be verified against the origin session before writing), plus a mechanical
  `rg` check that the named file actually contains the described drift.

## Routing

Decision 1 REQUEST_CHANGES → **review-fix step runs** (applies M1, L1, and both approved template
recommendations). Then documentation records the settled scope and the AVL A4 → `Confirmed` closure.
