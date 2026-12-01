# Context References — df2-1-1

## Runtime reads (open before drafting)

These files are required reading before authoring `.frameworks/discovery/routes/discovery-framework/SKILL.md`. The first six are reading-list discovery context for the SKILL's shape; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/discovery-framework-v2/spec.md` — the spec being implemented. The **Requirements** and **Acceptance Criteria** sections name the exact SKILL surface the deliverable must carry. The **Data Models** section confirms the artefact format the SKILL writes.
2. `.frameworks/discovery/routes/discovery-identity/SKILL.md` — canonical v1 reference for the four-phase shape this task collapses to three phases. Read the Element 4 multi-framework clause specifically — that clause is being deleted; the new SKILL has no per-invocation N-framework branching. Read the Element 1 re-entry probe, Element 3 coverage-map tracking, Element 4 artefact format, and Element 5 commit discipline carefully — those four become the new SKILL's four Elements (with framework-id scoped to a single framework rather than a category).
3. `.frameworks/discovery/routes/discovery-audience/SKILL.md` — second reference confirming the duplication pattern. Cross-check that the four category SKILLs are 95% mechanically duplicated so you understand what is being collapsed; do not invent variance the v1 SKILLs do not contain.
4. `.frameworks/discovery/references/communication-style.md` — prose-over-lists convention. The SKILL prose itself must honour this style; the discipline applies throughout the deliverable.
5. `.frameworks/discovery/routes/discovery/SKILL.md` — the v1 orchestrator. The new `discovery-framework` SKILL is dispatched FROM the orchestrator (after Phase 2's rewrite) with `{subject-id} {framework-id}` positional args. Read the Phase 3 dispatch shape so the new SKILL's return-to-orchestrator contract aligns.
6. `.context/discovery/frameworks/ikigai.md` — example framework definition the SKILL reads at dispatch time. Confirm the Purpose / Coverage map / Facilitator notes / Primary sources sections are present; the new SKILL's Phase 2 conversational loop reads the Facilitator notes section verbatim into context rather than carrying its own per-framework prose.
7. `.context/discovery/questions/ikigai/index.yaml` — example question index. Confirm the schema (`{id, weight, lens, status, summary, file}` per entry; top-level `coverage_lenses`, `framework_id`, `framework_category`); the SKILL's Phase 2 deployment loop reads from this schema.
8. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
9. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## What the predecessor reads tell you (anchor facts)

- The v1 SKILL prose at `discovery-identity/SKILL.md` runs in **four phases**: Subject Load and Re-entry Check / Framework Filter and Ordering / Per-Framework Session Loop / Artefact Close. The new SKILL collapses to **three phases** — Phase 2 (Framework Filter and Ordering) is owned by the orchestrator now and is deleted from the SKILL.
- The v1 SKILL carries a **Five-Element Contract**: re-entry detection, skip-with-reason logging, coverage-map tracking, session-artefact format, commit discipline. The new SKILL carries a **Four-Element Contract** — Element 2 (skip-with-reason) is deleted entirely because per-framework dispatch makes mid-session skip semantically incoherent (the orchestrator decides what runs; the SKILL just runs one framework end-to-end).
- The v1 SKILL has a **Per-Framework Facilitator Notes** section listing per-category-framework rhythm guidance (one paragraph per framework: ikigai / dharma / golden-circle / archetypes for identity). The new SKILL has **no equivalent section** — that content is duplicated into the framework definition files at `.context/discovery/frameworks/{framework-id}.md` under `## Facilitator notes`, and the new SKILL reads that section verbatim at dispatch time. The new SKILL carries no per-framework-conditional prose inside its body.
- The v1 SKILL's Element 4 contains a **multi-framework session clause** describing one invocation producing N sibling artefacts. The new SKILL's Element 3 (was Element 4) asserts **single-framework-per-invocation** — by orchestrator-dispatch construction, one invocation produces one artefact at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`.
- The v1 artefact YAML appendix contains a `skipped-frameworks:` array. The new SKILL's Element 3 schema **drops** this field. Existing artefacts on disk retain the field as historical record; the parser ignores it. Phase 4 of this spec sweeps `skipped-frameworks` from documented templates separately.
- The v1 artefact `re-entry-markers` shape **survives** — it carries continuation tracking for the Continue / Fresh v{n+1} / Switch routing in Element 1.

## What the new SKILL must NOT carry

These are the v1 surfaces that are deleted in v2; the new SKILL must not embed them:

- No `## Per-Framework Facilitator Notes` H2 section.
- No `if category ==` or category-conditional branching anywhere in the SKILL body.
- No skip-with-reason / skip-log content (no Element 2 in the new contract; no `skipped-frameworks` field in the artefact appendix).
- No multi-framework session prose under Element 4 ("when a single invocation … runs workshops across two or more frameworks …"). The new SKILL's Element 3 explicitly asserts single-framework-per-invocation.
- No question-ledger references. The question-ledger surface is being deleted across the entire framework (Phase 4 sweep handles the surviving routes); the new SKILL does not write to or reference any question-ledger.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff so the spec or briefing can be reconciled.
