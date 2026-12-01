# Task Creation Result: disc-2-4

## Task overview

disc-2-4 is the fourth and final implementation task of Phase 2 — seeding the question corpus for Category 4, Messaging & Communication, which contains three frameworks: storybrand, value-proposition, and three-word-brief-voice. For each, the generator produces an `index.yaml`, 4-10 question detail files (targets 7-10, 6-10, and 4-7 respectively), and a framework-definition markdown file.

This task also produces a **Framework-Count Recommendation** as a dedicated handoff section — its `requires_human_review: true` flag exists because the plan deferred the 12-vs-13 framework count decision to this task's boundary. Rather than embedding a mid-flow human-decision step inside the generator, the task produces Category 4 in full (treating three-word-brief-voice as if distinct) and the handoff carries evidence-based recommendation text. The phase 2 review / human-decision gate in disc-2-review consumes the recommendation and locks the decision; any remediation (rename / collapse / retire three-word-brief-voice) is handled by disc-2-review's review-fix step.

## Template catalogue patterns referenced

**Generator** — adapted from `generator/skill-implementation.md`, same shape as disc-2-1, disc-2-2, disc-2-3 with three specific additions:

- **Predecessor Output section extended to three predecessors**. The prompt directs the generator to read all three predecessor handoffs at runtime and read at least one index.yaml + detail file + framework-definition from each category as shape references. Four-way schema consistency by the time this task lands.

- **Full three-word-brief directory read**. Load-bearing for the Framework-Count Recommendation. The prompt specifically instructs the generator to read the entire three-word-brief directory (index.yaml plus all detail files plus framework-definition) and assess whether three-word-brief-voice is genuinely distinct from three-word-brief's positioning scope or overlaps with it.

- **Framework-Count Recommendation section**. A new handoff section not present in any other task. The prompt and `category-4-specification.md` both specify its four required sub-parts (research summary with evidence, three options with corpus impact, unambiguous recommendation, per-option implementation notes for review-fix). The evaluator Phase A has a dedicated audit for this section.

**Evaluator** — adapted from `evaluator/prompt-markdown-only.md`, six-phase shape plus a **Framework-Count Recommendation audit** extending Phase A. The audit checks:

- Section exists under exactly `## Framework-Count Recommendation`
- Four sub-parts present and substantive
- Research summary cites evidence (not opinion)
- Three options each have concrete impact notes
- Recommendation is unambiguous (not "either works")
- Implementation notes are per-option specific

The evaluator's Phase Q qualitative review includes a specific distinctness check: read a few three-word-brief-voice detail files and a few three-word-brief (Category 2) detail files; do they feel genuinely different? This qualitative evidence feeds whether the recommendation's claims about overlap hold.

Phase S scope containment adds a specific check: the generator must NOT have collapsed, renamed, or retired three-word-brief-voice during authoring. Premature remediation is a finding. The human-decision gate lives after this task; this task produces evidence, not remediation.

