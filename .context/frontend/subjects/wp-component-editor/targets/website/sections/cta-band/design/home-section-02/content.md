# Content — F2 CTA / invitation band (home instance)

The grounded copy the CTA band carries. The card chrome + the button are shared across pages; the
framing and support copy is the per-page variation (the component's `framing` and `support` named
slots). Below is home's instance, grounded in the home `content-hierarchy.md` block 2 (primary CTA).

## Framing line (projected into the `framing` slot)

Run it before you read a word of docs.

## Support line (projected into the `support` slot)

The starter kit installs SEK into a real theme, so you can define a section and watch it work.

## Action (shared chrome — E3 Button element)

Get the starter kit — the composite CTA's direct, accessible button, pointing at the Starter kit page.
Held high on home so the explore-first visitor who would rather try than read is served before the
argument is made.

## Notes for per-page reuse

Other pages project their own framing/support copy into the same band while inheriting the card chrome
and the shared button — for example a mid-page secondary "prefer to try first"
invitation on Compare, or a soft, late invitation on the Article page. The band's weight and vertical
placement are set by the instance, not the shared base. All instances now render at one consistent full
width (the standard `max-w-6xl` wrapper) — the article instance's former narrower `max-w-3xl` reading-
measure alignment was retired so the band reads identically across the whole site.
