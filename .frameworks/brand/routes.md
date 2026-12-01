# Brand Routes

This file is the brand route index. The `/brand <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.

Route files are lazily loaded. Do not pre-load them. Read a route file only when you have identified which route the user is invoking.

## Status

The catalogue lists all eight routes the brand framework will surface. After Phase 1, only the `init` route directory is authored; the Workshop, Evolution, Synthesis, and Ad-hoc route directories are scaffolded in later phases (Phases 2 through 4 author the 24 framework definitions and per-framework question corpora — Verbal in Phase 2, Visual in Phase 3, System in Phase 4 — so that the workshop machinery has content to operate on; Phase 5 authors the workshop machinery itself — the `brand` orchestrator, the `brand-framework` shared per-framework runner, `category-retrospective`, and `review-questions`; Phase 6 authors the synthesis and ad-hoc routes — `synthesise-system`, `check`, and `foundation-impact`). At Phase 1 HEAD the only dispatchable route is `init`; the remaining seven routes are listed here for catalogue completeness but their SKILL files do not yet exist.

## Bootstrap

### [init](routes/init/SKILL.md)

Scaffolds the `.context/brand/` tree with the framework registry seeded for all 24 frameworks, the question corpus seeded for all 24 frameworks, three category templates, and an empty subjects directory. Project-scoped and subject-agnostic: it takes no subject id and does not gate on any discovery foundation — the foundation is a per-subject prerequisite enforced by the subject-scoped routes when a subject is first worked, not by init. Refuses only if `.context/brand/` already exists and is non-empty (idempotence). This is a deterministic file-producing route: it creates on-disk artefacts from embedded templates and does not open a facilitation dialogue. Run once per project (or per clean regeneration); a single scaffold then serves any number of subjects. Trigger phrases: "init brand", "bootstrap brand", "scaffold brand context", "set up brand in this project", "initialise brand", "initialize brand".

## Workshop

### [brand](routes/brand/SKILL.md)

State-aware orchestrator and session guide. Loads the framework registry plus per-subject state plus one most-recently-modified artefact excerpt in a single read, then presents a state summary plus content surface plus suggested-next in one response without an acknowledge-gate. Dispatches to `brand-framework` on user acceptance, or to `category-retrospective`, `synthesise-system`, `check`, or `foundation-impact` when their preconditions are met. This is a conversational route: it facilitates a dialogue about where the brand work stands and where to go next; it does not produce artefacts itself. Use when beginning a brand work session and wanting guidance on what to do next. Trigger phrases: "run brand", "start brand", "what should I do next in brand", "continue brand", "open brand", "verbal", "visual", "system", "voice", "naming", "tokens".

### [brand-framework](routes/brand-framework/SKILL.md)

Shared per-framework runner that handles all 24 workshop frameworks. Runs a three-phase gated flow: subject load and re-entry probe, conversational workshop loop with manual coverage tracking, artefact close with Logic-vs-Treatment tagging and per-framework commit. Reads only its dispatched framework's definition and question index; carries no category-conditional branching. Takes `{subject-id} {framework-id}` as positional args. This is a conversational route: it conducts a full facilitation dialogue across the framework's coverage lenses and does not resolve without a human conversation. Use when the orchestrator dispatches a framework choice, or invoke directly with a subject and framework id. Trigger phrases: "run framework session", "run brand framework", "brand framework", "framework session", "deepen framework", "re-enter framework", "continue framework".

## Evolution

### [category-retrospective](routes/category-retrospective/SKILL.md)

Aggregates session artefacts across one category (verbal, visual, or system), produces a category synthesis surfacing cross-framework tensions, weight-promotion candidates, and emerging questions, and updates question corpus weights under human approval. This is a conversational route: it works through aggregated evidence in dialogue with the human before proposing corpus mutations. Use after completing at least two sessions in the same category. Trigger phrases: "run category retrospective", "retrospective for verbal", "retrospective for visual", "retrospective for system", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}".

### [review-questions](routes/review-questions/SKILL.md)

Deliberate corpus work outside the session rhythm: add, update, retire, or merge questions; adjust coverage maps; review question weights. This is a conversational route: it works through the corpus with the human question by question rather than applying mutations autonomously. Use when the corpus needs tending between sessions. Trigger phrases: "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work".

## Synthesis

### [synthesise-system](routes/synthesise-system/SKILL.md)

Transforms session artefacts and category syntheses into the multi-file bundle: `index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `prompts/`, `llms.txt`, `llms-full.txt`, and optionally `theme.json` when the target is WordPress. Does not author original content; reads existing artefacts and emits derived bundle files. This is a mechanical route: given the accumulated workshop artefacts, it deterministically produces the bundle output without requiring facilitation dialogue. Use after enough workshop sessions have landed to produce a meaningful bundle. Trigger phrases: "synthesise system", "synthesise brand system", "produce brand bundle", "generate design system", "run system synthesis", "emit tokens and voice".

## Ad-hoc

### [check](routes/check/SKILL.md)

Ad-hoc idea-vs-brand test. Reads relevant framework artefacts on demand rather than pre-loading all of them, runs a short evaluation conversation, and optionally writes a note artefact at user discretion, committing when an artefact is produced. This is a conversational route: it conducts a brief dialogue to assess whether an idea fits the established brand without opening a full workshop session. Use when you want to sanity-check an idea against the brand without opening a full workshop. Trigger phrases: "check idea against brand", "is this on-brand", "brand check", "check {idea}", "does this fit the brand", "run a brand check".

### [foundation-impact](routes/foundation-impact/SKILL.md)

On-demand discovery-foundation-change analysis. Reads the current `foundation.md`, compares it against each brand artefact's provenance citations, and surfaces a per-artefact suggested action (accept-as-is, light edit, or full workshop rerun). Commits the analysis report when produced. This is a conversational route: it walks through affected artefacts with the human to confirm the suggested actions before the report is written. Use when the discovery foundation has changed and you want to see which brand artefacts are affected. Trigger phrases: "foundation impact", "check foundation impact", "what brand work is affected by the foundation change", "rerun foundation impact analysis".
