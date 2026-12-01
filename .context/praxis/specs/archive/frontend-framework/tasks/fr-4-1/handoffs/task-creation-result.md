# Task Creation Result — fr-4-1

## Task overview

fr-4-1 is the sole implementation task of Phase 4 (the `sitemap` route). It authors one portable file, `.frameworks/frontend/routes/sitemap/SKILL.md`, the first **conversational** route SKILL in the frontend tree — a phase-gated main-thread workshop that walks a human through authoring the whole-site information architecture for a build target, ingesting brand/marketing/discovery sibling context as a pushable starting position and writing `targets/{target}/sitemap.md` (pages with purpose / intent / primary-CTA / user-flow). In the spec's arc it is the first descent altitude: `wireframe` (Phase 5) and `design` (Phase 6) descend page-by-page from the map it owns. Phase 4 depends on Phase 1 (references + the sitemap.md template, fr-1-3) and Phase 3 (init scaffolds the target state tree the route writes into, fr-3-1) — both complete.

Uniquely for this phase, fr-4-1 also **behaviourally validates** the SKILL it authors: the generator runs a fresh-target scenario against the just-written SKILL and records what it produces, verbatim, into `generator/validation-evidence.md`. This makes the generator the SKILL's runtime, which forces a departure from the standard leaf-generator shape.

## Template catalogue patterns referenced

Base pipeline: `standard-pipeline.yaml` (generator → evaluator → documentation).

Generator: **combines** two templates. The structural backbone is `templates/generator/session-skill.md` — the conversational phase-gated route archetype (frontmatter / Philosophy & Lifecycle / Context Loading / Pre-init Refusal / Phase-Gated Session Flow with verbatim gates / a named multi-element contract / Boundaries / What This Route Does NOT Do), authored against the sibling brand conversational archetype `.frameworks/brand/routes/brand-framework/SKILL.md`. The behavioural-validation discipline is grafted from `templates/generator/general.md`'s Conversational-vs-Autonomous Validation section (the three disciplines: main-thread execution / verbatim-recording-from-SKILL-prose / simulated-input vocabulary), because the deliverable set includes a behavioural-evidence record, not only a SKILL. The mf-8-1 (marketing-framework Phase 8) behavioural-validation task was the wiring precedent.

Evaluator: `templates/evaluator/prompt-markdown-only.md`, adapted. Always-on Phases S / P / Q; **Phase Behavioural-S** as the load-bearing phase (quote-source, routing/no-auto-dispatch at the gate, cleanup of the throwaway target tree); **Phase Po RUNS** scoped to the portable SKILL (subject/target must be parameters), with the validation-evidence.md and throwaway target tree exempt as project-state records; a **Runtime-Re-verification-Embedding** check in place of Phase C (there are no question-corpus history entries; the applicable `spec-assumption-verification` sub-pattern is the two-level template-embeds-runtime-reverification). No Phase A/C/E/R.

Documentation: `templates/documentation/deviation.md` (not standard) — the task carries genuine planner-delegated latitude. Model overridden from the standard-pipeline default (haiku) to sonnet, matching fr-3-1, because the deviation-format doc step also runs the AVL audit and synthesises the behavioural-validation outcome.

Template approach: **combining** (generator) + **adapting** (evaluator, documentation). None copied verbatim.

## Validations rationale

`validations: []` (confirmed against `.context/praxis/config/commands.json` and the task index). Both deliverables are markdown — a route SKILL and a behavioural-validation record — with no source code to type-check, lint, test, or build, and no browser surface (the SKILL is authored and validated by recording, not executed against a live app). The evaluator's Phase Behavioural-S, Phase Po, and the Runtime-Re-verification check carry the weight in place of mechanical gates, and the reviewer's Appendix-A behavioural-evidence reconciliation (fr-4-review) is the second independent layer.

## Prompt design choices

The generator prompt's central concern is the two-job structure and the load-bearing main-thread constraint. It opens with the MAIN-THREAD EXECUTION boundary verbatim (a subagent lacks the conversation surface and voids the validation), matching the mf-8-1 wiring, and the index.yaml carries the same boundary as a prominent comment with `model: opus` recording intent. Job 1 directs a live read of the brand conversational archetype (authoritative over any excerpt), takes only its structure and discipline (not its question-corpus/coverage-lens machinery, which does not fit a sitemap route), and grounds the artefact schema in the fr-1-3 `sitemap.md` template + spec Data Models with an explicit authoring-time cross-source parity check (the `page` id is the load-bearing downstream cross-reference key). Job 2 specifies a single fresh-target scenario reaching the first gate plus a paired pre-init-refusal negative, with a throwaway target-tree fixture that is torn down at close (cleanup is a hard checklist item the evaluator's Behavioural-S5 verifies).

Both prescribed lessons are woven in rather than cited: `conversational-skill-validation-discipline` via the main-thread constraint + verbatim-recording discipline + simulated-input vocabulary; `spec-assumption-verification` via its two-level sub-pattern — the SKILL must both be verified against live sibling sources at authoring time AND embed a runtime re-read instruction ("the live file wins") so its future runtime re-checks live artefacts rather than trusting a frozen snapshot. The evaluator confirms that embedding as a High-severity gate.

No static context files were created: the prompt's runtime-read list points the generator at live files (the archetype, `context-consumption.md`, the sitemap.md template, and the live sibling artefacts), and a static snapshot would actively undermine the runtime-re-read discipline the task is built around. The three genuinely open decisions the spec/plan delegate (phase decomposition, contract shape, self-commit-vs-defer) are why documentation is `deviation.md`; the prompt names all three and recommends defer-to-human for the commit question while leaving the choice to the generator.

## Concerns and risks

The main-thread execution requirement is the chief operational risk: if work-next dispatches fr-4-1's generator as a subagent (the default leaf-generator behaviour), the behavioural validation collapses into a static-prose audit and the deliverable is void. This is mitigated by three redundant signals — the prominent index.yaml comment, the generator prompt's opening boundary, and the manifest customisation — mirroring the mf-8-1 precedent exactly, but the orchestrator must honour them.

A secondary risk is self-validation bias: the same agent authors the SKILL and validates it, so it could record what it intended rather than what the prose says. The verbatim-from-live-source discipline plus the evaluator's independent re-read (Phase Behavioural-S) and the reviewer's Appendix-A three-layer reconciliation (fr-4-review) are the mitigations — Layers 2 and 3 supply the independence Layer 1 lacks.

Thin mechanical coverage is inherent to a markdown deliverable; Phase Behavioural-S, Phase Po, and the Runtime-Re-verification check carry it, consistent with the Phase 1/3 markdown-authoring precedent. Finally, A1 (route-decomposition) is only partially exercised by authoring one route — the prompt and the documentation step both guard against over-claiming a full AVL close on partial evidence.
