# Generator: Author discovery-positioning SKILL.md

You are authoring the second category-session skill in the discovery framework — `.frameworks/discovery/routes/discovery-positioning/SKILL.md`. This task replicates the validated pattern from Phase 4's `discovery-identity`, substituting the positioning category's frameworks (dunford-positioning, three-word-brief, jobs-to-be-done) for the identity category's. The four-element contract, the phase-gating shape, and the artefact schema are inherited verbatim from the canonical sibling.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`. Substitute it as `<wd>` in any project-relative reference below.

## Pattern source: read in full before writing

This task uses the `generator/session-skill.md` template at `.context/praxis/templates/generator/session-skill.md`. Read it in full first — it composes praxis `create-spec`'s phase gating with `pause`'s accumulated-state read, and it documents the cross-source schema parity discipline that is load-bearing for this task. The template's Required Structural Elements section enumerates the nine sections every category-session SKILL.md must carry, and its Acceptance Reasoning Enumeration section names the items the handoff must cover.

Then read the pattern sources the template points at:

1. `.frameworks/praxis/routes/create-spec/SKILL.md` — phase-gating discipline and the literal "Wait for user to explicitly approve moving forward, then proceed to Phase N." gate language.
2. `.frameworks/praxis/routes/pause/SKILL.md` — accumulated-state read pattern.
3. **`.frameworks/discovery/routes/discovery-identity/SKILL.md`** — the canonical sibling skill. **This is the mirror source for Element 4's appendix schema, the frontmatter shape, the nine-section structure, and the phase-gate rhythm.** Read it in full. Your output's Element 4 must match its Element 4 verbatim except for the framework-id substitutions.

## Static context files for this task

Two static context files are provided at task creation; read them before writing:

- `generator/predecessor-output.md` — quotes the canonical Element 4 schema from discovery-identity (with file:line pointers for verification), names the Phase 4 review-fix outcome, lists the framework definition files to read, and names the stale-reference guardrail.
- `generator/category-context.md` — names the three positioning frameworks, their definition file paths, the default sequence rationale (jobs-to-be-done → dunford-positioning → three-word-brief), trigger-phrase candidates, and per-framework facilitator-note seeds.

Internalise both before drafting.

## Deliverable

A single file: `.frameworks/discovery/routes/discovery-positioning/SKILL.md`.

The file follows the nine-section structure from the canonical sibling:

1. YAML frontmatter (name, description, argument-hint, user-invocable, model, effort)
2. Opening single-line role statement
3. `## Philosophy and Lifecycle Role`
4. `## Context Loading on Startup`
5. `## Pre-init Refusal`
6. `## Phase-Gated Session Flow` (four phases as H3 subsections, each ending with the praxis gate sentence)
7. `## The Four-Element Contract` (four elements as H3 subsections)
8. `## Per-Framework Facilitator Notes` (one paragraph per positioning framework)
9. `## Boundaries`
10. `## What This Route Does NOT Do`

(Counted ten because the opening role statement is not under an H2; the file has nine H2s.)

## Frontmatter

Substitute the canonical sibling's frontmatter with positioning-specific values:

- `name: discovery-positioning`
- `description:` — opens with "Run a conversational discovery session across the positioning-category frameworks (dunford-positioning, three-word-brief, jobs-to-be-done) for a subject." Then trigger phrases drawn from the candidate set in `generator/category-context.md`. The description should be one paragraph; do not add extra blank lines.
- `argument-hint: <subject-id> [framework-id]` — unchanged
- `user-invocable: true` — unchanged
- `model: opus` — unchanged
- `effort: max` — unchanged

## Element 4 schema parity (load-bearing)

Element 4 (Session-Artefact Format) **must mirror discovery-identity's Element 4 verbatim**, substituting only the category name in prose where it appears. The YAML appendix's keys, field names, types, and ordering must be identical. The filename pattern, the H1 shape, the multi-framework rule, and the prose-section discipline must be identical.

Concretely, Element 4 must carry these five keys in this order with the documented shapes:

1. `questions-deployed` — array of `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` entries
2. `lenses-touched` — array of lens ids
3. `skipped-frameworks` — array of `{framework-id, reason}` entries
4. `session-retrospective-notes` — string
5. `re-entry-markers` — null or `{predecessor, continuation-point}`

If you find yourself adjusting any field name, halt and either (a) reconfirm against discovery-identity's Element 4, or (b) escalate as a deviation rather than silently introducing schema drift.

The cross-source schema parity discipline (lesson `cross-source-schema-parity`) prescribes naming the canonical source in Element 4's prose. Add a one-line statement near the top of Element 4: "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding."

## Per-Framework Facilitator Notes

