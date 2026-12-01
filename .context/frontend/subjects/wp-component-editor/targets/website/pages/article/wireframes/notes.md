# Wireframe notes — article

Loose layout-idea notes for the `article` page of the `website` target, from the wireframe session that
fanned grayscale layout variants into the playground. Cheap-and-divergent render stage: it lays out the
settled content from `../content-hierarchy.md` as neutral grayscale structure, nothing that carries
visual style. Colour, type expression, depth, motion, and delight are all held at their most restrained
level here; those decisions belong to the downstream `design` route.

This page is both the individual-article template and the launch instance (the keystone pillar essay,
"Split by section, not by technology"). The five content blocks laid out are: the article header (title,
standfirst, byline/meta), the body essay (four subhead movements, drafted as representative structure),
the late composite starter-kit invitation, the keep-reading wayfinding, and the footer/exits.

## Rendered variant (surviving)

### variant-c — Editorial wide header (chosen)

Rendered at `playground/src/pages/website/article/variant-c.astro`
(served: `http://localhost:5173/website/article/variant-c.html`).

A centred full-width header band (title, standfirst, byline, and a placeholder lead image), then a
centred reading column for the four-movement body, the composite starter-kit invitation as its own
set-off band, keep-reading as a three-across row of article cards with thumbnails, and the footer exits.

Chosen because the articles are a primary marketing surface: the publication feel (lead image, byline,
card-based keep-reading) suits the page's double role as the article-marketing landing, and the
keep-reading card row is built to grow into a shelf as more articles ship (the dedicated article index
is deferred until enough exist). Confirmed grayscale and deterministic under the agent-browser render
review.

## Divergent variants explored then pruned

### variant-a — Centred reading column (pruned)

Everything in a single narrow measure: header, body, invitation card, keep-reading list, footer. The
purest give-away reading experience, with chrome receding furthest around the prose (most on-brand for
the "chrome recedes around the user's content" principle). Pruned in favour of variant-c's stronger
marketing-surface framing, but it remains the reference for how quiet the reading experience should stay
inside variant-c's chrome: the design stage should keep the body column as calm as variant-a even though
the page around it is more editorial.

### variant-b — Reading column + meta rail (pruned)

The body in a reading column with a sticky rail carrying the byline and a table of contents of the four
movements. Good wayfinding for a long essay, but the rail sat mostly empty low down and shifted the
reading measure off-centre. Its table-of-contents idea is the grafting candidate if essays grow long
enough to need in-page navigation.

## Cross-page reuse (read before designing)

This page's sections belong to the cross-page section families mapped in `../../../section-families.md`
(base/variant/signature labels, the shared elements, and the system-first design build order). Design
the shared bases once and reference them rather than redesigning per page. Read that map before
designing this page.

## Open threads for the design stage

- The composite invitation is placed late and must read as an invitation, not a hard close (per the
  sitemap and the Caregiver give-away register): design keeps it warm and soft, not the loudest element
  on the page. Adoption is the side-effect, not the ask.
- Keep the body reading column as quiet as pruned variant-a even inside variant-c's more editorial
  chrome: the give-away essay is the point, the marketing frame is secondary.
- The lead image and the keep-reading card thumbnails are placeholders; real imagery is a design-stage
  concern, and should come from the brand's material-warmth register rather than stock placeholders.
- Keep-reading starts light (one article at launch) and grows into a full row as more ship; design
  handles the sparse-to-full state so the launch page never reads as a blank shelf.
- Byline/meta (author, date, reading time) are placeholders; real data and how prominently the person
  reads (a person thinking, not a brand broadcasting) is a design-stage decision.
- If essays get long, variant-b's sticky table-of-contents rail is the grafting candidate.
