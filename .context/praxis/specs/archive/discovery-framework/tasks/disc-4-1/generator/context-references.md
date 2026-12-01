# Context References for disc-4-1

Read these files before authoring. They are the pattern sources you will mirror, the authoritative surface definitions you will encode into the `discovery-identity` SKILL.md, and the handoff templates required on every generator run.

## Runtime Reads — Pattern Sources

The plan for Phase 4 (see `.context/praxis/specs/discovery-framework/project-plan.md`, Phase 4 section) explicitly names two praxis routes as pattern sources. Mirror their shapes; do not copy their content.

- `.frameworks/praxis/routes/create-spec/SKILL.md` — conversational skill with phased dialogue and explicit "wait for user approval" gates between phases. Read its Phase 1–5 structure, its gating language ("Wait for user to explicitly approve moving forward, then proceed to Phase N"), its Context Loading on Startup section, its Philosophy/frame paragraph near the top. This is the conversational-skill archetype that discovery-identity adapts from contemplative-spec-authoring to workshop-facilitation. Do NOT copy its five-phase contemplative framework — your phases are different (subject load, framework filter, per-framework session loop, artefact close). What you are copying is the *shape* of a conversational route with explicit inter-phase gates.

- `.frameworks/praxis/routes/pause/SKILL.md` — reflection-style route that reads accumulated state (progress sessions, lessons, task index) and produces a new artefact (a session.md reflection document). Read its Context Loading section, its primary-tools declaration, and its output-writing section. You are not adapting its reflection semantics; you are adapting the *read-accumulated-state-and-produce-an-artefact* pattern because the category session skill does the same thing — read the framework registry, question corpora, prior session artefacts (on re-entry), then produce a new session artefact.

- `.frameworks/praxis/routes/init/SKILL.md` — reference for what the init route scaffolds. Your SKILL.md does not author files on disk but it must load state from the tree that init creates (`.context/discovery/frameworks/index.yaml`, `.context/discovery/questions/{framework-id}/index.yaml`, `.context/discovery/frameworks/{framework-id}.md`). Read init's Step 3 inline files 1, 6, and 8 to see the exact schemas your skill will consume at runtime.

- `.frameworks/discovery/routes/init/SKILL.md` — the actual init route authored in Phase 3. Read it to confirm the registry schema, question-index schema, and framework-detail schema your SKILL.md will consume match what init writes. Two high findings remain open against this file (nested-fence in File 2, prose-only copy directives) pending Phase 4 review-fix. Read what is there; do not assume the file is fix-clean yet.

## Runtime Reads — Schema Authorities

- `.context/praxis/specs/discovery-framework/spec.md` — read the Data Models section and the Architecture Overview. The session-artefact shape (prose-primary + structured YAML appendix with questions-deployed, lenses-touched, skipped-frameworks, session-retrospective-notes, re-entry-markers) is specified there. The framework registry closed category set (`identity`, `positioning`, `audience`, `messaging`) is specified there. Your skill's coverage-tracking and artefact-writing logic must conform.

- `.context/praxis/specs/discovery-framework/project-plan.md` — Phase 4 section names the four required elements (re-entry, skip-with-reason, coverage-tracking, artefact-format) and the v1 coverage-vs-emergence rule (manual tracking, no CAT-style algorithm). Acceptance criteria are in `spec.md` under Acceptance Criteria — your generator-result Acceptance Reasoning section will enumerate against them.

## Runtime Reads — Identity-Category Framework Definitions

The identity category comprises four frameworks. Your SKILL.md must load and iterate across all four when a session runs. Read each definition file so you can author facilitator notes (tone, rhythm, ordering suggestions) specific to identity-category conversations:

