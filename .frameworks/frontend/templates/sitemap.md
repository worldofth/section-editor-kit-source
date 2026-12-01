# Sitemap — {target}

The whole-site information architecture for the `{target}` build target, owned entirely by the
`sitemap` route. Every page below was placed here after reading marketing's page-ideas and
discovery's foundation (see `references/context-consumption.md`) — this file is where those inputs
converge into a single map, not a restatement of either source. `wireframe` and `design` descend page
by page from what's defined here.

## {Page name}

One or two sentences of prose: what this page is, and where it sits in the site's overall shape (a
top-level destination, a page reached only from another page, a conversion door).

```yaml
page: "{page-id}"
purpose: "{one sentence — why this page exists}"
intent: "{one sentence — what the visitor should think or feel leaving this page}"
primary-cta: "{the one action this page wants the visitor to take}"
user-flow:
  entry: "{how visitors typically arrive at this page — primary nav, a campaign link, another page}"
  exit: "{where this page sends the visitor next once the primary CTA is taken, or declined}"
```

## {Page name}

One or two sentences of prose describing this page.

```yaml
page: "{page-id}"
purpose: "{...}"
intent: "{...}"
primary-cta: "{...}"
user-flow:
  entry: "{...}"
  exit: "{...}"
```

<!--
Repeat one `## {Page name}` section per page in the site. Keep the prose short — the YAML block
carries the structured fields a downstream route reads programmatically (purpose / intent /
primary-cta / user-flow), the prose carries the reasoning a human re-reading this file later needs
that the YAML block doesn't. This is deliberately light Markdown plus small YAML blocks, not a
heavier structured schema — the artefact weight the spec's Data Models section calls for.
-->
