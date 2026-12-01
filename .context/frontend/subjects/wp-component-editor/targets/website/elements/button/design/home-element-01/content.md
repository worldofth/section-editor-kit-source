# Content — E3 Button element

The button is a primitive: its **label is content supplied by each instance**, not baked into the
element. This pin ships the on-dark primary variant; the copy below records the labels it carries in
its current home uses, grounded in the home `content-hierarchy.md` and the target `sitemap.md`.

## Label (instance content)

The element renders whatever verb-led label the instance projects into its default slot. Current home
instances:

- **Get the starter kit** — the site-wide primary CTA, carried by the F1 footer and the F2 CTA band,
  always pointing at the Starter kit page. This is E3's canonical use ("recurs on four of five pages,
  always pointing at the starter kit").

## Notes for reuse

Other pages project their own verb-led, term-bank-clean labels (for example the Starter kit page's
"Download the starter kit") into the same element. Labels must avoid the banned CTA vocabulary
(`powerful`, `easy`, `solution`, and the rest of the terminology-bank ban). The destination `href` is
a per-instance, production-port-time concern — the element carries a placeholder.
