# Review Result — mf-7-review: Phase 7 (Corpus Evolution)

## Recommendation: APPROVE

Full report: `.context/praxis/specs/marketing-framework/reviews/phase-7-review.md`

## Verdict summary

Phase 7 authored the two trailing corpus-evolution routes as new files:

- **mf-7-1** — `.frameworks/marketing/routes/category-retrospective/SKILL.md` (352 lines)
- **mf-7-2** — `.frameworks/marketing/routes/review-questions/SKILL.md` (365 lines)

Both are faithful, correct adaptations of their brand donors. **No code findings at any severity** (Critical/High/Medium/Low all empty). The report carries the full three-section spine, the four pre-spine headers, three phase-specific appendices (A Adaptation-Completeness / B Schema-Parity & Cross-Sibling Reconciliation / C Contract-Reconciliation & Boundary Audit) in the canonical after-Section-3 position, and the final APPROVE decision.

## What the independent audit confirmed (reproduced, not trusted from the evaluators)

- **Adaptation fidelity (the phase's defining check):** `rg -n 'brand'` → 10 legitimate lines in mf-7-1 (all reconciled: brand-artefact prefix, soft-gate consumption, and the three task-mandated re-keying-disclosure sentences), **0 in mf-7-2**. All residue anti-greps (`logic-treatment-tags`, `verbal`/`visual` as categories, `aaker`/`vignelli`/`token-architecture`/`ai-voice`/`voice.yaml`, `24 framework`, underscored variants) → 0 hits in both.
- **Re-keying correctness (mf-7-1):** assumption-tag inventory aggregates evidence-vs-assumption (not logic-vs-treatment); provenance coverage spans all three namespaces (foundation-section / discovery-session / brand-artefact). Both match spec Data Models line 162. Genuine re-keyings.
- **Gate contracts (both gated):** mf-7-1 exactly 3 retrospective-phase gates (Phase 2→3 the mutation anchor); mf-7-2 per-operation four-phase gates on all three operations, each with the Phase 2→3 approval present. No collapsed gate. Both main-thread, no subagent dispatch.
- **Subject-scope (mf-7-2):** `subjects/` appears only in negation prose (3 hits, all scope-violation statements); foundation check explicitly skipped; single tree-absent refusal branch. No Critical leak.
- **Provenance markers:** correctly distinguished — mf-7-1's `Retrospective session for subject …, cycle {cycle-id}` absent from mf-7-2; mf-7-2's `deliberate corpus work by user via review-questions` (verbatim from donor) absent from mf-7-1. Zero cross-contamination.
- **Schema parity:** questions-index / question-detail / framework-detail all match init Files 5/6/2; the five synthesis H2 names and bracketed instance grammar match init File 4 + the runner. Cross-sibling shared schemas agree byte-for-byte with the one sanctioned marker difference.
- **Asymmetric commit discipline:** mf-7-1 has Element 4 (single narrow commit); mf-7-2 correctly has none (mirrors donor).
- **Portability:** `rg -i 'sek|section-editor-kit|wp-component-editor|…|docker|wp-admin'` → 0 hits in both (Phase Po active).

## Coordination-note sweep

Base-step-9 sweep (`rg -n 'COORDINATION-NOTE \(open\)' progress tasks`) found **no live open notes** — Phase 7 registered none; all hits were mechanism-description prose and prior-phase closure records. Nothing to disposition, nothing re-carried.

## AVL

No row moved and none is recommended to. A3 (shared corpus across instances) and A7 (hard-discovery / soft-brand gate posture) are touched by both routes but their closing evidence is Phase 8's behavioural surface; both correctly remain `Pending`. The documentation steps recorded the explicit "no row closes this phase" disposition.

## Findings routed

None. The report's only recommendations are two **low-priority** template-catalogue refinements (Section 3), neither blocking:
1. Add a fourth "task-mandated re-keying disclosure" legitimacy class to the markdown-only evaluator's `brand`-census guidance (cost the mf-7-1 evaluator a cross-prompt reconciliation).
2. Specify line-count vs substring-count semantics when a generator prompt asks for a `rg -n` census (mf-7-1 generator reported 11 lines where the live grep returns 10 — a handoff arithmetic slip, not a deliverable defect).

Because there are no Section 1 findings, no review-fix pass is required. This phase can be marked passed and the boundary advanced to Phase 8 (behavioural validation) at the human-decision gate.

## Process reflection

Friction notes recorded at `.context/praxis/specs/marketing-framework/tasks/mf-7-review/handoffs/process-reflection-review.md`.
