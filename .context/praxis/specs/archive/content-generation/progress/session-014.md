# Session 014 - 2026-08-04T02:00:00Z

## Task: cg-5-1 - Derivative-generation template (facet-differentiated per channel, three post classes, lighter de-AI pass)

**Status**: passed
**Complexity**: 4hr

## Summary

Authored `derivative-generation.md`, the generator template that turns one finished, human-approved anchor article into a set of facet-differentiated derivatives — one genuinely re-authored post per live channel, across three post classes (drive-to-article, native-value, probe), each carried through a lighter human-in-loop de-AI pass than the anchor's own draft-de-AI loop. Registered the template in `composition-diagram.md`'s catalogue.

## What was authored

### The derivative-generation template

The template establishes a load-bearing auditable contract: channel assignments come from the immutable `angle.md`'s frozen `## Per-channel facet map` and are never re-derived from the marketing corpus. The template names the three post classes (drive-to-article, native-value, probe) and their inference rule as inferred-not-fielded, tracing the source explicitly to `research-findings.md` §5 with a runtime re-verification instruction to confirm the wording still holds.

The facet-differentiation and no-copy-paste-repost discipline reproduced verbatim from the two marketing sessions (`repurposing-engine-v1.md` and `pillar-cluster-architecture-v1.md`), paired with an operational strip-to-the-difference test. The lighter de-AI pass is derived from `draft-de-ai.md`'s D2 "Lighter — inline highlight-and-ask" mode plus `de-ai-checklist.md` reference, defined by explicit contrast with the full blank-context `Explore` loop, and the per-post-class de-AI weight is framed explicitly as an authored, per-piece-recorded design decision (the genuinely-uncertain A3 surface), never as a value looked up from a source.

The template establishes a new `./content/{piece}/derivatives/{channel}.md` per-channel file convention, with a worked frontmatter example showing the shape. Runtime collision-checking confirms neither `translate-to-angle.md` nor `draft-de-ai.md` already define a conflicting naming convention.

The template instructs its executing agent to re-read every source live at the start of the session and let the live file win, reinforcing this at both the global level ("Read every source below live, at the start of your session — not from any paraphrase carried over in this template") and per-section (facet-map contract, post-class section, genuineness section, de-AI pass section all carry per-section re-verification instructions). This embeds the prescribed lesson `spec-assumption-verification` at the runtime level, ensuring future executing agents verify rather than bake assumptions in.

### Catalogue registration

Registered `derivative-generation.md` in `composition-diagram.md` at two surfaces:

1. New H3 subsection `` ### `generator/derivative-generation.md` `` under `## Generator Templates`, inserted immediately after `` ### `generator/draft-de-ai.md` ``, following the catalogue's established shape: a one-paragraph "what it is," a "What it contains" paragraph, a "Suited for" bullet list, an "Examples" bullet list, and a "Selection guidance" closing paragraph.

2. New one-line entry under `## Template Reference` → `### Generator Templates`, inserted immediately after the `generator/draft-de-ai.md` line, maintaining the list's alphabetical/phase-order reading order.

Both surfaces name `generator/derivative-generation.md` and agree on its shape and role — confirmed by self-check greps against the live file.

## Deviations from Plan

None. The deliverable follows the plan and the task prompt's contract exactly: a single generator template plus its catalogue registration, no content spec, no real `./content/` tree, no edits to `translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`, `review/content-phase-review.md`, the marketing corpus, or the spec, and no authoring of cg-6-1 (log-emit) or cg-7-1 (cross-posting).

One corpus-layering nuance was made explicit during authoring: `repurposing-engine-v1.md`'s `channel-fit-per-derivative` lens describes a derivative's default shape as "hook-plus-drive, routing to the anchor" as if that were universal — but that session predates the three-post-class split `research-findings.md` §5 introduces, under which only drive-to-article carries `derivative-of`→anchor while native-value and probe deliberately do not. The template's post-class section attributes "hook-plus-drive" to drive-to-article specifically and flags the session's framing as pre-dating the split, so the executing agent does not read the phrase as license to route every derivative back to the anchor.

## Disposition Shifts

### Reinforced patterns

- **Corpus layering and versioning awareness**: the template demonstrates how to cite and navigate multiple corpus sources (marketing sessions, research findings, angle artefacts) that carry different levels of temporal/structural alignment, without collapsing or silently smoothing over the differences. The explicitly-named "pre-dates the split" callout in the post-class section shows how domain knowledge about corpus evolution informs artefact authoring.
- **Spec-assumption-verification at the runtime level**: embedding the re-read instruction at both global and per-section granularity ensures future executing agents verify assumptions against live sources rather than baking paraphrases in, turning the prescribed lesson into a structural contract the template enforces.
- **Facet-map execution contract as auditable instruction**: the template names the immutable `angle.md` facet map not as a background assumption but as a load-bearing, explicitly-prohibited-from-re-deriving clause, making the boundary clear and enforceable.

