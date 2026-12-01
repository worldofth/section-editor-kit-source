# Session 8 - 2026-08-03T21:00:00Z

## Task: cg-3-2 - draft-de-AI co-authoring template (blank-context read-only reviewer, human-chooses-path, rationale trail)

**Status**: passed  
**Complexity**: 4hr (as estimated)

## What was authored and validated

The generator authored `.context/praxis/templates/generator/draft-de-ai.md`, the co-authoring loop template that realises the third phase of the content-generation specification. The template prescribes a five-turn main-thread loop (D1–D5) that mirrors the `create-next-tasks` R1–R5 shape but retuned from reviewing task-generation prompts to critiquing a content draft with human judgment at the gate.

The template encodes three design commitments. First, main-thread execution: "You run this step directly in the main conversation thread, with the human present turn by turn: this is a `type: co-authoring` step per `.context/praxis/templates/base/co-authoring-pipeline.yaml`, not a subagent dispatch, and it is never delegated wholesale to a background agent." This commitment appears in both the opening role/goal paragraph and the Boundaries section, framing the loop as a human-authored, human-judged flow where AI is a tool and critic, not a replacement.

Second, the blank-context read-only reviewer contract: the reviewer is a fresh `Explore` sub-agent — an agent type with no Edit or Write tool access — so it is read-only by construction. Its context bundle is the verbatim current draft, the verbatim brand voice/tone system (`voice.yaml`), the verbatim fixed angle (`angle.md`), and an explicit protect-voice instruction. The bundle deliberately excludes the change-rationale trail because a contamination-free first read is the entire value of the pass — a first-time reader never has the accumulated context that has accrued in the trail. This design prevents the reviewer from being poisoned by the human's earlier judgments.

Third, human-chooses-the-path with bias toward hand-editing: the human decides per critique point whether to hand-edit the draft or delegate a surgical fix to the AI, with a documented bias toward hand-editing for credibility-critical passages (grounded in research findings about how detectable AI-authorship damages trust with an AI-skeptical audience). Any AI-delegated fix must be re-inspected against `de-ai-checklist.md` after application, before the turn closes. The stopping condition is the human's judgment at D5 — "Do not collapse this question into an assumption... ask" — not an auto-evaluator verdict, and the loop carries only `satisfied` and `continue` decisions, mapping to the pipeline's own `co-authoring-pipeline.yaml` decisions map and producing no `REDO` branch even though the R1–R5 donor template has one.

