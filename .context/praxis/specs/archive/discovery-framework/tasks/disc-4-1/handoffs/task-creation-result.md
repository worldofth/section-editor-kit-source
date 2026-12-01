# Task Creation Result: disc-4-1

## Task overview

disc-4-1 authors the first category session skill of the discovery framework — `.frameworks/discovery/routes/discovery-identity/SKILL.md`. This is the pattern-prototype task for Phase 4: Phase 5 replicates the shape three times (positioning, audience, messaging), so a flaw authored here propagates. The skill facilitates a conversational workshop across the four identity-category frameworks (ikigai, dharma, golden-circle, archetypes), loads state from the `.context/discovery/` tree that init scaffolds, runs a phased dialogue with explicit user-approval gates between phases, handles re-entry on existing session artefacts, logs skip-with-reason, tracks coverage manually (v1), and produces a session artefact combining a prose reasoning trail with a structured YAML appendix.

The task is substantial (4hr complexity, opus default model, requires_human_review: true) because it is the first conversational workshop skill in discovery and because the four-element contract (re-entry, skip-with-reason, coverage-tracking, artefact-format) is enumerable and load-bearing. The generator must produce a SKILL.md that the Phase 4 review (disc-4-review) can evaluate against the spec's acceptance criteria without ambiguity.

## Template catalogue patterns referenced

Generator template: **adapting and combining**. Base is `generator/skill-implementation.md` (praxis-style skill authoring — YAML frontmatter, prompt structure, self-containment, predecessor-artefact existence checks). The plan explicitly names two praxis route patterns as shape sources for this skill, so the context-references file directs the generator to runtime-read both:

- `.frameworks/praxis/routes/create-spec/SKILL.md` — for the conversational skill with phased dialogue and explicit "wait for user approval" gates. The discovery-identity phases (subject load, framework filter, per-framework session loop, artefact close) are different from create-spec's contemplative rounds, but the gating discipline carries directly.
- `.frameworks/praxis/routes/pause/SKILL.md` — for the read-accumulated-state-and-produce-an-artefact pattern. Discovery-identity reads the framework registry, question corpora, and any prior session artefacts, then produces a new session artefact; that is the same structural shape pause uses for reflections across completed phases.

The generator is explicitly told to copy the *shape*, not the content — the two pattern sources have different semantics from discovery-identity's session-workshop semantics.

Evaluator template: `evaluator/prompt-markdown-only.md` — adapted to the markdown-only four-phase template (S, P, Po, Q) plus Phase A two-pass acceptance audit. Phase C does NOT run (spec-assumption-verification not prescribed). Phase A fires because `acceptance-criteria` is prescribed and the deliverable has an enumerable contract (four contract elements plus phase gates plus frontmatter plus pre-init refusal plus per-framework facilitator notes plus v1 coverage rule plus Boundaries). The evaluator's Phase Q includes a specific check for `conversational-vs-autonomous` violations — re-reading the Boundaries section for explicit main-thread-operation / no-sub-agent-spawning language, and scanning phase descriptions for accidental autonomous-pipeline phrasing ("dispatch", "spawn", "subagent").

Documentation template: `documentation/standard.md`. A skill-authoring task with a well-specified enumerable contract does not warrant the deviation variant; the documentation agent switches to `deviation.md` autonomously if the generator reports a substantive deviation.

Template approach: **combining**. The base skill-implementation template provides authoring discipline; the two praxis-route pattern sources (create-spec, pause) provide the conversational-skill and state-loading shapes. The context-references file makes both sources explicit so the generator doesn't have to derive them from the plan's prose. No departure — all the patterns exist in the catalogue.

## Validations rationale

`validations: []` — single SKILL.md file, markdown-only deliverable, no automated runtime check applies.

- `type-check` — not applicable (no TypeScript)
- `lint` — no markdown lint configured in `.context/praxis/config/commands.json`
- `test` — not applicable
- `build` — not applicable
- `browser` — not applicable (this is a praxis infrastructure task; the discovery framework has no runtime UI; project-plan explicitly marks Phase 4 as markdown-only authoring)

The evaluator's Phase S (scope containment, single-file deliverable, line-count sanity), Phase P (pattern parity against praxis create-spec and pause shapes), Phase Po (portability grep with the authoring-project identifier set), Phase A (two-pass acceptance audit against the enumerable contract), and Phase Q (qualitative review for internal coherence, conversational-vs-autonomous compliance, framework-detail consistency, inline YAML validity) collectively provide the assurance that runtime tests would normally supply.

## Prompt design choices

The generator prompt is optimised for producing a SKILL.md that can survive Phase 4 review without rework. Key design decisions:

- **Four-element contract made explicit.** The prompt and context-references both list the four elements (re-entry, skip-with-reason, coverage-tracking, artefact-format) with exact schema. This avoids the failure mode where a generator implements three elements cleanly and hand-waves the fourth. The evaluator's Phase A Pass 2 independently verifies each element has a structural section.