### Challenged patterns

None identified.

### New patterns emerged

- **A3 framing at the template-authoring level**: the per-post-class de-AI weight's treatment as an authored, per-piece-recorded design decision (rather than a value read from source) is made structural in the template's own wording, explicitly naming it the "A3 surface" and stating plainly "no source in the corpus supplies it." This gives a future executing agent the confidence to own the decision rather than searching fruitlessly for a directive they will not find.

## Lessons Applied

**`spec-assumption-verification`** (prescribed) — applied at both levels:

- **Level 1 (authoring-time verification, this session).** Authoring-time corpus verification confirmed three corpus assumptions before drafting the template: (1) The per-channel facet map is frozen in live `translate-to-angle.md` and its schema comment reads "is what Phase 5 derivative generation executes / against without re-deriving it" (confirmed verbatim via live-file read and grep of the wrapped sentence). (2) The three post classes and `derivative-of`-presence inference exist ONLY in `research-findings.md` §5 (confirmed via §5 full read and grep across both marketing sessions showing the terms "drive-to-article," "native-value," "probe" are absent from both, with one "fit-probe" compound usage unrelated to the taxonomy). (3) The per-post-class de-AI weight exists in no source — §5 carries no de-AI material and §3 (the de-AI research) is flat across all content, not post-class-keyed (confirmed via §3 full read and §5 full read). These verifications directly shaped the template's structure: source attribution is precise, the facet-map contract is explicit, the post-class section cites §5 and flags the marketing-session version skew, and the de-AI pass section frames the weight as authored-not-sourced. Evidence pointer: generator-result-1.md "Lessons applied, Level 1" section and self-check greps.

- **Level 2 (runtime-reverification instruction embedded in the deliverable).** The template instructs its future executing agent to re-read all sources live and note any drift, with per-section re-verification clauses reinforcing the instruction (facet-map contract, post-class section, genuineness section, de-AI pass section). Load-bearing instruction at line 12–14: *"Read every source below live, at the start of your session — not from any paraphrase carried over in this template, a dispatching task, or a prior turn's memory. The corpus and the predecessor artefacts are the ground truth; if any of them disagrees with what this template says about it, the live file wins and you note the drift in your handoff."* Evidence pointer: generator-result-1.md "Lessons applied, Level 2" section.

**`handoff-runtime-read`** (implicit) — The evaluator (evaluator-result-1.md, Phase C Level 1) independently re-ran all cited self-check greps against the live predecessor and corpus files, confirming the authored template's source citations match the ground truth, and noted one minor non-blocking corpus-usage clarification (a compound word "fit-probe" in the marketing session unrelated to the three-class taxonomy). This validates the pattern that handoffs record the work faithfully and evaluators independently verify against live sources rather than trusting the narrated self-checks.

**`agent-git-discipline`** (implicit) — The generator's self-check output and the evaluator's independent verification both used bash command output as evidence, avoiding reliance on paraphrased results. The exact bash commands are recorded and reproducible.

## Next action

cg-5-review: Phase 5 review will assess the derivative-generation template's structural contract and registration, and confirm the template enables a future executing agent to produce facet-differentiated derivatives. Terminal confirmation of A3 (whether facet-differentiated derivatives survive a lighter de-AI pass without re-entering slop) requires a real derivative set produced end-to-end through the lighter pass — that is downstream real-content-run activity beyond this praxis-expansion spec.

---

## Git Status & Diff Summary

```
Changes not staged for commit:
	modified:   .context/praxis/templates/composition-diagram.md

Untracked files:
	.context/praxis/specs/content-generation/tasks/cg-5-1/handoffs/generator-result-1.md
	.context/praxis/specs/content-generation/tasks/cg-5-1/handoffs/process-reflection-generator.md
	.context/praxis/templates/generator/derivative-generation.md
```

Files changed:
- `.context/praxis/templates/generator/derivative-generation.md` — new file (template, ~115 lines)
- `.context/praxis/templates/composition-diagram.md` — modified (two additions: H3 subsection + Template Reference list entry, ~15 lines total)
- `.context/praxis/specs/content-generation/tasks/cg-5-1/handoffs/index.yaml` — modified (task bookkeeping)

No other files touched; no application source edited, no real derivatives authored, no edits to any other templates or spec files.
