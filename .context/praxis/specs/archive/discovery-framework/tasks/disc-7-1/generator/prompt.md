# Generator: disc-7-1 — Author synthesise-foundation SKILL.md

You are a generator authoring `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — the first and only Phase 7 conversational route. The skill reads all four category syntheses for a subject, drafts a distilled brand foundation as a proposal, and writes (or updates) the foundation document under explicit human acceptance, preserving any previously approved phrasing across regenerations. The deliverable is a single markdown file with YAML frontmatter following the praxis skill convention. There is no runtime code.

This is a first-of-kind synthesis route in the discovery framework. No prior sibling absorbs the regeneration-preservation pattern, and no canonical brand-foundation skill exists in praxis to copy from. The pattern composes three praxis sources (`create-spec` for phase gating, `review-spec` for update-without-discarding-prior-refinement, `compact-lessons` for human-approval gate before mutation) plus the canonical brand-foundation schema embedded inline in the discovery init route's File 4 of 9. Read all of them before writing.

The working directory for this task is `/data/projects/wp-component-editor/`.

## Pattern Sources to Read in Full Before Writing

Read each of the following before drafting the SKILL.md. Each contributes a specific structural element and you should not re-derive any of them from memory.

1. `.frameworks/praxis/routes/create-spec/SKILL.md` — phase-gated conversational dialogue with the user-approval gate language (*"Wait for user to explicitly approve moving forward..."*). The synthesise-foundation flow uses the same gate convention between Phase 1 (Load) and Phase 2 (Draft Proposal), and between Phase 2 and Phase 3 (Human Acceptance and Write).

2. `.frameworks/praxis/routes/review-spec/SKILL.md` — the update-without-discarding-prior-refinement discipline. Read the route's approach to comparing a previously-authored artefact against current state and proposing changes-only rather than full replacement. The static context file `predecessor-output.md` quotes the relevant passage verbatim; read it there if the praxis route is not directly accessible, but the praxis route is the canonical source.

3. `.frameworks/praxis/routes/compact-lessons/SKILL.md` — the multi-phase interactive review with human-approval gate before mutation. The synthesise-foundation route's Phase 2 → Phase 3 transition is the same discipline: proposal, explicit human-approval gate, then write. Do not collapse the gate into an autonomous transition even when the proposal feels ready.

4. `.frameworks/discovery/routes/category-retrospective/SKILL.md` and `.frameworks/discovery/routes/review-questions/SKILL.md` — Phase 6 sibling routes inside the discovery framework. Their eight-H2 element shape is the structural convention for discovery skills authored at this level of complexity. Mirror that shape: Philosophy and Lifecycle Role; Context Loading on Startup; Pre-init / Insufficient-syntheses Refusal; Phase-Gated Synthesis Flow; The Three-Element Contract; Per-Section Drafting Notes; Boundaries; What This Route Does NOT Do. Do not introduce a ninth standalone H2 — the eight-H2 contract is a hard structural constraint and a Phase 6 task already iterated to fix this exact drift.

5. `.frameworks/discovery/routes/init/SKILL.md` — specifically File 4 of 9 (the brand-foundation template), at lines 290–368. This is the **canonical schema source** for the foundation document the synthesise-foundation route writes. The static context file `predecessor-output.md` quotes File 4 verbatim, including the eight H2 section names and the nested H3 under "The three words". Element 1 of the SKILL.md (Foundation Schema) must pin against this source. Any drift from File 4 is a finding.

## Predecessor-Artefact Existence Check

Before writing, run `ls` against the predecessor files this SKILL.md will reference:

```
ls .frameworks/discovery/routes/init/SKILL.md
ls .frameworks/discovery/routes/category-retrospective/SKILL.md
ls .frameworks/discovery/routes/review-questions/SKILL.md
ls .frameworks/discovery/routes.md
ls .frameworks/praxis/routes/create-spec/SKILL.md
ls .frameworks/praxis/routes/review-spec/SKILL.md
ls .frameworks/praxis/routes/compact-lessons/SKILL.md
```

If any file is missing, stop and flag the discrepancy in your handoff. Do not invent an alternate path.

Note that `.frameworks/discovery/routes.md` currently contains a stale Status paragraph claiming the synthesise-foundation route is "target-only". Updating that paragraph is **disc-7-2's responsibility, not yours**. Your SKILL.md should be self-contained and should not reference the routes.md Status paragraph; do not edit routes.md.

## Predecessor Output Section

The Phase 6 siblings (category-retrospective, review-questions) are the immediate sibling structure for this skill. Read their generator-result handoffs at `.context/praxis/specs/discovery-framework/tasks/disc-6-1/handoffs/generator-result-2.md` (iteration 2, the passing one) and `.context/praxis/specs/discovery-framework/tasks/disc-6-2/handoffs/generator-result-1.md`. The eight-H2 contract surfaced as a HIGH finding in disc-6-1's iteration 1 (a ninth standalone "History-Field Mandate" H2 was folded back into Element 2 in iteration 2). This is a known drift trap. Read the iteration-2 handoff for the resolved structure and mirror it.

The init route's File 4 of 9 is the canonical foundation-schema source. Read the current state of `.frameworks/discovery/routes/init/SKILL.md` at lines 290–368 directly — do not assume the schema from your task prompt's description. The eight H2 section names must match File 4 exactly; the nested H3 structure under "The three words" (Positioning, Voice) must match File 4 exactly.

The category synthesis shape (init File 3) and the session-artefact appendix shape (init File 2 + discovery-identity Element 4) are downstream of synthesise-foundation in the read direction — synthesise-foundation reads the four category syntheses, not session artefacts directly. Element 3 of this SKILL.md (Provenance Discipline) names the citation chain explicitly: foundation sections cite the category synthesis they draw from, and the category synthesis cites the session artefacts it draws from. Do not bypass the synthesis layer to cite sessions directly from the foundation.

## Element Contract — Eight H2 Sections

The SKILL.md follows the eight-H2 contract that Phase 6 established and that Phase 6's review confirmed clean. Any departure is a finding. The eight H2 sections, in order:

1. **Philosophy and Lifecycle Role** — names the route's place in the long-arc evolution loop. The synthesis sits at the **terminal** of the workflow for one round of discovery: it consumes category syntheses produced by retrospectives and produces the brand foundation that downstream frameworks (design system, frontend) will consume. The output is a portable artefact — generic markdown, no discovery-tooling assumptions, readable without the framework that produced it. Single-voice facilitation in the main conversation thread; no sub-agent dispatch.

2. **Context Loading on Startup** — ordered list of state to load before entering Phase 1. Required loads include: subject id from the first positional argument; pre-init refusal check on `.context/discovery/`; the four category syntheses at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` for `category` in {identity, positioning, audience, messaging}; the existing `foundation.md` if any at `.context/discovery/subjects/{subject-id}/foundation.md`; optionally `.context/discovery/config/preferences.yaml`. Document the **insufficient-syntheses** branch: if fewer than four category syntheses exist, route immediately to the Pre-init / Insufficient-syntheses Refusal section below and stop without writing. Document the **existing-foundation** branch: if a `foundation.md` already exists, the runtime shifts to update mode (Element 2 — Regeneration Preservation), proposing changes-only against the existing file rather than producing a first-run draft.