- **Phase gates called out as load-bearing.** The prompt states explicitly that collapsing the gates breaks re-entry, and that the prescribed lesson `conversational-vs-autonomous` is about keeping the skill in the main conversation thread with the gates intact. The evaluator's Phase P rg-counts the gate language and Phase Q cross-checks Boundaries for main-thread-operation declarations.

- **Pre-init refusal path documented.** The skill must handle the case where `.context/discovery/` is absent on disk (the task briefing confirms init has been authored but not run yet). The prompt names the refusal shape explicitly so the generator doesn't invent a policy; the evaluator's Phase P searches for the refusal block.

- **Per-framework facilitator notes distinguished from generic prose.** The prompt provides four illustrative-but-concrete paragraph seeds (one per identity framework) that the generator should flesh out rather than paraphrase. Generic facilitation advice that doesn't differentiate per framework is a Phase Q finding. This pushes the generator toward framework-specific rhythm rather than boilerplate.

- **v1 coverage rule made explicit and bounded.** Manual tracking is v1; CAT-style algorithm is explicitly future-directional and not implemented. Both statements are required in the SKILL.md. This matters because the plan calls it out and because a generator might over-engineer a scoring algorithm otherwise — the evaluator's Phase A Pass 2 verifies both statements are present.

- **Runtime reads pointed at pattern sources, schema authorities, framework definitions, and `.context/discovery/` current state.** The context-references file enumerates each runtime read with purpose. This avoids the failure mode where a generator references a file without actually reading it (`handoff-runtime-read` is not prescribed but its discipline applies here).

- **Boundaries section is substantive.** The prompt requires the SKILL.md's own Boundaries section to carry five explicit statements — main-thread operation, phase gates required for re-entry, identity-category scope, read-only against corpus, does not run init. Every one of these surfaces in the evaluator's Phase A Pass 2 as a distinct check. The Boundaries section is what future agents invoking discovery-identity will read; its precision has the same load-bearing quality as init's refusal message.

The evaluator prompt is tuned for this contract:

- **Phase A is two-pass against the contract enumeration.** Pass 1 reads the handoff's Acceptance Reasoning section for substantive-not-boilerplate coverage of each contract element, phase gate, pre-init refusal, facilitator notes, v1 rule, Boundaries, and portability. Pass 2 independently re-reads the SKILL.md and spot-checks each claim against structural evidence.

- **Phase Q cross-checks framework-detail consistency.** The per-framework facilitator notes must not contradict `.frameworks/discovery/templates/frameworks/{framework-id}.md`'s own coverage maps and facilitator notes. Spot-check reads of one or two framework detail files catch contradictions.

- **Phase Q inline-YAML validity.** If the SKILL.md contains fenced YAML (skip-log shape, appendix schema), each block must parse. A malformed example block would propagate into Phase 5's replicated skills and later into live sessions.

- **Phase P gate counting.** Four phase transitions with explicit gate language is an rg-countable structural property; a missing gate is a measurable finding.

## Concerns and risks

disc-4-1 sits at a pattern-replication boundary. Phase 5 (disc-5-1, disc-5-2, disc-5-3) copy this SKILL.md's shape three times to author positioning, audience, and messaging category skills. A structural flaw here — a weak gate, an under-specified element, a leaking Boundaries section — becomes three flaws. The prompt and evaluator are deliberately strict to minimise replication-debt. The Phase 4 review (disc-4-review) carries requires_human_review: true specifically to gate this pattern-validity decision.

The `.context/discovery/` tree does not exist on disk at the time this task runs. The SKILL.md describes what the skill does when invoked in a real project; the skill will not be exercised during this task. The evaluator cannot spot-check runtime behaviour — only the documented behaviour. This is normal for skill-authoring work (same as disc-3-1 which authored init without running it). disc-4-2 (the dry-run audit) exercises the documented behaviour against the user's own brand.

The two open high findings in `.frameworks/discovery/routes/init/SKILL.md` (nested-fence ambiguity in File 2, prose-only copy directives in the copy step) are not this task's concern — disc-3-review's review-fix will close them before disc-4-2 runs init for the dry-run. The SKILL.md authored here reads from init's schemas but does not depend on init being fix-clean.

The `conversational-vs-autonomous` lesson is prescribed, and the prompt embeds its guidance via required Boundaries statements plus phase gates. But the lesson's primary failure mode (accidentally authoring autonomous-pipeline phrasing that collapses gates) is easy to miss on casual re-read. The evaluator's Phase P gate count and Phase Q Boundaries re-read are the backstops. Risk of leak: low but present.

The per-framework facilitator notes risk being generic ("engage with each framework authentically"). The prompt provides four seed paragraphs and the evaluator's Phase Q spot-checks against the framework-detail files. Risk of generic notes surviving to review: low.

Generator model choice: `opus` (matching the task's `default_model`). The task is conversational-skill authoring with an enumerable contract; opus is right-sized. Sonnet would under-spec the facilitator-notes section; haiku would under-author the contract.

No blocking concerns. The task's scope is tight, patterns are well-precedented in praxis, the evaluator has specific structural checks for the contract, and the Phase 4 review gates pattern validity before Phase 5 replicates.
