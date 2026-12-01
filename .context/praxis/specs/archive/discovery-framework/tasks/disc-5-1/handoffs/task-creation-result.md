# Task Creation Result: disc-5-1

## Task overview

disc-5-1 authors `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — the second category-session skill in the discovery framework. It replicates the validated pattern from Phase 4's `discovery-identity` (the canonical sibling) with the positioning category's three frameworks substituted for the identity category's four. The task is the first of three parallel sibling-replication tasks in Phase 5 (disc-5-1 positioning, disc-5-2 audience, disc-5-3 messaging) and the schema-parity discipline applies most strongly here because disc-5-1's output becomes a secondary canonical reference for siblings 2 and 3.

The task is 1hr complexity, sonnet default model, requires_human_review false. The four-element contract is enumerable and load-bearing; the cross-source schema parity check is the load-bearing discipline added to this phase by the Phase 4 review-fix outcome.

## Template catalogue patterns referenced

Generator template: **adapting** `generator/session-skill.md`. The template was created explicitly to support disc-5-1's archetype — its `When To Use This Template` section names "the second, third, and fourth category-session skills in a discovery-style framework after the first has validated the pattern (mechanical substitution of the category-specific pieces)" as the primary suited use, and its catalogue entry in `composition-diagram.md` names disc-5-1 as the archetype example. The adaptation injects positioning-category specifics through two static context files (predecessor-output.md and category-context.md) rather than embedding them in the prompt prose, so the prompt stays close to the template's guidance and the category-specific signal is concentrated in re-readable files.

Evaluator template: **adapting** `evaluator/prompt-markdown-only.md`. Phase A two-pass acceptance audit fires because `acceptance-criteria` and `two-pass-acceptance-audit` are prescribed and the deliverable has an enumerable contract (frontmatter + nine sections + four phase gates + four elements + Boundaries + Pre-init refusal + per-framework facilitator notes + cross-source schema parity + stale-reference grep + portability grep). Phase C does NOT run (no `spec-assumption-verification`). The Phase Q section adds two task-specific greps that are not in the standard template: (a) cross-source schema parity grep comparing appendix keys between the new file and discovery-identity (this evaluator surfaces both files' key sets visually since only two files are involved; disc-5-2 and disc-5-3 evaluators escalate to a `diff` step against the deduplicated key set as the sibling count grows), and (b) stale-identity-reference grep against the new file. Both are load-bearing because the replication risk is mechanical (copy-then-substitute) and a missed substitution surfaces only at the kind of structural grep the standard Phase Q does not run.

Documentation template: `documentation/standard.md`. The task is a replication of a validated pattern; the documentation agent switches to `deviation.md` autonomously if the generator reports a substantive deviation (e.g., it could not mirror Element 4 verbatim).

Template approach: **adapting** the session-skill template (the parent template fits the task shape closely), with task-specific augmentation via static context files for the cross-source schema parity discipline and the category-specific framework definitions.

## Validations rationale

`validations: []` — single SKILL.md file, markdown-only deliverable, no automated runtime check applies.

- `type-check` — not applicable (no TypeScript)
- `lint` — no markdown lint configured in `.context/praxis/config/commands.json`
- `test` — not applicable
- `build` — not applicable
- `browser` — not applicable (praxis infrastructure task; the discovery framework has no runtime UI)

The evaluator's Phase S (single-file deliverable, nine-H2 count, four H3 phases, four H3 elements), Phase P (pattern parity against discovery-identity), Phase Po (project-portability grep), Phase A (two-pass audit against the enumerable contract), and Phase Q (internal coherence + cross-source schema parity grep + stale-identity-reference grep) collectively provide the assurance that runtime tests would normally supply.

## Prompt design choices

The prompts are optimised for producing a SKILL.md that survives Phase 5 review without rework, with particular attention to the cross-source schema parity discipline that drove the Phase 4 review's HIGH finding.

- **Canonical-source pattern made explicit.** The prompt names `discovery-identity` as the canonical source for Element 4, frontmatter shape, nine-section structure, and phase-gate rhythm. The static context file `predecessor-output.md` quotes the canonical Element 4 schema verbatim with file:line pointers so the generator does not have to re-derive it from the source file (and risk introducing transcription drift). The prompt explicitly tells the generator to halt and escalate as a deviation rather than silently introduce schema variation.

- **Cross-source schema parity discipline embedded.** The prompt requires Element 4 to carry a one-line canonical-source pin ("This schema mirrors discovery-identity's Element 4..."), and the evaluator runs an appendix-key parity grep against both files plus a divergent-key grep for the underscore-form variants the original drift exhibited. This is a layered defence: prompt directive (layer 1) + canonical content via static context (layer 2) + evaluator confirmatory grep (layer 3), structurally parallel to the three-layered-portability-discipline pattern.

- **Stale-identity-reference grep made first-class.** The prompt instructs the generator to run a grep for `identity|ikigai|dharma|golden-circle|archetypes` after writing, and to report the result in the handoff. The evaluator re-runs the grep in Phase Q. This catches the most likely failure mode of mechanical-substitution work — a missed reference in the description, a copy-pasted facilitator note, a Boundaries paragraph naming the wrong category.

- **Per-framework facilitator notes seeded but not boilerplate.** The static context file `category-context.md` provides three short seed paragraphs, one per positioning framework, drawn from each framework's definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md`. The generator is told to flesh them out by reading the definition files in full, not to paraphrase the seeds. The evaluator's Phase Q spot-checks against the definition files for contradiction.

