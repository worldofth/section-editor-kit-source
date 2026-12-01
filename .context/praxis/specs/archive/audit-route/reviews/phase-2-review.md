# Code Review: audit-route - Phase 2: Pipeline Templates

## Summary

Phase 2 authored the pipeline templates that the audit route will orchestrate at runtime. Three sequential implementation tasks landed cleanly across three commits (`b851ad7b`, `c0496d34`, `795c1e5f`):

- **audit-2-1** authored `.context/praxis/templates/base/audit-pipeline.yaml` (9-step ordered pipeline) plus a first `composition-diagram.md` edit registering the new pipeline type
- **audit-2-2** authored five sibling generator templates (`audit-recon`, `audit-finder`, `audit-verifier`, `audit-synthesis-vertical`, `audit-synthesis-horizontal`)
- **audit-2-3** authored the sixth generator (`audit-overview`), the structured finding handoff (`handoff/audit-finding.md`), the two human-decision review templates (`review/audit-step2-decision.md`, `review/audit-synthesis-review-decision.md`), and a second `composition-diagram.md` edit registering the nine new template artefacts

All three tasks passed evaluator on iteration 1 with no retries, no deviations, and `lint: passed`. The output is structurally coherent: the nine-step pipeline maps byte-for-byte against `spec.md § Architecture Overview`'s Phase 0–8 phase names; the six audit-* generator templates carry verbatim eight-H2 schema parity; the audit-overview template's three-section spine wording is byte-identical with `templates/review/phase-review.md` (verified by grep); the two human-decision templates mirror `templates/review/human-decision.md`'s structural shape; and the composition-diagram registers all nine new artefacts with no spillover into untouched sections.

Two `composition-diagram.md` edits within a single phase exercised the `handoff-runtime-read` lesson (prescribed for audit-2-3); the audit-2-3 generator's process-reflection documents the runtime-read application substantively (live `rg -n '^## '` to obtain correct section line numbers; backtick-path convention discovery that the static briefing did not name).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/templates/base/audit-pipeline.yaml` | +97 (new) | PASS |
| `.context/praxis/templates/composition-diagram.md` | +157 (edited twice) | PASS |
| `.context/praxis/templates/generator/audit-recon.md` | +100 (new) | PASS |
| `.context/praxis/templates/generator/audit-finder.md` | +100 (new) | PASS |
| `.context/praxis/templates/generator/audit-verifier.md` | +101 (new) | PASS |
| `.context/praxis/templates/generator/audit-synthesis-vertical.md` | +100 (new) | PASS |
| `.context/praxis/templates/generator/audit-synthesis-horizontal.md` | +100 (new) | PASS |
| `.context/praxis/templates/generator/audit-overview.md` | +86 (new) | PASS |
| `.context/praxis/templates/handoff/audit-finding.md` | +127 (new) | PASS |
| `.context/praxis/templates/review/audit-step2-decision.md` | +149 (new) | PASS |
| `.context/praxis/templates/review/audit-synthesis-review-decision.md` | +64 (new) | PASS |

No source files (`.ts`, `.tsx`, `.php`) touched. All deliverables under `.context/praxis/templates/` (praxis-framework infrastructure scope).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | not-applicable | No TypeScript source touched |
| Lint | PASS | `npm run lint` exits 0 cleanly |
| Tests | not-applicable | No test surface for template content |
| Build | not-applicable | No TypeScript source touched |

## What's Good

