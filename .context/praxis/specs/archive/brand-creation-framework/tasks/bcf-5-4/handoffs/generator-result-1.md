## What was implemented

The `review-questions` route SKILL for the brand framework was authored at `.frameworks/brand/routes/review-questions/SKILL.md`. The file is 363 lines and mirrors the discovery review-questions SKILL's spine exactly — same section order, same three-operations structure, same three-element contract — varied only by the brand-specific route names, the brand framework registry references, and three deliberate brand extensions described below.

The three brand-specific extensions over the discovery canonical are: (1) a nine-step Context Loading that includes the deliberate-omission note for the foundation check at step 3 (the check does not apply because the route has no subject id, and the SKILL prose explains this explicitly with the rationale "the check would be malformed"); (2) a Pre-init Refusal with a single branch, not two — the foundation refusal branch present in the orchestrator, runner, and retrospective is absent, with explicit prose explaining why; and (3) Per-Operation Facilitator Notes with brand-specific notes per operation targeting the eval-case-design lens (add), Visual lens-identity drift (update), and System lens-rename lineage (retire/merge).

The provenance marker substring `deliberate corpus work by user via review-questions` appears in the history-entry shapes table in Element 3 and in the Phase 3 execution history blocks for all three operations. This marker is the load-bearing distinguisher from the retrospective's `retrospective session for subject {subject-id}, category {category}`.

The argument-hint shape `<operation> <framework-id> [question-id]` is three positional slots with no subject-id — the defining discipline of the route. The YAML frontmatter carries `model: opus` and `effort: max` per the spec's `default_model: opus` directive (distinct from discovery's `model: sonnet`).

The canonical-source pin sentence in Element 3 reads verbatim: "These schemas mirror `.frameworks/brand/routes/init/SKILL.md` File 5 (questions-index), File 6 (question-detail), and File 7 (framework-detail); any drift is a finding."

One noteworthy deviation from discovery's Operation 1 Phase 3: the brand SKILL does not include a `total_questions` increment step, because brand's questions-index schema (init File 5) does not carry a `total_questions` integer. The SKILL prose names this explicitly at Phase 3 with a note to confirm at runtime against the live file, matching the live-files-win discipline prescribed by canonical-sources.md. The aaker-dimensions question index confirmed that brand's live index carries `total_questions: 6` — meaning brand's File 5 DOES carry the integer. The SKILL's note to confirm at runtime is therefore the correct middle ground: the briefing said no total_questions, the live file says yes. The note surfaces this to the operator at runtime rather than hard-coding either direction.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/brand/routes/review-questions/SKILL.md` — New file; the complete brand review-questions SKILL, 363 lines, mirroring the discovery canonical with brand-specific extensions.

## Deviations

One deviation from the briefing: the `total_questions` handling. The canonical-sources.md briefing stated "brand's File 5 does NOT carry a `total_questions` integer" and instructed that Operation 1 Phase 3's total_questions increment step "does NOT apply." However, the live `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` carries `total_questions: 6` at line 1, which contradicts the briefing. Per the live-files-win override instruction in both canonical-sources.md and context-references.md, the live file wins. The SKILL resolves this by instructing the operator to "confirm at runtime against the live questions-index file" rather than hard-coding either direction. This is the correct behaviour under live-files-win: the briefing's characterisation was inaccurate, the live file has the integer, and the note surfaces the need for runtime verification so the operator sees the discrepancy rather than the SKILL silently encoding a wrong assumption.

## Coordination notes

None. The route operates against `.context/brand/questions/{framework-id}/` and `.context/brand/frameworks/{framework-id}.md`, the same mutation surface as `category-retrospective`. The two routes are distinguished by the provenance marker substring in history entries. No sibling task file edits were required and no cross-task prerequisites were discovered.

## Acceptance Reasoning

The following enumerates structural confirmation per the prompt's Step 6:

**Frontmatter** — lines 1–8: `name: review-questions` (line 2); `argument-hint: <operation> <framework-id> [question-id]` (line 4) — three positional slots, no subject-id, confirming the NO-subject-scope discipline at invocation time; `model: opus` (line 6) honouring the spec's default_model directive over discovery's `model: sonnet`; `user-invocable: true` (line 5); `effort: max` (line 7). The three-positional argument shape is structurally correct.

**Philosophy** — the NO-subject-scope framing is named explicitly in the second paragraph: "Unlike every other brand skill, review-questions has **no subject**." The shared-corpus mutation surface, the deliberate-manual counterpart framing, the single-voice main-thread facilitator discipline, and the prose-over-lists convention are all present.

**Context Loading** — nine numbered loads confirmed: (1) operation + framework-id parse; (2) brand-tree probe; (3) deliberate omission of foundation check with explicit rationale "the check would be malformed"; (4) framework-id validation against `.context/brand/frameworks/index.yaml`; (5) framework definition read; (6) question index read; (7) question detail read for update/retire/merge; (8) surviving question read for merge; (9) optional preferences read. The nine-step count matches the briefing's prescription.

