# Priority Guide — how-it-works

Content and elements for the `how-it-works` page, sorted by hierarchy from top to bottom. No colour, no
real font, no final visual treatment, and no layout notes of any kind: this is the taste-free content
stage that precedes any layout or visual exploration. The copy below is grounded in the brand voice and
the derived marketing messaging, not placeholder text; its arrangement here carries priority order only.

This is the mechanism page and the article-marketing landing. It sits at the "detail" altitude of the
site's depth model: home carries the short mechanism statements, this page carries the fuller detail,
and the articles go deeper still. Per the sitemap it is structured as four mechanism sections (each
linking to its deeper article when one exists, hinting at upcoming ones) plus a value-preservation
section that serves as the detail destination for home's payoff. The article links are in-section
content, not the page CTA; the page CTA is a starter-kit link at the foot.

```yaml
page: "how-it-works"
sitemap-ref: "how-it-works"
grounded-in:
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/discovery/subjects/wp-component-editor/foundation.md"
  - ".context/frontend/subjects/wp-component-editor/targets/website/sitemap.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/pillar-cluster-architecture-v1.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md"
```

## 1. Intro — the mechanism, framed

How SEK works.

SEK borrows a discipline from frontend development: split your work by section, not by technology. A
section is one articulable unit (its fields, its config, and its template) kept together instead of
scattered across a template file, a JSON export, the database, and the editor UI. Four properties follow
from that one decision, and each is what protects a section's meaning across a handover.

## 2. Co-located config

A section is a YAML file plus a Blade template, living side by side in your theme. The config declares
the fields; the template renders them. Everything about what a section is and how it looks sits in one
place you can open and reason about, instead of tracing it across four systems.

In-section link to the deeper article (co-located config / the frontend analogy in full).

## 3. Source of truth in version control

Because the config is a file, it lives in git: reviewable in a pull request, diffable across changes,
portable to another site by copying the files. The database holds the content an editor entered; the
config holds the definition, and the definition is the source of truth, not a copy that drifts.

In-section link to the deeper article (config as source of truth; the ACF + JSON-export contrast).

## 4. Schema-evolution safety

Configs change. When you rename a field, remove one, or add another, reconciliation re-shapes the saved
data to match the new config the next time the editor opens the page: missing fields get defaults,
removed fields move to Inactive Fields (lost values, recoverable), renamed sections run their migration
rules. A config change never breaks a saved page.

In-section link to the deeper article (schema-evolution safety; reconciliation and lost values in
depth).

## 5. Data and frontend separation

The data an editor enters and the template that renders it are separate concerns. Change the template
and the content is untouched; change the content and the template is untouched. That separation is what
lets a dev restyle a section without disturbing an editor's work, and an editor edit without risking the
build.

In-section link to the deeper article (data and frontend separation).

## 6. Value preserved upward — the payoff

Put the four together and a section carries its own meaning forward. The value your discovery and design
work created (why this section exists, what it is for, how it behaves) survives the handover to the next
dev, the editor, and the maintainer, instead of eroding across the chain. Meaning is the carrier of
value, and structure is what keeps the meaning intact.

Link to the value-preservation article. This is the fuller detail that home's payoff block routes into.

## 7. CTA — get the starter kit

The page CTA, placed at the foot per the sitemap: `Get the starter kit`, with a short line that it is
the fastest way to see all four properties working in a real theme.
