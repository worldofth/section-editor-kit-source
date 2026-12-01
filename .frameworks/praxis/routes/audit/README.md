# Audit Route — Getting Started

## Philosophy

The audit route runs a nine-phase multi-agent pipeline that surfaces structural, quality, and convention findings across the codebase — without modifying a single source file. A recon agent proposes the area-and-category split; finder agents search each area-category pair for candidates; verifier agents re-check finder evidence and mark each finding verified, contradicted, or uncertain; synthesis agents consolidate findings vertically per area and horizontally per cross-cutting category; a final overview agent produces the deliverable. Two human-decision gates bracket the fan-out phases so you control scope before work begins and review synthesis quality before the overview is written. All output writes under `.context/praxis/audit/{date}-{n}/`; source code is never modified. This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift between SKILL.md and the YAML is itself a finding.

Think of an audit as a deep sense-check that accumulates evidence across the full codebase before you commit to refactoring, convention enforcement, or lesson promotion. The value is proportional to codebase age — run it periodically, not reactively.

## When to Run

Run an audit manually every few specs. Good triggers:

- After a significant implementation phase, to catch convention drift that accumulated across multiple tasks.
- Before starting a broad-surface spec (e.g., a refactor or architecture change), to get grounded evidence on current state.
- When you suspect lesson-compliance slippage but lack specific evidence.
- After the codebase has grown substantially since the last audit.

Audits are never automated and are not part of `work-next`. The pipeline is one-shot and manually invoked — it does not fire on phase completion. Typical wall-clock time for a full five-area audit is 30 minutes to two hours depending on codebase size and finding density (five areas, twenty area-category pairs, and a full synthesis + overview run came in at approximately 114 minutes in the Phase 5 reality-test on this project).

Do not run an audit mid-task. It is a standalone invocation. The audit's read-only invariant means it can coexist on disk alongside an active task, but running it during implementation adds distraction without benefit.

## Invocation + Scope

Invoke the route using any of these trigger phrases in natural language:

- "run an audit"
- "audit the codebase"
- "audit `src/`"
- "deep audit"
- "code audit"

The route accepts an optional `[scope-arg]` argument (shown in `SKILL.md` frontmatter as `argument-hint: [scope-arg]`). Passing a subdirectory path such as `src/` directs the recon agent to propose its area split from that subdirectory rather than the project root. The finder and verifier waves operate across whatever areas the recon plan proposes; narrowing the recon scope reduces fan-out proportionally. Omitting the argument runs a full-codebase recon.

At Phase 2 (the `step2-decision` gate), you review and approve or modify the recon agent's proposed area list, per-area category sets, and effort estimates before any finder is dispatched. You can cancel the run, rescope individual areas, or add categories before approving. At Phase 7 (the `synthesis-review` gate), you review the vertical and horizontal synthesis outputs before the overview agent runs; you can request revisions to specific synthesis files without re-firing the gate. Both gates run in the main conversation thread.

## Reading the Output

All output lands in `.context/praxis/audit/{date}-{n}/`. The structure:

```
audit/{date}-{n}/
  manifest.yaml                           # orchestrator's state for this run
  baseline/                               # Phase 0 deterministic outputs
  recon-plan.yaml                         # Phase 1 recon proposal (machine form)
  recon-plan.md                           # Phase 1 recon proposal (human-readable)
  gates/
    step2-decision.md                     # Phase 2 human-decision record
    synthesis-review.md                   # Phase 7 human-decision record
  areas/{area}/handoffs/
    finder-{category}.md                  # Phase 3 raw candidates per (area, category)
    verifier-{category}.md                # Phase 4 verified findings per (area, category)
  syntheses/
    vertical/{area}.md                    # Phase 5 per-area synthesis
    horizontal/{category}.md             # Phase 6 per-cross-cutting-category synthesis
  overview.md                             # Phase 8 final deliverable
```

Start reading in this order:

1. **`overview.md`** — the headline deliverable. Three sections:
   - `## Section 1: Code Findings` — verified findings with severity, confidence, and suggested direction.
   - `## Section 2: Lesson Recommendations` — lesson-candidate promotions or refinements grounded in finding patterns.
   - `## Section 3: Template Catalogue Recommendations` — template additions or changes surfaced by the audit.
   - `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` — the route's net verdict at the bottom.

2. **`syntheses/vertical/{area}.md`** — one file per area. Carries the per-area synthesis of verified findings, pattern observations, and lesson/template candidates. Read these when a Section 1 finding needs more context than the overview provides.

3. **`syntheses/horizontal/{category}.md`** — one file per cross-cutting category. Carries cross-area patterns for categories flagged `cross_cutting: true` in the category catalogue. Read these when Section 2 or Section 3 references a cross-area pattern.

4. **`areas/{area}/handoffs/verifier-{category}.md`** — raw verified findings. Read these only when you need the original evidence behind a specific finding: the `evidence.cited_code` field, `verifier_notes` for a contested finding, or the full YAML schema for audit-trail purposes.

5. **`gates/step2-decision.md`** and **`gates/synthesis-review.md`** — the human-decision records. Useful for audit-trail review: each gate file records the scope approved, the options presented, and the human's response verbatim.

## For Full Route Mechanics

Readers wanting the nine-phase orchestration prose — phase-by-phase dispatch logic, manifest update discipline, fan-out batching conventions, Orchestrator Discipline constraints, Output Files tree, Communication Style — read `SKILL.md` in this directory. The SKILL is the authoritative reference; this README is the entry point.

## Existing Audit Folders

Existing folders `.context/praxis/audit/2026-05-12-1/` and `.context/praxis/audit/2026-05-12-2/` are reality-test artefacts from spec development; future audits land alongside them by date-plus-n numbering.
