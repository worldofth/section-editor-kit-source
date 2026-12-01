# Discovery Routes

This file is the discovery route index. The `/discovery <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.

Route files are lazily loaded. Do not pre-load them. Read a route file only when you have identified which route the user is invoking.

## Status

All six routes are now authored and usable. The `init` route under Bootstrap scaffolds a fresh `.context/discovery/` tree with the seeded question corpus for all 13 frameworks plus the four per-category guidance files. The two Workshop routes are authored: the top-level `discovery` orchestrator surfaces state-aware next-step suggestions in a single response with no acknowledge-gate, while the unified `discovery-framework` SKILL collapses the v1 four category SKILLs into one shared per-framework runner that conducts a complete conversational workshop against any one framework. The two Evolution routes (category-retrospective and review-questions) are authored; category-retrospective aggregates session artefacts across a category and drives corpus mutations under human approval, while review-questions supports deliberate corpus work outside the session rhythm. The Synthesis route (synthesise-foundation) is also authored; it reads all four category syntheses and produces the distilled brand foundation document as a proposal for human acceptance.

## Bootstrap

Routes for establishing the `.context/discovery/` tree when a project first adopts the discovery framework.

- [init](routes/init/SKILL.md) — Scaffolds a fresh `.context/discovery/` directory with the complete seed set of schema files, question corpus, framework registry, and template stubs. Use when a project is adopting discovery for the first time and no context tree exists. Refuses if `.context/discovery/` is already non-empty, so it is safe to invoke without risk of overwriting existing work. Trigger phrases: "init discovery", "bootstrap discovery", "scaffold discovery context", "set up discovery in this project", "initialise discovery", "initialize discovery".

## Workshop

Routes for running structured discovery sessions across the four categories — identity, positioning, audience, and messaging. The orchestrator surfaces state-aware suggestions; the unified per-framework SKILL conducts the workshop.

- [discovery](routes/discovery/SKILL.md) — State-aware orchestrator that loads the framework registry, per-subject state surface, and a one-line content-surface excerpt from the most-recently-modified artefact in a single read, then presents state summary plus suggested-next-framework in one response with no acknowledge-gate. Dispatches to the `discovery-framework` SKILL on user acceptance, or to `category-retrospective` / `synthesise-foundation` when their preconditions are met. Surfaces a three-options shape (regenerate foundation / deepen a framework via re-entry / open new subject) when the subject's corpus is complete. Use when beginning a discovery work session and wanting guidance on what to do next rather than jumping directly to a specific framework. Trigger phrases: "run discovery", "start discovery", "what should I do next in discovery", "continue discovery", "open discovery", "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "positioning", "market", "differentiation", "value-proposition", "competitive-edge", "dunford", "jobs-to-be-done", "jtbd", "three-word brief", "audience", "customer", "client", "ideal-client", "persona", "empathy map", "customer journey", "cx journey", "who is this for", "messaging", "narrative", "voice", "tone", "how we sound", "copywriting", "storybrand", "value proposition", "value-prop", "three-word voice".

- [discovery-framework](routes/discovery-framework/SKILL.md) — Runs one conversational discovery framework session against one subject and returns control to the orchestrator. Takes `{subject-id} {framework-id}` as positional arguments. Conducts the workshop in three phases: subject load and re-entry probe (route between Continue, Fresh v{n+1}, and Switch framework), conversational workshop loop with manual coverage tracking, artefact close with per-framework commit. Writes one session artefact at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` per the v1 Element 4 format. Reads facilitator-notes verbatim from `.context/discovery/frameworks/{framework-id}.md`; contains no category-conditional branching. Use when the orchestrator dispatches a framework choice, or invoke directly with a subject-id and framework-id. Trigger phrases: "run framework session", "run discovery framework", "discovery framework", "framework session", "deepen framework", "re-enter framework", "continue framework".

## Evolution

Routes for operating on the discovery corpus and session history to refine question quality and synthesise cross-session patterns.

- [category-retrospective](routes/category-retrospective/SKILL.md) — Reads all session artefacts in a given category, produces or updates the category synthesis document holding tensions between frameworks, promotes question weights based on usage signal, surfaces new questions emerging from retrospective dialogue, and adjusts framework definitions where patterns suggest coverage-map changes. Use after completing at least two sessions in the same category. Trigger phrases: "run category retrospective", "retrospective for identity", "retrospective for positioning", "retrospective for audience", "retrospective for messaging", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}".

- [review-questions](routes/review-questions/SKILL.md) — Supports deliberate corpus work outside the session rhythm: adding new questions, updating question text or metadata, retiring questions that no longer serve, adjusting coverage maps, and reviewing question weights. Use when the corpus needs tending between sessions. Trigger phrases: "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work".

## Synthesis

Routes for distilling accumulated session and synthesis work into a portable foundation artefact.

- [synthesise-foundation](routes/synthesise-foundation/SKILL.md) — Reads all four category syntheses and produces the distilled brand foundation document as a proposal for human acceptance, preserving any previously approved phrasing across regenerations. Outputs the artefact that downstream frameworks consume. Use after all four categories have at least one session and category synthesis each. Trigger phrases: "synthesise foundation", "create brand foundation", "generate foundation", "produce foundation document", "run foundation synthesis".
