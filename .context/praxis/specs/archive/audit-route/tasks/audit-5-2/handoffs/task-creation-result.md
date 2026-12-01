# Task Creation Result: audit-5-2

## Task Overview

- **ID**: audit-5-2
- **Title**: Implement Phase 7 (synthesis-review gate) and Phase 8 (overview agent)
- **Phase**: 5
- **What it accomplishes**: Expands the Phase 7 (synthesis-review gate, `type: human`) and Phase 8 (overview) stubs in `.frameworks/praxis/routes/audit/SKILL.md` into full procedures, in a single dispatch. Closes the nine-phase audit pipeline structure. No reality-test — that belongs to audit-5-3.

## Template Catalogue Patterns Referenced

**Generator**: adapted `templates/generator/skill-implementation.md` — paired-phase variant; second instance of the pattern after audit-5-1. The two-Edit shape mirrors audit-5-1 (one Edit per phase boundary). The Phase 2 (step-2 gate) section in current SKILL.md is the canonical `type: human` precedent for Phase 7 — the generator's runtime-read protocol explicitly directs it to study Phase 2 closely.

**Evaluator**: adapted `templates/evaluator/prompt-markdown-only.md`. Phase R OFF. Phase Po SKIPPED (seventh consecutive). Phase A on the 14-identifier parity surface. Phase Q sub-checks specifically verify: Phase 7's `type: human` shape (no `model` field; main-thread); the three-option decision shape (PROCEED / REQUEST_REVISION / CANCEL); Phase 2 precedent acknowledgement; Phase 8's three-section spine reference; audit-completion marker.

**Documentation**: adapted `templates/documentation/standard.md`. Standard close-out.

## Validations Rationale

`validations: [lint]`. Lint per project-wide baseline gate; no `type-check`/`test`/`build` (markdown only).

## Prompt Design Choices

**Phase 2 precedent emphasis** (load-bearing): Phase 7 has a canonical structural precedent already in the live SKILL.md — Phase 2 (step-2 gate). The generator prompt's runtime-read step 4 explicitly directs the generator to read Phase 2 closely as the structural reference. This avoids re-deriving the `type: human` shape from first principles and ensures consistency between the two human-decision gates.

**Three-section spine downstream contract**: Phase 8's overview produces an output that feeds the existing `review-fix.md` section parser. The prompt requires Phase 8 prose to name `templates/review/phase-review.md` as the contract source. The agent-level enforcement is in `audit-overview.md`; the SKILL prose names the contract so future readers understand why the spine is non-negotiable.

**Status mapping reconciliation**: the decision template uses PROCEED / REQUEST_REVISION / CANCEL but the manifest schema uses `approved | revised | cancelled`. The generator prompt's Step 1 sub-section 4 requires the prose to name this mapping explicitly so the orchestrator's behaviour is unambiguous.

**Paired-phase Edit shape continuity**: this is the second instance of audit-5-1's paired-phase pattern. The generator prompt instructs two separate Edits with distinct boundaries (Phase 7: between Phase 7 heading and Phase 8 heading; Phase 8: between Phase 8 heading and `## Orchestrator Discipline` heading). The parity table is organised per phase.

**Cross-source parity surface**: 14 identifiers across audit-pipeline.yaml + spec.md + audit-synthesis-review-decision.md + audit-overview.md + phase-review.md. Phase 7's surface is smaller (6 identifiers — no model, fewer dispatch parameters because `type: human`) than Phase 8's (8 identifiers — full subagent dispatch). The self-check grep block runs per phase.

**Three static context files** (NO reality-test-protocol.md): predecessor-briefing.md, canonical-sources.md, cross-source-parity-table.md. Same shape as audit-5-1.

## Concerns and Risks

- **Phase 7's `type: human` shape may be under-described**: the `type: human` semantic is subtle — no `model`, no subagent dispatch, dialogue in main thread. The generator may default to a subagent-dispatch description (matching Phases 1, 3, 4, 5, 6) and miss the human-gate distinction. Mitigation: the generator prompt's Step 1 opening paragraph explicitly states "The orchestrator does NOT dispatch a subagent. Instead, the orchestrator reads `templates/review/audit-synthesis-review-decision.md`...". The evaluator's Phase Q sub-check 1 requires the prose to explicitly state "no subagent is dispatched" or "main-thread human-decision step".

- **Three-section spine reference may be a path citation without context**: the generator may cite `templates/review/phase-review.md` as a path without explaining its role. Mitigation: the generator prompt's Step 2 sub-section 7 requires Phase 8 prose to name the spine as the downstream-consumer contract (review-fix's section parser reads by these headings). The evaluator's Phase Q sub-check 7 verifies the reference.

- **Audit-completion close may be implicit**: the manifest's `status: complete` update at audit close (Phase 8) is easy to overlook. Mitigation: the generator prompt's Step 2 sub-section 6 explicitly names "Update the top-level manifest fields: `status: complete` and `completed: <ISO8601>`". The evaluator's Phase Q sub-check 9 verifies the prose names this.

- **PROCEED/REQUEST_REVISION/CANCEL ↔ approved/revised/cancelled mapping**: the gate template's option names differ from the manifest schema's status values. The generator may either (a) gloss the difference, (b) only name one side, or (c) get the mapping wrong. Mitigation: the generator prompt's Step 1 sub-section 4 names the mapping explicitly. The parity Cluster D enforces the mapping is documented.

- **No reality-test** means any Phase 7/8 prose bugs are caught only at audit-5-3's full-pipeline reality-test. The Phase A two-pass acceptance and Phase Q verbatim checks are the quality gates here.

## Template Catalogue Recommendations Surfaced

- **Paired-phase Edit pattern is now a two-instance recurrence** (audit-5-1 + audit-5-2). At Phase 5 review, this is a confirmed pattern worth proposing as a generator-template variant (`skill-implementation-paired-phase.md` or similar) or a documented variant note in `composition-diagram.md`. The pattern's distinguishing features: two distinct Edits with distinct boundaries; parity table organised per phase; transition sentences between phases; evaluator Phase Q checks both sections independently.

- **Phase Po skip is now at seventh consecutive instance** — the Phase 3 review's recommendation to either default-skip Phase Po for praxis-framework markdown tasks or promote a `prompt-markdown-only-praxis-framework.md` evaluator variant is now empirically supported by seven data points across three phases (Phase 3: audit-3-1/3-2/3-3; Phase 4: audit-4-1/4-2; Phase 5: audit-5-1/5-2). Decision deferred to Phase 5 review.

- **Phase 2 precedent as a structural reference for Phase 7** is a non-trivial cross-reference pattern within the same SKILL file — worth noting at Phase 5 review as a positive example of in-file consistency (one section providing the structural template for another).