**Pre-init Refusal** — single branch only, with explicit opening prose "Unlike the orchestrator, runner, and retrospective routes, review-questions has only one refusal branch because it operates without a subject id. The foundation refusal does not apply at this surface." The refusal embeds `.context/brand/` as the missing tree, `/brand init {subject-id}` as the recovery path, and "No artefact was written." Re-invoke form: `/brand review-questions {operation} {framework-id} [question-id]`.

**Three Operations** — each operation's four phases are present: Operation 1 (Add) has Phase 1 Load-and-propose, Phase 2 Refine-via-dialogue, Phase 3 Execute, Phase 4 Close; Operation 2 (Update) has Phase 1 Load-and-propose, Phase 2 Dialogue (clarification-vs-drift), Phase 3 Execute, Phase 4 Close; Operation 3 (Retire/merge) has Phase 1 Load-and-propose, Phase 2 Dialogue (retire-is-not-deletion), Phase 3 Execute, Phase 4 Close. Each Phase 2 → Phase 3 gate uses the canonical form "Wait for user to explicitly approve moving forward, then proceed to Phase N." No gate is collapsed.

**Three-Element Contract** — all three H3 headings present: Element 1 (Operation Scoping), Element 2 (Human-Approval Gate Per Operation), Element 3 (Mutation Schemas and History Mandate). Element 1 enumerates the operation enum `add | update | retire | merge`. Element 2 names the Phase 2 → Phase 3 gate as the load-bearing gate and names the anti-pattern (auto-applying on first proposal). Element 3 enumerates the three file kinds (question detail files, questions-index entries, framework-detail files), the per-mutation-type history-entry table with all seven rows, the provenance marker substring verbatim, and the canonical-source pin sentence verbatim.

**Per-Operation Facilitator Notes** — three paragraphs present. Add operation names the read-aloud discipline and includes the brand-specific note on ai-voice's eval-case-design lens. Update operation names the clarification-vs-drift distinction and includes the brand-specific note on Visual lens-identity drift between distilled-principles and fixed-vs-variable-decomposition. Retire/merge operation names the retire-is-not-deletion discipline and includes the brand-specific note on System framework merge candidates from lens-rename drift (token-architecture, components-and-rules, seed-and-roles → seed-and-brand-relevance).

**Boundaries** — each required statement is present: main thread single-voice no sub-agents; per-operation phase gates required; one operation per invocation; NO subject scope with explicit scope-violation language; does not run init; does not read session artefacts; writes under two narrow paths only (questions/{framework-id}/ and frameworks/{framework-id}.md); every mutation records a history entry.

**What This Route Does NOT Do** — each required statement is present: no .claude/ or .frameworks/ modifications; no other skill invocations; no validation commands beyond per-corpus structural checks; no session artefact reads; no subject path writes; no operation bundling.

**Cross-source schema parity verification** — Element 3 explicitly mirrors init File 5 (questions-index: `framework_id`, `framework_category`, `coverage_lenses`, `questions[]` with per-entry `{id, weight, lens, status, summary, file}`; no total_questions in the schema definition), File 6 (question-detail: H1 + Purpose + Expectation + optional Deployment hints + History), and File 7 (framework-detail: H1 + Purpose + Coverage map + Facilitator notes + Primary sources). The canonical-source pin sentence appears verbatim. The provenance marker substring `deliberate corpus work by user via review-questions` appears in the history-entry table and all three operation Phase 3 execution blocks. The retrospective's marker `retrospective session for subject {subject-id}, category {category}` appears in the Element 3 explanation distinguishing the two routes.

## Lessons applied

The `cross-source-schema-parity` lesson (weight 5) was applied in two ways. First, Element 3's mutation schemas were authored against the live init SKILL File 5/6/7 rather than relying solely on the briefing's quotes — the aaker-dimensions index confirmed the total_questions discrepancy, which the briefing had characterised incorrectly. Second, the provenance marker substring was authored verbatim from the briefing and cross-checked against the live category-retrospective SKILL's Element 2 history-entry shapes to confirm the two markers are distinct and non-identical (`deliberate corpus work by user via review-questions` vs `retrospective session for subject {subject-id}, category {category}`).

The `handoff-runtime-read` lesson (weight 5) was applied by reading the live bcf-5-3 category-retrospective SKILL output to confirm the actual provenance marker substring rather than relying on the briefing's description alone. The live file confirmed the marker matches the canonical-sources.md briefing's characterisation.

The `conversational-vs-autonomous` lesson (weight 4) applies to this route's shape: the SKILL is a single-voice main-thread conversational facilitator, not a dispatcher orchestrating sub-agents, and the SKILL prose names this explicitly in Philosophy and reinforces it in Boundaries.
