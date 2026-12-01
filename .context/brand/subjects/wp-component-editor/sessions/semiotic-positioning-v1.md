# Session: semiotic-positioning — wp-component-editor — v1

This session opened the visual category by mapping SEK's visual identity onto the Greimas/Semprini semiotic square and produced a complete four-corner structure with committed axis labels: **A — grid-anchored intentional composition** against **not-A — performative spectacle** on a *disciplined ↔ loose* axis, and **B — expressive warmth in service of the user** against **not-B — cold indifference to the reader** on a *warm ↔ cold* axis. The brand claims the disciplined+warm quadrant, and the competitor-placement verification found that quadrant empty — the two disciplined competitors (Gutenberg, Bricks) both read cold, and the one warm competitor (ACF + JSON export) reads loose. All six corpus questions were deployed and all five coverage lenses touched. The session's recurring discovery, surfacing independently at every corner, was that *intentionality* is the master value: every rejection named was a rejection of the unmotivated, and every claim named was a claim about visible intent.

## a-corner

The opening question asked for the single visual quality a viewer would notice first and miss most, translated from the three-words and the Aaker profile. The subject answered from their own working method rather than from aspiration: *grounded* evokes strong, clear composition because when building a design everything is grounded and anchored to a grid — composition always comes first in the process itself. Alongside it came a second quality, controlled use of colour in the spirit of the 80% rule, where 80% of a design holds to a single colour (commonly white) so that colour, when it appears, is a decision rather than a decoration. Under the forced-choice test the framework prescribes, the subject kept composition without hesitation: the colour restraint "can be intentionally broken, and would be better for it," but "the composition is the base on which we build, so can't be removed." That sentence did double duty — it settled the A corner as **grid-anchored composition** and it pre-drew the logic-vs-treatment line that the close-tagging later formalised. The claim is credible because it is an honest expression of method rather than a styling choice layered on top.

## not-a-corner

Asked what visual territory the brand refuses as a betrayal rather than merely a dispreference, the subject went directly to the performative register: lengthy, complicated animations that distract instead of guide; off-brand colours deployed to yell that something exists at the cost of everything else; visual styles that read as "a flex of look what I can do." The rejection is principled, not aesthetic — the register is refused because it inverts the brand's allegiance. Every element of the A claim says the design serves the user's work with intent; a look-what-I-can-do animation says the design serves the tool's ego. This is the exact visual twin of the clever-competence trap the aaker-dimensions session named on the verbal side (smart code is usually overcomplicated; smart visuals are too), and it hands motion design a clean directive before that system session ever runs: **animation guides, never performs**.

## b-corner

The constructive-tension question located the territory the brand is in dialogue with but does not fully inhabit: the moments of expressive warmth at points of interaction. CTAs, moments of sharing information, animations that guide the user's eye and help them orient, playful delight in how interaction feels, warmth through colour and type, break-out blocks of colour highlighting CTAs and small snippets of information. The corner is genuinely orthogonal to the A claim rather than a modifier of it, and it locks into the a-corner's own caveat: the 20% of the 80% colour rule lives here — the sanctioned, intentional break that the subject said the restraint is better for. The tension is productive in both directions. The warmth keeps the grid from reading sterile or aloof — it is the visual expression of the down-to-earth Sincerity that stops Competence going cold. The grid disciplines the delight — what separates a B-corner animation from a not-A animation is who it serves: delight that orients the user versus spectacle that flexes the tool. Same medium, opposite allegiance.

## not-b-corner

The fourth corner closed the logical space with a register clearly distinct from the not-A rejection: **cold indifference to the reader**. No animation at all; stark, cold colours or the absence of colour; long reams of unbroken text covering large sections of the page; layouts that ignore common scan patterns like Z and F. Where not-A fails by doing too much for the wrong audience, not-B fails by doing too little for the right one. The subject added a precise caveat on brutalism: overlapping elements for no reason other than following a visual style makes no sense, but overlap that tells a story or shows grouping is acceptable when done with clarity and intentionality. The caveat sharpens the corner rather than softening it — the rejection is not of any technique but of *unmotivated* technique, which is the same master value the other three corners articulated.

## square-articulation

The depth-anchor question assembled the corners onto labelled axes, and the subject committed to **disciplined ↔ loose** for the A axis and **warm ↔ cold** for the B axis, confirming both read well on the grid. The diagonals validate the structure: the brand claims disciplined+warm — a quadrant hard to hold because discipline usually drifts cold and warmth usually drifts loose — and performative spectacle sits at the exact diagonal opposite (loose+cold), which is what the Greimas structure predicts for the deepest rejection. The two off-diagonal corners are each one axis away: B keeps the warmth but relaxes the grip; not-B keeps the discipline but abandons the person.

