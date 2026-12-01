# Handoff — mf-2-review (Phase 2 Review)

**Task:** mf-2-review — Phase 2 review (Categories 1–2 definitions & corpora)
**Type:** review
**Recommendation:** APPROVE
**Report:** `.context/praxis/specs/marketing-framework/reviews/phase-2-review.md`
**Requires human review:** true (present findings and wait for APPROVE / REQUEST_CHANGES / REDO per the review-decision gate)

## Verdict

**APPROVE.** Zero Critical / High / Medium findings. One Low observation (a defensible design choice carried forward as a Phase-4 awareness note, not a change request). Every mechanical contract reconciled with zero drift, independently re-run.

## What was reviewed

- **Deliverables:** 9 framework definitions (`.frameworks/marketing/templates/frameworks/`) + 9 question corpora / 62 questions across 44 lenses (`.frameworks/marketing/templates/questions/`).
- **Tasks:** mf-2-1 (definitions, held id-finalisation authority — not exercised, no File-1 backport) and mf-2-2 (corpora). Both `validations: []` (markdown/YAML-only phase); standard product validation suite correctly recorded N/A.
- **Base template:** `.context/praxis/templates/review/phase-review.md` — three-section spine + four pre-spine headers + two phase-specific appendices, honoured verbatim.

## Independent mechanical audit results (all PASS, re-run — did not trust evaluator passes)

- **Schema parity (Appendix A):** 9 definitions × exact 5-H2 spine; 9 indexes × exact 4 hyphenated top-level keys; 62 detail files × exact 4-H2 spine, zero frontmatter; 62 question entries × exact 6-key shape (uniform weight 3 / status active).
- **Anti-grep:** donor/underscored keys (`framework_id`, `coverage_lenses`, `total_questions`, `weight_scale`) = 0 hits both trees. Portability sweep (project ids, `sek`, tooling strings) = 0 hits both trees.
- **Registry three-way match:** 9 definition filenames = 9 registry id/file pairs = 9 corpus dir names, byte-exact. Id-backport site recorded NOT TRIGGERED and verified as genuinely untriggered (registry unchanged from Phase 1 seed, matches on-disk).
- **Lens reconciliation (Appendix B):** all 9 frameworks — corpus lens set = definition lens set, every question lens in set, every lens ≥1 question. Sizing 8×7 + 1×6, all within 6–10 band (race-structuring 6 justified by its 4-lens map). Zero orphan `file:` pointers.
- **Contract content:** capacity cost table + envelope arithmetic (`capacity-envelope.md`) and referral figures + placement key (`tactical-mandate.md`) match spec.md line 20/119 verbatim. All Consumes paths verified live; hard/soft postures correct (discovery hard, brand soft).
- **A3 discipline:** all 62 question H1 texts platform-neutral; channel words only as body illustrations; no hard platform brand name anywhere.
- **Other:** RACE strictly 4-stage everywhere (Plan-stage dissolution language only); no "content cluster"/pillar leakage into Phase 2 (Category 4 owns those); no debt-ledger framing; conversion-hub carries workshop framing (Phase-1 L2 fix intact); source citations honest and accurate.

## The one Low finding

**L1 — conversion-hub.md is the only definition with no hard-gate Consumes entry** (two soft gates only). Schema-legal and defensible (it's a strategy workshop downstream of positioning; foundation hard-gate is enforced at subject entry, not per-framework). Recommendation: note for the Phase 4 runner author to confirm the subject-level foundation gate is the enforcement point. No Phase-2 edit required.

## Section 2 (lessons) & Section 3 (templates) summary

- **Lessons:** all prescribed lessons (`cross-category-schema-parity-via-predecessor-read` ×2, `spec-assumption-verification`, `two-pass-acceptance-audit` ×2, plus `three-layered-portability-discipline`) applied and confirmed by code evidence. No new lessons, no weight changes.
- **Templates:** two recommendations — (medium) capture the recurring reshape of `generator/general.md` into a static-content-authoring brief as a first-class template (now 4 tasks: bcf-2-1, mf-1-2, mf-2-1, mf-2-2, and Phase 3 will repeat it); (low) record the two-appendix schema-anchor review pattern in `review/phase-review.md` reuse guidance.

## Suggested next action

Present the APPROVE verdict and the L1 note to the human at the review-decision gate. On APPROVE: mark mf-2-review `status: passed` in `tasks/index.yaml`, record the review session, and unblock Phase 3 (mf-3-1). No review-fix cycle is needed. Optionally file the two Section-3 template recommendations as backlog for later action.
