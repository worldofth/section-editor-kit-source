# Frameworks

This directory holds portable infrastructure for the workflows and disciplines Claude follows in this project. Each subdirectory under `.frameworks/` is a self-contained framework: a body of prompts, templates, references, docs, diagrams, and scripts that describes how a particular workflow runs. Frameworks are intentionally separate from `.claude/` (host-layer content — Claude Code settings, the third-party `agent-browser` skill, `parallel-worktrees` execution scaffolding) and from `.context/` (project-specific state a framework accumulates as it runs). This file is the framework registry.

## Framework Registry

Each entry below names a registered framework, points at its `routes.md` index, and describes what the framework is for. To add a new framework in the future, append an entry of the same shape: heading, relative path, description paragraph.

### praxis

Routes index: [`praxis/routes.md`](praxis/routes.md)

Praxis is the AI development workflow framework used on this project. It carries the contemplative spec authoring, phased implementation planning, task-pipeline execution, progress tracking, lesson accumulation, and reflection routines that turn a rough feature idea into reviewed, validated work. Read `praxis/routes.md` when the user has signalled that praxis is the active framework; it lists the available routes grouped by workflow stage (authoring, execution, maintenance, reflection, diagrams, bootstrap) and lets you pick the specific route that matches the operation the user is invoking.

### discovery

Routes index: [`discovery/routes.md`](discovery/routes.md)

Discovery is the AI facilitation framework for structured brand and business discovery across multiple discovery lenses — ikigai, golden circle, brand archetypes, positioning frameworks, jobs-to-be-done, empathy mapping, StoryBrand, and others. The framework organises its question corpora under four category groupings — identity, positioning, audience, and messaging — each holding one or more framework-scoped question pools with weight metadata that evolves through use. Where praxis converges on a deliverable per spec, discovery accretes understanding across sessions weeks or months apart, supporting re-entry, multi-subject facilitation, and a long-arc evolution loop that sharpens both the corpus and the facilitator over time. When the user signals that discovery is the active framework, read `discovery/routes.md` to locate the correct route — whether that is running a category session, continuing work on a synthesis, managing the question corpus, or generating a distilled brand foundation from accumulated category output.

### brand

Routes index: [`brand/routes.md`](brand/routes.md)

Brand is the AI facilitation framework for brand-creation work end to end, organised across three categories — verbal, visual, and system — and 24 sub-frameworks, producing artefacts a designer, copywriter, and AI agent can consume without ambiguity. It carries workshop facilitation across the three categories, human-gated corpus evolution (category retrospectives and deliberate question-corpus tending between sessions), and bundle synthesis that transforms accumulated session artefacts and category syntheses into the multi-file brand bundle — `index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `prompts/`, `llms.txt`, `llms-full.txt`, and optionally `theme.json`. Read `brand/routes.md` when the user has signalled that brand is the active framework; it lists the eight routes brand surfaces, grouped by workshop stage (bootstrap, workshop, evolution, synthesis, ad-hoc), and lets you pick the specific route that matches the operation the user is invoking.

### marketing

Routes index: [`marketing/routes.md`](marketing/routes.md)

Marketing is the AI facilitation framework for turning a subject's discovery and brand foundations into a time-bound marketing plan: a SOSTAC-outer, RACE-inner sequence of situation-objectives, strategy, channel-plan, content-system, campaign, and measurement workshops, plus a living-document operating system — editorial calendar, production logs, and cadenced reviews — that runs for the length of each planning cycle. Unlike its siblings, marketing is cyclical by design: quarterly reviews feed the next cycle's situation analysis rather than the framework converging on a single synthesis document. Read `marketing/routes.md` when the user has signalled that marketing is the active framework; it lists the eleven routes marketing surfaces, grouped by workshop stage (bootstrap, workshop, living documents, cycle, synthesis, ad-hoc, evolution), and lets you pick the specific route that matches the operation the user is invoking.

### frontend

Routes index: [`frontend/routes.md`](frontend/routes.md)

Frontend is the AI design-exploration framework for designing genuinely good-looking, well-grounded website frontends before committing to production code, with human taste in the loop the whole way. It is a convergent, human-in-the-loop, design-only framework: it descends from sitemap to a single button and back with live feedback, consumes brand, marketing, and discovery context as a grounded starting position it is free to push against, and accretes a reusable library of pinned designs. Its prototype medium is raw Tailwind HTML rendered in an isolated playground — not React/JSX — so the class strings port near-mechanically to the project's production templating language later; the framework stops at a pinned Tailwind-HTML reference plus its rationale and content, and does not author production templates, production configuration, or interactivity implementation. Read `frontend/routes.md` when the user has signalled that frontend is the active framework; it lists the five routes frontend surfaces, grouped by workshop stage (bootstrap, planning, design, support), and lets you pick the specific route that matches the operation the user is invoking.

## Framework and Context Convention

Frameworks under `.frameworks/` are paired by convention with project-specific state under `.context/`. For every `.frameworks/<name>/` framework that is active in a project, there is a matching `.context/<name>/` directory holding that framework's project-local data: lessons accumulated while the framework ran here, spec histories, progress sessions, project-specific diagrams, scaffold templates the user filled in, and framework config keyed to this project's tooling. The framework tree is portable infrastructure — copy it between projects unchanged. The context tree is project-local state — it belongs to this project and moves with it.

Each framework's context tree is generated by that framework's `init` route. Running `init` against a project that has no `.context/<name>/` yet produces an empty-but-correct skeleton the framework's other routes can start writing into; the convention is that `init` refuses to overwrite a populated context tree so that adoption is a one-step, idempotent operation. The rule applies to all frameworks present and future: a new framework added to `.frameworks/` is expected to ship its own `init` route and its own `.context/<name>/` pairing.
