# Priority Guide — {page}

Content and elements for `{page}`, sorted by hierarchy from top to bottom. No colour, no real font,
no final visual treatment — if it starts looking designed, stop. This is the taste-free content stage
that precedes any layout or visual exploration: the copy below is grounded copy, drawn from
`voice.yaml` and this page's derived messaging, not placeholder text, but its arrangement here carries
no layout information — only priority order.

```yaml
page: "{page-id}"
sitemap-ref: "{the matching page-id in sitemap.md}"
grounded-in:
  - "{path to the voice.yaml, foundation.md, or marketing session artefact this page's copy draws from}"
```

## 1. {Content block name — e.g. Headline}

{The actual grounded copy for this block. If copy isn't drafted yet, a structural description of
what the block needs to say is acceptable — but prefer real copy over a placeholder the moment voice
and messaging grounding are available.}

## 2. {Content block name — e.g. Supporting proof point}

{...}

## 3. {Content block name}

{...}

<!--
Number the blocks in the order they should appear — the numbering IS the hierarchy, not a layout
instruction. Add or remove numbered blocks freely; there is no fixed content-block count. Resist any
urge to add colour, spacing, or component choices here — layout exploration belongs to the `wireframe`
route's rendered grayscale variants downstream, and colour, type, and component styling to the `design`
route's variants past that. This file stays taste-free by construction: the moment it starts looking
designed, stop and move the visual decisions downstream.
-->
