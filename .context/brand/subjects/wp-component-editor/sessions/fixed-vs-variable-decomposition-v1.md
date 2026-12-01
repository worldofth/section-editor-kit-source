# Session: fixed-vs-variable-decomposition — wp-component-editor — v1

This session decomposed the distilled-principles output — and the level-down treatments accumulated across the visual category — into seven invariants and seven parameterised rules with named ranges and conditions, then translated both sets into an AI-applicability map. The structural insight organising the decomposition: **the principles' tests are the invariants; the numbers inside them are the parameters.** Five of the seven invariants are evaluation procedures rather than frozen values, which answers the over-invariant challenge — tests don't brittle an identity the way hard-coded values do. The session produced two refinements beyond straight tagging: the scroll-ownership rewording of the motion invariant (motion may respond to scroll — triggered or timeline-scrubbed — but may never take the scroll from the user or hold content hostage), and the session's most forward-loaded finding, the **concentric-corner rule** — inner radius = outer radius − inset — SEK's first Hübner-style parameterisation, where the relationship is invariant and the values derive. Alongside it, spacing and radius were committed to one shared 8-based even scale. Token-architecture inherits both as pre-committed grammar.

## invariant-principles

Seven invariants, enforced without exception:

- **I1 — The tool never competes with the user's work.** The preamble; every other invariant is one of its enforcement surfaces.
- **I2 — The loudest element on screen must be the most important thing right now.** Principle 1's test, applied per surface.
- **I3 — No single channel carries all guidance; no channel must be loud to work.** Principle 2's test, applied in both failure directions.
- **I4 — The field is warm with all accents stripped, in light and dark mode.** Principle 3's test; mechanically lintable at token level.
- **I5 — Composition survives content growth.** Principle 4's test: 2× label length, +1 item, longer locale — nothing clips, breaks, or truncates meaning.
- **I6 — Accent hues never reach amber/orange; the warmth ceiling holds.** A parameter *bound*, hence fixed. Annotated at the subject's instruction: the ceiling guards only the warm boundary — **cold accents are explicitly permitted** (cyans, lilacs against a warm grey), because warm-against-cold is itself a form of highlight contrast. The invariant guards against being too warm; it implicitly sanctions select cold colours.
- **I7 — Motion may respond to scroll; it may never take the scroll away from the user or hold content hostage.** Reworded mid-session: the facilitator's first draft ("no scroll-gating") drew the line in the wrong place. Scroll-*triggered* animation (firing at a scroll point) and scroll-*driven* animation (timeline scrubbed by scroll position) are both sanctioned because the user owns the timeline in each. What the Elementor rejection actually names is scroll-*hijacking* — content withheld until an animation completes, or the scroll doing something other than scrolling. User drives = fine; user is driven = fail. Layered-motion and never-obstruct remain inside this invariant.

The over-invariant challenge, answered: seven exceeds MIT Media Lab's canonical one, but five of the seven are tests rather than values — evaluation procedures that adapt to any surface — and only I6 and I7 freeze content rules. The identity stays generative under this set.

## parameterised-principles

Seven parameters with named ranges and conditions:

