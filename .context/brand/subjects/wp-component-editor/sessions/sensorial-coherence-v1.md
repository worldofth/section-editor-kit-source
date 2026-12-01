# Session: sensorial-coherence — wp-component-editor — v1

This session ran the crossmodal check — does the way SEK moves agree with the way it looks? — and the answer is a verified yes, with the motion register now formalised well beyond what the check strictly required. Every visual principle mapped to a coherent motion analogue, and the session's distinctive finding is the warmth mechanism: **SEK's warmth device in motion is the stagger, not the spring** — delight delivered through timing choreography (trailing group delays with smaller amplitudes) rather than through bouncy physics. The register that emerged: ease-out family throughout, fast starts and slow settles, arrival emphasised over departure, returns quick while arrivals get the ceremony. The subject pre-drafted the duration bands, stagger ranges, and reduced-motion rule that spacing-shape-motion would otherwise start from scratch, and named the one live incoherence: the current app animates on stock shadcn defaults — not wrong, but unbranded. Scope held to visual ↔ motion per the framework's v1 discipline; sonic identity flagged and deferred to v2.

## visual-to-motion-check

Each principle's motion analogue, confirmed:

**The field is quiet; moments earn their noise** → ambient motion near-zero: no idle pulsing, no decorative loops; motion concentrates at interaction and guidance moments — micro-feedback stays small, delight animation only where earned. **Guide with many hands, whisper with each** → already proven in motion by the Rynzhuk mechanism: layered multi-property animation where each property's amplitude stays small — motion whispering in several registers at once. **Warmth is the material, never the coating** → warmth lives in the easing itself: gentle settles, soft ease-outs, no abrupt mechanical stops, no cold linear interpolation — the animation lands the way a well-made drawer closes. **Leave tolerances — the content moves** → two analogues: choreography that scales with content (durations and distances derived from element size, not hard-coded), and interruptibility — the user can act mid-animation and the motion yields; an animation you must wait out is a fixed-height component in time. **The preamble** → motion never demands attention for the tool; no celebration of the software itself.

## motion-register

The register formalised from the subject's own practice, which turned the spectra derivation (45 restrained→expressive = measured but alive) into working values:

**Easing signature: the ease-out family — fast starts, slow settles.** Basic ease-out for short interaction feedback, ease-out-cubic in the middle, ease-out-expo at the long end — with the binding rule that **the stronger the ease-out tail, the longer the duration must run**. The easing–duration ladder:

| Tier | Easing | Duration band | Use |
|---|---|---|---|
| Return | ease-out | 250–300ms | hover-offs, return-backs — show the movement, free the user for the next thing |
| Short | ease-out | ~400ms | standard interaction feedback |
| Mid | ease-out-cubic | 950–1200ms | mid-scale moves |
| Long | ease-out-expo (candidates: circ, quint) | 1500ms+ | large pieces, big travels |

**Warmth device: staggered group delays** — 25ms to 150ms+ depending on context, with smaller trailing amplitudes. The subject's worked example, preserved because it executes three principles at once: a title slides in ~100px while its last three or four characters trail on a delay with only a few pixels of travel — the trailing group guides the eye from the start to the end of the title and delivers the warmth at the arrival. Layered motion, many-hands guidance, and warmth-in-the-timing-structure simultaneously.

**The asymmetry: returns are quick, arrivals get the ceremony.** Return animations run 250–300ms because the user should get on to the next thing; arrivals carry the longer, eased choreography. The tool celebrates the user's arrival, not its own exit — the Caregiver in the timing model.

**Reserve and exploration:** slight overshoot is permitted experimentally at delight moments but watched for playful drift — the subject's instinct is that it edges toward too playful if overused, and the stagger already covers the warmth job. At the long tier, **ease-out-circ and ease-out-quint** join expo as candidates: circ's tail keeps more movement where expo's flattens — alive-through-the-settle versus coming-fully-to-rest — and whether that extra tail movement stays subtle enough is an open experiment for spacing-shape-motion.

**Never:** linear-cold interpolation, bouncy springs, idle or decorative loops.

**Reduced-motion rule: all durations collapse to 1ms** — near-instant but events still fire (transitionend intact), so functionality never forks between motion preferences. The tolerance principle applied to accessibility: the choreography collapses, the behaviour contract survives.

