# Predecessor Output and Canonical Source Quotations

This file concentrates the load-bearing content the generator needs to author `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` without re-deriving anything from memory. Each section quotes a canonical source verbatim. The canonical sources, in priority order, are: init File 4 (the brand-foundation schema), praxis review-spec (regeneration-preservation discipline), praxis create-spec (phase-gated dialogue), and the Phase 6 sibling SKILLs (eight-H2 element shape).

Read this file in full before writing the SKILL.md. The quotations below are the authoritative shape for the parts of the deliverable they correspond to. Drift from any of them is a finding the evaluator will surface.

## Canonical Source 1 — init File 4 of 9 (Brand-Foundation Schema)

The brand-foundation document the synthesise-foundation route writes is scaffolded by init at File 4 of 9. The template embeds an opening paragraph and eight H2 sections; "The three words" carries a nested H3 pair (Positioning, Voice). Element 1 of the SKILL.md (Foundation Schema) must mirror this verbatim. The canonical-source pin sentence in Element 1 should read: *"This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding."*

The init template content, quoted verbatim from `.frameworks/discovery/routes/init/SKILL.md` lines 295–367:

```markdown
# Brand foundation: {subject-id}

The brand foundation is the distilled output of the discovery process —
the synthesis across all four categories, produced as a proposal for human
acceptance. Previously approved phrasing survives regenerations so hard-won
language is not lost. Every section carries provenance back to the category
synthesis or syntheses it draws from.

## Brand purpose

The why — why this brand exists, what it is in service of. Drawn primarily
from the identity category synthesis.

## Positioning statement

What the brand stands for in the market, what category it competes in, who
it is for, and what differentiated value it offers. Drawn primarily from the
positioning category synthesis.

## Audience

Who the brand serves — the ideal client, their jobs to be done, the empathy
map, the customer journey shape. Drawn primarily from the audience category
synthesis.

## Core message

The central message the brand communicates to its audience. Drawn primarily
from the messaging category synthesis.

## Brand narrative

The story the brand tells about itself — the arc connecting purpose,
positioning, audience, and message. Integrative across all four categories.

## The three words

Two sibling-distinct sets of three words — kept separate by design so the
brand holds the contrast between what it IS and how it SOUNDS, rather than
collapsing them into a single smoothed statement.

### Positioning

Three words that capture what the brand is and stands for. Drawn from the
positioning category synthesis (the `three-word-brief` framework in
particular).

### Voice

Three words that capture how the brand sounds when it speaks. Drawn from
the messaging category synthesis (the `three-word-brief-voice` framework
in particular). If these diverge sharply from the positioning words, that
divergence is itself a finding — record it in the synthesis rather than
smoothing it.

## Next steps

Concrete next steps the foundation surfaces — open questions still to
resolve, downstream frameworks ready to consume this output, areas where
additional discovery would strengthen the foundation.

## Provenance

Every section above should be traceable to one or more category syntheses.
List the citations here.

- Brand purpose ← `{syntheses/identity.md}`
- Positioning statement ← `{syntheses/positioning.md}`
- Audience ← `{syntheses/audience.md}`
- Core message ← `{syntheses/messaging.md}`
- Brand narrative ← integrative across all four syntheses
- The three words (positioning) ← `{syntheses/positioning.md}`
- The three words (voice) ← `{syntheses/messaging.md}`
```

The eight H2 names, in order: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance. The two H3 names under "The three words", in order: Positioning, Voice. Any rename, reorder, or addition is a finding. The IS-vs-SOUNDS contrast in "The three words" is preserved deliberately by the schema; do not collapse the two H3 subsections into a single section in your SKILL.md's description of the schema.

## Canonical Source 2 — Praxis Review-Spec (Regeneration Preservation)

The synthesise-foundation route's Element 2 (Regeneration Preservation) is anchored on praxis review-spec's update-without-discarding-prior-refinement discipline. Read `.frameworks/praxis/routes/review-spec/SKILL.md` directly for the full pattern. The discipline distils to three rules the SKILL.md's Element 2 must state explicitly:

1. **Propose changes-only against the existing file rather than full replacement.** When a `foundation.md` already exists for the subject, the runtime shifts to update mode. The proposal in Phase 2 is a section-by-section diff against the existing file, not a fresh draft. The user evaluates each section's diff; sections that have not moved against their source synthesis are not re-proposed.

2. **Preserve any section the user has edited unless the source category synthesis has demonstrably moved.** "Demonstrably moved" means the synthesis file's content has changed since the foundation's last write — not just the file's mtime. The Phase 1 load reads each category synthesis and the existing foundation; the Phase 2 proposal compares synthesis content against the section's prior provenance citation. If the synthesis is unchanged but the foundation section was human-edited, the section stays as the human edited it. If the synthesis has moved, the section is a candidate for update — but the user still adjudicates the conflict in Phase 3.

3. **Pause for explicit human adjudication on conflict.** When the proposed regenerated prose conflicts with prior human-edited prose (the synthesis has moved AND the user previously edited the section), the skill surfaces both versions side-by-side and asks the user to choose, edit, or defer. The skill does NOT silently overwrite. It does NOT heuristically reconcile. The pause is a deliberate constraint — heuristic resolution would erase the human's voice and is the failure mode the regeneration-preservation discipline exists to prevent.

The first-run case (no existing foundation) is simpler: Phase 2 produces a full draft proposal, Phase 3 captures human acceptance, edits, or rejection per section, and the foundation is written. The three rules above all reduce to first-run trivialities when no prior file exists.

## Canonical Source 3 — Praxis Create-Spec (Phase Gating)

