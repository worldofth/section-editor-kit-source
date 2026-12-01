# Task Creation Result: disc-5-3

## Task overview

disc-5-3 authors `.frameworks/discovery/routes/discovery-messaging/SKILL.md` — the fourth and final category-session skill in the discovery framework, third of three Phase 5 sibling-replication tasks. It replicates the canonical pattern from `discovery-identity` with the messaging category's three frameworks (storybrand, value-proposition, three-word-brief-voice) substituted. Both prior Phase 5 siblings (disc-5-1's discovery-positioning, disc-5-2's discovery-audience) provide secondary canonical references.

The task is 1hr complexity, sonnet default model, requires_human_review false. The category-specific load-bearing element added by this task is the IS-vs-SOUNDS split between three-word-brief (positioning) and three-word-brief-voice (this category): the deliberate split is documented in both framework definition files and must be referenced in the per-framework facilitator note for three-word-brief-voice.

## Template catalogue patterns referenced

Generator template: **adapting** `generator/session-skill.md`. Same template choice as disc-5-1 and disc-5-2 with messaging-specific category context. The static context files carry the canonical schema citation, three-predecessor reference set, the messaging framework names, the default sequence rationale, the trigger-phrase candidates, the per-framework facilitator-note seeds, and the IS-vs-SOUNDS-split discipline.

Evaluator template: **adapting** `evaluator/prompt-markdown-only.md`. Phase A two-pass acceptance audit fires. Phase Q includes the cross-source schema parity grep across all four sibling files **with a `diff` step against the deduplicated key set so the parity check is mechanical rather than visual** (any non-empty diff is a HIGH parity finding), a stale-reference grep covering all prior siblings' identifiers, a separate `three-word` context-aware grep with explicit per-hit classification rules (legitimate vs finding based on whether the hit is in the IS-vs-SOUNDS-split paragraph), and a task-specific IS-vs-SOUNDS-split check that reads the three-word-brief-voice facilitator note paragraph for the four required elements.

Documentation template: `documentation/standard.md`.

Template approach: **adapting** the session-skill template with task-specific augmentation via static context files for the four-source canonical mirroring and the IS-vs-SOUNDS-split discipline.

## Validations rationale

`validations: []` — single SKILL.md file, markdown-only deliverable.

## Prompt design choices

- **Three-source canonical mirroring.** discovery-identity is canonical; discovery-positioning and discovery-audience are secondary structural references. The prompt instructs the generator to flag inter-sibling divergence rather than propagate it.

- **IS-vs-SOUNDS split made first-class.** The prompt and the static context files treat the split as a load-bearing discipline rather than a footnote. The per-framework facilitator note for three-word-brief-voice must:
  1. Reference the deliberate split with positioning's three-word-brief
  2. Treat the consistency-or-tension between the two answers as a diagnostic output
  3. Warn against collapsing the two surfaces
  4. Distinguish IS (character) from SOUNDS (editorial) registers
  
  The evaluator's Phase Q reads the paragraph for all four. A note that treats three-word-brief-voice as standalone is a finding.

- **Stale-reference grep adapted for the messaging-specific edge case.** The grep covers all prior siblings' identifiers but excludes `three-word` because three-word-brief-voice is a legitimate messaging framework. A separate `three-word` context-aware grep runs with explicit per-hit classification rules: legitimate if the hit names `three-word-brief-voice` anywhere, legitimate if the hit names `three-word-brief` (positioning) inside the IS-vs-SOUNDS-split paragraph, finding if `three-word-brief` appears anywhere else (frontmatter, Boundaries, other facilitator notes, Phase or Element prose). The evaluator reads two-or-three-line context for each hit to classify. This makes the boundary mechanically auditable rather than relying solely on the qualitative IS-vs-SOUNDS-split check.

- **Cross-source schema parity discipline embedded** (same pattern as disc-5-1 and disc-5-2): canonical-source pin in Element 4, evaluator parity grep across all four files now, divergent-key grep against underscore-form variants.

- **Per-framework facilitator notes seeded** with three substantive starting points, generator told to read the framework definition files in full and produce framework-specific prose. The three-word-brief-voice seed is unusually long because the IS-vs-SOUNDS-split discipline needs to land in the prose.

- **Default sequence rationale specified.** storybrand → value-proposition → three-word-brief-voice: storybrand provides narrative spine, value-proposition adds analytical fit, three-word-brief-voice compresses into editorial filter. Parallels prior categories' rationale shape.

## Concerns and risks

The IS-vs-SOUNDS-split is a subtle discipline. A generator producing the three-word-brief-voice facilitator note without referencing the split (treating the framework as standalone) would pass Phase S, P, Po, and basic Phase Q checks; only the task-specific IS-vs-SOUNDS-split check in Phase Q catches it. The prompt is explicit about the four required elements; the static context file is explicit; the evaluator reads for it. Triple defence; risk reduced.

The drift-compounding risk extends to three predecessors now. If discovery-positioning or discovery-audience landed with any divergence from discovery-identity (the prior tasks' evaluators should have caught this, but the disc-5-3 generator is the third check), and disc-5-3 mirrors a divergent sibling, the divergence propagates. The prompt instructs preference for discovery-identity and flagging divergence; the evaluator's parity grep checks all four files.

The trigger-phrase set for messaging is broader than for prior categories ("messaging", "voice", "tone", "narrative", "copywriting") and risks generic-overlap with adjacent concerns. The cluster of framework names provides discrimination. Phase Q evaluates qualitatively.

The framework count for three-word-brief-voice was the subject of the Phase 2 disc-2-4 framework-count decision — it stayed as a distinct framework rather than merging with three-word-brief. The IS-vs-SOUNDS-split discipline in this task is the operational expression of that decision; collapsing the surfaces in the SKILL.md would partially undo the Phase 2 decision.

Generator model choice: `sonnet`. Same reasoning as prior siblings. The IS-vs-SOUNDS-split discipline is non-trivial but the prompt and static context concentrate the load-bearing signal; sonnet is right-sized.

No blocking concerns. The pattern is now thrice-validated (Phase 4 + disc-5-1 + disc-5-2), the static context files concentrate the load-bearing signal including the IS-vs-SOUNDS split, and the evaluator's checks are calibrated for the third-sibling drift-compounding risk plus the messaging-specific split discipline.
