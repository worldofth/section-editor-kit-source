# Generator: Author discovery-messaging SKILL.md

You are authoring the fourth and final category-session skill in the discovery framework — `.frameworks/discovery/routes/discovery-messaging/SKILL.md`. This is the third Phase 5 sibling-replication task. The canonical pattern source is `discovery-identity` (Phase 4); the prior Phase 5 siblings (`discovery-positioning` from disc-5-1, `discovery-audience` from disc-5-2) provide secondary canonical references and should already exist on disk.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`.

## Pattern source: read in full before writing

Use `generator/session-skill.md` (`.context/praxis/templates/generator/session-skill.md`). Read in full first.

Then read:

1. `.frameworks/praxis/routes/create-spec/SKILL.md` — phase-gating discipline.
2. `.frameworks/praxis/routes/pause/SKILL.md` — accumulated-state read pattern.
3. **`.frameworks/discovery/routes/discovery-identity/SKILL.md`** — canonical sibling.
4. **`.frameworks/discovery/routes/discovery-positioning/SKILL.md`** — first Phase 5 sibling, secondary structural reference.
5. **`.frameworks/discovery/routes/discovery-audience/SKILL.md`** — second Phase 5 sibling, secondary structural reference.

If you find inter-sibling divergence between the three predecessors (canonical + two Phase 5), prefer discovery-identity and flag the divergence in your handoff.

## Static context files

- `generator/predecessor-output.md` — quotes the canonical Element 4 schema, names all three predecessors, names the IS-vs-SOUNDS split between three-word-brief (positioning) and three-word-brief-voice (this category).
- `generator/category-context.md` — names the three messaging frameworks, default sequence rationale, trigger-phrase candidates, per-framework facilitator-note seeds, and the IS-vs-SOUNDS-split discipline.

## Deliverable

A single file: `.frameworks/discovery/routes/discovery-messaging/SKILL.md`, following the nine-section structure from the canonical sibling.

## Frontmatter

- `name: discovery-messaging`
- `description:` — opens with "Run a conversational discovery session across the messaging-category frameworks (storybrand, value-proposition, three-word-brief-voice) for a subject." Then trigger phrases drawn from `generator/category-context.md`.
- `argument-hint: <subject-id> [framework-id]` — unchanged
- `user-invocable: true` — unchanged
- `model: opus` — unchanged
- `effort: max` — unchanged

## Element 4 schema parity (load-bearing)

Mirror discovery-identity's Element 4 verbatim: same five hyphenated keys, same order, same field shapes. Add the one-line canonical-source pin: "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding."

## The IS-vs-SOUNDS split (load-bearing for this task)

The positioning category contains `three-word-brief` (asks what the brand IS). This category contains `three-word-brief-voice` (asks how the brand SOUNDS). The deliberate split is documented in both framework definition files and in `generator/category-context.md`. Do not collapse the two surfaces. The per-framework facilitator note for three-word-brief-voice must:

1. Reference the deliberate split explicitly
2. Treat the consistency-or-tension between the two answers as a diagnostic output worth surfacing
3. Warn against collapsing the two surfaces into a single answer
4. Distinguish the IS register (character, decisions, what the brand stands for) from the SOUNDS register (editorial register, tonal default, voice words)

Read `.frameworks/discovery/templates/frameworks/three-word-brief.md` (positioning) alongside `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md` (this category) to ground the split before writing.

## Per-Framework Facilitator Notes

Three paragraphs in the order: storybrand, value-proposition, three-word-brief-voice. Each is informed by the framework's definition file. Use the seeds in `generator/category-context.md` as starting points. The three-word-brief-voice paragraph carries the IS-vs-SOUNDS-split discipline above.

Each paragraph must surface:
- A characteristic failure mode at one of the framework's lenses (with the lens named)
- A specific facilitation move that addresses it
- A cross-recruitment note (storybrand recruits ideal-client and empathy-map; value-proposition recruits jobs-to-be-done and dunford-positioning; three-word-brief-voice contrasts with three-word-brief)

## Boundaries

Mirror discovery-identity's wording, substituting category name:

- Runs in the main conversation thread; does not spawn sub-agents.
- The four phase gates are required for re-entry.
- **Scope is the messaging category only.** The other three categories (identity, positioning, audience) are handled by their own category-session skills.
- Does not run init; refuses with the Pre-init Refusal message when `.context/discovery/` is missing or empty.
- Does not mutate the question corpus, framework definitions, weights, or coverage maps.
- Writes only under `.context/discovery/subjects/{subject-id}/` and `.context/discovery/frameworks/index.yaml` (skip-log entries only).

## Stale-reference guardrail

After writing, run a case-insensitive grep against the new SKILL.md for `identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|ideal-client|empathy-map|cx-journey`. Zero hits expected. Note: `three-word` is intentionally excluded from this grep because three-word-brief-voice is a legitimate messaging framework. However, the SKILL.md must distinguish three-word-brief-voice from positioning's three-word-brief — the IS-vs-SOUNDS-split prose is the discriminator.

## Portability discipline

Run `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` against the new SKILL.md. Zero hits.

## Acceptance Reasoning enumeration (required)

Per `generator/session-skill.md`, your `handoffs/generator-result-N.md` must enumerate:

- **Phase gates**: cite line and verbatim sentence for each of four.
- **Four-element contract**: each element with H3 citation and field-level claim.
- **Boundaries section**: each required statement.
- **Pre-init refusal**: the three required elements.
- **Per-framework facilitator notes**: each framework's distinct rhythm signal.
- **Cross-source schema parity**: Element 4 mirrors discovery-identity; quote the canonical-source pin.
- **IS-vs-SOUNDS split**: confirm the three-word-brief-voice paragraph references the deliberate split, treats consistency-or-tension as diagnostic, and warns against collapsing.
- **Stale-reference grep**: confirm zero hits (or report).
- **Portability grep**: confirm zero hits.
- **Schema parity with disc-5-1 and disc-5-2**: confirm both prior siblings' Element 4 matches discovery-identity's. Name any divergence.

Boilerplate is a finding.

## Process reflection

Write to `handoffs/process-reflection-generator.md`. Tool-call friction.

## What you do NOT do

- Do not run tests, type-check, lint, or build.
- Do not write progress entries or update task status.
- Do not stage or commit.
- Do not modify any sibling's SKILL.md (any defect is a deviation to flag).
- Do not modify init's session template or any file outside `.frameworks/discovery/routes/discovery-messaging/`.
- Do not invent new appendix keys.
- Do not collapse the IS-vs-SOUNDS split between three-word-brief and three-word-brief-voice.

## Output format

Write the SKILL.md, then `handoffs/generator-result-N.md` plus Acceptance Reasoning, then `handoffs/process-reflection-generator.md`.
