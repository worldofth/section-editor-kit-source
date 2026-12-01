# Generator: disc-7-2 — Update routes.md for evolution-loop and synthesis routes

You are a generator authoring a targeted Edit to `.frameworks/discovery/routes.md` to bring the file's Status paragraph into alignment with the actual on-disk state of the discovery framework. After Phase 6 and disc-7-1 complete, three additional SKILL.md files exist that were not authored when the routes.md Status paragraph was last written: `category-retrospective`, `review-questions`, and `synthesise-foundation`. The Status paragraph still claims they are "target-only", which is wrong as of the moment this task runs.

The deliverable is a single edit to `.frameworks/discovery/routes.md` rewriting the Status paragraph to reflect reality. Each route entry's trigger phrases must continue to match the corresponding SKILL.md frontmatter `description` field.

The working directory for this task is `/data/projects/wp-component-editor/`.

## Predecessor-Artefact Existence Check

Before editing routes.md, run `ls` against every SKILL.md the routes.md links to. Every link target must exist on disk before the Status paragraph claims it does:

```
ls .frameworks/discovery/routes/init/SKILL.md
ls .frameworks/discovery/routes/discovery-identity/SKILL.md
ls .frameworks/discovery/routes/discovery-positioning/SKILL.md
ls .frameworks/discovery/routes/discovery-audience/SKILL.md
ls .frameworks/discovery/routes/discovery-messaging/SKILL.md
ls .frameworks/discovery/routes/category-retrospective/SKILL.md
ls .frameworks/discovery/routes/review-questions/SKILL.md
ls .frameworks/discovery/routes/synthesise-foundation/SKILL.md
ls .frameworks/discovery/routes/discovery/SKILL.md  # this one is expected to be ABSENT — it is the orchestrator, authored in Phase 8
```

The first eight `ls` calls must succeed. The ninth (`discovery/SKILL.md`) is expected to fail because the orchestrator is authored in Phase 8 (disc-8-1), not yet on disk. Do not invent that SKILL.md and do not flag its absence as an issue — the absence is the precise reason the Status paragraph must continue to call out the orchestrator as the only remaining target-only route.

If any of the first eight `ls` calls fails, stop and flag the discrepancy in your handoff. Do not write a routes.md update that links to a missing file.

## Predecessor Output — What Changed Since Routes.md Was Last Updated

The current Status paragraph in `.frameworks/discovery/routes.md` reads:

> The `init` route under Bootstrap is authored and usable — running it scaffolds a fresh `.context/discovery/` tree with the seeded question corpus for all 13 frameworks. The four category-session skills under Workshop (discovery-identity, discovery-positioning, discovery-audience, discovery-messaging) are also authored; each runs a phased conversational session against its category's frameworks and produces a session artefact. The remaining four routes — the discovery orchestrator, category-retrospective, review-questions, and synthesise-foundation — are target-only; their `SKILL.md` files do not yet exist on disk.

This was accurate at the end of Phase 5 (disc-5-4 was the last update). Since then:

- Phase 6 authored `category-retrospective` (disc-6-1) and `review-questions` (disc-6-2) — both SKILL.md files exist on disk under `.frameworks/discovery/routes/category-retrospective/SKILL.md` and `.frameworks/discovery/routes/review-questions/SKILL.md`.
- Phase 7 task disc-7-1 authored `synthesise-foundation` — its SKILL.md file exists on disk under `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`.

The remaining target-only route is the `discovery` orchestrator, which is authored in Phase 8 (disc-8-1). The Status paragraph must reflect that the orchestrator is the only target-only route remaining.

## What to Edit

Edit `.frameworks/discovery/routes.md` in two ways:

### Edit 1 — Rewrite the Status Paragraph

Replace the existing Status paragraph (the prose paragraph immediately after the `## Status` heading) with a paragraph reflecting the current on-disk state. The new paragraph must:

- State that init is authored and usable (carry forward from the existing paragraph).
- State that the four category-session skills under Workshop (discovery-identity, discovery-positioning, discovery-audience, discovery-messaging) are authored (carry forward).
- State that the two Evolution routes (category-retrospective, review-questions) are authored.
- State that the Synthesis route (synthesise-foundation) is authored.
- State that the discovery orchestrator under Workshop is the only remaining target-only route — its SKILL.md will be authored in the framework's next phase.
- Carry forward the existing paragraph's closing sentence about the routing protocol not attempting to load an unauthored route, since this still applies for the orchestrator.
- Follow the prose-over-lists convention — write the paragraph as flowing prose, not as a bulleted list.

