# Research: Composition-Diagram Catalogue as Precedent for Audit-Categories

Conducted during create-spec Phase 2 for the `audit-route` spec. Investigates the composition-diagram pattern to inform the audit-categories catalogue shape.

## Catalogue structure observed

`composition-diagram.md` is 716 lines organised as: catalogue philosophy → pipeline types → generator templates (27 entries) → evaluator templates (4 variants) → documentation templates (2 variants) → review task composition → template reference list.

Per-template fields:
- Template path (e.g., `generator/skill-implementation.md`)
- One-sentence purpose
- "What it contains" — paragraph detailing patterns embedded
- "Suited for" — bulleted list of task archetypes
- "Examples" — 2–4 concrete cited examples (e.g., "the pa-9-5 archetype")
- "Selection guidance" — explicit decision criteria distinguishing this template from siblings

The opening philosophy is load-bearing: *"Templates are reference material and inspiration… not a rigid decision algorithm."*

## Consumer pattern

`create-next-taskss/SKILL.md` reads the catalogue as advisory not binding:
> "Read the relevant sections of `.context/praxis/templates/composition-diagram.md` to understand what each template offers. Then make a considered judgement: Adapting / Combining / Departing."

The SKILL explicitly authorises departing when no template fits, with a follow-up to propose a catalogue addition.

Growth signal:
> "If you find yourself writing similar prompt structures for 3+ tasks in this phase or across phases, propose a new catalogue pattern."

## Catalogue evolution path

`phase-review.md` Section 3 ("Template Catalogue Recommendations") proposes additions/modifications/deprecations.
`review-fix.md` lines 99–139 ("Apply Template Catalogue Changes") executes the changes:
- New template files: add subsection under appropriate category, explain content, name 2+ examples, add reference-list entry
- Renamed/moved files: update paths throughout
- Removed files: delete subsection entirely
- **Crucially**: update `composition-diagram.md` whenever any template is created/renamed/removed: *"Otherwise the new/changed template will never be selected by `create-next-taskss` and the change is effectively dead."*

## Strengths to mirror

- Judgement-first framing — opening rejects mechanical selection
- Worked examples anchored to real execution (cite spec/phase IDs)
- Sibling disambiguation prose (selection guidance for closely related templates)
- "What it contains" sections quote discipline verbatim
- Inline customisation history — "As of [phase-review-update]: the template also includes…"

## Weaknesses to avoid

- 716-line length is unwieldy
- Inheritance chains (kitchen-sink → multi-layer → spec) are cognitively expensive; reader must mentally compose three nested templates
- Some examples cite spec/phase IDs without context for new readers

## Audit-categories specific fields beyond composition-diagram

Composition-diagram entries describe **task shape and execution approach**. Audit-categories entries describe **what is looked for and how**. Additional fields needed:

- **Failure severity** — guides triage (composition-diagram doesn't need this; categories do)
- **Pre-flight check / applicability constraints** — environmental dependencies (e.g., "requires WordPress site running")
- **Timeout/budget per unit** — recon's scope estimation
- **Explicit exclusions** — which files this category skips (avoids false positives)
- **Deterministic pre-filter** — command(s) producing candidate set, or `none`
- **Do NOT flag list** — negative-instruction list (the highest-leverage anti-noise mechanism from prior art)
- **Lesson references** — `.context/praxis/lessons/` entries that informed this category

## Recommendation

Mirror composition-diagram's structure (judgement-first preamble, per-entry "what it looks for / suited for / examples / prompt fragment", growth path through audit-fix recommendations).

Avoid composition-diagram's verbosity: aim for 200-line catalogue index covering 14 categories, with each detail file self-contained (no inheritance chains). Each detail file is short — under ~80 lines — focused on the category's specific scope, pre-filter, exemplars, and prompt fragment.

Add audit-specific fields (failure severity, applicability, pre-filter, exclusions, do-NOT-flag, lesson references) to the per-entry frontmatter and required sections.

Establish a growth path identical to composition-diagram's: phase-review's Section 3 surfaces catalogue recommendations, review-fix applies them. v1 doesn't ship a separate audit-fix route; the overview's Section 3 feeds manual catalogue evolution until practice surfaces a need for automation.