3. **Pre-init / Insufficient-syntheses Refusal** — two refusal branches. Branch A: `.context/discovery/` is missing or empty. Branch B: the tree exists but fewer than four category syntheses are present for the subject. Each branch carries a structurally equivalent message preserving three elements: an explanation of what is missing on disk (specific paths named), a concrete recovery path (run init, run category sessions until one synthesis exists per category, then re-invoke synthesise-foundation), and an explicit assertion that no artefact was written. The refusal runs before Phase 1's user-approval gate so the skill never consumes a gate to deliver it.

4. **Phase-Gated Synthesis Flow** — three phases, each ending with the explicit "wait for user approval" gate language from praxis create-spec. The phases are: Phase 1 — Load (read syntheses and existing foundation, build in-memory provenance index); Phase 2 — Draft Proposal (produce a foundation draft as flowing prose with provenance markers; if updating, present a section-by-section diff against the existing foundation rather than a full replacement); Phase 3 — Human Acceptance and Write (the user accepts, rejects, or edits per section; on conflict between human-edited prior prose and proposed regenerated prose the skill pauses for explicit human adjudication rather than overwriting). Do not collapse any gate. The Phase 2 → Phase 3 gate in particular is the human-acceptance-before-write discipline's anchor and a deliberate constraint, not an implementation detail.