**Documentation** — `documentation/standard.md` adapted to record the Framework-Count Recommendation itself in the progress session (which option, the research-summary evidence, that the recommendation is advisory pending disc-2-review's gate).

**Pipeline base** — `base/standard-pipeline.yaml` (three-step).

## Validations rationale

`validations: []`. Same three reasons as disc-2-1, disc-2-2, disc-2-3: markdown/YAML only, no markdown linter, no browser flow. Verification burden on the evaluator's six phases plus the Framework-Count Recommendation audit.

## Prompt design choices

**Two-file context split preserved** — `generator/prompt.md` (discipline) + `generator/category-4-specification.md` (content). Consistent with prior three tasks.

**Option B from the task-authoring structure (separated decision from authoring)**. The task produces Category 4 in full (with three-word-brief-voice as distinct) regardless of the recommendation conclusion. This is cleaner than Option A (mid-flow human dialogue inside the generator) because:

1. The generator's work stays atomic — no conditional output paths
2. The decision gate has more context at disc-2-review (full Phase 2 corpus + review findings) than at mid-flow generator
3. If the decision is Option B (merge) or Option C (retire), the remediation is a discrete review-fix step rather than mid-flow generator reasoning

The cost is that Option C (retire) generates wasted authoring work on three-word-brief-voice. This is acceptable — three-word-brief-voice is the smallest framework in terms of question count (4-7), so wasted work is bounded; the Framework-Count Recommendation evidence is produced as a side-product of doing the authoring, so the work is not purely wasted.

**Framework-Count Recommendation specification explicit in both prompt.md and category-4-specification.md**. Duplication is deliberate — prompt.md names the discipline (include the section; be evidence-based; four sub-parts), category-4-specification.md names the content (what research to summarise; three specific options with their concrete corpus impacts; what implementation notes each option warrants).

**No conditionalising the authoring**. The prompt explicitly forbids collapsing or retiring three-word-brief-voice during authoring. This is load-bearing — a generator that recommends Option B and preemptively collapses the framework removes the evidence the human-decision gate needs, and bypasses the gate itself.

**Context files included**:

- `generator/context-references.md` — runtime reads with all three predecessor handoffs, shape references from all three prior categories, the full three-word-brief directory read as recommendation evidence, spec/plan/research, four lessons, handoff templates.
- `generator/category-4-specification.md` — per-framework coverage maps (storybrand's SB7 seven elements; value-proposition's six-lens canvas; three-word-brief-voice's three lenses), primary sources (Miller; Osterwalder / Pigneur / Bernarda / Smith; Moran / Handley / Schwab), Framework-Count Recommendation section specification with four sub-parts.

## Concerns and risks

**Framework-Count Recommendation evidence depth.** The generator's research on three-word-brief-voice needs to be deep enough to support an evidence-based recommendation. Thin research producing "tone-of-voice is a thing; three-word-brief-voice could stand alone" is not evidence — that is opinion. The prompt tries to force evidence through the "cite specific sources" discipline and through the explicit research-summary sub-part structure, but a lazy generator could produce a section that formally satisfies the structure while carrying thin substance. The evaluator Phase A audits substantiveness but "substantive enough for human-decision" is a qualitative judgement. The human-decision gate in disc-2-review is the final gate on recommendation quality.

**three-word-brief-voice primary-source base genuinely thin**. NN/g (Kate Moran), Ann Handley, Stephanie Schwab are real sources but none treat "three-word voice brief" as an explicit named practice the way Neumeier treats positioning three-word-brief in Zag. The generator may find that to fill 4-7 question slots, it has to adapt voice-adjacent questions from sources that discuss tone of voice without specifically naming a three-word framing. This adaptation is legitimate with attribution — but the thinness is itself evidence for Option B (collapse) or Option C (retire).

**Generator preemptive remediation risk**. Despite the explicit prompt directive, a generator strongly convinced Option B is right could preemptively collapse the framework — for example by writing only 2 three-word-brief-voice questions and moving the remaining 3 questions into three-word-brief with a "Deviations" note. The evaluator Phase S scope-containment check catches Category 2 modifications, so this specific preemptive remediation would be caught. But subtler preemptive remediation (writing three-word-brief-voice as trivially thin rather than under a genuine good-faith attempt at breadth) is harder to detect mechanically; the qualitative review phase is the available check.

**Four-way schema parity runtime**. Phase P is the longest evaluator phase because it compares against three predecessor references plus the new category. If the generator skipped reading one predecessor (e.g., read ikigai and empathy-map but skipped dunford-positioning), schema drift toward two predecessors is possible while the third silently carries different shape. The prompt explicitly names all three predecessor reads; the evaluator's independent four-way comparison is the backstop.

**Paywalled primary sources**. Miller's "Building a StoryBrand" and Osterwalder et al.'s "Value Proposition Design" are both paywalled. Reputable secondary summaries exist (StoryBrand worksheets on storybrand.com are Miller-published; Strategyzer publishes Osterwalder templates). Handley's "Everybody Writes" is also paywalled. The prompt permits citing via secondaries when the secondary attributes the primary clearly, with a note in the history entry. This is the same discipline applied to disc-2-2 and remains a trust-based rather than mechanically-verifiable check.

**Phase 2 cumulative scope**. By the end of disc-2-4 execution, the `.frameworks/discovery/templates/` tree will contain 13 framework-definition files (or 12 if collapse is chosen) and between 68 and 127 question detail files across 13 (or 12) framework directories. This is by far the largest single phase in the spec and represents a substantial corpus. Schema integrity across all 13 frameworks is the make-or-break signal for whether Phase 3's init route can cleanly copy the tree — any drift across categories compounds into init's remaining phases.