- **Phase gates called out as load-bearing.** The prompt mirrors discovery-identity's framing: collapsing any gate breaks Element 1's mid-session close-and-resume. The evaluator's Phase P rg-counts the gate language (at least four hits expected, one per phase).

- **Default sequence rationale specified for positioning.** The static context file documents jobs-to-be-done → dunford-positioning → three-word-brief as the default with a substantive rationale (JTBD provides the empirical input, Dunford structures it into a positioning bet, three-word-brief compresses into a daily filter). This parallels discovery-identity's documented ikigai → dharma → golden-circle → archetypes default, and gives the generator a concrete sequence to surface in Phase 2 prose without inventing rationale.

- **Two-pass acceptance audit covers both layers.** Pass 1 verifies the handoff's Acceptance Reasoning is substantive across each enumerable item; Pass 2 independently re-reads the SKILL.md and re-runs the parity and reference greps. This is the discipline that catches handoff-vs-file drift.

## Concerns and risks

disc-5-1 sits at a sub-pattern-replication boundary: its output becomes a secondary canonical reference for disc-5-2 and disc-5-3. A schema or structural divergence from discovery-identity here would propagate through three siblings rather than two. The cross-source schema parity discipline mitigates this, but the risk remains: a generator that reads the prompt loosely and re-derives Element 4 from spec.md Data Models rather than from discovery-identity could reintroduce the hyphen-vs-underscore drift the Phase 4 review-fix resolved. The evaluator's appendix-key parity grep is the backstop.

The per-framework facilitator notes risk being generic. The seed paragraphs in `category-context.md` are deliberately textured to push the generator toward framework-specific prose, but a generator producing surface-level paraphrase (e.g., "ask open-ended questions that invite reflection") would pass Phase S and might pass Phase A's substantiveness check if the handoff names plausible-sounding rhythms. The evaluator's Phase Q spot-check against framework definition files is the qualitative check.

The default sequence rationale (JTBD → Dunford → three-word-brief) is a substantive design call. If the generator follows it without surfacing the alternative orderings the user might prefer, Phase 2's gate becomes prescriptive rather than collaborative. The prompt frames it as a default-with-rationale, not a prescription, parallel to discovery-identity's framing — but a generator could still overstate its primacy.

The trigger-phrase set is a discriminating-vs-generic call. "Positioning" alone is borderline-generic; the cluster including "dunford" + "jobs-to-be-done" + "three-word brief" + "run positioning session" is discriminating. The generator might produce a list weighted toward generic phrases. The evaluator's Phase Q reads the description for discrimination but does not rg for it; this is a qualitative judgement call that may produce iteration if the generator under-discriminates.

Generator model choice: `sonnet` (matching the task's `default_model`). The task is a mechanical-substitution authoring; opus is unnecessary given that the canonical pattern is established and the static context files concentrate the load-bearing signal. Sonnet is right-sized for the substitution work and the per-framework facilitator-note authoring. Haiku would under-author the facilitator notes.

No blocking concerns. The task's scope is tight, the canonical sibling is fresh in the corpus (Phase 4 just landed), the evaluator has specific structural and parity checks for the contract, and the discipline that drove the Phase 4 HIGH finding is now embedded as both a prompt directive and an evaluator phase.
