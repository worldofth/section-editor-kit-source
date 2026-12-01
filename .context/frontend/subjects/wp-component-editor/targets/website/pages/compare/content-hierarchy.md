# Priority Guide — compare

> **Superseded 2026-11-19 (paid copy):** the paid group and the "Which tier fits" paid card below are superseded by the shipped `marketing-site/src/components/sections/CompareMatrix.astro` and `marketing-site/src/pages/compare.astro` (gl-7.5-1, maker-approved at its copy gate; live since gl-7.5-2): the paid group is now headed "Sections and bulk changes" with the rows Global sections, Mass Migration and Section Usage, each paid-only (global sections is not free, whatever block 2's "Defining sections" line below says), and the Teams-and-scale framing, the "Team and multi-site maintenance" row and the Support row are gone. The free card is now titled "Sections, fields, and safe changes" (gl-7.55-1, maker-approved at its copy gate; live since gl-7.55-2; phase-7.5-review M2), so block 4's solo/team chooser framing below is gone: the chooser contrasts what each tier holds, not who it is for. The playground copy is a design harness and is left as it is.

Content and elements for the `compare` page, sorted by hierarchy from top to bottom. No colour, no real
font, no final visual treatment, and no layout notes of any kind: this is the taste-free content stage
that precedes any layout or visual exploration. The copy below is grounded in the brand voice and the
derived marketing messaging, not placeholder text; its arrangement here carries priority order only.

This is the plugin-download hub. It lays out every feature grouped by capability area, with each feature
marked free or paid, so a visitor can see the shape of what free covers versus what paid adds and pick a
tier without feeling upsold. Each feature group links to its own docs page for more detail. Per the
sitemap the download links live inside the tier content (free routes to wp.org or freemium, paid routes
to freemium) rather than as a standalone page CTA, and the starter kit stays the site-wide primary door,
reachable from here. The free/paid split is provisional (carried from the brand foundation and firming
up downstream): nearly everything sits in free (free is a complete, usable product, with live preview
included), and paid is concentrated in a single, provisional teams-and-scale group rather than a fixed
feature matrix that is not yet decided.

```yaml
page: "compare"
sitemap-ref: "compare"
grounded-in:
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/discovery/subjects/wp-component-editor/foundation.md"
  - ".context/frontend/subjects/wp-component-editor/targets/website/sitemap.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md"
```

## 1. Intro — the honest boundary

Compare free and paid.

SEK's free tier is a complete, usable product, not a trial. This page lists every feature, grouped by
what it does, and marks each one free or paid, so you can see exactly where the boundary sits and pick
the tier that fits, with no sales push. Whichever you choose, the fastest way in is the starter kit.

## 2. The feature comparison — grouped, free vs paid

Every feature, grouped by capability area, each feature marked as present in Free, Paid, or both. Each
group links to its own docs page for more detail. The Free and Paid tiers each carry their download
route here: the free tier links out to the plugin on wp.org or via freemium; the paid tier links to the
paid route on freemium.

The groups and their features (all free unless marked otherwise):

- Defining sections (links to its docs page): define section types in YAML config; the field types (around thirty, all variants of one field class); Blade templates; handles; global sections. All free.
- Editing (links to its docs page): compose pages from sections; edit values; live preview; inactive fields and lost values. All free.
- Schema evolution (links to its docs page): reconciliation on load; migration rules; safe config changes that never break a saved page. All free.
- Source of truth and portability (links to its docs page): config in git; pull-request review; portable across sites; data and frontend separation. All free.
- Teams and scale (links to its docs page): the paid additions, aimed at more than one person maintaining the sections and running many sites, plus support. Paid, and provisional: the exact set is still firming up.

The visible pattern this produces is deliberate: nearly every feature sits in Free, with Paid
concentrated in the single provisional Teams-and-scale group. That honestly reflects the free-is-the-
whole-product positioning while giving a per-feature, per-group, docs-linked view of the boundary.

(Provisional: the free/paid boundary is carried from the brand foundation and firms up downstream. Keep
paid features in the Teams-and-scale group light and honest until the split is settled.)

## 3. Prefer to try first? — the starter kit

The starter kit is the fastest way to have SEK running in a real theme, and installing it installs the
plugin. It stays the primary door whichever tier you land on. Links to the Starter kit page.

## 4. Which tier fits

A short, honest chooser framed as prediction, not persuasion: if you are solo or on a first project,
free is the whole product, so start there; if you are a team maintaining sections together or running
many sites, paid's additions are aimed at you once they firm up.

## 5. Still deciding? — docs and exits

The docs cover install and defining your first section for either tier. Read the docs, or start with the
starter kit.
