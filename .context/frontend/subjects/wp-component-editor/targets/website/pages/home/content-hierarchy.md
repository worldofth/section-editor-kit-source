# Priority Guide — home

Content and elements for the `home` page, sorted by hierarchy from top to bottom. No colour, no real
font, no final visual treatment, and no layout notes of any kind: this is the taste-free content stage
that precedes any layout or visual exploration. The copy below is grounded in the brand voice and the
derived marketing messaging (the single pillar "sections as version-controlled config," told as a
deliberate departure from WordPress thinking that borrows the frontend discipline of splitting by
section rather than by technology), not placeholder text. Its arrangement here carries priority order
only. The page's spine is a three-beat rhythm: the value we add (block 3), how we add it (block 5), and
the payoff (block 6), with the composite starter-kit CTA held high (block 2) to serve the explore-first
visitor before the argument is made. A large product screenshot (block 4) sits between the idea and the
mechanism as a concrete look at SEK running in WordPress — a visual interlude, not part of the argument spine.

```yaml
page: "home"
sitemap-ref: "home"
grounded-in:
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/discovery/subjects/wp-component-editor/foundation.md"
  - ".context/frontend/subjects/wp-component-editor/targets/website/sitemap.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/pillar-cluster-architecture-v1.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md"
```

## 1. Identity anchor

**Section Editor Kit** (SEK)

A section editor for WordPress. Define your sections once, in config that lives in git, and compose
them into pages.

This is the page's arrival confirmation and the document title for search and crawlers. It names what
SEK is and plants the differentiating mechanism (version-controlled config) without yet arguing the
value. The why earns its place further down, in keeping with the idea-led register: state what it is
here, let blocks 3 to 5 make the case.

## 2. Primary CTA

A composite CTA: warm, interest-evoking framing wrapped around a direct, accessible button labelled
`Get the starter kit`.

Framing line: run it before you read a word of docs.
Supporting line: the starter kit installs SEK into a real theme, so you can define a section and watch
it work.

Held high so a visitor who would rather try than read is served first. The free-try routing is the
expected payoff for this audience, not a hard sell, so an early CTA reads register-clean; the composite
framing keeps it from being a bare ask.

## 3. The idea — what value we add

Meaning is the carrier of value. The more meaning a section holds, the more value it carries. Keep that
meaning in one place and it survives; let it scatter across templates, exports, and databases, and it
fades.

The pillar stated as principle. The problem is left implicit by design: the brand names the property
and lets the reader pattern-match themselves into the loss, rather than stating the problem outright.

## 4. See it running — the product

A single large product screenshot, placed between the idea and the mechanism: SEK open in WordPress,
editing a real page — the section's fields on one side, the page rendering live on the other — so the
reader sees the meaning being edited and preserved live, right after the idea names why that matters. It
carries no copy; the product speaks for itself, and the concrete look bridges the principle just stated
and the mechanism about to be enumerated. A visual interlude, not a beat of the written argument.

## 5. How it works — how we add that value

Four mechanism beats, each a short statement that links onward to the How it works page for greater
detail (which in turn links to the articles):

- Co-located config: a section is a YAML file plus a Blade template, side by side.
- Source of truth in version control: your sections live in git, reviewable in a pull request, portable across sites.
- Schema-evolution safety: change a section's config and reconciliation re-shapes saved data to match, so a config change never breaks a saved page.
- Lost values: remove a field and its value moves to Inactive Fields, recoverable, never dropped.

These are the chain-walk derivatives from the marketing pillar cluster, compressed to home-altitude
statements. They are enumerable proof points, so the list carries content, not layout.

## 6. Value preserved upward — the payoff

The value your discovery and design work created deserves to land with the client, not erode in the
tooling. Sections that carry their meaning get used, understood, and maintained. The work the team put
in survives into the site's daily life instead of fading across the next handover.

Closes the three-beat spine (value, mechanism, payoff). This is the dev-and-design hook the pillar
session sharpened, and it links to the How it works page for the fuller value-preservation detail.

## 7. Articles / writing teaser

The reasoning that produced SEK, given away as craft value: useful to your thinking whether or not you
adopt the tool. One article at launch, growing into a row as more articles ship.

The brand's Caregiver content strategy, teased. Placed low in the hierarchy by intent: it warms the
reader, it does not convert.

## 8. Secondary routes / footer CTAs

Secondary routes: compare free and paid (carrying the plugin-only download links out to wp.org and
freemium), read the docs, and get the starter kit again.

The footer repeat of the primary CTA plus the exits the sitemap's user-flow names. Lowest priority:
these serve the visitor who reached the bottom without converting.
