# Canonical Sources: audit-5-3 Full-Codebase Reality-Test

This file quotes the canonical anchors your reality-test execution must agree with, plus the five assumption-row text for A3/A4/A6/A7/A8 verbatim.

## spec.md § Assumption Validation Log — rows A3, A4, A6, A7, A8 (verbatim)

These are the five rows the documentation step Edits. Quoted exactly:

```
| A3 | 14 starter categories is the right initial size | Assumed (medium confidence) | Pending | After Phase 5 reality-test | Inspect overview for under-covered or duplicative categories; propose merges/additions | - |
| A4 | Default-on synthesis-review gate is worth its overhead | Assumed (medium confidence) | Pending | After Phase 5 reality-test and 1–2 real audits | Track whether the gate produces revisions or rubber-stamps; demote to optional if it consistently approves without changes | - |
| A6 | Strict sequential waves are fast enough at v1 scale | Assumed (medium confidence) | Pending | After Phase 5 reality-test | Measure wall-clock time for one full audit; assess whether pipelining is worth v2 work | - |
| A7 | On-disk manifest re-reads scale to dozens-to-hundreds of agent dispatches | Assumed (medium confidence) | Pending | After Phase 5 reality-test | Inspect orchestrator context-window pressure across the run; confirm no bloat | - |
| A8 | `lessons-compliance` and `diagram-drift` produce findings worth their dispatch cost | Assumed (medium confidence) | Pending | After Phase 5 reality-test | Inspect their output against generic-category output; assess unique-finding contribution | - |
```

The generator's handoff must name a verdict (Confirmed / Refined / Invalidated) for each row, grounded in reality-test observations:

- **A3 verdict**: ground in overview inspection. Were any of the 14 categories under-covered (zero or near-zero findings across all areas)? Over-covered (dominated the findings surface)? Did the overview surface category-coverage observations under Section 3? Cite specific category IDs and finding counts.
- **A4 verdict**: ground in Phase 7 gate behaviour. Did the human choose PROCEED, REQUEST_REVISION, or CANCEL? If REQUEST_REVISION, what was revised and was the revision improvement substantive? If PROCEED without revision, did the human note any value-added in reviewing the syntheses? If the gate consistently rubber-stamps (and there's evidence the synthesis-layer would have been adequate without the gate), A4 may move to Refined or Invalidated.
- **A6 verdict**: ground in wall-clock measurement. Total time. Per-phase observable time where measurable (Phase 0 baseline; Phase 3 finder wave; Phase 4 verifier wave). If under 30 minutes for a moderate-sized project: Confirmed. If 1-2 hours: still acceptable as periodic sense-check; document. If 4+ hours: Refined or Invalidated; sense-check usability is degraded.
- **A7 verdict**: ground in manifest inspection. Manifest line count at audit close. Orchestrator context pressure observations. Did the manifest re-read pattern stay manageable across all phases?
- **A8 verdict**: ground in comparing lessons-compliance and diagram-drift outputs to generic-category outputs. Did lessons-compliance produce findings tied to lesson violations that no other category surfaced? Did diagram-drift produce findings tied to status: implemented diagram inconsistencies that no other category surfaced? Cite specific findings.

The documentation step Edits each spec.md row's Current Status (Pending → Confirmed/Refined/Invalidated) and Outcome columns based on the handoff's verdicts.

## spec.md § Architecture Overview — full nine-phase summary

> "Phase 0 — Deterministic baseline... Phase 1 — Recon... Phase 2 — Step-2 human-decision gate... Phase 3 — Finder wave... Phase 4 — Verifier pass... Phase 5 — Vertical synthesis... Phase 6 — Horizontal synthesis... Phase 7 — Synthesis-review human-decision gate... Phase 8 — Overview."

The reality-test exercises all nine phases. Each phase has acceptance criteria in spec.md § Acceptance Criteria that the artefacts must satisfy.

## spec.md § Acceptance Criteria — full-audit invariants

> "A clean run produces `audit/{YYYY-MM-DD}-{n}/` containing: a populated `baseline/` from Phase 0; a `recon-plan.yaml` and rendered markdown from Phase 1; a `gates/step2-decision.md` recording the human's step-2 choices; per-area handoff folders containing finder + verifier outputs (verifier output is the area's authoritative findings); `syntheses/vertical/{area}.md` files; `syntheses/horizontal/{category}.md` files for cross-cutting categories; a `gates/synthesis-review.md` recording the human's synthesis-review choices; a final `overview.md` with three sections."

> "The overview's three sections parse correctly against the existing review-fix template's section parser. Section 1: Code Findings; Section 2: Lesson Recommendations; Section 3: Template Catalogue Recommendations."

> "Source code is never modified during an audit run. Verified by `git status` showing no modifications outside `.context/praxis/audit/{date}-{n}/`."

The reality-test's deliverable must satisfy every invariant.

## audit-pipeline.yaml — comment block

The audit-pipeline lists all nine phases:

```
#   0 baseline        — Orchestrator-run deterministic pass...
#   1 recon           — Single agent proposes audit plan...
#   2 step2-decision  — Human reviews and approves/revises/cancels...
#   3 finder          — Parallel fan-out: one agent per area×category pair.
#   4 verifier        — Parallel fan-out: one agent per finder output.
#   5 vertical-synthesis  — Parallel fan-out: one agent per area.
#   6 horizontal-synthesis — Parallel fan-out: one agent per cross-cutting category.
#   7 synthesis-review — Human reviews synthesis outputs before overview is generated.
#   8 overview        — Single agent produces overview.md from synthesis outputs only.
```

The reality-test exercises each in turn per the SKILL.md procedure.

## audit-route SKILL.md — the test subject

The full file at `.frameworks/praxis/routes/audit/SKILL.md` is the procedural specification you exercise. Read it in full before starting the test. The phases authored by audit-3-2/3-3/4-1/4-2/5-1/5-2 are the operational steps; you exercise each as the orchestrator would.

The Orchestrator Discipline section (audit-3-1 territory) names the load-bearing constraints:
- Paths-not-content: orchestrator does NOT read handoff content.
- Wave-based parallel dispatch: multiple Task calls per message.
- Source code: never modified during an audit run.

## work-next/SKILL.md — wave-based parallel dispatch (grep-content anchor)

> Anchor phrase: `spawns one first-level subagent per task via the Task tool`

You apply this discipline at each parallel-fan-out phase (3, 4, 5, 6) — all Task calls in a single wave in a single assistant message.

## work-next/SKILL.md — paths-not-content discipline (grep-content anchor)

> Anchor phrase: `You do not read handoff artifact content`

As the executor wearing the orchestrator hat, you verify handoff existence and pass paths forward; you do NOT read handoff content (the synthesis subagents read; the orchestrator doesn't).

## phase-review.md — three-section spine contract (Phase 8 overview consumer-contract)

> Spine headings: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, followed by `## Recommendation`.

The Phase 8 overview output must mirror this spine byte-for-byte. The evaluator's Phase R3 verifies this.

## Phase 4 review carry-forward — caveats on A1, A2

Phase 4 review M1: A1 spec-row Outcome elides the "contradiction mechanism not exercised" caveat (only verified findings produced; no contradictions in the single-area test).

Phase 4 review L1: A2 spec-row Outcome elides the "small-subset endpoint refinement" caveat.

The full-codebase audit (audit-5-3) may produce richer data on A1 (if any verifier contradicts a finder finding) and A2 (if pre-filters narrow non-empty candidate sets). If richer evidence emerges, audit-5-3's handoff may opportunistically refine A1/A2 Outcomes — the documentation step would Edit those rows alongside A3/A4/A6/A7/A8.

This is optional and contingent on observed evidence. Do not over-edit if observations are not stronger than Phase 4's.

## Default reality-test scope

**Whole-project** is the default scope. Pass no scope argument to the audit invocation. The recon agent samples representative source files from the whole repository and proposes its own area split.

**If wall-clock budget concern (A6) makes whole-project impractical**, scope to a meaningful subset (e.g., `src/` covering all TypeScript components + `site/web/app/plugins/wce-config/src/` covering the free PHP plugin). Document the scope decision in the handoff and acknowledge that A6's verdict is for the scoped run, not full-project.

## Manifest size signal (A7)

The manifest grows linearly with `agents_dispatched` entries. For a 5-area × 10-category audit: ~50 finders + ~50 verifiers + ~5 vertical-syntheses + ~5 horizontal-syntheses + 1 overview + 1 recon = ~112 dispatch entries. Plus gate entries, phase entries.

Inspect the manifest at audit close (line count, file size in KB). A7 Confirmed if the manifest stays manageable (under ~5KB, under ~200 lines); Refined if it grows beyond practical re-read but stays workable; Invalidated if it bloats catastrophically.

## Phase 6 no-op handling

If recon flags zero categories `cross_cutting: true`, Phase 6 is a no-op. The manifest entry should record this state explicitly per audit-5-1's prose. The overview agent then reads only vertical syntheses — Phase 8 prose accommodates this case.

## Project-aware category contribution (A8)

Inspect `lessons-compliance` and `diagram-drift` outputs (if recon assigned them to any areas). Compare their findings to generic-category findings:

- Did lessons-compliance identify lesson violations no other category would have caught? Cite the violated lesson IDs.
- Did diagram-drift identify diagram inconsistencies no other category would have caught? Cite the diagram paths.

If both produce unique signal: A8 Confirmed. If one or both produce zero unique findings (only findings other categories would have surfaced): A8 Refined or Invalidated.