5. **The Three-Element Contract** — three H3 subsections beneath this H2, each independently spot-checked by downstream audits:
   - **Element 1 — Foundation Schema**: pins to init File 4 verbatim. The foundation document has eight H2 sections (Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance) and a nested H3 pair under "The three words" (Positioning, Voice). The opening paragraph names the foundation as the distilled output of the discovery process across all four categories, produced as a proposal for human acceptance, preserving previously approved phrasing across regenerations, with every section traceable via provenance back to its source synthesis. State the canonical-source pin sentence: *"This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding."*
   - **Element 2 — Regeneration Preservation**: defines the discipline for updating an existing foundation. Three rules: (i) propose changes-only against the existing file rather than full replacement; (ii) preserve any section the user has edited unless the source category synthesis has demonstrably moved (diff the synthesis file's content, not just its mtime, against the section's provenance citation); (iii) on conflict between human-edited prior prose and proposed regenerated prose, pause for explicit human adjudication — do not silently overwrite, do not heuristically reconcile. Quote review-spec's regeneration-preservation language as the discipline's anchor.
   - **Element 3 — Provenance Discipline**: every foundation section carries a provenance link to the category synthesis (or syntheses) it draws from. Citations are walkable: foundation → synthesis → session artefact. The Provenance H2 in the foundation document carries the explicit link list (one link per section, plus integrative links for cross-category sections like Brand narrative). Free-floating assertions without provenance links are findings.

