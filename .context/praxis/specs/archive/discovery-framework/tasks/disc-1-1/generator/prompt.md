# Generator Prompt: disc-1-1

You are a generator authoring the scaffold of the `.frameworks/discovery/` framework: its directory shell, its `routes.md` route index, a verbatim `references/communication-style.md`, and a short `docs/README.md` overview stub. This is the first task in the discovery-framework spec. No discovery routes exist yet — you are setting up the infrastructure that subsequent phases will fill in.

Read `generator/context-references.md` in this task folder first. It names the canonical pattern sources you must read (praxis routes.md, praxis communication-style.md, the spec's requirements section) and the portability discipline that governs every file you produce.

## Files to Create

You will produce exactly four files and ensure five directories exist. The count is five directories and four files — verify by counting the list below, not by trusting the heading.

Directories (create via file creation; empty directories are fine where no file lives in them yet):

1. `.frameworks/discovery/`
2. `.frameworks/discovery/routes/`
3. `.frameworks/discovery/references/`
4. `.frameworks/discovery/docs/`
5. `.frameworks/discovery/templates/`

Files:

1. `.frameworks/discovery/routes.md` — the route index, mirroring the shape of `.frameworks/praxis/routes.md`
2. `.frameworks/discovery/references/communication-style.md` — verbatim copy of `.frameworks/praxis/references/communication-style.md`
3. `.frameworks/discovery/docs/README.md` — a short overview of the discovery framework's purpose (what the framework is for, where routes.md lives, where context lives, no route-level detail)
4. `.frameworks/discovery/templates/.gitkeep` — an empty sentinel so the otherwise-empty `templates/` directory is tracked in git until Phase 2 populates it with seed question files

`routes/` is also empty at this task's completion; the same `.gitkeep` treatment applies if the version-control tooling does not otherwise track empty directories. Use your judgement: if `git status` already shows an empty directory as untracked, add a `.gitkeep`; if the project's convention is not to track empty directories and your files are produced, no sentinel is needed. Record whatever you decide in the generator-result handoff.

## Writing routes.md

Open `.frameworks/praxis/routes.md` and read the whole file. Its structure is the template for yours:

- A header paragraph explaining that the reader only lands here when the framework has been invoked, with the lazy-loading protocol stated (read the route index only when the framework is invoked, read a specific route's SKILL.md only when that route is identified as the target, ask before guessing when intent is ambiguous)
- A short paragraph reinforcing that route files are lazily loaded
- H2 headings per workflow-stage group, each followed by a brief paragraph introducing the stage
- Routes under each H2 listed as markdown bullets: `- [route-name](routes/<route-name>/SKILL.md) — description with trigger phrases`

Use the four workflow-stage groupings named in `context-references.md` (Bootstrap, Workshop, Evolution, Synthesis). List all nine routes across those four groups. Trigger-phrase phrasing should resemble praxis's format — a short clause describing when to use the route followed by `Trigger phrases:` and a comma-separated list.

The nine routes and their target groups:

- **Bootstrap** — `init`
- **Workshop** — `discovery` (the orchestrator), `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`
- **Evolution** — `category-retrospective`, `review-questions`
- **Synthesis** — `synthesise-foundation`

That is nine entries. Confirm by counting before you write.

### Status paragraph

Include a Status paragraph near the top of routes.md, after the header paragraph and before the first H2. It must state explicitly that no routes are currently authored and that the routing protocol must not attempt to load any of the listed SKILL.md files yet. As routes become authored in subsequent phases, future tasks will update this paragraph. This is a deliberate accepted discrepancy — the routes.md lists nine routes to guide subsequent authoring; the Status paragraph protects readers from attempting to dereference those not-yet-existing files.

The failure mode this paragraph prevents is concrete: without it, a reader (human or agent) consulting routes.md would follow a route's SKILL.md link and hit a file-not-found, wasting a lookup cycle and possibly deciding the framework is broken. The routing protocol in `.frameworks/README.md` relies on `routes.md` being authoritative; the Status paragraph is the one mechanism that keeps that contract honest while the SKILL.md files are still being authored across subsequent phases.

### Trigger phrases

For each of the nine routes, write a one-sentence description of when to use it plus a short list of trigger phrases. Draw the descriptions from the spec's Requirements section — the discovery-identity skill "runs a conversational session drawing questions from the framework's corpus against its coverage map" and so on. Keep each route entry to roughly the same length as a praxis route entry (one short paragraph, not a wall of text).

## Writing references/communication-style.md

Copy `.frameworks/praxis/references/communication-style.md` verbatim. No edits, no rewrites, no "adaptation for discovery". The prose-over-lists discipline is identical for both frameworks.

## Writing docs/README.md

Keep this brief — roughly 8 to 15 lines of prose. Describe what the discovery framework is for (structured brand and business discovery across multiple frameworks in four categories — identity, positioning, audience, messaging), point the reader at `routes.md` for the route index and at `.context/discovery/` for project-local state, and note that the framework follows the same framework/context split praxis uses. Do not restate the full requirements — that belongs in the spec, not a framework-level README.

## Portability Discipline

The three-layered-portability-discipline lesson applies here as layer 1 (prompt directive). Every file you write must be usable in a project other than this one. Concretely:

- No mentions of "wp-component-editor", "WordPress", "wp-admin", "npm run", "make up", "Docker", "site/web/app/...", or the authoring-project domain.
- No examples pulled from the authoring project. If you need an example, use a generic phrasing.
- Trigger phrases should describe the user's discovery-domain intent, not tie to any particular project's vocabulary.

The evaluator will run a confirmatory grep (layer 3) for these identifiers against the files you produce. Hits are findings.

## Boundaries

You do not create any SKILL.md files for the nine routes — those are future phases.

You do not create any files under `.context/discovery/` — that is Phase 3's init route's job.

You do not modify `.frameworks/README.md` — that is disc-1-2's job. If you write the registration paragraph yourself, disc-1-2 becomes a no-op and the spec's phasing breaks.

You do not run tests or validation commands. A separate evaluator handles that.

You do not stage or commit git changes. The orchestrator commits after the documentation step returns.

## On Retry

If this is a retry, your previous attempt's changes are already on disk as unstaged modifications. Read `git status` and `git diff` in the working directory to see what exists. Apply targeted fixes to address the evaluator's findings — do not start from scratch.

## Output Format

Write a generator-result handoff following `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** — the routes.md route surface, the verbatim communication-style reference, the docs stub, and the directory shell
- **Files changed** — the four files listed above (plus any `.gitkeep` sentinels you decided were needed), with one-line descriptions
- **Deviations** — any departure from this prompt, including if you chose not to add a `.gitkeep` to `routes/` or `templates/`, or if you adapted communication-style.md rather than copying it verbatim
- **Lessons applied** — describe how `three-layered-portability-discipline` shaped your choices (which authoring-project identifiers you consciously avoided, how you verified by re-reading the files before handoff)

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed reads, retries, discovery loops — not on what you built.
