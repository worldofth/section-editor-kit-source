## What was implemented

Trimmed the reference-repo dev-harness leakage out of the two getting-started
pages and corrected the example filesystem paths, so both pages now describe
adopter-standard WordPress rather than this repository's private Bedrock +
Docker + `Makefile` development environment.

In `install.mdx`: removed the Bedrock mention from the Prerequisites bullet
(now reads plainly "WordPress on PHP 8.2+"), removed the "rebuild from source,
see the repository README.md" clause from the plugin-build bullet (kept the
true adopter-relevant fact — editor assets ship pre-compiled in `dist/`, there
is nothing to build), and removed the entire "Local development with Docker"
section (heading, `make up`/`make isAccessible`/`make permalinks SITE=free`
code block, and the `SITE=` caution). Per the prompt's fallback instruction,
replaced the section's closing pointer with a single plain cross-link sentence
— "Continue to [Your first section](/getting-started/your-first-section/)." —
so the page doesn't dead-end.

In `your-first-section.mdx`: replaced the `make up`/`make isAccessible`/`make
permalinks SITE=free` code block and its `:::caution` (about needing
`SITE=free`) with a generic prerequisite bullet stating the site must be
reachable with pretty permalinks enabled via WordPress Settings → Permalinks
(any non-plain structure), which is what the editor and its REST calls
actually require. Fixed the two Bedrock-layout example paths
(`site/web/app/themes/starterkit-classic/...`) to the adopter-standard
`wp-content/themes/starterkit-classic/...` layout, in both the section-config
code comment and the post-type-config code comment.

All other content — the two-paths framing, the starter-kit and plugin-only
walkthroughs, the `.sek.yml` example, the config/template/registration
walkthrough, the `$sekAttr`/`sek_text()` render contract prose, the `_sek_data`
explanation, and all cross-links — was left untouched.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/install.mdx` — dropped Bedrock framing from Prerequisites, dropped README-rebuild clause from the plugin-build bullet, removed the entire "Local development with Docker" section and replaced its closing sentence with a plain cross-link to Your first section.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/your-first-section.mdx` — replaced the `make`/`SITE=` prerequisite block + caution with a generic "pretty permalinks enabled via Settings → Permalinks" prerequisite bullet; fixed two Bedrock-layout example-path code comments to the adopter-standard `wp-content/themes/...` layout.

## Residue sweep output

```
$ rg -n 'Local development with Docker|make .*SITE=|Bedrock' docs-site/src/content/docs/getting-started/install.mdx docs-site/src/content/docs/getting-started/your-first-section.mdx; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1

$ rg -Fn 'site/web/app/themes' docs-site/src/content/docs/getting-started/install.mdx docs-site/src/content/docs/getting-started/your-first-section.mdx; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1

$ rg -Fn 'README.md' docs-site/src/content/docs/getting-started/install.mdx; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1

$ rg -Fn 'SITE=free' docs-site/src/content/docs/getting-started/install.mdx docs-site/src/content/docs/getting-started/your-first-section.mdx
$ rg -Fn 'SITE=premium' docs-site/src/content/docs/getting-started/install.mdx docs-site/src/content/docs/getting-started/your-first-section.mdx
(both zero matches, exit 1)
```

All four sweeps returned zero matches (`rg` exit code 1 = no match found), confirming the residue is fully removed from both pages.

## Build

```
$ cd docs-site && npm run build
...
08:49:50 [build] 33 page(s) built in 1.28s
08:49:50 [build] Complete!
```

Build completed green. The only warnings emitted (`[content] Entry docs → 404
was not found` and the sitemap-integration `site` option warning) are
pre-existing and unrelated to this task's edits — they were not introduced by
this change and no MDX/build error was introduced.

## Deviations

None. Implemented exactly per the prompt: both example-path fixes applied
verbatim, the Docker section fully removed with the prescribed plain
cross-link fallback sentence, the Bedrock/README clauses dropped without
inventing new adopter content, and the `your-first-section.mdx` permalinks
prerequisite reframed generically (Settings → Permalinks, non-plain
structure) exactly as specified. `reference/sek-yml.mdx` was read for context
only, per the boundary, and not edited.

## Coordination notes

None. This task's edits are confined to the two named getting-started pages;
no sibling task's deliverable was touched, and no cross-task prerequisite was
discovered during implementation.

## Lessons applied

- `spec-assumption-verification` (weight 3) — applied the truthfulness pin
  directly: verified via live read of both pages (Step 1 of the prompt) that
  the Docker/make/Bedrock framing was indeed reference-repo-specific leakage,
  then replaced it with the adopter-standard WordPress path (activate plugin,
  activate/opt-in theme under `wp-content/themes/`, enable pretty permalinks
  via Settings → Permalinks) rather than inventing new adopter steps. Did not
  bake in any unverified assumption about what an adopter's environment looks
  like beyond plain WordPress.
- `test-failures-never-out-of-scope` (weight 5) — ran the full `docs-site`
  build after the edits rather than assuming MDX correctness; build came back
  green (33 pages, no errors) before this handoff was written.
