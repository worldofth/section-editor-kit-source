# Task Creation Result — audit-2-1

## Task Overview

- **Task ID**: audit-2-1
- **Title**: Author base audit-pipeline YAML and first composition-diagram update
- **Phase**: 2 (Pipeline Templates)
- **What it accomplishes in context**: Establishes the audit route's pipeline shape — the nine-step ordered YAML that all three subsequent tasks in Phase 2 layer per-step generator/handoff/decision templates onto. Without this YAML, audit-2-2 and audit-2-3 have no shared structural reference for the templates they author; the SKILL.md in Phase 3 has no pipeline definition to reference. The composition-diagram.md edit registers the new pipeline type in the catalogue's Pipeline Types section so future task authors (running `create-next-task`) can discover the audit-pipeline as a peer of standard/review/evaluator-first.

## Template Catalogue Patterns Referenced

- **Base template**: `.context/praxis/templates/generator/skill-implementation.md` — adapted directly, NOT the new `coding/catalogue-entry.md` first-class variant. Rationale: the deliverable is heterogeneous (one YAML file + a section-insertion edit), not a series of schema-mirroring catalogue files. The catalogue-entry.md template's value (verbatim H2 schema, pin sentence, byte-identical pre-filter discipline across N entries) doesn't apply here.
- **Evaluator template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` — adapted. Phase 1 partial (lint only). Phase Po SKIPPED with rationale (template content authored AT this project FOR this project's audit workflow). Phase A ON (enumerable contract: 9 steps, 2 `type: human`, 1 orchestrator-only, 1 composition-diagram entry).
- **Documentation template**: `.context/praxis/templates/documentation/standard.md` — adapted with task-identity injection.
- **Pattern sources read for structural shape**:
  - `.context/praxis/templates/base/standard-pipeline.yaml` — agent-step field set
  - `.context/praxis/templates/base/review-pipeline.yaml` — `type: human` convention
  - `.context/praxis/templates/base/evaluator-first-pipeline.yaml` — full base-pipeline vocabulary reference
  - `.context/praxis/templates/composition-diagram.md` lines 15–24 — Pipeline Types section append target

## Adaptations and Rationale

- The generator prompt adopts the predecessor-briefing + canonical-sources two-file static-context pattern that Phase 1 validated. Even though there's no actual predecessor (audit-2-1 is the first task in Phase 2), the briefing serves as layer-2 of the three-layer cross-source-schema-parity defence: quoted canonical text from `spec.md` Architecture Overview, `spec.md` Data Models, and the three existing base pipeline YAMLs.
- The evaluator's Phase P is renamed "Pattern-Parity (Load-Bearing)" mirroring audit-1-2's prompt — the YAML's field shape must match the three existing base pipelines, so pattern-parity is the structural gate.
- Phase Po skip rationale follows the documented project-bound framing from e2e-4-1 and audit-route Phase 1.
- Phase A's enumerable contract has two sub-blocks (one per deliverable surface) rather than the per-entry shape audit-1-2/1-3 used (one sub-block per catalogue file). Heterogeneous deliverables drive the structural shift.

## Validations Rationale

- `validations: [lint]` — same as all Phase 1 tasks. The lint check on YAML/markdown content under `.context/praxis/templates/` is partial (eslint scope typically excludes these paths) but the convention from Phase 1 is preserved; lint runs as a phase-1 mechanical-check regardless of effective coverage.
- `type-check`, `test`, `build` — not applicable; no TypeScript source touched.
- `browser` — not applicable; no UI surface.

## Prompt Design Choices

- **One generator prompt, two deliverables**: rather than splitting into two micro-tasks, the YAML and the composition-diagram edit are authored together because the YAML's filename is what the composition-diagram entry parentheticals (`(base/audit-pipeline.yaml)`) reference. Coordinating both writes in one generator pass prevents the "appended entry references a filename that doesn't exist yet" failure mode.
- **Predecessor Output section omitted**: Phase 2 does not extend Phase 1's catalogue files structurally. No predecessor briefing is required from audit-1-1/1-2/1-3. The canonical sources are the three existing base pipeline YAMLs and the spec.
- **Cross-Source Schema Parity table**: the generator prompt includes a 10-row table mapping the nine step IDs + the `audit-pipeline` filename to their canonical-source locations. This is the layer-1 directive of the three-layer defence; the predecessor-briefing.md is layer-2 (quoted text); the Acceptance Reasoning's Schema-Parity Claim is layer-3 (grep verification).
- **Composition-diagram count update**: the prompt explicitly directs the generator to update "Three pipeline types" → "Four pipeline types" in the section opening. This is a small but reader-facing claim that drifts silently if left untouched; the prompt names it so the generator doesn't miss it.

## Concerns and Risks

- **Generator may choose an unconventional marker for the orchestrator-only baseline step**. The prompt suggests `type: orchestrator` parallel to `type: human` but explicitly licenses the generator to choose a different expression. Evaluator Phase Q checks for absence-of-model on the baseline step rather than presence of a specific marker, so the evaluator should accept any clean expression of the no-subagent-dispatch shape.
- **YAML files are not under eslint scope in this project**. Phase 1 mechanical checks (`npm run lint`) will pass even if the YAML has syntactic issues. The Phase S/P structural and pattern-parity checks are the actual gates; the lint phase is a Phase-1-convention placeholder.
- **The Template Reference list at the bottom of composition-diagram.md may or may not exist**. The prompt instructs the generator to leave it untouched at this task (audit-2-3 coordinates all such cross-references). If the list does exist and an audit-pipeline entry is conspicuously missing after audit-2-1 lands, the evaluator's Phase Q "internal coherence" check may flag — but audit-2-3 will close the gap, so this is a known transient state for the inter-task window, not a defect.
- **The plan-vs-task-index discrepancy on audit-2-2's name**: the task title in `tasks/index.yaml` says "four agent-prompt generator templates" but enumerates five names. This task (audit-2-1) is unaffected; audit-2-2's authoring will clarify (the project-plan's five-template list is canonical, and audit-2-review will be asked to flag the title's wording slip).

## Predecessor Deviations

None — Phase 1 deliverables match Phase 1 plan; Phase 2 introduces new template artefacts, not extensions of Phase 1 ones. The Phase 1 review's promoted template (`generator/coding/catalogue-entry.md`) and lesson upgrade (`cross-category-schema-parity-via-predecessor-read` from weight 2 to 3) are carried forward as catalogue and lesson state but do not change this task's authoring discipline (audit-2-1 uses `skill-implementation.md`, not `catalogue-entry.md`, for the heterogeneous-deliverable rationale named above).