- **V1 — Corner radius as a system.** Rebuilt mid-session from a flat token list into scale-plus-function. Scale: even values only from the 8-based scale (2 = 0.25×8, 4, 8, …) — no 3, no odd steps. Nesting rule: **concentric corners — inner radius = outer radius − inset** (outer 30, padded 10 → inner 20; at SEK's compact scale: outer 8, gap 4 → inner 4) — optically concentric rather than value-matched. Pill reserved for interactive moments. Current working values stay compact (2–4 territory); the rule scales if the system grows.
- **V2 — Break budget.** Warm/saturated breaks claim up to ~20% of any surface; condition: CTAs, information highlights, guidance moments.
- **V3 — Field temperature.** Cream ↔ warm-grey band (net 40–45 cool→warm); per surface; never pure white, never cold dark.
- **V4 — Density register.** Editor/docs ~40, marketing 65–70 on dense→open; selected by the user's perception of complexity.
- **V5 — Motion composition.** ≥2 braided properties; durations and easings deferred to spacing-shape-motion; condition: guiding and delight moments only, inside I7's scroll-ownership rule.
- **V6 — Gradients.** Subtle directional or area-lift; only with named purpose.
- **V7 — Type register.** Serif-display + sans-body direction under test at typography-system; weights ≤ ~medium pending rendering; display may carry character, body never.

## ai-applicability-map

**Invariants → hard enforcement.** I1–I3 and I5 express as system-prompt rules with their junior-designer tests as the evaluation procedure: "Before emitting a layout: identify the visually loudest element; if it is not the highest-priority action or information on this surface, revise" (I2); "simulate removing colour, then motion; if guidance collapses either time, add a channel or quiet the loud one" (I3); "render with 2× label length and +1 item; reject any clipping or meaning-truncation" (I5). I4 expresses as a token-level constraint plus lint policy: no pure #fff/#000 surfaces; every surface token carries warm bias in both schemes — mechanically lintable. I6 expresses as a token guard: accent hue ranges exclude the amber/orange band; cold accent hues (cyan, lilac) whitelisted against warm fields. I7 expresses as a motion lint: animations ≥2 braided properties, scroll responds only to the user, no content held hostage, no autoplay spectacle.

**Parameters → soft constraints with override conditions.** V1–V4 and V6 express as design tokens with bounded ranges: the radius scale-plus-function, break-budget as a documented ≤20% per-surface guideline, the temperature band as the neutral palette itself, density as two named spacing registers selected by surface type, gradients as a purposeful-use pattern. V5 and V7 are deferred-binding constraints: motion values and the type register resolve at their System-category sessions; until then an AI treats them as propose-don't-commit.

---

```yaml
questions-deployed:
  - id: invariant-identification
    lens: invariant-principles
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Tests-are-invariant / numbers-are-parameters adopted as the organising decomposition"
  - id: over-invariant-challenge
    lens: invariant-principles
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Seven invariants defended: five are evaluation procedures, only two freeze content rules (I6, I7)"
  - id: parameterised-range-specification
    lens: parameterised-principles
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "V1 rebuilt from flat token list to scale-plus-function: 8-based even scale + concentric-corner rule (inner = outer − inset); I6 annotated with the cold-accent permission"
  - id: ai-system-prompt-rule-derivation
    lens: ai-applicability-map
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "I7 reworded on user correction: scroll-triggered and scroll-driven motion sanctioned — the invariant targets scroll hijacking, not scroll response"
  - id: parameter-space-ai-constraint
    lens: ai-applicability-map
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "V5/V7 expressed as deferred-binding constraints — propose-don't-commit until spacing-shape-motion and typography-system run"
lenses-touched:
  - invariant-principles
  - parameterised-principles
  - ai-applicability-map
logic-treatment-tags:
  - artefact-name: "The seven-invariant set (I1–I7)"
    tag: logic
    rationale: "Hard constraints enforced without exception; five are evaluation procedures, I6/I7 the two frozen content rules — including the scroll-ownership rewording."
  - artefact-name: "Concentric-corner rule (inner radius = outer radius − inset)"
    tag: logic
    rationale: "The relationship is invariant, the values derive — SEK's first Hübner-style parameterisation; mismatched nested radii are rejectable by formula."
  - artefact-name: "Shared 8-based even scale for spacing and radius"
    tag: logic
    rationale: "Even values only (2, 4, 8, …), no odd steps; the grammar token-architecture inherits for both spacing and radius tokens."
  - artefact-name: "Cold-accent permission (cyans, lilacs against warm fields)"
    tag: treatment
    rationale: "Explicitly sanctioned as highlight contrast — permitted, never required; the warmth ceiling guards only the warm boundary."
  - artefact-name: "Parameter-space table V1–V7"
    tag: treatment
    rationale: "Governed variation by definition — each parameter carries its range and condition; variation inside the bounds is free."
  - artefact-name: "Deferred bindings (motion values; type register)"
    tag: treatment
    rationale: "Propose-don't-commit until spacing-shape-motion and typography-system resolve them; the deferral itself is the constraint."
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "The three words"
session-retrospective-notes: "Four carries: (1) token-architecture inherits the 8-based even scale and the concentric-corner function as pre-committed grammar. (2) The AI-applicability map is ready for direct embedding when synthesise-system compiles the bundle. (3) Scroll-triggered and scroll-driven motion are sanctioned — spacing-shape-motion defines easing/duration ranges inside that permission. (4) The sequential visual pipeline is complete; only the two cross-cutting checks (sensorial-coherence, inclusive-inputs) remain in the category."
re-entry-markers: null
```
