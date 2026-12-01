# Evaluator: dvr-3-2 (remediate core-concepts, 6 pages)

You are the evaluator for a prose voice-remediation line-edit whose deliverable is six edited `.mdx` pages. The deliverable is markdown, so this prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`, with the task's single `docs-build` gate composed as Phase 0.

Verdict: `pass`, `iterate`, or `fail`.

## Working directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp`; use the Grep tool or `rg`. Name the em dash by codepoint (`U+2014`) or backticked, never as a live glyph, or your evidence text trips the grep.

## Pages in scope

- `docs-site/src/content/docs/core-concepts/sections-and-fields.mdx`
- `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx`
- `docs-site/src/content/docs/core-concepts/global-sections.mdx`
- `docs-site/src/content/docs/core-concepts/config-as-source-of-truth.mdx`
- `docs-site/src/content/docs/core-concepts/reconciliation.mdx`
- `docs-site/src/content/docs/core-concepts/lost-values.mdx`

## Phase 0: mechanical gate (docs-build)

The task's central `tasks/index.yaml` entry carries one validation token, `docs-build`. This prompt composes it as Phase 0 rather than routing to the standard evaluator. This is a conscious, bounded override that goes beyond the markdown-only variant's "single-trivial-gate exception": that exception covers a trivially-green gate such as `[lint]` and explicitly routes a `build` gate to the standard evaluator. The override stands on its own rationale, not on that exception. The deliverable is a prose `.mdx` line-edit whose load-bearing verification is the em-dash completeness sweep (Phase E), the banned-term grep, and the meaning-preservation read (Phase Q); the standard evaluator's root type-check, lint, test, and build do not traverse into `docs-site` (the Isolated Sub-Package profile dvr-2-1 established), so routing there would run a vacuous suite while burying the checks that matter. lpl-5-1 is the analogous shape (a markdown deliverable composing its lone gate as Phase 0), not a build-gate precedent. dvr-3-review already queues this override for Section 3 catalogue evaluation.

Read the `docs-build` command from `.context/praxis/config/commands.json` (the `validation.docs-build` token; it currently maps to `cd docs-site && npm run build`) rather than hardcoding a command string. Run it, redirect output to a logfile, and read the exit code off the command (not off a pipe):

```
cd /data/projects/wp-component-editor/ && <docs-build command from config> > /tmp/dvr-3-2-build.log 2>&1; echo "exit=$?"
```

Read the logfile; the build must exit 0. Per `test-failures-never-out-of-scope`, a red build is `iterate` (or `fail` on iteration 3), never a caveated pass. Record the exit code and page count.

## Phase S: structural verification

1. `git status`: only the six scoped pages plus task-folder bookkeeping may be modified. No source, no config, and no `docs-site/src/lib/field-reference/_generated/*.mdx`. A modified generated fragment is a hard finding.
2. Confirm all six declared pages were edited (not a subset dropped).

Structure fails: `iterate` (or `fail` on iteration 3); do not proceed until confirmed.

## Phase E: completeness-contract enumeration (em-dash zero-baseline)

Run the inventory-independent sweep yourself; do not trust the generator's claim or the research audit list. The pattern matches U+2014 by codepoint escape so this prompt carries no live glyph:

```
cd /data/projects/wp-component-editor/ && rg -c '\x{2014}' docs-site/src/content/docs/core-concepts/sections-and-fields.mdx docs-site/src/content/docs/core-concepts/handles-and-blade.mdx docs-site/src/content/docs/core-concepts/global-sections.mdx docs-site/src/content/docs/core-concepts/config-as-source-of-truth.mdx docs-site/src/content/docs/core-concepts/reconciliation.mdx docs-site/src/content/docs/core-concepts/lost-values.mdx
```

Every page must return `0`; also confirm no ` -- ` sentence-break substitute was introduced. Any surviving U+2014 is a blocking finding. Record the per-page counts as the reconcile output.

## Phase P: pattern parity (light)

Edits to existing pages: confirm the structure survived (heading spine intact modulo the intended `handles-and-blade` heading em-dash removal, frontmatter keys unchanged in shape, no half-edited paragraphs, no dangling cross-references). Spot-check `git diff` that changes are punctuation, word-choice, and heading edits only.

## Phase Q: qualitative review (the load-bearing phase)

1. `git diff` the six pages and re-read each in full.
2. Meaning-preservation read (A1, the check no grep can perform). For every line where an em dash was removed by a restructure, confirm meaning is preserved: no comma-splice, no run-on, no dropped information, no shifted emphasis. Quote any drifted line as a finding.
3. Truthfulness pin. No documented fact changed (signatures, keys, commands, paths, attributes, behaviours). A conversion that altered a technical claim is a High finding.
4. Terminology. No banned-bank term leaked into prose (allowlist React code identifiers and `../components/*` import paths).
5. Voice-conformance anti-pattern grep (replay independently): `rg -c '\x{2014}' <page>` returns 0 and a banned-term grep returns zero prose hits.
6. Heading policy (A4). Confirm the `handles-and-blade` heading em dash is gone and any retained capitalization names a genuine UI/product label.

## Phase Po: skipped

The deliverable is this project's own product-documentation content, not cross-project portable framework content. The pages legitimately name the product, WordPress, and CLI commands as subject matter; a portability grep would surface those as expected subject-matter hits. Skip with rationale; the task is exempt from `three-layered-portability-discipline`.

## Phases C, A, R: not applicable

Not prescribed. Skip.

## Verdict rules

All phases (0, S, E, P, Q) clean: `pass`. Any finding, iteration < 3: `iterate`. Any finding, iteration = 3: `fail`. Capture error output verbatim. Do not modify deliverables, run state-changing git, or accept a failure as passable.

Write the evaluator result using `.context/praxis/templates/handoff/evaluator-result.md`; then a process reflection to `handoffs/process-reflection-evaluator.md`.