- `.frameworks/discovery/templates/frameworks/ikigai.md` — four-circle framework (what you love, what you're good at, what the world needs, what you can be paid for) plus integration lens
- `.frameworks/discovery/templates/frameworks/dharma.md` — what I am here to do, values-ranked, dharma-statement
- `.frameworks/discovery/templates/frameworks/golden-circle.md` — why, how, what (Sinek)
- `.frameworks/discovery/templates/frameworks/archetypes.md` — primary archetype, secondary archetype, archetype behaviour in practice (Mark and Pearson)

Also spot-read one or two of the question index.yaml files (e.g., `.frameworks/discovery/templates/questions/ikigai/index.yaml`) to confirm the question-entry schema your skill's question-deployment loop will consume: `id`, `weight`, `lens`, `status`, `summary`, `file`.

## Runtime Reads — Current-State of `.context/discovery/`

**Important: `.context/discovery/` does NOT exist on disk at the time this task runs.** Init has been authored (Phase 3) but has not been run. Your skill must therefore handle two states at runtime:

1. **Populated tree** (normal case): `.context/discovery/` exists with the frameworks registry, question corpora, framework definitions, and any prior session artefacts under `subjects/{subject-id}/sessions/`. The skill loads these and proceeds.

2. **Unpopulated tree** (pre-init case): `.context/discovery/` does not exist, or exists but is empty. The skill must refuse cleanly with a pointer to the init route. The refusal message must include three required elements: (1) an explanation that `.context/discovery/` does not exist on disk, (2) a pointer to the init route as the concrete recovery path, (3) an explicit "no session artefact was written" assertion (or structurally equivalent — the point is that the user knows the skill did not silently touch the tree). Example refusal shape: "This project has not yet been initialised for discovery. The .context/discovery/ tree does not exist on disk. Run the init route to scaffold the tree, then re-invoke discovery-identity. No session artefact was written."

Handle both cases explicitly in the SKILL.md; do not assume init has run.

## Runtime Reads — Handoff Templates

Required on every generator run. Open them before writing the generator-result:

- `.context/praxis/templates/handoff/generator-result.md` — schema for `handoffs/generator-result-N.md`
- `.context/praxis/templates/handoff/process-reflection.md` — schema for `handoffs/process-reflection-generator.md`

## The Four-Element Contract (Authoritative)

Your SKILL.md must implement these four elements. Each element is a load-bearing acceptance criterion and the evaluator's Phase A two-pass audit will spot-check each against the file. Do not paraphrase these in the prompt; embed them as structural sections in the SKILL.md.

### Element 1 — Re-entry detection

Given a subject-id and a framework-id, the skill detects whether an existing session artefact already exists at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`. If found, it reads the prior state (questions already deployed, lenses already touched, user's annotations in the artefact's retrospective-notes section), presents a summary to the user, and asks whether to continue the existing session or start a fresh v{n+1}. The choice determines whether the session artefact being written is a continuation of the existing file or a new sibling file. The SKILL.md must describe this detection-plus-presentation flow explicitly — which file paths are probed, what the summary presentation contains, and how the user's response routes execution.

### Element 2 — Skip-with-reason logging

The user may decline a framework during a session ("let's skip archetypes for now"). The skill accepts the decline, prompts for a reason ("brief note on why, so a future retrospective has the signal"), and logs an entry to the framework registry at `.context/discovery/frameworks/index.yaml` under the framework's entry. The log entry includes: framework id, subject id, timestamp (ISO 8601), reason string, session number (or "pre-session" if declined before a session started). The SKILL.md specifies the exact field shape of the skip-log entry and where it lands in the registry.

### Element 3 — Coverage-map-tracking (manual, v1)

During a session, the skill maintains a coverage vector — which lenses from the active framework's coverage map have been touched by the questions deployed so far. This is tracked manually: the skill keeps a running list, surfaces gaps at natural break points ("we've not yet touched the `integration` lens — want to extend, defer, or close the session?"), and records the final coverage vector in the session artefact's appendix (`lenses-touched` array). The SKILL.md explicitly marks this as v1 behaviour and notes the documented future direction: CAT-style algorithmic question selection (computerised adaptive testing) is deferred until corpus usage data exists to support statistical selection. Do NOT implement any scoring algorithm in v1.

### Element 4 — Session-artefact format

Every session produces a single markdown file at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`. The artefact is prose-primary with a structured YAML appendix. The SKILL.md specifies the exact shape:

- **Prose section** — narrative reasoning trail from the session, organised under per-framework H2 headings if the session spanned multiple frameworks. Written as flowing prose, not bulleted lists (prose-over-lists convention from `.frameworks/discovery/references/communication-style.md`).
- **Separator** — a literal `---` horizontal rule
- **YAML appendix** — fenced YAML block with these keys:
  - `questions-deployed` — array of entries, each with `id`, `user-depth-flag` (true/false), `confidence-on-answer` (high/medium/low), `follow-up-emerged` (string or null)
  - `lenses-touched` — array of lens ids from the framework's coverage map
  - `skipped-frameworks` — array of entries (used when a session spans a category and some frameworks were declined), each with `framework-id` and `reason`
  - `session-retrospective-notes` — string; the user's quick annotations before closing
  - `re-entry-markers` — object or null; populated when this session extends a prior one, naming the predecessor artefact path and the continuation point

The filename convention `{framework-id}-v{n}.md` carries the version; sibling numbered files are the v1 versioning approach (spec Architecture Overview).

**One artefact file per framework, not one combined file for multi-framework sessions.** When a single discovery-identity invocation covers two or more identity frameworks, the skill writes a separate artefact file per framework, each at its own `{framework-id}-v{n}.md` path. The prose section of each file documents only that framework's portion; the YAML appendix in each file carries only that framework's questions-deployed and lenses-touched. `session-retrospective-notes` may repeat across sibling files if the user's closing annotations span frameworks. Skipped frameworks produce no artefact file; the skip lives only in the registry skip-log (Element 2) and in the `skipped-frameworks` appendix array of the sibling files that were written. Per-framework H2 sub-headings within a single file are only for grouping under a single framework's coverage-map sub-lenses — not for multi-framework aggregation.

## Portability Discipline (Layer 1)

`three-layered-portability-discipline` is a prescribed lesson for this task. It applies as layer 1 (prompt directive). Every piece of content you author in the SKILL.md — including the prose paragraphs, the artefact schema, the refusal message, the facilitator-notes section for each identity-category framework — must be free of authoring-project identifiers.

Concretely, you must not write any of: `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `make isAccessible`, `docker`, `site/web/app/...`, the authoring project's dev domain, or any admin slug specific to this project.

The evaluator runs a confirmatory grep (layer 3) for these identifiers against the entire SKILL.md. Hits are findings and will fail the iteration.

## Conversational vs Autonomous Discipline

`conversational-vs-autonomous` is a prescribed lesson for this task. The discovery-identity skill is conversational — it runs in the main conversation thread, dialogues with the user, and does not spawn sub-agents. Do NOT structure the SKILL.md as an autonomous agent that dispatches sub-agents for session phases; that would break re-entry (which requires the conversation state to persist across user turns, not across agent invocations).

The skill's phase gates ("wait for user approval" between each phase) are load-bearing — they are what makes re-entry possible mid-session. A user can close a conversation at a gate, come back later, and the skill's re-entry logic (Element 1) picks up where things left off. Collapsing the gates into an autonomous loop would make re-entry impossible.

The SKILL.md must explicitly mark this in its own Boundaries section: "Runs in the main conversation thread. Does not spawn sub-agents. Phase gates are required for re-entry."

## Acceptance Reasoning Enumeration

`acceptance-criteria` is a prescribed lesson for this task. Your `handoffs/generator-result-1.md` must include an **Acceptance Reasoning** section that enumerates — not summarises — the deliverable's contract. The evaluator's Phase A two-pass audit reads this section in Pass 1 and independently re-reads your SKILL.md in Pass 2 to confirm your claims hold.

At minimum, enumerate:

- **Frontmatter** — `name: discovery-identity`, single-line `description` containing trigger phrases (e.g., "identity", "purpose", "ikigai", "golden circle", "why", "who we are"), `argument-hint` documenting subject-id and optional framework-id, `user-invocable: true`, no extra fields
- **Four-element contract** — each of re-entry detection, skip-with-reason logging, coverage-map tracking, session-artefact format present as an explicit structural section in the SKILL.md. Cite the H2 or H3 heading for each element.
- **Phase-gating structure** — four phases (subject load, framework filter, per-framework session loop, artefact close) each with an explicit "wait for user approval" gate. Cite the gate language per phase.
- **Pre-init refusal** — the skill handles the unpopulated-tree case with a named refusal message pointing at `/init`. Cite the refusal message shape.
- **Facilitator notes per identity framework** — the SKILL.md carries a section (e.g., under the framework-filter phase) that names per-framework facilitation rhythm/tone for ikigai, dharma, golden-circle, archetypes. Cite the section.
- **v1 coverage-vs-emergence rule** — manual tracking only; CAT-style algorithm explicitly marked as future direction and not implemented. Cite the paragraph.
- **Portability** — zero authoring-project identifiers across the entire SKILL.md (layer 1)
- **Conversational structure** — the SKILL.md's Boundaries section explicitly names main-thread operation, no sub-agent spawning, phase gates required for re-entry. Cite the Boundaries section.

Boilerplate assertions ("all sections present" / "all contract elements covered") are exactly the failure mode the two-pass audit targets. Write each claim as a structural fact an evaluator can spot-check.
