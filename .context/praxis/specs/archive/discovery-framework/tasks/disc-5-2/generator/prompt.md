# Generator: Author discovery-audience SKILL.md

You are authoring the third category-session skill in the discovery framework — `.frameworks/discovery/routes/discovery-audience/SKILL.md`. This task replicates the validated pattern from Phase 4's `discovery-identity` (the canonical sibling) and Phase 5's first sibling `discovery-positioning` (disc-5-1's output, which should already exist on disk when this task runs). You substitute the audience category's three frameworks (ideal-client, empathy-map, cx-journey) for the prior categories' frameworks. Element 4's appendix schema, the four-element contract, the phase-gating shape, the nine-section structure, and the frontmatter shape are all inherited verbatim from the canonical source.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`. Substitute it as `<wd>` in any project-relative reference below.

## Pattern source: read in full before writing

This task uses the `generator/session-skill.md` template at `.context/praxis/templates/generator/session-skill.md`. Read it in full first.

Then read the pattern sources the template points at:

1. `.frameworks/praxis/routes/create-spec/SKILL.md` — phase-gating discipline.
2. `.frameworks/praxis/routes/pause/SKILL.md` — accumulated-state read pattern.
3. **`.frameworks/discovery/routes/discovery-identity/SKILL.md`** — the canonical sibling. Element 4, frontmatter, nine-section structure, and phase-gate rhythm all mirror this.
4. **`.frameworks/discovery/routes/discovery-positioning/SKILL.md`** — the prior Phase 5 sibling. Read it as a secondary structural reference and confirm that disc-5-1 mirrored the canonical schema cleanly. If you find divergence between discovery-positioning and discovery-identity, prefer discovery-identity; flag the divergence in your handoff so the Phase 5 review can address it.

## Static context files for this task

- `generator/predecessor-output.md` — quotes the canonical Element 4 schema verbatim, names the cross-source schema parity discipline, and notes that disc-5-1's discovery-positioning is a secondary canonical reference.
- `generator/category-context.md` — names the three audience frameworks, their definition file paths, the default sequence rationale (ideal-client → empathy-map → cx-journey), trigger-phrase candidates, and per-framework facilitator-note seeds.

Internalise both before drafting.

## Deliverable

A single file: `.frameworks/discovery/routes/discovery-audience/SKILL.md`, following the nine-section structure from the canonical sibling.

## Frontmatter

- `name: discovery-audience`
- `description:` — opens with "Run a conversational discovery session across the audience-category frameworks (ideal-client, empathy-map, cx-journey) for a subject." Then trigger phrases drawn from the candidate set in `generator/category-context.md`.
- `argument-hint: <subject-id> [framework-id]` — unchanged
- `user-invocable: true` — unchanged
- `model: opus` — unchanged
- `effort: max` — unchanged

## Element 4 schema parity (load-bearing)

Element 4 must mirror discovery-identity's Element 4 verbatim: same five keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`) in the same order with the same field shapes and types. Do not adjust key names. Do not introduce new fields.

Add a one-line canonical-source pin near the top of Element 4: "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding."

If you find disc-5-1's discovery-positioning Element 4 differs in any way from discovery-identity's, halt and flag it — do not propagate the deviation into discovery-audience.

## Per-Framework Facilitator Notes

Three paragraphs, in the order: ideal-client, empathy-map, cx-journey. Each paragraph is informed by the framework's definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md`. Use the seeds in `generator/category-context.md` as starting points but the prose must be specific to the framework's rhythm, failure modes, and conversational posture (not generic facilitation advice).

The cx-journey paragraph should reference the user's UX/CX background as licence for deeper facilitation moves than the defaults — phase decomposition, channel-specific friction analysis, moment-of-truth identification. This is a category-specific affordance documented in the cx-journey definition file.

For each framework, surface at minimum:
- A characteristic failure mode at one of the framework's lenses (with the lens named explicitly)
- A specific facilitation move that addresses it
- A cross-recruitment note (ideal-client recruits dunford-positioning; empathy-map recruits jobs-to-be-done; cx-journey recruits storybrand and ideal-client)

## Boundaries

The Boundaries section must include these explicit statements (mirror discovery-identity's wording, substituting the category name):

- Runs in the main conversation thread; does not spawn sub-agents.
- The four phase gates are required for re-entry — collapsing any gate would break Element 1's mid-session close-and-resume.
- **Scope is the audience category only.** The other three categories (identity, positioning, messaging) are handled by their own category-session skills.
- Does not run init; refuses with the Pre-init Refusal message when `.context/discovery/` is missing or empty.
- Does not mutate the question corpus, framework definitions, weights, or coverage maps.
- Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only).

## Stale-reference guardrail

After writing, run a case-insensitive grep against the new SKILL.md for `identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|three-word`. Zero hits expected. The previous siblings authored discovery-identity and discovery-positioning; the most likely failure mode is a leak from either source. The word `purpose` may appear in generic lifecycle-role contexts but is a finding if it names an audience-category framework.

## Portability discipline

Run a grep for `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` against the new SKILL.md. Zero hits expected.

## Acceptance Reasoning enumeration (required)

Per `generator/session-skill.md`'s Acceptance Reasoning Enumeration section, your `handoffs/generator-result-N.md` must carry an Acceptance Reasoning section enumerating:

- **Phase gates**: cite the line number and verbatim sentence of each of the four phase gates.
- **Four-element contract**: for each element, cite the H3 subsection heading and name the specific fields, shapes, or rules documented.
- **Boundaries section**: confirm each required statement is present.
- **Pre-init refusal**: confirm the three required elements are present.
- **Per-framework facilitator notes**: confirm each of the three frameworks has a distinct paragraph with a framework-specific rhythm signal named.
- **Cross-source schema parity**: state that Element 4 mirrors discovery-identity's Element 4 as the canonical source; confirm with a grep result or direct citation. Quote the one-line canonical-source pin.
- **Stale-reference grep**: confirm zero hits (or report any hits and explain).
- **Portability grep**: confirm zero hits.
- **Schema parity with disc-5-1**: confirm that discovery-positioning's Element 4 (if disc-5-1 landed) matches discovery-identity's. If disc-5-1 deviated, name the deviation explicitly.

Boilerplate is a finding.

## Process reflection

After completing the SKILL.md and the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md`. Focus on tool-call friction.

## What you do NOT do

- Do not run tests, type-check, lint, or build.
- Do not write progress entries or update task status.
- Do not stage or commit.
- Do not modify discovery-identity's or discovery-positioning's SKILL.md (any defect there is a deviation to flag, not fix).
- Do not modify init's session template or any file outside `.frameworks/discovery/routes/discovery-audience/`.
- Do not invent new appendix keys.

## Output format

Write the SKILL.md, then `handoffs/generator-result-N.md` plus the Acceptance Reasoning section, then `handoffs/process-reflection-generator.md`.
