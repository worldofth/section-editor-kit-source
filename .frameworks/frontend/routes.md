# Frontend Routes

This file is the frontend route index. The `/frontend <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.

Route files are lazily loaded. Do not pre-load them. Read a route file only when you have identified which route the user is invoking.

## Status

All six routes the frontend framework surfaces are shipped: each has a SKILL directory under `.frameworks/frontend/routes/`, and every link below resolves. They group by workshop stage — `init` (bootstrap), `sitemap`, `content-hierarchy`, and `wireframe` (planning), `design` (design), and `library` (support) — giving downstream work a stable inventory and grouping to build against.

## Bootstrap

### [init](routes/init/SKILL.md)

Scaffolds `.context/frontend/` for a build target and instantiates a playground for that target, creating the per-target altitude collection folders (`pages/`, `sections/`, `elements/`, all created empty) and wiring a served surface from the framework's playground infrastructure. Project-scoped and subject-agnostic — it takes a target id and does not gate on any discovery foundation itself; that gate lives in the subject-scoped conversational routes. Refuses only when the target's tree already exists and is non-empty (idempotence). This is a deterministic file-producing route: it creates on-disk artefacts and a served surface from embedded scaffolding, without opening a facilitation dialogue. Run once per target; a project may hold many targets. Trigger phrases: "init frontend", "bootstrap frontend", "scaffold frontend context", "set up frontend for a target", "initialise frontend", "initialize frontend".

## Planning

### [sitemap](routes/sitemap/SKILL.md)

Conversational route that authors the whole-site information architecture from sibling context — marketing's page-ideas and discovery's foundation — giving each page a purpose, intent, primary CTA, and placement in the user flow. It owns the whole-site map: no other route authors the sitemap artefact, and the wireframe and design routes descend from the pages it defines. Runs phase-gated with explicit user-approval gates between phases, loading sibling context by subject at startup. This is a conversational route: it facilitates the information-architecture dialogue and does not resolve without a human conversation. Trigger phrases: "run frontend sitemap", "build a sitemap", "define the site's pages", "map the information architecture", "start frontend sitemap", "plan the site structure".

### [content-hierarchy](routes/content-hierarchy/SKILL.md)

Conversational route that sorts a single page's grounded content by hierarchy, top to bottom, in a strictly text-only and page-only stage — no colour, no type, and no layout notes of any kind, not even a structural one. Copy is grounded in the brand voice and derived per-page messaging rather than placeholder text, drawing on the same sibling context and sitemap grounding the routes around it share. It is the sole text-only stage in the three-stage content-hierarchy → wireframe → design pipeline; movement between the three stages is non-enforced and bidirectional. Runs phase-gated with explicit user-approval gates between phases, loading sibling context by subject at startup. This is a conversational route: it facilitates the content-sorting dialogue and does not resolve without a human conversation. Trigger phrases: "run frontend content-hierarchy", "sort this page's content", "prioritise this page's copy", "run the content-hierarchy stage", "content-hierarchy for the homepage", "start frontend content-hierarchy".

### [wireframe](routes/wireframe/SKILL.md)

Conversational route that renders cheap, divergent, neutral-token grayscale layout variants for a page into the Astro playground, so structure can be explored on screen before any visual style is applied. It reads the page's settled content-hierarchy.md as a soft input and writes loose layout ideas into the altitude wireframes/ folder, driving the playground render surface and agent-browser to show grayscale variants against the real token layer stripped to its restrained level. It is the second stage of the three-stage content-hierarchy → wireframe → design pipeline; movement between the three stages is non-enforced and bidirectional. Runs phase-gated with explicit user-approval gates, loading sibling context by subject at startup. This is a conversational route: it facilitates the layout-exploration dialogue and does not resolve without a human conversation. Trigger phrases: "run frontend wireframe", "wireframe this page", "render layout variants", "explore the page layout", "layout variants for a page", "wireframe the homepage".

## Design

### [design](routes/design/SKILL.md)

The core design loop and third stage of the content-hierarchy → wireframe → design pipeline: takes the page's rendered wireframe variants as starting layout and fans out several styled Astro composition-model variants for a page into the playground, attaches a machine-written recommendation, then runs the model-judged `agent-browser` visual gate against built output — screenshot each variant, compare against the human-selected reference, list differences, fix — with the detector floor, motion pass, and fresh-context adversarial pre-read preserved, before pinning the chosen variant into the altitude-keyed `design/` folder under the graph pin schema (three durable files — rationale, content, metadata — plus the rendered `.astro`, bound by `render-link`). Runs phase-gated with explicit user-approval gates, supports the non-enforced bidirectional loop back to wireframe, and is the route that owns the pin schema the library route must read exactly as written. This is a conversational route: it facilitates variant selection and refinement in dialogue and does not resolve without a human conversation. Trigger phrases: "run frontend design", "design this page", "fan out design variants", "pin this design", "start the design loop", "design the hero section".

## Support

### [library](routes/library/SKILL.md)

Browses and reuses pinned designs for the brownfield assemble-from-existing path — surfacing prior pins so a new page can be composed from what already exists rather than designed from scratch. It reads the pin schema exactly as the design route writes it, and never writes to a pin's own files. This is a lightweight suggestion-driven route rather than a phase-gated workshop: it surfaces relevant pins and proposes reuse, without the multi-phase gate structure the other conversational routes carry. Trigger phrases: "browse the design library", "reuse a pin", "what pins exist for this page", "show me existing designs", "assemble this page from the library", "frontend library".