Competitor placement then verified the differentiation. Gutenberg was placed disciplined+cold: it takes real effort to build with, and the result is hidden functionality the editor has to learn exists — it does not value the end user much. Bricks also landed disciplined+cold: strongly designer/developer-oriented, which is a virtue, but it is not really for editors. ACF + JSON export was placed loose and somewhat warm: genuinely focused on good developer and user experience, but it "throws everything at you with no clear way on best use." SEK's disciplined+warm quadrant is therefore unoccupied, and the axes pass Semprini's quality test — they cluster competitors away from the brand rather than scattering them for variety. No placed competitor occupies the spectacle quadrant at all; not-A is a boundary, not a rival. One strategic aside surfaced during placement and is carried in the retrospective notes: Bricks could be a candidate for using SEK as its content/data layer (as Bricks already consumes ACF data), reframing a quadrant-neighbour as a potential integration surface.

```mermaid
quadrantChart
    title SEK semiotic square — disciplined/loose × warm/cold
    x-axis Loose --> Disciplined
    y-axis Cold --> Warm
    quadrant-1 A — grid-anchored, warm toward the editor
    quadrant-2 B — expressive warmth, no guidance
    quadrant-3 not-A — performative spectacle
    quadrant-4 not-B — rigour without care
    SEK: [0.82, 0.85]
    ACF + JSON export: [0.3, 0.62]
    Gutenberg: [0.72, 0.25]
    Bricks: [0.8, 0.3]
```

---

```yaml
questions-deployed:
  - id: primary-visual-claim
    lens: a-corner
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Forced-choice between grid composition and colour restraint — composition kept as the non-removable base; colour restraint reclassified as intentionally breakable"
  - id: visual-rejection-constraint
    lens: not-a-corner
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: null
  - id: constructive-tension-territory
    lens: b-corner
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Where the sanctioned breaks of the 80% colour rule live — answered inline: at CTAs, information-sharing moments, and guiding animation"
  - id: b-corner-exclusion
    lens: not-b-corner
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Brutalism caveat — overlap with narrative or grouping intent is acceptable; overlap as unmotivated style-following is rejected"
  - id: four-corner-square-articulation
    lens: square-articulation
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: null
  - id: semiotic-square-competitor-placement
    lens: square-articulation
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Bricks reframed as a potential integration surface (SEK as its content/data layer) rather than a pure rival"
lenses-touched:
  - a-corner
  - not-a-corner
  - b-corner
  - not-b-corner
  - square-articulation
logic-treatment-tags:
  - artefact-name: "Grid-anchored composition"
    tag: logic
    rationale: "The base on which everything is built; cannot be removed. Survived the forced-choice test against colour restraint."
  - artefact-name: "80% colour restraint"
    tag: treatment
    rationale: "Can be intentionally broken and is better for it — the breaks are where the B-corner warmth lives."
  - artefact-name: "Animation guides, never performs"
    tag: logic
    rationale: "Performative spectacle is the not-A betrayal, not a dispreference; motion must serve the user's orientation, never the tool's ego."
  - artefact-name: "Expressive warmth at interaction moments"
    tag: treatment
    rationale: "The sanctioned break of the restraint — CTAs, guiding animation, break-out colour — applied with judgment, not enforced uniformly."
  - artefact-name: "Respect reader scan patterns / no unbroken text walls"
    tag: logic
    rationale: "Indifference to how a human reads the page is the not-B rejection; the brand is broken if layouts ignore Z/F scan behaviour."
  - artefact-name: "Overlap only with narrative intent"
    tag: treatment
    rationale: "The technique is allowed for story or grouping; the tag governs motivation — unmotivated style-following overlap is rejected."
  - artefact-name: "The semiotic square (disciplined↔loose / warm↔cold; SEK at disciplined+warm)"
    tag: logic
    rationale: "The positioning structure all downstream visual frameworks calibrate against; changing it invalidates the calibration."
provenance-citations:
  - foundation-section: "The three words"
session-retrospective-notes: "Two carries: (1) Bricks as a potential integration surface — SEK as its content/data layer, the way Bricks already consumes ACF — reframes a quadrant-neighbour as a partner candidate. (2) Intentionality surfaced independently as the master value at all four corners; worth testing whether it holds as the organising quality when visual-spectra runs."
re-entry-markers: null
```
