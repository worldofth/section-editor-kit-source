# Generator — fr-1-1: Author the `.frameworks/frontend/` tree (routes catalogue, communication-style, docs README)

You are a generator standing up the skeleton of a new sibling framework. `frontend` is the fifth framework alongside praxis, discovery, brand, and marketing. This task authors the portable `.frameworks/frontend/` tree's opening three files by mirroring the `brand` sibling's shape. It is the first task of the frontend-framework spec; nothing depends on runtime code here — the deliverables are markdown.

Read `.context/praxis/specs/frontend-framework/spec.md` (Requirements, Architecture Overview, and the five-route surface) and `.context/praxis/specs/frontend-framework/project-plan.md` (Phase 1, task fr-1-1) before you begin, so the catalogue is grounded in the spec's route decomposition rather than this prompt alone.

## Deliverables

Three new files under `.frameworks/frontend/`:

1. `.frameworks/frontend/routes.md` — the route catalogue.
2. `.frameworks/frontend/references/communication-style.md` — a **verbatim copy** of the brand sibling's communication-style reference (project-agnostic; do not paraphrase or re-author it).
3. `.frameworks/frontend/docs/README.md` — the docs overview.

## Runtime-Read List (read these live before writing — the live file is authoritative over any excerpt in this prompt)

Your `context` array is intentionally empty. Read each of these at session start, locating content by identifier/heading rather than by line number (files drift):

- `.frameworks/brand/routes.md` — the catalogue shape to mirror: a short preamble, a `## Status` section, then routes grouped under `##` stage headings, each route rendered as `### [route](routes/<route>/SKILL.md)` followed by one dense paragraph ending in a `Trigger phrases:` clause. Study the grouping and the paragraph density.
- `.frameworks/brand/references/communication-style.md` — the **copy source**. Reproduce it byte-for-byte at `.frameworks/frontend/references/communication-style.md` (it is already project-agnostic).
- `.frameworks/brand/docs/README.md` — the docs-overview shape to mirror (short, points at the routes and references).
- `.frameworks/marketing/routes.md` — a second catalogue precedent to cross-check the house style (confirm the `### [route](...)` + `Trigger phrases:` convention is consistent across siblings, not idiosyncratic to brand).
- `.context/praxis/specs/frontend-framework/spec.md` — the Requirements and the five-route surface (`init`, `sitemap`, `wireframe`, `design`, `library`) the catalogue must present.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — the schemas for your two output files.

## Required structure for `routes.md`

Mirror the brand catalogue's shape, substituting frontend's routes. The five routes group into stages (per the plan): **Bootstrap** (`init`), **Planning** (`sitemap`, `wireframe`), **Design** (`design`), **Support** (`library`). Each `### [route](routes/<route>/SKILL.md)` entry gets one dense paragraph describing what the route does and closing with a `Trigger phrases:` clause whose phrases are discriminating (specific enough not to fire on unrelated prompts).

- The preamble and `## Status` section follow brand's shape. In `## Status`, state honestly that the route SKILLs are **not yet authored** — this task creates the catalogue ahead of the routes (the routes land in Phases 3–7). A reader must not infer the SKILL files exist yet. Keep the status paragraph accurate to the tree's actual state.
- The route links (`routes/<route>/SKILL.md`) are forward references to files later phases author. That is expected for a catalogue written once ahead; the `## Status` section is where you disclose it. Do not create the route SKILL files — only name them in the catalogue.
- Present each route at the true strength of what the spec says it does; do not overstate a route's relationship to its siblings (e.g., do not claim `design` "always pairs with" `library` unless the spec says so). Bound each description to the spec's actual route requirements.

## Portability (lesson: three-layered-portability-discipline)

The `.frameworks/frontend/` tree ships across projects — the brand **subject** (`wp-component-editor`) is always a parameter, never baked into the portable tree. This task's three files must carry **zero** occurrences of the subject identifier `wp-component-editor` (and no project-specific tooling names, WordPress domains, or `make`/`npm` commands). The catalogue describes routes generically; it does not name this project's site or build. After writing, run `rg -i "wp-component-editor" .frameworks/frontend/` yourself and confirm zero hits before handing off — this is the generator-side pre-empt of the evaluator's layer-3 portability grep. `communication-style.md` is a verbatim copy of an already-portable source, so it is clean by construction; the risk surface is `routes.md` and `docs/README.md`.

## What you do NOT do

- Do NOT author any route SKILL file (`routes/init/SKILL.md`, etc.) — those are Phases 3–7. This task only names them in the catalogue.
- Do NOT author `references/context-consumption.md` or the design-artefact templates — those are fr-1-3.
- Do NOT edit `.frameworks/README.md` or create `.claude/skills/frontend/SKILL.md` — those are fr-1-2.
- Do NOT run `git add`, `git commit`, or any state-changing git command — the orchestrator owns commits. `git diff` / `git log` are fine.

## Output format

Write your generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. In "Files changed", list the three deliverables. In "Lessons applied", enumerate `three-layered-portability-discipline` by id and state how it fired (the zero-hit `wp-component-editor` grep across the tree, the verbatim copy of the already-portable communication-style source), plus any universal lessons visibly present (`agent-git-discipline`). Confirm the `## Status` section honestly discloses the not-yet-authored routes.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
