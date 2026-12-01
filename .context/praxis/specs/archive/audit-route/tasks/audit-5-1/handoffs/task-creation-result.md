# Task Creation Result: audit-5-1

## Task Overview

- **ID**: audit-5-1
- **Title**: Implement Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis)
- **Phase**: 5
- **What it accomplishes**: Expands the Phase 5 (vertical synthesis, per-area) and Phase 6 (horizontal synthesis, per-cross-cutting-category) stubs in `.frameworks/praxis/routes/audit/SKILL.md` into full procedures, in a single dispatch. Establishes the first and second map layers of the map-then-map-then-reduce discipline. No reality-test — the full-pipeline reality-test belongs to audit-5-3.

## Template Catalogue Patterns Referenced

**Generator**: adapted `templates/generator/skill-implementation.md` — the praxis-route-authoring base template. Departure from audit-4-1/audit-4-2's single-phase pattern: this task expands TWO sibling phase sections in one dispatch because Phase 5 and Phase 6 are conceptually paired (map-then-map) and project-plan.md groups them. The static-context-file set mirrors audit-4-1 (no reality-test-protocol.md) rather than audit-4-2.

**Evaluator**: adapted `templates/evaluator/prompt-markdown-only.md`. Phase R is OFF (no reality-test). Phase Po is SKIPPED with documented rationale (sixth consecutive). Phase A enabled for the 16-identifier parity surface (8 per phase). Phase Q has 12 sub-checks covering both phase sections; the map-then-map-then-reduce framing and Phase 6 no-op handling are added Phase Q checks specific to this task.

**Documentation**: adapted `templates/documentation/standard.md`. No spec-row Edits, no reality-test recording. Standard close-out.

## Validations Rationale

`validations: [lint]`. Lint runs because lint is the project's canonical baseline gate (project-wide `test-failures-never-out-of-scope` discipline applies even on markdown-only tasks). No `type-check`/`test`/`build` because the deliverable is markdown only.

Cross-referenced against `.context/praxis/config/commands.json` to confirm `lint` is present.

## Prompt Design Choices

**Predecessor runtime-read protocol** (load-bearing): the generator runtime-reads audit-4-1's generator-result + audit-4-2's generator-result + the live SKILL.md before authoring. This is a two-predecessor read (mirrors audit-4-2's two-predecessor read of audit-4-1 + audit-3-3). The line-number drift caveat applies: cumulative ~200 lines added by audit-4-1/4-2 means any earlier line-range references are stale.

**Grep-content anchor convention** (L1a): the prompt instructs the generator to use grep-content anchors for work-next citations and to verify each anchor resolves at runtime. If a briefing anchor fails, apply the live-file-wins override and document the substitution in Deviations. This continues the Phase 4 convention.

**Concrete-after-abstract YAML examples**: the generator's authoring instructions for the manifest-update sub-sections name the concrete-after-abstract pattern from audit-4-1/audit-4-2. Examples: `vertical-synthesis-react-editor-fields` (Phase 5); `horizontal-synthesis-lessons-compliance` (Phase 6).

**H3 sub-section granularity**: target 5-7 H3 sub-sections per phase, matching audit-4-1's 5 (Phase 3) and audit-4-2's 7 (Phase 4). Phase 5 outline: Read verifier outputs from manifest; Per-area vertical-synthesis dispatch wave; Handoff verification; Manifest update; map-then-map framing + transition. Phase 6 outline: Identify cross-cutting categories from recon plan; Per-category horizontal-synthesis dispatch wave; No-op handling; Handoff verification; Manifest update; transition.

**Cross-source-schema-parity surface**: 16 identifiers across audit-pipeline.yaml + spec.md + audit-synthesis-vertical.md + audit-synthesis-horizontal.md. The parity table enumerates each row with its canonical source and verbatim string; the self-check grep block runs every row.

**Three static context files** (NOT four — no reality-test-protocol.md): predecessor-briefing.md, canonical-sources.md, cross-source-parity-table.md. Each follows the audit-4-1/audit-4-2 pattern.

## Concerns and Risks

- **Paired-phase Edit shape**: this is the first task in the spec to author TWO phase sections in one dispatch. The generator may underweight the boundary between phases — e.g., the Phase 5 → Phase 6 transition sentence may be missed, or Phase 6 may bleed prose into Phase 5's scope. The evaluator's Phase Q explicitly checks transition sentences and section boundaries. Mitigation: parity table separates Phase 5 and Phase 6 clusters; evaluator grep block runs identifiers per phase separately.

- **Recon-plan schema dependency**: Phase 6 prose must derive cross-cutting categories from the recon plan. The exact derivation depends on whether `cross_cutting` is per-area or per-(area, category) in the live recon plan. The generator is instructed to runtime-read `.context/praxis/audit/2026-05-12-1/recon-plan.yaml` to confirm the actual shape and document the derivation explicitly. If the live shape differs from spec.md's data-model example, the generator records this in Deviations.

- **Map-then-map-then-reduce framing**: the discipline is named in spec.md § Acceptance Criteria and in both synthesis templates. The Phase Q check (sub-check 8) greps for the discipline phrase; absence is a finding. The risk is the generator paraphrases the discipline without using the canonical phrase — mitigated by an indicative-keywords grep (`map.then.map`) that allows minor wording variation while still catching omission.

- **Phase 6 no-op handling**: if no categories are flagged `cross_cutting: true`, Phase 6 must skip cleanly. The prose must name this case explicitly (Phase Q sub-check 9). The risk is the generator omits the case because the current single-area reality-test artefacts (in 2026-05-12-1/) have a single area with cross_cutting status that may or may not trigger the case at audit-5-3 time. Mitigated by an explicit instruction in the generator prompt's Step 2 sub-section 4.

- **No reality-test means no in-scope-fix discipline applied here**: any SKILL prose bugs surfaced in Phase 5/6 procedures would only be caught at audit-5-3's reality-test. The Phase P pattern-parity check and Phase A two-pass acceptance audit are the primary quality gates for this task. The downstream audit-5-3 may surface bugs in Phase 5/6 prose that need in-scope fixing then.

## Template Catalogue Recommendations Surfaced

None new for this task. The paired-phase Edit pattern (two stubs expanded in one dispatch) is the first instance; if audit-5-2 (Phase 7 + Phase 8) demonstrates the same pattern works cleanly, that would be a two-instance recurrence worth proposing as a generator-template variant at Phase 5 review.

The Phase Po skip pattern is now at sixth consecutive instance — the Phase 3 review's recommendation to either default-skip Phase Po for praxis-framework markdown tasks via shared briefing OR promote a `prompt-markdown-only-praxis-framework.md` evaluator variant is empirically supported. Decision deferred to Phase 5 review.

The map-then-map-then-reduce framing in Phase 5/6 prose may surface a `cross-source-schema-parity` lesson refinement at Phase 5 review (the discipline-phrase grep is a new pattern at this scope).
