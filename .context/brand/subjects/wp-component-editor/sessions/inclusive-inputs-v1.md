# Session: inclusive-inputs — wp-component-editor — v1

This session fed the Microsoft IDT principles into the visual direction as constraints and closed the visual category — the ninth of nine frameworks. It ran deliberately lean: the subject already builds to WCAG, and much of the direction had inclusion structurally embedded before this session named it (accessible contrast pairing inside the palette-role architecture, reduced-motion at the behaviour-contract level, comprehension-density as a cognitive-load discipline, Principle 2's channel-removal test as colour-independence). The session's genuinely new commitments are three: the **target-size constraint with whitespace counted into the hit area** (~32px working standard, 24px hard floor — compact to the eye, generous to the hand), **focus-as-moment via `:focus-visible`** (the designed focus indicator appears for keyboard and assistive-tech users and stays out of the pointer flow), and the **keyboard-first framing** whose solve-for-one extension is that keyboard-first is power-user-first. The subject's own calibration of the session — "mostly covered by following WCAG 2.2 / incoming WCAG 3" — is recorded as the honest register: this framework's value here was weaving the floor into the direction rather than discovering it.

## exclusion-mapping

Six direction decisions mapped, with verdicts. The **warm cream/warm-grey field** excludes low-vision users if the warm neutrals compress text contrast (cream-on-cream helper text is the classic failure) — resolvable, and resolved by baking the contrast minimum into the neutral ramp itself. **Colour-guided accents** exclude colour-blind users if colour ever guides alone — already resolved structurally: Principle 2's channel-removal test is the colour-blindness constraint, now named as such. **Motion-guided attention** excludes vestibular-disorder and motion-sensitive users — half resolved by the reduced-motion rule (durations to 1ms, events preserved); the open half closed this session: guidance must survive motion removal, with every motion cue carrying a static equivalent in hierarchy, colour, or space. **Editor comprehension-density** could exclude cognitively fatigued users, ADHD users, and novices — largely resolved by design, since graspable-whole is a cognitive-load constraint and the wayfinding requirement covers the memory dimension. **Compact UI** excludes motor-impaired and situational-touch users if compactness shrinks hit targets — the session's one genuinely open tension, resolved by separating the visual footprint from the interactive footprint. **Serif display + jargon-when-precise voice** partially excludes dyslexic and lower-reading-level readers — mitigated by display-only serif (body stays clean sans) and the voice rule that jargon must point more precisely than its plain alternative.

## idt-constraints

**Contrast: WCAG 2.2 AA as the floor** — 4.5:1 text, 3:1 UI components — woven into the neutral ramp and accent pairings at palette-design time rather than audited after; WCAG 3 tracked as it stabilises. The surface-derivative palette move (desaturated large-area colours) already anticipates compliant pairings.

**Targets: ~32px working standard, 24px hard floor** (the WCAG 2.2 target-size minimum), with whitespace counted into the hit area — the subject's own practice, now committed: visual compactness and interactive generosity are separable, so the editor stays dense to the eye while every drag handle, chevron, and icon stays generous to the hand.

**Keyboard: everything operable by keyboard.** And the brand-flavoured refinement: **the focus indicator is an earned moment, delivered via `:focus-visible`** — keyboard and assistive-tech users get a designed focus state carrying CTA-grade care; pointer users keep the hover → click → done rhythm without a lingering ring they didn't ask for. Principle 1 applied with per-input-modality precision: the moment appears for the audience that earns it.

**Motion tolerance:** the reduced-motion rule plus guidance-survives-motion-removal, both now constraint-named.

**Cognitive load:** graspable-whole density and the wayfinding requirement, recognised as the IDT cognition constraints they already were.

## solve-for-one-extensions

The cleanest solve-for-one case is the **keyboard-only user**: solving for motor impairment yields keyboard-first editing, which extends directly to power users who live on the keyboard by preference — one constraint serving the most excluded and the most demanding user simultaneously. Candidate principle recorded: **keyboard-first is power-user-first.** The target-size constraint extends the same way: generous hit areas serve motor-impaired users first and every hurried, coffee-holding, trackpad-on-a-train user after them. Both are the myth statement — we create to care for others — expressed as constraint arithmetic.

Constraint routing onward: contrast-in-ramp to colour-system; targets, keyboard, and focus-visible to components-and-rules; motion tolerance to spacing-shape-motion.

---

```yaml
questions-deployed:
  - id: visual-decision-exclusion-mapping
    lens: exclusion-mapping
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Six decisions mapped; the one open tension (compactness vs hit targets) resolved by separating visual from interactive footprint"
  - id: colour-contrast-direction-constraint
    lens: idt-constraints
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "WCAG 2.2 AA floor baked into the neutral ramp; cream-on-cream helper text named as the watch-item; WCAG 3 tracked"
  - id: motion-tolerance-boundary
    lens: idt-constraints
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Guidance-survives-motion-removal closed the open half of the motion constraint"
  - id: cognitive-load-discipline-as-constraint
    lens: idt-constraints
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Graspable-whole and wayfinding recognised as pre-existing IDT cognition constraints"
  - id: exclusion-source-for-extension
    lens: solve-for-one-extensions
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Keyboard-only user as the solve-for-one case; focus-visible refinement emerged here — designed focus for keyboard/AT, none imposed on pointer flow"
  - id: solve-for-one-principle-candidate
    lens: solve-for-one-extensions
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Keyboard-first is power-user-first recorded as the candidate principle"
lenses-touched:
  - exclusion-mapping
  - idt-constraints
  - solve-for-one-extensions
logic-treatment-tags:
  - artefact-name: "WCAG 2.2 AA as the direction floor"
    tag: logic
    rationale: "4.5:1 text and 3:1 UI contrast woven into the neutral ramp and accent pairings at design time, not audited after; WCAG 3 tracked."
  - artefact-name: "Target sizes — ~32px standard, 24px hard floor, whitespace in the hit area"
    tag: logic
    rationale: "Compact to the eye, generous to the hand; visual footprint and interactive footprint are separable and the separation is required."
  - artefact-name: "Keyboard-first"
    tag: logic
    rationale: "Everything keyboard-operable; the solve-for-one extension — keyboard-first is power-user-first — serves the most excluded and most demanding user with one constraint."
  - artefact-name: "Focus-as-moment via :focus-visible"
    tag: logic
    rationale: "Designed focus state for keyboard/AT users with CTA-grade care; pointer flow stays hover → click → done. The moment appears for the audience that earns it."
  - artefact-name: "Guidance survives motion removal"
    tag: logic
    rationale: "Every motion cue carries a static equivalent in hierarchy, colour, or space; reduced-motion users lose choreography, never guidance."
provenance-citations:
  - foundation-section: "Audience"
  - foundation-section: "Brand purpose"
session-retrospective-notes: "Three carries: (1) the visual category is complete — all nine frameworks artefacted; the category retrospective is next. (2) Constraint routing: contrast-in-ramp to colour-system; targets, keyboard, and focus-visible to components-and-rules; motion tolerance to spacing-shape-motion. (3) The session ran deliberately lean — the subject already builds to WCAG, so the genuinely new commitments were the target-size/hit-area separation, focus-visible as the focus-moment vehicle, and the keyboard-first framing."
re-entry-markers: null
```
