# Session: distilled-principles — wp-component-editor — v1

This session crystallised the Visual category's five prior outputs into four Vignelli-style testable principles under one preamble, absorbing all ten candidate principles queued across the semiotic-positioning, aaker-visual-bridge, visual-spectra, reference-gathering, and pattern-surfacing sessions. The preamble — **"The tool never competes with the user's work"** — is the myth statement's operational form, and the four principles are its *how*. Every principle passed the Vignelli stress-test (a junior-designer test plus a pass and fail example each), every one classified **Logic** under the Bonsiepe substrate (each eliminates a whole category of visual move), and the set sits inside the three-to-five ceiling with no consolidation needed. The stress-test also produced a live finding: the current app's red trash icons are a named violation of Principle 1 — deletion is ambiently the most saturated element on screen — making the principle set's first rejection a real, actionable design decision rather than a hypothetical.

## principle-set

**Preamble: The tool never competes with the user's work.**
The myth ("we create to care for others") operationalised: SEK's chrome recedes so the person's content stands out. Derived from the Elementor rejection (the complete specimen of a tool serving itself) and the myth-layer reading. The four principles below are the four ways the preamble is enforced.

**1. The field is quiet; the moments earn their noise.**
Every channel — colour, shape, type, motion, space — holds a disciplined, quiet field; expression concentrates at the moments where the user acts or needs guiding, and nowhere else.
*Junior-designer test*: point at the loudest element on the screen — is it a moment the user needs right now? If the loudest thing is not the most important thing, fail.
*Pass*: a quiet grey-cream field with one saturated pill CTA at the point of action; Anthropic's article page animating only at the highlight moment.
*Fail*: the current app's red trash icons — deletion is ambiently the loudest element on screen, a destructive action shouting from an otherwise quiet field.
*Rationale*: the direct product of field-and-moments (aaker-visual-bridge), fenced by the semiotic square's not-A corner (performative spectacle) and encoded in every visual-spectra net position.

**2. Guide with many hands, whisper with each.**
Guidance distributes across shape, colour, motion, and space simultaneously, so no single channel ever carries the whole load or has to raise its voice; layering is the smoothing.
*Junior-designer test*: mentally remove one channel (colour, say, or motion). Can the user still find their way? If any single channel carries all the guidance — or must be loud to work — fail.
*Pass*: a section boundary carried by whitespace plus a slight surface shift plus a small radius plus a gentle settle animation — four whispers.
*Fail*: Stripe Press (colour alone signalling newness — sameness kills exploration); iA (contrast alone guiding, forced high, all subtlety lost).
*Rationale*: pattern-surfacing's central synthesis from the anti-reference contrast, with the Rynzhuk layering mechanism (layered motion is calmer than single-property motion) as its motion-scale proof.

**3. Warmth is the material, never the coating.**
The field itself is warm — cream whites, warm greys, honest surfaces — in both light and dark modes; if warmth has to be added on top, the base was wrong.
*Junior-designer test*: strip every accent and image — is the remaining field still warm? If the warmth leaves with the decoration, fail.
*Pass*: cream field and warm greys carrying the register alone; a dark mode built from warm darks.
*Fail*: a pure-white field with an orange banner "adding warmth"; Piccalilli's default-dark cold mode — one brand becoming two different sites.
*Rationale*: warmth-lives-in-the-neutrals (aaker-visual-bridge), the hinoki and kanna adjacents (warmth intrinsic to material; the surface is the material), the Piccalilli rejection, and the 40–45 cool→warm position.

**4. Leave tolerances — the content moves.**
Components accommodate changing content, viewports, and languages without breaking; space is a decision calibrated to comprehension, never residual. The gap is load-bearing.
*Junior-designer test*: double the label length, translate to German, add one more item. Does the composition survive without breaking or truncating meaning? If not, fail.
*Pass*: a field card growing gracefully with a long label; a section staying graspable as fields are added.
*Fail*: a fixed-height component clipping at 120% content; a grid that shatters when an editor writes a real-world title.
*Rationale*: pattern-surfacing's joinery analogy (wood is not still; the craftsman designs for movement), comprehension-calibrated density, and the dense→open axis decider (the user's perception of complexity).

