# Sitemap — website

The whole-site information architecture for the `website` build target, owned entirely by the
`sitemap` route. Every page below was placed here after reading marketing's conversion-critical page
inventory (the `2026-h2` cycle's `conversion-hub-v1` session, authored pre-site as a build spec) and
discovery's foundation for each page's intent and audience. This file is where those inputs converge
into a single map, not a restatement of either source; `wireframe` and `design` descend page by page
from what is defined here.

Two structural decisions shape this map. First, the site carries two co-equal entry points: the Home
page for organic and natural-search arrival, and the Starter kit landing page for marketing direct
links. Neither outranks the other. Second, Docs is delivered as an external, lightly-themed Starlight
docs-as-code site on a subdomain, so it appears here as a top-level destination flagged `external`
rather than as a page this target designs. The plugin-only download doors (wp.org and freemium) are
external endpoints reached from Compare and Home; they carry no IA of their own and so are recorded in
prose and user-flow exits rather than as their own page sections.

## Home

The organic and direct entry to the site, co-equal in importance with the Starter kit landing page. A
top-level destination that frames what SEK is in an idea-led register and routes visitors onward to
conversion, to the mechanism, and to the articles. Its CTA surface is composite: warm, interest-
evoking framing and content wrapped around a direct, accessible button.

```yaml
page: "home"
purpose: "Give organic and direct visitors one idea-led entry to SEK that frames the section as a version-controlled unit of thought and routes them to the right next step."
intent: "The visitor understands SEK makes sections first-class in WordPress, and senses it was built by people who have lived the handover problem."
primary-cta: "Get the starter kit"
user-flow:
  entry: "Organic search, direct or brand navigation, referral links"
  exit: "Starter kit page to convert; or How it works and the articles to warm up; or Compare for the plugin-only route"
```

## Starter kit

A top-level destination and the primary conversion door. The landing page marketing campaigns route to
directly, offering the starter kit as a first-party, on-site download: installing the kit pulls the
plugin in as a dependency, so the download is the install.

```yaml
page: "starter-kit"
purpose: "Convert a dev by offering the starter kit as a try-first install: installing the kit pulls the plugin in as a dependency, so the download is the install."
intent: "The visitor sees the starter kit as the fastest credible way to run SEK in a real theme, and trusts that what they install is version-controlled and theirs."
primary-cta: "Download the starter kit"
user-flow:
  entry: "Marketing campaign and channel direct links; Home CTA; main nav"
  exit: "Docs for install how-to and first section; or Compare if they want the plugin only"
```

## How it works

A top-level destination that explains SEK's differentiating mechanism and doubles as the article-
marketing landing. It is structured as four sections, one per mechanism (co-located config, source of
truth in version control, schema-evolution safety, data and frontend separation), each linking to its
deeper article when that article exists and hinting at upcoming ones. Those article links are in-
section content, not the page CTA; the page's CTA is a starter-kit link at the foot of the page.

```yaml
page: "how-it-works"
purpose: "Explain the mechanism that sets SEK apart (co-located config, source of truth in version control, schema-evolution safety, data and frontend separation) and route readers into the articles that go deeper."
intent: "The visitor grasps why SEK's structure protects section meaning across handovers, and wants to read further."
primary-cta: "Get the starter kit"
user-flow:
  entry: "Main nav; Home; article-marketing campaign links; back-link from an article"
  exit: "An article via an in-section link; the Starter kit page to convert; Compare"
```

## Compare

A top-level destination that lays the free and paid tiers side by side and serves as the plugin-
download hub. The download links live inside the comparison columns rather than as a standalone button:
the free column links out to the plugin on wp.org or freemium, the paid column links to the paid route
on freemium. The free and paid split is provisional (carried from the brand foundation) and firms up
downstream. The Starter kit remains the site-wide primary door and is reachable from here.

```yaml
page: "compare"
purpose: "Lay out what the free tier does fully and what paid adds, and route visitors to the right download: the starter kit on-site, or the plugin only via wp.org or freemium."
intent: "The visitor can predict the learning and cost boundary up front, and picks a tier without feeling upsold."
primary-cta: "Download SEK from the matching tier column (free plugin via wp.org or freemium; paid via freemium)"
user-flow:
  entry: "Main nav; Home; from the Starter kit page for those wanting the plugin only; tier-intent search"
  exit: "Offsite to wp.org or freemium for the plugin; or the Starter kit page for the kit; or Docs"
```

## Article

A content page reached from How it works, Home, and article-marketing links, and the individual-article
template the site ships at least one instance of at launch (so it never ships a blank shelf). This is
the brand's Caregiver give-away content: it hands over the reasoning that produced SEK as standalone
value to the reader's craft. Its CTA surface is composite, pairing warm idea-led framing with a direct
button, placed to read as an invitation rather than a hard close.

A dedicated **article index / listing** page is deliberately deferred: it is authored only once enough
articles exist to fill it, so the site never launches with a sparse listing. Until then, wayfinding
into articles runs through How it works and Home. Record it here so the intent is not lost.

```yaml
page: "article"
purpose: "Give away the reasoning that produced SEK as standalone craft value, building the reader's ability to think in sections whether or not they adopt the tool."
intent: "The reader leaves with a sharper mental model and a sense that SEK's makers think clearly; adoption is a downstream side-effect, not the ask."
primary-cta: "Get the starter kit"
user-flow:
  entry: "How it works; Home articles; organic search on the topic; channel and social links"
  exit: "Another article or How it works to stay and learn; or the Starter kit page to convert"
```

## Docs

An external top-level destination, not a page designed in this target. Docs ships as a lightly-themed
Starlight docs-as-code site on a subdomain, chosen so the docs' own source of truth lives in version
control, coherent with SEK's own thesis. It carries install how-to, use guidance, and the changelog in
the docs-deep register. Because it is external, `wireframe` and `design` skip it; its internal content
architecture is recorded below as a reference note for whoever builds the docs.

```yaml
page: "docs"
external: true
purpose: "Carry install how-to, use guidance, and the changelog in the docs-deep register, on a lightly-themed Starlight subdomain whose own source of truth lives in version control."
intent: "The dev, and a following editor, can install, define a first section, and understand reconciliation without leaving a coherent, branded docs surface."
primary-cta: "Read the docs"
user-flow:
  entry: "From the Starter kit page after download; main nav; in-product admin links"
  exit: "Back to the site to convert, or deeper into the reference within docs"
```

**Docs content architecture (reference note, external build).** The docs subdomain is organised into
seven parts:

1. Getting started — install (starter-kit path and plugin path), then "your first section" (YAML config plus Blade template)
2. Core concepts — section and section type; field and field type; config as source of truth; handles and Blade templates; reconciliation; lost values (Inactive Fields); global sections
3. Defining sections (dev) — config and YAML reference, field-types reference, Blade templating, global sections
4. Editing (editor tier) — composing a page from sections, editing values, working with lost values
5. Schema evolution — changing a section's config safely, migration rules, reconciliation in depth
6. Reference — configuration reference, field-types catalog, CLI and commands if any
7. Changelog

<!--
External endpoints (no IA of their own, recorded here for completeness):
  - wp.org      — the plugin-only download door, reached from Compare (free column) and Home.
  - freemium    — the plugin download and paid-tier door, reached from Compare (both columns) and Home.
The starter-kit download is first-party and on-site (see the Starter kit page); only the plugin-only
routes are offsite.
-->