- **Three-layer cross-source-schema-parity defence held across all three tasks**: prompt directives (layer-1) + canonical-source static-context files (layer-2) + evaluator confirmatory greps (layer-3). Every grep verification listed in the task prompts returned the expected result on iteration 1.
- **Forward-dependency coordination worked cleanly**: audit-2-2 references `templates/handoff/audit-finding.md` (which doesn't exist yet at audit-2-2 authoring time); audit-2-3 lands that file, resolving the dangling reference. The intermediate state was named in the task-creation handoff as expected.
- **Eight-H2 schema parity is byte-identical across all six audit-* generator siblings** (`rg -n '^## '` returns identical eight-section ordering for `audit-recon`, `audit-finder`, `audit-verifier`, `audit-synthesis-vertical`, `audit-synthesis-horizontal`, `audit-overview`).
- **Step ID coherence between `audit-pipeline.yaml` and each generator template's opening paragraph** — every fan-out step's handoff path pattern in the pipeline YAML is referenced verbatim in the corresponding generator template's `## Output Format` section.
- **Process reflections are substantive** — all six (three generators + three evaluators) document tool-call friction concretely (composition-diagram word-budget overshoot, eight-H2 parity violation from `## Boundaries`, H2 count exceeded from in-template section headings, backtick-path convention discovery). None are process-shallow.
- **Pre-Phase-2 size-budget concerns proved unfounded**: every template is well under the 220-line soft / 280-line hard ceiling. The largest (`audit-step2-decision.md`) is 149 lines; the smallest (`audit-synthesis-review-decision.md`) is 64 lines.

---

## Section 1: Code Findings

Issues found across the eleven deliverables. Findings are categorised by severity and numbered sequentially. No Critical or High findings were surfaced; Phase 2's output is structurally coherent.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1: Task-title and project-plan both say "four agent-prompt generator templates" but enumerate five.**

Both `tasks/index.yaml:116` (the title for `audit-2-2`) and `project-plan.md:114` (Phase 2 task-2 line) say "four agent-prompt generator templates" while the body enumerates five file paths. The session-006 entry in `progress/index.yaml:64` corrected the count to "five" in its task_title field, so the corrected count is in progress narrative but the planning docs still drift. The discrepancy is documentation-only (the deliverable count of five is canonical and audit-2-2 authored five files), but the planning record contains internally inconsistent wording.

- **Suggested remediation**: edit `tasks/index.yaml:116` and `project-plan.md:114` to read "five" instead of "four". One token in each file.

**M2: composition-diagram.md is approaching catalogue-overflow territory (now 871 lines).**

audit-2-3's task-creation handoff (lines 44) flagged this: pre-Phase-2 the file was ~716 lines; after Phase 2's two edits it is 871. The catalogue's research 05 flagged ≤200 lines for catalogue indexes as a soft target — composition-diagram is not an index but a registry, so a higher budget is fair, but the file's growth trajectory crossed 800 lines this phase. Future phases (Phase 6's documentation + composition-diagram integration in particular) will add more. No code finding per se — flagged as a forward concern for the catalogue evolution.

- **Suggested remediation**: either split composition-diagram.md into a registry index + per-category detail files (matching the recently-validated audit-categories catalogue index + per-entry shape), or accept the file's growth and revisit at Phase 6. The decision is structural and should be made by the human at the decision gate, not autonomously.

### Low (L)

**L1: audit-overview.md's "three-section spine" is expressed as inline backtick strings, not actual `## Section N:` headings.**

The template's `## Output Format` section names the four canonical headings via a prose sentence with backtick-inline references rather than as standalone H2 headings within the template. This was a deliberate structural choice (documented in audit-2-3 process-reflection-generator.md) to preserve the eight-H2 schema parity surface — promoting the four section names to standalone H2s would push the H2 count to 12 and break the cross-template parity contract. The byte-identical wording is verified by `rg -F`. The template is a *prompt for the agent*, not the deliverable itself, so the backtick-inline form is the correct expression of "the agent must produce these headings in the deliverable." No functional issue — flagging for review-fix only if the human wants a more obvious structural cue (e.g., a Markdown code block fence showing the literal heading set).

- **Suggested remediation**: leave as-is. The choice is well-motivated and well-documented. If the human prefers a code-block fence around the four heading examples for visual clarity, that is a low-priority styling adjustment.

**L2: Evaluator-prompt grep patterns assumed bare H3 headings; live composition-diagram.md uses backtick-wrapped H3 paths.**

Multiple evaluator-prompt commands in the Phase 2 evaluator prompts (specifically audit-2-3's Phase S step 6, which prescribes `rg -c '^### generator/audit-'`) return zero hits against the live file because the file's H3 entries are written as `` ### `generator/audit-recon.md` `` (backtick-wrapped). The audit-2-3 evaluator process-reflection identified this and proposed the adjusted pattern `'^### .generator/audit-'`. The deliverable is correct; the evaluator prompt has a pattern bug. Both the generator's and evaluator's process-reflections flag the same gap. Flagging here so the human can update the future task-creation-template (or `prompt-markdown-only.md`) to use backtick-aware patterns when greppings composition-diagram.

- **Suggested remediation**: update the pattern in any reusable verification surface (review-fix prompt, future task-creation prompts touching composition-diagram) to `'^### .generator/...'` or to explicitly include the backtick prefix. Not a code change to the Phase 2 deliverables themselves.

**L3: audit-finding.md exceeds its 60-100 line budget guideline (127 lines).**

session-007's deviation tracking noted this as an "acceptable overshoot" (not counted as a deviation). The overshoot is load-bearing — the severity guidance table, required-vs-optional field explanations, two-example structure (finder output + empty-result case) are documentation the downstream finder/verifier agents need. Still well under the 280-line hard ceiling. No remediation needed.

**L4: Project-plan's Phase 2 task-2 file list contains five paths under a "four" label.**

The same documentation slip as M1, but the project-plan also enumerates the five paths in the bullet list immediately below — making the "four" claim self-contradicting within a single bullet. M1 is the load-bearing version of this finding; L4 is the manifestation in `project-plan.md` specifically. Tracked separately because the project-plan is project-history-of-record (frozen at task-creation time) and a different artefact than `tasks/index.yaml`.

- **Suggested remediation**: fold into M1's edit. Touch both files together.

### Process Observations

#### Common Friction Points

Aggregated from all six process-reflection files in Phase 2:

1. **Backtick-path conventions in composition-diagram.md are not documented anywhere obvious.** Both audit-2-3's generator and evaluator process-reflections name this friction independently. The convention is `` ### `generator/audit-recon.md` `` (backtick-wrapped) but neither the task-creation prompts nor the predecessor briefing files quote this convention verbatim. Discovered at runtime by reading the live file. Worth surfacing in the composition-diagram.md preamble (or in a section called "Authoring conventions for adding new entries").

2. **H2-count parity is a brittle constraint when generator agents want to expand templates with new sections.** audit-2-2's generator added a `## Boundaries` section to expand line count, then discovered the eight-H2 parity contract had been broken. Required `sed -i` to demote all five instances from H2 to H3 simultaneously. audit-2-3's generator hit a parallel friction: the audit-overview.md template's first draft used actual H2 headings (`## Section 1: Code Findings`, etc.) inside `## Output Format` as instructional subsections, pushing the H2 count to 12. Required full file rewrite to move the headings into inline backtick strings. Both failure modes share a root cause: when "preserve H2 count = N" is the cross-template parity surface, the generator's instinct to add structural sections collides with the constraint. Worth naming this tension in the catalogue-entry.md template (or wherever the eight-H2 parity is canonicalized) so future template-family-authoring tasks don't repeat the discovery cycle.

3. **Line-count expansion loops** — audit-2-2's generator went through three rounds of expansion (adding `### Boundaries` content, adding Do NOT bullets, adding Inputs bullets, expanding paragraphs) before all five templates reached 100+ lines. Each round required a `wc -l` check to confirm progress. Single-line edits to existing paragraphs didn't increment line count (text appended to the same line). A line-density caveat — "dense markdown can hit 100 lines with fewer sections than sparse markdown" — in the size-budget guidance would reduce the iteration count.

#### Effective Patterns

1. **Predecessor-handoff runtime-read worked exactly as the `handoff-runtime-read` lesson prescribes.** audit-2-3's generator read audit-2-1's `generator-result-1.md` before its first Edit on `composition-diagram.md` and `rg -n '^## '` the live file for section anchors — caught the backtick-path convention that the briefing didn't carry.

2. **Forward-dependency coordination** — audit-2-2's generator and evaluator both knew the `templates/handoff/audit-finding.md` reference was intentionally dangling until audit-2-3 landed; the prompts explicitly licensed the forward dependency. After audit-2-3 landed, all three forward references (in `audit-finder.md`, `audit-verifier.md`, and downstream consumers) resolved cleanly.

3. **Five-table cross-source-schema-parity directives** (audit-2-3 used five distinct schema axes; audit-2-2 used 14 rows in its parity table) gave the generator agents a structured layer-1 surface to verify against. Combined with the per-source canonical text in static-context files (layer-2), the three-layer defence held across all three tasks with no schema drift.

4. **Process reflections name specific tool calls and counts** — every reflection in Phase 2 includes `count: N` per friction pattern, named tool transcripts (the specific Edit / Read / Bash invocations), and concrete suggestions for prompt amendments. This shape made the meta-review's task design assessment significantly easier.

#### Prompt Improvement Recommendations

1. **Add backtick-path-convention quoting to the predecessor briefing** for any task editing `composition-diagram.md` — quote the `### \`generator/...\`` convention verbatim so generators don't re-discover it via runtime read. (Source: audit-2-3 generator + evaluator process reflections.)

2. **Add an H2-parity-aware section-expansion guidance bullet** to `coding/catalogue-entry.md` (the eight-H2 schema parity case): "If you need to add expository content to a template, use H3 or lower headings — H2s are part of the parity surface and additions break cross-template byte-identity." (Source: audit-2-2 generator process reflection's first friction pattern; audit-2-3 generator's first friction pattern is the parallel case.)

3. **Update the line-count expansion guidance** in size-budget bullets to note that dense markdown reaches 100 lines with fewer sections than sparse markdown — saves three to four expansion-iteration cycles. (Source: audit-2-2 generator process reflection's second friction pattern.)

4. **Update evaluator grep patterns for composition-diagram H3 anchors** to use `'^### .generator/...'` (backtick-aware) or document the expected count including pre-existing audit-* entries. The current bare-pattern form returns 0 hits and forces the evaluator to recognise the convention mismatch at runtime. (Source: audit-2-3 evaluator process reflection's first friction pattern; this review's L2.)

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application during Phase 2, plus suggested catalogue evolution.

### Prescribed vs Applied Analysis

**`cross-source-schema-parity` (weight 5, fundamental)** — prescribed for all three Phase 2 tasks. Applied in all three:

- **audit-2-1**: applied to map step IDs → spec.md phase names + audit-pipeline.yaml filename → composition-diagram entry parenthetical. Layer-1 directive: 10-row table in the generator prompt. Layer-2: predecessor-briefing.md quoting canonical text from spec.md Architecture Overview + the three existing base pipeline YAMLs. Layer-3: evaluator's Schema-Parity Claim grep (returned all nine expected step ID hits). **Effective** — no drift surfaced.

- **audit-2-2**: applied to map step IDs and handoff paths → live `audit-pipeline.yaml` + catalogue field names → catalogue files. Layer-1: 14-row cross-source schema parity table covering step IDs, catalogue H2s, handoff path patterns, and the `audit-finding.md` forward reference. Layer-2: three static-context files (predecessor-briefing, canonical-sources, template-shape-reference). Layer-3: evaluator's Phase P with seven sub-checks (H2 ordering, verbatim sentences, step IDs, handoff paths). **Effective** — all five generators landed with byte-identical eight-H2 ordering, verbatim sentences, and correct handoff paths.

- **audit-2-3**: applied to map three-section spine → phase-review.md + step IDs → audit-pipeline.yaml + finding format → spec.md Data Models. Layer-1: 11-row cross-source schema parity table. Layer-2: three-section-spine-reference.md quoting canonical headings verbatim. Layer-3: evaluator's Phase P with four sub-checks (audit-overview against eight-H2 + spine; audit-finding against generator-result.md; audit-step2-decision and audit-synthesis-review-decision against human-decision.md). **Effective** — all four templates' parity surfaces held byte-identical; the audit-overview template's spine wording matches phase-review.md verbatim.

**`handoff-runtime-read` (weight 4, core)** — prescribed for audit-2-3 only (composition-diagram.md was edited by audit-2-1 earlier in phase). **Applied substantively**:

- audit-2-3's generator read `audit-2-1/handoffs/generator-result-1.md` before touching `composition-diagram.md` to confirm post-audit-2-1 state.
- `rg -n '^## '` against the live `composition-diagram.md` returned correct section line numbers for insertion anchors (used live numbers, not pre-Phase-2 briefing line numbers).
- The runtime read surfaced the backtick-path convention (`` ### `generator/...` ``) that the static briefing did not name. The generator updated its insertion-anchor approach accordingly.
- The process-reflection-generator.md documents this discipline application with specific tool-call sequencing and the discovery cost-saving (audit-2-3's first Edit landed correctly because of the runtime read; if the generator had used briefing line numbers, the Edit would have failed to resolve unique anchors).

The discipline application matches the lesson's "live files win if the briefing has drifted" override exactly. Code evidence: the composition-diagram.md diff lands cleanly (153 insertions, 0 deletions, no conflicts) immediately after the existing `### \`generator/playwright-deliberate-regression-audit.md\`` subsection — anchoring against the live file's section boundary.

### Suggested Actions

**1. Weight bump candidate: `handoff-runtime-read` from 4 (core) to 5 (fundamental).**

Phase 2 is the fourth clean cross-spec application (Phase 5 e2e-5-2 was the third). The discipline now demonstrates application across:
- cef-4/5/6 (same-file sequential edits, ~100-line window)
- e2e-4-1 (evaluator runtime-read for predecessor confirmation)
- e2e-5-2 (generator runtime-read for export-shape confirmation)
- audit-2-3 (generator runtime-read for composition-diagram section anchors, including backtick-convention discovery)

The audit-2-3 application is qualitatively new: the runtime read surfaced a *convention* (backtick-wrapped H3 paths) that the briefing did not encode, not just shifted *line numbers*. The override clause expanded its applicability surface. This is the threshold the existing fundamental-weight lessons (`cross-source-schema-parity`, `acceptance-criteria`) crossed at their promotion. Defer the final decision to the human at the decision gate; this review names the candidate.

**2. New-lesson candidate (do NOT promote yet): `heterogeneous-deliverable-tasks-combine-template-patterns`.**

audit-2-3 spans three template categories (generator + handoff + review) plus a composition-diagram.md edit. The task-creation prompt used `coding/skill-implementation.md` as the catch-all base and overlaid four "combining-pattern" sections — one per deliverable surface, each naming the source template the section adapts (`generator/audit.md` for inheritance, `phase-review.md` for the spine, `human-decision.md` for the gates, `generator-result.md` for the handoff shape). The pattern worked: the evaluator's Phase P had four distinct sub-checks, one per deliverable surface, and all four passed iteration 1.

**Why not promote yet**: one application is not yet a pattern. If a similar heterogeneous-deliverable shape recurs across two more specs (the audit-route's own Phase 6 may exercise it; future routes that combine generator + handoff + review templates would also), this becomes promotion-worthy. For now: flag as observation. The task-creation-result.md in audit-2-3 already describes the "combining-patterns" approach in concrete terms — adequate documentation for the next task author who hits a similar shape.

**3. New-lesson candidate (do NOT promote yet): `forward-dependency-acceptable-when-coordinated-within-phase`.**

audit-2-2's `audit-finder.md` and `audit-verifier.md` referenced `templates/handoff/audit-finding.md` by path before audit-2-3 authored that file. The forward reference was intentional and the prompt explicitly licensed it ("the path is a forward reference that resolves when audit-2-3 ships"). After audit-2-3 landed, the reference resolved. No dangling state propagated beyond the inter-task window.

**Why not promote yet**: same logic as the heterogeneous-deliverable lesson — one application. The pattern is the operational shape of "if N tasks in the same phase coordinate to land a feature group, forward references between them are intentional intermediate state, and the evaluator does NOT flag them as dangling". Worth codifying if recurrent across future phases. For now: observation, not lesson.

**4. No new-lesson promotions warranted from Phase 2 process reflections.**

The three friction patterns surfaced in process reflections (backtick-path conventions, H2-count parity tension, line-count expansion loop) are all template-authoring friction — not pattern-level discoveries about agent discipline. They feed Section 3's template-catalogue recommendations, not Section 2's lessons.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design and recommendations for template catalogue evolution. Informed by the three Phase 2 task-creation-result handoffs.

### Task Design Assessment

**audit-2-1**: Prompt effectiveness — high. The three-layer cross-source-schema-parity defence (10-row table + predecessor-briefing.md + evaluator Schema-Parity Claim) caught no drift because none was introduced; the generator's output matched the prompt's intent on iteration 1. The predecessor-briefing layer-2 was instructive even though audit-2-1 has no actual predecessor (the briefing quoted canonical text from spec.md and the three existing base pipelines as predecessor-substitute). The "Three pipeline types" → "Four pipeline types" update prompt was a small but reader-facing claim the generator honoured cleanly.

Prompt issues — minor. The generator hit a word-budget overshoot on the composition-diagram entry (83 words, 3 over the 80-word ceiling) and required a second Edit pass to trim. The suggestion in process-reflection-generator.md ("add an explicit pre-authoring word-budget rough-count against the three existing entries") is reasonable.

Template catalogue usage — `coding/skill-implementation.md` was the correct catch-all base; the deliverable shape (one YAML + one section-insertion edit) doesn't fit `coding/catalogue-entry.md`'s schema-mirroring discipline. The rationale is named in the task-creation handoff.

Validations accuracy — `[lint]` is the convention; lint is partial coverage for `.context/praxis/templates/` files but runs as a Phase 1 mechanical check regardless. Phase S / Phase P / Phase A in the evaluator prompt are the actual structural gates. The evaluator caught what it should.

**audit-2-2**: Prompt effectiveness — high. The catalogue-entry.md adapted-with-departures base provided the right structural discipline (verbatim parity surface + per-file sub-blocks + Acceptance Reasoning enumeration). The departure was documented in `manifest.yaml` (no YAML frontmatter, no pin-sentence, no six-H2 schema — different deliverable kind). The eight-H2 schema parity held across all five sibling templates; the verbatim Working Directory / No-Fix Discipline opening / Process Reflection sections held byte-for-byte.

Prompt issues — moderate. The generator's first draft missed the line-count target across all five templates (initial range 56–88 lines vs target 100+). Required three rounds of expansion, surfacing the H2-vs-H3 distinction friction (adding `## Boundaries` H2 broke parity; demoting to H3 fixed it). The prompt could explicitly warn that any expansion content must use H3 or lower headings.

Template catalogue usage — `coding/catalogue-entry.md` was the structurally correct base even though the deliverable shape departed from the catalogue-entry schema. The disciplines that apply (verbatim parity, predecessor-output runtime-read, per-file sub-block enumeration) are exactly what audit-2-2 needed. The departure rationale is documented.

Validations accuracy — same `[lint]` convention. The evaluator's Phase P with seven sub-checks was load-bearing and caught everything it should have.

**audit-2-3**: Prompt effectiveness — high. The heterogeneous-deliverable framing (skill-implementation.md as catch-all + combining-patterns overlay) worked. The generator produced four deliverables across three template categories plus a composition-diagram.md edit on iteration 1. The `handoff-runtime-read` application produced a coherent composition-diagram.md (153 insertions, 0 deletions, clean H3 anchoring).

Prompt issues — moderate, on a known-difficult task surface. The audit-overview.md three-section spine wording vs the eight-H2 schema parity collision required a full file rewrite — the generator's first draft used actual H2 headings (12 H2 count), then rewrote to inline backtick strings (8 H2 count + verbatim wording preserved). The tension is real and should be named in the prompt (Process Observation 2 above; recommendation 2 below). The evaluator-prompt grep pattern bug (bare H3 vs backtick-wrapped) is a documentation slip in the task prompt itself — does not affect the deliverable.

Template catalogue usage — `coding/skill-implementation.md` as catch-all is reasonable. No first-class template covers four deliverables across three categories; the combining-patterns approach is the documented pattern. The audit-2-3 task-creation handoff names this clearly.

Validations accuracy — `[lint]` convention; evaluator's Phase P with four sub-checks covered all four deliverable surfaces.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| audit-2-1 | templates/base/standard-pipeline.yaml | 0 | None — used `coding/skill-implementation.md`, evaluator phase Po skipped per project-bound framing |
| audit-2-2 | templates/base/standard-pipeline.yaml | 0 | Used `coding/catalogue-entry.md` with documented schema departures (no frontmatter, no pin-sentence, no six-H2 schema) |
| audit-2-3 | templates/base/standard-pipeline.yaml | 0 | Used `coding/skill-implementation.md` with combining-patterns overlay (four deliverable surfaces, each adapting a different source template) |

### Pattern Observations

- **Customisation candidates**: None across 2+ tasks. Each task's base-template choice was appropriate to its deliverable shape; no recurring customisation pattern emerged.

- **Context removal candidates**: None. Every static context file across the three tasks (predecessor-briefing.md, canonical-sources.md, template-shape-reference.md, three-section-spine-reference.md) was actually read by the generator per the process reflections — no unused context files surfaced.

- **Optional step candidates**: None. All standard pipeline steps (generator / evaluator / documentation) fired on every task and produced substantive output. Phase Po was skipped at the evaluator with documented rationale; that's not "optional-by-default" candidacy, it's the project-bound framing applied consistently.

- **Handoff format candidates**: One — the `audit-finding.md` handoff template adopts `generator-result.md`'s YAML+frontmatter shape. This is a new handoff format added to the catalogue. The downstream consumers (verifier and synthesis agents, authored in future phases) will exercise this format at runtime; the catalogue registration is correct. No format revisions needed yet.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/coding/catalogue-entry.md` (the first-class template promoted at Phase 1 review)
- **Change**: Add an explicit guidance bullet under the parity-surface discussion: "If you need to expand a sibling template with new expository content, use H3 or lower headings — H2s are part of the byte-identical parity surface across siblings, and adding new H2s breaks cross-template parity. To add a `### Boundaries` block within `## Do NOT`, demote the heading rather than introducing a new H2."
- **Evidence**: audit-2-2 generator process-reflection (first friction pattern: "H2 count parity violation from adding ## Boundaries section"); audit-2-3 generator process-reflection (first friction pattern: "audit-overview.md H2 count exceeded 8 due to section headings in code block").
- **Rationale**: Both Phase 2 generator tasks hit the same friction — the parity-surface constraint collides with the instinct to add structural sections during line-count expansion. Documenting the resolution prevents the next template-family-authoring generator from re-discovering the demote-to-H3 fix at runtime.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/composition-diagram.md` (add a brief authoring-conventions preamble)
- **Change**: Add a "How to add a new entry" sub-section (~10 lines) near the top of the file that quotes the backtick-wrapped H3 path convention verbatim: e.g., "H3 subsection paths use backtick-wrapped file paths (`` ### `generator/foo.md` ``), not bare paths. The Template Reference list at the bottom uses backtick-wrapped paths in markdown list items."
- **Evidence**: audit-2-3 generator + evaluator process-reflections both name this friction; L2 finding above; aggregated friction point #1 in Process Observations.
- **Rationale**: The convention is currently discoverable only via reading existing entries. Future tasks editing composition-diagram.md will repeat the discovery cycle until the convention is named in the file itself.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (or wherever the Phase S grep-pattern guidance for composition-diagram lives)
- **Change**: Update the prescribed grep pattern for composition-diagram H3 anchors to be backtick-aware: `'^### .generator/audit-'` rather than `'^### generator/audit-'`. Or document the expected count adjusting for pre-existing audit-* entries.
- **Evidence**: audit-2-3 evaluator process-reflection (first friction pattern); L2 finding above.
- **Rationale**: The bare pattern returns 0 hits against the live file's format, forcing the evaluator to recognise and correct the mismatch at runtime. Naming the correct pattern in the prompt removes the friction.

**Recommendation 4** (priority: low)
- **Template**: Phase 2 task index entry / project-plan.md Phase 2 task-2 line
- **Change**: Update "four agent-prompt generator templates" to "five agent-prompt generator templates" in both `tasks/index.yaml:116` and `project-plan.md:114`.
- **Evidence**: M1 and L4 findings above; documentation drift noted from initial task-creation through Phase 2 completion.
- **Rationale**: Documentation hygiene. The bullet lists in both files enumerate five paths; the title should match. The session-006 entry already corrected the title in progress narrative.

**Recommendation 5** (priority: low, observational)
- **Template**: `.context/praxis/templates/base/audit-pipeline.yaml` (potential promotion to first-class catalogue pattern)
- **Change**: With one application (this spec), audit-pipeline.yaml is a pattern candidate. After this spec's Phase 3+ implementations land and exercise the pipeline at runtime, consider promoting it to a first-class catalogue pattern alongside `standard-pipeline.yaml`, `review-pipeline.yaml`, and `evaluator-first-pipeline.yaml`. The composition-diagram.md already registers it as the fourth Pipeline Type; promotion would be a documentation update making it a peer rather than an example of a specialised pipeline.
- **Evidence**: composition-diagram.md `## Pipeline Types` section now lists four entries; the "Four pipeline types cover the range of tasks in this system" sentence frames audit-pipeline as a peer.
- **Rationale**: Future audit-class specs (the discovery-framework spec, for instance, may benefit from an audit-style pipeline; future "review-this-codebase" routes likewise) would naturally select audit-pipeline as their base. Promotion is a recognition of the pattern's catalogue-peer status; no template-shape changes implied.

---

## Phase 2-Specific Analyses

### Dimension 1: audit-pipeline.yaml step set against spec.md

**Status: PASS.**

`rg -n '^  - step:' .context/praxis/templates/base/audit-pipeline.yaml` returns nine matches at lines 26, 31, 41, 47, 57, 66, 75, 84, 90 in the prescribed order: `baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`.

Each step ID is derived consistently from a phase name in spec.md § Architecture Overview's Phase 0–8 enumeration. The kebab-case derivations are clean:
- "Deterministic baseline" → `baseline`
- "Recon" → `recon`
- "Step-2 human-decision gate" → `step2-decision`
- "Finder wave" → `finder`
- "Verifier pass" → `verifier`
- "Vertical synthesis" → `vertical-synthesis`
- "Horizontal synthesis" → `horizontal-synthesis`
- "Synthesis-review human-decision gate" → `synthesis-review`
- "Overview" → `overview`

`type: human` count = 2 (lines 42, 85 — step2-decision and synthesis-review). Both blocks contain only `step`, `type: human`, `optional`, `prompt`, `handoff` fields — no `model`, `context`, or `dynamic` fields. Consistent with `review-pipeline.yaml`'s convention.

Baseline step (lines 26–29) contains `step: baseline`, `type: orchestrator`, `optional: false`, `handoff: audit/{date}-{n}/baseline/`. No `model:` key. The `type: orchestrator` marker explicitly signals "orchestrator runs this; no subagent dispatch", which is cleaner than relying on absence-of-model as the implicit cue.

No Code Findings.

### Dimension 2: Cross-template schema parity across six audit-* generators

**Status: PASS — byte-identical eight-H2 ordering across all six templates.**

`rg -n '^## '` on all six audit-* templates returns the same canonical order:

```
## Your Task
## Inputs You Read
## Working Directory
## How to Work
## The No-Fix Discipline
## Output Format
## Do NOT
## Process Reflection
```

Each template's inheritance sentence is verbatim at line 3: "This template **inherits from** `templates/generator/audit.md`. The auditor framing (deliverable IS the work product, not text-to-be-relayed) and the no-fix discipline (you do NOT fix anything you find; fixes belong to a downstream phase) apply verbatim. Sections below are agent-specific overlays."

Each template's opening No-Fix Discipline sentence is verbatim: "**You MUST NOT fix anything you find during this audit.**" (`rg -cF` returns 1 in each of the six files.)

Step ID references in opening paragraphs verified for each template:
- audit-recon.md → `recon` at line 3
- audit-finder.md → `finder` at line 3
- audit-verifier.md → `verifier` at line 3
- audit-synthesis-vertical.md → `vertical-synthesis` at line 3
- audit-synthesis-horizontal.md → `horizontal-synthesis` at line 3
- audit-overview.md → `overview` at line 3

Handoff path patterns in each fan-out template's `## Output Format` section match `audit-pipeline.yaml`'s `handoff:` field for the corresponding step:
- audit-finder.md → `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` (matches audit-pipeline.yaml:55)
- audit-verifier.md → `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` (matches audit-pipeline.yaml:64)
- audit-synthesis-vertical.md → `audit/{date}-{n}/syntheses/vertical/{area}.md` (matches audit-pipeline.yaml:73)
- audit-synthesis-horizontal.md → `audit/{date}-{n}/syntheses/horizontal/{category}.md` (matches audit-pipeline.yaml:82)
- audit-overview.md → `audit/{date}-{n}/overview.md` (matches audit-pipeline.yaml:97)

No Code Findings.

### Dimension 3: audit-overview.md three-section spine byte-identity

**Status: PASS — byte-identity preserved via inline backtick strings.**

The four canonical heading strings appear verbatim in audit-overview.md at line 46 as inline backticked references within a single prose sentence in `## Output Format`:

> The four headings in order are: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

`rg -F` for each of the four heading strings returns ≥1 hit in audit-overview.md and ≥1 hit in phase-review.md. The wording is byte-identical.

The choice to express the spine as backtick-inline strings rather than as standalone H2 headings is deliberate: promoting the four headings to standalone H2s would push audit-overview.md's H2 count to 12 and break the cross-template parity contract with the other five audit-* templates (which carry exactly eight H2s). The template is a prompt-for-the-agent, not the deliverable; the agent reading this template will see the canonical wording and produce the deliverable with literal H2 headings. The downstream `review-fix.md:15` parser reads the deliverable, not this template, so the parser contract is satisfied.

No Code Findings. The trade-off is documented in audit-2-3's process-reflection-generator.md and was resolved correctly. L1 above flags this as an observational note only.

### Dimension 4: audit-finding.md shape against generator-result.md + spec Data Models

**Status: PASS.**

`rg -c '^---$'` returns 9 in audit-finding.md (well above the ≥2 required for at least one frontmatter pair).

All twelve canonical field names from the spec's finding format are present:
- `finding_id` (line 48)
- `file` (line 49)
- `category` (line 51)
- `severity` (line 52)
- `confidence` (line 53)
- `evidence` (line 54, with sub-fields `deterministic`, `cited_code`, `references` at lines 55, 59, 61)
- `what` (line 62)
- `why` (line 63)
- `suggested_direction` (line 64)
- `tags` (line 65)
- `verifier_status` (line 66)
- `verifier_notes` (line 67)

Empty-result case documented at lines 89–111: `findings: []` with `notes` entry naming the empty pre-filter result and quoting the tool output format. Explicit "Do NOT fabricate findings" directive present.

Dual-reader contract present: the template's opening paragraph names both finder (writer) and verifier (annotator). `verifier_status`/`verifier_notes` blank-in-finder-output instruction is explicit at lines 66–67 and at lines 80–85.

Severity guidance table at lines 117–122 maps `critical | high | medium | low` to descriptions consistent with the spec's Data Models section.

No Code Findings.

### Dimension 5: Two human-decision templates against human-decision.md

**Status: PASS.**

audit-step2-decision.md:
- `rg -c '^## Decision'` returns 3 (Decisions 1, 2, 3 — Areas, Categories per Area, Effort Estimates)
- `rg -c '^### Options'` returns 3 (one per decision)
- `rg -c '^### Response Format'` returns 3 (one per decision)
- Canonical handoff path `audit/{date}-{n}/gates/step2-decision.md` present at lines 5 and 145 (matches audit-pipeline.yaml:45)

audit-synthesis-review-decision.md:
- `rg -c '^## Decision'` returns 1 (Decision 1 — Synthesis Review)
- `rg -c '^### Options'` returns 1
- `rg -c '^### Response Format'` returns 1
- Canonical handoff path `audit/{date}-{n}/gates/synthesis-review.md` present at lines 5 and 53 (matches audit-pipeline.yaml:88)

Both templates name the orchestrator's main-thread dialogue framing in their opening paragraphs ("The orchestrator runs in the main conversation thread"). Both close with an "After [the Decision(s)]" section documenting orchestrator routing for each option (PROCEED / REQUEST_REVISION / CANCEL or APPROVE / MODIFY / CANCEL paths).

audit-step2-decision.md's Decision 3 uses APPROVE / ADJUST / CANCEL (not APPROVE / MODIFY / CANCEL) — `ADJUST` is a more precise verb for revising effort estimates than `MODIFY` would be. This is a content-appropriate variation, not a drift.

No Code Findings.

### Dimension 6: composition-diagram.md coherence after two phase-2 edits

**Status: PASS.**

H2 section structure (from `rg -n '^## '`):
```
7:  ## Catalogue Philosophy
15: ## Pipeline Types
27: ## Generator Templates
521: ## Evaluator Templates
659: ## Handoff Templates       ← NEW (audit-2-3)
674: ## Review Templates         ← NEW (audit-2-3)
700: ## Documentation Templates
728: ## Review Task Composition
744: ## Optional Steps and Conditional Sections
752: ## Template Reference
825: ## Composition Example
```

Pipeline Types section count update: line 17 reads "Four pipeline types cover the range of tasks in this system:" (previously "Three"). audit-2-1's edit landed.

Audit-pipeline entry: line 25, `**Audit pipeline** (`base/audit-pipeline.yaml`)` — 77-word paragraph, dense and technical, matching the surrounding three entries' style.

Six new generator subsections (from `rg -n '^### '` filtered for audit-*):
- `### \`generator/audit-recon.md\`` (line 180)
- `### \`generator/audit-finder.md\`` (line 197)
- `### \`generator/audit-verifier.md\`` (line 214)
- `### \`generator/audit-synthesis-vertical.md\`` (line 231)
- `### \`generator/audit-synthesis-horizontal.md\`` (line 248)
- `### \`generator/audit-overview.md\`` (line 265)

All six are placed immediately after `### \`generator/playwright-deliberate-regression-audit.md\`` (line 161) and before `### \`generator/ui-authoring-audit.md\`` (line 282). The placement honours the catalogue's clustering of audit-related templates.

Handoff Templates section: new `## Handoff Templates` H2 at line 659, with preamble paragraph and `### \`handoff/audit-finding.md\`` subsection at line 663.

Review Templates section: new `## Review Templates` H2 at line 674, with preamble and two subsections:
- `### \`review/audit-step2-decision.md\`` (line 678)
- `### \`review/audit-synthesis-review-decision.md\`` (line 689)

Template Reference list (`## Template Reference` at line 752): 10 new entries across Base Pipeline Templates (1: `base/audit-pipeline.yaml` at line 760), Generator Templates (6: all six `generator/audit-*.md` at lines 785–790), Handoff Format Templates (1: `handoff/audit-finding.md` at line 815), Review Templates (2: both `review/audit-*.md` at lines 807–808). All present.

No spillover: `git diff --stat` confirms only `composition-diagram.md` was modified across the two edits; Pipeline Types section, Evaluator Templates section, opening philosophy, and Documentation Templates sections all untouched.

The audit-2-3 generator's `handoff-runtime-read` application is documented in its process-reflection-generator.md: the live `composition-diagram.md` was read via `rg -n '^## '` before each Edit to obtain correct section line numbers. The backtick-path convention discovery was made via runtime read.

No Code Findings on file coherence. M2 above flags the file's growth trajectory (now 871 lines) as a forward concern for catalogue evolution, not a finding on this phase's output.

### Dimension 7: Forward-dependency resolution

**Status: PASS — all forward dependencies resolve.**

audit-2-2's `audit-finder.md` and `audit-verifier.md` reference `templates/handoff/audit-finding.md` by path. After audit-2-3 lands that file:

```
$ ls .context/praxis/templates/handoff/audit-finding.md
.context/praxis/templates/handoff/audit-finding.md
$ rg -F 'templates/handoff/audit-finding.md' .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md
audit-finder.md:42: See `templates/handoff/audit-finding.md` for the full finding schema...
audit-verifier.md:51: See `templates/handoff/audit-finding.md` for the full finding schema...
```

Both references resolve to a live file.

Cross-source-schema-parity check between audit-pipeline.yaml's handoff paths and the corresponding generator templates' `## Output Format` references — confirmed in Dimension 2 above. Every `handoff:` line in audit-pipeline.yaml has a corresponding `## Output Format` reference in the relevant template using the same path pattern.

No Code Findings.

### Dimension 8: Task-title vs project-plan discrepancy for audit-2-2

**Status: FINDING — Medium severity (M1) + Low severity (L4).**

`rg -n 'four agent-prompt' .context/praxis/specs/audit-route/tasks/index.yaml` returns 1 hit at line 116 (the title field).

`rg -n 'four agent-prompt' .context/praxis/specs/audit-route/project-plan.md` returns 1 hit at line 114 (the Phase 2 task-2 bullet header).

Both files say "four agent-prompt generator templates" but enumerate five file paths in the body. Five is canonical (audit-2-2 authored five files; the evaluator confirmed all five at iteration 1; the session-006 entry corrected to "five" in its task_title narrative).

The prompt for this review specifically expected `0 hits in project-plan.md` — that expectation was wrong; project-plan.md also contains "four agent-prompt" at line 114. The discrepancy lives in both planning documents, not just the task-index title.

See M1 and L4 above. Suggested remediation in Recommendation 4 (Section 3): touch both files together in a single review-fix edit.

---

## Recommendation: APPROVE

Phase 2's three implementation tasks produced eleven deliverables (one base pipeline YAML, six generator templates, one handoff template, two human-decision review templates, two composition-diagram edits in one file) on iteration 1 across all three tasks with no retries, no deviations, and no Critical or High findings.

The cross-source-schema-parity defence held across all three tasks at three levels (prompt directive + canonical-source static context + evaluator confirmatory grep). The handoff-runtime-read application in audit-2-3 produced a coherent composition-diagram.md edit with no spillover. The forward-dependency coordination between audit-2-2 and audit-2-3 resolved cleanly.

The findings surfaced are documentation-quality matters (M1/L4: a "four vs five" wording slip in two planning documents; L1: a styling observation on the three-section spine expression; L2/L3: process-reflection-driven prompt-template improvements). None block the deliverables' use in Phase 3. The Medium-severity findings (M1, M2) are forward-looking — M1 is a one-token edit per file; M2 is a phase-6-or-later catalogue-evolution decision.

Phase 3 (Route Skeleton + Recon + Baseline) can proceed using all Phase 2 deliverables as inputs. The SKILL.md authoring will reference audit-pipeline.yaml's nine-step shape, the six audit-* generator templates' agent-specific prompts, and the two human-decision review templates' main-thread dialogue scripts.

**Phase 2 — APPROVE.**

The review-fix step (conditional on the human's decision at the gate) can address M1/L4 in two file edits and update the prompt-template improvement candidates (L2, recommendations 1–3) as a low-priority catalogue evolution pass. The Recommendation-5 promotion of audit-pipeline.yaml to a first-class catalogue pattern is deferred to a future spec when the pattern's second application emerges.
