# Evaluator: dvr-3-1 (remediate index.mdx + getting-started, 3 pages)

You are the evaluator for a prose voice-remediation line-edit whose deliverable is three edited `.mdx` pages. The deliverable is markdown, so this prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`, with the task's single `docs-build` gate composed as Phase 0.

Verdict: `pass`, `iterate`, or `fail`.

## Working directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Do not omit the prefix just because your shell may start there; literal compliance is what makes the check auditable. `grep` is aliased to `rp` in this shell, so never invoke `grep` or `grep -E`; use the Grep tool or call `rg` directly. When naming the em dash in your handoff, refer to it by codepoint (`U+2014`) or as a backticked mention, never as a live glyph, or your own evidence text trips the em-dash grep.

## Pages in scope

- `docs-site/src/content/docs/index.mdx`
- `docs-site/src/content/docs/getting-started/install.mdx`
- `docs-site/src/content/docs/getting-started/your-first-section.mdx`

## Phase 0: mechanical gate (docs-build)

The task's central `tasks/index.yaml` entry carries one validation token, `docs-build`. This prompt composes it as Phase 0 rather than routing to the standard evaluator. This is a conscious, bounded override that goes beyond the markdown-only variant's "single-trivial-gate exception": that exception covers a trivially-green gate such as `[lint]` and explicitly routes a `build` gate to the standard evaluator. The override stands on its own rationale, not on that exception. The deliverable is a prose `.mdx` line-edit whose load-bearing verification is the em-dash completeness sweep (Phase E), the banned-term grep, and the meaning-preservation read (Phase Q); the standard evaluator's root type-check, lint, test, and build do not traverse into `docs-site` (the Isolated Sub-Package profile dvr-2-1 established), so routing there would run a suite that is vacuous on this deliverable while burying the checks that matter. lpl-5-1 is the analogous shape (a markdown deliverable composing its lone gate as Phase 0), not a build-gate precedent. dvr-3-review already queues this override for Section 3 catalogue evaluation.

Read the `docs-build` command from `.context/praxis/config/commands.json` (the `validation.docs-build` token; it currently maps to `cd docs-site && npm run build`) rather than hardcoding a command string. Run it, redirect output to a logfile, and read the exit code off the command (not off a pipe):

```
cd /data/projects/wp-component-editor/ && <docs-build command from config> > /tmp/dvr-3-1-build.log 2>&1; echo "exit=$?"
```

Read the logfile. The build must exit 0 (a broken MDX/JSX edit or a dangling import fails it). Per `test-failures-never-out-of-scope`, a red build is `iterate` (or `fail` on iteration 3), never a caveated pass, including a failure classified as pre-existing. Record the exit code and the reported page count.

## Phase S: structural verification

1. `git status` in the working directory. The only modified files must be the three scoped pages plus task-folder bookkeeping (handoffs, process reflections, progress). No source code (`.ts`, `.tsx`, `.php`), no config, and no `docs-site/src/lib/field-reference/_generated/*.mdx`. A modified generated fragment is a hard finding (it belongs to Phase 2 and would fail `check:field-reference`).
2. Confirm all three declared pages were actually edited (not a subset silently dropped).

If structure fails, capture the evidence and set `iterate` (or `fail` on iteration 3); do not proceed until structure is confirmed.

## Phase E: completeness-contract enumeration (em-dash zero-baseline)

This task carries `enumerate-then-reconcile-for-completeness-contracts`, and the deliverable asserts a zero-em-dash completeness contract across the scoped pages. Run the inventory-independent sweep yourself; do not trust the generator's claim or the research audit list. The pattern below matches U+2014 by codepoint escape so this prompt carries no live glyph:

```
cd /data/projects/wp-component-editor/ && rg -c '\x{2014}' docs-site/src/content/docs/index.mdx docs-site/src/content/docs/getting-started/install.mdx docs-site/src/content/docs/getting-started/your-first-section.mdx
```

Every scoped page must return `0`. Also confirm no ` -- ` double-hyphen sentence-break was introduced as a substitute. Any page with a surviving U+2014 is a blocking finding: list the page and set `iterate` (or `fail` on iteration 3). Record the per-page counts in your handoff as the reconcile output.

## Phase P: pattern parity (light)

These are edits to existing pages, so parity means the page structure survived the edit: heading spine intact (no headings lost or level-shifted beyond the intended step-heading policy change, where the em-dash-joined `## Step N` headings become the `## Step N:` colon form), frontmatter keys unchanged in shape, no half-edited paragraphs, no dangling cross-references. Spot-check via `git diff` that the diff is punctuation, word-choice, and heading edits only, not structural surgery.

## Phase Q: qualitative review (the load-bearing phase)

1. `git diff` the three pages and re-read each in full.
2. Meaning-preservation read (A1, the check no grep can perform). For every line where an em dash was removed by a restructure (not a clean swap), confirm the meaning is preserved: no comma-splice, no run-on, no dropped information, no shifted emphasis. This is the one verification the greps cannot do; it is why this phase is load-bearing for the first-batch reality-test. Quote any line whose meaning drifted as a finding.
3. Truthfulness pin. Confirm no documented fact changed: signatures, config keys, CLI invocations, paths, attributes, and behaviours read identically (modulo punctuation). A conversion that altered a technical claim is a High finding.
4. Terminology. Confirm `index.mdx:3`'s meta description no longer reconstructs the retired "component editor" name and reads cleanly; confirm no banned-bank term leaked into prose (allowlisting React code identifiers and `../components/*` import paths).
5. Voice-conformance anti-pattern grep (replay independently, per the markdown-only template's Phase Q sub-check): `rg -c '\x{2014}' <page>` returns 0 (already run in Phase E) and a banned-term grep against the rulebook's banned list returns zero prose hits.
6. Heading policy (A4). Confirm `Step N:` headings landed and any retained capitalization names a genuine UI/product label.

## Phase Po: skipped

The deliverable is this project's own product-documentation content (`docs-site/src/content/docs/**`), not cross-project portable framework content. The pages legitimately name the product (SEK), WordPress, and CLI commands as their subject matter; a portability grep would surface those as expected subject-matter hits, not leakage. Running it would flood findings or require an inverted allowlist, both worse than a documented skip. The task is exempt from `three-layered-portability-discipline`.

## Phases C, A, R: not applicable

`spec-assumption-verification`, `acceptance-criteria` / `two-pass-acceptance-audit`, and `reality_test` are not prescribed for this task. Skip.

## Verdict rules

All phases (0, S, E, P, Q) clean, no qualitative issues: `pass`. Any finding, iteration < 3: `iterate`. Any finding, iteration = 3: `fail`. Capture error output verbatim; never summarize it. Do not modify the deliverables, do not run state-changing git, do not decide a failure is acceptable.

Write the evaluator result to the handoff path using `.context/praxis/templates/handoff/evaluator-result.md`. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).