Two new file conventions were defined for `./content/{piece}/` since none existed before this task: a versioned draft series `draft-v{n}.md` (one version per turn that closes with a materially revised draft; superseded versions kept as a literal diff-able history) and a single accreting `change-rationale-trail.md` (one entry per resolved critique point, explicitly excluded from the reviewer's bundle). The versioning choice was justified in the template's "The `./content/{piece}/` file conventions" section: per-turn versioning follows the `{id}-v{n}.md` idiom already established by discovery/brand session artefacts, and the rationale trail is a single running log, not a series of discrete snapshots, so versioning it would be a mismatched shape.

Finally, the template was catalogued inline in `.context/praxis/templates/composition-diagram.md` with both a new H3 subsection `### \`generator/draft-de-ai.md\`` (inserted between the existing `### \`generator/translate-to-angle.md\`` and `### \`generator/cross-source-schema-parity-briefing.md\`` subsections, preserving the content-generation pipeline ordering) and a matching one-line entry in the `## Template Reference` list. The subsection follows the catalogue's established per-entry shape: "what it is," "What it contains," "Suited for," and "Examples" structure, plus selection guidance contrasting it with sibling templates.

## Deviations from Plan

None. The template was authored per the task prompt's contract in full. The prompt explicitly delegated design latitude on the loop phasing, the reviewer bundle composition, the `./content` draft and change-rationale-trail file-naming conventions, and the catalogue-registration wording. The generator exercised this latitude by choosing per-turn draft versioning (justified by the existing discovery/brand idiom) rather than a single draft-plus-appendix shape, and by stating the versioning choice and rationale explicitly in the template so it is auditable for future re-derivation. This is a pre-approved design choice, not a deviation.

The generator confirmed that the angle artefact's six H2 sections (Reader and audience, Altitude call, Voice and tone pointers, Resolved category noun and term-hazards, Per-channel facet map, Citations) match the live `translate-to-angle.md` by independent re-count (`rg -cF` for each section name, returning `1`/`1` in both files). The de-ai-checklist path was independently confirmed to exist (`ls .context/praxis/templates/generator/de-ai-checklist.md`). The catalogue registration was independently confirmed: `rg -n "^### .generator/draft-de-ai" composition-diagram.md` returns exactly 1 hit at line 766, and the Template Reference entry is confirmed at line 1135 (`rg -n "^- .generator/draft-de-ai\.md"`).

The evaluator ran an independent verification over all deliverables and confirmed every required section is present, all patterns are in parity with sibling templates, all citations resolve, the scope is contained (only the declared deliverables plus task bookkeeping were touched), and the conversational-skill-validation-discipline is encoded as auditable, structural statements (main-thread execution named in the opening sentence, reviewer read-only by construction via tool permissions rather than convention, bundle composition and rationale-trail exclusion stated explicitly with reasoning).

## Disposition Shifts

**Reinforced patterns:**

The work reinforced that the prompt's framing of `create-next-tasks` as a donor template for co-authoring loops is sound. The five-turn shape (spawn reviewer → present findings and gate → loop on decision → exit on satisfaction) maps cleanly to a human-in-the-loop draft flow when the review criterion shifts from "are these good tasks?" to "does this read well, sound right, and hold the angle?" The blank-context reviewer contract, originally sketched in the spec's Requirements section, proves auditable when rendered as an Explore agent (structural read-only via tool permissions) plus a curated bundle with explicit inclusions and exclusions.

The discovery/brand session-artefact convention (`{id}-v{n}.md` versioning) is a living standard — this task adopted it for draft versioning without needing to re-invent or negotiate with other frameworks. This signals that the content-generation spec's file-naming choices can coexist cleanly with existing framework conventions.

**Challenged patterns:**

The work revealed one minor friction in the generator prompt's Phase P.4 (Pattern-Parity) grep pattern for catalogue registration: the prompt's example `rg -cF '^### .draft-de-ai'` misses the `generator/` prefix that every generator-template H3 uses (`### \`generator/draft-de-ai.md\``). The evaluator corrected this during verification and noted it as a process friction (not a deliverable defect). This informs how future phase-review and evaluator prompts should be tempered against the actual catalogue structure.

**New patterns emerged:**

The work authored a load-bearing structural guarantee: the reviewer is read-only not by soft instruction but by agent-type capability (an `Explore` agent structurally lacks Edit/Write tools). This is a stronger guarantee than prose-based conventions can provide and should be a pattern model for future co-authoring steps where reviewer isolation is critical to the human's trust in the critique.

The change-rationale trail, kept separate from the versioned drafts and explicitly excluded from the reviewer's context, emerged as a hygiene discipline that preserves the reviewer's role as a first-time reader. The trail accretes alongside the work but never poisons the reviewer's freshness.

## Assumption Validation Log

The Assumption Validation Log in the spec.md (rows A1–A5) tracks how assumptions evolve during implementation. This task authors the draft-de-AI loop template but does not run it against a live anchor draft, so it produces no evidence that closes any rows.

| ID | Row | Current Status | This Task's Effect |
|---|---|---|---|
| A1 | The opt-in co-authoring/pause flag is inert by default | Confirmed | No change — already confirmed by cg-1-review |
| A2 | The marketing cycle briefing is authoritative for the noun/scope/term seams | Confirmed | No change — already confirmed by cg-2-review |
| A3 | Facet-differentiated derivatives survive a lighter de-AI pass | Pending | No change — requires cg-5-1 implementation and validation |
| A4 | The content phase-review adapts cleanly from phase-review.md | Pending | No change — requires cg-4-1 implementation and validation |
| A5 | A human-judgement stopping condition works as acceptance for a co-authoring step | Pending | No change — requires driving a real anchor draft through the loop; this task only authors the template. Validation by the spec's second review trigger (after cg-5-1 or a real derivative run), not here. |

All rows retain their prior status. The template itself encodes A5's discipline (the D5 stopping condition is human judgment with no auto-evaluator, no REDO branch), but encoding a discipline into a template is not the same as validating it against a live conversational runtime. That validation is deferred to when a real piece drives the loop.

## Lessons Applied

**`conversational-skill-validation-discipline`** (prescribed lesson, weight 4, category process): Applied at the artefact-authoring level per the manifest's pre-recorded decision. The task's deliverable is the template itself, not a live behavioural-validation run of the loop (that is a downstream activity gated by the spec's second review trigger). The template encodes, as auditable prose that a future validator can point at, the three disciplines the lesson names:

1. **Main-thread execution** — line 3 of the template: "You run this step directly in the main conversation thread, with the human present turn by turn: this is a `type: co-authoring` step per `.context/praxis/templates/base/co-authoring-pipeline.yaml`, not a subagent dispatch, and it is never delegated wholesale to a background agent." This is reinforced in the Boundaries section.

2. **Reviewer read-only by construction** — line 69: "the reviewer is a fresh `Explore` sub-agent — an agent type with no Edit or Write tool access — so it is read-only by construction: it is structurally incapable of touching the draft, not merely instructed to leave it alone." The sentence names the tool-permission mechanism explicitly rather than relying on soft instruction, which is the exact preventative the lesson's own "Concerns and risks" section identified as critical.

3. **Reviewer bundle verbatim-and-exclusion** — line 71: "The reviewer's context bundle is the verbatim current draft, the verbatim brand voice/tone system (`voice.yaml`), the verbatim fixed angle (`angle.md`), and an explicit protect-voice instruction — and it deliberately excludes the change-rationale trail, because a contamination-free first read is the entire value of the pass," followed by reasoning that explains why.

The full behavioural-validation form of this lesson (verbatim-recording, three-layer cross-check machinery, conversation replay) does not fire in this task — there is no live conversational runtime to record, consistent with the lesson's own counter-example statement ("The SKILL is not yet implemented ... the discipline doesn't apply pre-implementation; first author the SKILL, then validate its runtime").

## Git footprint

```
 .../tasks/cg-3-2/handoffs/index.yaml                   | 12 +++++++++++-
 .context/praxis/templates/composition-diagram.md       | 18 ++++++++++++++++++
 2 files changed, 29 insertions(+), 1 deletion(-)
```

The handoffs bookkeeping files (generator-result-1.md, evaluator-result-1.md, process-reflection-*.md) are untracked. The generator authored `.context/praxis/templates/generator/draft-de-ai.md` (untracked, new, ~10.5KB). The composition-diagram.md received 18 insertions for the new H3 subsection and Template Reference line. No application source, no `./content/` tree, and no edits to `translate-to-angle.md`, `de-ai-checklist.md`, or `voice.yaml`.

## Summary

This documentation session recorded the completion of cg-3-2 (draft-de-AI co-authoring template). The generator authored the full template with all required sections (role/goal, context loading, D1–D5 loop, blank-context reviewer contract, human-chooses-the-path mechanic, change-rationale trail, `./content/{piece}/` file conventions, boundaries, output format) plus catalogue registration inline. The evaluator independently verified all sections, pattern parity, citations, scope containment, and the encoding of the conversational-skill-validation-discipline as structural guarantees. No deviations were recorded. The Assumption Validation Log rows A1–A5 remain at their prior statuses; no validation advancement occurs until a live piece drives the loop. The work reinforced the `create-next-tasks` donor pattern as sound for co-authoring, adopted the existing discovery/brand versioning idiom, and established read-only-by-construction as a pattern for reviewer isolation.
