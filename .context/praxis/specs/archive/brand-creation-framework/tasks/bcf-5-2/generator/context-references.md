# Context References — bcf-5-2

## Runtime reads (open before drafting)

These files are required reading before authoring `.frameworks/brand/routes/brand-framework/SKILL.md`. The first eleven are reading-list discovery / brand context; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `brand-framework` description; **Data Models / Session artefact section** (the canonical YAML appendix schema — bcf-5-2's Element 3 mirrors this byte-for-byte); Cross-cutting framework requirements (per-framework commit discipline; Logic-vs-Treatment tagging at session close; provenance citations in YAML appendix; lazy context loading); Architecture Overview (one-shared-per-framework-runner-from-day-one discipline; the rg-asserted no-category-branching audit); Acceptance Criteria (AC1 no category branching, AC4 per-framework commit, AC5 Logic-Treatment tagging in every workshop artefact, AC10 visual-artefact embedding in Visual+System session artefacts, AC11 lazy context loading bound).
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5 / bcf-5-2 section names the three-phase gated flow + four-element contract verbatim, the three brand-extensions explicitly (Logic-Treatment Option A tagging at Phase 3 close; provenance-citations recording; visual-artefact authoring permission for Visual + System), the NO-category-branching discipline with the rg-assertion, and the Future-direction H2 Option C upgrade-trigger framing.
3. `.frameworks/discovery/routes/discovery-framework/SKILL.md` — **canonical reference** for the runner shape (169 lines). The brand runner mirrors this file exactly, varied only by route names, the three brand categories, the three documented brand-extensions, and the new Future-direction H2.
4. `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
5. `.frameworks/brand/routes/init/SKILL.md` — **CRITICAL load-bearing read**. File 2 of 8 (the session template inline at lines ~331-400) carries the canonical YAML appendix schema bcf-5-2's Element 3 mirrors. The pin sentence at the end of File 2 ("This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding.") anchors the cross-source schema parity discipline.
6. `.frameworks/brand/routes/brand/SKILL.md` — bcf-5-1's output (Phase 5 sibling, authored first). Confirms the orchestrator's dispatch target shape; the runner is what the orchestrator dispatches to on user acceptance. **If bcf-5-1 has not yet shipped at runtime, the runner can still be authored — they are independent in their on-disk shape, related only by the orchestrator dispatching to the runner.**
7. `.frameworks/brand/templates/frameworks/aaker-dimensions.md` (bcf-2-1) — example Verbal framework definition. Confirms the framework-definition shape the runner reads at dispatch time (H1 framework name + `## Purpose` + `## Coverage map` + `## Facilitator notes` + `## Primary sources`).
8. `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` (bcf-2-2) — example Verbal question index. Confirms the question-index shape the runner reads (`framework_id` + `framework_category: verbal` + `coverage_lenses[]` + `questions[]` with per-entry `{id, weight, lens, status, summary, file}`).
9. `.frameworks/brand/templates/frameworks/spacing-shape-motion.md` (bcf-4-1) — example System framework definition. **Load-bearing for Phase 2's visual-artefact authoring permission**: its Facilitator notes carry the structured-form-fill bias cue AND the three-lens visual-artefact embedding affordances (spacing-scale + shape-radius + motion-easing-and-duration matrices). The runner reads this verbatim and surfaces it in Phase 2 — facilitation variance lives in the framework definition, NOT in the runner body.
10. `.frameworks/brand/templates/frameworks/semiotic-positioning.md` (bcf-3-1) — example Visual framework definition. Confirms the Visual-specific four-corner-square mermaid embedding affordance in Facilitator notes.
11. The predecessor handoffs at:
    - `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-3/handoffs/generator-result-*.md` (highest-numbered iteration) — **load-bearing for Element 3 schema parity**; confirms File 2's exact schema.
    - `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-1/handoffs/generator-result-*.md`, `tasks/bcf-3-1/handoffs/generator-result-*.md`, `tasks/bcf-4-1/handoffs/generator-result-*.md` — framework definition shapes per category.
    - `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-2/handoffs/generator-result-*.md`, `tasks/bcf-3-2/handoffs/generator-result-*.md`, `tasks/bcf-4-2/handoffs/generator-result-*.md` — question corpus shapes per category.
    - `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-1/handoffs/generator-result-*.md` — sibling orchestrator shape (Phase 5 sibling, optional read).
12. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
13. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read bcf-1-3 + the example framework definitions + question corpora handoffs before authoring. The runner SKILL's content depends on:

- The **session template at `.context/brand/templates/session.md`** (bcf-1-3 File 2) existing with the documented YAML appendix schema (6 keys: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`). The runner's Element 3 mirrors this **byte-for-byte**. The canonical-sources.md static-context file carries the verbatim quote.
- The framework registry at `.context/brand/frameworks/index.yaml` (bcf-1-3 File 1) with `total_frameworks: 24`, `categories: [verbal, visual, system]`, 24 entries. The runner's Context Loading step 5 reads this to look up the dispatched framework's `category`.
- Framework definition files at `.context/brand/frameworks/{framework-id}.md` (bcf-2-1 / bcf-3-1 / bcf-4-1) with the five-section spine (H1 + Purpose + Coverage map + Facilitator notes + Primary sources). The runner's Context Loading step 6 reads the dispatched framework's definition. Per-framework facilitation variance (including the System category's structured-form-fill bias cue and Visual+System's visual-artefact embedding affordances) lives in the Facilitator notes — the runner reads them verbatim into context.
- Question index files at `.context/brand/questions/{framework-id}/index.yaml` (bcf-2-2 / bcf-3-2 / bcf-4-2) with the `coverage_lenses[]` + `questions[]` shape. The runner's Context Loading step 7 reads the dispatched framework's question index; the `coverage_lenses[]` array drives Phase 2's coverage tracking.

If any predecessor handoff records a deviation that changes the schema shape, the predecessor's actual output wins; reflect the divergence in the runner SKILL prose and flag it in your handoff. **The most critical drift hazard is bcf-1-3 File 2 schema drift** — if the live session template at `.context/brand/templates/session.md` (or the inline content in bcf-1-3's SKILL) carries different keys than the briefing's canonical-sources quote, the live file wins and Element 3 aligns to the live shape.

## What the predecessor reads tell you (anchor facts)

- **Discovery's runner is 169 lines** with this structural spine: YAML frontmatter + opening one-sentence role-statement + `## Philosophy and Lifecycle Role` + `## Context Loading on Startup` (7-step numbered list) + `## Pre-init Refusal` (single branch) + `## Phase-Gated Session Flow` (3 H3 phases: Subject Load + Re-entry / Conversational Workshop Loop / Artefact Close) + `## The Four-Element Contract` (4 H3 sub-sections: Re-entry Detection / Coverage-Map Tracking / Session-Artefact Format / Commit Discipline) + `## Boundaries` + `## What This Route Does NOT Do`. The brand runner mirrors this spine with:
  - Context Loading expanded to 9 loads (adds foundation existence check at step 4 + preferences read at step 9)
  - Pre-init Refusal expanded to 2 branches (foundation absent + brand tree absent)
  - Phase 2 extended with the visual-artefact authoring permission for Visual + System categories
  - Phase 3 extended with the Logic-Treatment tagging prompt + provenance-citations capture
  - Element 3 YAML appendix extended with two new keys (`logic-treatment-tags`, `provenance-citations`) and a canonical-source pin sentence
  - A new `## Future direction` H2 section naming Option C as v2 upgrade

- **The session-artefact YAML appendix schema** (bcf-1-3 File 2 canonical):
  - `questions-deployed: []` — array; each entry `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`
  - `lenses-touched: []` — array of lens ids
  - `logic-treatment-tags: []` — array; each entry `{artefact-name, tag: logic|treatment, rationale}` **(brand-specific)**
  - `provenance-citations: []` — array; each entry `{foundation-section: "..."}` **(brand-specific)**
  - `session-retrospective-notes: ""` — string
  - `re-entry-markers: null` — null OR `{predecessor, continuation-point}`

  All hyphenated keys (NOT underscored). Element 3's YAML example block must use this exact byte-for-byte shape.

- **The three documented brand-extensions** beyond discovery's runner:
  1. **Logic-Treatment Option A tagging at Phase 3 close** — the user is prompted to tag each principle/asset/rule as `logic` (invariant) or `treatment` (variable). The v1 default is Option A (at-close); Option C (in-composition) is the v2 upgrade target named in the Future-direction H2 and gated on the `logic-treatment-prompt-style: in-composition` preference.
  2. **Provenance-citations recording at Phase 3 close** — the user names the foundation.md H2 section titles the session drew from. The `foundation-impact` route reads these per-artefact citations to scope its analysis.
  3. **Visual-artefact authoring permission for Visual + System categories** — Phase 2's workshop loop may author mermaid blocks, inline HTML swatches, SVG, and image references in the session prose. Standalone working artefacts (separate SVG files, downloaded images) land at `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`. The framework definition's Facilitator notes describe per-framework embedding affordances; the runner reads them verbatim and surfaces them — facilitation variance lives in the framework definition, NOT in the runner body.

- **The NO category-conditional branching discipline** (the cornerstone discipline anchored on the discovery v1→v2 collapse lesson). The SKILL body must not contain `if category`, `category ==`, `switch.*category`, or any equivalent. Auditable via:

  ```
  rg "if category" .frameworks/brand/routes/brand-framework/SKILL.md
  rg "category ==" .frameworks/brand/routes/brand-framework/SKILL.md
  rg "switch.*category" .frameworks/brand/routes/brand-framework/SKILL.md
  ```

  All three return 0 matches. The runner's category awareness comes from the runtime read of the framework registry (Context Loading step 5) — the `category` field is captured for orchestration (e.g., to know whether visual-artefact authoring permission applies) but the variance is encoded in prose like "when the framework's category is visual or system, the runner reads the framework definition's per-framework embedding-affordance description and surfaces it in Phase 2." Note: this prose names the category factually but does not branch on it pseudo-code-wise.

  Critically: the visual-artefact authoring permission described in Phase 2 MUST be authored as runtime-read-from-framework-definition guidance, NOT as branched prose. The framework definitions for Visual+System categories carry per-framework embedding-affordance descriptions in their Facilitator notes (e.g., semiotic-positioning describes the four-corner-square mermaid affordance; aaker-visual-bridge describes the inline-HTML-swatches affordance; etc.). The runner reads the dispatched framework's Facilitator notes verbatim into context (Context Loading step 6) and surfaces them during Phase 2.

- **The Future-direction H2** (new structural addition beyond discovery's shape) names Option C (in-composition Logic-Treatment tagging) as the v2 upgrade target. One paragraph; gated on the `logic-treatment-prompt-style: in-composition` preference. The Phase 7 behavioural validation will tell us whether Option A holds; if it doesn't, set the preference and the runner adapts. Naming Option C explicitly here lets a future maintainer find and upgrade without spelunking.

## What the new deliverable must contain (per-section structural contract)

### `.frameworks/brand/routes/brand-framework/SKILL.md`

YAML frontmatter:

- `name: brand-framework`
- `description:` — names what the route does + trigger phrases (single-framework brand session runner)
- `argument-hint: <subject-id> <framework-id>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

Body sections (H2 in order, with H3 sub-sections under Phase-Gated Session Flow and Four-Element Contract):

1. Opening one-sentence role statement (no heading; sits between frontmatter and Philosophy section)
2. `## Philosophy and Lifecycle Role`
3. `## Context Loading on Startup` — 9-step numbered list (foundation check at step 4)
4. `## Pre-init Refusal` — two branches (Branch 1 foundation absent takes precedence; Branch 2 brand tree absent)
5. `## Phase-Gated Session Flow` — three H3 sub-sections (Phase 1 Subject Load and Re-entry Check / Phase 2 Conversational Workshop Loop / Phase 3 Artefact Close); verbatim phase-gate sentence per phase
6. `## The Four-Element Contract` — four H3 sub-sections (Element 1 Re-entry Detection / Element 2 Coverage-Map Tracking / Element 3 Session-Artefact Format / Element 4 Commit Discipline)
7. `## Future direction` — one paragraph naming Option C as v2 upgrade for Logic-Treatment tagging
8. `## Boundaries`
9. `## What This Route Does NOT Do`

Length expectation: ~250-400 lines. Discovery's runner is 169 lines; brand's adds three brand-extensions plus the Future-direction H2 plus more elaborate Phase 2 and Phase 3 prose (Logic-Treatment + provenance-citations + visual-artefact permission). A file under 200 lines is a finding (under-specified — likely missing brand-extensions); a file over 500 lines is a finding (scope drift).

## What the new deliverable must NOT contain

- **No category-conditional branching in the SKILL body.** `rg "if category"` / `rg "category =="` / `rg "switch.*category"` all return 0 matches against the SKILL file. This is the cornerstone discipline; any branching is a Critical finding.
- No drift in Element 3's YAML appendix from bcf-1-3 File 2's six-key schema. Adding keys, removing keys, renaming keys (e.g., underscored variants), or changing the nested subfield shapes is a Critical finding.
- No phase gates beyond the three named (Phase 1 / Phase 2 / Phase 3). Discovery's runner has three; brand mirrors three.
- No pre-loading of sibling framework definitions or question corpora at startup. The runner's read scope is bounded to the single dispatched framework (lazy context loading per AC11).
- No `if category` or `switch (category)` pseudo-code anywhere in the SKILL body. Facilitation variance is runtime-read from the framework definition's Facilitator notes; the runner surfaces it during Phase 2.
- No sub-agent spawning. Single-voice main-thread.
- No skipping the commit step. Phase 3 closes only after the artefact is committed per Element 4.
- No mutation of the question corpus or framework definitions. Those are concerns of bcf-5-3 (category-retrospective) and bcf-5-4 (review-questions).

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff. Specifically:

- If `.frameworks/discovery/routes/discovery-framework/SKILL.md` has been edited since this briefing was written, that file's current structure wins for shape mirroring.
- **If `.frameworks/brand/routes/init/SKILL.md` File 2 (session template) carries a different YAML appendix schema than the canonical-sources briefing quote**, the live init SKILL wins and Element 3 aligns to its shape byte-for-byte. This is the highest-stakes live-files-win case for bcf-5-2.
- If the spec's Data Models / Session artefact section has been edited (key names changed, subfield shapes changed), the spec's schema wins.
- If a framework definition's Facilitator notes were edited to add new visual-artefact embedding affordance descriptions, the runner's Phase 2 prose should reflect the framework-definition-is-authoritative framing without needing to update for each.