The phase-gated dialogue convention is praxis create-spec's signature. Each phase ends with the explicit user-approval gate language; do not collapse any gate.

Gate sentence template (use this exact form between phases):

> *"Wait for user to explicitly approve moving forward..."*

The synthesise-foundation flow has three phases: Phase 1 (Load) → Phase 2 (Draft Proposal) → Phase 3 (Human Acceptance and Write). Each phase's closing carries a gate sentence. The Phase 2 → Phase 3 gate is the human-acceptance-before-write discipline's anchor; the other two gates scaffold close-and-resume across long-arc synthesis sessions where the user may need to step away mid-dialogue.

Read `.frameworks/praxis/routes/create-spec/SKILL.md` directly for the full conversational-skill shape with phase gating. The Phase 6 sibling SKILLs (`category-retrospective`, `review-questions`) apply the same convention; their gate sentences are good local references.

## Canonical Source 4 — Phase 6 Sibling Element Shape

The eight-H2 element contract that synthesise-foundation must mirror was established by category-retrospective and refined to clean structure across both Phase 6 skills. The eight H2 sections, in order:

1. Philosophy and Lifecycle Role
2. Context Loading on Startup
3. Pre-init Refusal (synthesise-foundation extends this to Pre-init / Insufficient-syntheses Refusal — the additional branch handles the case where the tree exists but fewer than four category syntheses are present)
4. Phase-Gated Synthesis Flow (synthesise-foundation's three-phase structure, mirroring category-retrospective's three-phase shape)
5. The Three-Element Contract (three H3 subsections beneath this H2)
6. Per-Section Drafting Notes (synthesise-foundation's analogue of category-retrospective's "Per-Category Facilitator Notes" — the section-specific drafting guidance for the eight foundation sections)
7. Boundaries
8. What This Route Does NOT Do

A ninth standalone H2 is a structural drift finding. category-retrospective's iteration 1 added a "History-Field Mandate" H2 as a ninth section; the evaluator caught the structural non-compliance and iteration 2 folded the mandate's content into Element 2. Do not repeat this pattern. Element-level mandates belong inside the relevant element's H3 subsection or its body, not as their own H2.

The frontmatter shape, quoted from category-retrospective's frontmatter as the canonical convention:

```yaml
---
name: synthesise-foundation
description: {one-line description ending with "Triggers on '{phrase}', '{phrase}', ..."}
argument-hint: <subject-id>
user-invocable: true
model: sonnet
effort: max
---
```

The model field is `sonnet` (matches the task default_model in the global tasks index, downscaled from category-retrospective's `opus` because the synthesise-foundation pattern composes well-established sources rather than first-of-kind aggregation work). The effort field stays at `max` because the regeneration-preservation discipline and the cross-source schema parity check warrant the budget.

## Phase 6 Sibling Deviations (Carry-Forward)

category-retrospective (disc-6-1) iteration 1 included a ninth standalone H2 (History-Field Mandate). Iteration 2 folded the mandate's per-mutation-type history templates into Element 2 (Human-Approval Gate), restoring the eight-H2 contract. The evaluator's Phase S structural verification caught the drift; iteration 2 passed cleanly. **Mirror the iteration-2 structure, not iteration 1.** Element-level mandates (regeneration preservation, provenance discipline) belong inside their respective elements, not as standalone H2 sections.

review-questions (disc-6-2) passed iteration 1 cleanly; no carry-forward deviations apply.

The Phase 6 review (disc-6-review) closed APPROVE with no remediation. The lesson `cross-source-schema-parity` was promoted to weight 4 based on Phase 6 evidence (clean parity across two non-sibling-replication skills). This lesson applies directly to synthesise-foundation's Element 1 pin against init File 4 — apply the three-layered defence (prompt directive + static-context verbatim quote + evaluator confirmatory grep), the same defence that held across Phases 4, 5, and 6.

## Notes on Routes.md

`.frameworks/discovery/routes.md` currently carries a stale Status paragraph claiming synthesise-foundation, category-retrospective, and review-questions are "target-only" — this is wrong as of the start of Phase 7 (category-retrospective and review-questions are authored, synthesise-foundation will be after disc-7-1 lands). Updating that paragraph is **disc-7-2's responsibility**. Do not edit routes.md. Do not reference routes.md in your SKILL.md beyond the one-line trigger-phrase convention that mirrors the existing Phase 6 sibling entries.

## Quick Reference — File Paths

For your runtime reads:

- `.frameworks/discovery/routes/init/SKILL.md` — File 4 of 9 lives at lines 290–368 (canonical foundation schema)
- `.frameworks/discovery/routes/category-retrospective/SKILL.md` — eight-H2 element shape; Phase 6 sibling
- `.frameworks/discovery/routes/review-questions/SKILL.md` — eight-H2 element shape; Phase 6 sibling
- `.frameworks/praxis/routes/create-spec/SKILL.md` — phase-gated dialogue with user-approval gates
- `.frameworks/praxis/routes/review-spec/SKILL.md` — regeneration-preservation discipline
- `.frameworks/praxis/routes/compact-lessons/SKILL.md` — multi-phase interactive review with human-approval gate
- `.frameworks/discovery/references/communication-style.md` — prose-over-lists convention
- `.context/praxis/specs/discovery-framework/tasks/disc-6-1/handoffs/generator-result-2.md` — Phase 6 sibling generator handoff (iteration 2, the passing one)
- `.context/praxis/specs/discovery-framework/tasks/disc-6-2/handoffs/generator-result-1.md` — Phase 6 sibling generator handoff
