# Brand Proposal — {proposal-id}

This is the shape a written proposal takes when a design session surfaces durable pressure against
brand and the `design` route carries it back as a proposal rather than an edit. An instance of this
shape lands at `.context/frontend/subjects/{subject}/brand-proposals/{proposal-id}.md`. It is
mirrored by the `design` route's `## Frontend→Brand Feedback Loop` section
(`.frameworks/frontend/routes/design/SKILL.md`) — that section points at this template rather than
re-deriving the field set inline, so the two do not drift apart; this file is the shape a route
mirrors, not a filled-in instance with a real subject, target, or page baked in.

**Frontend proposes, brand authors.** Writing this file is itself a frontend-context write — the
same footing as a variant HTML file or a pin. This document never changes a brand token, a voice
rule, or a component rule on its own; it is a proposal for brand to adjudicate on its own authority.
If brand accepts it, brand regenerates its own artefacts, and
`.context/frontend/subjects/{subject}/design-contract.md` then regenerates from that regeneration
via `npm run generate:design-contract` — never by a hand-edit this proposal or the route performs.

## The pressure

One line, plain terms: what pushed against brand during the design session — the observed tension
between what the fan-out or the visual gate wanted and what the compiled contract currently
licenses.

## The contract value it pushes against

Name the specific compiled `design-contract.md` value or budget axis the pressure bears on. Re-read
the live contract's value families (`colors`, `typography.scale`, `rounded`, and the like) and its
`budget-axes:` block (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`,
`delight`, each leveled `restrained | considered | maxed`) at the moment this proposal is drafted —
the axis names and their levels can drift after this template is authored, and the live contract
wins over anything paraphrased here. Cite the value or axis by its real, current name so a reader
can locate the exact pivot this proposal is phrased against. A proposal that floats free of a named
contract value is not this shape.

## Evidence from the design session

The concrete signals that surfaced the pressure, cited by source: a detector-floor finding (from
`scripts/design-floor.mjs`), a budget-adherence gap (a declared `budget-profile` level the
fundamentals would not let the variant actually spend), a motion-cap miss (from
`scripts/design-motion.mjs`'s cap evaluation against the committed motion ladder), and/or the
human's own read at the phase gate that surfaced it. Enough concrete signal that brand can weigh
the proposal without re-running the design session itself.

## Proposed direction

What the frontend is proposing brand consider — a direction (for example "loosen the radius cap
for hero surfaces" or "add a warmer accent to the colour set"), explicitly framed as a proposal for
brand to adjudicate. Never a token value the frontend has already decided: the direction is a
starting position for brand's own authoring, not a drop-in replacement value.

## Provenance

Which target, page, and pin(s) the pressure came from — the resolved paths (subject substituted
in), so brand can trace the proposal back to the design session and the pin(s) that surfaced it.

## Standing authority note

This is a proposal for brand to adjudicate; brand authors, frontend does not. Brand adjudicates on
its own authority, entirely outside the design session that raised this proposal. If brand accepts
it, brand regenerates its own artefacts (`tokens.json`, `voice.yaml`, or `rules.json` as
applicable), and the design-contract regenerates from brand's regeneration — never from a hand-edit
this proposal or any route performs.
