# Predecessor Output — disc-8-1 Authoring Context

This file is a static-context artefact for the disc-8-1 generator. It quotes verbatim the current state of the discovery framework's authored surface — the eight SKILLs the orchestrator must aggregate state for and surface as decision options. The generator must read this file before drafting `.frameworks/discovery/routes/discovery/SKILL.md`. The protocol is: the predecessor's actual on-disk shape is authoritative over any prompt description; the generator may also runtime-read the live files if details are needed beyond what is quoted here.

## Authored Skill Inventory

The discovery framework currently has eight authored SKILLs under `.frameworks/discovery/routes/`. The orchestrator authored by this task is the ninth and final route. The eight existing skills are organised under three workflow stages in the framework's `routes.md`: Bootstrap (init), Workshop (the four category-session skills), Evolution (category-retrospective, review-questions), Synthesis (synthesise-foundation).

### 1. init (Bootstrap)

- Path: `.frameworks/discovery/routes/init/SKILL.md`
- Frontmatter: `name: init`, no `argument-hint`, no `user-invocable`, no `model`, no `effort` (init follows the praxis init's lean frontmatter convention).
- Description (one-line, verbatim): *Scaffold a fresh .context/discovery/ directory for a project adopting the discovery framework, or regenerate it during framework iteration. Triggers on "init discovery", "bootstrap discovery", "scaffold discovery context", "set up discovery in this project", "initialise discovery", "initialize discovery", or any phrasing that signals starting the discovery context tree from scratch.*
- Routes.md trigger phrases (verbatim): *"init discovery", "bootstrap discovery", "scaffold discovery context", "set up discovery in this project", "initialise discovery", "initialize discovery"*

### 2. discovery-identity (Workshop, Category 1)

- Path: `.frameworks/discovery/routes/discovery-identity/SKILL.md`
- Frontmatter: `name: discovery-identity`, `argument-hint: <subject-id> [framework-id]`, `user-invocable: true`, `model: opus`, `effort: max`.
- Description (verbatim): *Run a conversational discovery session across the identity-category frameworks (ikigai, dharma, golden-circle, archetypes) for a subject. Triggers on "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "run identity session", "continue identity", "run identity discovery", "start identity session", "discovery identity".*
- Frameworks in category: ikigai, dharma, golden-circle, archetypes.

### 3. discovery-positioning (Workshop, Category 2)

- Path: `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
- Frontmatter: `name: discovery-positioning`, `argument-hint: <subject-id> [framework-id]`, `user-invocable: true`, `model: opus`, `effort: max`.
- Description (verbatim): *Run a conversational discovery session across the positioning-category frameworks (dunford-positioning, three-word-brief, jobs-to-be-done) for a subject. Triggers on "positioning", "market", "differentiation", "value-proposition", "competitive-edge", "dunford", "jobs-to-be-done", "jtbd", "three-word brief", "run positioning session", "continue positioning", "run positioning discovery", "start positioning session", "discovery positioning".*
- Frameworks in category: dunford-positioning, three-word-brief, jobs-to-be-done.

### 4. discovery-audience (Workshop, Category 3)

- Path: `.frameworks/discovery/routes/discovery-audience/SKILL.md`
- Frontmatter: `name: discovery-audience`, `argument-hint: <subject-id> [framework-id]`, `user-invocable: true`, `model: opus`, `effort: max`.
- Description (verbatim): *Run a conversational discovery session across the audience-category frameworks (ideal-client, empathy-map, cx-journey) for a subject. Triggers on "audience", "customer", "client", "ideal-client", "persona", "empathy map", "customer journey", "cx journey", "who is this for", "run audience session", "continue audience", "run audience discovery", "start audience session", "discovery audience".*
- Frameworks in category: ideal-client, empathy-map, cx-journey.

### 5. discovery-messaging (Workshop, Category 4)

- Path: `.frameworks/discovery/routes/discovery-messaging/SKILL.md`
- Frontmatter: `name: discovery-messaging`, `argument-hint: <subject-id> [framework-id]`, `user-invocable: true`, `model: opus`, `effort: max`.
- Description (verbatim): *Run a conversational discovery session across the messaging-category frameworks (storybrand, value-proposition, three-word-brief-voice) for a subject. Triggers on "messaging", "narrative", "voice", "tone", "how we sound", "copywriting", "storybrand", "value proposition", "value-prop", "three-word voice", "run messaging session", "continue messaging", "run messaging discovery", "start messaging session", "discovery messaging".*
- Frameworks in category: storybrand, value-proposition, three-word-brief-voice.

### 6. category-retrospective (Evolution)

- Path: `.frameworks/discovery/routes/category-retrospective/SKILL.md`
- Frontmatter: `name: category-retrospective`, `argument-hint: <subject-id> <category>`, `user-invocable: true`, `model: opus`, `effort: max`.
- Description (verbatim): *Run a dialogic retrospective across a category's session artefacts for a subject, propose corpus mutations under human approval, and write or update the category synthesis document holding tensions explicitly. Triggers on "run category retrospective", "retrospective for identity", "retrospective for positioning", "retrospective for audience", "retrospective for messaging", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}".*
- Read shape: aggregates session artefacts under `.context/discovery/subjects/{subject-id}/sessions/` filtered by category; writes the category synthesis at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`.

### 7. review-questions (Evolution)

- Path: `.frameworks/discovery/routes/review-questions/SKILL.md`
- Frontmatter: `name: review-questions`, `argument-hint: <operation> <framework-id> [question-id]`, `user-invocable: true`, `model: sonnet`, `effort: max`.
- Description (verbatim): *Run deliberate corpus work against the discovery question corpus: add a new question, update an existing question, or retire or merge questions, under an explicit human-approval gate before any mutation lands. Triggers on "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work".*

### 8. synthesise-foundation (Synthesis)

- Path: `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`
- Frontmatter: `name: synthesise-foundation`, `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet`, `effort: max`.
- Description (verbatim): *Read all four category syntheses for a subject, draft a distilled brand foundation as a proposal, and write or update the foundation document under explicit human acceptance, preserving previously approved phrasing across regenerations. Triggers on "synthesise foundation", "create brand foundation", "generate foundation", "produce foundation document", "run foundation synthesis".*
- Precondition: all four category syntheses must exist for the subject. Insufficient-syntheses refusal branch named in the SKILL.md.

## Subject and Per-Subject State Surface

The orchestrator aggregates state across `.context/discovery/subjects/{subject-id}/`. The per-subject directory tree, as scaffolded by init and populated by the session and retrospective skills, contains:

- `sessions/` — session artefacts written by category-session skills, named `{framework-id}-v{n}.md` (one file per framework per session run; sibling-numbered files for re-runs of the same framework).
- `syntheses/` — category synthesis documents written by category-retrospective, named `{category}.md` (one file per category — identity, positioning, audience, messaging).
- `foundation.md` — brand foundation document written by synthesise-foundation (one file per subject; absent until the synthesis route has run).
- `question-ledger.yaml` — open-question tracking populated during sessions; entries have state `open | answered | abandoned | superseded`.

Multiple subjects may exist under `.context/discovery/subjects/` (the user's own brand, prospective clients, businesses being created). The orchestrator's first phase identifies which subject the user is currently working on.

## Shared State Surface

In addition to per-subject state, the orchestrator reads from shared state:

- `.context/discovery/frameworks/index.yaml` — framework registry with 13 entries across four categories (identity 4, positioning 3, audience 3, messaging 3). Per-framework `status` field is `active`, `skipped-with-reason`, or `retired`.
- `.context/discovery/questions/{framework-id}/index.yaml` — per-framework question pools. Read-only from the orchestrator's perspective (mutation belongs to category-retrospective and review-questions).
- `.context/discovery/config/preferences.yaml` — project-local facilitator preferences (optional).

## Pattern Source — Praxis review-progress

The orchestrator borrows its dashboard / state-inspection shape from `.frameworks/praxis/routes/review-progress/SKILL.md`. Read the praxis skill in full before drafting; the relevant patterns are:

- **Lean frontmatter** — `name`, `description`, `argument-hint`. The praxis review-progress entry omits `user-invocable`, `model`, `effort`, but the discovery siblings (Phase 4–7) all carry the full set. Match the discovery siblings, not the praxis route, for frontmatter shape.
- **Context Loading on Startup** — ordered list of state to load before entering the dashboard process.
- **Process** — analyse-then-display pattern; the praxis equivalent steps are (1) analyse current state, (2) display interactive dashboard, (3) wait for user response.
- **Dashboard Components** — sub-headed sections naming each piece of the dashboard (Status Summary, Recent Activity, Action Required, Maintenance Suggestions, Suggested Next Actions).
- **Output / Proactivity** — informational only, no autonomous action; the user decides next step.

The discovery orchestrator preserves the analyse-then-present-then-wait shape but lives inside the eight-H2 idiom established by Phases 4–7. It is not a literal copy of review-progress — the praxis route was a single-spec dashboard, the discovery orchestrator is multi-subject with five decision options to surface.

## Sibling Pattern — Discovery Phase 4–7 Eight-H2 Contract

The four category-session skills, category-retrospective, review-questions, and synthesise-foundation share a structural shape with eight H2 sections in this order. The discovery orchestrator must mirror it. Names may substitute domain-specific equivalents (Phase-Gated *Synthesis* Flow vs Phase-Gated *Session* Flow vs Phase-Gated *Orchestration* Flow), but the eight slots and their order are fixed:

1. Philosophy and Lifecycle Role
2. Context Loading on Startup
3. Pre-init Refusal (and any task-specific second-branch refusal)
4. Phase-Gated [Operation] Flow
5. The [N]-Element Contract
6. Per-[Domain] [Notes/Facilitator Notes/Drafting Notes]
7. Boundaries
8. What This Route Does NOT Do

Verbatim H2 names from the synthesise-foundation SKILL.md (the most recent sibling, useful as a prose-style reference):

- `## Philosophy and Lifecycle Role`
- `## Context Loading on Startup`
- `## Pre-init / Insufficient-syntheses Refusal`
- `## Phase-Gated Synthesis Flow`
- `## The Three-Element Contract`
- `## Per-Section Drafting Notes`
- `## Boundaries`
- `## What This Route Does NOT Do`

The disc-6-1 iteration-1 drift trap (a ninth standalone H2 for the History-Field Mandate, folded into Element 2 in iteration 2) is the canonical eight-H2-contract failure mode. Any element-level mandate (e.g., the Recommend-Don't-Dispatch semantic) must live inside its element, not as its own H2. The evaluator's Phase S re-runs the H2 count check.

## Sibling Pattern — disc-7-2 Routes.md Update

disc-7-2 updated `.frameworks/discovery/routes.md` to mark synthesise-foundation as authored. The orchestrator authoring task (disc-8-1) does **not** edit routes.md — the routes.md Status finalisation belongs to disc-8-2. The Status paragraph already lists the discovery orchestrator under Workshop with a target-only marker (the entry is present in routes.md; only its "to be authored in the framework's next phase" status text needs flipping in disc-8-2). The orchestrator SKILL.md should be self-contained and not reference routes.md.

## Predecessor Deviations Worth Noting

- **disc-7-1 (synthesise-foundation)**: Deviations: None. The eight-H2 contract was preserved cleanly; the eight-H2 iteration-1 trap (standalone H2 for an element-level mandate) was avoided by placing regeneration-preservation discipline and provenance discipline inside Element 5 — Three-Element Contract subsections rather than as their own H2s.
- **disc-7-2 (routes.md update)**: minor structural deviation — three Edits applied (Status paragraph + two trigger-phrase parity edits) where the prompt expected one or two. Within explicit bounds.
- **disc-6-1 (category-retrospective)**: iteration-1 had a ninth standalone H2 (History-Field Mandate); iteration 2 folded it into Element 2 — the canonical eight-H2-contract drift trap. Read this lesson into the orchestrator's authoring discipline.

## Praxis review-progress excerpt — Context Loading on Startup

The praxis review-progress SKILL.md's Context Loading on Startup section reads:

> 1. Read `<spec-path>/tasks/index.yaml` -- count tasks by status, identify blocked tasks (failure_count >= 3), check phase completion, find tasks awaiting review
> 2. Read `<spec-path>/progress/index.yaml` -- get total sessions, last session info, take last 3 entries and Read their `.md` files for recent context
> 3. Read `<spec-path>/spec.md` - feature context
> 4. Read `.context/praxis/lessons/index.yaml` - to get total lesson count from `total_lessons` field

The discovery orchestrator's equivalent section reads, by analogy, against `.context/discovery/` rather than a praxis spec path. Specific reads (the orchestrator's Context Loading section must enumerate at least these):

1. Identify or accept the subject id from the first positional argument; if absent, list active subjects under `.context/discovery/subjects/` and ask the user to choose.
2. Read `.context/discovery/frameworks/index.yaml` — framework registry.
3. Glob `.context/discovery/subjects/{subject-id}/sessions/*-v*.md` — count sessions per category by parsing the framework-id prefix against the framework registry.
4. List `.context/discovery/subjects/{subject-id}/syntheses/` — note which categories have a synthesis document.
5. Check `.context/discovery/subjects/{subject-id}/foundation.md` existence (presence flag, not content read).
6. Read `.context/discovery/subjects/{subject-id}/question-ledger.yaml` — count open questions, note any that have remained open across multiple sessions.
7. Optionally read `.context/discovery/config/preferences.yaml` for facilitator preferences.

These reads are ordered such that pre-init refusal (Step 1's empty-tree branch) fires before any subject-specific aggregation, mirroring the Phase 4–7 siblings' Pre-init Refusal placement.

## Praxis review-progress excerpt — Process and Dashboard Components

The praxis review-progress SKILL.md's Process section embeds the dashboard within a numbered "1. Analyse current state ... 2. Display interactive dashboard ... 3. Wait for user response" shape. The orchestrator preserves this shape but inside the discovery eight-H2 contract: aggregation lives in Element 1 (State Aggregation), display lives in Element 2 (Five Decision Options) and Per-Option Surfacing Notes (the H2 6 section), wait-for-user is the Phase 3 gate.

The praxis Suggested Next Actions section is the closest analogue to the orchestrator's five decision options, but the discovery options are richer because the orchestrator surfaces five state-conditioned recommendations rather than a context-free list of available commands.
