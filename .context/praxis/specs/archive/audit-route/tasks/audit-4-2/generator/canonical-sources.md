# Canonical Sources: audit-4-2 Phase 4 Procedure

This file quotes the canonical anchors your Phase 4 procedure must agree with, plus the assumption-row text for A1/A2/A10.

Per the L1a convention: references to `.frameworks/praxis/routes/work-next/SKILL.md` use grep-content anchors, not line ranges.

## audit-pipeline.yaml — `verifier` step block

From `.context/praxis/templates/base/audit-pipeline.yaml`:

```yaml
  - step: verifier
    optional: false
    model: sonnet
    prompt: generator/audit-verifier.md
    context: []
    dynamic:
      handoffs: from:finder
    handoff: audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md
```

The Phase 4 prose must cite `step: verifier`, `model: sonnet`, `generator/audit-verifier.md`, and the handoff path verbatim. The `dynamic: handoffs: from:finder` is the framework's way of saying "the verifier reads the finder's handoff" — Phase 4 prose paraphrases this as "the verifier reads its assigned finder's findings file."

## audit-pipeline.yaml — comment block on phase 4

> "4 verifier         — Parallel fan-out: one agent per finder output."

Phase 4 dispatches one verifier per completed finder. The fan-out shape is the same as Phase 3 (per-area batching), just shifted from "per category" to "per finder output" — practically identical since each finder produces one output.

## work-next/SKILL.md — wave-based parallel dispatch (grep-content anchor)

> "Send all `Task` tool calls in **one assistant message** so the framework launches them in parallel."

Locate via:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'Send all .Task. tool calls' .frameworks/praxis/routes/work-next/SKILL.md
```

The Phase 4 procedure cites this discipline (Phase 4 dispatches multiple verifiers per area in parallel, same wave-based pattern as Phase 3).

## work-next/SKILL.md — paths-not-content discipline (grep-content anchor)

> "You do not read handoff artifact content. You verify the handoff file exists, extract metadata, and pass the path to downstream steps."

Locate via:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'You do not read handoff artifact content' .frameworks/praxis/routes/work-next/SKILL.md
```

Phase 4 prose must restate this constraint for verifier dispatch (the orchestrator verifies the verifier's handoff file exists; does NOT read the verifier's output content).

## audit-verifier.md template — what the verifier expects from the orchestrator

From `.context/praxis/templates/generator/audit-verifier.md`:

> "You are dispatched once per completed finder agent. Read the assigned finder's findings file and the evidence it cites."

> "audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md — your assigned finder's findings file. Read this file in full before examining any source file. This is your primary input; you verify what the finder wrote, nothing else."

> "Use the literal absolute working-directory path provided by the orchestrator at dispatch time."

The Phase 4 procedure must therefore tell the orchestrator to dispatch each verifier with: (a) the literal absolute working-directory path; (b) a reference to the assigned finder's handoff path (`audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`). Each completed finder becomes one Task tool call to dispatch a verifier.

## audit-verifier.md — verdict shape

> "For each finding: verified — evidence checks out; pre-filter (if applicable) confirms; cited code matches. contradicted — evidence is wrong, code doesn't match, or pre-filter result contradicts the finding. Drop from verifier output entirely. uncertain — evidence is partially supportive but inconclusive; downgrade confidence by one level."

Phase 4 prose must name the three verdicts (verified, contradicted, uncertain) and the discipline: contradicted findings are dropped (do not flow forward); uncertain findings flow forward with downgraded confidence; verified findings flow forward unchanged.

## audit-verifier.md — output replaces finder output

> "Write the verifier output file with all surviving findings (verified + uncertain). Contradicted findings are omitted from the output."

> "audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md, which replaces the finder's raw output as the area's authoritative findings."

Phase 4 prose must state that the verifier's output is the area's **authoritative findings** for the category; the finder's raw output is the input, the verifier's output is the canonical downstream-consumer artefact. The finder file is preserved for audit trail (the verifier does NOT delete or modify it).

## audit-verifier.md — coverage_gaps appendix

> "If the pre-filter found a candidate the finder did not flag, note it in a coverage_gaps list at the end of the output file. This is NOT a new finding — it is a signal for the synthesis layer that the finder's coverage may have a gap."

Phase 4 prose may mention this appendix briefly; it is a verifier-side responsibility. The orchestrator does not interact with coverage_gaps directly (verify file exists; advance).

## spec.md § Architecture Overview Phase 4

> "Phase 4 — Verifier pass. Per finder, a verifier reads that finder's findings plus cited evidence. Verifier prefers deterministic checks (where the category supplies them) and falls back to source re-reading. Outputs replace the finder's raw output as the area's verified findings."

This sentence anchors the prose: per-finder dispatch, deterministic-checks-first then source-re-read fallback, output-replaces-input as authoritative.

