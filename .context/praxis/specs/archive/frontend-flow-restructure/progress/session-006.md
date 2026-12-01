# Progress Session 006 — ffr-2-1: Author composition-model reference doc

**Status:** passed | **Type:** deviation | **Timestamp:** 2026-08-18T00:00:00Z

## Summary

The generator authored a new reference document, `.frameworks/frontend/references/composition-model.md`, that codifies the composition-and-reference conventions introduced by the spec. The deliverable is markdown-only (new reference + one-clause cross-link to an existing reference). The evaluator ran structural verification, pattern-parity against the sibling `context-consumption.md`, qualitative substance review, and portability grep, and passed all phases with no findings. Deviation tracking recorded "no material deviations" — the section shape is the generator's own drafting, which the prompt anticipated as expected for from-scratch authoring. The phase-2 architecture narrative is now available for consuming routes (ffr-2-2, ffr-2-3, and downstream phases) without freezing the Phase-3 pin schema.

## Files Changed

Per `git diff --stat`:
- `.frameworks/frontend/references/composition-model.md` — **New** (11 KB). Comprehensive reference covering composition-as-exploration, the reference entity, restyle-propagates-by-reference, altitude as folder dimension, the two-tree split and link key, Astro static-subset conventions, plus runtime re-read instruction and NOT-do sections.
- `.frameworks/frontend/references/context-consumption.md` — Modified. One clause added to the existing "What this reference does NOT do" paragraph, cross-linking to `composition-model.md` to signal how routes compose and re-point pins into rendered variants. No restructure; the addition sits where the prose already discusses the frontend-side model.

## Deviations from Plan

**No material deviations.** The generator's section shape is the author's own drafting, which the prompt explicitly anticipated ("any departure from the plan's predicted section shape — expected, not a defect"). Two small drafting choices are worth naming: the opening carries two paragraphs (framing + boundary) rather than one, mirroring the sibling's two-paragraph opening; and the Phase-3 schema deferral is stated four times (opening, The reference entity, Altitude, two-tree split + NOT-do section) rather than once, because the boundary is the task's central constraint and distributing it across sections where a reader might infer a locked schema is the more robust guard against the doc becoming a rogue seventh source of truth. This distribution is a pre-approved planner divergence — the prompt anticipated it, the generator approached it correctly, and it strengthens the document's robustness.

## Assumption Validation Log Audit

The spec carries an Assumption Validation Log (AVL) with six rows (A1–A6). This task produces no live evidence that closes any row:

- **A2 (Reference-based propagation makes recomposition automatic)** — Remains **Pending**. ffr-2-2 (the live composition validation) will exercise A2 by building an actual page→section→element reference with a re-pointable slot swap and observing whether restyling a child propagates to its parent.
- **A6 (Astro's re-pointable slot mechanism can express variant swapping cleanly)** — Remains **Pending**. ffr-2-2 will exercise A6 live in the playground.

This task's role is authoring conventions, not exercising them. The document itself describes A2 and A6 conceptually (in the Restyle-propagates-by-reference and Astro static-subset sections), and the doc's own "Runtime re-read instruction" directs consuming agents to re-check live source over the frozen snapshot. No AVL row status changes this phase.

## Disposition Shifts

**Reinforced patterns:** The two-tree split (durable `.context/` half + rendered Astro half bound by a link key) and the altitude folder structure (pages/sections/elements with bounded design/wireframes/ folders) are now documented as architecture conventions, grounding the Phase-2 narrative firmly. The reference entity `{ altitude, id, variant }` is named and framed as conceptually re-pointable but deliberately not locked to a schema — exactly the boundary the generator enforced across four places in the doc. The composition-as-exploration framing (extraction means "give it isolated space to explore variants," not finality) is now a documented principle for consuming routes. The neutral-tokens-only wireframe fidelity reuse (Astro's plain static subset, no className/class:list/client:*) is grounded in live examples (placeholder-variant.astro, PlaceholderCard.astro) and verified end-to-end against the spec's Astro constraints.

**Challenged patterns:** None. The evaluator's qualitative review confirmed all six required elements with grounded cross-checks against live files, the generator's acceptance reasoning shows the Phase-3 boundary held firm across all four deferral statements, and the spec's own Data Models framing validates the `{ altitude, id, variant }` triple as safe to name.

**New patterns:** The runtime re-verification discipline (two-level: re-check live tree at authoring time, embed a re-check instruction in the doc for consuming routes) is now a concrete part of Phase-2 output. This pattern chains A2 and A6 validation into ffr-2-2's agent-browser work — the doc's instruction to "re-check the tree and re-check the schema every run" means ffr-2-2 will exercise both assumptions against the live composition.

## Lessons Applied

No lessons were prescribed for this task. Two load-bearing disciplines were applied by construction:

1. **Describing the graph model without locking the Phase-3 schema.** Applied throughout by naming the reference triple and retained keys only conceptually, writing no example schema block, and deferring the exact field shapes / link key name / altitude reconciliation to Phase 3 in four distinct places. The eval's "Phase-3 boundary check" confirmed this: no enumerated field list, no example `meta.yaml` block, and the current pin shape named only by the keys the live template already carries.
2. **Embedding a runtime-re-read instruction in a template-shaped deliverable.** Applied by grounding every Astro-convention and pin-shape claim in a live-file read at authoring time and by authoring a Runtime re-read section making the two-level re-check (tree + schema) an explicit standing instruction for consuming routes.

Both disciplines are core load-bearing practices for reference docs that describe architecture without freezing schema details. They are recorded here as universal patterns applied, not as failures to apply prescribed lessons.

## Coordination Notes

No out-of-scope deferred findings. The doc's cross-link to `context-consumption.md` is well-scoped (a single clause in an existing prose block), and all six parity sources the doc names (`frontend-framework` spec, `frontend-quality-floor-and-budgets` spec, both pin templates, design SKILL, library SKILL) are read-only at this phase's boundary — the doc describes them but does not edit them.

## Summary Statistics

- **Session type:** deviation (from-scratch authoring; expected section divergence)
- **Task complexity:** 4hr (reference authoring)
- **Deliverable type:** markdown-only (new reference + cross-link)
- **Evaluation verdict:** pass (all phases: S, P, Q, Po)
- **AVL rows affected:** 0 (A2 and A6 remain Pending; ffr-2-2 will exercise)
- **Files touched:** 2 (1 new, 1 modified for cross-link)
- **Pattern changes:** 0 broken, 3 reinforced/new (two-tree, altitude, composition-as-exploration, runtime re-verification)
