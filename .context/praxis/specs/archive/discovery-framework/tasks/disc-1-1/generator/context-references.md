# Context References for disc-1-1

Read these files before authoring. They are the pattern sources you will mirror and the authoritative surface definition you will encode into routes.md.

The three file paths below are **runtime reads** — they are not passed to you as static context but you must open them with the Read tool before beginning authoring. They are the canonical pattern sources for this task:

- `.frameworks/praxis/routes.md`
- `.frameworks/praxis/references/communication-style.md`
- `.context/praxis/specs/discovery-framework/spec.md`

Each is described in detail below.

## Pattern source: praxis routes index

`.frameworks/praxis/routes.md` — read in full. This is the structural template for the routes.md you will author at `.frameworks/discovery/routes.md`. Mirror its shape: a top paragraph explaining when to read the file and the lazy-loading protocol, routes grouped under workflow-stage H2 headings, each route listed as a markdown bullet with a relative link to its SKILL.md and a description containing trigger phrases.

Do NOT copy the praxis routes.md content verbatim — the route set is different (nine discovery routes, not praxis's routes). Copy the shape and the header paragraph style.

## Pattern source: praxis communication-style reference

`.frameworks/praxis/references/communication-style.md` — read in full. Copy this verbatim into `.frameworks/discovery/references/communication-style.md`. The prose-over-lists convention applies identically to discovery output and there is no reason to diverge.

If you find yourself editing the content rather than copying, stop and reconsider — the task brief says "verbatim".

## Authoritative surface: the nine discovery routes and four categories

`.context/praxis/specs/discovery-framework/spec.md` — read the Requirements and Architecture Overview sections. These define the nine user-invocable skills (init, the discovery orchestrator, four category skills — discovery-identity, discovery-positioning, discovery-audience, discovery-messaging — plus category-retrospective, review-questions, synthesise-foundation) and the four categories (identity, positioning, audience, messaging).

The routes.md must list all nine routes. None of them are authored yet as of this task — you are authoring the index ahead of the routes themselves. Include a Status paragraph near the top of routes.md explicitly noting which routes are currently authored (none, at the time this task runs) and flagging to readers that the routing protocol must not attempt to load an unauthored route. This is the known discrepancy the plan accepts because listing them now guides subsequent phase authoring.

## Workflow-stage groupings

Group the nine routes under four H2 stage headings:

- **Bootstrap** — init (one route)
- **Workshop** — the discovery orchestrator and the four category session skills (discovery-identity, discovery-positioning, discovery-audience, discovery-messaging)
- **Evolution** — category-retrospective and review-questions
- **Synthesis** — synthesise-foundation

This is the stage taxonomy defined in the spec. Do not invent additional groupings or rename the four categories.

## Portability discipline

The `.frameworks/discovery/` tree must be portable across projects — it will be copied into other projects that adopt discovery. Do not write any authoring-project-specific terminology: no "wp-component-editor", no "WordPress", no "npm run", no "make up", no "Docker", no "site/web/app/...", no project domain URLs, no references to the wp-component-editor plugin or its config editor. The evaluator will grep for these identifiers as a confirmatory gate.

The canonical pattern sources above (praxis routes.md, praxis communication-style.md) are already project-agnostic, so copying their shape does not leak authoring-project values. When referring to examples in your prose, use generic phrasing ("for example, a route grouped under Workshop") rather than examples pulled from the authoring project.