## logic-vs-treatment-tags

All four principles — and the preamble — classify **Logic** under the Bonsiepe substrate: each eliminates a whole category of visual move (ambient noise; single-channel guidance; applied warmth and cold fields; brittle composition). Principle 4 was the classification's one deliberation: it is born from a visual analogy (joinery tolerances), which the substrate associates with Treatment, but its operating mechanism is categorical elimination, so it classifies Logic. All-Logic is the honest result rather than a missed nuance — the set's flexibility deliberately lives a level down, in the treatments already tagged across prior sessions (the 2–4px corner values, gradients-with-purpose, the autumn register, the specific density register numbers, the serif-display direction under test).

## cross-framework-provenance

Principle 1 derives from aaker-visual-bridge's field-and-moments emergence, the semiotic square's not-A corner, and visual-spectra's bimodal field/break schema. Principle 2 derives from pattern-surfacing's anti-contrast synthesis and the Rynzhuk layering mechanism. Principle 3 derives from aaker-visual-bridge's warm-neutral translation, the hinoki and kanna adjacent references, the Piccalilli anti-reference, and the temperature axis position. Principle 4 derives from pattern-surfacing's joinery-tolerance analogy, aaker-visual-bridge's comprehension-density resolution, and visual-spectra's dense→open decider. The preamble derives from the Elementor anti-reference and the myth-layer reading. The quantity ceiling passes: four principles plus a preamble, inside the three-to-five bound, no consolidation needed. Fixed-vs-variable-decomposition reads this artefact directly at its session open.

---

```yaml
questions-deployed:
  - id: non-negotiable-across-all-outputs
    lens: principle-set
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Ten candidates consolidated into four principles plus a preamble; the-tool-never-competes assigned preamble status — the four principles are its how"
  - id: junior-designer-testability
    lens: principle-set
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: null
  - id: principle-pass-fail-example
    lens: principle-set
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Principle 1's fail example is live: the current app's red trash icons — deletion as the loudest ambient element — a real design-change candidate"
  - id: logic-vs-treatment-classification
    lens: logic-vs-treatment-tags
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "All four Logic; principle 4 deliberated (analogy-born but categorically eliminating) — flexibility lives a level down in prior sessions' treatments"
  - id: spectra-bridge-identification
    lens: cross-framework-provenance
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: null
  - id: principle-quantity-ceiling
    lens: cross-framework-provenance
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Four plus preamble — inside the ceiling, no consolidation needed"
lenses-touched:
  - principle-set
  - logic-vs-treatment-tags
  - cross-framework-provenance
logic-treatment-tags:
  - artefact-name: "Preamble — the tool never competes with the user's work"
    tag: logic
    rationale: "The myth statement operationalised; every principle below enforces it. The brand is broken if the chrome outshines the content."
  - artefact-name: "Principle 1 — the field is quiet; the moments earn their noise"
    tag: logic
    rationale: "Eliminates ambient noise as a category; rejects a live current decision (red trash icons) — demonstrably testable."
  - artefact-name: "Principle 2 — guide with many hands, whisper with each"
    tag: logic
    rationale: "Eliminates single-channel guidance in both failure directions (one channel loud, or all channels max)."
  - artefact-name: "Principle 3 — warmth is the material, never the coating"
    tag: logic
    rationale: "Eliminates applied warmth and cold fields in both light and dark modes."
  - artefact-name: "Principle 4 — leave tolerances; the content moves"
    tag: logic
    rationale: "Analogy-born but categorically eliminating: brittle composition is off-brand. The gap is load-bearing."
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "The three words"
  - foundation-section: "Audience"
session-retrospective-notes: "Three carries: (1) fixed-vs-variable-decomposition reads this artefact directly at open — the four Logic principles plus the level-down treatments are its input. (2) The red trash icon is a named live violation of Principle 1 in the current app — a concrete design-change candidate when the System category runs. (3) All four principles are Logic by deliberate structure — the flexibility lives a level down in prior sessions' treatments (corner values, gradients-with-purpose, autumn register, register numbers, serif-display direction)."
re-entry-markers: null
```
