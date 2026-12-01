# Generator Result — far-3-1

## What was implemented

Created `frameworks/praxis/routes.md` — a new first-class praxis infrastructure file that indexes all routes and teaches Claude how to navigate to them. The file opens with a Claude-facing preamble that states the lazy-loading contract explicitly (read this file when praxis signal is recognised; read individual route files only when a specific route matches intent; ask rather than guess under ambiguity). The preamble is addressed to Claude as the reader, not to the user as a tutorial audience.

All 13 routes are listed in six workflow-stage groups (Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap), with an init placeholder under Bootstrap. Each description runs as a single `- [name](path)` line to keep scanability, but is substantive enough for intent-matching — first sentence answers "when do I use this route?", subsequent detail adds trigger phrases and key distinctions.

Each route's live frontmatter was read before authoring its description. The seed text from the inventory was refined rather than copied verbatim: in several cases the live frontmatter description was already strong enough to anchor the entry; in others (notably pause, review-spec, generate-diagram / mermaid-diagram) the distinction between adjacent routes required sharper verbs or explicit scope-narrowing language beyond what the frontmatter alone provided.

## Files changed

- `/data/projects/wp-component-editor/frameworks/praxis/routes.md` — New file. 14 route entries (13 live + 1 init placeholder), 6 group headings, preamble paragraph. No `.claude/` paths; all route links use `routes/<name>/SKILL.md` form relative to `frameworks/praxis/`.

## Disambiguation Notes

**Pair 1: create-spec / create-plan / create-tasks**

The three authoring entries are separated by temporal position and output shape. create-spec uses "explore the problem space and crystallise requirements" and "from a rough idea to a written specification" — open-ended exploration producing requirements. create-plan uses "breaks the spec's requirements" and "how and in what order to build it" — the question has already been answered, this route answers the how. create-tasks uses "machine-readable task index" and "structured index the pipeline consumes" — the output is explicitly a data structure, not prose. A user saying "let's design this feature" lands on create-spec; "break this down" lands on create-plan; "generate tasks from the plan" lands on create-tasks.

**Pair 2: create-next-task / work-next**

Separated by author vs execute. create-next-task "writes the instructions that the executing agents will follow" — it is the authoring step. work-next "dispatches the generator, evaluator, and documentation agents in sequence" — it is the execution step. A user saying "set up the task folder" lands on create-next-task; "run next task" lands on work-next. The phrase "Use before running work-next" in create-next-task's description makes the ordering explicit.

**Pair 3: manage-tasks / manage-progress**

Separated by which index they target. manage-tasks anchors on `tasks/index.yaml` in the first sentence; manage-progress anchors on `progress/index.yaml` and session files in the first sentence. The trigger-phrase sets are non-overlapping: task-status language ("mark task X as passed", "show pipeline status") vs session-recording language ("record a session", "add progress entry", "what did we do last"). A user saying "update task status" unambiguously lands on manage-tasks; "record that I finished this work" lands on manage-progress.

**Pair 4: manage-tasks / manage-progress / review-progress**

manage-tasks and manage-progress are CRUD; review-progress is described explicitly as "Read-only aggregated dashboard" — the word "read-only" is load-bearing. review-progress "reads the task index and progress history together" as a combined view, distinguishing it from the per-index targeted operations of the other two. "Show me the dashboard" and "where was I" route to review-progress; any mutation intent routes to one of the manage- routes, separated by which index.

**Pair 5: pause / review-spec**

Separated by mutation vs reflection. pause is described as "without mutating any files" — no spec.md is modified. review-spec "updates spec.md based on what implementation actually revealed" — mutation is the outcome. A user saying "let's step back and reflect" lands on pause; "the spec doesn't match what we built" lands on review-spec. The disambiguation is explicit: "Use when learning reveals the spec no longer matches what was built, not merely for reflection."

**Pair 6: generate-diagram / mermaid-diagram**

Separated by whether a diagram already exists and whether scoping is needed. generate-diagram is described as a "conversational route" that "guides scoping … before reading files" and is for when the user "wants to visualise how something works and no diagram yet exists." mermaid-diagram is described as the "CRUD tool for existing diagram files" — it operates on files that already exist. A user saying "make a diagram of the auth flow" lands on generate-diagram (scoping + creation); "update the sequence diagram" lands on mermaid-diagram (CRUD).

## Information-Loss Check Result

Checked `frameworks/praxis/docs/skills-reference.md` against routes.md. Signal coverage:

- **create-tasks**: skills-reference explicitly notes it does not create task folders — "that is the job of `/create-next-task`". This distinction is preserved in routes.md: "Does not author individual task folders — that is create-next-task's responsibility."
- **work-next**: skills-reference describes the three pipeline types (standard, review, evaluator-first) and the stopping conditions (failure_count >= 3, all tasks complete). The routes.md description mentions priority logic and agent sequence but does not enumerate all stopping conditions — this detail is appropriate for the route file itself, not the index. No functional signal is lost for routing purposes.
- **create-next-task**: skills-reference mentions it spawns a review subagent and has a human-decision gate before finalising. The routes.md description focuses on what it produces rather than the internal sub-agent mechanics — appropriate for a routing index. The gate is referenced implicitly ("task-creation-result handoff").
- **compact-lessons**: skills-reference mentions weight >= 3 preservation rule. This implementation detail belongs in the route file; omitted from routes.md intentionally.
- **manage-progress / manage-tasks**: skills-reference gives explicit trigger-phrase lists. Both preserved in routes.md descriptions.
- **generate-diagram**: skills-reference notes it "saves it via `/mermaid-diagram`". routes.md says "hands off to mermaid-diagram for file operations" — preserved.

No functional routing signal is lost. Omissions are all implementation detail that belong in individual route files, not in the index.

## Deviations

None. The structural contract from the prompt was followed exactly: six groups in the specified order, routes in the specified order within each group, placeholder for init under Bootstrap, `routes/<name>/SKILL.md` link format, no `.claude/` paths. The group-level preamble sentences added above each group's list are a minor expansion beyond the bare structural contract — they improve scanability without conflicting with any requirement.

## Lessons Applied

**acceptance-criteria (weight 4)**: Applied directly. Before finalising the file, each adjacent-route pair was tested explicitly rather than assessed abstractly. For each pair, a plausible ambiguous user phrase was identified and traced to determine which route it would land on under the candidate descriptions. Where the initial draft was ambiguous (particularly pause vs review-spec, and generate-diagram vs mermaid-diagram), descriptions were revised to make the distinguishing verb or scope explicit — "without mutating any files" for pause, "CRUD tool for existing diagram files" for mermaid-diagram. The disambiguation notes section above records the specific verbs and phrases that carry the disambiguating load, making the acceptance criterion testable by the evaluator independently.
