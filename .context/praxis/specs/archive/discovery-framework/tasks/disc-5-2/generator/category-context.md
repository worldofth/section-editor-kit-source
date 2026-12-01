# Category Context: Audience & Customer

## Frameworks in scope

The audience category contains three frameworks. Each has a definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md` (read at runtime for the per-framework facilitator notes section).

1. **ideal-client** — Psychographic-over-demographic ideal-client profile, drawing on the broader ICP discipline (Drift, Bain, and the customer-development tradition) that distinguishes "fit" customers from broad addressable market. The framework asks who the offering is uniquely for, what makes them different from a generic customer, and what about their context makes them recognise the offering quickly.

2. **empathy-map** — Dave Gray's empathy-map canvas (think/feel, see, hear, say-and-do, pains, gains). A structured imagination exercise that builds a multi-dimensional picture of the customer's interior state, used to surface the gap between what the customer says and what they actually experience.

3. **cx-journey** — Customer experience journey mapping (awareness → consideration → decision → onboarding → use → advocacy). Maps the customer's path across the relationship lifecycle, identifying friction, drop-off points, moments of truth, and emotional peaks/valleys. The user has a UX/CX background and the framework can push into more granular facilitation than the others.

## Filtered framework registry

discovery-audience loads `.context/discovery/frameworks/index.yaml`, filters to entries whose `category` equals `audience`, and expects exactly three matches. If the filtered count is not three, flag the inconsistency before proceeding.

## Default sequence rationale

A useful default sequence when all three are in scope is **ideal-client → empathy-map → cx-journey**, because:

- Ideal-client opens the category by asking who the offering is for — a structural narrowing question that grounds everything downstream. Without a defined ideal client, empathy-mapping risks producing a generic empathy map that fits no specific customer.
- Empathy-map then takes that defined ideal client and builds a multi-dimensional interior portrait — what they think, feel, see, hear, say, and do; their pains and gains. The empathy map is the qualitative texture the cx-journey will then animate across time.
- Cx-journey closes by sequencing the empathy-mapped ideal client across the relationship lifecycle, surfacing the moments where the interior state collides with the experience the offering actually delivers.

This is a **default**, not a prescription. The user's preference overrides it. Subjects already deep in customer interview data may want to start with cx-journey and work backward; subjects with a strong ideal-client articulation may want to skip directly to empathy-map. Document the rationale in the SKILL.md the same way discovery-identity documents its sequence rationale.

## Trigger phrases for the description frontmatter

Suggested set:

- `"audience"`, `"customer"`, `"client"`, `"ideal-client"`, `"persona"`
- `"empathy map"`, `"customer journey"`, `"cx journey"`, `"who is this for"`
- `"run audience session"`, `"continue audience"`, `"run audience discovery"`, `"start audience session"`, `"discovery audience"`

The phrase `"audience"` alone is borderline-generic; the cluster including framework names (empathy map, customer journey, ideal-client) plus the `discovery audience` form provides discrimination.

## Per-framework facilitator-note seeds (flesh these out, do not paraphrase)

The generator should read each framework's definition file in full and let the facilitator-note paragraph emerge from the framework's distinctive texture. The seeds below are starting points, not finished prose.

**Ideal Client** seed: most common failure mode is demographic answers ("women aged 35-50") rather than psychographic ones (the worldview, values, decision-making style, situation that makes the offering recognisable to them); push toward the question "what makes them choose us over a generic alternative when they have one in front of them?"; the trade-off lens is critical — defining who the ideal client IS makes visible who they ARE NOT, and that exclusion is part of the positioning bet; recruits dunford-positioning at the target-customers lens.

**Empathy Map** seed: the think/feel and say/do quadrants often diverge significantly; the gap between them is the empathy map's primary diagnostic value; subjects can rush to the say/do quadrants because they are observable and skip the think/feel quadrants because they require interpretation — slow down and stay in think/feel; the pains/gains quadrants benefit from naming specific concrete moments rather than abstract categories ("the friction of explaining the same thing to three stakeholders before any decision is made" beats "communication friction"); recruits cx-journey at the moments-of-truth lens.

**CX Journey** seed: the user's UX/CX background licences pushing deeper than the defaults — granular phase decomposition, channel-specific friction analysis, moment-of-truth identification with emotional valence; watch for the trap of mapping the journey the organisation hopes the customer takes vs the journey they actually take; the awareness-and-consideration phases often hide the most decisive moments because they happen before the customer has any direct interaction with the organisation; the advocacy phase is frequently underweight in default journey maps but is where the relationship's compounding value accrues; recruits empathy-map at each phase-specific emotional state and ideal-client at the segmentation-by-journey-pattern question.

## Notes on category-specific texture

Audience conversations tend to **oscillate between abstraction and specificity** more than other categories. The ideal-client lens pushes toward abstraction (a defined type), the empathy-map lens toward interiority (specific quadrants for a specific person), the cx-journey lens toward sequence (specific moments along a specific path). The Phase 3 per-framework loop should help the user move between these registers without conflating them.

The user's UX/CX background is a category-specific affordance: the SKILL.md's per-framework facilitator notes can reference more granular practitioner moves on cx-journey than would be appropriate for a generalist subject. This is documented in the cx-journey definition file and should surface in the facilitator notes.

The category recruits cross-references aggressively: ideal-client recruits dunford-positioning's target-customers; empathy-map recruits jobs-to-be-done's situation/motivation; cx-journey recruits storybrand's journey-as-narrative structure. The Per-Framework Facilitator Notes should make these recruitment patterns visible.
