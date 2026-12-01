# Review Result: disc-2-review (Phase 2 Review)

- **Spec**: discovery-framework
- **Phase**: 2 — Seed question corpus authoring
- **Iteration**: 1 (initial review)
- **Date**: 2026-04-23
- **Reviewer model**: Opus 4.7 (1M context)
- **Implementation tasks covered**: disc-2-1, disc-2-2, disc-2-3, disc-2-4
- **Full review report**: `.context/praxis/specs/discovery-framework/reviews/phase-2-review.md`

## Overall verdict

**Minor issues — proceed to human-decision gate.**

Phase 2's deliverable is structurally sound, disciplined, and ready for Phase 3 pending resolution of two decision gates (both Low severity; neither is a correctness defect). No blocking code findings, lessons, or template-catalogue issues were caught. If the human-decision gate resolves the framework-count decision in favour of Option B or C, review-fix applies a scope-able remediation per disc-2-4's Implementation notes. Otherwise, only a minor spec.md status update is needed.

## Summary of what Phase 2 produced

- 13 framework-definition files under `.frameworks/discovery/templates/frameworks/` (identical section structure: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`)
- 13 per-framework `index.yaml` files under `.frameworks/discovery/templates/questions/<framework-id>/` (identical top-level fields, identical weight_scale literal, correct per-category framework_category values)
- 85 question detail files total (26 + 19 + 20 + 20 across Categories 1/2/3/4; identical section structure: `## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`, no YAML frontmatter)
- All `total_questions` values match on-disk file counts
- All 52 coverage-lenses across 13 frameworks have at least one question (zero empty lenses)
- Every question carries `weight: 2` and `status: active`; every question has a `- source:` line naming a specific author and work

## Confirmatory sweeps

- **Portability grep** (layer-3 of three-layered-portability-discipline): four matches, all "Peter Docker" (co-author surname on Sinek's "Find Your Why"). Zero true project-identifier leakage. False positive confirmed in disc-2-1 Deviations.
- **Generic-attribution grep** (spec-assumption-verification layer-3): zero matches. The one historical violation ("JTBD community" in `jtbd-statement-draft.md`'s Purpose) was caught by disc-2-2 evaluator iteration 1 and fixed cleanly in iteration 2 (file also renamed to `draft-the-jtbd-statement.md`).
- **Empty-lens audit**: zero empty lenses across all 13 frameworks (52 lenses total).
- **Schema parity**: four-way parity holds (one index.yaml per category spot-compared: ikigai/dunford-positioning/empathy-map/storybrand). Identical top-level fields, identical weight_scale, correct framework_category per category.
- **Source-citation spot-checks**: 32 aggregated across the four evaluator handoffs (8 + 6 + 9 + 9), zero implausible citations.
- **Scope containment**: in-scope paths only (`.frameworks/discovery/templates/**`, spec task folders, progress sessions, tasks/index.yaml). Pre-existing template updates and future-plans edits traced to `d5177de9 [disc]: chore - Create task folders for discovery-framework phase 2` — not Phase 2 implementation surface.

## Findings

- **F1 (Low, decision-gate)** — Framework-count decision pending. Option A (13 frameworks), Option B (merge `three-word-brief-voice` into `three-word-brief` → 12 frameworks), or Option C (retire `three-word-brief-voice` → 12 frameworks). **Reviewer endorses Option B** (same as disc-2-4's generator recommendation): strongest argument is that Handley's "Everybody Writes" treats the three-word practice as one unified exercise with both character and editorial outputs; merge is more faithful to primary sources than two near-identically-named frameworks. Per-option file-level remediation scopes are specified in `tasks/disc-2-4/handoffs/generator-result-1.md` Implementation Notes (lines 210–230).
- **F2 (Low, decision-gate)** — Accept `three-word-brief` multi-source synthesis (Neumeier/Luntz/Handley) or demand consolidation. **Reviewer accepts** the synthesis: Matthew Luhn and Ze Frank were researched with documented research steps and ruled out (Luhn scope mismatch; Ze Frank no retrievable primary source); Handley was surfaced as an alternative; all three remaining sources contribute distinct value.

**Severity tally**: 0 Critical, 0 High, 0 Medium, 2 Low. Both Lows are decision gates, not correctness defects.

## Decisions queued for human-decision gate

Four gates per the review prompt (three standard + one phase-specific):

### Gate 1 — Code findings

**Nothing to resolve.** No code findings of any severity were raised. F1 and F2 are decision gates, not code defects; they are queued as gates 3 and 4 below.

### Gate 2 — Lessons

No immediate lesson weight changes proposed. Signal observations for later review:

- `spec-assumption-verification` (weight 3): held at corpus scale across 4 tasks and ~85 question files with zero implausible citations. Weight 3 (established) appropriate.
- `three-layered-portability-discipline` (weight 3): held at corpus scale with zero true violations across ~98 files. Phase 2 is "same framework type, larger surface" — not yet evidence for weight 4 promotion (`core` requires application in a fundamentally different framework type).
- `two-pass-acceptance-audit` (weight 2): earned its weight in Phase 2 — Pass 2 caught the "Peter Docker" false positive and the "JTBD community" phrase that Pass 1 reading alone would have accepted. Flag for weight 2 → 3 promotion consideration after Phase 3/4 also exercise it.
- **Potential new lesson**: "Cross-category schema-parity enforcement via Predecessor Output runtime read" — the pattern of directing each sibling-task generator to read the prior sibling's handoff + at least one predecessor file at runtime before drafting. Four-task sequential application with zero schema drift. Candidate for new lesson at weight 2 (repeated). Human may approve/defer.

### Gate 3 — Template catalogue

Two identical customisations across all four implementation tasks are candidates for promotion:

1. **Acceptance Reasoning enumeration requirement** in generator prompts — absorb into `generator/skill-implementation.md` as a content-authoring-specific subsection or a first-class pointer to the `two-pass-acceptance-audit` lesson.
2. **Predecessor Output section with runtime-read pattern** — absorb into `generator/skill-implementation.md` as a "when the task depends on a sibling task's output, do X" subsection.

Confirmation that `evaluator/prompt-markdown-only.md` already carries the conditional Phase C and Phase A activation; the conditional mechanism worked without per-task re-adaptation. No further promotion needed there.

Human may approve/defer either promotion.

### Gate 4 — Framework-count decision (phase-2-specific)

Resolve **F1**: Option A (13), Option B (12, merge — reviewer recommendation), or Option C (12, retire). Per-option file-level remediation is scoped in `tasks/disc-2-4/handoffs/generator-result-1.md` Implementation Notes. If Option A: only `spec.md` needs a "12 frameworks" → "13 frameworks" update. If Option B: migrate 5 voice questions + 3 coverage lenses into `three-word-brief/`, delete `three-word-brief-voice/` and `three-word-brief-voice.md`, extend `three-word-brief.md` Purpose/Coverage/Facilitator/Sources. If Option C: delete the directory and framework-definition, add facilitator note to `storybrand.md`.

Reviewer also queues **F2** implicitly with this gate: if Option B or C resolves F1, the `three-word-brief` multi-source synthesis question is moot (Handley's content-voice practice becomes canonical in the merged framework under Option B). If Option A is chosen, F2 still needs explicit accept/demand-consolidation resolution.

## Assumption Validation Log recommendation

Phase 2 exercises **A5** ("Web-researched seed questions usable with light adaptation").

**Recommended status: Refined.**

Web research produced usable seeds with light adaptation for 11 of 13 frameworks (strong canonical authors). For 2 of 13 (`three-word-brief` and `three-word-brief-voice`), the assumption holds only with heavier adaptation: the generator actively researched multiple candidate sources, ruled some out with documented research steps, and accepted convergent-practice synthesis rather than a single canonical text. The refinement qualification: "usable for frameworks with strong canonical authors, thinner for composite or voice-adjacent frameworks."

Documentation step applies the update to `spec.md`'s Assumption Validation Log.

## Next steps

1. **Human-decision step** consumes this handoff. Gates 1 (nothing), 2 (weight observations only, likely defer), 3 (two template-promotion candidates), 4 (framework-count decision + F2 confirmation).
2. **Review-fix step** runs iff Gate 4 resolves to Option B or Option C. Per-option remediation is in `disc-2-4`'s handoff.
3. **Documentation step** records human-decision outcomes, applies A5 status update to `spec.md`, writes progress session, marks `disc-2-review` passed in `tasks/index.yaml`.

The full analysis (confirmatory sweeps, per-task assessments, process observations, template evolution, lesson candidates) is in `.context/praxis/specs/discovery-framework/reviews/phase-2-review.md`.
