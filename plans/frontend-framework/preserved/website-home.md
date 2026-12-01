# Priority Guide — home

Content and elements for the `home` page, sorted by hierarchy from top to bottom. No colour, type, or
final visual treatment: this is the taste-free content stage that precedes layout. The copy below is
grounded in the brand voice and the derived marketing messaging (the single pillar "sections as
version-controlled config," told as a WordPress-departure that borrows the frontend discipline of
splitting by section rather than by technology), not placeholder text. Its arrangement here carries
priority order only. The page's spine is a three-beat rhythm: what value we add (block 3), how we add
it (block 4), and the payoff (block 5).

```yaml
page: "home"
sitemap-ref: "home"
grounded-in:
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/discovery/subjects/wp-component-editor/foundation.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/pillar-cluster-architecture-v1.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md"
```

## 1. Header — name and what it is

**Section Editor Kit** (SEK)

Build and edit your WordPress website using understandable, reusable sections, defined once in config
and composed into pages.

This is the page's identity anchor: the name that confirms a visitor has arrived in the right place,
and the plain what-it-is description that serves as the document title for SEO and crawlers. It states
what SEK is, not why to use it; the why earns its place further down (blocks 3 to 5).

## 2. Primary CTA

A composite CTA: warm, interest-evoking framing wrapped around a direct, accessible button labelled
`Get the starter kit`. Supporting line: the starter kit installs SEK into a real theme, so you can run
it before you read a word of docs. Placed high so a visitor who would rather explore than read is
served first.

## 3. The idea — what value we add

Meaning is the carrier of value. The more meaning a section holds, the more value it carries. Keep that
meaning in one place and it survives; let it scatter and it fades.

The problem is left implicit here by design: the brand names the principle and lets the reader
pattern-match themselves into the loss, rather than stating the problem outright.

## 4. How it works — how we add that value

Four beats, each a short statement that links to the How it works page for greater detail (which in
turn links onward to articles):

- Co-located config: a section is a YAML file plus a Blade template, side by side.
- Source of truth in version control: your sections live in git, reviewable in a pull request, portable across sites.
- Schema-evolution safety: change a section's config and reconciliation re-shapes saved data to match, so a config change never breaks a saved page.
- Lost values: remove a field and its value moves to Inactive Fields, recoverable, never dropped.

## 5. Value preserved upward — the payoff

The value your discovery and design work created deserves to land with the client, not erode in the
tooling. Sections that carry their meaning get used, understood, and maintained. Links to the How it
works page for the fuller value-preservation detail.

## 6. Articles / writing teaser

The latest article, framed as give-away craft value: the reasoning that produced SEK, useful whether or
not you adopt it. One article at launch, so this block grows into a row only once more articles ship.

## 7. Secondary routes / footer CTAs

Secondary routes: compare free and paid (with the plugin-only download links to wp.org and freemium),
read the docs, and get the starter kit again.

---

# Page Scaffold — home / variant-a

One layout/grouping variant for `home`, built directly from the priority guide above: every content
block is grouped into a section and given a structural role, still without colour, type, or component
decisions. This is the scaffold the `design` route fans Tailwind-HTML variants out from, section by
section. Only one variant is carried: the alternative "featured article" grouping was dropped because
the site launches with a single article, leaving nothing to feature against.

```yaml
page: "home"
variant-id: "variant-a"
built-from: "priority-guide.md"
```

## Sections (top to bottom)

### 1. Hero

Grouping: blocks 1 (Header) and 2 (Primary CTA).
Layout note: full-width band; a single constrained content column; name, then description, then the CTA
block stacked directly beneath, with the CTA above the fold.

### 2. The idea

Grouping: block 3 (The idea).
Layout note: full-width band, single centred column at a short reading measure, so the one-line
principle has room.

### 3. How it works

Grouping: block 4 (How it works, the four mechanism beats).
Layout note: four items; stacked single-column on small, two-column at the md breakpoint, four-across at
lg. Each beat links to the How it works page for greater detail.

### 4. Value preserved upward

Grouping: block 5 (the payoff).
Layout note: full-width band, single column; closes the three-beat 3-4-5 arc. Links to the How it works
page for the fuller value-preservation detail.

### 5. Articles

Grouping: block 6 (Articles teaser).
Layout note: a single article item as a full-width or single-column card; room to grow into a row once
more articles exist.

### 6. Footer CTAs

Grouping: block 7 (Secondary routes).
Layout note: full-width; routes laid out as a row, wrapping to stacked on small.

<!--
Cross-page note (captured during this session, for the how-it-works wireframe):
Home sections 3 (How it works) and 4 (Value preserved upward) both link to the How it works PAGE for
greater detail. That means the how-it-works page needs a value-preservation section of its own (the
theme of home block 5) so it can serve as the detail destination for home's payoff, alongside its four
mechanism sections. This lines up with the marketing pillar cluster, where "value preserved upward" is
one of the chain-walk derivative articles. Depth model: home carries the short statements -> the How it
works page carries the fuller detail -> articles go deeper still.

Methodology note: this artefact is a specification of a wireframe (content priority plus structural
grouping in words), not a rendered visual. Meaningful layout/variant decisions need HTML on screen;
that happens in the design route, which builds raw-Tailwind variants into the playground from this
scaffold and runs the visual gate before pinning one.
-->
