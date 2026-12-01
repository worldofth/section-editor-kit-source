# Session: aaker-visual-bridge — wp-component-editor — v1

This session translated the committed Aaker profile — **Competence primary, Sincerity (down-to-earth) secondary** — into concrete visual qualities across the framework's four channels: colour, shape, type, and density. It was a translation session, not a discovery session: the aaker-dimensions artefact's visual-bridge-handoff supplied the starting positions, and the work here confirmed, sharpened, or resolved each one — including the one item that artefact had logged provisional (rounded corners, now resolved to a 2–4px ease with pill buttons at interaction moments). The session's emergent finding is a cross-channel rule the subject never stated as a rule but enacted in every channel: **field-and-moments** — a quiet, disciplined field (warm neutrals, small corner eases, strict geometric body type, structured spacing) with warmth and expression concentrated at the moments where the user acts (saturated accents at CTAs, pill-shaped buttons, display-type character, guiding motion). This is the aaker-visual-bridge expression of the semiotic square's disciplined+warm quadrant: the discipline is the field, the warmth is the moments. All six corpus questions were deployed and all four lenses touched.

## dimension-to-colour

The handoff's temperature direction — cool-neutral base deliberately warmed a step — was confirmed without adjustment, and the session made it operational: **the warmth lives in the neutrals**. Creams stand in for pure whites and warm greys carry the neutral range, so the 80% field (per the semiotic session's colour-restraint treatment) reads grounded rather than clinical even though its structure is pure Competence. On saturation, the subject resolved the apparent tension between Competence restraint and the need for contrast: strong contrast is a requirement — for legibility, accessibility, and guiding the eye — so moments of higher saturation are not a violation of the restraint but in service of it, provided they are intentional. Saturation stays controlled in the field and spikes at accents, the colour twin of the semiotic session's "animation guides, never performs."

The palette-role architecture arrived more fully formed than the question demanded: **primary carries the call to action; secondary highlights information; a tertiary is held in reserve for additional contrast; surface colours are desaturated derivatives of the saturated roles**, used for backgrounds and large areas so colour can be assigned at scale without breaking either the restraint or WCAG contrast pairings. Every colour has a job; nothing is decorative — the KISS through-line applied to a palette. This role-based structure effectively pre-drafts the input the colour-system framework will formalise in the System category.

## dimension-to-shape

The provisional rounded-corners lean from aaker-dimensions came due in this lens and resolved with more precision than the original: **rounded corners confirmed, calibrated small — 2–4px** — grounded in the current app design, where small eases allow compactness while still reading humane. Pill-shaped buttons are the sanctioned exception: maximum roundness reserved for interactive moments, the shape-channel expression of the same field-and-moments rule the colour channel established. The overall vocabulary is **geometric-grounded** — clear, easy to read, aligned — carrying the precision while the small eases carry the softening.

The per-surface probe returned a consistent mandate rather than a principled split: **iconography follows UI** (clarity and understandability govern; icons inherit the same geometric register), and any illustration or imagery framing uses the same geometric-grounded vocabulary. One vocabulary, all surfaces — no per-surface incoherence for the System category to manage.

## dimension-to-type

The register committed cold, and deliberately so: **cold geometric sans over humanist, because the goal of type is clarity — type does not carry the warmth**. The warmth budget is already spent in the neutrals, the corner eases, and the interaction moments, which frees type to be the purest expression of the Competence dimension. The one sanctioned inflection: display/titles may take slightly more humanist character, but body copy never does — field-and-moments a third time, with body copy as the strict field and display as the permitted moment. Editorial serif and thin/elegant/luxury registers remain excluded per the handoff (they read Sophistication, which the personality excludes).

Weight range was committed as logic-with-deferred-values: the Competence discipline of a controlled range topping out around medium is accepted in principle, but the subject correctly refused to commit values sight-unseen — whether medium separates legibly from regular depends on the specific typeface and how it renders on screen, and if the separation fails, legibility loses. The directional constraint stands; the instrument decides the numbers. This produces an explicit downstream handoff: **reference-gathering should include two to three geometric sans exemplars at real UI sizes** so the weight discipline can be pressure-tested against actual rendering before typography-system commits final values.

## dimension-to-density

The density mandate committed as a **principled split with a named invariant**. The editor interface runs content-dense with strong whitespace used to enforce groupings; marketing surfaces run looser and more spaced, letting messaging sit without distraction. Two arenas, two treatments, chosen by use and purpose — and the invariant that survives the flex is that **whitespace is always doing semantic work, never residual**: grouping in the app, focus in marketing. Space is a decision — the intentionality master-value in its fourth channel.

The secondary-dimension tension question produced the session's deepest resolution. The classical Competence-vs-Sincerity density tension (compact-efficient vs roomy-approachable) dissolves in SEK's context because both converge on the same target: **the user's comprehension**. Editor density is calibrated between two failure modes — the overwhelm of an endless scroll (the feeling of never finishing) and the clutter of undifferentiated fields — with the target of keeping most fields within a single window so the user can grasp the whole. Compactness here is not efficiency; it is care. Giving the user room for understanding *is* the down-to-earth warmth, expressed spatially — with colour, motion, and copy reinforcing a warmth that is already structural. The resolution logic for the System category: **density calibrated to comprehension, per surface** — graspable-whole in the editor, message-focus in marketing — not a compromise average.

## Translation table — the handoff artefact

The mapping visual-spectra and reference-gathering consume at their session opens:

| Channel | Competence (primary) supplies | Sincerity / down-to-earth (secondary) supplies | Committed direction |
|---|---|---|---|
| **Colour** | Cool-neutral base; controlled saturation; role-based assignment (nothing decorative) | Warmth in the neutrals: creams over pure white, warm greys | Primary=CTA, secondary=information, tertiary=reserve; saturated accents only as intentional moments; surface colours as desaturated derivatives for accessible large-area use |
| **Shape** | Geometric, aligned, grid-honest forms; clarity | Small humane eases | 2–4px corner radius across UI and iconography; pill buttons at interaction moments; one vocabulary across all surfaces |
| **Type** | Cold geometric sans; honest hierarchy; controlled weight range (~regular–medium, pending rendering tests) | Display-only humanist inflection permitted; never body | Clarity over warmth — type does not carry the warmth; no editorial serif, no thin/luxury registers; exemplars due at reference-gathering |
| **Density** | Structured, calm; whitespace as semantic tool | Room for understanding as spatial care | Principled split: editor = comprehension-dense (graspable whole in one window), marketing = generous (message focus); whitespace never residual |

The cross-channel rule binding the table together: **field-and-moments** — the field is disciplined and quiet in every channel; warmth and expression concentrate at the moments where the user acts. This is the operational form of the semiotic square's disciplined+warm claim and a strong candidate organising principle for distilled-principles.

---

```yaml
questions-deployed:
  - id: primary-dimension-colour-translation
    lens: dimension-to-colour
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Role-based palette architecture arrived pre-formed (primary=CTA, secondary=info, tertiary=reserve, desaturated surface derivatives) — pre-drafts the colour-system session's input"
  - id: off-brand-visual-failure-analysis
    lens: dimension-to-colour
    user-depth-flag: false
    confidence-on-answer: medium
    follow-up-emerged: "Skipped as primary anchor — the positive translation was already specific enough that the rejected-artefact probe was offered and declined"
  - id: dimension-shape-vocabulary
    lens: dimension-to-shape
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Per-surface probe: iconography follows UI; imagery uses the same geometric-grounded vocabulary — consistent mandate, no split"
  - id: typographic-register-from-dimension
    lens: dimension-to-type
    user-depth-flag: true
    confidence-on-answer: medium
    follow-up-emerged: "Weight values deferred to real rendering — reference-gathering must include 2–3 geometric sans exemplars at UI sizes to test regular/medium separation"
  - id: layout-density-from-dimension
    lens: dimension-to-density
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Invariant named: whitespace always semantic, never residual — grouping in the app, focus in marketing"
  - id: secondary-dimension-visual-tension
    lens: dimension-to-density
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Tension dissolved rather than managed: Competence density and Sincerity warmth converge on user comprehension — graspable-whole-in-one-window as spatial care"
lenses-touched:
  - dimension-to-colour
  - dimension-to-shape
  - dimension-to-type
  - dimension-to-density
logic-treatment-tags:
  - artefact-name: "Warmth lives in the neutrals (creams over pure white, warm greys)"
    tag: logic
    rationale: "Operationalises 'warmed a step' — the field must never read clinical; removing the warm neutrals breaks the grounded register."
  - artefact-name: "Role-based palette — every colour has an assigned job"
    tag: logic
    rationale: "Primary=CTA, secondary=information, tertiary=reserve; nothing decorative. The KISS through-line applied to colour."
  - artefact-name: "Saturation spikes only at intentional accent moments"
    tag: logic
    rationale: "Contrast serves legibility, accessibility, and guidance — never attention-grabbing for its own sake. The colour twin of 'animation guides, never performs'."
  - artefact-name: "Desaturated surface derivatives for large areas"
    tag: treatment
    rationale: "A technique in service of the restraint and contrast rules, not a rule itself — the colour-system session may implement it differently."
  - artefact-name: "Geometric-grounded shape vocabulary across all surfaces"
    tag: logic
    rationale: "One vocabulary for UI, iconography, and imagery framing — clarity and groundedness govern form everywhere."
  - artefact-name: "2–4px corner ease + pill buttons at interaction moments"
    tag: treatment
    rationale: "Confirmed lean resolving the aaker-dimensions provisional, but the values get pressure-tested when the System category commits shape tokens."
  - artefact-name: "Field-and-moments"
    tag: logic
    rationale: "Quiet disciplined field; warmth and expression concentrate where the user acts. Emerged independently in colour, shape, and type — a cross-channel brand rule, the operational form of disciplined+warm."
  - artefact-name: "Cold geometric sans; type carries clarity, not warmth; humanist inflection display-only"
    tag: logic
    rationale: "The warmth budget is spent elsewhere; body copy is the strict field. Editorial serif and thin/luxury registers remain excluded."
  - artefact-name: "Controlled weight range topping out ~medium"
    tag: treatment
    rationale: "Instrument-dependent — if medium fails to separate from regular at render, legibility wins; final values committed at typography-system after exemplar testing."
  - artefact-name: "Whitespace always semantic, never residual"
    tag: logic
    rationale: "Space is a decision in every register — grouping in the editor, focus in marketing; density is never a residual variable."
  - artefact-name: "Comprehension-calibrated density"
    tag: logic
    rationale: "Editor density targets the graspable whole (between endless-scroll overwhelm and undifferentiated clutter); marketing targets message focus. Density resolves to the user's comprehension, not to a compromise average."
provenance-citations:
  - foundation-section: "The three words"
  - foundation-section: "Audience"
session-retrospective-notes: "Three carries: (1) reference-gathering must include type exemplars — 2–3 geometric sans candidates at real UI sizes, testing regular/medium weight separation before typography-system commits values. (2) Field-and-moments surfaced independently across colour, shape, and type — strong candidate organising principle when distilled-principles runs. (3) The comprehension-density insight — density calibrated to grasping the whole in one window, warmth as structural rather than applied — carries into spacing-shape-motion."
re-entry-markers: null
```
