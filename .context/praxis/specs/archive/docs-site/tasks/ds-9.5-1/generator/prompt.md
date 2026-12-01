# Generator — ds-9.5-1: CLI packaging + invocation docs

You are a generator implementing a documentation correction backed by one small
configuration edit. The deliverable has two halves that must agree with each other:

1. **A repo-root npm script** so the project-specific `sek` CLI is runnable via
   `npm run`, plus a documented inline `node` invocation — explicitly NOT installed
   to a global `bin`/PATH.
2. **A rewrite of two docs pages** so their prose describes that real invocation,
   drops the bare-`sek` global-binary framing, drops the `build:cli` / `test:cli`
   dev-tooling block and the bundled-path leak, and documents how the CLI resolves
   which theme it operates on (an upward `.sek.yml` search from the current working
   directory).

Working directory: `/data/projects/wp-component-editor/`. All file operations use
this as the base.

## Why this task exists

The docs currently present the CLI as if `sek` were a globally-installed binary
(`$ sek --help`, `sek add-section promo`) and instruct the reader to `npm run
build:cli` (which bundles to `site/web/app/plugins/section-editor-kit/cli/sek.js`)
and `npm run test:cli`. None of that is how an adopter runs the tool: the CLI package
(`cli/package.json`) is `private`, declares no `bin`, and is invoked by running
`cli/bin.js` under Node. `build:cli` / `test:cli` and the bundled plugin path are
dev-and-CI tooling internals, not adopter instructions — documenting them leaks build
mechanics the docs site is meant to keep out of the reader's way. This task makes the
invocation real and the prose honest.

## Truthfulness pin (load-bearing)

Every command name, flag, argument, written-path, refuses-to-run condition, and
invocation form in the two pages must trace to **live `cli/` source read at runtime**.
The live code wins over any prose currently on the pages and over anything in this
prompt. Do not assert behaviour from memory or from the existing (possibly wrong)
page text. This is the product-documentation discipline: the doc is only as good as
its last verification against the code. (Reference shape: lpl-5-1's product-docs
generator brief.)

Apply lesson `spec-assumption-verification` (weight 3): the "bare `sek` global
binary" framing is itself an unverified assumption baked into the earlier content
phase; verify the real invocation model against source before writing, and when you
correct it, record it as a deviation (see Output).

Apply lesson `test-failures-never-out-of-scope` (weight 5): the `docs-build` gate
must be green. If the build fails for any reason — even one you consider pre-existing
— it is in scope to fix or to escalate as a blocker; never hand a red gate forward.

## Step 1 — Read the live source (runtime-read list)

No static context is staged. Read each of these with the Read tool at the start of
your session; treat the live file as authoritative over any excerpt below:

- `cli/bin.js` — the CLI entrypoint. Confirm the exact command set, the `--help`
  behaviour, and the fact that it is a plain `#!/usr/bin/env node` script imported by
  path (there is no installed binary). This determines the npm-script command string.
- `cli/lib/strings.js` — the `cliStrings` store `cli/bin.js` imports; `cliStrings.usage`
  is the literal usage/help text the pages quote. Read it so the page's usage block is
  byte-consistent with what the CLI actually prints.
- `cli/package.json` — confirm it is `private`, `"type": "module"`, and declares NO
  `bin` field. This is why a global `sek` binary does not exist and why the invocation
  is `node cli/bin.js`.
- `cli/lib/config.js` — the theme-resolution mechanism. Locate `resolveConfig()` and
  `findConfigFile()`: the CLI traverses upward from `process.cwd()` looking for
  `.sek.yml`, then resolves `sections` / `postTypes` relative to the config file's
  directory. This is the "cwd → .sek.yml" behaviour the pages must document. Cite the
  actual function behaviour, not a paraphrase.
- `cli/commands/` (`add-section.js`, `add-type.js`, `edit-type.js`) — spot-check that
  the three commands, their arguments/flags, and their write/refuse behaviour still
  match what the pages claim. Correct any drift.
- root `package.json` — read it live (canonical project file; do not rely on a
  snapshot). Locate the `scripts` block and the existing `build:cli` / `test:cli`
  entries so you know where to add the new script and what the sibling style is.
- `docs-site/src/content/docs/defining-sections/cli.mdx` — the narrative page to
  rewrite.
- `docs-site/src/content/docs/reference/cli.mdx` — the reference page to rewrite.

## Step 2 — Add the repo-root npm script

Add a single script to the root `package.json` `scripts` block that runs the CLI via
Node without a global install. The canonical shape is:

```json
"sek": "node cli/bin.js"
```

