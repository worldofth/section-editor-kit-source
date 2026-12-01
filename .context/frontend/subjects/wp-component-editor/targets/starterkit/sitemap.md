# Sitemap — starterkit

The whole-site information architecture for the `starterkit` build target, owned entirely by the
`sitemap` route. The starter kit is a WordPress theme that carries SEK as a dependency, and this map
is deliberately thin: the kit ships a single page whose whole job is to showcase SEK's section and
field vocabulary in a real theme. Marketing's `2026-h2` conversion-hub session names the starter kit
as the primary conversion door for the subject ("the starter kit becomes the primary conversion path
and the main entry point") but is website-scoped and enumerates no theme pages, so this page is
grounded in discovery's foundation (the dev-as-evaluator and the engagement-bringer editor, and the
`all-options-on-display` value) rather than inherited from a marketing inventory. The single page is
the entire IA; `wireframe` and `design` descend into it to author the section types and fields it
shows.

## Showcase

The theme's front page and the entire kit. Installing and activating the starter kit renders this
page: a sequence of section types composed so that, together, they exercise the full set of field
types SEK offers. It is the whole information architecture of this target, not a conversion door in
the marketing sense and not reached from any other page. The "which section types, in what order,
covering which fields" work is section- and field-altitude content that `wireframe` and `design`
descend into for this page.

```yaml
page: "showcase"
purpose: "Show SEK's full field vocabulary working in a real theme by composing a sequence of section types that together exercise every field type the kit ships, so a dev sees the whole palette at once instead of reading about it."
intent: "The dev can predict the full extent and learning cost of what SEK's sections and fields can do, and trusts this is a real theme to build on rather than a toy; the editor behind them sees the whole vocabulary they would compose with."
primary-cta: "Open this page in the editor to see how it's composed."
user-flow:
  entry: "Installing and activating the starter kit lands here, since it is the theme's front page; also opened from the WordPress admin as the demo page. Upstream, the marketing website's Starter kit page routes the download that leads here."
  exit: "Into the WordPress editor and admin to inspect and edit these sections (the primary action); or out to the docs for the define-your-first-section how-to; or back to the SEK website to compare tiers or upgrade. There is no other in-theme page to move to, by design."
```
