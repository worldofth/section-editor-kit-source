# Marketing Routes

This file is the marketing route index. The `/marketing <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.

Route files are lazily loaded. Do not pre-load them. Read a route file only when you have identified which route the user is invoking.

## Status

The catalogue lists all eleven routes the marketing framework will surface, for completeness. At the time this catalogue was authored, no route SKILL directories exist under `.frameworks/marketing/routes/` — every link below dangles until its owning task lands. `init` and `init-subject` are authored later in Phase 1 (Foundations & init); the workshop machinery — the `marketing` orchestrator and the `marketing-framework` shared runner — lands in Phase 4 (Workshop machinery); the living-document routes `log` and `review` land in Phase 5 (Living-document routes); the cycle and synthesis routes `new-cycle`, `synthesise-plan`, and `check` land in Phase 6 (Cycle & synthesis routes); the evolution routes `category-retrospective` and `review-questions` land in Phase 7 (Corpus evolution, trailing). This is the same sibling-framework precedent the brand catalogue established at its own Phase 1: the catalogue is written once, ahead of the machinery, so downstream tasks have a stable inventory and grouping to build against.

## Bootstrap

### [init](routes/init/SKILL.md)

Scaffolds the complete `.context/marketing/` tree from embedded templates: the framework registry (17 definitions across 6 categories), the question corpora, the category guidance files, the living-document and cycle templates, a preferences stub, and an empty subjects directory. Project-scoped and subject-agnostic — it takes no subject id and does not gate on any discovery foundation; the per-subject prerequisite gate lives in `init-subject` and every subject-scoped route, never here. Refuses only if `.context/marketing/` already exists and is non-empty (idempotence). This is a deterministic file-producing route: it creates on-disk artefacts from embedded templates and does not open a facilitation dialogue. Run once per project; a single scaffold then serves any number of subjects. Trigger phrases: "init marketing", "bootstrap marketing", "scaffold marketing context", "set up marketing in this project", "initialise marketing", "initialize marketing".

### [init-subject](routes/init-subject/SKILL.md)

`init-subject {subject-id}` creates `subjects/{subject-id}/` (the `check/` and `cycles/` skeleton) for a single subject. Refuses when the subject's discovery foundation is absent at `.context/discovery/subjects/{subject-id}/foundation.md` — this hard gate is enforced here and repeated in every other subject-scoped route. This is a deterministic file-producing route: given a valid subject id with an existing discovery foundation, it creates the subject skeleton without a facilitation dialogue. Use when starting marketing work for a subject that does not yet have a `subjects/{subject-id}/` tree. Trigger phrases: "init subject", "bootstrap subject for marketing", "set up marketing for {subject-id}", "add a new subject to marketing", "scaffold subject skeleton".

## Workshop

### [marketing](routes/marketing/SKILL.md)

State-aware orchestrator with pull-based temporal awareness. `marketing {subject-id}` loads the framework registry, subject state, and the active cycle's cadence config in one pass, then produces a single response: a state summary, one most-recently-modified artefact excerpt, overdue/approaching review status computed from period-string filename comparison against `cycle.yaml` cadences, and exactly one suggestion. Overdue reviews outrank pending workshops in the suggested-next walk and are always paired with a cheap catch-up offer, never presented as a debt ledger. Zero-write; lazy loading — it never pre-loads all definitions or corpora; dispatches to `marketing-framework` or a living-document/cycle/ad-hoc route only on explicit user acceptance. This is a conversational route: it facilitates a dialogue about where the subject's marketing work stands and where to go next; it does not produce artefacts itself. Use when beginning a marketing work session and wanting guidance on what to do next. Trigger phrases: "run marketing", "start marketing", "what should I do next in marketing", "continue marketing", "open marketing", "marketing status", "is anything overdue".

### [marketing-framework](routes/marketing-framework/SKILL.md)

Shared per-framework runner that handles all 17 workshop frameworks. `marketing-framework {subject-id} {framework-id} [{instance-id}]` runs the three-phase gated flow: subject/cycle load and re-entry probe, conversational workshop loop with manual coverage tracking, artefact close with the six-key appendix (extended provenance citations, cycle-one assumption tags) and one narrow commit. The instance argument is accepted only for frameworks flagged `repeatable: true` in the registry (`channel-plan`, `campaign-plan`) and is required for them; the runner refuses an instance argument on singular frameworks. Artefacts write to the subject's active cycle at `cycles/{cycle-id}/sessions/{framework-id}[--{instance-id}]-v{n}.md`. This is a conversational route: it conducts a full facilitation dialogue across the framework's coverage lenses and does not resolve without a human conversation. Use when the orchestrator dispatches a framework choice, or invoke directly with a subject and framework id (and instance id for the two repeatable frameworks). Trigger phrases: "run framework session", "run marketing framework", "marketing framework", "framework session", "deepen framework", "re-enter framework", "run channel plan for {channel}", "run campaign plan for {campaign}".

## Living Documents

### [log](routes/log/SKILL.md)

`log {subject-id}` appends dated one-line entries to the active cycle's current month log (`logs/{YYYY-MM}.md`) in a single short exchange; one bullet is a valid entry. This is a conversational route: it is deliberately sub-two-minute, asking only what needs to be captured rather than opening a workshop-depth dialogue. Use whenever there is something worth recording — a piece published, a draft finished, a referral touch — and the interaction should stay brief. Trigger phrases: "log this", "add a log entry", "record what I did today", "marketing log", "log a published piece", "log a referral touch".

### [review](routes/review/SKILL.md)

`review {subject-id} {monthly|quarterly}` creates the period-named review file, pre-fills the facts section from the cycle's logs and calendar, and interviews the human for at most five judgment questions plus one numeric rating. The monthly review closes its log month (immutable thereafter); the quarterly review ends in explicit double-down/adjust/stop decisions recorded per channel and pillar. This is a conversational route: the facts are agent-prefilled, but the judgment sections and the rating require a short human dialogue. Use on the cadence set in the active cycle's `cycle.yaml`, or ad hoc when a period should be closed out. Trigger phrases: "run monthly review", "run quarterly review", "review this month", "review this quarter", "close out the month", "close out the quarter".

## Cycle

### [new-cycle](routes/new-cycle/SKILL.md)

`new-cycle {subject-id}` asks the horizon (6 or 12 months), derives the cycle-id (`{YYYY}-{h1|h2}` for a 6-month horizon, `{YYYY}` for a 12-month horizon), creates the cycle skeleton, and — when a prior cycle exists — pre-seeds the new cycle's situation input from the closing cycle's quarterly reviews and closes that prior cycle. At most one active cycle per subject. This is a conversational route: it asks the single horizon question up front, then derives and writes the cycle skeleton deterministically from the answer and the prior cycle's state. Use when a subject's active cycle has ended (or none has yet been created) and a new planning cycle needs to start. Trigger phrases: "start a new cycle", "roll over the cycle", "begin next cycle", "new marketing cycle", "close this cycle and start the next".

## Synthesis

### [synthesise-plan](routes/synthesise-plan/SKILL.md)

`synthesise-plan {subject-id}` mechanically derives `cycles/{cycle-id}/plan.md` — roughly two pages covering objectives, strategy summary, channel roles, quarterly themes, campaign calendar, capacity allocation, and review schedule — from the active cycle's session artefacts and category syntheses. Regenerated, never hand-edited; provenance headers are walkable back to the sessions that produced each part. This is a mechanical route: given the accumulated workshop artefacts, it deterministically produces the plan without requiring facilitation dialogue. Use after enough workshop sessions in the active cycle have landed to produce a meaningful plan, or to regenerate the plan after new sessions have been added. Trigger phrases: "synthesise the plan", "generate the plan", "regenerate plan.md", "derive the marketing plan", "produce the marketing plan", "run plan synthesis".

## Ad-hoc

### [check](routes/check/SKILL.md)

`check {subject-id} {idea}` evaluates an idea against the active plan — channel roles, pillars, capacity, and the explicitly-not-doing list — in a short conversation. Reads relevant plan and session artefacts on demand rather than pre-loading all of them; optionally writes a note artefact at user discretion, committing when one is produced. This is a conversational route: it conducts a brief dialogue to assess whether an idea fits the established plan without opening a full workshop session. Use when you want to sanity-check an idea against the plan without opening a full workshop. Trigger phrases: "check this idea", "does this fit the plan", "should I do this", "should I do X", "/marketing check", "check idea against the plan", "is this on-strategy", "run a marketing check".

## Evolution

### [category-retrospective](routes/category-retrospective/SKILL.md)

Aggregates session artefacts across one of the six categories (situation-objectives, strategy, channel-plans, content-system, campaigns, measurement), produces a category synthesis surfacing cross-framework tensions, weight-promotion candidates, and emerging questions, and updates question corpus weights under human approval. Adapted from the brand framework's category-retrospective with the same history-entry mandate. This is a conversational route: it works through aggregated evidence in dialogue with the human before proposing corpus mutations. Use after completing at least two sessions in the same category. Trigger phrases: "run category retrospective", "retrospective for channel-plans", "retrospective for measurement", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}".

### [review-questions](routes/review-questions/SKILL.md)

Deliberate corpus work outside the session rhythm: add, update, retire, or merge questions; adjust coverage maps; review question weights. Adapted from the brand framework's route with minimal change. This is a conversational route: it works through the corpus with the human question by question rather than applying mutations autonomously. Use when the corpus needs tending between sessions. Trigger phrases: "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work".