Read the existing paragraph for tone and length; the new paragraph should feel like a natural continuation rather than a rewrite. The result is one paragraph of prose, similar in length to the existing one.

### Edit 2 — Trigger-Phrase Parity Check (verify; edit only if drift)

For each of the seven authored routes, the routes.md entry's trigger-phrase clause must match the corresponding SKILL.md frontmatter `description` field's trigger phrases. The seven routes to verify:

- `init` — trigger phrases in `.frameworks/discovery/routes.md`'s Bootstrap section vs `.frameworks/discovery/routes/init/SKILL.md` frontmatter
- `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging` — trigger phrases in routes.md's Workshop section vs each SKILL.md frontmatter
- `category-retrospective`, `review-questions` — trigger phrases in routes.md's Evolution section vs each SKILL.md frontmatter
- `synthesise-foundation` — trigger phrases in routes.md's Synthesis section vs `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` frontmatter (which disc-7-1 authored)

For each route, read both files. The trigger-phrase strings (the comma-separated quoted phrases after "Trigger phrases:" or "Triggers on") must match exactly between the two locations. If any mismatch exists, the routes.md entry's trigger-phrase clause is the one that needs updating to match the SKILL.md (the SKILL.md is the authoritative source — it is what the routing protocol reads at runtime). Edit the routes.md entry's trigger-phrase clause to match the SKILL.md.

If all seven entries' trigger phrases already match their SKILL.md descriptions, no second edit is needed — note in your handoff that the parity check passed without changes.

The `discovery` orchestrator entry under Workshop should NOT be edited — its SKILL.md does not yet exist (Phase 8 authors it), so there is nothing to verify against.

## What NOT to Edit

- Do NOT change route names, route headings, or the workflow-stage groupings (Bootstrap, Workshop, Evolution, Synthesis).
- Do NOT add or remove routes from the file.
- Do NOT modify the description prose for any route entry beyond a trigger-phrase clause update if parity verification surfaces drift.
- Do NOT modify `.frameworks/discovery/routes/discovery/SKILL.md` (it does not exist yet).
- Do NOT modify any other file in `.frameworks/`. The deliverable is one Edit (or two Edits if trigger-phrase drift is found) against `.frameworks/discovery/routes.md` only.

## Three-Layered Portability Discipline

The deliverable ships under `.frameworks/discovery/` and must be project-portable. This is a `.context/praxis/lessons/three-layered-portability-discipline.md` lesson application even though the task does not prescribe it explicitly — routes.md is project-portable infrastructure. No `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make ps`, `docker`, or `site/web/app` references must appear in the new Status paragraph. Use generic prose only.

The evaluator will run a confirmatory grep against the file as a backstop.

## Pattern Reference

The praxis routes.md (`.frameworks/praxis/routes.md`) does not have a Status paragraph — the convention here is discovery-specific (introduced in disc-1-1 because discovery's routes.md was authored before its routes existed). The existing discovery routes.md Status paragraph is the canonical pattern. The new paragraph should match the existing paragraph's prose style and length — single paragraph, prose-over-lists, narrative tone.

## Process Reflection

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — failed Edit/Read/Bash calls, retries, search loops — not on what you implemented.

## Output Format

Write your generator handoff at `handoffs/generator-result-1.md` (orchestrator increments the iteration number on retry) following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — describe the Status paragraph rewrite and any trigger-phrase parity edits applied.
2. **Files changed** — `.frameworks/discovery/routes.md`.
3. **Deviations** — whether you departed from the planned single-edit-or-two-edit shape, and why. Trigger-phrase drift requiring more than a small clause edit would be a deviation.
4. **Lessons applied** — none prescribed for this task. The portability discipline is applied as standard practice for `.frameworks/` content; mention it briefly if you adopted any specific portability check.

## Boundaries

You do not run tests or validation checks. The evaluator handles that.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not author or modify any SKILL.md file. The seven existing SKILL.mds are the source of truth for trigger-phrase parity verification; you read them but never edit them.

You do not spawn sub-agents. You are a leaf-level specialist.
