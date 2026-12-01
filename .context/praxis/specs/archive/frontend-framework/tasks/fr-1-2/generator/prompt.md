# Generator — fr-1-2: Registration + host dispatch skill

You are a generator wiring the new `frontend` framework into the two host surfaces that make it dispatchable: the framework registry and the slash-command dispatch skill. This registers `frontend` as the fifth sibling (praxis, discovery, brand, marketing, frontend) so `/frontend <route>` resolves.

Read `.context/praxis/specs/frontend-framework/spec.md` (Requirements — the dispatch behaviour: catalogue on empty-arg, fail-fast on unknown route, no fuzzy-match) and `.context/praxis/specs/frontend-framework/project-plan.md` (Phase 1, task fr-1-2) before you begin.

## Deliverables

1. **Append a `### frontend` entry to `.frameworks/README.md`** — mirror the existing `### brand` registry entry (a heading, a `Routes index:` line linking to `.frameworks/frontend/routes.md`, and one description paragraph). Append it after the `### marketing` entry, preserving the `## Framework and Context Convention` block that follows the registry entries. Do NOT rewrite existing entries.
2. **Create `.claude/skills/frontend/SKILL.md`** — mirror the brand three-section dispatcher, swapping name/paths to `frontend`.

## Runtime-Read List (read these live before writing — the live file is authoritative over any excerpt in this prompt)

Your `context` array is intentionally empty. Read each of these at session start, locating content by heading/identifier rather than by line number:

- `.claude/skills/brand/SKILL.md` — the three-section dispatcher to mirror: the frontmatter (`name`, `description`), the `## Dispatch` section (resolve `.frameworks/frontend/routes/<arg1>/SKILL.md`, relay remaining args verbatim, the "Do not preload / summarise / insert clarifying questions" directives), the `## Empty Arg` section (present the catalogue, ask which route), and the `## Unknown Route` section (fail-fast, present the catalogue, no autocomplete to the closest match).
- `.frameworks/README.md` — the registry convention and the `### brand` / `### marketing` entries to mirror, plus the `## Framework and Context Convention` block you must preserve. Read it to locate the exact insertion point (after `### marketing`, before the convention block).
- `.frameworks/marketing/routes.md` — a second dispatcher/catalogue precedent to confirm the house style is consistent, not brand-idiosyncratic.
- `.context/praxis/specs/frontend-framework/spec.md` — the Requirements clause on dispatch behaviour the SKILL must implement.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — the schemas for your two output files.

## Deterministic dispatch vs dynamic execution (lesson: deterministic-dispatch-vs-dynamic-execution)

The dispatch skill at `.claude/skills/frontend/SKILL.md` is the **deterministic** layer: it resolves the route name from the slash argument, relays remaining arguments verbatim, and hands off to the route file — it does no inference and no context loading of its own. The **dynamic** execution is the route SKILL's own contemplative/autonomous logic, which this dispatch skill must not absorb. Keep the two cleanly separated:

- The dispatcher resolves `.frameworks/frontend/routes/<arg1>/SKILL.md` and executes it in full; it does NOT summarise the route file, preload additional context, or insert clarifying questions between dispatch and route execution (mirror brand's three "Do not…" directives verbatim in intent).
- On empty-arg, present the route catalogue and ask which route — do not guess from recent context. On an unknown route, fail fast with the catalogue and no fuzzy-match fallback. Both are deterministic behaviours (name resolution, arg parsing), not inference.

Do not describe the dispatcher as doing any part of the route's substantive work; that boundary is the lesson.

## Predecessor-artefact existence check (before writing the registry link)

Your `### frontend` registry entry's `Routes index:` line links to `.frameworks/frontend/routes.md`, which fr-1-1 authors. Before writing that link, run `ls .frameworks/frontend/routes.md` in the working directory. If it exists, proceed. If it is missing (fr-1-1 has not run or landed the file elsewhere), stop and flag the discrepancy in your handoff rather than writing a dangling link — read fr-1-1's task-creation-result or generator-result handoff for the authoritative path and reconcile. Do not invent an alternate path.

## Surgical-edit discipline (for the `.frameworks/README.md` append)

The registry edit is a targeted append, not a rewrite. **TOUCH**: insert one new `### frontend` entry after the `### marketing` entry. **DO NOT TOUCH**: the existing `### praxis` / `### discovery` / `### brand` / `### marketing` entries and the `## Framework and Context Convention` block — leave them byte-identical. Embed the anchor text you will match verbatim (read the live file to get it), and after the edit re-grep to confirm the new entry landed and the convention block survived untouched.

## What you do NOT do

- Do NOT author `.frameworks/frontend/routes.md`, `references/communication-style.md`, or `docs/README.md` — those are fr-1-1.
- Do NOT author any route SKILL under `.frameworks/frontend/routes/` — those are Phases 3–7. The dispatcher only resolves their path at runtime.
- Do NOT run `git add`, `git commit`, or any state-changing git command — the orchestrator owns commits. `git diff` / `git log` are fine.

## Output format

Write your generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. In "Files changed", list the registry edit and the new dispatch skill. In "Lessons applied", enumerate `deterministic-dispatch-vs-dynamic-execution` by id with concrete evidence (the dispatcher resolves-and-hands-off without inference/preload; the three "Do not…" directives; the empty-arg and unknown-route deterministic behaviours), plus any universal lessons visibly present (`agent-git-discipline`). Record the result of the predecessor-artefact existence check.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
