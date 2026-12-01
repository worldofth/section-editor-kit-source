# Evaluator Result: ds-10-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: passed
  browser: not-applicable
  overall: passed

## Phase 1 — docs-build (Isolated Sub-Package Profile)

`cd docs-site && npm run build` — `node_modules` already present, no install needed.

Result: **exit 0**, `33 page(s) built in 1.40s`. Starlight's internal-link validation
passed — every new/edited cross-link (`/defining-sections/sek-yml/#post-type-configs`
from both `install.mdx` and `reference/sek-yml.mdx`) resolved; a dangling internal link
or anchor would have failed the build, and it didn't. The two warnings present
(`[content] Entry docs → 404 was not found` and the `@astrojs/sitemap` missing `site:`
config warning) are pre-existing and config-level — neither references any file this
task touched. Root TypeScript tokens marked not-applicable per the task's `validations:
[docs-build]`.

## Phase 2 — Completeness + reconciliation audit

Independently re-ran the prescribed sweep:

```
rg -n 'block editor|Gutenberg|replaces the (default |block )?editor|takes over|\.sek\.yml|config/post-types|main\.yaml|opt-in|opts in|configured post type' docs-site/src/content/docs/
```

Every hit produced maps onto a row in the generator's enumerate-then-reconcile table —
checked line-by-line against `handoffs/generator-result-1.md`'s table (accounting for the
expected +line-number shift in `sek-yml.mdx`/`reference/sek-yml.mdx` caused by the
inserted paragraphs). No relevant hit was found outside the table.

As an extra check, also re-ran the generator's own secondary (line-wrap-catching) regex
(`native editor|classic editor|SEK editor|the editor (loads|replaces|mounts)|mounts (the
)?editor|every post type|all post types`). This surfaced a few additional lines not in the
table (`lost-values.mdx:44`, `composing-pages.mdx:19`, `reconciliation-in-depth.mdx:113`,
`your-first-section.mdx:168,171`, `core-concepts/reconciliation.mdx:9,15`,
`sections-and-fields.mdx:35`). Read each in context: all describe reconciliation/mount
timing or are screenshot alt-text — none assert or imply anything about which post types
SEK takes over (they describe behaviour *after* the editor is already established for a
post type). None are relevant hits under this task's scope, so their absence from the
table is not a completeness gap.

Targeted re-reads confirmed:

- `getting-started/install.mdx:53-56` — "The SEK editor replaces the default editor here
  because `page` is a configured post type on this theme (via
  `config/post-types/main.yaml`, the starter kit's catch-all)" — no longer reads as
  unconditional; names the specific resolving config. The `:::note` above it
  (lines 29-36) states the general per-post-type condition plainly: config resolves →
  takeover; no config → native editor retained, "even once the plugin is active and the
  theme has opted in."
- `defining-sections/sek-yml.mdx:23-33` — "no per-post-type block... A theme is either
  opted in... or it isn't" is now immediately followed by a paragraph distinguishing the
  theme-level binary opt-in from the "**separate**, per-post-type condition" that governs
  actual takeover (config resolves via a per-type file or `main.yaml`; otherwise native
  editor is kept). The two levels read as clearly distinct, not conflated.
- `reference/sek-yml.mdx:19-28` — "no third key... no per-post-type block" is now scoped
  explicitly ("That 'no per-post-type block' is scoped to this file only") with the same
  per-post-type takeover condition restated and a cross-link to `Post-type configs`.
- At least one page states the per-post-type rule plainly, mirroring
  `live-preview.mdx:7`'s phrasing style: both `install.mdx`'s `:::note` and
  `sek-yml.mdx`'s new paragraph state it in full ("...only when a config resolves for
  it... A post type with neither keeps its native WordPress editor").

No page describing the editor takeover still implies an unconditional/always-on
takeover.

## Phase 3 — Truthfulness against ds-10-1

Read `.context/praxis/specs/docs-site/tasks/ds-10-1/handoffs/generator-result-1.md`
(iteration 1, no retries). Cross-checked every new claim:

- "`main.yaml` continues to work as the deliberate apply-to-all catch-all" (ds-10-1, line
  9) and the `test_main_yaml_makes_takeover_apply_to_all_post_types` guard (`hasConfig`
  true for *any* post type when only `main.yaml` exists) — matches every "main.yaml
  catch-all" sentence added in ds-10-2; no page claims `main.yaml` is per-post-type-scoped.
- "a post type with no SEK config keeps its native editor" (ds-10-1, line 8, and the
  negative agent-browser reproduction showing Gutenberg retained) — matches the new
  "An unconfigured post type keeps its native WordPress editor" / "A post type with
  neither keeps its native WordPress editor" sentences exactly.
- No page invents a per-post-type key inside `.sek.yml` — ds-10-1 never touched
  `.sek.yml`'s schema (only `MetaBox::register()`/`shouldUseBlockEditor()`, gated on
  `hasConfig()` resolving against the `postTypes` directory), and the new prose
  consistently attributes per-post-type granularity to "a file matching that post type's
  slug, or the `main.yaml` catch-all" under the `postTypes` directory — never to a key
  inside `.sek.yml` itself.
- No page still says SEK replaces the editor for every post type unconditionally — the
  three named reframe targets are the only places that previously read that way, and all
  three are corrected (see Phase 2).

Prose is truthful against ds-10-1's shipped gate.

# Verdict
verdict: pass
iteration: 1
