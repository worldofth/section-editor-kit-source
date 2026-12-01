# Evaluator: dvr-3-4 (remediate defining-sections batch B, 3 pages, incl. content type to post type)

You are the evaluator for a prose voice-remediation line-edit whose deliverable is three edited `.mdx` pages. Adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md`, with the single `docs-build` gate composed as Phase 0.

Verdict: `pass`, `iterate`, or `fail`.

## Working directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp`; use the Grep tool or `rg`. Name the em dash by codepoint (`U+2014`) or backticked, never as a live glyph.

## Pages in scope

- `docs-site/src/content/docs/defining-sections/cli.mdx`
- `docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx`
- `docs-site/src/content/docs/defining-sections/config-editor.mdx`

## Phase 0: mechanical gate (docs-build)

The task's central `tasks/index.yaml` entry carries one validation token, `docs-build`. This prompt composes it as Phase 0 rather than routing to the standard evaluator. This is a conscious, bounded override that goes beyond the markdown-only variant's "single-trivial-gate exception": that exception covers a trivially-green gate such as `[lint]` and explicitly routes a `build` gate to the standard evaluator. The override stands on its own rationale, not on that exception. The deliverable is a prose `.mdx` line-edit whose load-bearing verification is the em-dash sweep (Phase E), the `content type` terminology sweep (Phase E), the banned-term grep, and the meaning-preservation read (Phase Q); the standard evaluator's root suites do not traverse into `docs-site` (the Isolated Sub-Package profile dvr-2-1 established), so routing there would run a vacuous suite while burying the checks that matter. lpl-5-1 is the analogous shape (a markdown deliverable composing its lone gate as Phase 0), not a build-gate precedent. dvr-3-review already queues this override for Section 3 catalogue evaluation.

Read the `docs-build` command from `.context/praxis/config/commands.json` (the `validation.docs-build` token; it currently maps to `cd docs-site && npm run build`) rather than hardcoding a command string. Run it, redirect output to a logfile, and read the exit code off the command:

```
cd /data/projects/wp-component-editor/ && <docs-build command from config> > /tmp/dvr-3-4-build.log 2>&1; echo "exit=$?"
```

Read the logfile; must exit 0. Per `test-failures-never-out-of-scope`, a red build is `iterate` (or `fail` on iteration 3), never a caveated pass. Record exit code and page count.

## Phase S: structural verification

1. `git status`: only the three scoped pages plus task-folder bookkeeping. No source, no config, no `_generated/*.mdx`, and none of batch A's four pages re-edited.
2. Confirm all three declared pages were edited.

Structure fails: `iterate` (or `fail` on iteration 3).

## Phase E: completeness-contract enumeration (two contracts: em dash and terminology)

Run both inventory-independent sweeps yourself. The patterns match by codepoint escape / literal so this prompt carries no live em-dash glyph:

```
cd /data/projects/wp-component-editor/ && rg -c '\x{2014}' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx docs-site/src/content/docs/defining-sections/config-editor.mdx
cd /data/projects/wp-component-editor/ && rg -c 'content type' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx docs-site/src/content/docs/defining-sections/config-editor.mdx
```

Every page must return `0` for BOTH sweeps. Do not certify the terminology fix from the four research-flagged line numbers alone; the whole-page `content type` sweep is the contract. Also confirm no ` -- ` substitute was introduced. Any surviving U+2014 or `content type` is a blocking finding. Record both sets of per-page counts as the reconcile output.

## Phase P: pattern parity (light)

Confirm the structure survived (heading spine intact modulo the intended A4 sentence-casing, frontmatter keys unchanged in shape, no half-edited paragraphs). Spot-check `git diff` for punctuation, word-choice, terminology, and heading edits only.

## Phase Q: qualitative review (the load-bearing phase)

1. `git diff` the three pages and re-read each in full.
2. Meaning-preservation read (A1). For every restructure-forced em-dash removal, confirm meaning preserved. Quote any drifted line as a finding.
3. Terminology. Confirm each `content type` to `post type` replacement preserved grammar and did not corrupt a genuine "Post Types" UI label or a code identifier. A mangled label or a missed prose occurrence is a finding.
4. Truthfulness pin. No documented fact changed. A conversion that altered a technical claim is a High finding.
5. Voice-conformance anti-pattern grep (replay independently): `rg -c '\x{2014}' <page>` returns 0 and a banned-term grep returns zero prose hits.
6. Heading policy (A4). This is the batch's concentrated A4 judgment: confirm retained capitalization names genuine UI/product labels (`Config Editor`, `Post Types`) and the rest is sentence-cased. An over-sentence-cased real label, or a non-label left capitalized, is a finding.

## Phase Po: skipped

The deliverable is this project's own product-documentation content, not portable framework content. Skip with rationale; exempt from `three-layered-portability-discipline`.

## Phases C, A, R: not applicable

Not prescribed. Skip.

## Verdict rules

All phases (0, S, E, P, Q) clean: `pass`. Any finding, iteration < 3: `iterate`. Any finding, iteration = 3: `fail`. Capture error output verbatim. Do not modify deliverables, run state-changing git, or accept a failure as passable.

Write the evaluator result using `.context/praxis/templates/handoff/evaluator-result.md`; then a process reflection to `handoffs/process-reflection-evaluator.md`.