## coherence-gaps

The punch-list spacing-shape-motion resolves at token level: committing the duration bands to named tokens; naming the easing tokens (including running the circ/quint experiment at the long tier and the overshoot experiment at delight moments); committing stagger interval values; formalising the reduced-motion fallback as implementation policy; and defining scroll-driven timeline conventions inside I7's scroll-ownership rule (scroll-triggered and scroll-scrubbed motion sanctioned; hijacking rejected).

One incoherence signal, distinct from the gaps: **the current app animates on stock shadcn defaults** — basic transitions with library easings and durations that carry none of the register above. Not a contradiction of principle so much as an absence of brand: the concrete work order is to rebrand the inherited defaults to the ladder. Screenshots cannot show this; the subject flagged it from knowledge of the codebase.

Sonic and haptic channels: flagged, not designed. Sonic identity is deferred to v2 per the framework's scope discipline — named at session open so no sound-design output was expected.

---

```yaml
questions-deployed:
  - id: visual-principle-motion-analogue
    lens: visual-to-motion-check
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "The warmth row opened the springs-vs-settle question — resolved as stagger-as-warmth, with overshoot to the reserve list"
  - id: motion-character-from-spectra
    lens: motion-register
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject pre-drafted the full easing–duration ladder with working values from practice — bands, not blanks, handed to spacing-shape-motion"
  - id: restraint-expressiveness-in-motion
    lens: motion-register
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "The title-stagger worked example preserved — three principles executing simultaneously; returns-quick/arrivals-ceremony asymmetry named"
  - id: coherence-gap-identification
    lens: coherence-gaps
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Reduced-motion rule specified (1ms durations, events preserved); ease-out-circ and quint added as long-tier exploration candidates"
  - id: incoherence-signal-check
    lens: coherence-gaps
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Current app animates on stock shadcn defaults — unbranded rather than contradictory; rebranding to the ladder is the work order"
lenses-touched:
  - visual-to-motion-check
  - motion-register
  - coherence-gaps
logic-treatment-tags:
  - artefact-name: "Motion register — ease-out family, fast starts, slow settles, arrival over departure"
    tag: logic
    rationale: "Snapping stops and cold linear interpolation are off-brand; the settle is the motion signature."
  - artefact-name: "Stagger-as-warmth"
    tag: logic
    rationale: "Delight delivered through timing choreography (trailing group delays, smaller amplitudes), not bouncy physics — this is how SEK's motion is warm; springs as the warmth device would be a different brand."
  - artefact-name: "Returns quick, arrivals get the ceremony"
    tag: logic
    rationale: "250–300ms returns free the user for the next thing; arrivals carry the eased choreography. The tool celebrates the user's arrival, not its own exit."
  - artefact-name: "Reduced-motion — durations to 1ms, events preserved"
    tag: logic
    rationale: "The behaviour contract survives when choreography collapses; functionality never forks between motion preferences."
  - artefact-name: "The easing–duration ladder"
    tag: treatment
    rationale: "Pre-drafted bands (return 250–300ms, short ~400ms, mid cubic 950–1200ms, long expo 1500ms+) with the stronger-tail-longer-duration rule; committed at spacing-shape-motion."
  - artefact-name: "Exploration list — ease-out-circ, ease-out-quint, slight overshoot"
    tag: treatment
    rationale: "To-test at spacing-shape-motion: circ's livelier tail vs expo's full rest at the long tier; overshoot at delight moments, guarded against playful drift."
provenance-citations:
  - foundation-section: "The three words"
  - foundation-section: "Audience"
session-retrospective-notes: "Four carries: (1) spacing-shape-motion inherits the ladder bands, stagger ranges (25–150ms+), the reduced-motion rule, and the exploration list (circ, quint, overshoot). (2) The current app's shadcn default animations are the named incoherence — stock easings and durations to rebrand to the register. (3) Sonic identity explicitly deferred to v2 per the framework's scope discipline. (4) inclusive-inputs should verify guidance-without-motion — the I3 channel-removal test covers the mechanism, but the reduced-motion case deserves its own pass."
re-entry-markers: null
```
