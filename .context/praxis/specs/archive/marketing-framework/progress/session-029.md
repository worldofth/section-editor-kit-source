# Session 29: Phase 7 Review Documentation — Corpus Evolution

**Date:** 2026-07-22  
**Task:** mf-7-review  
**Status:** passed

## Summary

Phase 7 review evaluated the marketing framework's trailing corpus-evolution tier: two new routes (`category-retrospective` and `review-questions`) adapted from brand donors. The review verdict is **APPROVE** with no code findings at any severity. Both routes are faithful, correct adaptations with deliberate re-keyings genuinely applied, gate contracts intact, and zero residual donor vocabulary. Review-fix applied two low-priority template catalogue improvements (T1 and T2 per Section 3). The phase boundary advances to Phase 8 (behavioural validation).

## Review Findings

**Critical, High, Medium, Low:** All empty. No code findings at any severity.

The review's independent audit confirms:

- **Adaptation fidelity:** mf-7-1's two re-keyings (assumption-tag inventory over logic-treatment; three-namespace provenance over foundation-only) match spec Data Models exactly. mf-7-2 is a clean substitution with one deliberate divergence (verbatim-carried provenance marker) correctly handled, no cross-contamination.
- **Schema parity:** Questions-index / question-detail / framework-detail mutation schemas verified byte-for-byte against init File sources (5/6/2) and runner Element 3. Cross-sibling reconciliation confirms the shared surfaces match with only the expected, deliberately-handled marker distinction.
- **Portability & residue:** Portability grep (project identifiers) → zero hits in both deliverables. Adaptation-completeness `brand`-census: 10 legitimate lines in mf-7-1 (all reconciled: brand-artefact prefix class a, soft-gate consumption class b, and three task-mandated re-keying disclosure sentences) and 0 in mf-7-2. Brand-corpus residue anti-greps (logic-treatment-tags, verbal/visual as categories, framework-specific terms, underscored keys) → zero hits in both.
- **Gate contracts:** mf-7-1 carries exactly 3 retrospective-phase gates with Phase 2→3 approval anchor. mf-7-2 per-operation four-phase gates on all three operations (Add / Update / Retire-or-Merge) with Phase 2→3 approval present. No gate collapsed, no subagent dispatch.
- **Subject-scope (mf-7-2):** `subjects/` appears only in three negation-prose scope-violation statements; no subject read or write path. The subject-agnostic invariant holds hard — no Critical leak.
- **History mandate:** Both routes enforce "No mutation without a history entry." mf-7-1 lines 265/334; mf-7-2 lines 318/351.
- **Asymmetric commit disciplines:** mf-7-1 carries Element 4 (single narrow commit covering mutations + synthesis, hash surfaced at close). mf-7-2 carries no commit element, correctly mirroring its donor.
- **Coordination notes:** Phase 7 registered zero open coordination notes; the base-step-9 sweep found only mechanism-description prose and prior-phase closure records.

## Human Decisions

**Decision 1: Code Findings — APPROVE**

No findings at any severity routed to review-fix. The human approved all zero code changes. Both Phase 7 SKILLs remain untouched by review-fix.

**Decision 2: Lessons — No changes**

No lesson recommendations. `cross-category-schema-parity-via-predecessor-read` (w4) held correctly across mf-7-1 and mf-7-2, exercised with the latest-predecessor-wins clause. No new lessons recommended, no weight change.

**Decision 3: Template Catalogue — Approve T1 and T2**

Both low-priority template recommendations approved and applied inline by review-fix:
- **T1:** `.context/praxis/templates/evaluator/prompt-markdown-only.md` — Added "standing fourth legitimacy class" for task-mandated re-keying disclosure sentences (not covered by the three named classes). Allows evaluators to confirm such sentences against the generator prompt rather than treating them as residue.
- **T2:** `.context/praxis/templates/generator/session-skill.md` — Added Grep-Census Count Semantics guidance: when directing a generator to produce a `rg -n` census, specify count semantics explicitly (count matching lines, not total substrings). Prevents the arithmetic drift observed when mf-7-1 reported "eleven lines" vs live grep's 10.

