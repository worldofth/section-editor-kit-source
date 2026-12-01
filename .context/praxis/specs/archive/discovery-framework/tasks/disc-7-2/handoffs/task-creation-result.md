# Task Creation Result: disc-7-2

## Task overview

disc-7-2 applies a targeted Edit to `.frameworks/discovery/routes.md` rewriting the Status paragraph to reflect the on-disk state after Phase 6 and disc-7-1. Three additional SKILL.md files now exist (category-retrospective, review-questions, synthesise-foundation) that the existing Status paragraph still claims are "target-only". After disc-7-2 lands, only the discovery orchestrator (slated for Phase 8) remains target-only.

The task is 30min complexity, sonnet default model, requires_human_review false. It is a **mechanical update** — no new prose discipline, no first-of-kind design call, no schema authorship. The deliverable is one Edit (or two, if trigger-phrase parity verification surfaces drift) against a single file.

## Template catalogue patterns referenced

Generator template: **adapting** `generator/skill-implementation.md` lightly. The parent template covers markdown infrastructure authoring; the adaptation strips the Acceptance Reasoning enumeration discipline (no `acceptance-criteria` lesson prescribed) and the predecessor-output runtime-read pattern's heavier shape (no schema-mirroring needed — the deliverable is a single paragraph rewrite plus optional trigger-phrase clause edits). The pre-authoring predecessor-artefact existence check is preserved verbatim — every SKILL.md the routes.md links to must exist on disk before the Status paragraph claims it does.

Evaluator template: **adapting** `evaluator/prompt-markdown-only.md`. Phases S (single-file edit + 5 H2 + 9 route bullets unchanged), P (Status paragraph accuracy + trigger-phrase parity for 8 authored routes), Po (project-portability grep), and Q (internal coherence + scope containment + prose-over-lists adherence) collectively cover the verification burden. Phase A does NOT fire (no `acceptance-criteria` prescribed; the deliverable is a mechanical Edit with a well-specified shape). Phase C does NOT fire (no `spec-assumption-verification`).

Documentation template: `documentation/standard.md`. Mechanical edits with no design latitude land cleanly under the standard variant.

Template approach: **adapting** the parent generator template by stripping enumeration discipline that does not apply, **using** the markdown-only evaluator's standard four-phase shape without further extension. No combination needed — the task is single-source pattern application.

## Validations rationale

`validations: []` — single-file Edit, markdown-only deliverable. The evaluator's four phases collectively provide the verification runtime tests would otherwise supply. Trigger-phrase parity is verified by direct comparison between routes.md entries and SKILL.md frontmatter descriptions; predecessor-artefact existence is verified by `ls`; portability is verified by grep.

## Prompt design choices

- **Predecessor-artefact existence check made explicit.** The prompt directs the generator to `ls` every SKILL.md the routes.md links to before editing. The orchestrator's SKILL.md is expected to be ABSENT (Phase 8 authors it); the generator must not flag its absence as an issue. This nuance is named explicitly to prevent a generator from trying to author the orchestrator preemptively.

- **Stale-status quotation embedded in the prompt.** The current Status paragraph is quoted verbatim in the prompt's Predecessor Output section so the generator does not need to re-derive what changed since the previous routes.md update. This is the lightweight equivalent of a static context file — for a 30-minute mechanical task, prompt embedding is more economical than authoring a separate predecessor-output.md.

- **Two-edit shape documented explicitly.** The deliverable is one Edit (Status paragraph rewrite) at minimum. A second Edit is conditional — applied only if trigger-phrase parity verification surfaces drift between routes.md and a SKILL.md. The prompt names this as a conditional second edit and the evaluator verifies the parity at Phase P, applying the same logic.

- **Trigger-phrase parity discipline anchored on the SKILL.md as authoritative source.** When parity drift exists, the prompt directs the generator to update the routes.md entry's trigger-phrase clause to match the SKILL.md, not the other way around. The SKILL.md is what the runtime reads; routes.md is the human-facing index. The runtime-authoritative side wins.

- **Discovery orchestrator entry preservation.** The prompt explicitly states that the `- [discovery]` entry under Workshop should NOT be edited — its SKILL.md does not exist (Phase 8 authors it). The evaluator's Phase Q reads the diff and confirms the orchestrator bullet line is not in the diff. This anti-check catches a generator that helpfully drafts orchestrator content.

- **Scope-bleed prevention via evaluator phase Q.** The diff inspection at Phase Q catches any unintended drift — route renames, heading changes, ordering changes, description rewrites — that would extend the task beyond its 30-minute mechanical scope. The evaluator's qualitative review names "anything else in the diff is a scope-bleed finding" explicitly.

- **Three-layered portability discipline applied as standard practice.** The prompt names the portability constraint even though `three-layered-portability-discipline` is NOT in the prescribed lessons array — routes.md is project-portable infrastructure and the discipline applies regardless. The evaluator runs the confirmatory grep at Phase Po as a backstop.

- **Sonnet generator model.** Mechanical edits with well-specified shape are sonnet-tier work. Opus is unnecessary; haiku could work but the predecessor-artefact existence check, the trigger-phrase parity verification across 8 routes, and the prose-paragraph rewrite warrant sonnet's discriminator capacity over haiku's.

## Concerns and risks

Trigger-phrase drift between routes.md and SKILL.md frontmatter descriptions is the dominant risk. If any of the seven authored routes' trigger-phrase clauses in routes.md drifted from the SKILL.md (e.g., a SKILL.md's frontmatter trigger phrases were updated in a Phase 6 review-fix that did not also update routes.md), the parity verification would surface the drift. The generator's correction is a minor clause edit; the risk is low but worth catching because routing-protocol consumers read routes.md and runtime consumers read SKILL.md frontmatter.

Predecessor-artefact existence check is the second-order risk. If disc-7-1 lands a SKILL.md but at the wrong path (unlikely given the prompt and evaluator's path discipline), or if a Phase 6 SKILL.md was somehow moved or removed since Phase 6 closed, the routes.md update would link to a non-existent file. The `ls` check at the generator's pre-authoring layer plus the evaluator's Phase S existence check at the evaluator layer form a two-layer defence.

Scope-bleed is the third-order risk. A generator might helpfully rewrite a route entry's description prose, reorder workflow stages, or add cross-references between sections. The prompt names "what NOT to edit" explicitly and the evaluator's Phase Q reads the diff for anything outside the Status paragraph and trigger-phrase clauses. The risk is low because the prompt is structured around mechanical edit discipline and the diff inspection is mechanical.

Documentation template variant choice (standard vs deviation): the deliverable is a mechanical edit with no design latitude. Standard is the right variant — using deviation would suggest the task involved interpretation, which it does not. If the generator's handoff actually reports a deviation (unexpected for this task), the documentation prompt notes the variant choice may upgrade.

Generator model choice: `sonnet`. Pattern-application work with mechanical scope. Evaluator: `sonnet` (pattern-parity verification is calibrated standard-tier). Documentation: `haiku` (standard-template application is mechanical).

No blocking concerns. The task is well-specified, the predecessor checks are explicit, the evaluator's checks are calibrated for the three task-specific disciplines (Status paragraph accuracy, trigger-phrase parity, predecessor-artefact existence), and the scope is naturally narrow.