## spec.md § Requirements

> "The route dispatches a verifier agent per finder. The verifier reads only that finder's findings plus cited evidence, uses deterministic checks where the category supplies them, otherwise re-reads source. Each finding is marked verified, contradicted, or uncertain. Contradicted findings drop; uncertain findings flow forward with reduced confidence."

The phrase "per finder" anchors the dispatch shape. The three verdicts (verified / contradicted / uncertain) and the drop-vs-downgrade discipline are the central design choice.

## spec.md § Acceptance Criteria

> "The verifier role is dispatched per finder; contradicted findings are dropped before they reach synthesis. Verifier output replaces finder raw output as the area's authoritative findings."

Phase 4 prose must satisfy this acceptance: dispatch is per-finder; contradicted findings drop; verifier output is the area's authoritative findings.

## spec.md § Assumption Validation Log — rows A1, A2, A10

These are the three rows the documentation step Edits. Quoted verbatim:

```
| A1 | Verifier role meaningfully improves precision over finder-only output | Assumed (medium confidence) | Pending | After Phase 4 reality-test | Compare verifier-passed findings against finder-raw findings on a single area; assess false-positive reduction qualitatively | - |
| A2 | Deterministic-pre-filter pattern delivers signal-to-noise gains here as in Semgrep/IRIS | Assumed (medium confidence) | Pending | After Phase 4 reality-test | Run a category with pre-filter and a category without; compare finding-volume and verifier-pass-rate | - |
| A10 | Per-area-per-category finder dispatch parallelises better than per-category-across-areas | Assumed (medium confidence) | Pending | After Phase 4 reality-test | Implementation choice; review whether the agent count is manageable and whether finders complete cleanly | - |
```

The generator's handoff must name a verdict (Confirmed / Refined / Invalidated) for each row, grounded in reality-test observations:

- **A1 verdict**: ground in comparison of finder-raw findings to verifier-passed findings for one area. Cite specific examples where the verifier contradicted, downgraded to uncertain, or confirmed.
- **A2 verdict**: ground in comparison of categories with deterministic pre-filters (e.g., `dead-code`, `subprocess-injection`) to categories without (e.g., `comments`, `error-handling-theater`). Cite finding-volume and verifier-pass-rate observations.
- **A10 verdict**: ground in dispatch-shape observation (how many agents dispatched in your single-area test; whether the wave completed cleanly; whether the per-area-per-category shape was manageable at this scale).

The documentation step Edits the spec.md row's Current Status (Pending → Confirmed/Refined/Invalidated) and Outcome columns based on what the generator wrote.

## spec.md § Data Models — manifest agents_dispatched entry (verifier)

By extension of the finder entry shape, the verifier entry in `agents_dispatched` follows:

```yaml
- agent_id: verifier-{area}-{category}
  role: verifier
  area: {area}
  category: {category}
  handoff: areas/{area}/handoffs/verifier-{category}.md
  status: complete
```

Phase 4 prose must describe this manifest-update pattern.

## project-plan.md Phase 4 — audit-4-2 task spec

> "SKILL prose names the per-finder verifier dispatch — one verifier subagent per completed finder, reading only that finder's findings file plus the cited evidence. Verifier reads the catalogue entry's deterministic_pre_filter field to know whether deterministic checking is available; if yes, runs the relevant commands; if no, falls back to re-reading source. Each finding is marked verified | contradicted | uncertain. Contradicted findings drop from the area's verified-findings file; uncertain findings flow forward with reduced confidence."

> "Reality-test as part of this task's acceptance: run a finder + verifier pass on src/lib/ (or a focused subdirectory of comparable size — small enough to read findings manually). Compare a sample of finder-raw findings against verifier-passed findings. Record qualitative assessment: did verifier reduce noise? Did deterministic checks confirm or contradict findings? Update assumption-validation log row A1 with the observation (Pending → Refined/Confirmed) and A2 (deterministic-pre-filter signal-to-noise)."

The reality-test scope is a single focused subdirectory. `src/lib/` is suggested in the plan; `react-editor-fields` (covering `src/components/fields/`) or another small area from the existing recon plan is also acceptable.

## project-plan.md Phase 4 — gotchas

> "Verifier agents are dispatched per finder, so the per-area verifier wave is also batched the same way."

Per-area batching applies to Phase 4 as it does to Phase 3 — dispatch all verifiers for one area in one message, advance to the next area's verifiers. In a single-area reality-test, this collapses to one wave.

> "The reality-test in audit-4-2 validates three assumptions; the progress session must explicitly cite each (A1, A2, A10) and record observations even when Pending remains the right status."

If observations are insufficient to move a verdict, the assumption stays Pending. The handoff still records what was observed and why the verdict didn't move.