**AVL Status:** No row moved. A3 (shared corpus per repeatable workshop) and A7 (hard-discovery / soft-brand gate posture) are touched by both routes but their closing evidence is Phase 8's behavioural surface. Both correctly remain `Pending`. No AVL ratification required.

## Remediation Applied

**Code fixes:** None (Decision 1 APPROVE — zero code findings).

**Template catalogue:** Two prompt-infrastructure edits applied by review-fix:
1. T1 added a H2 subsection at line 225 of `evaluator/prompt-markdown-only.md` naming the standing fourth legitimacy class and citing mf-7-1 origin.
2. T2 added a H2 section at line 159 of `generator/session-skill.md` directing count semantics for grep-census reporting and citing mf-7-1 origin.

Both edits are in-place guidance additions to existing template files. No template files were created, renamed, removed, or had their purpose changed. The composition-diagram catalogue was reviewed; no updates needed (both files remain at their documented subsections and Template Reference entries).

**Progress bookkeeping:** review-fix recorded session-028 at `.context/praxis/specs/marketing-framework/progress/session-028.md` (type: review-fix) and updated `progress/index.yaml`.

## Deferrals

None. No findings were deferred; no open coordination notes were carried forward.

## Follow-On Tasks

None. No follow-on work was flagged. The phase boundary advances cleanly to Phase 8.

## Lessons Applied

No lessons were applied during this documentation step (review-fix applied none; Decision 2 recommended none). The one prescribed lesson — `cross-category-schema-parity-via-predecessor-read` — held correctly across both routes and was already documented in the mf-7-1 and mf-7-2 session entries.

## Validation

**Appendix A — Adaptation-Completeness Audit (`brand`-census):**

mf-7-1 `rg -n 'brand'` → 10 matching lines, all reconciled (6 legitimate classes a/b + 4 task-mandated re-keying disclosure). mf-7-2 `rg -n 'brand'` → 0 hits (subject-agnostic, no artefact surface). Brand-corpus residue anti-greps: 0 hits in both. **PASS.**

**Appendix B — Schema-Parity & Cross-Sibling Reconciliation:**

Questions-index / question-detail / framework-detail schemas re-verified against canonical init sources (Files 5/6/2) and runner Element 3. All surfaces match byte-for-byte. mf-7-2's two-source read (brand donor + landed mf-7-1) exercised latest-predecessor-wins clause correctly. The one deliberate sibling difference (provenance-marker substring) is present and correctly isolated per the audit rule. **PASS.**

**Appendix C — Contract-Reconciliation & Boundary Audit:**

Requirement 10 (mutation machinery) and Requirement 11 (conventions) verified clause-by-clause. Refusal-chain inventory: mf-7-1 five branches (foundation → tree → subject → active-cycle → category-empty), mf-7-2 single tree-absent branch with explicit foundation-check-skip statement. Gate audit: mf-7-1 exactly 3 retrospective-phase gates (Phase 2→3 approval anchor), mf-7-2 per-operation four-phase gates with Phase 2→3 approval on each. Subject-agnostic invariant in mf-7-2 held hard (no Critical `subjects/` leak). Asymmetric commit disciplines correct (Element 4 in mf-7-1, none in mf-7-2). **PASS.**

**A3/A7 observations:** Both assumptions touched by Phase 7 but their closing evidence is Phase 8's behavioural surface (A3: multi-instance corpus stress; A7: full hard-discovery / soft-brand gate posture under lifecycle conditions). Both correctly remain `Pending`. No row closes this phase.

## Coordination Notes

The base-step-9 coordination-note sweep found no live open notes registered by Phase 7. All hits were mechanism-description prose or prior-phase closure records. Nothing to carry forward.