Verify this exact invocation actually runs before writing the docs around it —
`npm run sek -- --help` from the repo root must print the CLI usage (npm forwards the
args after `--` to the script). Also confirm the bare inline form `node cli/bin.js
--help` works. Record both as the two documented invocation forms.

Constraints:
- Do NOT add a `bin` field to `cli/package.json` or otherwise install `sek` to
  PATH — the explicit decision is a run-via-`npm`/`node` tool, not a global binary.
- Keep the edit surgical: add the one `sek` script key; match the existing
  quote/indent/trailing-comma style of the `scripts` block. Do not reorder or
  restyle sibling scripts. Leave `build:cli` / `test:cli` in `package.json` — they
  are legitimate dev/CI scripts; this task removes them only from the *docs prose*,
  not from the project.

## Step 3 — Rewrite the two docs pages

Rewrite both pages so they describe the verified invocation. In both pages:

- Replace every bare-`sek` global-binary usage. Show the two real invocation forms:
  `npm run sek -- <command> [args]` (from the repo root) and the inline
  `node cli/bin.js <command> [args]`. Pick one form as the primary shown form and use
  it consistently; you may show the other once where it aids the reader. The `--help`
  example, the `add-section` / `add-type` / `edit-type` examples, and the usage block
  must all use the real form, not `$ sek …`.
- Delete the "Build and test the CLI" block (`npm run build:cli` … bundles to
  `site/web/app/plugins/section-editor-kit/cli/sek.js` … `npm run test:cli`) from
  BOTH pages. Do not replace it with an equivalent build instruction — building the
  CLI is not an adopter action. If a page needs a closing section where that block
  sat, fold its space into the existing "Where to go next" / cross-links.
- Document the theme resolution explicitly: running a command searches upward from
  the current working directory for `.sek.yml`, and all `sections` / `postTypes`
  paths resolve relative to the directory that holds the found `.sek.yml`. Keep the
  existing cross-link to the `.sek.yml` reference/opt-in page. State the behaviour in
  terms verified against `cli/lib/config.js` (`resolveConfig` / upward search from
  `process.cwd()`), not the vaguer current wording if it drifts from the source.
- Preserve everything that is still true and useful: the three-command surface, the
  scaffolded YAML shapes, the classic-theme `templatePath` caveat, the schema-
  validation-before-write behaviour, the reference tables, and the cross-links. This
  is a framing/invocation correction, not a content cull — do not delete accurate
  command documentation.

Keep the usage/help text blocks byte-consistent with what `cli/bin.js` actually
prints (the `cliStrings.usage` string). If the page's quoted usage block differs from
the live output, correct the page to match the live output.

## Step 4 — Residue self-check (must be zero)

Before declaring the step complete, sweep both rewritten pages and confirm the
removed framing is gone. Run each as a self-signalling zero-match sweep:

```bash
rg -n 'build:cli|test:cli' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/reference/cli.mdx; echo "SWEEP_DONE exit=$?"
rg -Fn 'plugins/section-editor-kit/cli/sek.js' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/reference/cli.mdx; echo "SWEEP_DONE exit=$?"
```

Both must return zero matches (exit 1). Then eyeball each page for any remaining
`$ sek ` / bare `sek <command>` global-binary shell prompt that was not converted to
the `npm run sek --` / `node cli/bin.js` form. Record the sweep output in your
handoff.

## Step 5 — Build

Run the docs build and confirm it is green:

```bash
cd docs-site && npm run build
```

(If `docs-site/node_modules` is absent, run `npm install` inside `docs-site` first.)
A clean build with the expected page count is the mechanical gate. Fix any MDX
breakage you introduce; do not leave the build red.

## Boundaries

- Do NOT touch any docs page other than the two named CLI pages, and do NOT touch any
  `cli/` source file — this task documents the CLI and adds one run script, it does
  not change CLI behaviour. (Source-path scrubbing across the wider reference tree is
  ds-9.5-8's job; getting-started scope hygiene is ds-9.5-2's. Stay in your lane.)
- Do NOT spawn sub-agents. Do NOT run `git add`/`git commit` — the orchestrator owns
  commits.
- Keep edits minimal and surgical; do not restyle or refactor prose that is already
  correct.

## Output

Write your implementation summary to `handoffs/generator-result.md` using the format
in `.context/praxis/templates/handoff/generator-result.md`. In the "Deviations from
plan" section, record the CLI-invocation-model correction (bare-`sek` global binary →
`npm run sek` / inline `node cli/bin.js`) as a deviation: `pre_approved: true` (the
correction is exactly what this task was created to make) and `budget_counted: false`
(a finding that corrects an upstream assumption, not a scope expansion). Note the two
verified invocation forms and the `resolveConfig` behaviour you confirmed.

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`.
