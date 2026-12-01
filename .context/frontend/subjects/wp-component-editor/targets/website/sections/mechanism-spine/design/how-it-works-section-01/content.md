# Content — mechanism-spine (how-it-works-section-01)

The grounded copy the spine carries, in spine order. Source: `pages/how-it-works/content-hierarchy.md`
(blocks 2–6), voice per brand `voice.yaml`.

## Origin node — one decision

**One decision**

Four properties follow from that one decision, and each protects a section's meaning across a handover.

## 01 — Co-located config

A section is a YAML file plus a Blade template, living side by side in your theme. The config declares the
fields; the template renders them. Everything about what a section is and how it looks sits in one place
you can open and reason about, instead of tracing it across four systems.

_In-section link: Read the article →_ (co-located config / the frontend analogy in full)

## 02 — Source of truth in version control

Because the config is a file, it lives in git: reviewable in a pull request, diffable across changes,
portable to another site by copying the files. The database holds the content an editor entered; the
config holds the definition, and the definition is the source of truth, not a copy that drifts.

_In-section link: Read the article →_ (config as source of truth; the ACF + JSON-export contrast)

## 03 — Schema-evolution safety

Configs change. When you rename a field, remove one, or add another, reconciliation re-shapes the saved
data to match the new config the next time the editor opens the page: missing fields get defaults, removed
fields move to Inactive Fields (lost values, recoverable), renamed sections run their migration rules. A
config change never breaks a saved page.

_In-section link: Read the article →_ (schema-evolution safety; reconciliation and lost values in depth)

## 04 — Data and frontend separation

The data an editor enters and the template that renders it are separate concerns. Change the template and
the content is untouched; change the content and the template is untouched. That separation lets a dev
restyle a section without disturbing an editor's work, and an editor edit without risking the build.

_In-section link: Read the article →_ (data and frontend separation)

## Terminal node — the payoff

**The payoff — Value preserved upward**

Put the four together and a section carries its own meaning forward. The value your discovery and design
work created — why this section exists, what it is for, how it behaves — survives the handover to the next
dev, the editor, and the maintainer, instead of eroding across the chain. Meaning is the carrier of value,
and structure is what keeps the meaning intact.

_In-section link: Read the article →_ (the value-preservation article; the fuller detail home's payoff
block routes into)
