# Priority Guide — article

Content and elements for the `article` page, sorted by hierarchy from top to bottom. No colour, no real
font, no final visual treatment, and no layout notes of any kind: this is the taste-free content stage
that precedes any layout or visual exploration. The copy below is grounded in the brand voice and the
derived marketing messaging, not placeholder text; its arrangement here carries priority order only.

This page is both the individual-article template and the one instance the site ships at launch, so it
never launches a blank shelf. It is the brand's Caregiver give-away content: it hands over the reasoning
that produced SEK as standalone value to the reader's craft, teaching the reader to think in sections
whether or not they adopt the tool. Adoption is a downstream side-effect, not the ask, so the CTA is a
composite invitation placed late rather than a hard close. The launch instance is the keystone essay of
the marketing pillar cluster (the frontend-borrow overview); the body below is drafted as representative
structure since this is a template, with the real long-form writing filled in downstream. The dedicated
article index page is deliberately deferred, so this page is the article itself, not a listing.

```yaml
page: "article"
sitemap-ref: "article"
grounded-in:
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/discovery/subjects/wp-component-editor/foundation.md"
  - ".context/frontend/subjects/wp-component-editor/targets/website/sitemap.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/pillar-cluster-architecture-v1.md"
```

## 1. Article header

Title: Split by section, not by technology.

Standfirst: A discipline frontend developers already trust, brought to WordPress: keep a section's
meaning in one place, and it survives every handover.

Byline and meta: author, date, and reading time. The byline signals a person thinking, not a brand
broadcasting.

## 2. Article body — the reasoning, given away

The essay itself, drafted here as representative structure since this is the template and its launch
instance; the real long-form writing is filled in downstream. Roughly four movements, each a subhead:

- Where section meaning goes to die. The problem named as a principle, not a pitch: a section's meaning is split across a template file, a JSON export, the database, and the editor UI, so no single place holds what the section is for, and across handovers it erodes.
- What frontend developers already do. The borrow: frontend work splits by component (by section, in this language) not by technology, so one unit holds its own concern.
- Config as the one place. Bring that discipline to WordPress: a section is a YAML config plus a Blade template, kept in version control. The definition is the source of truth, reviewable in a pull request, portable across sites.
- Meaning is the carrier of value. The close: the more meaning a section keeps in one place, the more of the value your discovery and design work created survives into the client's daily use.

The register is idea-led, teaching the reader to think in sections; the tool is barely named until the
reader wants it.

## 3. The invitation

A composite CTA placed late, reading as an invitation rather than a close: warm framing (if this way of
thinking fits how you work, the starter kit lets you try it in a real theme) wrapped around the `Get the
starter kit` button. Adoption is the side-effect, so it sits after the give-away rather than
interrupting it.

## 4. Keep reading

Wayfinding to stay and learn: a link to another article (a cluster derivative such as config as source
of truth, or lost values) and a link to How it works. On a site launching with one article this starts
light and grows into a fuller row as more articles ship.

## 5. Footer / exits

The site footer routes: get the starter kit, How it works, and read the docs.
