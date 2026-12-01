# Generator: Update routes.md to mark four category skills as authored

You are updating `.frameworks/discovery/routes.md` to reflect that all four Workshop-category skills are now authored. Phase 4 authored discovery-identity; disc-5-1/2/3 authored discovery-positioning, discovery-audience, discovery-messaging respectively. The current routes.md Status paragraph names only `init` as authored; this task brings it up to date.

This is a small-edit task: a focused update to the Status paragraph plus a runtime-read confirmation that each Workshop-category route entry's trigger phrases match the actual SKILL.md frontmatter.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`.

## Pattern source

Use `.context/praxis/templates/generator/skill-implementation.md` as background — this is praxis-style markdown editing on framework infrastructure.

## Files to read at runtime

1. `.frameworks/discovery/routes.md` — the file being edited. Read it in full.
2. `.frameworks/discovery/routes/discovery-identity/SKILL.md` — read frontmatter only (lines 1-8) for the trigger phrase alignment check.
3. `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — read frontmatter only.
4. `.frameworks/discovery/routes/discovery-audience/SKILL.md` — read frontmatter only.
5. `.frameworks/discovery/routes/discovery-messaging/SKILL.md` — read frontmatter only.

## Edit 1: Update the Status paragraph

The current Status paragraph at `.frameworks/discovery/routes.md` (lines 8-9) reads:

> The `init` route under Bootstrap is authored and usable — running it scaffolds a fresh `.context/discovery/` tree with the seeded question corpus for all 13 frameworks. The other eight routes listed in this file remain target-only; their `SKILL.md` files do not yet exist on disk. The routing protocol must not attempt to load an unauthored route file — doing so will produce a file-not-found error and is not a framework fault. As subsequent phases author each remaining route, this Status paragraph will be updated to reflect availability.

Update it to reflect the new state. Five routes are now authored (init plus the four category skills); four routes remain target-only (discovery orchestrator, category-retrospective, review-questions, synthesise-foundation). Suggested replacement (the generator may refine the prose while preserving the substantive claims):

> The `init` route under Bootstrap is authored and usable — running it scaffolds a fresh `.context/discovery/` tree with the seeded question corpus for all 13 frameworks. The four category-session skills under Workshop (discovery-identity, discovery-positioning, discovery-audience, discovery-messaging) are also authored; each runs a phased conversational session against its category's frameworks and produces a session artefact. The remaining four routes — the discovery orchestrator, category-retrospective, review-questions, and synthesise-foundation — are target-only; their `SKILL.md` files do not yet exist on disk. The routing protocol must not attempt to load an unauthored route file — doing so will produce a file-not-found error and is not a framework fault. As subsequent phases author each remaining route, this Status paragraph will be updated to reflect availability.

## Edit 2: Confirm Workshop-section route entries match SKILL.md frontmatter

The Workshop section (currently at lines 17-29) lists the four category-session routes plus the orchestrator. Read each `discovery-{category}` SKILL.md frontmatter and confirm the routes.md entry's trigger phrases match the SKILL.md description's trigger phrases. The current routes.md entries pre-date the SKILL.md authoring, so the trigger phrases listed in routes.md may be a subset of, equal to, or different from what the SKILL.md frontmatters actually carry.

For each of the four category routes, do this check:

1. Read the SKILL.md's `description` field. It contains a sentence like "Triggers on \"X\", \"Y\", \"Z\"...".
2. Compare against the routes.md entry's `Trigger phrases:` line.
3. If the routes.md entry's trigger phrases are missing any phrase the SKILL.md surfaces, update the routes.md entry to include them.
4. If the routes.md entry lists phrases the SKILL.md does NOT surface, prefer the SKILL.md as the source of truth — remove the unsupported phrase from routes.md.
5. The routes.md entry should be a faithful summary of the SKILL.md's description's trigger-phrase set.

The orchestrator entry (line 21) does NOT need updating in this task — disc-8-1 will author the orchestrator SKILL.md and disc-8-2 will update routes.md to mark it authored. For Phase 5, the orchestrator entry remains as-is.

## Constraints

- Touch only `.frameworks/discovery/routes.md`. Do not modify any SKILL.md.
- Preserve the routes.md grouping structure (Status paragraph, Bootstrap, Workshop, Evolution, Synthesis sections).
- Preserve all link targets. Each route entry's `[name](routes/<name>/SKILL.md)` link target stays unchanged.
- Do not remove the orchestrator entry from the Workshop section. Do not remove or reorder the Evolution or Synthesis section entries.
- Preserve the `lazy-loading` paragraph at the top of the file.

## Acceptance Reasoning enumeration (required if `acceptance-criteria` were prescribed; this task does NOT have it prescribed but the principle applies)

In your handoff, name:

- The exact change made to the Status paragraph (before/after, or a description of the substantive substitutions)
- For each of the four category routes: the SKILL.md trigger phrases read at runtime, the routes.md trigger phrases before the edit, and the routes.md trigger phrases after the edit, with notes on additions/removals/preservation
- A confirmation that no other section of routes.md was touched (you may diff `.frameworks/discovery/routes.md` against its prior state via `git diff` to verify scope containment)

## Process reflection

Write to `handoffs/process-reflection-generator.md`. Tool-call friction.

## What you do NOT do

- Do not modify any SKILL.md.
- Do not modify any other file under `.frameworks/discovery/`.
- Do not touch the orchestrator entry beyond its existing form.
- Do not run tests, type-check, lint, or build.
- Do not stage or commit.

## Output format

Write the routes.md edit, then `handoffs/generator-result-N.md` per `.context/praxis/templates/handoff/generator-result.md`, then `handoffs/process-reflection-generator.md`.
