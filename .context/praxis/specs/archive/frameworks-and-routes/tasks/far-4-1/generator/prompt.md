# Generator — far-4-1: Author the init route

You are a generator authoring the praxis `init` route. Your sole deliverable is one file: `frameworks/praxis/routes/init/SKILL.md` — a self-contained, project-agnostic route prompt that scaffolds a fresh `context/praxis/` tree exactly matching the documented seed set.

This is praxis infrastructure authoring with a high polish bar. The user explicitly directed "no corner-cutting" for this route.

## Working Directory

`/data/projects/wp-component-editor/`. Deliverable: `frameworks/praxis/routes/init/SKILL.md`.

## Context — Read in This Order

1. `generator/seed-set-manifest.md` (static context) — authoritative inventory of every directory and file init must produce, with the inline content for each scaffold file. Single source of truth for what init outputs.
2. `.claude/specs/frameworks-and-routes/spec.md` — Requirements section sets acceptance.
3. `.claude/specs/frameworks-and-routes/project-plan.md` — Phase 4 description, Gotchas, polish commitments.
4. `frameworks/praxis/routes/create-spec/SKILL.md` — representative migrated route. Use it as the structural reference for SKILL.md frontmatter, role statement, section headings, and boundaries.
5. `.claude/lessons/index.yaml` — supplied at runtime via dynamic lessons-path. Internalise `acceptance-criteria` (weight 4) before authoring.

You do NOT need to read the other 12 routes' SKILL.md files (one is enough). You do NOT need to read `.claude/templates/lessons-index.yaml` and similar — the canonical inline content is in the seed-set-manifest. Resist over-reading.

## Predecessor Output

`far-1-1` built `frameworks/praxis/` with this classification, which shapes init's design:

- **In `frameworks/praxis/templates/`**: pipeline templates (`base/`), generator templates, evaluator templates, documentation templates, handoff templates, review templates, composition-diagram.md.
- **NOT in `frameworks/praxis/templates/`**: the context-scaffold templates `lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml`, `lesson-detail.md`, `session.md`, `spec.md`, `project-plan.md`, `task.md`, `diagram.md`. These remain only in `.claude/templates/` and were classified as CONTEXT scaffolds.

Consequence: **init cannot direct Claude to copy scaffold files from `frameworks/praxis/templates/`** (most aren't there) **and cannot copy from `.claude/templates/`** (those won't exist in another project adopting praxis). The plan's resolution, which you must follow: **embed scaffold content inline within init's SKILL.md** as code blocks. The seed-set-manifest provides every payload verbatim — lift them in.

`far-3-1` authored `frameworks/praxis/routes.md` with an init placeholder under Bootstrap. Updated by far-4-2, not this task. Your scope is the SKILL.md only — do not touch routes.md.

## What to Author

A single file: `frameworks/praxis/routes/init/SKILL.md`. Required sections:

1. **YAML frontmatter** — match other migrated routes' shape (see `create-spec/SKILL.md`). Include `name` and `description`. The description carries trigger phrases for natural-language routing: "init", "bootstrap praxis", "scaffold context", "set up praxis in this project", "create context/praxis", and similar phrasings. Other Claude-Code-specific fields (`model`, `effort`) are inert in routes — preserve only if you have a reason; do not invent.

2. **Role statement** — one line orienting Claude to what this route does, immediately after frontmatter.

3. **Lifecycle preamble** — two or three sentences explaining init's *why*: bootstrap a new project's `context/praxis/`, OR regenerate the context tree during framework iteration.

4. **Pre-flight idempotence check** — instructions for Claude to:
   - Check whether `context/praxis/` exists AND is non-empty (an empty directory should NOT block init — common edge case if the user ran `mkdir -p context/praxis` before invoking).
   - If non-empty, refuse with a message that **lists the existing entries** and explains the two safe resolutions (delete the folder and re-run, or hand-edit specific missing files). A vague "context/praxis/ already exists" is not sufficient.
   - If absent or empty, proceed.

5. **Directory creation** — instructions to create every directory in the seed-set manifest's "Directories to Create (10)" section.