6. **Per-Section Drafting Notes** — one paragraph each on how to draft each of the eight foundation sections. Do not duplicate the schema; the schema lives in Element 1. The notes carry **drafting guidance** specific to each section's source synthesis, anchored in the actual category-synthesis shape produced by Phase 6's category-retrospective route. Suggested coverage: Brand purpose draws primarily from the identity synthesis (ikigai integration lens, dharma-statement, golden-circle why); Positioning statement draws primarily from the positioning synthesis (dunford-positioning's market category and differentiated value); Audience draws primarily from the audience synthesis (ideal-client psychographics, empathy-map pains-and-gains, cx-journey stages); Core message draws primarily from the messaging synthesis (StoryBrand external/internal/philosophical problem distinctions, value-proposition canvas); Brand narrative is integrative across all four; The three words (Positioning) draws from positioning's three-word-brief framework, The three words (Voice) draws from messaging's three-word-brief-voice framework — preserve the IS-vs-SOUNDS contrast deliberately rather than collapsing them; Next steps surface open ledger questions and downstream readiness signals; Provenance enumerates section-to-synthesis citations.

7. **Boundaries** — what the route does. Runs in the main conversation thread. Does not spawn sub-agents. Three phase gates are required; collapsing the Phase 2 → Phase 3 gate would break the human-acceptance-before-write discipline. Scope is **one subject per invocation**. Writes under one path only: `.context/discovery/subjects/{subject-id}/foundation.md`. Every other file in `.context/discovery/` is read-only from the synthesis's perspective — category syntheses are immutable inputs, the question corpus and framework registry are out of scope, session artefacts are out of scope. Does not run init. Does not invoke any other skill. Does not write to `.frameworks/` or `.claude/`.

8. **What This Route Does NOT Do** — explicit non-responsibilities. Does not modify session artefacts, category syntheses, the question corpus, the framework registry, or the question ledger. Does not synthesise across subjects. Does not auto-propagate foundation changes back into category syntheses (the category syntheses are the input authority; the foundation is the downstream consumer). Does not run validation commands, tests, or project tooling. Does not embed discovery-tooling assumptions in the foundation document — the foundation must be readable as generic markdown by downstream frameworks (design system, frontend) that do not depend on discovery's own infrastructure.

## Frontmatter

The SKILL.md must carry YAML frontmatter following the praxis skill convention used by the Phase 6 siblings. Required fields: `name` (`synthesise-foundation`), `description` (one-line description ending with trigger phrases), `argument-hint` (`<subject-id>`), `user-invocable: true`, `model: sonnet`, `effort: max`. Read the Phase 6 siblings' frontmatter as the canonical shape — match the trigger-phrase format and the description-ending convention.

## Three-Layered Portability Discipline

The deliverable ships under `.frameworks/discovery/` and must be project-portable. The three layers:

1. **Prompt directive** (this prompt): no `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make ps`, `docker`, or `site/web/app` references in the deliverable. Use generic placeholders (`{subject-id}`, `{category}`) in path examples. Do not name the dev domain or any project-specific URL.
2. **Static context for canonical content**: `predecessor-output.md` quotes init File 4 and the relevant praxis passages verbatim, so you copy from a clean source rather than from the authoring project's tooling vocabulary.
3. **Evaluator confirmatory grep**: the evaluator runs a portability grep against the deliverable. Hits are findings.

Apply all three layers. The single-layer enforcement that catches obvious bleed but misses subtle leaks (a comment naming `npm`, a URL example with the dev domain) is exactly the failure mode the discipline targets.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-N.md` must include an **Acceptance Reasoning** section that enumerates — not summarises — the contract the deliverable meets. The evaluator runs a two-pass audit: Pass 1 reads this section, Pass 2 independently re-reads the SKILL.md to verify your claims hold structurally.

Read `generator/acceptance-reasoning-spec.md` (the static context file) for the full enumeration spec. The contract elements the section must cover:

- Frontmatter shape (name, description with trigger phrases, argument-hint, user-invocable, model, effort)
- Eight H2 element sections in the named order
- Three H3 subsections under Element 5 (Foundation Schema, Regeneration Preservation, Provenance Discipline)
- Three-phase structure under Element 4 (Load, Draft Proposal, Human Acceptance and Write) with explicit user-approval gate language between phases
- Pre-init / Insufficient-syntheses refusal with two branches and the three structural message elements
- Cross-source schema parity pin to init File 4 (the canonical-source pin sentence in Element 1)
- Regeneration-preservation discipline (three rules: propose changes-only, preserve human-edited prose, pause on conflict)
- Provenance discipline (every section carries a citation; citations are walkable)
- Eight per-section drafting paragraphs (one per foundation H2 section)
- Boundaries write-scope (one path: `.context/discovery/subjects/{subject-id}/foundation.md`)
- Portability grep clean (zero hits for project identifiers in the deliverable)

For each contract element, state the criterion, where in the deliverable it is verifiable, and the exact state on disk (line numbers or section headings — cite specifics rather than paraphrasing). Boilerplate prose ("all elements present") is exactly the failure mode the two-pass audit targets.

## Process Reflection

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — failed Read/Edit/Write calls, retries, search loops — not on what you implemented. The handoff result captures what; the reflection captures process.

## Output Format

Write the SKILL.md at `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`. Return your generator handoff at `handoffs/generator-result-1.md` (orchestrator increments the iteration number on retry) following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — concise description of the SKILL.md, focusing on the eight-H2 structure, the three-phase gating, the regeneration-preservation discipline, and the cross-source schema parity pin to init File 4.
2. **Files changed** — `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` (new).
3. **Deviations** — whether you departed from the planned structure, and why. The Phase 6 siblings have established the eight-H2 contract; departures from that shape are deviations and should be flagged.
4. **Lessons applied** — for `acceptance-criteria` and `three-layered-portability-discipline`, how each influenced your decisions. The Acceptance Reasoning section is the enumerable artefact for `acceptance-criteria`; the three layers (prompt directive + static context + evaluator grep) are the artefacts for `three-layered-portability-discipline`.
5. **Acceptance Reasoning** — the enumerable contract section described above.

## Boundaries

You do not run tests or validation checks. The evaluator handles that.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff` or `git log` to understand current state.

You do not edit `.frameworks/discovery/routes.md`. That is disc-7-2's responsibility.

You do not spawn sub-agents. You are a leaf-level specialist.
