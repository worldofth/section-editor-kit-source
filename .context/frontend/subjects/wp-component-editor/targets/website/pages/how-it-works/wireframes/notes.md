# Wireframe notes — how-it-works

Loose layout-idea notes for the `how-it-works` page of the `website` target, from the wireframe session
that fanned grayscale layout variants into the playground. Cheap-and-divergent render stage: it lays out
the settled content from `../content-hierarchy.md` as neutral grayscale structure, nothing that carries
visual style. Colour, type expression, depth, motion, and delight are all held at their most restrained
level here; those decisions belong to the downstream `design` route.

The seven content blocks laid out are the priority guide's: the intro framing, the four mechanism
sections (co-located config, source of truth in version control, schema-evolution safety, data and
frontend separation), the value-preserved-upward payoff, and the starter-kit CTA at the foot.

## Rendered variant (surviving)

### variant-c — Numbered stepper (chosen)

Rendered at `playground/src/pages/website/how-it-works/variant-c.astro`
(served: `http://localhost:5173/website/how-it-works/variant-c.html`).

An intro band, then the four mechanisms as an 01-04 numbered sequence on a single connecting spine (a
left vertical rule with numbered markers), the value-preserved-upward payoff as a centred band, and the
starter-kit CTA at the foot per the sitemap. Each mechanism carries its in-section "Read the article"
link.

Chosen because the layout's structure carries the argument: the spine visually says what the intro says
in words, "four properties follow from one decision," explaining one part at a time down a single line.
It also stays compact and needs no per-mechanism diagram (see variant-a below). Confirmed grayscale and
deterministic under the agent-browser render review.

## Divergent variants explored then pruned

### variant-a — Alternating editorial bands (pruned)

Each mechanism a full-width band with a placeholder diagram alternating left/right of its text. The only
variant with room for a per-mechanism diagram, which a mechanism page can use well. Pruned because there
is no clean single diagram per property to fill those slots, which makes the layout harder to land
honestly, and because it was by far the tallest. Reconsider if strong per-mechanism diagrams get
authored later.

### variant-b — Sticky section-nav (pruned)

The four properties as a sticky jump-link card beside a scrolling column of the mechanisms and payoff.
Strong wayfinding for a page that doubles as the article-marketing landing, but the left column sat
mostly empty below the nav card, and the reference-doc read was less expressive of the "four from one"
idea than the spine. Its jump-nav idea could be grafted onto variant-c later if the page grows long
enough to need in-page wayfinding.

## Cross-page reuse (read before designing)

This page's sections belong to the cross-page section families mapped in `../../../section-families.md`
(base/variant/signature labels, the shared elements, and the system-first design build order). Design
the shared bases once and reference them rather than redesigning per page. Read that map before
designing this page.

## Open threads for the design stage

- The spine is the page's signature structural device and its natural motion surface (motion held out of
  the wireframe by design): a restrained sequential emphasis down the spine as each numbered property is
  revealed would reinforce the "one part at a time" metaphor. The design stage sets the motion budget
  under the design-contract axes; recorded here so the intent is not lost.
- The four numbered markers (01-04) and the connecting rule are grayscale placeholders; the design stage
  decides how the marker, the rule, and the "Read the article" links read expressively.
- Per the sitemap the article links are in-section content and the single page CTA (`Get the starter
  kit`) stays at the foot; design keeps that separation so the mechanism sections route to articles
  while only the foot converts.
- If the page later needs in-page wayfinding (it is the article-marketing landing), variant-b's sticky
  jump-nav is the grafting candidate.
