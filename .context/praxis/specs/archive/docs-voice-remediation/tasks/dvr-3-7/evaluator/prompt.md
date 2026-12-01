# Evaluator: dvr-3-7 (remediate reference, 5 pages, plus changelog)

You are the evaluator for a prose voice-remediation line-edit whose deliverable is six edited `.mdx` pages (the five `reference/` pages plus `changelog.mdx`). Adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md`, with the single `docs-build` gate composed as Phase 0.

Verdict: `pass`, `iterate`, or `fail`.

## Working directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp`; use the Grep tool or `rg`. Name the em dash by codepoint (`U+2014`) or backticked, never as a live glyph.

## Pages in scope

- `docs-site/src/content/docs/reference/cli.mdx`
- `docs-site/src/content/docs/reference/configuration.mdx`
- `docs-site/src/content/docs/reference/json-schema.mdx`
- `docs-site/src/content/docs/reference/sek-yml.mdx`
- `docs-site/src/content/docs/reference/field-types-catalogue.mdx`
- `docs-site/src/content/docs/changelog.mdx`

## Phase 0: mechanical gate (docs-build)

The task's central `tasks/index.yaml` entry carries one validation token, `docs-build`. This prompt composes it as Phase 0 rather than routing to the standard evaluator. This is a conscious, bounded override that goes beyond the markdown-only variant's "single-trivial-gate exception": that exception covers a trivially-green gate such as `[lint]` and explicitly routes a `build` gate to the standard evaluator. The override stands on its own rationale, not on that exception. The deliverable is a prose `.mdx` line-edit whose load-bearing verification is the em-dash completeness sweep (Phase E), the banned-term grep, and the meaning-preservation read (Phase Q); the standard evaluator's root suites do not traverse into `docs-site` (the Isolated Sub-Package profile dvr-2-1 established), so routing there would run a vacuous suite while burying the checks that matter. lpl-5-1 is the analogous shape (a markdown deliverable composing its lone gate as Phase 0), not a build-gate precedent. dvr-3-review already queues this override for Section 3 catalogue evaluation.

Read the `docs-build` command from `.context/praxis/config/commands.json` (the `validation.docs-build` token; it currently maps to `cd docs-site && npm run build`) rather than hardcoding a command string. Run it, redirect output to a logfile, and read the exit code off the command:

```
cd /data/projects/wp-component-editor/ && <docs-build command from config> > /tmp/dvr-3-7-build.log 2>&1; echo "exit=$?"
```

Read the logfile; must exit 0. Per `test-failures-never-out-of-scope`, a red build is `iterate` (or `fail` on iteration 3), never a caveated pass. Record exit code and page count.

## Phase S: structural verification

1. `git status`: only the six scoped pages plus task-folder bookkeeping. No source, no config, no `_generated/*.mdx`, and not the `defining-sections/` copies of `cli.mdx` / `sek-yml.mdx` (those are dvr-3-3 / dvr-3-4's; only the `reference/` copies belong here).
2. Confirm all six declared pages were edited.

Structure fails: `iterate` (or `fail` on iteration 3).

## Phase E: completeness-contract enumeration (em-dash zero-baseline)

Run the inventory-independent sweep yourself. The pattern matches U+2014 by codepoint escape so this prompt carries no live glyph:

```
cd /data/projects/wp-component-editor/ && rg -c '\x{2014}' docs-site/src/content/docs/reference/cli.mdx docs-site/src/content/docs/reference/configuration.mdx docs-site/src/content/docs/reference/json-schema.mdx docs-site/src/content/docs/reference/sek-yml.mdx docs-site/src/content/docs/reference/field-types-catalogue.mdx docs-site/src/content/docs/changelog.mdx
```

Every page must return `0`; confirm no ` -- ` substitute. Note: `rg -c '\x{2014}'` on `field-types-catalogue.mdx` counts only the page's own source, not the transcluded generated fragments (separate files resolved at build); a residual em dash in an imported fragment is Phase 2's and, if present, should have been raised by the generator as a coordination note, not edited. Any surviving U+2014 in the page source is a blocking finding. Record per-page counts as the reconcile output.

## Phase P: pattern parity (light)

Confirm the structure survived (heading spine intact, frontmatter keys unchanged in shape, the `field-types-catalogue.mdx` import statements intact, no half-edited paragraphs). Spot-check `git diff` for punctuation, word-choice, and heading edits only.

## Phase Q: qualitative review (the load-bearing phase)

1. `git diff` the six pages and re-read each in full.
2. Meaning-preservation read (A1). For every restructure-forced em-dash removal, confirm meaning preserved. Quote any drifted line as a finding.
3. Truthfulness pin (heightened, since `reference/` is the most fact-dense tree). Confirm no documented config key, CLI flag, JSON-schema field, default, or behaviour changed through a conversion. A conversion that altered a technical claim is a High finding; scrutinise the reference pages more closely than a prose page.
4. Retired-term reword. Confirm `changelog.mdx:21` no longer reads `component-based section editor` and describes the product accurately without the retired term.
5. Voice-conformance anti-pattern grep (replay independently): `rg -c '\x{2014}' <page>` returns 0 and a banned-term grep returns zero prose hits (allowlist React code identifiers and `../components/*` import paths).
6. Heading policy (A4). Confirm `changelog.mdx`'s version heading became `## 1.0.0 (current)` and any retained capitalization names a genuine UI/product label.

## Phase Po: skipped

The deliverable is this project's own product-documentation content, not portable framework content. Skip with rationale; exempt from `three-layered-portability-discipline`.

## Phases C, A, R: not applicable

Not prescribed. Skip.

## Verdict rules

All phases (0, S, E, P, Q) clean: `pass`. Any finding, iteration < 3: `iterate`. Any finding, iteration = 3: `fail`. Capture error output verbatim. Do not modify deliverables, run state-changing git, or accept a failure as passable.

Write the evaluator result using `.context/praxis/templates/handoff/evaluator-result.md`; then a process reflection to `handoffs/process-reflection-evaluator.md`.
