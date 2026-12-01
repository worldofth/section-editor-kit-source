# Category Context: Positioning & Differentiation

## Frameworks in scope

The positioning category contains three frameworks. Each has a definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md` (read at runtime for the per-framework facilitator notes section).

1. **dunford-positioning** — April Dunford's five-component positioning model (competitive alternatives, unique attributes, value, target customers, market category) from "Obviously Awesome" (2019) and "Sales Pitch" (2023). The framework's spine: positioning is rebuilt from competitive alternatives outward, not from internal product features. Coverage lenses: `competitive-alternatives`, `unique-attributes`, `value`, `target-customers`, `market-category`.

2. **three-word-brief** — Marty Neumeier / Ann Handley / Frank Luntz convergent practice on identifying three words that describe what the brand IS at its best, used as a daily decision filter. Distinct from `three-word-brief-voice` (which lives in the messaging category and asks how the brand SOUNDS). Coverage lenses: `brand-filter-words`, `trade-offs-declared`.

3. **jobs-to-be-done** — Christensen / Moesta / Klement / Ulwick on understanding why customers hire a product by focusing on the progress they are trying to make in a specific situation. JTBD statement structure: "When [situation], I want to [motivation], so I can [outcome]." Coverage lenses: `situation`, `motivation`, `outcome`.

## Filtered framework registry

discovery-positioning loads `.context/discovery/frameworks/index.yaml`, filters to entries whose `category` equals `positioning`, and expects exactly three matches. If the filtered count is not three, flag the inconsistency before proceeding (this mirrors discovery-identity's "must be exactly four" check).

## Default sequence rationale

A useful default sequence when all three are in scope is **jobs-to-be-done → dunford-positioning → three-word-brief**, because:

- JTBD opens with the customer's situation and progress — this is the empirical input that grounds the rest of the conversation. Starting elsewhere risks positioning the offering against an imagined customer rather than a real one.
- Dunford then takes the JTBD output (situation, motivation, outcome, the alternatives the customer was previously hiring) and structures it into the five-component model that produces a positioning bet.
- Three-word-brief closes by compressing the positioning into a daily decision filter — the words have to honour what JTBD surfaced about the customer and what Dunford settled about the category and unique attributes.

This is a **default**, not a prescription. The user's preference overrides it. Some subjects already have strong JTBD intuition and want to go straight to Dunford; others arrive with the three words already partially formed and want to test them against JTBD evidence. Document the rationale in the SKILL.md the same way discovery-identity documents its ikigai-then-dharma-etc rationale (Phase 2 prose).

## Trigger phrases for the description frontmatter

Substitute discovery-identity's identity-flavoured trigger phrases with positioning-flavoured ones. Suggested set (the generator may refine):

- `"positioning"`, `"market"`, `"differentiation"`, `"value-proposition"`, `"competitive-edge"`
- `"dunford"`, `"jobs-to-be-done"`, `"jtbd"`, `"three-word brief"`
- `"run positioning session"`, `"continue positioning"`, `"run positioning discovery"`, `"start positioning session"`, `"discovery positioning"`

The trigger phrases must be discriminating (not generic enough to fire on unrelated prompts). The phrase `"positioning"` alone is borderline-generic, but the cluster of category-specific phrases plus the framework names makes the discrimination clear.

## Per-framework facilitator-note seeds (flesh these out, do not paraphrase)

The generator should read each framework's definition file in full and let the facilitator-note paragraph emerge from the framework's distinctive texture. The seeds below are starting points, not finished prose.

**Dunford Positioning** seed: surfaces avoidance at the `competitive-alternatives` lens (organisations resist naming the status quo as a real competitor); `value` lens often produces feature lists rather than value articulations (use the "so what does that enable for the customer?" follow-up); `market-category` lens is deceptively simple but strategically consequential — probe whether the category choice is deliberate or inherited from industry convention; recruits jobs-to-be-done naturally.

**Three-Word Brief** seed: most common failure mode is word blandness ("innovative, quality, trusted" describes every organisation); use the test "if a competitor claimed exactly these three words, would we object?"; the trade-offs lens is where the exercise gains traction — after the words are chosen, ask what choosing them means the brand is NOT; functions differently from `dunford-positioning` (which positions the offer) because three-word-brief positions the brand character; the deliberate split from `three-word-brief-voice` (messaging category) preserves the IS-vs-SOUNDS distinction and should not be collapsed.

**Jobs to Be Done** seed: questions tend to surface generic or aspirational answers if asked in the abstract ("save time" is not a job, it is a category of benefit); push toward specific situations and specific progress with the milkshake-research framing; situation and motivation lenses are exploratory and require multiple questions from different angles before the full picture emerges; outcome lens produces more direct answers; recruits dunford-positioning naturally because Dunford's competitive alternatives are the products the customer had previously hired to do the same job.

## Notes on category-specific texture

Positioning conversations tend to **converge toward a single articulation** rather than holding tensions open the way identity sessions do. The user is trying to land a positioning bet, not surface multiple irreconcilable lenses on identity. The Phase 3 per-framework loop should reflect this — surfacing tensions is still useful (the gap between aspired and inhabited positioning, the gap between the brand-IS words and the brand-SOUNDS words), but the closing texture is more decisional than identity's.

The category recruits cross-references aggressively: dunford-positioning recruits jobs-to-be-done at the competitive-alternatives lens; three-word-brief contrasts with three-word-brief-voice in the messaging category; all three feed the positioning statement that downstream synthesis will distil. The Per-Framework Facilitator Notes section should make these recruitment patterns visible rather than treat each framework as standalone.