6. **File authoring** — for each file in "Files to Write (12)", instruct Claude to write the file at the given path with the given content. Embed each payload inline as a code block within the SKILL.md, lifted verbatim from the manifest. Each scaffolded file must include the inline `#` comments and `_comment` markers shown in the manifest (they orient future readers).

7. **Verification step** — concrete, enumerated:
   - Every directory from the create list exists.
   - Every file from the write list exists (distinguish empty-by-design placeholders from non-empty content files).
   - Every YAML file parses as valid YAML.
   - Every JSON file parses as valid JSON.
   - On any failure, report the gap (which file/directory) rather than silently proceeding.

8. **Reporting** — a one-line success summary naming what was scaffolded and the user's next step (typically: edit `context/praxis/config/commands.json` with their project's real values).

9. **Route boundaries** — explicit "What This Route Does NOT Do":
   - Does not modify anything under `.claude/`.
   - Does not modify anything under `frameworks/`.
   - Does not populate scaffold files with project-specific content.
   - Does not run validation commands (no `npm run`, `make`, Docker).

## Quality Bar

Three constraints are non-negotiable:

**Project-agnostic content.** init runs in any project, not just wp-component-editor. The scaffolded `commands.json` must contain placeholders only (the manifest shows the exact shape). The scaffolded YAML files must contain no `wp-component-editor`, no `wce-config`, no domain names, no credentials, no Docker commands. The scaffolded markdown templates must be project-agnostic skeletons. If you find yourself wanting to copy a value from `.claude/config/commands.json`, stop — strip back to the placeholder shape from the manifest.

**Polish.** Each refusal has a clear actionable message. The lifecycle preamble explains *why*, not just *how*. Scaffolded YAML carries the manifest's inline `#` comments. Scaffolded JSON carries `_comment` placeholder markers. The verification step names exact paths, not "verify the output".

**Self-containment.** When you finish, re-read the SKILL.md as if you were Claude opening it cold in a fresh session. Could a Claude in another project (no `wp-component-editor` context, no `.claude/templates/` to fall back on) execute it and produce a complete, correct `context/praxis/`? If any inline payload is incomplete or any external reference is required, revise.

## Lessons to Apply

`acceptance-criteria` (weight 4) — task acceptance must verify the stated goal. Init's stated goal is "produces the documented seed set exactly + refuses gracefully on populated target". Apply the lesson by:

1. Designing the verification step to enumerate every directory and every file from the seed set — not "init ran without errors".
2. Designing the refusal logic to check both *existence* AND *non-emptiness*.
3. In your handoff's "Acceptance Reasoning" section, mapping each seed-set directory and file to the verification check that confirms it. The evaluator independently re-reads the SKILL.md to verify your assertions match the file.

Apply through structure, not by paraphrasing the lesson into the SKILL.md.

## Output Format

Return your summary following the generator-result handoff format (see `frameworks/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — SKILL.md shape and design choices (refusal logic, embed-inline approach, polish discipline).
2. **Files changed** — `frameworks/praxis/routes/init/SKILL.md` (new file).
3. **Deviations** — from the embed-inline recommendation, seed-set inventory, or project-agnostic constraint. Name any ambiguity-resolution choices.
4. **Acceptance Reasoning** — per-item mapping of seed-set directories/files to verification checks. This is the substantive section the evaluator's two-pass audit checks.
5. **Lessons applied** — `acceptance-criteria`: how it influenced the verification step and refusal logic.

Then write a brief process reflection to `handoffs/process-reflection-generator.md` per `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed Edit/Read/Bash, retries, repeated searches), not on what you implemented.

## Task Boundaries

- You do not run tests or validation (evaluator handles).
- You do not write progress entries or update task status (documentation agent handles).
- You do not commit (orchestrator handles).
- You do not modify `frameworks/praxis/routes.md` (far-4-2's scope) or any file outside `frameworks/praxis/routes/init/`.
- You do not populate `context/praxis/` itself — you author the SKILL.md that describes how to populate it. Phase 5 executes the SKILL.md against an empty target for the first time.
