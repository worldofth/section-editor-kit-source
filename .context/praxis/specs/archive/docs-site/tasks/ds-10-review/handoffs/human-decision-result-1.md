# Human Decision Result — ds-10-review: Phase 10

Recorded from the main-thread human-decision gate (orchestrator transcript).

## Decision 1 — Code / content findings

**Verdict: REQUEST_CHANGES — fix all.**

The human scoped this "fix all" with no explicit narrowing, so per the base template
this covers every severity including Low: M1, L1, L2.

- **M1 (Medium)** — premium `UsageIndexer::extractSections()` `__kind: "tabs"` mismatch
  causing Section-Usage / Mass-Migration to index zero rows against editor-saved posts.
  Lands in `section-editor-kit-pro` — outside the docs-site spec's normal edit surfaces.
  Review-fix should assess feasibility: fix it if it is genuinely fixable and gate-verifiable
  (the premium suite is part of `make test`); if a correct fix would require product-code
  work beyond a safe, tested change, report that plainly and re-carry rather than ship a
  risky under-tested product change.
- **L1 (Low)** — `spec.md:129,151` still enumerate the removed REST-endpoints page;
  reconcile the Reference enumeration with the shipped set.
- **L2 (Low)** — two ds-10-3 full-page admin captures (`premium-global-section-edit-nested`,
  `editor-global-section-field`) remain `selector: full`; tighten via agent-browser recrop
  with fixture isolation.

## Decision 2 — Lessons

**Verdict: Approve.** The reviewer recommended no lesson changes (no new lessons, no weight
changes, no deprecations). "Approve" ratifies that recommendation — nothing to apply.

## Decision 3 — Template catalogue

**Verdict: Approve T1, T2, T3.**

- **T1 (medium)** — Codify the `get box <selector>` → PIL-crop workaround and the
  `selector: viewport` manifest-local convention as the canonical recrop technique in
  `.context/praxis/RECIPE.md` (agent-browser has no native selector-scoped capture mode).
- **T2 (low)** — Pre-warn the capture-task static context that the live "Rebuild index"
  button indexes zero rows against editor-saved `_sek_data` (the M1 `__kind` mismatch) and
  that direct `wp-eval` seeding is the known-working path.
- **T3 (low)** — Note in the completeness-sweep / MDX-content guidance that prose-matching
  `rg` sweeps match per physical line, so a phrase spanning a source line-wrap can be missed;
  pair the regex sweep with an explicit-target-line list.

## Routing

REQUEST_CHANGES on Decision 1 + Approvals on Decision 3 → proceed to **review-fix**, then
documentation.