Three paragraphs, one per framework, in the order: dunford-positioning, three-word-brief, jobs-to-be-done. Each paragraph is informed by the framework's definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md` — read all three before drafting. Use the seeds in `generator/category-context.md` as starting points, but the prose must be specific to the framework's rhythm, failure modes, and conversational posture (not generic facilitation advice). Generic notes that could apply to any framework are a finding.

For each framework, surface at minimum:
- A characteristic failure mode at one of the framework's lenses (with the lens named explicitly)
- A specific facilitation move that addresses it
- A cross-recruitment note when the framework recruits another (dunford recruits jobs-to-be-done; three-word-brief contrasts with three-word-brief-voice; jobs-to-be-done recruits dunford)

## Boundaries

The Boundaries section must include these explicit statements (mirror discovery-identity's wording, substituting the category name):

- Runs in the main conversation thread; does not spawn sub-agents.
- The four phase gates are required for re-entry — collapsing any gate would break Element 1's mid-session close-and-resume.
- **Scope is the positioning category only.** The other three categories (identity, audience, messaging) are handled by their own category-session skills; this route does not read or authorise questions from their corpora.
- Does not run init; refuses with the Pre-init Refusal message when `.context/discovery/` is missing or empty.
- Does not mutate the question corpus, framework definitions, weights, or coverage maps. Question corpus mutations are the `category-retrospective` and `review-questions` routes' concerns.
- Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never mutations of framework metadata).

## Stale-reference guardrail

After writing, run a case-insensitive grep against the new SKILL.md for `identity|ikigai|dharma|golden-circle|archetypes`. Zero hits expected. The word `purpose` may appear in generic contexts (the lifecycle-role paragraph mentions purpose-of-the-skill etc.); flag any occurrence that treats `purpose` as one of this category's frameworks. Record the grep result in your handoff under the cross-source schema parity Acceptance Reasoning item.

## Portability discipline

The deliverable must be portable across projects (`three-layered-portability-discipline` is implicit for `.frameworks/` content). Run a grep for `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` against the new SKILL.md. Zero hits expected. Record the result in your handoff.

## Acceptance Reasoning enumeration (required)

Per `generator/session-skill.md`'s Acceptance Reasoning Enumeration section, your `handoffs/generator-result-N.md` must carry an Acceptance Reasoning section enumerating:

- **Phase gates**: cite the line number and verbatim sentence of each of the four phase gates.
- **Four-element contract**: for each element, cite the H3 subsection heading and name the specific fields, shapes, or rules documented.
- **Boundaries section**: cite the H2 heading line and confirm each required statement is present.
- **Pre-init refusal**: cite the line and confirm the three required elements (tree-does-not-exist explanation, concrete recovery path naming the init route, no-artefact-written assertion) are present.
- **Per-framework facilitator notes**: confirm each of the three frameworks has a distinct paragraph and name the framework-specific rhythm each paragraph surfaces.
- **Cross-source schema parity**: state that Element 4 mirrors discovery-identity's Element 4 as the canonical source. Confirm with a grep result or direct citation that the appendix-key names, ordering, and field shapes match. Quote the one-line canonical-source pin you added to Element 4.
- **Stale-reference grep**: confirm the case-insensitive grep for `identity|ikigai|dharma|golden-circle|archetypes` against the new SKILL.md returned zero hits (or report any hits and explain).
- **Portability grep**: confirm the project-identifier grep returned zero hits.

Boilerplate enumeration ("all gates present, all elements structural, schema mirrored") is a finding regardless of whether the file is correct. The two-pass acceptance audit will spot-check each handoff claim against the file.

## Process reflection

After completing the SKILL.md and the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (repeated reads of the canonical sibling, heredoc workarounds when authoring fenced YAML blocks inside the SKILL.md, parallel-read cancellations if a framework definition file probe errored) and any pattern-source reading overhead that suggests `generator/session-skill.md` could be sharpened.

## What you do NOT do

- Do not run tests, type-check, lint, or build (the deliverable is markdown-only).
- Do not write progress entries or update task status (the documentation step does that).
- Do not stage or commit (the orchestrator handles commits).
- Do not modify discovery-identity's SKILL.md (the canonical source is frozen for this task; if you find a defect, flag it as a deviation rather than fixing it inline).
- Do not modify init's session template or any other file outside `.frameworks/discovery/routes/discovery-positioning/`.
- Do not invent new appendix keys or rename existing ones.

## Output format

Write the SKILL.md, then write `handoffs/generator-result-N.md` following `.context/praxis/templates/handoff/generator-result.md` plus the Acceptance Reasoning section documented above. Then write `handoffs/process-reflection-generator.md`.
