# Priority Guide — starter-kit

Content and elements for the `starter-kit` page, sorted by hierarchy from top to bottom. No colour, no
real font, no final visual treatment, and no layout notes of any kind: this is the taste-free content
stage that precedes any layout or visual exploration. The copy below is grounded in the brand voice and
the derived marketing messaging, not placeholder text; its arrangement here carries priority order only.

This is the site's primary conversion door (per the marketing conversion-hub): the landing page
campaigns route to directly, offering the starter kit as a try-first install where the download is the
install (the kit requires the SEK plugin as a dependency). Its register leans on concrete mechanics and
trust rather than home's idea-led framing, while staying voice-honest: claim first, no hype, term-bank
clean. The download event is first-party and instrumented, so this page carries the actual convert
action; the plugin-only route is a quiet secondary off-ramp handed to Compare.

```yaml
page: "starter-kit"
sitemap-ref: "starter-kit"
grounded-in:
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/discovery/subjects/wp-component-editor/foundation.md"
  - ".context/frontend/subjects/wp-component-editor/targets/website/sitemap.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/pillar-cluster-architecture-v1.md"
```

## 1. Hero — the offer and primary CTA

A starter kit that installs SEK into a real theme.

Download it, activate it, and you have a working SEK setup: example sections you can read, edit, and
build on, running in an actual theme.

A composite CTA (warm framing wrapped around a direct, accessible button) labelled `Download the
starter kit`. Supporting line: it is free, and the kit requires the SEK plugin as a dependency, so
downloading the kit installs the plugin too. The download is the install.

This is the conversion action, held at the top. Tighter and more action-led than home's composite CTA,
because this is the surface where the dev converts.

## 2. See it in the editor

The hero's claim ("example sections you can read, edit, and build on") shown, not just told, the moment
the visitor lands. This beat carries a single product screenshot of the SEK editor's live-preview
split-pane, captured mid-edit: the Hero section's headline being typed on the left, the same words
rendering live in the page preview on the right, in one frame.

Heading: Edit on the left, watch it render on the right.
Body: Activate the theme and the kit's example sections are already composed onto a page. Edit the
content and it renders live beside it — you are seeing exactly what ships as you work, not a preview you
have to reload.

Placed directly under the hero as the landing product-proof: the hero names the offer, and this shows
it working before the detail is enumerated (show, then tell — "What you get" follows). It is a free-tier
surface (the free editor), correct for this try-first page. The live-preview frame is chosen
deliberately over a separate render shot: the split-pane shows the edit and the rendered result at once,
which is the mechanism's whole point — a separate "what it renders" beat would only restate what this
frame proves. The capture is taken mid-edit (a word half-typed, mirrored live in the preview) so the
edit-to-render link reads as causal, not merely spatial. Carried by the bespoke
`editor-live-preview-midedit` capture.

## 3. What you get

A theme already wired for SEK, carrying a handful of example section types (each a YAML config plus a
Blade template) you can read and adapt, with the plugin pulled in as a dependency. Everything is
version-controlled and yours to change from the first commit.

## 4. The download is the install — how it works

Three beats:

- The kit is a theme that requires the SEK plugin, so installing the kit pulls the plugin in with it.
- Activate the theme and the example sections are already composed onto a real page.
- Each section is config plus a Blade template living in the theme, in git, yours to edit or to define your own from.

## 5. Why start here

Three trust points:

- Version-controlled and yours: the kit's sections live in your repo, reviewable in a pull request, portable across sites.
- A real theme, not a demo sandbox: you are seeing how SEK works in production, not a marketing mock.
- Nothing locked: read the config, change a field, define your own section from the example.

## 6. After you install

Once it is running, the docs carry the install how-to and defining your first section from scratch.
Links to the Docs.

## 7. Just want the plugin?

If you would rather run the plugin on its own without the theme, you can install it directly from
wp.org, or compare the free and paid tiers first. Links to Compare (and out to wp.org).

The plugin-only path is deliberately low: this page's job is to convert on the kit, so the plugin-only
route is kept as a quiet off-ramp near the foot rather than competing at the top.

## 8. Final CTA

A repeat of the primary CTA, `Download the starter kit`, with a short line that it is the fastest way to
have SEK running in something real.
